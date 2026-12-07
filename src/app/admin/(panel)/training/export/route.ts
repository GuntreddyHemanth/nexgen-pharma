import { isAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { isoDate } from "@/lib/format";
import { areaLabel, traineeStatusLabel, type Trainee, type TraineeStatus } from "@/lib/training";
import { parseTraineeFilter, traineeWhere } from "@/lib/trainees";
import { buildXlsx } from "@/lib/xlsx";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ist = (d: string) =>
  new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata", hour12: true });

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const sp = new URL(req.url).searchParams;
  const { sql, params } = traineeWhere(parseTraineeFilter((k) => sp.get(k)));
  const rows = await q<Trainee>(`select * from trainees ${sql} order by created_at desc`, params);

  const cols: [string, number, (t: Trainee) => string][] = [
    ["Reg. No.", 18, (t) => t.reg_no],
    ["Registered on", 22, (t) => ist(t.created_at)],
    ["Status", 14, (t) => traineeStatusLabel[t.status as TraineeStatus] ?? t.status],
    ["Full Name", 26, (t) => t.full_name],
    ["Mobile", 14, (t) => t.mobile],
    ["Email", 30, (t) => t.email],
    ["Date of Birth", 14, (t) => isoDate(t.dob)],
    ["Gender", 10, (t) => t.gender],
    ["City", 16, (t) => t.city],
    ["Present Address", 40, (t) => t.address],
    ["Highest Qualification", 20, (t) => t.qualification],
    ["Specialization", 20, (t) => t.specialization],
    ["Fresher / Experienced", 20, (t) => t.experience_type],
    ["Experience", 28, (t) => t.experience],
    ["Interested In", 40, (t) => (t.interests ?? []).map(areaLabel).join(", ")],
    ["Heard From", 16, (t) => t.heard_from],
    ["Source", 20, (t) => t.source],
    ["Next Follow-up", 14, (t) => isoDate(t.next_followup)],
    ["Notes", 40, (t) => t.notes],
  ];

  const file = buildXlsx(
    "Registrations",
    cols.map((c) => c[0]),
    rows.map((t) => cols.map((c) => c[2](t))),
    cols.map((c) => c[1]),
  );
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return new Response(file, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="nexgen-training-registrations-${today}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
