# HiTHIUM: نفس تصفح Pylontech بالعائلات

عند الضغط على HiTHIUM يظهر شريط العائلات فقط، ثم شريط منتجات العائلة، ثم قائمة كل وثائق المنتج بأسمائها — شريط واحد في كل خطوة مع زر رجوع، تماما مثل Pylontech.

## العائلات (حسب تقسيم الشركة الأصل HeroEE من HiTHIUM)

```text
HiTHIUM
├─ بطاريات 12 فولت (بديل الرصاص)   → NeoPower 4
├─ البطاريات السكنية (جهد منخفض 51.2V) → HeroEE 16 / MaxPower 16
└─ الأنظمة التجارية والصناعية (C&I)   → LEGEND 112C ، LEGEND 112S
```

- تُدمج نسختا NeoPower 4 (العربية والإنجليزية) تحت منتج واحد، وكذلك "16 LV" و"MaxPower 16".
- لا تظهر عائلة أو منتج بلا وثائق.

## الوثائق
- كل منتج يعرض كتالوجاته الموجودة في المكتبة (بطاقة المواصفات) باسم الوثيقة ونوعها.
- أبحث في موقع HiTHIUM / HeroEE الرسمي عن أدلة وشهادات لكل منتج، وأضيف فقط ما يذكر الموديل نفسه صراحة داخل الملف.

## التحقق
- تجربة على حجم الجوال: HiTHIUM ← كل عائلة ← كل منتج ← فتح الوثيقة.
- اختبارات لمطابقة المنتجات وعدم خلط موديلات متجاورة.

## Technical details
- Generalize the drill-down in src/routes/index.tsx to a per-brand family config; add src/lib/hithium-families.ts mirroring pylontech-families.ts (aliases, exact model matching, document merge/dedupe).
- Official files go to public/brand-docs/hithium.json + lovable-assets pointers, same shape as Pylontech.
- Tests in src/test/hithium-families.test.ts; save the family grouping to memory and a rule in AGENTS.md.
