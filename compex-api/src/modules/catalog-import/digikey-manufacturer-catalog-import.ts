import { prisma } from "../../lib/prisma.js";
import { fetchDigiKeyManufacturers, createDigiKeyManufacturerCatalogFetcher } from "./fetchers/digikey-fetcher.js";
import { runImport } from "./run-import.js";

export const DIGIKEY_MANUFACTURER_CATALOG_IMPORT_SOURCE = "DIGIKEY_MANUFACTURER_CATALOG";

export interface DigiKeyManufacturerCatalogImportResult {
  manufacturerName: string;
  pages: number;
  pageSize: number;
  itemsProcessed: number;
  itemsCreated: number;
  itemsUpdated: number;
  itemsFailed: number;
  runId: string;
}

// The official manufacturers endpoint supplies the stable numeric ID required
// by KeywordSearch. Resolve the exact display name first so a fuzzy search can
// never silently import a different manufacturer.
export async function importDigiKeyManufacturerCatalog(
  manufacturerName: string,
  pages: number,
): Promise<DigiKeyManufacturerCatalogImportResult> {
  const requestedName = manufacturerName.trim();
  const manufacturers = await fetchDigiKeyManufacturers();
  const manufacturer = manufacturers.find((entry) => entry.name.toLowerCase() === requestedName.toLowerCase());
  if (!manufacturer) throw new Error(`DigiKey manufacturer not found: ${requestedName}`);

  const run = await prisma.catalogImportRun.create({ data: { source: DIGIKEY_MANUFACTURER_CATALOG_IMPORT_SOURCE } });
  const fetcher = createDigiKeyManufacturerCatalogFetcher(
    { manufacturerId: manufacturer.id, manufacturerName: manufacturer.name, keywords: manufacturer.name },
    pages,
  );
  await runImport(fetcher, run.id);
  const completed = await prisma.catalogImportRun.findUniqueOrThrow({ where: { id: run.id } });

  return {
    manufacturerName: manufacturer.name,
    pages,
    pageSize: 50,
    itemsProcessed: completed.itemsProcessed,
    itemsCreated: completed.itemsCreated,
    itemsUpdated: completed.itemsUpdated,
    itemsFailed: completed.itemsFailed,
    runId: run.id,
  };
}
