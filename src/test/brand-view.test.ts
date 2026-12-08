import { describe, expect, it } from "vitest";
import { brandViewDocs } from "@/lib/brand-docs";
import { allSolisDocuments, SOLIS_FAMILIES } from "@/lib/solis-families";
import { allDeyeDocuments, DEYE_FAMILIES } from "@/lib/deye-families";

describe("brand product view", () => {
  it("keeps certificates with the product files, each once", () => {
    const docs = [{ id: "sheet" }, { id: "cert" }, { id: "cert" }];
    expect(brandViewDocs(docs).map((d) => d.id)).toEqual(["sheet", "cert"]);
  });
  for (const [name, docs] of [["Solis", SOLIS_FAMILIES.flatMap((f) => f.models.flatMap((m) => allSolisDocuments([], m)))], ["Deye", DEYE_FAMILIES.flatMap((f) => f.models.flatMap((m) => allDeyeDocuments([], m)))]] as const) {
    it(`${name}: datalogger files appear in product lists`, () => {
      expect(brandViewDocs(docs).some((d) => d.document_group === "dataloggers")).toBe(true);
    });
  }
});
