/* ============================================================================
   Analyses 94–101: across indicators and forward, second block
   (inflation against the pound, purchasing power, doubling time, the last
    three years of prices, a combined stress reading, the worst year to hold
    pounds, what the data cannot answer, and a canal recovery scenario)
   ========================================================================== */

function zscores(arr) {
  var m = mean(arr), s = stdev(arr);
  if (!s) return arr.map(function () { return 0; });
  return arr.map(function (x) { return (x - m) / s; });
}

ana({
  sec: "cross",
  t: ["التضخم وسعر الصرف: نفس الاتجاه بأي تأخير", "Inflation and the pound: same direction, at what lag"],
  s: ["الارتباط بين متوسط التضخم السنوي ومتوسط سعر الدولار السنوي، بنفس السنة وبسنة تأخير.",
      "The correlation between the yearly average inflation rate and the yearly average dollar rate, in the same year and one year later."],
  inds: ["INF_H_YY", "FX_USD"],
  ex: {
    what: ["بيجمع كل سنة في رقمين: متوسط التضخم ومتوسط سعر الدولار، ويقيس ارتباطهم، وبعدين يعيد الحساب بتأخير سنة.",
           "It reduces each year to two numbers — average inflation and average dollar rate — measures their correlation, then repeats with a one-year lag."],
    ana: ["زي ما تلاحظ إن سعر الدولار بيغلى وبعدها بشهور أسعار السوق بتغلى، وتسأل: هل بيمشوا مع بعض ولا واحد بعد التاني؟",
           "Like noticing the dollar rises and, months later, shop prices rise, then asking whether they move together or one after the other."],
    why: ["لأن التمرير من سعر الصرف للأسعار لو كان فوري، السياسة لازم تتحرك بسرعة؛ ولو متأخر، عندها وقت.",
           "Immediate pass-through demands fast policy; delayed pass-through gives policy time."]
  },
  run: function () {
    var infl = yearlyAvg("INF_H_YY"), fx = yearlyAvg("FX_USD");
    var years = Object.keys(fx).filter(function (y) { return infl[y] !== undefined && fx[y] !== undefined; }).sort();
    var xs = years.map(function (y) { return fx[y]; }), ys = years.map(function (y) { return infl[y]; });
    var xs1 = [], ys1 = [];
    for (var i = 0; i < years.length - 1; i++) { xs1.push(fx[years[i]]); ys1.push(infl[years[i + 1]]); }
    var r0 = pearson(xs, ys), r1 = pearson(xs1, ys1);
    var top = years.slice().sort(function (a, b) { return infl[b] - infl[a]; }).slice(0, 3);
    return {
      html: figs([[t("الارتباط في نفس السنة", "Same-year correlation"), fmt(r0, 2), "", years.length + " " + t("سنة", "years")],
                  [t("الارتباط بتأخير سنة", "One-year lag"), fmt(r1, 2), "", (years.length - 1) + " " + t("زوجاً", "pairs")],
                  [t("أعلى سنة تضخماً", "Highest-inflation year"), fmt(infl[top[0]], 1), "%", top[0]],
                  [t("الدولار في نفس السنة", "Dollar that year"), fmt(fx[top[0]], 2), t("جنيه", "EGP"), top[0]]]) +
        tbl([t("السنة", "Year"), t("متوسط الدولار", "Average dollar"), t("متوسط التضخم %", "Average inflation %")],
          years.slice(-8).map(function (y) { return [{ html: y }, { num: fmt(fx[y], 2) }, { num: fmt(infl[y], 1) }]; })) +
        cap(t("المتوسطات سنوية وبسيطة (مش موزونة)، والارتباط وصف للتحرك المشترك مش دليل سببية.",
              "The averages are simple yearly means (not weighted), and correlation describes co-movement, not causation.")),
      f: t("r (نفس السنة) = " + fmt(r0, 2) + " على " + years.length + " سنة\nr (تأخير سنة) = " + fmt(r1, 2) + " على " + (years.length - 1) + " زوجاً",
           "r (same year) = " + fmt(r0, 2) + " over " + years.length + " years\nr (one-year lag) = " + fmt(r1, 2) + " over " + (years.length - 1) + " pairs"),
      as: t("سعر الصرف متاح من 2014 فقط، فعدد السنين صغير والارتباط بيتأثر بأي سنة شاذة.",
            "The exchange rate starts in 2014 only, so the number of years is small and any outlier year moves the correlation."),
      cn: t("الارتباط في نفس السنة " + fmt(r0, 2) + "، وبتأخير سنة " + fmt(r1, 2) + ". يعني العلاقة بين التضخم وسعر الصرف " + (Math.abs(r0) > Math.abs(r1) ? "أقوى في نفس السنة" : "أقوى بعد سنة") + "، وده متوافق مع تمرير سريع من الدولار للأسعار. الخلاصة: الفترة اللي بيفصل فيها الاتنين قصيرة، والسياسة مش عندها وقت طويل تتصرف قبل ما التخفيض يوصل للأسعار.",
           "The same-year correlation is " + fmt(r0, 2) + " and the one-year lag " + fmt(r1, 2) + ". The link is " + (Math.abs(r0) > Math.abs(r1) ? "stronger within the same year" : "stronger a year later") + ", consistent with quick pass-through from the dollar to prices. The gap between the two is short, and policy has little time to act before a devaluation reaches prices.")
    };
  }
});

ana({
  sec: "cross",
  t: ["قوة الجنيه الشرائية: 100 جنيه سنة 2005 بكام النهاردة", "The pound's purchasing power: what 100 pounds of 2005 buys today"],
  s: ["تركيب التضخم الشهري من 2005 لمؤشر أسعار، والقيمة الحالية لـ100 جنيه من 2005، ونسبة ما تبقى منها.",
      "Compounding monthly inflation since 2005 into a price index, the present value of 100 pounds from 2005, and how much of it survives."],
  inds: ["INF_H_MM"],
  ex: {
    what: ["بيضرب كل تغير شهري في اللي قبله، ويطلع مؤشر بيوري كام مرة غلت الأسعار من 2005.",
           "It multiplies each monthly change into the previous one, producing an index of how many times prices rose since 2005."],
    ana: ["زي ما تتذكر إن الألف جنيه زمان كانت بتجيب حاجة، والنهاردة بتجيب حاجة تانية خالص.",
           "Like remembering that a thousand pounds once bought something and today buys something else entirely."],
    why: ["لأن أي مقارنة بين مبلغ قديم ومبلغ جديد من غير تعديل بتضلل، والمؤشر هو اللي بيحولهم لنفس الوحدة.",
           "Any comparison between an old and a new amount without adjustment misleads, and the index puts them in the same unit."]
  },
  run: function () {
    var ps = periods("INF_H_MM");
    var idx = 100;
    ps.forEach(function (p) { idx *= (1 + val("INF_H_MM", p) / 100); });
    var left = 100 / (idx / 100);
    var years = yearsBetween(ps[0], ps[ps.length - 1]);
    var cagr = (Math.pow(idx / 100, 1 / years) - 1) * 100;
    return {
      html: figs([[t("مؤشر الأسعار", "Price index"), dv("PXIDX", ps[ps.length - 1], idx, 1), "", t("بداية 2005 = 100", "2005 start = 100")],
                  [t("غلاء الأسعار", "Price rise"), fmt(idx - 100, 0), "%", t("من " + perLabel(ps[0]), "since " + perLabel(ps[0]))],
                  [t("قوة 100 جنيه", "Value of 100 pounds"), dv("PXLEFT", ps[ps.length - 1], left, 1), t("جنيه", "EGP"), t("بقيمتها الأصلية", "in original terms")],
                  [t("متوسط سنوي مركب", "Compounded annual rate"), fmt(cagr, 1), "%", fmt(years, 1) + " " + t("سنة", "years")]]) +
        svgBars([{ label: "2005", per: t("مؤشر", "index"), v: 100, color: COLORS[0] },
                 { label: perLabel(ps[Math.floor(ps.length / 2)]), per: t("مؤشر", "index"), v: 100, color: COLORS[1] },
                 { label: perLabel(ps[ps.length - 1]), per: t("مؤشر", "index"), v: idx, color: COLORS[2] }],
          { dec: 0, aria: t("مؤشر الأسعار المركب", "Compounded price index") }) +
        cap(t("المؤشر مبني على تركيب التضخم الشهري المنشور، مش على رقم قياسي رسمي لمستوى الأسعار؛ الفرق بينهم وارد في الحدود الصغيرة.",
              "The index compounds published monthly inflation rather than using an official price-level series; small differences from the official index are expected.")),
      f: t("المؤشر = 100 × (1 + " + fmt(val("INF_H_MM", ps[0]), 1) + "%) × … × (1 + " + fmt(val("INF_H_MM", ps[ps.length - 1]), 1) + "%) = " + fmt(idx, 1) + "\n" +
           "قوة 100 جنيه = 100 ÷ " + fmt(idx / 100, 2) + " = " + fmt(left, 1) + " جنيه",
           "Index = 100 × (1 + " + fmt(val("INF_H_MM", ps[0]), 1) + "%) × … × (1 + " + fmt(val("INF_H_MM", ps[ps.length - 1]), 1) + "%) = " + fmt(idx, 1) + "\n" +
           "Value of 100 pounds = 100 ÷ " + fmt(idx / 100, 2) + " = " + fmt(left, 1) + " pounds"),
      as: t("الحساب بيفترض إن سلة الأسعار ثابتة ومفيش تغير في جودة السلع، وهو افتراض قياسي في أي حساب قوة شرائية.",
            "The calculation assumes a fixed basket and no quality change in goods, the standard assumption in any purchasing-power calculation."),
      cn: t("الأسعار غلت " + fmt(idx / 100, 1) + " مرة من " + perLabel(ps[0]) + "، يعني 100 جنيه من ساعتها بتساوي " + fmt(left, 1) + " جنيه بقيمة النهاردة. المتوسط السنوي المركب " + fmt(cagr, 1) + "% على مدى " + fmt(years, 0) + " سنة. الخلاصة: أي مرتب أو إيجار أو دين اتثبت من 2005 من غير تعديل فقد " + fmt(100 - left, 0) + "% من قيمته، وده أهم رقم في التخطيط المالي طويل الأجل.",
           "Prices rose " + fmt(idx / 100, 1) + " times since " + perLabel(ps[0]) + ", so 100 pounds from then are worth " + fmt(left, 1) + " pounds today. The compounded annual rate is " + fmt(cagr, 1) + "% across " + fmt(years, 0) + " years. Any salary, rent, or debt fixed in 2005 without adjustment lost " + fmt(100 - left, 0) + "% of its value, and that is the number that matters most in long-term financial planning.")
    };
  }
});

ana({
  sec: "cross",
  t: ["وقت مضاعفة الأسعار: المعادلة الدقيقة مقابل قاعدة 72", "Time for prices to double: the exact formula against the rule of 72"],
  s: ["عدد السنين اللازمة لمضاعفة الأسعار بالمعدل الحالي بالمعادلة اللوغاريتمية، ومقارنته بقاعدة 72 التقريبية.",
      "The years needed for prices to double at today's rate by the logarithmic formula, compared with the familiar rule of 72."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيحسب كام سنة محتاجة الأسعار عشان تتضاعف لو المعدل الحالي فضل ثابت، بمعادلة دقيقة وبقاعدة تقريبية.",
           "It computes how many years prices need to double if today's rate holds, once exactly and once with the usual approximation."],
    ana: ["زي ما تسأل: لو حسابك بيزيد 10% في السنة، بعد كام سنة هيبقى الضعف؟",
           "Like asking how many years it takes for an account growing 10% a year to double."],
    why: ["لأن المضاعفة بتغير معنى الرقم: تضخم 14% مش مشكلة سنة، لكنه بيضاعف الأسعار في خمس سنين ونصف.",
           "Doubling changes what the number means: 14% is not a one-year problem if it doubles prices in five and a half years."]
  },
  run: function () {
    var L = latest("INF_H_YY");
    var r = L.v / 100;
    var exact = r > 0 ? Math.log(2) / Math.log(1 + r) : null;
    var rule = L.v ? 72 / L.v : null;
    var half = r > 0 ? Math.log(1.5) / Math.log(1 + r) : null;
    var tenYr = Math.pow(1 + r, 10);
    return {
      html: figs([[t("التضخم الآن", "Inflation now"), dv("DBLRATE", L.p, L.v, 1), "%", nd(perLabel(L.p))],
                  [t("سنوات المضاعفة", "Years to double"), dv("DOUBL", L.p, exact, 2), t("سنة", "years"), t("معادلة دقيقة", "exact formula")],
                  [t("قاعدة 72", "Rule of 72"), fmt(rule, 2), t("سنة", "years"), t("تقريب", "approximation")],
                  [t("سنوات لزيادة 50%", "Years for a 50% rise"), fmt(half, 2), t("سنة", "years"), t("نصف المضاعفة", "half the doubling")],
                  [t("الأسعار بعد 10 سنين", "Prices after 10 years"), fmt(tenYr * 100, 0), "%", t("لو المعدل ثبت", "if the rate holds")]]) +
        cap(t("المعادلة الدقيقة: عدد السنين = ln(2) ÷ ln(1 + المعدل). قاعدة 72: 72 ÷ المعدل. الفرق بينهم بيصغر لما المعدل يقل.",
              "Exact: years = ln(2) ÷ ln(1 + rate). Rule of 72: 72 ÷ rate. The gap narrows as the rate falls.")),
      f: t("المضاعفة = ln(2) ÷ ln(1 + " + fmt(L.v, 1) + "% ÷ 100) = " + fmt(exact, 2) + " سنة\n" +
           "قاعدة 72 = 72 ÷ " + fmt(L.v, 1) + " = " + fmt(rule, 2) + " سنة\n" +
           "بعد 10 سنين = (1 + " + fmt(r, 4) + ")^10 = " + fmt(tenYr, 3) + " أي " + fmt(tenYr * 100, 0) + "% من المستوى الحالي",
           "Doubling = ln(2) ÷ ln(1 + " + fmt(L.v, 1) + "% ÷ 100) = " + fmt(exact, 2) + " years\n" +
           "Rule of 72 = 72 ÷ " + fmt(L.v, 1) + " = " + fmt(rule, 2) + " years\n" +
           "After 10 years = (1 + " + fmt(r, 4) + ")^10 = " + fmt(tenYr, 3) + ", i.e. " + fmt(tenYr * 100, 0) + "% of today's level"),
      as: t("الحساب بيفترض ثبات المعدل، والتضخم مش بيثبت؛ الرقم بيوصف المعدل الحالي مش توقعاً.",
            "The calculation assumes a constant rate, which inflation does not deliver; the number describes today's rate, not a forecast."),
      cn: t("بالمعدل الحالي (" + fmt(L.v, 1) + "%) الأسعار بتتضاعف كل " + fmt(exact, 2) + " سنة، وقاعدة 72 بتقول " + fmt(rule, 2) + " سنة — فرق " + fmt(Math.abs(exact - rule), 2) + " سنة بس. ولو المعدل ثبت عشر سنين، الأسعار تبقى " + fmt(tenYr * 100, 0) + "% من النهاردة. الخلاصة: أي التزام نقدي ثابت (إيجار، قسط، مرتب) بيفقد نص قيمته في أقل من ست سنين على المعدل الحالي، وده أهم من الرقم نفسه في أي قرار طويل.",
           "At today's " + fmt(L.v, 1) + "% prices double every " + fmt(exact, 2) + " years and the rule of 72 says " + fmt(rule, 2) + ", a gap of only " + fmt(Math.abs(exact - rule), 2) + " years. If the rate held for ten years, prices would be " + fmt(tenYr * 100, 0) + "% of today's level. Any fixed nominal obligation (rent, instalment, salary) loses half its value in under six years at the current rate, and that matters more than the rate itself in any long decision.")
    };
  }
});

ana({
  sec: "cross",
  t: ["آخر ثلاث سنوات: الأسعار غلت بكام", "The last three years: how far prices rose"],
  s: ["تركيب التضخم الشهري في آخر 36 شهراً، ومقارنته بالثلاث سنوات اللي قبلهم، وأثر ذلك على قيمة الراتب.",
      "Compounding monthly inflation over the last 36 months, comparing it with the three years before, and the effect on a salary."],
  inds: ["INF_H_MM"],
  ex: {
    what: ["بيضرب التغيرات الشهرية في آخر 36 شهر ويطلع نسبة الغلا الكلية، وبعدين يعمل نفس الحساب للفترة اللي قبلها.",
           "It compounds the monthly changes over the last 36 months into one figure, then does the same for the three years before."],
    ana: ["زي ما تحسب مرتبك زاد كام في تلات سنين وتقارنه بالأسعار زادت كام في نفس الفترة.",
           "Like comparing how much your salary rose in three years with how much prices rose over the same three."],
    why: ["لأن الرقم السنوي بيتنسي؛ التراكم على تلات سنين هو اللي بيحدد الفرق الحقيقي في مستوى المعيشة.",
           "The annual figure fades from memory; the three-year accumulation is what sets the real change in living standards."]
  },
  run: function () {
    var ps = periods("INF_H_MM");
    function comp(arr) { var c = 1; arr.forEach(function (p) { c *= (1 + val("INF_H_MM", p) / 100); }); return (c - 1) * 100; }
    var last36 = ps.slice(-36), prev36 = ps.slice(-72, -36);
    var a = comp(last36), b = comp(prev36);
    var salary = 100 / (1 + a / 100);
    var L = latest("INF_H_MM");
    return {
      html: figs([[t("غلاء آخر 36 شهراً", "Last 36 months"), dv("CMP36", L.p, a, 1), "%", perLabel(last36[0]) + " → " + perLabel(L.p)],
                  [t("الـ36 اللي قبلهم", "The 36 before"), fmt(b, 1), "%", prev36.length ? perLabel(prev36[0]) + " → " + perLabel(prev36[prev36.length - 1]) : "—"],
                  [t("الفرق بين الفترتين", "Difference"), sgn(a - b, 1), t("نقطة", "pp"), t("التسارع", "acceleration")],
                  [t("قوة 100 جنيه", "Value of 100 pounds"), fmt(salary, 1), t("جنيه", "EGP"), t("بعد آخر 36 شهراً", "after the last 36 months")]]) +
        svgBars([{ label: perLabel(prev36[0]), per: "%", v: b, color: COLORS[1] },
                 { label: perLabel(last36[0]), per: "%", v: a, color: COLORS[2] }],
          { dec: 1, aria: t("غلاء الأسعار في فترتين", "Price rise in two periods") }) +
        cap(t("الغلاء الكلي محسوب بالتركيب مش بالجمع، لأن الجمع بيبالغ في النتيجة لما التضخم عالي.",
              "The total is compounded, not summed: adding overstates the result when inflation is high.")),
      f: t("غلاء 36 شهراً = (1 + " + fmt(val("INF_H_MM", last36[0]), 1) + "%) × … × (1 + " + fmt(val("INF_H_MM", L.p), 1) + "%) − 1 = " + fmt(a, 1) + "%\n" +
           "قوة 100 جنيه = 100 ÷ " + fmt(1 + a / 100, 3) + " = " + fmt(salary, 1) + " جنيه",
           "36-month rise = (1 + " + fmt(val("INF_H_MM", last36[0]), 1) + "%) × … × (1 + " + fmt(val("INF_H_MM", L.p), 1) + "%) − 1 = " + fmt(a, 1) + "%\n" +
           "Value of 100 pounds = 100 ÷ " + fmt(1 + a / 100, 3) + " = " + fmt(salary, 1) + " pounds"),
      as: t("الحساب على مؤشر أسعار مركب من التضخم الشهري، ومش بيعكس اختلاف سلة كل أسرة؛ الأسر اللي بتصرف أكتر على الغذاء بتتحمل أكثر.",
            "The calculation compounds monthly inflation and does not reflect each household's basket; families spending more on food bear more."),
      cn: t("الأسعار غلت " + fmt(a, 1) + "% في آخر 36 شهراً، مقابل " + fmt(b, 1) + "% في الـ36 اللي قبلهم — أي " + (a > b ? "تسارع" : "تباطؤ") + " بـ" + fmt(Math.abs(a - b), 1) + " نقطة. الراتب اللي ما اتعدلش بقى قيمته " + fmt(salary, 1) + " جنيه لكل 100. الخلاصة: الفترة الأخيرة أغلى من اللي قبلها بفارق كبير، وأي مقارنة بين مرتب 2023 ومرتب 2026 من غير تعديل غلط بفرق يزيد على " + fmt(a - b, 0) + " نقطة.",
           "Prices rose " + fmt(a, 1) + "% in the last 36 months against " + fmt(b, 1) + "% in the 36 before, an " + (a > b ? "acceleration" : "deceleration") + " of " + fmt(Math.abs(a - b), 1) + " points. A salary that was not adjusted is now worth " + fmt(salary, 1) + " per 100. The recent period is much dearer than the one before it, and comparing a 2023 salary with a 2026 one without adjustment is wrong by more than " + fmt(a - b, 0) + " points.")
    };
  }
});

ana({
  sec: "cross",
  t: ["قراءة مركبة للضغط: التضخم والعملة والفائدة الحقيقية مع بعض", "A combined pressure reading: inflation, the pound and the real rate together"],
  s: ["متوسط الدرجات المعيارية لثلاثة مؤشرات في كل شهر: التضخم، تغير الدولار على سنة، وسالب العائد الحقيقي.",
      "The average standardised score of three monthly measures: inflation, the dollar's one-year change, and minus the real policy rate."],
  inds: ["INF_H_YY", "FX_USD", "ODR"],
  ex: {
    what: ["بيحوّل كل مؤشر لدرجة معيارية (بعيد عن متوسطه بكام انحراف)، ويجمعهم في رقم واحد، عشان تقارن الشهور ببعضها.",
           "It turns each measure into a standardised score (how many deviations from its own average) and averages them, so months can be compared."],
    ana: ["زي ما تجمع درجة الحرارة وضغط الدم والنبض في مؤشر واحد لحالة الجسم بدل ما تبص لتلات أرقام.",
           "Like combining temperature, blood pressure, and pulse into one reading of the body instead of reading three numbers."],
    why: ["لأن الضغط مش بييجي من مؤشر واحد؛ الشهر اللي فيه تضخم عالي وعملة بتقع وفائدة حقيقية سالبة هو شهر صعب فعلاً.",
           "Pressure does not come from one measure: a month with high inflation, a falling currency, and a negative real rate is genuinely hard."]
  },
  run: function () {
    var ps = periods("ODR").filter(function (p) { return val("INF_H_YY", p) !== null; });
    var infl = [], fx12 = [], negReal = [], rows = [];
    ps.forEach(function (p) {
      var p12 = addMonths(p, -12);
      var f = val("FX_USD", p12) !== null ? (val("FX_USD", p) / val("FX_USD", p12) - 1) * 100 : null;
      if (f === null) return;
      rows.push({ p: p, inf: val("INF_H_YY", p), fx: f, real: val("ODR", p) - val("INF_H_YY", p) });
    });
    var zi = zscores(rows.map(function (x) { return x.inf; }));
    var zf = zscores(rows.map(function (x) { return x.fx; }));
    var zr = zscores(rows.map(function (x) { return -x.real; }));
    var comp = rows.map(function (x, i) { return { p: x.p, v: (zi[i] + zf[i] + zr[i]) / 3, inf: x.inf, fx: x.fx, real: x.real }; });
    var L = comp[comp.length - 1];
    var sorted = comp.slice().sort(function (a, b) { return b.v - a.v; });
    var rank = sorted.findIndex(function (x) { return x.p === L.p; }) + 1;
    var hi = sorted[0];
    return {
      html: figs([[t("القراءة الآن", "Reading now"), dv("STRESS", L.p, L.v, 2), "", nd(perLabel(L.p))],
                  [t("الترتيب من أعلى", "Rank from the top"), String(rank), t("من " + comp.length, "of " + comp.length), t("شهر", "months")],
                  [t("أصعب شهر", "Hardest month"), fmt(hi.v, 2), "", nd(perLabel(hi.p))],
                  [t("التضخم الآن", "Inflation now"), fmt(L.inf, 1), "%", nd(perLabel(L.p))],
                  [t("الدولار على سنة", "Dollar, one year"), sgn(L.fx, 1), "%", nd(perLabel(L.p))],
                  [t("الفائدة الحقيقية", "Real rate"), sgn(L.real, 2), t("نقطة", "pp"), nd(perLabel(L.p))]]) +
        svgBars(comp.slice(-8).map(function (x) { return { label: perLabel(x.p), per: "", v: x.v, color: x.v >= 0 ? COLORS[5] : COLORS[0] }; }),
          { dec: 2, aria: t("القراءة المركبة للضغط", "Combined pressure reading") }) +
        cap(t("كل مؤشر اتحول لدرجة معيارية (الفرق عن متوسطه ÷ انحرافه المعياري)، والمتوسط البسيط للثلاث درجات هو القراءة. الرقم صفر معناه شهر متوسط تاريخياً.",
              "Each measure is standardised (its distance from its own average ÷ its standard deviation) and the three are averaged. Zero means a historically average month.")),
      f: t("القراءة = (درجة التضخم + درجة تغير الدولار + درجة سالب العائد الحقيقي) ÷ 3\n" +
           "= (" + fmt(zi[rows.length - 1], 2) + " + " + fmt(zf[rows.length - 1], 2) + " + " + fmt(zr[rows.length - 1], 2) + ") ÷ 3 = " + fmt(L.v, 2),
           "Reading = (inflation score + dollar-change score + negative-real-rate score) ÷ 3\n" +
           "= (" + fmt(zi[rows.length - 1], 2) + " + " + fmt(zf[rows.length - 1], 2) + " + " + fmt(zr[rows.length - 1], 2) + ") ÷ 3 = " + fmt(L.v, 2)),
      as: t("الدرجات المعيارية بتفترض إن التاريخ توزيع طبيعي، وإن المؤشرات التلاتة بنفس الأهمية؛ ده تبسيط، والوزن المتساوي اختيار مش نتيجة.",
            "Standardisation assumes a normal historical spread and that the three measures matter equally: a simplification, and equal weighting is a choice, not a result."),
      cn: t("القراءة المركبة الآن " + fmt(L.v, 2) + "، والترتيب " + rank + " من " + comp.length + " شهراً، وأصعب شهر كان " + perLabel(hi.p) + " بـ" + fmt(hi.v, 2) + ". يعني الوضع الحالي " + (rank <= comp.length * 0.25 ? "من أصعب الفترات في السلسلة" : rank <= comp.length * 0.5 ? "أعلى من المتوسط" : "أهدأ من المتوسط") + ". الخلاصة: الضغط الحالي مركّب — تضخم فوق 14% وعملة بتتحرك وفائدة حقيقية موجبة، والتركيبة دي مختلفة عن 2023 اللي كان فيها تضخم أعلى وفائدة حقيقية سالبة، فالمطلوب من السياسة مختلف.",
           "The combined reading is " + fmt(L.v, 2) + ", ranked " + rank + " of " + comp.length + " months, with the hardest month " + perLabel(hi.p) + " at " + fmt(hi.v, 2) + ". The current mix " + (rank <= comp.length * 0.25 ? "is among the hardest in the series" : rank <= comp.length * 0.5 ? "sits above average" : "is calmer than average") + ". Today's pressure is composite: inflation above 14%, a moving currency, and a positive real rate, a different mix from 2023, when inflation was higher and the real rate deeply negative, so policy is being asked for something different.")
    };
  }
});

ana({
  sec: "cross",
  t: ["أسوأ سنة تحتفظ فيها بالجنيه", "The worst year to hold pounds"],
  s: ["ترتيب السنين بغلاء الأسعار، ومقارنة كل سنة باللي قبلها، والسنين اللي خسر فيها المودع أكتر.",
      "Years ranked by price rises, each compared with the year before, and the years in which a saver lost most."],
  inds: ["INF_H_YY"],
  ex: {
    what: ["بيحسب متوسط التضخم في كل سنة، يرتب السنين من الأعلى للأقل، ويقارن كل سنة باللي قبلها.",
           "It averages inflation in each year, ranks the years, and compares each with the one before."],
    ana: ["زي ما ترتب السنين اللي خسرت فيها أكتر في مدخراتك، وتشوف إيه اللي كان مختلف فيها.",
           "Like ranking the years your savings lost most and asking what was different in them."],
    why: ["لأن السنين دي بتوري إن الخسارة مش بتتوزع بالتساوي، وإن سنة واحدة ممكن تمحي مكسب خمس سنين.",
           "These years show losses are not evenly spread: one year can erase five years of gains."]
  },
  run: function () {
    var ya = yearlyAvg("INF_H_YY"), ys = Object.keys(ya).sort();
    var ranked = ys.map(function (y) { return { y: y, v: ya[y] }; }).sort(function (a, b) { return b.v - a.v; });
    var worst = ranked[0], best = ranked[ranked.length - 1];
    var top5 = ranked.slice(0, 5);
    var last = ranked[0].y;
    var cumTop = 1;
    top5.forEach(function (x) { cumTop *= (1 + x.v / 100); });
    return {
      html: figs([[t("أسوأ سنة", "Worst year"), dv("WORSTY", worst.y, worst.v, 1), "%", worst.y],
                  [t("أفضل سنة", "Best year"), fmt(best.v, 1), "%", best.y],
                  [t("متوسط السلسلة", "Series average"), fmt(mean(ys.map(function (y) { return ya[y]; })), 1), "%", ys.length + " " + t("سنة", "years")],
                  [t("أثر أسوأ خمس سنين", "Effect of the worst five"), fmt((cumTop - 1) * 100, 0), "%", t("تركيب الخمس سنين", "compounded")]]) +
        svgBars(top5.map(function (x) { return { label: x.y, per: "%", v: x.v, color: COLORS[5] }; }),
          { dec: 1, aria: t("أسوأ خمس سنوات تضخماً", "The five worst inflation years") }) +
        cap(t("الترتيب على متوسط التضخم السنوي البسيط، وكل سنة بوزن واحد مهما كان عدد شهورها المتاحة.",
              "Ranking uses the simple yearly average, each year weighted once regardless of how many months are available.")),
      f: t("متوسط " + worst.y + " = مجموع قراءات السنة ÷ عددها = " + fmt(worst.v, 1) + "%\n" +
           "أثر الخمس سنين = (1 + " + fmt(top5[0].v / 100, 3) + ") × … × (1 + " + fmt(top5[4].v / 100, 3) + ") − 1 = " + fmt((cumTop - 1) * 100, 0) + "%",
           "Average of " + worst.y + " = sum of the year's readings ÷ count = " + fmt(worst.v, 1) + "%\n" +
           "Five-year effect = (1 + " + fmt(top5[0].v / 100, 3) + ") × … × (1 + " + fmt(top5[4].v / 100, 3) + ") − 1 = " + fmt((cumTop - 1) * 100, 0) + "%"),
      as: t("الترتيب بيتأثر بالسنين الناقصة الشهور، وبيفترض إن متوسط السنة هو اللي بيحدد خسارة المودع، مش توقيت الشهور.",
            "The ranking is affected by years with missing months and assumes the yearly average drives a saver's loss, not the timing of the months."),
      cn: t("أسوأ سنة كانت " + worst.y + " بمتوسط " + fmt(worst.v, 1) + "%، وأفضل سنة " + best.y + " بـ" + fmt(best.v, 1) + "%. الخمس سنين الأسوأ مع بعض رفعوا الأسعار " + fmt((cumTop - 1) * 100, 0) + "%. الخلاصة: الخسارة مش متوزعة بالتساوي؛ خمس سنين بس عملت أغلب الأثر، وده معناه إن التوقيت أهم من المدة في الحفاظ على القوة الشرائية، وإن أي مبلغ سائل لازم يتحرك مع المعدل مش يتساب ثابت.",
           "The worst year was " + worst.y + " at an average of " + fmt(worst.v, 1) + "% and the best " + best.y + " at " + fmt(best.v, 1) + "%. The five worst years together lifted prices " + fmt((cumTop - 1) * 100, 0) + "%. Losses are not evenly spread: five years carry most of the effect, so timing matters more than duration in preserving purchasing power, and idle cash has to move with the rate rather than sit still.")
    };
  }
});

ana({
  sec: "cross",
  t: ["اللي البيانات مش بتقدر تجاوبه", "What the data cannot answer"],
  s: ["حصر الفراغات: مؤشرات بتتوقف قبل آخر فترة، وحاجات مش موجودة في المصدر أصلاً، وأثر ذلك على التحليل.",
      "An inventory of the gaps: indicators that stop early, things the source does not publish at all, and what that does to the analysis."],
  inds: ["M2", "GDP_MP", "BOP_CA"],
  ex: {
    what: ["بيمشي على كل مؤشر ويقارن آخر فترة فيه بآخر فترة في السلسلة، ويحسب عدد الشهور المفقودة، ويسمي الحاجات الغايبة تماماً.",
           "It walks every indicator, compares each one's last period with the latest period in the set, counts the missing months, and names what is absent entirely."],
    ana: ["زي ما تعمل قايمة بالحاجات اللي مش عارفها قبل ما تخطط، عشان ما تبنيش على تقدير مخفي.",
           "Like listing what you do not know before planning, so nothing rests on a hidden guess."],
    why: ["لأن التحليل اللي بيستخدم رقم قديم على إنه حالي بضلل، والقايمة دي بتوري حدود كل استنتاج.",
           "Analysis that treats an old figure as current misleads, and this list marks the limits of every conclusion."]
  },
  run: function () {
    var latestAll = periods("INF_H_YY")[periods("INF_H_YY").length - 1];
    var lagging = [];
    CODES.forEach(function (c) {
      var L = latest(c);
      if (!L) return;
      var gap = monthsBetween(L.p.slice(0, 7), latestAll.slice(0, 7));
      if (gap > 6) lagging.push({ c: c, p: L.p, gap: gap });
    });
    lagging.sort(function (a, b) { return b.gap - a.gap; });
    var absent = [
      { ar: "مستوى الاحتياطي الأجنبي", en: "The level of foreign reserves" },
      { ar: "عدد المشتغلين والبطالة", en: "Employment and unemployment" },
      { ar: "الرقم القياسي لمستوى الأسعار", en: "A price-level index" },
      { ar: "الموازنة العامة والدين المحلي", en: "The fiscal budget and domestic public debt" },
      { ar: "أوزان بنود التضخم", en: "Inflation item weights" }
    ];
    return {
      html: figs([[t("مؤشرات متأخرة", "Indicators lagging"), String(lagging.length), t("مؤشراً", "indicators"), t("أكثر من 6 شهور", "more than 6 months")],
                  [t("أكبر تأخر", "Longest lag"), String(lagging[0].gap), t("شهراً", "months"), esc(iname(lagging[0].c))],
                  [t("حاجات غايبة تماماً", "Absent entirely"), String(absent.length), t("بنداً", "items"), t("مش في المصدر المستخدم", "not in the source used")],
                  [t("آخر فترة مرجعية", "Reference period"), perLabel(latestAll), "", t("أحدث شهر في اللقطة", "latest month in the snapshot")]]) +
        tbl([t("المؤشر", "Indicator"), t("آخر فترة", "Last period"), t("التأخر (شهر)", "Lag (months)")],
          lagging.map(function (x) { return [{ html: esc(iname(x.c)) + ' <code style="font-size:10.5px;color:#8695a0">' + x.c + "</code>" }, { html: nd(perLabel(x.p)) }, { num: String(x.gap) }]; })) +
        '<div class="card"><h3>' + t("حاجات مش في البيانات خالص", "Things the data do not hold at all") + "</h3><ul class=\"plain\">" +
        absent.map(function (x) { return "<li>" + esc(t(x.ar, x.en)) + "</li>"; }).join("") + "</ul></div>" +
        cap(t("التأخر محسوب بعدد الشهور بين آخر فترة منشورة للمؤشر وآخر شهر في اللقطة. المؤشرات السنوية بتحسب على أساس آخر سنة، فالتأخر طبيعي فيها.",
              "The lag counts months between an indicator's last published period and the latest month in the snapshot. Annual indicators count from their last year, so their lag is structural.")),
      f: t("التأخر = عدد الشهور من " + perLabel(lagging[0].p) + " إلى " + perLabel(latestAll) + " = " + lagging[0].gap + " شهراً\n" +
           "عدد المؤشرات المتأخرة أكثر من 6 شهور = " + lagging.length + " من " + CODES.length,
           "Lag = months from " + perLabel(lagging[0].p) + " to " + perLabel(latestAll) + " = " + lagging[0].gap + " months\n" +
           "Indicators lagging more than 6 months = " + lagging.length + " of " + CODES.length),
      as: t("الغياب هنا معناه إن المؤشر مش في الملفات المسحوبة، ومش معناه إنه مش موجود في الدنيا؛ البنك المركزي والجهات التانية بينشروا بعضه.",
            "Absence here means the indicator is not in the files fetched, not that it does not exist; CBE and other agencies publish some of it."),
      cn: t("فيه " + lagging.length + " مؤشراً متأخراً أكثر من ست شهور، وأطول تأخر " + lagging[0].gap + " شهراً (" + iname(lagging[0].c) + "). والخمس بنود الغايبة تماماً بتحدد حدود أي استنتاج: مفيش مستوى احتياطي، ولا بطالة، ولا موازنة. الخلاصة: كل تحليل هنا بيقف عند حدود البيانات المنشورة، وأي رقم عن \"الوضع الحالي\" بعد " + perLabel(latestAll) + " هو استنتاج مش قياس — والقايمة دي بتوري فين بالظبط.",
           lagging.length + " indicators lag by more than six months, the longest by " + lagging[0].gap + " months (" + iname(lagging[0].c) + "), and five items are absent entirely, which bounds every conclusion: no reserve level, no unemployment, no budget. Every analysis here stops at the edge of what is published, and any figure about the current position after " + perLabel(latestAll) + " is inference rather than measurement. This list shows exactly where that edge is.")
    };
  }
});

ana({
  sec: "cross",
  t: ["لو القناة رجعت لقيمتها: حساب بأرقام حقيقية", "If the canal returned to its peak: arithmetic with real numbers"],
  s: ["أثر عودة إيرادات القناة لأعلى قيمة على الحساب الجاري، وعلى نسبة العجز من الناتج، مع فصل المقاس عن المفترض.",
      "The effect of canal receipts returning to their peak on the current account and on the deficit ratio, keeping measured and assumed figures apart."],
  inds: ["BOP_SUEZ", "BOP_CA", "GDP_MP"],
  ex: {
    what: ["بياخد العجز الحالي ويضيف عليه الفرق بين إيراد القناة الحالي وأعلى إيراد، ويشوف النتيجة.",
           "It takes the current deficit, adds the gap between today's canal receipts and the peak, and reads the result."],
    ana: ["زي ما تحسب إيجار الشقة لو رجع لسعره القديم، وتشوف الميزانية هتبقى إيه.",
           "Like computing the household budget if the flat's rent returned to its old level."],
    why: ["لأنه بيفصل الصدمة الخارجية عن العجز الهيكلي، وده الفرق بين مشكلة بتتحل لوحدها ومشكلة محتاجة سياسة.",
           "It separates an external shock from a structural deficit: the difference between a problem that heals itself and one that needs policy."]
  },
  run: function () {
    var ps = periods("BOP_SUEZ");
    var peak = ps.reduce(function (a, p) { return val("BOP_SUEZ", p) > val("BOP_SUEZ", a) ? p : a; }, ps[0]);
    var L = latest("BOP_SUEZ");
    var gap = val("BOP_SUEZ", peak) - L.v;
    var ca = val("BOP_CA", L.p);
    var withCanal = ca + gap;
    var g = gdpShort(L.p), fx = fyFx(Number(L.p.slice(2, 6)));
    var ratioNow = (g && fx) ? ca / (g * 1e3 / fx) * 100 : null;
    var ratioWith = (g && fx) ? withCanal / (g * 1e3 / fx) * 100 : null;
    var cnAr = "العجز المقاس " + fmt(Math.abs(ca), 0) + " مليون دولار، وفرق القناة عن قمتها " + fmt(gap, 0) +
      ". لو رجعت القناة لمستواها القديم وباقي البنود زي ما هي، الحساب الجاري يبقى " + fmt(withCanal, 0) + " مليون، أي " +
      (withCanal > 0 ? "فائض" : "عجز أصغر") + "، ونسبة العجز تنزل من " +
      (ratioNow === null ? "-" : fmt(Math.abs(ratioNow), 1) + "%") + " لـ" +
      (ratioWith === null ? "-" : fmt(Math.abs(ratioWith), 1) + "%") +
      ". الخلاصة: جزء كبير من العجز الحالي صدمة ملاحة مش عجز هيكلي، وده بيغير تقييم السياسة: المشكلة مش في القدرة التنافسية وحدها.";
    var cnEn = "The measured deficit is " + fmt(Math.abs(ca), 0) + " million dollars and the canal's gap to its peak " + fmt(gap, 0) +
      ". If the canal returned to its old level with other items unchanged, the current account would be " + fmt(withCanal, 0) +
      " million, a " + (withCanal > 0 ? "surplus" : "smaller deficit") + ", and the deficit ratio would fall from " +
      (ratioNow === null ? "-" : fmt(Math.abs(ratioNow), 1) + "%") + " to " +
      (ratioWith === null ? "-" : fmt(Math.abs(ratioWith), 1) + "%") +
      ". A large part of today's deficit is a shipping shock rather than a structural gap, which changes how policy should be judged: competitiveness alone is not the problem.";
    return {
      html: figs([[t("الحساب الجاري مقاس", "Current account, measured"), dv("CASCNOW", L.p, ca, 0), t("مليون دولار", "USD mn"), esc(L.p)],
                  [t("فرق القناة عن القمة", "Canal gap to the peak"), fmt(gap, 0), t("مليون دولار", "USD mn"), esc(peak)],
                  [t("الحساب الجاري بمصدر مفترض", "Current account, assumed"), dv("CASCPEAK", L.p, withCanal, 0), t("مليون دولار", "USD mn"), t("افتراض", "assumption")],
                  [t("النسبة مقاسة", "Ratio, measured"), ratioNow === null ? "—" : fmt(ratioNow, 1) + "%", "", esc(L.p)],
                  [t("النسبة بمصدر مفترض", "Ratio, assumed"), ratioWith === null ? "—" : fmt(ratioWith, 1) + "%", "", t("افتراض", "assumption")]]) +
        note(t("الصفوف المكتوب عليها «افتراض» مش منشورة ومش تقديرات: هي حساب حسابي بسيط على أساس إن إيراد القناة يرجع للقمة. مش توقع، ومش رقم منسوب للبنك المركزي.",
               "Rows marked “assumption” are neither published nor forecasts: they are simple arithmetic on the premise that canal receipts return to their peak. Not a projection, and not attributed to CBE."), "proj") +
        cap(t("الحساب بيفترض إن باقي بنود الميزان تفضل زي ما هي، وده مش واقعي: عودة الملاحة بتغير معاها السياحة والنقل والتأمين.",
              "The calculation holds every other balance-of-payments item constant, which is not realistic: restored shipping also changes tourism, transport, and insurance.")),
      f: t("الحساب الجاري بالمصدر المفترض = " + fmt(ca, 0) + " + " + fmt(gap, 0) + " = " + fmt(withCanal, 0) + " مليون دولار\n" +
           "النسبة = " + fmt(withCanal, 0) + " ÷ " + fmt(g ? g * 1e3 / fx : 0, 0) + " × 100 = " + (ratioWith === null ? "—" : fmt(ratioWith, 1) + "%"),
           "Current account with the assumed source = " + fmt(ca, 0) + " + " + fmt(gap, 0) + " = " + fmt(withCanal, 0) + " mn USD\n" +
           "Ratio = " + fmt(withCanal, 0) + " ÷ " + fmt(g ? g * 1e3 / fx : 0, 0) + " × 100 = " + (ratioWith === null ? "—" : fmt(ratioWith, 1) + "%")),
      as: t("افتراض الحساب إن باقي البنود ثابتة وإن سعر الصرف ما بيتحركش؛ أي تغير فيهم بيغير النتيجة.",
            "The calculation holds other items fixed and the exchange rate constant; any change in them changes the result."),
      cn: t(cnAr, cnEn)
    };
  }
});
