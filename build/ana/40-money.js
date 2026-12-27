/* ============================================================================
   Analyses 27–34: money, liquidity and credit
   ========================================================================== */
sec("money", "السيولة والائتمان", "Money, liquidity and credit");

function yoy(code, p) {
  var q = addMonths(p, -12);
  if (val(code, q) === null) return null;
  var a = val(code, q), b = val(code, p);
  if (!a) return null;
  return (b - a) / Math.abs(a) * 100;
}

ana({
  sec: "money",
  t: ["السيولة المحلية من 2004 إلى 2023", "Domestic liquidity from 2004 to 2023"],
  s: ["أول وآخر قيمة منشورة لـM2، وإجمالي النمو، والمعدل السنوي المركب، وعدد الشهور.",
      "The first and last published M2 values, total growth, the compounded annual rate, and the number of months."],
  inds: ["M2"],
  ex: {
    what: ["بيقرأ أول وآخر رقم للسيولة المحلية (كل النقود في الاقتصاد) ويحسب نموها الإجمالي والسنوي.",
           "It reads the first and last domestic liquidity figures (all money in the economy) and computes total and annual growth."],
    ana: ["زي ما تحسب كام كانت فلوسك في البنك سنة 2004 وكام بقت 2023، وتحسب متوسط النمو في السنة.",
           "Like checking what you had in the bank in 2004 and what you had in 2023, and working out the average yearly growth."],
    why: ["لأن نمو النقود هو نصف معادلة التضخم؛ النصف التاني هو نمو الإنتاج."]
  },
  run: function () {
    var f = earliest("M2"), L = latest("M2");
    var ch = growth("M2", f.p, L.p), cg = cagr("M2", f.p, L.p);
    return {
      html: figs([[t("أول قيمة", "First value"), fmt(f.v / 1000, 0), t("مليار جنيه", "EGP bn"), nd(perLabel(f.p))],
                  [t("آخر قيمة", "Last value"), fmt(L.v / 1000, 0), t("مليار جنيه", "EGP bn"), nd(perLabel(L.p))],
                  [t("إجمالي النمو", "Total growth"), sgn(ch, 0), "%", t("خلال " + fmt(yearsBetween(f.p, L.p), 1) + " سنة", "over " + fmt(yearsBetween(f.p, L.p), 1) + " years")],
                  [t("المعدل السنوي المركب", "Compounded annual"), sgn(cg, 1), "%", t("سنوياً", "per year")],
                  [t("العدد", "Multiple"), fmt(L.v / f.v, 1) + "×", "", t("السيولة بقت", "liquidity became")]]) +
        cap(t("السلسلة منشورة بالمليون جنيه في المصدر، واتعرضت هنا بالمليار للقراءة فقط. الرقم الأصلي محفوظ في اللقطة زي ما هو.",
              "The source publishes millions of pounds; the display here converts to billions for readability. The original values are stored unchanged in the snapshot.")),
      f: t("النمو = (" + fmt(L.v, 0) + " ÷ " + fmt(f.v, 0) + " − 1) × 100 = " + sgn(ch, 0) + "%\n" +
             "السنوي المركب = (" + fmt(L.v, 0) + " ÷ " + fmt(f.v, 0) + ")^(1 ÷ " + fmt(yearsBetween(f.p, L.p), 2) + ") − 1 = " + sgn(cg, 2) + "%",
           "Growth = (" + fmt(L.v, 0) + " ÷ " + fmt(f.v, 0) + " − 1) × 100 = " + sgn(ch, 0) + "%\n" +
             "Compounded annual = (" + fmt(L.v, 0) + " ÷ " + fmt(f.v, 0) + ")^(1 ÷ " + fmt(yearsBetween(f.p, L.p), 2) + ") − 1 = " + sgn(cg, 2) + "%"),
      as: t("M2 بالمليون جنيه بأسعار جارية، فالنمو فيه جزء تضخمي وجزء حقيقي. الرقم مش معدّل بالتضخم.",
            "M2 is in current pounds, so its growth mixes inflation with real growth. The figure is not inflation-adjusted."),
      cn: t("السيولة المحلية انتقلت من " + fmt(f.v / 1000, 0) + " مليار جنيه في " + perLabel(f.p) + " إلى " + fmt(L.v / 1000, 0) + " مليار في " + perLabel(L.p) + "، أي نمو " + fmt(ch, 0) + "% بمعدل سنوي مركب " + fmt(cg, 1) + "%. للمقارنة، التضخم في نفس الفترة كان بيتراوح حول أرقام أقل من كده بكتير، فجزء كبير من النمو اسمي وليس حقيقياً.",
           "Domestic liquidity moved from " + fmt(f.v / 1000, 0) + " billion pounds in " + perLabel(f.p) + " to " + fmt(L.v / 1000, 0) + " billion in " + perLabel(L.p) + ", growth of " + fmt(ch, 0) + "% at a compounded " + fmt(cg, 1) + "% a year. Inflation over the same years ran far lower, so a large part of that growth is nominal rather than real.")
    };
  }
});

ana({
  sec: "money",
  t: ["نمو السيولة سنة بسنة", "Year-on-year liquidity growth"],
  s: ["نسبة نمو M2 في كل سنة ميلادية (ديسمبر/ديسمبر)، وأعلى وأدنى معدل.",
      "M2 growth in each calendar year (December over December), with the highest and lowest rates."],
  inds: ["M2"],
  ex: {
    what: ["بيقارن رصيد السيولة في ديسمبر بسنة ديسمبر في السنة اللي قبلها، ويطلع نسبة النمو.",
           "It compares the December liquidity stock with the previous December and reports the growth rate."],
    ana: ["زي ما تقارن رصيدك في آخر السنة برصيدك في آخر السنة اللي فاتت، عشان تعرف كسبت قد إيه.",
           "Like comparing your balance at year-end with last year-end to see how much you gained."],
    why: ["لأن معدل النمو السنوي بيوري السرعة، والمستوى لوحده بيضلل."]
  },
  run: function () {
    var ps = periods("M2").filter(function (p) { return p.slice(5, 7) === "12"; });
    var rows = [], rates = [];
    ps.forEach(function (p) {
      var g = yoy("M2", p);
      if (g === null) return;
      rates.push({ p: p, g: g });
      rows.push([{ html: p.slice(0, 4) }, { num: fmt(val("M2", p) / 1000, 0) },
                 { html: '<span data-fig="M2YOY|' + p + '|' + (Math.round(g * 100) / 100) + '">' + sgn(g, 1) + "</span>" }]);
    });
    var hi = rates.reduce(function (a, x) { return x.g > a.g ? x : a; }, rates[0]);
    var lo = rates.reduce(function (a, x) { return x.g < a.g ? x : a; }, rates[0]);
    return {
      html: figs([[t("أعلى نمو", "Highest growth"), sgn(hi.g, 1), "%", hi.p.slice(0, 4)],
                  [t("أدنى نمو", "Lowest growth"), sgn(lo.g, 1), "%", lo.p.slice(0, 4)],
                  [t("متوسط النمو", "Average growth"), sgn(mean(rates.map(function (x) { return x.g; })), 1), "%", t("على " + rates.length + " سنة", "over " + rates.length + " years")]]) +
        tbl([t("السنة", "Year"), t("M2 (مليار جنيه)", "M2 (EGP bn)"), t("النمو السنوي %", "Annual growth %")], rows.reverse()) +
        cap(t("المقارنة على ديسمبر من كل سنة عشان تتجنب أثر الموسم. السنة الأخيرة في السلسلة (2023) بتنتهي في يونيو، فمش داخلة هنا.",
              "Comparison uses December of each year to avoid seasonality. The last year in the series (2023) ends in June and is therefore not included here.")),
      f: t("النمو = (M2 ديسمبر " + hi.p.slice(0, 4) + " ÷ M2 ديسمبر السنة السابقة − 1) × 100",
           "Growth = (December M2 ÷ previous December M2 − 1) × 100"),
      as: t("النمو اسمي، ومش مخصوم منه التضخم. النمو الحقيقي = النمو الاسمي ناقص التضخم تقريباً.",
            "Growth is nominal and not deflated. Real growth is approximately nominal growth minus inflation."),
      cn: t("أعلى نمو سنوي في السلسلة " + fmt(hi.g, 1) + "% في " + hi.p.slice(0, 4) + "، وأدنى نمو " + fmt(lo.g, 1) + "% في " + lo.p.slice(0, 4) + "، والمتوسط " + fmt(mean(rates.map(function (x) { return x.g; })), 1) + "%. المعدلات دي أعلى من نمو الاقتصاد الحقيقي، وده معناه إن جزء كبير من الزيادة في السيولة اسمي.",
           "The highest annual growth in the series is " + fmt(hi.g, 1) + "% in " + hi.p.slice(0, 4) + " and the lowest " + fmt(lo.g, 1) + "% in " + lo.p.slice(0, 4) + ", averaging " + fmt(mean(rates.map(function (x) { return x.g; })), 1) + "%. These rates exceed real economic growth, meaning much of the rise in liquidity is nominal.")
    };
  }
});

ana({
  sec: "money",
  t: ["نسبة النقد السائل (M1) من إجمالي السيولة", "The liquid share: M1 as a portion of M2"],
  s: ["نسبة M1 إلى M2 في أول وآخر شهر، وأعلى وأدنى نسبة، ومعناها الاقتصادي.",
      "The M1-to-M2 ratio in the first and last months, its high and low, and what the ratio means."],
  inds: ["M1", "M2"],
  ex: {
    what: ["بيقسم المعروض النقدي السائل على إجمالي السيولة، ويشوف النسبة بتزيد ولا بتقل عبر الزمن.",
           "It divides liquid money by total liquidity and tracks whether the share rises or falls over time."],
    ana: ["زي ما تحسب نسبة فلوسك في المحفظة إلى إجمالي مدخراتك: النسبة العالية معناها إنك محتفظ بسيولة أكتر.",
           "Like the share of your money held as cash versus total savings: a higher share means you keep more liquid."],
    why: ["لأن النسبة بتوري ثقة الناس في البنوك وفي الاستقرار، وبتتأثر بأسعار الفائدة على الودائع الآجلة."]
  },
  run: function () {
    var ps = periods("M2").filter(function (p) { return val("M1", p) !== null; });
    var sh = ps.map(function (p) { return { p: p, s: val("M1", p) / val("M2", p) * 100 }; });
    var hi = sh.reduce(function (a, x) { return x.s > a.s ? x : a; }, sh[0]);
    var lo = sh.reduce(function (a, x) { return x.s < a.s ? x : a; }, sh[0]);
    var f = sh[0], L = sh[sh.length - 1];
    return {
      html: figs([[t("النسبة أول السلسلة", "Share at the start"), fmt(f.s, 1), "%", nd(perLabel(f.p))],
                  [t("النسبة آخر السلسلة", "Share at the end"), fmt(L.s, 1), "%", nd(perLabel(L.p))],
                  [t("أعلى نسبة", "Highest share"), fmt(hi.s, 1), "%", nd(perLabel(hi.p))],
                  [t("أدنى نسبة", "Lowest share"), fmt(lo.s, 1), "%", nd(perLabel(lo.p))],
                  [t("التغير", "Change"), sgn(L.s - f.s, 1), t("نقطة", "pp"), t("آخر ناقص أول", "last minus first")]]) +
        cap(t("نسبة M1 إلى M2 مش مقياس كفاءة، لكنها مؤشر على تفضيل السيولة. نسبة أقل معناها إن الناس بتحتفظ بفلوسها في ودائع آجلة لفترات أطول.",
              "The M1-to-M2 ratio is not an efficiency measure but an indicator of liquidity preference. A lower share means people keep more money in longer-term deposits.")),
      f: t("النسبة = (M1 ÷ M2) × 100؛ آخر قيمة = (" + fmt(val("M1", L.p), 0) + " ÷ " + fmt(val("M2", L.p), 0) + ") × 100 = " + fmt(L.s, 1) + "%",
           "Share = (M1 ÷ M2) × 100; latest = (" + fmt(val("M1", L.p), 0) + " ÷ " + fmt(val("M2", L.p), 0) + ") × 100 = " + fmt(L.s, 1) + "%"),
      as: t("M1 وM2 منشورين في نفس الملف، فالنسبة محسوبة من نفس المصدر وبنفس التوقيت، ومفيش خلط بين مصدرين.",
            "M1 and M2 come from the same file, so the ratio uses one source at one timestamp with no mixing."),
      cn: t("نسبة النقد السائل من إجمالي السيولة " + fmt(L.s, 1) + "% في " + perLabel(L.p) + "، مقابل " + fmt(f.s, 1) + "% في " + perLabel(f.p) + "، أي تغير " + sgn(L.s - f.s, 1) + " نقطة. أعلى نسبة " + fmt(hi.s, 1) + "% في " + perLabel(hi.p) + " وأدنى نسبة " + fmt(lo.s, 1) + "% في " + perLabel(lo.p) + ".",
           "Liquid money was " + fmt(L.s, 1) + "% of total liquidity in " + perLabel(L.p) + " against " + fmt(f.s, 1) + "% in " + perLabel(f.p) + ", a change of " + sgn(L.s - f.s, 1) + " points. The highest share was " + fmt(hi.s, 1) + "% in " + perLabel(hi.p) + " and the lowest " + fmt(lo.s, 1) + "% in " + perLabel(lo.p) + ".")
    };
  }
});

ana({
  sec: "money",
  t: ["النقد المتداول خارج البنوك", "Currency circulating outside banks"],
  s: ["قيمة النقد المتداول ونموه السنوي وحصته من السيولة، وأعلى حصة وصلت لها.",
      "The value of currency in circulation, its yearly growth and its share of liquidity, and the highest share reached."],
  inds: ["CUR", "M2"],
  ex: {
    what: ["بيقيس الكاش اللي بره البنوك، ونسبته من كل النقود، عشان يبان إذا كان الناس بتفضل الكاش.",
           "It measures cash outside banks and its share of all money, to show whether people prefer cash."],
    ana: ["زي ما تقيس كام فلوس كاش في السوق مقابل اللي في الحسابات البنكية.",
           "Like measuring how much cash is in the market compared with what sits in bank accounts."],
    why: ["لأن الاعتماد على الكاش بيقلل قدرة البنك المركزي على التأثير في الاقتصاد عبر الفائدة."]
  },
  run: function () {
    var L = latest("CUR"), g = yoy("CUR", L.p);
    var ps = periods("CUR");
    var sh = ps.map(function (p) { return { p: p, s: val("CUR", p) / val("M2", p) * 100 }; });
    var hi = sh.reduce(function (a, x) { return x.s > a.s ? x : a; }, sh[0]);
    var lo = sh.reduce(function (a, x) { return x.s < a.s ? x : a; }, sh[0]);
    return {
      html: figs([[t("النقد المتداول", "Currency outside banks"), fmt(L.v / 1000, 0), t("مليار جنيه", "EGP bn"), nd(perLabel(L.p))],
                  [t("النمو السنوي", "Yearly growth"), g === null ? "—" : sgn(g, 1), "%", nd(perLabel(L.p))],
                  [t("حصته من M2", "Share of M2"), fmt(val("CUR", L.p) / val("M2", L.p) * 100, 1), "%", nd(perLabel(L.p))],
                  [t("أعلى حصة", "Highest share"), fmt(hi.s, 1), "%", nd(perLabel(hi.p))],
                  [t("أدنى حصة", "Lowest share"), fmt(lo.s, 1), "%", nd(perLabel(lo.p))]]) +
        cap(t("حصته من M2 محسوبة من سلسلتين في نفس الملف، فمفيش اختلاف في المصدر أو التوقيت.",
              "The M2 share is computed from two series in the same file, so source and timing are consistent.")),
      f: t("الحصة = (النقد المتداول ÷ M2) × 100 = " + fmt(val("CUR", L.p) / val("M2", L.p) * 100, 1) + "%",
           "Share = (currency ÷ M2) × 100 = " + fmt(val("CUR", L.p) / val("M2", L.p) * 100, 1) + "%"),
      as: t("الحصة بتتأثر بأسعار الفائدة على الودائع: لما العائد على الودائع يزيد، الناس بتحول من الكاش للبنك.",
            "The share reacts to deposit rates: when deposit returns rise, people move from cash into banks."),
      cn: t("النقد المتداول " + fmt(L.v / 1000, 0) + " مليار جنيه في " + perLabel(L.p) + "، بنمو سنوي " + (g === null ? "—" : fmt(g, 1) + "%") + "، وحصة " + fmt(val("CUR", L.p) / val("M2", L.p) * 100, 1) + "% من السيولة. الحصة دي تراوحت بين " + fmt(lo.s, 1) + "% و" + fmt(hi.s, 1) + "% على مدى السلسلة.",
           "Currency outside banks was " + fmt(L.v / 1000, 0) + " billion pounds in " + perLabel(L.p) + ", growing " + (g === null ? "—" : fmt(g, 1) + "%") + " a year, and equal to " + fmt(val("CUR", L.p) / val("M2", L.p) * 100, 1) + "% of liquidity. That share ranged between " + fmt(lo.s, 1) + "% and " + fmt(hi.s, 1) + "% across the series.")
    };
  }
});

ana({
  sec: "money",
  t: ["صافي الأصول الأجنبية: متى عبر الصفر؟", "Net foreign assets: when did they cross zero?"],
  s: ["تاريخ تحول صافي الأصول الأجنبية للجهاز المصرفي من موجب لسالب، وقيمته الآن وأدنى مستوى وصله.",
      "When the banking system's net foreign assets turned from positive to negative, its current value, and its lowest point."],
  inds: ["NFA"],
  ex: {
    what: ["بيتابع صافي مركز البنوك بالعملة الأجنبية: الأصول ناقص الالتزامات. العبور للصفر نقطة تحول مهمة.",
           "It tracks the banks' net foreign position: assets minus liabilities. Crossing zero is a turning point."],
    ana: ["زي ما تعرف اللحظة اللي فيها اللي عليك بالدولار بقى أكتر من اللي معاك، وده بيغير كل حساباتك.",
           "Like the moment what you owe in dollars exceeds what you hold, which changes all your calculations."],
    why: ["لأن المركز السالب معناه إن البنوك محتاجة دولار لتغطية التزاماتها، وده ضغط مباشر على العملة."]
  },
  run: function () {
    var ps = periods("NFA"), cross = null;
    for (var i = 1; i < ps.length; i++) {
      if (val("NFA", ps[i - 1]) > 0 && val("NFA", ps[i]) <= 0) { cross = ps[i]; break; }
    }
    var lo = ps.reduce(function (a, p) { return val("NFA", p) < val("NFA", a) ? p : a; }, ps[0]);
    var L = latest("NFA");
    return {
      html: figs([[t("تاريخ العبور", "Crossing date"), cross ? perLabel(cross) : "—", "", cross ? nd(cross) : ""],
                  [t("القيمة عند العبور", "Value at crossing"), cross ? fmt(val("NFA", cross) / 1000, 0) : "—", t("مليار جنيه", "EGP bn"), ""],
                  [t("آخر قيمة", "Latest value"), fmt(L.v / 1000, 0), t("مليار جنيه", "EGP bn"), nd(perLabel(L.p))],
                  [t("أدنى قيمة", "Lowest value"), fmt(val("NFA", lo) / 1000, 0), t("مليار جنيه", "EGP bn"), nd(perLabel(lo))]]) +
        cap(t("صافي الأصول الأجنبية مقوَّم بالجنيه. تغير سعر الصرف نفسه بيأثر على الرقم، فالنزول مش بالضرورة معناه خروج دولار بنفس الحجم.",
              "Net foreign assets are valued in pounds. Exchange-rate changes alone move the number, so a fall does not necessarily mean an equal outflow of dollars.")),
      f: t("صافي الأصول = الأصول الأجنبية − الالتزامات الأجنبية؛ الإشارة بتتقلب عند " + (cross ? perLabel(cross) : "—"),
           "Net assets = foreign assets − foreign liabilities; the sign flips at " + (cross ? perLabel(cross) : "—")),
      as: t("القيمة بالجنيه، فجزء من التحرك تقييم وليس تدفقاً. التطبيق ما بيفصلش بين الاتنين لأن المصدر ما بينشرهمش مفصولين.",
            "Values are in pounds, so part of the movement is valuation rather than flow. The app does not separate them because the source does not publish the split."),
      cn: t("صافي الأصول الأجنبية عبر من موجب لسالب في " + (cross ? perLabel(cross) : "—") + "، ووصل لأدنى قيمة " + fmt(val("NFA", lo) / 1000, 0) + " مليار جنيه في " + perLabel(lo) + "، وآخر قيمة منشورة " + fmt(L.v / 1000, 0) + " مليار في " + perLabel(L.p) + ". العبور ده لحظة تحول في مركز الجهاز المصرفي بالعملة الأجنبية.",
           "Net foreign assets crossed from positive to negative in " + (cross ? perLabel(cross) : "—") + ", reached a low of " + fmt(val("NFA", lo) / 1000, 0) + " billion pounds in " + perLabel(lo) + ", and the last published value is " + fmt(L.v / 1000, 0) + " billion in " + perLabel(L.p) + ". That crossing marks a shift in the banking system's foreign-currency position.")
    };
  }
});

ana({
  sec: "money",
  t: ["الائتمان المحلي: كم يقرض الجهاز المصرفي؟", "Domestic credit: how much is the banking system lending?"],
  s: ["قيمة الائتمان المحلي، ونموه السنوي، ونسبته من السيولة، والفرق بين نموه ونمو النقود.",
      "The value of domestic credit, its yearly growth, its ratio to liquidity, and the gap between its growth and money growth."],
  inds: ["DC", "M2"],
  ex: {
    what: ["بيقيس إجمالي القروض والائتمان في الاقتصاد، ويقارنه بحجم النقود، ويشوف أيهما بينمو أسرع.",
           "It measures total credit in the economy, compares it with the money stock, and sees which grows faster."],
    ana: ["زي ما تقارن كام قرض أخدته بكام فلوس معاك: لو القروض بتزيد أسرع من فلوسك، انت بتبني على دين.",
           "Like comparing how much you borrowed with how much money you have: if debt grows faster, you are building on borrowing."],
    why: ["لأن الائتمان الأسرع من النقود بيخلق طلباً إضافياً، وهو مصدر تضخم من ناحية الطلب."]
  },
  run: function () {
    var L = latest("DC"), g = yoy("DC", L.p), gm = yoy("M2", L.p);
    var ratio = val("DC", L.p) / val("M2", L.p) * 100;
    return {
      html: figs([[t("الائتمان المحلي", "Domestic credit"), fmt(L.v / 1000, 0), t("مليار جنيه", "EGP bn"), nd(perLabel(L.p))],
                  [t("النمو السنوي", "Yearly growth"), g === null ? "—" : sgn(g, 1), "%", ""],
                  [t("نمو السيولة", "Liquidity growth"), gm === null ? "—" : sgn(gm, 1), "%", t("نفس الشهر", "same month")],
                  [t("الفرق", "Gap"), (g === null || gm === null) ? "—" : sgn(g - gm, 1), t("نقطة", "pp"), t("ائتمان ناقص سيولة", "credit minus liquidity")],
                  [t("الائتمان ÷ السيولة", "Credit ÷ liquidity"), fmt(ratio, 1), "%", ""]]) +
        cap(t("نسبة الائتمان للسيولة أعلى من 100% لأن جزء من الائتمان ممول من مصادر غير الودائع، وده طبيعي في الجهاز المصرفي.",
              "Credit exceeds liquidity because part of it is funded from sources other than deposits, which is normal for a banking system.")),
      f: t("النمو = (الائتمان الآن ÷ الائتمان قبل 12 شهر − 1) × 100 = " + (g === null ? "—" : sgn(g, 1) + "%"),
           "Growth = (credit now ÷ credit 12 months ago − 1) × 100 = " + (g === null ? "—" : sgn(g, 1) + "%")),
      as: t("الائتمان المحلي صافي (بعد خصم الودائع الحكومية)، فهو مش إجمالي القروض الممنوحة.",
            "Domestic credit is a net measure (after deducting government deposits), so it is not gross lending."),
      cn: t("الائتمان المحلي " + fmt(L.v / 1000, 0) + " مليار جنيه في " + perLabel(L.p) + "، بنمو سنوي " + (g === null ? "—" : fmt(g, 1) + "%") + " مقابل " + (gm === null ? "—" : fmt(gm, 1) + "%") + " للسيولة. الفرق " + ((g === null || gm === null) ? "—" : sgn(g - gm, 1) + " نقطة") + "، ونسبة الائتمان للسيولة " + fmt(ratio, 1) + "%.",
           "Domestic credit stood at " + fmt(L.v / 1000, 0) + " billion pounds in " + perLabel(L.p) + ", growing " + (g === null ? "—" : fmt(g, 1) + "%") + " a year against " + (gm === null ? "—" : fmt(gm, 1) + "%") + " for liquidity. The gap is " + ((g === null || gm === null) ? "—" : sgn(g - gm, 1) + " points") + ", and credit equals " + fmt(ratio, 1) + "% of liquidity.")
    };
  }
});

ana({
  sec: "money",
  t: ["الدولرة: حصة الودائع بالعملة الأجنبية", "Dollarisation: the foreign-currency share of deposits"],
  s: ["نسبة الودائع بالعملة الأجنبية إلى إجمالي الودائع، في آخر شهر، وأعلى وأدنى نسبة، ومتى حدثت.",
      "Foreign-currency deposits as a share of total deposits: latest, highest, lowest, and when they occurred."],
  inds: ["FXDEP", "LOCDEP", "M1", "CUR"],
  ex: {
    what: ["بيقيس نسبة فلوس الناس اللي محفوظة بالدولار والعملات الأجنبية داخل البنوك، من إجمالي ودائعهم.",
           "It measures the share of people's bank money held in dollars and other foreign currencies."],
    ana: ["زي ما تلاحظ إن جارك حول مدخراته للدولار خوفاً من انخفاض الجنيه، وبعدين رجعها لما اطمن.",
           "Like a neighbour moving savings into dollars for fear the pound would fall, then moving back once reassured."],
    why: ["لأن الدولرة مقياس مباشر لثقة الناس في العملة المحلية، وبترتفع قبل الأزمات."]
  },
  run: function () {
    var ps = periods("FXDEP").filter(function (p) { return val("M1", p) !== null && val("CUR", p) !== null && val("LOCDEP", p) !== null; });
    var sh = ps.map(function (p) {
      var localDemand = val("M1", p) - val("CUR", p);
      var total = val("FXDEP", p) + val("LOCDEP", p) + localDemand;
      return { p: p, s: val("FXDEP", p) / total * 100 };
    });
    var hi = sh.reduce(function (a, x) { return x.s > a.s ? x : a; }, sh[0]);
    var lo = sh.reduce(function (a, x) { return x.s < a.s ? x : a; }, sh[0]);
    var L = sh[sh.length - 1];
    return {
      html: figs([[t("الحصة الآن", "Share now"), fmt(L.s, 1), "%", nd(perLabel(L.p))],
                  [t("أعلى حصة", "Highest share"), fmt(hi.s, 1), "%", nd(perLabel(hi.p))],
                  [t("أدنى حصة", "Lowest share"), fmt(lo.s, 1), "%", nd(perLabel(lo.p))],
                  [t("المدى", "Range"), fmt(hi.s - lo.s, 1), t("نقطة", "pp"), t("بين الأعلى والأدنى", "between high and low")]]) +
        cap(t("إجمالي الودائع محسوب كـ(ودائع أجنبية + ودائع آجلة بالجنيه + ودائع جارية بالجنيه)، والودائع الجارية بالجنيه = M1 − النقد المتداول. كل المكونات منشورة في نفس الملف.",
              "Total deposits are computed as foreign-currency deposits plus local-currency time deposits plus local-currency demand deposits, where demand deposits equal M1 minus currency in circulation. All components come from the same file.")),
      f: t("الحصة = الودائع الأجنبية ÷ (الأجنبية + الآجلة بالجنيه + (M1 − النقد المتداول)) × 100 = " + fmt(L.s, 1) + "%",
           "Share = foreign-currency deposits ÷ (foreign + local time + (M1 − currency)) × 100 = " + fmt(L.s, 1) + "%"),
      as: t("الودائع الأجنبية مقومة بالجنيه في المصدر، فتغير سعر الصرف بيرفع الحصة حتى لو مفيش دولار جديد دخل البنوك.",
            "Foreign-currency deposits are valued in pounds in the source, so a weaker pound raises the share even without new dollars entering the banks."),
      cn: t("حصة الودائع بالعملة الأجنبية " + fmt(L.s, 1) + "% في " + perLabel(L.p) + "، وأعلى حصة " + fmt(hi.s, 1) + "% في " + perLabel(hi.p) + "، وأدنى حصة " + fmt(lo.s, 1) + "% في " + perLabel(lo.p) + ". اتساع المدى (" + fmt(hi.s - lo.s, 1) + " نقطة) بيوري قد إيه ثقة الناس في الجنيه بتتغير.",
           "The foreign-currency deposit share was " + fmt(L.s, 1) + "% in " + perLabel(L.p) + ", peaking at " + fmt(hi.s, 1) + "% in " + perLabel(hi.p) + " and bottoming at " + fmt(lo.s, 1) + "% in " + perLabel(lo.p) + ". The " + fmt(hi.s - lo.s, 1) + "-point range shows how much confidence in the pound moves.")
    };
  }
});

ana({
  sec: "money",
  t: ["هل نمو النقود بيفسر التضخم؟ ارتباط وصفي", "Does money growth explain inflation? A descriptive correlation"],
  s: ["ارتباط بين نمو M2 السنوي والتضخم السنوي على الشهور المشتركة، وأعلى ارتباط بتأخير.",
      "The correlation between annual M2 growth and annual inflation over shared months, and the strongest lagged link."],
  inds: ["M2", "INF_H_YY"],
  ex: {
    what: ["بيقيس هل الشهور اللي فيها نمو نقود أعلى كانت فيها تضخم أعلى، مع اختبار تأخيرات مختلفة.",
           "It tests whether months with faster money growth had higher inflation, testing different lags."],
    ana: ["زي ما تلاحظ إن الشهور اللي بتصرف فيها أكتر بتبقى الشهور اللي الأسعار فيها أعلى، لكن ده مش دليل إن الصرف سبب الغلاء.",
           "Like noticing that months you spend more are months prices are higher, which does not prove spending caused the rise."],
    why: ["لأن العلاقة بين النقود والتضخم موجودة في النظرية لكنها بتبان في البيانات ببطء وبضوضاء كبيرة."]
  },
  run: function () {
    var rows = [], best = null;
    [0, 6, 12, 18].forEach(function (k) {
      var a = [], b = [];
      periods("M2").forEach(function (p) {
        var g = yoy("M2", p);
        var q = addMonths(p, k);
        if (g === null || val("INF_H_YY", q) === null) return;
        a.push(g); b.push(val("INF_H_YY", q));
      });
      var r = pearson(a, b);
      rows.push([{ html: t("تأخير " + k + " شهر", k + "-month lag") }, { num: r === null ? "—" : fmt(r, 2) }, { num: String(a.length) }]);
      if (r !== null && (!best || Math.abs(r) > Math.abs(best.r))) best = { k: k, r: r, n: a.length };
    });
    return {
      html: tbl([t("التأخير", "Lag"), t("الارتباط", "Correlation"), t("عدد الشهور", "Months")], rows) +
        cap(t("الارتباط بين معدلين للنمو (نقود وتضخم) ممكن يكون مضلل بسبب الاتجاه المشترك. الرقم وصف للعلاقة، ومش اختبار سببية.",
              "Correlating two growth rates (money and prices) can be misleading because of shared trends. The figure describes association and is not a causality test.")),
      f: t("الارتباط = معامل بيرسون بين نمو M2 السنوي والتضخم السنوي بعد إزاحة " + (best ? best.k : 0) + " شهر",
           "Correlation = Pearson coefficient between annual M2 growth and annual inflation shifted by " + (best ? best.k : 0) + " months"),
      as: t("نمو M2 اسمي، والتضخم جزء منه؛ فالمقارنة بينهم بتشمل تداخلاً تعريفياً. النمو الحقيقي للنقود = الاسمي − التضخم.",
            "M2 growth is nominal and inflation is part of it, so the comparison involves definitional overlap. Real money growth equals nominal growth minus inflation."),
      cn: t("أقوى ارتباط عند تأخير " + (best ? best.k : "—") + " شهر بقيمة " + (best ? fmt(best.r, 2) : "—") + " على " + (best ? best.n : 0) + " شهر. الارتباط بالحجم ده ضعيف إلى متوسط، ومعناه إن نمو النقود لوحده مش بيفسر التضخم في مصر، وإن عوامل تانية (سعر الصرف والأسعار الإدارية والطلب) بتلعب دوراً أكبر.",
           "The strongest link is at a " + (best ? best.k : "—") + "-month lag with a correlation of " + (best ? fmt(best.r, 2) : "—") + " over " + (best ? best.n : 0) + " months. A correlation that size is weak to moderate, meaning money growth alone does not explain inflation in Egypt; exchange rates, administered prices and demand play larger roles.")
    };
  }
});
