"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2, MessageCircle, Phone } from "lucide-react";
import { site, whatsappLink } from "@/lib/site";
import { genders, heardFrom, qualifications, trainingAreas } from "@/lib/training";

const steps = [
  { title: "About you", fields: ["fullName", "dob", "gender", "mobile", "email", "address", "city"] },
  { title: "Education", fields: ["qualification", "specialization", "experienceType", "experience"] },
];

const messages: Record<string, string> = {
  fullName: "Enter your full name (letters only).",
  dob: "Enter a valid date of birth.",
  gender: "Select your gender.",
  mobile: "Enter a valid 10-digit mobile number.",
  email: "Enter a valid email address.",
  address: "Enter your present address.",
  city: "Enter your city or town.",
  qualification: "Select your highest qualification.",
  experienceType: "Choose fresher or experienced.",
  experience: "Tell us briefly about your experience.",
};

type Done = { regNo: string; name: string; duplicate?: boolean };

function clientCheck(fd: FormData, fields: string[]) {
  const v = (k: string) => String(fd.get(k) ?? "").trim();
  const mob = (k: string) => v(k).replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  const bad: string[] = [];
  for (const f of fields) {
    if (f === "fullName" && (v(f).length < 3 || !/^[\p{L} .'-]+$/u.test(v(f)))) bad.push(f);
    else if (f === "dob") {
      const t = Date.parse(v(f));
      const age = (Date.now() - t) / (365.25 * 864e5);
      if (isNaN(t) || age < 15 || age > 65) bad.push(f);
    } else if (f === "mobile" && !/^[6-9]\d{9}$/.test(mob(f))) bad.push(f);
    else if (f === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v(f))) bad.push(f);
    else if (f === "address" && v(f).length < 5) bad.push(f);
    else if (f === "experience" && v("experienceType") === "Experienced" && v(f).length < 2) bad.push(f);
    else if (["gender", "city", "qualification", "experienceType"].includes(f) && v(f).length < 2)
      bad.push(f);
  }
  return bad;
}

function Err({ f, bad }: { f: string; bad: string[] }) {
  return bad.includes(f) ? (
    <span id={`${f}-err`} className="text-xs font-normal text-red-600">
      {messages[f]}
    </span>
  ) : null;
}

function L({ label, f, bad, children, req = true }: { label: string; f: string; bad: string[]; children: React.ReactNode; req?: boolean }) {
  return (
    <label className="grid content-start gap-1.5 text-sm font-medium">
      <span>
        {label} {req && <span className="text-red-500">*</span>}
      </span>
      {children}
      <Err f={f} bad={bad} />
    </label>
  );
}

export function TrainingForm({ batch }: { batch?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [bad, setBad] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [experienced, setExperienced] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [source, setSource] = useState("");

  useEffect(() => {
    // Remember where the visitor came from (e.g. ?utm_source=instagram on campaign links).
    const p = new URLSearchParams(window.location.search);
    const parts = [p.get("utm_source"), p.get("utm_medium"), p.get("utm_campaign")].filter(Boolean);
    const ref = document.referrer && !document.referrer.includes(window.location.host) ? new URL(document.referrer).hostname : "";
    setSource(parts.length ? parts.join(" / ") : ref);
  }, []);

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  function focusFirst(fields: string[]) {
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${fields[0]}"]`);
    setTimeout(() => el?.focus({ preventScroll: false }), 50);
  }

  function next() {
    const fd = new FormData(formRef.current!);
    const errs = clientCheck(fd, steps[step].fields);
    setBad(errs);
    setError("");
    if (errs.length) return focusFirst(errs);
    setStep((s) => s + 1);
    scrollTop();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step < steps.length - 1) return next();
    const fd = new FormData(e.currentTarget);
    const all = steps.flatMap((s) => s.fields);
    const errs = clientCheck(fd, all);
    if (errs.length) {
      setBad(errs);
      const at = steps.findIndex((s) => s.fields.some((f) => errs.includes(f)));
      setStep(at);
      return focusFirst(errs);
    }
    const payload = {
      ...Object.fromEntries([...fd.entries()].filter(([k]) => k !== "interests")),
      interests: fd.getAll("interests"),
      source,
    };
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/training/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error ?? "Something went wrong. Please try again.");
        if (json.fields?.length) {
          setBad(json.fields);
          setStep(steps.findIndex((s) => s.fields.some((f) => json.fields.includes(f))));
          focusFirst(json.fields);
        }
        return;
      }
      setDone({ regNo: json.regNo, name: json.name ?? "", duplicate: json.duplicate });
      scrollTop();
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  if (done)
    return (
      <div ref={topRef} className="scroll-mt-32 rounded-3xl border border-leaf-200 bg-leaf-50/60 p-8 text-center sm:p-12">
        <CheckCircle2 className="mx-auto size-16 text-leaf-500" aria-hidden />
        <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
          {done.duplicate ? "You're already registered!" : `You're registered${done.name ? `, ${done.name.split(" ")[0]}` : ""}!`}
        </h2>
        <p className="mt-3 text-muted">Your registration number</p>
        <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-brand-700">{done.regNo}</p>
        <p className="mx-auto mt-5 max-w-md text-muted">
          Our team will call or WhatsApp you within one to two working days with the batch schedule and class link
          {batch ? ` (${batch})` : ""}. Please keep your registration number handy.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={whatsappLink(`Hello Nexgen Pharma, I registered for the free online training. My registration number is ${done.regNo}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition hover:brightness-95"
          >
            <MessageCircle className="size-4" aria-hidden /> Message us on WhatsApp
          </a>
          <Link href="/training" className="inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold ring-1 ring-line hover:bg-white">
            View course details
          </Link>
        </div>
      </div>
    );

  const isBad = (f: string) => bad.includes(f);
  const cls = (f: string) => `field ${isBad(f) ? "!border-red-400 !ring-4 !ring-red-500/10" : ""}`;
  const aria = (f: string) => ({ "aria-invalid": isBad(f) || undefined, "aria-describedby": isBad(f) ? `${f}-err` : undefined });
  const today = new Date();
  const maxDob = new Date(today.getFullYear() - 15, today.getMonth(), today.getDate()).toISOString().slice(0, 10);

  return (
    <div ref={topRef} className="scroll-mt-32">
      {/* progress */}
      <ol className="mb-8 grid grid-cols-2 gap-2" aria-label="Form progress">
        {steps.map((s, i) => (
          <li key={s.title} className="grid gap-2">
            <span className={`h-1.5 rounded-full transition-colors ${i <= step ? "bg-leaf-500" : "bg-line"}`} />
            <span className={`flex items-center gap-1.5 text-xs font-semibold sm:text-sm ${i === step ? "text-ink" : "text-muted"}`}>
              <span
                className={`grid size-5 place-items-center rounded-full text-[11px] ${
                  i < step ? "bg-leaf-500 text-white" : i === step ? "bg-brand-600 text-white" : "bg-line text-muted"
                }`}
              >
                {i < step ? <Check className="size-3" /> : i + 1}
              </span>
              {s.title}
            </span>
          </li>
        ))}
      </ol>

      <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-6">
        {/* STEP 1 */}
        <fieldset className={step === 0 ? "grid gap-5" : "hidden"}>
          <legend className="mb-5 text-lg font-bold">Personal details</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <L bad={bad} label="Full name (as per certificate)" f="fullName">
                <input name="fullName" autoComplete="name" className={cls("fullName")} placeholder="e.g. Ravi Kumar Reddy" {...aria("fullName")} />
              </L>
            </div>
            <L bad={bad} label="Date of birth" f="dob">
              <input name="dob" type="date" max={maxDob} min="1960-01-01" className={cls("dob")} {...aria("dob")} />
            </L>
            <div className="grid content-start gap-1.5 text-sm font-medium" role="radiogroup" aria-label="Gender">
              <span>
                Gender <span className="text-red-500">*</span>
              </span>
              <div className="grid grid-cols-3 gap-2">
                {genders.map((g) => (
                  <label key={g} className="relative">
                    <input type="radio" name="gender" value={g} className="peer sr-only" />
                    <span
                      className={`flex h-[46px] cursor-pointer items-center justify-center rounded-xl border bg-white text-sm transition peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:font-semibold peer-checked:text-brand-700 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/20 ${
                        isBad("gender") ? "border-red-400" : "border-line"
                      }`}
                    >
                      {g}
                    </span>
                  </label>
                ))}
              </div>
              <Err bad={bad} f="gender" />
            </div>
            <L bad={bad} label="Mobile number (WhatsApp)" f="mobile">
              <div className="flex">
                <span className="grid place-items-center rounded-l-xl border border-r-0 border-line bg-canvas px-3 text-sm text-muted">+91</span>
                <input
                  name="mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={14}
                  className={`${cls("mobile")} !rounded-l-none`}
                  placeholder="98765 43210"
                  {...aria("mobile")}
                />
              </div>
            </L>
            <L bad={bad} label="Email ID" f="email">
              <input name="email" type="email" autoComplete="email" className={cls("email")} placeholder="you@gmail.com" {...aria("email")} />
            </L>
            <div className="sm:col-span-2">
              <L bad={bad} label="Present address" f="address">
                <textarea name="address" rows={2} autoComplete="street-address" className={`${cls("address")} resize-y`} placeholder="House no., street, area" {...aria("address")} />
              </L>
            </div>
            <L bad={bad} label="City / town" f="city">
              <input name="city" autoComplete="address-level2" className={cls("city")} placeholder="e.g. Hyderabad" {...aria("city")} />
            </L>
          </div>
        </fieldset>

        {/* STEP 2 */}
        <fieldset className={step === 1 ? "grid gap-5" : "hidden"}>
          <legend className="mb-5 text-lg font-bold">Educational &amp; professional details</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <L bad={bad} label="Highest qualification" f="qualification">
              <select name="qualification" defaultValue="" className={cls("qualification")} {...aria("qualification")}>
                <option value="" disabled>
                  Select
                </option>
                {qualifications.map((q) => (
                  <option key={q}>{q}</option>
                ))}
              </select>
            </L>
            <L bad={bad} label="Specialization" f="specialization" req={false}>
              <input name="specialization" className="field" placeholder="e.g. Mechanical, Chemistry, Electrical" />
            </L>
            <div className="grid content-start gap-1.5 text-sm font-medium sm:col-span-2" role="radiogroup" aria-label="Fresher or experienced">
              <span>
                Fresher / Experienced <span className="text-red-500">*</span>
              </span>
              <div className="grid grid-cols-2 gap-2 sm:max-w-sm">
                {["Fresher", "Experienced"].map((t) => (
                  <label key={t}>
                    <input type="radio" name="experienceType" value={t} className="peer sr-only" onChange={() => setExperienced(t === "Experienced")} />
                    <span
                      className={`flex h-[46px] cursor-pointer items-center justify-center rounded-xl border bg-white text-sm transition peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:font-semibold peer-checked:text-brand-700 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/20 ${
                        isBad("experienceType") ? "border-red-400" : "border-line"
                      }`}
                    >
                      {t}
                    </span>
                  </label>
                ))}
              </div>
              <Err bad={bad} f="experienceType" />
            </div>
            {experienced && (
              <div className="sm:col-span-2">
                <L bad={bad} label="Experience" f="experience">
                  <input name="experience" className={cls("experience")} placeholder="e.g. 2 years in QC at ABC Pharma" {...aria("experience")} />
                </L>
              </div>
            )}
            <div className="grid gap-2 text-sm font-medium sm:col-span-2">
              <span>
                Training areas you&apos;re interested in <span className="font-normal text-muted">(choose any)</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {trainingAreas.map((a) => (
                  <label key={a.key}>
                    <input type="checkbox" name="interests" value={a.key} className="peer sr-only" />
                    <span className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-sm font-normal transition peer-checked:border-leaf-500 peer-checked:bg-leaf-50 peer-checked:font-semibold peer-checked:text-leaf-700 peer-focus-visible:ring-4 peer-focus-visible:ring-leaf-500/20">
                      {a.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <L bad={bad} label="How did you hear about us?" f="heardFrom" req={false}>
              <select name="heardFrom" defaultValue="" className="field">
                <option value="">Select</option>
                {heardFrom.map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </L>
          </div>
        </fieldset>

        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => {
                setStep((s) => s - 1);
                setBad([]);
                scrollTop();
              }}
              className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ring-1 ring-line hover:bg-canvas"
            >
              <ArrowLeft className="size-4" /> Back
            </button>
          ) : (
            <a href={`tel:${site.phones[0].tel}`} className="inline-flex items-center justify-center gap-2 text-sm text-muted hover:text-ink">
              <Phone className="size-4" /> Need help? {site.phones[0].display}
            </a>
          )}
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-leaf-500 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgb(62_169_46/0.7)] transition hover:bg-leaf-600 disabled:opacity-60"
          >
            {sending ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Submitting…
              </>
            ) : step < steps.length - 1 ? (
              <>
                Continue <ArrowRight className="size-4" />
              </>
            ) : (
              <>
                Complete registration <Check className="size-4" />
              </>
            )}
          </button>
        </div>
        <p className="text-center text-xs text-muted">
          By registering you confirm your details are correct and agree to the{" "}
          <Link href="/training#rules" target="_blank" className="underline">
            programme rules
          </Link>
          . Your details are used only to contact you about this training. See our{" "}
          <Link href="/privacy" className="underline">
            privacy policy
          </Link>
          .
        </p>
      </form>
    </div>
  );
}
