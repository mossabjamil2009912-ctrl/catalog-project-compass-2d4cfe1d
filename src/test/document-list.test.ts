import { describe, expect, it } from "vitest";
import { documentCoverSources, uniqueDocuments } from "@/lib/document-list";
import { allDeyeDocuments, DEYE_FAMILIES } from "@/lib/deye-families";
import { allSolisDocuments } from "@/lib/solis-families";
import { allHithiumDocuments } from "@/lib/hithium-families";
import { allSuntechDocuments } from "@/lib/suntech-families";
import { allPylontechDocuments } from "@/lib/pylontech-families";
import manifest from "../../public/brand-docs/pylontech.json";

const catalog = (title: string, language = "en") => ({ id: `catalog-${title}-${language}`, title, language, keywords: "", url: `/files/${title}-${language}.pdf`, cover: null });

describe("reviewed product document lists", () => {
  it.each(DEYE_FAMILIES.flatMap((f) => [...f.models]))("keeps one English Deye sheet for %s without losing its Arabic sheet", (model) => {
    const docs = allDeyeDocuments([catalog(`Deye ${model}`), catalog(`Deye ${model}`, "ar")], model);
    expect(docs.filter((d) => d.doc_type === "datasheet" && d.language === "en")).toHaveLength(1);
    expect(docs.filter((d) => d.doc_type === "datasheet" && d.language === "ar")).toHaveLength(1);
    expect(docs.filter((d) => d.doc_type === "manual")).toHaveLength(1);
  });
  it("keeps the reviewed Solis sheet rather than the older extra copy", () => {
    const c = catalog("Solis 5-8K");
    const docs = allSolisDocuments([c], "5-8K");
    expect(docs.filter((d) => d.doc_type === "datasheet").map((d) => d.id)).toEqual([c.id]);
  });
  it.each(["NeoPower 4", "LEGEND 112C"] as const)("removes the duplicate English catalog for HiTHIUM %s", (model) => {
    expect(allHithiumDocuments([catalog(`HiTHIUM ${model}`)], model).filter((d) => d.doc_type === "datasheet")).toHaveLength(1);
  });
  it("keeps only the latest HeroEE 16 datasheet", () => {
    expect(allHithiumDocuments([catalog("HiTHIUM 16 LV")], "MaxPower 16").map((d) => d.id)).toEqual(["hithium-heroee16-2026-10", "hithium-heroee16-install-manual", "hithium-heroee16-warranty", "hithium-cell314-datasheet", "hithium-deye-lv-list", "hithium-solis-matching"]);
  });
  it("keeps only the latest Fidus datasheet", () => {
    const ids = allPylontechDocuments(manifest, [], "Fidus 5.12kWh").map((d) => d.id);
    expect(ids).not.toContain("pylontech-19");
    expect(ids).toContain("pylontech-10");
    expect(ids).not.toContain("pylontech-14");
    expect(ids).not.toContain("pylontech-23");
    expect(ids).not.toContain("pylontech-20");
  });
  it("keeps Arabic Pylontech manuals accessible after removing the main manual tab", () => {
    const c = catalog("دليل بايلونتك M5A-180", "ar");
    expect(allPylontechDocuments(manifest, [c], "M5A-180").filter((d) => d.language === "ar" && d.doc_type === "manual").map((d) => d.id)).toEqual([c.id]);
  });
  it.each(["580-600W", "700-745W"] as const)("keeps exactly one shared Suntech installation manual in %s", (model) => {
    const docs = allSuntechDocuments([], model);
    expect(docs.filter((d) => d.doc_type === "manual").map((d) => d.id)).toEqual(["20185a76-07b9-4cb9-aef0-4cd1bc8c0f04"]);
  });
  it("collapses identical file references without dropping translations or other types", () => {
    const d = { id: "a", product: "X", title: "X", language: "en", doc_type: "datasheet", url: "/same.pdf" };
    expect(uniqueDocuments([d, { ...d, id: "b" }, { ...d, id: "ar", language: "ar" }, { ...d, id: "manual", doc_type: "manual" }]).map((doc) => doc.id)).toEqual(["a", "ar", "manual"]);
  });
  it("falls back to bundled catalog covers when imported cover links are unavailable", () => {
    const id = "78857193-e96a-4f60-998d-bc54fded3746";
    expect(documentCoverSources({ id, cover: "/missing.jpg" })).toEqual([`/catalogs/thumbs/${id}.webp?v=2`, "/missing.jpg", `/catalogs/${id}.jpg?v=3`]);
  });
  it("offers the bundled reviewed Pylontech thumbnail after a failed imported cover", () => {
    expect(documentCoverSources({ id: "pylontech-manual-reefmagic", cover: "/missing.webp" })).toEqual(["/missing.webp", "/brand-docs/thumbs/pylontech-manual-reefmagic.webp"]);
  });
});