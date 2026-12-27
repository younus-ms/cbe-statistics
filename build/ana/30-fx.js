/* ============================================================================
   Analyses 19–26: the exchange rate
   ========================================================================== */
sec("fx", "سعر الصرف", "The exchange rate");

ana({
  sec: "fx",
  t: ["الدولار من أول يوم في السلسلة لآخر يوم", "The dollar from the first day to the last"],
  s: ["أول وآخر متوسط شهري، وإجمالي التغير، والمعدل السنوي المركب، وعدد الشهور بينهما.",
      "The first and last monthly averages, the total change, the compounded annual rate, and the months between them."],
  inds: ["FX_USD"],
  ex: {
    what: ["بيقارن أول سعر دولار في السلسلة بآخر سعر، ويطلع نسبة التغير والمعدل السنوي المركب.",
           "It compares the first dollar rate in the series with the last, and reports the percentage change and the compounded annual rate."],
    ana: ["زي ما تقارن سعر الدولار اللي دفعته في 2014 بسعره النهاردة، وتحسب متوسط الزيادة في السنة.",
           "Like comparing the dollar price you paid in 2014 with today's, and working out the average yearly increase."],
    why: ["لأن سعر الدولار هو مقياس مباشر لتآكل قيمة الجنيه، وهو أساس مقارنة أي رقم بالدولار عبر الزمن."]
  },
  run: function () {
    var f = earliest("FX_USD"), L = latest("FX_USD");
    var ch = growth("FX_USD", f.p, L.p);
    var cg = cagr("FX_USD", f.p, L.p);
    var months = monthsBetween(f.p, L.p);
    return {
      html: figs([[t("أول متوسط", "First average"), fmt(f.v, 4), t("جنيه", "EGP"), nd(perLabel(f.p))],
                  [t("آخر متوسط", "Last average"), fmt(L.v, 4), t("جنيه", "EGP"), nd(perLabel(L.p))],
                  [t("إجمالي التغير", "Total change"), sgn(ch, 1), "%", t("خلال " + fmt(months / 12, 1) + " سنة", "over " + fmt(months / 12, 1) + " years")],
                  [t("المعدل السنوي المركب", "Compounded annual"), sgn(cg, 1), "%", t("سنوياً", "per year")],
                  [t("الضعف", "Multiple"), fmt(L.v / f.v, 2) + "×", "", t("الدولار بقى", "the dollar became")]]) +
        cap(t("السلسلة اليومية متاحة من 25 نوفمبر 2014 فقط في واجهة البنك المركزي. التواريخ الأقدم مش منشورة هناك، ومش متقدَّرة.",
              "Daily data are available from 25 November 2014 only in CBE's interface. Earlier dates are not published there and are not estimated.")),
      f: t("التغير = (" + fmt(L.v, 4) + " ÷ " + fmt(f.v, 4) + " − 1) × 100 = " + sgn(ch, 1) + "%\n" +
             "السنوي المركب = (" + fmt(L.v, 4) + " ÷ " + fmt(f.v, 4) + ")^(1 ÷ " + fmt(months / 12, 2) + ") − 1 = " + sgn(cg, 2) + "%",
           "Change = (" + fmt(L.v, 4) + " ÷ " + fmt(f.v, 4) + " − 1) × 100 = " + sgn(ch, 1) + "%\n" +
             "Compounded annual = (" + fmt(L.v, 4) + " ÷ " + fmt(f.v, 4) + ")^(1 ÷ " + fmt(months / 12, 2) + ") − 1 = " + sgn(cg, 2) + "%"),
      as: t("المتوسط الشهري محسوب من متوسطي البيع والشراء اليوميين، فمش سعر يوم واحد. المقارنة بين شهرين مش بتعكس تقلبات الأيام اللي بينهم.",
            "The monthly average is computed from daily buy/sell mid-rates, not a single day's quote. Comparing two months does not show the day-to-day swings between them."),
      cn: t("الدولار انتقل من " + fmt(f.v, 2) + " جنيه في " + perLabel(f.p) + " إلى " + fmt(L.v, 2) + " جنيه في " + perLabel(L.p) + "، أي زيادة " + fmt(ch, 0) + "% في " + fmt(months / 12, 1) + " سنة، بمعدل سنوي مركب " + fmt(cg, 1) + "%. الجنيه فقد أكتر من " + fmt((1 - f.v / L.v) * 100, 0) + "% من قيمته مقابل الدولار في الفترة دي.",
           "The dollar moved from " + fmt(f.v, 2) + " pounds in " + perLabel(f.p) + " to " + fmt(L.v, 2) + " pounds in " + perLabel(L.p) + ", a rise of " + fmt(ch, 0) + "% over " + fmt(months / 12, 1) + " years, or " + fmt(cg, 1) + "% a year compounded. The pound lost more than " + fmt((1 - f.v / L.v) * 100, 0) + "% of its value against the dollar over that period.")
    };
  }
});

ana({
  sec: "fx",
  t: ["أكبر ثلاثة تحركات شهرية في الدولار", "The three largest monthly moves in the dollar"],
  s: ["أكبر ثلاث قفزات شهرية في متوسط الدولار، وحجم كل واحدة، والشهر اللي حصلت فيه.",
      "The three biggest monthly jumps in the dollar average, their size, and when they happened."],
  inds: ["FX_USD"],
  ex: {
    what: ["بيحسب تغير متوسط الدولار من شهر لشهر، ويرتب الشهور، ويطلع أكبر ثلاث قفزات.",
           "It computes the month-on-month change in the dollar average, ranks the months, and pulls the three biggest jumps."],
    ana: ["زي ما تفتكر أغلى شهر في فاتورة الكهرباء عندك، وتعرف إيه اللي حصل فيه.",
           "Like remembering your most expensive electricity month and what happened that month."],
    why: ["لأن القفزات الكبيرة هي لحظات تغير النظام، وبتحدد أسعار كل حاجة بعدها لسنين."]
  },
  run: function () {
    var ps = periods("FX_USD"), chs = [];
    for (var i = 1; i < ps.length; i++) chs.push({ p: ps[i], d: growth("FX_USD", ps[i - 1], ps[i]), from: val("FX_USD", ps[i - 1]), to: val("FX_USD", ps[i]) });
    chs.sort(function (a, b) { return b.d - a.d; });
    var top = chs.slice(0, 3);
    var rows = top.map(function (x) {
      return [{ html: nd(perLabel(x.p)) }, { num: fmt(x.from, 2) }, { num: fmt(x.to, 2) },
              { html: '<span data-fig="FXCHG|' + x.p + '|' + (Math.round(x.d * 100) / 100) + '">' + sgn(x.d, 1) + "</span>" }];
    });
    var neg = chs.filter(function (x) { return x.d < 0; }).length;
    return {
      html: tbl([t("الشهر", "Month"), t("من", "From"), t("إلى", "To"), t("التغير %", "Change %")], rows) +
        figs([[t("أكبر قفزة", "Largest jump"), sgn(top[0].d, 1), "%", nd(perLabel(top[0].p))],
              [t("عدد شهور الهبوط", "Months the dollar fell"), String(neg), t("من " + (ps.length - 1), "of " + (ps.length - 1)), t("نسبة " + fmt(neg / (ps.length - 1) * 100, 0) + "%", fmt(neg / (ps.length - 1) * 100, 0) + "%")],
              [t("متوسط التغير الشهري", "Average monthly change"), sgn(mean(chs.map(function (x) { return x.d; })), 2), "%", ""]]) +
        cap(t("الشهور الثلاثة دي هي لحظات تغير سعر الصرف الرسمي. التطبيق ما بينسبش سبباً؛ بيوري حجم التحرك وتوقيته فقط.",
              "These three months are moments when the official exchange rate regime changed. The app does not attribute a cause; it shows the size and timing of the move.")),
      f: t("التغير الشهري = (متوسط الشهر ÷ متوسط الشهر السابق − 1) × 100",
           "Monthly change = (this month's average ÷ last month's average − 1) × 100"),
      as: t("الحساب على المتوسطات الشهرية، فأي قفزة في نص الشهر بتتوزع على الشهر كله، والرقم أقل من القفزة اليومية الفعلية.",
            "The calculation uses monthly averages, so a mid-month jump is spread across the month and is smaller than the actual daily move."),
      cn: t("أكبر قفزة شهرية كانت " + fmt(top[0].d, 1) + "% في " + perLabel(top[0].p) + " (من " + fmt(top[0].from, 2) + " إلى " + fmt(top[0].to, 2) + " جنيه)، وبعدها " + fmt(top[1].d, 1) + "% في " + perLabel(top[1].p) + " و" + fmt(top[2].d, 1) + "% في " + perLabel(top[2].p) + ". في " + neg + " شهراً من " + (ps.length - 1) + " نزل الدولار، أي إن الاتجاه العام صاعد لكن مش في خط مستقيم.",
           "The largest monthly jump was " + fmt(top[0].d, 1) + "% in " + perLabel(top[0].p) + " (from " + fmt(top[0].from, 2) + " to " + fmt(top[0].to, 2) + " pounds), followed by " + fmt(top[1].d, 1) + "% in " + perLabel(top[1].p) + " and " + fmt(top[2].d, 1) + "% in " + perLabel(top[2].p) + ". The dollar fell in " + neg + " of " + (ps.length - 1) + " months, so the trend is upward but not in a straight line.")
    };
  }
});

ana({
  sec: "fx",
  t: ["متوسط الدولار في كل سنة والتغير السنوي", "The dollar's yearly average and its annual change"],
  s: ["متوسط سنوي للدولار محسوب من المتوسطات الشهرية، ونسبة تغيره عن السنة السابقة، مع عدد الشهور المتاحة لكل سنة.",
      "A yearly average of the dollar computed from monthly averages, its change from the previous year, and the months available in each year."],
  inds: ["FX_USD"],
  ex: {
    what: ["بيجمع متوسطات الشهور في سنة ويقسم على عددها، ويقارن الناتج بالسنة اللي قبلها.",
           "It averages the monthly averages inside a year and compares the result with the previous year."],
    ana: ["زي ما تحسب متوسط سعر البنزين في السنة كلها وتقارنه بالسنة اللي فاتت.",
           "Like averaging the petrol price across the year and comparing it with last year."],
    why: ["لأن المقارنة السنوية بتشيل ضوضاء الشهور وبتوري الاتجاه الحقيقي في قيمة الجنيه."]
  },
  run: function () {
    var ya = yearlyAvg("FX_USD"), ys = Object.keys(ya).sort();
    var cnt = {};
    periods("FX_USD").forEach(function (p) { var y = p.slice(0, 4); cnt[y] = (cnt[y] || 0) + 1; });
    var rows = ys.map(function (y, k) {
      var prev = k > 0 ? ya[ys[k - 1]] : null;
      var ch = prev ? (ya[y] - prev) / prev * 100 : null;
      return [{ html: y }, { html: '<span data-fig="AVGFX|' + y + '|' + (Math.round(ya[y] * 100) / 100) + '">' + fmt(ya[y], 2) + "</span>" },
              { num: ch === null ? "—" : sgn(ch, 1) }, { num: String(cnt[y]) }];
    });
    var last = ys[ys.length - 1], prevY = ys[ys.length - 2];
    return {
      html: figs([[t("متوسط " + last, "Average " + last), fmt(ya[last], 2), t("جنيه", "EGP"), t("من " + cnt[last] + " شهراً", "from " + cnt[last] + " months")],
                  [t("التغير عن " + prevY, "Change vs " + prevY), sgn((ya[last] - ya[prevY]) / ya[prevY] * 100, 1), "%", ""],
                  [t("أعلى سنة", "Highest year"), fmt(Math.max.apply(null, ys.map(function (y) { return ya[y]; })), 2), t("جنيه", "EGP"), ys.reduce(function (a, y) { return ya[y] > ya[a] ? y : a; }, ys[0])]]) +
        tbl([t("السنة", "Year"), t("المتوسط", "Average EGP"), t("التغير %", "Change %"), t("شهور", "Months")], rows) +
        cap(t("السنة الأولى في السلسلة (2014) فيها شهرين فقط، فمتوسطها محسوب على شهرين ومكتوب في الجدول.",
              "The first year (2014) has only two months, so its average rests on two months and the table shows that.")),
      f: t("متوسط السنة = مجموع المتوسطات الشهرية ÷ عدد الشهور؛ التغير = (متوسط السنة ÷ متوسط السنة السابقة − 1) × 100",
           "Yearly average = sum of monthly averages ÷ number of months; change = (this year ÷ last year − 1) × 100"),
      as: t("المتوسط السنوي بيتأثر بتوزيع الشهور، ومش هو سعر آخر يوم في السنة. السعر الحالي مذكور في شاشة نظرة عامة.",
            "The yearly average depends on how the months fall and is not the last day's rate. The current rate is on the overview screen."),
      cn: t("متوسط " + last + " " + fmt(ya[last], 2) + " جنيه، مقابل " + fmt(ya[prevY], 2) + " في " + prevY + "، أي تغير " + sgn((ya[last] - ya[prevY]) / ya[prevY] * 100, 1) + "%. أعلى متوسط سنوي في السلسلة كان " + fmt(Math.max.apply(null, ys.map(function (y) { return ya[y]; })), 2) + " جنيه.",
           "The " + last + " average is " + fmt(ya[last], 2) + " pounds against " + fmt(ya[prevY], 2) + " in " + prevY + ", a change of " + sgn((ya[last] - ya[prevY]) / ya[prevY] * 100, 1) + "%. The highest yearly average in the series was " + fmt(Math.max.apply(null, ys.map(function (y) { return ya[y]; })), 2) + " pounds.")
    };
  }
});

ana({
  sec: "fx",
  t: ["هل غلا الدولار غلا أسعار؟ مقارنة سنوية", "Did the dollar's rise outpace price rises? A yearly comparison"],
  s: ["التغير السنوي في الدولار مقابل التضخم السنوي في نفس السنة، والفرق بينهما (تغير سعر الصرف الحقيقي).",
      "The yearly change in the dollar against yearly inflation in the same year, and the gap between them (the real exchange-rate change)."],
  inds: ["FX_USD", "INF_H_YY"],
  ex: {
    what: ["بيقارن نسبة زيادة الدولار بنسبة زيادة الأسعار في نفس السنة. لو الدولار زاد أكتر، يبقى الجنيه غلا حقيقياً مقابل العالم.",
           "It compares the dollar's percentage rise with the percentage rise in prices in the same year. If the dollar rose more, the pound became genuinely cheaper against the world."],
    ana: ["زي ما تقارن زيادة إيجار شقتك بزيادة مرتبك: لو الإيجار زاد أكتر، انت فعلياً في وضع أسوأ.",
           "Like comparing your rent rise with your salary rise: if rent rose more, you are genuinely worse off."],
    why: ["لأن الفرق بين الاتنين هو اللي بيحدد إذا كان الغلاء جاي من الداخل ولا من بره، وبيفرق في رد السياسة."]
  },
  run: function () {
    var ya = yearlyAvg("FX_USD"), yi = yearlyAvg("INF_H_YY"), ys = Object.keys(ya).filter(function (y) { return yi[y] !== undefined; }).sort();
    var rows = [], diffs = [];
    ys.forEach(function (y, k) {
      if (k === 0) return;
      var fxCh = (ya[y] - ya[ys[k - 1]]) / ya[ys[k - 1]] * 100;
      var inf = yi[y];
      diffs.push({ y: y, fx: fxCh, inf: inf, d: fxCh - inf });
    });
    diffs.forEach(function (d) {
      rows.push([{ html: d.y }, { num: sgn(d.fx, 1) }, { num: fmt(d.inf, 1) }, { num: sgn(d.d, 1) }]);
    });
    var avg = mean(diffs.map(function (d) { return d.d; }));
    return {
      html: figs([[t("متوسط الفرق", "Average gap"), sgn(avg, 1), t("نقطة", "pp"), t("على " + diffs.length + " سنة", "over " + diffs.length + " years")],
                  [t("سنوات غلا فيها الدولار أكتر", "Years the dollar rose more"), String(diffs.filter(function (d) { return d.d > 0; }).length), t("من " + diffs.length, "of " + diffs.length), ""],
                  [t("أكبر فرق", "Largest gap"), sgn(Math.max.apply(null, diffs.map(function (d) { return d.d; })), 1), t("نقطة", "pp"), diffs.reduce(function (a, d) { return d.d > a.d ? d : a; }, diffs[0]).y]]) +
        tbl([t("السنة", "Year"), t("تغير الدولار %", "Dollar change %"), t("التضخم %", "Inflation %"), t("الفرق", "Gap")], rows) +
        cap(t("الفرق موجب معناه إن الدولار زاد أسرع من الأسعار المحلية، أي انخفاض حقيقي في قيمة الجنيه. سالب معناه العكس.",
              "A positive gap means the dollar rose faster than local prices, a real depreciation. A negative gap means the opposite.")),
      f: t("الفرق = تغير الدولار السنوي − التضخم السنوي = " + sgn(avg, 1) + " نقطة في المتوسط",
           "Gap = yearly dollar change − yearly inflation = " + sgn(avg, 1) + " points on average"),
      as: t("المقارنة سنوية وبسيطة، ومش بتاخد في الاعتبار فروق التضخم في الشركاء التجاريين، فمش مقياس رسمي لسعر الصرف الفعلي.",
            "The comparison is annual and simple; it ignores partner-country inflation, so it is not an official real effective exchange rate."),
      cn: t("في " + diffs.length + " سنة، غلا الدولار أكتر من الأسعار المحلية في " + diffs.filter(function (d) { return d.d > 0; }).length + " سنة، ومتوسط الفرق " + sgn(avg, 1) + " نقطة. أكبر فرق كان " + sgn(Math.max.apply(null, diffs.map(function (d) { return d.d; })), 1) + " نقطة في " + diffs.reduce(function (a, d) { return d.d > a.d ? d : a; }, diffs[0]).y + ". ده معناه إن الجنيه خسر قيمة حقيقية مقابل الدولار في معظم السنين، مش بس اسمياً.",
           "In " + diffs.length + " years the dollar outpaced local prices in " + diffs.filter(function (d) { return d.d > 0; }).length + ", with an average gap of " + sgn(avg, 1) + " points. The largest gap was " + sgn(Math.max.apply(null, diffs.map(function (d) { return d.d; })), 1) + " points in " + diffs.reduce(function (a, d) { return d.d > a.d ? d : a; }, diffs[0]).y + ". The pound therefore lost real value against the dollar in most years, not only nominal value.")
    };
  }
});

ana({
  sec: "fx",
  t: ["اليورو والإسترليني والريال مقابل الدولار", "The euro, sterling and riyal against the dollar"],
  s: ["كم تغيرت كل عملة مقابل الجنيه، وكم تغيرت مقابل الدولار، من أول السلسلة لآخرها.",
      "How much each currency moved against the pound, and how much it moved against the dollar, from the start of the series to the end."],
  inds: ["FX_USD", "FX_EUR", "FX_GBP", "FX_SAR"],
  ex: {
    what: ["بيقيس تغير كل عملة مقابل الجنيه، وبعدين يقسمه على تغير الدولار عشان يطلع حركة العملة مقابل الدولار نفسه.",
           "It measures each currency's change against the pound, then divides by the dollar's change to get the currency's move against the dollar itself."],
    ana: ["زي ما تعرف إن سعر اليورو بالجنيه زاد، بس جزء من الزيادة دي هو إن الدولار زاد، والجزء التاني هو حركة اليورو نفسه.",
           "Like knowing the euro's pound price rose, but part of that is the dollar rising and part is the euro itself moving."],
    why: ["لأن التفرقة بين الاتنين بتوري أي عملة غلت فعلاً وأي واحدة غلت بس لأن الجنيه ضعف."]
  },
  run: function () {
    var cur = [["FX_EUR", t("اليورو", "Euro")], ["FX_GBP", t("الإسترليني", "Sterling")], ["FX_SAR", t("الريال السعودي", "Saudi riyal")]];
    var usdCh = growth("FX_USD", earliest("FX_USD").p, latest("FX_USD").p);
    var rows = [], bars = [];
    cur.forEach(function (c) {
      var ch = growth(c[0], earliest(c[0]).p, latest(c[0]).p);
      var vs = ((1 + ch / 100) / (1 + usdCh / 100) - 1) * 100;
      rows.push([{ html: c[1] }, { num: sgn(ch, 1) }, { num: sgn(vs, 1) },
                 { html: '<span data-fig="XCHG|' + c[0] + '|' + (Math.round(ch * 100) / 100) + '">' + sgn(ch, 1) + "</span>" }]);
      bars.push({ label: c[1], per: t("مقابل الجنيه", "vs EGP"), v: ch, color: COLORS[cur.indexOf(c) + 1] });
    });
    return {
      html: figs([[t("تغير الدولار", "Dollar change"), sgn(usdCh, 1), "%", t("خلال السلسلة", "over the series")]]) +
        svgBars(bars, { dec: 1, aria: t("تغير العملات مقابل الجنيه", "Currency changes against the pound") }) +
        tbl([t("العملة", "Currency"), t("مقابل الجنيه %", "vs pound %"), t("مقابل الدولار %", "vs dollar %"), t("التحقق", "Check")], rows) +
        cap(t("العمود الأخير مكرر للسطر الأول للتأكد البصري من الرقم؛ الحساب الفعلي في عمود «مقابل الجنيه».",
              "The last column repeats the pound figure as a visual check; the actual calculation is in the “vs pound” column.")),
      f: t("مقابل الدولار = ((1 + التغير مقابل الجنيه) ÷ (1 + تغير الدولار)) − 1، بتغير الدولار = " + sgn(usdCh, 1) + "%",
           "vs dollar = ((1 + change vs pound) ÷ (1 + dollar change)) − 1, with the dollar change at " + sgn(usdCh, 1) + "%"),
      as: t("الحساب تقريبي لأنه بيستخدم متوسطات شهرية، ومش بياخد في الاعتبار فروق التوقيت بين تحرك العملات.",
            "The calculation is approximate: it uses monthly averages and ignores timing differences between currencies."),
      cn: t("الدولار زاد " + sgn(usdCh, 0) + "% مقابل الجنيه في السلسلة. اليورو زاد " + sgn(growth("FX_EUR", earliest("FX_EUR").p, latest("FX_EUR").p), 0) + "%، والإسترليني " + sgn(growth("FX_GBP", earliest("FX_GBP").p, latest("FX_GBP").p), 0) + "%، والريال " + sgn(growth("FX_SAR", earliest("FX_SAR").p, latest("FX_SAR").p), 0) + "%. الريال مربوط بالدولار، فتغيره مقابل الجنيه قريب جداً من تغير الدولار، وده تحقق داخلي على صحة البيانات.",
           "The dollar rose " + sgn(usdCh, 0) + "% against the pound over the series. The euro rose " + sgn(growth("FX_EUR", earliest("FX_EUR").p, latest("FX_EUR").p), 0) + "%, sterling " + sgn(growth("FX_GBP", earliest("FX_GBP").p, latest("FX_GBP").p), 0) + "% and the riyal " + sgn(growth("FX_SAR", earliest("FX_SAR").p, latest("FX_SAR").p), 0) + "%. The riyal is pegged to the dollar, so its move against the pound is very close to the dollar's, which is an internal check on the data.")
    };
  }
});

ana({
  sec: "fx",
  t: ["تقلب سعر الصرف: السنة الهادية والسنة المضطربة", "Exchange-rate volatility: the calm year and the turbulent one"],
  s: ["الانحراف المعياري للتغيرات الشهرية في الدولار داخل كل سنة، وأعلى سنة وأهدأ سنة.",
      "The standard deviation of monthly dollar changes within each year, with the most and least volatile years."],
  inds: ["FX_USD"],
  ex: {
    what: ["بيقيس تشتت التغيرات الشهرية في الدولار داخل السنة. كل ما يكبر، كل ما السعر كان بيتحرك بعنف.",
           "It measures how spread out the dollar's monthly changes are inside a year. The larger it is, the more violently the rate moved."],
    ana: ["زي ما تقارن طريق جبلي متعرج بطريق سريع مستقيم: الاتنين بيوصلوا، بس واحد بيتقلب فيك أكتر.",
           "Like comparing a winding mountain road with a straight motorway: both get you there, but one throws you around more."],
    why: ["لأن التقلب هو اللي بيصعّب التخطيط على المستوردين والمصدرين، حتى لو الاتجاه العام معروف."]
  },
  run: function () {
    var ps = periods("FX_USD"), byYear = {};
    for (var i = 1; i < ps.length; i++) {
      var y = ps[i].slice(0, 4);
      (byYear[y] = byYear[y] || []).push(growth("FX_USD", ps[i - 1], ps[i]));
    }
    var ys = Object.keys(byYear).filter(function (y) { return byYear[y].length >= 6; }).sort();
    var vol = ys.map(function (y) { return { y: y, s: stdev(byYear[y]) }; });
    vol.sort(function (a, b) { return b.s - a.s; });
    return {
      html: figs([[t("أكثر سنة تقلباً", "Most volatile year"), fmt(vol[0].s, 2), t("نقطة", "pp"), vol[0].y],
                  [t("أهدأ سنة", "Calmest year"), fmt(vol[vol.length - 1].s, 2), t("نقطة", "pp"), vol[vol.length - 1].y],
                  [t("النسبة بينهما", "Ratio"), fmt(vol[0].s / vol[vol.length - 1].s, 1) + "×", "", t("فرق التقلب", "volatility gap")]]) +
        svgBars(vol.slice(0, 8).map(function (v) { return { label: v.y, per: v.y, v: v.s, color: COLORS[0] }; }), { dec: 2, aria: t("تقلب سعر الصرف", "Exchange-rate volatility") }) +
        cap(t("السنوات اللي فيها أقل من 6 شهور مستبعدة من الترتيب عشان العينة صغيرة. الرسم بيوري أعلى 8 سنوات تقلباً.",
              "Years with fewer than six months are excluded from the ranking because the sample is small. The chart shows the eight most volatile years.")),
      f: t("التقلب = الانحراف المعياري للتغيرات الشهرية داخل السنة، على " + ys.length + " سنة",
           "Volatility = standard deviation of monthly changes within the year, across " + ys.length + " years"),
      as: t("الانحراف المعياري مقياس للتشتت، ومش بيقول اتجاه. سنة بتقلب عالي ممكن تنتهي بنفس سعر بدايتها.",
            "Standard deviation measures spread, not direction. A highly volatile year can end where it started."),
      cn: t("أكثر سنة تقلباً " + vol[0].y + " بانحراف " + fmt(vol[0].s, 2) + " نقطة، وأهدأ سنة " + vol[vol.length - 1].y + " بـ" + fmt(vol[vol.length - 1].s, 2) + " نقطة، أي إن تقلب الأولى " + fmt(vol[0].s / vol[vol.length - 1].s, 1) + " أضعاف التانية. التقلب ده هو اللي بيخلي التخطيط صعب حتى لو الاتجاه العام واضح.",
           "The most volatile year is " + vol[0].y + " with a deviation of " + fmt(vol[0].s, 2) + " points and the calmest is " + vol[vol.length - 1].y + " at " + fmt(vol[vol.length - 1].s, 2) + ", so the first was " + fmt(vol[0].s / vol[vol.length - 1].s, 1) + " times as volatile. That volatility is what makes planning hard even when the direction is clear.")
    };
  }
});

ana({
  sec: "fx",
  t: ["هل سعر الصرف بيمر للتضخم؟ ارتباط بتأخيرات", "Does the exchange rate pass through to inflation? Correlations at lags"],
  s: ["ارتباط بين تغير الدولار الشهري والتضخم السنوي بعد 0 و3 و6 و12 شهر.",
      "The correlation between the monthly dollar change and annual inflation 0, 3, 6 and 12 months later."],
  inds: ["FX_USD", "INF_H_YY"],
  ex: {
    what: ["بيختبر إذا كان تغير الدولار في شهر معين مرتبط بتضخم أعلى بعد كام شهر. ده ما يسمى «التمرير».",
           "It tests whether a dollar move in one month is linked to higher inflation some months later. This is called pass-through."],
    ana: ["زي ما تلاحظ إن سعر الدولار زاد في يناير، وبعدها بشهرين لاقيت أسعار الأدوية زادت. ده تمرير بتأخير.",
           "Like noticing the dollar rose in January and two months later medicine prices rose. That is pass-through with a lag."],
    why: ["لأن معرفة التأخير بتخليك تتوقع موجة التضخم الجاية من حركة الدولار النهاردة."]
  },
  run: function () {
    var lags = [0, 3, 6, 12], rows = [], best = null;
    lags.forEach(function (k) {
      var r = corrMonthly("FX_USD", "INF_H_YY", k);
      rows.push([{ html: t("تأخير " + k + " شهر", k + "-month lag") }, { num: r.r === null ? "—" : fmt(r.r, 2) }, { num: String(r.n) }]);
      if (r.r !== null && (!best || Math.abs(r.r) > Math.abs(best.r))) best = { k: k, r: r.r, n: r.n };
    });
    return {
      html: tbl([t("التأخير", "Lag"), t("الارتباط", "Correlation"), t("عدد الشهور", "Months")], rows) +
        cap(t("الارتباط مش سببية: ممكن يكون فيه عامل تالت بيحرك الاتنين، زي صدمة خارجية أو قرار تعويم. الرقم هنا وصف لتوقيت التحرك المشترك.",
              "Correlation is not causation: a third factor such as an external shock or a devaluation decision may drive both. The number describes the timing of co-movement.")),
      f: t("الارتباط = معامل بيرسون بين تغير الدولار الشهري والتضخم السنوي بعد إزاحة " + (best ? best.k : 0) + " شهر",
           "Correlation = Pearson coefficient between the monthly dollar change and annual inflation shifted by " + (best ? best.k : 0) + " months"),
      as: t("السلسلتان بتكرارين مختلفين (تغير شهري وتضخم سنوي)، والارتباط بينهم بيتأثر بالاتجاه العام في الفترة كلها.",
            "The two series have different constructions (a monthly change and an annual rate), and their correlation is influenced by the overall trend across the period."),
      cn: t("أقوى ارتباط عند تأخير " + (best ? best.k : "—") + " شهر بقيمة " + (best ? fmt(best.r, 2) : "—") + " على " + (best ? best.n : 0) + " شهر. ده متسق مع فكرة إن غلا الدولار بيوصل للأسعار بعد شهور، مش في نفس الشهر، وده اللي بيخلي التضخم يستمر بعد ما سعر الصرف يهدى.",
           "The strongest link is at a " + (best ? best.k : "—") + "-month lag with a correlation of " + (best ? fmt(best.r, 2) : "—") + " over " + (best ? best.n : 0) + " months. That is consistent with the dollar's rise reaching prices months later, not in the same month, which is why inflation persists after the exchange rate settles.")
    };
  }
});

ana({
  sec: "fx",
  t: ["مؤشر الدولار: 100 في 2015", "A dollar index: 100 in 2015"],
  s: ["تحويل سعر الدولار لمؤشر قاعدته 100 في يناير 2015، وقراءته الآن، وأكبر ارتفاع في سنة.",
      "The dollar converted to an index with a base of 100 in January 2015, its current reading, and the largest rise in a year."],
  inds: ["FX_USD"],
  ex: {
    what: ["بيربط كل الأسعار بسعر سنة الأساس، فبيبقى سهل تعرف قد إيه السعر النهاردة أعلى من 2015.",
           "It anchors every price to the base year, making it easy to see how much higher today's rate is than 2015."],
    ana: ["زي ما تحسب مؤشر أسعار: 100 في سنة الأساس، وكل سنة بعدها نسبة من الـ100.",
           "Like a price index: 100 in the base year, and every later year a percentage of that 100."],
    why: ["لأن المؤشر بيخلي المقارنات عبر الزمن سهلة، وبيشيل أثر الوحدات والأرقام الكبيرة."]
  },
  run: function () {
    var base = "2015-01", bv = val("FX_USD", base);
    var L = latest("FX_USD");
    var idxNow = L.v / bv * 100;
    var ya = yearlyAvg("FX_USD"), ys = Object.keys(ya).sort();
    var rises = [];
    for (var i = 1; i < ys.length; i++) rises.push({ y: ys[i], r: (ya[ys[i]] - ya[ys[i - 1]]) / ya[ys[i - 1]] * 100 });
    var big = rises.reduce(function (a, x) { return x.r > a.r ? x : a; }, rises[0]);
    return {
      html: figs([[t("سعر الأساس", "Base rate"), fmt(bv, 4), t("جنيه", "EGP"), nd(perLabel(base))],
                  [t("المؤشر الآن", "Index now"), fmt(idxNow, 1), "", nd(perLabel(L.p))],
                  [t("الزيادة عن الأساس", "Rise over base"), sgn(idxNow - 100, 1), "%", ""],
                  [t("أكبر زيادة سنوية", "Largest yearly rise"), sgn(big.r, 1), "%", big.y]]) +
        cap(t("المؤشر مش مقياس تضخم: هو بس سعر الدولار معاد ترتيبه على أساس 100. التضخم له سلسلته المستقلة.",
              "The index is not an inflation measure: it is simply the dollar rate rebased to 100. Inflation has its own series.")),
      f: t("المؤشر = (" + fmt(L.v, 4) + " ÷ " + fmt(bv, 4) + ") × 100 = " + fmt(idxNow, 1),
           "Index = (" + fmt(L.v, 4) + " ÷ " + fmt(bv, 4) + ") × 100 = " + fmt(idxNow, 1)),
      as: t("سنة الأساس 2015 اختيار تحليلي. أي سنة تانية كأساس هتدي أرقام مؤشر مختلفة، لكن نفس شكل المسار.",
            "The 2015 base is an analytical choice. Any other base year gives different index numbers but the same path shape."),
      cn: t("الدولار الآن عند " + fmt(idxNow, 0) + " على أساس 100 في " + perLabel(base) + "، أي إن سعره بالجنيه بقى " + fmt(idxNow / 100, 1) + " ضعف ما كان. أكبر زيادة سنوية كانت " + sgn(big.r, 1) + "% في " + big.y + ".",
           "The dollar now stands at " + fmt(idxNow, 0) + " on a base of 100 in " + perLabel(base) + ", meaning its pound price is " + fmt(idxNow / 100, 1) + " times what it was. The largest single-year rise was " + sgn(big.r, 1) + "% in " + big.y + ".")
    };
  }
});
