import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { SolisVideo } from "@/lib/solis-videos";

export function SolisVideoCards({ videos, lang }: { videos: SolisVideo[]; lang: "ar" | "en" }) {
  const [open, setOpen] = useState<SolisVideo | null>(null);
  const title = (v: SolisVideo) => lang === "ar" ? v.title : v.titleEn;
  const note = (v: SolisVideo) => lang === "ar" ? v.note : v.noteEn;
  return <>
    {videos.map((v) => <button key={v.id} type="button" aria-label={`${lang === "ar" ? "تشغيل" : "Play"} ${title(v)}`} onClick={() => setOpen(v)} className="group overflow-hidden rounded-2xl border border-border bg-card text-start transition hover:border-primary hover:shadow-glow">
      <div className="relative flex aspect-[3/4] items-center bg-muted">
        <img src={v.cover} alt="" width={480} height={360} loading="lazy" className="aspect-video w-full object-contain" />
        <span className="absolute inset-0 flex items-center justify-center"><span className="rounded-full bg-primary p-4 text-primary-foreground shadow-lg"><Play className="h-7 w-7" fill="currentColor" /></span></span>
        <span className="absolute right-2 top-2 rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">{lang === "ar" ? "فيديو رسمي" : "Official video"}</span>
      </div>
      <div className="p-3"><h2 dir="auto" className="text-xs font-bold leading-snug">{title(v)}</h2><p dir="auto" className="mt-1 text-xs text-muted-foreground">{note(v)}</p></div>
    </button>)}
    <Dialog open={!!open} onOpenChange={(value) => !value && setOpen(null)}>
      {open && <DialogContent className="w-[calc(100%-1rem)] max-w-4xl rounded-2xl p-4 pt-10">
        <DialogTitle dir="auto">{title(open)}</DialogTitle>
        <DialogDescription dir="auto">{note(open)}</DialogDescription>
        {open.media ? <video key={open.id} controls playsInline preload="none" poster={open.cover} className="aspect-video w-full rounded-xl bg-muted"><source src={open.media} type="video/mp4" /></video>
          : <iframe key={open.id} title={title(open)} src={`https://www.youtube-nocookie.com/embed/${open.youtube}?rel=0`} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="aspect-video w-full rounded-xl border-0" />}
        <a href={open.youtube ? `https://www.youtube.com/watch?v=${open.youtube}` : open.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-primary"><ExternalLink className="h-4 w-4" />{lang === "ar" ? "فتح الفيديو في المصدر الرسمي" : "Open video at official source"}</a>
        <p className="text-xs text-muted-foreground">{lang === "ar" ? "الفيديوهات تحتاج اتصالًا بالإنترنت. التركيب بواسطة فني مؤهل وفق دليل الموديل." : "Videos require internet access. Installation must be performed by a qualified technician following the model manual."}</p>
      </DialogContent>}
    </Dialog>
  </>;
}