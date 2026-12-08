import { classifyPylontechDoc, pylontechProduct, type BrandDoc } from "../src/lib/brand-docs";
const path = "public/brand-docs/pylontech.json";
const existing: BrandDoc[] = await Bun.file(path).json();
const key = (url: string) => decodeURIComponent(url);
const byUrl = new Map(existing.map((doc) => [key(doc.url), doc]));
const res = await fetch("https://en.pylontech.com.cn/prod-api/api/service/downloadInfo?pageNum=1&pageSize=1000&fileName&id=all", {
  headers: { languages: "en", referer: "https://en.pylontech.com.cn/service/downloads", "user-agent": "Mozilla/5.0" },
});
const rows: { fileName: string; file: string; downloadTypeId: string }[] = (await res.json()).data.rows;
const docs = rows.map((r) => {
  const title = r.fileName.replace(/_\d{13}$/, "").trim();
  const url = "https://global-site.oss-eu-central-1.aliyuncs.com" + r.file.replace(/^\/profile/, "");
  const reviewed = byUrl.get(key(url));
  if (reviewed) return reviewed;
  return {
    id: `pylontech-file-${Bun.hash(url).toString(16)}`,
    doc_type: classifyPylontechDoc(r.downloadTypeId, title),
    product: pylontechProduct(title),
    title,
    language: /^ES-/i.test(title) ? "es" : "en",
    url,
  };
});
const imported = new Set(docs.map((doc) => key(doc.url)));
docs.push(...existing.filter((doc) => !imported.has(key(doc.url))));
await Bun.write(path, JSON.stringify(docs));
console.log("saved", docs.length);
