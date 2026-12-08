import { describe, expect, it } from "vitest";
import { allDeyeDocuments, DEYE_FAMILIES, deyeFamilies, deyeModel } from "@/lib/deye-families";

const cat = (title: string) => ({ id: title, title, keywords: "", language: "en", url: "", cover: null });

describe("Deye families", () => {
  it("mirrors the official single phase / three phase LV / HV split", () => {
    expect(DEYE_FAMILIES.map((f) => f.id)).toEqual(["single", "three"]);
  });
  it("shows the phase bar in the selected catalog language", () => {
    expect(deyeFamilies("ar").map((f) => f.label)).toEqual(["سنجل فاز", "ثري فاز"]);
    expect(deyeFamilies("en").map((f) => f.label)).toEqual(["Single Phase", "Three Phase"]);
  });
  it("matches catalog titles exactly", () => {
    expect(deyeModel("Deye 3-6K")).toBe("3-6K");
    expect(deyeModel("دايا 7.6-12K")).toBe("7.6-12K");
    expect(deyeModel("Deye 12-18K")).toBe("12-18K");
    expect(deyeModel("Deye 8-15K")).toBe("8-15K");
    expect(deyeModel("دايا 30-50K")).toBe("30-50K");
    expect(deyeModel("SUN-29.9-50K-SG01HP3-EU-BM4")).toBe("30-50K");
  });
  it("never confuses neighbouring ranges", () => {
    expect(deyeModel("Deye 6-12K")).toBeNull();
    expect(deyeModel("Deye 2-6K")).toBeNull();
  });
  it("gives each product one sheet and its official manual without a duplicate catalog", () => {
    for (const f of DEYE_FAMILIES) for (const m of f.models) {
      const docs = allDeyeDocuments([cat(`Deye ${m}`)], m);
      expect(docs.filter((d) => d.doc_type === "datasheet")).toHaveLength(1);
      expect(docs.filter((d) => d.doc_type === "manual")).toHaveLength(1);
    }
  });
});

import { DEYE_OFFICIAL_DOCS as __docs, deyeModel as __model } from "@/lib/deye-families";
describe("every official Deye document belongs to its own capacity", () => {
  it.each(__docs.map((d) => [d.id, d] as const))("%s", (_id, d) => {
    expect(d.supported_models?.every((m) => __model(m) === d.product)).toBe(true);
  });
});

describe("Deye approved battery lists follow the series they name", () => {
  it("HV list covers 30-50K and 60-80K only, LV list covers the low-voltage series", () => {
    const hv = __docs.filter((d) => d.id === "deye-battery-hv").map((d) => d.product);
    const lv = __docs.filter((d) => d.id === "deye-battery-lv").map((d) => d.product);
    expect(hv).toEqual(["30-50K", "60-80K"]);
    expect(lv).toEqual(["3-6K", "7.6-12K", "12-18K", "14-20K"]);
  });
});
