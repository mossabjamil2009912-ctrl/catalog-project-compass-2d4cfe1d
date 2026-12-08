import type { BrandDoc } from "@/lib/brand-docs";
import { isManual } from "@/lib/catalog-manuals";
import warrantyPdf from "@/assets/suntech/limited-warranty-2026.pdf.asset.json";
import warrantyCover from "@/assets/suntech/limited-warranty-2026.jpg.asset.json";
import { updatedCatalogAssets } from "@/lib/catalog-updates";
import { uniqueDocuments } from "@/lib/document-list";

/** Official 2026 global limited warranty; its product list names both STPXXXS-C72/Ns+ and STPXXXS-D66-Nsh+. */
const SUNTECH_WARRANTY = { title: "Suntech Limited Warranty for PV Modules — 2026 Global", language: "en", url: warrantyPdf.url, asset_url: warrantyPdf.url, cover: warrantyCover.url, doc_type: "warranty", source_page: "https://www.suntech-power.com/download/Product-Warranty/2026-Special-for-Global-Market-EN.pdf" };

/** Suntech TOPCon panels, listed directly by power range (no family bar). */
export const SUNTECH_FAMILIES = [
  { id: "all", label: "ألواح سنتك", description: "N-Type TOPCon bifacial", models: ["580-600W", "700-735W"] },
] as const;

export type SuntechModel = (typeof SUNTECH_FAMILIES)[number]["models"][number];

/** Datasheets match by series (C72 / D66) or power range; the global installation manual covers both. */
export function suntechModels(c: { title: string; keywords: string }): SuntechModel[] {
  const t = c.title.toUpperCase();
  const k = `${c.title} ${c.keywords}`.toUpperCase();
  if (/MANUAL|دليل/.test(t)) return /C72/.test(k) && /D66/.test(k) ? ["580-600W", "700-735W"] : [];
  if (/580-600W|C72/.test(t) || (!/D66/.test(k) && /C72/.test(k))) return ["580-600W"];
  if (/70\d-7\d\dW|71\d-7\d\dW|D66/.test(t) || /D66/.test(k)) return ["700-735W"];
  return [];
}

export function allSuntechDocuments(
  catalogs: { id: string; title: string; keywords: string; language: string; url: string; cover: string | null }[],
  model: SuntechModel,
): BrandDoc[] {
  const manualId = "20185a76-07b9-4cb9-aef0-4cd1bc8c0f04";
  const manual = updatedCatalogAssets[manualId];
  const docs = catalogs.filter((c) => suntechModels(c).includes(model) && c.id !== manualId)
    .map((c) => ({ id: c.id, catalog_id: c.id, title: c.title, language: c.language, url: c.url, cover: c.cover, product: model, doc_type: isManual(c) ? "manual" : "datasheet" }) as BrandDoc)
    .concat([{ ...SUNTECH_WARRANTY, id: `suntech-warranty-2026-${model}`, product: model }]);
  if (manual) docs.push({ id: manualId, catalog_id: manualId, product: model, title: "Suntech Global Installation Manual — V2026_EN A0", doc_type: "manual", language: "en", url: manual.file, cover: manual.cover });
  return uniqueDocuments(docs);
}
