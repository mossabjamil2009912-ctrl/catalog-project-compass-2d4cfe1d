import type { SolisModel } from "./solis-families";
import clip58 from "@/assets/brand-videos/solis/s58.mp4.asset.json";
import cover58 from "@/assets/brand-videos/solis/s58.webp.asset.json";
import cover1520 from "@/assets/brand-videos/solis/s1520.jpg.asset.json";
import cover3050 from "@/assets/brand-videos/solis/s3050.jpg.asset.json";
import coverCloud from "@/assets/brand-videos/solis/cloud.jpg.asset.json";

export type SolisVideo = {
  id: string; title: string; titleEn: string; note: string; noteEn: string;
  models: readonly SolisModel[]; cover: string; source: string;
  media?: string; youtube?: string;
};

export const SOLIS_VIDEOS: readonly SolisVideo[] = [
  {
    id: "solis-install-58", title: "تركيب سوليس 5–8K", titleEn: "Solis 5–8K Installation",
    note: "S6-EH2P(5-8)K02-SV-YD-L — فيديو الشركة الرسمي", noteEn: "S6-EH2P(5-8)K02-SV-YD-L — Official installation video",
    models: ["5-8K"], cover: cover58.url, media: clip58.url,
    source: "https://www.solisinverters.com/global/aboutproducts/Installation_Video_S6-EH2P(5-8)K02-SV-YD-L_gl.html",
  },
  {
    id: "solis-install-1520", title: "تركيب سوليس 15–20K", titleEn: "Solis 15–20K Installation",
    note: "S6-EH3P(12-20)K-H-EU — Solis Europe", noteEn: "S6-EH3P(12-20)K-H-EU — Solis Europe",
    models: ["15-20K"], cover: cover1520.url, youtube: "VISHZ6lvqv0",
    source: "https://solis-service.solisinverters.com/en/support/solutions/articles/44002532142-s6-eh3p-12-20-k-h-installation-video",
  },
  {
    id: "solis-install-3050", title: "تركيب سوليس 30–50K", titleEn: "Solis 30–50K Installation",
    note: "S6-EH3P(29.9-50)K-H — لا يشمل موديل 60K", noteEn: "S6-EH3P(29.9-50)K-H — Does not cover the 60K model",
    models: ["30-60K"], cover: cover3050.url, youtube: "sKuBLN91w5s",
    source: "https://solis-service.solisinverters.com/en/support/solutions/articles/44002541256-s6-eh3p-29-9-50-k-h-installation-video",
  },
  {
    id: "solis-cloud-setup", title: "إعداد SolisCloud وربط المحطة", titleEn: "SolisCloud Registration & Plant Setup",
    note: "شرح عام للمراقبة — تسجيل المثبّت وإنشاء المحطة وربط مسجّل البيانات", noteEn: "General monitoring guide — installer registration, plant creation and datalogger binding",
    models: ["5-8K", "15-20K", "30-60K", "75-125K"], cover: coverCloud.url, youtube: "3Aey783Nfg0",
    source: "https://www.youtube.com/watch?v=3Aey783Nfg0",
  },
];

export function solisVideos(model: string | null, query = ""): SolisVideo[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return SOLIS_VIDEOS.filter((v) => (!model || v.models.some((m) => m === model)) && terms.every((t) => `${v.title} ${v.titleEn} ${v.note} ${v.models.join(" ")}`.toLowerCase().includes(t)));
}