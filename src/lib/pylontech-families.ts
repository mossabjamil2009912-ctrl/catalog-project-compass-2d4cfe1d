import { docFile, type BrandDoc } from "@/lib/brand-docs";
import { isManual } from "@/lib/catalog-manuals";
import { uniqueDocuments } from "@/lib/document-list";

export const PYLONTECH_FAMILIES = [
  { id: "rv12", label: "RV12", description: "بطاريات 12V", models: ["RV12100CH", "RV12200", "RV12314"] },
  { id: "residential", label: "البطاريات السكنية", description: "Fidus · UF5000", models: ["UF5000", "Fidus 5.12kWh", "Fidus Plus 16kWh"] },
  { id: "commercial", label: "الأنظمة التجارية والجهد العالي", description: "ReefMagic · PowerCube", models: ["ReefMagic", "M1C", "M1D", "M5A-64", "M5A-180"] },
  { id: "hybrid", label: "الأنظمة المتكاملة", description: "أنظمة متكاملة", models: ["A300-HY", "L260-HY"] },
] as const;

export type PylontechFamilyId = (typeof PYLONTECH_FAMILIES)[number]["id"];
export type PylontechModel = (typeof PYLONTECH_FAMILIES)[number]["models"][number];

function normalize(text: string) {
  return text.toLowerCase().replace(/فيدوس/g, "fidus").replace(/بلس/g, "plus").replace(/[^a-z0-9]+/g, " ").trim();
}

/** Exact stocked-model aliases only; neighboring models are not interchangeable. */
export function pylontechModel(text: string): PylontechModel | null {
  const value = normalize(text);
  const patterns: [RegExp, PylontechModel][] = [
    [/\brv\s*12100\s*ch\b/, "RV12100CH"], [/\brv\s*12200\b/, "RV12200"], [/\brv\s*12314\b/, "RV12314"],
    [/\buf\s*5000\b/, "UF5000"],
    [/\bfidus\s*(?:eu\s*)?plus\b|\bfidus\s*battery\s*plus\b|\bfb\s*l\s*16\b/, "Fidus Plus 16kWh"],
    [/\bfidus\b(?!\s*(?:battery\s*)?(?:pro|plus|max))|\bfb\s*l\s*5\s*12\b/, "Fidus 5.12kWh"],
    [/\breefmagic\b/, "ReefMagic"], [/\bm\s*1\s*c\b/, "M1C"], [/\bm\s*1\s*d\b/, "M1D"],
    [/\bm\s*5\s*a\s*64\b/, "M5A-64"], [/\bm\s*5\s*a\s*180\b/, "M5A-180"],
    [/\ba\s*300\s*hy\b/, "A300-HY"], [/\bl\s*260\s*hy\b/, "L260-HY"],
  ];
  return patterns.find(([pattern]) => pattern.test(value))?.[1] ?? null;
}

export function docsForPylontechModel(docs: BrandDoc[], model: PylontechModel): BrandDoc[] {
  return docs.filter((doc) => {
    if (doc.supported_models?.length) return doc.supported_models.some((name) => pylontechModel(name) === model);
    // Inspect the actual title, not broad manufacturer importer classifications.
    return pylontechModel(doc.title) === model;
  }).map((doc) => ({ ...doc, product: model }));
}

/** Merge the product's reviewed documents and catalog sheets, never duplicate a reviewed replacement. */
export function allPylontechDocuments(
  docs: BrandDoc[],
  catalogs: { id: string; title: string; keywords: string; language: string; url: string; cover: string | null }[],
  model: PylontechModel,
): BrandDoc[] {
  const selected = docsForPylontechModel(docs, model);
  const sheets: BrandDoc[] = catalogs.filter((c) => pylontechModel(c.title) === model
    && !(isManual(c) && selected.some((d) => (d.doc_type === "manual" || d.doc_type === "guide") && d.language === c.language))
    && !selected.some((d) => d.catalog_id === c.id && d.language === c.language))
    .map((c) => ({ id: c.id, catalog_id: c.id, title: c.title, language: c.language, url: c.url, cover: c.cover, product: model, doc_type: isManual(c) ? "manual" : "datasheet" }));
  const seen = new Set<string>();
  const order = ["datasheet", "manual", "guide", "compatibility", "certificate", "warranty", "firmware"];
  return uniqueDocuments([...selected, ...sheets]).filter((d) => {
    const key = docFile(d);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => order.indexOf(a.doc_type) - order.indexOf(b.doc_type) || a.title.localeCompare(b.title));
}