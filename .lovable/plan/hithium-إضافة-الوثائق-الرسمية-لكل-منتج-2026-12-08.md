# HiTHIUM: إضافة الوثائق الرسمية لكل منتج

إكمال الخطوة المفتوحة: جلب الأدلة والشهادات وبطاقات المواصفات الرسمية من موقع HiTHIUM / HeroEE وإضافتها لكل منتج، فتظهر في قائمة وثائق المنتج بأسمائها مثل Pylontech.

## الخطوات
1. البحث في مواقع hithium.com وhero-ee.com الرسمية عن ملفات كل منتج: NeoPower 4، MaxPower 16 (HeroEE 16)، LEGEND 112C، LEGEND 112S.
2. فتح كل ملف والتأكد أن اسم الموديل مذكور داخله صراحة؛ أي ملف لموديل قريب لا يُضاف.
3. حفظ الملفات داخل التطبيق مع غلاف صغير، حتى تفتح وتُحفظ على الهاتف مثل باقي الكتالوجات.
4. عرضها في قائمة وثائق المنتج مرتبة: المواصفات ← دليل الاستخدام ← الشهادات، بدون تكرار مع الكتالوجات الموجودة.
5. إبلاغك بما لم يوجد له ملف رسمي.

## التحقق
- تجربة على حجم الجوال لكل منتج: ظهور الوثائق وفتح كل ملف.
- اختبارات تضمن أن كل وثيقة مرتبطة بموديلها فقط.

## Technical details
- public/brand-docs/hithium.json (same BrandDoc shape with supported_models) + lovable-assets pointers under src/assets/brand-docs/hithium/, covers in public/brand-docs/thumbs.
- Extend brandDocsQuery to load per brand; allHithiumDocuments merges reviewed docs with catalog sheets and dedupes by file/catalog_id.
- Tests in src/test/hithium-families.test.ts.
