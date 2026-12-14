import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Bot, CheckCircle2, Factory, Sparkles } from "lucide-react";
import { pageMetadata } from "@/lib/site";
import { Reveal } from "@/components/ui/Reveal";
import RoboticsCatalogue from "./RoboticsCatalogue";
import { roboticsProducts } from "./robotics-data";

export const metadata: Metadata = pageMetadata({
  title: "Robotics Products & Industrial Automation Sourcing | Compex Solution",
  description: "Source commercial cleaning, delivery, industrial and service robots from Gausium, KEENON and PUDU Robotics through Compex Solution.",
  path: "/industries/robotics",
});

export default function RoboticsIndustryPage() {
  return (
    <div className="overflow-hidden">
      <section className="relative bg-[#081b35] px-4 py-20 text-white md:px-8 md:py-28">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#1769E0]/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-48 left-1/4 h-96 w-96 rounded-full bg-[#35b6ff]/10 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-[1280px] items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <p className="font-label-md uppercase tracking-[0.22em] text-[#7db6ff]">Robotics industry sourcing</p>
            <h1 className="mt-5 max-w-3xl font-display-lg text-white">Bring smarter robots into your next deployment.</h1>
            <p className="mt-6 max-w-2xl font-body-lg leading-8 text-[#b8c8dd]">
              Explore commercial cleaning, hospitality, industrial delivery, healthcare and embodied-AI platforms from three leading robotics manufacturers.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#robotics-catalogue" className="inline-flex items-center gap-2 rounded-lg bg-[#1769E0] px-5 py-3 font-label-md text-white transition-colors hover:bg-[#2d7bf0]">Explore catalogue <ArrowDown size={16} /></Link>
              <Link href="/request-quote" className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-5 py-3 font-label-md text-white transition-colors hover:bg-white/10">Discuss a deployment <ArrowUpRight size={16} /></Link>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="relative rounded-2xl border border-white/15 bg-white/[0.07] p-6 shadow-2xl backdrop-blur">
              <div className="absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#1769E0] shadow-lg"><Bot size={24} aria-hidden="true" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 rounded-xl border border-white/10 bg-[#0d2a50] p-5">
                  <p className="font-label-sm uppercase tracking-[0.18em] text-[#7db6ff]">Public catalogue</p>
                  <p className="mt-2 font-mono text-5xl font-bold text-white">{roboticsProducts.length}</p>
                  <p className="mt-1 font-body-sm text-[#b8c8dd]">robot models and platforms indexed</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0d2a50] p-4"><Factory size={18} className="text-[#7db6ff]" /><p className="mt-3 font-mono text-2xl font-bold">3</p><p className="font-body-sm text-[#b8c8dd]">official source families</p></div>
                <div className="rounded-xl border border-white/10 bg-[#0d2a50] p-4"><Sparkles size={18} className="text-[#7db6ff]" /><p className="mt-3 font-mono text-2xl font-bold">5+</p><p className="font-body-sm text-[#b8c8dd]">deployment categories</p></div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-white px-4 py-16 md:px-8">
        <div className="mx-auto grid max-w-[1280px] gap-6 md:grid-cols-3">
          {[
            ["Cleaning automation", "Floor cleaners, sweepers, scrubbers and vacuums for facilities, retail and industrial sites."],
            ["Service & delivery", "Hospitality, catering, building delivery and healthcare robots for repetitive workflows."],
            ["Industrial autonomy", "Heavy-load delivery, pallet handling, quadrupeds, humanoids and grounds maintenance."],
          ].map(([title, description], index) => (
            <Reveal key={title} delay={index * 80}>
              <div className="h-full rounded-xl border border-[#dbe4f0] bg-[#fbfcfe] p-6">
                <CheckCircle2 className="text-[#1769E0]" size={21} aria-hidden="true" />
                <h2 className="mt-4 font-headline-sm text-[#0B1F3A]">{title}</h2>
                <p className="mt-2 font-body-md leading-6 text-[#667085]">{description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <RoboticsCatalogue products={roboticsProducts} />
    </div>
  );
}
