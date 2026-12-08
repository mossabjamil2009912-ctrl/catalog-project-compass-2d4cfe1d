#!/usr/bin/env bash
# Exports app tables to backup/database/*.csv (run: bash scripts/backup_db.sh)
set -e; cd "$(dirname "$0")/.."; d=backup/database; rm -rf $d; mkdir -p $d
for t in categories catalogs app_settings brand_documents catalog_profiles catalog_chunks; do
  psql -c "COPY (SELECT * FROM public.$t ORDER BY 1) TO STDOUT WITH CSV HEADER" > $d/$t.csv
done
python3 - <<'PY'
import csv,sys,os
csv.field_size_limit(sys.maxsize); d="backup/database"
rows=list(csv.reader(open(f"{d}/catalog_chunks.csv",newline="")))
h,body=rows[0],rows[1:]
for i in range(0,len(body),100):
    with open(f"{d}/catalog_chunks.part{i//100:02d}.csv","w",newline="") as f:
        w=csv.writer(f); w.writerow(h); w.writerows(body[i:i+100])
os.remove(f"{d}/catalog_chunks.csv"); print("chunks",len(body))
PY
