import { describe, expect, it } from "vitest";
import { HITHIUM_FAMILIES, hithiumModel } from "@/lib/hithium-families";

describe("HiTHIUM families", () => {
  it("follows the official three-way split", () => {
    expect(HITHIUM_FAMILIES.map((f) => f.id)).toEqual(["12v", "residential", "commercial"]);
  });
  it("matches catalog titles to exact models", () => {
    expect(hithiumModel("HiTHIUM 16 LV")).toBe("MaxPower 16");
    expect(hithiumModel("هيثيوم MaxPower 16")).toBe("MaxPower 16");
    expect(hithiumModel("هيثيوم NeoPower 4")).toBe("NeoPower 4");
    expect(hithiumModel("HiTHIUM LEGEND 112C")).toBe("LEGEND 112C");
    expect(hithiumModel("HiTHIUM LEGEND 112S")).toBe("LEGEND 112S");
  });
  it("does not mix neighbouring models", () => {
    expect(hithiumModel("Li Power 11kW")).toBeNull();
    expect(hithiumModel("LEGEND 112")).toBeNull();
  });
});

describe("HiTHIUM official documents", () => {
  it("attach the HeroEE 16 datasheets only to MaxPower 16", async () => {
    const { allHithiumDocuments } = await import("@/lib/hithium-families");
    expect(allHithiumDocuments([], "MaxPower 16")).toHaveLength(6);
    expect(allHithiumDocuments([], "NeoPower 4")).toHaveLength(3);
    expect(allHithiumDocuments([], "LEGEND 112C")).toHaveLength(3);
    expect(allHithiumDocuments([], "LEGEND 112S")).toHaveLength(1);
  });
  it("lists Deye only under MaxPower 16 and Solis under MaxPower 16 and LEGEND 112C", async () => {
    const { allHithiumDocuments } = await import("@/lib/hithium-families");
    const ids = (m: Parameters<typeof allHithiumDocuments>[1]) => allHithiumDocuments([], m).map((d) => d.id);
    expect(ids("MaxPower 16")).toContain("hithium-deye-lv-list");
    expect(ids("LEGEND 112C")).not.toContain("hithium-deye-lv-list");
    expect(ids("LEGEND 112C")).toContain("hithium-solis-matching");
    expect(ids("NeoPower 4")).not.toContain("hithium-solis-matching");
  });
});
