import type { BackendProduct } from "./api/products";

export interface CompareProduct {
  id: string;
  mpn: string;
  name: string;
  description: string;
  manufacturer: string;
  category: string;
  packageType: string;
  mountingType: string;
  lifecycleStatus: string;
  datasheetUrl: string;
  imageUrl: string;
  specifications: Array<{ name: string; value: string }>;
}

export const PRODUCT_COMPARE_KEY = "compex.product-compare.v1";
export const MAX_COMPARE_PRODUCTS = 3;

export function toCompareProduct(product: BackendProduct): CompareProduct {
  return {
    id: product.id,
    mpn: product.mpn,
    name: product.name ?? "",
    description: product.description ?? "",
    manufacturer: product.manufacturer?.name ?? "",
    category: product.category?.name ?? "",
    packageType: product.packageType ?? "",
    mountingType: product.mountingType ?? "",
    lifecycleStatus: product.lifecycleStatus ?? "",
    datasheetUrl: product.datasheetUrl ?? "",
    imageUrl: product.images[0] ?? "",
    specifications: Object.entries(product.specifications ?? {})
      .filter(([name]) => !/internal|private|admin|provider|supplier|vendor|cost|price|margin|moq|stock/i.test(name))
      .slice(0, 30)
      .map(([name, value]) => ({ name, value: String(value) })),
  };
}

export function readComparedProducts(storage?: Storage): CompareProduct[] {
  try {
    const source = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!source) return [];
    const parsed: unknown = JSON.parse(source.getItem(PRODUCT_COMPARE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CompareProduct => Boolean(item && typeof item === "object" && typeof (item as CompareProduct).mpn === "string")).slice(0, MAX_COMPARE_PRODUCTS);
  } catch {
    return [];
  }
}

export function writeComparedProducts(items: CompareProduct[], storage?: Storage): CompareProduct[] {
  const unique = items.filter((item, index, list) => list.findIndex((candidate) => candidate.id === item.id) === index).slice(0, MAX_COMPARE_PRODUCTS);
  try {
    const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    target?.setItem(PRODUCT_COMPARE_KEY, JSON.stringify(unique));
  } catch {
    // Compare is an enhancement; storage failures must not affect catalogue browsing.
  }
  return unique;
}

export function toggleComparedProduct(product: CompareProduct, storage?: Storage): { items: CompareProduct[]; added: boolean; full: boolean } {
  const current = readComparedProducts(storage);
  const existingIndex = current.findIndex((item) => item.id === product.id);
  if (existingIndex >= 0) {
    current.splice(existingIndex, 1);
    return { items: writeComparedProducts(current, storage), added: false, full: false };
  }
  if (current.length >= MAX_COMPARE_PRODUCTS) return { items: current, added: false, full: true };
  return { items: writeComparedProducts([...current, product], storage), added: true, full: false };
}

export function clearComparedProducts(storage?: Storage): void {
  try {
    const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    target?.removeItem(PRODUCT_COMPARE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
}

export function notifyProductCompareChanged(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("compex:product-compare-changed"));
}
