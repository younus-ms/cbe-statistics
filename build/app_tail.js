/* ============================================================================
   Part 5 of 6: numbered analyses framework, sources screen, CSV, wiring
   ========================================================================== */
var SECS = [], ANA = [];
function sec(id, ar, en) { SECS.push({ id: id, ar: ar, en: en }); }
function ana(o) { o.n = ANA.length + 1; ANA.push(o); return o; }
function secName(id) { for (var i = 0; i < SECS.length; i++) if (SECS[i].id === id) return t(SECS[i].ar, SECS[i].en); return ""; }

/*__ANALYSES__*/

function anaBody(a) {
  var r;
  try { r = a.run(); }
  catch (e) { return note("analysis error: " + esc(String(e && e.message || e))); }
  var h = r.html || "";
  if (r.f) h += formula(r.f);
  if (r.as) h += cap("<b>" + t("الافتراض", "Assumption") + ":</b> " + r.as);
  if (r.cn) h += concl(r.cn);
  return h;
}
function anaExplain(a) {
  var e = a.ex;
  if (!e) return "";
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(e.ana[0], e.ana[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" +
      (e.where ? t(e.where[0], e.where[1]) : provInline(a.inds)) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(e.why[0], e.why[1]) + "</p>" +
    "</div></details>";
}
function provInline(inds) {
  if (!inds || !inds.length) return esc(t(META.publisher_ar, META.publisher_en));
  return inds.map(function (c) {
    var L = latest(c);
    return nd(c) + " (" + esc(iname(c)) + (L ? ", " + t("آخر فترة ", "latest ") + esc(perLabel(L.p)) : "") + ")";
  }).join(" · ") + " · " + esc(t(META.publisher_ar, META.publisher_en));
}
function anaCard(a) {
  var lbl = t("نسخ رابط التحليل ", "Copy link to analysis ");
  return '<section class="ana" id="a' + a.n + '" data-n="' + a.n + '" data-sec="' + a.sec + '">' +
    '<div class="ana-h"><span class="ana-n" aria-hidden="true">' + a.n + "</span>" +
    '<div class="ana-ht"><h4 class="ana-t">' + esc(t(a.t[0], a.t[1])) + "</h4>" +
    '<div class="ana-s">' + esc(t(a.s[0], a.s[1])) + "</div></div>" +
    '<button type="button" class="ana-link" data-copy="' + a.n + '" title="' + esc(lbl + a.n) + '" aria-label="' + esc(lbl + a.n) + '">' +
    t("رابط", "Link") + "</button></div>" +
    '<div class="ana-b">' + anaBody(a) + "</div>" + anaExplain(a) + "</section>";
}
function normQ(s) {
  return String(s || "").toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/\s+/g, " ").trim();
}
function viewAnalyses() {
  var h = "<h2>" + t("التحليلات المرقّمة", "Numbered analyses") + "</h2>" +
    '<p class="lede">' + t("كل تحليل بيحسب أرقامه من اللقطة وقت العرض، وبيعرض المعادلة بأرقامها الحقيقية، والافتراض اللي بيمشي عليه، وخلاصة مكتوبة. الأرقام المنشورة والنتائج المحسوبة مفصولة بوضوح.",
      "Every analysis computes its figures from the snapshot at render time, prints the formula with the real numbers, states the assumption it runs on, and ends with a written conclusion. Published figures and computed results are kept apart.") + "</p>";
  h += '<div class="idx"><div class="idx-head"><h3>' + t("فهرس التحليلات", "Analysis index") + '</h3><span class="m">' +
    ANA.length + " " + t("تحليلاً في " + SECS.length + " أقسام", "analyses in " + SECS.length + " sections") + "</span></div>" +
    '<div class="idx-bar"><div class="idx-search"><input id="anaQ" type="search" placeholder="' + t("ابحث في التحليلات…", "Search analyses…") + '" value="' + esc(state.anaQ) + '"></div>' +
    '<span class="idx-count" id="idxCount"></span></div>';
  SECS.forEach(function (s) {
    var items = ANA.filter(function (a) { return a.sec === s.id; });
    h += '<div class="idx-sec" data-secbox="' + s.id + '"><div class="idx-h">' + esc(t(s.ar, s.en)) + ' <span class="idx-c">(' + items.length + ")</span></div><div class=\"idx-grid\">" +
      items.map(function (a) {
        return '<a class="idx-item" href="#a' + a.n + '" data-goto="' + a.n + '" data-q="' + esc(normQ(t(a.t[0], a.t[1]) + " " + t(a.s[0], a.s[1]))) + '">' +
          '<span class="idx-n">' + a.n + "</span><span class=\"idx-t\">" + esc(t(a.t[0], a.t[1])) + "</span></a>";
      }).join("") + "</div></div>";
  });
  h += '<div class="idx-empty" id="idxEmpty" hidden>' + t("مفيش تحليل مطابق للبحث.", "No analysis matches the search.") + "</div></div>";

  SECS.forEach(function (s) {
    var items = ANA.filter(function (a) { return a.sec === s.id; });
    h += '<div class="sec-h" id="sec-' + s.id + '"><h3>' + esc(t(s.ar, s.en)) + "</h3><span>" + items.length + " " + t("تحليلاً", "analyses") + "</span></div>";
    h += items.map(anaCard).join("");
  });
  return h;
}
function applyAnaFilter() {
  var q = normQ(state.anaQ);
  var shown = 0;
  document.querySelectorAll(".idx-item").forEach(function (a) {
    var hit = !q || a.getAttribute("data-q").indexOf(q) >= 0;
    a.hidden = !hit;
    if (hit) shown++;
  });
  document.querySelectorAll("[data-secbox]").forEach(function (b) {
    b.hidden = !b.querySelectorAll(".idx-item:not([hidden])").length;
  });
  var c = el("idxCount"); if (c) c.textContent = shown + " / " + ANA.length;
  var e = el("idxEmpty"); if (e) e.hidden = shown > 0;
}

/* ---------------- sources & method ---------------- */
function viewSources() {
  var h = "<h2>" + t("المصادر والمنهج", "Sources and method") + "</h2>" +
    '<p class="lede">' + t("المصدر، والترخيص كما يعلنه، والمسار الفعلي اللي اتسحبت بيه البيانات وتاريخه، وأبعاد كل مؤشر، وحدود البيانات.",
      "The source, its licence as declared, the exact path the data were downloaded from and when, the dimensions of each series, and the limits of the data.") + "</p>";

  h += '<div class="card"><h3>' + t("المصدر", "Source") + "</h3><ul class=\"plain\">" +
    "<li>" + t("الناشر: ", "Publisher: ") + "<b>" + esc(t(META.publisher_ar, META.publisher_en)) + "</b></li>" +
    "<li>" + t("الصفحة: ", "Page: ") + '<code><a href="' + esc(META.source_url) + '" target="_blank" rel="noopener">' + esc(META.source_url) + "</a></code></li>" +
    "<li>" + t("تاريخ سحب اللقطة: ", "Snapshot date: ") + "<b>" + esc(META.fetched) + "</b></li>" +
    "<li>" + t("التغطية: ", "Coverage: ") + t("مصر فقط. البنك المركزي المصري بينشر بيانات مصر، ومفيش بيانات لدول أخرى في هذا المصدر، فالتطبيق ما بيضيفش ناشراً تانياً.",
      "Egypt only. The Central Bank of Egypt publishes Egyptian data; this source carries no other country, and the app does not add a second publisher.") + "</li>" +
    "</ul></div>";

  h += '<div class="card"><h3>' + t("الترخيص وقيود الاستخدام التجاري", "Licence and commercial-use restrictions") + "</h3>" +
    '<p><span class="badge">' + esc(t(META.licence_short_ar, META.licence_short_en)) + "</span></p>" +
    "<p>" + esc(t(META.licence_ar, META.licence_en)) + "</p>" +
    note(t("الخلاصة العملية: الأرقام هنا منشورة للاطلاع والاستخدام الشخصي والبحثي مع ذكر المصدر. أي استخدام تجاري (منتج، خدمة مدفوعة، تقرير يتباع) محتاج موافقة من البنك المركزي المصري، ومفيش رخصة مفتوحة بتسمح بيه.",
           "Practical reading: these figures are published for information, personal and research use with attribution. Any commercial use (a product, a paid service, a report for sale) needs the Central Bank of Egypt's permission; no open licence permits it.")) + "</div>";

  h += '<div class="card"><h3>' + t("مسار السحب الفعلي وتاريخه", "The exact download path used, with its date") + "</h3>" +
    tbl([t("ما تم سحبه", "What was fetched"), t("الرابط", "Endpoint"), t("الصفحة", "Page"), t("المعاملات", "Parameters"), t("التاريخ", "Date")],
      META.paths.map(function (p) {
        return [{ html: esc(p.what) },
                { html: '<code style="font-size:10.5px;word-break:break-all">' + esc(p.url) + "</code>" },
                { html: '<code style="font-size:10.5px;word-break:break-all">' + esc(p.page) + "</code>" },
                { html: '<code style="font-size:10.5px;word-break:break-all">' + esc(p.params || "—") + "</code>" },
                { html: esc(p.date) }];
      }), "paths") +
    cap(t("واجهة البيانات دي هي نفسها اللي بيستخدمها زر «عرض البيانات» في صفحات البنك المركزي، وملفات Excel هي روابط «كل السنوات» الرسمية. مفيش أي مصدر وسيط.",
          "This endpoint is the one behind the site's own “Show Data” button, and the Excel files are the official “All Years” links. No intermediary source is used.")) + "</div>";

  h += '<div class="card"><h3>' + t("كل مؤشر: وحدته، تكراره، وتغطيته", "Every indicator: unit, frequency, coverage") + "</h3>" +
    tbl([t("المؤشر", "Indicator"), t("الوحدة", "Unit"), t("التكرار", "Frequency"), t("أول فترة", "First"), t("آخر فترة", "Last"),
         t("القراءات", "Obs."), t("ناقص", "Missing")],
      CODES.map(function (c) {
        var st = META.stats[c];
        var miss = st.annual ? st.missing.length : missingMonths(c).length;
        return [{ html: esc(iname(c)) + ' <code style="font-size:10.5px;color:#8695a0">' + c + "</code>" },
                { html: esc(iunit(c)) },
                { html: esc(t(IND[c].freq === "A" ? "سنوي" : "شهري", IND[c].freq === "A" ? "Annual" : "Monthly")) },
                { html: nd(perLabel(st.first)) }, { html: nd(perLabel(st.last)) },
                { num: st.count }, { num: String(miss) }];
      })) + "</div>";

  h += '<div class="card"><h3>' + t("الحدود اللي لازم تعرفها", "Limits you should know") + "</h3><ul class=\"plain\">" +
    "<li>" + t("<b>السيولة المحلية والائتمان</b> (M2 وM1 والنقد والائتمان والودائع) آخر شهر منشور في ملف مسح البنوك الرسمي هو <b>يونيو 2023</b>. الأرقام الأحدث غير موجودة في الملف، ومش مستنتجة من أي مصدر تاني.",
      "<b>Domestic liquidity and credit</b> (M2, M1, currency, credit, deposits) end at <b>June 2023</b>, the last month in CBE's official banking-survey file. Nothing later is available in that file and nothing is inferred from another source.") + "</li>" +
    "<li>" + t("<b>الناتج المحلي الإجمالي</b> بالأسعار الجارية آخر سنة في الملف الرسمي هي <b>2021/22</b>، فأي نسبة على الناتج بتتوقف عند السنة دي ومكتوب عليها.",
      "<b>GDP</b> at current prices ends at <b>2021/22</b> in the official file, so any ratio to GDP stops at that year and is labelled.") + "</li>" +
    "<li>" + t("<b>أسعار الصرف اليومية</b> متاحة من <b>25 نوفمبر 2014</b> فقط في واجهة البنك المركزي التاريخية؛ التواريخ الأقدم مش منشورة هناك، ومش متقدَّرة.",
      "<b>Daily exchange rates</b> are available only from <b>25 November 2014</b> in CBE's historical interface; earlier dates are not published there and are not estimated.") + "</li>" +
    "<li>" + t("<b>ممر أسعار الفائدة</b> منشور من 2014 فقط. سعر إعادة الخصم متاح من 1991، وهو المستخدم للمقارنات الطويلة.",
      "<b>The policy corridor</b> is published only from 2014. The discount rate goes back to 1991 and is used for long comparisons.") + "</li>" +
    "<li>" + t("<b>الاحتياطي الأجنبي (المستوى)</b> مش في الملفات المستخدمة هنا؛ الموجود هو <b>التغير</b> في الأصول الاحتياطية من ميزان المدفوعات. مفيش مستوى احتياطي محسوب أو مقدَّر في التطبيق.",
      "<b>The level of foreign reserves</b> is not in the files used here; what exists is the <b>change</b> in reserve assets from the balance of payments. No reserve level is computed or estimated in the app.") + "</li>" +
    "<li>" + t("<b>المتوسطات الشهرية لأسعار الصرف</b> محسوبة من الأسعار اليومية المنشورة، ومكتوب عليها إنها محسوبة. القيم اليومية نفسها محفوظة في اللقطة.",
      "<b>Monthly exchange-rate averages</b> are computed from the published daily rates and labelled as computed. The daily values themselves are stored in the snapshot.") + "</li>" +
    "<li>" + t("<b>السنوات المالية</b> بتبدأ يوليو وتنتهي يونيو، ومكتوبة بصيغة 2024/25 عشان ما تتلخبطش مع السنة الميلادية.",
      "<b>Fiscal years</b> run July to June and are written 2024/25 so they are not confused with calendar years.") + "</li>" +
    "<li>" + t("<b>مفيش أي ملء للفراغات</b>: أي فترة مش منشورة بتفضل ناقصة، وبتتسمى في جدول التغطية وفي كل شاشة.",
      "<b>Nothing is filled in</b>: any period the source does not publish stays missing and is named in the coverage table and on every screen.") + "</li>" +
    "</ul></div>";

  h += '<div class="card"><h3>' + t("تنزيل البيانات", "Download the data") + "</h3>" +
    '<p class="tiny muted">' + t("كل سلسلة في اللقطة، بكل قراءة منشورة، بصيغة CSV.", "Every series in the snapshot, every published observation, as CSV.") + "</p>" +
    '<button type="button" class="dl" data-csv="all">' + t("تنزيل كل البيانات (CSV)", "Download all data (CSV)") + "</button></div>";
  return h;
}

/* ---------------- CSV builders ---------------- */
function csvRows(which) {
  var rows = [];
  if (which === "all") {
    rows.push(["indicator_code", "indicator_en", "indicator_ar", "unit_en", "period", "value", "frequency", "source", "snapshot"]);
    CODES.forEach(function (c) {
      periods(c).forEach(function (p) {
        rows.push([c, IND[c].en, IND[c].ar, IND[c].unit_en, p, val(c, p), IND[c].freq, IND[c].src, META.fetched]);
      });
    });
    return rows;
  }
  if (which === "series") {
    var c = state.ind;
    rows.push(["indicator_code", "indicator_en", "period", "value", "unit", "source"]);
    seriesPeriods(c).forEach(function (p) { rows.push([c, IND[c].en, p, val(c, p), IND[c].unit_en, IND[c].src]); });
    return rows;
  }
  if (which === "compare") {
    if (state.cmpMode === "periods") {
      var cc = state.cmpInd;
      rows.push(["indicator_code", "period", "value", "unit"]);
      rows.push([cc, state.cmpA, val(cc, state.cmpA), IND[cc].unit_en]);
      rows.push([cc, state.cmpB, val(cc, state.cmpB), IND[cc].unit_en]);
      var a = val(cc, state.cmpA), b = val(cc, state.cmpB);
      rows.push([cc, "difference", (a === null || b === null) ? "" : (b - a), IND[cc].unit_en]);
      rows.push([cc, "relative_change_pct", (a === null || b === null || a === 0) ? "" : ((b - a) / Math.abs(a) * 100), "%"]);
    } else {
      rows.push(["indicator_a", "indicator_b", "base_period", "period", "index_a", "index_b"]);
      var bA = val(state.cmpInd, state.cmpBase), bB = val(state.cmpIndB, state.cmpBase);
      periods(state.cmpInd).forEach(function (p) {
        if (p < state.cmpBase || periods(state.cmpIndB).indexOf(p) < 0) return;
        rows.push([state.cmpInd, state.cmpIndB, state.cmpBase, p,
                   bA ? val(state.cmpInd, p) / bA * 100 : "", bB ? val(state.cmpIndB, p) / bB * 100 : ""]);
      });
    }
    return rows;
  }
  if (which === "sim") return simCsvRows();
  return rows;
}

/* ---------------- render ---------------- */
function view() {
  switch (state.screen) {
    case "series": return viewSeries();
    case "compare": return viewCompare();
    case "simulate": return viewSimulate();
    case "analyses": return viewAnalyses();
    case "sources": return viewSources();
    default: return viewOverview();
  }
}
var ERRORS = [];
window.addEventListener("error", function (e) { ERRORS.push(String(e.message || e.error || "error") + (e.error && e.error.stack ? " @ " + String(e.error.stack).split("\n").slice(0,4).join(" | ") : "")); });

function render() {
  renderHead();
  renderTabs();
  var v = el("view");
  v.innerHTML = view();
  renderFoot();
  if (state.screen === "analyses") {
    applyAnaFilter();
    var q = el("anaQ");
    if (q) q.addEventListener("input", function () { state.anaQ = q.value; applyAnaFilter(); });
    if (state.jump) {
      var card = el("a" + state.jump);
      if (card) setTimeout(function () { card.scrollIntoView({ block: "start" }); }, 30);
      state.jump = null;
    }
  }
  setHash();
}

/* ---------------- events ---------------- */
document.addEventListener("click", function (ev) {
  var b = ev.target.closest ? ev.target.closest("[data-tab],[data-lang],[data-cmp],[data-csv],[data-goto],[data-copy]") : null;
  if (!b) return;
  if (b.hasAttribute("data-tab")) { state.screen = b.getAttribute("data-tab"); render(); window.scrollTo(0, 0); return; }
  if (b.hasAttribute("data-lang")) { setLang(b.getAttribute("data-lang")); return; }
  if (b.hasAttribute("data-cmp")) { state.cmpMode = b.getAttribute("data-cmp"); render(); return; }
  if (b.hasAttribute("data-csv")) {
    var w = b.getAttribute("data-csv");
    csvDownload("cbe-" + w + "-" + META.fetched + ".csv", csvRows(w));
    return;
  }
  if (b.hasAttribute("data-goto")) {
    var n = b.getAttribute("data-goto");
    var card = el("a" + n);
    if (card) card.scrollIntoView({ block: "start" });
    return;
  }
  if (b.hasAttribute("data-copy")) {
    var nn = b.getAttribute("data-copy");
    var url = location.href.split("#")[0] + "#a" + nn;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast(t("تم نسخ الرابط", "Link copied")); }, function () { toast(url); });
    else toast(url);
    return;
  }
});
document.addEventListener("change", function (ev) {
  var x = ev.target;
  if (x.id === "indSel") { state.ind = x.value; render(); return; }
  if (x.id === "rangeSel") { state.range = x.value; render(); return; }
  if (x.id === "cmpInd") { state.cmpInd = x.value; state.cmpA = null; state.cmpB = null; state.cmpBase = null; render(); return; }
  if (x.id === "cmpA") { state.cmpA = x.value; render(); return; }
  if (x.id === "cmpB") { state.cmpB = x.value; render(); return; }
  if (x.id === "cmpIndB") { state.cmpIndB = x.value; state.cmpBase = null; render(); return; }
  if (x.id === "cmpBase") { state.cmpBase = x.value; render(); return; }
  if (x.id === "simInd") { state.sim.ind = x.value; state.sim.rate = null; state.sim.target = null; state.sim.hz = isAnnual(x.value) ? 5 : 12; render(); return; }
  if (x.id === "simHz") { state.sim.hz = Number(x.value); render(); return; }
  if (x.id === "simYrs") { state.sim.yrs = Number(x.value); render(); return; }
  if (x.id === "simModel") { state.sim.model = x.value; state.sim.rate = null; state.sim.target = null; state.sim.nom = null; state.sim.dep = null; state.sim.growth = null; render(); return; }
  if (x.id === "simRate") { state.sim.rate = x.value === "" ? null : Number(x.value); render(); return; }
  if (x.id === "simTarget") { state.sim.target = x.value === "" ? null : Number(x.value); render(); return; }
  if (x.id === "simNom") { state.sim.nom = x.value === "" ? null : Number(x.value); render(); return; }
  if (x.id === "simDep") { state.sim.dep = x.value === "" ? null : Number(x.value); render(); return; }
  if (x.id === "simPass") { state.sim.pass = x.value === "" ? null : Number(x.value); render(); return; }
  if (x.id === "simGrowth") { state.sim.growth = x.value === "" ? null : Number(x.value); render(); return; }
  if (x.id === "simRealg") { state.sim.realg = x.value === "" ? null : Number(x.value); render(); return; }
  if (x.id === "simVel") { state.sim.vel = x.value === "" ? null : Number(x.value); render(); return; }
  if (x.hasAttribute("data-deflang")) { setDefLang(x.value); return; }
});
window.addEventListener("hashchange", function () { readHash(); render(); });

/* ---------------- boot & self-test ---------------- */
function boot() {
  var m = /[?&]lang=(ar|en)/.exec(location.search);
  if (m) { LANG = m[1]; lsSet("cbe.lang", LANG); }
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); });
  });
  if (dl) dl.addEventListener("change", function () { setDefLang(dl.value); });
  readHash();
  render();
  if (/[?&]selftest=1/.test(location.search)) selfTest();
}
function selfTest() {
  var rep = { errors: [], steps: 0, langs: {}, failedAnalyses: [], fatal: null };
  try { selfTestBody(rep); } catch (e) { rep.fatal = String(e && e.stack || e); }
  rep.errors = ERRORS.slice();
  rep.counts = { analyses: ANA.length, sections: SECS.length, indicators: CODES.length, simulations: SIM_MODELS.length };
  rep.pass = !rep.fatal && rep.errors.length === 0 && rep.failedAnalyses.length === 0 &&
             !(rep.failedSim && rep.failedSim.length) &&
             Object.keys(rep.langs).every(function (k) { return rep.langs[k].empty.length === 0; });
  var pre = document.createElement("pre");
  pre.id = "selftest";
  pre.textContent = "SELFTEST " + JSON.stringify(rep);
  document.body.appendChild(pre);
  window.__SELFTEST__ = rep;
}
function selfTestBody(rep) {
  var tabIds = TABS.map(function (x) { return x.id; });
  ["ar", "en"].forEach(function (lg) {
    LANG = lg; render();
    var r = { screens: {}, analyses: 0, details: 0, charts: 0, tables: 0, empty: [] };
    tabIds.forEach(function (id) {
      state.screen = id; render();
      var v = el("view");
      var txt = v.textContent || "";
      r.screens[id] = { chars: txt.length, charts: v.querySelectorAll("svg.chart").length,
                        tables: v.querySelectorAll("table").length, expl: v.querySelectorAll("details.explain").length };
      if (txt.length < 200) r.empty.push(id);
      r.charts += v.querySelectorAll("svg.chart").length;
      r.tables += v.querySelectorAll("table").length;
      rep.steps++;
    });
    state.screen = "analyses"; render();
    ANA.forEach(function (a) {
      var card = el("a" + a.n);
      var ok = card && (card.textContent || "").length > 150 && card.querySelector(".concl") && card.querySelector(".formula");
      if (ok) r.analyses++; else rep.failedAnalyses.push(a.n);
      r.details += card ? card.querySelectorAll("details.explain").length : 0;
    });
    document.querySelectorAll("details.explain").forEach(function (x) { x.open = true; rep.steps++; });
    var q = el("anaQ"); if (q) { q.value = "تضخم"; q.dispatchEvent(new Event("input", { bubbles: true })); rep.steps++; }
    if (q) { q.value = ""; q.dispatchEvent(new Event("input", { bubbles: true })); rep.steps++; }

    state.screen = "series"; state.ind = "INF_H_YY"; render();
    ["M2", "FX_USD", "EXTDEBT"].forEach(function (c) {
      var s = el("indSel"); s.value = c; s.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++;
    });
    ["60", "24", "all"].forEach(function (v2) {
      var rs = el("rangeSel"); rs.value = v2; rs.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++;
    });

    state.screen = "compare"; state.cmpMode = "periods"; render();
    var ci = el("cmpInd"); ci.value = "FX_USD"; ci.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++;
    var ca = el("cmpA"); ca.value = ca.options[0].value; ca.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++;
    var cb = el("cmpB"); cb.value = cb.options[cb.options.length - 1].value; cb.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++;
    var cm = document.querySelector('[data-cmp="inds"]'); if (cm) { cm.click(); rep.steps++; }
    var cb2 = el("cmpBase"); if (cb2) { cb2.value = cb2.options[Math.min(6, cb2.options.length - 1)].value; cb2.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }

    state.screen = "simulate"; state.sim.model = "growth"; render();
    ["M2", "BOP_CA", "INF_H_YY"].forEach(function (c) {
      var x = el("simInd");
      if (!x || !Array.prototype.some.call(x.options, function (o) { return o.value === c; })) return;
      x.value = c; x.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++;
    });
    var hz = el("simHz"); if (hz) { hz.value = hz.options[hz.options.length - 1].value; hz.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var rr = el("simRate"); if (rr) { rr.value = "7.5"; rr.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var tg = el("simTarget"); if (tg) { tg.value = "150"; tg.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    r.sim = {};
    SIM_MODELS.forEach(function (m) {
      state.sim.model = m.id; render();
      var v = el("view");
      var ok = v.querySelectorAll("svg.chart").length > 0 && v.querySelectorAll(".formula").length >= 2 && v.querySelectorAll("table").length >= 1;
      r.sim[m.id] = { ok: ok, charts: v.querySelectorAll("svg.chart").length,
                      formulas: v.querySelectorAll(".formula").length, tables: v.querySelectorAll("table").length };
      if (!ok) rep.failedSim = (rep.failedSim || []).concat([lg + ":" + m.id]);
      ["simRate", "simDep", "simGrowth", "simNom"].forEach(function (id) {
        var e = el(id); if (!e) return;
        e.value = String(Number(e.value || 0) + 1); e.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++;
      });
      ["simTarget", "simPass", "simRealg", "simVel", "simYrs"].forEach(function (id) {
        var e = el(id); if (!e) return;
        if (e.tagName === "SELECT") e.value = e.options[e.options.length - 1].value;
        else e.value = String(Number(e.value || 0) + 1);
        e.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++;
      });
    });
    state.sim.model = "growth"; render();
    var csvBtn = document.querySelector('[data-csv="series"]');
    if (csvBtn) { csvBtn.click(); rep.steps++; }
    rep.langs[lg] = r;
  });
}
boot();
})();
