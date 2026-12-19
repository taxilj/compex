"use client";

import Link from "next/link";
import { Check, GitCompareArrows, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import type { BackendProduct } from "@/lib/api/products";
import { addToRfqCart, notifyRfqCartChanged, readRfqCart } from "@/lib/rfq-cart";
import { notifyProductCompareChanged, readComparedProducts, toggleComparedProduct, toCompareProduct } from "@/lib/product-compare";

export function ProductActions({ product, compact = false }: { product: BackendProduct; compact?: boolean }) {
  const [cartCount, setCartCount] = useState(0);
  const [compared, setCompared] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => {
      setCartCount(readRfqCart().length);
      setCompared(readComparedProducts().some((item) => item.id === product.id));
    };
    const timer = window.setTimeout(refresh, 0);
    window.addEventListener("compex:rfq-cart-changed", refresh);
    window.addEventListener("compex:product-compare-changed", refresh);
    return () => {
      window.removeEventListener("compex:rfq-cart-changed", refresh);
      window.removeEventListener("compex:product-compare-changed", refresh);
      window.clearTimeout(timer);
    };
  }, [product.id]);

  const addProduct = () => {
    const items = addToRfqCart({
      mpn: product.mpn,
      manufacturer: product.manufacturer?.name ?? "",
      description: product.description ?? product.name ?? "",
      quantity: 1,
      productId: product.id,
      imageUrl: product.images[0] ?? "",
      packageType: product.packageType ?? "",
    });
    setCartCount(items.length);
    notifyRfqCartChanged();
    setNotice("Added to RFQ cart");
    window.setTimeout(() => setNotice(null), 2200);
  };

  const toggleCompare = () => {
    const result = toggleComparedProduct(toCompareProduct(product));
    setCompared(result.added || result.items.some((item) => item.id === product.id));
    notifyProductCompareChanged();
    setNotice(result.full ? "Compare supports up to 3 products" : result.added ? "Added to comparison" : "Removed from comparison");
    window.setTimeout(() => setNotice(null), 2200);
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 ${compact ? "justify-end" : ""}`}>
      <button type="button" onClick={addProduct} className="inline-flex items-center gap-1.5 rounded border border-[#1769E0] px-3 py-1.5 font-label-sm text-xs text-[#1769E0] transition-colors hover:bg-[#F0F6FF]" aria-label={`Add ${product.mpn} to RFQ cart`}>
        <ShoppingCart size={14} /> Add to RFQ{cartCount > 0 ? ` (${cartCount})` : ""}
      </button>
      <button type="button" onClick={toggleCompare} className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 font-label-sm text-xs transition-colors ${compared ? "border-[#0B1F3A] bg-[#0B1F3A] text-white" : "border-[#E4E7EC] text-[#44474d] hover:border-[#1769E0] hover:text-[#1769E0]"}`} aria-pressed={compared} aria-label={`${compared ? "Remove" : "Add"} ${product.mpn} ${compared ? "from" : "to"} comparison`}>
        {compared ? <Check size={14} /> : <GitCompareArrows size={14} />}
        {compared ? "Compared" : "Compare"}
      </button>
      {notice && <span className="sr-only" role="status">{notice}</span>}
      {cartCount > 0 && <Link href="/request-quote?fromCart=1" className="sr-only">Open RFQ cart</Link>}
    </div>
  );
}
