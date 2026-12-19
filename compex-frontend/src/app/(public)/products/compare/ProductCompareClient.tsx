"use client";

import Link from "next/link";
import { ArrowRight, Check, ExternalLink, GitCompareArrows, Package, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ImageWithFallback } from "@/components/ui/ImageWithFallback";
import { clearComparedProducts, notifyProductCompareChanged, readComparedProducts, type CompareProduct, writeComparedProducts } from "@/lib/product-compare";

const fieldRows: Array<{ label: string; key: keyof CompareProduct }> = [
  { label: "Manufacturer", key: "manufacturer" },
  { label: "Category", key: "category" },
  { label: "Package", key: "packageType" },
  { label: "Mounting", key: "mountingType" },
  { label: "Lifecycle", key: "lifecycleStatus" },
  { label: "Description", key: "description" },
];

export default function ProductCompareClient() {
  const [products, setProducts] = useState<CompareProduct[]>([]);

  useEffect(() => {
    const refresh = () => setProducts(readComparedProducts());
    const timer = window.setTimeout(refresh, 0);
    window.addEventListener("compex:product-compare-changed", refresh);
    return () => {
      window.removeEventListener("compex:product-compare-changed", refresh);
      window.clearTimeout(timer);
    };
  }, []);

  const specificationNames = useMemo(() => {
    const names = new Set<string>();
    products.forEach((product) => product.specifications.forEach((specification) => names.add(specification.name)));
    return [...names].slice(0, 40);
  }, [products]);

  const remove = (id: string) => {
    setProducts(writeComparedProducts(products.filter((product) => product.id !== id)));
    notifyProductCompareChanged();
  };

  const clear = () => {
    clearComparedProducts();
    setProducts([]);
    notifyProductCompareChanged();
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 md:px-8">
      <nav className="mb-8 flex items-center gap-2 text-xs text-[#44474d]" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-[#1769E0]">Home</Link><span>/</span>
        <Link href="/products" className="hover:text-[#1769E0]">Products</Link><span>/</span>
        <span className="text-[#111c2d]">Compare</span>
      </nav>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs uppercase tracking-[0.18em] text-[#1769E0]">Catalogue decision tool</p>
          <h1 className="font-headline-lg text-[#0B1F3A]">Compare components</h1>
          <p className="mt-2 max-w-2xl font-body-md text-[#44474d]">Review up to three public catalogue products side by side, then send the exact shortlist to Compex for sourcing.</p>
        </div>
        {products.length > 0 && <button type="button" onClick={clear} className="inline-flex items-center gap-2 rounded border border-[#E4E7EC] px-4 py-2 font-label-md text-sm text-[#44474d] hover:border-[#F04438] hover:text-[#B42318]"><Trash2 size={15} /> Clear comparison</button>}
      </div>

      {products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#B9D4FF] bg-[#F7FAFF] px-6 py-16 text-center">
          <GitCompareArrows size={42} className="mx-auto mb-4 text-[#1769E0]" />
          <h2 className="font-headline-md text-[#0B1F3A]">Your comparison is empty</h2>
          <p className="mx-auto mt-2 max-w-md font-body-sm text-[#44474d]">Use Compare on any catalogue product. Your shortlist stays on this browser while you research.</p>
          <Link href="/products" className="mt-6 inline-flex items-center gap-2 rounded bg-[#1769E0] px-5 py-3 font-label-md text-white hover:bg-[#1257b8]">Browse products <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#E4E7EC] bg-white shadow-sm">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E4E7EC] bg-[#F8FAFC]">
                <th className="w-40 p-4 font-label-sm uppercase tracking-wider text-[#667085]">Specification</th>
                {products.map((product) => (
                  <th key={product.id} className="min-w-[220px] p-4 align-top">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border border-[#E4E7EC] bg-[#F0F3FF]">
                        <ImageWithFallback src={product.imageUrl} alt={product.name || product.mpn} width={80} height={80} className="h-full w-full object-contain p-2" fallback={<Package size={28} className="text-[#0B1F3A]/20" />} />
                      </div>
                      <button type="button" onClick={() => remove(product.id)} className="text-[#667085] hover:text-[#B42318]" aria-label={`Remove ${product.mpn} from comparison`}><Trash2 size={16} /></button>
                    </div>
                    <Link href={`/products/${encodeURIComponent(product.mpn)}`} className="font-mono text-lg font-bold text-[#1769E0] hover:underline">{product.mpn}</Link>
                    {product.name && <p className="mt-1 font-body-sm text-[#44474d]">{product.name}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={`/request-quote?mpn=${encodeURIComponent(product.mpn)}&manufacturer=${encodeURIComponent(product.manufacturer)}`} className="inline-flex items-center gap-1.5 rounded bg-[#1769E0] px-3 py-2 font-label-sm text-xs text-white hover:bg-[#1257b8]">Get quote <ArrowRight size={13} /></Link>
                      {product.datasheetUrl && <a href={product.datasheetUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded border border-[#E4E7EC] px-3 py-2 font-label-sm text-xs text-[#44474d] hover:border-[#1769E0] hover:text-[#1769E0]">Datasheet <ExternalLink size={13} /></a>}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fieldRows.map(({ label, key }) => (
                <tr key={key} className="border-b border-[#E4E7EC]">
                  <th className="bg-[#F8FAFC] p-4 align-top font-label-sm text-[#44474d]">{label}</th>
                  {products.map((product) => <td key={product.id} className="p-4 align-top font-body-sm text-[#111c2d]">{String(product[key] || "—")}</td>)}
                </tr>
              ))}
              {specificationNames.map((name) => (
                <tr key={name} className="border-b border-[#E4E7EC] last:border-0">
                  <th className="bg-[#F8FAFC] p-4 align-top font-label-sm text-[#44474d]">{name}</th>
                  {products.map((product) => {
                    const value = product.specifications.find((specification) => specification.name === name)?.value;
                    return <td key={product.id} className="p-4 align-top font-body-sm text-[#111c2d]">{value || "—"}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center gap-2 border-t border-[#E4E7EC] bg-[#F7FAFF] px-5 py-4 font-body-sm text-[#344054]"><Check size={16} className="text-[#12B76A]" /> Compex sourcing support is available for every selected component.</div>
        </div>
      )}
    </div>
  );
}
