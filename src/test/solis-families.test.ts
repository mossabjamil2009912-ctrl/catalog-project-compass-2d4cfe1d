import { describe, expect, it } from "vitest";
import { allSolisDocuments, SOLIS_FAMILIES, solisModel } from "@/lib/solis-families";

const cat = (title: string) => ({ id: title, title, keywords: "", language: "en", url: "", cover: null });

describe("Solis families", () => {
  it("mirrors the official residential / commercial split", () => {
    expect(SOLIS_FAMILIES.map((f) => f.id)).toEqual(["residential-lv", "residential-hv", "commercial"]);
  });
  it("matches stocked series exactly", () => {
    expect(solisModel("Solis 5-8K")).toBe("5-8K");
    expect(solisModel("Solis 30-60K Manual")).toBe("30-60K");
    expect(solisModel("S6-EH3P(75-125)K10-NV-YD-H")).toBe("75-125K");
    expect(solisModel("S6-EH3P(15-20)K-H")).toBe("15-20K");
  });
  it("never matches neighbouring series", () => {
    expect(solisModel("S6-EH3P(3-12)K-H")).toBeNull();
    expect(solisModel("S6-EH1P(9.9-18)K03-NV-YD-L")).toBeNull();
  });
  it("gives each product its catalog plus official files", () => {
    expect(allSolisDocuments([cat("Solis 5-8K")], "5-8K")).toHaveLength(12);
    expect(allSolisDocuments([cat("Solis 30-60K"), cat("Solis 30-60K Manual")], "30-60K")).toHaveLength(15);
    expect(allSolisDocuments([], "15-20K")).toHaveLength(13);
    expect(allSolisDocuments([], "75-125K")).toHaveLength(12);
  });
});

import { SOLIS_OFFICIAL_DOCS as __docs, solisModel as __model } from "@/lib/solis-families";
describe("every official Solis document belongs to its own capacity", () => {
  it.each(__docs.map((d) => [d.id, d] as const))("%s", (_id, d) => {
    expect(d.supported_models?.every((m) => __model(m) === d.product)).toBe(true);
  });
});

import { SOLIS_OFFICIAL_DOCS as ALL_SOLIS } from "@/lib/solis-families";
describe("solis shared documents", () => {
  it("lists each shared file once and hides the old V3.8 sheet", () => {
    const ids = ALL_SOLIS.map((d) => d.id);
    const all = SOLIS_FAMILIES.flatMap((f) => f.models).flatMap((m) => allSolisDocuments([], m));
    const unique = [...new Set(all.map((d) => d.id))];
    expect(unique.filter((i) => i === "solis-battery-matching")).toHaveLength(1);
    expect(all.filter((d) => d.id === "solis-s2wl-manual").length).toBeGreaterThan(1);
    expect(ids).not.toContain("solis-s58-datasheet");
  });
});
