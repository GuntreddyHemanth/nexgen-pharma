import { NextResponse } from "next/server";
import { site } from "@/lib/site";
import { one, q } from "@/lib/db";
import { adminInbox, emailShell, esc, sendEmail } from "@/lib/email";
import { getTrainingCampaign } from "@/lib/content";
import { areaLabel, genders, heardFrom, qualifications, training, trainingAreas } from "@/lib/training";

export const runtime = "nodejs";

// Best-effort per-instance rate limit: 5 registrations / 10 min / IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const oneOf = <T extends readonly string[]>(v: unknown, list: T) => (list.includes(str(v) as T[number]) ? str(v) : "");
const mobile10 = (v: unknown) => {
  const d = str(v, 20).replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(d) ? d : "";
};

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Too many attempts. Please try again in a few minutes." }, { status: 429 });

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Bots fill the hidden field; pretend success.
  if (str(b.website)) return NextResponse.json({ ok: true, regNo: "NXG-TR" });

  if (!(await getTrainingCampaign()).open)
    return NextResponse.json({ ok: false, error: "Registrations are closed right now. Please call or WhatsApp us." }, { status: 403 });

  const experienceType = b.experienceType === "Experienced" ? "Experienced" : b.experienceType === "Fresher" ? "Fresher" : "";
  const d = {
    fullName: str(b.fullName, 100),
    dob: str(b.dob, 10),
    gender: oneOf(b.gender, genders),
    mobile: mobile10(b.mobile),
    email: str(b.email, 150).toLowerCase(),
    address: str(b.address, 400),
    city: str(b.city, 80),
    qualification: oneOf(b.qualification, qualifications),
    specialization: str(b.specialization, 120),
    experienceType,
    experience: experienceType === "Experienced" ? str(b.experience, 200) : "",
    interests: (Array.isArray(b.interests) ? b.interests : [])
      .map((x) => str(x, 30))
      .filter((k) => trainingAreas.some((a) => a.key === k))
      .slice(0, trainingAreas.length),
    heardFrom: oneOf(b.heardFrom, heardFrom),
    source: str(b.source, 120),
  };

  const errors: string[] = [];
  if (d.fullName.length < 3 || !/^[\p{L} .'-]+$/u.test(d.fullName)) errors.push("fullName");
  const dob = /^\d{4}-\d{2}-\d{2}$/.test(d.dob) ? new Date(d.dob) : null;
  const age = dob ? (Date.now() - dob.getTime()) / (365.25 * 864e5) : 0;
  if (!dob || isNaN(age) || age < 15 || age > 65) errors.push("dob");
  if (!d.gender) errors.push("gender");
  if (!d.mobile) errors.push("mobile");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) errors.push("email");
  if (d.address.length < 5) errors.push("address");
  if (d.city.length < 2) errors.push("city");
  if (!d.qualification) errors.push("qualification");
  if (!d.experienceType) errors.push("experienceType");
  if (d.experienceType === "Experienced" && d.experience.length < 2) errors.push("experience");
  if (errors.length)
    return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fields: errors }, { status: 422 });

  // Same mobile within 60 days: return the existing registration instead of a duplicate.
  try {
    const existing = await one<{ reg_no: string }>(
      `select reg_no from trainees where mobile = $1 and created_at > now() - interval '60 days' order by id desc limit 1`,
      [d.mobile],
    );
    if (existing) return NextResponse.json({ ok: true, regNo: existing.reg_no, duplicate: true, name: d.fullName });
  } catch (e) {
    console.error("[training] duplicate check failed", (e as Error).message);
  }

  let regNo = "";
  try {
    // Gap-free yearly counter (serial ids can jump by ~32 after a database restart).
    const year = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).slice(0, 4);
    const counter = await one<{ value: string }>(
      `insert into settings (key, value)
         values ($1, (select coalesce(max(substring(reg_no from '[0-9]+$')::int), 0) + 1 from trainees where reg_no like $2)::text)
       on conflict (key) do update set value = (settings.value::int + 1)::text returning value`,
      [`training_seq_${year}`, `NXG-TR-${year}-%`],
    );
    regNo = `NXG-TR-${year}-${counter!.value.padStart(4, "0")}`;
    await q(
      `insert into trainees (reg_no, full_name, dob, gender, mobile, email, address, city, qualification, specialization,
         experience_type, experience, interests, heard_from, source)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        regNo, d.fullName, d.dob, d.gender, d.mobile, d.email, d.address, d.city, d.qualification, d.specialization,
        d.experienceType, d.experience, JSON.stringify(d.interests), d.heardFrom, d.source,
      ],
    );
  } catch (e) {
    console.error("[training] could not store registration", (e as Error).message, JSON.stringify({ ...d, address: "…" }));
    return NextResponse.json(
      { ok: false, error: "We couldn't save your registration. Please try again, or call / WhatsApp us." },
      { status: 500 },
    );
  }

  const rows = [
    ["Registration no.", regNo],
    ["Name", d.fullName],
    ["Mobile", `+91 ${d.mobile}`],
    ["Email", d.email],
    ["Date of birth", d.dob],
    ["Gender", d.gender],
    ["City", d.city],
    ["Address", d.address],
    ["Qualification", [d.qualification, d.specialization].filter(Boolean).join(" · ")],
    ["Profile", [d.experienceType, d.experience].filter(Boolean).join(" · ")],
    ["Interested in", d.interests.map(areaLabel).join(", ")],
    ["Heard about us", [d.heardFrom, d.source].filter(Boolean).join(" · ")],
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 12px;color:#55607a;vertical-align:top">${k}</td><td style="padding:6px 12px"><b>${esc(v)}</b></td></tr>`)
    .join("");

  const subject = `Training registration ${regNo}: ${d.fullName} (${d.qualification})`;
  await Promise.all([
    sendEmail({
      to: adminInbox(),
      subject,
      replyTo: d.email,
      html: emailShell(
        "New training registration",
        `<p style="color:#55607a;margin:0 0 16px">${esc(training.programme)} · <a href="${esc(site.url)}/admin/training">open in admin</a></p>
         <table style="border-collapse:collapse">${rows}</table>`,
      ),
    }),
    sendEmail({
      to: [d.email],
      subject: `You're registered: ${training.programme} (${regNo})`,
      replyTo: site.altEmail,
      html: emailShell(
        `Welcome, ${d.fullName.split(" ")[0]}!`,
        `<p>Thank you for registering for our free <b>${esc(training.programme)}</b>.</p>
         <p>Your registration number is <b style="font-family:monospace">${esc(regNo)}</b>. Please keep it for future reference.</p>
         <p><b>What happens next:</b> our team will call or WhatsApp you on +91 ${esc(d.mobile)} within one to two working days with the batch schedule and class link.</p>
         <p>Questions? Call or WhatsApp ${esc(site.phones[0].display)} or write to ${esc(site.altEmail)}.</p>
         <p style="color:#2e8a22;font-style:italic">${esc(training.closing)}</p>`,
      ),
    }),
  ]);

  return NextResponse.json({ ok: true, regNo, name: d.fullName });
}
