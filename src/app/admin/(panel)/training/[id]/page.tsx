import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MessageCircle, Phone } from "lucide-react";
import { AdminHeader, DeleteForm, Field, Flash, Panel, SubmitBtn, type SP } from "@/components/admin-ui";
import { one } from "@/lib/db";
import { fmtDate, isoDate } from "@/lib/format";
import { TRAINEE_STATUSES, areaLabel, training, traineeStatusLabel, traineeStatusStyle, type Trainee } from "@/lib/training";
import { deleteTrainee, updateTrainee } from "../../../actions";

export const metadata = { title: "Training registration" };

const age = (d: Trainee["dob"]) => {
  if (!d) return "";
  const years = Math.floor((Date.now() - new Date(d).getTime()) / (365.25 * 864e5));
  return `${fmtDate(d)} (${years} yrs)`;
};

export default async function TraineePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const id = Number((await params).id);
  const t = Number.isInteger(id) ? await one<Trainee>(`select * from trainees where id = $1`, [id]) : undefined;
  if (!t) notFound();
  const first = t.full_name.split(" ")[0];
  const wa = (num: string, text: string) => `https://wa.me/91${num}?text=${encodeURIComponent(text)}`;

  const sections: [string, [string, string][]][] = [
    [
      "Personal details",
      [
        ["Full name", t.full_name],
        ["Date of birth", age(t.dob)],
        ["Gender", t.gender],
        ["Mobile", `+91 ${t.mobile}`],
        ["Email", t.email],
        ["City", t.city],
        ["Present address", t.address],
      ],
    ],
    [
      "Education & experience",
      [
        ["Highest qualification", t.qualification],
        ["Specialization", t.specialization],
        ["Fresher / experienced", t.experience_type],
        ["Experience", t.experience],
        ["Interested in", (t.interests ?? []).map(areaLabel).join(", ")],
      ],
    ],
    [
      "Source",
      [
        ["Heard about us", t.heard_from],
        ["Came from", t.source],
      ],
    ],
  ];

  return (
    <>
      <Link href="/admin/training" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> All registrations
      </Link>
      <AdminHeader
        title={t.full_name}
        sub={
          <>
            <span className="font-mono">{t.reg_no}</span> · registered{" "}
            {new Date(t.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}
          </>
        }
      >
        <span className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${traineeStatusStyle[t.status] ?? ""}`}>
          {traineeStatusLabel[t.status] ?? t.status}
        </span>
      </AdminHeader>
      <Flash searchParams={searchParams} />

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <a href={`tel:+91${t.mobile}`} className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700">
              <Phone className="size-4" /> Call
            </a>
            <a
              href={wa(t.mobile, `Hello ${first}, this is Nexgen Pharma regarding your registration ${t.reg_no} for our free ${training.programme}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white"
            >
              <MessageCircle className="size-4" /> WhatsApp
            </a>
            <a
              href={`mailto:${t.email}?subject=${encodeURIComponent(`Your training registration ${t.reg_no}`)}`}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-line"
            >
              <Mail className="size-4" /> Email
            </a>
          </div>

          {sections.map(([title, fields]) => (
            <Panel key={title} title={title}>
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                {fields
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className={k === "Present address" || k === "Interested in" ? "sm:col-span-2" : ""}>
                      <dt className="text-xs uppercase tracking-wider text-muted">{k}</dt>
                      <dd className="mt-0.5 whitespace-pre-wrap font-medium">{v}</dd>
                    </div>
                  ))}
              </dl>
            </Panel>
          ))}
        </div>

        <div className="space-y-6">
          <Panel title="Follow-up">
            <form action={updateTrainee} className="grid gap-4">
              <input type="hidden" name="id" value={t.id} />
              <Field label="Status">
                <select name="status" defaultValue={t.status} className="field">
                  {TRAINEE_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {traineeStatusLabel[s]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Next follow-up date" hint="Shows under “Follow-ups due” on that day.">
                <input type="date" name="next_followup" defaultValue={isoDate(t.next_followup)} className="field" />
              </Field>
              <Field label="Notes" hint="Only visible to your team.">
                <textarea name="notes" rows={6} defaultValue={t.notes} className="field" placeholder="Called on…, interested in QC batch…" />
              </Field>
              <div>
                <SubmitBtn>Save</SubmitBtn>
              </div>
            </form>
          </Panel>
          <DeleteForm action={deleteTrainee} fields={{ id: t.id }} label="Delete registration" confirm="Delete this registration permanently?" />
        </div>
      </div>
    </>
  );
}
