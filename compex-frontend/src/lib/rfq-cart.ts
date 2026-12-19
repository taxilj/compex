export interface RfqCartItem {
  mpn: string;
  manufacturer: string;
  description: string;
  quantity: number;
  productId?: string;
  imageUrl?: string;
  packageType?: string;
}

export const RFQ_CART_KEY = "compex.rfq-cart.v1";
export const MAX_RFQ_CART_ITEMS = 100;

function cleanText(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function safeQuantity(value: unknown): number {
  const quantity = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(quantity) || quantity < 1) return 1;
  return Math.min(quantity, 2_147_483_647);
}

export function normalizeRfqCartItem(value: Partial<RfqCartItem>): RfqCartItem | null {
  const mpn = cleanText(value.mpn, 200);
  if (!mpn) return null;
  const item: RfqCartItem = {
    mpn,
    manufacturer: cleanText(value.manufacturer, 200),
    description: cleanText(value.description, 1000),
    quantity: safeQuantity(value.quantity),
  };
  const productId = cleanText(value.productId, 80);
  const imageUrl = cleanText(value.imageUrl, 2000);
  const packageType = cleanText(value.packageType, 100);
  if (productId) item.productId = productId;
  if (imageUrl) item.imageUrl = imageUrl;
  if (packageType) item.packageType = packageType;
  return item;
}

function itemKey(item: Pick<RfqCartItem, "mpn" | "manufacturer">): string {
  return `${item.mpn.toUpperCase()}::${item.manufacturer.toUpperCase()}`;
}

export function mergeRfqCartItems(items: Array<Partial<RfqCartItem>>): RfqCartItem[] {
  const merged = new Map<string, RfqCartItem>();
  for (const raw of items) {
    const item = normalizeRfqCartItem(raw);
    if (!item) continue;
    const key = itemKey(item);
    const previous = merged.get(key);
    if (!previous) {
      merged.set(key, item);
      continue;
    }
    previous.quantity = Math.min(previous.quantity + item.quantity, 2_147_483_647);
    if (!previous.description && item.description) previous.description = item.description;
    if (!previous.imageUrl && item.imageUrl) previous.imageUrl = item.imageUrl;
    if (!previous.packageType && item.packageType) previous.packageType = item.packageType;
  }
  return [...merged.values()].slice(0, MAX_RFQ_CART_ITEMS);
}

export function readRfqCart(storage?: Storage): RfqCartItem[] {
  try {
    const source = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!source) return [];
    const parsed: unknown = JSON.parse(source.getItem(RFQ_CART_KEY) ?? "[]");
    return Array.isArray(parsed) ? mergeRfqCartItems(parsed as Array<Partial<RfqCartItem>>) : [];
  } catch {
    return [];
  }
}

export function writeRfqCart(items: Array<Partial<RfqCartItem>>, storage?: Storage): RfqCartItem[] {
  const merged = mergeRfqCartItems(items);
  try {
    const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    target?.setItem(RFQ_CART_KEY, JSON.stringify(merged));
  } catch {
    // Private browsing and storage-quota failures should never block quoting.
  }
  return merged;
}

export function addToRfqCart(item: Partial<RfqCartItem>, storage?: Storage): RfqCartItem[] {
  return writeRfqCart([...readRfqCart(storage), item], storage);
}

export function removeFromRfqCart(index: number, storage?: Storage): RfqCartItem[] {
  const items = readRfqCart(storage).filter((_, itemIndex) => itemIndex !== index);
  return writeRfqCart(items, storage);
}

export function clearRfqCart(storage?: Storage): void {
  try {
    const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    target?.removeItem(RFQ_CART_KEY);
  } catch {
    // Keep the form usable if storage is unavailable.
  }
}

export function notifyRfqCartChanged(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("compex:rfq-cart-changed"));
}
