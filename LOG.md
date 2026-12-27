# Project log — CBE Statistics app (Open Data, one source)

**Date:** 26 December 2026
**Requested by:** Mohamed, via Instinct (one full bilingual analysis-and-simulation app per source, in the Open Data Drive folder, matching the WHO pilot's shape).
**Delivered:** `CBE-Statistics.html` + source + README (AR/EN) + CODE-GUIDE + this log, in a subfolder of «Open Data — بيانات مفتوحة» named «البنك المركزي المصري — CBE Statistics».

## 1. Source check (before building)
- `https://www.cbe.org.eg/en/economic-research/statistics` answered on 26 Dec 2026 and lists the twelve statistics families: inflation, exchange rates, CBE exchange rates, liquidity, discount rates, interbank rates, monthly interest rates, T-bills, CONIA, main operation, overnight deposit and lending rate.
- Two machine-readable routes exist on the site itself and both were used:
  - **The site's own history endpoint** behind the “Show Data” button: `POST /api/statistics/GetHistoricalData` and `POST /api/statistics/GetItemsHistoricalData`, with the page's anti-forgery token, `uid`, `DataSourceId`, date range and options. Dates must be sent as `dd/mm/yyyy`; an ISO date returns “no matching results”.
  - **The official “All Years” Excel files** under `/-/media/project/cbe/listing/time-series/...`, linked from `/en/economic-research/time-series/downloadlist?category=...`.
- No fallback to another publisher was needed. The app states the exact path and date on its sources screen.

## 2. Licence (as declared)
Every CBE page carries “© All rights reserved 2026 - Central Bank of Egypt”. **No open licence is declared** and there is no stated permission for commercial reuse. The app and README say so plainly and note that commercial reuse needs CBE's written permission. This differs from the WHO pilot (CC BY-NC-SA 3.0 IGO) and from the World Bank pilot (CC BY 4.0); it is reported as it is, not smoothed over.

## 3. Indicator set (38)
- **Prices, monthly:** headline y/y and m/m, core y/y and m/m, regulated items y/y, fruit and vegetables y/y (Jan 2000 / Jan 2005 → Nov 2026).
- **Exchange rates, monthly averages computed from daily quotes:** USD, EUR, GBP, SAR (25 Nov 2014 → 24 Dec 2026; the site's history starts there, and earlier dates are not published).
- **Policy rates:** overnight deposit and lending (corridor, from Jul 2014), discount rate (from 1991), weighted average EGP deposit rate 1–3 months and corporate loan rate ≤ 1 year (Jun 2010 → Oct 2026).
- **Liquidity and credit, monthly:** M2, M1, currency outside banks, net foreign assets, domestic credit, foreign-currency deposits, local-currency time deposits (Jul 2004 → **Jun 2023**, the last month in CBE's official file).
- **External position, annual (fiscal years):** current account, trade balance, exports, imports, services, Suez Canal dues, travel, remittances, FDI, portfolio investment, overall balance, change in reserve assets (FY2004/05 → FY2025/26).
- **External debt, annual (end-June):** gross stock, total service, interest paid (2004 → 2026).
- **GDP at market prices, annual:** FY2001/02 → FY2021/22 (the last year in CBE's file).

## 4. Data issues found and handled (not hidden)
- **Dimension and total checks.** Every series was read from a named row or a named column of the published file, not from “whatever came last”. The banking-survey sheet has 21 fiscal-year tabs and 12 month columns; the balance-of-payments workbook splits its years across three sheets (2004/05–2013/14, 2014/15–2023/24, 2024/25–2025/26) — a parser that read only the first sheet would silently lose two years, which is what happened on the first build and was fixed.
- **FX history is shorter than it looks.** The daily table starts on 25 Nov 2014. The app states that and does not back-fill earlier dates.
- **Monthly liquidity stops at June 2023.** CBE's official banking-survey file has not been updated past that month. The app labels the series end everywhere and does not splice in another publisher. The statistics page called “Liquidity” is a different thing (daily bank reserve positions), so it was not used as a substitute.
- **GDP at current prices stops at FY2021/22.** Ratios to GDP are therefore computed for the last year where debt, GDP and an exchange rate all exist, and labelled with that year.
- **Reserve level is not in these files.** What exists is the *change* in reserve assets from the balance of payments. No reserve level is computed or estimated; the app says so on the sources screen.
- **Accounting check as a data test:** overall balance + change in reserves = 0 in every one of the 22 fiscal years (largest deviation 0.0), which confirms the downloaded balance-of-payments data close correctly.
- **Consistency check as a data test:** compounding the twelve published monthly changes and comparing with the published annual rate gives a mean absolute gap of ~0.02 points, i.e. the two series agree up to rounding.

## 5. Build
- Single self-contained HTML (~690 KB): shell + engine + indicator explanations + 53 analyses + snapshot embedded as JSON.
- Reused the visual language already approved in the WHO and World Bank pilots (same CSS system, card/analysis/explanation patterns), adapted for a single-country source: the comparison screen compares periods and indicators instead of countries, and says why.
- Bilingual AR/EN with a configurable default language (localStorage), Arabic RTL, hand-written SVG charts only.
- Every screen, chart, table, control and analysis carries a collapsed «شرح مبسط» / “Plain explanation”.
- Missing periods are gaps in both the line chart and the table, and each screen names them.
- Simulation is arithmetic with the formula printed, measured and projected separated on the chart and in the table, plus the reverse calculation for a target.
- CSV export on every screen; the full snapshot exports from the sources screen.
- Built-in self-test (`?selftest=1`) walks all six screens in both languages, opens every explanation, exercises every control and checks each analysis.

## 6. Checks performed
1. **Self-test in headless Chrome:** 0 JS errors; 6 screens × 2 languages; 53 analyses each rendering a formula and a conclusion; 53 explanation blocks per language; 7 charts; 20 tables.
2. **Independent figure check:** 29 figures across 13 indicators, each recomputed from the raw downloaded file by `verify.py` (its own parsers) and compared with the number the rendered page prints: **29/29 match** (`data/verification.json`).
3. **Visual check:** 12 screenshots (6 screens × AR/EN) inspected. Fixed after inspection: overlapping time-axis ticks (now `YYYY-MM`), a vertical axis that dipped below zero and printed “−0.0”, reversed formula ordering in Arabic (per-line bidi), and the difference between two periods now shown in percentage points rather than % for percentage indicators.
4. **Text check:** every figure in every analysis is computed at render time from the snapshot; conclusions interpolate those computed values, so no conclusion can drift from the data. No causal claim is made anywhere.

## 7. Known limits (stated in the app too)
- The banking-survey series end at June 2023; GDP at current prices ends at FY2021/22.
- Daily exchange rates start on 25 Nov 2014.
- The policy corridor is published only from 2014; the discount rate covers 1991 onwards.
- Monthly figures are the published monthly values; the monthly FX averages are computed from daily quotes and labelled as computed.
- No reserve level, no sub-national data, no bank-by-bank data, no fiscal accounts.
- CBE revises preliminary years (marked `*` in its files); the snapshot keeps them as published on the snapshot date.

## 8. Files
`CBE-Statistics.html`, `README.md`, `LOG.md`, `CODE-GUIDE.md`, `shots/` (12 PNG), `build/` (shell, app_core, ind_ex, app_screens, app_tail, ana/*.js, build.py), `build_snapshot.py`, `data/snapshot.json`, `data/raw/` (the raw CBE files), `data/verification.json`, `verify.py`, and the source zip.

## 9. Next
- Mohamed to open the file and say whether this shape holds for the remaining sources in the hundred.
- Two candidates for the next source that need the same treatment: Ember (energy) and UCDP (conflict), already identified in the pilot log.


## 10. Upgrade to 111 analyses and six simulations (same day, second pass)
Mohamed raised the bar for every project in the Open Data set: at least 100 numbered analyses, more simulations, real findings rather than restatements, and a re-verification. What changed in this pass:

- **Analyses 53 → 111, sections 6 → 7.** The six original sections were kept and extended, and a seventh section on data quality and consistency was added. Each new analysis prints its computed figures, its formula with the real numbers substituted, its assumption, and a conclusion drawn from the data. Fifty-seven analyses are new; none of the original fifty-three was removed or renumbered within its own block (numbers now run 1–18 inflation, 19–36 rates, 37–52 FX, 53–69 money, 70–87 external, 88–103 across indicators, 104–111 data quality).
- **Simulation screen rebuilt around six models**: compound growth of an indicator, purchasing power, the exact Fisher real return, exchange-rate pass-through to prices, the external debt path, and money growth to inflation. Each prints its formula with real numbers, marks every projected row and bar as a projection, and works backwards when a target makes sense (rate needed, depreciation needed, debt growth needed, money growth needed).
- **Real findings the new analyses produced**, for example: the November 2026 uptick (+1.6 points) is food-led (fruit and vegetables 11.1% → 27.8%) while administered prices eased 1.4 points and core rose 1.2 to meet the headline exactly; the pound lost 657.9% nominally since Nov 2014 but only 33.8% in real terms against domestic prices; the corridor has been exactly 100 bp wide with the discount rate fixed 50 bp above the floor for the whole published history; the real policy rate is +5.70 points now against −18.75 at its worst; services now cover 25.8% of the goods deficit against a 39.6% average; the canal's gap below its FY2022/23 peak (4,363.7 mn USD) is larger than the whole current-account deficit.
- **Data problems the new analyses exposed (all stated in the app):**
  1. The current account is not the sum of its published parts; the gap is −21,196.3 mn USD in FY2025/26. The raw workbook names that row: **Income Balance (net) = −21,196.3**, so the snapshot was missing an item, not mis-adding one.
  2. Core and headline print the same number (within 0.1) in 14 of 263 months, including June 2026 and November 2026 — worth a check at the source before it is read as fading pressure.
  3. Liquidity and credit jump 18.3% and 16.2% in November 2016, the float month: revaluation, not growth. Any annual rate spanning it is inflated.
  4. A ratio between a dollar series and a pound series moves 5.5 points (109.4% vs 114.9% for external debt over GDP in 2026) from the exchange-rate convention alone.
  5. Fiscal years are labelled `FY2021/2022` in the GDP file and `FY2021/22` in the balance-of-payments file; without normalising, every annual ratio between the two comes out empty.
  6. The reserves series is the exact negative of the overall balance in all 22 years, so the two cannot confirm each other.
- **Two arithmetic bugs found and fixed while re-verifying:** the fiscal-year exchange-rate average was taken over 24 months instead of July–June (it moved the current-account-to-GDP ratio by 0.2 points), and the real-exchange-rate index did not start at 100 in its base month.
- **Verification rebuilt and widened:** `verify.py` now checks **74 figures** — the original 29 published figures on the series screen plus **45 figures printed inside the analyses**, each recomputed from `data/raw/` by the script's own parsers and compared with what the page prints in headless Chrome. Result: **74/74 match** (`data/verification.json`).
- **Self-test:** 0 JS errors, 111 analyses and 111 explanation blocks per language, all six simulation models exercised in both languages (charts, formulas and tables present), every control clicked.
- **Visual review:** 17 screenshots (6 screens × AR/EN plus five simulation models). Fixed after inspection: a negative bar's value colliding with its month label, an empty note in the latest-month card, and the real-index base.
