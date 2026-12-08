import type { BrandDoc } from "@/lib/brand-docs";
import { isManual } from "@/lib/catalog-manuals";
import { mergeProductDocuments } from "@/lib/document-list";
import smhManual from "@/assets/brand-docs/lipower/smh-manual.pdf.asset.json";
import smhManualCover from "@/assets/brand-docs/lipower/smh-manual.webp.asset.json";

/** Li Power hybrid inverters, listed directly by capacity (no family bar). */
export const LIPOWER_FAMILIES = [
  { id: "all", label: "انفرترات لي باور الهجينة", description: "Single phase hybrid", models: ["1.6kW", "3kW", "4kW", "6.2kW", "11kW"] },
] as const;

export type LipowerModel = (typeof LIPOWER_FAMILIES)[number]["models"][number];

/** Exact match by model code (2012EMH, 3024EMH, BZ4024, BZ6248, BZ11048) or capacity in the title. */
export function lipowerModel(text: string): LipowerModel | null {
  const v = text.toUpperCase().replace(/\s+/g, "");
  const codes: [RegExp, LipowerModel][] = [
    [/2012EMH/, "1.6kW"], [/3024EMH/, "3kW"], [/BZ4024/, "4kW"], [/BZ6248/, "6.2kW"], [/BZ11048/, "11kW"],
  ];
  const byCode = codes.find(([p]) => p.test(v))?.[1];
  if (byCode) return byCode;
  const kw = v.match(/(?:^|[^\d.])(1\.6|3|4|6\.2|11)KW/)?.[1];
  return kw ? (`${kw}kW` as LipowerModel) : null;
}

/**
 * Official OEM (Techfine BH series) user manual; its datasheet names 4024SMH, 6248SMH and 11048MH
 * with specs identical to the Li Power BZ sheets. Not for 2012EMH/3024EMH (not covered).
 */
export const LIPOWER_OFFICIAL_DOCS: BrandDoc[] = (["4kW", "6.2kW", "11kW"] as const).map((product) => ({
  id: "lipower-smh-manual", doc_type: "manual", product, title: "BZ4024 / BZ6248 / BZ11048 (SMH) — User & Installation Manual",
  language: "en", url: "https://techfinepv.com/wp-content/uploads/BH-SERIES_UM.pdf", asset_url: smhManual.url, cover: smhManualCover.url,
  page_count: 40, supported_models: [product],
}));

export function allLipowerDocuments(
  catalogs: { id: string; title: string; keywords: string; language: string; url: string; cover: string | null }[],
  model: LipowerModel,
): BrandDoc[] {
  const official = LIPOWER_OFFICIAL_DOCS.filter((d) => d.product === model);
  return mergeProductDocuments(catalogs.filter((c) => lipowerModel(c.title) === model)
    .map((c) => ({ id: c.id, catalog_id: c.id, title: c.title, language: c.language, url: c.url, cover: c.cover, product: model, doc_type: isManual(c) ? "manual" : "datasheet" })), official, true);
}
