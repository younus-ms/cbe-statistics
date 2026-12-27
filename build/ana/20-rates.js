/* ============================================================================
   Analyses 9–18: interest rates and monetary policy
   ========================================================================== */
sec("rates", "أسعار الفائدة والسياسة النقدية", "Interest rates and monetary policy");

ana({
  sec: "rates",
  t: ["ممر البنك المركزي: من كام لكام؟", "The policy corridor: from where to where?"],
  s: ["أول وآخر قيمة للأرضية والسقف، وعدد مرات التغيير، وأعلى وأدنى مستوى للممر.",
      "The first and last floor and ceiling, the number of changes, and the highest and lowest corridor levels."],
  inds: ["ODR", "OLR"],
  ex: {
    what: ["بيقرأ ممر أسعار الفائدة: الحد الأدنى اللي البنك المركزي بيدفع عليه، والحد الأعلى اللي بياخده، وآخر قيمة لكل واحد.",
           "It reads the policy corridor: the floor the central bank pays and the ceiling it charges, with the latest value of each."],
    ana: ["زي ما تعرف إن البنك بيشتري منك الدولار بسعر ويبيعه بسعر تاني: الفرق بينهم هو هامشه.",
           "Like a bank buying dollars from you at one price and selling at another: the gap is its margin."],
    why: ["لأن الممر هو أداة السياسة النقدية الأولى في مصر، وكل أسعار السوق بتتحرك في نطاقه."]
  },
  run: function () {
    var od = latest("ODR"), ol = latest("OLR");
    var ps = periods("ODR");
    var ch = 0;
    for (var i = 1; i < ps.length; i++) if (val("ODR", ps[i]) !== val("ODR", ps[i - 1])) ch++;
    var hi = ps.reduce(function (a, p) { return val("ODR", p) > val("ODR", a) ? p : a; }, ps[0]);
    var lo = ps.reduce(function (a, p) { return val("ODR", p) < val("ODR", a) ? p : a; }, ps[0]);
    return {
      html: figs([[t("الأرضية الآن", "Floor now"), fmt(od.v, 2), "%", nd(perLabel(od.p))],
                  [t("السقف الآن", "Ceiling now"), fmt(ol.v, 2), "%", nd(perLabel(ol.p))],
                  [t("عرض الممر", "Corridor width"), fmt(ol.v - od.v, 2), t("نقطة", "pp"), t("السقف ناقص الأرضية", "ceiling minus floor")],
                  [t("عدد التغييرات", "Number of changes"), String(ch), t("مرة", "times"), t("من " + perLabel(ps[0]), "since " + perLabel(ps[0]))],
                  [t("أعلى أرضية", "Highest floor"), fmt(val("ODR", hi), 2), "%", nd(perLabel(hi))],
                  [t("أدنى أرضية", "Lowest floor"), fmt(val("ODR", lo), 2), "%", nd(perLabel(lo))]]) +
        cap(t("الممر منشور في المصدر من يوليو 2014 فقط. قبل كده كانت الأداة الأساسية هي أسعار الخصم وأذون الخزانة.",
              "The corridor is published from July 2014 only. Before that the main tools were the discount rate and Treasury bills.")),
      f: t("عرض الممر = " + fmt(ol.v, 2) + "% − " + fmt(od.v, 2) + "% = " + fmt(ol.v - od.v, 2) + " نقطة",
           "Corridor width = " + fmt(ol.v, 2) + "% − " + fmt(od.v, 2) + "% = " + fmt(ol.v - od.v, 2) + " points"),
      as: t("القيمة المنسوبة لكل شهر هي آخر سعر ساري فيه، مش متوسط الشهر. لو السعر اتغير في نص الشهر، الشهر كله بياخد السعر الجديد.",
            "Each month carries the last rate in force, not the month's average. If a rate changed mid-month, the whole month takes the new rate."),
      cn: t("الممر دلوقتي بين " + fmt(od.v, 2) + "% و" + fmt(ol.v, 2) + "%، بعد " + ch + " تغييراً منذ " + perLabel(ps[0]) + ". أعلى أرضية في السلسلة كانت " + fmt(val("ODR", hi), 2) + "% في " + perLabel(hi) + "، وأدنى أرضية " + fmt(val("ODR", lo), 2) + "% في " + perLabel(lo) + ". عرض الممر الحالي " + fmt(ol.v - od.v, 2) + " نقطة، وهو العرض المعتاد في السلسلة.",
           "The corridor now runs from " + fmt(od.v, 2) + "% to " + fmt(ol.v, 2) + "%, after " + ch + " changes since " + perLabel(ps[0]) + ". The highest floor in the series was " + fmt(val("ODR", hi), 2) + "% in " + perLabel(hi) + " and the lowest " + fmt(val("ODR", lo), 2) + "% in " + perLabel(lo) + ". The current width of " + fmt(ol.v - od.v, 2) + " points matches the series' usual width.")
    };
  }
});

ana({
  sec: "rates",
  t: ["العائد الحقيقي على الودائع لليلة واحدة", "The real return on the overnight deposit rate"],
  s: ["سعر العائد ناقص التضخم السنوي، في آخر شهر، ومتوسطه، وعدد الشهور اللي كان فيها سالباً.",
      "The policy rate minus annual inflation: latest, average, and how many months it was negative."],
  inds: ["ODR", "INF_H_YY"],
  ex: {
    what: ["بيطرح التضخم من سعر الفائدة عشان يطلع العائد الحقيقي: هل فلوسك في البنك بتزيد قوتها الشرائية ولا بتقل؟",
           "It subtracts inflation from the interest rate to get the real return: is money in the bank gaining or losing purchasing power?"],
    ana: ["زي ما تحسب إن مرتبك زاد 10% بس الأسعار زادت 15%: انت فعلياً أخدت أقل.",
           "Like a 10% pay rise against 15% inflation: in real terms you took a cut."],
    why: ["لأن العائد الاسمي بيضلل. اللي يهم المدخر هو العائد الحقيقي، وهو أساس قرار الادخار والاستثمار."]
  },
  run: function () {
    var ps = periods("ODR").filter(function (p) { return val("INF_H_YY", p) !== null; });
    var real = ps.map(function (p) { return val("ODR", p) - val("INF_H_YY", p); });
    var neg = real.filter(function (x) { return x < 0; }).length;
    var L = latest("ODR"), inf = val("INF_H_YY", L.p), now = L.v - inf;
    var worst = ps[real.indexOf(Math.min.apply(null, real))];
    return {
      html: figs([[t("العائد الاسمي", "Nominal rate"), fmt(L.v, 2), "%", nd(perLabel(L.p))],
                  [t("التضخم", "Inflation"), fmt(inf, 1), "%", nd(perLabel(L.p))],
                  [t("العائد الحقيقي", "Real return"), sgn(now, 2), t("نقطة", "pp"), t("طرح بسيط", "simple subtraction")],
                  [t("متوسط العائد الحقيقي", "Average real return"), sgn(mean(real), 2), t("نقطة", "pp"), t("على " + ps.length + " شهر", "over " + ps.length + " months")],
                  [t("شهور بعائد سالب", "Months with a negative return"), String(neg), t("من " + ps.length, "of " + ps.length), t("نسبة " + fmt(neg / ps.length * 100, 0) + "%", fmt(neg / ps.length * 100, 0) + "%")],
                  [t("أسوأ شهر", "Worst month"), sgn(Math.min.apply(null, real), 2), t("نقطة", "pp"), nd(perLabel(worst))]]) +
        cap(t("ده طرح بسيط (Fisher التقريبي)، مش معدل مركب. الفرق بينه وبين الحساب الدقيق صغير في المستويات العادية، وبيكبر لو التضخم عالي جداً.",
              "This is simple subtraction (the approximate Fisher relation), not a compounded rate. The difference from the exact calculation is small at ordinary levels and grows when inflation is very high.")),
      f: t("العائد الحقيقي = " + fmt(L.v, 2) + "% − " + fmt(inf, 1) + "% = " + sgn(now, 2) + " نقطة",
           "Real return = " + fmt(L.v, 2) + "% − " + fmt(inf, 1) + "% = " + sgn(now, 2) + " points"),
      as: t("التضخم المستخدم هو السنوي المنشور لنفس الشهر. الحساب بيفترض إن المدخر بياخد سعر الممر، وده مش متاح للأفراد عادة؛ الودائع الفعلية أقل من كده.",
            "The inflation used is the published annual rate for the same month. The calculation assumes the saver earns the corridor rate, which households do not normally get; actual deposits earn less."),
      cn: t("العائد الحقيقي على سعر الممر الآن " + sgn(now, 2) + " نقطة، ومتوسطه على " + ps.length + " شهر " + sgn(mean(real), 2) + " نقطة. في " + neg + " شهراً (" + fmt(neg / ps.length * 100, 0) + "%) كان العائد سالباً، وأسوأ شهر " + perLabel(worst) + " بـ" + sgn(Math.min.apply(null, real), 2) + " نقطة. يعني في الفترات دي كان الاحتفاظ بالجنيه في البنك بيخسر قوة شرائية.",
           "The real return on the corridor rate is now " + sgn(now, 2) + " points, against an average of " + sgn(mean(real), 2) + " over " + ps.length + " months. In " + neg + " months (" + fmt(neg / ps.length * 100, 0) + "%) it was negative, worst in " + perLabel(worst) + " at " + sgn(Math.min.apply(null, real), 2) + " points. In those periods holding pounds in the bank lost purchasing power.")
    };
  }
});

ana({
  sec: "rates",
  t: ["العائد الحقيقي على ودائع البنوك الفعلية", "The real return on what banks actually pay depositors"],
  s: ["متوسط عائد الودائع (1–3 شهور) ناقص التضخم، في آخر شهر متاح، ومتوسطه السنوي.",
      "The weighted average deposit rate (1–3 months) minus inflation: latest available month and its yearly average."],
  inds: ["MIR_DEP_13M", "INF_H_YY"],
  ex: {
    what: ["نفس فكرة العائد الحقيقي، لكن على الفايدة اللي البنوك بتدفعها فعلاً للأفراد، مش سعر الممر.",
           "The same real-return idea, but using the interest banks actually pay depositors rather than the policy rate."],
    ana: ["زي ما تقارن الفايدة اللي مكتوبة على حسابك بغلاء السوق: لو الغلاء أعلى، رصيدك بيصغر قيمته.",
           "Like comparing the interest printed on your account with market inflation: if inflation is higher, your balance shrinks in real terms."],
    why: ["لأن ده الرقم اللي بيخص المدخر العادي، والفجوة بينه وبين الممر هي جزء من ربح البنك."]
  },
  run: function () {
    var ps = periods("MIR_DEP_13M").filter(function (p) { return val("INF_H_YY", p) !== null; });
    var real = ps.map(function (p) { return val("MIR_DEP_13M", p) - val("INF_H_YY", p); });
    var ya = {};
    ps.forEach(function (p) {
      var y = p.slice(0, 4);
      (ya[y] = ya[y] || []).push(val("MIR_DEP_13M", p) - val("INF_H_YY", p));
    });
    var ys = Object.keys(ya).sort();
    var L = latest("MIR_DEP_13M");
    var now = L.v - val("INF_H_YY", L.p);
    var negYears = ys.filter(function (y) { return mean(ya[y]) < 0; });
    return {
      html: figs([[t("عائد الودائع", "Deposit rate"), fmt(L.v, 2), "%", nd(perLabel(L.p))],
                  [t("التضخم", "Inflation"), fmt(val("INF_H_YY", L.p), 1), "%", nd(perLabel(L.p))],
                  [t("العائد الحقيقي", "Real return"), sgn(now, 2), t("نقطة", "pp"), t("آخر شهر", "latest month")],
                  [t("متوسط الفترة", "Period average"), sgn(mean(real), 2), t("نقطة", "pp"), t("على " + ps.length + " شهر", "over " + ps.length + " months")],
                  [t("سنوات بمتوسط سالب", "Years with a negative average"), String(negYears.length), t("من " + ys.length, "of " + ys.length), negYears.length ? negYears.join("، ") : "—"]]) +
        cap(t("عائد الودائع رقم مرجح على 23 بنكاً تمثل أكثر من 80% من الودائع، فهو أقرب للي بياخده المدخر فعلاً من سعر الممر.")),
      f: t("العائد الحقيقي = " + fmt(L.v, 2) + "% − " + fmt(val("INF_H_YY", L.p), 1) + "% = " + sgn(now, 2) + " نقطة",
           "Real return = " + fmt(L.v, 2) + "% − " + fmt(val("INF_H_YY", L.p), 1) + "% = " + sgn(now, 2) + " points"),
      as: t("الودائع 1–3 شهور مش هي كل أنواع الودائع، وشهادات الادخار طويلة الأجل بتعطي عائد مختلف. الرقم ده متوسط فئة واحدة.",
            "One-to-three-month deposits are not all deposits, and long-term certificates pay differently. This is one maturity band's average."),
      cn: t("المدخر اللي بياخد عائد الودائع الحالي (" + fmt(L.v, 2) + "%) بيحقق عائداً حقيقياً " + sgn(now, 2) + " نقطة في " + perLabel(L.p) + ". على مدى " + ps.length + " شهر، المتوسط " + sgn(mean(real), 2) + " نقطة، وفيه " + negYears.length + " سنة كان متوسط العائد الحقيقي فيها سالباً. ده يوضح ليه الناس بتبحث عن شهادات أو أصول تانية وقت التضخم العالي.",
           "A saver earning the current deposit rate (" + fmt(L.v, 2) + "%) gets a real return of " + sgn(now, 2) + " points in " + perLabel(L.p) + ". Over " + ps.length + " months the average is " + sgn(mean(real), 2) + " points, and " + negYears.length + " years had a negative average real return. That explains the search for certificates and other assets when inflation is high.")
    };
  }
});

ana({
  sec: "rates",
  t: ["هامش البنوك بين الإقراض والودائع", "The banks' lending-to-deposit margin"],
  s: ["الفرق بين متوسط عائد القروض ومتوسط عائد الودائع، آخر قيمة ومتوسطها وأعلى وأدنى قيمة.",
      "The gap between the average loan rate and the average deposit rate: latest, average, highest and lowest."],
  inds: ["MIR_LOAN_1Y", "MIR_DEP_13M"],
  ex: {
    what: ["بيحسب الفرق بين الفايدة اللي البنك بياخدها على القروض واللي بيدفعها على الودائع، وهو ربحه من الوساطة.",
           "It computes the gap between what a bank charges borrowers and pays depositors: its intermediation margin."],
    ana: ["زي تاجر بيشتري بسعر ويبيع بسعر أعلى: الفرق هو مكسبه قبل المصاريف.",
           "Like a trader buying at one price and selling higher: the gap is the gross margin."],
    why: ["لأن الهامش بيفسر الفرق بين اللي بتدفعه كتاجر أو مستلف واللي بتاخده كمدخر، واتساعه بيقلل الحافز للادخار."]
  },
  run: function () {
    var ps = periods("MIR_DEP_13M").filter(function (p) { return val("MIR_LOAN_1Y", p) !== null; });
    var sp = ps.map(function (p) { return val("MIR_LOAN_1Y", p) - val("MIR_DEP_13M", p); });
    var L = latest("MIR_DEP_13M");
    var now = val("MIR_LOAN_1Y", L.p) - L.v;
    var hi = ps[sp.indexOf(Math.max.apply(null, sp))], lo = ps[sp.indexOf(Math.min.apply(null, sp))];
    return {
      html: figs([[t("عائد القروض", "Loan rate"), fmt(val("MIR_LOAN_1Y", L.p), 2), "%", nd(perLabel(L.p))],
                  [t("عائد الودائع", "Deposit rate"), fmt(L.v, 2), "%", nd(perLabel(L.p))],
                  [t("الهامش", "Margin"), fmt(now, 2), t("نقطة", "pp"), t("القروض ناقص الودائع", "loans minus deposits")],
                  [t("متوسط الهامش", "Average margin"), fmt(mean(sp), 2), t("نقطة", "pp"), t("على " + ps.length + " شهر", "over " + ps.length + " months")],
                  [t("أوسع هامش", "Widest margin"), fmt(val("MIR_LOAN_1Y", hi) - val("MIR_DEP_13M", hi), 2), t("نقطة", "pp"), nd(perLabel(hi))],
                  [t("أضيق هامش", "Narrowest margin"), fmt(val("MIR_LOAN_1Y", lo) - val("MIR_DEP_13M", lo), 2), t("نقطة", "pp"), nd(perLabel(lo))]]) +
        cap(t("الهامش ده مش ربح صافي: البنك بيخصم منه المصاريف الإدارية ومخصصات الديون المشكوك فيها والضرائب.",
              "This margin is not net profit: administrative costs, loan-loss provisions and taxes come out of it.")),
      f: t("الهامش = " + fmt(val("MIR_LOAN_1Y", L.p), 2) + "% − " + fmt(L.v, 2) + "% = " + fmt(now, 2) + " نقطة",
           "Margin = " + fmt(val("MIR_LOAN_1Y", L.p), 2) + "% − " + fmt(L.v, 2) + "% = " + fmt(now, 2) + " points"),
      as: t("العائدان متوسطات مرجحة لبنوك مختلفة (الودائع 23 بنكاً، والقروض عينة مماثلة)، فالفرق تقريبي ومش هامش بنك واحد بعينه.",
            "Both rates are weighted averages across banks, so the gap is approximate and is not any single bank's margin."),
      cn: t("الهامش الآن " + fmt(now, 2) + " نقطة، ومتوسطه على السلسلة " + fmt(mean(sp), 2) + " نقطة. أوسع هامش كان " + fmt(val("MIR_LOAN_1Y", hi) - val("MIR_DEP_13M", hi), 2) + " نقطة في " + perLabel(hi) + "، وأضيق هامش " + fmt(val("MIR_LOAN_1Y", lo) - val("MIR_DEP_13M", lo), 2) + " في " + perLabel(lo) + ". الهامش الواسع معناه إن الفايدة اللي بتدفعها كتاجر أعلى بكتير من اللي بتاخدها كمدخر، وده بيقلل الحافز للادخار في البنوك.",
           "The margin is now " + fmt(now, 2) + " points against a series average of " + fmt(mean(sp), 2) + ". The widest was " + fmt(val("MIR_LOAN_1Y", hi) - val("MIR_DEP_13M", hi), 2) + " points in " + perLabel(hi) + " and the narrowest " + fmt(val("MIR_LOAN_1Y", lo) - val("MIR_DEP_13M", lo), 2) + " in " + perLabel(lo) + ". A wide margin means borrowers pay far more than savers receive, which weakens the incentive to keep money in the bank.")
    };
  }
});

ana({
  sec: "rates",
  t: ["كم مرة رفع وكم مرة خفّض؟", "How many hikes and how many cuts?"],
  s: ["عدد الزيادات والتخفيضات في أرضية الممر، وأكبرها، والمدة الزمنية بين كل قرار والتاني.",
      "The number of increases and cuts in the corridor floor, the largest of each, and the time between decisions."],
  inds: ["ODR"],
  ex: {
    what: ["بيعد كل مرة اتغير فيها سعر الفائدة، ويصنفها زيادة أو تخفيض، ويطلع أكبرها وأصغرها.",
           "It counts every change in the policy rate, classifies each as a hike or a cut, and finds the largest and smallest."],
    ana: ["زي ما تعد كام مرة زاد مرتبك وكام مرة قل، وتشوف أكبر زيادة وأكبر خسارة.",
           "Like counting how many times your salary went up and down, and finding the biggest rise and the biggest cut."],
    why: ["لأن اتجاه القرارات بيقول لك فين السياسة النقدية دلوقتي: في دورة تشديد ولا تيسير."]
  },
  run: function () {
    var ps = periods("ODR"), ups = [], downs = [];
    for (var i = 1; i < ps.length; i++) {
      var d = val("ODR", ps[i]) - val("ODR", ps[i - 1]);
      if (d > 0.001) ups.push({ p: ps[i], d: d });
      else if (d < -0.001) downs.push({ p: ps[i], d: d });
    }
    var bigUp = ups.reduce(function (a, x) { return x.d > a.d ? x : a; }, { p: null, d: 0 });
    var bigDown = downs.reduce(function (a, x) { return x.d < a.d ? x : a; }, { p: null, d: 0 });
    return {
      html: figs([[t("مرات الرفع", "Hikes"), String(ups.length), "", t("من " + perLabel(ps[0]), "since " + perLabel(ps[0]))],
                  [t("مرات التخفيض", "Cuts"), String(downs.length), "", ""],
                  [t("أكبر رفع", "Largest hike"), sgn(bigUp.d, 2), t("نقطة", "pp"), bigUp.p ? nd(perLabel(bigUp.p)) : "—"],
                  [t("أكبر تخفيض", "Largest cut"), sgn(bigDown.d, 2), t("نقطة", "pp"), bigDown.p ? nd(perLabel(bigDown.p)) : "—"],
                  [t("آخر قرار", "Last change"), sgn(val("ODR", ps[ps.length - 1]) - val("ODR", ps[ps.length - 2]), 2), t("نقطة", "pp"), nd(perLabel(ps[ps.length - 1]))]]) +
        cap(t("العدد محسوب من تغيرات السلسلة الشهرية، فأي قرارين في نفس الشهر بيظهروا كقرار واحد، والشهر اللي مافيهوش قرار بياخد آخر سعر ساري.",
              "Counts come from the monthly series, so two decisions in one month appear as one, and a month with no decision carries the last rate in force.")),
      f: t("عدد القرارات = عدد المرات اللي اختلفت فيها قيمة الشهر عن الشهر اللي قبله",
           "Number of decisions = number of months whose value differs from the previous month's"),
      as: t("التصنيف بيعتمد على إشارة التغير فقط، ومش بيربط القرار بحدث معين أو باجتماع لجنة السياسة النقدية.",
            "Classification uses only the sign of the change and does not tie it to a specific event or MPC meeting."),
      cn: t("من " + perLabel(ps[0]) + "، رفع البنك المركزي " + ups.length + " مرة وخفّض " + downs.length + " مرة. أكبر رفع " + sgn(bigUp.d, 2) + " نقطة" + (bigUp.p ? " في " + perLabel(bigUp.p) : "") + "، وأكبر تخفيض " + sgn(bigDown.d, 2) + " نقطة" + (bigDown.p ? " في " + perLabel(bigDown.p) : "") + ". آخر تغيير " + sgn(val("ODR", ps[ps.length - 1]) - val("ODR", ps[ps.length - 2]), 2) + " نقطة في " + perLabel(ps[ps.length - 1]) + ".",
           "Since " + perLabel(ps[0]) + " the central bank raised rates " + ups.length + " times and cut them " + downs.length + " times. The largest hike was " + sgn(bigUp.d, 2) + " points" + (bigUp.p ? " in " + perLabel(bigUp.p) : "") + " and the largest cut " + sgn(bigDown.d, 2) + " points" + (bigDown.p ? " in " + perLabel(bigDown.p) : "") + ". The last change was " + sgn(val("ODR", ps[ps.length - 1]) - val("ODR", ps[ps.length - 2]), 2) + " points in " + perLabel(ps[ps.length - 1]) + ".")
    };
  }
});

ana({
  sec: "rates",
  t: ["هل سعر الفائدة بيلحق التضخم؟ ارتباط بتأخيرات مختلفة", "Does the policy rate follow inflation? Correlation at different lags"],
  s: ["معامل ارتباط بين التضخم السنوي وسعر الممر بتأخير 0 و3 و6 و12 شهر، عشان نشوف إذا كان القرار بيلحق التضخم ولا بيسبقه.",
      "The correlation between annual inflation and the policy rate at lags of 0, 3, 6 and 12 months, to see whether decisions follow inflation or lead it."],
  inds: ["ODR", "INF_H_YY"],
  ex: {
    what: ["بيختبر إذا كان التضخم في شهر معين مرتبط بسعر الفائدة بعد 3 أو 6 أو 12 شهر. الارتباط الأعلى بيوري التأخير اللي بيتحركوا بيه مع بعض.",
           "It tests whether inflation in one month is linked to the policy rate 3, 6 or 12 months later. The strongest link shows the lag at which they move together."],
    ana: ["زي ما تلاحظ إن مصاريفك بتزيد في الشتاء وسعر الغاز بيزيد بعدها بثلاث شهور: الارتباط بيبان أكتر لما تزحّ المدة.",
           "Like noticing your bills rise in winter and gas prices rise three months later: the link looks strongest when you shift the timing."],
    why: ["لأن فهم التأخير بيقول لك إذا كان البنك المركزي بيتحرك استباقاً ولا رد فعل، وده بيفرق في توقع القرار الجاي."]
  },
  run: function () {
    var lags = [0, 3, 6, 12], rows = [], best = null;
    lags.forEach(function (k) {
      var r = corrMonthly("INF_H_YY", "ODR", k);
      rows.push([{ html: t("تأخير " + k + " شهر", k + "-month lag") }, { num: r.r === null ? "—" : fmt(r.r, 2) }, { num: String(r.n) }]);
      if (r.r !== null && (!best || Math.abs(r.r) > Math.abs(best.r))) best = { k: k, r: r.r, n: r.n };
    });
    return {
      html: tbl([t("التأخير", "Lag"), t("الارتباط", "Correlation"), t("عدد الشهور", "Months")], rows) +
        cap(t("الارتباط بيوصف التحرك المشترك، ومش بيثبت إن التضخم سبب القرار. التأخير الأقوى إشارة وصفية على توقيت رد الفعل.",
              "Correlation describes co-movement and does not prove inflation caused the decision. The strongest lag is a descriptive signal of reaction timing.")),
      f: t("الارتباط = معامل بيرسون بين سلسلة التضخم الشهرية وسلسلة السعر بعد إزاحة " + (best ? best.k : 0) + " شهر",
           "Correlation = Pearson coefficient between the monthly inflation series and the rate series shifted by " + (best ? best.k : 0) + " months"),
      as: t("الارتباط الخطي بيفترض علاقة مستقيمة، والعلاقة الحقيقية بين التضخم والفائدة غالباً غير خطية وبتتأثر بعوامل تانية.",
            "Linear correlation assumes a straight-line relation, while the real link between inflation and rates is usually non-linear and driven by other factors too."),
      cn: t("أقوى ارتباط عند تأخير " + (best ? best.k : "—") + " شهر بقيمة " + (best ? fmt(best.r, 2) : "—") + " على " + (best ? best.n : 0) + " شهر. ده يعني إن التحرك المشترك بين التضخم وسعر الفائدة بيبان أوضح لما نزحّ السعر " + (best ? best.k : 0) + " شهر بعد التضخم، وده متسق مع رد فعل على التضخم مش استباق له.",
           "The strongest link is at a " + (best ? best.k : "—") + "-month lag with a correlation of " + (best ? fmt(best.r, 2) : "—") + " over " + (best ? best.n : 0) + " months. That means the co-movement is clearest when the rate is shifted " + (best ? best.k : 0) + " months after inflation, consistent with a reaction to inflation rather than anticipation of it.")
    };
  }
});

ana({
  sec: "rates",
  t: ["سعر الخصم وممر الفائدة: علاقة الأداة القديمة بالجديدة", "The discount rate and the corridor: old tool against new"],
  s: ["الفرق بين سعر إعادة الخصم وأرضية الممر في كل شهر، وعدد المرات اللي كانوا فيها متساويين.",
      "The gap between the discount rate and the corridor floor each month, and how often they were equal."],
  inds: ["DISC", "ODR"],
  ex: {
    what: ["بيقارن سعرين للبنك المركزي: القديم (الخصم) والجديد (أرضية الممر)، ويشوف الفرق بينهم عبر الزمن.",
           "It compares two central bank rates: the older discount rate and the newer corridor floor, and tracks the gap between them."],
    ana: ["زي ما تقارن سعر الفايدة على عقد قديم بسعر السوق النهاردة: الاتنين أسعار فايدة، بس واحد تاريخي والتاني حالي.",
           "Like comparing the rate on an old contract with today's market rate: both are interest rates, one historical and one current."],
    why: ["لأن سعر الخصم لسه بيستخدم كسعر مرجعي في بعض العقود، والفرق بينه وبين الممر بيقول لك إذا كان لسه متسق مع السياسة الحالية."]
  },
  run: function () {
    var ps = periods("ODR").filter(function (p) { return val("DISC", p) !== null; });
    var gaps = ps.map(function (p) { return val("DISC", p) - val("ODR", p); });
    var equal = gaps.filter(function (g) { return Math.abs(g) < 0.001; }).length;
    var L = latest("ODR");
    return {
      html: figs([[t("سعر الخصم", "Discount rate"), fmt(val("DISC", L.p), 2), "%", nd(perLabel(L.p))],
                  [t("أرضية الممر", "Corridor floor"), fmt(L.v, 2), "%", nd(perLabel(L.p))],
                  [t("الفرق", "Gap"), sgn(val("DISC", L.p) - L.v, 2), t("نقطة", "pp"), t("خصم ناقص أرضية", "discount minus floor")],
                  [t("متوسط الفرق", "Average gap"), sgn(mean(gaps), 2), t("نقطة", "pp"), t("على " + ps.length + " شهر", "over " + ps.length + " months")],
                  [t("شهور التساوي", "Months equal"), String(equal), t("من " + ps.length, "of " + ps.length), t("نسبة " + fmt(equal / ps.length * 100, 0) + "%", fmt(equal / ps.length * 100, 0) + "%")]]) +
        cap(t("سعر الخصم أطول سلسلة متاحة (من 1991)، لكنه مش أداة السياسة الأساسية من 2014. استخدامه في التحليل هنا للمقارنة فقط.",
              "The discount rate is the longest available series (from 1991) but has not been the main policy tool since 2014. It is used here for comparison only.")),
      f: t("الفرق = " + fmt(val("DISC", L.p), 2) + "% − " + fmt(L.v, 2) + "% = " + sgn(val("DISC", L.p) - L.v, 2) + " نقطة",
           "Gap = " + fmt(val("DISC", L.p), 2) + "% − " + fmt(L.v, 2) + "% = " + sgn(val("DISC", L.p) - L.v, 2) + " points"),
      as: t("مقارنة سعرين بأدوات مختلفة الغرض؛ التساوي بينهم مش شرط، والاختلاف مش خطأ.",
            "The two rates serve different purposes; equality is not required and a difference is not an error."),
      cn: t("سعر الخصم الآن " + fmt(val("DISC", L.p), 2) + "% وأرضية الممر " + fmt(L.v, 2) + "%، بفرق " + sgn(val("DISC", L.p) - L.v, 2) + " نقطة. على " + ps.length + " شهر، كانوا متساويين في " + equal + " شهراً، ومتوسط الفرق " + sgn(mean(gaps), 2) + " نقطة.",
           "The discount rate is now " + fmt(val("DISC", L.p), 2) + "% against a corridor floor of " + fmt(L.v, 2) + "%, a gap of " + sgn(val("DISC", L.p) - L.v, 2) + " points. Across " + ps.length + " months they were equal in " + equal + ", with an average gap of " + sgn(mean(gaps), 2) + " points.")
    };
  }
});

ana({
  sec: "rates",
  t: ["أعلى وأدنى فائدة في التاريخ المنشور", "The highest and lowest rates in the published history"],
  s: ["أعلى وأدنى قيمة لسعر الخصم منذ 1991، وأعلى وأدنى قيمة لأرضية الممر منذ 2014، مع توقيت كل واحدة.",
      "The highest and lowest discount rate since 1991, and the highest and lowest corridor floor since 2014, with their dates."],
  inds: ["DISC", "ODR"],
  ex: {
    what: ["بيرتب كل قراءات سعر الخصم ويطلع أعلى وأدنى قيمة، ويعمل نفس الشيء للممر، مع تاريخ كل قيمة.",
           "It ranks every discount-rate reading, finds the highest and lowest, repeats for the corridor, and dates each one."],
    ana: ["زي ما تعرف إن أعلى فايدة دفعتها في حياتك كانت في سنة معينة، وأقل فايدة في سنة تانية.",
           "Like knowing the highest interest you ever paid was in one year and the lowest in another."],
    why: ["لأن المقارنة عبر عقود بتوري إن مستوى الفائدة الحالي قريب من أي حقبة تاريخية، وده سياق مهم لأي قرار تمويل."]
  },
  run: function () {
    var dp = periods("DISC"), op = periods("ODR");
    var dh = dp.reduce(function (a, p) { return val("DISC", p) > val("DISC", a) ? p : a; }, dp[0]);
    var dl = dp.reduce(function (a, p) { return val("DISC", p) < val("DISC", a) ? p : a; }, dp[0]);
    var oh = op.reduce(function (a, p) { return val("ODR", p) > val("ODR", a) ? p : a; }, op[0]);
    var ol = op.reduce(function (a, p) { return val("ODR", p) < val("ODR", a) ? p : a; }, op[0]);
    var now = latest("ODR").v;
    var pctRank = dp.filter(function (p) { return val("DISC", p) < val("DISC", dh); }).length / dp.length * 100;
    return {
      html: figs([[t("أعلى خصم", "Highest discount"), fmt(val("DISC", dh), 2), "%", nd(perLabel(dh))],
                  [t("أدنى خصم", "Lowest discount"), fmt(val("DISC", dl), 2), "%", nd(perLabel(dl))],
                  [t("أعلى أرضية ممر", "Highest corridor floor"), fmt(val("ODR", oh), 2), "%", nd(perLabel(oh))],
                  [t("أدنى أرضية ممر", "Lowest corridor floor"), fmt(val("ODR", ol), 2), "%", nd(perLabel(ol))],
                  [t("الممر الآن", "Corridor now"), fmt(now, 2), "%", nd(perLabel(latest("ODR").p))]]) +
        cap(t("سعر الخصم منشور من 1991، فمقارنته بالممر (من 2014) مش مقارنة زي بزي، لكنها بتوري موقع المستوى الحالي في تاريخ طويل.",
              "The discount rate runs from 1991, so comparing it with the corridor (from 2014) is not like for like, but it places today's level in a long history.")),
      f: t("أعلى قيمة = أكبر قراءة في السلسلة المنشورة، وأدنى قيمة = أصغر قراءة، بدون أي تعديل",
           "Highest = the largest reading in the published series; lowest = the smallest, with no adjustment"),
      as: t("القراءات الشهرية مأخوذة كآخر سعر ساري في الشهر، فقرار في نص الشهر بيظهر في الشهر ده كامل.",
            "Monthly readings take the last rate in force, so a mid-month decision shows for the whole month."),
      cn: t("أعلى سعر خصم في التاريخ المنشور " + fmt(val("DISC", dh), 2) + "% في " + perLabel(dh) + "، وأدنى " + fmt(val("DISC", dl), 2) + "% في " + perLabel(dl) + ". الممر وصل لأعلى أرضية " + fmt(val("ODR", oh), 2) + "% في " + perLabel(oh) + " وأدنى " + fmt(val("ODR", ol), 2) + "% في " + perLabel(ol) + ". المستوى الحالي (" + fmt(now, 2) + "%) أعلى من " + fmt(pctRank, 0) + "% من قراءات سعر الخصم المنشورة.",
           "The highest discount rate in the published history is " + fmt(val("DISC", dh), 2) + "% in " + perLabel(dh) + " and the lowest " + fmt(val("DISC", dl), 2) + "% in " + perLabel(dl) + ". The corridor reached a floor of " + fmt(val("ODR", oh), 2) + "% in " + perLabel(oh) + " and a low of " + fmt(val("ODR", ol), 2) + "% in " + perLabel(ol) + ". Today's level of " + fmt(now, 2) + "% is above " + fmt(pctRank, 0) + "% of the published discount-rate readings.")
    };
  }
});

ana({
  sec: "rates",
  t: ["كام شهر بيفضل السعر ثابت؟", "How long does a rate usually stay put?"],
  s: ["متوسط المدة بين كل قرار وآخر، وأطول فترة ثبات، وأقصر فترة.",
      "The average time between decisions, the longest stretch without a change, and the shortest."],
  inds: ["ODR"],
  ex: {
    what: ["بيحسب كام شهر بيعدي بين كل قرار فائدة والقرار اللي بعده، ويطلع المتوسط وأطول وأقصر فترة.",
           "It measures how many months pass between one rate decision and the next, then reports the average, the longest and the shortest."],
    ana: ["زي ما تحسب كام شهر بتفضل مرتبك ثابت قبل ما يزيد: المتوسط بيقول لك كل قد إيه تتوقع تغيير.",
           "Like measuring how many months your salary stays flat before a raise: the average tells you how often to expect change."],
    why: ["لأن إيقاع القرارات بيساعدك تتوقع إذا كان فيه قرار قريب ولا لأ، وده مهم لأي تخطيط تمويلي."]
  },
  run: function () {
    var ps = periods("ODR"), idx = [];
    for (var i = 1; i < ps.length; i++) if (val("ODR", ps[i]) !== val("ODR", ps[i - 1])) idx.push(i);
    var gaps = [];
    for (var k = 1; k < idx.length; k++) gaps.push(monthsBetween(ps[idx[k - 1]], ps[idx[k]]));
    var sinceLast = monthsBetween(ps[idx[idx.length - 1]], ps[ps.length - 1]);
    return {
      html: figs([[t("عدد القرارات", "Number of decisions"), String(idx.length), "", t("من " + perLabel(ps[0]), "since " + perLabel(ps[0]))],
                  [t("متوسط المدة", "Average gap"), fmt(mean(gaps), 1), t("شهراً", "months"), t("بين قرار وقرار", "between decisions")],
                  [t("أطول فترة ثبات", "Longest hold"), String(Math.max.apply(null, gaps)), t("شهراً", "months"), ""],
                  [t("أقصر فترة", "Shortest hold"), String(Math.min.apply(null, gaps)), t("شهراً", "months"), ""],
                  [t("من آخر قرار", "Since the last change"), String(sinceLast), t("شهراً", "months"), nd(perLabel(ps[idx[idx.length - 1]]))]]) +
        cap(t("القياس على السلسلة الشهرية، فقراران في نفس الشهر يظهران كقرار واحد، والنتيجة أقل من العدد الحقيقي للقرارات.",
              "Measurement is on the monthly series, so two decisions in one month appear as one and the count understates the true number of decisions.")),
      f: t("متوسط المدة = مجموع الفترات ÷ عددها = " + fmt(mean(gaps), 1) + " شهراً",
           "Average gap = sum of intervals ÷ count = " + fmt(mean(gaps), 1) + " months"),
      as: t("الفترات محسوبة بالأشهر الميلادية الكاملة، وأي شهر بدون قرار بياخد السعر السابق.",
            "Intervals are counted in whole calendar months; any month without a decision carries the previous rate."),
      cn: t("متوسط المدة بين القرارات " + fmt(mean(gaps), 1) + " شهراً، وأطول فترة ثبات " + Math.max.apply(null, gaps) + " شهراً، وأقصر " + Math.min.apply(null, gaps) + " شهراً. آخر قرار كان في " + perLabel(ps[idx[idx.length - 1]]) + "، وبقاله " + sinceLast + " شهراً بدون تغيير.",
           "The average gap between decisions is " + fmt(mean(gaps), 1) + " months, the longest hold " + Math.max.apply(null, gaps) + " months and the shortest " + Math.min.apply(null, gaps) + " months. The last change was in " + perLabel(ps[idx[idx.length - 1]]) + ", " + sinceLast + " months ago.")
    };
  }
});

ana({
  sec: "rates",
  t: ["قيمة الفائدة الحقيقية على 5 سنوات (حساب فيشر الدقيق)", "The real value of interest over five years (exact Fisher calculation)"],
  s: ["لو حطيت مبلغ بعائد الودائع الحالي، وبعد خصم التضخم السنوي المركب، إيه اللي بيفضل من قوته الشرائية بعد 5 سنوات؟",
      "If you put money on deposit at the current rate and then compound annual inflation out of it, what purchasing power is left after five years?"],
  inds: ["MIR_DEP_13M", "INF_H_YY"],
  ex: {
    what: ["بيحسب العائد الحقيقي بطريقة دقيقة: (1+الفائدة) ÷ (1+التضخم) − 1، وبيقيس الناتج على 5 سنوات.",
           "It computes the real return exactly as (1+rate) ÷ (1+inflation) − 1 and carries it over five years."],
    ana: ["زي ما تحسب إن مرتبك زاد 20% في 5 سنين والأسعار زادت 40%: انت فعلياً خسرت قوة شرائية.",
           "Like a 20% pay rise over five years against 40% inflation: in purchasing power you lost."],
    why: ["لأن الفرق بين الطرح البسيط والحساب الدقيق بيكبر لما التضخم عالي، ومصر عدّت على فترات تضخم عالي."]
  },
  run: function () {
    var L = latest("MIR_DEP_13M"), inf = val("INF_H_YY", L.p);
    var real1 = (1 + L.v / 100) / (1 + inf / 100) - 1;
    var real5 = Math.pow(1 + real1, 5) - 1;
    var simple = (L.v - inf);
    var nominal5 = Math.pow(1 + L.v / 100, 5) - 1;
    var inf5 = Math.pow(1 + inf / 100, 5) - 1;
    return {
      html: figs([[t("العائد الاسمي", "Nominal rate"), fmt(L.v, 2), "%", nd(perLabel(L.p))],
                  [t("التضخم", "Inflation"), fmt(inf, 1), "%", nd(perLabel(L.p))],
                  [t("العائد الحقيقي (دقيق)", "Real rate (exact)"), sgn(real1 * 100, 2), "%", t("في السنة", "per year")],
                  [t("بعد 5 سنوات", "After five years"), sgn(real5 * 100, 1), "%", t("تراكمي حقيقي", "cumulative real")],
                  [t("الاسمي بعد 5 سنوات", "Nominal after five years"), sgn(nominal5 * 100, 1), "%", ""],
                  [t("التضخم بعد 5 سنوات", "Inflation after five years"), sgn(inf5 * 100, 1), "%", ""]]) +
        cap(t("الفرق بين العائد الحقيقي الدقيق والطرح البسيط (" + sgn(simple, 2) + " نقطة) هو تصحيح فيشر، وبيكبر مع ارتفاع التضخم.",
              "The difference between the exact real rate and simple subtraction (" + sgn(simple, 2) + " points) is the Fisher correction, and it grows with inflation.")),
      f: t("الحقيقي = (1 + " + fmt(L.v, 2) + "% ) ÷ (1 + " + fmt(inf, 1) + "% ) − 1 = " + sgn(real1 * 100, 2) + "%\n" +
             "بعد 5 سنوات = (1 " + sgn(real1 * 100, 2) + "%)^5 − 1 = " + sgn(real5 * 100, 1) + "%",
           "Real = (1 + " + fmt(L.v, 2) + "%) ÷ (1 + " + fmt(inf, 1) + "%) − 1 = " + sgn(real1 * 100, 2) + "%\n" +
             "After five years = (1 " + sgn(real1 * 100, 2) + "%)^5 − 1 = " + sgn(real5 * 100, 1) + "%"),
      as: t("بيفترض إن العائد والتضخم هيفضلوا بنفس المعدل 5 سنوات، وده افتراض قوي جداً في بلد بيتحرك فيه الاتنين بسرعة.",
            "It assumes both the rate and inflation stay at today's level for five years, a strong assumption in a country where both move quickly."),
      cn: t("بالعائد الحالي " + fmt(L.v, 2) + "% والتضخم " + fmt(inf, 1) + "%، العائد الحقيقي السنوي " + sgn(real1 * 100, 2) + "%. لو استمر الحال 5 سنوات، القوة الشرائية للمبلغ تزيد " + sgn(real5 * 100, 1) + "%، في حين إن الرقم الاسمي بيزيد " + sgn(nominal5 * 100, 1) + "% والأسعار بتزيد " + sgn(inf5 * 100, 1) + "%.",
           "At today's rate of " + fmt(L.v, 2) + "% and inflation of " + fmt(inf, 1) + "%, the real annual return is " + sgn(real1 * 100, 2) + "%. If that holds for five years, purchasing power rises " + sgn(real5 * 100, 1) + "%, while the nominal balance rises " + sgn(nominal5 * 100, 1) + "% and prices rise " + sgn(inf5 * 100, 1) + "%.")
    };
  }
});
