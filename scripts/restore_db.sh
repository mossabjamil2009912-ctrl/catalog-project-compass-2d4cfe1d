#!/usr/bin/env bash
# Loads backup/database/*.csv into a fresh database (tables from drizzle/migrations must exist).
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ "${1:-}" != "--confirm-empty-database" ]]; then
  echo 'Use the unified restore command; database restoration requires explicit confirmation.' >&2
  exit 1
fi
# A single transaction prevents half-imported catalogs if any COPY fails.
{
  echo 'BEGIN;'
  echo "DO \$\$ BEGIN IF EXISTS (SELECT 1 FROM public.categories) OR EXISTS (SELECT 1 FROM public.catalogs) OR EXISTS (SELECT 1 FROM public.catalog_profiles) OR EXISTS (SELECT 1 FROM public.catalog_chunks) OR EXISTS (SELECT 1 FROM public.app_settings) OR EXISTS (SELECT 1 FROM public.brand_documents) THEN RAISE EXCEPTION 'Target tables must be empty'; END IF; END \$\$;"
  for t in categories catalogs app_settings brand_documents catalog_profiles; do
    echo "\\copy public.$t FROM 'backup/database/$t.csv' WITH CSV HEADER"
  done
  for f in backup/database/catalog_chunks.part*.csv; do
    echo "\\copy public.catalog_chunks FROM '$f' WITH CSV HEADER"
  done
  echo 'COMMIT;'
} | psql -X -v ON_ERROR_STOP=1
echo 'Archived application tables restored; this is not a full Cloud export.'
