import { createFileRoute } from "@tanstack/react-router";
import { exportHeaders, serveLibrarySpecs, rejectExportWrite } from "@/lib/library-specs.server";

export const Route = createFileRoute("/api/public/library-specs-export")({
  server: { handlers: {
    OPTIONS: async () => new Response(null, { status: 204, headers: exportHeaders }),
    GET: async ({ request }) => serveLibrarySpecs(request),
    POST: rejectExportWrite,
    PUT: rejectExportWrite,
    PATCH: rejectExportWrite,
    DELETE: rejectExportWrite,
  } },
});