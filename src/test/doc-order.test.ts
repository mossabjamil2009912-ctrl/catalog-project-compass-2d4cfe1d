import { describe, it, expect } from "vitest";
import { orderDocs } from "@/lib/brand-docs";
describe("orderDocs", () => {
  it("puts datasheets and manuals first and certificates last", () => {
    const t = ["certificate", "guide", "warranty", "manual", "datasheet"].map((doc_type) => ({ doc_type }));
    expect(orderDocs(t).map((d) => d.doc_type)).toEqual(["datasheet", "manual", "guide", "warranty", "certificate"]);
  });
});
