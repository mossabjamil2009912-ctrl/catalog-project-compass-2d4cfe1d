import { describe, expect, it } from "vitest";
import { brandViewDocs } from "@/lib/brand-docs";
import { allSolisDocuments, SOLIS_FAMILIES } from "@/lib/solis-families";
import { allDeyeDocuments, DEYE_FAMILIES } from "@/lib/deye-families";

describe("brand certificate view", () => {
  const docs = [
    { id: "sheet", doc_type: "datasheet" },
    { id: "manual", doc_type: "manual" },
    { id: "shared-certificate", doc_type: "certificate" },
    { id: "shared-certificate", doc_type: "certificate" },
    { id: "other-certificate", doc_type: "certificate" },
  ];
  it("excludes certificates from All and product document lists", () => {
    expect(brandViewDocs(docs, false).map((d) => d.id)).toEqual(["sheet", "manual"]);
  });
  it("shows only certificates, once each, in the brand-wide button", () => {
    expect(brandViewDocs(docs, true).map((d) => d.id)).toEqual(["shared-certificate", "other-certificate"]);
  });
});

describe("brand datalogger view", () => {
  const brands = [
    { name: "Solis", expected: 6, docs: SOLIS_FAMILIES.flatMap((f) => f.models.flatMap((m) => allSolisDocuments([], m))) },
    { name: "Deye", expected: 4, docs: DEYE_FAMILIES.flatMap((f) => f.models.flatMap((m) => allDeyeDocuments([], m))) },
  ];
  for (const { name, expected, docs } of brands) {
    it(`${name}: shows all monitoring files once in the separate button`, () => {
      const result = brandViewDocs(docs, false, true);
      expect(result).toHaveLength(expected);
      expect(new Set(result.map((d) => d.id)).size).toBe(expected);
      expect(result.every((d) => d.document_group === "dataloggers" && d.doc_type !== "certificate")).toBe(true);
    });
    it(`${name}: excludes monitoring files from All, products and certificates`, () => {
      expect(brandViewDocs(docs, false).length).toBeGreaterThan(0);
      expect(brandViewDocs(docs, false).some((d) => d.document_group === "dataloggers")).toBe(false);
      expect(brandViewDocs(docs, true).some((d) => d.document_group === "dataloggers")).toBe(false);
    });
  }
});