import type { Metadata } from "next";
import { CheckCircle2, Clock, Laptop, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { TrainingForm } from "@/components/training-form";
import { getTrainingCampaign } from "@/lib/content";
import { site, whatsappLink } from "@/lib/site";
import { training } from "@/lib/training";

export const metadata: Metadata = {
  title: "Register: Free Online Pharma Training",
  description: "Register for Nexgen Pharma's free one-month online technical training for freshers and experienced professionals.",
  alternates: { canonical: "/training/register" },
};

export default async function RegisterPage() {
  const campaign = await getTrainingCampaign();

  return (
    <section className="relative overflow-hidden bg-canvas pb-16 pt-28 sm:pb-24 sm:pt-36">
      <div className="bg-grid-light absolute inset-x-0 top-0 h-96 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="container-x relative grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-14">
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow">Trainee registration</p>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{training.programme}</h1>
          <p className="mt-4 text-muted">Fill in your details in two short steps. It takes about two minutes.</p>
          <ul className="mt-6 grid gap-3 text-sm">
            {[
              [CheckCircle2, "100% free, open for all"],
              [Clock, `${training.duration} programme${campaign.batch ? ` · ${campaign.batch}` : ""}`],
              [Laptop, "Online, join from anywhere"],
              [ShieldCheck, "Your details are kept private"],
            ].map(([I, t]) => {
              const Ico = I as typeof CheckCircle2;
              return (
                <li key={t as string} className="flex items-center gap-2.5 font-medium">
                  <Ico className="size-5 text-leaf-500" aria-hidden /> {t as string}
                </li>
              );
            })}
          </ul>
          <div className="mt-8 hidden rounded-2xl border border-line bg-white p-5 text-sm lg:block">
            <p className="font-semibold">Need help registering?</p>
            <a href={`tel:${site.phones[0].tel}`} className="mt-3 flex items-center gap-2 text-muted hover:text-ink">
              <Phone className="size-4" /> {site.phones[0].display}
            </a>
            <a href={`mailto:${site.altEmail}`} className="mt-2 flex items-center gap-2 break-all text-muted hover:text-ink">
              <Mail className="size-4 shrink-0" /> {site.altEmail}
            </a>
          </div>
        </aside>

        <div className="rounded-3xl border border-line bg-white p-5 shadow-[0_30px_80px_-40px_rgb(15_37_87/0.35)] sm:p-8">
          {campaign.open ? (
            <TrainingForm batch={campaign.batch} />
          ) : (
            <div className="py-10 text-center">
              <h2 className="text-2xl font-bold">Registrations are closed for now</h2>
              <p className="mx-auto mt-3 max-w-md text-muted">
                The current batch is full. Message us on WhatsApp and we&apos;ll let you know when the next batch opens.
              </p>
              <a
                href={whatsappLink("Hello Nexgen Pharma, please inform me when the next training batch opens.")}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white"
              >
                <MessageCircle className="size-4" /> Notify me on WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
