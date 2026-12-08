import type { BrandDoc } from "@/lib/brand-docs";
import { isManual } from "@/lib/catalog-manuals";
import { mergeProductDocuments } from "@/lib/document-list";
import d36m from "@/assets/brand-docs/deye/d36-manual.pdf.asset.json";
import d36c from "@/assets/brand-docs/deye/d36-manual.webp.asset.json";
import d76m from "@/assets/brand-docs/deye/d76-manual.pdf.asset.json";
import d76c from "@/assets/brand-docs/deye/d76-manual.webp.asset.json";
import d1218m from "@/assets/brand-docs/deye/d1218-manual.pdf.asset.json";
import d1218c from "@/assets/brand-docs/deye/d1218-manual.webp.asset.json";
import d1420m from "@/assets/brand-docs/deye/d1420-manual.pdf.asset.json";
import d1420c from "@/assets/brand-docs/deye/d1420-manual.webp.asset.json";
import d815m from "@/assets/brand-docs/deye/d815-manual.pdf.asset.json";
import d815c from "@/assets/brand-docs/deye/d815-manual.webp.asset.json";
import d3050m from "@/assets/brand-docs/deye/d3050-manual.pdf.asset.json";
import d3050c from "@/assets/brand-docs/deye/d3050-manual.webp.asset.json";
import d6080m from "@/assets/brand-docs/deye/d6080-manual.pdf.asset.json";
import d6080c from "@/assets/brand-docs/deye/d6080-manual.webp.asset.json";
import d36_datasheet from "@/assets/brand-docs/deye/d36-datasheet.pdf.asset.json";
import d36_datasheet_c from "@/assets/brand-docs/deye/d36-datasheet.webp.asset.json";
import d36_declaration from "@/assets/brand-docs/deye/d36-declaration.pdf.asset.json";
import d36_declaration_c from "@/assets/brand-docs/deye/d36-declaration.webp.asset.json";
import d76_datasheet from "@/assets/brand-docs/deye/d76-datasheet.pdf.asset.json";
import d76_datasheet_c from "@/assets/brand-docs/deye/d76-datasheet.webp.asset.json";
import d76_declaration from "@/assets/brand-docs/deye/d76-declaration.pdf.asset.json";
import d76_declaration_c from "@/assets/brand-docs/deye/d76-declaration.webp.asset.json";
import d1218_datasheet from "@/assets/brand-docs/deye/d1218-datasheet.pdf.asset.json";
import d1218_datasheet_c from "@/assets/brand-docs/deye/d1218-datasheet.webp.asset.json";
import d1218_declaration from "@/assets/brand-docs/deye/d1218-declaration.pdf.asset.json";
import d1218_declaration_c from "@/assets/brand-docs/deye/d1218-declaration.webp.asset.json";
import d1420_datasheet from "@/assets/brand-docs/deye/d1420-datasheet.pdf.asset.json";
import d1420_datasheet_c from "@/assets/brand-docs/deye/d1420-datasheet.webp.asset.json";
import d1420_declaration from "@/assets/brand-docs/deye/d1420-declaration.pdf.asset.json";
import d1420_declaration_c from "@/assets/brand-docs/deye/d1420-declaration.webp.asset.json";
import d815_datasheet from "@/assets/brand-docs/deye/d815-datasheet.pdf.asset.json";
import d815_datasheet_c from "@/assets/brand-docs/deye/d815-datasheet.webp.asset.json";
import d3050_datasheet from "@/assets/brand-docs/deye/d3050-datasheet.pdf.asset.json";
import d3050_datasheet_c from "@/assets/brand-docs/deye/d3050-datasheet.webp.asset.json";
import d3050_declaration from "@/assets/brand-docs/deye/d3050-declaration.pdf.asset.json";
import d3050_declaration_c from "@/assets/brand-docs/deye/d3050-declaration.webp.asset.json";
import d6080_datasheet from "@/assets/brand-docs/deye/d6080-datasheet.pdf.asset.json";
import d6080_datasheet_c from "@/assets/brand-docs/deye/d6080-datasheet.webp.asset.json";
import d6080_declaration from "@/assets/brand-docs/deye/d6080-declaration.pdf.asset.json";
import d6080_declaration_c from "@/assets/brand-docs/deye/d6080-declaration.webp.asset.json";
import batLv from "@/assets/brand-docs/deye/battery-lv.pdf.asset.json";
import batLvC from "@/assets/brand-docs/deye/battery-lv.webp.asset.json";
import batHv from "@/assets/brand-docs/deye/battery-hv.pdf.asset.json";
import batHvC from "@/assets/brand-docs/deye/battery-hv.webp.asset.json";
import lsw5 from "@/assets/brand-docs/deye/lsw5-guide.pdf.asset.json";
import lsw5C from "@/assets/brand-docs/deye/lsw5-guide.webp.asset.json";
import lsw3 from "@/assets/brand-docs/deye/lsw3-guide.pdf.asset.json";
import lsw3C from "@/assets/brand-docs/deye/lsw3-guide.webp.asset.json";
import stick from "@/assets/brand-docs/deye/stick-datasheet.pdf.asset.json";
import stickC from "@/assets/brand-docs/deye/stick-datasheet.webp.asset.json";
import cloudWifi from "@/assets/brand-docs/deye/cloud-wifi.pdf.asset.json";
import cloudWifiC from "@/assets/brand-docs/deye/cloud-wifi.webp.asset.json";

/** Two phase bars (user request): single phase LV, then all three phase LV/HV/C&I series.
 * Labels follow the selected catalog language: Arabic by default, English when "en" is active. */
export const DEYE_FAMILIES = [
  { id: "single", label: "سنجل فاز", label_en: "Single Phase", description: "Single phase", models: ["3-6K", "7.6-12K", "12-18K"] },
  { id: "three", label: "ثري فاز", label_en: "Three Phase", description: "Three phase", models: ["14-20K", "8-15K", "30-50K", "60-80K"] },
] as const;

/** Family bar labels in the active catalog language (Arabic <-> English toggle). */
export function deyeFamilies(lang: "ar" | "en") {
  return DEYE_FAMILIES.map((f) => ({ ...f, label: lang === "en" ? f.label_en : f.label }));
}

export type DeyeModel = (typeof DEYE_FAMILIES)[number]["models"][number];

/** Exact series match by series code (SG04LP1, SG02LP1, ...) or title range; neighbouring series never match. */
export function deyeModel(text: string): DeyeModel | null {
  const v = text.toUpperCase().replace(/\s+/g, "");
  const codes: [RegExp, DeyeModel][] = [
    [/SG04LP1/, "3-6K"], [/SG02LP1/, "7.6-12K"], [/SG01LP1/, "12-18K"], [/SG05LP3/, "14-20K"],
    [/SG01HP3-US|SUN-\(?8-15\)?K-SG01HP3/, "8-15K"], [/SUN-\(?29\.9-50\)?K-SG01HP3|SUN-(29\.9|30|35|40|50)K-SG01HP3/, "30-50K"], [/SG02HP3/, "60-80K"],
  ];
  const byCode = codes.find(([p]) => p.test(v))?.[1];
  if (byCode) return byCode;
  const range = v.match(/(?:^|[^\d.])(3-6K|7\.6-12K|12-18K|14-20K|8-15K|30-50K|29\.9-50K|60-80K)(?![\dA-Z])/)?.[1];
  return range === "29.9-50K" ? "30-50K" : (range as DeyeModel | undefined) ?? null;
}

/** Official Deye user manuals (deyeinverter.com); content names every model of the series. */
export const DEYE_OFFICIAL_DOCS: BrandDoc[] = [
  { id: "deye-36-manual", doc_type: "manual", product: "3-6K", title: "SUN-(3-6)K-SG04LP1-EU — User Manual", language: "en", url: "https://www.deyeinverter.com/deyeinverter/2024/08/13/rand/6698/instructions_sun-3-6k-sg04lp1-eu_240813_en.pdf", asset_url: d36m.url, cover: d36c.url, page_count: 57, supported_models: ["SUN-3-6K-SG04LP1-EU"] },
  { id: "deye-76-manual", doc_type: "manual", product: "7.6-12K", title: "SUN-(7.6-12)K-SG02LP1-EU-AM2/AM3-P — User Manual (2026)", language: "en", url: "https://www.deyeinverter.com/deyeinverter/2026/04/28/BManualSUN-76-12K-SG02LP1-EU-AM3-P20260427en.pdf", asset_url: d76m.url, cover: d76c.url, page_count: 55, supported_models: ["SUN-7.6-12K-SG02LP1-EU-AM3-P"] },
  { id: "deye-1218-manual", doc_type: "manual", product: "12-18K", title: "SUN-(12-18)K-SG01LP1-EU-AM3-P — User Manual (2026)", language: "en", url: "https://www.deyeinverter.com/deyeinverter/2026/03/19/BManualSUN-18K-SG01LP1-EU-AM3-P20260319en.pdf", asset_url: d1218m.url, cover: d1218c.url, page_count: 55, supported_models: ["SUN-12-18K-SG01LP1-EU-AM3-P"] },
  { id: "deye-1420-manual", doc_type: "manual", product: "14-20K", title: "SUN-(14-20)K-SG05LP3-EU-SM2 — User Manual (2026)", language: "en", url: "https://www.deyeinverter.com/deyeinverter/2026/01/28/rand/2194/%E3%80%90b%E3%80%91manual_sun-14-20k-sg05lp3-eu-sm2_20260128_en.pdf", asset_url: d1420m.url, cover: d1420c.url, page_count: 58, supported_models: ["SUN-14-20K-SG05LP3-EU-SM2"] },
  { id: "deye-815-manual", doc_type: "manual", product: "8-15K", title: "SUN-(8-15)K-SG01HP3-US-AM2 — User Manual", language: "en", url: "https://www.deyeinverter.com/deyeinverter/2025/08/15/%E3%80%90b%E3%80%91manual_sun-8-15k-sg01hp3-us-am2_20250811_en.pdf", asset_url: d815m.url, cover: d815c.url, page_count: 51, supported_models: ["SUN-8-15K-SG01HP3-US-AM2"] },
  { id: "deye-3050-manual", doc_type: "manual", product: "30-50K", title: "SUN-(29.9-50)K-SG01HP3-EU-BM3/4 — User Manual (2026)", language: "en", url: "https://www.deyeinverter.com/deyeinverter/2026/05/18/rand/6181/%E3%80%90b%E3%80%91manual_sun-29.9-50k-sg01hp3-eu-bm4_20260224_en.pdf", asset_url: d3050m.url, cover: d3050c.url, page_count: 61, supported_models: ["SUN-29.9-50K-SG01HP3-EU-BM4"] },
  { id: "deye-6080-manual", doc_type: "manual", product: "60-80K", title: "SUN-(60-80)K-SG02HP3-EU-EM6 — User Manual (2026)", language: "en", url: "https://www.deyeinverter.com/deyeinverter/2026/01/30/rand/2680/%E3%80%90b%E3%80%91manual_sun-60-80k-sg02hp3-eu-em6_20260130_en.pdf", asset_url: d6080m.url, cover: d6080c.url, page_count: 63, supported_models: ["SUN-60-80K-SG02HP3-EU-EM6"] },
  { id: "deye-d36-datasheet", doc_type: "datasheet", product: "3-6K", title: "SUN-(3-6)K-SG04LP1-EU — Datasheet (2026)", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/09/14/BDatasheetSUN-3-6K-SG04LP120260911en.pdf", asset_url: d36_datasheet.url, cover: d36_datasheet_c.url, page_count: 2, supported_models: ["SUN-3-6K-SG04LP1-EU"] },
  { id: "deye-d36-declaration", doc_type: "certificate", product: "3-6K", title: "SUN-(3-6)K-SG04LP1-EU — EU Declaration of Conformity", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/08/13/HybridinverterEUDeclaration-SUN-3-6K-SG04LP1-EU-SM2SUN-3-6K-SG04LP1-EUSUN-5K-SG04LP1-BEDOC-DY260523002.pdf", asset_url: d36_declaration.url, cover: d36_declaration_c.url, page_count: 2, supported_models: ["SUN-3-6K-SG04LP1-EU"] },
  { id: "deye-d76-datasheet", doc_type: "datasheet", product: "7.6-12K", title: "SUN-(7.6-12)K-SG02LP1-EU-AM2/AM3-P — Datasheet (2026)", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/09/14/BDatasheetSUN-76-12KK-SG02LP1-EU-AM2-P20260911en.pdf", asset_url: d76_datasheet.url, cover: d76_datasheet_c.url, page_count: 2, supported_models: ["SUN-7.6-12K-SG02LP1-EU-AM3-P"] },
  { id: "deye-d76-declaration", doc_type: "certificate", product: "7.6-12K", title: "SUN-(7.6-12)K-SG02LP1-EU-AM3-P — EU Declaration of Conformity", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/08/13/HybridinverterEUDeclaration-SUN-5-12K-SG02LP1-EU-AM3SUN-76-12K-SG02LP1-EU-AM3-PDOC-DY260608001.pdf", asset_url: d76_declaration.url, cover: d76_declaration_c.url, page_count: 2, supported_models: ["SUN-7.6-12K-SG02LP1-EU-AM3-P"] },
  { id: "deye-d1218-datasheet", doc_type: "datasheet", product: "12-18K", title: "SUN-(12-18)K-SG01LP1-EU-AM3-P — Datasheet (2026)", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/09/14/BDatasheetSUN-12-18K-SG01LP1-EU-AM3-P20260911en.pdf", asset_url: d1218_datasheet.url, cover: d1218_datasheet_c.url, page_count: 2, supported_models: ["SUN-12-18K-SG01LP1-EU-AM3-P"] },
  { id: "deye-d1218-declaration", doc_type: "certificate", product: "12-18K", title: "SUN-(12-18)K-SG01LP1-EU-AM3-P — EU Declaration of Conformity", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/08/13/HybridinverterEUDeclaration-SUN-12-18K-SG01LP1-EU-AM3-PDOC-DY260525001.pdf", asset_url: d1218_declaration.url, cover: d1218_declaration_c.url, page_count: 2, supported_models: ["SUN-12-18K-SG01LP1-EU-AM3-P"] },
  { id: "deye-d1420-datasheet", doc_type: "datasheet", product: "14-20K", title: "SUN-(14-20)K-SG05LP3-EU-SM2 — Datasheet (2026)", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/09/14/BDatasheetSUN-14-20K-SG05LP3-EU-SM220260911en.pdf", asset_url: d1420_datasheet.url, cover: d1420_datasheet_c.url, page_count: 2, supported_models: ["SUN-14-20K-SG05LP3-EU-SM2"] },
  { id: "deye-d1420-declaration", doc_type: "certificate", product: "14-20K", title: "SUN-(14-20)K-SG05LP3-EU-SM2 — EU Declaration of Conformity", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/08/13/HybridinverterEUDeclaration-SUN-14-20K-SG05LP3-EU-SM2DOC-DY260608002.pdf", asset_url: d1420_declaration.url, cover: d1420_declaration_c.url, page_count: 2, supported_models: ["SUN-14-20K-SG05LP3-EU-SM2"] },
  { id: "deye-d815-datasheet", doc_type: "datasheet", product: "8-15K", title: "SUN-(8-15)K-SG01HP3-US-AM2 — Datasheet (2026)", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/10/07/BDatasheetSUN-8-15K-SG01HP3-US-AM220261007en.pdf", asset_url: d815_datasheet.url, cover: d815_datasheet_c.url, page_count: 2, supported_models: ["SUN-8-15K-SG01HP3-US-AM2"] },
  { id: "deye-d3050-datasheet", doc_type: "datasheet", product: "30-50K", title: "SUN-(29.9-50)K-SG01HP3-EU-BM3/BM4 — Datasheet (2026)", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/09/12/BDatasheetSUN-299-50K-SG01HP3-EU-BM420260911en.pdf", asset_url: d3050_datasheet.url, cover: d3050_datasheet_c.url, page_count: 2, supported_models: ["SUN-29.9-50K-SG01HP3-EU-BM4"] },
  { id: "deye-d3050-declaration", doc_type: "certificate", product: "30-50K", title: "SUN-(29.9-50)K-SG01HP3-EU-BM4 — EU Declaration of Conformity", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/08/13/HybridinverterEUDeclaration-SUN-299-50K-SG01HP3-EU-BM4DOC-DY260608004.pdf", asset_url: d3050_declaration.url, cover: d3050_declaration_c.url, page_count: 2, supported_models: ["SUN-29.9-50K-SG01HP3-EU-BM4"] },
  { id: "deye-d6080-datasheet", doc_type: "datasheet", product: "60-80K", title: "SUN-(60-80)K-SG02HP3-EU-EM6 — Datasheet (2026)", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/09/12/BDatasheetSUN-60-80K-SG02HP3-EU-EM620260911en.pdf", asset_url: d6080_datasheet.url, cover: d6080_datasheet_c.url, page_count: 2, supported_models: ["SUN-60-80K-SG02HP3-EU-EM6"] },
  { id: "deye-d6080-declaration", doc_type: "certificate", product: "60-80K", title: "SUN-(60-80)K-SG02HP3-EU-EM6 — EU Declaration of Conformity", language: "en", url: "https://hqcdn.hqsmartcloud.com/deyeinverter/2026/08/13/HybridinverterEUDeclaration-SUN-60-80K-SG02HP3-EU-EM6DOC-DY260605002.pdf", asset_url: d6080_declaration.url, cover: d6080_declaration_c.url, page_count: 2, supported_models: ["SUN-60-80K-SG02HP3-EU-EM6"] },
  // Official approved battery lists; same id per capacity so the brand view shows each file once.
  // LV list (DY-LV48-0133) names the 3-6K, 7.6-12K, 12-18K and 14-20K series; HV list (DY-HV160-800-037) names 30-50K and 60-80K (not 8-15K US).
  ...([["3-6K", "SUN-3-6K-SG04LP1-EU"], ["7.6-12K", "SUN-7.6-12K-SG02LP1-EU-AM3-P"], ["12-18K", "SUN-12-18K-SG01LP1-EU-AM3-P"], ["14-20K", "SUN-14-20K-SG05LP3-EU-SM2"]] as const).map(([product, model]): BrandDoc => ({ id: "deye-battery-lv", doc_type: "guide", product, title: "Deye — Approved LV Battery List (DY-LV48-0133, Dec 2026)", language: "en", url: "https://www.deyeinverter.com/deyeinverter/2026/12/04/Deye-Approved-Battery-list-DY-LV48-0133-1.pdf", asset_url: batLv.url, cover: batLvC.url, page_count: 10, supported_models: [model] })),
  ...([["30-50K", "SUN-29.9-50K-SG01HP3-EU-BM4"], ["60-80K", "SUN-60-80K-SG02HP3-EU-EM6"]] as const).map(([product, model]): BrandDoc => ({ id: "deye-battery-hv", doc_type: "guide", product, title: "Deye — Approved HV Battery List (DY-HV160-800-037)", language: "en", url: "https://www.deyeinverter.com/deyeinverter/2026/07/10/DeyeApprovedBatterylistDY-HV160-800-037.pdf", asset_url: batHv.url, cover: batHvC.url, page_count: 5, supported_models: [model] })),
  // Official monitoring accessories (stick loggers + Deye Cloud) fit every stocked series.
  ...([["3-6K", "SUN-3-6K-SG04LP1-EU"], ["7.6-12K", "SUN-7.6-12K-SG02LP1-EU-AM3-P"], ["12-18K", "SUN-12-18K-SG01LP1-EU-AM3-P"], ["14-20K", "SUN-14-20K-SG05LP3-EU-SM2"], ["8-15K", "SUN-8-15K-SG01HP3-US-AM2"], ["30-50K", "SUN-29.9-50K-SG01HP3-EU-BM4"], ["60-80K", "SUN-60-80K-SG02HP3-EU-EM6"]] as const).flatMap(([product, model]) => ([
    ["lsw5-guide", "Stick Logger LSW-5 — Quick Guide", "https://www.deyeinverter.com/deyeinverter/2025/06/24/%5Bb%5Ddatasheet_lsw-5en_250624_en.pdf", lsw5, lsw5C, 2],
    ["lsw3-guide", "Stick Logger LSW-3-C — Quick Guide", "https://www.deyeinverter.com/deyeinverter/2025/06/24/%5Bb%5Ddatasheet_lsw-3-c_250624_en.pdf", lsw3, lsw3C, 2],
    ["stick-datasheet", "Stick Logger (LSW-3/5/6, LSE-4W) — Datasheet 2026", "https://www.deyeinverter.com/deyeinverter/2026/06/01/BDatasheetStickLogger20260601en.pdf", stick, stickC, 2],
    ["cloud-wifi", "Deye Cloud App — Wi-Fi Configuration Manual", "https://www.deyeinverter.com/deyeinverter/2025/12/04/DeyeCloudOperationManualforWi-FiConfiguration.pdf", cloudWifi, cloudWifiC, 11],
  ] as const).map(([id, title, url, pdf, cover, pages]): BrandDoc => ({ document_group: "dataloggers", id: `deye-${id}`, doc_type: "guide", product, title, language: "en", url, asset_url: pdf.url, cover: cover.url, page_count: pages, supported_models: [model] }))),
];

export function allDeyeDocuments(
  catalogs: { id: string; title: string; keywords: string; language: string; url: string; cover: string | null }[],
  model: DeyeModel,
): BrandDoc[] {
  const official = DEYE_OFFICIAL_DOCS.filter((d) => d.supported_models?.some((m) => deyeModel(m) === model));
  return mergeProductDocuments(catalogs.filter((c) => deyeModel(c.title) === model)
    .map((c) => ({ id: c.id, catalog_id: c.id, title: c.title, language: c.language, url: c.url, cover: c.cover, product: model, doc_type: isManual(c) ? "manual" : "datasheet" })), official);
}
