import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useHydrated } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { createUploadUrls, saveCatalog, verifyAdmin } from "@/lib/catalog.functions";
import { uploadKeywords, type UploadTarget } from "@/lib/catalog-upload";
import { supabase } from "@/integrations/supabase/client";

const field = "w-full rounded-lg border border-input bg-background p-2 text-sm";
export function AddFiles({ target, categories, language }: { target: UploadTarget; categories: { id: string; name: string }[]; language: "ar" | "en" }) {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [title, setTitle] = useState("");
  const [docType, setDocType] = useState("datasheet");
  const [fileLang, setFileLang] = useState(language);
  const [status, setStatus] = useState("");
  const [destination, setDestination] = useState(target);
  const verify = useServerFn(verifyAdmin);
  const urls = useServerFn(createUploadUrls);
  const save = useServerFn(saveCatalog);
  const qc = useQueryClient();
  const ar = language === "ar";
  const label = ar ? "إضافة ملفات" : "Add files";
  const mutation = useMutation({
    mutationFn: async () => {
      if (!files.length) throw new Error(ar ? "اختر ملفات PDF" : "Choose PDF files");
      if (files.some((f) => !/\.pdf$/i.test(f.name) || f.size > 50 * 1024 * 1024)) throw new Error(ar ? "اختر ملفات PDF لا يزيد حجم كل منها عن 50 ميجابايت" : "Choose PDFs up to 50 MB each");
      setStatus(ar ? "جارٍ التحقق..." : "Verifying...");
      await verify({ data: { code } });
      const { extractPdf } = await import("@/lib/pdf-extract");
      const category = categories.find((c) => c.name.toLowerCase() === destination.brand?.toLowerCase());
      let completed = 0;
      try {
        for (const file of files) {
          setStatus(`${ar ? "جارٍ رفع" : "Uploading"} ${completed + 1}/${files.length}: ${file.name}`);
          const { pages, cover, pageCount } = await extractPdf(file);
          const u = await urls({ data: { code } });
          const storage = supabase.storage.from("catalogs");
          const pdf = await storage.uploadToSignedUrl(u.filePath, u.fileToken, file, { contentType: "application/pdf" });
          if (pdf.error) throw pdf.error;
          const image = await storage.uploadToSignedUrl(u.coverPath, u.coverToken, cover, { contentType: "image/jpeg" });
          if (image.error) throw image.error;
          await save({ data: { code, title: files.length === 1 && title.trim() ? title.trim() : file.name.replace(/\.pdf$/i, ""), description: "", keywords: uploadKeywords({ ...destination, docType }), category_id: category?.id ?? null, language: fileLang, file_path: u.filePath, cover_path: u.coverPath, page_count: pageCount, pages } });
          completed++;
          setFiles((current) => current.filter((f) => f !== file));
          if (!pages.length) toast.warning(ar ? `${file.name}: ملف مصور، لا يتوفر نص للبحث` : `${file.name}: scanned PDF, no searchable text`);
        }
      } catch {
        throw new Error(ar ? `تعذّر إكمال الرفع. حُفظ ${completed} ملف؛ يمكنك إعادة محاولة الملفات المتبقية.` : `Upload interrupted. ${completed} saved; retry the remaining files.`);
      } finally {
        await qc.invalidateQueries({ queryKey: ["catalogs"] });
      }
    },
    onSuccess: () => { toast.success(ar ? "تمت إضافة الملفات إلى القائمة" : "Files added to the list"); setOpen(false); setTitle(""); setCode(""); },
    onError: (error) => toast.error(error instanceof Error ? error.message : (ar ? "فشل الرفع" : "Upload failed")),
    onSettled: () => setStatus(""),
  });
  return <>
    <Button size="sm" disabled={!hydrated} className="absolute left-0 top-11 h-7 gap-1 rounded-full px-2 text-[10px]" onClick={() => { setDestination(target); setFileLang(language); setOpen(true); }}><Plus className="size-3" />{label}</Button>
    <Dialog open={open} onOpenChange={(value) => { if (!mutation.isPending) { setOpen(value); if (!value) setCode(""); } }}>
      <DialogContent dir={ar ? "rtl" : "ltr"} className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl">
        <DialogTitle>{label}</DialogTitle>
        <DialogDescription>{ar ? "ستُضاف الملفات إلى:" : "Files will be added to:"} {[destination.brand, destination.family, destination.model].filter(Boolean).join(" / ") || (ar ? "الكل" : "All")}. {ar ? "وستظهر أيضًا في القوائم الأوسع المطابقة." : "Also visible in matching broader lists."}</DialogDescription>
        <form className="space-y-3 text-start" onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}>
          <label className="block text-sm">{ar ? "رمز الإدارة" : "Admin code"}<input type="password" autoComplete="off" required className={field} value={code} onChange={(e) => setCode(e.target.value)} disabled={mutation.isPending} /></label>
          <label className="block text-sm">{ar ? "ملفات PDF" : "PDF files"}<input type="file" accept="application/pdf,.pdf" multiple required className={field} disabled={mutation.isPending} onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); setTitle(""); }} /></label>
          {files.length === 1 && <label className="block text-sm">{ar ? "اسم الملف (اختياري)" : "File title (optional)"}<input className={field} value={title} onChange={(e) => setTitle(e.target.value)} disabled={mutation.isPending} /></label>}
          <label className="block text-sm">{ar ? "نوع الملفات" : "Document type"}<select className={field} value={docType} onChange={(e) => setDocType(e.target.value)} disabled={mutation.isPending}>
            <option value="datasheet">{ar ? "المواصفات الفنية" : "Datasheet"}</option><option value="manual">{ar ? "الدليل" : "Manual"}</option><option value="guide">{ar ? "دليل التركيب" : "Installation guide"}</option><option value="certificate">{ar ? "الشهادات" : "Certificate"}</option><option value="other">{ar ? "ملفات أخرى" : "Other"}</option>
          </select></label>
          <label className="block text-sm">{ar ? "لغة الملفات" : "File language"}<select className={field} value={fileLang} onChange={(e) => setFileLang(e.target.value === "en" ? "en" : "ar")} disabled={mutation.isPending}><option value="ar">عربي</option><option value="en">English</option></select></label>
          <p className="text-xs text-muted-foreground">{ar ? "PDF فقط، حتى 50 ميجابايت لكل ملف. يُنشأ الغلاف تلقائيًا." : "PDF only, up to 50 MB each. Cover generated automatically."}</p>
          {status && <p role="status" className="break-words text-sm">{status}</p>}
          {mutation.isError && <p role="alert" className="text-sm text-destructive">{mutation.error instanceof Error ? mutation.error.message : (ar ? "فشل الرفع" : "Upload failed")}</p>}
          <Button type="submit" className="w-full" disabled={mutation.isPending}>{mutation.isPending ? (ar ? "جارٍ الإضافة..." : "Adding...") : (ar ? "رفع الملفات" : "Upload files")}</Button>
        </form>
      </DialogContent>
    </Dialog>
  </>;
}
