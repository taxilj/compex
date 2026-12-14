"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Bot, CheckCircle2, ExternalLink, Search } from "lucide-react";
import Link from "next/link";
import type { RoboticsProduct, RoboticsSource } from "./robotics-data";
import { roboticsCategories, roboticsSources } from "./robotics-data";

const sourceFilters: Array<"All" | RoboticsSource> = ["All", "Gausium", "KEENON", "PUDU Robotics"];

function sourceMark(source: RoboticsSource) {
  return source === "Gausium" ? "GA" : source === "KEENON" ? "KE" : "PU";
}

export default function RoboticsCatalogue({ products }: { products: RoboticsProduct[] }) {
  const [source, setSource] = useState<"All" | RoboticsSource>("All");
  const [category, setCategory] = useState("All categories");
  const [query, setQuery] = useState("");

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSource = source === "All" || product.source === source;
      const matchesCategory = category === "All categories" || product.category === category;
      const matchesQuery = !normalizedQuery || `${product.name} ${product.source} ${product.category} ${product.description}`.toLowerCase().includes(normalizedQuery);
      return matchesSource && matchesCategory && matchesQuery;
    });
  }, [category, products, query, source]);

  return (
    <section id="robotics-catalogue" className="scroll-mt-32 bg-[#f7f9fc] px-4 py-20 md:px-8">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-label-md uppercase tracking-[0.2em] text-[#1769E0]">Robotics catalogue</p>
            <h2 className="mt-2 font-headline-lg text-[#0B1F3A]">Compare public robotics platforms</h2>
            <p className="mt-2 max-w-2xl font-body-md text-[#667085]">
              Browse the product families publicly listed by the three manufacturers shared by your owner. Select a model to send a sourcing request to Compex.
            </p>
          </div>
          <div className="rounded-lg border border-[#dbe4f0] bg-white px-4 py-3 text-sm text-[#344054] shadow-sm">
            <span className="font-mono text-lg font-bold text-[#0B1F3A]">{filteredProducts.length}</span> models shown
          </div>
        </div>

        <div className="mb-8 grid gap-3 rounded-xl border border-[#dbe4f0] bg-white p-4 shadow-sm lg:grid-cols-[1fr_220px]">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by robotics manufacturer">
            {sourceFilters.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSource(item)}
                className={`rounded-full border px-4 py-2 font-label-sm transition-colors ${source === item ? "border-[#0B1F3A] bg-[#0B1F3A] text-white" : "border-[#dbe4f0] text-[#344054] hover:border-[#1769E0] hover:text-[#1769E0]"}`}
                aria-pressed={source === item}
              >
                {item}
              </button>
            ))}
          </div>
          <label className="relative block">
            <span className="sr-only">Search robotics products</span>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search model or use case"
              className="h-10 w-full rounded-lg border border-[#dbe4f0] pl-9 pr-3 text-sm text-[#111c2d] outline-none ring-[#1769E0] placeholder:text-[#98a2b3] focus:ring-2"
            />
          </label>
          <label className="lg:col-span-2">
            <span className="sr-only">Filter by robotics category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-10 w-full rounded-lg border border-[#dbe4f0] bg-white px-3 text-sm text-[#344054] outline-none ring-[#1769E0] focus:ring-2"
            >
              <option>All categories</option>
              {roboticsCategories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <article key={product.slug} className="group flex flex-col rounded-xl border border-[#dbe4f0] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#1769E0] hover:shadow-lg">
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf1ff] font-mono text-sm font-bold text-[#1769E0]">
                    {sourceMark(product.source)}
                  </div>
                  <span className="rounded-full bg-[#f0f3ff] px-3 py-1 font-label-sm text-[11px] uppercase tracking-wide text-[#1769E0]">{product.category}</span>
                </div>
                <p className="font-label-sm uppercase tracking-[0.16em] text-[#667085]">{product.source}</p>
                <h3 className="mt-2 font-headline-sm text-[#0B1F3A]">{product.name}</h3>
                <p className="mt-2 min-h-12 font-body-sm leading-6 text-[#667085]">{product.description}</p>
                <ul className="mt-4 space-y-2 border-t border-[#edf0f4] pt-4">
                  {product.highlights.map((highlight) => (
                    <li key={highlight} className="flex gap-2 font-body-sm text-[#344054]"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#1769E0]" aria-hidden="true" />{highlight}</li>
                  ))}
                </ul>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#edf0f4] pt-4">
                  <a href={product.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-label-sm text-[#667085] hover:text-[#1769E0]">
                    Official source <ExternalLink size={13} aria-hidden="true" />
                  </a>
                  <Link href={`/request-quote?roboticsModel=${encodeURIComponent(product.name)}&manufacturer=${encodeURIComponent(product.source)}`} className="inline-flex items-center gap-1 rounded-lg bg-[#1769E0] px-3 py-2 font-label-sm text-white transition-colors hover:bg-[#1257b8]">
                    Request quote <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#b7c3d5] bg-white px-6 py-16 text-center">
            <Bot className="mx-auto text-[#1769E0]" size={32} aria-hidden="true" />
            <h3 className="mt-3 font-headline-sm text-[#0B1F3A]">No robotics models match those filters</h3>
            <button type="button" onClick={() => { setSource("All"); setCategory("All categories"); setQuery(""); }} className="mt-4 font-label-md text-[#1769E0] hover:underline">Clear filters</button>
          </div>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {Object.entries(roboticsSources).map(([name, sourceInfo]) => (
            <a key={name} href={sourceInfo.url} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-[#dbe4f0] bg-white p-5 transition-colors hover:border-[#1769E0]">
              <div className="flex items-center justify-between gap-3"><span className="font-headline-sm text-[#0B1F3A]">{sourceInfo.shortName}</span><ExternalLink size={16} className="text-[#1769E0]" aria-hidden="true" /></div>
              <p className="mt-2 font-body-sm text-[#667085]">{sourceInfo.description}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
