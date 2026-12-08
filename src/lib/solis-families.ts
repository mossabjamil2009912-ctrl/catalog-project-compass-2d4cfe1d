import type { BrandDoc } from "@/lib/brand-docs";
import { isManual } from "@/lib/catalog-manuals";
import { mergeProductDocuments } from "@/lib/document-list";
import m58 from "@/assets/brand-docs/solis/s58-manual.pdf.asset.json";
import m58c from "@/assets/brand-docs/solis/s58-manual.webp.asset.json";
import s58 from "@/assets/brand-docs/solis/s58-safety.pdf.asset.json";
import s58c from "@/assets/brand-docs/solis/s58-safety.webp.asset.json";
import e58 from "@/assets/brand-docs/solis/s58-emc.pdf.asset.json";
import e58c from "@/assets/brand-docs/solis/s58-emc.webp.asset.json";
import m1520 from "@/assets/brand-docs/solis/s1520-manual.pdf.asset.json";
import m1520c from "@/assets/brand-docs/solis/s1520-manual.webp.asset.json";
import q1520 from "@/assets/brand-docs/solis/s1520-qig.pdf.asset.json";
import q1520c from "@/assets/brand-docs/solis/s1520-qig.webp.asset.json";
import s1520 from "@/assets/brand-docs/solis/s1520-safety.pdf.asset.json";
import s1520c from "@/assets/brand-docs/solis/s1520-safety.webp.asset.json";
import s3060 from "@/assets/brand-docs/solis/s3060-safety.pdf.asset.json";
import s3060c from "@/assets/brand-docs/solis/s3060-safety.webp.asset.json";
import e3060 from "@/assets/brand-docs/solis/s3060-emc.pdf.asset.json";
import e3060c from "@/assets/brand-docs/solis/s3060-emc.webp.asset.json";
import m75 from "@/assets/brand-docs/solis/s75-manual.pdf.asset.json";
import m75c from "@/assets/brand-docs/solis/s75-manual.webp.asset.json";
import s75 from "@/assets/brand-docs/solis/s75-safety.pdf.asset.json";
import s75c from "@/assets/brand-docs/solis/s75-safety.webp.asset.json";
import e75 from "@/assets/brand-docs/solis/s75-emc.pdf.asset.json";
import e75c from "@/assets/brand-docs/solis/s75-emc.webp.asset.json";
import s58_datasheet from "@/assets/brand-docs/solis/s58-datasheet.pdf.asset.json";
import s58_datasheet_c from "@/assets/brand-docs/solis/s58-datasheet.webp.asset.json";
import s58_red from "@/assets/brand-docs/solis/s58-red.pdf.asset.json";
import s58_red_c from "@/assets/brand-docs/solis/s58-red.webp.asset.json";
import s1520_grid from "@/assets/brand-docs/solis/s1520-grid.pdf.asset.json";
import s1520_grid_c from "@/assets/brand-docs/solis/s1520-grid.webp.asset.json";
import s1520_emc from "@/assets/brand-docs/solis/s1520-emc.pdf.asset.json";
import s1520_emc_c from "@/assets/brand-docs/solis/s1520-emc.webp.asset.json";
import s1520_red from "@/assets/brand-docs/solis/s1520-red.pdf.asset.json";
import s1520_red_c from "@/assets/brand-docs/solis/s1520-red.webp.asset.json";
import s3060_grid from "@/assets/brand-docs/solis/s3060-grid.pdf.asset.json";
import s3060_grid_c from "@/assets/brand-docs/solis/s3060-grid.webp.asset.json";
import s3060_afci from "@/assets/brand-docs/solis/s3060-afci.pdf.asset.json";
import s3060_afci_c from "@/assets/brand-docs/solis/s3060-afci.webp.asset.json";
import s3060_red from "@/assets/brand-docs/solis/s3060-red.pdf.asset.json";
import s3060_red_c from "@/assets/brand-docs/solis/s3060-red.webp.asset.json";
import s75_grid from "@/assets/brand-docs/solis/s75-grid.pdf.asset.json";
import s75_grid_c from "@/assets/brand-docs/solis/s75-grid.webp.asset.json";
import s75_red from "@/assets/brand-docs/solis/s75-red.pdf.asset.json";
import s75_red_c from "@/assets/brand-docs/solis/s75-red.webp.asset.json";
import bat from "@/assets/brand-docs/solis/battery-matching.pdf.asset.json";
import batc from "@/assets/brand-docs/solis/battery-matching.webp.asset.json";
import ar60 from "@/assets/brand-docs/solis/s3060-solarator-ar.pdf.asset.json";
import ar60c from "@/assets/brand-docs/solis/s3060-solarator-ar.webp.asset.json";
import mon_s2wl_manual from "@/assets/brand-docs/solis/s2wl-manual.pdf.asset.json";
import mon_s2wl_manual_c from "@/assets/brand-docs/solis/s2wl-manual.webp.asset.json";
import mon_s2wl_flyer from "@/assets/brand-docs/solis/s2wl-flyer.pdf.asset.json";
import mon_s2wl_flyer_c from "@/assets/brand-docs/solis/s2wl-flyer.webp.asset.json";
import mon_s5wifi_manual from "@/assets/brand-docs/solis/s5wifi-manual.pdf.asset.json";
import mon_s5wifi_manual_c from "@/assets/brand-docs/solis/s5wifi-manual.webp.asset.json";
import mon_s5wifi_flyer from "@/assets/brand-docs/solis/s5wifi-flyer.pdf.asset.json";
import mon_s5wifi_flyer_c from "@/assets/brand-docs/solis/s5wifi-flyer.webp.asset.json";
import mon_soliscloud_quick from "@/assets/brand-docs/solis/soliscloud-quick.pdf.asset.json";
import mon_soliscloud_quick_c from "@/assets/brand-docs/solis/soliscloud-quick.webp.asset.json";
import mon_soliscloud_owner from "@/assets/brand-docs/solis/soliscloud-owner.pdf.asset.json";
import mon_soliscloud_owner_c from "@/assets/brand-docs/solis/soliscloud-owner.webp.asset.json";

/** Grouping mirrors solisinverters.com: residential (LV split phase, HV three phase) vs commercial. */
export const SOLIS_FAMILIES = [
  { id: "residential-lv", label: "انفرترات سكنية جهد منخفض", description: "Split phase", models: ["5-8K"] },
  { id: "residential-hv", label: "انفرترات سكنية ثلاثية الطور جهد عالي", description: "Three phase HV", models: ["15-20K"] },
  { id: "commercial", label: "انفرترات تجارية وصناعية", description: "C&I", models: ["30-60K", "75-125K"] },
] as const;

export type SolisModel = (typeof SOLIS_FAMILIES)[number]["models"][number];

/** Exact series match; neighbouring series (e.g. 3-12K, 9.9-18K) never match. */
export function solisModel(text: string): SolisModel | null {
  const v = text.toUpperCase().replace(/,/g, ".").replace(/\s+/g, "");
  const patterns: [RegExp, SolisModel][] = [
    [/S6-EH2P\(5-8\)K|S6-EH2P(5|6|7\.5|8)K02|SOLIS5-8K/, "5-8K"],
    [/S6-EH3P\((12|15)-20\)K-H|S6-EH3P(15|20)K-H\b|SOLIS15-20K/, "15-20K"],
    [/S6-EH3P\((29\.9|30)-60\)K-H|S6-EH3P(29\.9|30|40|49|50|60)K-H(?!-LV)|SOLIS30-60K/, "30-60K"],
    [/S6-EH3P\(75-125\)K10|S6-EH3P(75|80|99\.9|100|125)K10-NV|SOLIS75-125K/, "75-125K"],
  ];
  return patterns.find(([p]) => p.test(v))?.[1] ?? null;
}

const SRC = "https://www.solisinverters.com/uploads/file/";
const OSS = "https://storage-official-website.oss-eu-central-1.aliyuncs.com/solisstorage/products/S6-EH2P(5-8)K02-SV-YD-L/";

/** Official Solis files (solisinverters.com / solisstorage.com); content names the exact series. */
export const SOLIS_OFFICIAL_DOCS: BrandDoc[] = [
  { id: "solis-58-manual", doc_type: "manual", product: "5-8K", title: "S6-EH2P(5-8)K02-SV-YD-L — User Manual V1.0", language: "en", url: `${OSS}manual/Manual_S6-EH2P(5-8)K02-SV-YD-L_EUR_V1.0(20250903)_20260209193631.pdf`, asset_url: m58.url, cover: m58c.url, page_count: 71, supported_models: ["S6-EH2P(5-8)K02-SV-YD-L"] },
  { id: "solis-58-safety", doc_type: "certificate", product: "5-8K", title: "S6-EH2P(5-8)K — Safety Certificate IEC/EN 62109", language: "en", url: `${OSS}certificate/certificate_IEC_EN_62109-1(-2)_S6-EH2P(5-8)K02-SV-YD-L_safety_V01_20260209193544.pdf`, asset_url: s58.url, cover: s58c.url, page_count: 2, supported_models: ["S6-EH2P(5-8)K02-SV-YD-L"] },
  { id: "solis-58-emc", doc_type: "certificate", product: "5-8K", title: "S6-EH2P(5-8)K — EMC Certificate IEC 61000", language: "en", url: `${OSS}certificate/certificate_IEC_61000-6-1(-2)(-3)(-4)_IEC_61000-3-2(-3)(-11)(-12)_IEC_62920_S6-EH2P(5-8)K02-SV-YD-L_EMC_V01_20260209193545.pdf`, asset_url: e58.url, cover: e58c.url, page_count: 3, supported_models: ["S6-EH2P(5-8)K02-SV-YD-L"] },
  { id: "solis-1520-manual", doc_type: "manual", product: "15-20K", title: "S6-EH3P(12-20)K-H — User Manual V1.5 (2026)", language: "en", url: `${SRC}Solis_Manual_S6-EH3P(12-20)K-H-EU_EUR_V1,5(20260414).pdf`, asset_url: m1520.url, cover: m1520c.url, page_count: 99, supported_models: ["S6-EH3P(15-20)K-H"] },
  { id: "solis-1520-qig", doc_type: "guide", product: "15-20K", title: "S6-EH3P(12-20)K-H — Quick Installation Guide V1.1", language: "en", url: `${SRC}S6-EH3P(12-20)K-H_QIM_Quick_installation_V1,1(20260104).pdf`, asset_url: q1520.url, cover: q1520c.url, page_count: 4, supported_models: ["S6-EH3P(15-20)K-H"] },
  { id: "solis-1520-safety", doc_type: "certificate", product: "15-20K", title: "S6-EH3P(12-20)K-H — Safety Certificate IEC/EN 62109", language: "en", url: `${SRC}Solis_certificate_IEC_EN_62109-1(-2)_S6-EH3P(12-20)K-H(-ND-H)_S6-EH3P(8-12)K-LV-H(-ND-H)_Safety_V03.pdf`, asset_url: s1520.url, cover: s1520c.url, page_count: 5, supported_models: ["S6-EH3P(15-20)K-H"] },
  { id: "solis-3060-safety", doc_type: "certificate", product: "30-60K", title: "S6-EH3P(29.9-60)K-H — Safety Certificate IEC/EN 62109", language: "en", url: `${SRC}Solis_certificate_IEC_EN_62109-1(-2)_S6-EH3P(29,9-60)K-H(-ND)(21A)_S6-EH3P(15-35)K-H-LV(21A)_S6-EH3P(15-35)K-H-LV-ND(21A)_safety_V05.pdf`, asset_url: s3060.url, cover: s3060c.url, page_count: 10, supported_models: ["S6-EH3P(29.9-60)K-H"] },
  { id: "solis-3060-emc", doc_type: "certificate", product: "30-60K", title: "S6-EH3P(29.9-60)K-H — EMC Certificate IEC 61000", language: "en", url: `${SRC}Solis_certificate_IEC_61000-6-2(-4)_IEC_61000-3-2(-3)(-11)(-12)_IEC_62920_S6-EH3P(29,9-60)K-H(-H-ND)(-H-AU)(-H-ND-AU)(21A)_S6-EH3P(15-35)K-H-LV-ND(21A)_S6-EH3P(15-35)K-H-LV(21A)_EMC_V06.pdf`, asset_url: e3060.url, cover: e3060c.url, page_count: 22, supported_models: ["S6-EH3P(29.9-60)K-H"] },
  { id: "solis-75-manual", doc_type: "manual", product: "75-125K", title: "S6-EH3P(75-125)K10-NV-YD-H — User Manual", language: "en", url: `${SRC}Solis_Manual_S6-EH3P(75-125)K10-NV-YD-H_EUR.pdf`, asset_url: m75.url, cover: m75c.url, page_count: 120, supported_models: ["S6-EH3P(75-125)K10-NV-YD-H"] },
  { id: "solis-75-safety", doc_type: "certificate", product: "75-125K", title: "S6-EH3P(75-125)K10 — Safety Certificate IEC/EN 62109", language: "en", url: `${SRC}Solis_certificate_IEC_EN_62109-1(-2)_S6-EH3P(75-125)K10-NV-YD-H(-ND-H)_S6-EH3P(60-75)K10-LV-YD-H(-ND-H)_Safety_V03.pdf`, asset_url: s75.url, cover: s75c.url, page_count: 6, supported_models: ["S6-EH3P(75-125)K10-NV-YD-H"] },
  { id: "solis-75-emc", doc_type: "certificate", product: "75-125K", title: "S6-EH3P(75-125)K10 — EMC Certificate IEC 61000", language: "en", url: `${SRC}Solis_certificate_IEC_61000-6-2(-4)_IEC_62920_IEC(TS)_61000-3-2(-3)(-11)(-12)(-4)(-5)_S6-EH3P(75-125)K10-NV-YD-H(-ND-H)(-H-AU)_S6-EH3P(60-75)K10-LV-YD-H(-ND-H)_EMC_V04.pdf`, asset_url: e75.url, cover: e75c.url, page_count: 10, supported_models: ["S6-EH3P(75-125)K10-NV-YD-H"] },
  { id: "solis-s58-datasheet", doc_type: "datasheet", product: "5-8K", title: "S6-EH2P(5-8)K — Global Datasheet V3.8", language: "en", url: "https://storage-official-website.oss-eu-central-1.aliyuncs.com/solisstorage/products/S6-EH2P(5-8)K02-SV-YD-L/datasheet/S6-EH2P(5-8)K-Global-Datasheet-V3.8_20260209193559.pdf", asset_url: s58_datasheet.url, cover: s58_datasheet_c.url, page_count: 1, supported_models: ["S6-EH2P(5-8)K02-SV-YD-L"] },
  { id: "solis-s58-red", doc_type: "certificate", product: "5-8K", title: "S6-EH2P(5-8)K — EMC Certificate EN IEC 61000 / EN 55011", language: "en", url: "https://storage-official-website.oss-eu-central-1.aliyuncs.com/solisstorage/products/S6-EH2P(5-8)K02-SV-YD-L/certificate/certificate_EN_IEC_61000-6-1(-2)(-3)(-4)_EN_55011_EN_62920_S6-EH2P(5-8)K02-SV-YD-L_EMC_V01_20260209193544.pdf", asset_url: s58_red.url, cover: s58_red_c.url, page_count: 4, supported_models: ["S6-EH2P(5-8)K02-SV-YD-L"] },
  { id: "solis-s1520-grid", doc_type: "certificate", product: "15-20K", title: "S6-EH3P(12-20)K-H — Grid Certificate EN 50549", language: "en", url: "https://www.solisinverters.com/uploads/file/Solis_certificate_EN_50549-1_EN_50549-10_S6-EH3P%2812-20%29K-H%28-ND-H%29_S6-EH3P%288-12%29K-LV-H%28-ND-H%29_EUR_V02.pdf", asset_url: s1520_grid.url, cover: s1520_grid_c.url, page_count: 3, supported_models: ["S6-EH3P(15-20)K-H"] },
  { id: "solis-s1520-emc", doc_type: "certificate", product: "15-20K", title: "S6-EH3P(12-20)K-H — EMC Certificate IEC 61000", language: "en", url: "https://www.solisinverters.com/uploads/file/Solis_certificate_IEC_61000-6-1%28-2%29%28-3%29%28-4%29_IEC_61000-3-2%28-3%29%28-11%29%28-12%29_IEC_62920_S6-EH3P%2812-20%29K-H%28-ND-H%29_S6-EH3P%288-12%29K-LV-H%28-ND-H%29_EMC_V02.pdf", asset_url: s1520_emc.url, cover: s1520_emc_c.url, page_count: 5, supported_models: ["S6-EH3P(15-20)K-H"] },
  { id: "solis-s1520-red", doc_type: "certificate", product: "15-20K", title: "S6-EH3P(12-20)K-H — RED Certificate (EMC/Radio)", language: "en", url: "https://www.solisinverters.com/uploads/file/Solis_certificate_EN_IEC_61000-6-1%28-2%29%28-3%29%28-4%29_EN_55011_EN_62920_EN_301489_EN_300328_EN_50663_EN_62109_S6-EH3P%2812-20%29K-H%28-ND-H%29_S6-EH3P%288-12%29K-LV-H%28-ND-H%29_RED_V02.pdf", asset_url: s1520_red.url, cover: s1520_red_c.url, page_count: 4, supported_models: ["S6-EH3P(15-20)K-H"] },
  { id: "solis-s3060-grid", doc_type: "certificate", product: "30-60K", title: "S6-EH3P(29.9-60)K-H — Grid Certificate EN 50549", language: "en", url: "https://www.solisinverters.com/uploads/file/Solis_certificate_EN_50549-1_EN_50549-10_S6-EH3P(29,9-60)K-H(-H-ND)(21A)_S6-EH3P(30-35)K-H-LV(21A)_S6-EH3P(15-35)K-H-LV-ND(21A)_EUR_V02.pdf", asset_url: s3060_grid.url, cover: s3060_grid_c.url, page_count: 3, supported_models: ["S6-EH3P(29.9-60)K-H"] },
  { id: "solis-s3060-afci", doc_type: "certificate", product: "30-60K", title: "S6-EH3P(29.9-60)K-H — AFCI Certificate IEC 63027", language: "en", url: "https://www.solisinverters.com/uploads/file/Solis_certificate_IEC_63027_S6-EH3P(30-50)K-H(-ND)_S6-EH3P(29,9-60)K-H-(-ND)(21A)_S6-EH3P(30-35)K-H-LV(-ND)(21A)_AFCI_V02.pdf", asset_url: s3060_afci.url, cover: s3060_afci_c.url, page_count: 5, supported_models: ["S6-EH3P(29.9-60)K-H"] },
  { id: "solis-s3060-red", doc_type: "certificate", product: "30-60K", title: "S6-EH3P(29.9-60)K-H — RED Certificate (EMC/Radio)", language: "en", url: "https://www.solisinverters.com/uploads/file/Solis_certificate_EN_IEC_61000-6-2(-4)_EN_55011_EN_62920_EN_301489_EN_62109_EN_300328_EN_50663_EN_62479_S6-EH3P(29,9-60)K-H(-H-ND)(21A)_S6-EH3P(15-35)K-H-LV(-ND)(21A)_RED_V05.pdf", asset_url: s3060_red.url, cover: s3060_red_c.url, page_count: 15, supported_models: ["S6-EH3P(29.9-60)K-H"] },
  { id: "solis-s75-grid", doc_type: "certificate", product: "75-125K", title: "S6-EH3P(75-125)K10 — Grid Certificate EN 50549", language: "en", url: "https://www.solisinverters.com/uploads/file/Solis_certificate_EN_50549-1(-10)_S6-EH3P(80-125)K10-NV-YD-H(-ND-H)_S6-EH3P(60-75)K10-LV-YD-H(-ND-H)_EUR_V01(EN).pdf", asset_url: s75_grid.url, cover: s75_grid_c.url, page_count: 10, supported_models: ["S6-EH3P(75-125)K10-NV-YD-H"] },
  { id: "solis-s75-red", doc_type: "certificate", product: "75-125K", title: "S6-EH3P(75-125)K10 — RED/EMC Certificate", language: "en", url: "https://www.solisinverters.com/uploads/file/Solis_certificate_EN_IEC_61000-6_EN_62920_EN_55011_EN_301489_EN_300328_EN_62479_EN_50663_EN_62109_EN18031_S6-EH3P(75-125)K10-NV-YD-H(-ND-H)_S6-EH3P(60-75)K10-LV-YD-H(-ND-H)_EMC.pdf", asset_url: s75_red.url, cover: s75_red_c.url, page_count: 11, supported_models: ["S6-EH3P(75-125)K10-NV-YD-H"] },
  { id: "solis-s3060-solarator-ar", doc_type: "datasheet", product: "30-60K", title: "S6-EH3P60K-H(21A) — نشرة Solarator الرسمية (عربي، MEA)", language: "ar", url: "https://www.solisinverters.com/dataFile/402880ed98f3c895019a4e6e24b762eb", asset_url: ar60.url, cover: ar60c.url, page_count: 2, supported_models: ["S6-EH3P(29.9-60)K-H"] },
  // One official compatibility list names every stocked series; listed once per model so each filter shows it.
  ...([["5-8K", "S6-EH2P(5-8)K02-SV-YD-L"], ["15-20K", "S6-EH3P(15-20)K-H"], ["30-60K", "S6-EH3P(29.9-60)K-H"], ["75-125K", "S6-EH3P(75-125)K10-NV-YD-H"]] as const).map(([product, model]): BrandDoc => ({ id: `solis-battery-matching-${product}`, doc_type: "guide", product, title: "Solis — Battery Matching Compatibility List (2026)", language: "en", url: "https://cmsdata.solisinverters.com/uploads/file/Solis-Battery-Matching-GLOBAL-Pamphlet.pdf", asset_url: bat.url, cover: batc.url, page_count: 34, supported_models: [model] })),
  // Official monitoring accessories (dataloggers + SolisCloud) work with every stocked series.
  ...([["5-8K", "S6-EH2P(5-8)K02-SV-YD-L"], ["15-20K", "S6-EH3P(15-20)K-H"], ["30-60K", "S6-EH3P(29.9-60)K-H"], ["75-125K", "S6-EH3P(75-125)K10-NV-YD-H"]] as const).flatMap(([product, model]) => ([
    ["s2wl-manual", "guide", "S2-WL-ST Datalogger (WiFi/LAN) — User Manual V2.1", "Solis_Manual_S2-WL-ST_V2,1(20250616).pdf", mon_s2wl_manual, mon_s2wl_manual_c, 19],
    ["s2wl-flyer", "guide", "S2-WL-ST Datalogger — Datasheet V4.0", "S2-WL-ST-Global-Flyer-V4,0.pdf", mon_s2wl_flyer, mon_s2wl_flyer_c, 2],
    ["s5wifi-manual", "guide", "S5-WiFi-ST Datalogger — User Manual V1.1", "Solis_Manual_S5-WiFi-ST-4Pin_V1%2C1%2820240423%29.pdf", mon_s5wifi_manual, mon_s5wifi_manual_c, 24],
    ["s5wifi-flyer", "guide", "S5-WiFi-ST Datalogger — Datasheet V3.9", "S5-WiFi-ST-Global-Flyer-V3,9.pdf", mon_s5wifi_flyer, mon_s5wifi_flyer_c, 2],
    ["soliscloud-quick", "guide", "SolisCloud App — Quick Start Guide", "SolisCloud_Quick_Start_User_Guide.pdf", mon_soliscloud_quick, mon_soliscloud_quick_c, 18],
    ["soliscloud-owner", "guide", "SolisCloud Monitoring System V3.0 — Owner Guide", "SolisCloud_Monitoring_System_V3,0_Owner(20260423).pdf", mon_soliscloud_owner, mon_soliscloud_owner_c, 48],
  ] as const).map(([id, doc_type, title, file, pdf, cover, pages]): BrandDoc => ({ id: `solis-${id}-${product}`, doc_type, product, title, language: "en", url: `${SRC}${file}`, asset_url: pdf.url, cover: cover.url, page_count: pages, supported_models: [model] }))),
];

export function allSolisDocuments(
  catalogs: { id: string; title: string; keywords: string; language: string; url: string; cover: string | null }[],
  model: SolisModel,
): BrandDoc[] {
  const official = SOLIS_OFFICIAL_DOCS.filter((d) => d.supported_models?.some((m) => solisModel(m) === model));
  // The reviewed catalog sheet is V4.0; do not add the older official V3.8 alongside it.
  return mergeProductDocuments(catalogs.filter((c) => solisModel(c.title) === model)
    .map((c) => ({ id: c.id, catalog_id: c.id, title: c.title, language: c.language, url: c.url, cover: c.cover, product: model, doc_type: isManual(c) ? "manual" : "datasheet" })), official, true);
}
