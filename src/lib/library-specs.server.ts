import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";
import { updatedCatalogAssets } from "./catalog-updates";

export const exportHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Cache-Control": "public, max-age=300",
};
export const rejectExportWrite = async () => Response.json({ error: "method_not_allowed" }, { status: 405, headers: { ...exportHeaders, Allow: "GET, OPTIONS" } });

/** Anonymous, session-free reads; never inherits the browser's signed-in session. */
export function publicLibraryClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
}

export type IndexedProfile = Pick<Database["public"]["Tables"]["catalog_profiles"]["Row"], "catalog_id" | "summary_ar" | "summary_en" | "specs" | "updated_at">;
const objectOf = (value: unknown): Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const stringsOf = (value: unknown): string[] => Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : [];

/** Export only stored evidence, never inferred numbers or approximate-model associations. */
export function indexedSpecs(catalogId: string | null, profile: IndexedProfile | undefined, origin: string) {
  const stored = objectOf(profile?.specs);
  const specs = (Array.isArray(stored["specs"]) ? stored["specs"] : []).flatMap((value) => {
    const item = objectOf(value);
    return typeof item["model"] === "string" && typeof item["key_specs"] === "string"
      ? [{ model: item["model"], key_specs: item["key_specs"] }] : [];
  });
  return {
    summary: profile ? { ar: profile.summary_ar, en: profile.summary_en } : null,
    product_type: typeof stored["product_type"] === "string" ? stored["product_type"] : null,
    models: stringsOf(stored["models"]), specs,
    specs_status: !profile ? "not_indexed" : catalogId && updatedCatalogAssets[catalogId] ? "indexed_revision_unverified" : "indexed",
    specs_updated_at: profile?.updated_at ?? null,
    specs_source: profile ? "catalog_profiles" : null,
    specs_note: "Stored extracted text; verify numbers, units and document revision against the PDF before quoting. Missing values are not inferred.",
    chunks_url: catalogId ? `${origin}/api/public/library-specs-export?mode=chunks&catalog_id=${encodeURIComponent(catalogId)}` : null,
  };
}

export const specsParams = z.object({
  mode: z.enum(["profiles", "chunks"]).default("profiles"),
  catalog_id: z.string().uuid().optional(),
  q: z.string().trim().min(1).max(160).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(25),
  offset: z.coerce.number().int().min(0).max(1000000).default(0),
});
export const literalSearch = (value: string) => value.replace(/[\\%_]/g, "\\$&");
export function pageInfo(offset: number, returned: number, total: number) {
  return { offset, returned, total, next_offset: returned > 0 && offset + returned < total ? offset + returned : null };
}

export async function serveLibrarySpecs(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const parsed = specsParams.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) return Response.json({ error: "invalid_parameters", allowed: "mode=profiles|chunks, catalog_id=UUID, q=1..160 characters, limit=1..50, offset=0..1000000" }, { status: 400, headers: exportHeaders });
  const { mode, catalog_id, q, limit, offset } = parsed.data;
  const sb = publicLibraryClient();
  const origin = `https://${url.host}`;
  if (mode === "chunks") {
    let query = sb.from("catalog_chunks").select("id,catalog_id,page,content,catalogs!inner(id,title)", { count: "exact" }).order("id").range(offset, offset + limit - 1);
    if (catalog_id) query = query.eq("catalog_id", catalog_id);
    if (q) query = query.ilike("content", `%${literalSearch(q)}%`);
    const { data, error, count } = await query;
    if (error) return Response.json({ error: "unavailable" }, { status: 503, headers: exportHeaders });
    return Response.json({ generated_at: new Date().toISOString(), mode, note: "Existing indexed PDF text may contain OCR errors or older revisions; verify against the current PDF.", chunks: (data ?? []).map((c) => ({ ...c, revision_status: updatedCatalogAssets[c.catalog_id] ? "indexed_revision_unverified" : "indexed" })), pagination: pageInfo(offset, data?.length ?? 0, count ?? 0) }, { headers: exportHeaders });
  }
  let query = sb.from("catalog_profiles").select("catalog_id,summary_ar,summary_en,specs,updated_at,catalogs!inner(id,title)", { count: "exact" }).order("catalog_id").range(offset, offset + limit - 1);
  if (catalog_id) query = query.eq("catalog_id", catalog_id);
  if (q) query = query.ilike("catalogs.title", `%${literalSearch(q)}%`);
  const { data, error, count } = await query;
  if (error) return Response.json({ error: "unavailable" }, { status: 503, headers: exportHeaders });
  return Response.json({ generated_at: new Date().toISOString(), mode, profiles: (data ?? []).map((p) => ({ catalog_id: p.catalog_id, title: p.catalogs.title, ...indexedSpecs(p.catalog_id, p, origin) })), pagination: pageInfo(offset, data?.length ?? 0, count ?? 0) }, { headers: exportHeaders });
}