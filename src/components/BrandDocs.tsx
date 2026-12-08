import { Fragment, useEffect, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Download, FileText, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { docFile, orderDocs, reviewedManualsOnly, type BrandDoc } from "@/lib/brand-docs";
import { PdfPages } from "@/components/PdfPages";
import { isPdfSaved, loadPdfBytes } from "@/lib/pdf-cache";
import { Button } from "@/components/ui/button";
import { DocumentCover } from "@/components/DocumentCover";
import { documentCoverSources } from "@/lib/document-list";

export const brandDocsQuery = {
  queryKey: ["brand-docs", "pylontech", 4],
  queryFn: async (): Promise<BrandDoc[]> => {
    const response = await fetch("/brand-docs/pylontech.json?v=4", { cache: "no-store" });
    if (!response.ok) throw new Error("تعذر تحميل الوثائق");
    return reviewedManualsOnly(await response.json());
  },
  staleTime: Infinity,
};

function SaveButton({ doc }: { doc: BrandDoc }) {
  const [state, setState] = useState<"idle" | "busy" | "saved">("idle");
  useEffect(() => { isPdfSaved(doc.id).then((s) => s && setState("saved")).catch(() => {}); }, [doc.id]);
  const save = async () => {
    setState("busy");
    try { await loadPdfBytes(doc.id, docFile(doc)); setState((await isPdfSaved(doc.id)) ? "saved" : "idle"); }
    catch { setState("idle"); toast.error("تعذر حفظ الملف"); }
  };
  return (
    <Button variant="outline" size="icon" onClick={save} disabled={state !== "idle"} aria-label={`حفظ ${doc.title}`} title={`حفظ ${doc.title}`} className="shrink-0 text-muted-foreground">
      {state === "busy" ? <Loader2 className="h-4 w-4 animate-spin" /> : state === "saved" ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Download className="h-4 w-4" />}
    </Button>
  );
}

function DocViewer({ doc, onClose }: { doc: BrandDoc; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="viewer-fade fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-2 sm:p-6" onClick={onClose}>
      <div className="flex h-full max-h-[95vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card" onClick={(e) => e.stopPropagation()}>
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-border p-2">
          <a href={docFile(doc)} download className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 font-semibold text-primary-foreground"><Download className="h-4 w-4" /> تحميل</a>
          <h2 dir="auto" className="min-w-0 break-words text-sm font-bold">{doc.title}</h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="إغلاق"><X className="h-5 w-5" /></Button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto"><PdfPages id={doc.id} url={docFile(doc)} cover={doc.cover ?? null} /></div>
      </div>
    </div>
  );
}

/** Separate from "save all catalogs" because the official files are large; counts only confirmed saves. */
export function SaveAllDocs({ docs }: { docs: BrandDoc[] }) {
  const [p, setP] = useState<{ saved: number; done: number; failed: number } | null>(null);
  const run = async () => {
    let saved = 0, failed = 0, done = 0;
    for (const d of docs) {
      try { if (!(await isPdfSaved(d.id))) await loadPdfBytes(d.id, docFile(d)); if (await isPdfSaved(d.id)) saved++; else failed++; }
      catch { failed++; }
      setP({ saved, done: ++done, failed });
    }
  };
  const busy = !!p && p.done < docs.length;
  return (
    <button onClick={run} disabled={busy} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs hover:border-primary">
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      {p ? `محفوظ ${p.saved} من ${docs.length}${p.failed ? ` — تعذر ${p.failed}` : ""}` : `حفظ الوثائق المعروضة على الجهاز (${docs.length})`}
    </button>
  );
}

export function BrandDocList({ docs, beforeCertificates }: { docs: BrandDoc[]; beforeCertificates?: ReactNode }) {
  const [open, setOpen] = useState<BrandDoc | null>(null);
  const labels: Record<string, string> = { datasheet: "المواصفات الفنية", manual: "دليل الاستخدام", guide: "تعليمات المنتج والتركيب", compatibility: "توافق الانفرترات", certificate: "شهادة اعتماد", warranty: "الضمان", firmware: "البرامج والتحديثات" };
  const ordered = orderDocs(docs);
  const firstCertificate = ordered.findIndex((d) => d.doc_type === "certificate");
  if (!docs.length && !beforeCertificates) return <p className="py-8 text-center text-sm text-muted-foreground">لا توجد وثائق مطابقة.</p>;
  return (
    <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-label="وثائق المنتج">
      {ordered.map((d, index) => (
        <Fragment key={d.id}>
        {index === firstCertificate && beforeCertificates}
        <div key={d.id} className="group relative overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:border-primary hover:shadow-glow">
          <button type="button" onClick={() => setOpen(d)} aria-label={`فتح ${d.title}`} className="block w-full text-right">
            <div className="relative aspect-[3/4] bg-muted">
              <DocumentCover sources={documentCoverSources(d)} alt={d.title} className="h-full w-full object-contain" />
              <span className={`absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-xs font-bold ${d.language === "ar" ? "bg-destructive text-destructive-foreground" : "bg-blue-600 text-white"}`}>
                {d.language === "ar" ? "عربي" : "English"}
              </span>
            </div>
            <div className="p-3 pl-12">
              <h2 dir="auto" className="line-clamp-2 text-xs font-bold leading-snug group-hover:text-primary">{d.title}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{labels[d.doc_type] ?? "وثيقة"}</p>
            </div>
          </button>
          <div className="absolute bottom-2 left-2"><SaveButton doc={d} /></div>
        </div>
        </Fragment>
      ))}
      {firstCertificate === -1 && beforeCertificates}
      {open && <DocViewer doc={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

export function useBrandDocs(enabled: boolean) {
  return useQuery({ ...brandDocsQuery, enabled });
}
