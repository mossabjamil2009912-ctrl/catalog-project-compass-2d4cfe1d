import { docFile, type BrandDoc } from "@/lib/brand-docs";

/** Reviewed revisions of the same document; distinct regional/model variants stay separate. */
const superseded: Record<string, string> = {
  "pylontech-19": "pylontech-10",
  // Latest datasheet only (user request): older and regional Fidus / HeroEE 16 sheets are hidden.
  "pylontech-23": "pylontech-10",
  "pylontech-20": "pylontech-10",
  "pylontech-14": "pylontech-10",
  "pylontech-18": "pylontech-0",
  "hithium-heroee16-2026-05": "hithium-heroee16-2026-10",
};

export function uniqueDocuments(docs: BrandDoc[]): BrandDoc[] {
  const ids = new Set(docs.map((d) => d.id));
  const seen = new Set<string>();
  return docs.filter((d) => {
    const replacement = superseded[d.id];
    if (replacement && ids.has(replacement)) return false;
    const key = `${d.product}|${d.language}|${d.doc_type}|${docFile(d)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Only collapse reviewed equivalent catalog/official sheets; keep translations and all other documents. */
export function mergeProductDocuments(catalogs: BrandDoc[], official: BrandDoc[], preferCatalogSheet = false): BrandDoc[] {
  const retainedCatalogs = catalogs.filter((c) => !official.some((d) =>
    d.product === c.product && d.language === c.language && d.doc_type === c.doc_type &&
    (d.catalog_id === c.id || (!preferCatalogSheet && c.doc_type === "datasheet")),
  ));
  const retainedOfficial = official.filter((d) => !(preferCatalogSheet && d.doc_type === "datasheet" &&
    catalogs.some((c) => c.doc_type === "datasheet" && c.product === d.product && c.language === d.language)
  ));
  return uniqueDocuments([...retainedCatalogs, ...retainedOfficial]);
}

export function documentCoverSources(doc: Pick<BrandDoc, "id" | "cover" | "catalog_id">): string[] {
  const catalog = doc.catalog_id ?? (/^[0-9a-f-]{36}$/i.test(doc.id) ? doc.id : null);
  const officialCover = doc.catalog_id && doc.catalog_id !== doc.id ? doc.cover : null;
  return [...new Set([
    ...(officialCover ? [officialCover] : []),
    ...(catalog ? [`/catalogs/thumbs/${catalog}.webp?v=2`] : []),
    ...(doc.cover ? [doc.cover] : []),
    ...(catalog ? [`/catalogs/${catalog}.jpg?v=3`] : []),
    ...(doc.id.startsWith("pylontech-") ? [`/brand-docs/thumbs/${doc.id}.webp`] : []),
  ])];
}