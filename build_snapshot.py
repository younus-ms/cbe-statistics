#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Build the CBE Statistics snapshot from the Central Bank of Egypt's own published
files and its statistics history endpoint.

Sources (all fetched 26 Dec 2026):
  A. CBE statistics history endpoint (the site's own "Show Data" form):
     POST https://www.cbe.org.eg/api/statistics/GetHistoricalData
     POST https://www.cbe.org.eg/api/statistics/GetItemsHistoricalData
     - inflation-rates/historical-data          (y/y and m/m, monthly, Jan 2000 - Nov 2026)
     - exchange-rates/historical-data           (daily buy/sell, 25 Nov 2014 - 24 Dec 2026)
     - discount-rates/historical-data           (rate changes, 1991 - 1 Nov 2026)
     - overnight-deposit-and-lending-rate/historical-data (corridor changes, 2014 - 1 Nov 2026)
     - monthly-interest-rates/historical-data   (weighted average bank rates, Jun 2010 - Oct 2026)
  B. CBE time-series Excel files ("All Years") under
     https://www.cbe.org.eg/-/media/project/cbe/listing/time-series/...
     - banking-survey/domestic-liquidity-and-counterpart-assets (monthly, Jul 2004 - Jun 2023)
     - bop/egypts-balance-of-payments (annual, FY2004/05 - FY2025/26)
     - external-debt/external-debt-and-indicators (annual, June 2004 - June 2026)
     - gdp/gdp-by-expenditure-current (annual, FY2001/02 - FY2021/22)

Rule: nothing is interpolated. A period the source does not publish is absent from
the snapshot, and the app names it as a gap.
"""
import json, re, html, os, sys, warnings
import pandas as pd

warnings.filterwarnings("ignore")
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "data", "raw")
OUT = os.path.join(HERE, "data", "snapshot.json")
FETCHED = "2026-12-26"

# ---------------------------------------------------------------- helpers
def num(x):
    """Parse a published cell into a float or None. Never invents a value."""
    if x is None:
        return None
    if isinstance(x, (int, float)):
        if isinstance(x, float) and x != x:  # NaN
            return None
        return float(x)
    s = str(x).strip().replace("\u00a0", " ")
    if s in ("", "-", "--", "nan", "None", "*", "#", "N/A", "n.a."):
        return None
    s = s.replace(",", "").replace("%", "").replace("\u066b", ".")
    # Arabic-Indic digits, in case a sheet stores them
    s = s.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))
    try:
        return float(s)
    except ValueError:
        return None

def parse_html_table(path):
    s = open(path, encoding="utf-8", errors="ignore").read()
    m = re.search(r"<table.*?</table>", s, re.S)
    if not m:
        return [], []
    t = m.group(0)
    ths = [html.unescape(re.sub(r"<[^>]+>", "", x)).strip()
           for x in re.findall(r"<th[^>]*>(.*?)</th>", t, re.S)]
    rows = []
    for r in re.findall(r"<tr[^>]*>(.*?)</tr>", t, re.S)[1:]:
        cells = [html.unescape(re.sub(r"<[^>]+>", "", c)).strip()
                 for c in re.findall(r"<td[^>]*>(.*?)</td>", r, re.S)]
        if cells:
            rows.append(cells)
    return ths, rows

MONTHS = {m: i + 1 for i, m in enumerate(
    ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"])}

def mon_period(s):
    """'Nov 2026' -> '2026-11' ; 'Oct - 2026' -> '2026-10'."""
    m = re.search(r"([A-Za-z]{3})[a-z]*\.?\s*-?\s*(\d{4})", s)
    if not m:
        return None
    mo = MONTHS.get(m.group(1).lower())
    return f"{m.group(2)}-{mo:02d}" if mo else None

def day_date(s):
    """'24/12/2026' -> '2026-12-24' ; '01 Nov 2026' -> '2026-11-01'."""
    m = re.match(r"(\d{2})/(\d{2})/(\d{4})", s.strip())
    if m:
        return f"{m.group(3)}-{m.group(2)}-{m.group(1)}"
    m = re.match(r"(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})", s.strip())
    if m:
        mo = MONTHS.get(m.group(2).lower())
        if mo:
            return f"{m.group(3)}-{mo:02d}-{int(m.group(1)):02d}"
    return None

def monthly_from_events(pairs, first, last):
    """Turn dated rate changes into a month-end 'value in force' series.
    Only months inside [first, last] are produced; no forward filling past the
    last published change."""
    pairs = sorted([p for p in pairs if p[0] and p[1] is not None])
    if not pairs:
        return {}
    out = {}
    ys, ms = int(first[:4]), int(first[5:])
    ye, me = int(last[:4]), int(last[5:])
    while (ys, ms) <= (ye, me):
        per = f"{ys:04d}-{ms:02d}"
        val = None
        for d, v in pairs:
            if d[:7] <= per:
                val = v
            else:
                break
        if val is not None:
            out[per] = round(val, 4)
        ms += 1
        if ms == 13:
            ms = 1
            ys += 1
    return out

# ---------------------------------------------------------------- A. API tables
def api_inflation(path):
    """Returns {code: {period: value}} for the 4 published inflation measures."""
    ths, rows = parse_html_table(path)
    # headers: Date, Headline, Core, Regulated, Fruits & Vegetables
    kinds = []
    for h in ths[1:]:
        low = h.lower()
        if "headline" in low:
            kinds.append("H")
        elif "core" in low:
            kinds.append("C")
        elif "regulated" in low:
            kinds.append("R")
        elif "fruits" in low:
            kinds.append("FV")
        else:
            kinds.append(None)
    freq = "YY" if "y/y" in " ".join(ths).lower() else "MM"
    out = {}
    for r in rows:
        per = mon_period(r[0])
        if not per:
            continue
        for i, k in enumerate(kinds):
            if k is None:
                continue
            v = num(r[i + 1]) if i + 1 < len(r) else None
            if v is None:
                continue
            out.setdefault("INF_" + k + "_" + freq, {})[per] = round(v, 3)
    return out

def api_fx(path, code):
    """Daily buy/sell -> daily mid (stored) and monthly average (computed, labelled)."""
    ths, rows = parse_html_table(path)
    daily, buckets = {}, {}
    for r in rows:
        d = day_date(r[0])
        buy, sell = num(r[2]), num(r[3])
        if not d or buy is None or sell is None:
            continue
        mid = (buy + sell) / 2.0
        daily[d] = round(mid, 4)
        buckets.setdefault(d[:7], []).append(mid)
    monthly = {p: round(sum(v) / len(v), 4) for p, v in buckets.items() if v}
    return code, daily, monthly

def api_overnight(path):
    ths, rows = parse_html_table(path)
    dep, lend = [], []
    for r in rows:
        d = day_date(r[0])
        if not d:
            continue
        dep.append((d, num(r[1])))
        lend.append((d, num(r[2])))
    return {"ODR": dep, "OLR": lend}

def api_discount(path):
    ths, rows = parse_html_table(path)
    return [(day_date(r[0]), num(r[1])) for r in rows if day_date(r[0])]

def api_mir(path):
    """Weighted average bank rates: EGP deposits 1-3m and EGP corporate loans <=1y."""
    ths, rows = parse_html_table(path)
    dep, loan = {}, {}
    for r in rows:
        per = mon_period(r[0])
        if not per:
            continue
        vals = [num(x) for x in r[1:]]
        vals = [v for v in vals if v is not None]
        if not vals:
            continue
        dep[per] = round(vals[0], 3)      # > 1 month <= 3 months
        if len(vals) >= 4:
            loan[per] = round(vals[3], 3)  # <= 1 year (corporate)
    return {"MIR_DEP_13M": dep, "MIR_LOAN_1Y": loan}

# ---------------------------------------------------------------- B. Excel files
LIQ_ROWS = {
    "M2": "Domestic Liquidity",
    "M1": "Money Supply",
    "CUR": "Currency in circulation",
    "NFA": "Net Foreign Assets",
    "DC": "Domestic credit",
    "FXDEP_D": "Foreign currency demand deposits",
    "FXDEP_T": "Foreign currency time",
    "LOCDEP_T": "Local currency time",
}

def liq_monthly(path):
    xl = pd.ExcelFile(path)
    out = {k: {} for k in LIQ_ROWS}
    for sh in xl.sheet_names:
        df = xl.parse(sh, header=None)
        if df.shape[0] < 6:
            continue
        # year labels row and month labels row
        yr_row, mo_row = None, None
        for i in range(min(5, df.shape[0])):
            row = [str(x) for x in df.iloc[i].tolist()]
            if any(re.match(r"^(Jul|Jul\.|July)$", x.strip(), re.I) for x in row):
                mo_row = i
                yr_row = i - 1
                break
        if mo_row is None:
            continue
        years = {}
        cur = None
        for c in range(df.shape[1]):
            v = str(df.iloc[yr_row, c]).strip()
            if re.match(r"^20\d\d", v):
                cur = int(v[:4])
            years[c] = cur
        months = {}
        for c in range(df.shape[1]):
            v = str(df.iloc[mo_row, c]).strip().lower().rstrip(".")
            for k, m in MONTHS.items():
                if v.startswith(k):
                    months[c] = m
        for c in months:
            y = years.get(c)
            if not y:
                continue
            per = f"{y}-{months[c]:02d}"
            for r in range(mo_row + 1, df.shape[0]):
                label = str(df.iloc[r, 0])
                for key, needle in LIQ_ROWS.items():
                    if needle.lower() in label.lower():
                        v = num(df.iloc[r, c])
                        if v is not None:
                            out[key].setdefault(per, round(v, 1))
    return out

BOP_ROWS = {
    "BOP_TRADE": "Trade Balance",
    "BOP_EXPORTS": "Exports",
    "BOP_IMPORTS": "Imports",
    "BOP_SERVICES": "Services Balance",
    "BOP_SUEZ": "Suez Canal dues",
    "BOP_TRAVEL": "Travel",
    "BOP_TRANSFERS": "Transfers",
    "BOP_REMIT": "Workers' Remittances",
    "BOP_CA": "Current Account Balance",
    "BOP_FDI": "Direct Investment In Egypt",
    "BOP_PORTF": "Portfolio Investment in Egypt",
    "BOP_OTHERINV": "Other Investment (net)",
    "BOP_ERRORS": "Net Errors & Omissions",
    "BOP_OVERALL": "Overall Balance",
    "BOP_RESCHG": "Change in CBE",
}

def bop_annual(path):
    xl = pd.ExcelFile(path)
    out = {k: {} for k in BOP_ROWS}
    for sh in xl.sheet_names:
        df = xl.parse(sh, header=None)
        hdr = None
        for i in range(min(6, df.shape[0])):
            row = [str(x) for x in df.iloc[i].tolist()]
            if sum(1 for x in row if re.match(r"^20\d\d/\d\d", x.strip())) >= 2:
                hdr = i
                break
        if hdr is None:
            continue
        cols = {}
        for c in range(df.shape[1]):
            v = str(df.iloc[hdr, c]).strip()
            m = re.match(r"^(20\d\d)/(\d\d)", v)
            if m:
                cols[c] = f"FY{m.group(1)}/{m.group(2)}"
        for r in range(hdr + 1, df.shape[0]):
            label = str(df.iloc[r, 1])
            for key, needle in BOP_ROWS.items():
                if needle.lower() in label.lower():
                    for c, per in cols.items():
                        v = num(df.iloc[r, c])
                        if v is not None:
                            out[key].setdefault(per, round(v, 1))
    return out

def extdebt_annual(path):
    xl = pd.ExcelFile(path)
    df = xl.parse(xl.sheet_names[0], header=None)
    hdr = None
    for i in range(min(8, df.shape[0])):
        row = [str(x) for x in df.iloc[i].tolist()]
        if sum(1 for x in row if re.match(r"^20\d\d", x.strip())) >= 5:
            hdr = i
            break
    cols = {}
    for c in range(df.shape[1]):
        v = str(df.iloc[hdr, c]).strip()
        m = re.match(r"^(20\d\d)", v)
        if m:
            cols[c] = m.group(1)
    out = {"EXTDEBT": {}, "DEBTSERV": {}, "DEBT_INT": {}, "DEBT_PRIN": {}}
    want = [("EXTDEBT", "Total External Debt"),
            ("DEBTSERV", "Total Debt Service"),
            ("DEBT_INT", "Interest (paid)"),
            ("DEBT_PRIN", "Principal (repaid)")]
    for r in range(hdr + 1, df.shape[0]):
        label = str(df.iloc[r, 1])
        for key, needle in want:
            if needle.lower() in label.lower():
                for c, per in cols.items():
                    v = num(df.iloc[r, c])
                    if v is not None:
                        out[key].setdefault(per, round(v, 1))
    return out

def gdp_annual(path):
    xl = pd.ExcelFile(path)
    df = xl.parse(xl.sheet_names[0], header=None)
    hdr = None
    for i in range(min(8, df.shape[0])):
        row = [str(x) for x in df.iloc[i].tolist()]
        if sum(1 for x in row if re.match(r"^20\d\d/\d{4}", x.strip())) >= 5:
            hdr = i
            break
    cols = {}
    for c in range(df.shape[1]):
        v = str(df.iloc[hdr, c]).strip()
        m = re.match(r"^(20\d\d)/(\d{4})", v)
        if m:
            cols[c] = f"FY{m.group(1)}/{m.group(2)}"
    out = {}
    for r in range(hdr + 1, df.shape[0]):
        if "gdp at market prices" in str(df.iloc[r, 0]).lower():
            for c, per in cols.items():
                v = num(df.iloc[r, c])
                if v is not None:
                    out[per] = round(v, 1)
            break
    return {"GDP_MP": out}

# ---------------------------------------------------------------- metadata
IND = [
 # code, ar, en, unit_ar, unit_en, freq, decimals, source, note_ar, note_en
 ("INF_H_YY","التضخم العام (سنوي)","Headline inflation (y/y)","%","%","M",1,"api:inflation-rates","المعدل السنوي لتغير الرقم القياسي العام لأسعار المستهلكين في المناطق الحضرية.","Year-on-year change in the headline urban consumer price index."),
 ("INF_C_YY","التضخم الأساسي (سنوي)","Core inflation (y/y)","%","%","M",1,"api:inflation-rates","التضخم بعد استبعاد السلع المُسعَّرة إدارياً والفواكه والخضروات.","Inflation excluding administratively priced items and fruits & vegetables."),
 ("INF_H_MM","التضخم العام (شهري)","Headline inflation (m/m)","%","%","M",1,"api:inflation-rates","تغير الرقم القياسي العام من شهر لشهر.","Month-on-month change in the headline index."),
 ("INF_C_MM","التضخم الأساسي (شهري)","Core inflation (m/m)","%","%","M",1,"api:inflation-rates","تغير المؤشر الأساسي من شهر لشهر.","Month-on-month change in the core index."),
 ("INF_R_YY","التضخم المُسعَّر إدارياً (سنوي)","Regulated items inflation (y/y)","%","%","M",1,"api:inflation-rates","السلع والخدمات التي تحدد الحكومة أسعارها.","Prices set administratively by the government."),
 ("INF_FV_YY","تضخم الفواكه والخضروات (سنوي)","Fruits & vegetables inflation (y/y)","%","%","M",1,"api:inflation-rates","أكثر بند متقلب في سلة الغذاء.","The most volatile food component."),
 ("FX_USD","سعر الدولار بالجنيه (متوسط شهري)","US dollar in EGP (monthly average)","جنيه/دولار","EGP per USD","M",2,"api:exchange-rates","متوسط محسوب من متوسطي البيع والشراء اليوميين المعلنين.","Computed as the mean of daily buy/sell mid-rates published by CBE."),
 ("FX_EUR","سعر اليورو بالجنيه (متوسط شهري)","Euro in EGP (monthly average)","جنيه/يورو","EGP per EUR","M",2,"api:exchange-rates","متوسط محسوب من متوسطي البيع والشراء اليوميين.","Computed from daily buy/sell mid-rates."),
 ("FX_GBP","سعر الجنيه الإسترليني بالجنيه (متوسط شهري)","Pound sterling in EGP (monthly average)","جنيه/إسترليني","EGP per GBP","M",2,"api:exchange-rates","متوسط محسوب من متوسطي البيع والشراء اليوميين.","Computed from daily buy/sell mid-rates."),
 ("FX_SAR","سعر الريال السعودي بالجنيه (متوسط شهري)","Saudi riyal in EGP (monthly average)","جنيه/ريال","EGP per SAR","M",4,"api:exchange-rates","متوسط محسوب من متوسطي البيع والشراء اليوميين.","Computed from daily buy/sell mid-rates."),
 ("ODR","سعر العائد على الودائع لليلة واحدة","Overnight deposit rate (corridor floor)","%","%","M",2,"api:overnight","الحد الأدنى لممر أسعار البنك المركزي، يُعلن في قرارات لجنة السياسة النقدية.","The floor of CBE's policy corridor, set by the Monetary Policy Committee."),
 ("OLR","سعر العائد على الإقراض لليلة واحدة","Overnight lending rate (corridor ceiling)","%","%","M",2,"api:overnight","الحد الأعلى لممر أسعار البنك المركزي.","The ceiling of CBE's policy corridor."),
 ("DISC","سعر إعادة الخصم","Discount rate","%","%","M",2,"api:discount","سعر مرجعي يُستخدم عند خصم أذون الخزانة.","Reference rate used when CBE discounts Treasury bills."),
 ("MIR_DEP_13M","متوسط عائد الودائع بالجنيه (1–3 شهور)","Weighted average EGP deposit rate (1–3 months)","%","%","M",2,"api:monthly-interest-rates","متوسط مرجح لودائع 23 بنكاً تمثل أكثر من 80% من ودائع الجهاز المصرفي.","Weighted average for 23 banks holding over 80% of banking-sector deposits."),
 ("MIR_LOAN_1Y","متوسط عائد القروض بالجنيه (حتى سنة، شركات)","Weighted average EGP corporate loan rate (≤1 year)","%","%","M",2,"api:monthly-interest-rates","متوسط مرجح لأسعار إقراض الشركات.","Weighted average corporate lending rate."),
 ("M2","السيولة المحلية (M2)","Domestic liquidity (M2)","مليون جنيه","EGP mn","M",0,"xls:banking-survey","السيولة المحلية = المعروض النقدي (M1) + أشباه النقود.","Domestic liquidity = M1 + quasi-money."),
 ("M1","المعروض النقدي (M1)","Money supply (M1)","مليون جنيه","EGP mn","M",0,"xls:banking-survey","النقد المتداول خارج الجهاز المصرفي + الودائع الجارية بالجنيه.","Currency outside banks + local-currency demand deposits."),
 ("CUR","النقد المتداول خارج الجهاز المصرفي","Currency in circulation outside banks","مليون جنيه","EGP mn","M",0,"xls:banking-survey","الأوراق النقدية والعملات المعدنية خارج خزائن البنوك.","Notes and coins outside bank vaults."),
 ("NFA","صافي الأصول الأجنبية للجهاز المصرفي","Net foreign assets of the banking system","مليون جنيه","EGP mn","M",0,"xls:banking-survey","الأصول الأجنبية ناقص الالتزامات الأجنبية، بالجنيه.","Foreign assets minus foreign liabilities, in EGP."),
 ("DC","الائتمان المحلي","Domestic credit","مليون جنيه","EGP mn","M",0,"xls:banking-survey","صافي الائتمان الممنوح للحكومة وللقطاع الخاص.","Net credit to government and to the private sector."),
 ("FXDEP","الودائع بالعملات الأجنبية","Foreign-currency deposits","مليون جنيه","EGP mn","M",0,"xls:banking-survey","مجموع الودائع الجارية والآجلة بالعملات الأجنبية (بمعادل الجنيه).","Demand plus time deposits in foreign currency, EGP equivalent."),
 ("LOCDEP","الودائع الآجلة بالجنيه","Local-currency time & savings deposits","مليون جنيه","EGP mn","M",0,"xls:banking-survey","الودائع غير الجارية بالجنيه.","Local-currency time and savings deposits."),
 ("BOP_CA","حساب المعاملات الجارية","Current account balance","مليون دولار","USD mn","A",0,"xls:bop","صادرات + خدمات + دخل + تحويلات ناقص واردات.","Exports + services + income + transfers minus imports."),
 ("BOP_TRADE","الميزان التجاري","Trade balance","مليون دولار","USD mn","A",0,"xls:bop","الصادرات السلعية ناقص الواردات السلعية.","Goods exports minus goods imports."),
 ("BOP_EXPORTS","الصادرات السلعية","Goods exports","مليون دولار","USD mn","A",0,"xls:bop","حسب بيانات البنك المركزي في ميزان المدفوعات.","As recorded in the CBE balance of payments."),
 ("BOP_IMPORTS","الواردات السلعية","Goods imports","مليون دولار","USD mn","A",0,"xls:bop","بالقيمة السلبية كما ينشرها البنك المركزي.","Recorded as a negative value by CBE."),
 ("BOP_SERVICES","صافي ميزان الخدمات","Services balance (net)","مليون دولار","USD mn","A",0,"xls:bop","النقل (منه قناة السويس) + السفر + متحصلات حكومية وأخرى ناقص المدفوعات.","Transport (incl. Suez Canal) + travel + government and other receipts minus payments."),
 ("BOP_SUEZ","رسوم المرور في قناة السويس","Suez Canal dues","مليون دولار","USD mn","A",0,"xls:bop","متحصلات عبور القناة داخل بند النقل.","Canal transit receipts inside the transport item."),
 ("BOP_TRAVEL","متحصلات السفر (السياحة)","Travel receipts (tourism)","مليون دولار","USD mn","A",0,"xls:bop","متحصلات بند السفر في الخدمات.","Travel receipts within services."),
 ("BOP_REMIT","تحويلات العاملين بالخارج","Workers' remittances","مليون دولار","USD mn","A",0,"xls:bop","التحويلات الخاصة من المصريين بالخارج.","Private transfers from Egyptians working abroad."),
 ("BOP_FDI","صافي الاستثمار الأجنبي المباشر في مصر","Foreign direct investment in Egypt (net)","مليون دولار","USD mn","A",0,"xls:bop","صافي تدفقات الاستثمار المباشر إلى مصر.","Net direct investment inflows into Egypt."),
 ("BOP_PORTF","صافي استثمارات المحافظ في مصر","Portfolio investment in Egypt (net)","مليون دولار","USD mn","A",0,"xls:bop","تدفقات الأوراق المالية (منها السندات) إلى مصر.","Portfolio (including bond) flows into Egypt."),
 ("BOP_OVERALL","الميزان الكلي","Overall balance","مليون دولار","USD mn","A",0,"xls:bop","حصيلة المعاملات الجارية والرأسمالية والمالية وصافي السهو والخطأ.","Current plus capital and financial account plus net errors and omissions."),
 ("BOP_RESCHG","التغير في الأصول الاحتياطية للبنك المركزي","Change in CBE reserve assets","مليون دولار","USD mn","A",0,"xls:bop","بالزيادة سالباً كما ينشرها البنك المركزي؛ ليس مستوى الاحتياطي.","Increase shown as negative by CBE; this is a change, not the reserve level."),
 ("EXTDEBT","إجمالي الدين الخارجي","Gross external debt","مليون دولار","USD mn","A",0,"xls:external-debt","رصيد آخر يونيو من كل سنة.","Stock at end-June of each year."),
 ("DEBTSERV","إجمالي أعباء خدمة الدين الخارجي","Total external debt service","مليون دولار","USD mn","A",0,"xls:external-debt","الفوائد + الأقساط المسددة خلال السنة المنتهية في يونيو.","Interest plus principal repaid during the year ending June."),
 ("DEBT_INT","الفوائد المدفوعة على الدين الخارجي","Interest paid on external debt","مليون دولار","USD mn","A",0,"xls:external-debt","جزء من خدمة الدين.","Part of debt service."),
 ("GDP_MP","الناتج المحلي الإجمالي بأسعار السوق (جاري)","GDP at market prices (current)","مليار جنيه","EGP bn","A",1,"xls:gdp","من بيانات وزارة التخطيط المنشورة في ملف البنك المركزي.","From Ministry of Planning data as published in CBE's file."),
]

def series_stats(s):
    per = sorted(s.keys())
    if not per:
        return None
    annual = all(len(p) == 4 for p in per)
    missing = []
    if annual:
        ys = [int(p) for p in per]
        missing = [str(y) for y in range(ys[0], ys[-1] + 1) if y not in ys]
    return {"first": per[0], "last": per[-1], "count": len(per), "annual": annual,
            "missing": missing}

def main():
    series, fx_daily, events = {}, {}, {}

    inf_yy = api_inflation(os.path.join(RAW, "api_inf_yy.html"))
    inf_mm = api_inflation(os.path.join(RAW, "api_inf_mm.html"))
    series.update(inf_yy)
    series.update(inf_mm)

    for cur, code in [("usd", "FX_USD"), ("eur", "FX_EUR"), ("gbp", "FX_GBP"), ("sar", "FX_SAR")]:
        c, daily, monthly = api_fx(os.path.join(RAW, f"api_fx_{cur}.html"), code)
        series[c] = monthly
        fx_daily[cur.upper()] = daily

    ov = api_overnight(os.path.join(RAW, "api_overnight.html"))
    events["ODR"] = [[d, v] for d, v in ov["ODR"] if v is not None]
    events["OLR"] = [[d, v] for d, v in ov["OLR"] if v is not None]
    series["ODR"] = monthly_from_events(events["ODR"], "2014-07", "2026-12")
    series["OLR"] = monthly_from_events(events["OLR"], "2014-07", "2026-12")

    disc = api_discount(os.path.join(RAW, "api_discount.html"))
    events["DISC"] = [[d, v] for d, v in disc if v is not None]
    series["DISC"] = monthly_from_events(events["DISC"], "2000-01", "2026-12")

    mir = api_mir(os.path.join(RAW, "api_mir.html"))
    series.update(mir)

    liq = liq_monthly(os.path.join(RAW, "liq_monthly.xlsx"))
    for k in ["M2", "M1", "CUR", "NFA", "DC"]:
        series[k] = liq[k]
    series["FXDEP"] = {p: round(liq["FXDEP_D"].get(p, 0) + liq["FXDEP_T"].get(p, 0), 1)
                       for p in liq["FXDEP_D"] if p in liq["FXDEP_T"]}
    series["LOCDEP"] = liq["LOCDEP_T"]

    bop = bop_annual(os.path.join(RAW, "bop_annual.xlsx"))
    series.update(bop)
    series.update(extdebt_annual(os.path.join(RAW, "extdebt_annual.xlsx")))
    series.update(gdp_annual(os.path.join(RAW, "gdp_exp_current.xlsx")))

    inds, stats = [], {}
    for (code, ar, en, ua, ue, freq, dec, src, na, ne) in IND:
        s = series.get(code, {})
        st = series_stats(s)
        if st is None:
            print("!! EMPTY SERIES", code)
            continue
        stats[code] = st
        inds.append({"code": code, "ar": ar, "en": en, "unit_ar": ua, "unit_en": ue,
                     "freq": freq, "dec": dec, "src": src, "note_ar": na, "note_en": ne})

    meta = {
        "title_ar": "البنك المركزي المصري — الإحصاءات",
        "title_en": "Central Bank of Egypt — Statistics",
        "sub_ar": "تطبيق تحليل ومحاكاة من إحصاءات البنك المركزي المصري — ملف HTML واحد يعمل بدون إنترنت",
        "sub_en": "Analysis and simulation from Central Bank of Egypt statistics — one offline HTML file",
        "publisher_ar": "البنك المركزي المصري",
        "publisher_en": "Central Bank of Egypt",
        "country": "EG",
        "country_ar": "مصر",
        "country_en": "Egypt",
        "source_url": "https://www.cbe.org.eg/en/economic-research/statistics",
        "fetched": FETCHED,
        "licence_ar": "لا يوجد ترخيص مفتوح معلن على موقع البنك المركزي المصري. الموقع يعلن في كل صفحة «جميع الحقوق محفوظة» (© All rights reserved 2026 - Central Bank of Egypt)، ولا توجد إشارة إلى رخصة مفتوحة أو إلى سماح بالاستخدام التجاري. الأرقام منشورة للاطلاع العام، والاستخدام التجاري يحتاج موافقة كتابية من البنك المركزي.",
        "licence_en": "No open licence is declared on the Central Bank of Egypt website. Every page states \"© All rights reserved 2026 - Central Bank of Egypt\" and no open licence or commercial-use permission is offered. The figures are published for public information; commercial reuse requires CBE's written permission.",
        "licence_short_ar": "حقوق محفوظة — لا رخصة مفتوحة معلنة",
        "licence_short_en": "All rights reserved — no open licence declared",
        "paths": [
            {"what": "بيانات التضخم التاريخية (سنوي وشهري)",
             "url": "https://www.cbe.org.eg/api/statistics/GetItemsHistoricalData",
             "page": "https://www.cbe.org.eg/en/economic-research/statistics/inflation-rates/historical-data",
             "params": "FromDateRaw=01/01/1990 · ToDateRaw=26/12/2026 · yy وmm",
             "date": FETCHED},
            {"what": "أسعار الصرف التاريخية (يومي، شراء/بيع)",
             "url": "https://www.cbe.org.eg/api/statistics/GetHistoricalData",
             "page": "https://www.cbe.org.eg/en/economic-research/statistics/exchange-rates/historical-data",
             "params": "FromDateRaw=01/01/1990 · ToDateRaw=26/12/2026 · USD, EUR, GBP, SAR",
             "date": FETCHED},
            {"what": "سعر إعادة الخصم",
             "url": "https://www.cbe.org.eg/api/statistics/GetHistoricalData",
             "page": "https://www.cbe.org.eg/en/economic-research/statistics/discount-rates/historical-data",
             "params": "FromDateRaw=01/01/1990 · ToDateRaw=26/12/2026", "date": FETCHED},
            {"what": "ممر أسعار الفائدة لليلة واحدة",
             "url": "https://www.cbe.org.eg/api/statistics/GetItemsHistoricalData",
             "page": "https://www.cbe.org.eg/en/economic-research/statistics/overnight-deposit-and-lending-rate/historical-data",
             "params": "FromDateRaw=01/01/1990 · ToDateRaw=26/12/2026", "date": FETCHED},
            {"what": "المتوسط المرجح لأسعار الفائدة الشهرية",
             "url": "https://www.cbe.org.eg/api/statistics/GetHistoricalData",
             "page": "https://www.cbe.org.eg/en/economic-research/statistics/monthly-interest-rates/historical-data",
             "params": "FromDateRaw=01/01/2004 · ToDateRaw=26/12/2026", "date": FETCHED},
            {"what": "ملف Excel — السيولة المحلية والأصول المقابلة (شهري)",
             "url": "https://www.cbe.org.eg/-/media/project/cbe/listing/time-series/banking-survey/domestic-liquidity-and-counterpart-assets/domestic-liquidity-and-counterpart-assets-monthly-june-2023.xlsx",
             "page": "https://www.cbe.org.eg/en/economic-research/time-series/downloadlist?category=F9F37F0E98A54C3684790C4037AA4BE3",
             "date": FETCHED},
            {"what": "ملف Excel — ميزان المدفوعات (سنوي)",
             "url": "https://www.cbe.org.eg/-/media/project/cbe/listing/time-series/bop/egypts-balance-of-payments/bop-annual___.xlsx",
             "page": "https://www.cbe.org.eg/en/economic-research/time-series/downloadlist?category=232131B16F15454BB1E1933B2BFEB041",
             "date": FETCHED},
            {"what": "ملف Excel — الدين الخارجي ومؤشراته (سنوي)",
             "url": "https://www.cbe.org.eg/-/media/project/cbe/listing/time-series/external-debt/external-debt-and-indicators/external_debt_annual-2026.xlsx",
             "page": "https://www.cbe.org.eg/en/economic-research/time-series/downloadlist?category=2596CC0C64D5474C865C49E48A24D483",
             "date": FETCHED},
            {"what": "ملف Excel — الناتج المحلي الإجمالي بالإنفاق (أسعار جارية، سنوي)",
             "url": "https://www.cbe.org.eg/-/media/project/cbe/listing/time-series/gdp/gdp-by-expenditure-current/gdp_expenditure_current-prices_annual_.xlsx",
             "page": "https://www.cbe.org.eg/en/economic-research/time-series/downloadlist?category=DEF6421CA1354B128A1113D7A5BBFC66",
             "date": FETCHED},
        ],
        "indicators": inds,
        "stats": stats,
    }
    snap = {"meta": meta, "series": series, "fx_daily": fx_daily, "events": events}
    json.dump(snap, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("wrote", OUT, os.path.getsize(OUT), "bytes")
    for i in inds:
        s = series[i["code"]]
        per = sorted(s)
        print(f"{i['code']:14s} {i['freq']} n={len(per):4d} {per[0]}..{per[-1]}  first={s[per[0]]} last={s[per[-1]]}")

if __name__ == "__main__":
    main()
