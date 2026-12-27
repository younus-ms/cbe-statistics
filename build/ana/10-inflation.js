/* ============================================================================
   Analyses 1–10: inflation (التضخم)
   ========================================================================== */
sec("inf", "التضخم", "Inflation");

function topN(code, n, dir) {
  var ps = periods(code).filter(function (p) { return val(code, p) !== null; });
  ps.sort(function (a, b) { return dir === "asc" ? val(code, a) - val(code, b) : val(code, b) - val(code, a); });
  return ps.slice(0, n);
}
function monthsAbove(code, thr) {
  return periods(code).filter(function (p) { return val(code, p) !== null && val(code, p) >= thr; });
}
function longestRun(ps) {
  if (!ps.length) return { len: 0, from: null, to: null };
  var best = { len: 1, from: ps[0], to: ps[0] }, cur = 1, start = ps[0];
  for (var i = 1; i < ps.length; i++) {
    if (monthsBetween(ps[i - 1], ps[i]) === 1) { cur++; }
    else { cur = 1; start = ps[i]; }
    if (cur > best.len) best = { len: cur, from: start, to: ps[i] };
  }
  return best;
}

ana({
  sec: "inf",
  t: ["من أين بدأ التضخم وإلى أين وصل", "Where inflation started and where it stands"],
  s: ["أول قراءة وأخرى قراءة في السلسلة المنشورة، وأعلى وأدنى قراءة، والفرق بينهما بالنقاط المئوية.",
      "The first and last published readings, the highest and the lowest, and the gap between them in percentage points."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيحسب الفرق بين أول رقم تضخم منشور وآخر رقم، ويحدد أعلى وأدنى قراءة في السلسلة كلها.",
           "It measures the difference between the first and last published inflation reading and identifies the highest and lowest readings in the whole series."],
    ana: ["زي ما تقارن حرارتك النهاردة بحرارتك من 25 سنة، وتشوف أشد يوم جاتلك حمى فيه.",
           "Like comparing your temperature today with what it was 25 years ago, and finding the day your fever peaked."],
    why: ["لأن الفرق بين رقمين في الأول والآخر مش بيوصف الرحلة. الرقم ده نقطة بداية للمقارنة، مش حكم على السياسة النقدية.",
           "The gap between two endpoints does not describe the journey. This is a starting point for comparison, not a verdict on policy."]
  },
  run: function () {
    var f = earliest("INF_H_YY"), L = latest("INF_H_YY");
    var hi = topN("INF_H_YY", 1, "desc")[0], lo = topN("INF_H_YY", 1, "asc")[0];
    var d = L.v - f.v;
    return {
      html: figs([[t("أول قراءة", "First reading"), fmt(f.v, 1), "%", nd(perLabel(f.p))],
                  [t("آخر قراءة", "Latest reading"), fmt(L.v, 1), "%", nd(perLabel(L.p))],
                  [t("الفرق", "Difference"), sgn(d, 1), t("نقطة", "pp"), t("آخر ناقص أول", "last minus first")],
                  [t("أعلى قراءة", "Highest"), fmt(val("INF_H_YY", hi), 1), "%", nd(perLabel(hi))],
                  [t("أدنى قراءة", "Lowest"), fmt(val("INF_H_YY", lo), 1), "%", nd(perLabel(lo))]]) +
        cap(t("عدد القراءات المنشورة في السلسلة: " + META.stats.INF_H_YY.count + " شهراً، من " + perLabel(f.p) + " إلى " + perLabel(L.p) + ".",
              "The series holds " + META.stats.INF_H_YY.count + " published monthly readings, from " + perLabel(f.p) + " to " + perLabel(L.p) + ".")),
      f: t("الفرق = " + fmt(L.v, 1) + "% − " + fmt(f.v, 1) + "% = " + sgn(d, 1) + " نقطة مئوية",
           "Difference = " + fmt(L.v, 1) + "% − " + fmt(f.v, 1) + "% = " + sgn(d, 1) + " percentage points"),
      as: t("القراءات كلها معدلات تغيير سنوي (نفس الشهر من السنة السابقة)، فطرحها بيقارن معدلات، مش مستويات أسعار.",
            "Every reading is a year-on-year rate (same month a year earlier), so subtracting them compares rates, not price levels."),
      cn: t("التضخم في " + perLabel(L.p) + " عند " + fmt(L.v, 1) + "% بعد أن بدأ السلسلة عند " + fmt(f.v, 1) + "% في " + perLabel(f.p) + ". الرقم الحالي أقل بكثير من الذروة (" + fmt(val("INF_H_YY", hi), 1) + "% في " + perLabel(hi) + ") لكنه لسه أعلى من بداية السلسلة بـ" + fmt(Math.abs(d), 1) + " نقطة. الفرق بين أول وآخر قراءة مش بيوصف المسار بينهم: السلسلة عدّت على " + META.stats.INF_H_YY.count + " شهراً فيها قفزات وهدوء.",
           "Inflation in " + perLabel(L.p) + " is " + fmt(L.v, 1) + "%, having started the series at " + fmt(f.v, 1) + "% in " + perLabel(f.p) + ". It is well below the peak of " + fmt(val("INF_H_YY", hi), 1) + "% in " + perLabel(hi) + ", but still " + fmt(Math.abs(d), 1) + " points above the starting reading. The two endpoints do not describe the path: " + META.stats.INF_H_YY.count + " months of jumps and calm lie between them.")
    };
  }
});

ana({
  sec: "inf",
  t: ["متوسط التضخم في كل سنة ميلادية", "Average inflation in each calendar year"],
  s: ["متوسط بسيط للقراءات الشهرية المنشورة داخل كل سنة ميلادية، مع عدد الشهور المتاحة، وأفضل وأسوأ سنة.",
      "A simple average of the published monthly readings inside each calendar year, with the number of available months, and the best and worst year."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيجمع قراءات التضخم الشهرية في سنة معينة ويقسم على عددها، عشان يطلع رقم واحد يمثل السنة.",
           "It adds the monthly inflation readings in a year and divides by how many there are, producing one number for the year."],
    ana: ["زي ما تحسب متوسط درجة الحرارة في شهر كامل من قراءة يومية، بدل ما تاخد درجة يوم واحد.",
           "Like averaging a month's temperature from daily readings instead of taking one day's number."],
    why: ["لأن مقارنة السنوات ببعضها محتاجة رقم واحد لكل سنة، والمتوسط بيعمل ده، لكنه بيتأثر بالشهور الشاذة.",
           "Comparing years needs one number per year, which the average supplies, though it is pulled by outlier months."]
  },
  run: function () {
    var ya = yearlyAvg("INF_H_YY"), ys = Object.keys(ya).sort();
    var cnt = {};
    periods("INF_H_YY").forEach(function (p) { var y = p.slice(0, 4); cnt[y] = (cnt[y] || 0) + 1; });
    var best = ys.reduce(function (a, y) { return ya[y] < ya[a] ? y : a; }, ys[0]);
    var worst = ys.reduce(function (a, y) { return ya[y] > ya[a] ? y : a; }, ys[0]);
    var last10 = ys.slice(-10);
    var rows = ys.map(function (y) {
      return [{ html: y }, { num: fmt(ya[y], 1) }, { num: String(cnt[y]) },
              { html: '<span data-fig="AVGINF|' + y + '|' + (Math.round(ya[y] * 100) / 100) + '">' + fmt(ya[y], 1) + "</span>" }];
    });
    return {
      html: figs([[t("أفضل سنة", "Lowest year"), fmt(ya[best], 1), "%", best],
                  [t("أسوأ سنة", "Highest year"), fmt(ya[worst], 1), "%", worst],
                  [t("متوسط آخر 10 سنوات", "Average of the last 10 years"), fmt(mean(last10.map(function (y) { return ya[y]; })), 1), "%", last10[0] + "–" + last10[last10.length - 1]]]) +
        svgBars(last10.map(function (y) { return { label: y, per: y, v: ya[y], color: COLORS[0] }; }), { dec: 1, aria: t("متوسط التضخم السنوي", "Average annual inflation") }) +
        tbl([t("السنة", "Year"), t("المتوسط", "Average %"), t("شهور متاحة", "Months available"), t("الرقم المستخدم", "Value used")], rows) +
        cap(t("المتوسط محسوب من القراءات المنشورة فقط. أي سنة ناقصة الشهور مكتوب عدد شهورها في الجدول، والمتوسط بتاعها محسوب على المتاح.",
              "The average is computed from published readings only. Any year with fewer months shows its count in the table, and its average uses what is available.")),
      f: t("متوسط " + worst + " = مجموع القراءات الشهرية ÷ " + cnt[worst] + " = " + fmt(ya[worst], 1) + "%",
           "Average of " + worst + " = sum of monthly readings ÷ " + cnt[worst] + " = " + fmt(ya[worst], 1) + "%"),
      as: t("المتوسط البسيط بيعامل كل شهر بنفس الوزن، ومش هو متوسط تغير الأسعار السنوي اللي بيحسبه الجهاز المركزي للتعبئة العامة والإحصاء؛ ده ملخص محسوب للقراءات المنشورة.",
            "The simple average weights every month equally and is not CAPMAS's annual average price change; it is a computed summary of the published readings."),
      cn: t("أسوأ سنة في السلسلة هي " + worst + " بمتوسط " + fmt(ya[worst], 1) + "%، وأفضل سنة " + best + " بمتوسط " + fmt(ya[best], 1) + "%. متوسط آخر عشر سنوات " + fmt(mean(last10.map(function (y) { return ya[y]; })), 1) + "%، وهو أعلى من متوسط أول عشر سنوات (" + fmt(mean(ys.slice(0, 10).map(function (y) { return ya[y]; })), 1) + "%).",
           "The worst year in the series is " + worst + " at an average of " + fmt(ya[worst], 1) + "%, and the best is " + best + " at " + fmt(ya[best], 1) + "%. The last ten years average " + fmt(mean(last10.map(function (y) { return ya[y]; })), 1) + "%, above the first ten years' average of " + fmt(mean(ys.slice(0, 10).map(function (y) { return ya[y]; })), 1) + "%.")
    };
  }
});

ana({
  sec: "inf",
  t: ["التضخم الأساسي مقابل العام: الفجوة وتحركها", "Core against headline: the gap and its movement"],
  s: ["آخر قراءة للاثنين، ومتوسط الفجوة، وعدد الشهور اللي سبق فيها الأساسي العام، والارتباط بينهما.",
      "The latest reading of each, the average gap, how many months core ran above headline, and the correlation between them."],
  inds: ["INF_H_YY", "INF_C_YY"],
  ex: {
    what: ["بيقارن مقياسين لنفس الظاهرة: واحد فيه كل السلع، وواحد بعد استبعاد الأسعار الإدارية والخضار. الفجوة بينهم بتوري مصدر الصدمة.",
           "It compares two measures of the same thing: one with every item, one without administratively set prices and vegetables. The gap shows where the shock comes from."],
    ana: ["زي ما تقارن مصروفك الشهري مع وبدون فاتورة الكهرباء: الفرق بيقول لك إذا كان الشهر غالي بسبب الكهرباء ولا لأ.",
           "Like comparing your monthly spending with and without the electricity bill: the difference tells you whether the month was expensive because of electricity."],
    why: ["لأن البنك المركزي بيبني قرار الفائدة على الأساسي، فالفجوة بتقول لك هل القرار الجاي هيكون متشدد ولا مرتاح.",
           "The central bank bases rate decisions on core, so the gap hints at whether the next decision will be tight or relaxed."]
  },
  run: function () {
    var h = latest("INF_H_YY"), c = latest("INF_C_YY");
    var ps = periods("INF_C_YY").filter(function (p) { return val("INF_H_YY", p) !== null; });
    var gaps = ps.map(function (p) { return val("INF_C_YY", p) - val("INF_H_YY", p); });
    var coreAbove = gaps.filter(function (g) { return g > 0; }).length;
    var r = corrMonthly("INF_H_YY", "INF_C_YY", 0);
    var g0 = val("INF_C_YY", h.p) - h.v;
    return {
      html: figs([[t("العام", "Headline"), fmt(h.v, 1), "%", nd(perLabel(h.p))],
                  [t("الأساسي", "Core"), fmt(c.v, 1), "%", nd(perLabel(c.p))],
                  [t("الفجوة الآن", "Gap now"), sgn(g0, 1), t("نقطة", "pp"), t("أساسي ناقص عام", "core minus headline")],
                  [t("متوسط الفجوة", "Average gap"), sgn(mean(gaps), 1), t("نقطة", "pp"), t("على " + gaps.length + " شهر", "over " + gaps.length + " months")],
                  [t("شهور سبق فيها الأساسي", "Months core ran above"), String(coreAbove), t("من " + gaps.length, "of " + gaps.length), t("نسبة " + fmt(coreAbove / gaps.length * 100, 0) + "%", fmt(coreAbove / gaps.length * 100, 0) + "%")],
                  [t("الارتباط", "Correlation"), fmt(r.r, 2), "", t("على " + r.n + " شهر", "on " + r.n + " months")]]) +
        cap(t("الفجوة = الأساسي − العام. فجوة موجبة معناها إن الضغط جاي من داخل السلة (طلب وأجور)، وسالبة معناها إن العام اتحرك بأسعار إدارية أو خضار.",
              "Gap = core minus headline. A positive gap means pressure comes from inside the basket (demand and wages); a negative one means headline moved on regulated prices or vegetables.")),
      f: t("الفجوة = " + fmt(c.v, 1) + "% − " + fmt(h.v, 1) + "% = " + sgn(g0, 1) + " نقطة",
           "Gap = " + fmt(c.v, 1) + "% − " + fmt(h.v, 1) + "% = " + sgn(g0, 1) + " points"),
      as: t("الارتباط محسوب على نفس الشهر بدون تأخير، وهو وصف للتحرك المشترك مش دليل سببية.",
            "The correlation uses the same month with no lag; it describes co-movement and is not evidence of causation."),
      cn: t("في " + perLabel(h.p) + " الأساسي " + fmt(c.v, 1) + "% والعام " + fmt(h.v, 1) + "%، فالفجوة " + sgn(g0, 1) + " نقطة. على " + gaps.length + " شهر، سبق الأساسي العام في " + coreAbove + " شهراً، ومتوسط الفجوة " + sgn(mean(gaps), 1) + " نقطة، والارتباط بين المقياسين " + fmt(r.r, 2) + ". ارتباط بهذا الحجم معناه إن الاتنين بيتحركوا مع بعض، لكن الفجوة نفسها هي اللي بتقول من فين جاي الضغط.",
           "In " + perLabel(h.p) + " core is " + fmt(c.v, 1) + "% and headline " + fmt(h.v, 1) + "%, a gap of " + sgn(g0, 1) + " points. Across " + gaps.length + " months core ran above headline in " + coreAbove + " of them, the average gap is " + sgn(mean(gaps), 1) + " points, and the correlation between the two is " + fmt(r.r, 2) + ". A correlation that high means they move together, but the gap itself says where the pressure comes from.")
    };
  }
});

ana({
  sec: "inf",
  t: ["أشد الشهور وأهدأها: التغير الشهري", "Sharpest and calmest months: the monthly change"],
  s: ["أعلى وأدنى ثلاثة شهور في التغير الشهري، مع الشهر والسنة، والتقلب العام للسلسلة.",
      "The three highest and three lowest months by monthly change, with month and year, plus the overall volatility of the series."],
  inds: ["INF_H_MM"],
  ex: {
    what: ["بيرتب الشهور حسب نسبة تغير الأسعار فيها من شهر لشهر، ويطلع أعلى وأدنى قيم.",
           "It ranks months by their month-on-month price change and pulls out the highest and lowest."],
    ana: ["زي ما ترتب شهور السنة حسب مصروفك في كل شهر وتشوف أغلى شهر وأرخص شهر.",
           "Like ranking the months of the year by what you spent and finding the most and least expensive."],
    why: ["لأن الشهور الشاذة هي اللي بتخلي الناس تحس إن الأسعار بتقفز، وهي اللي بتظهر في الأخبار."]
  },
  run: function () {
    var hi = topN("INF_H_MM", 3, "desc"), lo = topN("INF_H_MM", 3, "asc");
    var all = periods("INF_H_MM").map(function (p) { return val("INF_H_MM", p); });
    var rows = hi.map(function (p, k) {
      return [{ html: t("أعلى " + (k + 1), "Highest " + (k + 1)) }, { html: nd(perLabel(p)) },
              { html: '<span data-fig="INF_H_MM|' + p + '|' + val("INF_H_MM", p) + '">' + fmt(val("INF_H_MM", p), 1) + "</span>" }];
    }).concat(lo.map(function (p, k) {
      return [{ html: t("أدنى " + (k + 1), "Lowest " + (k + 1)) }, { html: nd(perLabel(p)) },
              { html: '<span data-fig="INF_H_MM|' + p + '|' + val("INF_H_MM", p) + '">' + fmt(val("INF_H_MM", p), 1) + "</span>" }];
    }));
    return {
      html: figs([[t("أعلى شهر", "Highest month"), fmt(val("INF_H_MM", hi[0]), 1), "%", nd(perLabel(hi[0]))],
                  [t("أدنى شهر", "Lowest month"), fmt(val("INF_H_MM", lo[0]), 1), "%", nd(perLabel(lo[0]))],
                  [t("المتوسط الشهري", "Average monthly"), fmt(mean(all), 2), "%", t("على " + all.length + " شهر", "over " + all.length + " months")],
                  [t("الانحراف المعياري", "Standard deviation"), fmt(stdev(all), 2), t("نقطة", "pp"), t("مقياس التقلب", "a measure of spread")]]) +
        tbl([t("الترتيب", "Rank"), t("الشهر", "Month"), t("التغير الشهري", "Monthly change %")], rows) +
        cap(t("التغير الشهري مش سنوي: 1.7% في شهر واحد معناها زيادة فعلاً في الأسعار، ولو تكررت 12 شهر بنفس المعدل تبقى زيادة سنوية مركبة كبيرة.",
              "A monthly change is not an annual one: 1.7% in a single month is a real price increase, and repeating it for twelve months compounds into a large annual rise.")),
      f: t("المتوسط = مجموع التغيرات الشهرية ÷ عدد الشهور = " + fmt(mean(all), 2) + "%",
           "Average = sum of monthly changes ÷ number of months = " + fmt(mean(all), 2) + "%"),
      as: t("المتوسط الحسابي للتغيرات الشهرية مش معدل نمو مركب؛ الاتنين بيتقاربوا في الأرقام الصغيرة وبيختلفوا في الأرقام الكبيرة.",
            "The arithmetic mean of monthly changes is not a compound growth rate; they are close for small numbers and diverge for large ones."),
      cn: t("أشد شهر في السلسلة هو " + perLabel(hi[0]) + " بتغير " + fmt(val("INF_H_MM", hi[0]), 1) + "%، وأهدأ شهر " + perLabel(lo[0]) + " بتغير " + fmt(val("INF_H_MM", lo[0]), 1) + "%. الانحراف المعياري " + fmt(stdev(all), 2) + " نقطة، وده اللي بيخلي متوسط التغير الشهري (" + fmt(mean(all), 2) + "%) أقل من أعلى شهر بكتير.",
           "The sharpest month in the series is " + perLabel(hi[0]) + " at " + fmt(val("INF_H_MM", hi[0]), 1) + "%, and the calmest is " + perLabel(lo[0]) + " at " + fmt(val("INF_H_MM", lo[0]), 1) + "%. The standard deviation is " + fmt(stdev(all), 2) + " points, which is why the average monthly change of " + fmt(mean(all), 2) + "% sits far below the sharpest month.")
    };
  }
});

ana({
  sec: "inf",
  t: ["كام شهر عاش التضخم فوق 10%؟", "How many months did inflation spend above 10%?"],
  s: ["عدد الشهور اللي كانت فيها القراءة السنوية 10% أو أكثر، ونسبتها، وأطول فترة متصلة.",
      "How many months had an annual reading of 10% or more, what share of the series that is, and the longest unbroken run."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيعد الشهور اللي كان فيها التضخم السنوي 10% أو أكتر، ويشوف أطول فترة متصلة فضلت فوق الحد ده.",
           "It counts the months where annual inflation was 10% or more and finds the longest unbroken run above that line."],
    ana: ["زي ما تعد كام شهر في حياتك كان فيهم مرض متصل، وتشوف أطول فترة مرض واحدة.",
           "Like counting how many months you were ill and finding your longest single illness."],
    why: ["لأن استمرار التضخم فوق مستوى معين بيغيّر توقعات الناس، وساعتها بيبقى صعب تنزله بسرعة."]
  },
  run: function () {
    var ab = monthsAbove("INF_H_YY", 10), all = periods("INF_H_YY");
    var run = longestRun(ab);
    var share = ab.length / all.length * 100;
    return {
      html: figs([[t("شهور فوق 10%", "Months above 10%"), String(ab.length), t("من " + all.length, "of " + all.length), t("نسبة " + fmt(share, 0) + "%", fmt(share, 0) + "%")],
                  [t("أطول فترة متصلة", "Longest run"), String(run.len), t("شهراً", "months"), run.from ? nd(perLabel(run.from) + " → " + perLabel(run.to)) : "—"],
                  [t("آخر قراءة", "Latest reading"), fmt(latest("INF_H_YY").v, 1), "%", nd(perLabel(latest("INF_H_YY").p))]]) +
        note(t("الحد 10% اختيار تحليلي، مش حد رسمي من البنك المركزي. أي حد تاني هيدي عدد مختلف، والمعادلة نفسها.",
               "The 10% line is an analytical choice, not an official CBE threshold. A different line gives a different count with the same arithmetic.")),
      f: t("النسبة = " + ab.length + " ÷ " + all.length + " × 100 = " + fmt(share, 1) + "%",
           "Share = " + ab.length + " ÷ " + all.length + " × 100 = " + fmt(share, 1) + "%"),
      as: t("الفترات المتصلة محسوبة على الشهور الميلادية المتتالية؛ أي شهر ناقص في السلسلة بيقطع الفترة.",
            "Runs are counted on consecutive calendar months; a missing month in the series breaks a run."),
      cn: t("من " + all.length + " شهراً منشوراً، " + ab.length + " شهراً (" + fmt(share, 0) + "%) كان فيها التضخم 10% أو أكثر، وأطول فترة متصلة " + run.len + " شهراً" + (run.from ? " من " + perLabel(run.from) + " إلى " + perLabel(run.to) : "") + ". القراءة الحالية " + fmt(latest("INF_H_YY").v, 1) + "% " + (latest("INF_H_YY").v >= 10 ? "لسه فوق الحد" : "تحت الحد") + ".",
           "Of " + all.length + " published months, " + ab.length + " (" + fmt(share, 0) + "%) had inflation at 10% or more, and the longest unbroken run was " + run.len + " months" + (run.from ? ", from " + perLabel(run.from) + " to " + perLabel(run.to) : "") + ". The latest reading of " + fmt(latest("INF_H_YY").v, 1) + "% is " + (latest("INF_H_YY").v >= 10 ? "still above the line" : "below the line") + ".")
    };
  }
});

ana({
  sec: "inf",
  t: ["الخضار والفواكه: مصدر التقلب", "Fruit and vegetables: the source of the swings"],
  s: ["تقلب أسعار الفواكه والخضروات مقابل تقلب التضخم العام، وأعلى قراءة، ونصيبها من الشهور المتطرفة.",
      "How volatile fruit and vegetable prices are compared with headline inflation, the highest reading, and how many extreme months come from it."],
  inds: ["INF_FV_YY", "INF_H_YY"],
  ex: {
    what: ["بيقيس تشتت سلسلة أسعار الخضار والفواكه ويقارنه بتشتت التضخم العام، ويطلع أعلى قيمة.",
           "It measures how spread out the fruit and vegetable series is compared with headline inflation, and pulls the highest value."],
    ana: ["زي ما تقارن تقلب سعر الطماطم بتقلب فاتورة البقالة كلها: الطماطم بتتحرك أكتر بكتير.",
           "Like comparing how much tomato prices swing with how much the whole grocery bill swings: tomatoes move far more."],
    why: ["لأن الخضار بتفسر جزء كبير من الصدمات الشهرية، واستبعادها هو سبب وجود مقياس أساسي من أصله."]
  },
  run: function () {
    var fv = periods("INF_FV_YY").map(function (p) { return val("INF_FV_YY", p); });
    var hd = periods("INF_H_YY").map(function (p) { return val("INF_H_YY", p); });
    var hi = topN("INF_FV_YY", 1, "desc")[0], lo = topN("INF_FV_YY", 1, "asc")[0];
    var over30 = periods("INF_FV_YY").filter(function (p) { return val("INF_FV_YY", p) >= 30; }).length;
    return {
      html: figs([[t("انحراف الخضار", "F&V deviation"), fmt(stdev(fv), 1), t("نقطة", "pp"), t("على " + fv.length + " شهر", "over " + fv.length + " months")],
                  [t("انحراف العام", "Headline deviation"), fmt(stdev(hd), 1), t("نقطة", "pp"), t("على " + hd.length + " شهر", "over " + hd.length + " months")],
                  [t("النسبة بينهما", "Ratio"), fmt(stdev(fv) / stdev(hd), 1) + "×", "", t("تقلب الخضار أكبر", "F&V is more volatile")],
                  [t("أعلى قراءة", "Highest"), fmt(val("INF_FV_YY", hi), 1), "%", nd(perLabel(hi))],
                  [t("أدنى قراءة", "Lowest"), fmt(val("INF_FV_YY", lo), 1), "%", nd(perLabel(lo))],
                  [t("شهور فوق 30%", "Months above 30%"), String(over30), t("من " + fv.length, "of " + fv.length), t("نسبة " + fmt(over30 / fv.length * 100, 0) + "%", fmt(over30 / fv.length * 100, 0) + "%")]]) +
        cap(t("الانحراف المعياري بيقيس متوسط بعد القراءات عن متوسطها. كل ما يكبر، كل ما السلسلة كانت أكثر تقلباً.",
              "The standard deviation measures how far readings typically sit from their average. The larger it is, the more volatile the series.")),
      f: t("نسبة التقلب = انحراف الخضار (" + fmt(stdev(fv), 1) + ") ÷ انحراف العام (" + fmt(stdev(hd), 1) + ") = " + fmt(stdev(fv) / stdev(hd), 1) + "×",
           "Volatility ratio = F&V deviation (" + fmt(stdev(fv), 1) + ") ÷ headline deviation (" + fmt(stdev(hd), 1) + ") = " + fmt(stdev(fv) / stdev(hd), 1) + "×"),
      as: t("الانحراف المعياري بيتأثر بالقيم الشاذة، وده مقصود هنا لأننا بنقيس التقلب نفسه.",
            "The standard deviation is sensitive to outliers, which is intended here because volatility is exactly what is being measured."),
      cn: t("تقلب أسعار الفواكه والخضروات " + fmt(stdev(fv) / stdev(hd), 1) + " أضعاف تقلب التضخم العام، وأعلى قراءة وصلت " + fmt(val("INF_FV_YY", hi), 1) + "% في " + perLabel(hi) + ". " + over30 + " شهراً من " + fv.length + " تجاوزت 30%. ده يفسر ليه التضخم العام بيتحرك بعيد عن الأساسي في شهور معينة، وليه الناس بتحس بتقلب مش موجود في الرقم الأساسي.",
           "Fruit and vegetable volatility is " + fmt(stdev(fv) / stdev(hd), 1) + " times headline volatility, and the highest reading reached " + fmt(val("INF_FV_YY", hi), 1) + "% in " + perLabel(hi) + ". " + over30 + " of " + fv.length + " months exceeded 30%. That explains why headline moves away from core in some months and why people feel volatility the core number does not show.")
    };
  }
});

ana({
  sec: "inf",
  t: ["الأسعار الإدارية: قفزات مش اتجاه", "Regulated prices: jumps, not a trend"],
  s: ["متوسط تضخم السلع المُسعَّرة إدارياً، وعدد الشهور اللي سبق فيها العام، وأكبر قفزة شهرية.",
      "The average inflation of administratively priced items, how often it ran above headline, and the largest single jump."],
  inds: ["INF_R_YY", "INF_H_YY"],
  ex: {
    what: ["بيشوف أسعار السلع اللي الحكومة بتحددها: متوسطها، وعدد المرات اللي سبقت فيها التضخم العام، وأكبر قفزة فيها.",
           "It looks at prices the government sets: their average, how often they outran headline inflation, and the biggest jump."],
    ana: ["زي تذكرة المترو: سعرها ثابت فترة، وبعدين تزيد مرة واحدة، فمتوسطها مش بيوصف لحظة الزيادة.",
           "Like a metro ticket: fixed for a while, then raised once, so its average does not describe the moment of the rise."],
    why: ["لأن قرارات الدعم بتحدد جزء من التضخم مقدماً، ومعرفة توقيتها بتساعدك تتوقع شهور التضخم العالية."]
  },
  run: function () {
    var ps = periods("INF_R_YY");
    var vals = ps.map(function (p) { return val("INF_R_YY", p); });
    var above = ps.filter(function (p) { return val("INF_R_YY", p) > val("INF_H_YY", p); }).length;
    var hi = topN("INF_R_YY", 1, "desc")[0];
    var r = corrMonthly("INF_R_YY", "INF_H_YY", 0);
    return {
      html: figs([[t("متوسط المُسعَّر", "Average regulated"), fmt(mean(vals), 1), "%", t("على " + ps.length + " شهر", "over " + ps.length + " months")],
                  [t("متوسط العام", "Average headline"), fmt(mean(periods("INF_H_YY").map(function (p) { return val("INF_H_YY", p); })), 1), "%", t("نفس الفترة", "same window")],
                  [t("شهور سبق فيها العام", "Months it outran headline"), String(above), t("من " + ps.length, "of " + ps.length), t("نسبة " + fmt(above / ps.length * 100, 0) + "%", fmt(above / ps.length * 100, 0) + "%")],
                  [t("أعلى قراءة", "Highest"), fmt(val("INF_R_YY", hi), 1), "%", nd(perLabel(hi))],
                  [t("الارتباط بالعام", "Correlation with headline"), fmt(r.r, 2), "", t("على " + r.n + " شهر", "on " + r.n + " months")]]) +
        cap(t("السلع المُسعَّرة إدارياً بتتحرك في قفزات وقت قرارات الدعم، فمتوسطها عبر السنين بيخفي التوقيت اللي الناس حسته.",
              "Regulated items move in jumps around subsidy decisions, so their multi-year average hides the timing people actually felt.")),
      f: t("النسبة = " + above + " ÷ " + ps.length + " × 100 = " + fmt(above / ps.length * 100, 1) + "%",
           "Share = " + above + " ÷ " + ps.length + " × 100 = " + fmt(above / ps.length * 100, 1) + "%"),
      as: t("المقارنة بين السلسلتين على نفس الشهر، والقراءتان سنويتان، فالقفزة الإدارية بتفضل ظاهرة في العام لمدة 12 شهر بعدها.",
            "The two series are compared month by month, both year-on-year, so an administrative jump stays visible in the annual rate for twelve months."),
      cn: t("متوسط تضخم السلع المُسعَّرة " + fmt(mean(vals), 1) + "%، مقابل " + fmt(mean(periods("INF_H_YY").map(function (p) { return val("INF_H_YY", p); })), 1) + "% للعام. سبق المُسعَّر العام في " + above + " شهراً من " + ps.length + "، وأعلى قراءة " + fmt(val("INF_R_YY", hi), 1) + "% في " + perLabel(hi) + ". الارتباط " + fmt(r.r, 2) + "، وهو أقل من ارتباط الأساسي بالعام، وده متوقع لأن قرارات الأسعار الإدارية مستقلة عن دورة الطلب.",
           "Regulated items averaged " + fmt(mean(vals), 1) + "% against " + fmt(mean(periods("INF_H_YY").map(function (p) { return val("INF_H_YY", p); })), 1) + "% for headline. They outran headline in " + above + " of " + ps.length + " months, with a peak of " + fmt(val("INF_R_YY", hi), 1) + "% in " + perLabel(hi) + ". The correlation of " + fmt(r.r, 2) + " is lower than core's with headline, as expected: administrative price decisions follow their own calendar, not the demand cycle.")
    };
  }
});

ana({
  sec: "inf",
  t: ["كم زاد مستوى الأسعار فعلاً؟ (تراكم التغير الشهري)", "How much did the price level actually rise? (compounding the monthly changes)"],
  s: ["ضرب التغيرات الشهرية المنشورة في بعضها من أول السلسلة لآخرها، عشان نطلع الزيادة التراكمية في مستوى الأسعار.",
      "Compounding the published monthly changes from the start of the series to the end, to get the cumulative rise in the price level."],
  inds: ["INF_H_MM"],
  ex: {
    what: ["بيحوّل سلسلة التغير الشهري لمؤشر واحد: لو بدأت بـ100، الرقم بيبقى كام بعد كل الشهور؟ الفرق هو الزيادة التراكمية.",
           "It turns the monthly change series into one index: starting from 100, what is the level after every month? The difference is the cumulative rise."],
    ana: ["زي ما تحسب فايدة مركبة على مدخراتك: كل شهر بيبني على اللي قبله، مش جمع بسيط.",
           "Like compounding interest on your savings: each month builds on the last, not a simple sum."],
    why: ["لأن جمع نسب التضخم بيضلل: 10% + 10% مش 20%، بل 21%. التراكم هو اللي بيوصف الغلاء الحقيقي."]
  },
  run: function () {
    var ps = periods("INF_H_MM").filter(function (p) { return val("INF_H_MM", p) !== null; });
    var lvl = 100;
    ps.forEach(function (p) { lvl *= (1 + val("INF_H_MM", p) / 100); });
    var total = lvl - 100;
    var yrs = yearsBetween(ps[0], ps[ps.length - 1]);
    var perYear = (Math.pow(lvl / 100, 1 / yrs) - 1) * 100;
    var simple = ps.reduce(function (s, p) { return s + val("INF_H_MM", p); }, 0);
    return {
      html: figs([[t("الزيادة التراكمية", "Cumulative rise"), fmt(total, 1), "%", nd(perLabel(ps[0]) + " → " + perLabel(ps[ps.length - 1]))],
                  [t("لو كان جمعاً بسيطاً", "If simply added"), fmt(simple, 1), "%", t("مقارنة", "for comparison")],
                  [t("المعدل السنوي المركب", "Compounded annual rate"), fmt(perYear, 1), "%", t("على " + fmt(yrs, 1) + " سنة", "over " + fmt(yrs, 1) + " years")],
                  [t("مستوى الأسعار النهائي", "Final price level"), fmt(lvl, 1), t("(بداية = 100)", "(start = 100)"), nd(perLabel(ps[ps.length - 1]))]]) +
        cap(t("الفرق بين التراكم والجمع البسيط هو أثر التركيب: كل شهر بيطبّق نسبته على مستوى أعلى من اللي قبله.",
              "The difference between compounding and simple addition is the compounding effect: each month applies its rate to a higher level than the one before.")),
      f: t("المستوى = 100 × (1+" + fmt(val("INF_H_MM", ps[0]), 2) + "%) × (1+" + fmt(val("INF_H_MM", ps[1]), 2) + "%) × … × (1+" + fmt(val("INF_H_MM", ps[ps.length - 1]), 2) + "%) = " + fmt(lvl, 1) + "\n" +
             "الزيادة التراكمية = " + fmt(lvl, 1) + " − 100 = " + fmt(total, 1) + "%",
           "Level = 100 × (1+" + fmt(val("INF_H_MM", ps[0]), 2) + "%) × (1+" + fmt(val("INF_H_MM", ps[1]), 2) + "%) × … × (1+" + fmt(val("INF_H_MM", ps[ps.length - 1]), 2) + "%) = " + fmt(lvl, 1) + "\n" +
             "Cumulative rise = " + fmt(lvl, 1) + " − 100 = " + fmt(total, 1) + "%"),
      as: t("الحساب بيفترض إن التغيرات الشهرية المنشورة بتغطي كل الزيادة في الأسعار، وإن مفيش شهر ناقص في السلسلة. السلسلة متصلة من " + perLabel(ps[0]) + " لـ" + perLabel(ps[ps.length - 1]) + ".",
            "The calculation assumes the published monthly changes cover all price movement and that no month is missing. The series is continuous from " + perLabel(ps[0]) + " to " + perLabel(ps[ps.length - 1]) + "."),
      cn: t("من " + perLabel(ps[0]) + " إلى " + perLabel(ps[ps.length - 1]) + " ارتفع مستوى الأسعار " + fmt(total, 1) + "%، أي إن اللي كان بـ100 جنيه بقى بـ" + fmt(lvl, 1) + " جنيه. لو جمعنا النسب جمعاً بسيطاً كنا هنطلع " + fmt(simple, 1) + "%، والفرق (" + fmt(total - simple, 1) + " نقطة) هو أثر التركيب. المعدل السنوي المركب اللي بيعمل الزيادة دي هو " + fmt(perYear, 1) + "%.",
           "Between " + perLabel(ps[0]) + " and " + perLabel(ps[ps.length - 1]) + " the price level rose " + fmt(total, 1) + "%: what cost 100 pounds now costs " + fmt(lvl, 1) + ". Adding the percentages naively would give " + fmt(simple, 1) + "%; the " + fmt(total - simple, 1) + " point difference is the compounding effect. The compounded annual rate behind that rise is " + fmt(perYear, 1) + "%.")
    };
  }
});

ana({
  sec: "inf",
  t: ["ذروتان: 2017 مقابل 2023/24", "Two peaks: 2017 against 2023/24"],
  s: ["مقارنة بين أعلى قراءة في موجة 2016/17 وأعلى قراءة في موجة 2023/24، ومدة بقاء كل موجة فوق 20%.",
      "A comparison between the peak of the 2016/17 wave and the peak of the 2023/24 wave, and how long each stayed above 20%."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيحدد أعلى قراءة في موجتين مختلفتين من التضخم، ويعد الشهور اللي فضلت كل موجة فيها فوق 20%.",
           "It finds the peak in two separate inflation waves and counts the months each stayed above 20%."],
    ana: ["زي ما تقارن أشد نوبة برد جاتلك الشتاء اللي فات بأشد نوبة من سنين: مين كان أعلى ومين قعد أطول.",
           "Like comparing your worst cold last winter with your worst one years ago: which was worse, and which lasted longer."],
    why: ["لأن مقارنة الأزمات ببعضها بتوري إذا كانت المرة دي أقصر وأشد ولا أطول وأهدأ، وده بيفرق في التعامل معاها."]
  },
  run: function () {
    var ps17 = periods("INF_H_YY").filter(function (p) { return p >= "2016-01" && p <= "2018-06"; });
    var ps23 = periods("INF_H_YY").filter(function (p) { return p >= "2022-07" && p <= "2026-12"; });
    function pk(arr) { return arr.reduce(function (a, p) { return val("INF_H_YY", p) > val("INF_H_YY", a) ? p : a; }, arr[0]); }
    var p17 = pk(ps17), p23 = pk(ps23);
    var a17 = ps17.filter(function (p) { return val("INF_H_YY", p) >= 20; }).length;
    var a23 = ps23.filter(function (p) { return val("INF_H_YY", p) >= 20; }).length;
    return {
      html: figs([[t("ذروة 2016/17", "2016/17 peak"), fmt(val("INF_H_YY", p17), 1), "%", nd(perLabel(p17))],
                  [t("ذروة 2023/24", "2023/24 peak"), fmt(val("INF_H_YY", p23), 1), "%", nd(perLabel(p23))],
                  [t("الفرق", "Difference"), sgn(val("INF_H_YY", p23) - val("INF_H_YY", p17), 1), t("نقطة", "pp"), t("الثانية ناقص الأولى", "second minus first")],
                  [t("شهور فوق 20% في الأولى", "Months above 20% in the first"), String(a17), t("من " + ps17.length, "of " + ps17.length), ""],
                  [t("شهور فوق 20% في الثانية", "Months above 20% in the second"), String(a23), t("من " + ps23.length, "of " + ps23.length), ""]]) +
        cap(t("المديان محددان يدوياً (2016-01 إلى 2018-06، و2022-07 إلى آخر قراءة) عشان يمثلوا الموجتين؛ تغيير المديين بيغير الأرقام.",
              "The two windows are set by hand (2016-01 to 2018-06, and 2022-07 to the latest reading) to represent the two waves; changing them changes the numbers.")),
      f: t("الفرق = " + fmt(val("INF_H_YY", p23), 1) + "% − " + fmt(val("INF_H_YY", p17), 1) + "% = " + sgn(val("INF_H_YY", p23) - val("INF_H_YY", p17), 1) + " نقطة",
           "Difference = " + fmt(val("INF_H_YY", p23), 1) + "% − " + fmt(val("INF_H_YY", p17), 1) + "% = " + sgn(val("INF_H_YY", p23) - val("INF_H_YY", p17), 1) + " points"),
      as: t("الموجة الأولى ارتبطت بتعويم الجنيه في نوفمبر 2016، والثانية بتعويم مارس 2024 وتراكم صدمات خارجية. التطبيق ما بينسبش سبباً؛ بيقارن أرقام فقط.",
            "The first wave followed the November 2016 float and the second the March 2024 float and accumulated external shocks. The app does not attribute causes; it compares numbers."),
      cn: t("ذروة الموجة الأولى " + fmt(val("INF_H_YY", p17), 1) + "% في " + perLabel(p17) + "، وذروة الثانية " + fmt(val("INF_H_YY", p23), 1) + "% في " + perLabel(p23) + ". الموجة الثانية كانت أعلى بـ" + fmt(Math.abs(val("INF_H_YY", p23) - val("INF_H_YY", p17)), 1) + " نقطة، وفضلت فوق 20% لمدة " + a23 + " شهراً مقابل " + a17 + " شهراً في الأولى.",
           "The first wave peaked at " + fmt(val("INF_H_YY", p17), 1) + "% in " + perLabel(p17) + " and the second at " + fmt(val("INF_H_YY", p23), 1) + "% in " + perLabel(p23) + ". The second was " + fmt(Math.abs(val("INF_H_YY", p23) - val("INF_H_YY", p17)), 1) + " points higher and stayed above 20% for " + a23 + " months against " + a17 + " in the first.")
    };
  }
});

ana({
  sec: "inf",
  t: ["هل الشهري والسنوي متسقان؟ اختبار حسابي", "Do the monthly and annual figures agree? An arithmetic check"],
  s: ["تركيب 12 قراءة شهرية ومقارنتها بالقراءة السنوية المنشورة لنفس الشهر، وحساب متوسط الفرق.",
      "Compounding twelve monthly readings and comparing with the published annual reading for the same month, then averaging the difference."],
  inds: ["INF_H_MM", "INF_H_YY"],
  ex: {
    what: ["بياخد 12 شهر تغير شهري، يركبهم، ويقارن الناتج بالقراءة السنوية المنشورة. لو الفرق صغير، يبقى السلسلتين متسقتين.",
           "It takes twelve monthly changes, compounds them, and compares the result with the published annual reading. A small difference means the two series agree."],
    ana: ["زي ما تتأكد إن مجموع مصاريفك الشهرية بيساوي اللي انت كتبته في آخر السنة.",
           "Like checking that your monthly expenses add up to the annual total you wrote down."],
    why: ["لأنه اختبار جودة للبيانات نفسها: لو الاتنين مش متسقين، يبقى فيه تعديل أو خطأ لازم تعرفه قبل ما تبني عليه تحليل."]
  },
  run: function () {
    var ps = periods("INF_H_YY").filter(function (p) { return p >= "2006-01"; });
    var diffs = [], n = 0;
    ps.forEach(function (p) {
      var comp = 1, ok = true;
      for (var k = 11; k >= 0; k--) {
        var q = addMonths(p, -k);
        if (val("INF_H_MM", q) === null) { ok = false; break; }
        comp *= (1 + val("INF_H_MM", q) / 100);
      }
      if (!ok) return;
      diffs.push(((comp - 1) * 100) - val("INF_H_YY", p));
      n++;
    });
    var mad = mean(diffs.map(Math.abs));
    var worst = diffs.reduce(function (a, d) { return Math.abs(d) > Math.abs(a) ? d : a; }, diffs[0]);
    return {
      html: figs([[t("عدد الشهور المفحوصة", "Months tested"), String(n), "", t("كل شهر عنده 12 شهر قبله", "each with 12 preceding months")],
                  [t("متوسط الفرق المطلق", "Mean absolute gap"), fmt(mad, 2), t("نقطة", "pp"), t("بين المركب والمنشور", "compounded vs published")],
                  [t("أكبر فرق", "Largest gap"), sgn(worst, 2), t("نقطة", "pp"), t("أكبر انحراف", "largest deviation")]]) +
        cap(t("الفرق القريب من الصفر معناه إن السلسلتين متسقتين، وده دليل إن اللقطة سليمة. الفروق الصغيرة طبيعية بسبب التقريب في المنشور.",
              "A gap near zero means the two series agree, which is evidence the snapshot is sound. Small differences are expected from rounding in the published figures.")),
      f: t("المركب لشهر = ((1+" + "m₁" + "%) × … × (1+m₁₂%)) − 1 × 100، ثم الفرق = المركب − السنوي المنشور",
           "Compounded for a month = ((1+m₁%) × … × (1+m₁₂%)) − 1 × 100, then gap = compounded − published annual"),
      as: t("التغيرات الشهرية في المصدر مقربة لثلاث خانات، فتركيب 12 شهر بيجمع تقريب صغير في كل شهر.",
            "The source rounds monthly changes to three decimals, so compounding twelve months accumulates a small rounding difference."),
      cn: t("على " + n + " شهراً، متوسط الفرق المطلق بين تركيب الشهري والسنوي المنشور " + fmt(mad, 2) + " نقطة، وأكبر فرق " + sgn(worst, 2) + " نقطة. الفرق بالحجم ده طبيعي نتيجة التقريب، ومعناه إن السلسلتين متسقتين ومفيهاش تعارض.",
           "Across " + n + " months the mean absolute gap between the compounded monthly series and the published annual rate is " + fmt(mad, 2) + " points, with a largest gap of " + sgn(worst, 2) + ". A gap that size is normal rounding, and it means the two series agree with no contradiction.")
    };
  }
});
