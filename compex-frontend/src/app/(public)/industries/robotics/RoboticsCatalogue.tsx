"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Bot, CheckCircle2, ChevronRight, ExternalLink, Search, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import type { RoboticsProduct, RoboticsSource } from "./robotics-data";
import { roboticsSources } from "./robotics-data";

const sourceFilters: RoboticsSource[] = ["Gausium", "KEENON", "PUDU Robotics"];

function sourceMark(source: RoboticsSource) {
  return source === "Gausium" ? "GA" : source === "KEENON" ? "KE" : "PU";
}

function ProductVisual({ product }: { product: RoboticsProduct }) {
  return (
    <div className="relative min-h-[340px] overflow-hidden rounded-2xl bg-[#081b35] p-7 text-white shadow-inner" role="img" aria-label={`${product.name} product visual from ${product.source}`}>
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#1769E0]/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-[#35b6ff]/20 blur-3xl" />
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(125,182,255,.28) 1px, transparent 1px), linear-gradient(90deg, rgba(125,182,255,.28) 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
      <div className="relative flex items-start justify-between gap-4">
        <span className="rounded-md border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs tracking-[0.16em] text-[#b8d6ff]">{sourceMark(product.source)} / ROBOTICS</span>
        <Bot className="text-[#7db6ff]" size={28} aria-hidden="true" />
      </div>
      <div className="relative flex min-h-[250px] flex-col items-center justify-center text-center">
        <div className="relative flex h-36 w-36 items-center justify-center rounded-[2.5rem] border border-[#7db6ff]/40 bg-gradient-to-br from-[#2b7cf0] to-[#0d2a50] shadow-[0_18px_50px_rgba(23,105,224,.35)]">
          <div className="absolute inset-4 rounded-[1.75rem] border border-white/15" />
          <Bot size={76} strokeWidth={1.4} className="text-white" aria-hidden="true" />
          <span className="absolute -bottom-3 rounded-full bg-[#12B76A] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-white">AUTONOMOUS</span>
        </div>
        <p className="mt-7 font-mono text-[11px] tracking-[0.24em] text-[#7db6ff]">PRODUCT PLATFORM</p>
        <p className="mt-2 max-w-sm font-headline-md text-white">{product.name}</p>
      </div>
      <div className="relative flex items-center justify-between border-t border-white/15 pt-4 font-mono text-[11px] text-[#b8c8dd]"><span>{product.category}</span><span>COMPEX SOURCE</span></div>
    </div>
  );
}

export default function RoboticsCatalogue({ products }: { products: RoboticsProduct[] }) {
  const [source, setSource] = useState<RoboticsSource>(sourceFilters[0]);
  const [category, setCategory] = useState("All categories");
  const [query, setQuery] = useState("");
  const [selectedSlug, setSelectedSlug] = useState(products[0]?.slug ?? "");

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
  const selectedProduct = useMemo(() => sourceProducts.find((product) => product.slug === selectedSlug) ?? filteredProducts[0] ?? sourceProducts[0], [filteredProducts, selectedSlug, sourceProducts]);

  function chooseSource(nextSource: RoboticsSource) {
    const firstProduct = products.find((product) => product.source === nextSource);
    setSource(nextSource);
    setCategory("All categories");
    setQuery("");
    if (firstProduct) setSelectedSlug(firstProduct.slug);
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
            return <button key={item} type="button" role="tab" aria-selected={isActive} onClick={() => chooseSource(item)} className={`group relative overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 ${isActive ? "border-[#1769E0] bg-[#0B1F3A] text-white shadow-xl shadow-[#0B1F3A]/15" : "border-[#dbe4f0] bg-white text-[#0B1F3A] hover:-translate-y-1 hover:border-[#1769E0] hover:shadow-lg"}`}>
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

        {selectedProduct && <div className="mb-10 grid gap-6 rounded-2xl border border-[#dbe4f0] bg-white p-4 shadow-xl shadow-[#0B1F3A]/5 md:p-6 lg:grid-cols-[0.92fr_1.08fr] lg:p-7">
          <ProductVisual product={selectedProduct} />
          <div className="flex flex-col justify-between py-1 lg:py-4"><div><div className="flex flex-wrap items-center gap-3"><span className="font-label-sm uppercase tracking-[0.18em] text-[#1769E0]">{selectedProduct.source}</span><span className="tag">{selectedProduct.category}</span></div><h3 className="mt-4 font-display-lg text-[#0B1F3A]">{selectedProduct.name}</h3><p className="mt-4 max-w-xl font-body-lg leading-8 text-[#667085]">{selectedProduct.description}</p><div className="mt-7 grid gap-3 sm:grid-cols-2">{selectedProduct.highlights.map((highlight) => <div key={highlight} className="flex items-start gap-2 rounded-lg bg-[#f7f9fc] p-3 font-body-sm text-[#344054]"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#1769E0]" aria-hidden="true" />{highlight}</div>)}</div></div><div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#edf0f4] pt-6"><Link href={`/request-quote?roboticsModel=${encodeURIComponent(selectedProduct.name)}&manufacturer=${encodeURIComponent(selectedProduct.source)}`} className="button-interactive inline-flex items-center gap-2 rounded-lg bg-[#1769E0] px-5 py-3 font-label-md text-white hover:bg-[#1257b8]">Get a quote <ArrowUpRight size={16} aria-hidden="true" /></Link><a href={selectedProduct.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-[#dbe4f0] px-5 py-3 font-label-md text-[#344054] hover:border-[#1769E0] hover:text-[#1769E0]">Official product source <ExternalLink size={15} aria-hidden="true" /></a><span className="flex items-center gap-1.5 font-body-sm text-[#667085]"><ShieldCheck size={16} className="text-[#12B76A]" aria-hidden="true" /> Sourcing support by Compex</span></div></div>
        </div>}

        <div className="mb-4 flex items-center justify-between gap-4"><div><p className="font-headline-md text-[#0B1F3A]">{roboticsSources[source].shortName} products</p><p className="mt-1 font-body-sm text-[#667085]">Click a model to update the product overview above.</p></div><span className="font-mono text-xs text-[#667085]">{filteredProducts.length} SHOWN</span></div>
        {filteredProducts.length > 0 ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{filteredProducts.map((product) => { const isSelected = selectedProduct?.slug === product.slug; return <button key={product.slug} type="button" onClick={() => setSelectedSlug(product.slug)} aria-pressed={isSelected} className={`group flex items-center gap-4 rounded-xl border p-4 text-left transition-all duration-200 ${isSelected ? "border-[#1769E0] bg-[#eef4ff] shadow-md" : "border-[#dbe4f0] bg-white hover:-translate-y-0.5 hover:border-[#1769E0] hover:shadow-md"}`}><span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold ${isSelected ? "bg-[#1769E0] text-white" : "bg-[#f0f3ff] text-[#1769E0]"}`}>{sourceMark(product.source)}</span><span className="min-w-0"><span className="block truncate font-headline-sm text-[#0B1F3A]">{product.name}</span><span className="mt-1 block truncate font-body-sm text-[#667085]">{product.category}</span></span><ChevronRight size={17} className={`ml-auto shrink-0 ${isSelected ? "text-[#1769E0]" : "text-[#98a2b3] group-hover:text-[#1769E0]"}`} aria-hidden="true" /></button>; })}</div> : <div className="rounded-xl border border-dashed border-[#b7c3d5] bg-white px-6 py-16 text-center"><Bot className="mx-auto text-[#1769E0]" size={32} aria-hidden="true" /><h3 className="mt-3 font-headline-sm text-[#0B1F3A]">No {source} models match those filters</h3><button type="button" onClick={() => { setCategory("All categories"); setQuery(""); }} className="mt-4 font-label-md text-[#1769E0] hover:underline">Clear filters</button></div>}
      </div>
    </section>
  );
}
