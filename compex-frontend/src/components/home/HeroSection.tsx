"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Upload, Search } from "lucide-react";
import { listCategories, type CategoryWithChildren } from "@/lib/api/products";
import { Reveal } from "@/components/ui/Reveal";

export function HeroSection() {
  const router = useRouter();
  const [mpn, setMpn] = useState("");
  const [categories, setCategories] = useState<CategoryWithChildren[] | null>(null);
  const [categoriesError, setCategoriesError] = useState(false);

  useEffect(() => {
    let active = true;
    listCategories().then((data) => {
      if (active) setCategories(data);
    }).catch(() => {
      if (active) setCategoriesError(true);
    });
    return () => { active = false; };
  }, []);

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = mpn.trim().toUpperCase();
    if (normalized) router.push(`/products/${encodeURIComponent(normalized)}`);
  };

  return (
    <section className="relative w-full overflow-hidden border-b border-[#E4E7EC] bg-[#F7F9FC]">
      <div className="hero-grid-backdrop pointer-events-none absolute inset-y-0 left-0 w-[62%] opacity-80" aria-hidden="true" />
      <div className="hero-orb pointer-events-none absolute -right-32 -top-32 h-[520px] w-[520px] rounded-full" aria-hidden="true" />
      <div className="max-w-[1280px] mx-auto px-4 md:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] xl:grid-cols-[1fr_1.2fr] gap-10 lg:gap-16 items-center">
        <Reveal className="relative z-10">
          <p className="font-mono-label text-[#1769E0] uppercase tracking-wider text-xs mb-4">Compex Solution · Electronic component sourcing</p>

          <h1 className="font-display-lg text-[#0B1F3A] leading-[1.05] mb-5 tracking-tight">
            Find your components.
            <br />
            Send one enquiry.
          </h1>

          <p className="font-body-lg text-[#44474d] mb-8 max-w-xl">
            Search by part number or upload your BOM. Share your quantities and delivery city, and Compex will help source the components for your business.
          </p>

          <form onSubmit={submitSearch} className="w-full max-w-xl flex items-stretch gap-0 border-2 border-[#0B1F3A]/15 rounded overflow-hidden bg-white transition-[border-color,box-shadow] duration-300 focus-within:border-[#1769E0] focus-within:shadow-[0_12px_30px_rgba(23,105,224,0.12)]">
            <div className="flex-1 flex items-center px-4 gap-3">
              <Search size={20} className="text-[#75777e] shrink-0" />
              <input
                id="hero-mpn-search"
                name="q"
                aria-label="Search components by exact MPN or part number"
                className="w-full bg-transparent border-none outline-none py-5 font-mono-label text-[16px] text-[#111c2d] placeholder:text-[#75777e] placeholder:font-body-md"
                placeholder="e.g. STM32F103C8T6"
                value={mpn}
                onChange={(event) => setMpn(event.target.value)}
              />
            </div>
            <button type="submit" className="button-interactive bg-[#0B1F3A] hover:bg-[#1769E0] text-white px-7 font-label-md flex items-center gap-2 whitespace-nowrap">
              Search <ArrowRight size={16} />
            </button>
          </form>

          <p className="font-body-sm text-[#44474d] mt-3">Serving buyers in India and export markets. No account needed to send an enquiry.</p>

          {categories && categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-8">
              {categories.map((category) => (
                <Link key={category.id} href={`/products?categoryId=${encodeURIComponent(category.id)}`} className="tag interactive-lift hover:border-[#1769E0] hover:text-[#1769E0]">
                  {category.name}
                </Link>
              ))}
            </div>
          )}
          {categoriesError && (
            <p className="mt-6 font-body-sm text-[#44474d]">
              Category shortcuts are temporarily unavailable. <Link href="/categories" className="text-[#1769E0] hover:underline">Browse all categories</Link>
            </p>
          )}

          <div className="flex flex-wrap gap-3 mt-8">
            <Link href="/request-quote" className="button-interactive bg-[#1769E0] text-white px-6 py-3 rounded font-label-md hover:bg-[#1257b8] flex items-center gap-2">
              Request a Quote
              <ArrowRight size={16} />
            </Link>
            <Link href="/request-quote?mode=bom" className="button-interactive border border-[#0B1F3A] text-[#0B1F3A] px-6 py-3 rounded font-label-md hover:bg-[#0B1F3A] hover:text-white flex items-center gap-2">
              <Upload size={16} />
              Upload a BOM
            </Link>
          </div>
        </Reveal>

        <Reveal className="relative z-10 w-full h-[220px] sm:h-[280px] lg:h-full self-stretch overflow-hidden lg:-mr-4 xl:-mr-8" delay={120}>
          <Image
            src="/images/hero/electronics-components-hero-transparent.png"
            alt="Electronic components including ICs, semiconductor packages, connectors, and passive components"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-right hero-visual-animated"
          />
        </Reveal>
      </div>
    </section>
  );
}
