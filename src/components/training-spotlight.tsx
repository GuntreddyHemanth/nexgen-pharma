import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Cog,
  Factory,
  FlaskConical,
  Globe,
  Headphones,
  Mail,
  MonitorCheck,
  Phone,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Warehouse,
  type LucideProps,
} from "lucide-react";
import { site } from "@/lib/site";
import { eligibility, training, trainingAreas, whyJoin, type TrainingIconName } from "@/lib/training";

const icons = {
  cog: Cog,
  factory: Factory,
  flask: FlaskConical,
  shield: ShieldCheck,
  warehouse: Warehouse,
  users: Users,
  monitor: MonitorCheck,
  badge: BadgeCheck,
} satisfies Record<TrainingIconName, React.ComponentType<LucideProps>>;

export function TrainingIcon({ name, ...props }: { name: TrainingIconName } & LucideProps) {
  const C = icons[name];
  return <C aria-hidden {...props} />;
}

/** Homepage campaign section, rebuilt from the training poster. Shown first while the campaign is open. */
export function TrainingSpotlight({ batch }: { batch?: string }) {
  return (
    <section
      aria-labelledby="training-spotlight"
      className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-leaf-50 pb-14 pt-28 sm:pb-20 sm:pt-36 lg:pt-40"
    >
      <div className="bg-grid-light absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black_20%,transparent_70%)]" />
      <div className="absolute -right-32 -top-24 size-[30rem] rounded-full bg-brand-200/40 blur-3xl" />
      <div className="absolute -bottom-40 -left-20 size-[26rem] rounded-full bg-leaf-200/40 blur-3xl" />

      <div className="container-x relative">
        <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          {/* Left: message */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-leaf-500 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_8px_24px_-10px_rgb(62_169_46/0.8)]">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-white/80" />
                  <span className="relative inline-flex size-2 rounded-full bg-white" />
                </span>
                Now enrolling
              </span>
              <p className="inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-3 pr-4 text-sm font-bold text-brand-800 shadow-[0_8px_24px_-12px_rgb(15_37_87/0.35)] ring-1 ring-brand-100 sm:text-base">
                <TrendingUp className="size-4 shrink-0 text-leaf-500 sm:size-5" aria-hidden />
                <span>
                  Build your career in the{" "}
                  <span className="bg-gradient-to-r from-leaf-600 via-leaf-500 to-brand-600 bg-clip-text font-extrabold uppercase tracking-wide text-transparent">
                    Pharma Industry
                  </span>
                </span>
              </p>
              {batch && (
                <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-100">{batch}</span>
              )}
            </div>

            <p className="mt-6 font-display text-lg font-bold italic text-brand-700 sm:text-xl">
              {training.motto.join(" · ")}
            </p>
            <h2 id="training-spotlight" className="mt-2 text-[2.1rem] font-extrabold leading-[1.08] text-ink sm:text-5xl lg:text-[3.3rem]">
              Online <span className="text-leaf-600">Technical Trainings</span> for Freshers &amp; Experienced Professionals
            </h2>

            <div className="mt-6 inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-200 px-5 py-3 shadow-[0_12px_30px_-14px_rgb(217_119_6/0.6)] -rotate-1">
              <Sparkles className="size-6 text-red-600" aria-hidden />
              <p className="font-display text-lg font-extrabold leading-tight text-brand-900 sm:text-xl">
                <span className="text-red-600">Free</span> online training · open to all
              </p>
            </div>

            <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
              {whyJoin.map((w) => (
                <li key={w.title} className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <CheckCircle2 className="size-5 shrink-0 text-leaf-500" aria-hidden /> {w.title.replace(/^./, (c) => c.toUpperCase())}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/training/register"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-700 px-7 py-4 text-base font-bold text-white shadow-[0_14px_34px_-12px_rgb(26_63_156/0.7)] transition hover:bg-brand-800"
              >
                Join Now, it&apos;s free
                <span className="grid size-6 place-items-center rounded-full bg-white text-brand-700 transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="size-4" aria-hidden />
                </span>
              </Link>
              <Link
                href="/training"
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-4 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 transition hover:bg-brand-50"
              >
                Course details &amp; syllabus
              </Link>
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
              <Headphones className="size-4 text-brand-600" aria-hidden /> Learn from industry experts, from anywhere
            </p>
          </div>

          {/* Right: areas + eligibility */}
          <div className="rounded-3xl border border-white bg-white/80 p-5 shadow-[0_30px_80px_-30px_rgb(15_37_87/0.35)] backdrop-blur sm:p-7">
            <p className="inline-flex rounded-full bg-leaf-500 px-4 py-1.5 text-sm font-bold text-white">Training areas include</p>
            <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
              {trainingAreas.map((a) => (
                <li
                  key={a.key}
                  className={`flex items-center gap-3 rounded-2xl p-3 text-[13px] font-semibold leading-snug sm:text-sm ${
                    a.key === "validation" ? "bg-amber-100/80 text-brand-900" : "bg-brand-50/80 text-brand-900"
                  }`}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm">
                    <TrainingIcon name={a.icon} className="size-5" strokeWidth={1.9} />
                  </span>
                  {a.label}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-right text-sm font-semibold italic text-brand-700">&amp; much more…</p>

            <div className="mt-5 border-t border-line pt-5">
              <p className="text-sm font-bold text-brand-800">Who can join</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {eligibility.map((q) => (
                  <li key={q} className="inline-flex items-center gap-1.5 rounded-full bg-leaf-50 px-3 py-1.5 text-xs font-semibold text-leaf-700 ring-1 ring-leaf-200">
                    <CheckCircle2 className="size-3.5" aria-hidden /> {q}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-brand-900 p-4 text-white">
              <TrendingUp className="size-8 shrink-0 text-leaf-400" aria-hidden />
              <p className="text-sm leading-snug">
                <b>Enhance your skills</b> and get ready for better opportunities in top pharma companies.
              </p>
            </div>
          </div>
        </div>

        {/* Contact strip */}
        <div className="mt-10 overflow-hidden rounded-2xl bg-brand-800 text-white shadow-[0_20px_50px_-25px_rgb(15_37_87/0.6)]">
          <div className="grid divide-y divide-white/10 text-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <a href={`tel:${site.phones[0].tel}`} className="flex items-center justify-center gap-2.5 px-4 py-3.5 font-semibold transition hover:bg-white/5">
              <Phone className="size-4 text-leaf-300" aria-hidden /> {site.phones[0].display}
            </a>
            <a href={`mailto:${site.altEmail}`} className="flex items-center justify-center gap-2.5 break-all px-4 py-3.5 transition hover:bg-white/5">
              <Mail className="size-4 shrink-0 text-leaf-300" aria-hidden /> {site.altEmail}
            </a>
            <Link href="/training" className="flex items-center justify-center gap-2.5 px-4 py-3.5 transition hover:bg-white/5">
              <Globe className="size-4 text-leaf-300" aria-hidden /> www.nexgenpharma.co.in
            </Link>
          </div>
          <p className="bg-leaf-600 px-4 py-2.5 text-center text-sm font-semibold italic">{training.closing}</p>
        </div>
      </div>
    </section>
  );
}
