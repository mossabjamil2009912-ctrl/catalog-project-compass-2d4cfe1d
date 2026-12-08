import { describe, expect, it } from "vitest";
import { allLipowerDocuments, lipowerModel } from "@/lib/lipower-families";

describe("lipowerModel", () => {
  it("matches each capacity exactly", () => {
    expect(lipowerModel("Li Power 1.6kW")).toBe("1.6kW");
    expect(lipowerModel("لي باور 6.2kW")).toBe("6.2kW");
    expect(lipowerModel("Li Power 11kW")).toBe("11kW");
    expect(lipowerModel("BZ4024-24V")).toBe("4kW");
    expect(lipowerModel("Li Power 3kW")).toBe("3kW");
  });
  it("does not confuse neighbouring capacities", () => {
    expect(lipowerModel("Li Power 1.6kW")).not.toBe("6.2kW");
    expect(lipowerModel("Li Power 6.2kW")).not.toBe("2kW" as never);
    expect(lipowerModel("Deye 12-18K")).toBeNull();
  });
});

describe("Li Power official manual", () => {
  const has = (m: Parameters<typeof allLipowerDocuments>[1]) => allLipowerDocuments([], m).some((d) => d.id === "lipower-smh-manual");
  it("appears under the SMH models it names", () => {
    expect(has("4kW")).toBe(true);
    expect(has("6.2kW")).toBe(true);
    expect(has("11kW")).toBe(true);
  });
  it("is not attached to the EMH models", () => {
    expect(has("1.6kW")).toBe(false);
    expect(has("3kW")).toBe(false);
  });
});
