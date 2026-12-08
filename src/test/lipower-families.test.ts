import { describe, expect, it } from "vitest";
import { lipowerModel } from "@/lib/lipower-families";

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
