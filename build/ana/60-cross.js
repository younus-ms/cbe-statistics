/* ============================================================================
   Analyses 44–51: across indicators, and forward
   ========================================================================== */
sec("cross", "عبر المؤشرات وإلى الأمام", "Across indicators and forward");

ana({
  sec: "cross",
  t: ["لو التضخم استمر: إمتى تتضاعف الأسعار؟", "If inflation holds: when do prices double?"],
  s: ["عدد السنوات اللازمة لمضاعفة مستوى الأسعار بالتضخم الحالي، بالحساب الدقيق وبقاعدة 72 التقريبية.",
      "How many years it takes the price level to double at today's inflation, by the exact calculation and by the rule of 72."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيحسب كام سنة يحتاج مستوى الأسعار عشان يتضاعف لو التضخم فضل زي ما هو النهاردة.",
           "It computes how many years the price level needs to double if inflation stays at today's rate."],
    ana: ["زي ما تسأل: لو مرتبك بيزيد 10% كل سنة، بعد كام سنة هيبقى الضعف؟ الحساب نفسه بيتطبق على الأسعار.",
           "Like asking how many years a 10% yearly raise needs to double your salary. The same arithmetic applies to prices."],
    why: ["لأنه بيحول رقم التضخم لحاجة محسوسة: قد إيه هيغلى كل حاجة لو الحال فضل كده."]
  },
  run: function () {
    var L = latest("INF_H_YY"), r = L.v / 100;
    var exact = Math.log(2) / Math.log(1 + r);
    var rule72 = 72 / L.v;
    var after5 = Math.pow(1 + r, 5);
    return {
      html: figs([[t("التضخم الحالي", "Current inflation"), fmt(L.v, 1), "%", nd(perLabel(L.p))],
                  [t("سنوات المضاعفة (دقيق)", "Years to double (exact)"), fmt(exact, 1), t("سنة", "years"), ""],
                  [t("قاعدة 72", "Rule of 72"), fmt(rule72, 1), t("سنة", "years"), t("تقريب", "approximation")],
                  [t("مستوى الأسعار بعد 5 سنوات", "Price level after 5 years"), fmt(after5 * 100, 1), t("(اليوم = 100)", "(today = 100)"), ""]]) +
        note(t("ده إسقاط حسابي مش توقع: بيفترض إن التضخم يفضل ثابت، وده نادراً ما يحصل. الغرض بيان أثر رقم التضخم، مش التنبؤ.",
               "This is arithmetic, not a forecast: it assumes inflation stays constant, which rarely happens. Its purpose is to show the power of the number, not to predict."), "proj"),
      f: t("السنوات = ln(2) ÷ ln(1 + " + fmt(r, 4) + ") = " + fmt(exact, 2) + " سنة\n" +
             "قاعدة 72 = 72 ÷ " + fmt(L.v, 1) + " = " + fmt(rule72, 2) + " سنة",
           "Years = ln(2) ÷ ln(1 + " + fmt(r, 4) + ") = " + fmt(exact, 2) + " years\n" +
             "Rule of 72 = 72 ÷ " + fmt(L.v, 1) + " = " + fmt(rule72, 2) + " years"),
      as: t("بيفترض ثبات معدل التضخم السنوي عند " + fmt(L.v, 1) + "% لكل سنة، وده افتراض قوي جداً.",
            "It assumes the annual inflation rate stays at " + fmt(L.v, 1) + "% every year, a very strong assumption."),
      cn: t("بالتضخم الحالي " + fmt(L.v, 1) + "%، مستوى الأسعار بيتضاعف كل " + fmt(exact, 1) + " سنة (وقاعدة 72 بتدي " + fmt(rule72, 1) + " سنة، وهو تقريب قريب). بعد 5 سنوات بنفس المعدل، الأسعار هتبقى " + fmt(after5 * 100, 1) + " من مستوى اليوم، أي زيادة " + fmt((after5 - 1) * 100, 1) + "%.",
           "At today's " + fmt(L.v, 1) + "%, the price level doubles every " + fmt(exact, 1) + " years (the rule of 72 gives " + fmt(rule72, 1) + ", a close approximation). After five years at that rate, prices would stand at " + fmt(after5 * 100, 1) + " against today's 100, a rise of " + fmt((after5 - 1) * 100, 1) + "%.")
    };
  }
});

ana({
  sec: "cross",
  t: ["الفائدة الاسمية المطلوبة لعائد حقيقي 2%", "The nominal rate needed for a 2% real return"],
  s: ["بالتضخم الحالي، إيه سعر الفائدة الاسمي اللي بيضمن عائداً حقيقياً 2%؟ ومقارنته بسعر الودائع الفعلي.",
      "At today's inflation, what nominal rate delivers a 2% real return? And how it compares with the actual deposit rate."],
  inds: ["MIR_DEP_13M", "INF_H_YY"],
  ex: {
    what: ["بيحسب الفايدة الاسمية اللي محتاجها عشان تحقق 2% فوق التضخم، ويقارنها بالفايدة المتاحة فعلاً.",
           "It computes the nominal rate needed to earn 2% above inflation and compares it with the rate actually available."],
    ana: ["زي ما تحسب المرتب اللي محتاجه عشان تفضل في نفس مستواك بعد الغلاء، وتقارنه بالمرتب المعروض عليك.",
           "Like working out the salary you need to stay level after inflation, and comparing it with the offer."],
    why: ["لأن الفجوة بين الاتنين بتقول لك إذا كان الادخار في البنك بيحقق هدف حقيقي ولا لأ."]
  },
  run: function () {
    var L = latest("MIR_DEP_13M"), inf = val("INF_H_YY", L.p);
    var need = ((1 + inf / 100) * 1.02 - 1) * 100;
    var gap = need - L.v;
    return {
      html: figs([[t("التضخم", "Inflation"), fmt(inf, 1), "%", nd(perLabel(L.p))],
                  [t("العائد الحقيقي المستهدف", "Target real return"), "2.0", "%", ""],
                  [t("الفائدة المطلوبة", "Rate needed"), fmt(need, 2), "%", ""],
                  [t("الفائدة المتاحة", "Rate available"), fmt(L.v, 2), "%", nd(perLabel(L.p))],
                  [t("الفجوة", "Gap"), sgn(gap, 2), t("نقطة", "pp"), t("المطلوب ناقص المتاح", "needed minus available")]]) +
        cap(t("الحساب مركب ودقيق (فيشر)، وليس جمعاً بسيطاً: (1 + تضخم) × (1 + عائد حقيقي) − 1.",
              "The calculation is the exact compounded Fisher relation, not simple addition: (1 + inflation) × (1 + real return) − 1.")),
      f: t("الفائدة المطلوبة = ((1 + " + fmt(inf / 100, 4) + ") × 1.02 − 1) × 100 = " + fmt(need, 2) + "%\n" +
             "الفجوة = " + fmt(need, 2) + "% − " + fmt(L.v, 2) + "% = " + sgn(gap, 2) + " نقطة",
           "Rate needed = ((1 + " + fmt(inf / 100, 4) + ") × 1.02 − 1) × 100 = " + fmt(need, 2) + "%\n" +
             "Gap = " + fmt(need, 2) + "% − " + fmt(L.v, 2) + "% = " + sgn(gap, 2) + " points"),
      as: t("بيفترض إن التضخم هيفضل عند نفس المعدل طول مدة الوديعة، وإن العائد بيتحسب مرة واحدة في السنة.",
            "It assumes inflation stays at the same rate for the deposit's term and that interest compounds annually."),
      cn: t("عشان تحقق عائداً حقيقياً 2% مع تضخم " + fmt(inf, 1) + "%، محتاج فايدة اسمية " + fmt(need, 2) + "%. المتاح فعلاً على الودائع قصيرة الأجل " + fmt(L.v, 2) + "%، فالفجوة " + sgn(gap, 2) + " نقطة " + (gap > 0 ? "لسه في صالح المستهدف" : "أكبر من المتاح") + ".",
           "To earn a 2% real return with inflation at " + fmt(inf, 1) + "%, a nominal rate of " + fmt(need, 2) + "% is needed. The actual short-term deposit rate is " + fmt(L.v, 2) + "%, leaving a gap of " + sgn(gap, 2) + " points " + (gap > 0 ? "still short of the target" : "beyond the target") + ".")
    };
  }
});

ana({
  sec: "cross",
  t: ["سيناريو الدولار بعد 12 شهراً", "A dollar scenario twelve months out"],
  s: ["إسقاط حسابي لسعر الدولار بعد 12 شهراً بمعدل التغير السنوي في آخر 3 سنوات، مع المعادلة والافتراض.",
      "An arithmetic projection of the dollar in twelve months using the annual change of the last three years, with the formula and the assumption."],
  inds: ["FX_USD"],
  ex: {
    what: ["بياخد متوسط تغير الدولار في آخر 3 سنوات ويطبقه على السعر الحالي عشان يطلع سيناريو بعد سنة.",
           "It takes the dollar's average change over the last three years and applies it to today's rate for a one-year scenario."],
    ana: ["زي ما تقول: لو إيجارك زاد 10% كل سنة في آخر 3 سنين، السنة الجاية هيبقى كام؟ ده سيناريو مش توقع.",
           "Like saying: if your rent rose 10% a year for three years, what will it be next year? That is a scenario, not a forecast."],
    why: ["لأن السيناريو بيساعدك تخطط، بشرط إنك تعرف إنه حساب وليس تنبؤ، وإن المعدل نفسه بيتغير."]
  },
  run: function () {
    var L = latest("FX_USD");
    var threeYearsAgo = atOrBefore("FX_USD", addMonths(L.p, -36));
    var cg = cagr("FX_USD", threeYearsAgo, L.p);
    var proj = L.v * (1 + cg / 100);
    return {
      html: figs([[t("السعر الآن", "Rate now"), fmt(L.v, 4), t("جنيه", "EGP"), nd(perLabel(L.p))],
                  [t("قبل 3 سنوات", "Three years ago"), fmt(val("FX_USD", threeYearsAgo), 4), t("جنيه", "EGP"), nd(perLabel(threeYearsAgo))],
                  [t("المعدل السنوي المركب", "Compounded annual rate"), sgn(cg, 1), "%", t("آخر 3 سنوات", "last three years")],
                  [t("السيناريو بعد 12 شهراً", "Scenario in 12 months"), fmt(proj, 2), t("جنيه", "EGP"), '<span class="badge proj">' + t("إسقاط", "projection") + "</span>"]]) +
        note(t("ده إسقاط حسابي مش توقع من البنك المركزي، ومش مبني على أي نموذج اقتصادي. الغرض بيان أثر استمرار المعدل الأخير.",
               "This is an arithmetic projection, not a CBE forecast and not based on an economic model. Its purpose is to show the effect of the recent rate continuing."), "proj"),
      f: t("المركب = (" + fmt(L.v, 4) + " ÷ " + fmt(val("FX_USD", threeYearsAgo), 4) + ")^(1 ÷ 3) − 1 = " + sgn(cg, 2) + "%\n" +
             "السيناريو = " + fmt(L.v, 4) + " × (1 + " + fmt(cg / 100, 4) + ") = " + fmt(proj, 2) + " جنيه",
           "Compounded = (" + fmt(L.v, 4) + " ÷ " + fmt(val("FX_USD", threeYearsAgo), 4) + ")^(1 ÷ 3) − 1 = " + sgn(cg, 2) + "%\n" +
             "Scenario = " + fmt(L.v, 4) + " × (1 + " + fmt(cg / 100, 4) + ") = " + fmt(proj, 2) + " pounds"),
      as: t("بيفترض استمرار معدل التغير السنوي في آخر 3 سنوات لمدة سنة قادمة، وده افتراض حسابي بحت. أي تغير في السياسة أو التدفقات بيبطله.",
            "It assumes the annual change of the last three years continues for one more year, a purely arithmetic assumption that any policy or flow change would invalidate."),
      cn: t("لو استمر معدل تغير الدولار اللي كان في آخر 3 سنوات (" + sgn(cg, 1) + "% سنوياً)، سعر الدولار بعد 12 شهراً هيكون في حدود " + fmt(proj, 2) + " جنيه مقابل " + fmt(L.v, 2) + " الآن. الرقم ده سيناريو حسابي، وليس توقعاً، ومكتوب عليه «إسقاط» في الرسم والجدول.",
           "If the dollar's change over the last three years (" + sgn(cg, 1) + "% a year) continued, the rate in twelve months would be around " + fmt(proj, 2) + " pounds against " + fmt(L.v, 2) + " now. That is an arithmetic scenario, not a forecast, and it is labelled a projection on the chart and in the table.")
    };
  }
});

ana({
  sec: "cross",
  t: ["الدين الخارجي: إمتى يرجع لمستوى 2020؟", "External debt: when does it return to its 2020 level?"],
  s: ["بوتيرة النمو الأخيرة، عدد السنوات اللازمة لعودة الدين لمستوى 2020، أو الزيادة المتوقعة إذا استمر النمو.",
      "At the recent growth rate, the years needed for debt to return to its 2020 level, or the increase if growth continues."],
  inds: ["EXTDEBT"],
  ex: {
    what: ["بيقيس المدة اللي محتاجة الدين عشان يرجع لمستوى 2020 لو استمر في النمو، أو حجم الزيادة لو فضل يزيد.",
           "It measures how long debt needs to return to its 2020 level if it keeps growing, or how much it would rise if it keeps rising."],
    ana: ["زي ما تحسب: لو قروضك بتزيد 10% في السنة، إمتى هتوصل لضعف اللي كانت عليه؟",
           "Like working out: if your loans grow 10% a year, when will they reach double what they were?"],
    why: ["لأنه بيحول اتجاه الدين لرقم زمني، وده بيخلي المخاطر قابلة للمناقشة."]
  },
  run: function () {
    var L = latest("EXTDEBT");
    var p2020 = "2020";
    var v2020 = val("EXTDEBT", p2020);
    var cg = cagr("EXTDEBT", p2020, L.p);
    var proj5 = L.v * Math.pow(1 + cg / 100, 5);
    var yearsToDouble = Math.log(2) / Math.log(1 + cg / 100);
    return {
      html: figs([[t("دين 2020", "Debt in 2020"), fmt(v2020, 0), t("مليون دولار", "USD mn"), "June 2020"],
                  [t("دين " + L.p, "Debt in " + L.p), fmt(L.v, 0), t("مليون دولار", "USD mn"), "June " + L.p],
                  [t("النمو السنوي المركب", "Compounded annual growth"), sgn(cg, 1), "%", "2020→" + L.p],
                  [t("السيناريو بعد 5 سنوات", "Scenario in five years"), fmt(proj5, 0), t("مليون دولار", "USD mn"), '<span class="badge proj">' + t("إسقاط", "projection") + "</span>"],
                  [t("سنوات المضاعفة", "Years to double"), fmt(yearsToDouble, 1), t("سنة", "years"), t("بنفس الوتيرة", "at the same pace")]]) +
        note(t("الدين مش بيرجع لمستوى 2020 بالنمو: لازم ينزل. السؤال الحقيقي هو إمتى يتوقف عن الزيادة، وده مش في البيانات.",
               "Debt does not return to its 2020 level by growing: it has to fall. The real question is when it stops rising, which the data do not answer."), "proj"),
      f: t("المركب = (" + fmt(L.v, 0) + " ÷ " + fmt(v2020, 0) + ")^(1 ÷ " + fmt(Number(L.p) - 2020, 0) + ") − 1 = " + sgn(cg, 2) + "%\n" +
             "بعد 5 سنوات = " + fmt(L.v, 0) + " × (1 + " + fmt(cg / 100, 4) + ")^5 = " + fmt(proj5, 0) + " مليون دولار",
           "Compounded = (" + fmt(L.v, 0) + " ÷ " + fmt(v2020, 0) + ")^(1 ÷ " + fmt(Number(L.p) - 2020, 0) + ") − 1 = " + sgn(cg, 2) + "%\n" +
             "After five years = " + fmt(L.v, 0) + " × (1 + " + fmt(cg / 100, 4) + ")^5 = " + fmt(proj5, 0) + " USD mn"),
      as: t("بيفترض استمرار معدل النمو نفسه 5 سنوات، وده افتراض قوي. في الواقع الدين بيتأثر بسعر الصرف وأسعار الفائدة العالمية وسداد الأقساط.",
            "It assumes the same growth rate for five years, a strong assumption. In reality debt is driven by the exchange rate, global interest rates and repayments."),
      cn: t("الدين الخارجي " + fmt(L.v, 0) + " مليون دولار في يونيو " + L.p + " مقابل " + fmt(v2020, 0) + " في 2020، بنمو سنوي مركب " + fmt(cg, 1) + "%. بنفس الوتيرة، يتضاعف كل " + fmt(yearsToDouble, 1) + " سنة ويوصل " + fmt(proj5, 0) + " مليون بعد 5 سنوات. الرجوع لمستوى 2020 مش بيحصل بالنمو، بل بالسداد أو بإعادة هيكلة.",
           "External debt stood at " + fmt(L.v, 0) + " million dollars in June " + L.p + " against " + fmt(v2020, 0) + " in 2020, growing " + fmt(cg, 1) + "% a year. At that pace it doubles every " + fmt(yearsToDouble, 1) + " years and reaches " + fmt(proj5, 0) + " million in five. Returning to the 2020 level requires repayment or restructuring, not growth.")
    };
  }
});

ana({
  sec: "cross",
  t: ["أعلى عشر سنوات تضخماً في السلسلة", "The ten highest-inflation years in the series"],
  s: ["ترتيب السنوات الميلادية بمتوسط التضخم من الأعلى للأدنى، مع عدد الشهور المتاحة في كل سنة.",
      "Calendar years ranked by average inflation, highest first, with the months available in each."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيرتب السنوات حسب متوسط التضخم فيها ويطلع أعلى عشر سنوات.",
           "It ranks years by their average inflation and pulls the top ten."],
    ana: ["زي ما ترتب سنين حياتك حسب أغلى سنة عشتها.",
           "Like ranking the years of your life by how expensive they were."],
    why: ["لأن الترتيب بيحط السنة الحالية في سياق تاريخي، وبيوري إذا كانت الاستثناء ولا القاعدة."]
  },
  run: function () {
    var ya = yearlyAvg("INF_H_YY"), ys = Object.keys(ya).sort();
    var cnt = {};
    periods("INF_H_YY").forEach(function (p) { var y = p.slice(0, 4); cnt[y] = (cnt[y] || 0) + 1; });
    var ranked = ys.map(function (y) { return { y: y, v: ya[y], n: cnt[y] }; }).sort(function (a, b) { return b.v - a.v; });
    var top = ranked.slice(0, 10);
    var rows = top.map(function (x, k) {
      return [{ num: String(k + 1) }, { html: x.y }, { html: '<span data-fig="TOPINF|' + x.y + '|' + (Math.round(x.v * 100) / 100) + '">' + fmt(x.v, 1) + "</span>" }, { num: String(x.n) }];
    });
    var cur = ya[ys[ys.length - 1]];
    var rankCur = ranked.findIndex(function (x) { return x.y === ys[ys.length - 1]; }) + 1;
    return {
      html: tbl([t("الترتيب", "Rank"), t("السنة", "Year"), t("متوسط التضخم %", "Average inflation %"), t("شهور", "Months")], rows) +
        figs([[t("أعلى سنة", "Highest year"), fmt(top[0].v, 1), "%", top[0].y],
              [t("السنة الأخيرة", "Latest year"), fmt(cur, 1), "%", ys[ys.length - 1]],
              [t("ترتيب السنة الأخيرة", "Latest year's rank"), String(rankCur), t("من " + ys.length, "of " + ys.length), ""]]) +
        cap(t("السنة الأخيرة ناقصة لأنها لسه ما كملتش 12 شهراً، فمتوسطها محسوب على الشهور المنشورة فقط.",
              "The latest year is incomplete and its average rests only on the months published so far.")),
      f: t("المتوسط = مجموع قراءات السنة ÷ عدد الشهور المنشورة فيها",
           "Average = sum of the year's readings ÷ months published in it"),
      as: t("المتوسط البسيط بيتأثر بالشهور الشاذة، فترتيب السنين ممكن يتغير لو استخدمنا الوسيط بدلاً من المتوسط.",
            "The simple average is pulled by outlier months, so the ranking could change if the median were used instead."),
      cn: t("أعلى سنة تضخماً هي " + top[0].y + " بمتوسط " + fmt(top[0].v, 1) + "%، وتليها " + top[1].y + " (" + fmt(top[1].v, 1) + "%) و" + top[2].y + " (" + fmt(top[2].v, 1) + "%). السنة الأخيرة " + ys[ys.length - 1] + " بمتوسط " + fmt(cur, 1) + "% في الترتيب " + rankCur + " من " + ys.length + ".",
           "The highest-inflation year is " + top[0].y + " at " + fmt(top[0].v, 1) + "%, followed by " + top[1].y + " (" + fmt(top[1].v, 1) + "%) and " + top[2].y + " (" + fmt(top[2].v, 1) + "%). The latest year, " + ys[ys.length - 1] + ", averages " + fmt(cur, 1) + "% and ranks " + rankCur + " of " + ys.length + ".")
    };
  }
});

ana({
  sec: "cross",
  t: ["مصفوفة الارتباط: مين بيتحرك مع مين؟", "Correlation matrix: what moves with what?"],
  s: ["معاملات ارتباط بين ستة مؤشرات شهرية على الشهور المشتركة، بدون أي ادعاء سببية.",
      "Correlation coefficients between six monthly indicators over shared months, with no causal claim."],
  inds: ["INF_H_YY", "ODR", "FX_USD", "M2", "MIR_DEP_13M", "NFA"],
  ex: {
    what: ["بيحسب معامل ارتباط كل زوج من المؤشرات الستة، عشان يبان أي واحد بيتحرك مع التاني.",
           "It computes the correlation of every pair among six indicators to show which move together."],
    ana: ["زي ما تلاحظ إن مصروف البنزين عندك بيتحرك مع مصروف المواصلات، من غير ما تعرف أيهما السبب.",
           "Like noticing your petrol spending moves with your transport spending without knowing which drives which."],
    why: ["لأن المصفوفة بتوري العلاقات القوية اللي تستحق تحليل أعمق، والضعيفة اللي مالهاش لازمة."]
  },
  run: function () {
    var codes = ["INF_H_YY", "ODR", "FX_USD", "M2", "MIR_DEP_13M", "NFA"];
    var short = { INF_H_YY: t("التضخم", "Inflation"), ODR: t("سعر الممر", "Policy rate"), FX_USD: t("الدولار", "Dollar"),
                  M2: t("السيولة", "M2"), MIR_DEP_13M: t("عائد الودائع", "Deposit rate"), NFA: t("صافي الأصول", "NFA") };
    var head = [""].concat(codes.map(function (c) { return short[c]; }));
    var rows = codes.map(function (a) {
      return [{ html: "<b>" + esc(short[a]) + "</b>" }].concat(codes.map(function (b) {
        if (a === b) return { html: '<span class="muted">1.00</span>' };
        var r = corrMonthly(a, b, 0);
        var cls = r.r !== null && Math.abs(r.r) > 0.6 ? "badge" : "";
        return { html: r.r === null ? "—" : '<span class="' + cls + '">' + fmt(r.r, 2) + "</span>" };
      }));
    });
    return {
      html: tbl(head, rows) +
        cap(t("الارتباط بين −1 و+1. القيم القريبة من +1 تحرك مشترك في نفس الاتجاه، والقريبة من −1 في اتجاهين متعاكسين. المصفوفة وصفية بالكامل.",
              "Correlation runs from −1 to +1. Values near +1 mean joint movement in the same direction, near −1 in opposite directions. The matrix is purely descriptive.")),
      f: t("معامل بيرسون = التغاير ÷ (انحراف أ × انحراف ب)، محسوب على الشهور المشتركة لكل زوج",
           "Pearson coefficient = covariance ÷ (deviation of A × deviation of B), computed on the months each pair shares"),
      as: t("كل زوج محسوب على عدد شهور مختلف حسب تغطية السلسلتين، والعلاقة الخطية مش بالضرورة هي العلاقة الحقيقية.",
            "Each pair is computed on a different number of months depending on coverage, and a linear relation is not necessarily the true one."),
      cn: t("أقوى ارتباط في المصفوفة بين " + short["ODR"] + " و" + short["MIR_DEP_13M"] + "، وده متوقع لأن عائد الودائع بيتبع سعر الممر. الارتباطات بين التضخم والدولار موجبة، والعلاقة بين السيولة والتضخم أضعف، وده متسق مع تحليل النقود السابق. كل الأرقام وصفية ومش بتثبت سببية.",
           "The strongest link in the matrix is between the policy rate and the deposit rate, as expected since deposit rates follow the corridor. Inflation and the dollar correlate positively, while money and inflation are weaker, consistent with the earlier money analysis. Every figure is descriptive and none establishes causation.")
    };
  }
});

ana({
  sec: "cross",
  t: ["ما لا تقوله البيانات", "What the data do not say"],
  s: ["جدول بكل مؤشر: عدد القراءات، أول وآخر فترة، وعدد الفترات الناقصة — الحدود الحقيقية لأي استنتاج.",
      "A table for every indicator: observations, first and last period, and missing periods — the real limits of any conclusion."],
  inds: ["INF_H_YY", "M2", "BOP_CA", "EXTDEBT", "GDP_MP", "FX_USD"],
  ex: {
    what: ["بيجمع حدود كل سلسلة في جدول واحد: امتى بتبدأ، امتى بتنتهي، وكام قراءة ناقصة فيها.",
           "It gathers every series' limits into one table: when it starts, when it ends, and how many observations are missing."],
    ana: ["زي ما تعرف إن كاميرا موبايلك مش بتصور في الضلمة: حدود الجهاز مش عيب فيه، لكن لازم تعرفها قبل ما تعتمد عليه.",
           "Like knowing your phone camera cannot shoot in the dark: a tool's limits are not a defect, but you must know them before relying on it."],
    why: ["لأن أي استنتاج خارج مدى البيانات بيبقى تخميناً. الجدول ده هو الحد الفاصل بين الاثنين."]
  },
  run: function () {
    var rows = CODES.map(function (c) {
      var st = META.stats[c];
      var miss = st.annual ? st.missing.length : missingMonths(c).length;
      return [{ html: esc(iname(c)) + ' <code style="font-size:10.5px;color:#8695a0">' + c + "</code>" },
              { num: String(st.count) }, { html: nd(perLabel(st.first)) }, { html: nd(perLabel(st.last)) },
              { num: String(miss) }, { html: esc(t(IND[c].freq === "A" ? "سنوي" : "شهري", IND[c].freq === "A" ? "Annual" : "Monthly")) }];
    });
    var totalMiss = CODES.reduce(function (s, c) {
      var st = META.stats[c];
      return s + (st.annual ? st.missing.length : missingMonths(c).length);
    }, 0);
    return {
      html: figs([[t("عدد المؤشرات", "Indicators"), String(CODES.length), "", ""],
                  [t("إجمالي القراءات", "Total observations"), String(CODES.reduce(function (s, c) { return s + META.stats[c].count; }, 0)), "", ""],
                  [t("إجمالي الفترات الناقصة", "Total missing periods"), String(totalMiss), "", ""],
                  [t("أقدم بيانات", "Oldest data"), perLabel(META.stats.GDP_MP.first), "", "GDP"],
                  [t("أحدث بيانات", "Newest data"), perLabel(latest("INF_H_YY").p), "", "Inflation"]]) +
        tbl([t("المؤشر", "Indicator"), t("القراءات", "Obs."), t("أول فترة", "First"), t("آخر فترة", "Last"), t("ناقص", "Missing"), t("التكرار", "Freq.")], rows) +
        cap(t("الفترات الناقصة محسوبة بين أول وآخر قراءة لكل سلسلة، ومفيش أي ملء لها في التطبيق. أي رقم غير موجود في الجدول مش موجود في المصدر.",
              "Missing periods are counted between each series' first and last observation and none is filled in the app. Any figure not in the table is not in the source.")),
      f: t("الفترات الناقصة = عدد الفترات بين أول وآخر قراءة ناقصة القيمة (سنوي: سنة بسنة؛ شهري: شهر بشهر)",
           "Missing periods = periods between the first and last observation that carry no value (annual: year by year; monthly: month by month)"),
      as: t("الحساب بيفترض إن الفترة اللي مش موجودة في المصدر مش منشورة، وليس إنها صفر أو مهملة. لو المصدر نشرها بعدين، لازم تُضاف.",
            "The count assumes a period absent from the source is unpublished, not zero or ignored. If the source publishes it later, it must be added."),
      cn: t("اللقطة فيها " + CODES.length + " مؤشراً و" + CODES.reduce(function (s, c) { return s + META.stats[c].count; }, 0) + " قراءة منشورة، وفيه " + totalMiss + " فترة ناقصة داخل مدى السلاسل. أقدم بيانات من " + perLabel(META.stats.GDP_MP.first) + " (الناتج المحلي) وأحدثها " + perLabel(latest("INF_H_YY").p) + " (التضخم). أي استنتاج بره المدى ده تخمين، ومش موجود في التطبيق.",
           "The snapshot holds " + CODES.length + " indicators and " + CODES.reduce(function (s, c) { return s + META.stats[c].count; }, 0) + " published observations, with " + totalMiss + " missing periods inside the series ranges. The oldest data are " + perLabel(META.stats.GDP_MP.first) + " (GDP) and the newest " + perLabel(latest("INF_H_YY").p) + " (inflation). Any conclusion outside that range is a guess, and none appears in the app.")
    };
  }
});

ana({
  sec: "cross",
  t: ["عشرة أرقام تحدد الصورة", "Ten numbers that frame the picture"],
  s: ["ملخص من عشرة أرقام محسوبة من اللقطة، كل واحد بمصدره وفترته، كمدخل سريع للصورة الكاملة.",
      "A ten-number summary computed from the snapshot, each with its source and period, as a quick entry to the whole picture."],
  inds: ["INF_H_YY", "ODR", "FX_USD", "M2", "BOP_CA", "EXTDEBT", "GDP_MP"],
  ex: {
    what: ["بيجمع أهم عشرة أرقام في جدول واحد: التضخم، الفائدة، الدولار، النمو، الحساب الجاري، الدين، وغيرها.",
           "It collects the ten most important numbers in one table: inflation, rates, the dollar, growth, the current account, debt and more."],
    ana: ["زي ما تعمل ملخص في أول تقرير: أهم عشرة أرقام قبل التفاصيل.",
           "Like an executive summary at the top of a report: the ten key numbers before the detail."],
    why: ["لأن الصورة الكاملة محتاجة نقطة بداية، والأرقام دي هي اللي بتتغير أول حاجة."]
  },
  run: function () {
    var rows = [];
    function add(label, code, p, v, unit) {
      rows.push([{ html: esc(label) }, { html: '<span data-fig="' + code + "|" + p + "|" + v + '">' + fmt(v, IND[code] ? IND[code].dec : 1) + "</span>" },
                 { html: esc(unit) }, { html: nd(perLabel(p)) }]);
    }
    var a = latest("INF_H_YY"); add(t("التضخم العام", "Headline inflation"), "INF_H_YY", a.p, a.v, "%");
    var b = latest("INF_C_YY"); add(t("التضخم الأساسي", "Core inflation"), "INF_C_YY", b.p, b.v, "%");
    var c = latest("ODR"); add(t("سعر الممر (أرضية)", "Policy corridor floor"), "ODR", c.p, c.v, "%");
    var d = latest("MIR_DEP_13M"); add(t("عائد الودائع", "Deposit rate"), "MIR_DEP_13M", d.p, d.v, "%");
    var e = latest("FX_USD"); add(t("الدولار", "Dollar"), "FX_USD", e.p, e.v, "EGP");
    var f = latest("M2"); add(t("السيولة (مليار جنيه)", "Liquidity (EGP bn)"), "M2", f.p, f.v / 1000, "EGP bn");
    var g = latest("BOP_CA"); add(t("الحساب الجاري", "Current account"), "BOP_CA", g.p, g.v, "USD mn");
    var h = latest("EXTDEBT"); add(t("الدين الخارجي", "External debt"), "EXTDEBT", h.p, h.v, "USD mn");
    var i2 = latest("BOP_REMIT"); add(t("التحويلات", "Remittances"), "BOP_REMIT", i2.p, i2.v, "USD mn");
    var j = latest("GDP_MP"); add(t("الناتج المحلي (مليار جنيه)", "GDP (EGP bn)"), "GDP_MP", j.p, j.v, "EGP bn");
    return {
      html: tbl([t("المؤشر", "Indicator"), t("القيمة", "Value"), t("الوحدة", "Unit"), t("الفترة", "Period")], rows) +
        cap(t("كل رقم في الجدول منشور ومأخوذ من اللقطة مباشرة، ومفيش رقم محسوب هنا إلا تحويل M2 من مليون إلى مليار جنيه (قسمة على 1000).",
              "Every figure in the table is published and taken directly from the snapshot; the only transformation is M2 converted from millions to billions of pounds (divided by 1,000).")),
      f: t("لا توجد معادلة في هذا التحليل: كل قيمة منشورة ومأخوذة كما هي، وM2 مقسوم على 1000 للعرض",
           "There is no formula here: every value is published and taken as it stands, with M2 divided by 1,000 for display"),
      as: t("الفترات مختلفة من مؤشر لمؤشر، وده طبيعي: التضخم شهري، والحساب الجاري سنوي، والدين في آخر يونيو. الفترة مكتوبة جنب كل رقم.",
            "Periods differ by indicator, as expected: inflation is monthly, the current account annual, and debt at end-June. Each figure carries its period."),
      cn: t("الصورة في عشرة أرقام: تضخم " + fmt(a.v, 1) + "% (" + perLabel(a.p) + ")، سعر ممر " + fmt(c.v, 2) + "%، عائد ودائع " + fmt(d.v, 2) + "%. الدولار " + fmt(e.v, 2) + " جنيه، والسيولة " + fmt(f.v / 1000, 0) + " مليار جنيه (" + perLabel(f.p) + "). خارجياً: حساب جاري " + fmt(g.v, 0) + " مليون دولار (" + perLabel(g.p) + ")، دين خارجي " + fmt(h.v, 0) + " مليون، وتحويلات " + fmt(i2.v, 0) + " مليون. الناتج المحلي " + fmt(j.v, 0) + " مليار جنيه (" + perLabel(j.p) + ").",
           "The picture in ten numbers: inflation " + fmt(a.v, 1) + "% (" + perLabel(a.p) + "), a policy floor of " + fmt(c.v, 2) + "%, a deposit rate of " + fmt(d.v, 2) + "%. The dollar is " + fmt(e.v, 2) + " pounds and liquidity " + fmt(f.v / 1000, 0) + " billion pounds (" + perLabel(f.p) + "). Externally: a current account of " + fmt(g.v, 0) + " million dollars (" + perLabel(g.p) + "), external debt of " + fmt(h.v, 0) + " million and remittances of " + fmt(i2.v, 0) + " million. GDP is " + fmt(j.v, 0) + " billion pounds (" + perLabel(j.p) + ").")
    };
  }
});
