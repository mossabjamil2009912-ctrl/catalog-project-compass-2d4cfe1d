import type { BrandDoc } from "./brand-docs";

export type UploadTarget = { brand: string | null; family: string | null; model: string | null };
export type UploadScope = UploadTarget & { docType: string };
const marker = "actes-upload:";
export function uploadKeywords(scope: UploadScope) {
  return `${scope.brand ?? ""} ${scope.model ?? ""} ${marker}${encodeURIComponent(JSON.stringify(scope))}`;
}
export function uploadedScope(keywords: string): UploadScope | null {
  const encoded = keywords.split(marker)[1]?.split(/\s/)[0];
  if (!encoded) return null;
  try {
    const value = JSON.parse(decodeURIComponent(encoded));
    if (!value || ![value.brand, value.family, value.model].every((v) => v === null || typeof v === "string") || typeof value.docType !== "string") return null;
    return value;
  } catch { return null; }
}
export function uploadMatches(scope: UploadScope, target: UploadTarget, familyModels: readonly string[]) {
  if (!target.brand) return true;
  if (scope.brand !== target.brand) return false;
  if (target.model) return scope.model === target.model || (!scope.model && (!scope.family || scope.family === target.family));
  if (target.family) return scope.family === target.family || (!!scope.model && familyModels.includes(scope.model)) || (!scope.family && !scope.model);
  return true;
}
export function uploadedDocuments(catalogs: { id: string; title: string; keywords: string; language: string; file_url: string | null; cover_url: string | null; page_count: number }[], target: UploadTarget, familyModels: readonly string[]): BrandDoc[] {
  return catalogs.flatMap((c) => {
    const scope = uploadedScope(c.keywords);
    if (!scope || !c.file_url || !uploadMatches(scope, target, familyModels)) return [];
    return [{ id: c.id, catalog_id: c.id, title: c.title, language: c.language, url: c.file_url, cover: c.cover_url, product: scope.model ?? scope.brand ?? "الكل", doc_type: scope.docType, page_count: c.page_count, supported_models: scope.model ? [scope.model] : [] }];
  });
}
