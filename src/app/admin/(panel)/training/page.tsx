import Link from "next/link";
import { BellRing, CalendarDays, Download, ExternalLink, GraduationCap, TrendingUp, Users } from "lucide-react";
import { AdminHeader, Field, Flash, Panel, SubmitBtn, type SP } from "@/components/admin-ui";
import { q } from "@/lib/db";
import { getTrainingCampaign } from "@/lib/content";
import { fmtDate } from "@/lib/format";
import { TRAINEE_STATUSES, traineeStatusLabel, traineeStatusStyle, type TraineeStatus } from "@/lib/training";
import { RANGES, filterQuery, istDate, istToday, parseTraineeFilter, traineeWhere, type Range } from "@/lib/trainees";
import { saveTrainingSettings } from "../../actions";

export const metadata = { title: "Training registrations" };

type Row = {
  id: number;
  reg_no: string;
  status: TraineeStatus;
  full_name: string;
  mobile: string;
  city: string;
  qualification: string;
  experience_type: string;
  next_followup: string | null;
  created_at: string;
};

const fmtTime = (d: string) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export default async function TrainingAdmin({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const f = parseTraineeFilter((k) => (typeof sp[k] === "string" ? (sp[k] as string) : null));
  const { sql, params } = traineeWhere(f);

  const [rows, [stats], daily, byStatus, campaign] = await Promise.all([
    q<Row>(
      `select id, reg_no, status, full_name, mobile, city, qualification, experience_type, next_followup, created_at
       from trainees ${sql} order by created_at desc limit 1000`,
      params,
    ),
    q<{ today: number; week: number; total: number; followup: number }>(
      `select count(*) filter (where ${istDate("created_at")} = ${istToday})::int as today,
              count(*) filter (where ${istDate("created_at")} > ${istToday} - 7)::int as week,
              count(*)::int as total,
              count(*) filter (where next_followup is not null and next_followup <= ${istToday} and status not in ('completed','dropped'))::int as followup
       from trainees`,
    ),
    q<{ day: string; n: number }>(
      `select to_char(d, 'YYYY-MM-DD') as day, count(t.id)::int as n
       from generate_series(${istToday} - 13, ${istToday}, interval '1 day') d
       left join trainees t on ${istDate("t.created_at")} = d::date
       group by d order by d`,
    ),
    q<{ status: string; n: number }>(`select status, count(*)::int as n from trainees group by status`),
    getTrainingCampaign(),
  ]);

  const max = Math.max(1, ...daily.map((d) => d.n));
  const statusCount = (s: string) => byStatus.find((b) => b.status === s)?.n ?? 0;
  const filtered = !!(f.status || f.range || f.from || f.to || f.search);

  const tiles = [
    { label: "Registered today", value: stats.today, icon: GraduationCap, href: `/admin/training?range=today`, tone: "text-leaf-600" },
    { label: "Last 7 days", value: stats.week, icon: TrendingUp, href: `/admin/training?range=7d`, tone: "text-brand-600" },
    { label: "Total registrations", value: stats.total, icon: Users, href: `/admin/training`, tone: "text-brand-600" },
    { label: "Follow-ups due", value: stats.followup, icon: BellRing, href: `/admin/training?status=followup`, tone: "text-amber-600" },
  ];

  return (
    <>
      <AdminHeader title="Training registrations" sub="Students who registered for the free online training from the website.">
        <a
          href={`/admin/training/export${filterQuery(f)}`}
          className="inline-flex items-center gap-2 rounded-full bg-leaf-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-leaf-600"
        >
          <Download className="size-4" /> Download Excel{filtered ? " (filtered)" : ""}
        </a>
      </AdminHeader>
      <Flash searchParams={searchParams} />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="rounded-2xl border border-line bg-white p-5 transition hover:border-brand-200">
            <t.icon className={`size-5 ${t.tone}`} aria-hidden />
            <p className="mt-3 font-display text-3xl font-extrabold">{t.value}</p>
            <p className="text-sm text-muted">{t.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Registrations per day (last 14 days)">
          <div className="flex h-40 items-end gap-1.5 sm:gap-2" role="img" aria-label="Registrations per day for the last 14 days">
            {daily.map((d) => {
              const date = new Date(`${d.day}T00:00:00`);
              return (
                <Link
                  key={d.day}
                  href={`/admin/training?from=${d.day}&to=${d.day}`}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-1"
                  title={`${fmtDate(date)}: ${d.n} registration${d.n === 1 ? "" : "s"}`}
                >
                  <span className="text-[11px] font-semibold text-muted group-hover:text-ink">{d.n || ""}</span>
                  <span
                    className="w-full rounded-t-md bg-brand-500 transition group-hover:bg-leaf-500"
                    style={{ height: `${Math.max(d.n ? 6 : 2, (d.n / max) * 100)}%`, opacity: d.n ? 1 : 0.2 }}
                  />
                  <span className="text-[10px] text-muted">{date.getDate()}</span>
                </Link>
              );
            })}
          </div>
        </Panel>

        <Panel title="Campaign on the website" id="campaign">
          <form action={saveTrainingSettings} className="grid gap-4">
            <label className="flex items-start gap-3 rounded-xl bg-canvas p-3 text-sm">
              <input type="checkbox" name="open" defaultChecked={campaign.open} className="mt-0.5 size-4 accent-leaf-600" />
              <span>
                <b>Show the training campaign</b>
                <span className="block text-xs text-muted">Homepage banner, top bar and registration form. Untick to close registrations.</span>
              </span>
            </label>
            <Field label="Batch note (optional)" hint="Shown on the banner, e.g. “New batch starts 15 Dec”.">
              <input name="batch" defaultValue={campaign.batch} maxLength={80} className="field" placeholder="New batch starts 15 Dec" />
            </Field>
            <div className="flex flex-wrap items-center gap-3">
              <SubmitBtn tone="leaf">Save</SubmitBtn>
              <Link href="/training/register" target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
                Open form <ExternalLink className="size-3.5" />
              </Link>
            </div>
          </form>
        </Panel>
      </div>

      {/* filters */}
      <div className="mb-5 mt-8 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {["", ...TRAINEE_STATUSES].map((st) => (
            <Link
              key={st || "all"}
              href={`/admin/training${filterQuery(f, { status: st })}`}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 ${
                f.status === st ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:bg-canvas"
              }`}
            >
              {st ? traineeStatusLabel[st as TraineeStatus] : "All"}
              <span className="ml-1.5 text-xs opacity-60">{st ? statusCount(st) : stats.total}</span>
            </Link>
          ))}
        </div>
        <form className="flex flex-col gap-2 lg:flex-row lg:items-center">
          {f.status && <input type="hidden" name="status" value={f.status} />}
          <select name="range" defaultValue={f.range} className="field !py-2 lg:w-44" aria-label="Date range">
            <option value="">Any date</option>
            {(Object.keys(RANGES) as Range[]).map((r) => (
              <option key={r} value={r}>
                {RANGES[r]}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0 text-muted" aria-hidden />
            <input type="date" name="from" defaultValue={f.from} className="field !py-2" aria-label="From date" />
            <span className="text-muted">to</span>
            <input type="date" name="to" defaultValue={f.to} className="field !py-2" aria-label="To date" />
          </div>
          <input name="q" defaultValue={f.search} placeholder="Search name, mobile, city, reg. no…" className="field !py-2 lg:flex-1" />
          <div className="flex gap-2">
            <SubmitBtn>Apply</SubmitBtn>
            {filtered && (
              <Link href="/admin/training" className="inline-flex items-center rounded-full px-4 py-2.5 text-sm font-semibold ring-1 ring-line hover:bg-white">
                Clear
              </Link>
            )}
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {rows.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted">
            {stats.total === 0 ? "No registrations yet. They appear here as soon as students submit the form." : "No registrations match these filters."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <p className="border-b border-line px-5 py-2.5 text-xs text-muted">
              Showing {rows.length} registration{rows.length === 1 ? "" : "s"}
            </p>
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-canvas text-left text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Registered</th>
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-5 py-3 font-semibold">Qualification</th>
                  <th className="px-5 py-3 font-semibold">City</th>
                  <th className="px-5 py-3 font-semibold">Follow-up</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => {
                  const href = `/admin/training/${r.id}`;
                  const due = r.next_followup && new Date(r.next_followup) <= new Date() && !["completed", "dropped"].includes(r.status);
                  return (
                    <tr key={r.id} className="hover:bg-canvas/60">
                      <td className="px-5 py-3.5">
                        <Link href={href} className="block">
                          <span className="block">{fmtTime(r.created_at)}</span>
                          <span className="font-mono text-xs text-muted">{r.reg_no}</span>
                        </Link>
                      </td>
                      <td className="px-5 py-3.5">
                        <Link href={href} className="block">
                          <span className="block font-semibold text-ink">{r.full_name}</span>
                          <span className="text-xs text-muted">+91 {r.mobile}</span>
                        </Link>
                      </td>
                      <td className="px-5 py-3.5">
                        {r.qualification}
                        <span className="block text-xs text-muted">{r.experience_type}</span>
                      </td>
                      <td className="px-5 py-3.5 text-muted">{r.city}</td>
                      <td className={`px-5 py-3.5 text-xs ${due ? "font-semibold text-amber-700" : "text-muted"}`}>
                        {r.next_followup ? fmtDate(r.next_followup) : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${traineeStatusStyle[r.status] ?? ""}`}>
                          {traineeStatusLabel[r.status] ?? r.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
