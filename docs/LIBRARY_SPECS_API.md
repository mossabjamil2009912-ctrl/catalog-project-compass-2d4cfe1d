# Public library specifications API

All endpoints are anonymous, read-only GET endpoints under `/api/public/`. OPTIONS supports cross-origin reads. No credentials are required. POST, PATCH and DELETE are not supported.

Production base: `https://catalog-project-compass.lovable.app`

## Existing library export

`GET /api/public/library-export`

Existing `categories`, `catalogs` and `documents` fields are preserved. Each material now includes:

- `summary`: `{ ar, en }`, or `null` when no indexed profile is available.
- `models`, `product_type`, `specs`: stored extracted model information. Each spec is `{ model, key_specs }`; `key_specs` is text, not a normalized numeric schema.
- `specs_source`, `specs_updated_at`, `specs_status`, `specs_note`.
- `chunks_url`: paginated text endpoint for that exact catalog, or `null` for unassociated documents/videos.

Brand documents inherit a profile **only** through their explicit `catalog_id`. Similar model names are never used to attach specifications. Unindexed materials return empty specs, not guessed values.

## Paginated profiles

`GET /api/public/library-specs-export?limit=25&offset=0`

Optional `catalog_id` filters an exact UUID. Optional `q` searches the catalog title, case-insensitively. Response: `profiles`, `pagination: { offset, returned, total, next_offset }`. Follow `next_offset` until it is `null`.

## PDF page text and search

`GET /api/public/library-specs-export?mode=chunks&catalog_id=<UUID>&limit=25&offset=0`

Each chunk contains `id`, `catalog_id`, `page`, `content` and public catalog identity/title. `page` is the stored PDF page number; more than one chunk may belong to a page.

`GET /api/public/library-specs-export?mode=chunks&q=MPPT&limit=25&offset=0`

With no `catalog_id`, this searches indexed text across publicly readable catalogs. `q` is a literal, case-insensitive substring search, not semantic search. Response: `chunks` and `pagination`.

Limits: `limit` 1–50 (default 25); `offset` 0–1,000,000; `q` 1–160 characters. Invalid parameters return 400. Failed reads return 503, never a falsely successful empty export.

## Evidence and limitations

- `indexed`: an extracted profile exists. This is not a human verification guarantee.
- `indexed_revision_unverified`: the PDF has a reviewed replacement pointer, but this export has not verified that the indexed text/profile describes that replacement. Do not silently use its numbers as the newest revision.
- `not_indexed`: no associated profile exists. Read the original PDF or index it before using its specifications.
- Raw chunks are existing indexed text, not newly parsed PDFs; they can contain OCR mistakes, missing tables, calculated values or older document revisions.
- Preserve units and model distinctions. Never treat an absent specification as zero, infer warranty terms or claim all products are fully indexed. The assistant should cite the catalog/page and verify critical numbers against the current PDF before creating a quote.
- Profiles are existing extracted summaries; this change does not add AI calls, spend credits to re-index PDFs, or alter catalog files.