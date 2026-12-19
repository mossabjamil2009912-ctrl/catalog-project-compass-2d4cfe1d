import { describe, expect, it } from "vitest";
import { uploadKeywords, uploadedScope, uploadedDocuments, uploadMatches } from "@/lib/catalog-upload";
const scope = { brand: "Suntech", family: null, model: "700-745W", docType: "certificate" };
const target = { brand: "Suntech", family: null, model: "700-745W" };
describe("uploaded file association", () => {
  it("preserves the selected list and document type", () => {
    expect(uploadedScope(uploadKeywords(scope))).toEqual(scope);
  });
  it("keeps a model file out of another model and brand", () => {
    expect(uploadMatches(scope, target, [])).toBe(true);
    expect(uploadMatches(scope, { ...target, model: "580-600W" }, [])).toBe(false);
    expect(uploadMatches(scope, { ...target, brand: "Solis" }, [])).toBe(false);
  });
  it("shows model files in All, their brand and matching family", () => {
    for (const t of [{ brand: null, family: null, model: null }, { brand: "Suntech", family: null, model: null }, { brand: "Suntech", family: "all", model: null }]) expect(uploadMatches(scope, t, ["700-745W"])).toBe(true);
  });
  it("keeps family files within that family while brand-wide files are shared", () => {
    const familyScope = { ...scope, family: "single", model: null };
    expect(uploadMatches(familyScope, { ...target, family: "single" }, [])).toBe(true);
    expect(uploadMatches(familyScope, { ...target, family: "three" }, [])).toBe(false);
    expect(uploadMatches({ ...scope, model: null }, target, [])).toBe(true);
  });
  it("makes a saved PDF viewable with its real storage URL and cover", () => {
    const catalog = { id: "upload-id", title: "شهادة", keywords: uploadKeywords(scope), language: "ar", file_url: "https://example.com/saved.pdf", cover_url: "https://example.com/cover.jpg", page_count: 2 };
    expect(uploadedDocuments([catalog], target, [])).toEqual([{ id: "upload-id", catalog_id: "upload-id", title: "شهادة", language: "ar", url: catalog.file_url, cover: catalog.cover_url, product: "700-745W", doc_type: "certificate", page_count: 2, supported_models: ["700-745W"] }]);
    expect(uploadedDocuments([catalog], { ...target, model: "580-600W" }, [])).toEqual([]);
  });
  it("does not interpret regular or invalid keywords as uploads", () => {
    expect(uploadedScope("Suntech D66")).toBeNull();
    expect(uploadedScope("actes-upload:bad-json")).toBeNull();
  });
});
