import { describe, expect, it } from "vitest";
import { addToRfqCart, MAX_RFQ_CART_ITEMS, mergeRfqCartItems, readRfqCart, RFQ_CART_KEY, removeFromRfqCart, writeRfqCart } from "./rfq-cart";

function storage(): Storage {
  const values = new Map<string, string>();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key), clear: () => values.clear(), key: (index) => [...values.keys()][index] ?? null, get length() { return values.size; } } as Storage;
}

describe("RFQ cart", () => {
  it("normalizes, deduplicates, and sums quantities", () => {
    expect(mergeRfqCartItems([{ mpn: " stm32 ", manufacturer: "ST", quantity: 2 }, { mpn: "STM32", manufacturer: "ST", quantity: 3 }])).toEqual([{ mpn: "stm32", manufacturer: "ST", description: "", quantity: 5 }]);
  });

  it("keeps the cart bounded and supports safe removal", () => {
    const items = Array.from({ length: MAX_RFQ_CART_ITEMS + 4 }, (_, index) => ({ mpn: `P-${index}`, quantity: 1 }));
    expect(mergeRfqCartItems(items)).toHaveLength(MAX_RFQ_CART_ITEMS);
    const target = storage();
    writeRfqCart([{ mpn: "A", quantity: 1 }, { mpn: "B", quantity: 1 }], target);
    removeFromRfqCart(0, target);
    expect(readRfqCart(target).map((item) => item.mpn)).toEqual(["B"]);
    expect(target.getItem(RFQ_CART_KEY)).toContain("B");
  });

  it("adds the same catalogue line instead of creating duplicates", () => {
    const target = storage();
    addToRfqCart({ mpn: "A", manufacturer: "M", quantity: 1 }, target);
    addToRfqCart({ mpn: "A", manufacturer: "M", quantity: 4 }, target);
    expect(readRfqCart(target)[0].quantity).toBe(5);
  });
});
