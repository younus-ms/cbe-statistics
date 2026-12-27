/* ============================================================================
   Part 4 of 6: shell, routing, overview, series, comparison, simulation
   ========================================================================== */
var TABS = [
  { id: "overview", ar: "نظرة عامة", en: "Overview" },
  { id: "series", ar: "السلاسل الزمنية", en: "Series" },
  { id: "compare", ar: "المقارنة", en: "Comparison" },
  { id: "simulate", ar: "محاكاة", en: "Simulation" },
  { id: "analyses", ar: "التحليلات", en: "Analyses" },
  { id: "sources", ar: "المصادر والمنهج", en: "Sources & method" }
];
var state = {
  screen: "overview",
  ind: "INF_H_YY",
  range: "all",
  cmpMode: "periods",
  cmpInd: "INF_H_YY",
  cmpA: null,
  cmpB: null,
  cmpIndB: "INF_C_YY",
  cmpBase: null,
  sim: { ind: "INF_H_YY", hz: 12, rate: null, target: null },
  anaQ: "",
  jump: null
};
function setHash() {
  var h = "#" + state.screen;
  if (state.screen === "series") h += "/" + state.ind;
  if (state.screen === "compare") h += "/" + state.cmpInd;
  if (state.screen === "simulate" && state.sim.model) h += "/" + state.sim.model;
  try { history.replaceState(null, "", h); } catch (e) {}
}
function readHash() {
  var h = (location.hash || "").replace(/^#/, "");
  if (!h) return;
  var parts = h.split("/");
  if (parts[0] === "a" && parts[1]) { state.screen = "analyses"; state.jump = Number(parts[1]); return; }
  for (var i = 0; i < TABS.length; i++) if (TABS[i].id === parts[0]) state.screen = parts[0];
  if (parts[0] === "simulate" && parts[1] && typeof SIM_MODELS !== "undefined") {
    for (var j = 0; j < SIM_MODELS.length; j++) if (SIM_MODELS[j].id === parts[1]) state.sim.model = parts[1];
  }
  if (parts[1] && IND[parts[1]]) { state.ind = parts[1]; state.cmpInd = parts[1]; }
}
function renderTabs() {
  var box = el("tabs"); if (!box) return;
  box.innerHTML = TABS.map(function (x) {
    return '<button type="button" role="tab" id="tab-' + x.id + '" data-tab="' + x.id + '" aria-selected="' +
      (state.screen === x.id ? "true" : "false") + '">' + esc(t(x.ar, x.en)) + "</button>";
  }).join("");
}
function renderHead() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = isAr() ? "rtl" : "ltr";
  document.title = t("البنك المركزي المصري — الإحصاءات", "Central Bank of Egypt — Statistics");
  var ti = el("appTitle"); if (ti) ti.textContent = t("البنك المركزي المصري — الإحصاءات", "Central Bank of Egypt — Statistics");
  var sub = el("appSub");
  if (sub) sub.textContent = t("البنك المركزي المصري · لقطة بيانات " + META.fetched,
                               "Central Bank of Egypt · data snapshot " + META.fetched);
  var lbl = el("lblDefault"); if (lbl) lbl.textContent = t("اللغة الافتراضية", "Default language");
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === LANG ? "true" : "false");
  });
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
}
function setLang(l) { LANG = l === "en" ? "en" : "ar"; lsSet("cbe.lang", LANG); render(); }
function setDefLang(l) { DEFLANG = l === "en" ? "en" : "ar"; lsSet("cbe.deflang", DEFLANG); setLang(DEFLANG); }
function renderFoot() {
  var f = el("foot"); if (!f) return;
  f.innerHTML = '<div class="foot-in">' + t(
    "المصدر: البنك المركزي المصري — الإحصاءات. حقوق النشر محفوظة للبنك المركزي المصري، ولا توجد رخصة مفتوحة معلنة؛ الاستخدام التجاري يحتاج موافقة البنك. اللقطة: " + META.fetched +
    ". البرنامج يعمل بالكامل بدون إنترنت من بيانات مخزّنة داخله، وكل رقم يحمل اسم مؤشره وفترته.",
    "Source: Central Bank of Egypt — Statistics. Copyright Central Bank of Egypt; no open licence is declared, and commercial reuse needs CBE's permission. Snapshot: " + META.fetched +
    ". The app runs fully offline from data stored inside it, and every figure names its indicator and its period.") + "</div>";
}

/* ---------------- overview ---------------- */
var KPI = ["INF_H_YY", "INF_C_YY", "FX_USD", "ODR", "M2", "BOP_CA", "EXTDEBT", "GDP_MP"];

function kpiCard(code) {
  var L = latest(code), i = IND[code];
  var extra = "";
  if (code === "FX_USD") {
    var dk = Object.keys(FXD.USD || {}).sort();
    if (dk.length) extra = t("آخر سعر يومي " + dk[dk.length - 1] + ": " + fmt(FXD.USD[dk[dk.length - 1]], 4),
                             "last daily rate " + dk[dk.length - 1] + ": " + fmt(FXD.USD[dk[dk.length - 1]], 4));
  }
  if (code === "ODR") { var ol = latest("OLR"); if (ol) extra = t("سقف الممر " + fmt(ol.v, 2) + "%", "corridor ceiling " + fmt(ol.v, 2) + "%"); }
  if (code === "M2") {
    var pv = atOrBefore("M2", shiftMonths(L.p, -12));
    if (pv) extra = t("نمو سنوي " + fmt(growth("M2", pv, L.p), 1) + "%", "year-on-year " + fmt(growth("M2", pv, L.p), 1) + "%");
  }
  if (code === "BOP_CA") {
    var pg = atOrBefore("BOP_CA", shiftFiscal(L.p, -1));
    if (pg) extra = t("السنة السابقة " + fmt(val("BOP_CA", pg), 0), "previous year " + fmt(val("BOP_CA", pg), 0));
  }
  if (code === "EXTDEBT") {
    var pe = atOrBefore("EXTDEBT", String(yearOf(L.p) - 1));
    if (pe) extra = t("التغير " + sgn(val("EXTDEBT", L.p) - val("EXTDEBT", pe), 0) + " مليون دولار", "change " + sgn(val("EXTDEBT", L.p) - val("EXTDEBT", pe), 0) + " USD mn");
  }
  return '<div class="card kpi">' +
    '<div class="n">' + esc(iname(code)) + "</div>" +
    '<div class="v"><span data-fig="' + code + "|" + L.p + "|" + L.v + '">' + fmt(L.v, i.dec) + "</span>" +
    '<span class="u">' + esc(iunit(code)) + "</span></div>" +
    '<div class="prov">' + nd(perLabel(L.p)) + " · <code>" + code + "</code>" + (extra ? "<br>" + extra : "") + "</div>" +
    indEx(code) + "</div>";
}
function shiftMonths(p, n) {
  if (p.length !== 7) return p;
  return addMonths(p, n);
}
function overviewFacts() {
  var out = [];
  var h = latest("INF_H_YY"), c = latest("INF_C_YY");
  var pk = periods("INF_H_YY").reduce(function (a, p) { return (val("INF_H_YY", p) > val("INF_H_YY", a)) ? p : a; }, periods("INF_H_YY")[0]);
  out.push(t(
    "التضخم العام <b>" + fmt(h.v, 1) + "%</b> في " + perLabel(h.p) + "، مقابل <b>" + fmt(c.v, 1) + "%</b> للأساسي. أعلى قراءة في السلسلة كانت <b>" + fmt(val("INF_H_YY", pk), 1) + "%</b> في " + perLabel(pk) + ".",
    "Headline inflation was <b>" + fmt(h.v, 1) + "%</b> in " + perLabel(h.p) + ", against <b>" + fmt(c.v, 1) + "%</b> for core. The highest reading in the series was <b>" + fmt(val("INF_H_YY", pk), 1) + "%</b> in " + perLabel(pk) + "."));
  var od = latest("ODR"), ol = latest("OLR");
  var real = od.v - h.v;
  out.push(t(
    "سعر العائد على الودائع لليلة واحدة <b>" + fmt(od.v, 2) + "%</b>، والتضخم <b>" + fmt(h.v, 1) + "%</b>، فالعائد الحقيقي <b>" + sgn(real, 1) + "</b> نقطة مئوية (حساب بسيط: العائد ناقص التضخم، مش معدل مركب).",
    "The overnight deposit rate is <b>" + fmt(od.v, 2) + "%</b> and inflation is <b>" + fmt(h.v, 1) + "%</b>, so the real return is <b>" + sgn(real, 1) + "</b> percentage points (a simple subtraction, not a compounded rate)."));
  var fx = latest("FX_USD"), fx0 = earliest("FX_USD");
  out.push(t(
    "الدولار <b>" + fmt(fx.v, 2) + "</b> جنيه (متوسط " + perLabel(fx.p) + ")، مقابل <b>" + fmt(fx0.v, 2) + "</b> في " + perLabel(fx0.p) + ": تغير <b>" + sgn(growth("FX_USD", fx0.p, fx.p), 1) + "%</b> خلال " + fmt(yearsBetween(fx0.p, fx.p), 1) + " سنة.",
    "The dollar averaged <b>" + fmt(fx.v, 2) + "</b> pounds in " + perLabel(fx.p) + ", against <b>" + fmt(fx0.v, 2) + "</b> in " + perLabel(fx0.p) + ": a change of <b>" + sgn(growth("FX_USD", fx0.p, fx.p), 1) + "%</b> over " + fmt(yearsBetween(fx0.p, fx.p), 1) + " years."));
  var ca = latest("BOP_CA"), caPrev = atOrBefore("BOP_CA", shiftFiscal(ca.p, -1));
  out.push(t(
    "الحساب الجاري <b>" + fmt(ca.v, 0) + "</b> مليون دولار في " + perLabel(ca.p) + " (عجز)، مقابل <b>" + fmt(val("BOP_CA", caPrev), 0) + "</b> في " + perLabel(caPrev) + ". الدين الخارجي <b>" + fmt(latest("EXTDEBT").v, 0) + "</b> مليون دولار في يونيو " + yearOf(latest("EXTDEBT").p) + ".",
    "The current account recorded <b>" + fmt(ca.v, 0) + "</b> million dollars in " + perLabel(ca.p) + " (a deficit), against <b>" + fmt(val("BOP_CA", caPrev), 0) + "</b> in " + perLabel(caPrev) + ". Gross external debt was <b>" + fmt(latest("EXTDEBT").v, 0) + "</b> million dollars in June " + yearOf(latest("EXTDEBT").p) + "."));
  return out;
}
function missingMonths(code) {
  var ps = periods(code);
  if (!ps.length || ps[0].length !== 7) return [];
  var out = [], p = ps[0], guard = 0;
  while (p <= ps[ps.length - 1] && guard++ < 400) {
    if (val(code, p) === null) out.push(p);
    p = addMonths(p, 1);
  }
  return out;
}
function coverageRows() {
  return CODES.map(function (code) {
    var st = META.stats[code], i = IND[code];
    var miss = st.annual ? st.missing.length : missingMonths(code).length;
    return [
      { html: esc(iname(code)) + ' <code style="font-size:10.5px;color:#8695a0">' + code + "</code>" },
      { html: esc(t(i.freq === "A" ? "سنوي" : "شهري", i.freq === "A" ? "Annual" : "Monthly")) },
      { html: nd(perLabel(st.first)) },
      { html: nd(perLabel(st.last)) },
      { num: st.count },
      { num: String(miss) },
      { html: '<span class="badge">' + esc(i.src.indexOf("api:") === 0 ? t("واجهة البيانات", "data endpoint") : t("ملف Excel رسمي", "official Excel file")) + "</span>" }
    ];
  });
}
function viewOverview() {
  var h = "<h2>" + t("نظرة عامة", "Overview") + "</h2>" +
    '<p class="lede">' + t("آخر رقم منشور في كل مؤشر رئيسي، وتاريخه، ومصدره. الأرقام المنشورة مكتوبة كما هي؛ الأرقام المحسوبة مكتوب عليها إنها محسوبة ومعادلتها ظاهرة.",
      "The latest published value of each headline indicator, with its date and source. Published figures are shown as published; computed figures are labelled and their arithmetic is shown.") + "</p>" +
    ex("overview");
  h += '<div class="grid g4">' + KPI.map(kpiCard).join("") + "</div>";

  h += '<div class="card"><h3>' + t("أربع جمل محسوبة من الأرقام", "Four sentences computed from the numbers") + "</h3><ul class=\"plain\">" +
    overviewFacts().map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
    cap(t("كل جملة مبنية على الأرقام المنشورة أعلاه، ومكتوب فيها الفترة اللي بتحكي عنها. مفيش استنتاج سببي هنا: الأرقام بتتحرك مع بعض، والسبب محتاج تحليل أعمق.",
          "Each sentence is built from the published figures above and names the period it describes. No causal claim is made: numbers move together, and the cause needs deeper analysis.")) + "</div>";

  /* inflation chart, last 60 months */
  var ps = lastN("INF_H_YY", 60), set = {};
  ps.forEach(function (p) { set[p] = true; });
  var core = ps.map(function (p) { return { i: ps.indexOf(p), v: val("INF_C_YY", p) }; });
  var head = ps.map(function (p, i) { return { i: i, v: val("INF_H_YY", p) }; });
  h += '<div class="card"><h3>' + t("التضخم: آخر 60 شهراً", "Inflation: last 60 months") + "</h3>" +
    legend([{ label: t("التضخم العام (سنوي)", "Headline (y/y)"), color: COLORS[0] }, { label: t("التضخم الأساسي (سنوي)", "Core (y/y)"), color: COLORS[1] }]) +
    svgLine([{ label: t("العام", "Headline"), color: COLORS[0], vals: head },
             { label: t("الأساسي", "Core"), color: COLORS[1], vals: core }],
            ps.map(perShort), { dec: 1, aria: t("التضخم السنوي العام والأساسي", "Headline and core annual inflation") }) +
    cap(t("المحور الأفقي شهور، والمحور الرأسي نسبة التغير السنوي. الشهور اللي مش منشورة بتظهر فراغ في الخط، ومش بتتملى.",
          "The horizontal axis is months and the vertical axis is the annual percentage change. Months the source does not publish appear as gaps in the line, never filled.")) +
    indEx("INF_H_YY") + "</div>";

  h += '<div class="card"><h3>' + t("تغطية كل مؤشر في اللقطة", "Coverage of every indicator in the snapshot") + "</h3>" +
    tbl([t("المؤشر", "Indicator"), t("التكرار", "Frequency"), t("أول فترة", "First period"), t("آخر فترة", "Last period"),
         t("عدد القراءات", "Observations"), t("فترات ناقصة", "Missing periods"), t("المصدر", "Source")],
        coverageRows()) +
    cap(t("«فترات ناقصة» = فترات بين أول وآخر قراءة مش منشورة في المصدر. الفترات دي بتفضل فراغ، ومفيش أي استيفاء أو تقدير.",
          "“Missing periods” counts periods between the first and last observation that the source does not publish. They stay gaps; nothing is filled or estimated.")) + "</div>";
  return h;
}

/* ---------------- series ---------------- */
function seriesPeriods(code) {
  var ps = periods(code);
  if (state.range === "all") return ps;
  var n = Number(state.range);
  return ps.slice(Math.max(0, ps.length - n));
}
function viewSeries() {
  var code = state.ind, ps = seriesPeriods(code), i = IND[code];
  var h = "<h2>" + t("السلاسل الزمنية", "Time series") + "</h2>" +
    '<p class="lede">' + t("اختار مؤشراً، وشوف كل فترة برقمها. الجدول تحت الرسم بيوري كل القراءات المنشورة، والفترات الناقصة مكتوبة بالاسم.",
      "Pick an indicator and read every period with its value. The table under the chart lists every published observation, and missing periods are named.") + "</p>";
  h += '<div class="controls">' +
    '<div class="fld"><label for="indSel">' + t("المؤشر", "Indicator") + "</label><select id=\"indSel\">" +
    CODES.map(function (c) { return '<option value="' + c + '"' + (c === code ? " selected" : "") + ">" + esc(iname(c)) + "</option>"; }).join("") +
    "</select></div>" +
    '<div class="fld"><label for="rangeSel">' + t("المدى", "Range") + "</label><select id=\"rangeSel\">" +
    [["all", t("كل السلسلة", "Full series")], ["120", t("آخر 120 فترة", "Last 120 periods")],
     ["60", t("آخر 60 فترة", "Last 60 periods")], ["24", t("آخر 24 فترة", "Last 24 periods")], ["12", t("آخر 12 فترة", "Last 12 periods")]]
      .map(function (o) { return '<option value="' + o[0] + '"' + (state.range === o[0] ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") +
    "</select></div>" +
    '<div class="fld"><label>&nbsp;</label><button type="button" class="dl ghost" data-csv="series">' + t("تنزيل CSV", "Download CSV") + "</button></div>" +
    "</div>" + indEx(code);

  var vals = ps.map(function (p, k) { return { i: k, v: val(code, p) }; });
  var L = latest(code);
  h += '<div class="card"><h3>' + esc(iname(code)) + "</h3>" +
    '<div class="figs">' +
    '<div class="fig"><div class="fl">' + t("آخر قيمة", "Latest value") + '</div><div class="fv"><span data-fig="' + code + "|" + L.p + "|" + L.v + '">' + fmt(L.v, i.dec) + '</span><span class="fu">' + esc(iunit(code)) + "</span></div><div class=\"fn\">" + nd(perLabel(L.p)) + "</div></div>" +
    '<div class="fig"><div class="fl">' + t("أول قيمة", "First value") + "</div><div class=\"fv\">" + fmt(earliest(code).v, i.dec) + '<span class="fu">' + esc(iunit(code)) + "</span></div><div class=\"fn\">" + nd(perLabel(earliest(code).p)) + "</div></div>" +
    '<div class="fig"><div class="fl">' + t("التغير خلال الفترة", "Change over the window") + '</div><div class="fv">' +
      (i.unit_en === "%" ? sgn((val(code, ps[ps.length - 1]) - val(code, ps[0])), i.dec) : sgn(growth(code, ps[0], ps[ps.length - 1]), 1)) +
      '<span class="fu">' + (i.unit_en === "%" ? t("نقطة", "pp") : "%") + '</span></div><div class="fn">' + nd(perLabel(ps[0]) + " → " + perLabel(ps[ps.length - 1])) + "</div></div>" +
    '<div class="fig"><div class="fl">' + t("عدد القراءات في النافذة", "Observations in the window") + '</div><div class="fv">' + vals.filter(function (x) { return x.v !== null; }).length + '<span class="fu">/ ' + ps.length + "</span></div><div class=\"fn\">" + t("منشور / إجمالي الفترات", "published / periods") + "</div></div>" +
    "</div>" +
    svgLine([{ label: iname(code), color: COLORS[0], vals: vals }], ps.map(perShort),
            { dec: i.dec, aria: iname(code), height: 340, zero: i.unit_en.indexOf("%") < 0 }) +
    cap(esc(iname(code)) + " · " + esc(iunit(code)) + " · " + t("كل نقطة هي قيمة منشورة لفترة محددة، والفجوات في الخط هي فترات مش منشورة.",
          esc(iname(code)) + " · " + esc(iunit(code)) + " · every point is a published value for one period; gaps in the line are periods the source does not publish.")) + "</div>";

  var rows = ps.map(function (p) {
    var v = val(code, p);
    return [{ html: nd(perLabel(p)) },
            v === null ? { miss: true } : { html: '<span data-fig="' + code + "|" + p + "|" + v + '">' + fmt(v, i.dec) + "</span>" },
            { html: '<span class="muted">' + esc(iunit(code)) + "</span>" }];
  }).reverse();
  var miss = i.freq === "A" ? META.stats[code].missing : missingMonths(code);
  h += '<div class="card"><h3>' + t("كل القراءات", "Every observation") + "</h3>" +
    tbl([t("الفترة", "Period"), t("القيمة", "Value"), t("الوحدة", "Unit")], rows) +
    (miss.length ? note("<b>" + t("فترات ناقصة (" + miss.length + "):", "Missing periods (" + miss.length + "):") + "</b> " +
      miss.map(function (p) { return nd(perLabel(p)); }).join(" · ") +
      "<br>" + t("الفترات دي مش منشورة في المصدر، وبالتالي مفيش رقم لها. مفيش أي استيفاء أو استقراء.",
                 "The source does not publish these periods, so there is no value for them. Nothing is filled or extrapolated.")) :
      note(t("مفيش فترات ناقصة داخل مدى السلسلة.", "No missing periods inside the series range."))) + "</div>";
  return h;
}

/* ---------------- comparison ---------------- */
function viewCompare() {
  var h = "<h2>" + t("المقارنة", "Comparison") + "</h2>" +
    '<p class="lede">' + t("البنك المركزي المصري بينشر بيانات مصر فقط، فمفيش مقارنة بين دول من نفس المصدر. البديل هنا مقارنة من نوعين: فترة مقابل فترة لنفس المؤشر، أو مؤشر مقابل مؤشر في نفس الفترة.",
      "The Central Bank of Egypt publishes Egypt only, so a cross-country comparison cannot be made from this source. The equivalent here is a comparison of two kinds: one period against another for the same indicator, or one indicator against another over the same period.") + "</p>" +
    note(t("لو عايز مقارنة مع السعودية أو المغرب أو الأردن أو تركيا أو جنوب أفريقيا، الأرقام دي مش في مصدر البنك المركزي المصري، ومش هتتجاب من ناشر تاني هنا عشان ما نخلطش مصدرين في تطبيق واحد.",
           "Comparing with Saudi Arabia, Morocco, Jordan, Türkiye or South Africa is not possible from this source: CBE does not publish their data, and this app does not mix in another publisher to fill the gap.")) +
    '<div class="controls"><div class="fld"><label>' + t("نوع المقارنة", "Comparison type") + '</label><div class="chips">' +
    '<button type="button" class="chip" data-cmp="periods" aria-pressed="' + (state.cmpMode === "periods") + '">' + t("فترة مقابل فترة", "Period vs period") + "</button>" +
    '<button type="button" class="chip" data-cmp="inds" aria-pressed="' + (state.cmpMode === "inds") + '">' + t("مؤشر مقابل مؤشر", "Indicator vs indicator") + "</button>" +
    "</div></div></div>";

  if (state.cmpMode === "periods") {
    var code = state.cmpInd, ps = periods(code), i = IND[code];
    if (!state.cmpA || ps.indexOf(state.cmpA) < 0) state.cmpA = ps[Math.max(0, ps.length - 1)];
    if (!state.cmpB || ps.indexOf(state.cmpB) < 0) state.cmpB = ps[Math.max(0, ps.length - 13)];
    h += '<div class="controls">' +
      '<div class="fld"><label for="cmpInd">' + t("المؤشر", "Indicator") + '</label><select id="cmpInd">' +
      CODES.map(function (c) { return '<option value="' + c + '"' + (c === code ? " selected" : "") + ">" + esc(iname(c)) + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label for="cmpA">' + t("الفترة أ", "Period A") + '</label><select id="cmpA">' +
      ps.map(function (p) { return '<option value="' + p + '"' + (p === state.cmpA ? " selected" : "") + ">" + esc(perLabel(p)) + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label for="cmpB">' + t("الفترة ب", "Period B") + '</label><select id="cmpB">' +
      ps.map(function (p) { return '<option value="' + p + '"' + (p === state.cmpB ? " selected" : "") + ">" + esc(perLabel(p)) + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label>&nbsp;</label><button type="button" class="dl ghost" data-csv="compare">' + t("تنزيل CSV", "Download CSV") + "</button></div></div>";
    var a = val(code, state.cmpA), b = val(code, state.cmpB);
    var ch = (a === null || b === null) ? null : b - a;
    var pc = (a === null || b === null || a === 0) ? null : (b - a) / Math.abs(a) * 100;
    h += '<div class="card"><h3>' + esc(iname(code)) + ": " + nd(perLabel(state.cmpA)) + " ↔ " + nd(perLabel(state.cmpB)) + "</h3>" +
      figs([[t("الفترة أ", "Period A"), fmt(a, i.dec), esc(iunit(code)), nd(perLabel(state.cmpA))],
            [t("الفترة ب", "Period B"), fmt(b, i.dec), esc(iunit(code)), nd(perLabel(state.cmpB))],
            [t("الفرق", "Difference"), sgn(ch, i.dec), (i.unit_en === "%" ? t("نقطة", "pp") : esc(iunit(code))), t("ب ناقص أ", "B minus A")],
            [t("التغير النسبي", "Relative change"), sgn(pc, 1), "%", t("نسبة الفرق إلى أ", "difference over A")]]) +
      svgBars([{ label: perLabel(state.cmpA), per: perShort(state.cmpA), v: a, color: COLORS[1] },
               { label: perLabel(state.cmpB), per: perShort(state.cmpB), v: b, color: COLORS[0] }],
              { dec: i.dec, aria: iname(code) }) +
      formula(t("الفرق = " + fmt(b, i.dec) + " − " + fmt(a, i.dec) + " = " + sgn(ch, i.dec) + " " + iunit(code) + "\n" +
                 "التغير % = (" + fmt(b, i.dec) + " − " + fmt(a, i.dec) + ") ÷ |" + fmt(a, i.dec) + "| × 100 = " + sgn(pc, 1) + "%",
                 "Difference = " + fmt(b, i.dec) + " − " + fmt(a, i.dec) + " = " + sgn(ch, i.dec) + " " + iunit(code) + "\n" +
                 "Change % = (" + fmt(b, i.dec) + " − " + fmt(a, i.dec) + ") ÷ |" + fmt(a, i.dec) + "| × 100 = " + sgn(pc, 1) + "%")) +
      cap(t("الأعمدة بتبدأ من الصفر، والفترتين مختارتين من نفس السلسلة المنشورة، مش من تقديرات.",
            "Bars start at zero, and both periods are taken from the same published series, not from estimates.")) + indEx(code) + "</div>";
  } else {
    var cA = state.cmpInd, cB = state.cmpIndB;
    var pA = periods(cA), pB = periods(cB);
    var common = pA.filter(function (p) { return pB.indexOf(p) >= 0; });
    if (!state.cmpBase || common.indexOf(state.cmpBase) < 0) state.cmpBase = common[0] || pA[0];
    h += '<div class="controls">' +
      '<div class="fld"><label for="cmpInd">' + t("المؤشر أ", "Indicator A") + '</label><select id="cmpInd">' +
      CODES.map(function (c) { return '<option value="' + c + '"' + (c === cA ? " selected" : "") + ">" + esc(iname(c)) + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label for="cmpIndB">' + t("المؤشر ب", "Indicator B") + '</label><select id="cmpIndB">' +
      CODES.map(function (c) { return '<option value="' + c + '"' + (c === cB ? " selected" : "") + ">" + esc(iname(c)) + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label for="cmpBase">' + t("سنة الأساس (=100)", "Base period (=100)") + '</label><select id="cmpBase">' +
      common.map(function (p) { return '<option value="' + p + '"' + (p === state.cmpBase ? " selected" : "") + ">" + esc(perLabel(p)) + "</option>"; }).join("") + "</select></div>" +
      '<div class="fld"><label>&nbsp;</label><button type="button" class="dl ghost" data-csv="compare">' + t("تنزيل CSV", "Download CSV") + "</button></div></div>";

    var baseA = val(cA, state.cmpBase), baseB = val(cB, state.cmpBase);
    var labels = pA.filter(function (p) { return p >= state.cmpBase && pB.indexOf(p) >= 0; });
    var sA = labels.map(function (p, k) { return { i: k, v: baseA ? val(cA, p) / baseA * 100 : null }; });
    var sB = labels.map(function (p, k) { return { i: k, v: baseB ? val(cB, p) / baseB * 100 : null }; });
    var r = corrMonthly(cA, cB, 0);
    h += '<div class="card"><h3>' + esc(iname(cA)) + " ↔ " + esc(iname(cB)) + " (" + nd(perLabel(state.cmpBase)) + " = 100)</h3>" +
      legend([{ label: iname(cA), color: COLORS[0] }, { label: iname(cB), color: COLORS[1] }]) +
      svgLine([{ label: iname(cA), color: COLORS[0], vals: sA }, { label: iname(cB), color: COLORS[1], vals: sB }],
              labels.map(perShort), { dec: 0, aria: iname(cA) + " vs " + iname(cB) }) +
      figs([[t("المؤشر أ في آخر فترة", "A at last period"), fmt(val(cA, labels[labels.length - 1]), IND[cA].dec), esc(iunit(cA))],
            [t("المؤشر ب في آخر فترة", "B at last period"), fmt(val(cB, labels[labels.length - 1]), IND[cB].dec), esc(iunit(cB))],
            [t("معامل الارتباط الشهري", "Monthly correlation"), r.r === null ? "—" : fmt(r.r, 2), "", t("على " + r.n + " شهر", "on " + r.n + " months")]]) +
      formula(t("الرقم القياسي = (القيمة ÷ قيمة سنة الأساس) × 100", "Index = (value ÷ base-period value) × 100")) +
      cap(t("الفهرسة بتخلي مؤشرين بوحدات مختلفة قابلين للمقارنة على نفس الرسم. الارتباط بيوصف التحرك المشترك، ومش بيثبت إن واحد سبب التاني.",
            "Indexing makes two indicators with different units comparable on one chart. Correlation describes co-movement; it does not show that one caused the other.")) +
      (r.r === null ? "" : concl(t("على " + r.n + " شهر مشترك، معامل الارتباط بين المؤشرين " + fmt(r.r, 2) + ". ده رقم وصفي للتحرك المشترك، مش دليل سببية.",
        "Across " + r.n + " shared months the correlation between the two indicators is " + fmt(r.r, 2) + ". This describes co-movement; it is not evidence of causation."))) +
      "</div>";
  }
  return h;
}

/* ---------------- simulation ---------------- */
function fyAfter(p, n) {
  var y = yearOf(p) + n;
  return "FY" + y + "/" + String((y + 1) % 100).padStart(2, "0");
}
function simInds() { return CODES.filter(function (c) { return periods(c).length >= (isAnnual(c) ? 10 : 24); }); }
function histRate(code) {
  var ps = periods(code);
  if (!ps.length) return null;
  var a = ps[0], b = ps[ps.length - 1];
  var y = yearsBetween(a, b);
  var v0 = val(code, a), v1 = val(code, b);
  if (!y || v0 === null || v1 === null || v0 === 0) return null;
  return (Math.pow(Math.abs(v1 / v0), 1 / y) - 1) * 100;
}
var SIM_MODELS = [
  { id: "growth", ar: "نمو مركب لمؤشر", en: "Compound growth of an indicator" },
  { id: "power", ar: "القوة الشرائية والتضخم", en: "Purchasing power and inflation" },
  { id: "fisher", ar: "العائد الحقيقي (فيشر)", en: "Real return (Fisher)" },
  { id: "fxpass", ar: "تمرير سعر الصرف للأسعار", en: "Exchange-rate pass-through to prices" },
  { id: "debt", ar: "مسار الدين الخارجي", en: "External debt path" },
  { id: "money", ar: "النقود إلى التضخم", en: "Money to inflation" }
];
function simModelName(id) {
  for (var i = 0; i < SIM_MODELS.length; i++) if (SIM_MODELS[i].id === id) return t(SIM_MODELS[i].ar, SIM_MODELS[i].en);
  return "";
}
function projBadge() { return '<span class="badge proj">' + t("إسقاط", "projection") + "</span>"; }
function measBadge() { return '<span class="badge">' + t("مقاس", "measured") + "</span>"; }
function simCtl(id, labelAr, labelEn, value, step) {
  return '<div class="fld"><label for="' + id + '">' + t(labelAr, labelEn) + '</label><input id="' + id + '" type="number" step="' + (step || "0.1") + '" value="' + value + '"></div>';
}
function simSel(id, labelAr, labelEn, opts, cur) {
  return '<div class="fld"><label for="' + id + '">' + t(labelAr, labelEn) + '</label><select id="' + id + '">' +
    opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(cur) === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></div>";
}
function simCsvBtn() { return '<div class="fld"><label>&nbsp;</label><button type="button" class="dl ghost" data-csv="sim">' + t("تنزيل CSV", "Download CSV") + "</button></div>"; }
function simNote(txt) { return note(txt, "proj"); }
function simTable(headers, rows) { return tbl(headers, rows); }

/* ---- 1. compound growth of one indicator ---- */
function simGrowth() {
  var s = state.sim;
  if (!IND[s.ind] || !periods(s.ind).length) s.ind = simInds()[0];
  var code = s.ind, i = IND[code], annual = isAnnual(code), L = latest(code);
  if (s.rate === null || s.rate === undefined) {
    var hr = histRate(code);
    s.rate = hr === null ? 5 : Math.round(hr * 100) / 100;
  }
  var hz = s.hz || (annual ? 5 : 12), years = annual ? hz : hz / 12, rate = s.rate;
  var proj = L.v * Math.pow(1 + rate / 100, years);
  var labels = [], measured = [], projected = [];
  var ps = periods(code), tail = ps.slice(Math.max(0, ps.length - Math.min(24, ps.length)));
  tail.forEach(function (p, k) { labels.push(perShort(p)); measured.push({ i: k, v: val(code, p) }); });
  var lastIdx = labels.length - 1;
  for (var st = 1; st <= hz; st++) {
    var t2 = annual ? st : st / 12;
    var p2 = annual ? fyAfter(L.p, st) : addMonths(L.p, st);
    labels.push(perShort(p2));
    measured.push({ i: lastIdx + st, v: null });
    projected.push({ i: lastIdx + st, v: L.v * Math.pow(1 + rate / 100, t2) });
  }
  projected.unshift({ i: lastIdx, v: L.v });
  var target = s.target, needRate = (target && L.v) ? (Math.pow(target / L.v, 1 / years) - 1) * 100 : null;
  var h = '<div class="card"><h3>' + esc(iname(code)) + "</h3>" +
    figs([[t("آخر قيمة مقاسة", "Last measured"), fmt(L.v, i.dec), esc(iunit(code)), nd(perLabel(L.p)) + " " + measBadge()],
          [t("المعدل السنوي", "Annual rate"), sgn(rate, 2), "%", t("مختار", "chosen")],
          [t("الإسقاط بعد " + (annual ? hz + " سنة" : hz + " شهراً"), "Projection after " + (annual ? hz + " years" : hz + " months")),
           fmt(proj, i.dec), esc(iunit(code)), projBadge()]]) +
    legend([{ label: t("مقاس ومنشور", "Measured, published"), color: COLORS[0] },
            { label: t("إسقاط (معادلة ظاهرة)", "Projection (formula shown)"), color: COLORS[2], dash: true }]) +
    svgLine([{ label: t("مقاس", "measured"), color: COLORS[0], vals: measured },
             { label: t("إسقاط", "projection"), color: COLORS[2], dash: true, vals: projected }],
            labels, { dec: i.dec, aria: iname(code), height: 340 }) +
    formula(t("الإسقاط = " + fmt(L.v, i.dec) + " × (1 + " + fmt(rate, 2) + "% ÷ 100)^" + fmt(years, 2) + " = " + fmt(proj, i.dec) + " " + iunit(code) + "\n" +
               "السنوات = " + (annual ? hz : hz + " شهراً ÷ 12") + " = " + fmt(years, 2) + " سنة",
               "Projection = " + fmt(L.v, i.dec) + " × (1 + " + fmt(rate, 2) + "% ÷ 100)^" + fmt(years, 2) + " = " + fmt(proj, i.dec) + " " + iunit(code) + "\n" +
               "Years = " + (annual ? hz : hz + " months ÷ 12") + " = " + fmt(years, 2))) +
    simNote(t("الافتراض: المعدل السنوي " + fmt(rate, 2) + "% يفضل ثابت طول الأفق، ومفيش صدمات أو تغير في السياسة. ده افتراض حسابي، مش توقع.",
              "Assumption: the annual rate of " + fmt(rate, 2) + "% stays constant for the whole horizon, with no shocks or policy change. This is an arithmetic assumption, not a forecast.")) +
    (needRate === null ? "" : formula(t("المعدل المطلوب للوصول إلى الهدف = ((" + fmt(target, i.dec) + " ÷ " + fmt(L.v, i.dec) + ")^(1 ÷ " + fmt(years, 2) + ") − 1) × 100 = " + sgn(needRate, 2) + "% سنوياً",
      "Rate needed to reach the target = ((" + fmt(target, i.dec) + " ÷ " + fmt(L.v, i.dec) + ")^(1 ÷ " + fmt(years, 2) + ") − 1) × 100 = " + sgn(needRate, 2) + "% a year"))) +
    "</div>";
  var rows = [];
  tail.forEach(function (p) { rows.push([nd(perLabel(p)), { num: fmt(val(code, p), i.dec) }, measBadge()]); });
  for (var s2 = 1; s2 <= hz; s2++) {
    var t3 = annual ? s2 : s2 / 12;
    var p3 = annual ? fyAfter(L.p, s2) : addMonths(L.p, s2);
    rows.push([nd(perLabel(p3)), { num: fmt(L.v * Math.pow(1 + rate / 100, t3), i.dec) }, projBadge()]);
  }
  h += '<div class="card"><h3>' + t("الجدول: مقاس وإسقاط منفصلين", "Table: measured and projected kept apart") + "</h3>" +
    simTable([t("الفترة", "Period"), t("القيمة", "Value"), t("النوع", "Type")], rows.slice().reverse()) +
    cap(t("الصفوف المعلَّمة «إسقاط» محسوبة بالمعادلة أعلاه ومش منشورة من البنك المركزي. الصفوف «مقاس» منشورة كما هي.",
          "Rows marked “projection” are computed with the formula above and are not published by CBE. Rows marked “measured” are published as they stand.")) + "</div>";
  var csv = [["indicator_code", "period", "value", "type", "annual_rate_pct"]];
  tail.forEach(function (p) { csv.push([code, p, val(code, p), "measured", ""]); });
  for (var s3 = 1; s3 <= hz; s3++) csv.push([code, annual ? fyAfter(L.p, s3) : addMonths(L.p, s3), L.v * Math.pow(1 + rate / 100, (annual ? s3 : s3 / 12)), "projection", rate]);
  return { html: h, csv: csv };
}

/* ---- 2. purchasing power under inflation ---- */
function simPower() {
  var s = state.sim, L = latest("INF_H_YY");
  if (s.rate === null || s.rate === undefined) s.rate = Math.round(L.v * 10) / 10;
  var r = s.rate / 100, yrs = s.yrs || 5;
  var left = 100 / Math.pow(1 + r, yrs);
  var rise = (Math.pow(1 + r, yrs) - 1) * 100;
  var half = r > 0 ? Math.log(0.5) / Math.log(1 + r) : null;
  var needHalf = r > 0 ? (Math.pow(0.5, 1 / yrs) - 1) * 100 : null;
  var items = [], rows = [];
  [1, 2, 3, 5, 10].forEach(function (y) {
    var v = 100 / Math.pow(1 + r, y);
    items.push({ label: t("بعد " + y + " سنة", "after " + y + " years"), per: t("جنيه", "EGP"), v: v, color: y <= yrs ? COLORS[2] : COLORS[1] });
    rows.push([t("بعد " + y + " سنة", "after " + y + " years"), { num: fmt(v, 1) }, { num: fmt((Math.pow(1 + r, y) - 1) * 100, 1) }, projBadge()]);
  });
  var h = '<div class="card"><h3>' + t("قوة الـ100 جنيه بعد " + yrs + " سنة", "What 100 pounds is worth after " + yrs + " years") + "</h3>" +
    figs([[t("التضخم المستخدم", "Inflation used"), sgn(s.rate, 1), "%", nd(perLabel(L.p)) + " " + measBadge()],
          [t("قيمة 100 جنيه", "Value of 100 pounds"), fmt(left, 1), t("جنيه", "EGP"), t("بعد " + yrs + " سنة", "after " + yrs + " years") + " " + projBadge()],
          [t("غلاء الأسعار", "Price rise"), fmt(rise, 1), "%", t("نفس الفترة", "same period") + " " + projBadge()],
          [t("نصف القيمة في", "Half the value in"), half === null ? "—" : fmt(half, 1), t("سنة", "years"), t("لو المعدل ثبت", "if the rate holds")]]) +
    svgBars(items, { dec: 1, aria: t("قوة 100 جنيه عبر السنين", "Purchasing power of 100 pounds over time") }) +
    formula(t("القيمة = 100 ÷ (1 + " + fmt(s.rate, 1) + "% ÷ 100)^" + yrs + " = " + fmt(left, 1) + " جنيه\n" +
               "غلاء الأسعار = (1 + " + fmt(s.rate, 1) + "% ÷ 100)^" + yrs + " − 1 = " + fmt(rise, 1) + "%",
               "Value = 100 ÷ (1 + " + fmt(s.rate, 1) + "% ÷ 100)^" + yrs + " = " + fmt(left, 1) + " pounds\n" +
               "Price rise = (1 + " + fmt(s.rate, 1) + "% ÷ 100)^" + yrs + " − 1 = " + fmt(rise, 1) + "%")) +
    simNote(t("الافتراض: التضخم يفضل " + fmt(s.rate, 1) + "% كل سنة على مدى " + yrs + " سنة، ومفيش تغير في سلة الإنفاق. القيمة المحسوبة للـ100 جنيه إسقاط، والتضخم المستخدم رقم منشور لشهر واحد.",
              "Assumption: inflation stays at " + fmt(s.rate, 1) + "% a year for " + yrs + " years and the spending basket does not change. The value of 100 pounds is a projection; the inflation figure is a published single month.")) +
    (needHalf === null ? "" : formula(t("التضخم المطلوب لتنصيف القيمة في " + yrs + " سنة = ((0.5)^(1 ÷ " + yrs + ") − 1) × 100 = " + sgn(needHalf, 2) + "% سنوياً",
      "Inflation needed to halve the value in " + yrs + " years = ((0.5)^(1 ÷ " + yrs + ") − 1) × 100 = " + sgn(needHalf, 2) + "% a year"))) +
    "</div>" +
    '<div class="card"><h3>' + t("الجدول: كل سنة والقيمة", "Table: each year and the value") + "</h3>" +
    simTable([t("المدة", "Horizon"), t("قوة 100 جنيه", "Value of 100 pounds"), t("غلاء الأسعار %", "Price rise %"), t("النوع", "Type")], rows) + "</div>";
  var csv = [["horizon_years", "value_of_100", "price_rise_pct", "type"]];
  [1, 2, 3, 5, 10].forEach(function (y) { csv.push([y, 100 / Math.pow(1 + r, y), (Math.pow(1 + r, y) - 1) * 100, "projection"]); });
  return { html: h, csv: csv };
}

/* ---- 3. Fisher: nominal against real ---- */
function simFisher() {
  var s = state.sim, odr = latest("ODR"), inf = latest("INF_H_YY");
  if (s.nom === null || s.nom === undefined) s.nom = odr.v;
  if (s.rate === null || s.rate === undefined) s.rate = inf.v;
  if (s.target === null || s.target === undefined) s.target = 2;
  var real = ((1 + s.nom / 100) / (1 + s.rate / 100) - 1) * 100;
  var approx = s.nom - s.rate;
  var needNom = ((1 + s.target / 100) * (1 + s.rate / 100) - 1) * 100;
  var rows = [], items = [];
  [10, 15, 20, 25, 30].forEach(function (n) {
    var rr = ((1 + n / 100) / (1 + s.rate / 100) - 1) * 100;
    items.push({ label: t("اسمي " + n + "%", "nominal " + n + "%"), per: "%", v: rr, color: n === Math.round(s.nom) ? COLORS[2] : COLORS[0] });
    rows.push([{ num: fmt(n, 1) }, { num: fmt(rr, 2) }, { num: fmt(n - s.rate, 2) }]);
  });
  var h = '<div class="card"><h3>' + t("العائد الحقيقي على سعر اسمي " + fmt(s.nom, 2) + "%", "The real return on a nominal " + fmt(s.nom, 2) + "%") + "</h3>" +
    figs([[t("السعر الاسمي", "Nominal rate"), fmt(s.nom, 2), "%", nd(perLabel(odr.p)) + " " + measBadge()],
          [t("التضخم", "Inflation"), fmt(s.rate, 1), "%", nd(perLabel(inf.p)) + " " + measBadge()],
          [t("العائد الحقيقي (فيشر)", "Real return (Fisher)"), fmt(real, 2), "%", t("محسوب", "computed")],
          [t("الفرق البسيط", "Simple difference"), fmt(approx, 2), "%", t("اسمي − تضخم", "nominal − inflation")],
          [t("الفرق بين الطريقتين", "Gap between the two"), fmt(Math.abs(real - approx), 2), t("نقطة", "pp"), t("خطأ التقريب", "approximation error")]]) +
    svgBars(items, { dec: 2, aria: t("العائد الحقيقي عند أسعار اسمية مختلفة", "Real return at different nominal rates") }) +
    formula(t("الحقيقي = ((1 + " + fmt(s.nom, 2) + "% ÷ 100) ÷ (1 + " + fmt(s.rate, 1) + "% ÷ 100) − 1) × 100 = " + fmt(real, 2) + "%\n" +
               "التقريب البسيط = " + fmt(s.nom, 2) + "% − " + fmt(s.rate, 1) + "% = " + fmt(approx, 2) + "%",
               "Real = ((1 + " + fmt(s.nom, 2) + "% ÷ 100) ÷ (1 + " + fmt(s.rate, 1) + "% ÷ 100) − 1) × 100 = " + fmt(real, 2) + "%\n" +
               "Simple approximation = " + fmt(s.nom, 2) + "% − " + fmt(s.rate, 1) + "% = " + fmt(approx, 2) + "%")) +
    simNote(t("الافتراض: السعر الاسمي والتضخم الاتنين سنويين ومقارنين لنفس الفترة، ومفيش ضرائب على الفائدة ولا رسوم. المعادلة بتفترض إن العائد بيتعاد استثماره بنفس السعر.",
              "Assumption: both the nominal rate and inflation are annual and cover the same period, with no tax on interest and no fees. The formula assumes the return is reinvested at the same rate.")) +
    formula(t("السعر الاسمي المطلوب لعائد حقيقي " + fmt(s.target, 1) + "% = ((1 + " + fmt(s.target, 1) + "% ÷ 100) × (1 + " + fmt(s.rate, 1) + "% ÷ 100) − 1) × 100 = " + fmt(needNom, 2) + "%",
      "Nominal rate needed for a " + fmt(s.target, 1) + "% real return = ((1 + " + fmt(s.target, 1) + "% ÷ 100) × (1 + " + fmt(s.rate, 1) + "% ÷ 100) − 1) × 100 = " + fmt(needNom, 2) + "%")) +
    "</div>" +
    '<div class="card"><h3>' + t("الجدول: سعر اسمي مقابل عائد حقيقي", "Table: nominal rate against real return") + "</h3>" +
    simTable([t("الاسمي %", "Nominal %"), t("الحقيقي % (فيشر)", "Real % (Fisher)"), t("الفرق البسيط", "Simple difference")], rows) +
    cap(t("الصفوف محسوبة على نفس التضخم المستخدم فوق، والصف اللي سعره " + fmt(s.nom, 2) + "% هو الحالة الحالية.",
          "Every row uses the inflation above; the row at " + fmt(s.nom, 2) + "% is the current case.")) + "</div>";
  var csv = [["nominal_rate", "real_rate_fisher", "simple_difference"]];
  rows.forEach(function (r) { csv.push([r[0].num, r[1].num, r[2].num]); });
  return { html: h, csv: csv };
}

/* ---- 4. exchange-rate pass-through to prices ---- */
function simFxPass() {
  var s = state.sim, ps = periods("FX_USD");
  var L = ps[ps.length - 1], P12 = addMonths(L, -12);
  var dep12 = (val("FX_USD", L) / val("FX_USD", P12) - 1) * 100;
  var inf12 = 1;
  for (var k = 0; k < 12; k++) { var q = addMonths(L, -k); if (val("INF_H_MM", q) !== null) inf12 *= (1 + val("INF_H_MM", q) / 100); }
  inf12 = (inf12 - 1) * 100;
  if (s.dep === null || s.dep === undefined) s.dep = Math.round(dep12 * 10) / 10;
  if (s.pass === null || s.pass === undefined) s.pass = 0.5;
  if (s.target === null || s.target === undefined) s.target = 10;
  var priceRise = s.dep * s.pass;
  var implied = dep12 ? inf12 / dep12 : null;
  var needDep = (s.pass && s.target) ? s.target / s.pass : null;
  var rows = [], items = [];
  [0.2, 0.35, 0.5, 0.65, 0.8].forEach(function (p) {
    var pr = s.dep * p;
    items.push({ label: t("تمرير " + Math.round(p * 100) + "%", "pass-through " + Math.round(p * 100) + "%"), per: "%", v: pr, color: Math.abs(p - s.pass) < 1e-9 ? COLORS[2] : COLORS[1] });
    rows.push([{ num: Math.round(p * 100) + "%" }, { num: fmt(pr, 1) }, { num: fmt(100 * (1 + pr / 100), 1) }]);
  });
  var h = '<div class="card"><h3>' + t("أثر تخفيض " + fmt(s.dep, 1) + "% على الأسعار", "The effect of a " + fmt(s.dep, 1) + "% depreciation on prices") + "</h3>" +
    figs([[t("تخفيض الدولار آخر 12 شهراً", "Dollar move, last 12 months"), sgn(dep12, 1), "%", nd(perLabel(L)) + " " + measBadge()],
          [t("التضخم المحقق آخر 12 شهراً", "Realised inflation, last 12 months"), fmt(inf12, 1), "%", nd(perLabel(L)) + " " + measBadge()],
          [t("التمرير المستنتج", "Implied pass-through"), implied === null ? "—" : fmt(implied * 100, 0) + "%", "", t("تضخم ÷ تخفيض", "inflation ÷ depreciation")],
          [t("التمرير المستخدم", "Pass-through used"), fmt(s.pass * 100, 0), "%", t("مختار", "chosen")],
          [t("أثر الأسعار", "Price effect"), fmt(priceRise, 1), "%", projBadge()]]) +
    svgBars(items, { dec: 1, aria: t("أثر التخفيض عند معاملات تمرير مختلفة", "Price effect at different pass-through coefficients") }) +
    formula(t("أثر الأسعار = " + fmt(s.dep, 1) + "% × " + fmt(s.pass, 2) + " = " + fmt(priceRise, 1) + "%\n" +
               "المؤشر بعد الأثر = 100 × (1 + " + fmt(priceRise, 1) + "% ÷ 100) = " + fmt(100 * (1 + priceRise / 100), 1),
               "Price effect = " + fmt(s.dep, 1) + "% × " + fmt(s.pass, 2) + " = " + fmt(priceRise, 1) + "%\n" +
               "Index after the effect = 100 × (1 + " + fmt(priceRise, 1) + "% ÷ 100) = " + fmt(100 * (1 + priceRise / 100), 1))) +
    simNote(t("الافتراض: معامل التمرير " + fmt(s.pass * 100, 0) + "% من التخفيض يوصل للأسعار المحلية في سنة واحدة، وإن التخفيض بيحصل مرة واحدة ومفيش حاجة تانية بتتحرك. التمرير المستنتج وصف للماضي مش معامل مضمون للمستقبل.",
              "Assumption: " + fmt(s.pass * 100, 0) + "% of the depreciation reaches domestic prices within one year, the move happens at once, and nothing else changes. The implied pass-through describes the past and is not a guaranteed coefficient for the future.")) +
    (needDep === null ? "" : formula(t("التخفيض المطلوب لغلاء " + fmt(s.target, 1) + "% = " + fmt(s.target, 1) + "% ÷ " + fmt(s.pass, 2) + " = " + fmt(needDep, 1) + "%",
      "Depreciation needed for a " + fmt(s.target, 1) + "% price rise = " + fmt(s.target, 1) + "% ÷ " + fmt(s.pass, 2) + " = " + fmt(needDep, 1) + "%"))) +
    "</div>" +
    '<div class="card"><h3>' + t("الجدول: التمرير والأثر", "Table: pass-through and effect") + "</h3>" +
    simTable([t("معامل التمرير", "Pass-through"), t("غلاء الأسعار %", "Price rise %"), t("المؤشر بعد الأثر", "Index after")], rows) +
    cap(t("الصفوف إسقاط حسابي على نفس التخفيض، مش تقديرات منشورة؛ المعامل الحقيقي بيتغير مع الوقت وحسب نوع السلعة.",
          "The rows are arithmetic on the same depreciation, not published estimates; the real coefficient varies over time and by product.")) + "</div>";
  var csv = [["pass_through", "price_rise_pct", "index_after", "type"]];
  rows.forEach(function (r) { csv.push([r[0].num, r[1].num, r[2].num, "projection"]); });
  return { html: h, csv: csv };
}

/* ---- 5. external debt path ---- */
function simDebt() {
  var s = state.sim, L = latest("EXTDEBT");
  var ps = periods("EXTDEBT"), back = ps[Math.max(0, ps.length - 6)];
  var gHist = (Math.pow(L.v / val("EXTDEBT", back), 1 / (Number(L.p) - Number(back))) - 1) * 100;
  if (s.growth === null || s.growth === undefined) s.growth = Math.round(gHist * 10) / 10;
  if (s.dep === null || s.dep === undefined) s.dep = 5;
  if (s.yrs === null || s.yrs === undefined) s.yrs = 5;
  var exp = latest("BOP_EXPORTS"), fx = latest("FX_USD");
  var ratio0 = L.v / exp.v * 100;
  if (s.target === null || s.target === undefined) s.target = Math.round(ratio0);
  var rows = [], items = [];
  for (var y = 0; y <= s.yrs; y++) {
    var debt = L.v * Math.pow(1 + s.growth / 100, y);
    var egp = debt * fx.v * Math.pow(1 + s.dep / 100, y);
    var ratio = debt / exp.v * 100;
    rows.push([t("سنة " + y, "year " + y), { num: fmt(debt, 0) }, { num: fmt(egp / 1e3, 1) }, { num: fmt(ratio, 0) }, y === 0 ? measBadge() : projBadge()]);
    items.push({ label: t("سنة " + y, "year " + y), per: t("مليون دولار", "USD mn"), v: debt, color: y === 0 ? COLORS[0] : COLORS[2] });
  }
  var debtEnd = L.v * Math.pow(1 + s.growth / 100, s.yrs);
  var ratioEnd = debtEnd / exp.v * 100;
  var needG = (Math.pow((s.target / 100) * exp.v / L.v, 1 / s.yrs) - 1) * 100;
  var h = '<div class="card"><h3>' + t("مسار الدين الخارجي على " + s.yrs + " سنوات", "The external debt path over " + s.yrs + " years") + "</h3>" +
    figs([[t("الدين الآن", "Debt now"), fmt(L.v, 0), t("مليون دولار", "USD mn"), L.p + " " + measBadge()],
          [t("نمو الدين في التاريخ", "Historical growth"), sgn(gHist, 1), "%", t("سنوياً من " + back, "a year since " + back)],
          [t("نسبة الدين للصادرات الآن", "Debt to exports now"), fmt(ratio0, 0), "%", nd(perLabel(exp.p))],
          [t("الدين بعد " + s.yrs + " سنوات", "Debt after " + s.yrs + " years"), fmt(debtEnd, 0), t("مليون دولار", "USD mn"), projBadge()],
          [t("النسبة بعد " + s.yrs + " سنوات", "Ratio after " + s.yrs + " years"), fmt(ratioEnd, 0), "%", projBadge()]]) +
    svgBars(items, { dec: 0, aria: t("مسار الدين الخارجي", "External debt path") }) +
    formula(t("الدين بعد " + s.yrs + " سنوات = " + fmt(L.v, 0) + " × (1 + " + fmt(s.growth, 1) + "% ÷ 100)^" + s.yrs + " = " + fmt(debtEnd, 0) + " مليون دولار\n" +
               "بالجنيه = " + fmt(debtEnd, 0) + " × " + fmt(fx.v, 2) + " × (1 + " + fmt(s.dep, 1) + "% ÷ 100)^" + s.yrs + " = " + fmt(debtEnd * fx.v * Math.pow(1 + s.dep / 100, s.yrs) / 1e3, 1) + " مليار جنيه\n" +
               "النسبة = " + fmt(debtEnd, 0) + " ÷ " + fmt(exp.v, 0) + " × 100 = " + fmt(ratioEnd, 0) + "%",
               "Debt after " + s.yrs + " years = " + fmt(L.v, 0) + " × (1 + " + fmt(s.growth, 1) + "% ÷ 100)^" + s.yrs + " = " + fmt(debtEnd, 0) + " mn USD\n" +
               "In pounds = " + fmt(debtEnd, 0) + " × " + fmt(fx.v, 2) + " × (1 + " + fmt(s.dep, 1) + "% ÷ 100)^" + s.yrs + " = " + fmt(debtEnd * fx.v * Math.pow(1 + s.dep / 100, s.yrs) / 1e3, 1) + " bn EGP\n" +
               "Ratio = " + fmt(debtEnd, 0) + " ÷ " + fmt(exp.v, 0) + " × 100 = " + fmt(ratioEnd, 0) + "%")) +
    simNote(t("الافتراض: الدين بينمو " + fmt(s.growth, 1) + "% سنوياً، والجنيه بيفقد " + fmt(s.dep, 1) + "% من قيمته سنوياً، والصادرات ثابتة عند " + fmt(exp.v, 0) + " مليون دولار. تثبيت الصادرات افتراض متحفظ، وأي نمو فيها بيحسّن النسبة.",
              "Assumption: debt grows " + fmt(s.growth, 1) + "% a year, the pound loses " + fmt(s.dep, 1) + "% a year, and exports stay at " + fmt(exp.v, 0) + " million dollars. Holding exports flat is conservative; any growth in them improves the ratio.")) +
    formula(t("نمو الدين اللي يثبت النسبة عند " + fmt(s.target, 0) + "% بعد " + s.yrs + " سنوات = ((" + fmt(s.target, 0) + "% × " + fmt(exp.v, 0) + " ÷ " + fmt(L.v, 0) + ")^(1 ÷ " + s.yrs + ") − 1) × 100 = " + sgn(needG, 2) + "% سنوياً",
      "Debt growth that holds the ratio at " + fmt(s.target, 0) + "% after " + s.yrs + " years = ((" + fmt(s.target, 0) + "% × " + fmt(exp.v, 0) + " ÷ " + fmt(L.v, 0) + ")^(1 ÷ " + s.yrs + ") − 1) × 100 = " + sgn(needG, 2) + "% a year")) +
    "</div>" +
    '<div class="card"><h3>' + t("الجدول: سنة بسنة", "Table: year by year") + "</h3>" +
    simTable([t("السنة", "Year"), t("الدين (مليون دولار)", "Debt (USD mn)"), t("بالجنيه (مليار)", "In pounds (bn)"), t("النسبة %", "Ratio %"), t("النوع", "Type")], rows) +
    cap(t("السنة صفر مقاسة ومنشورة، والباقي إسقاط بالمعادلة أعلاه. الأرقام بالجنيه بتتضمن أثر سعر الصرف وليست تدفقات جديدة.",
          "Year zero is measured and published; the rest are projections from the formula above. The pound figures include the exchange-rate effect and are not new flows.")) + "</div>";
  var csv = [["year", "debt_usd_mn", "debt_egp_bn", "debt_to_exports_pct", "type"]];
  rows.forEach(function (r, i) { csv.push([i, r[1].num, r[2].num, r[3].num, i === 0 ? "measured" : "projection"]); });
  return { html: h, csv: csv };
}

/* ---- 6. money growth to inflation ---- */
function simMoney() {
  var s = state.sim, L = latest("M2"), inf = latest("INF_H_YY");
  var m2g = (L.v / val("M2", addMonths(L.p, -12)) - 1) * 100;
  if (s.rate === null || s.rate === undefined) s.rate = Math.round(m2g * 10) / 10;
  if (s.realg === null || s.realg === undefined) s.realg = 4;
  if (s.vel === null || s.vel === undefined) s.vel = 0;
  if (s.target === null || s.target === undefined) s.target = 10;
  var implied = ((1 + s.rate / 100) / ((1 + s.realg / 100) * (1 + s.vel / 100)) - 1) * 100;
  var needM2 = ((1 + s.target / 100) * (1 + s.realg / 100) * (1 + s.vel / 100) - 1) * 100;
  var rows = [], items = [];
  [10, 15, 20, 25, 30].forEach(function (g) {
    var im = ((1 + g / 100) / ((1 + s.realg / 100) * (1 + s.vel / 100)) - 1) * 100;
    items.push({ label: t("نمو " + g + "%", "growth " + g + "%"), per: "%", v: im, color: Math.abs(g - s.rate) < 1e-9 ? COLORS[2] : COLORS[1] });
    rows.push([{ num: fmt(g, 1) }, { num: fmt(im, 1) }, { num: sgn(im - s.target, 1) }]);
  });
  var h = '<div class="card"><h3>' + t("من نمو النقود إلى التضخم", "From money growth to inflation") + "</h3>" +
    figs([[t("نمو السيولة المقاس", "Measured liquidity growth"), sgn(m2g, 1), "%", nd(perLabel(L.p)) + " " + measBadge()],
          [t("نمو النقود المستخدم", "Growth used"), sgn(s.rate, 1), "%", t("مختار", "chosen")],
          [t("نمو الناتج الحقيقي", "Real output growth"), fmt(s.realg, 1), "%", t("افتراض", "assumption")],
          [t("تغير سرعة الدوران", "Velocity change"), sgn(s.vel, 1), "%", t("افتراض", "assumption")],
          [t("التضخم الناتج", "Resulting inflation"), fmt(implied, 1), "%", projBadge()],
          [t("التضخم المقاس الآن", "Measured inflation now"), fmt(inf.v, 1), "%", nd(perLabel(inf.p)) + " " + measBadge()]]) +
    svgBars(items, { dec: 1, aria: t("التضخم الناتج عند معدلات نمو مختلفة", "Resulting inflation at different growth rates") }) +
    formula(t("التضخم = ((1 + " + fmt(s.rate, 1) + "% ÷ 100) ÷ ((1 + " + fmt(s.realg, 1) + "% ÷ 100) × (1 + " + fmt(s.vel, 1) + "% ÷ 100)) − 1) × 100 = " + fmt(implied, 1) + "%",
               "Inflation = ((1 + " + fmt(s.rate, 1) + "% ÷ 100) ÷ ((1 + " + fmt(s.realg, 1) + "% ÷ 100) × (1 + " + fmt(s.vel, 1) + "% ÷ 100)) − 1) × 100 = " + fmt(implied, 1) + "%")) +
    simNote(t("الافتراض: سرعة دوران النقود والناتج الحقيقي بيفضلوا على معدلهم المختار، ومفيش صدمات في الاستيراد أو سعر الصرف. ده حساب كمية بسيط، مش نموذج اقتصادي.",
              "Assumption: velocity and real output stay at the chosen rates with no import or exchange-rate shocks. This is a simple quantity calculation, not an economic model.")) +
    formula(t("نمو النقود المتوافق مع تضخم " + fmt(s.target, 1) + "% = ((1 + " + fmt(s.target, 1) + "% ÷ 100) × (1 + " + fmt(s.realg, 1) + "% ÷ 100) × (1 + " + fmt(s.vel, 1) + "% ÷ 100) − 1) × 100 = " + fmt(needM2, 1) + "%",
      "Money growth consistent with " + fmt(s.target, 1) + "% inflation = ((1 + " + fmt(s.target, 1) + "% ÷ 100) × (1 + " + fmt(s.realg, 1) + "% ÷ 100) × (1 + " + fmt(s.vel, 1) + "% ÷ 100) − 1) × 100 = " + fmt(needM2, 1) + "%")) +
    "</div>" +
    '<div class="card"><h3>' + t("الجدول: نمو النقود والتضخم الناتج", "Table: money growth and resulting inflation") + "</h3>" +
    simTable([t("نمو النقود %", "Money growth %"), t("التضخم الناتج %", "Resulting inflation %"), t("الفرق عن الهدف", "Gap to the target")], rows) +
    cap(t("الصفوف إسقاط حسابي على نفس الافتراضات. السيولة المنشورة بتتوقف عند " + perLabel(L.p) + "، فأي حساب بعد كده مش مبني على قياس.",
          "The rows are arithmetic on the same assumptions. Published liquidity stops at " + perLabel(L.p) + ", so any calculation after that is not built on measurement.")) + "</div>";
  var csv = [["money_growth_pct", "resulting_inflation_pct", "gap_to_target"]];
  rows.forEach(function (r) { csv.push([r[0].num, r[1].num, r[2].num]); });
  return { html: h, csv: csv };
}

function simBuild() {
  var s = state.sim;
  if (!s.model) s.model = "growth";
  if (s.model === "power") return simPower();
  if (s.model === "fisher") return simFisher();
  if (s.model === "fxpass") return simFxPass();
  if (s.model === "debt") return simDebt();
  if (s.model === "money") return simMoney();
  return simGrowth();
}
function simCsvRows() {
  var r = simBuild();
  var out = [["model", "snapshot"]];
  out.push([state.sim.model, META.fetched]);
  return out.concat(r.csv);
}
function simControls() {
  var s = state.sim, out = "";
  out += simSel("simModel", "نوع المحاكاة", "Simulation type",
    SIM_MODELS.map(function (m) { return [m.id, t(m.ar, m.en)]; }), s.model);
  if (s.model === "growth") {
    out += '<div class="fld"><label for="simInd">' + t("المؤشر", "Indicator") + '</label><select id="simInd">' +
      simInds().map(function (c) { return '<option value="' + c + '"' + (c === s.ind ? " selected" : "") + ">" + esc(iname(c)) + "</option>"; }).join("") + "</select></div>";
    var annual = isAnnual(s.ind);
    out += simSel("simHz", "أفق الإسقاط", "Horizon",
      annual ? [["3", t("3 سنوات", "3 years")], ["5", t("5 سنوات", "5 years")], ["10", t("10 سنوات", "10 years")]]
             : [["12", t("12 شهراً", "12 months")], ["24", t("24 شهراً", "24 months")], ["36", t("36 شهراً", "36 months")], ["60", t("60 شهراً", "60 months")]],
      s.hz || (annual ? 5 : 12));
    out += simCtl("simRate", "المعدل السنوي %", "Annual rate %", s.rate === null || s.rate === undefined ? "" : s.rate);
    out += simCtl("simTarget", "هدف اختياري (نفس الوحدة)", "Optional target (same unit)", s.target === null || s.target === undefined ? "" : s.target);
  } else if (s.model === "power") {
    out += simCtl("simRate", "التضخم السنوي %", "Annual inflation %", s.rate === null || s.rate === undefined ? "" : s.rate);
    out += simSel("simYrs", "المدة", "Horizon", [["1", t("سنة", "1 year")], ["3", t("3 سنوات", "3 years")], ["5", t("5 سنوات", "5 years")], ["10", t("10 سنوات", "10 years")], ["20", t("20 سنة", "20 years")]], s.yrs || 5);
  } else if (s.model === "fisher") {
    out += simCtl("simNom", "السعر الاسمي %", "Nominal rate %", s.nom === null || s.nom === undefined ? "" : s.nom);
    out += simCtl("simRate", "التضخم %", "Inflation %", s.rate === null || s.rate === undefined ? "" : s.rate);
    out += simCtl("simTarget", "العائد الحقيقي المستهدف %", "Target real return %", s.target === null || s.target === undefined ? 2 : s.target);
  } else if (s.model === "fxpass") {
    out += simCtl("simDep", "تخفيض العملة %", "Currency depreciation %", s.dep === null || s.dep === undefined ? "" : s.dep);
    out += simCtl("simPass", "معامل التمرير (0–1)", "Pass-through (0–1)", s.pass === null || s.pass === undefined ? 0.5 : s.pass, "0.05");
    out += simCtl("simTarget", "غلاء أسعار مستهدف %", "Target price rise %", s.target === null || s.target === undefined ? 10 : s.target);
  } else if (s.model === "debt") {
    out += simCtl("simGrowth", "نمو الدين السنوي %", "Annual debt growth %", s.growth === null || s.growth === undefined ? "" : s.growth);
    out += simCtl("simDep", "تخفيض الجنيه السنوي %", "Annual pound depreciation %", s.dep === null || s.dep === undefined ? 5 : s.dep);
    out += simSel("simYrs", "الأفق", "Horizon", [["3", t("3 سنوات", "3 years")], ["5", t("5 سنوات", "5 years")], ["10", t("10 سنوات", "10 years")]], s.yrs || 5);
    out += simCtl("simTarget", "نسبة مستهدفة للصادرات %", "Target ratio to exports %", s.target === null || s.target === undefined ? "" : s.target);
  } else if (s.model === "money") {
    out += simCtl("simRate", "نمو النقود %", "Money growth %", s.rate === null || s.rate === undefined ? "" : s.rate);
    out += simCtl("simRealg", "نمو الناتج الحقيقي %", "Real output growth %", s.realg === null || s.realg === undefined ? 4 : s.realg);
    out += simCtl("simVel", "تغير سرعة الدوران %", "Velocity change %", s.vel === null || s.vel === undefined ? 0 : s.vel);
    out += simCtl("simTarget", "تضخم مستهدف %", "Target inflation %", s.target === null || s.target === undefined ? 10 : s.target);
  }
  out += simCsvBtn();
  return out;
}
function viewSimulate() {
  var s = state.sim;
  if (!s.model) s.model = "growth";
  var h = "<h2>" + t("محاكاة", "Simulation") + "</h2>" +
    '<p class="lede">' + t("ستة أنواع محاكاة على البيانات المنشورة. كل نوع بيعرض معادلته بأرقامها، ويفصل المقاس عن الإسقاط في الرسم والجدول، وبيحسب العكس لما يكون فيه هدف: المعدل أو المبلغ المطلوب للوصول لهدف معين.",
      "Six kinds of simulation on the published data. Each prints its formula with real numbers, keeps measured and projected figures apart in the chart and the table, and works backwards when a target makes sense: the rate or amount needed to reach it.") + "</p>" +
    '<div class="controls">' + simControls() + "</div>" +
    indEx("INF_H_YY") +
    simBuild().html;
  return h;
}
