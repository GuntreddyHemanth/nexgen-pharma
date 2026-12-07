import "server-only";
import { TRAINEE_STATUSES } from "./training";

export const IST = `'Asia/Kolkata'`;
export const istDate = (col: string) => `(${col} at time zone ${IST})::date`;
export const istToday = `(now() at time zone ${IST})::date`;

export const RANGES = { today: "Today", "7d": "Last 7 days", "30d": "Last 30 days", all: "All time" } as const;
export type Range = keyof typeof RANGES;

export type TraineeFilter = { status: string; range: Range | ""; from: string; to: string; search: string };

const isoDay = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");

export function parseTraineeFilter(get: (k: string) => string | null | undefined): TraineeFilter {
  const status = get("status") ?? "";
  const range = get("range") ?? "";
  return {
    status: (TRAINEE_STATUSES as readonly string[]).includes(status) || status === "followup" ? status : "",
    range: range in RANGES ? (range as Range) : "",
    from: isoDay(get("from")),
    to: isoDay(get("to")),
    search: (get("q") ?? "").trim().slice(0, 100),
  };
}

/** Builds a WHERE clause shared by the list page and the Excel export. */
export function traineeWhere(f: TraineeFilter) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (f.status === "followup")
    where.push(`next_followup is not null and next_followup <= ${istToday} and status not in ('completed','dropped')`);
  else if (f.status) where.push(`status = $${params.push(f.status)}`);
  if (f.range === "today") where.push(`${istDate("created_at")} = ${istToday}`);
  if (f.range === "7d") where.push(`${istDate("created_at")} > ${istToday} - 7`);
  if (f.range === "30d") where.push(`${istDate("created_at")} > ${istToday} - 30`);
  if (f.from) where.push(`${istDate("created_at")} >= $${params.push(f.from)}::date`);
  if (f.to) where.push(`${istDate("created_at")} <= $${params.push(f.to)}::date`);
  if (f.search) {
    const i = params.push(`%${f.search}%`);
    where.push(
      `(full_name ilike $${i} or mobile ilike $${i} or email ilike $${i} or reg_no ilike $${i} or city ilike $${i} or qualification ilike $${i})`,
    );
  }
  return { sql: where.length ? `where ${where.join(" and ")}` : "", params };
}

export function filterQuery(f: TraineeFilter, patch: Partial<Record<keyof TraineeFilter | "q", string>> = {}) {
  const base: Record<string, string> = { status: f.status, range: f.range, from: f.from, to: f.to, q: f.search };
  const p = new URLSearchParams({ ...base, ...patch } as Record<string, string>);
  for (const [k, v] of [...p]) if (!v) p.delete(k);
  return p.size ? `?${p}` : "";
}
