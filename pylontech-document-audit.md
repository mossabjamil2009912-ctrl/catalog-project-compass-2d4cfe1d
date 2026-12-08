# Pylontech document review — 2026-12-08

Sources: live manufacturer download API (`https://en.pylontech.com.cn/prod-api/api/service/downloadInfo?pageNum=1&pageSize=1000&fileName&id=all`), 296 files; manufacturer Australian full manuals already reviewed in the manifest; bundled catalog PDFs.

- Restored in-app copies of the stocked-product documents because the imported asset URLs returned 404.
- Associated eight official M5 certificates with M5A-180 and M5A-64: certificate model designation `PowerCube-M5A-180-64/zzzV-L15/E15`; bundled M5A-64 datasheet specifies HM5A180F and S1500M5A180L/E controllers. OCR checked UL1973 and EMC certificates.
- Associated the 76-page M5 operation manual with both entries: the manual explicitly lists `PowerCube-M5A-64/zzzV-L15/E15` as product models, using the same HM5A180F module and controllers.
- Associated low-voltage compatibility list V2.46 with UF5000, FB-L-5.12 and FB-L-16, explicitly listed in its tables.
- Associated high-voltage compatibility list V2.46 with M1C and the verified M5 systems. Did not assume the abbreviation RMf was ReefMagic without explicit confirmation.
- Exposed the existing 19-page M1D-200 **Product Instruction V1.0** as instructions, not as a full operation manual.
- Restored existing reviewed full manuals from their recorded sources. A300-HY and FB-L-16 manuals are manufacturer-authored copies hosted by a distributor; they are not claimed to be downloads newly found on the manufacturer's website.
- Fixed FidusEUPlus matching and excluded Fidus Battery Max from the stocked Fidus 5.12 model.

## Unavailable exact-model full manuals

No verified public manufacturer download found for RV12100CH, RV12200, RV12314 or L260-HY. Keep their catalog sheets; do not attach L260-OMNI files. The owner confirmed RV12100CH is the same battery as RV12100, so the RV12100 operation manual is attached to it. M1D has product instructions but no newly verified full operation manual. Public Voltdeer product pages did not yield an accessible PDF link (two page requests timed out).

No downloadable warranty or carbon-footprint certificate was found in the live download listing for these exact products; news that a certification exists is not a PDF document.