"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Bot, CheckCircle2, ChevronRight, Gauge, Search, ShieldCheck, Sparkles, Target } from "lucide-react";
import Link from "next/link";
import type { PublicRoboticsSource, RoboticsProduct, RoboticsSource } from "./robotics-data";
import { roboticsSources } from "./robotics-data";
import { Reveal } from "@/components/ui/Reveal";

// PUDU data remains in the catalogue source for a future re-enable, but is
// intentionally not exposed in the public catalogue until the owner requests it.
const sourceFilters: PublicRoboticsSource[] = ["Gausium", "KEENON"];

function sourceMark(source: RoboticsSource) {
  return source === "Gausium" ? "GA" : source === "KEENON" ? "KE" : "PU";
}

function roboticsQuoteHref(product: RoboticsProduct): string {
  const params = new URLSearchParams({
    roboticsModel: product.name,
    manufacturer: product.source,
    category: product.category,
    description: product.description,
    capacity: product.capacity,
    bestFor: product.bestFor,
    specifications: product.specifications.join(" • "),
  });
  if (product.imageUrl) params.set("imageUrl", product.imageUrl);
  return `/request-quote?${params.toString()}`;
}

function ProductVisual({ product, compact = false }: { product: RoboticsProduct; compact?: boolean }) {
  return (
    <div className={`motion-visual overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white shadow-sm ${compact ? "min-h-[250px]" : "min-h-[340px]"}`} role="img" aria-label={`${product.name} product image from ${product.source}`}>
      <div className={`motion-image relative bg-[#f5f7fa] ${compact ? "h-[190px]" : "h-[270px]"}`}>
        {product.imageUrl ? <div className="absolute inset-0 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${product.imageUrl})` }} aria-hidden="true" /> : <Bot className="absolute inset-0 m-auto text-[#1769E0]" size={72} aria-hidden="true" />}
        <span className="absolute left-4 top-4 rounded-md border border-[#d7e2f0] bg-white/90 px-3 py-1 font-mono text-xs font-bold tracking-[0.16em] text-[#1769E0] shadow-sm">{sourceMark(product.source)}</span>
      </div>
      <div className="border-t border-[#edf0f4] px-4 py-3">
        <p className="font-headline-sm text-[#0B1F3A]">{product.name}</p>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#667085]">{product.category}</p>
      </div>
    </div>
  );
}

export default function RoboticsCatalogue({ products }: { products: RoboticsProduct[] }) {
  const [source, setSource] = useState<PublicRoboticsSource>(sourceFilters[0]);
  const [category, setCategory] = useState("All categories");
  const [query, setQuery] = useState("");

  const sourceProducts = useMemo(() => products.filter((product) => product.source === source), [products, source]);
  const sourceCategories = useMemo(() => Array.from(new Set(sourceProducts.map((product) => product.category))).sort(), [sourceProducts]);
  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return sourceProducts.filter((product) => {
      const matchesCategory = category === "All categories" || product.category === category;
      const matchesQuery = !normalizedQuery || `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, query, sourceProducts]);
  function chooseSource(nextSource: PublicRoboticsSource) {
    setSource(nextSource);
    setCategory("All categories");
    setQuery("");
  }

  return (
    <section id="robotics-catalogue" className="scroll-mt-32 bg-[#f7f9fc] px-4 py-20 md:px-8">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div><p className="font-label-md uppercase tracking-[0.2em] text-[#1769E0]">Manufacturer catalogue</p><h2 className="mt-2 font-headline-lg text-[#0B1F3A]">Choose a robotics partner</h2><p className="mt-2 max-w-2xl font-body-md text-[#667085]">Select a manufacturer to view its complete public product range. Open any model for a focused overview and send a sourcing request directly to Compex.</p></div>
          <div className="flex items-center gap-3 rounded-lg border border-[#dbe4f0] bg-white px-4 py-3 text-sm text-[#344054] shadow-sm"><Sparkles size={17} className="text-[#1769E0]" aria-hidden="true" /><span><span className="font-mono text-lg font-bold text-[#0B1F3A]">{products.length}</span> public models</span></div>
        </div>

        <div className="mb-10 grid gap-4 md:grid-cols-3" role="tablist" aria-label="Robotics manufacturers">
          {sourceFilters.map((item) => {
            const info = roboticsSources[item];
            const count = products.filter((product) => product.source === item).length;
            const isActive = source === item;
            return <button key={item} type="button" role="tab" aria-selected={isActive} onClick={() => chooseSource(item)} className={`motion-card group relative overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 ${isActive ? "border-[#1769E0] bg-[#0B1F3A] text-white shadow-xl shadow-[#0B1F3A]/15" : "border-[#dbe4f0] bg-white text-[#0B1F3A] hover:-translate-y-1 hover:border-[#1769E0] hover:shadow-lg"}`}>
              <div className="flex items-start justify-between gap-4"><span className={`flex h-11 w-11 items-center justify-center rounded-xl font-mono text-sm font-bold ${isActive ? "bg-[#1769E0] text-white" : "bg-[#eaf1ff] text-[#1769E0]"}`}>{sourceMark(item)}</span><ChevronRight size={20} className={`transition-transform group-hover:translate-x-1 ${isActive ? "text-[#7db6ff]" : "text-[#98a2b3]"}`} aria-hidden="true" /></div>
              <p className="mt-5 font-headline-sm">{info.shortName}</p><p className={`mt-2 min-h-10 font-body-sm leading-5 ${isActive ? "text-[#b8c8dd]" : "text-[#667085]"}`}>{info.description}</p><p className={`mt-5 font-mono text-xs tracking-[0.12em] ${isActive ? "text-[#7db6ff]" : "text-[#1769E0]"}`}>{count} MODELS AVAILABLE</p>
            </button>;
          })}
        </div>

        <div className="mb-6 flex flex-col gap-4 rounded-xl border border-[#dbe4f0] bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div><p className="font-label-sm uppercase tracking-[0.16em] text-[#667085]">Currently viewing</p><p className="mt-1 font-headline-sm text-[#0B1F3A]">{roboticsSources[source].shortName} <span className="font-body-sm font-normal text-[#667085]">· {sourceProducts.length} models</span></p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block min-w-[260px]"><span className="sr-only">Search {source} products</span><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]" aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search this manufacturer" className="h-10 w-full rounded-lg border border-[#dbe4f0] pl-9 pr-3 text-sm text-[#111c2d] outline-none ring-[#1769E0] placeholder:text-[#98a2b3] focus:ring-2" /></label>
            <label><span className="sr-only">Filter by robotics category</span><select value={category} onChange={(event) => setCategory(event.target.value)} className="h-10 w-full rounded-lg border border-[#dbe4f0] bg-white px-3 text-sm text-[#344054] outline-none ring-[#1769E0] focus:ring-2 sm:min-w-[190px]"><option>All categories</option>{sourceCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between gap-4"><div><p className="font-headline-md text-[#0B1F3A]">{roboticsSources[source].shortName} products</p><p className="mt-1 font-body-sm text-[#667085]">Every model includes its operating capacity, technical focus and a direct quote action from Compex.</p></div><span className="font-mono text-xs text-[#667085]">{filteredProducts.length} SHOWN</span></div>
        {filteredProducts.length > 0 ? <div className="space-y-5">{filteredProducts.map((product, index) => <Reveal key={product.slug} delay={Math.min(index * 45, 280)}><article className="motion-card grid gap-6 rounded-2xl border border-[#dbe4f0] bg-white p-4 shadow-sm transition-shadow hover:shadow-lg md:p-6 lg:grid-cols-[300px_1fr]">
          <ProductVisual product={product} compact />
          <div className="flex flex-col justify-between py-1"><div><div className="flex flex-wrap items-center gap-3"><span className="font-label-sm uppercase tracking-[0.18em] text-[#1769E0]">{product.source}</span><span className="tag">{product.category}</span></div><h3 className="mt-3 font-headline-lg text-[#0B1F3A]">{product.name}</h3><p className="mt-3 max-w-3xl font-body-md leading-7 text-[#667085]">{product.description}</p><div className="mt-5 grid gap-3 lg:grid-cols-2"><div className="rounded-xl border border-[#e4eaf2] bg-[#f7f9fc] p-4"><div className="flex items-center gap-2 font-label-sm uppercase tracking-[0.14em] text-[#1769E0]"><Gauge size={16} aria-hidden="true" /> Operating capacity</div><p className="mt-2 font-body-sm leading-6 text-[#344054]">{product.capacity}</p></div><div className="rounded-xl border border-[#e4eaf2] bg-[#f7f9fc] p-4"><div className="flex items-center gap-2 font-label-sm uppercase tracking-[0.14em] text-[#1769E0]"><Target size={16} aria-hidden="true" /> Best fit</div><p className="mt-2 font-body-sm leading-6 text-[#344054]">{product.bestFor}</p></div></div><div className="mt-4 flex flex-wrap gap-2">{product.specifications.map((specification) => <span key={specification} className="inline-flex items-center gap-1.5 rounded-full border border-[#dbe4f0] bg-white px-3 py-2 font-mono text-[11px] leading-4 text-[#475467]"><CheckCircle2 size={14} className="shrink-0 text-[#12B76A]" aria-hidden="true" />{specification}</span>)}</div></div><div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#edf0f4] pt-5"><Link href={roboticsQuoteHref(product)} className="button-interactive inline-flex items-center gap-2 rounded-lg bg-[#1769E0] px-5 py-3 font-label-md text-white hover:bg-[#1257b8]">Get a quote <ArrowUpRight size={16} aria-hidden="true" /></Link><span className="flex items-center gap-1.5 font-body-sm text-[#667085]"><ShieldCheck size={16} className="text-[#12B76A]" aria-hidden="true" /> Compex sourcing support</span></div></div>
        </article></Reveal>)}</div> : <div className="rounded-xl border border-dashed border-[#b7c3d5] bg-white px-6 py-16 text-center"><Bot className="mx-auto text-[#1769E0]" size={32} aria-hidden="true" /><h3 className="mt-3 font-headline-sm text-[#0B1F3A]">No {source} models match those filters</h3><button type="button" onClick={() => { setCategory("All categories"); setQuery(""); }} className="mt-4 font-label-md text-[#1769E0] hover:underline">Clear filters</button></div>}
      </div>
    </section>
  );
}
