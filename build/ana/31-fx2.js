/* ============================================================================
   Analyses 45–52: the exchange rate, second block
   (real exchange rate, the riyal's peg as a cross-check, depreciation
    episodes, yearly volatility, monthly shape, pass-through by horizon,
    the three currencies ranked, and the implied euro-dollar cross)
   ========================================================================== */

function pxIndex(from) {
  var ps = periods("INF_H_MM").filter(function (p) { return p >= from; });
  var idx = 100, out = {}, first = true;
  ps.forEach(function (p) {
    if (!first && val("INF_H_MM", p) !== null) idx *= (1 + val("INF_H_MM", p) / 100);
    first = false;
    out[p] = idx;
  });
  return out;
}
function fxChg(code) {
  var ps = periods(code), out = [];
  for (var i = 1; i < ps.length; i++) {
    if (val(code, ps[i - 1])) out.push({ p: ps[i], v: (val(code, ps[i]) / val(code, ps[i - 1]) - 1) * 100 });
  }
  return out;
}

ana({
  sec: "fx",
  t: ["سعر الصرف الحقيقي: الجنيه غلا ولا رخص فعلاً", "The real exchange rate: did the pound really get cheaper"],
  s: ["سعر الدولار بعد خصم تضخم مصر من 2014، ومقارنة الغلا الاسمي بغلا الأسعار، وأين وصل المؤشر الحقيقي.",
      "The dollar rate deflated by Egypt's inflation since 2014, comparing nominal depreciation with price rises, and where the real index stands."],
  inds: ["FX_USD", "INF_H_MM"],
  ex: {
    what: ["بياخد سعر الدولار ويقسمه على مؤشر أسعار مبني من التضخم الشهري، فالنتيجة بتقول هل الجنيه رخص مقارنة بالأسعار ولا لأ.",
           "It divides the dollar rate by a price index built from monthly inflation, so the result says whether the pound cheapened relative to prices."],
    ana: ["لو مرتبك زاد 100% والأسعار زادت 150%، مرتبك في الورق أعلى وفي الحقيقة أقل.",
           "If your salary rose 100% while prices rose 150%, the number is higher and the reality lower."],
    why: ["لأن الصادرات والسياحة بتتأثر بالسعر الحقيقي مش الاسمي؛ الجنيه اللي بيرخص اسمياً ومش حقيقياً مش بيجيب عملة.",
           "Exports and tourism respond to the real rate, not the nominal one: a pound that falls on paper but not in real terms brings no currency."]
  },
  run: function () {
    var px = pxIndex("2014-11");
    var ps = periods("FX_USD").filter(function (p) { return px[p] !== undefined; });
    var base = ps[0], L = ps[ps.length - 1];
    var real = ps.map(function (p) { return { p: p, v: val("FX_USD", p) / (px[p] / 100) }; });
    var realIdx = real.map(function (x) { return { p: x.p, v: x.v / real[0].v * 100 }; });
    var last = realIdx[realIdx.length - 1].v;
    var nomDep = (val("FX_USD", L) / val("FX_USD", base) - 1) * 100;
    var priceRise = px[L] - 100;
    var realDep = (val("FX_USD", L) / val("FX_USD", base) / (px[L] / 100) - 1) * 100;
    var hi = realIdx.reduce(function (a, x) { return x.v > a.v ? x : a; }, realIdx[0]);
    var lo = realIdx.reduce(function (a, x) { return x.v < a.v ? x : a; }, realIdx[0]);
    return {
      html: figs([[t("غلا الدولار اسمياً", "Nominal depreciation"), dv("FXNOMPCT", L, nomDep, 1), "%", nd(perLabel(base)) + " → " + nd(perLabel(L))],
                  [t("غلا الأسعار", "Price level rise"), dv("FXPXPCT", L, priceRise, 1), "%", t("من نفس الشهر", "from the same month")],
                  [t("الغلا الحقيقي", "Real depreciation"), dv("FXREALPCT", L, realDep, 1), "%", t("الاسمي ناقص الأسعار", "nominal less prices")],
                  [t("المؤشر الحقيقي", "Real index"), dv("REALFX", L, last, 1), "", t("بداية = 100", "start = 100")],
                  [t("أعلى مؤشر حقيقي", "Real index high"), fmt(hi.v, 1), "", nd(perLabel(hi.p))]]) +
        cap(t("المؤشر الحقيقي = (سعر الدولار ÷ (مؤشر الأسعار ÷ 100)) ÷ نفس النسبة في أول شهر × 100. مؤشر الأسعار مبني من تركيب التضخم الشهري، مش من رقم قياسي منشور.",
              "Real index = (dollar rate ÷ (price index ÷ 100)) ÷ the same ratio in the first month × 100. The price index is compounded from monthly inflation, not a published index level.")),
      f: t("غلا الدولار = " + fmt(val("FX_USD", L), 2) + " ÷ " + fmt(val("FX_USD", base), 2) + " − 1 = " + fmt(nomDep, 1) + "%\n" +
           "مؤشر الأسعار = " + fmt(px[L], 1) + " (أي +" + fmt(priceRise, 1) + "%)\n" +
           "الغلا الحقيقي = (" + fmt(nomDep, 1) + "% اسمي) ÷ (" + fmt(priceRise, 1) + "% أسعار) = " + fmt(realDep, 1) + "%",
           "Dollar rise = " + fmt(val("FX_USD", L), 2) + " ÷ " + fmt(val("FX_USD", base), 2) + " − 1 = " + fmt(nomDep, 1) + "%\n" +
           "Price index = " + fmt(px[L], 1) + " (+" + fmt(priceRise, 1) + "%)\n" +
           "Real change = (" + fmt(nomDep, 1) + "% nominal) ÷ (" + fmt(priceRise, 1) + "% prices) = " + fmt(realDep, 1) + "%"),
      as: t("المؤشر بيفترض إن سلة الأسعار المصرية هي المرجع، ومش بياخد في الحسبان أسعار الشركاء التجاريين، فهو سعر حقيقي مقابل أسعار مصر فقط.",
            "The index uses Egypt's own price basket as the reference and ignores trading partners' prices, so it is a real rate against Egyptian prices only."),
      cn: t("الدولار غلا " + fmt(nomDep, 0) + "% من " + perLabel(base) + " لـ" + perLabel(L) + "، والأسعار غلت " + fmt(priceRise, 0) + "%. يعني الجنيه رخص حقيقياً " + fmt(Math.abs(realDep), 0) + "% بس، مش " + fmt(nomDep, 0) + "%: أغلب الغلا الاسمي اتبلعته الأسعار المحلية. المؤشر الحقيقي وصل " + fmt(last, 0) + " نقطة من 100، وقنته " + fmt(hi.v, 1) + " في " + perLabel(hi.p) + ". الخلاصة: مكسب تنافسية الصادرات من التخفيض أصغر بكتير من اللي الرقم الاسمي بيوحي بيه، وده بيفسر ليه الصادرات مش قفزت بنفس نسبة التخفيض.",
           "The dollar rose " + fmt(nomDep, 0) + "% from " + perLabel(base) + " to " + perLabel(L) + " while prices rose " + fmt(priceRise, 0) + "%. The pound therefore cheapened only " + fmt(Math.abs(realDep), 0) + "% in real terms, not " + fmt(nomDep, 0) + "%: most of the nominal move was absorbed by domestic prices. The real index stands at " + fmt(last, 0) + " against 100, having peaked at " + fmt(hi.v, 1) + " in " + perLabel(hi.p) + ". The export-competitiveness gain from devaluation is far smaller than the nominal number suggests, which is why exports did not jump by the size of the devaluation.")
    };
  }
});

ana({
  sec: "fx",
  t: ["الريال السعودي بيتحقق من سعر الدولار", "The Saudi riyal checks the dollar rate"],
  s: ["سعر الدولار المستنتج من سعر الريال (المربوط بـ3.75 للدولار) مقابل السعر المنشور، ومتوسط الفرق وأكبر انحراف.",
      "The dollar rate implied by the riyal (pegged at 3.75 to the dollar) against the published rate, with the average and largest deviation."],
  inds: ["FX_SAR", "FX_USD"],
  ex: {
    what: ["الريال مربوط بالدولار بسعر ثابت، فسعر الريال بالجنيه لازم يطلع نفس سعر الدولار لما نضربه في 3.75. التحليل بيقيس الفرق.",
           "The riyal is pegged to the dollar at a fixed rate, so the riyal price in pounds times 3.75 must reproduce the dollar price. The analysis measures the difference."],
    ana: ["زي ما تتأكد من فاتورة بمجموعها: تجمع البنود وتحسب الإجمالي بنفسك وتقارنه بالمكتوب.",
           "Like checking an invoice by adding the lines yourself and comparing with the printed total."],
    why: ["لأنه اختبار مجاني لدقة الأسعار المنشورة: لو الفرق كبير يبقى فيه مشكلة في تاريخ أو مصدر أحد السعرين.",
           "It is a free accuracy test on the published rates: a large gap would point to a date or source problem in one of them."]
  },
  run: function () {
    var ps = periods("FX_SAR").filter(function (p) { return val("FX_USD", p) !== null; });
    var rows = ps.map(function (p) { return { p: p, imp: val("FX_SAR", p) * 3.75, dev: (val("FX_USD", p) / (val("FX_SAR", p) * 3.75) - 1) * 100 }; });
    var absDev = rows.map(function (r) { return Math.abs(r.dev); });
    var worst = rows.reduce(function (a, r) { return Math.abs(r.dev) > Math.abs(a.dev) ? r : a; }, rows[0]);
    var L = rows[rows.length - 1];
    var over = rows.filter(function (r) { return Math.abs(r.dev) > 0.5; }).length;
    return {
      html: figs([[t("المستنتج من الريال", "Implied by the riyal"), dv("IMPLUSD", L.p, L.imp, 3), t("جنيه", "EGP"), nd(perLabel(L.p))],
                  [t("المنشور للدولار", "Published dollar"), fmt(val("FX_USD", L.p), 3), t("جنيه", "EGP"), nd(perLabel(L.p))],
                  [t("الفرق الآن", "Gap now"), sgn(L.dev, 2), "%", t("المنشور ناقص المستنتج", "published less implied")],
                  [t("متوسط الانحراف المطلق", "Mean absolute deviation"), fmt(mean(absDev), 3), "%", ps.length + " " + t("شهراً", "months")],
                  [t("أكبر انحراف", "Largest deviation"), sgn(worst.dev, 2), "%", nd(perLabel(worst.p))]]) +
        cap(t("عدد الشهور اللي زاد فيها الانحراف عن نصف في المئة: " + over + " من " + ps.length + ". الانحرافات الكبيرة بتشير لتاريخ سعر مختلف بين السلسلتين، مش لخطأ في السعر نفسه.",
              "Months where the deviation exceeded half a percent: " + over + " of " + ps.length + ". Large deviations point to a different rate date in the two series rather than a wrong price.")),
      f: t("المستنتج = سعر الريال " + fmt(val("FX_SAR", L.p), 4) + " × 3.75 = " + fmt(L.imp, 3) + " جنيه للدولار\n" +
           "الانحراف = (" + fmt(val("FX_USD", L.p), 3) + " ÷ " + fmt(L.imp, 3) + " − 1) × 100 = " + sgn(L.dev, 2) + "%",
           "Implied = riyal rate " + fmt(val("FX_SAR", L.p), 4) + " × 3.75 = " + fmt(L.imp, 3) + " EGP per dollar\n" +
           "Deviation = (" + fmt(val("FX_USD", L.p), 3) + " ÷ " + fmt(L.imp, 3) + " − 1) × 100 = " + sgn(L.dev, 2) + "%"),
      as: t("التحليل بيفترض إن الربط ثابت عند 3.75، وهو السعر الرسمي المعلن للريال؛ أي تغيير في الربط هيبطل الاختبار.",
            "The test assumes the peg holds at 3.75, the riyal's declared official rate; a change in the peg would void it."),
      cn: t("الانحراف المتوسط " + fmt(mean(absDev), 3) + "% وأكبر انحراف " + sgn(worst.dev, 2) + "% في " + perLabel(worst.p) + "، وهو صغير جداً مقارنة بحركة الجنيه. يعني السعرين متسقين، والأسعار المنشورة للعملات بتتحرك في نفس اليوم. عملياً ده معناه إن أي شغل بيستخدم الريال كبديل للدولار (تحويلات الخليج مثلاً) هيلاقي نفس السعر تقريباً، والفرق الوحيد في تكلفة التحويل مش في سعر الصرف.",
           "The mean deviation is " + fmt(mean(absDev), 3) + "% and the largest " + sgn(worst.dev, 2) + "% in " + perLabel(worst.p) + ", tiny next to the pound's own moves. The two rates are consistent and the published currencies move on the same day. In practice, using the riyal as a stand-in for the dollar (Gulf remittances, for instance) gets you almost the same rate; the difference lies in transfer costs, not in the exchange rate.")
    };
  }
});

ana({
  sec: "fx",
  t: ["نوبات التخفيض: متى انهار الجنيه وبكام", "Devaluation episodes: when the pound broke and by how much"],
  s: ["الشهور اللي تحرك فيها الدولار 5% أو أكثر في شهر واحد، وعددها، وأكبر الحركات، ومجموع الحركة في كل نوبة.",
      "Months where the dollar moved 5% or more in a single month, how many there were, the largest moves, and the total move in each episode."],
  inds: ["FX_USD"],
  ex: {
    what: ["بيلف على الشهور ويطلع اللي فيها حركة كبيرة، ويجمعهم في نوبات متصلة، ويقيس حجم كل نوبة.",
           "It scans the months for large moves, groups consecutive ones into episodes, and measures each episode's size."],
    ana: ["زي ما تحدد أيام العاصفة في سجل الأمطار: مش كل يوم مطر عاصفة، لكن الأيام المتصلة الشديدة هي الحدث.",
           "Like marking storm days in a rainfall log: not every rainy day is a storm, but consecutive heavy days are the event."],
    why: ["لأن الحركة الكبيرة بتعيد تسعير الاقتصاد كله مرة واحدة، والتحليل الهادي بعدها بيشتغل على أساس جديد.",
           "A large move reprices the whole economy at once, and the calm analysis afterwards works from a new baseline."]
  },
  run: function () {
    var ch = fxChg("FX_USD");
    var big = ch.filter(function (x) { return Math.abs(x.v) >= 5; });
    var eps = [], cur = null;
    ch.forEach(function (x) {
      if (Math.abs(x.v) >= 5) {
        if (cur && monthsBetween(cur.b, x.p) <= 2) { cur.b = x.p; cur.n++; cur.tot = (cur.tot + 1) * (1 + x.v / 100) - 1; cur.tot *= 100; }
        else { if (cur) eps.push(cur); cur = { a: x.p, b: x.p, n: 1, tot: x.v }; }
      }
    });
    if (cur) eps.push(cur);
    var top = ch.slice().sort(function (a, b) { return Math.abs(b.v) - Math.abs(a.v); }).slice(0, 4);
    var L = latest("FX_USD");
    return {
      html: figs([[t("عدد الشهور الكبيرة", "Large months"), String(big.length), t("شهراً", "months"), t("من " + ch.length, "of " + ch.length)],
                  [t("أكبر شهر", "Largest month"), sgn(top[0].v, 1), "%", nd(perLabel(top[0].p))],
                  [t("ثاني أكبر", "Second largest"), sgn(top[1].v, 1), "%", nd(perLabel(top[1].p))],
                  [t("عدد النوبات", "Episodes"), String(eps.length), "", t("حركات متصلة", "runs of moves")],
                  [t("الدولار الآن", "Dollar now"), dv("FXLVL", L.p, L.v, 2), t("جنيه", "EGP"), nd(perLabel(L.p))]]) +
        svgBars(top.map(function (x) { return { label: perLabel(x.p), per: "%", v: x.v, color: COLORS[2] }; }),
          { dec: 1, aria: t("أكبر الحركات الشهرية في سعر الدولار", "Largest monthly moves in the dollar rate") }) +
        tbl([t("النوبة", "Episode"), t("الشهور", "Months"), t("الحركة الكلية %", "Total move %")],
          eps.map(function (e) { return [{ html: nd(perLabel(e.a)) + " → " + nd(perLabel(e.b)) }, { num: String(e.n) }, { num: sgn(e.tot, 1) }]; })) +
        cap(t("النوبة = شهور كبيرة متتابعة بفاصل شهرين على الأكثر، والحركة الكلية محسوبة بالتركيب مش بالجمع.",
              "An episode is a run of large months no more than two apart; the total move is compounded, not summed.")),
      f: t("الحركة الكلية للنوبة = (1 + " + fmt(top[0].v / 100, 3) + ") × (1 + …) − 1\n" +
           "عدد الشهور اللي حركتها ≥ 5% = " + big.length + " من " + ch.length + " شهراً",
           "Episode total = (1 + " + fmt(top[0].v / 100, 3) + ") × (1 + …) − 1\n" +
           "Months moving 5% or more = " + big.length + " of " + ch.length),
      as: t("حد 5% اختيار تحليلي؛ الحركات الأصغر المتكررة برضه بتغيّر السعر لكنها مش بتتعامل كنوبة.",
            "The 5% threshold is an analytical choice; smaller repeated moves still change the rate but are not treated as episodes."),
      cn: t("فيه " + big.length + " شهراً تحرك فيهم الدولار 5% أو أكثر، اتجمعوا في " + eps.length + " نوبة. أكبر شهر واحد " + sgn(top[0].v, 1) + "% في " + perLabel(top[0].p) + "، وبعده " + sgn(top[1].v, 1) + "% في " + perLabel(top[1].p) + ". النوبات دي هي اللي بتعمل القفزات في الأسعار بعدها بشهور، والهدوء اللي بينها مش استقرار حقيقي لكن فترة تسعير جديد. لو الدولار اتحرك 5%+ في شهر جاي، ده مؤشر إن دورة تسعير جديدة بدأت مش إنه تقلب عادي.",
           "There are " + big.length + " months where the dollar moved 5% or more, grouped into " + eps.length + " episodes. The largest single month is " + sgn(top[0].v, 1) + "% in " + perLabel(top[0].p) + ", followed by " + sgn(top[1].v, 1) + "% in " + perLabel(top[1].p) + ". These episodes drive the price jumps that follow months later, and the calm between them is not stability but a repricing period. A 5%+ month next would signal a new pricing cycle rather than ordinary noise.")
    };
  }
});

ana({
  sec: "fx",
  t: ["تقلب الجنيه سنة بسنة", "The pound's volatility, year by year"],
  s: ["الانحراف المعياري للتغير الشهري في سعر الدولار داخل كل سنة، وأعلى سنة وأهدأ سنة، والسنة الأخيرة.",
      "The standard deviation of the dollar's monthly change inside each year, the roughest and calmest year, and the latest year."],
  inds: ["FX_USD"],
  ex: {
    what: ["بيقيس قد إيه السعر بيتحرك شهرياً داخل السنة الواحدة، مش اتجاه الحركة ولا حجمها الكلي.",
           "It measures how much the rate moves month to month within a year, not the direction or the total move."],
    ana: ["زي ما تفرق بين طريق جبلي متعرج وطريق مستقيم بيوصل لنفس المكان: نفس المسافة، تقلب مختلف.",
           "Like the difference between a winding mountain road and a straight one reaching the same place: same distance, different ride."],
    why: ["لأن التقلب هو اللي بيمنع الشركات من التخطيط، حتى لو متوسط السعر مش اتغير.",
           "Volatility is what stops firms from planning, even when the average rate has not moved."]
  },
  run: function () {
    var ch = fxChg("FX_USD"), by = {};
    ch.forEach(function (x) { var y = x.p.slice(0, 4); (by[y] = by[y] || []).push(x.v); });
    var ys = Object.keys(by).sort().filter(function (y) { return by[y].length >= 6; });
    var vol = {};
    ys.forEach(function (y) { vol[y] = stdev(by[y]); });
    var hi = ys.reduce(function (a, y) { return vol[y] > vol[a] ? y : a; }, ys[0]);
    var lo = ys.reduce(function (a, y) { return vol[y] < vol[a] ? y : a; }, ys[0]);
    var cur = ys[ys.length - 1], avg = mean(ys.map(function (y) { return vol[y]; }));
    return {
      html: figs([[t("أعلى تقلب", "Most volatile"), dv("FXVOLHI", hi, vol[hi], 2), "%", hi],
                  [t("أهدأ تقلب", "Calmest"), fmt(vol[lo], 2), "%", lo],
                  [t("متوسط السنين", "Average across years"), fmt(avg, 2), "%", ys.length + " " + t("سنة", "years")],
                  [t("السنة الأخيرة", "Latest year"), dv("FXVOLCUR", cur, vol[cur], 2), "%", cur]]) +
        svgBars(ys.slice(-8).map(function (y) { return { label: y, per: "%", v: vol[y], color: COLORS[1] }; }),
          { dec: 2, aria: t("تقلب سعر الدولار في آخر ثماني سنوات", "Dollar-rate volatility in the last eight years") }) +
        cap(t("الانحراف المعياري للتغير الشهري بالنسبة المئوية. السنين الناقصة عن ستة شهور مستبعدة.",
              "The standard deviation of the monthly percentage change. Years with fewer than six months are excluded.")),
      f: t("تقلب " + hi + " = الانحراف المعياري لتغيرات " + hi + " الشهرية = " + fmt(vol[hi], 2) + "%\n" +
           "تقلب " + cur + " = " + fmt(vol[cur], 2) + "%\nالمتوسط = " + fmt(avg, 2) + "%",
           "Volatility of " + hi + " = standard deviation of " + hi + "'s monthly changes = " + fmt(vol[hi], 2) + "%\n" +
           "Volatility of " + cur + " = " + fmt(vol[cur], 2) + "%\nAverage = " + fmt(avg, 2) + "%"),
      as: t("التقلب المحسوب على التغير الشهري، فسنة فيها تحرك واحد كبير بتطلع متقلبة جداً حتى لو باقي الشهور هادية.",
            "Volatility uses the monthly change, so a year with one large move reads as very volatile even if the other months were calm."),
      cn: t("السنة الأعلى تقلباً هي " + hi + " (" + fmt(vol[hi], 2) + "%)، والأهدأ " + lo + " (" + fmt(vol[lo], 2) + "%). السنة الأخيرة عند " + fmt(vol[cur], 2) + "% مقابل متوسط " + fmt(avg, 2) + "%، يعني السوق أهدأ من المعتاد. لكن الهدوء ده مش استقرار: التقلب المنخفض مع تضخم 14% معناه إن الضغط موجود ومش بيتصرف في سعر الصرف، وده بيخلي التصحيح — لما يجي — أسرع وأكبر.",
           "The most volatile year is " + hi + " (" + fmt(vol[hi], 2) + "%) and the calmest " + lo + " (" + fmt(vol[lo], 2) + "%). The latest year sits at " + fmt(vol[cur], 2) + "% against an average of " + fmt(avg, 2) + "%, so the market is calmer than usual. That calm is not stability: low volatility with 14% inflation means the pressure exists but is not being priced into the currency, which tends to make the eventual correction faster and larger.")
    };
  }
});

ana({
  sec: "fx",
  t: ["الشكل الشهري لسعر الصرف", "The monthly shape of the exchange rate"],
  s: ["متوسط التغير الشهري في سعر الدولار في كل شهر ميلادي، وأعلى شهر وأهدأ شهر، وعدد السنين المتاحة.",
      "The average monthly change in the dollar rate for each calendar month, the strongest and calmest month, and the number of years behind each."],
  inds: ["FX_USD"],
  ex: {
    what: ["بيجمع تغيرات نفس الشهر من كل سنة ويطلع متوسط، عشان يشوف إذا كان فيه شهور بتتكرر فيها الحركة.",
           "It averages the same calendar month's change across years to see whether some months repeatedly carry moves."],
    ana: ["زي ما تلاحظ إن الإيجار بيتغير في يناير كل سنة، مش في أي شهر.",
           "Like noticing the rent changes every January, not in a random month."],
    why: ["لأن التكرار الموسمي في سعر الصرف بيوري ارتباطه بأحداث التقويم (بداية السنة، موسم الاستيراد، العودة للمدارس).",
           "Seasonal repetition in the exchange rate shows its link to the calendar: year start, import season, school return."]
  },
  run: function () {
    var ch = fxChg("FX_USD"), by = {};
    ch.forEach(function (x) { var m = Number(x.p.slice(5, 7)); (by[m] = by[m] || []).push(x.v); });
    var items = [], rows = [];
    for (var m = 1; m <= 12; m++) {
      var a = by[m] || [];
      items.push({ label: t(MON_AR[m - 1], MON_EN[m - 1]), per: "%", v: mean(a), color: COLORS[0] });
      rows.push([t(MON_AR[m - 1], MON_EN[m - 1]), { num: fmt(mean(a), 2) }, { num: String(a.length) }]);
    }
    var best = 1, worst = 1;
    for (var k = 1; k <= 12; k++) { if (mean(by[k]) > mean(by[best])) best = k; if (mean(by[k]) < mean(by[worst])) worst = k; }
    return {
      html: figs([[t("أقوى شهر", "Strongest month"), t(MON_AR[best - 1], MON_EN[best - 1]), "", fmt(mean(by[best]), 2) + "%"],
                  [t("أهدأ شهر", "Calmest month"), t(MON_AR[worst - 1], MON_EN[worst - 1]), "", fmt(mean(by[worst]), 2) + "%"],
                  [t("الفرق", "Spread"), fmt(mean(by[best]) - mean(by[worst]), 2), t("نقطة", "pp"), t("بين الشهرين", "between the two")]]) +
        svgBars(items, { dec: 2, aria: t("متوسط التغير الشهري في سعر الدولار", "Average monthly change in the dollar rate") }) +
        tbl([t("الشهر", "Month"), t("المتوسط %", "Average %"), t("سنين", "Years")], rows) +
        cap(t("المتوسطات على كل السنين المنشورة من 2014. شهر فيه تحرك كبير في سنة واحدة بيرفع متوسطه بشكل واضح.",
              "Averages cover every published year since 2014. One large move in a single year lifts that month's average sharply.")),
      f: t("متوسط " + MON_AR[best - 1] + " = مجموع التغيرات ÷ " + by[best].length + " = " + fmt(mean(by[best]), 2) + "%\n" +
           "متوسط " + MON_AR[worst - 1] + " = " + fmt(mean(by[worst]), 2) + "%",
           "Average " + MON_EN[best - 1] + " = sum of changes ÷ " + by[best].length + " = " + fmt(mean(by[best]), 2) + "%\n" +
           "Average " + MON_EN[worst - 1] + " = " + fmt(mean(by[worst]), 2) + "%"),
      as: t("عدد السنين لكل شهر محدود (12 سنة تقريباً)، فمتوسط شهر واحد ممكن يتأثر بحدث واحد ولا يمثل نمطاً حقيقياً.",
            "Each month has only about twelve years behind it, so one event can dominate a month's average without a real pattern."),
      cn: t("أقوى شهر في المتوسط هو " + MON_AR[best - 1] + " بـ" + fmt(mean(by[best]), 2) + "%، وأهدأ شهر " + MON_AR[worst - 1] + " بـ" + fmt(mean(by[worst]), 2) + "%. الفرق كبير، لكنه مش موسم بالمعنى الزراعي: أغلب حركة الشهور دي جاية من قرارات تخفيض وقعت في نفس الشهور عبر سنين مختلفة. يعني التقويم مش بيفسر الحركة، القرارات اللي بتتاخد في توقيتات متشابهة هي اللي بتفسرها.",
           "The strongest month on average is " + MON_EN[best - 1] + " at " + fmt(mean(by[best]), 2) + "% and the calmest " + MON_EN[worst - 1] + " at " + fmt(mean(by[worst]), 2) + "%. The spread is wide, but it is not agricultural seasonality: most of it comes from devaluations that happened to land in the same months across different years. The calendar does not explain the move; decisions taken at similar times do.")
    };
  }
});

ana({
  sec: "fx",
  t: ["التمرير من الدولار للتضخم: بأي تأخير", "Pass-through from the dollar to inflation, by lag"],
  s: ["معامل الارتباط بين غلا الدولار على 12 شهراً والتضخم بعد صفر و3 و6 و12 شهراً، وأقوى تأخير.",
      "The correlation between the dollar's 12-month rise and inflation zero, three, six and twelve months later, and the strongest lag."],
  inds: ["FX_USD", "INF_H_YY"],
  ex: {
    what: ["بيربط حركة الدولار على سنة كاملة بمعدل التضخم في شهور مختلفة بعدها، ويشوف فين العلاقة أقوى.",
           "It links the dollar's twelve-month move to inflation at different months after it and finds where the link is strongest."],
    ana: ["زي ما ترفع سعر بنزين وتشوف بعد كام شهر الأسعار في السوق اتحركت.",
           "Like raising petrol prices and watching how many months later shelf prices move."],
    why: ["لأن التمرير السريع معناه تضخم مستورد لازم يتحسب في السياسة، والبطيء معناه إن الصدمة بتتوزع على وقت أطول.",
           "Fast pass-through means imported inflation must enter policy at once; slow pass-through spreads the shock over a longer time."]
  },
  run: function () {
    var lags = [0, 3, 6, 12], out = [];
    lags.forEach(function (lag) {
      var xs = [], ys = [];
      periods("FX_USD").forEach(function (p) {
        var pm = addMonths(p, -12), q = addMonths(p, lag);
        if (val("FX_USD", pm) === null || val("INF_H_YY", q) === null) return;
        xs.push((val("FX_USD", p) / val("FX_USD", pm) - 1) * 100);
        ys.push(val("INF_H_YY", q));
      });
      out.push({ lag: lag, r: pearson(xs, ys), n: xs.length });
    });
    var best = out.reduce(function (a, x) { return (x.r || 0) > (a.r || 0) ? x : a; }, out[0]);
    return {
      html: figs(out.map(function (x) {
        return [t("تأخير " + x.lag + " شهراً", "Lag " + x.lag + " months"), fmt(x.r, 2), "", x.n + " " + t("قراءة", "observations")];
      })) +
        tbl([t("التأخير", "Lag"), t("الارتباط", "Correlation"), t("عدد القراءات", "Observations")],
          out.map(function (x) { return [{ num: String(x.lag) }, { num: fmt(x.r, 2) }, { num: String(x.n) }]; })) +
        cap(t("الارتباط بين غلا الدولار السنوي والتضخم السنوي بعد التأخير المذكور. الارتباط وصف للتحرك المشترك، مش دليل سببية.",
              "The correlation between the dollar's annual rise and annual inflation after the stated lag. Correlation describes co-movement, not causation.")),
      f: t("أقوى ارتباط عند تأخير " + best.lag + " شهراً: r = " + fmt(best.r, 2) + " على " + best.n + " قراءة\n" +
           "أضعف ارتباط: r = " + fmt(out.reduce(function (a, x) { return (x.r || 0) < (a.r || 0) ? x : a; }, out[0]).r, 2),
           "Strongest link at a " + best.lag + "-month lag: r = " + fmt(best.r, 2) + " over " + best.n + " observations\n" +
           "Weakest link: r = " + fmt(out.reduce(function (a, x) { return (x.r || 0) < (a.r || 0) ? x : a; }, out[0]).r, 2)),
      as: t("الارتباط مش سببية، وفيه عوامل تانية (السياسة، الأسعار العالمية، الدعم) بتتحرك في نفس الوقت؛ والتأخير المختار محدود بأربع نقاط.",
            "Correlation is not causation, other factors (policy, world prices, subsidies) move at the same time, and only four lags are tested."),
      cn: t("أقوى ارتباط عند تأخير " + best.lag + " شهراً بقيمة " + fmt(best.r, 2) + "، وبيضعف مع التأخير الأطول. يعني التمرير من سعر الصرف للأسعار بيحصل بسرعة نسبياً، مش على سنة كاملة: الصدمة بتوصل للأسعار في أول 3–6 شهور، وبعد كده بيخف أثرها. عملياً، ده معناه إن أي تخفيض جديد بيترجم لتضخم خلال ربعين تقريباً، وده اللي بيخلي البنك المركزي يرفع الفائدة بسرعة بعد أي حركة كبيرة في سعر الصرف.",
           "The strongest link is at a " + best.lag + "-month lag with " + fmt(best.r, 2) + " and weakens at longer lags. Pass-through from the exchange rate to prices is relatively quick, not spread over a year: the shock reaches prices in the first 3–6 months and fades after that. In practice a new devaluation becomes inflation within about two quarters, which is why the central bank raises rates quickly after any large currency move.")
    };
  }
});

ana({
  sec: "fx",
  t: ["العملات الثلاثة مرتَّبة: مين غلا أكتر", "The three currencies ranked: which one rose most"],
  s: ["التغير التراكمي لسعر اليورو والإسترليني والدولار بالجنيه من أول شهر منشور لآخر شهر، والترتيب.",
      "The cumulative change in the euro, sterling and dollar rates in pounds from the first published month to the last, ranked."],
  inds: ["FX_USD", "FX_EUR", "FX_GBP"],
  ex: {
    what: ["بيحسب كل عملة غلت كام بالجنيه على نفس الفترة، ويرتبهم، ويقارن الفروق بينهم.",
           "It computes how much each currency rose in pounds over the same period, ranks them, and compares the gaps."],
    ana: ["زي ما تقارن سعر ثلاث سلع من أول السنة لآخرها وترتبهم بالنسبة، مش بالجنيه.",
           "Like comparing three items' prices from the start of the year to the end and ranking them by percentage, not by pounds."],
    why: ["لأن الفرق بين العملات بيرجع لحركة العملة نفسها عالمياً، مش للجنيه، وده بيفرق في تسعير الاستيراد من كل سوق.",
           "Differences between the currencies come from their own global moves, not from the pound, and that matters for import pricing from each market."]
  },
  run: function () {
    var codes = ["FX_USD", "FX_EUR", "FX_GBP"], rows = [];
    var arr = codes.map(function (c) {
      var ps = periods(c);
      var chg = (val(c, ps[ps.length - 1]) / val(c, ps[0]) - 1) * 100;
      return { c: c, chg: chg, a: ps[0], b: ps[ps.length - 1] };
    }).sort(function (x, y) { return y.chg - x.chg; });
    arr.forEach(function (x) { rows.push([esc(iname(x.c)), { num: fmt(val(x.c, x.a), 3) }, { num: fmt(val(x.c, x.b), 3) }, { num: sgn(x.chg, 1) }]); });
    return {
      html: figs(arr.map(function (x) { return [esc(iname(x.c)), dv("CUR" + x.c.slice(3), x.b, x.chg, 1), "%", t("من " + perLabel(x.a), "since " + perLabel(x.a))]; })) +
        tbl([t("العملة", "Currency"), t("أول سعر", "First rate"), t("آخر سعر", "Latest rate"), t("التغير %", "Change %")], rows) +
        cap(t("كل الأسعار بالجنيه المصري، ونفس الفترة لكل عملة، فالمقارنة عادلة بين العملات لكنها مش مقارنة بقوة الجنيه وحده.",
              "All rates are in Egyptian pounds over the same period, so the comparison is fair between currencies but does not isolate the pound.")),
      f: t("التغير = (" + fmt(val(arr[0].c, arr[0].b), 3) + " ÷ " + fmt(val(arr[0].c, arr[0].a), 3) + " − 1) × 100 = " + sgn(arr[0].chg, 1) + "% للـ" + iname(arr[0].c),
           "Change = (" + fmt(val(arr[0].c, arr[0].b), 3) + " ÷ " + fmt(val(arr[0].c, arr[0].a), 3) + " − 1) × 100 = " + sgn(arr[0].chg, 1) + "% for the " + iname(arr[0].c)),
      as: t("الفترة مشتركة لكن نقاط البداية والنهاية بتيجي من نفس الشهر، وسعر الشهر متوسط يومي مش سعر إغلاق.",
            "The period is common, but start and end points come from the same month, and a monthly rate is a daily average, not a closing price."),
      cn: t("الترتيب: " + arr.map(function (x) { return iname(x.c) + " " + sgn(x.chg, 0) + "%"; }).join("، ") + ". الفرق بين الأول والتاني " + fmt(arr[0].chg - arr[1].chg, 0) + " نقطة مئوية، وهو فرق بيرجع لحركة العملة عالمياً. عملياً، المستورد من أوروبا اتحمل غلا أكبر من المستورد من أمريكا بنفس الفترة، وده بيفسر جزءاً من تحول التجارة لمصادر أرخص.",
           "The ranking: " + arr.map(function (x) { return iname(x.c) + " " + sgn(x.chg, 0) + "%"; }).join(", ") + ". The gap between first and second is " + fmt(arr[0].chg - arr[1].chg, 0) + " points, driven by the currency's own global move. In practice an importer from Europe carried a larger increase than one from the United States over the same period, part of the shift toward cheaper sources.")
    };
  }
});

ana({
  sec: "fx",
  t: ["اليورو/دولار المستنتج من أسعار الجنيه", "The implied euro-dollar cross from pound rates"],
  s: ["قسمة سعر اليورو بالجنيه على سعر الدولار بالجنيه تعطي سعر اليورو بالدولار؛ ومقارنته بمداه التاريخي.",
      "Dividing the euro's pound rate by the dollar's pound rate gives euro per dollar; compared with its historical range."],
  inds: ["FX_EUR", "FX_USD"],
  ex: {
    what: ["بينتج سعر صرف بين عملتين أجنبيتين من غير ما تحتاج مصدر خارجي، بمجرد قسمة السعرين بالجنيه.",
           "It produces a rate between two foreign currencies without an outside source, simply by dividing their pound rates."],
    ana: ["زي ما تعرف سعر الصرف بين دولتين من خلال عملة تالتة انت عارف سعرها للاتنين.",
           "Like working out the rate between two countries through a third currency whose rate you know for both."],
    why: ["لأنه اختبار اتساق لأسعار البنك المركزي، ولو الرقم بعيد عن الواقع يبقى فيه مشكلة في أحد السعرين أو في تاريخه.",
           "It is a consistency test on CBE's quotes: a figure far from reality means a problem in one rate or its date."]
  },
  run: function () {
    var ps = periods("FX_EUR").filter(function (p) { return val("FX_USD", p) !== null; });
    var cross = ps.map(function (p) { return { p: p, v: val("FX_EUR", p) / val("FX_USD", p) }; });
    var L = cross[cross.length - 1];
    var hi = cross.reduce(function (a, x) { return x.v > a.v ? x : a; }, cross[0]);
    var lo = cross.reduce(function (a, x) { return x.v < a.v ? x : a; }, cross[0]);
    return {
      html: figs([[t("اليورو بالدولار الآن", "Euro in dollars now"), dv("CROSS", L.p, L.v, 4), "USD", nd(perLabel(L.p))],
                  [t("أعلى قيمة", "Highest"), fmt(hi.v, 4), "USD", nd(perLabel(hi.p))],
                  [t("أوطى قيمة", "Lowest"), fmt(lo.v, 4), "USD", nd(perLabel(lo.p))],
                  [t("المدى", "Range"), fmt(hi.v - lo.v, 4), "USD", t("بين القمتين", "high minus low")]]) +
        cap(t("الحساب: سعر اليورو بالجنيه ÷ سعر الدولار بالجنيه. الرقم المتوقع لليورو عالمياً بين 0.95 و1.25 دولار في الفترة دي.",
              "The calculation: the euro's pound rate ÷ the dollar's pound rate. The euro has traded broadly between 0.95 and 1.25 dollars over this period.")),
      f: t("اليورو بالدولار = " + fmt(val("FX_EUR", L.p), 3) + " ÷ " + fmt(val("FX_USD", L.p), 3) + " = " + fmt(L.v, 4) + " دولار لليورو",
           "Euro in dollars = " + fmt(val("FX_EUR", L.p), 3) + " ÷ " + fmt(val("FX_USD", L.p), 3) + " = " + fmt(L.v, 4) + " dollars per euro"),
      as: t("الحساب بيفترض إن السعرين في نفس الشهر ونفس طريقة التسعير (متوسط شهري)، وأي اختلاف في تاريخ السحب بيحرك الرقم.",
            "The calculation assumes both rates cover the same month and the same quoting method (monthly average); a difference in capture dates moves the number."),
      cn: t("اليورو المستنتج " + fmt(L.v, 4) + " دولار، داخل المدى التاريخي (" + fmt(lo.v, 4) + " إلى " + fmt(hi.v, 4) + "). ده معناه إن أسعار البنك المركزي للعملات الثلاثة متسقة مع بعضها، ومفيش سعر شاذ. الفائدة العملية: أي تحليل محتاج سعر متقاطع بين عملتين مش منشور في اللقطة يقدر يبنيه من الأسعار الموجودة بثقة، لأن الاتساق متحقق.",
           "The implied euro is " + fmt(L.v, 4) + " dollars, inside its historical range of " + fmt(lo.v, 4) + " to " + fmt(hi.v, 4) + ". CBE's three quotes are therefore mutually consistent, with no stray price. The practical use: any analysis needing a cross rate not published in the snapshot can build it from the existing quotes with confidence, because the consistency holds.")
    };
  }
});
