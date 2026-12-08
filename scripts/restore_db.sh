#!/usr/bin/env bash
# Loads backup/database/*.csv into a fresh database (tables from drizzle/migrations must exist).
set -e; cd "$(dirname "$0")/.."; d=backup/database
for t in categories catalogs app_settings brand_documents catalog_profiles; do
  psql -c "\copy public.$t FROM '$d/$t.csv' WITH CSV HEADER"
done
for f in $d/catalog_chunks.part*.csv; do psql -c "\copy public.catalog_chunks FROM '$f' WITH CSV HEADER"; done
echo restored
