import { createFileRoute } from "@tanstack/react-router";
import { publicLibraryClient, exportHeaders as headers, rejectExportWrite, type IndexedProfile } from "@/lib/library-specs.server";

// Public, read-only index of published product files. Uses only the public client; no private data.
export const Route = createFileRoute("/api/public/library-export")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers }),
      POST: rejectExportWrite,
      PUT: rejectExportWrite,
      PATCH: rejectExportWrite,
      DELETE: rejectExportWrite,
      GET: async ({ request }) => {
        const supabase = publicLibraryClient();
        const { buildLibraryExport } = await import("@/lib/library-export.server");
        const [{ data: cats, error: e1 }, { data: rows, error: e2 }] = await Promise.all([
          supabase.from("categories").select("id,name,created_at").order("name"),
          supabase.from("catalogs").select("id,title,description,keywords,category_id,language,page_count,created_at,file_path,cover_path").order("created_at", { ascending: false }),
        ]);
        if (e1 || e2) return Response.json({ error: "unavailable" }, { status: 503, headers });
        const profiles: IndexedProfile[] = [];
        const ids = (rows ?? []).map((r) => r.id);
        for (let start = 0; start < ids.length; start += 100) {
          for (let offset = 0; ; ) {
            const { data, error } = await supabase.from("catalog_profiles").select("catalog_id,summary_ar,summary_en,specs,updated_at").in("catalog_id", ids.slice(start, start + 100)).order("catalog_id").range(offset, offset + 99);
            if (error) return Response.json({ error: "unavailable" }, { status: 503, headers });
            if (!data?.length) break;
            profiles.push(...data);
            offset += data.length;
          }
        }
        const url = new URL(request.url);
        const origin = `https://${url.host}`;
        const paths = (rows ?? []).map((r) => r.file_path).filter((p) => !p.startsWith("/"));
        const stored = new Set<string>();
        if (paths.length) {
          const { data } = await supabase.storage.from("catalogs").list("", { limit: 1000 });
          data?.forEach((o) => stored.add(o.name));
        }
        const body = await buildLibraryExport(origin, cats ?? [], rows ?? [], (p) => (stored.has(p) ? supabase.storage.from("catalogs").getPublicUrl(p).data.publicUrl : null), profiles);
        return Response.json(body, { headers });
      },
    },
  },
});
