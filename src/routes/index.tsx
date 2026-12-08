import { shareLink } from "@/components/ShareSheet";
import { PublishUrlSettings } from "@/components/PublishUrlSettings";
import { catalogUrl } from "@/lib/site-url";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { FileText, Search, Share2 } from "lucide-react";
import { toast } from "sonner";
import { OfflineDownload } from "@/components/OfflineDownload";
import { CatalogViewer } from "@/components/CatalogViewer";
import { getCatalog, listCatalogs, searchCatalogs } from "@/lib/catalog.functions";
import { filterByLang } from "@/lib/lang-filter";
import { CATALOG_BRANDS as BRANDS, matchesCatalogBrand } from "@/lib/catalog-brands";
import { getRecent, prefetchCatalog } from "@/lib/pdf-cache";
import { updatedCatalogAssets } from "@/lib/catalog-updates";
import { fetchWithCatalogSnapshot } from "@/lib/catalog-snapshot";
import { BrandDocList, brandDocsQuery } from "@/components/BrandDocs";
import { brandViewDocs } from "@/lib/brand-docs";
import { Button } from "@/components/ui/button";
import { DocumentCover } from "@/components/DocumentCover";
import { documentCoverSources } from "@/lib/document-list";
import { allPylontechDocuments, PYLONTECH_FAMILIES, type PylontechModel } from "@/lib/pylontech-families";
import { allSolisDocuments, SOLIS_FAMILIES, type SolisModel } from "@/lib/solis-families";
import { solisVideos } from "@/lib/solis-videos";
import { SolisVideoCards } from "@/components/SolisVideoCards";
import { allLipowerDocuments, LIPOWER_FAMILIES, type LipowerModel } from "@/lib/lipower-families";
import { allSuntechDocuments, SUNTECH_FAMILIES, type SuntechModel } from "@/lib/suntech-families";
import { allDeyeDocuments, deyeFamilies, type DeyeModel } from "@/lib/deye-families";
import { allHithiumDocuments, HITHIUM_FAMILIES, hithiumModel, type HithiumModel } from "@/lib/hithium-families";
const logo = { url: "/actes-logo.png" };
// Version corrected covers so saved catalog lists and browser caches cannot reuse old images.
const correctedCoverIds = new Set([
  "ac6af250-c20a-4f85-9227-1d3aa452a4d7",
  "eb69fa0e-d262-4d51-999e-f95225598498",
]);
// Small WebP covers for the grid (about 15KB each) so every card shows at once and offline.
const coverThumb = (id: string) => `/catalogs/thumbs/${id}.webp?v=1`;
const coverSource = (c: { id: string; cover_url: string | null }) =>
  updatedCatalogAssets[c.id]?.cover ?? (correctedCoverIds.has(c.id) ? `/catalogs/${c.id}.jpg?v=3` : c.cover_url);

export const catalogsQuery = queryOptions({
  queryKey: ["catalogs"],
  queryFn: () => fetchWithCatalogSnapshot("catalogs-list", () => listCatalogs()),
});

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { docView?: string; brand?: string; family?: string; model?: string } => ({
    ...(typeof search["docView"] === "string" ? { docView: search["docView"] } : {}),
    ...(typeof search["brand"] === "string" ? { brand: search["brand"] } : {}),
    ...(typeof search["family"] === "string" ? { family: search["family"] } : {}),
    ...(typeof search["model"] === "string" ? { model: search["model"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "مكتبة الكتالوجات — كل منتجاتنا في مكان واحد" },
      { name: "description", content: "ابحث في جميع كتالوجات منتجاتنا واسأل المساعد الذكي عن أي مواصفة." },
      { property: "og:title", content: "مكتبة الكتالوجات" },
      { property: "og:description", content: "ابحث في جميع كتالوجات منتجاتنا واسأل المساعد الذكي." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogsQuery),
  component: Index,
});

const digits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
const norm = (s: string) =>
  digits(s)
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/([\u0600-\u06FF])(\d)/g, "$1 $2")
    .replace(/(\d)([\u0600-\u06FF])/g, "$1 $2");

function pairUp<T extends { id: string; title: string; language: string }>(list: T[], keepOrder = false): T[] {
  const sorted = keepOrder ? list : [...list].sort((a, b) => a.title.localeCompare(b.title, "ar"));
  const out: T[] = [];
  const used = new Set<string>();
  for (const c of sorted) {
    if (used.has(c.id)) continue;
    used.add(c.id);
    const twin = sorted.find((x) => !used.has(x.id) && x.title === c.title && x.language !== c.language);
    if (twin) {
      used.add(twin.id);
      out.push(...(c.language === "en" ? [c, twin] : [twin, c]));
    } else out.push(c);
  }
  return out;
}

function Index() {
  const LANG_KEY = "catalog-lang";
  const [lang, setLang] = useState<"ar" | "en">("ar");
  useEffect(() => {
    try {
      const v = localStorage.getItem(LANG_KEY);
      if (v === "ar" || v === "en") setLang(v);
    } catch {}
  }, []);
  const cycleLang = () => {
    const next: "ar" | "en" = lang === "ar" ? "en" : "ar";
    setLang(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {}
  };
  const { data } = useSuspenseQuery(catalogsQuery);
  const search = useServerFn(searchCatalogs);
  const [q, setQ] = useState("");
  const selection = Route.useSearch();
  const cat = selection.brand ?? null;
  const family = selection.family ?? null;
  const model = selection.model ?? null;
  const navigate = Route.useNavigate();
  const certificates = selection.docView === "certificates";
  const dataloggers = selection.docView === "dataloggers";
  const select = (brand: string | null, family: string | null, model: string | null, certificates = false, dataloggers = false) =>
    navigate({ search: { ...(brand ? { brand } : {}), ...(family ? { family } : {}), ...(model ? { model } : {}), docView: certificates ? "certificates" : dataloggers ? "dataloggers" : "documents" }, replace: true });
  const isPylontech = cat === "Pylontech";
  const isHithium = cat === "HiTHIUM";
  const isSolis = cat === "Solis";
  const isDeye = cat === "Deye";
  const isLipower = cat === "Li Power";
  const isSuntech = cat === "Suntech";
  const docsBrand = isPylontech || isHithium || isSolis || isDeye || isLipower || isSuntech;
  const langCatalogs = useMemo(() => filterByLang(data.catalogs, lang).map((c) => ({ ...c, url: updatedCatalogAssets[c.id]?.file ?? `/catalogs/${c.id}.pdf`, cover: coverSource(c) })), [data.catalogs, lang]);
  // HiTHIUM shows only families/models that have documents in the selected language.
  const families: readonly { id: string; label: string; models: readonly string[] }[] = isSuntech
    ? SUNTECH_FAMILIES.map((f) => ({ ...f, models: f.models.filter((m) => allSuntechDocuments(langCatalogs, m).length > 0) })).filter((f) => f.models.length)
    : isLipower
    ? LIPOWER_FAMILIES.map((f) => ({ ...f, models: f.models.filter((m) => allLipowerDocuments(langCatalogs, m).length > 0) })).filter((f) => f.models.length)
    : isDeye
    ? deyeFamilies(lang).map((f) => ({ ...f, models: f.models.filter((m) => allDeyeDocuments(langCatalogs, m).length > 0) })).filter((f) => f.models.length)
    : isSolis
    ? SOLIS_FAMILIES.map((f) => ({ ...f, models: f.models.filter((m) => allSolisDocuments(langCatalogs, m).length > 0) })).filter((f) => f.models.length)
    : isHithium
    ? HITHIUM_FAMILIES.map((f) => ({ ...f, models: f.models.filter((m) => allHithiumDocuments(langCatalogs, m).length > 0) })).filter((f) => f.models.length)
    : PYLONTECH_FAMILIES;
  // Solis, HiTHIUM, Li Power and Suntech skip the family bar; Deye keeps single/three phase and list capacities directly.
  const flatModels = isSolis || isHithium || isLipower || isSuntech;
  const selectedFamily = flatModels
    ? (families.length ? { id: "all", label: "", models: families.flatMap((f) => f.models) } : null)
    : families.find((f) => f.id === family) ?? null;
  const { data: brandDocs = [], isPending: pylPending, isError: pylError, refetch: retryDocs } = useQuery({ ...brandDocsQuery, enabled: isPylontech });
  const docsPending = isPylontech && pylPending;
  const docsError = isPylontech && pylError;
  const docsFor = (m: string) => isSuntech ? allSuntechDocuments(langCatalogs, m as SuntechModel) : isLipower ? allLipowerDocuments(langCatalogs, m as LipowerModel) : isDeye ? allDeyeDocuments(langCatalogs, m as DeyeModel) : isSolis ? allSolisDocuments(langCatalogs, m as SolisModel) : isHithium ? allHithiumDocuments(langCatalogs, m as HithiumModel)
    : allPylontechDocuments(brandDocs, langCatalogs, m as PylontechModel);
  const modelDocs = useMemo(() => {
    if (!docsBrand) return [];
    const ms = certificates || dataloggers ? families.flatMap((f) => f.models) : model ? [model] : selectedFamily ? selectedFamily.models : families.flatMap((f) => f.models);
    const seen = new Set<string>();
    return ms.flatMap((m) => docsFor(m)).filter((d) => !seen.has(d.id) && !!seen.add(d.id));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandDocs, model, family, cat, langCatalogs, certificates, dataloggers]);
  const visibleDocs = brandViewDocs(modelDocs, certificates, dataloggers).filter((d) => !q.trim() || norm(`${d.title} ${d.product}`).includes(norm(q.trim())));
  const showGrid = !docsBrand;
  const [fuzzy, setFuzzy] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const fetchCatalog = useServerFn(getCatalog);
  const prefetch = (id: string) => prefetchCatalog(id, fetchCatalog);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setRecentIds(getRecent());
    sync();
    window.addEventListener("recent-changed", sync);
    return () => window.removeEventListener("recent-changed", sync);
  }, []);
  useEffect(() => {
    // Warm up the PDF viewer engine so the first catalog opens instantly.
    const t = setTimeout(() => { import("pdfjs-dist"); import("pdfjs-dist/build/pdf.worker.min.mjs?url"); }, 800);
    return () => clearTimeout(t);
  }, [data]);
  // Warm every small cover in the background so scrolling never shows empty cards.
  useEffect(() => {
    const t = setTimeout(() => data.catalogs.forEach((c) => { const im = new Image(); im.src = coverThumb(c.id); }), 1200);
    return () => clearTimeout(t);
  }, [data.catalogs]);
  const recent = recentIds.map((id) => data.catalogs.find((c) => c.id === id)).filter((c): c is (typeof data.catalogs)[number] => !!c);
  const openCatalog = data.catalogs.find((c) => c.id === openId);
  const openCover = openCatalog ? coverSource(openCatalog) : null;

  useEffect(() => {
    if (!q.trim()) { setFuzzy([]); return; }
    const t = setTimeout(() => search({ data: { q: norm(q) } }).then(setFuzzy).catch(() => {}), 250);
    return () => clearTimeout(t);
  }, [q, search]);

  const allIds = useMemo(() => data.catalogs.map((c) => c.id), [data.catalogs]);
  const results = useMemo(() => {
    let list = filterByLang(data.catalogs, lang);
    const brand = BRANDS.find((b) => b.name === cat);
    if (brand) {
      list = list.filter((c) => matchesCatalogBrand(c, brand));
    }
    if (docsBrand) list = [];
    if (!q.trim()) return pairUp(list);
    const words = norm(q).split(/\s+/).filter(Boolean);
    const direct = list.filter((c) => {
      const hay = norm(`${c.title} ${c.keywords} ${c.description}`);
      return words.every((w) => hay.includes(w));
    });
    if (direct.length) return pairUp(direct, true);
    const extra = fuzzy.map((id) => list.find((c) => c.id === id)).filter(Boolean);
    return pairUp(extra as typeof list, true);
  }, [data.catalogs, q, cat, fuzzy, lang, docsBrand]);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 pb-28 pt-4">
      <header className="relative mb-4 text-center">
        <PublishUrlSettings extra={<OfflineDownload ids={allIds} />} />
        <button
          onClick={cycleLang}
          aria-label="تبديل لغة الكتالوجات المعروضة بين العربية والإنجليزية"
          title={lang === "ar" ? "تعرض العربية فقط — اضغط لعرض الإنجليزية" : "تعرض الإنجليزية فقط — اضغط لعرض العربية"}
          className="absolute left-10 top-0 flex h-9 items-center gap-1 rounded-full border border-primary bg-primary/10 px-2.5 text-xs font-bold text-primary transition"
        >
          {lang === "ar" ? "عربي" : "EN"}
        </button>
        <img src={logo.url} alt="ACTES" className="mx-auto mb-4 h-14 w-auto object-contain sm:h-16" />
        <h1 className="text-3xl font-bold sm:text-4xl">
          مكتبة <span className="rounded-lg bg-primary px-3 py-1 text-primary-foreground">الكتالوجات</span>
        </h1>
        <p className="mt-2 text-muted-foreground">ابحث عن كتالوج المنتج</p>
      </header>

      <div className="relative mx-auto mb-5 max-w-xs">
        <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث باسم المنتج أو الموديل..."
          className="w-full rounded-xl border-2 border-foreground bg-card py-2 pl-3 pr-9 text-sm outline-none transition placeholder:text-xs focus:border-emerald-500"
        />
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center">
        <Chip active={!cat} onClick={() => { select(null, null, null); }}>{ALL_LABEL[lang]}</Chip>
        {BRANDS.map((b) => (
          <Chip key={b.name} active={cat === b.name} onClick={() => { select(b.name, null, null); }}>
            {b.name}
          </Chip>
        ))}
      </div>
      {docsBrand && (
        <section className="-mt-2 mb-4 space-y-1 border-b border-border pb-3">
          {false && (
            <nav className="flex items-center justify-center gap-1 text-xs text-muted-foreground" aria-label="المسار">
              <button onClick={() => select(cat, model ? family : null, null)} className="rounded-full border border-border px-2.5 py-1 hover:text-primary">‹ رجوع</button>
              <button onClick={() => { select(cat, null, null); }} className="px-1 hover:text-primary">{cat}</button>
              {!flatModels && <><span>›</span>
              <button onClick={() => select(cat, family, null)} className="px-1 hover:text-primary">{selectedFamily?.label}</button></>}
              {model && <><span>›</span><span dir="ltr" className="font-bold text-foreground">{model}</span></>}
            </nav>
          )}
          {!flatModels && (
            <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center" aria-label={`عائلات ${cat}`}>
              <Button size="sm" variant={!family && !certificates && !dataloggers ? "default" : "outline"} className="h-7 shrink-0 rounded-full px-3 text-xs" onClick={() => { select(cat, null, null); }}>{ALL_LABEL[lang]}</Button>
              <Button size="sm" variant={certificates ? "default" : "outline"} className="h-7 shrink-0 rounded-full px-3 text-xs" onClick={() => { select(cat, null, null, true); }}>{CERTIFICATES_LABEL[lang]}</Button>
              {isDeye && <Button size="sm" variant={dataloggers ? "default" : "outline"} className="h-7 shrink-0 rounded-full px-3 text-xs" onClick={() => { select(cat, null, null, false, true); }}>{DATALOGGERS_LABEL[lang]}</Button>}
              {families.map((f) => (
                <Button key={f.id} size="sm" variant={family === f.id ? "default" : "outline"} className="h-7 shrink-0 rounded-full px-3 text-xs" onClick={() => { select(cat, family === f.id ? null : f.id, null); }}>{f.label}</Button>
              ))}
            </div>
          )}
          {selectedFamily && (
            <div dir="ltr" className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center" aria-label={`موديلات ${cat}`}>
              {flatModels && <><Button size="sm" variant={!model && !certificates && !dataloggers ? "default" : "outline"} className="h-6 shrink-0 rounded-full px-2.5 text-[11px]" onClick={() => { select(cat, family, null); }}>{ALL_LABEL[lang]}</Button>
              <Button size="sm" variant={certificates ? "default" : "outline"} className="h-6 shrink-0 rounded-full px-2.5 text-[11px]" onClick={() => { select(cat, null, null, true); }}>{CERTIFICATES_LABEL[lang]}</Button>
              {isSolis && <Button size="sm" variant={dataloggers ? "default" : "outline"} className="h-6 shrink-0 rounded-full px-2.5 text-[11px]" onClick={() => { select(cat, null, null, false, true); }}>{DATALOGGERS_LABEL[lang]}</Button>}</>}
              {selectedFamily.models.map((m) => (
                <Button key={m} size="sm" variant={model === m ? "default" : "outline"} className="h-6 shrink-0 rounded-full px-2.5 text-[11px]" onClick={() => { select(cat, family, model === m ? null : m); }}>{m}</Button>
              ))}
            </div>
          )}
        </section>
      )}

      {!showGrid || (docsBrand && results.length === 0) ? null : results.length === 0 ? (
        <div className="py-20 text-center text-muted-foreground">
          {data.catalogs.length === 0 ? "لا توجد كتالوجات بعد." : "لا توجد نتائج — جرّب سؤال المساعد الذكي."}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {results.map((c, i) => (
            <div
              key={c.id}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-primary hover:shadow-glow"
            >
              <button type="button" onPointerEnter={() => prefetch(c.id)} onPointerDown={() => prefetch(c.id)} onClick={() => setOpenId(c.id)} className="block w-full text-right">
                <div className="relative aspect-[3/4] bg-muted">
                  <DocumentCover sources={documentCoverSources({ id: c.id, cover: coverSource(c) })} alt={c.title} className="h-full w-full object-contain" />
                  <span className={`absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-xs font-bold ${c.language === "en" ? "bg-primary text-primary-foreground" : "bg-blue-600 text-white"}`}>
                    {c.language === "en" ? "English" : "عربي"}
                  </span>
                </div>
                <div className="p-3 pl-12">
                  <h2 className="line-clamp-2 text-xs font-bold leading-snug group-hover:text-primary">{c.title}</h2>
                  {c.category_id && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {data.categories.find((x) => x.id === c.category_id)?.name}
                    </p>
                  )}
                </div>
              </button>
              <button
                onClick={() => shareCatalog(c.id, c.title)}
                aria-label={`مشاركة ${c.title}`}
                className="absolute bottom-3 left-3 rounded-full border border-border bg-background p-2 text-muted-foreground hover:border-primary hover:text-primary"
              >
                <Share2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      {docsBrand && (docsPending ? <p className="py-8 text-center text-sm text-muted-foreground">جارٍ تحميل الوثائق…</p>
        : docsError ? <div className="py-8 text-center"><p className="mb-3 text-sm text-muted-foreground">تعذر تحميل الوثائق.</p><Button variant="outline" onClick={() => retryDocs()}>إعادة المحاولة</Button></div>
        : <BrandDocList key={`${cat}-${family}-${model}-${certificates}-${dataloggers}`} docs={visibleDocs} beforeCertificates={!certificates && !dataloggers && isSolis && solisVideos(model, q).length > 0 ? <SolisVideoCards videos={solisVideos(model, q)} lang={lang} /> : null} />)}
      <CatalogViewer id={openId} cover={openCover} onClose={() => setOpenId(null)} />
    </main>
  );
}

async function shareCatalog(id: string, title: string) {
  const url = catalogUrl(id);
  await shareLink(title, url);
}

const ALL_LABEL: Record<"ar" | "en", string> = { ar: "الكل", en: "All" };
const DATALOGGERS_LABEL: Record<"ar" | "en", string> = { ar: "الداتا لوقر", en: "Data Loggers" };
const CERTIFICATES_LABEL: Record<"ar" | "en", string> = { ar: "الشهادات", en: "Certificates" };

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary"
      }`}
    >
      {children}
    </button>
  );
}
