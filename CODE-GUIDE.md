# CODE-GUIDE — شرح الكود جزءاً جزءاً / The code, part by part

التطبيق ملف HTML واحد، لكن الكود مكتوب في ملفات منفصلة وبيتجمّع بأمر واحد. الشرح تحت بيقول كل ملف بيعمل إيه، وأهم الدوال، وإزاي تضيف مؤشراً أو تحليلاً.
The app ships as one HTML file, but the code is written in separate files and assembled by one command. Below: what each file does, the key functions, and how to add an indicator or an analysis.

---

## 1. تجميع الملف / Building the file

```
python3 build_snapshot.py     # يقرأ data/raw ويبني data/snapshot.json
python3 build/build.py        # يجمّع shell + data + code في app/CBE-Statistics.html
```

`build/build.py` بيقرأ `build/shell.html`، بيحط اللقطة مكان `/*__DATA__*/`، وبيحط الكود مكان `/*__APPJS__*/`. الكود نفسه = `app_core.js` + `ind_ex.js` + `app_screens.js` + `app_tail.js` (وفيه مكان `/*__ANALYSES__*/` بيتحط فيه ملفات `build/ana/*.js` بالترتيب الأبجدي).

`build/build.py` reads `shell.html`, drops the snapshot where `/*__DATA__*/` sits, and the engine where `/*__APPJS__*/` sits. The engine is `app_core.js` + `ind_ex.js` + `app_screens.js` + `app_tail.js`, with `build/ana/*.js` spliced into the `/*__ANALYSES__*/` slot in alphabetical order.

---

## 2. `build/shell.html` — الهيكل والتنسيق / shell and styles
- كل التنسيق في `<style>` واحد: متغيّرات ألوان وخطوط، بطاقات، جداول، رسوم، أزرار، وشرح مطوي.
- `<html lang="ar" dir="rtl">` وبيتغيّر وقت التشغيل حسب اللغة.
- ثلاث مناطق: `#tabs` (الشاشات)، `#view` (المحتوى)، `#foot`.
- `<script id="cbe-data" type="application/json">` — اللقطة، وبيقراها الكود بـ`JSON.parse`.
- كل CSS متغيّرات (`--t-4`, `--sp-4`, …) عشان التغيير يكون في مكان واحد.
- All styling lives in one `<style>` block: colour and type variables, cards, tables, charts, buttons, the collapsible explanation.
- Three regions: `#tabs`, `#view`, `#foot`, plus the embedded JSON snapshot read by the engine.

## 3. `build/app_core.js` — الأساس / the core
**البيانات:** `D = JSON.parse(...)`، ومنه `META` (المصادر والترخيص وقائمة المؤشرات وإحصاءات التغطية)، `SER` (كل سلسلة كخريطة `{فترة: قيمة}`)، `FXD` (الأسعار اليومية)، `EV` (تواريخ تغيّر أسعار الفائدة).

**اللغة:** `LANG` و`DEFLANG` محفوظين في `localStorage`؛ `t(ar, en)` بترجع النص حسب اللغة؛ `perLabel` و`perShort` بيكتبوا الفترة (شهر/سنة/سنة مالية).

**الوصول للسلاسل:** `periods(code)`، `val(code, p)`، `latest`، `earliest`، `atOrBefore`، `lastN`، `yearlyAvg`، `fiscalAvg`، `growth`، `cagr`، `yearsBetween`، `monthsBetween`، `addMonths`.
> قاعدة أساسية: الفترة اللي مش في `SER` معناها «غير منشورة»، ومفيش دالة بتملأها. مفيش `interpolate` ولا `fillForward` في الكود كله.

**أرقام:** `fmt` (فواصل آلاف، خانات محددة)، `sgn` (بإشارة)، `pct`.
**إحصاء:** `mean`، `median`، `stdev`، `pearson`، `corrMonthly`، `corrAnnual` (بإزاحة تأخير).
**شظايا HTML:** `figs` (بطاقات أرقام)، `formula` (سطر لكل معادلة مع bidi صحيح)، `cap` (تعليق)، `concl` (خلاصة)، `note`، `tbl`، `toast`، `csvDownload` (UTF-8 + BOM).
**رسوم:** `svgLine` (خطوط، فجوات حقيقية عند القيم الناقصة، محور من صفر لو كل القيم موجبة)، `svgBars` (أعمدة أفقية بتبدأ من الصفر)، `legend`.

- **Data:** `META`, `SER` (one map `{period: value}` per indicator), `FXD` (daily rates), `EV` (rate-change dates).
- **Language:** `LANG`/`DEFLANG` in `localStorage`, `t(ar, en)`, `perLabel`/`perShort`.
- **Series access:** `periods`, `val`, `latest`, `earliest`, `atOrBefore`, `lastN`, `yearlyAvg`, `fiscalAvg`, `growth`, `cagr`, `yearsBetween`, `monthsBetween`, `addMonths`. A period absent from `SER` means “not published”; no function fills it, and there is no interpolation anywhere in the code.
- **Numbers and statistics:** `fmt`, `sgn`, `pct`, `mean`, `median`, `stdev`, `pearson`, `corrMonthly`, `corrAnnual` (with a lag).
- **HTML fragments:** `figs`, `formula` (one line per expression, correct bidi), `cap`, `concl`, `note`, `tbl`, `toast`, `csvDownload`.
- **Charts:** `svgLine` (real gaps for missing values, axis from zero when all values are positive), `svgBars` (bars start at zero), `legend`.

## 4. `build/ind_ex.js` — شرح كل مؤشر / per-indicator explanations
`INDEX[code] = {what, ana, where, why}` وكل واحد فيهم `[عربي, إنجليزي]`. `EX.overview` شرح شاشة النظرة العامة. `indEx(code)` بتبني بلوك الشرح المطوي، و`explainHtml` هي اللي بترسمه.
`INDEX[code]` holds the four explanation fields in both languages; `indEx()` renders the collapsible block.

## 5. `build/app_screens.js` — الشاشات / the screens
- `TABS` و`state` (الشاشة الحالية، المؤشر، المدى، إعدادات المقارنة والمحاكاة).
- `renderHead`/`renderTabs`/`renderFoot` — العنوان والتبويبات والتذييل، وكلهم بيتغيّروا مع اللغة.
- `viewOverview` — 8 بطاقات (`kpiCard`)، أربع جمل محسوبة (`overviewFacts`)، رسم التضخم، وجدول التغطية (`coverageRows` + `missingMonths`).
- `viewSeries` — قائمة مؤشرات، اختيار مدى، بطاقات ملخص، رسم، جدول بكل قراءة، وقائمة الفترات الناقصة.
- `viewCompare` — وضعان: `periods` (فترة ضد فترة) و`inds` (مؤشر ضد مؤشر مفهرسين على 100 + ارتباط).
- `viewSimulate` — إسقاط بمعادلة (`fyAfter` للسنة المالية، `addMonths` للشهري)، جدول مقاس/إسقاط منفصلين، وحساب عكسي للهدف.
- كل رقم معروض في الجداول والبطاقات شايل `data-fig="CODE|PERIOD|VALUE"` — وده اللي `verify.py` بيقراه من المتصفح.

## 6. `build/app_tail.js` — إطار التحليلات والباقي / analysis framework and wiring
- `sec(id, ar, en)` بيضيف قسماً، `ana({...})` بيضيف تحليلاً ويرقّمه تلقائياً.
- كل تحليل: `t` (العنوان)، `s` (سطر وصف)، `inds` (المؤشرات المستخدمة)، `ex` (الشرح المبسط)، `run()` بترجع `{html, f, as, cn}` = جسم + معادلة + افتراض + خلاصة.
- `anaBody` بتبني البطاقة، و`anaExplain` بتضيف الشرح، و`viewAnalyses` بتبني الفهرس والبحث.
- `viewSources` — المصدر، الترخيص، جدول مسار السحب، تغطية كل مؤشر، الحدود، التنزيل.
- `csvRows(which)` — صفوف CSV لكل شاشة.
- `render()` — بيرسم الشاشة الحالية وبيحدّث الـhash.
- `selfTest()` — الاختبار الذاتي (`?selftest=1`): بيلف الشاشات في اللغتين، بيفتح كل شرح، بيجرّب كل عنصر تحكم، وبيتحقق إن كل تحليل فيه معادلة وخلاصة، وبعدين بيطبع JSON في `<pre id="selftest">`.

## 7. `build/ana/*.js` — التحليلات / the analyses
| الملف | الأقسام | التحليلات |
|---|---|---|
| `10-inflation.js` | التضخم | 1–8 |
| `20-rates.js` | أسعار الفائدة | 9–18 |
| `30-fx.js` | سعر الصرف | 19–26 |
| `40-money.js` | السيولة والائتمان | 27–34 |
| `50-external.js` | المركز الخارجي | 35–43 |
| `60-cross.js` | عبر المؤشرات وإلى الأمام | 44–51 |

كل ملف بيبدأ بـ`sec(...)` وبعده `ana({...})` متكررة. الترتيب في الملف هو ترتيب الظهور في الشاشة.

## 8. `build_snapshot.py` — بناء اللقطة / building the snapshot
- بيقرأ الملفات الخام من `data/raw/` (نفس الملفات المنزّلة من البنك المركزي، بدون تعديل).
- `parse_html_table` بتقرأ جداول واجهة البيانات، و`mon_period`/`day_date` بيحوّلوا التواريخ.
- `liq_monthly` بتقرأ ملف مسح البنوك (تاب لكل سنة مالية، 12 عمود شهر، والصفوف بأسمائها الإنجليزية).
- `bop_annual` بتقرأ الشيتات التلاتة وتجمع السنوات.
- `extdebt_annual` و`gdp_annual` بتقرأوا صفوفاً محددة بأسمائها.
- `IND` هي قائمة المؤشرات (الكود، الاسم بالعربي والإنجليزي، الوحدة، التكرار، عدد الخانات، المصدر، الشرح المختصر).
- المخرجات: `data/snapshot.json` = `{meta, series, fx_daily, events}`، و`meta.stats` فيه أول وآخر فترة وعدد القراءات والفترات الناقصة لكل مؤشر.
- **إضافة مؤشر جديد:** ضيف سطر في `IND`، واقرأ السلسلة في `main()` بنفس الكود اللي بيقرأ مثيلها، وشغّل السكربت. لو المؤشر شهري هيتعامل معاه الكود تلقائياً، ولو سنوي اكتب `freq="A"`.

## 9. `verify.py` — التحقق المستقل / independent verification
- `expected()` بتعيد حساب 29 رقماً من `data/raw/` بكود تحليل خاص بالسكربت (مش بيستورد `build_snapshot.py`).
- `rendered(code)` بتفتح التطبيق في Chrome على `#series/CODE` وبتقرأ كل `data-fig` من الـDOM.
- `main()` بتقارن الاتنين وتكتب `data/verification.json`، وبترجع كود خروج غير صفري لو فيه عدم تطابق.

## 10. إزاي تضيف تحليلاً / How to add an analysis
```js
ana({
  sec: "inf",                                   // القسم
  t: ["العنوان بالعربي", "Title in English"],
  s: ["وصف سطر", "One-line description"],
  inds: ["INF_H_YY"],                           // المؤشرات المستخدمة (للإسناد)
  ex: { what: [.., ..], ana: [.., ..], where: [.., ..], why: [.., ..] },
  run: function () {
    var L = latest("INF_H_YY");
    return {
      html: figs([[t("آخر قيمة", "Latest"), fmt(L.v, 1), "%", nd(perLabel(L.p))]]),
      f: t("المعادلة بالأرقام = " + fmt(L.v, 1) + "%", "Formula with numbers = " + fmt(L.v, 1) + "%"),
      as: t("الافتراض", "The assumption"),
      cn: t("الخلاصة المكتوبة", "The written conclusion")
    };
  }
});
```
الاختبار الذاتي هيتحقق تلقائياً إن التحليل الجديد فيه معادلة وخلاصة، و`build.py` بيرقّمه من جديد.

## 11. قواعد ثابتة في الكود / invariants the code holds
1. مفيش ملء فراغات: أي فترة مش منشورة بتفضل `undefined` وبتظهر «—» أو فجوة في الرسم.
2. كل رقم محسوب مكتوب جنبه إنه محسوب ومعادلته، وكل رقم منشور مكتوب جنبه كوده وفترته.
3. الإسقاط دايمًا بلون مختلف وخط متقطع وبادج «إسقاط» في الرسم والجدول.
4. مفيش ادعاء سببي: `pearson` بتستخدم في الوصف فقط، وكل تحليل ارتباط بيقول ده صراحة.
5. الأعمدة بتبدأ من الصفر، والمحور الرأسي مابينزلش تحت الصفر لو كل القيم موجبة.


## 12. ملفات التحليلات الجديدة / the seven new analysis files
Each file is plain ES5 with no build step: `ana()` registers an analysis in call order, so the numbering follows the file order (`10-`, `11-`, `20-`, `21-`, … `65-`).

| File | Adds |
|---|---|
| `build/ana/11-inf2.js` | analyses 11–18: latest-month components, the fruit-and-vegetable gap, seasonality, persistence, spot against trend, volatility by year, the monthly-against-annual arithmetic, time above thresholds. Also defines `dv()` and `mAvg()` used by the later files. |
| `build/ana/21-rates2.js` | 29–36: real policy rate, corridor geometry, cycles, pass-through to bank rates, real deposit return, response timing, discount against the floor, the lending margin. |
| `build/ana/31-fx2.js` | 45–52: real exchange rate (`pxIndex()`), the riyal cross-check, devaluation episodes, yearly volatility, monthly shape, pass-through by lag, currency ranking, implied euro-dollar cross. |
| `build/ana/41-money2.js` | 61–69: money and credit against GDP (`ratioToGdp()`, `fyEndMonth()`), velocity, credit against deposits, real money growth, currency ratio, dollarisation, the foreign-asset swing. |
| `build/ana/51-ext2.js` | 78–86: current account over GDP (`fyFx()`, `gdpShort()`), export cover, services against the goods gap, the canal gap, remittances, direct investment, portfolio swings, debt against exports, the overall balance against the reserve change. |
| `build/ana/61-cross2.js` | 94–101: inflation against the pound, purchasing power, exact doubling, the last three years, a combined stress reading, the worst year to hold pounds, what the data cannot answer, a canal recovery scenario. |
| `build/ana/65-quality.js` | 104–111: coverage audit, fiscal-year label mismatch, stock jumps, inflation outliers, currency mix in ratios, the current-account identity, core equal to headline, same-day currency consistency. |

**`dv(key, period, value, dec)`** prints a figure and carries its machine-readable value in `data-fig="KEY|PERIOD|VALUE"`. `verify.py` reads those attributes back out of the rendered DOM, which is how a computed figure inside an analysis is checked without sharing code with the app.

## 13. شاشة المحاكاة بأنواعها الستة / the simulation screen and its six models
`SIM_MODELS` in `app_screens.js` lists the models; each has its own builder (`simGrowth`, `simPower`, `simFisher`, `simFxPass`, `simDebt`, `simMoney`) returning `{html, csv}`. `simBuild()` dispatches on `state.sim.model`, `simControls()` renders only the controls that model needs, and `simCsvRows()` feeds the CSV button. Every model prints a formula with the real numbers, marks projected rows with the projection badge, and prints a reverse calculation when a target is set. Deep links work: `#simulate/fxpass` opens the pass-through model directly.

## 14. التحقق على مرحلتين / the two verification blocks in `verify.py`
- **Block 1, published series (29 figures):** the original check. Each indicator's monthly or annual value is recomputed from the raw file and compared with the series screen in headless Chrome.
- **Block 2, analysis figures (45 figures):** a second set of readers (`inf_yy`, `inf_mm`, `monthly_from_changes`, `overnight`, `discount_rate`, `mir_rates`, `fx_month`, `banking_sheet`, `bop_fy`, `ext_debt`, `gdp_market`) recompute ratios, growth rates, indices and shares straight from `data/raw/`, and the script loads `#analyses` in Chrome to read the printed value of each one. Tolerance is half a unit in the last printed decimal, and the app's own rule (no decimals above 1,000) is applied before comparing.

Run `python3 verify.py`; it writes `data/verification.json` and prints one line per figure. A single mismatch makes it exit non-zero.
