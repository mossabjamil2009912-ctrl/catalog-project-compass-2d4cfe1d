import pylontechDocs from "../../public/brand-docs/pylontech.json";
import type { BrandDoc } from "./brand-docs";
import { reviewedManualsOnly, docFile } from "./brand-docs";
import { SOLIS_OFFICIAL_DOCS } from "./solis-families";
import { DEYE_OFFICIAL_DOCS } from "./deye-families";
import { HITHIUM_OFFICIAL_DOCS } from "./hithium-families";
import { LIPOWER_OFFICIAL_DOCS } from "./lipower-families";
import { SOLIS_VIDEOS } from "./solis-videos";
import { updatedCatalogAssets } from "./catalog-updates";
import { indexedSpecs, type IndexedProfile } from "./library-specs.server";

/** Stable name-based UUID (v5 layout) so the same document always gets the same id. */
async function stableUuid(key: string): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(`actes-library:${key}`))).slice(0, 16);
  h[6] = (h[6]! & 0x0f) | 0x50;
  h[8] = (h[8]! & 0x3f) | 0x80;
  const x = [...h].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const absolute = (origin: string, url: string | null | undefined) =>
  !url ? null : /^https?:\/\//.test(url) ? url.replace(/^http:/, "https:") : `${origin}${url.startsWith("/") ? "" : "/"}${url}`;

type Row = { id: string; title: string; description: string; keywords: string; category_id: string | null; language: string; page_count: number; created_at: string; file_path: string; cover_path: string | null };
type Cat = { id: string; name: string; created_at?: string };

export async function buildLibraryExport(origin: string, categories: Cat[], rows: Row[], publicStorageUrl: (p: string) => string | null, profiles: IndexedProfile[] = []) {
  const profileOf = new Map(profiles.map((p) => [p.catalog_id, p]));
  // Stored-path rows are served only when the file exists in public storage.
  const fileOf = (p: string) => (p.startsWith("/") ? absolute(origin, p) : publicStorageUrl(p));
  const brandCopy = new Map((pylontechDocs as BrandDoc[]).filter((d) => d.catalog_id && d.asset_url).map((d) => [d.catalog_id!, d.asset_url!]));
  const catalogs = rows.map((r) => ({
    id: r.id, title: r.title, description: r.description, keywords: r.keywords, category_id: r.category_id,
    language: r.language, page_count: r.page_count, created_at: r.created_at,
    file_url: absolute(origin, updatedCatalogAssets[r.id]?.file ?? brandCopy.get(r.id)) ?? fileOf(r.file_path),
    cover_url: absolute(origin, updatedCatalogAssets[r.id]?.cover) ?? (r.cover_path ? fileOf(r.cover_path) : absolute(origin, `/catalogs/thumbs/${r.id}.webp`)),
    ...indexedSpecs(r.id, profileOf.get(r.id), origin),
  }));
  const available = catalogs.filter((c) => !!c.file_url);
  const brands: [string, BrandDoc[]][] = [
    ["Pylontech", reviewedManualsOnly(pylontechDocs as BrandDoc[])],
    ["Solis", SOLIS_OFFICIAL_DOCS], ["Deye", DEYE_OFFICIAL_DOCS],
    ["HiTHIUM", HITHIUM_OFFICIAL_DOCS], ["Li Power", LIPOWER_OFFICIAL_DOCS],
  ];
  const seen = new Set<string>();
  const documents: Record<string, unknown>[] = [];
  for (const [brand, docs] of brands) {
    for (const d of docs) {
      const key = `${brand}:${d.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      documents.push({
        id: UUID.test(d.id) ? d.id : await stableUuid(key), source_id: d.id, brand, type: d.doc_type,
        group: d.document_group ?? null, title: d.title, product: d.product, language: d.language,
        supported_models: d.supported_models ?? (d.product ? [d.product] : []), page_count: d.page_count ?? null,
        catalog_id: d.catalog_id ?? null, file_url: absolute(origin, docFile(d)), cover_url: absolute(origin, d.cover ?? null),
        source_url: d.source_page ?? d.url,
        ...indexedSpecs(d.catalog_id ?? null, d.catalog_id ? profileOf.get(d.catalog_id) : undefined, origin),
      });
    }
  }
  for (const v of SOLIS_VIDEOS) {
    documents.push({
      id: await stableUuid(`video:${v.id}`), source_id: v.id, brand: "Solis", type: "video", group: null,
      title: v.titleEn, title_ar: v.title, description: v.noteEn, language: "en", supported_models: [...v.models],
      file_url: v.media ? absolute(origin, v.media) : `https://www.youtube.com/watch?v=${v.youtube}`,
      cover_url: absolute(origin, v.cover), source_url: v.source,
      ...indexedSpecs(null, undefined, origin),
    });
  }
  return {
    generated_at: new Date().toISOString(),
    specs_export_url: `${origin}/api/public/library-specs-export`,
    categories: categories.map((c) => ({ id: c.id, name: c.name, created_at: c.created_at ?? null })),
    catalogs: available, documents,
  };
}
