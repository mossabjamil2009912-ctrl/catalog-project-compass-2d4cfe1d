import type { BrandDoc } from "@/lib/brand-docs";
import { isManual } from "@/lib/catalog-manuals";
import { mergeProductDocuments } from "@/lib/document-list";
import pdfMay from "@/assets/brand-docs/hithium/heroee16-2026-05.pdf.asset.json";
import coverMay from "@/assets/brand-docs/hithium/heroee16-2026-05.webp.asset.json";
import pdfOct from "@/assets/brand-docs/hithium/heroee16-2026-10.pdf.asset.json";
import coverOct from "@/assets/brand-docs/hithium/heroee16-2026-10.webp.asset.json";
import neoDs from "@/assets/brand-docs/hithium/neopower4-datasheet.pdf.asset.json";
import neoDsCover from "@/assets/brand-docs/hithium/neopower4-datasheet.webp.asset.json";
import neoUm from "@/assets/brand-docs/hithium/neopower4-manual.pdf.asset.json";
import neoUmCover from "@/assets/brand-docs/hithium/neopower4-manual.webp.asset.json";
import instPdf from "@/assets/brand-docs/hithium/heroee16-install-manual.pdf.asset.json";
import instCover from "@/assets/brand-docs/hithium/heroee16-install-manual.webp.asset.json";
import warPdf from "@/assets/brand-docs/hithium/heroee16-warranty.pdf.asset.json";
import warCover from "@/assets/brand-docs/hithium/heroee16-warranty.webp.asset.json";
import legendDs from "@/assets/brand-docs/hithium/legend112c-datasheet.pdf.asset.json";
import legendDsCover from "@/assets/brand-docs/hithium/legend112c-datasheet.webp.asset.json";
import cellPdf from "@/assets/brand-docs/hithium/cell314-datasheet.pdf.asset.json";
import cellCover from "@/assets/brand-docs/hithium/cell314-datasheet.webp.asset.json";
import deyeLv from "@/assets/brand-docs/deye/battery-lv.pdf.asset.json";
import deyeLvC from "@/assets/brand-docs/deye/battery-lv.webp.asset.json";
import solisBat from "@/assets/brand-docs/solis/battery-matching.pdf.asset.json";
import solisBatC from "@/assets/brand-docs/solis/battery-matching.webp.asset.json";

/** Official hithium.com files whose content names the model explicitly. */
export const HITHIUM_OFFICIAL_DOCS: BrandDoc[] = [
  { id: "hithium-heroee16-2026-10", doc_type: "datasheet", product: "MaxPower 16", title: "HeroEE 16 — Datasheet 2026-10 (16–240kWh)", language: "en",
    url: "https://cn.hithium.com/bocupload/2026/10/14/17919551493351rbeku.pdf", asset_url: pdfOct.url, cover: coverOct.url, page_count: 2, supported_models: ["HeroEE 16"] },
  { id: "hithium-heroee16-2026-05", doc_type: "datasheet", product: "MaxPower 16", title: "HeroEE 16 — Datasheet 2026-05 (16–256kWh, UL 1973 / UL 9540A)", language: "en",
    url: "https://www.hithium.com/bocupload/2026/05/25/17796982052285gyd2k.pdf", asset_url: pdfMay.url, cover: coverMay.url, page_count: 2, supported_models: ["HeroEE 16"] },
  { id: "hithium-heroee16-install-manual", doc_type: "manual", product: "MaxPower 16", title: "HeroEE 16 — Installation & Operation Manual V1.0", language: "en",
    url: "https://cdn.shopify.com/s/files/1/0249/3507/1834/files/hithium_bat_heroee-16_manual-install_au_en_v1.0_20260501.pdf", asset_url: instPdf.url, cover: instCover.url, page_count: 34, supported_models: ["HeroEE 16"] },
  { id: "hithium-heroee16-warranty", doc_type: "warranty", product: "MaxPower 16", title: "HeroEE 16 — Limited Warranty Terms (5-year product, 10-year performance)", language: "en",
    url: "https://eshraq.com.sa/wp-content/uploads/2026/11/HITHIUM-Saudi-Arabia-Warranty-Terms-20260820.pdf", asset_url: warPdf.url, cover: warCover.url, page_count: 4, supported_models: ["HeroEE 16"] },
  { id: "hithium-neopower4-datasheet", doc_type: "datasheet", product: "NeoPower 4", title: "HeroEE NeoPower 4 — Datasheet (12.8V 314Ah)", language: "en",
    url: "https://solar.com.bd/wp-content/uploads/assets/files/hithium-heroee-neopower-4-l12314es-datasheet.pdf", asset_url: neoDs.url, cover: neoDsCover.url, page_count: 2, supported_models: ["NeoPower 4"] },
  { id: "hithium-neopower4-manual", doc_type: "manual", product: "NeoPower 4", title: "HeroEE L12314 (NeoPower 4) — User Manual V1.0", language: "en",
    url: "https://solar.com.bd/wp-content/uploads/assets/files/hithium-heroee-neopower-4-l12314es-user-manual.pdf", asset_url: neoUm.url, cover: neoUmCover.url, page_count: 10, supported_models: ["NeoPower 4"] },
  { id: "hithium-legend112c-datasheet", doc_type: "datasheet", product: "LEGEND 112C", title: "HeroEE LEGEND 112C — Datasheet (112.5kWh C&I)", language: "en",
    url: "https://kbeenergy.me/wp-content/uploads/2026/03/3_1_LEGEND-112C-CI-1.pdf", asset_url: legendDs.url, cover: legendDsCover.url, page_count: 2, supported_models: ["LEGEND 112C"] },
  // Shared ids: each file shows once in the brand view and under every listed model.
  ...(["NeoPower 4", "MaxPower 16", "LEGEND 112C", "LEGEND 112S"] as const).map((m): BrandDoc => ({ id: "hithium-cell314-datasheet", doc_type: "guide", product: m, title: "HiTHIUM 314Ah LFP Cell (LFP71173207) — Datasheet", language: "en",
    url: "https://www.lifepo4cells.eu/docs/hithium-lfp71173207-314ah-lifepo4-cell-datasheet.pdf", asset_url: cellPdf.url, cover: cellCover.url, page_count: 2, supported_models: [m] })),
  { id: "hithium-deye-lv-list", doc_type: "guide", product: "MaxPower 16", title: "Deye — Approved LV Battery List (HeroEE MaxPower 16)", language: "en",
    url: "https://www.deyeinverter.com/deyeinverter/2026/12/04/Deye-Approved-Battery-list-DY-LV48-0133-1.pdf", asset_url: deyeLv.url, cover: deyeLvC.url, page_count: 10, supported_models: ["MaxPower 16"] },
  ...(["MaxPower 16", "LEGEND 112C"] as const).map((m): BrandDoc => ({ id: "hithium-solis-matching", doc_type: "guide", product: m, title: "Solis — Battery Matching List (HeroEE 16 / LEGEND 112C)", language: "en",
    url: "https://cmsdata.solisinverters.com/uploads/file/Solis-Battery-Matching-GLOBAL-Pamphlet.pdf", asset_url: solisBat.url, cover: solisBatC.url, page_count: 34, supported_models: [m] })),
];

/** Grouping mirrors HiTHIUM / HeroEE official product classification. */
export const HITHIUM_FAMILIES = [
  { id: "12v", label: "بطاريات 12 فولت", description: "بديل بطاريات الرصاص", models: ["NeoPower 4"] },
  { id: "residential", label: "البطاريات السكنية", description: "جهد منخفض 51.2V", models: ["MaxPower 16"] },
  { id: "commercial", label: "الأنظمة التجارية والصناعية", description: "C&I", models: ["LEGEND 112C", "LEGEND 112S"] },
] as const;

export type HithiumModel = (typeof HITHIUM_FAMILIES)[number]["models"][number];

/** Exact model aliases; "HiTHIUM 16 LV" / "HeroEE 16" are the MaxPower 16 product. */
export function hithiumModel(text: string): HithiumModel | null {
  const v = text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const patterns: [RegExp, HithiumModel][] = [
    [/\bneo\s*power\s*4\b/, "NeoPower 4"],
    [/\bmax\s*power\s*16\b|\b16\s*lv\b|\bheroee\s*16\b/, "MaxPower 16"],
    [/\blegend\s*112\s*c\b/, "LEGEND 112C"],
    [/\blegend\s*112\s*s\b/, "LEGEND 112S"],
  ];
  return patterns.find(([p]) => p.test(v))?.[1] ?? null;
}

export function allHithiumDocuments(
  catalogs: { id: string; title: string; keywords: string; language: string; url: string; cover: string | null }[],
  model: HithiumModel,
): BrandDoc[] {
  const official = HITHIUM_OFFICIAL_DOCS.filter((d) => d.supported_models?.some((m) => hithiumModel(m) === model));
  return mergeProductDocuments(catalogs.filter((c) => hithiumModel(c.title) === model)
    .map((c) => ({ id: c.id, catalog_id: c.id, title: c.title, language: c.language, url: c.url, cover: c.cover, product: model, doc_type: isManual(c) ? "manual" : "datasheet" })), official);
}
