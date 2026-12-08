import { useState } from "react";
import { FileText } from "lucide-react";

/** Try actual reviewed cover files in order, never leave a broken image visible. */
export function DocumentCover({ sources, alt = "", className }: { sources: string[]; alt?: string; className?: string }) {
  const [failed, setFailed] = useState<string[]>([]);
  const src = sources.find((url) => !failed.includes(url));
  if (!src) return <FileText className="h-6 w-6 text-muted-foreground" />;
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={className}
    onError={() => setFailed((urls) => [...urls, src])} />;
}