/* ============================================================================
   البنك المركزي المصري — الإحصاءات / Central Bank of Egypt — Statistics
   Single-file offline app built from a CBE statistics snapshot.
   Part 1 of 6: data, language, formatting, series access, small helpers.
   ========================================================================== */
(function () {
"use strict";

var D = JSON.parse(document.getElementById("cbe-data").textContent);
var META = D.meta, SER = D.series, FXD = D.fx_daily || {}, EV = D.events || {};
var IND = {}, CODES = [];
META.indicators.forEach(function (i) { IND[i.code] = i; CODES.push(i.code); });
var CTY = "EG";

/* ---------- language ---------- */
var LS = window.localStorage;
function lsGet(k, d) { try { var v = LS.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function lsSet(k, v) { try { LS.setItem(k, v); } catch (e) {} }
var DEFLANG = lsGet("cbe.deflang", "ar") === "en" ? "en" : "ar";
var LANG = lsGet("cbe.lang", DEFLANG) === "en" ? "en" : "ar";
function isAr() { return LANG === "ar"; }
function t(a, b) { return LANG === "ar" ? a : b; }
function iname(code) { var i = IND[code]; return i ? (LANG === "ar" ? i.ar : i.en) : code; }
function iunit(code) { var i = IND[code]; return i ? (LANG === "ar" ? i.unit_ar : i.unit_en) : ""; }

var MON_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
var MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/* ---------- DOM ---------- */
function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s === null || s === undefined ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function nd(s) { return '<bdi class="nd">' + s + "</bdi>"; }

/* ---------- numbers ---------- */
function fmt(v, dec) {
  if (v === null || v === undefined || (typeof v === "number" && !isFinite(v))) return "—";
  var d = dec === undefined ? 2 : dec, x = Number(v), a = Math.abs(x);
  if (a >= 1000 && d > 0) d = 0;
  return x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
function sgn(v, dec) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return (v > 0 ? "+" : v < 0 ? "−" : "") + fmt(Math.abs(v), dec);
}
function pct(v, dec) { return v === null || v === undefined || !isFinite(v) ? "—" : fmt(v, dec === undefined ? 1 : dec) + "%"; }

/* ---------- period labels ---------- */
function isAnnual(code) { return IND[code] && IND[code].freq === "A"; }
function perLabel(p) {
  if (!p) return "—";
  if (p.indexOf("FY") === 0) return t("سنة مالية ", "FY ") + p.slice(2);
  if (p.length === 4) return p;
  var y = p.slice(0, 4), m = Number(p.slice(5, 7));
  return (isAr() ? MON_AR[m - 1] : MON_EN[m - 1]) + " " + y;
}
function perShort(p) {
  if (!p) return "—";
  if (p.indexOf("FY") === 0) return p.slice(2, 4) + "/" + p.slice(6, 8);
  if (p.length === 4) return p;
  return p; /* YYYY-MM: unambiguous on a chart axis in both languages */
}
function yearOf(p) { return p.indexOf("FY") === 0 ? Number(p.slice(2, 6)) : Number(p.slice(0, 4)); }

/* ---------- series access (a period the source does not publish is absent) ---------- */
function periods(code) { var o = SER[code]; return o ? Object.keys(o).sort() : []; }
function val(code, p) { var o = SER[code]; if (!o) return null; var v = o[p]; return v === undefined ? null : v; }
function latest(code) { var ps = periods(code); if (!ps.length) return null; var p = ps[ps.length - 1]; return { p: p, v: val(code, p) }; }
function earliest(code) { var ps = periods(code); if (!ps.length) return null; var p = ps[0]; return { p: p, v: val(code, p) }; }
function prev(code, p) { var ps = periods(code); var i = ps.indexOf(p); return i > 0 ? ps[i - 1] : null; }
function atOrBefore(code, p) {
  var ps = periods(code), out = null;
  for (var i = 0; i < ps.length; i++) { if (ps[i] <= p) out = ps[i]; else break; }
  return out;
}
function lastN(code, n) { var ps = periods(code); return ps.slice(Math.max(0, ps.length - n)); }
function span(code) {
  var ps = periods(code);
  return ps.length ? { first: ps[0], last: ps[ps.length - 1], n: ps.length } : null;
}
/* calendar-year average of a monthly series (computed, always labelled) */
function yearlyAvg(code) {
  var o = SER[code] || {}, acc = {}, out = {};
  Object.keys(o).forEach(function (p) {
    if (p.length !== 7) return;
    var y = p.slice(0, 4);
    (acc[y] = acc[y] || []).push(o[p]);
  });
  Object.keys(acc).forEach(function (y) {
    var a = acc[y];
    out[y] = a.reduce(function (s, x) { return s + x; }, 0) / a.length;
  });
  return out;
}
/* fiscal-year (July–June) average, for monthly series */
function fiscalAvg(code) {
  var o = SER[code] || {}, acc = {}, out = {};
  Object.keys(o).forEach(function (p) {
    if (p.length !== 7) return;
    var y = Number(p.slice(0, 4)), m = Number(p.slice(5, 7));
    var fy = m >= 7 ? y + 1 : y;
    var key = "FY" + (fy - 1) + "/" + String(fy % 100).padStart(2, "0");
    (acc[key] = acc[key] || []).push(o[p]);
  });
  Object.keys(acc).forEach(function (k) {
    var a = acc[k];
    out[k] = a.reduce(function (s, x) { return s + x; }, 0) / a.length;
  });
  return out;
}
function growth(code, p0, p1) {
  var a = val(code, p0), b = val(code, p1);
  if (a === null || b === null || a === 0) return null;
  return ((b - a) / Math.abs(a)) * 100;
}
function cagr(code, p0, p1) {
  var a = val(code, p0), b = val(code, p1);
  if (a === null || b === null || a <= 0 || b <= 0) return null;
  var years = yearsBetween(p0, p1);
  if (!years) return null;
  return (Math.pow(b / a, 1 / years) - 1) * 100;
}
function yearsBetween(p0, p1) {
  function toNum(p) {
    if (p.indexOf("FY") === 0) return Number(p.slice(2, 6)) + 0.5;
    if (p.length === 4) return Number(p) + 0.5;
    return Number(p.slice(0, 4)) + (Number(p.slice(5, 7)) - 0.5) / 12;
  }
  return toNum(p1) - toNum(p0);
}
function monthsBetween(p0, p1) {
  return Math.round((Number(p1.slice(0, 4)) * 12 + Number(p1.slice(5, 7))) - (Number(p0.slice(0, 4)) * 12 + Number(p0.slice(5, 7))));
}
function addMonths(p, n) {
  var y = Number(p.slice(0, 4)), m = Number(p.slice(5, 7)) + n;
  y += Math.floor((m - 1) / 12); m = ((m - 1) % 12 + 12) % 12 + 1;
  return y + "-" + String(m).padStart(2, "0");
}
function mean(a) { if (!a.length) return null; return a.reduce(function (s, x) { return s + x; }, 0) / a.length; }
function median(a) {
  if (!a.length) return null;
  var b = a.slice().sort(function (x, y) { return x - y; }), m = Math.floor(b.length / 2);
  return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
}
function stdev(a) {
  if (a.length < 2) return null;
  var m = mean(a);
  return Math.sqrt(a.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (a.length - 1));
}
function pearson(xs, ys) {
  var n = Math.min(xs.length, ys.length);
  if (n < 3) return null;
  var mx = 0, my = 0, i;
  for (i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
  mx /= n; my /= n;
  var sx = 0, sy = 0, sxy = 0;
  for (i = 0; i < n; i++) {
    var dx = xs[i] - mx, dy = ys[i] - my;
    sx += dx * dx; sy += dy * dy; sxy += dx * dy;
  }
  if (!sx || !sy) return null;
  return sxy / Math.sqrt(sx * sy);
}
/* correlation between two monthly series over their shared periods, optional lag in months */
function corrMonthly(codeA, codeB, lag) {
  lag = lag || 0;
  var pa = periods(codeA), setB = {};
  periods(codeB).forEach(function (p) { setB[p] = true; });
  var xs = [], ys = [];
  pa.forEach(function (p) {
    if (p.length !== 7) return;
    var q = lag >= 0 ? addMonths(p, lag) : addMonths(p, lag);
    if (setB[q] && val(codeA, p) !== null && val(codeB, q) !== null) {
      xs.push(val(codeA, p)); ys.push(val(codeB, q));
    }
  });
  return { r: pearson(xs, ys), n: xs.length };
}
function corrAnnual(codeA, codeB, lag) {
  lag = lag || 0;
  var pa = periods(codeA), setB = {};
  periods(codeB).forEach(function (p) { setB[p] = true; });
  var xs = [], ys = [];
  pa.forEach(function (p) {
    var q = lag >= 0 ? shiftFiscal(p, lag) : shiftFiscal(p, lag);
    if (setB[q] && val(codeA, p) !== null && val(codeB, q) !== null) {
      xs.push(val(codeA, p)); ys.push(val(codeB, q));
    }
  });
  return { r: pearson(xs, ys), n: xs.length };
}
function shiftFiscal(p, n) {
  if (p.indexOf("FY") !== 0) return String(Number(p) + n);
  var a = Number(p.slice(2, 6)) + n;
  return "FY" + a + "/" + String((a + 1) % 100).padStart(2, "0");
}

/* ---------- fragments ---------- */
function prov(code, p, extra) {
  var i = IND[code];
  return '<div class="prov">' + esc(iname(code)) + " · " + nd(perLabel(p)) + " · " +
    "<code>" + esc(code) + "</code>" + (extra ? " · " + extra : "") + "</div>";
}
function figs(items) {
  return '<div class="figs">' + items.map(function (f) {
    return '<div class="fig"><div class="fl">' + f[0] + '</div><div class="fv">' + f[1] +
      (f[2] ? '<span class="fu">' + f[2] + "</span>" : "") + "</div>" +
      (f[3] ? '<div class="fn">' + f[3] + "</div>" : "") + "</div>";
  }).join("") + "</div>";
}
function formula(txt) {
  var lines = String(txt).split("\n");
  return '<div class="formula">' + lines.map(function (l) { return '<div class="fl">' + esc(l) + "</div>"; }).join("") + "</div>";
}
function note(txt, cls) { return '<div class="note' + (cls ? " " + cls : "") + '">' + txt + "</div>"; }
function concl(txt) { return '<div class="concl"><span class="cl">' + t("الخلاصة", "Conclusion") + "</span>" + txt + "</div>"; }
function cap(txt) { return '<div class="cap">' + txt + "</div>"; }
function tbl(headers, rows, cls) {
  var h = '<div class="scroll"><table' + (cls ? ' class="' + cls + '"' : "") + "><thead><tr>" +
    headers.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>";
  rows.forEach(function (r) {
    h += "<tr>" + r.map(function (c) {
      if (c && c.num !== undefined) return '<td class="num">' + c.num + "</td>";
      if (c && c.miss) return '<td class="miss">' + (c.miss === true ? "—" : c.miss) + "</td>";
      if (c && c.html !== undefined) return "<td>" + c.html + "</td>";
      return "<td>" + (c === null || c === undefined ? "" : c) + "</td>";
    }).join("") + "</tr>";
  });
  return h + "</tbody></table></div>";
}
function toast(msg) {
  var b = el("toast"); if (!b) return;
  b.textContent = msg; b.classList.add("on");
  setTimeout(function () { b.classList.remove("on"); }, 2200);
}
function csvDownload(name, rows) {
  var csv = rows.map(function (r) {
    return r.map(function (c) {
      var s = c === null || c === undefined ? "" : String(c);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(",");
  }).join("\r\n");
  var blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 400);
  toast(t("تم تنزيل الملف", "File downloaded"));
}

/* ============================================================================
   Part 2 of 6: charts (inline SVG, hand-written, no libraries)
   ========================================================================== */
function niceTicks(min, max, count) {
  var span = max - min;
  if (span <= 0) span = Math.abs(max) || 1;
  var step = Math.pow(10, Math.floor(Math.log(span / count) / Math.LN10));
  var err = (span / count) / step;
  if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
  var out = [], v = Math.ceil(min / step) * step;
  for (; v <= max + step * 0.001; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}
/* series: [{label, color, dash, vals:[{i, v}]}]  where i is the index in `labels` */
function svgLine(series, labels, opts) {
  opts = opts || {};
  var W = 940, H = opts.height || 320, ml = 62, mr = 18, mt = 14, mb = 40;
  var dec = opts.dec === undefined ? 1 : opts.dec;
  var all = [];
  series.forEach(function (L) { L.vals.forEach(function (p) { if (p.v !== null) all.push(p.v); }); });
  if (!all.length) return note(t("لا توجد بيانات للرسم.", "No data to plot."));
  var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
  var pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.08 || 1;
  lo = lo - pad; hi = hi + pad;
  var minVal = Math.min.apply(null, all);
  if (minVal >= 0 && lo < 0) lo = 0;
  if (opts.zero && lo > 0) lo = 0;
  var ticks = niceTicks(lo, hi, 5);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  var N = Math.max(1, labels.length - 1);
  function X(i) { return ml + (i / N) * (W - ml - mr); }
  function Y(v) { return mt + (1 - (v - lo) / (hi - lo)) * (H - mt - mb); }
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  ticks.forEach(function (v) {
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#e4e9ec" stroke-width="1"/>';
    var vt = Math.abs(v) < 0.05 ? "0" : fmt(v, Math.abs(v) < 10 ? 1 : 0);
    s += '<text x="' + (ml - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6a76">' + vt + "</text>";
  });
  var every = Math.max(1, Math.ceil(labels.length / (opts.ticks || 8)));
  labels.forEach(function (lb, i) {
    if (i % every && i !== labels.length - 1) return;
    s += '<text x="' + X(i).toFixed(1) + '" y="' + (H - mb + 18) + '" text-anchor="middle" font-size="11" fill="#5a6a76">' + esc(lb) + "</text>";
  });
  series.forEach(function (L) {
    var d = "", open = false;
    L.vals.forEach(function (p) {
      if (p.v === null) { open = false; return; }
      d += (open ? "L" : "M") + X(p.i).toFixed(1) + " " + Y(p.v).toFixed(1) + " ";
      open = true;
    });
    s += '<path d="' + d + '" fill="none" stroke="' + L.color + '" stroke-width="' + (L.width || 2.2) + '"' +
      (L.dash ? ' stroke-dasharray="6 5"' : "") + ' stroke-linejoin="round" stroke-linecap="round"/>';
    if (opts.dots !== false) {
      L.vals.forEach(function (p) {
        if (p.v === null) return;
        s += '<circle cx="' + X(p.i).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="2.2" fill="' + L.color + '">' +
          "<title>" + esc(L.label + " · " + (labels[p.i] || "") + ": " + fmt(p.v, dec)) + "</title></circle>";
      });
    }
  });
  s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function legend(series) {
  var h = '<div class="legend">';
  series.forEach(function (L) {
    h += '<span><i style="' + (L.dash
      ? "background:repeating-linear-gradient(90deg," + L.color + " 0 5px,transparent 5px 9px)"
      : "background:" + L.color) + '"></i>' + esc(L.label) + "</span>";
  });
  return h + "</div>";
}
var COLORS = ["#0d6b62", "#1f4e79", "#a9551a", "#6b4c9a", "#2b7a3d", "#8c2f39"];
function svgBars(items, opts) {
  opts = opts || {};
  var dec = opts.dec === undefined ? 1 : opts.dec;
  var W = 940, rowH = 32, ml = opts.ml || 190, mr = 110, mt = 8, mb = 24;
  var H = mt + items.length * rowH + mb;
  var vals = items.map(function (x) { return x.v; });
  var hi = Math.max.apply(null, vals.concat([0]));
  var lo = Math.min.apply(null, vals.concat([0]));
  var span = hi - lo || 1;
  var zero = ml + ((0 - lo) / span) * (W - ml - mr);
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  items.forEach(function (it, i) {
    var y = mt + i * rowH + 6;
    var x0 = Math.min(zero, zero + ((it.v - 0) / span) * (W - ml - mr));
    var w = Math.max(1, Math.abs(((it.v) / span) * (W - ml - mr)));
    s += '<text x="' + (ml - 10) + '" y="' + (y + 14) + '" text-anchor="end" font-size="12" fill="#0f1d26">' + esc(it.label) + "</text>";
    s += '<rect x="' + x0.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="19" rx="3" fill="' + it.color + '"><title>' +
      esc(it.label + " · " + it.per + ": " + fmt(it.v, dec)) + "</title></rect>";
    var tx = it.v >= 0 ? x0 + w + 7 : Math.max(zero + 7, x0 + 6);
    s += '<text x="' + tx.toFixed(1) + '" y="' + (y + 14) + '" font-size="12" fill="#2f404b" text-anchor="start" direction="ltr" unicode-bidi="isolate">' +
      fmt(it.v, dec) + ' <tspan fill="#5a6a76" font-size="10.5">' + esc(it.per) + "</tspan></text>";
  });
  s += '<line x1="' + zero.toFixed(1) + '" x2="' + zero.toFixed(1) + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function explainHtml(e) {
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" + t(e.where[0], e.where[1]) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
function ex(key) { return explainHtml(EX[key]); }
function indEx(code) { return explainHtml(INDEX[code]); }
