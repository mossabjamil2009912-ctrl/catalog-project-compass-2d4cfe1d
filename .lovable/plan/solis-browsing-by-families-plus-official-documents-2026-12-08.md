# Solis: browsing by families, plus official documents

## What exists today
The app has 5 Solis catalogs (all English). Every one is a hybrid storage inverter (S6-EH series):
- Solis 5-8K (S6-EH2P / single phase)
- Solis 15-20K (S6-EH3P, three phase, low voltage)
- Solis 30-60K and Solis 30-60K Manual (S6-EH3P 30-60K, both the -H and -H-LV versions)
- Solis 75-125K (S6-EH3P, commercial)

## Proposed families (matching how Solis itself groups its energy storage inverters)
```text
Solis
├─ Residential single-phase hybrid   → 5-8K
├─ Three-phase low-voltage hybrid    → 15-20K, 30-60K LV
├─ Three-phase high-voltage hybrid   → 30-60K H
└─ Commercial & industrial hybrid    → 75-125K
```
Step 1 is to confirm the exact model names in each PDF against the Solis website, then adjust these groups to Solis's official classification if it differs.

## Browsing (same as Pylontech and HiTHIUM)
Tap Solis → families → products → one named list of that product's documents (name and type). Families or products without documents are hidden.

## Official documents for each product
From solisinverters.com (and official Solis regional sites), for each product we collect: datasheet, user manual, quick installation guide, certificates and declarations. A file is linked only when its contents name the exact model. Files that match no stocked product are left out, and anything that can't be found is listed for you.

## Technical details
- New src/lib/solis-families.ts with families, model aliases and exact matching, plus tests, like hithium-families.ts.
- SOLIS_OFFICIAL_DOCS: uploaded PDF assets, WebP covers in thumbs, and reviewed supported_models.
- Reuse the shared family → model → documents flow in src/routes/index.tsx and BrandDocs.
- Save the family rule to project memory and AGENTS.md.
