import { webcrypto } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { indexedSpecs, literalSearch, pageInfo, specsParams, type IndexedProfile } from "../lib/library-specs.server";
import { buildLibraryExport } from "../lib/library-export.server";
vi.stubGlobal("crypto", webcrypto);

const id = "018aaeb8-6416-43eb-8e79-29685b5c487c";
const profile: IndexedProfile = {
  catalog_id: id, summary_ar: "محول 8 كيلوواط", summary_en: "8 kW inverter", updated_at: "2026-12-16T00:00:00Z",
  specs: { product_type: "inverter", models: ["SUN-8K"], specs: [{ model: "SUN-8K", key_specs: "Power: 8 kW; MPPT: 150–425 V" }], private_field: "must not appear" },
};
const origin = "https://catalog-project-compass.lovable.app";
describe("public library specifications", () => {
  it("preserves indexed model specifications exactly and projects only documented fields", () => {
    const out = indexedSpecs(id, profile, origin);
    expect(out.specs).toEqual([{ model: "SUN-8K", key_specs: "Power: 8 kW; MPPT: 150–425 V" }]);
    expect(out.summary?.ar).toBe("محول 8 كيلوواط");
    expect(out.models).toEqual(["SUN-8K"]);
    expect(JSON.stringify(out)).not.toContain("must not appear");
    expect(out.chunks_url).toBe(`${origin}/api/public/library-specs-export?mode=chunks&catalog_id=${id}`);
  });
  it("does not invent specifications for a non-indexed document or video", () => {
    const out = indexedSpecs(null, undefined, origin);
    expect(out.specs).toEqual([]);
    expect(out.summary).toBeNull();
    expect(out.specs_status).toBe("not_indexed");
    expect(out.chunks_url).toBeNull();
  });
  it("flags replacement PDFs whose indexed revision has not been verified", () => {
    const replaced = "ac6af250-c20a-4f85-9227-1d3aa452a4d7";
    expect(indexedSpecs(replaced, { ...profile, catalog_id: replaced }, origin).specs_status).toBe("indexed_revision_unverified");
  });
  it("adds specs without removing existing export fields and does not map neighboring models", async () => {
    const out = await buildLibraryExport(origin, [{ id: "category", name: "Deye" }], [{ id, title: "Deye", description: "description", keywords: "8k", category_id: "category", language: "en", page_count: 2, created_at: "2026-12-16", file_path: "/catalogs/example.pdf", cover_path: "/catalogs/example.webp" }], () => null, [profile]);
    expect(out.catalogs[0]).toMatchObject({ id, file_url: `${origin}/catalogs/example.pdf`, page_count: 2, specs: [{ model: "SUN-8K", key_specs: "Power: 8 kW; MPPT: 150–425 V" }] });
    expect(out.documents.filter((d) => !d["catalog_id"]).every((d) => d["specs_status"] === "not_indexed")).toBe(true);
  });
  it("validates UUIDs, search length and bounded pagination", () => {
    expect(specsParams.parse({})).toEqual({ mode: "profiles", limit: 25, offset: 0 });
    for (const input of [{ catalog_id: "not-a-uuid" }, { limit: 51 }, { offset: -1 }, { q: "x".repeat(161) }, { mode: "write" }]) expect(specsParams.safeParse(input).success).toBe(false);
  });
  it("uses actual returned count for pagination and stops at the end", () => {
    expect(pageInfo(0, 10, 63).next_offset).toBe(10);
    expect(pageInfo(50, 13, 63).next_offset).toBeNull();
    expect(pageInfo(63, 0, 63).next_offset).toBeNull();
  });
  it("searches percent and underscore literally rather than expanding the search", () => {
    expect(literalSearch("95%_MPPT")).toBe("95\\%\\_MPPT");
  });
});