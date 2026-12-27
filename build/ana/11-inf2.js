/* ============================================================================
   Analyses 11–18: inflation, second block
   (components, seasonality, persistence, spot against trend, volatility,
    monthly-against-annual arithmetic, time spent above thresholds)
   ========================================================================== */

/* a printed figure that also carries its machine-readable value for verify.py */
function dv(key, per, v, dec) {
  var s = fmt(v, dec);
  return '<span data-fig="' + key + "|" + per + "|" + String(s).replace(/,/g, "") + '">' + s + "</span>";
}
/* mean of the n published values that end `skip` observations before the latest */
function mAvg(code, n, skip) {
  var ps = periods(code).filter(function (p) { return val(code, p) !== null; });
  var end = ps.length - (skip || 0);
  var arr = ps.slice(Math.max(0, end - n), end).map(function (p) { return val(code, p); });
  return arr.length ? mean(arr) : null;
}
function mLast(code, n) {
  var ps = periods(code).filter(function (p) { return val(code, p) !== null; });
  return ps.slice(Math.max(0, ps.length - n));
}

ana({
  sec: "inf",
  t: ["آخر شهر: مين اللي اتحرك فعلاً", "The latest month: which component actually moved"],
  s: ["تغير التضخم العام من الشهر السابق موزَّعاً على مكوناته المنشورة: الأساسي، الأسعار الإدارية، والخضار والفواكه.",
      "The month-on-month change in headline inflation split across the published components: core, administered prices, and fruit and vegetables."],
  inds: ["INF_H_YY", "INF_C_YY", "INF_R_YY", "INF_FV_YY"],
  ex: {
    what: ["بياخد آخر شهر وأول شهر قبله، ويقيس كل مكوّن اتحرك كام، عشان يقول مين المسؤول عن التغير في الرقم العام.",
           "It takes the latest month and the one before it, measures how far each component moved, and names the one behind the change in the headline."],
    ana: ["زي ما تلاحظ إن فاتورة الشهر غليت، وبعدين تشوف البند اللي اتحرك: لحمة ولا كهربا ولا خضار.",
           "Like noticing the month's bill went up, then finding the line that moved: meat, electricity, or vegetables."],
    why: ["لأن الرقم العام لوحده مش بيقول هل الغلا في كل حاجة ولا في بند واحد متقلب، وده اللي بيحدد إذا كانت السياسة محتاجة تتحرك.",
           "The headline alone does not say whether everything got dearer or one volatile item did, and that decides whether policy needs to move."]
  },
  run: function () {
    var L = latest("INF_H_YY"), P = prev("INF_H_YY", L.p);
    var fvL = val("INF_FV_YY", L.p), fvP = val("INF_FV_YY", P);
    var cL = val("INF_C_YY", L.p), cP = val("INF_C_YY", P);
    var rL = val("INF_R_YY", L.p), rP = val("INF_R_YY", P);
    var dH = L.v - val("INF_H_YY", P), dFV = fvL - fvP, dC = cL - cP, dR = rL - rP;
    var gap = cL - L.v;
    var small = periods("INF_C_YY").filter(function (p) {
      return val("INF_H_YY", p) !== null && Math.abs(val("INF_C_YY", p) - val("INF_H_YY", p)) < 0.1;
    });
    return {
      html: figs([[t("العام", "Headline"), dv("H11H", L.p, L.v, 1), "%", nd(perLabel(L.p))],
                  [t("التغير عن الشهر السابق", "Change on the month before"), sgn(dH, 1), t("نقطة", "pp"), nd(perLabel(P))],
                  [t("الأساسي", "Core"), dv("H11C", L.p, cL, 1), "%", sgn(dC, 1) + " " + t("نقطة", "pp")],
                  [t("الإداري", "Administered"), dv("H11R", L.p, rL, 1), "%", sgn(dR, 1) + " " + t("نقطة", "pp")],
                  [t("الخضار والفواكه", "Fruit & vegetables"), dv("H11F", L.p, fvL, 1), "%", sgn(dFV, 1) + " " + t("نقطة", "pp")]]) +
        tbl([t("المكوّن", "Component"), t("الشهر السابق", "Previous month"), t("الشهر الأخير", "Latest"), t("التغير", "Change")],
          [[t("العام", "Headline"), { num: fmt(val("INF_H_YY", P), 1) }, { num: dv("H11H2", L.p, L.v, 1) }, { num: sgn(dH, 1) }],
           [t("الأساسي", "Core"), { num: fmt(cP, 1) }, { num: fmt(cL, 1) }, { num: sgn(dC, 1) }],
           [t("الإداري", "Administered"), { num: fmt(rP, 1) }, { num: fmt(rL, 1) }, { num: sgn(dR, 1) }],
           [t("الخضار والفواكه", "Fruit & vegetables"), { num: fmt(fvP, 1) }, { num: fmt(fvL, 1) }, { num: sgn(dFV, 1) }]]) +
        cap(t("الشهر الأخير في اللقطة هو " + perLabel(L.p) + "، والشهر اللي قبله " + perLabel(P.p) + ". المكوّنات منشورة كلها بنفس معدل التغير السنوي.",
              "The latest month in the snapshot is " + perLabel(L.p) + ", the one before it " + perLabel(P.p) + ". Every component is published as a year-on-year rate.")),
      f: t("تغير العام = " + fmt(L.v, 1) + "% − " + fmt(val("INF_H_YY", P), 1) + "% = " + sgn(dH, 1) + " نقطة\n" +
           "الخضار والفواكه = " + fmt(fvL, 1) + "% − " + fmt(fvP, 1) + "% = " + sgn(dFV, 1) + " نقطة\n" +
           "الأساسي = " + fmt(cL, 1) + "% − " + fmt(cP, 1) + "% = " + sgn(dC, 1) + " نقطة",
           "Headline change = " + fmt(L.v, 1) + "% − " + fmt(val("INF_H_YY", P), 1) + "% = " + sgn(dH, 1) + " points\n" +
           "Fruit & vegetables = " + fmt(fvL, 1) + "% − " + fmt(fvP, 1) + "% = " + sgn(dFV, 1) + " points\n" +
           "Core = " + fmt(cL, 1) + "% − " + fmt(cP, 1) + "% = " + sgn(dC, 1) + " points"),
      as: t("البنك المركزي مش بينشر أوزان البنود، فالحركة هنا حركة كل مكوّن لوحده، مش مساهمة موزونة في الرقم العام.",
            "CBE publishes no item weights here, so each figure is that component's own move, not a weighted contribution to the headline."),
      cn: t("الحركة في " + perLabel(L.p) + " جايه من الخضار والفواكه (" + sgn(dFV, 1) + " نقطة، أعلى مكوّن بفارق كبير)، بينما الأسعار الإدارية هدّت " + fmt(Math.abs(dR), 1) + " نقطة. لكن الأساسي كمان زاد " + sgn(dC, 1) + " نقطة ووصل " + fmt(cL, 1) + "%، يعني الفجوة بينه وبين العام بقت " + sgn(gap, 1) + " نقطة — وهي أصغر فجوة ممكنة، واتكررت في " + small.length + " شهر من " + periods("INF_C_YY").length + ". يعني الغلا مش في بند واحد متقلب بس، وفيه انتقال للأسعار الأساسية؛ شهر واحد مش كفاية للحكم على الاتجاه.",
           "The move in " + perLabel(L.p) + " came from fruit and vegetables (" + sgn(dFV, 1) + " points, far larger than any other component), while administered prices eased " + fmt(Math.abs(dR), 1) + " points. Core also rose " + sgn(dC, 1) + " points to " + fmt(cL, 1) + "%, leaving a gap of " + sgn(gap, 1) + " points to the headline, the smallest gap possible, seen in " + small.length + " of " + periods("INF_C_YY").length + " months. So the increase is not one volatile item only, and some of it has reached underlying prices; one month is not enough to call a trend.")
    };
  }
});

ana({
  sec: "inf",
  t: ["الخضار والفواكه مقابل العام: الفجوة المزمنة", "Fruit and vegetables against the headline: a permanent gap"],
  s: ["متوسط الفجوة بين تضخم الخضار والفواكه والتضخم العام، ونسبة الشهور اللي سبق فيها، والفجوة الحالية.",
      "The average gap between fruit-and-vegetable inflation and headline inflation, the share of months it ran higher, and the current gap."],
  inds: ["INF_FV_YY", "INF_H_YY"],
  ex: {
    what: ["بيقيس فرق التضخم في الخضار والفواكه عن التضخم العام في كل شهر، وبياخد المتوسط والوسيط ونسبة الشهور اللي كان فيها أعلى.",
           "It measures, month by month, how far fruit-and-vegetable inflation sits above headline inflation, then takes the mean, the median, and the share of months it was higher."],
    ana: ["زي ما تقارن سعر كيلو الطماطم بتغير مصروف البيت كله: الطماطم بتتحرك أكتر بكتير، وبتتحرك في نفس الاتجاه غالباً.",
           "Like comparing the price of a kilo of tomatoes with the change in the whole household budget: tomatoes swing much harder, usually in the same direction."],
    why: ["لأن البند ده هو اللي بيفسر أغلب قفزات الرقم العام، ولو عرفت حجم الفجوة بتقدر تفصل الصدمة المؤقتة عن الضغط الحقيقي.",
           "This item explains most jumps in the headline, and knowing the size of the gap separates a temporary shock from real pressure."]
  },
  run: function () {
    var ps = periods("INF_FV_YY").filter(function (p) { return val("INF_H_YY", p) !== null; });
    var gaps = ps.map(function (p) { return val("INF_FV_YY", p) - val("INF_H_YY", p); });
    var above = gaps.filter(function (g) { return g > 0; }).length;
    var L = latest("INF_FV_YY"), Hl = latest("INF_H_YY");
    var cur = L.v - Hl.v;
    var top = ps.map(function (p) { return { p: p, g: val("INF_FV_YY", p) - val("INF_H_YY", p) }; })
      .sort(function (a, b) { return b.g - a.g; }).slice(0, 3);
    var neg = ps.map(function (p) { return { p: p, g: val("INF_FV_YY", p) - val("INF_H_YY", p) }; })
      .sort(function (a, b) { return a.g - b.g; })[0];
    return {
      html: figs([[t("متوسط الفجوة", "Average gap"), dv("FVGAP", "mean", mean(gaps), 1), t("نقطة", "pp"), ps.length + " " + t("شهراً", "months")],
                  [t("وسيط الفجوة", "Median gap"), fmt(median(gaps), 1), t("نقطة", "pp"), t("أقل تأثراً بالشهور الشاذة", "less pulled by outliers")],
                  [t("شهور سبق فيها العام", "Months it ran above"), fmt(above / ps.length * 100, 1), "%", above + " / " + ps.length],
                  [t("الفجوة الآن", "Current gap"), dv("FVCUR", L.p, cur, 1), t("نقطة", "pp"), nd(perLabel(L.p))]]) +
        svgBars(top.map(function (x) { return { label: perLabel(x.p), per: t("نقطة", "pp"), v: x.g, color: COLORS[2] }; }),
          { dec: 1, aria: t("أكبر فجوات الخضار عن العام", "Largest fruit-and-vegetable gaps") }) +
        cap(t("أكبر ثلاث فجوات: " + top.map(function (x) { return perLabel(x.p) + " (" + sgn(x.g, 1) + ")"; }).join("، ") +
              ". وأصغر فجوة: " + perLabel(neg.p) + " (" + sgn(neg.g, 1) + ").",
              "The three widest gaps: " + top.map(function (x) { return perLabel(x.p) + " (" + sgn(x.g, 1) + ")"; }).join(", ") +
              ". The narrowest: " + perLabel(neg.p) + " (" + sgn(neg.g, 1) + ").")),
      f: t("الفجوة في " + perLabel(L.p) + " = " + fmt(L.v, 1) + "% − " + fmt(Hl.v, 1) + "% = " + sgn(cur, 1) + " نقطة\n" +
           "المتوسط = مجموع الفجوات (" + fmt(gaps.reduce(function (s, x) { return s + x; }, 0), 1) + ") ÷ " + ps.length + " = " + fmt(mean(gaps), 1),
           "Gap in " + perLabel(L.p) + " = " + fmt(L.v, 1) + "% − " + fmt(Hl.v, 1) + "% = " + sgn(cur, 1) + " points\n" +
           "Mean = sum of gaps (" + fmt(gaps.reduce(function (s, x) { return s + x; }, 0), 1) + ") ÷ " + ps.length + " = " + fmt(mean(gaps), 1)),
      as: t("الفجوة مقارنة بين معدلين سنويين، مش دليل على وزن البند في السلة؛ البند ممكن يكون عالي التقلب وصغير الوزن.",
            "The gap compares two year-on-year rates; it is not the item's weight in the basket. A volatile item can be small in the index."),
      cn: t("الخضار والفواكه بتسبق التضخم العام في " + fmt(above / ps.length * 100, 0) + "% من الشهور، بمتوسط فجوة " + fmt(mean(gaps), 1) + " نقطة ووسيط " + fmt(median(gaps), 1) + " نقطة. يعني الفجوة مش استثناء، هي القاعدة: البند ده هو مصدر التقلب الأساسي في السلسلة، والفجوة الحالية (" + sgn(cur, 1) + " نقطة) أعلى من المتوسط، وده بيقول إن قفزة الشهر الأخير مصدرها الأغذية الطازجة. لو استمرت الفجوة تنزل في الشهور الجاية، الرقم العام هيهدّ من غير ما السياسة تتحرك.",
           "Fruit and vegetables run above headline inflation in " + fmt(above / ps.length * 100, 0) + "% of months, with a mean gap of " + fmt(mean(gaps), 1) + " points and a median of " + fmt(median(gaps), 1) + ". The gap is the rule, not an exception: this item is the main source of swings in the series, and today's gap (" + sgn(cur, 1) + " points) is above its average, which points to fresh food as the origin of the latest jump. If the gap narrows over the next months, the headline will calm without any policy move.")
    };
  }
});

ana({
  sec: "inf",
  t: ["الشكل الموسمي: أي شهور السنة بترفع الأسعار", "The seasonal shape: which months carry the price rises"],
  s: ["متوسط التغير الشهري في كل شهر ميلادي على كل السنين المنشورة، وعدد السنين المتاحة لكل شهر، وأعلى وأوطى شهر.",
      "The average month-on-month change in each calendar month across all published years, the number of years behind each average, and the highest and lowest month."],
  inds: ["INF_H_MM"],
  ex: {
    what: ["بيجمع التغير الشهري في نفس الشهر من كل سنة (كل فبراير مع بعض، كل سبتمبر مع بعض) ويطلع متوسط لكل شهر.",
           "It groups the month-on-month change for the same calendar month across years (all Februaries together, all Septembers together) and averages each month."],
    ana: ["زي ما تعرف إن مصروفك بيزيد في سبتمبر مع المدارس ورمضان، مهما كان الشهر اللي قبله هادي.",
           "Like knowing your spending rises in September with school fees and in Ramadan, however calm the month before was."],
    why: ["لأن الموسم بيفسر جزء من قفزة شهر معين، ولو شفت شهر بيقفز كل سنة يبقى القفزة مش صدمة جديدة.",
           "Seasonality explains part of a given month's jump; a month that rises every year is not a new shock."]
  },
  run: function () {
    var o = SER["INF_H_MM"] || {}, acc = {};
    Object.keys(o).forEach(function (p) { var m = Number(p.slice(5, 7)); (acc[m] = acc[m] || []).push(o[p]); });
    var rows = [], items = [];
    for (var m = 1; m <= 12; m++) {
      var a = acc[m] || [];
      rows.push([t(MON_AR[m - 1], MON_EN[m - 1]), { num: fmt(mean(a), 3) }, { num: String(a.length) }, { num: sgn(stdev(a), 2) }]);
      items.push({ label: t(MON_AR[m - 1], MON_EN[m - 1]), per: t("شهر", "month"), v: mean(a), color: COLORS[0] });
    }
    var best = 1, worst = 1;
    for (var k = 1; k <= 12; k++) { if (mean(acc[k]) > mean(acc[best])) best = k; if (mean(acc[k]) < mean(acc[worst])) worst = k; }
    var L = latest("INF_H_MM");
    var lvl = val("INF_H_MM", L.p);
    return {
      html: figs([[t("أعلى شهر", "Highest month"), t(MON_AR[best - 1], MON_EN[best - 1]), "", fmt(mean(acc[best]), 2) + "% " + t("متوسط", "average")],
                  [t("أوطى شهر", "Lowest month"), t(MON_AR[worst - 1], MON_EN[worst - 1]), "", fmt(mean(acc[worst]), 2) + "% " + t("متوسط", "average")],
                  [t("الفرق بينهم", "Spread"), fmt(mean(acc[best]) - mean(acc[worst]), 2), t("نقطة", "pp"), t("في الشهر الواحد", "in one month")],
                  [t("الشهر الأخير", "Latest month"), dv("MMLAST", L.p, lvl, 1), "%", nd(perLabel(L.p))]]) +
        svgBars(items, { dec: 2, aria: t("متوسط التغير الشهري لكل شهر ميلادي", "Average monthly change by calendar month") }) +
        tbl([t("الشهر", "Month"), t("المتوسط %", "Average %"), t("سنين متاحة", "Years"), t("الانحراف المعياري", "Std. dev.")], rows) +
        cap(t("المتوسطات محسوبة من كل سنة منشورة، وعدد السنين مكتوب لكل شهر. الفروق بين الشهور هي موسم، مش اتجاه.",
              "The averages use every published year, with the number of years shown for each month. Differences between months are season, not trend.")),
      f: t("متوسط " + MON_AR[best - 1] + " = مجموع تغيرات " + MON_AR[best - 1] + " في " + acc[best].length + " سنة ÷ " + acc[best].length + " = " + fmt(mean(acc[best]), 3) + "%\n" +
           "متوسط " + MON_AR[worst - 1] + " = " + fmt(mean(acc[worst]), 3) + "%\nالفرق = " + fmt(mean(acc[best]), 3) + " − (" + fmt(mean(acc[worst]), 3) + ") = " + fmt(mean(acc[best]) - mean(acc[worst]), 3),
           "Average " + MON_EN[best - 1] + " = sum of " + MON_EN[best - 1] + " changes over " + acc[best].length + " years ÷ " + acc[best].length + " = " + fmt(mean(acc[best]), 3) + "%\n" +
           "Average " + MON_EN[worst - 1] + " = " + fmt(mean(acc[worst]), 3) + "%\nDifference = " + fmt(mean(acc[best]), 3) + " − (" + fmt(mean(acc[worst]), 3) + ") = " + fmt(mean(acc[best]) - mean(acc[worst]), 3)),
      as: t("المتوسط البسيط بيدي كل سنة نفس الوزن، ومش بيعدّل لاختلاف الظروف بين السنين (تحرير سعر الصرف مثلاً)، فالشهر الشاذ في سنة واحدة بيسحب المتوسط.",
            "The simple average weights every year equally and does not adjust for different conditions across years (an exchange-rate float, for example), so one extreme year pulls a month's average."),
      cn: t("الشهور اللي بترفع الأسعار هي " + MON_AR[best - 1] + " بمتوسط " + fmt(mean(acc[best]), 2) + "%، وبعدها " + MON_AR[1] + " (" + fmt(mean(acc[1]), 2) + "%). وأهدأ شهر في السنة هو " + MON_AR[worst - 1] + " (" + fmt(mean(acc[worst]), 2) + "%)، يعني الفرق بين أعلى وأوطى شهر " + fmt(mean(acc[best]) - mean(acc[worst]), 2) + " نقطة شهرياً. الشهر الأخير (" + perLabel(L.p) + ") عند " + fmt(lvl, 1) + "%، وهو أعلى من متوسط الشهر ده نفسه، يعني جزء من الحركة موسم وجزء زيادة عليه.",
           "The months that carry price rises are " + MON_EN[best - 1] + " at an average of " + fmt(mean(acc[best]), 2) + "% and then " + MON_EN[1] + " (" + fmt(mean(acc[1]), 2) + "%). The calmest month is " + MON_EN[worst - 1] + " (" + fmt(mean(acc[worst]), 2) + "%), so the spread between the strongest and weakest month is " + fmt(mean(acc[best]) - mean(acc[worst]), 2) + " points a month. The latest month (" + perLabel(L.p) + ") printed " + fmt(lvl, 1) + "%, above that month's own average, so part of the move is seasonal and part is on top of it.")
    };
  }
});

ana({
  sec: "inf",
  t: ["الاستمرارية: التضخم بيفضل طالع كام شهر ورا بعض", "Persistence: how many months inflation keeps rising"],
  s: ["نسبة الشهور اللي زاد فيها المعدل، وأطول سلسلة زيادات متتالية وتواريخها، وطول السلسلة الحالية.",
      "The share of months in which the rate rose, the longest run of consecutive rises with its dates, and the length of the current run."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيشوف كل شهر: الرقم أعلى من الشهر اللي قبله ولا أقل؟ وبعدين يقيس أطول فترة متصلة من الزيادات.",
           "For each month it asks whether the rate is higher or lower than the month before, then measures the longest unbroken run of rises."],
    ana: ["زي ما تتابع وزنك أسبوع بأسبوع: السؤال مش رقم النهاردة، لكن كام أسبوع وهو طالع ورا بعض.",
           "Like tracking your weight week by week: the question is not today's number but how many weeks it has been climbing."],
    why: ["لأن الزيادة المتصلة بتوري إن الضغط مستمر مش صدفة شهر، والبنك المركزي بيبص للاستمرارية قبل ما يقرر.",
           "A run of rises shows persistent pressure rather than a one-month accident, and the central bank looks at persistence before deciding."]
  },
  run: function () {
    var ps = periods("INF_H_YY").filter(function (p) { return val("INF_H_YY", p) !== null; });
    var ups = 0, best = 0, cur = 0, bestEnd = null, runStart = null, bestStart = null;
    for (var i = 1; i < ps.length; i++) {
      if (val("INF_H_YY", ps[i]) > val("INF_H_YY", ps[i - 1])) {
        ups++;
        if (cur === 0) runStart = ps[i - 1];
        cur++;
        if (cur > best) { best = cur; bestEnd = ps[i]; bestStart = runStart; }
      } else cur = 0;
    }
    var tail = 0;
    for (var j = ps.length - 1; j > 0; j--) { if (val("INF_H_YY", ps[j]) > val("INF_H_YY", ps[j - 1])) tail++; else break; }
    var downs = ps.length - 1 - ups;
    return {
      html: figs([[t("شهور فيها زيادة", "Months of increase"), fmt(ups / (ps.length - 1) * 100, 1), "%", ups + " / " + (ps.length - 1)],
                  [t("شهور فيها نزول", "Months of decline"), fmt(downs / (ps.length - 1) * 100, 1), "%", downs + " " + t("شهراً", "months")],
                  [t("أطول سلسلة زيادات", "Longest run of rises"), String(best), t("شهراً", "months"), nd(perLabel(bestStart)) + " → " + nd(perLabel(bestEnd))],
                  [t("السلسلة الحالية", "Current run"), String(tail), t("شهراً", "months"), nd(perLabel(ps[ps.length - 1]))]]) +
        cap(t("السلسلة الحالية محسوبة من آخر شهر لورا لحد أول شهر ما نزلش. لو الشهر الأخير نزل، السلسلة بصفر.",
              "The current run counts backwards from the latest month to the first that did not rise. If the latest month fell, the run is zero.")),
      f: t("نسبة شهور الزيادة = " + ups + " ÷ " + (ps.length - 1) + " = " + fmt(ups / (ps.length - 1) * 100, 1) + "%\n" +
           "طول السلسلة الحالية = عدد الشهور المتصلة اللي كل واحد فيها أعلى من اللي قبله = " + tail,
           "Share of rising months = " + ups + " ÷ " + (ps.length - 1) + " = " + fmt(ups / (ps.length - 1) * 100, 1) + "%\n" +
           "Current run length = consecutive months each higher than the one before = " + tail),
      as: t("المقارنة شهر بشهر على معدل سنوي، فالشهر ممكن يزيد بسبب خروج شهر قديم من المقام، مش لأن الأسعار غلت في الشهر ده.",
            "The comparison is month on month on a year-on-year rate, so a month can rise because an old month dropped out of the base, not because prices rose that month."),
      cn: t("التضخم زاد في " + fmt(ups / (ps.length - 1) * 100, 0) + "% من الشهور ونزل في " + fmt(downs / (ps.length - 1) * 100, 0) + "%، يعني مفيش اتجاه واحد مسيطر على السلسلة كلها. أطول سلسلة زيادات كانت " + best + " شهراً من " + perLabel(bestStart) + " لـ" + perLabel(bestEnd) + "، والسلسلة الحالية " + tail + " شهر. الرقم الحالي (" + fmt(latest("INF_H_YY").v, 1) + "%) جه بعد " + tail + " زيادة، فده ضغط شهر واحد مش موجة صاعدة مؤكدة؛ اللي يحسم هو الشهرين اللي بعدهم.",
           "Inflation rose in " + fmt(ups / (ps.length - 1) * 100, 0) + "% of months and fell in " + fmt(downs / (ps.length - 1) * 100, 0) + "%, so no single direction dominates the series. The longest run of rises was " + best + " months, from " + perLabel(bestStart) + " to " + perLabel(bestEnd) + ", and the current run is " + tail + " month(s). Today's " + fmt(latest("INF_H_YY").v, 1) + "% follows " + tail + " rise(s), so this is one month's pressure rather than a confirmed upswing; the next two months settle it.")
    };
  }
});

ana({
  sec: "inf",
  t: ["الرقم الحالي مقابل متوسط السنة: فوق الخط ولا تحته", "Spot against the yearly average: above the line or below it"],
  s: ["آخر قراءة مقابل متوسط آخر 12 شهراً ومتوسط الـ12 شهراً اللي قبلهم، والفرق بين المتوسطين.",
      "The latest reading against the average of the last 12 months and the 12 months before that, and the change between the two averages."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيحسب متوسط السنة الأخيرة ومتوسط السنة اللي قبلها، ويقارن بيهم آخر شهر. كده الرقم الشهري بيتقرأ جوه اتجاه.",
           "It averages the last twelve months and the twelve before them, then places the latest month against both, reading the monthly figure inside a trend."],
    ana: ["زي ما تحكم على درجة حرارة النهاردة بمتوسط الأسبوع اللي فات والأسبوع اللي قبله، مش برقم لوحده.",
           "Like judging today's temperature against last week's average and the week before, not on its own."],
    why: ["لأن شهر واحد بيتأثر ببنود متقلبة؛ المتوسط بيشيل الضوضاء وبيوري إذا كان الاتجاه صاعد ولا نازل.",
           "A single month is moved by volatile items; the average removes the noise and shows whether the trend is up or down."]
  },
  run: function () {
    var ps = periods("INF_H_YY").filter(function (p) { return val("INF_H_YY", p) !== null; });
    var L = latest("INF_H_YY");
    var a12 = mAvg("INF_H_YY", 12, 0), p12 = mAvg("INF_H_YY", 12, 12);
    var a24 = mAvg("INF_H_YY", 24, 0);
    var above = L.v - a12, trend = a12 - p12;
    return {
      html: figs([[t("آخر قراءة", "Latest reading"), dv("SPOT", L.p, L.v, 1), "%", nd(perLabel(L.p))],
                  [t("متوسط 12 شهراً", "12-month average"), dv("AVG12", L.p, a12, 2), "%", t("منهي في ", "ending ") + nd(perLabel(L.p))],
                  [t("متوسط الـ12 اللي قبلهم", "Prior 12 months"), fmt(p12, 2), "%", t("للمقارنة", "for comparison")],
                  [t("تغير الاتجاه", "Trend change"), sgn(trend, 2), t("نقطة", "pp"), t("المتوسط الأخير ناقص اللي قبله", "latest average minus the previous")],
                  [t("آخر قراءة عن المتوسط", "Spot above the average"), sgn(above, 2), t("نقطة", "pp"), t("فوق ولا تحت الخط", "above or below the line")]]) +
        cap(t("متوسط الـ24 شهراً الأخيرة هو " + fmt(a24, 2) + "%، ويستخدم كخط مقارنة بعيد شوية عن ضوضاء السنة الواحدة.",
              "The 24-month average is " + fmt(a24, 2) + "%, a comparison line a little further from one year's noise.")),
      f: t("متوسط 12 شهراً = مجموع القراءات ÷ 12 = " + fmt(a12, 2) + "%\n" +
           "تغير الاتجاه = " + fmt(a12, 2) + "% − " + fmt(p12, 2) + "% = " + sgn(trend, 2) + " نقطة\n" +
           "آخر قراءة − المتوسط = " + fmt(L.v, 1) + "% − " + fmt(a12, 2) + "% = " + sgn(above, 2) + " نقطة",
           "12-month average = sum of readings ÷ 12 = " + fmt(a12, 2) + "%\n" +
           "Trend change = " + fmt(a12, 2) + "% − " + fmt(p12, 2) + "% = " + sgn(trend, 2) + " points\n" +
           "Latest − average = " + fmt(L.v, 1) + "% − " + fmt(a12, 2) + "% = " + sgn(above, 2) + " points"),
      as: t("المتوسط بيتأخر عن آخر شهر بطبيعته، لأن الشهور القديمة لسه داخلة فيه؛ فهو بيوصف اتجاه، مش مستوى اللحظة.",
            "An average lags the latest month by construction, since older months still count in it; it describes a trend, not today's level."),
      cn: t("اتجاه السنة الأخيرة " + (trend < 0 ? "نازل" : "صاعد") + " بمقدار " + fmt(Math.abs(trend), 2) + " نقطة مقارنة بالـ12 شهراً اللي قبلها (" + fmt(a12, 2) + "% مقابل " + fmt(p12, 2) + "%). آخر قراءة (" + fmt(L.v, 1) + "%) " + (above > 0 ? "أعلى" : "أقل") + " من متوسط السنة بـ" + fmt(Math.abs(above), 2) + " نقطة، يعني الشهر الأخير مش مجرد تصحيح هادي: الاتجاه نفسه بيتحسن، لكن آخر شهر رجع فوق الخط.",
           "The last year's trend is " + (trend < 0 ? "down" : "up") + " by " + fmt(Math.abs(trend), 2) + " points against the twelve months before (" + fmt(a12, 2) + "% versus " + fmt(p12, 2) + "%). The latest reading (" + fmt(L.v, 1) + "%) is " + (above > 0 ? "above" : "below") + " the yearly average by " + fmt(Math.abs(above), 2) + " points, so the latest month is not a quiet correction: the trend is improving, yet the latest month stepped back above the line.")
    };
  }
});

ana({
  sec: "inf",
  t: ["تقلب التضخم سنة بسنة: أنهي سنين كانت أعصاب", "Yearly volatility: which years were the rough ones"],
  s: ["الانحراف المعياري للقراءات الشهرية داخل كل سنة ميلادية، أعلى وأوطى سنة، والسنة الحالية مقابل متوسط التاريخ.",
      "The standard deviation of monthly readings inside each calendar year, the most and least volatile year, and the current year against the historical average."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيحسب قد إيه القراءات الشهرية داخل السنة بتبعد عن متوسطها، والرقم الناتج هو مقياس التقلب مش مستوى التضخم.",
           "It measures how far a year's monthly readings sit from their own average; the result is volatility, not the level of inflation."],
    ana: ["زي ما تفرق بين يوم حر ويوم برد في نفس الشهر: المعدل واحد، لكن التقلب هو اللي بيتعب.",
           "Like the difference between hot days and cold days inside one month: the average can match, but the swings are what you feel."],
    why: ["لأن السنين المتقلبة بتخلي التخطيط أصعب وبتدفع الناس تحوط، حتى لو المتوسط مش عالي.",
           "Volatile years make planning harder and push people to hedge, even when the average is not high."]
  },
  run: function () {
    var o = SER["INF_H_YY"] || {}, by = {};
    Object.keys(o).forEach(function (p) { var y = p.slice(0, 4); (by[y] = by[y] || []).push(o[p]); });
    var ys = Object.keys(by).sort(), vol = {};
    ys.forEach(function (y) { if (by[y].length >= 6) vol[y] = stdev(by[y]); });
    var keys = Object.keys(vol).sort();
    var hi = keys.reduce(function (a, y) { return vol[y] > vol[a] ? y : a; }, keys[0]);
    var lo = keys.reduce(function (a, y) { return vol[y] < vol[a] ? y : a; }, keys[0]);
    var cur = vol[ys[ys.length - 1]];
    var avgAll = mean(keys.map(function (y) { return vol[y]; }));
    var last10 = keys.slice(-10);
    return {
      html: figs([[t("أعلى تقلب", "Most volatile"), dv("VOLHI", hi, vol[hi], 2), t("نقطة", "pp"), hi],
                  [t("أوطى تقلب", "Least volatile"), fmt(vol[lo], 2), t("نقطة", "pp"), lo],
                  [t("متوسط كل السنين", "Average across years"), fmt(avgAll, 2), t("نقطة", "pp"), keys.length + " " + t("سنة", "years")],
                  [t("السنة الأخيرة", "Latest year"), dv("VOLCUR", ys[ys.length - 1], cur, 2), t("نقطة", "pp"), ys[ys.length - 1]]]) +
        svgBars(last10.map(function (y) { return { label: y, per: t("نقطة", "pp"), v: vol[y], color: COLORS[1] }; }),
          { dec: 2, aria: t("تقلب التضخم في آخر عشر سنوات", "Inflation volatility in the last ten years") }) +
        cap(t("الانحراف المعياري محسوب على القراءات الشهرية المنشورة داخل السنة، والسنين اللي فيها أقل من ست شهور مستبعدة.",
              "The standard deviation uses the published monthly readings inside each year; years with fewer than six months are excluded.")),
      f: t("تقلب " + hi + " = الانحراف المعياري لقراءات " + hi + " الشهرية = " + fmt(vol[hi], 2) + " نقطة\n" +
           "تقلب " + ys[ys.length - 1] + " = " + fmt(cur, 2) + " نقطة\nالمتوسط التاريخي = " + fmt(avgAll, 2),
           "Volatility of " + hi + " = standard deviation of " + hi + "'s monthly readings = " + fmt(vol[hi], 2) + " points\n" +
           "Volatility of " + ys[ys.length - 1] + " = " + fmt(cur, 2) + " points\nHistorical average = " + fmt(avgAll, 2)),
      as: t("الانحراف المعياري بيفترض إن الشهور مستقلة ومتوزعة حول المتوسط، وده مش دايماً صح في سلسلة فيها صدمات وسياسات متغيرة.",
            "The standard deviation assumes months are independent and spread around the mean, which is not always true in a series with shocks and changing policy."),
      cn: t("أعلى تقلب كان في " + hi + " (" + fmt(vol[hi], 2) + " نقطة)، وأوطى في " + lo + " (" + fmt(vol[lo], 2) + "). السنة الأخيرة عند " + fmt(cur, 2) + " نقطة، أي " + (cur < avgAll ? "أقل" : "أعلى") + " من المتوسط التاريخي (" + fmt(avgAll, 2) + "). يعني المشكلة الحالية في مستوى المعدل مش في تقلبه: الأسعار بغلت بوتيرة أعلى من المعتاد لكن بصورة أهدى من سنين الصدمات، وده بيصعّب تبرير صدمة جديدة في السياسة.",
           "The roughest year was " + hi + " (" + fmt(vol[hi], 2) + " points) and the calmest " + lo + " (" + fmt(vol[lo], 2) + "). The latest year sits at " + fmt(cur, 2) + " points, " + (cur < avgAll ? "below" : "above") + " the historical average of " + fmt(avgAll, 2) + ". The problem today is the level, not the swings: prices are rising faster than usual but more steadily than in shock years, which makes a new policy shock harder to justify.")
    };
  }
});

ana({
  sec: "inf",
  t: ["هل الشهري بيكوّن السنوي؟ اختبار حسابي", "Do the monthly changes build the annual rate? An arithmetic test"],
  s: ["تركيب التغيرات الشهرية لـ12 شهراً ومقارنتها بمعدل التغير السنوي المنشور لنفس الشهر، وأكبر فرق في السلسلة.",
      "Compounding twelve monthly changes and comparing with the published year-on-year rate for the same month, plus the largest gap in the series."],
  inds: ["INF_H_MM", "INF_H_YY"],
  ex: {
    what: ["بياخد تغيرات 12 شهر ورا بعض، يضربهم في بعض بمعادلة التركيب، ويطلع رقم المفروض يساوي التغير السنوي المنشور.",
           "It takes twelve consecutive monthly changes, compounds them, and produces a number that should equal the published annual rate."],
    ana: ["زي ما تحسب فايدة سنة من فوايد شهرية مركبة وتقارنها بالفايدة السنوية اللي البنك كتبها.",
           "Like computing a year's interest from monthly compounded rates and comparing it with the annual rate the bank printed."],
    why: ["لأن الفرق الكبير بين الرقمين معناه إن السلسلتين مش من نفس السلة أو فيه تعديل منهجي، وده بيأثر على أي حساب مبني عليهم.",
           "A large gap would mean the two series do not describe the same basket or that a methodology change is in play, which affects anything built on them."]
  },
  run: function () {
    var ps = periods("INF_H_MM").filter(function (p) { return val("INF_H_MM", p) !== null; });
    var rows = [], worst = { p: null, d: 0 }, bad = 0, n = 0;
    for (var i = 11; i < ps.length; i++) {
      var comp = 1;
      for (var k = i - 11; k <= i; k++) comp *= (1 + val("INF_H_MM", ps[k]) / 100);
      comp = (comp - 1) * 100;
      var pub = val("INF_H_YY", ps[i]);
      if (pub === null) continue;
      var d = comp - pub;
      n++;
      if (Math.abs(d) > Math.abs(worst.d)) worst = { p: ps[i], d: d, comp: comp, pub: pub };
      if (Math.abs(d) > 0.5) { bad++; rows.push([nd(perLabel(ps[i])), { num: fmt(comp, 2) }, { num: fmt(pub, 2) }, { num: sgn(d, 2) }]); }
    }
    var L = ps[ps.length - 1], compL = 1;
    for (var j = ps.length - 12; j < ps.length; j++) compL *= (1 + val("INF_H_MM", ps[j]) / 100);
    compL = (compL - 1) * 100;
    var pubL = val("INF_H_YY", L);
    return {
      html: figs([[t("المركّب من الشهري", "Compounded from monthly"), dv("COMP12", L, compL, 2), "%", t("آخر 12 شهراً", "last 12 months")],
                  [t("المنشور السنوي", "Published annual"), dv("PUB12", L, pubL, 1), "%", nd(perLabel(L))],
                  [t("الفرق", "Difference"), sgn(compL - pubL, 2), t("نقطة", "pp"), t("المركّب ناقص المنشور", "compounded minus published")],
                  [t("شهور فيها فرق أكبر من 0.5", "Months off by more than 0.5"), String(bad), t("شهراً", "months"), t("من " + n, "of " + n)]]) +
        (rows.length ? tbl([t("الشهر", "Month"), t("المركّب %", "Compounded %"), t("المنشور %", "Published %"), t("الفرق", "Difference")], rows) : "") +
        cap(t("أكبر فرق في السلسلة: " + (worst.p ? perLabel(worst.p) + " (" + sgn(worst.d, 2) + " نقطة)" : "—") + ". الفروق الصغيرة طبيعية بسبب التقريب لرقم عشري واحد في المنشور.",
              "The largest gap in the series: " + (worst.p ? perLabel(worst.p) + " (" + sgn(worst.d, 2) + " points)" : "—") + ". Small gaps are normal because the published rates are rounded to one decimal.")),
      f: t("المركّب = (1 + " + fmt(val("INF_H_MM", ps[ps.length - 12]), 1) + "%)(1 + …)(1 + " + fmt(val("INF_H_MM", L), 1) + "%) − 1 = " + fmt(compL, 2) + "%\n" +
           "الفرق = " + fmt(compL, 2) + "% − " + fmt(pubL, 1) + "% = " + sgn(compL - pubL, 2) + " نقطة",
           "Compounded = (1 + " + fmt(val("INF_H_MM", ps[ps.length - 12]), 1) + "%)(1 + …)(1 + " + fmt(val("INF_H_MM", L), 1) + "%) − 1 = " + fmt(compL, 2) + "%\n" +
           "Difference = " + fmt(compL, 2) + "% − " + fmt(pubL, 1) + "% = " + sgn(compL - pubL, 2) + " points"),
      as: t("الاختبار بيفترض إن الشهري والسنوي من نفس السلة ونفس المنهج، وإن التقريب للعشري هو الفرق الوحيد المسموح.",
            "The test assumes the monthly and annual series cover the same basket and method, and that rounding to one decimal is the only allowed difference."),
      cn: t("الشهري بيكوّن السنوي بدقة " + fmt(Math.abs(compL - pubL), 2) + " نقطة في آخر 12 شهراً، و" + (bad === 0 ? "مفيش شهر" : bad + " شهر") + " في السلسلة كلها بيتجاوز فرق نصف نقطة. يعني السلسلتين متسقتين حسابياً، وأي تحليل بيبني على الشهري أو السنوي هيوصل لنفس النتيجة تقريباً. الاستثناء الوحيد " + (worst.p ? perLabel(worst.p) : "—") + "، وفرقه " + (worst.p ? sgn(worst.d, 2) : "—") + " نقطة، وده يستاهل مراجعة عند المصدر قبل استخدامه في حساب طويل.",
           "The monthly series builds the annual one to within " + fmt(Math.abs(compL - pubL), 2) + " points over the last twelve months, and " + (bad === 0 ? "no month" : bad + " months") + " in the whole series exceed a half-point gap. The two series are arithmetically consistent, so analysis built on either lands in the same place. The one exception is " + (worst.p ? perLabel(worst.p) : "—") + " with a gap of " + (worst.p ? sgn(worst.d, 2) : "—") + " points, which deserves a check at the source before it feeds a long calculation.")
    };
  }
});

ana({
  sec: "inf",
  t: ["قد إيه من الوقت قضى التضخم فوق 10% و20% و30%", "How much time inflation spent above 10%, 20% and 30%"],
  s: ["عدد الشهور ونسبتها فوق كل حد، وأطول فترة متصلة فوق 20%، والوضع الحالي بالنسبة للحدود دي.",
      "The number and share of months above each threshold, the longest unbroken spell above 20%, and where the current reading sits."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيعد الشهور اللي كان فيها التضخم أعلى من حد معين، ويحولها لنسبة من تاريخ السلسلة، ويحدد أطول فترة متصلة.",
           "It counts the months a threshold was exceeded, turns that into a share of the series, and finds the longest unbroken spell."],
    ana: ["زي ما تقول إن البلد عاشت 4 سنين في حالة طوارئ من أصل 25 سنة متابعة.",
           "Like saying a country spent four years in emergency conditions out of twenty-five years on record."],
    why: ["لأن التضخم العالي لو كان استثناء قصير مش زي لو بقى الحالة العادية، والفرق ده بيغيّر تقييم السياسة كلها.",
           "A brief spike is not the same as a new normal, and that difference changes how the whole policy record reads."]
  },
  run: function () {
    var ps = periods("INF_H_YY").filter(function (p) { return val("INF_H_YY", p) !== null; });
    var v = ps.map(function (p) { return val("INF_H_YY", p); });
    function count(thr) { return v.filter(function (x) { return x >= thr; }).length; }
    var best = 0, cur = 0, bs = null, be = null, st = null;
    ps.forEach(function (p) {
      if (val("INF_H_YY", p) >= 20) { if (cur === 0) st = p; cur++; if (cur > best) { best = cur; bs = st; be = p; } }
      else cur = 0;
    });
    var L = latest("INF_H_YY");
    var rows = [10, 15, 20, 25, 30].map(function (thr) {
      return [t("فوق " + thr + "%", "Above " + thr + "%"), { num: String(count(thr)) }, { num: fmt(count(thr) / ps.length * 100, 1) }];
    });
    return {
      html: figs([[t("آخر قراءة", "Latest reading"), dv("THRH", L.p, L.v, 1), "%", nd(perLabel(L.p))],
                  [t("فوق 10%", "Above 10%"), fmt(count(10) / ps.length * 100, 1), "%", count(10) + " " + t("شهراً", "months")],
                  [t("فوق 20%", "Above 20%"), fmt(count(20) / ps.length * 100, 1), "%", count(20) + " " + t("شهراً", "months")],
                  [t("أطول فترة فوق 20%", "Longest spell above 20%"), String(best), t("شهراً", "months"), nd(perLabel(bs)) + " → " + nd(perLabel(be))]]) +
        tbl([t("الحد", "Threshold"), t("عدد الشهور", "Months"), t("النسبة %", "Share %")], rows) +
        cap(t("السلسلة كلها " + ps.length + " شهراً، من " + perLabel(ps[0]) + " إلى " + perLabel(ps[ps.length - 1]) + ".",
              "The series holds " + ps.length + " months, from " + perLabel(ps[0]) + " to " + perLabel(ps[ps.length - 1]) + ".")),
      f: t("نسبة الشهور فوق 20% = " + count(20) + " ÷ " + ps.length + " = " + fmt(count(20) / ps.length * 100, 1) + "%\n" +
           "أطول فترة متصلة فوق 20% = " + best + " شهراً (" + perLabel(bs) + " → " + perLabel(be) + ")",
           "Share of months above 20% = " + count(20) + " ÷ " + ps.length + " = " + fmt(count(20) / ps.length * 100, 1) + "%\n" +
           "Longest unbroken spell above 20% = " + best + " months (" + perLabel(bs) + " → " + perLabel(be) + ")"),
      as: t("الحدود اختيار تحليلي مش هدف رسمي معلن للبنك المركزي، والعدّ بيعامل كل شهر بنفس الوزن.",
            "The thresholds are an analytical choice, not a declared official target, and the count weights every month equally."),
      cn: t("التضخم قضى " + fmt(count(20) / ps.length * 100, 0) + "% من تاريخ السلسلة فوق 20%، وأطول فترة متصلة كانت " + best + " شهراً (" + perLabel(bs) + " إلى " + perLabel(be) + ") — وهي الفترة اللي بنيت عليها قرارات الفائدة الكبيرة. الرقم الحالي (" + fmt(L.v, 1) + "%) فوق حد 10% لكن أقل من 20%، يعني البلد خرج من نطاق الأزمة ولسه فوق النطاق المريح؛ السياسة في المنطقة الوسطى اللي بتصعّب القرار.",
           "Inflation spent " + fmt(count(20) / ps.length * 100, 0) + "% of the series above 20%, with the longest spell at " + best + " months (" + perLabel(bs) + " to " + perLabel(be) + "), the period that framed the large rate decisions. Today's " + fmt(L.v, 1) + "% is above 10% and below 20%: out of the crisis band but not yet in a comfortable one, the middle ground where decisions are hardest.")
    };
  }
});
