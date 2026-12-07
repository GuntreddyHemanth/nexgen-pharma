import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle2, ChevronDown, Clock, GraduationCap, Laptop, MessageCircle, Phone } from "lucide-react";
import { Button, PageHero, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { TrainingIcon } from "@/components/training-spotlight";
import { getTrainingCampaign } from "@/lib/content";
import { site, whatsappLink } from "@/lib/site";
import { eligibility, faqs, rules, syllabus, training, trainingAreas, whyJoin } from "@/lib/training";

export const metadata: Metadata = {
  title: "Free Online Pharma Training for Freshers & Professionals",
  description:
    "Free one-month online technical training in pharma engineering, production, QC, QA, warehouse, CSV and equipment qualification (DQ/IQ/OQ/PQ). For ITI, Intermediate, degree, diploma and B.Tech candidates.",
  alternates: { canonical: "/training" },
};

export default async function TrainingPage() {
  const campaign = await getTrainingCampaign();
  const facts = [
    { icon: Clock, label: "Duration", value: training.duration },
    { icon: Laptop, label: "Mode", value: "Online" },
    { icon: GraduationCap, label: "For", value: "Freshers & professionals" },
    { icon: CalendarDays, label: "Next batch", value: campaign.batch || "Enrolling now" },
  ];

  const courseLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: training.programme,
    description: metadata.description,
    provider: { "@type": "Organization", name: site.name, sameAs: site.url },
    offers: { "@type": "Offer", price: 0, priceCurrency: "INR", category: "Free" },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: "P1M" },
  };

  return (
    <>
      <PageHero
        eyebrow="Training · Free for all"
        title={
          <>
            Online technical trainings for <span className="text-gradient">freshers &amp; experienced professionals</span>
          </>
        }
        body={`${training.programme}. Learn from industry experts, from anywhere, and build your career in the pharma industry.`}
      >
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          {campaign.open ? (
            <Button href="/training/register" variant="leaf" arrow>
              Register free
            </Button>
          ) : (
            <Button href={whatsappLink("Hello Nexgen Pharma, please inform me about the next training batch.")} variant="leaf" external>
              Notify me of the next batch
            </Button>
          )}
          <Button href="#syllabus" variant="ghost">
            See the syllabus
          </Button>
        </div>
        <dl className="mt-12 grid max-w-3xl grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="flex items-center gap-1.5 text-xs text-brand-100/70">
                <f.icon className="size-3.5" aria-hidden /> {f.label}
              </dt>
              <dd className="mt-1 font-display text-lg font-bold text-white">{f.value}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      {/* AREAS */}
      <section className="container-x py-16 sm:py-24">
        <SectionHeading eyebrow="Training areas" title="Pick the department you want to grow in." body="One programme that covers the core functions of a pharmaceutical plant, and much more." />
        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {trainingAreas.map((a, i) => (
            <Reveal key={a.key} delay={i * 0.04}>
              <div className="card flex h-full items-center gap-3 p-4 sm:p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <TrainingIcon name={a.icon} className="size-5" strokeWidth={1.9} />
                </span>
                <span className="text-sm font-semibold leading-snug">{a.label}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SYLLABUS */}
      <section id="syllabus" className="scroll-mt-24 bg-canvas py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Course content" title="Four weeks, from plant basics to validation." />
          <ol className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {syllabus.map((w, i) => (
              <Reveal key={w.week} delay={i * 0.06}>
                <li className="card h-full p-6">
                  <span className="rounded-full bg-leaf-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-leaf-700">{w.week}</span>
                  <h3 className="mt-4 text-lg font-bold">{w.title}</h3>
                  <ul className="mt-4 space-y-2">
                    {w.points.map((p) => (
                      <li key={p} className="flex gap-2 text-sm text-muted">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-leaf-500" aria-hidden /> {p}
                      </li>
                    ))}
                  </ul>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* WHY + ELIGIBILITY */}
      <section className="container-x grid gap-12 py-16 sm:py-24 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Why join" title="Practical, industry-focused and free." />
          <ul className="mt-8 grid gap-4">
            {whyJoin.map((w) => (
              <li key={w.title} className="flex gap-4">
                <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-leaf-500" aria-hidden />
                <div>
                  <p className="font-semibold capitalize">{w.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{w.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <SectionHeading eyebrow="Eligibility" title="Who can join" />
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {eligibility.map((q) => (
              <li key={q} className="inline-flex items-center gap-2 rounded-full bg-leaf-50 px-4 py-2 text-sm font-semibold text-leaf-700 ring-1 ring-leaf-200">
                <CheckCircle2 className="size-4" aria-hidden /> {q}
              </li>
            ))}
          </ul>
          <div id="rules" className="mt-10 scroll-mt-28 rounded-2xl border border-line p-6">
            <h3 className="font-bold">Programme rules</h3>
            <ul className="mt-4 space-y-2.5">
              {rules.map((r) => (
                <li key={r} className="flex gap-2.5 text-sm text-muted">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-500" /> {r}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-canvas py-16 sm:py-24">
        <div className="container-x max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Questions students ask" align="center" />
          <div className="mt-10 divide-y divide-line rounded-2xl border border-line bg-white">
            {faqs.map((f) => (
              <details key={f.q} className="group px-5 py-4 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <ChevronDown className="size-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl bg-brand-900 px-6 py-12 text-center text-white sm:px-12">
          <div className="bg-grid absolute inset-0 opacity-60" />
          <div className="relative">
            <h2 className="text-3xl font-extrabold sm:text-4xl">{training.motto.join(" · ")}</h2>
            <p className="mx-auto mt-3 max-w-xl text-brand-100/80">{training.closing}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              {campaign.open && (
                <Link
                  href="/training/register"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-leaf-500 px-7 py-3.5 font-semibold text-white transition hover:bg-leaf-600"
                >
                  Register free <ArrowRight className="size-4" />
                </Link>
              )}
              <a href={`tel:${site.phones[0].tel}`} className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-semibold ring-1 ring-white/25 hover:bg-white/10">
                <Phone className="size-4" /> {site.phones[0].display}
              </a>
              <a
                href={whatsappLink("Hello Nexgen Pharma, I'd like to know more about the free online training.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 font-semibold ring-1 ring-white/25 hover:bg-white/10"
              >
                <MessageCircle className="size-4" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseLd) }} />
    </>
  );
}
