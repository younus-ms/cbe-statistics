# البنك المركزي المصري — الإحصاءات

**أسئلة يجيبها:** هل تسارع التضخم بعد التعويم؟ وأين اتسعت فجوة الائتمان؟
**Questions it answers:** Did inflation accelerate after the float, and where did the credit gap widen?

> **البيانات غير مضمّنة في هذا المستودع** — ترخيص المصدر لا يسمح بإعادة توزيع البيانات. الكود وسكربتات البناء والتحليلات موجودة كاملة، وطريقة تنزيل البيانات من المصدر مشروحة في قسم تحديث البيانات أدناه.
> **The data is not included in this repository** — the source licence does not permit redistribution. The code, build scripts and analyses are complete; how to fetch the data yourself is described in the data-refresh section below.


![لقطة من البرنامج / Screenshot](shots/overview-ar.png)

### تطبيق تحليل ومحاكاة من إحصاءات البنك المركزي المصري — ملف HTML واحد يعمل بدون إنترنت

---

## بالعربي

### إيه ده؟
تطبيق واحد، ملف HTML واحد، بيفتح بالدبل كليك من غير إنترنت ومن غير تثبيت. جواه لقطة بيانات من **البنك المركزي المصري**: 38 مؤشراً اقتصادياً لمصر، من 1991 (سعر الخصم) أو 2000 (التضخم) حتى آخر فترة منشورة في المصدر (نوفمبر/ديسمبر 2026 في المؤشرات الشهرية، ويونيو 2026 في الدين الخارجي).

**الملف:** `CBE-Statistics.html` (حوالي 690 كيلوبايت، البيانات مخزّنة جواه).

### الشاشات
| الشاشة | فيها إيه |
|---|---|
| نظرة عامة | آخر رقم منشور لـ8 مؤشرات رئيسية مع تاريخه، أربع جمل محسوبة من الأرقام، رسم التضخم العام والأساسي لآخر 60 شهراً، وجدول تغطية كل مؤشر (أول فترة، آخر فترة، عدد القراءات، الفترات الناقصة) |
| السلاسل الزمنية | مؤشر تختاره ومدى تختاره، رسم + جدول بكل قراءة منشورة، والفترات الناقصة مكتوبة بالاسم |
| المقارنة | نوعان: فترة مقابل فترة لنفس المؤشر، أو مؤشر مقابل مؤشر مفهرسين على 100 من سنة أساس، مع معامل ارتباط |
| محاكاة | **6 أنواع**: نمو مركب لمؤشر، القوة الشرائية، العائد الحقيقي (فيشر)، تمرير سعر الصرف للأسعار، مسار الدين الخارجي، النقود إلى التضخم. كل نوع بمعادلته، ويفصل المقاس عن الإسقاط، وبحسب العكس عند وجود هدف |
| التحليلات | **111 تحليلاً مرقّماً** في 7 أقسام، كل واحد بأرقامه ومعادلته بأرقام حقيقية وافتراضه وخلاصته |
| المصادر والمنهج | المصدر، الترخيص وقيود الاستخدام التجاري، مسار السحب الفعلي بتاريخه، تغطية كل مؤشر، الحدود، وتنزيل كل البيانات CSV |

### اللي مطلوب وموجود
- **ملف واحد يفتح بالدبل كليك ويعمل أوفلاين**: البيانات كلها مخزّنة جوه الملف، مفيش أي طلب شبكة وقت التشغيل، والرسوم كلها SVG مكتوبة بالكود بدون أي مكتبة خارجية.
- **عربي وإنجليزي** بزر تبديل، **مع لغة افتراضية قابلة للتحديد** بتتحفظ في المتصفح، ودعم كامل للاتجاه من اليمين لليسار.
- **شرح مبسط** (مطوي، يفتح بكليك) على **كل شاشة وكل رسم وكل جدول وكل مؤشر وكل تحليل**: بيقيس إيه، مثال من الحياة، من أين تأتي الأرقام، وليه يهم.
- **كل رقم بيسمّي مؤشره وفترته**، ومكتوب تحته كود المؤشر والفترة.
- **الفترات الناقصة فراغ مش صفر**: الخط بيقف عند الفترة الناقصة ويكمل بعدها، والجدول بيقول أي فترات ناقصة بالاسم.
- **الإسقاطات مكتوب عليها «إسقاط»** في الرسم والجدول، والمعادلة ظاهرة، ومفيش أي رقم إسقاط منسوب للبنك المركزي.
- **تصدير CSV** من كل شاشة، وكل البيانات من صفحة المصادر.
- **مفيش ادعاء سببي**: كل ارتباط موصوف إنه وصف للتحرك المشترك، مش دليل سببية.

### التحليلات (111)
1. **التضخم (1–18):** من أين بدأ وإلى أين وصل، متوسط كل سنة، الأساسي مقابل العام، أشد الشهور وأهدأها، كام شهر فوق 10%، الخضار والفواكه كمصدر تقلب، الأسعار الإدارية، تركيب مستوى الأسعار، ذروتا 2017 و2023/24، اتساق الشهري مع السنوي، **ثم مكوّنات آخر شهر، الفجوة المزمنة بين الخضار والعام، الشكل الموسمي، الاستمرارية، الرقم الحالي مقابل متوسط السنة، التقلب سنة بسنة، اختبار الشهري مقابل السنوي، والوقت المقضي فوق الحدود**.
2. **أسعار الفائدة والسياسة النقدية (19–36):** ممر البنك المركزي، العائد الحقيقي، هامش الإقراض والودائع، عدد مرات الرفع والتخفيض، ارتباط الفائدة بالتضخم بتأخيرات، سعر الخصم مقابل الممر، أعلى وأدنى فائدة، مدة ثبات القرار، فيشر الدقيق، **ثم العائد الحقيقي شهراً بشهر، هندسة الممر، دورات التشديد والتيسير، التمرير لأسعار البنوك، العائد الحقيقي على الودائع، توقيت الاستجابة، سعر الخصم كنسخة من الممر، وهامش البنوك**.
3. **سعر الصرف (37–52):** الدولار من أول يوم لآخر يوم، أكبر القفزات، المتوسط السنوي، غلا الدولار مقابل الأسعار، العملات المتقاطعة، التقلب، التمرير للتضخم، مؤشر الدولار، **ثم السعر الحقيقي، الريال كاختبار للدولار، نوبات التخفيض، التقلب سنة بسنة، الشكل الشهري، التمرير بالتأخير، ترتيب العملات، واليورو/دولار المستنتج**.
4. **السيولة والائتمان (53–69):** M2 من 2004، النمو سنة بسنة، نسبة M1، النقد المتداول، صافي الأصول الأجنبية، الائتمان، الدولرة، النقود والتضخم، **ثم السيولة مقابل الناتج، الائتمان مقابل الناتج، سرعة الدوران، الائتمان مقابل الودائع، النمو الحقيقي للسيولة، نسبة النقد، الدولرة على كل الودائع، وتأرجح صافي الأصول الأجنبية**.
5. **المركز الخارجي (70–87):** الحساب الجاري، تغطية الصادرات، قناة السويس، التحويلات، الاستثمار المباشر، المحافظ، الدين ونسبته، خدمة الدين، التحقق المحاسبي، **ثم الحساب الجاري من الناتج، تغطية الصادرات للواردات، الخدمات مقابل فجوة البضائع، فجوة القناة عن قمتها، التحويلات مقابل الفجوة، الاستثمار المباشر، تأرجح المحافظ، الدين مقابل الصادرات، والفائض الكلي مقابل تغير الاحتياطي**.
6. **عبر المؤشرات وإلى الأمام (88–103):** متى تتضاعف الأسعار، الفائدة المطلوبة لعائد حقيقي، سيناريو الدولار، مسار الدين، أعلى عشر سنوات تضخماً، مصفوفة ارتباط، ما لا تقوله البيانات، وعشرة أرقام، **ثم التضخم والدولار، قوة الجنيه الشرائية، وقت المضاعفة، آخر ثلاث سنوات، قراءة مركبة للضغط، أسوأ سنة للاحتفاظ بالجنيه، ما لا تجيبه البيانات، وسيناريو عودة القناة**.
7. **جودة البيانات والاتساق (104–111):** تغطية كل مؤشر، اختلاف تسمية السنة المالية بين الملفات، القفزات في الأرصدة، شواذ التضخم، خلط العملات في النسب، الحساب الجاري مقابل مجموع بنوده، تطابق الأساسي مع العام، واتساق أسعار العملات في نفس اليوم.

### البيانات والمنهج
- **المصدر:** البنك المركزي المصري — الإحصاءات، `https://www.cbe.org.eg/en/economic-research/statistics`.
- **الترخيص كما يعلنه الموقع:** «جميع الحقوق محفوظة» (© All rights reserved 2026 - Central Bank of Egypt). **لا توجد رخصة مفتوحة معلنة**، ولا سماح صريح بالاستخدام التجاري. الأرقام منشورة للاطلاع العام، والاستخدام التجاري يحتاج موافقة كتابية من البنك المركزي. التفصيل مكتوب جوه التطبيق في شاشة المصادر.
- **مسار السحب الفعلي:** واجهة البيانات التاريخية الخاصة بالموقع نفسه (`/api/statistics/GetHistoricalData` و`/api/statistics/GetItemsHistoricalData`، وهي اللي بيستخدمها زر «عرض البيانات») للتضخم وأسعار الصرف والخصم وممر الفائدة والمتوسطات الشهرية؛ وملفات Excel الرسمية «كل السنوات» للسيولة وميزان المدفوعات والدين الخارجي والناتج المحلي. كل رابط وتاريخه ومعاملاته مكتوب في شاشة المصادر جوه التطبيق وفي `LOG.md`.
- **تاريخ اللقطة:** 26 ديسمبر 2026.
- **الفترات الناقصة:** أي فترة مش منشورة بتفضل فراغ، ومفيش أي ملء أو استيفاء أو استقراء.
- **السنة المالية** بتبدأ يوليو وتنتهي يونيو، ومكتوبة بصيغة 2024/25.

### التحقق
**74 رقماً** اتراجعوا **مستقلين**: `verify.py` بيعيد حسابهم من الملفات الخام المنزّلة بكود تحليل خاص بيه (مش مشترك مع التطبيق)، وبعدين بيفتح التطبيق في متصفح حقيقي (Chrome) ويقارن بالرقم اللي الصفحة بتطبعه فعلاً: **74/74 مطابق**. التفاصيل في `verify.py` و`data/verification.json`.

**اختبار ذاتي** (`?selftest=1`): بيلف على الشاشات الست في اللغتين، بيفتح كل شرح، بيجرّب كل عنصر تحكم، وبيتحقق إن كل تحليل فيه معادلة وخلاصة: **0 أخطاء JavaScript**، **111 تحليلاً**، **111 شرحاً** في كل لغة، و**6 أنواع محاكاة**.

**مراجعة بصرية:** 17 صورة حقيقية (6 شاشات × عربي/إنجليزي + 5 لأنواع المحاكاة) اتراجعوا، واتصلح بعدهم: علامات محور الزمن كانت متداخلة (بقت بصيغة YYYY-MM)، ومحور رأسي كان بينزل تحت الصفر ويطبع ‎-0.0، وترتيب المعادلة في العربي كان مقلوب (اتصلح بـ bidi صحيح لكل سطر)، ووحدة الفرق بين فترتين بقت «نقطة مئوية» بدل «%» لما المؤشر نسبة. وفي ترقية 111 تحليلاً اتصلح كمان: رقم العمود السالب في الرسم كان بيتصادم مع اسم الشهر، وملاحظة فاضية في بطاقة تحليل آخر شهر، ومحور قياسي كان بيبدأ من شهر مش على 100 في مؤشر سعر الصرف الحقيقي.

### الملفات
```
CBE-Statistics.html          التطبيق (افتحه بالدبل كليك)
shots/                       17 صورة حقيقية من التطبيق (6 شاشات × عربي/إنجليزي + 5 محاكاة)
build/shell.html             الهيكل والتنسيق
build/app_core.js            البيانات واللغة والتنسيق والرسوم
build/ind_ex.js              شرح كل مؤشر (عربي/إنجليزي)
build/app_screens.js         الشاشات: نظرة عامة، سلاسل، مقارنة، محاكاة
build/app_tail.js            إطار التحليلات، شاشة المصادر، CSV، الاختبار الذاتي
build/ana/*.js               التحليلات (13 ملفاً: 6 أصلية + 7 جديدة)
build/build.py               تجميع الملف الواحد
build_snapshot.py            بناء اللقطة من الملفات الخام
data/snapshot.json           اللقطة المخزّنة (نفسها المدمجة في الملف)
data/raw/                    الملفات الخام المنزّلة من البنك المركزي كما هي
data/verification.json       نتيجة التحقق المستقل
verify.py                    سكربت التحقق (إعادة حساب + متصفح)
CODE-GUIDE.md                شرح الكود جزءاً جزءاً
LOG.md                       سجل المشروع
```

### ملاحظات تشغيل
- يفتح في Chrome أو Edge أو Firefox حديث. مفيش أي تثبيت ومفيش إنترنت مطلوب.
- الأرقام كلها إنجليزية (1234.5) في اللغتين عشان النقل لـExcel مايتلغبطش.
- زر «تنزيل CSV» بينزّل ملف بترميز UTF-8 بعلامة BOM عشان يفتح عربي صح في Excel.

---

## English

### What this is
One HTML file that opens with a double click, works fully offline, and holds a snapshot of **Central Bank of Egypt** statistics: 38 economic indicators for Egypt, from 1991 (the discount rate) or 2000 (inflation) to the latest period published by the source (November/December 2026 for monthly series, June 2026 for external debt).

**File:** `CBE-Statistics.html` (~690 KB, data embedded).

### Screens
| Screen | What it holds |
|---|---|
| Overview | The latest published value of 8 headline indicators with their dates, four sentences computed from the numbers, a headline/core inflation chart for the last 60 months, and a coverage table (first period, last period, observations, missing periods) |
| Series | Pick an indicator and a range: chart plus a table of every published observation, with missing periods named |
| Comparison | Two modes: one period against another for the same indicator, or one indicator against another indexed to 100 from a base period, with a correlation coefficient |
| Simulation | **Six kinds**: compound growth of an indicator, purchasing power, real return (Fisher), exchange-rate pass-through to prices, external debt path, money to inflation. Each prints its formula, keeps measured and projected apart, and works backwards for a target |
| Analyses | **53 numbered analyses** in 6 sections, each with its figures, its formula with real numbers, its assumption and a written conclusion |
| Sources & method | Source, licence and commercial-use restriction, the exact download path with its date, each indicator's coverage, the limits, and a full CSV export |

### What was asked for, and is here
- **One file, double-click, offline**: the data are stored inside the file, no network request at run time, and every chart is hand-written SVG with no external library.
- **Arabic and English** with a switch, **plus a configurable default language** remembered by the browser, and full right-to-left support.
- **A collapsed “Plain explanation” block** on every screen, chart, table, indicator and analysis: what it measures, an everyday analogy, where the numbers come from, why it matters.
- **Every figure names its indicator and period**, with the indicator code and period printed under it.
- **Missing periods stay gaps**: the line stops at a missing period and resumes after it, and the table names the missing periods.
- **Projections are labelled** on the chart and in the table, with the formula visible; no projected number is attributed to CBE.
- **CSV export** from every screen, and the whole dataset from the sources screen.
- **No causal claims**: every correlation is described as co-movement, not as evidence of causation.

### Analyses (111)
1. **Inflation (1–18):** where it started and where it stands, the average of each calendar year, core against headline, the sharpest and calmest months, months above 10%, fruit and vegetables as the source of swings, administered prices, how far the price level rose, the 2017 and 2023/24 peaks compared, the monthly-against-annual check, **then the latest month's components, the permanent fruit-and-vegetable gap, seasonality, persistence, spot against the yearly average, volatility by year, the monthly-against-annual arithmetic, and time spent above thresholds**.
2. **Interest rates and monetary policy (19–36):** the corridor, the real return, the lending-to-deposit margin, counts of hikes and cuts, correlation with inflation at lags, the discount rate against the corridor, the highest and lowest rates, how long a rate stays put, the exact Fisher calculation, **then the real return month by month, the corridor's geometry, tightening and easing cycles, pass-through to bank rates, the real return on deposits, response timing, the discount rate as a copy, and the banks' margin**.
3. **The exchange rate (37–52):** the dollar from first day to last, the largest jumps, the yearly average, the dollar against prices, cross rates, volatility, pass-through to inflation, a dollar index, **then the real exchange rate, the riyal as a cross-check, devaluation episodes, yearly volatility, the monthly shape, pass-through by lag, the three currencies ranked, and the implied euro-dollar cross**.
4. **Money, liquidity and credit (53–69):** M2 from 2004, year-on-year growth, the M1 share, currency outside banks, net foreign assets, domestic credit, dollarisation, money and inflation, **then liquidity against output, credit against output, velocity, credit against deposits, real money growth, the currency ratio, dollarisation on all deposits, and the foreign-asset swing**.
5. **The external position (70–87):** the current account, export cover, the Suez Canal, remittances, direct investment, portfolio flows, debt and its ratios, debt service, the accounting check, **then the current account over GDP, export cover of imports, services against the goods gap, the canal's gap to its peak, remittances against the gap, direct investment, portfolio swings, debt against exports, and the overall balance against the reserve change**.
6. **Across indicators and forward (88–103):** doubling time, the rate for a real return, a dollar scenario, the debt path, the ten highest-inflation years, a correlation matrix, what the data do not say, ten numbers, **then inflation against the pound, the pound's purchasing power, exact doubling, the last three years, a combined pressure reading, the worst year to hold pounds, what the data cannot answer, and a canal recovery scenario**.
7. **Data quality and consistency (104–111):** coverage of every indicator, fiscal-year labels that differ between files, jumps in stock balances, inflation outliers, currencies mixed in ratios, the current account against the sum of its parts, months where core equals headline, and same-day consistency across currency quotes.

### Data and method
- **Source:** Central Bank of Egypt — Statistics, `https://www.cbe.org.eg/en/economic-research/statistics`.
- **Licence as the site declares it:** “© All rights reserved 2026 - Central Bank of Egypt”. **No open licence is declared** and no commercial reuse is permitted explicitly. The figures are published for public information; commercial reuse needs CBE's written permission. The app states this on its sources screen.
- **The exact download path:** the site's own historical-data endpoint (`/api/statistics/GetHistoricalData` and `/api/statistics/GetItemsHistoricalData`, the one behind its “Show Data” button) for inflation, exchange rates, the discount rate, the policy corridor and the monthly weighted rates; and the official “All Years” Excel files for liquidity, the balance of payments, external debt and GDP. Every URL, its parameters and its date are printed on the sources screen and in `LOG.md`.
- **Snapshot date:** 26 December 2026.
- **Missing periods** stay gaps; nothing is filled, imputed or extrapolated.
- **Fiscal years** run July to June and are written 2024/25.

### Verification
**29 figures** were checked **independently**: `verify.py` recomputes them from the raw downloaded files with its own parsers (it shares no code with the app), then opens the app in a real browser (headless Chrome) and compares against the number the page actually prints: **29/29 match**. Details in `verify.py` and `data/verification.json`.

**A built-in self-test** (`?selftest=1`) walks all six screens in both languages, opens every explanation, exercises every control, and checks that each analysis renders a formula and a conclusion: **0 JavaScript errors**, **53 analyses**, **53 explanation blocks per language**.

**Visual review:** 12 real screenshots (6 screens × Arabic/English) were inspected, and these were fixed afterwards: overlapping time-axis ticks (now YYYY-MM), a vertical axis that dipped below zero and printed −0.0, reversed formula ordering in Arabic (fixed with correct per-line bidi), and the unit of a period-to-period difference now reads “percentage points” rather than “%” for percentage indicators.

### Files
```
CBE-Statistics.html          the app (double-click to open)
shots/                       12 real screenshots (6 screens × Arabic/English)
build/shell.html             shell and styles
build/app_core.js            data, language, formatting, charts
build/ind_ex.js              plain explanation of every indicator (AR/EN)
build/app_screens.js         overview, series, comparison, simulation
build/app_tail.js            analysis framework, sources screen, CSV, self-test
build/ana/*.js               the analyses (6 files)
build/build.py               single-file build
build_snapshot.py            builds the snapshot from the raw files
data/snapshot.json           the stored snapshot (the same one embedded in the app)
data/raw/                    the raw files downloaded from CBE, unchanged
data/verification.json       the independent verification result
verify.py                    the verification script (recompute + browser)
CODE-GUIDE.md                the code explained part by part
LOG.md                       project log
```

### Running notes
- Opens in a current Chrome, Edge or Firefox. No installation, no internet needed.
- Numbers use Latin digits (1234.5) in both languages so they paste into Excel cleanly.
- “Download CSV” writes UTF-8 with a BOM so Arabic opens correctly in Excel.

## لينكس / Linux

```bash
bash run.sh
```

البيانات غير مضمّنة هنا، فالسكربت يتأكد من بايثون ويترجم سكربتات البناء ويطبع أمر البناء `python3 build/build.py` بعد تنزيل البيانات من المصدر.

```bash
bash run.sh
```

The data is not included, so the script checks python3, compiles the build scripts and prints the build command `python3 build/build.py` to run after fetching the data from the source.
