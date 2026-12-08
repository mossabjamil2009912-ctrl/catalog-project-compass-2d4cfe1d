# استعادة المشروع كاملاً / Full restore

This repo holds everything: code, database schema, database data and the list of all files.

1. Import this GitHub repo into Lovable and enable Lovable Cloud.
2. Schema: apply `drizzle/migrations/*.sql` (ask the agent: "apply the migrations").
3. Data: `bash scripts/restore_db.sh` loads `backup/database/*.csv`
   (categories, catalogs, catalog_chunks with embeddings, catalog_profiles, app_settings).
4. Files (PDFs, covers): `python3 scripts/restore_assets.py` re-downloads every file
   listed in `*.asset.json` from the original site and uploads it into the new project.
   Files under `public/` are already in the repo.
5. Re-connect secrets/connectors (GitHub, AI) in the new workspace — secrets are never stored in Git.
6. Optional: `python3 scripts/index_catalogs.py chunks|profiles` fills any missing embeddings.

Refresh the data backup any time: `bash scripts/backup_db.sh` then commit.
