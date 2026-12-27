#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Independent verification of the CBE Statistics app.

Two independent things happen here, and neither shares code with the app:

 1. Figures are recomputed from the raw downloaded files in data/raw/ with this
    script's own parsers (it does not import build_snapshot.py).
 2. Those figures are compared with what the rendered page prints in a real
    browser: the app loads in headless Chrome, the series screen is rendered for
    each indicator, and every rendered value carries a data-fig="CODE|PERIOD|VALUE"
    attribute that this script reads back from the DOM.

Run:  python3 verify.py
Writes: data/verification.json  and prints a table.
"""
import json, os, re, subprocess, sys, html, tempfile, shutil, math
import pandas as pd

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "data", "raw")
APP = os.path.join(HERE, "app", "CBE-Statistics.html")
OUT = os.path.join(HERE, "data", "verification.json")
CHROME = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser")

MON = {m: i + 1 for i, m in enumerate(["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"])}

def num(x):
    if x is None:
        return None
    if isinstance(x, float) and x != x:
        return None
    s = str(x).strip().replace(",", "").replace("%", "").replace("\u00a0", " ")
    s = s.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789"))
    if s in ("", "-", "--", "nan", "None"):
        return None
    try:
        return float(s)
    except ValueError:
        return None

def table_rows(path):
    """This script's own table reader (regex based, no shared helper)."""
    txt = open(path, encoding="utf-8", errors="ignore").read()
    body = re.search(r"<table.*?</table>", txt, re.S)
    if not body:
        return [], []
    body = body.group(0)
    head = [html.unescape(re.sub("<[^>]+>", "", h)).strip() for h in re.findall(r"<th[^>]*>(.*?)</th>", body, re.S)]
    out = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", body, re.S)[1:]:
        cells = [html.unescape(re.sub("<[^>]+>", "", c)).strip() for c in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)]
        if cells:
            out.append(cells)
    return head, out

def period_from_month(s):
    m = re.search(r"([A-Za-z]{3})[a-z]*\.?\s*-?\s*(\d{4})", s)
    if not m:
        return None
    mo = MON.get(m.group(1).lower())
    return f"{m.group(2)}-{mo:02d}" if mo else None

def day_from(s):
    m = re.match(r"(\d{2})/(\d{2})/(\d{4})", s.strip())
    if m:
        return f"{m.group(3)}-{m.group(2)}-{m.group(1)}"
    m = re.match(r"(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})", s.strip())
    if m and MON.get(m.group(2).lower()):
        return f"{m.group(3)}-{MON[m.group(2).lower()]:02d}-{int(m.group(1)):02d}"
    return None

# ---------------------------------------------------------------- recomputation
def expected():
    exp = []

    # inflation (y/y): column 1 headline, 2 core, 3 regulated, 4 fruits & veg
    head, rows = table_rows(os.path.join(RAW, "api_inf_yy.html"))
    by_period = {period_from_month(r[0]): r for r in rows if period_from_month(r[0])}
    for per, idx, code in [("2026-11", 1, "INF_H_YY"), ("2026-11", 2, "INF_C_YY"),
                           ("2026-11", 3, "INF_R_YY"), ("2026-11", 4, "INF_FV_YY"),
                           ("2023-09", 1, "INF_H_YY"), ("2021-06", 1, "INF_H_YY")]:
        v = num(by_period[per][idx])
        exp.append({"code": code, "period": per, "expected": v, "how": "inflation table row " + per})

    # inflation (m/m)
    head, rows = table_rows(os.path.join(RAW, "api_inf_mm.html"))
    by_period = {period_from_month(r[0]): r for r in rows if period_from_month(r[0])}
    for per, idx, code in [("2026-11", 1, "INF_H_MM"), ("2026-11", 2, "INF_C_MM"), ("2026-10", 1, "INF_H_MM")]:
        exp.append({"code": code, "period": per, "expected": num(by_period[per][idx]), "how": "m/m table row " + per})

    # policy rates
    head, rows = table_rows(os.path.join(RAW, "api_overnight.html"))
    last = rows[0]
    exp.append({"code": "ODR", "period": "2026-11", "expected": num(last[1]), "how": "overnight table first row"})
    exp.append({"code": "OLR", "period": "2026-11", "expected": num(last[2]), "how": "overnight table first row"})
    head, rows = table_rows(os.path.join(RAW, "api_discount.html"))
    exp.append({"code": "DISC", "period": "2026-11", "expected": num(rows[-1][1]), "how": "discount table last row"})

    # monthly weighted rates
    head, rows = table_rows(os.path.join(RAW, "api_mir.html"))
    r0 = rows[0]
    vals = [num(x) for x in r0[1:]]
    vals = [v for v in vals if v is not None]
    exp.append({"code": "MIR_DEP_13M", "period": "2026-10", "expected": vals[0], "how": "monthly rates first row, first value"})
    exp.append({"code": "MIR_LOAN_1Y", "period": "2026-10", "expected": vals[-1], "how": "monthly rates first row, last value"})

    # exchange rate: monthly average recomputed from the daily table
    head, rows = table_rows(os.path.join(RAW, "api_fx_usd.html"))
    buckets = {}
    for r in rows:
        d = day_from(r[0])
        buy, sell = num(r[2]), num(r[3])
        if d and buy is not None and sell is not None:
            buckets.setdefault(d[:7], []).append((buy + sell) / 2)
    for per in ("2026-12", "2025-06", "2016-11"):
        vals = buckets[per]
        exp.append({"code": "FX_USD", "period": per,
                    "expected": round(sum(vals) / len(vals), 2),
                    "how": f"mean of {len(vals)} daily mid-rates in {per}"})

    # banking survey (monthly file, last sheet = FY2022/2023)
    xl = pd.ExcelFile(os.path.join(RAW, "liq_monthly.xlsx"))
    sheet = xl.sheet_names[-1]
    df = xl.parse(sheet, header=None)
    # locate the row holding "Jun." and the year row above it
    mo_row = next(i for i in range(df.shape[0])
                  if any(str(x).strip().lower().startswith("jun") for x in df.iloc[i].tolist()))
    col_jun = max(c for c in range(df.shape[1])
                  if str(df.iloc[mo_row, c]).strip().lower().startswith("jun"))
    want = {"M2": "Domestic Liquidity", "M1": "Money Supply", "CUR": "Currency in circulation",
            "NFA": "Net Foreign Assets", "DC": "Domestic credit"}
    for code, label in want.items():
        row = next(i for i in range(mo_row + 1, df.shape[0]) if label.lower() in str(df.iloc[i, 0]).lower())
        exp.append({"code": code, "period": "2023-06", "expected": round(num(df.iloc[row, col_jun]), 1),
                    "how": f"{sheet} sheet, column {col_jun} (Jun), row '{label}'"})

    # balance of payments (annual, third sheet holds FY2024/25 and FY2025/26)
    xl = pd.ExcelFile(os.path.join(RAW, "bop_annual.xlsx"))
    sh = xl.sheet_names[-1]
    df = xl.parse(sh, header=None)
    hdr = next(i for i in range(df.shape[0]) if str(df.iloc[i, 2]).strip().startswith("20"))
    label_col = 1
    col = 2  # FY2024/25 on the third sheet; FY2025/26 is the next column
    for code, label, c in [("BOP_CA", "Current Account Balance", 3),
                           ("BOP_REMIT", "Workers' Remittances", 3),
                           ("BOP_SUEZ", "Suez Canal dues", 3),
                           ("BOP_TRADE", "Trade Balance", 3)]:
        row = next(i for i in range(hdr + 1, df.shape[0]) if label.lower() in str(df.iloc[i, label_col]).lower())
        exp.append({"code": code, "period": "FY2025/26", "expected": round(num(df.iloc[row, c]), 1),
                    "how": f"bop sheet '{sh}', row '{label}', column {c}"})

    # external debt (annual file, last column = 2026*)
    df = pd.read_excel(os.path.join(RAW, "extdebt_annual.xlsx"), header=None)
    hdr = next(i for i in range(df.shape[0]) if sum(1 for x in df.iloc[i].tolist() if re.match(r"^20\d\d", str(x).strip())) >= 5)
    last_col = max(c for c in range(df.shape[1]) if re.match(r"^20\d\d", str(df.iloc[hdr, c]).strip()))
    for code, label in [("EXTDEBT", "Total External Debt"), ("DEBTSERV", "Total Debt Service")]:
        row = next(i for i in range(hdr + 1, df.shape[0]) if label.lower() in str(df.iloc[i, 1]).lower())
        exp.append({"code": code, "period": "2026", "expected": round(num(df.iloc[row, last_col]), 1),
                    "how": f"external debt sheet, row '{label}', column {last_col}"})

    # GDP at market prices (expenditure file)
    df = pd.read_excel(os.path.join(RAW, "gdp_exp_current.xlsx"), header=None)
    hdr = next(i for i in range(df.shape[0]) if sum(1 for x in df.iloc[i].tolist() if re.match(r"^20\d\d/\d{4}", str(x).strip())) >= 5)
    row = next(i for i in range(hdr + 1, df.shape[0]) if "gdp at market prices" in str(df.iloc[i, 0]).lower())
    cols = {c: str(df.iloc[hdr, c]).strip() for c in range(df.shape[1])}
    col = next(c for c, v in cols.items() if v.startswith("2021/2022"))
    exp.append({"code": "GDP_MP", "period": "FY2021/2022", "expected": round(num(df.iloc[row, col]), 1),
                "how": "gdp expenditure sheet, row 'GDP at Market Prices', column 2021/2022"})

    return [e for e in exp if e["expected"] is not None]

# ---------------------------------------------------------------- rendered page
def rendered(code):
    """Load the app in headless Chrome on the series screen for one indicator and
    read back every data-fig attribute the page printed."""
    if not CHROME:
        return None
    url = "file://" + APP + "?lang=en#series/" + code
    tmp = tempfile.mkdtemp()
    prof = os.path.join(tmp, "p")
    try:
        out = subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
                              "--user-data-dir=" + prof, "--virtual-time-budget=6000",
                              "--dump-dom", url], capture_output=True, text=True, timeout=120).stdout
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    found = {}
    for m in re.finditer(r'data-fig="([A-Z0-9_]+)\|([^|"]+)\|([^"]+)"', out):
        found[(m.group(1), m.group(2))] = m.group(3)
    return found

# ============================================================================
# Second block: figures printed inside the numbered analyses.
# Every one is recomputed here from the raw downloaded files with this
# script's own readers, then compared with the value the analyses screen
# prints in headless Chrome (the data-fig attribute on each figure).
# ============================================================================

def inf_yy():
    head, rows = table_rows(os.path.join(RAW, "api_inf_yy.html"))
    out = {}
    for r in rows:
        p = period_from_month(r[0])
        if p:
            out[p] = {"head": num(r[1]), "core": num(r[2]), "reg": num(r[3]), "fv": num(r[4])}
    return out


def inf_mm():
    head, rows = table_rows(os.path.join(RAW, "api_inf_mm.html"))
    out = {}
    for r in rows:
        p = period_from_month(r[0])
        if p:
            out[p] = {"head": num(r[1]), "core": num(r[2])}
    return out


def monthly_from_changes(pairs):
    """Carry each decision value forward across the months it governs."""
    pairs = sorted([p for p in pairs if p[0] and p[1] is not None])
    out = {}
    if not pairs:
        return out
    start, end = pairs[0][0][:7], pairs[-1][0][:7]
    i, cur = 0, pairs[0][1]
    y, m = int(start[:4]), int(start[5:7])
    while True:
        per = "%04d-%02d" % (y, m)
        while i < len(pairs) and pairs[i][0][:7] <= per:
            cur = pairs[i][1]
            i += 1
        out[per] = cur
        if per == end:
            break
        m += 1
        if m > 12:
            m, y = 1, y + 1
    return out


def overnight():
    head, rows = table_rows(os.path.join(RAW, "api_overnight.html"))
    ch = []
    for r in rows:
        d = day_from(r[0])
        if d:
            ch.append((d, num(r[1]), num(r[2])))
    ch.sort()
    return (monthly_from_changes([(d, a) for d, a, b in ch]),
            monthly_from_changes([(d, b) for d, a, b in ch]))


def discount_rate():
    head, rows = table_rows(os.path.join(RAW, "api_discount.html"))
    ch = [(day_from(r[0]), num(r[1])) for r in rows if day_from(r[0])]
    ch.sort()
    return monthly_from_changes(ch)


def mir_rates():
    head, rows = table_rows(os.path.join(RAW, "api_mir.html"))
    out = {}
    for r in rows:
        p = period_from_month(r[0])
        if not p:
            continue
        vals = [num(x) for x in r[1:]]
        vals = [v for v in vals if v is not None]
        if vals:
            out[p] = (vals[0], vals[-1])
    return out


def fx_month(fname):
    head, rows = table_rows(os.path.join(RAW, fname))
    buckets = {}
    for r in rows:
        d = day_from(r[0])
        buy, sell = num(r[2]), num(r[3])
        if d and buy is not None and sell is not None:
            buckets.setdefault(d[:7], []).append((buy + sell) / 2)
    return {k: sum(v) / len(v) for k, v in buckets.items()}


def banking_sheet(sheet_offset, month_prefix):
    """Read one monthly column out of the banking-survey workbook (its own reader)."""
    xl = pd.ExcelFile(os.path.join(RAW, "liq_monthly.xlsx"))
    sh = xl.sheet_names[len(xl.sheet_names) - 1 - sheet_offset]
    df = xl.parse(sh, header=None)
    mo_row = next(i for i in range(df.shape[0])
                  if any(str(x).strip().lower().startswith(month_prefix) for x in df.iloc[i].tolist()))
    cols = [c for c in range(df.shape[1]) if str(df.iloc[mo_row, c]).strip().lower().startswith(month_prefix)]
    col = max(cols)
    out = {}
    for i in range(mo_row + 1, df.shape[0]):
        lab = str(df.iloc[i, 0]).strip().lower()
        if lab and lab != "nan":
            out.setdefault(lab, num(df.iloc[i, col]))
    return out


def pick(d, *subs):
    for k, v in d.items():
        if all(s.lower() in k for s in subs):
            return v
    return None


def bop_fy():
    xl = pd.ExcelFile(os.path.join(RAW, "bop_annual.xlsx"))
    df = xl.parse(xl.sheet_names[-1], header=None)
    hdr = next(i for i in range(df.shape[0]) if str(df.iloc[i, 2]).strip().startswith("20"))
    out = {}
    for i in range(hdr + 1, df.shape[0]):
        lab = str(df.iloc[i, 1]).strip().lower()
        if not lab or lab == "nan":
            continue
        out.setdefault(lab, num(df.iloc[i, 3]))
    return out


def ext_debt():
    df = pd.read_excel(os.path.join(RAW, "extdebt_annual.xlsx"), header=None)
    hdr = next(i for i in range(df.shape[0])
               if sum(1 for x in df.iloc[i].tolist() if re.match(r"^20\d\d", str(x).strip())) >= 5)
    last_col = max(c for c in range(df.shape[1]) if re.match(r"^20\d\d", str(df.iloc[hdr, c]).strip()))
    year = str(df.iloc[hdr, last_col]).strip()
    out = {}
    for i in range(hdr + 1, df.shape[0]):
        lab = str(df.iloc[i, 1]).strip().lower()
        if lab and lab != "nan":
            out.setdefault(lab, num(df.iloc[i, last_col]))
    return year, out


def gdp_market():
    df = pd.read_excel(os.path.join(RAW, "gdp_exp_current.xlsx"), header=None)
    hdr = next(i for i in range(df.shape[0])
               if sum(1 for x in df.iloc[i].tolist() if re.match(r"^20\d\d/\d{4}", str(x).strip())) >= 5)
    row = next(i for i in range(hdr + 1, df.shape[0]) if "gdp at market prices" in str(df.iloc[i, 0]).lower())
    cols = {c: str(df.iloc[hdr, c]).strip() for c in range(df.shape[1])}
    col = next(c for c, v in cols.items() if v.startswith("2021/2022"))
    return num(df.iloc[row, col])


def stdev(a):
    if len(a) < 2:
        return None
    m = sum(a) / len(a)
    return (sum((x - m) ** 2 for x in a) / (len(a) - 1)) ** 0.5


def expected_analyses():
    """Every figure below is recomputed from data/raw/ with this file's own readers."""
    chk = []
    yy, mm = inf_yy(), inf_mm()
    odr, olr = overnight()
    disc = discount_rate()
    mir = mir_rates()
    usd, eur, sar = fx_month("api_fx_usd.html"), fx_month("api_fx_eur.html"), fx_month("api_fx_sar.html")
    bop = bop_fy()
    dyear, debt = ext_debt()
    gdp = gdp_market()
    jun23, jun22 = banking_sheet(0, "jun"), banking_sheet(1, "jun")

    # ---- inflation ----
    y2025 = [yy[p]["head"] for p in sorted(yy) if p.startswith("2025") and yy[p]["head"] is not None]
    chk.append(("AVGINF", "2025", sum(y2025) / len(y2025), 1, "mean of 2025 headline readings in api_inf_yy.html"))
    last12 = [p for p in sorted(mm) if mm[p]["head"] is not None][-12:]
    comp = 1.0
    for p in last12:
        comp *= 1 + mm[p]["head"] / 100
    chk.append(("COMP12", "2026-11", (comp - 1) * 100, 2, "compounded monthly changes, 12 months to 2026-11"))
    idx = 1.0
    for p in sorted(mm):
        if mm[p]["head"] is not None:
            idx *= 1 + mm[p]["head"] / 100
    chk.append(("PXIDX", "2026-11", idx * 100, 1, "price index from api_inf_mm.html, 2005-01 = 100"))
    chk.append(("PXLEFT", "2026-11", 100 / idx, 1, "100 pounds of 2005 in today's prices"))
    shared = [p for p in yy if yy[p]["fv"] is not None and yy[p]["head"] is not None]
    chk.append(("FVGAP", "mean", sum(yy[p]["fv"] - yy[p]["head"] for p in shared) / len(shared), 1,
                "mean of fruit-and-vegetable minus headline across shared months"))
    h11 = yy["2026-11"]["head"]
    chk.append(("DOUBL", "2026-11", math.log(2) / math.log(1 + h11 / 100), 2, "ln2 / ln(1 + headline/100)"))
    chk.append(("THRH", "2026-11", h11, 1, "headline 2026-11 from api_inf_yy.html"))
    years = {}
    for p in yy:
        if yy[p]["head"] is not None:
            years.setdefault(p[:4], []).append(yy[p]["head"])
    avgs = {y: sum(v) / len(v) for y, v in years.items() if len(v) >= 6}
    worst = max(avgs, key=avgs.get)
    chk.append(("WORSTY", worst, avgs[worst], 1, "highest calendar-year average of headline inflation"))

    # ---- rates ----
    chk.append(("REALPOL", "2026-11", odr["2026-11"] - h11, 2, "overnight deposit rate minus headline, 2026-11"))
    chk.append(("CORRIDOR", "2026-12", olr["2026-11"] - odr["2026-11"], 2,
                "lending minus deposit at the last decision in the file (carried to December)"))
    chk.append(("DISCNOW", "2026-12", disc[max(disc)], 2, "discount rate at the last decision in the file"))
    dep_oct = mir["2026-10"][0]
    chk.append(("DEPGAP", "2026-10", dep_oct - odr["2026-10"], 2, "deposit rate minus overnight deposit rate, 2026-10"))
    chk.append(("REALDEP", "2026-10", dep_oct - yy["2026-10"]["head"], 2, "deposit rate minus headline inflation, 2026-10"))
    peak = max([p for p in yy if yy[p]["head"] is not None], key=lambda p: yy[p]["head"])
    chk.append(("PEAKINF", peak, yy[peak]["head"], 1, "highest headline reading in the series"))

    # ---- exchange rate ----
    base = "2014-11"
    px = {}
    acc = 1.0
    started = False
    for p in sorted(mm):
        if p >= base:
            if started and mm[p]["head"] is not None:
                acc *= 1 + mm[p]["head"] / 100
            started = True
            px[p] = acc
    chk.append(("FXNOMPCT", "2026-11", (usd["2026-11"] / usd[base] - 1) * 100, 1, "dollar rise 2014-11 to 2026-11"))
    realdep = ((usd["2026-11"] / usd[base]) / px["2026-11"] - 1) * 100
    chk.append(("FXREALPCT", "2026-11", realdep, 1, "nominal rise divided by the compounded price index since 2014-11"))
    chk.append(("REALFX", "2026-11", (usd["2026-11"] / usd[base]) / px["2026-11"] * 100, 1,
                "real exchange-rate index, 2014-11 = 100"))
    chk.append(("IMPLUSD", "2026-12", sar["2026-12"] * 3.75, 2, "riyal rate x 3.75 (the peg)"))
    chk.append(("FXLVL", "2026-12", usd["2026-12"], 2, "dollar monthly average, 2026-12"))
    ups = sorted(usd)
    ch = [usd[b] / usd[a] - 1 for a, b in zip(ups, ups[1:]) if b.startswith("2026")]
    chk.append(("FXVOLCUR", "2026", stdev([x * 100 for x in ch]), 2, "standard deviation of 2026 monthly changes"))
    chk.append(("CROSS", "2026-12", eur["2026-12"] / usd["2026-12"], 4, "euro in pounds divided by dollar in pounds"))

    # ---- money ----
    m2_22, dc_22 = pick(jun22, "domestic liquidity"), pick(jun22, "domestic credit")
    m2_23, dc_23 = pick(jun23, "domestic liquidity"), pick(jun23, "domestic credit")
    m1_23, cur_23 = pick(jun23, "money supply"), pick(jun23, "currency in circulation")
    fxd = pick(jun23, "foreign currency time"), pick(jun23, "foreign currency demand")
    loc = pick(jun23, "local currency time")
    nfa = pick(jun23, "net foreign assets")
    chk.append(("M2GDP", "FY2021/2022", m2_22 / 1e3 / gdp * 100, 1, "M2 (Jun 2022) over GDP FY2021/2022"))
    chk.append(("VEL", "FY2021/2022", gdp / (m2_22 / 1e3), 3, "GDP over M2 at the same June"))
    chk.append(("DCGDP", "FY2021/2022", dc_22 / 1e3 / gdp * 100, 1, "domestic credit (Jun 2022) over GDP"))
    total_dep = fxd[0] + fxd[1] + loc + (m1_23 - cur_23)
    chk.append(("DOLL", "2023-06", (fxd[0] + fxd[1]) / total_dep * 100, 2,
                "foreign-currency deposits over all deposits (demand = M1 minus currency)"))
    chk.append(("CURRATIO", "2023-06", cur_23 / m2_23 * 100, 2, "currency in circulation over M2"))
    chk.append(("M1SHARE", "2023-06", m1_23 / m2_23 * 100, 2, "M1 over M2"))
    m2g = (m2_23 / m2_22 - 1) * 100
    chk.append(("REALM2", "2023-06", m2g - yy["2023-06"]["head"], 2, "M2 growth minus headline inflation"))
    chk.append(("DCM2GAP", "2023-06", (dc_23 / dc_22 - 1) * 100 - m2g, 2, "credit growth minus M2 growth"))
    chk.append(("NFALVL", "2023-06", nfa, 0, "net foreign assets, June 2023"))

    # ---- external ----
    ex = pick(bop, "exports")
    im = pick(bop, "imports")
    sv = pick(bop, "services balance")
    tr = pick(bop, "transfers") if pick(bop, "transfers") is not None else None
    ca = pick(bop, "current account balance")
    suez = pick(bop, "suez")
    rem = pick(bop, "workers")
    fdi = pick(bop, "direct investment in egypt")
    port = pick(bop, "portfolio investment in egypt")
    over = pick(bop, "overall balance")
    chk.append(("EXPCOV", "FY2025/26", ex / abs(im) * 100, 1, "exports over imports, FY2025/26"))
    chk.append(("SERVCOV", "FY2025/26", sv / abs(pick(bop, "trade balance")) * 100, 1, "services surplus over the goods deficit"))
    chk.append(("REMCOV", "FY2025/26", rem / abs(pick(bop, "trade balance")) * 100, 1, "remittances over the goods deficit"))
    chk.append(("SUEZ", "FY2025/26", suez, 0, "Suez Canal receipts, FY2025/26"))
    suez_rows = {}
    xl = pd.ExcelFile(os.path.join(RAW, "bop_annual.xlsx"))
    for sh in xl.sheet_names:
        df = xl.parse(sh, header=None)
        for i in range(df.shape[0]):
            if "suez" in str(df.iloc[i, 1]).lower():
                for c in range(2, df.shape[1]):
                    v = num(df.iloc[i, c])
                    if v is not None:
                        suez_rows.setdefault(c, []).append(v)
    peak_suez = max([v for lst in suez_rows.values() for v in lst] + [suez])
    chk.append(("SUEZPCT", "FY2025/26", suez / peak_suez * 100, 1, "latest receipts over the highest Suez figure in the file"))
    chk.append(("FDI", "FY2025/26", fdi, 0, "direct investment in Egypt, FY2025/26"))
    chk.append(("PORTF", "FY2025/26", port, 0, "portfolio investment in Egypt, FY2025/26"))
    chk.append(("OVERALL", "FY2025/26", over, 0, "overall balance, FY2025/26"))
    chk.append(("CAID", "FY2025/26", ca, 0, "current account balance, FY2025/26"))
    chk.append(("CADIFF", "FY2025/26", ca - (pick(bop, "trade balance") + sv + tr), 0,
                "current account minus trade + services + transfers"))
    de = pick(debt, "total external debt")
    ds = pick(debt, "total debt service")
    chk.append(("DEBTEXP", re.sub(r"[^0-9]", "", dyear), de / ex * 100, 0, "external debt over goods exports"))
    chk.append(("DSERVEXP", re.sub(r"[^0-9]", "", dyear), ds / ex * 100, 1, "debt service over goods exports"))
    avg_fx = [v for p, v in usd.items() if p.startswith("2026")]
    avg2026 = sum(avg_fx) / len(avg_fx)
    chk.append(("DEBTGDPAVG", re.sub(r"[^0-9]", "", dyear), de / (gdp * 1e3 / avg2026) * 100, 1, "debt over GDP at the 2026 average rate"))
    chk.append(("DEBTGDPDEC", re.sub(r"[^0-9]", "", dyear), de / (gdp * 1e3 / usd["2026-12"]) * 100, 1, "debt over GDP at the December rate"))
    ca22 = None
    xl = pd.ExcelFile(os.path.join(RAW, "bop_annual.xlsx"))
    for sh in xl.sheet_names:
        df = xl.parse(sh, header=None)
        for i in range(df.shape[0]):
            if "current account balance" in str(df.iloc[i, 1]).lower():
                for c in range(2, df.shape[1]):
                    if str(df.iloc[i - 0, c]) and num(df.iloc[i, c]) is not None:
                        pass
    # FY2021/22 current account: read the sheet whose header names that year
    for sh in xl.sheet_names:
        df = xl.parse(sh, header=None)
        hdr = None
        for i in range(min(12, df.shape[0])):
            for c in range(df.shape[1]):
                if re.match(r"^20\d\d/\d\d", str(df.iloc[i, c]).strip()):
                    hdr = (i, c)
        if not hdr:
            continue
        i0, c0 = hdr
        labels = {str(df.iloc[i0, c]).strip(): c for c in range(df.shape[1])}
        tgt = [c for lab, c in labels.items() if lab.startswith("2021/22")]
        if not tgt:
            continue
        col = tgt[0]
        for i in range(i0 + 1, df.shape[0]):
            if "current account balance" in str(df.iloc[i, 1]).lower():
                ca22 = num(df.iloc[i, col])
                break
    fx_avg_2122 = [v for p, v in usd.items() if "2021-07" <= p <= "2022-06"]
    if ca22 is not None and fx_avg_2122:
        chk.append(("CAGDP", "FY2021/22", ca22 / (gdp * 1e3 / (sum(fx_avg_2122) / len(fx_avg_2122))) * 100, 1,
                    "FY2021/22 current account over GDP converted at the year's average rate"))

    return [c for c in chk if c[2] is not None]


def rendered_analyses():
    """Load the analyses screen in headless Chrome and read every data-fig value."""
    if not CHROME:
        return None
    url = "file://" + APP + "?lang=en#analyses"
    tmp = tempfile.mkdtemp()
    prof = os.path.join(tmp, "p")
    try:
        out = subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
                              "--user-data-dir=" + prof, "--virtual-time-budget=60000",
                              "--dump-dom", url], capture_output=True, text=True, timeout=240).stdout
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    found = {}
    for m in re.finditer(r'data-fig="([A-Z0-9_]+)\|([^|"]+)\|([^"]+)"', out):
        found[(m.group(1), m.group(2))] = m.group(3).replace(",", "")
    return found


def main():
    # ---- block 1: published figures, series screen
    exp = expected()
    cache = {}
    rows, ok = [], 0
    for e in exp:
        if e["code"] not in cache:
            cache[e["code"]] = rendered(e["code"])
        dom = cache[e["code"]] or {}
        shown = dom.get((e["code"], e["period"]))
        match = False
        if shown is not None:
            try:
                match = abs(float(shown) - float(e["expected"])) < 0.011 * max(1, abs(float(e["expected"])) / 100)
            except ValueError:
                match = False
        ok += 1 if match else 0
        rows.append({"block": "published series", "code": e["code"], "period": e["period"],
                     "recomputed_from_raw": e["expected"], "printed_by_page": shown,
                     "match": bool(match), "method": e["how"]})

    # ---- block 2: figures printed inside the analyses
    aexp = expected_analyses()
    adom = rendered_analyses() or {}
    arows, aok = [], 0
    for key, per, value, dec, how in aexp:
        d = dec
        if abs(value) >= 1000 and d > 0:
            d = 0
        want = round(value, d)
        shown = adom.get((key, per))
        match = False
        if shown is not None:
            try:
                match = abs(float(shown) - float(want)) <= 0.5 * (10 ** -d) + 1e-9
            except ValueError:
                match = False
        aok += 1 if match else 0
        arows.append({"block": "analysis figure", "code": key, "period": per,
                      "recomputed_from_raw": want, "printed_by_page": shown,
                      "match": bool(match), "method": how})

    total, matched = len(rows) + len(arows), ok + aok
    res = {"checked": total, "matched": matched, "all_match": matched == total,
           "browser": CHROME or "not found", "app": os.path.relpath(APP, HERE),
           "published_series": {"checked": len(rows), "matched": ok},
           "analysis_figures": {"checked": len(arows), "matched": aok},
           "note": ("Each figure was recomputed from the raw downloaded files by verify.py's own parsers "
                    "and compared with the value the page prints in headless Chrome: published series on the "
                    "series screen, computed figures on the analyses screen (data-fig attributes)."),
           "rows": rows + arows}
    json.dump(res, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for r in rows + arows:
        print("%-11s %-12s raw=%-14s page=%-14s %s" % (r["code"], r["period"], r["recomputed_from_raw"],
                                                       r["printed_by_page"], "OK" if r["match"] else "MISMATCH"))
    print("\npublished %d/%d · analyses %d/%d · total %d/%d" % (ok, len(rows), aok, len(arows), matched, total))
    return 0 if matched == total else 1


if __name__ == "__main__":
    sys.exit(main())
