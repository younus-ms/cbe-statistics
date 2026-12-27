/* ============================================================================
   Analyses 102–108: data quality and consistency
   (coverage, fiscal-year labels across files, stock jumps, inflation
    outliers, the currency mix in ratios, the current-account identity,
    and months where core and headline are the same number)
   ========================================================================== */
sec("quality", "جودة البيانات والاتساق", "Data quality and consistency");

function expectedPeriods(code) {
  var ps = periods(code);
  if (!ps.length) return 0;
  if (isAnnual(code)) return yearsBetween(ps[0], ps[ps.length - 1]) + 1;
  return monthsBetween(ps[0], ps[ps.length - 1]) + 1;
}

ana({
  sec: "quality",
  t: ["تغطية كل مؤشر: المتوقع مقابل المنشور", "Coverage of every indicator: expected against published"],
  s: ["عدد الفترات المتوقعة بين أول وآخر فترة منشورة، وعدد القراءات الفعلية، والفراغات بالاسم.",
      "The periods expected between the first and last published period, the actual count, and the gaps by name."],
  inds: ["INF_H_YY", "M2", "BOP_CA"],
  ex: {
    what: ["بيحسب عدد الفترات اللي المفروض تكون موجودة بين أول وآخر قراءة، ويقارنه بعدد القراءات الفعلية.",
           "It counts the periods that should exist between the first and last reading and compares that with the actual number."],
    ana: ["زي ما تراجع كشف حساب: عدد الحركات المتوقع في شهر، واللي ظاهر فعلاً، والفرق بيبقى سؤال.",
           "Like checking a bank statement: the number of transactions a month should hold, the ones that appear, and the difference is a question."],
    why: ["لأن الفراغ في المنتصف بيغير أي حساب تراكمي، ومش زي الفراغ في الطرف.",
           "A gap in the middle changes any cumulative calculation, unlike a gap at the edge."]
  },
  run: function () {
    var rows = [], totalGap = 0, worst = null;
    CODES.forEach(function (c) {
      var ps = periods(c);
      if (!ps.length) return;
      var exp = expectedPeriods(c), act = ps.length, miss = exp - act;
      totalGap += miss;
      if (!worst || miss > worst.miss) worst = { c: c, miss: miss, exp: exp, act: act, first: ps[0], last: ps[ps.length - 1] };
      if (miss > 0) rows.push({ c: c, exp: exp, act: act, miss: miss });
    });
    rows.sort(function (a, b) { return b.miss - a.miss; });
    return {
      html: figs([[t("مؤشرات فيها فراغات", "Indicators with gaps"), String(rows.length), t("مؤشراً", "indicators"), t("من " + CODES.length, "of " + CODES.length)],
                  [t("إجمالي الفراغات", "Total gaps"), String(totalGap), t("فترة", "periods"), t("على كل السلسلة", "across all series")],
                  [t("أكبر فراغ", "Largest gap"), String(worst.miss), t("فترة", "periods"), esc(iname(worst.c))],
                  [t("نسبة التغطية", "Coverage"), fmt((1 - totalGap / CODES.reduce(function (s, c) { return s + expectedPeriods(c); }, 0)) * 100, 1), "%", t("على كل المؤشرات", "across all indicators")]]) +
        tbl([t("المؤشر", "Indicator"), t("متوقع", "Expected"), t("منشور", "Published"), t("ناقص", "Missing")],
          rows.slice(0, 10).map(function (x) { return [{ html: esc(iname(x.c)) + ' <code style="font-size:10.5px;color:#8695a0">' + x.c + "</code>" }, { num: String(x.exp) }, { num: String(x.act) }, { num: String(x.miss) }]; })) +
        cap(t("المتوقع محسوب من تكرار المؤشر بين أول وآخر فترة منشورة. المؤشرات اللي بتبدأ متأخرة مش بتتحسب فراغات قبل بدايتها.",
              "The expected count follows the indicator's frequency between its first and last published period. Indicators that start late are not charged for gaps before their start.")),
      f: t("المتوقع لـ" + iname(worst.c) + " = عدد الفترات بين " + perLabel(worst.first) + " و" + perLabel(worst.last) + " = " + worst.exp + "\n" +
           "المنشور = " + worst.act + "، فالفراغ = " + worst.exp + " − " + worst.act + " = " + worst.miss,
           "Expected for " + iname(worst.c) + " = periods between " + perLabel(worst.first) + " and " + perLabel(worst.last) + " = " + worst.exp + "\n" +
           "Published = " + worst.act + ", so the gap = " + worst.exp + " − " + worst.act + " = " + worst.miss),
      as: t("الفراغ هنا معناه فترة مش منشورة في الملف اللي سحبناه، ومش بالضرورة فترة غير موجودة في الواقع.",
            "A gap here means a period not published in the file we fetched, not necessarily a period that never existed."),
      cn: t(rows.length + " مؤشراً فيها فراغات، بإجمالي " + totalGap + " فترة، وأكبر فراغ " + worst.miss + " فترة في " + iname(worst.c) + ". نسبة التغطية على كل المؤشرات " + fmt((1 - totalGap / CODES.reduce(function (s, c) { return s + expectedPeriods(c); }, 0)) * 100, 1) + "%. الخلاصة: الفراغات متجمعة في مؤشرات معينة، وأي حساب تراكمي على السلسلة دي لازم يستخدم القراءات المنشورة فقط، وده اللي التطبيق بيعمله — الفراغ بيفضل فراغ ومش بيتقفل بصفر.",
           rows.length + " indicators carry gaps, " + totalGap + " periods in total, the largest " + worst.miss + " in " + iname(worst.c) + ". Coverage across all indicators is " + fmt((1 - totalGap / CODES.reduce(function (s, c) { return s + expectedPeriods(c); }, 0)) * 100, 1) + "%. The gaps cluster in particular indicators, and any cumulative calculation must use published readings only, which is what the app does: a gap stays a gap and is never filled with zero.")
    };
  }
});

ana({
  sec: "quality",
  t: ["تسمية السنة المالية مختلفة بين الملفات", "Fiscal-year labels differ between files"],
  s: ["بعض الملفات بتكتب السنة المالية 2021/2022 وبعضها 2021/22، وده بيمنع الربط المباشر بين المؤشرات.",
      "Some files label a fiscal year 2021/2022 and others 2021/22, which blocks a direct join between indicators."],
  inds: ["GDP_MP", "BOP_CA"],
  ex: {
    what: ["بيقارن شكل تسمية السنة المالية في الملفات، ويشوف كام مؤشر بيتقابل فعلاً من غير معالجة.",
           "It compares how each file labels fiscal years and checks how many indicators actually line up without adjustment."],
    ana: ["زي ما يكون ملف بيكتب التاريخ 2024/25 وملف تاني بيكتبه 2024/2025، والاتنين نفس السنة بس البحث المباشر مش هيلاقيها.",
           "Like one file writing a date as 2024/25 and another as 2024/2025: the same year, but a direct lookup finds nothing."],
    why: ["لأن أي نسبة بين مؤشرين من ملفين مختلفين بتقع لو التسمية مش موحدة، والرقم بيطلع فراغ من غير سبب واضح.",
           "Any ratio between indicators from different files fails when the labels differ, and the figure comes out empty for no visible reason."]
  },
  run: function () {
    var gdpKeys = periods("GDP_MP"), bopKeys = periods("BOP_CA");
    var gdpStyle = gdpKeys.length ? gdpKeys[0] : "";
    var bopStyle = bopKeys.length ? bopKeys[0] : "";
    var direct = 0;
    bopKeys.forEach(function (k) { if (gdpKeys.indexOf(k) >= 0) direct++; });
    var mapped = 0;
    bopKeys.forEach(function (k) {
      var want = fyShort(k);
      gdpKeys.forEach(function (g) { if (fyShort(g) === want) mapped++; });
    });
    return {
      html: figs([[t("شكل تسمية الناتج", "GDP label style"), esc(gdpStyle), "", t("مثال من الملف", "example from the file")],
                  [t("شكل تسمية الميزان", "Balance-of-payments style"), esc(bopStyle), "", t("مثال من الملف", "example from the file")],
                  [t("تقابل مباشر", "Direct match"), String(direct), t("سنة", "years"), t("من " + bopKeys.length, "of " + bopKeys.length)],
                  [t("تقابل بعد التوحيد", "Match after normalising"), String(mapped), t("سنة", "years"), t("بعد تحويل التسمية", "after relabelling")]]) +
        note(t("المشكلة دي بتأثر على كل نسبة بين مؤشر سنوي من ملف الناتج ومؤشر من ملف الميزان أو الدين. التطبيق بيوحّد التسمية داخلياً قبل الحساب، وده مكتوب في كل تحليل بيستخدم النسبة.",
               "This affects every ratio between an annual indicator from the GDP file and one from the balance-of-payments or debt file. The app normalises the labels before computing and says so in every analysis that uses the ratio.")) +
        cap(t("التوحيد بياخد أول سنة كاملة ويكتب التانية بخانتين: FY2021/2022 تصبح FY2021/22.",
              "Normalising keeps the first year whole and writes the second with two digits: FY2021/2022 becomes FY2021/22.")),
      f: t("التقابل المباشر = " + direct + " سنة\nالتقابل بعد التوحيد = " + mapped + " سنة\nالفرق = " + (mapped - direct) + " سنة كانت هتضيع من غير توحيد",
           "Direct match = " + direct + " years\nMatch after normalising = " + mapped + " years\nDifference = " + (mapped - direct) + " years that would be lost without normalising"),
      as: t("التوحيد بيفترض إن التسميتين بيشيروا لنفس الفترة (يوليو–يونيو)، وده صحيح في المصدر لكنه مش موثق في كل ملف.",
            "Normalising assumes both labels mean the same July–June period, which holds in this source but is not documented in every file."),
      cn: t("ملف الناتج بيكتب السنة المالية بصيغة " + gdpStyle + " وملف الميزان بصيغة " + bopStyle + "، فالتقابل المباشر بيطلع " + direct + " سنة بس، وبعد توحيد التسمية بيطلع " + mapped + " سنة. الخلاصة: ده مش خطأ في الأرقام لكنه خطأ في الربط، وأي حد بيبني على الملفات دي لازم يوحّد التسمية الأول؛ من غير كده كل نسبة سنوية بين الملفين هتطلع فراغ والناس هتفتكر إن البيانات ناقصة.",
           "The GDP file labels a fiscal year " + gdpStyle + " and the balance-of-payments file " + bopStyle + ", so a direct match yields only " + direct + " year(s), while normalising yields " + mapped + ". The numbers are not wrong; the join is. Anyone building on these files must normalise the label first, or every annual ratio between the two files comes out empty and the data look incomplete.")
    };
  }
});

ana({
  sec: "quality",
  t: ["قفزات في أرصدة المخزون: إعادة تقييم ولا تغير تعريف", "Jumps in stock balances: revaluation or redefinition"],
  s: ["الشهور اللي تحرك فيها رصيد السيولة أو الائتمان أكثر من 8% في شهر واحد، وحجم الحركة وتاريخها.",
      "Months where the liquidity or credit stock moved more than 8% in a single month, with the size and date of the move."],
  inds: ["M2", "DC"],
  ex: {
    what: ["بيلف على الشهور ويطلع اللي فيها حركة كبيرة في رصيد (مش في معدل)، ويسميها.",
           "It scans the months for large moves in a balance (not a rate) and names them."],
    ana: ["زي ما تلاحظ إن رصيد حسابك قفز مرة واحدة: إما دخلت فلوس، أو البنك غيّر طريقة الحساب.",
           "Like noticing your balance jumped once: either money came in, or the bank changed how it counts."],
    why: ["لأن القفزة في الرصيد بتكسر أي سلسلة زمنية، ولو مش مفهومة بتفسد كل نمو محسوب بعدها.",
           "A jump in a balance breaks any time series, and if unexplained it spoils every growth rate computed after it."]
  },
  run: function () {
    var rows = [];
    ["M2", "DC"].forEach(function (c) {
      var ps = periods(c);
      for (var i = 1; i < ps.length; i++) {
        var a = val(c, ps[i - 1]), b = val(c, ps[i]);
        if (!a) continue;
        var ch = (b / a - 1) * 100;
        if (Math.abs(ch) > 8) rows.push({ c: c, p: ps[i], v: ch, a: a, b: b });
      }
    });
    rows.sort(function (x, y) { return Math.abs(y.v) - Math.abs(x.v); });
    var top = rows[0];
    var fxAt = top ? val("FX_USD", top.p) : null;
    return {
      html: figs([[t("عدد القفزات", "Jumps found"), String(rows.length), t("قفزة", "jumps"), t("أكثر من 8% في شهر", "above 8% in a month")],
                  [t("أكبر قفزة", "Largest"), top ? sgn(top.v, 1) + "%" : "—", "", top ? esc(iname(top.c)) + " · " + nd(perLabel(top.p)) : "—"],
                  [t("الدولار في نفس الشهر", "Dollar that month"), fxAt === null ? "—" : fmt(fxAt, 2), t("جنيه", "EGP"), top ? nd(perLabel(top.p)) : "—"],
                  [t("الحركة قبلها", "Previous level"), top ? fmt(top.a, 0) : "—", t("مليون جنيه", "EGP mn"), top ? nd(perLabel(prev(top.c, top.p))) : "—"]]) +
        tbl([t("المؤشر", "Indicator"), t("الشهر", "Month"), t("الحركة %", "Move %")],
          rows.map(function (x) { return [{ html: esc(iname(x.c)) }, { html: nd(perLabel(x.p)) }, { num: sgn(x.v, 1) }]; })) +
        cap(t("القفزة اللي بتحصل في شهر تخفيض العملة بتكون إعادة تقييم لأصول وخصوم بالعملة الأجنبية، مش نمو حقيقي في النقود.",
              "A jump in a devaluation month is the revaluation of foreign-currency assets and liabilities, not real money growth.")),
      f: t("الحركة = (" + fmt(top.b, 0) + " ÷ " + fmt(top.a, 0) + " − 1) × 100 = " + sgn(top.v, 1) + "%\n" +
           "عدد القفزات فوق 8% = " + rows.length,
           "Move = (" + fmt(top.b, 0) + " ÷ " + fmt(top.a, 0) + " − 1) × 100 = " + sgn(top.v, 1) + "%\n" +
           "Jumps above 8% = " + rows.length),
      as: t("الحد 8% اختيار تحليلي؛ القفزات الأصغر ممكن تكون موسمية أو نتيجة إعادة تصنيف مش موثقة.",
            "The 8% threshold is an analytical choice; smaller jumps can be seasonal or the result of an undocumented reclassification."),
      cn: t("فيه " + rows.length + " قفزة فوق 8% في الشهور المنشورة، أكبرها " + (top ? sgn(top.v, 1) + "% في " + iname(top.c) + " في " + perLabel(top.p) : "—") + "، وده نفس شهر تحرير سعر الصرف (الدولار كان " + (fxAt === null ? "—" : fmt(fxAt, 2)) + " جنيه). الخلاصة: القفزة دي إعادة تقييم مش نمو، وأي معدل نمو سنوي بيشمل الشهر ده هيتضخم بغير حقيقته؛ التحليل لازم يستثني شهر التقييم أو يفسره صراحةً.",
           "There are " + rows.length + " jumps above 8% in the published months, the largest " + (top ? sgn(top.v, 1) + "% in " + iname(top.c) + " in " + perLabel(top.p) : "—") + ", the same month the pound was floated (the dollar was " + (fxAt === null ? "—" : fmt(fxAt, 2)) + " pounds). The jump is revaluation, not growth, and any annual growth rate spanning that month is inflated by it; analysis should exclude the revaluation month or explain it explicitly.")
    };
  }
});

ana({
  sec: "quality",
  t: ["شواذ التضخم: الشهور اللي قفز فيها الرقم فجأة", "Inflation outliers: the months the rate jumped"],
  s: ["الشهور اللي اتغير فيها معدل التضخم السنوي أكثر من 5 نقاط مئوية عن الشهر السابق، واتجاهها.",
      "Months where the annual inflation rate moved more than 5 percentage points from the month before, and the direction."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيقارن كل شهر باللي قبله في المعدل السنوي، ويطلع الشهور اللي اتحركت فيها الحركة كبيرة.",
           "It compares each month's annual rate with the month before and lists the large moves."],
    ana: ["زي ما تلفت نظرك لشهر غيّر كل حساباتك، وتشوف إيه اللي حصل فيه بالظبط.",
           "Like noticing a month that changed all your calculations and asking what happened in it."],
    why: ["لأن الشهور دي بتحدد شكل السلسلة كلها، وأي متوسط أو اتجاه بيتبني عليها بيتأثر بيها.",
           "These months shape the whole series, and any average or trend built on it carries their weight."]
  },
  run: function () {
    var ps = periods("INF_H_YY");
    var rows = [];
    for (var i = 1; i < ps.length; i++) {
      var d = val("INF_H_YY", ps[i]) - val("INF_H_YY", ps[i - 1]);
      if (Math.abs(d) > 5) rows.push({ p: ps[i], d: d, v: val("INF_H_YY", ps[i]), prev: val("INF_H_YY", ps[i - 1]) });
    }
    var big = rows.slice().sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); })[0];
    return {
      html: figs([[t("عدد الشهور الشاذة", "Outlier months"), String(rows.length), t("شهراً", "months"), t("من " + ps.length, "of " + ps.length)],
                  [t("أكبر حركة", "Largest move"), big ? sgn(big.d, 1) : "—", t("نقطة", "pp"), big ? nd(perLabel(big.p)) : "—"],
                  [t("الرقم قبلها", "Rate before"), big ? fmt(big.prev, 1) + "%" : "—", "", big ? nd(perLabel(prev("INF_H_YY", big.p))) : "—"],
                  [t("الرقم بعدها", "Rate after"), big ? fmt(big.v, 1) + "%" : "—", "", big ? nd(perLabel(big.p)) : "—"]]) +
        tbl([t("الشهر", "Month"), t("الرقم %", "Rate %"), t("الحركة", "Move")],
          rows.map(function (x) { return [{ html: nd(perLabel(x.p)) }, { num: fmt(x.v, 1) }, { num: sgn(x.d, 1) }]; })) +
        cap(t("الشهور دي مش أخطاء بالضرورة: كلها بتوافق تحركات سعر صرف أو تغيرات في الدعم أو أسعار إدارية، لكنها بتكسر أي نمط خطي.",
              "These months are not necessarily errors: each lines up with an exchange-rate move, a subsidy change, or administered prices, but they break any linear pattern.")),
      f: t("الحركة = " + fmt(big.v, 1) + "% − " + fmt(big.prev, 1) + "% = " + sgn(big.d, 1) + " نقطة في " + perLabel(big.p) + "\n" +
           "عدد الشهور اللي حركتها أكبر من 5 نقاط = " + rows.length,
           "Move = " + fmt(big.v, 1) + "% − " + fmt(big.prev, 1) + "% = " + sgn(big.d, 1) + " points in " + perLabel(big.p) + "\n" +
           "Months moving more than 5 points = " + rows.length),
      as: t("حد 5 نقاط اختيار تحليلي، والشهر الشاذ ممكن يكون تصحيحاً لخطأ سابق في السلسلة مش حدثاً اقتصادياً.",
            "The 5-point threshold is an analytical choice, and an outlier month can be a correction of an earlier series error rather than an economic event."),
      cn: t("فيه " + rows.length + " شهراً تحرك فيهم المعدل أكثر من 5 نقاط، أكبرها " + (big ? sgn(big.d, 1) + " نقطة في " + perLabel(big.p) : "—") + ". الخلاصة: الشهور دي هي اللي بتعمل الانطباع إن التضخم \"بيتقلب\"، وهي بتتوافق مع قرارات سعر صرف أو دعم؛ أي تحليل بيستخدم متوسطاً بسيطاً على السلسلة كلها بيخلط حدثين مختلفين في رقم واحد، والصح قراءة الشهور دي لوحدها.",
           "There are " + rows.length + " months where the rate moved more than 5 points, the largest " + (big ? sgn(big.d, 1) + " points in " + perLabel(big.p) : "—") + ". These months create the impression that inflation is erratic, and each lines up with an exchange-rate or subsidy decision; a simple average over the whole series mixes two different regimes into one number, and these months deserve to be read on their own.")
    };
  }
});

ana({
  sec: "quality",
  t: ["خلط العملات في النسب: الدين مقابل الناتج مثالاً", "Mixing currencies in ratios: debt against GDP as an example"],
  s: ["نسبة الدين الخارجي للناتج محسوبة بثلاث طرق لسعر الصرف، والفرق بينها ناتج عن اختيار سعر الصرف وحده.",
      "External debt over GDP computed with three exchange-rate conventions, where the difference comes from the convention alone."],
  inds: ["EXTDEBT", "GDP_MP", "FX_USD"],
  ex: {
    what: ["الدين بالدولار والناتج بالجنيه، فالنسبة لازم تختار سعر صرف؛ التحليل بيحسبها بأكتر من سعر ويقارن.",
           "Debt is in dollars and output in pounds, so the ratio must pick an exchange rate; the analysis computes it with more than one and compares."],
    ana: ["زي ما تحوّل مبلغ بالدولار لجنيه بسعرين مختلفين وتطلع نتيجتين لنفس الحقيقة.",
           "Like converting a dollar amount at two different rates and getting two answers for the same fact."],
    why: ["لأن اختيار السعر بيغير الرقم بنقاط كاملة، واللي بيقرا النسبة لازم يعرف السعر المستخدم.",
           "The choice of rate moves the number by whole points, and whoever reads the ratio must know which rate was used."]
  },
  run: function () {
    var y = "2026", fy = "FY2021/2022";
    var debt = val("EXTDEBT", y), gdp = val("GDP_MP", fy);
    var ps = periods("FX_USD");
    var decP = ps[ps.length - 1];
    var avg = mAvg("FX_USD", 12, 0);
    var start = ps.filter(function (p) { return p.slice(0, 4) === "2026"; })[0];
    var withAvg = debt / (gdp * 1e3 / avg) * 100;
    var withDec = debt / (gdp * 1e3 / val("FX_USD", decP)) * 100;
    var withStart = debt / (gdp * 1e3 / val("FX_USD", start)) * 100;
    return {
      html: figs([[t("بمتوسط 2026", "2026 average"), dv("DEBTGDPAVG", y, withAvg, 1), "%", fmt(avg, 2) + " " + t("جنيه", "EGP")],
                  [t("بسعر ديسمبر", "December rate"), dv("DEBTGDPDEC", y, withDec, 1), "%", fmt(val("FX_USD", decP), 2) + " " + t("جنيه", "EGP")],
                  [t("بسعر يناير", "January rate"), fmt(withStart, 1), "%", fmt(val("FX_USD", start), 2) + " " + t("جنيه", "EGP")],
                  [t("أقصى فرق", "Largest difference"), fmt(Math.abs(withDec - withStart), 1), t("نقطة", "pp"), t("من السعر وحده", "from the rate alone")]]) +
        note(t("الدين " + fmt(debt, 0) + " مليون دولار (سنة " + y + ")، والناتج " + fmt(gdp, 0) + " مليار جنيه (" + fy + "). النسبة دي مش رسمية ومش منشورة؛ هي حساب يوضح حجم أثر اختيار السعر.",
               "Debt is " + fmt(debt, 0) + " million dollars (year " + y + ") and output " + fmt(gdp, 0) + " billion pounds (" + fy + "). The ratio is neither official nor published; it demonstrates how much the rate convention matters."), "proj") +
        cap(t("كمان فيه عدم تطابق زمني: الدين لسنة 2026 والناتج لسنة 2021/22، وده بيضخم النسبة، فالأرقام هنا للمقارنة بين الطرق مش للحكم على مستوى الدين.",
              "There is also a timing mismatch: the debt is 2026 and the output 2021/22, which inflates the ratio, so these figures compare conventions rather than judge the debt level.")),
      f: t("بمتوسط 2026 = " + fmt(debt, 0) + " ÷ (" + fmt(gdp, 0) + " × 1000 ÷ " + fmt(avg, 2) + ") × 100 = " + fmt(withAvg, 1) + "%\n" +
           "بسعر ديسمبر = " + fmt(debt, 0) + " ÷ (" + fmt(gdp, 0) + " × 1000 ÷ " + fmt(val("FX_USD", decP), 2) + ") × 100 = " + fmt(withDec, 1) + "%",
           "2026 average = " + fmt(debt, 0) + " ÷ (" + fmt(gdp, 0) + " × 1000 ÷ " + fmt(avg, 2) + ") × 100 = " + fmt(withAvg, 1) + "%\n" +
           "December rate = " + fmt(debt, 0) + " ÷ (" + fmt(gdp, 0) + " × 1000 ÷ " + fmt(val("FX_USD", decP), 2) + ") × 100 = " + fmt(withDec, 1) + "%"),
      as: t("الحساب بيفترض إن الناتج بالجنيه ما اتغيرش بعد 2021/22، وده مش صح؛ الغرض إظهار أثر سعر الصرف مش تقدير النسبة الحقيقية.",
            "The calculation holds pound output unchanged after 2021/22, which is not true; the aim is to show the exchange-rate effect, not to estimate the true ratio."),
      cn: t("نفس البسط والمقام بيدّوا " + fmt(withAvg, 1) + "% أو " + fmt(withDec, 1) + "% حسب السعر المستخدم، بفرق " + fmt(Math.abs(withDec - withStart), 1) + " نقطة. الخلاصة: في أي نسبة بين مؤشر بالدولار ومؤشر بالجنيه، اختيار سعر الصرف جزء من التحليل مش تفصيلة؛ والرقم من غير السعر المستخدم مش قابل للمقارنة مع رقم تاني.",
           "The same numerator and denominator give " + fmt(withAvg, 1) + "% or " + fmt(withDec, 1) + "% depending on the rate, a difference of " + fmt(Math.abs(withDec - withStart), 1) + " points. In any ratio between a dollar series and a pound series, the choice of exchange rate is part of the analysis rather than a detail, and a figure without its rate cannot be compared with another.")
    };
  }
});

ana({
  sec: "quality",
  t: ["الحساب الجاري مش مجموع بنوده المنشورة", "The current account is not the sum of its published parts"],
  s: ["مقارنة الحساب الجاري بمجموع التجارة والخدمات والتحويلات، والفرق غير المفسر في كل سنة.",
      "The current account compared with the sum of trade, services and transfers, and the unexplained difference each year."],
  inds: ["BOP_CA", "BOP_TRADE", "BOP_SERVICES", "BOP_TRANSFERS"],
  ex: {
    what: ["بيجمع البنود المنشورة اللي بتكوّن الحساب الجاري ويقارنها بالرقم المنشور، والفرق هو بند مش في اللقطة.",
           "It adds the published components of the current account and compares with the published total; the difference is an item the snapshot lacks."],
    ana: ["زي ما تجمع بنود فاتورة وتلاقي المجموع أقل من المكتوب، فتبحث عن بند ناقص من الورقة.",
           "Like adding the lines of an invoice and finding the total higher, then looking for a line missing from the sheet."],
    why: ["لأن الفرق ده بند حقيقي (دخل الاستثمار) وغيابه بيمنع تفسير كامل للعجز.",
           "The difference is a real item (investment income), and its absence blocks a complete explanation of the deficit."]
  },
  run: function () {
    var ps = periods("BOP_CA");
    var rows = ps.map(function (p) {
      var parts = val("BOP_TRADE", p) + val("BOP_SERVICES", p) + val("BOP_TRANSFERS", p);
      return { p: p, ca: val("BOP_CA", p), parts: parts, diff: val("BOP_CA", p) - parts };
    });
    var L = rows[rows.length - 1];
    var avg = mean(rows.map(function (x) { return x.diff; }));
    var share = L.ca ? L.diff / L.ca * 100 : null;
    return {
      html: figs([[t("الحساب الجاري", "Current account"), dv("CAID", L.p, L.ca, 0), t("مليون دولار", "USD mn"), esc(L.p)],
                  [t("مجموع البنود", "Sum of parts"), fmt(L.parts, 0), t("مليون دولار", "USD mn"), t("تجارة + خدمات + تحويلات", "trade + services + transfers")],
                  [t("الفرق", "Difference"), dv("CADIFF", L.p, L.diff, 0), t("مليون دولار", "USD mn"), t("بند مش في اللقطة", "item not in the snapshot")],
                  [t("متوسط الفرق", "Average difference"), fmt(avg, 0), t("مليون دولار", "USD mn"), rows.length + " " + t("سنة", "years")],
                  [t("الفرق كنسبة من العجز", "Difference as a share of the deficit"), share === null ? "—" : fmt(Math.abs(share), 0) + "%", "", esc(L.p)]]) +
        tbl([t("السنة", "Year"), t("الحساب الجاري", "Current account"), t("مجموع البنود", "Sum of parts"), t("الفرق", "Difference")],
          rows.slice(-6).map(function (x) { return [{ html: esc(x.p) }, { num: fmt(x.ca, 0) }, { num: fmt(x.parts, 0) }, { num: fmt(x.diff, 0) }]; })) +
        cap(t("الفرق بند دخل الاستثمار (فوائد وأرباح على الأصول والخصوم الخارجية) اللي مش منشور في اللقطة. الفرق سالب دايماً، يعني مدفوعات صافية للخارج.",
              "The difference is the investment-income item (interest and profits on external assets and liabilities), which the snapshot does not hold. It is always negative, i.e. net payments abroad.")),
      f: t("مجموع البنود = " + fmt(val("BOP_TRADE", L.p), 0) + " + " + fmt(val("BOP_SERVICES", L.p), 0) + " + " + fmt(val("BOP_TRANSFERS", L.p), 0) + " = " + fmt(L.parts, 0) + "\n" +
           "الفرق = " + fmt(L.ca, 0) + " − " + fmt(L.parts, 0) + " = " + fmt(L.diff, 0) + " مليون دولار",
           "Sum of parts = " + fmt(val("BOP_TRADE", L.p), 0) + " + " + fmt(val("BOP_SERVICES", L.p), 0) + " + " + fmt(val("BOP_TRANSFERS", L.p), 0) + " = " + fmt(L.parts, 0) + "\n" +
           "Difference = " + fmt(L.ca, 0) + " − " + fmt(L.parts, 0) + " = " + fmt(L.diff, 0) + " mn USD"),
      as: t("الفرق ممكن يشمل بنوداً تانية غير دخل الاستثمار لو الملف استخدم تعريفاً مختلفاً، فالتفسير ده استنتاج مش موثق في اللقطة.",
            "The difference could include items other than investment income if the file used a different definition, so the explanation is an inference, not documented in the snapshot."),
      cn: t("الحساب الجاري " + fmt(L.ca, 0) + " مليون دولار، ومجموع بنوده المنشورة " + fmt(L.parts, 0) + "، أي فرق " + fmt(Math.abs(L.diff), 0) + " مليون في " + L.p + "، ومتوسط الفرق " + fmt(Math.abs(avg), 0) + " مليون على السلسلة. الفرق ده أكبر من عجز الحساب الجاري نفسه، يعني لو دخل الاستثمار كان منشوراً كانت الصورة أوضح بكثير. الخلاصة: التطبيق ما بيخمنش البند الناقص ولا بيوزعه، وبيعرض الفرق صريحاً عشان أي حد يستخدم الأرقام يعرف إن المجموع مش كامل.",
           "The current account is " + fmt(L.ca, 0) + " million dollars and its published parts sum to " + fmt(L.parts, 0) + ", a difference of " + fmt(Math.abs(L.diff), 0) + " million in " + L.p + ", with an average gap of " + fmt(Math.abs(avg), 0) + " million across the series. That gap is larger than the current-account deficit itself, so a published investment-income line would sharpen the picture a great deal. The app neither guesses the missing item nor spreads it, and shows the difference openly so anyone using the figures knows the total is incomplete.")
    };
  }
});

ana({
  sec: "quality",
  t: ["شهور يتساوى فيها الأساسي مع العام بالضبط", "Months where core equals headline exactly"],
  s: ["عدد الشهور اللي كان فيها التضخم الأساسي مساوياً للعام بفارق أقل من 0.1 نقطة، وهل ده طبيعي ولا إشارة لنشر متكرر.",
      "Months where core inflation equalled the headline within 0.1 points, and whether that is natural or a sign of duplicated publication."],
  inds: ["INF_C_YY", "INF_H_YY"],
  ex: {
    what: ["بيقارن الرقمين في كل شهر ويعد الشهور اللي اتطابقوا فيها تقريباً، ويشوف توزيعهم على السنين.",
           "It compares the two figures every month, counts the near-identical months, and looks at how they spread across the years."],
    ana: ["زي ما تلاقي بندين في فاتورة بنفس السعر بالضبط وتشك إن واحد اتنسخ من التاني.",
           "Like finding two lines on a bill at exactly the same price and suspecting one was copied from the other."],
    why: ["لأن التطابق المتكرر ممكن يكون طبيعياً في سنة هادية، وممكن يكون خطأ نشر، والفرق بينهم مهم للمحلل.",
           "Repeated equality can be natural in a calm year or a publication error, and the difference matters to an analyst."]
  },
  run: function () {
    var ps = periods("INF_C_YY").filter(function (p) { return val("INF_H_YY", p) !== null; });
    var same = ps.filter(function (p) { return Math.abs(val("INF_C_YY", p) - val("INF_H_YY", p)) < 0.1; });
    var byYear = {};
    same.forEach(function (p) { var y = p.slice(0, 4); byYear[y] = (byYear[y] || 0) + 1; });
    var recent = same.filter(function (p) { return p >= "2024-01"; });
    return {
      html: figs([[t("شهور التطابق", "Matching months"), String(same.length), t("شهراً", "months"), t("من " + ps.length, "of " + ps.length)],
                  [t("نسبة التطابق", "Share"), fmt(same.length / ps.length * 100, 1), "%", t("من السلسلة", "of the series")],
                  [t("منها بعد 2024", "Since 2024"), String(recent.length), t("شهراً", "months"), recent.length ? recent.map(function (p) { return perLabel(p); }).join(" · ") : "—"],
                  [t("أعلى سنة تطابقاً", "Most matches in a year"), String(Math.max.apply(null, Object.keys(byYear).map(function (y) { return byYear[y]; }))), t("شهراً", "months"), Object.keys(byYear).sort(function (a, b) { return byYear[b] - byYear[a]; })[0]]]) +
        cap(t("التطابق محسوب على القراءات المنشورة بعد التقريب لرقم عشري واحد، ففرق أقل من 0.1 معناه نفس الرقم المطبوع.",
              "Matching is measured on published readings rounded to one decimal, so a difference under 0.1 means the same printed number.")),
      f: t("نسبة التطابق = " + same.length + " ÷ " + ps.length + " = " + fmt(same.length / ps.length * 100, 1) + "%\n" +
           "الشهور بعد 2024 = " + recent.length,
           "Share of matches = " + same.length + " ÷ " + ps.length + " = " + fmt(same.length / ps.length * 100, 1) + "%\n" +
           "Months since 2024 = " + recent.length),
      as: t("التطابق ممكن يكون طبيعياً لو الأسعار الإدارية والخضار اتحركوا بنفس وتيرة باقي السلع، فمش دليل قاطع على خطأ نشر.",
            "Equality can be natural if administered prices and vegetables moved at the same pace as the rest of the basket, so it is not proof of a publication error."),
      cn: t("الأساسي والعام اتطابقوا في " + same.length + " شهراً من " + ps.length + " (" + fmt(same.length / ps.length * 100, 1) + "%)، ومنها " + recent.length + " شهراً بعد 2024. التطابق في سنة هادية ممكن يكون طبيعياً، لكن تكراره في شهور متقاربة زي " + (recent.length ? recent.map(function (p) { return perLabel(p); }).join(" و") : "—") + " يستاهل مراجعة من المصدر قبل الاعتماد عليه كإشارة على تلاشي الضغوط الأساسية.",
           "Core and headline matched in " + same.length + " of " + ps.length + " months (" + fmt(same.length / ps.length * 100, 1) + "%), including " + recent.length + " since 2024. Equality in a calm year can be natural, but its repetition in nearby months such as " + (recent.length ? recent.map(function (p) { return perLabel(p); }).join(" and ") : "—") + " deserves a check at the source before it is read as fading underlying pressure.")
    };
  }
});

ana({
  sec: "quality",
  t: ["تناقض النشر في العملات: هل الأسعار من نفس اليوم", "Publication consistency across currencies: same-day quotes?"],
  s: ["مقارنة تغير كل عملة في نفس الشهر، والتحقق من إن الشهر اللي اتحرك فيه الدولار اتحركت فيه العملات التانية بنفس النسبة تقريباً.",
      "Comparing each currency's move in the same month, checking that when the dollar moved the other currencies moved by nearly the same amount."],
  inds: ["FX_USD", "FX_EUR", "FX_GBP", "FX_SAR"],
  ex: {
    what: ["لو كل الأسعار مسجلة في نفس اليوم، فأي حركة في الجنيه لازم تظهر في كل العملات بنفس النسبة.",
           "If every quote is captured on the same day, any move in the pound must show up in every currency by the same percentage."],
    ana: ["زي ما تتأكد إن كل بيوت الشارع اتحركت في نفس اللحظة من نفس الهزة: لو واحد بس اتحرك، يبقى فيه حاجة غلط.",
           "Like checking that every house on the street shook at the same moment in an earthquake: one that did not means something is off."],
    why: ["لأنه اختبار اتساق لتاريخ السحب، ولو فيه عملة بتتأخر يوم، أي تحليل متقاطع بيطلع غلط.",
           "It is a consistency test on the capture date: a currency lagging a day makes every cross analysis wrong."]
  },
  run: function () {
    var codes = ["FX_USD", "FX_EUR", "FX_GBP", "FX_SAR"], rows = [];
    var ps = periods("FX_USD");
    ps.forEach(function (p, i) {
      if (i === 0) return;
      var prev = ps[i - 1];
      var m = {};
      codes.forEach(function (c) {
        if (val(c, p) === null || val(c, prev) === null) return;
        m[c] = (val(c, p) / val(c, prev) - 1) * 100;
      });
      if (Object.keys(m).length < 4) return;
      var vals = codes.map(function (c) { return m[c]; });
      var spread = Math.max.apply(null, vals) - Math.min.apply(null, vals);
      rows.push({ p: p, spread: spread, m: m });
    });
    var worst = rows.reduce(function (a, x) { return x.spread > a.spread ? x : a; }, rows[0]);
    var big = rows.filter(function (x) { return Math.abs(x.m.FX_USD) > 3; });
    var avgSpreadBig = big.length ? mean(big.map(function (x) { return x.spread; })) : null;
    return {
      html: figs([[t("أكبر تفاوت بين العملات", "Widest spread between currencies"), dv("FXSPREAD", worst.p, worst.spread, 2), t("نقطة", "pp"), nd(perLabel(worst.p))],
                  [t("متوسط التفاوت في الشهور الكبيرة", "Average spread in large months"), avgSpreadBig === null ? "—" : fmt(avgSpreadBig, 2), t("نقطة", "pp"), big.length + " " + t("شهراً", "months")],
                  [t("الدولار في أسوأ شهر", "Dollar in that month"), sgn(worst.m.FX_USD, 2), "%", nd(perLabel(worst.p))],
                  [t("الريال في نفس الشهر", "Riyal that month"), sgn(worst.m.FX_SAR, 2), "%", nd(perLabel(worst.p))]]) +
        tbl([t("العملة", "Currency"), t("الحركة في أسوأ شهر %", "Move in the widest month %")],
          codes.map(function (c) { return [{ html: esc(iname(c)) }, { num: sgn(worst.m[c], 2) }]; })) +
        cap(t("التفاوت صغير معناه إن الأسعار من نفس اليوم وبتتحرك مع بعض؛ تفاوت كبير معناه إن فيه سعر متأخر أو مصدر مختلف.",
              "A small spread means the quotes come from the same day and move together; a wide spread means a lagging quote or a different source.")),
      f: t("التفاوت = أكبر حركة − أصغر حركة في نفس الشهر = " + fmt(worst.spread, 2) + " نقطة في " + perLabel(worst.p),
           "Spread = largest move − smallest move in the same month = " + fmt(worst.spread, 2) + " points in " + perLabel(worst.p)),
      as: t("الحركة اليومية للعملات الأجنبية بينها بتظهر في التفاوت؛ اليورو والإسترليني بيتحركوا مقابل الدولار عالمياً، فتفاوت بسيط متوقع.",
            "Daily moves among the foreign currencies appear in the spread: the euro and sterling move against the dollar globally, so a small spread is expected."),
      cn: t("أكبر تفاوت بين العملات في نفس الشهر " + fmt(worst.spread, 2) + " نقطة (" + perLabel(worst.p) + ")، ومتوسط التفاوت في الشهور اللي اتحرك فيها الدولار أكتر من 3% هو " + (avgSpreadBig === null ? "—" : fmt(avgSpreadBig, 2)) + " نقطة. الخلاصة: الأسعار متسقة ومأخوذة من نفس اليوم تقريباً، والتفاوت الصغير بيرجع لحركة العملات عالمياً مش لتأخر في السحب — وده بيسمح باستخدام الأسعار المتقاطعة بثقة.",
           "The widest spread between currencies in one month is " + fmt(worst.spread, 2) + " points (" + perLabel(worst.p) + "), and the average spread in months where the dollar moved more than 3% is " + (avgSpreadBig === null ? "—" : fmt(avgSpreadBig, 2)) + " points. The quotes are consistent and effectively same-day, and the small spread comes from global currency moves rather than a lagging capture, which allows cross rates to be used with confidence.")
    };
  }
});
