import { describe, expect, it } from "vitest";
import { allPylontechDocuments, docsForPylontechModel, PYLONTECH_FAMILIES, pylontechModel } from "@/lib/pylontech-families";
import manifest from "../../public/brand-docs/pylontech.json";

describe("stocked Pylontech families", () => {
  it("keeps only documents associated with stocked models, including verified shared files", () => {
    const associated = new Set(PYLONTECH_FAMILIES.flatMap((family) =>
      family.models.flatMap((model) => docsForPylontechModel(manifest, model).map((doc) => doc.id))));
    expect(manifest.filter((doc) => !associated.has(doc.id)).map((doc) => doc.id)).toEqual([]);
    expect(manifest.some((doc) => doc.id === "pylontech-3")).toBe(false);
    expect(docsForPylontechModel(manifest, "Fidus 5.12kWh").some((doc) => doc.id === "pylontech-13")).toBe(true);
  });
  it("places RV12 batteries together", () => {
    expect(PYLONTECH_FAMILIES.find((f) => f.id === "rv12")?.models).toEqual(["RV12100CH", "RV12200", "RV12314"]);
  });
  it("places the three residential batteries together", () => {
    expect(PYLONTECH_FAMILIES.find((f) => f.id === "residential")?.models).toEqual(["UF5000", "Fidus 5.12kWh", "Fidus Plus 16kWh"]);
  });
  it("places the four PowerCube models together", () => {
    expect(PYLONTECH_FAMILIES.find((f) => f.id === "commercial")?.models).toEqual(["ReefMagic", "M1C", "M1D", "M5A-64", "M5A-180"]);
  });
  it("places the two hybrid systems together", () => {
    expect(PYLONTECH_FAMILIES.find((f) => f.id === "hybrid")?.models).toEqual(["A300-HY", "L260-HY"]);
  });
  it("covers exactly 13 models once across four families", () => {
    const models = PYLONTECH_FAMILIES.flatMap((f) => [...f.models]);
    expect(PYLONTECH_FAMILIES).toHaveLength(4);
    expect(models).toHaveLength(13);
    expect(new Set(models).size).toBe(13);
  });
  it("matches multilingual catalog titles and exact model aliases", () => {
    expect(pylontechModel("بايلونتك فيدوس بلس 16kWh")).toBe("Fidus Plus 16kWh");
    expect(pylontechModel("Pylontech M1-C Manual")).toBe("M1C");
    expect(pylontechModel("PowerCube-M5A-180")).toBe("M5A-180");
  });
  it("never substitutes nearby company products", () => {
    for (const text of ["L260-OMNI", "RV12100", "Fidus Pro", "Fidus Max", "Fidus Battery Max", "PowerCube M1", "PowerCube M3A180", "US5000"]) {
      expect(pylontechModel(text)).toBeNull();
    }
    expect(docsForPylontechModel([{ id: "wrong", title: "L260-OMNI manual", product: "L260-HY", doc_type: "manual", language: "en", url: "file.pdf" }], "L260-HY")).toEqual([]);
  });
  it("associates reviewed Fidus manuals through verified supported models", () => {
    expect(docsForPylontechModel(manifest, "Fidus 5.12kWh").filter((d) => d.verified_full_manual).map((d) => d.supported_models)).toEqual([["FB-L-5.12", "FB-L-5.12-B"]]);
    expect(docsForPylontechModel(manifest, "Fidus Plus 16kWh").filter((d) => d.verified_full_manual).map((d) => d.supported_models)).toEqual([["FB-L-16", "FB-L-16-Pro"]]);
  });
  it("includes all document categories for a selected product rather than only datasheets", () => {
    const docs = allPylontechDocuments(manifest, [], "UF5000");
    expect(docs.filter((d) => d.doc_type === "manual").map((d) => d.page_count)).toEqual([undefined, 36]);
    expect(docs.filter((d) => d.doc_type === "certificate")).toHaveLength(2);
    expect(docs.filter((d) => d.doc_type === "compatibility")).toHaveLength(1);
    expect(docs.filter((d) => d.doc_type === "datasheet")).toHaveLength(1);
  });
  it("provides verified document entries for every stocked product including RV12314 and L260-HY", () => {
    for (const family of PYLONTECH_FAMILIES) {
      for (const model of family.models) expect(allPylontechDocuments(manifest, [], model).length).toBeGreaterThan(0);
    }
    expect(allPylontechDocuments(manifest, [], "RV12314").map((d) => d.doc_type)).toEqual(["datasheet"]);
    expect(allPylontechDocuments(manifest, [], "L260-HY").map((d) => d.doc_type)).toEqual(["datasheet"]);
  });
  it("links the eight reviewed M5 certificates and shared manual to both verified system entries", () => {
    for (const model of ["M5A-64", "M5A-180"] as const) {
      const docs = allPylontechDocuments(manifest, [], model);
      expect(docs.filter((d) => d.doc_type === "certificate")).toHaveLength(8);
      expect(docs.find((d) => d.doc_type === "manual")?.page_count).toBe(76);
    }
  });
  it("exposes M1D instructions without mislabelling them as a full manual", () => {
    const docs = allPylontechDocuments(manifest, [], "M1D");
    expect(docs.find((d) => d.id === "pylontech-m1d-instructions")?.doc_type).toBe("guide");
    expect(docs.find((d) => d.id === "pylontech-m1d-instructions")?.page_count).toBe(19);
    expect(docs.filter((d) => d.doc_type === "manual")).toEqual([]);
  });
  it("recognizes the EU Plus sheet without adding Max to the smaller battery", () => {
    expect(pylontechModel("EN-SD-261026-FidusEUPlus-ResidentialSpec-Pylontech")).toBe("Fidus Plus 16kWh");
    expect(docsForPylontechModel(manifest, "Fidus 5.12kWh").some((d) => d.id === "pylontech-3")).toBe(false);
  });
  it("keeps Arabic catalog sheets and excludes duplicate reviewed English copies and unrelated manuals", () => {
    const catalog = { id: "4f3dfa42-d0ee-47c5-b0d7-6f7880133ee9", title: "Pylontech UF5000", keywords: "", language: "en", url: "/original.pdf", cover: null };
    const docs = allPylontechDocuments(manifest, [catalog, { ...catalog, id: "arabic", language: "ar", url: "/arabic.pdf" }, { ...catalog, id: "manual", title: "UF5000 Manual", url: "/manual.pdf" }], "UF5000");
    expect(docs.some((d) => d.id === catalog.id)).toBe(false);
    expect(docs.some((d) => d.id === "arabic")).toBe(true);
    expect(docs.some((d) => d.id === "manual")).toBe(false);
  });
});