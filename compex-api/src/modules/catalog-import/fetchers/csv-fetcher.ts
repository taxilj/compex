import { parse } from "csv-parse/sync";
import { readFirstSheetSafely } from "../../../lib/xlsx-safe.js";
import type { CatalogFetcher, RawCatalogItem } from "../types.js";

const HEADER_MAP: Record<string, keyof RawCatalogItem> = {
  mpn: "mpn",
  partnumber: "mpn",
  "part#": "mpn",
  mfrpart: "mpn",
  mfrpartnumber: "mpn",
  manufacturerpartnumber: "mpn",
  mfr: "manufacturer",
  manufacturer: "manufacturer",
  mfgr: "manufacturer",
  name: "name",
  producttitle: "name",
  title: "name",
  desc: "description",
  description: "description",
  category: "category",
  subcategory: "category",
  package: "packageType",
  packagetype: "packageType",
  mounting: "mountingType",
  mountingtype: "mountingType",
  lifecycle: "lifecycleStatus",
  lifecyclestatus: "lifecycleStatus",
  status: "lifecycleStatus",
  datasheet: "datasheetUrl",
  datasheeturl: "datasheetUrl",
  url: "sourceUrl",
  producturl: "sourceUrl",
  sourceid: "sourceProductId",
  sourceproductid: "sourceProductId",
};

const DIGIKEY_RF_SPEC_COLUMNS = [
  "DigiKey Programmable",
  "RF Family/Standard",
  "Protocol",
  "Modulation",
  "Frequency",
  "Data Rate",
  "Power - Output",
  "Sensitivity",
  "Serial Interfaces",
  "Antenna Type",
  "Utilized IC / Part",
  "Memory Size",
  "Voltage - Supply",
  "Current - Receiving",
  "Current - Transmitting",
  "Mounting Type",
  "Operating Temperature",
  "Package / Case",
] as const;

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[\s_-]+/g, "");
}

function stringValue(row: Record<string, unknown>, key: string): string | undefined {
  const value = row[key] ?? Object.entries(row).find(([header]) => header.trim() === key)?.[1];
  if (value === undefined || value === null) return undefined;
  const normalized = String(value).trim();
  return normalized.length > 0 && normalized !== "-" ? normalized : undefined;
}

function safeUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const candidate = value.startsWith("//") ? `https:${value}` : value;
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:" ? candidate : undefined;
  } catch {
    return undefined;
  }
}

function numberValue(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(parsed) ? parsed : undefined;
}

function isDigiKeyRfExport(row: Record<string, unknown>): boolean {
  return Boolean(stringValue(row, "Mfr Part #") && stringValue(row, "RF Family/Standard"));
}

function mapDigiKeyRfRow(row: Record<string, unknown>): RawCatalogItem {
  const mpn = stringValue(row, "Mfr Part #") ?? "";
  const sourceUrl = safeUrl(stringValue(row, "URL"));
  const image = safeUrl(stringValue(row, "Image"));
  const specifications: Record<string, string> = {};
  for (const key of DIGIKEY_RF_SPEC_COLUMNS) {
    const value = stringValue(row, key);
    if (value) specifications[key] = value;
  }

  const internalOffer = {
    supplier: stringValue(row, "Supplier"),
    price: numberValue(stringValue(row, "Price")),
    priceQuantity: numberValue(stringValue(row, "@ qty")),
    stock: numberValue(stringValue(row, "Stock")),
    minimumOrderQuantity: numberValue(stringValue(row, "Min Qty")),
    package: stringValue(row, "Package"),
    sourceUrl,
  };

  return {
    mpn,
    manufacturer: stringValue(row, "Mfr"),
    name: stringValue(row, "Series"),
    description: stringValue(row, "Description"),
    category: "RF Transceiver Modules & Modems",
    packageType: stringValue(row, "Package / Case"),
    mountingType: stringValue(row, "Mounting Type"),
    lifecycleStatus: stringValue(row, "Product Status"),
    datasheetUrl: safeUrl(stringValue(row, "Datasheet")),
    sourceProductId: stringValue(row, "DK Part #"),
    sourceUrl,
    images: image ? [image] : undefined,
    specifications,
    internalOffers: [internalOffer],
  };
}

function mapRow(row: Record<string, unknown>): RawCatalogItem {
  if (isDigiKeyRfExport(row)) return mapDigiKeyRfRow(row);
  const out: Partial<RawCatalogItem> = {};
  for (const [k, v] of Object.entries(row)) {
    const key = HEADER_MAP[normalizeHeader(k)];
    if (key && v !== undefined && v !== "") {
      const value = String(v).trim();
      if (key === "sourceUrl" || key === "datasheetUrl") {
        (out as Record<string, unknown>)[key] = safeUrl(value);
      } else {
        (out as Record<string, unknown>)[key] = value;
      }
    }
  }
  return out as RawCatalogItem;
}

// Admin-uploaded CSV/XLSX — the only fetcher shipped in this pass. It's the
// admin's own curated data (not a scrape of any third party), and the whole
// file fits in memory, so it's always a single page (nextCursor stays
// undefined). Reuses the parsing libraries already used by bom-processor.ts.
export function createCsvFetcher(buffer: Buffer, ext: ".csv" | ".xlsx"): CatalogFetcher {
  return {
    source: "MANUAL_CSV",
    async fetch() {
      const rows: Record<string, unknown>[] =
        ext === ".csv"
          ? (parse(buffer, { columns: true, skip_empty_lines: true, trim: true }) as Record<string, string>[])
          : readFirstSheetSafely(buffer);
      return { items: rows.map(mapRow) };
    },
  };
}
