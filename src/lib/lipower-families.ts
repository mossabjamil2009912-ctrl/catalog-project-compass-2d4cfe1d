import type { BrandDoc } from "@/lib/brand-docs";
import { isManual } from "@/lib/catalog-manuals";
import { uniqueDocuments } from "@/lib/document-list";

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

export function allLipowerDocuments(
  catalogs: { id: string; title: string; keywords: string; language: string; url: string; cover: string | null }[],
  model: LipowerModel,
): BrandDoc[] {
  return uniqueDocuments(catalogs.filter((c) => lipowerModel(c.title) === model)
    .map((c) => ({ id: c.id, catalog_id: c.id, title: c.title, language: c.language, url: c.url, cover: c.cover, product: model, doc_type: isManual(c) ? "manual" : "datasheet" })));
}
