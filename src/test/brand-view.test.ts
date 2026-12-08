import { describe, expect, it } from "vitest";
import { brandViewDocs } from "@/lib/brand-docs";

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