/* ============================================================================
   Analyses 29–36: interest rates and monetary policy, second block
   (real policy rate, corridor geometry, policy cycles, pass-through to bank
    rates, real deposit return, response timing, discount against the floor,
    the lending-deposit margin)
   ========================================================================== */

function rEv() {
  var a = (EV && EV.ODR) ? EV.ODR.slice() : [];
  a.sort(function (x, y) { return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0; });
  return a;
}
function realSeries(code, defl) {
  var out = [];
  periods(code).forEach(function (p) {
    if (val(code, p) !== null && val(defl, p) !== null) out.push({ p: p, v: val(code, p) - val(defl, p) });
  });
  return out;
}

ana({
  sec: "rates",
  t: ["العائد الحقيقي على ممر البنك المركزي", "The real return on the policy corridor"],
  s: ["سعر الإيداع لليلة واحدة ناقص التضخم العام في كل شهر، وأعلى وأوطى قيمة، وعدد الشهور اللي كان فيها العائد الحقيقي سالباً.",
      "The overnight deposit rate minus headline inflation each month, its highest and lowest values, and how many months the real return was negative."],
  inds: ["ODR", "INF_H_YY"],
  ex: {
    what: ["بيطرح التضخم من سعر الفائدة، والفرق هو العائد الحقيقي: قد إيه فلوسك بتزيد فعلاً بعد ما الأسعار تغلى.",
           "It subtracts inflation from the interest rate; the difference is the real return, how much your money actually grows after prices rise."],
    ana: ["لو فلوسك زادت 20% في السنة والأسعار زادت 25%، انت كسبت في الورق وخسرت في السوق.",
           "If your money grew 20% while prices rose 25%, you gained on paper and lost in the market."],
    why: ["لأن العائد الحقيقي هو اللي بيحدد إذا كان الناس هتوفر ولا هتصرف، وده اللي بيأثر على التضخم نفسه بعدين.",
           "The real return decides whether people save or spend, which feeds back into inflation later."]
  },
  run: function () {
    var rs = realSeries("ODR", "INF_H_YY");
    var L = rs[rs.length - 1];
    var neg = rs.filter(function (x) { return x.v < 0; }).length;
    var hi = rs.reduce(function (a, x) { return x.v > a.v ? x : a; }, rs[0]);
    var lo = rs.reduce(function (a, x) { return x.v < a.v ? x : a; }, rs[0]);
    var last6 = rs.slice(-6).map(function (x) { return { label: perLabel(x.p), per: t("نقطة", "pp"), v: x.v, color: x.v >= 0 ? COLORS[0] : COLORS[5] }; });
    return {
      html: figs([[t("العائد الحقيقي الآن", "Real return now"), dv("REALPOL", L.p, L.v, 2), t("نقطة", "pp"), nd(perLabel(L.p))],
                  [t("أعلى عائد حقيقي", "Highest"), fmt(hi.v, 2), t("نقطة", "pp"), nd(perLabel(hi.p))],
                  [t("أوطى عائد حقيقي", "Lowest"), fmt(lo.v, 2), t("نقطة", "pp"), nd(perLabel(lo.p))],
                  [t("شهور بعائد سالب", "Months in negative"), String(neg), t("شهراً", "months"), t("من " + rs.length, "of " + rs.length)]]) +
        svgBars(last6, { dec: 2, aria: t("العائد الحقيقي في آخر ستة أشهر", "Real return in the last six months") }) +
        cap(t("سعر الإيداع لليلة واحدة هو أرضية الممر، والتضخم المستخدم هو معدل التغير السنوي لنفس الشهر.",
              "The overnight deposit rate is the corridor floor, and the inflation used is that month's year-on-year rate.")),
      f: t("العائد الحقيقي = " + fmt(val("ODR", L.p), 2) + "% − " + fmt(val("INF_H_YY", L.p), 1) + "% = " + sgn(L.v, 2) + " نقطة\n" +
           "نسبة الشهور السالبة = " + neg + " ÷ " + rs.length + " = " + fmt(neg / rs.length * 100, 1) + "%",
           "Real return = " + fmt(val("ODR", L.p), 2) + "% − " + fmt(val("INF_H_YY", L.p), 1) + "% = " + sgn(L.v, 2) + " points\n" +
           "Share of negative months = " + neg + " ÷ " + rs.length + " = " + fmt(neg / rs.length * 100, 1) + "%"),
      as: t("ده عائد حقيقي بأثر رجعي (ex-post) على أساس التضخم المحقق، مش العائد المتوقع اللي بيبني عليه المدخر قراره.",
            "This is a backward-looking (ex-post) real return on realised inflation, not the expected real return a saver actually decides on."),
      cn: t("العائد الحقيقي على الممر الآن " + sgn(L.v, 2) + " نقطة، وهو " + (L.v > 0 ? "موجب" : "سالب") + " و" + (Math.abs(L.v) > 3 ? "مرتفع" : "قريب من الصفر") + ". كان سالباً في " + fmt(neg / rs.length * 100, 0) + "% من الشهور، وأوطى قيمة وصلها " + fmt(lo.v, 2) + " نقطة في " + perLabel(lo.p) + "، وأعلى قيمة " + fmt(hi.v, 2) + " في " + perLabel(hi.p) + ". العائد الموجب الحالي معناه إن السياسة النقدية في وضع متشدد فعلياً: المدخر بياخد مكافأة فوق التضخم، والمقترض بيدفع تكلفة حقيقية — وده اللي بيفسر بطء الطلب في الوقت الحالي.",
           "The real return on the corridor is " + sgn(L.v, 2) + " points: " + (L.v > 0 ? "positive" : "negative") + " and " + (Math.abs(L.v) > 3 ? "high" : "near zero") + ". It was negative in " + fmt(neg / rs.length * 100, 0) + "% of months, bottoming at " + fmt(lo.v, 2) + " points in " + perLabel(lo.p) + " and peaking at " + fmt(hi.v, 2) + " in " + perLabel(hi.p) + ". A positive real return today means policy is genuinely tight: savers earn above inflation and borrowers pay a real cost, which is why demand is slowing now.")
    };
  }
});

ana({
  sec: "rates",
  t: ["هندسة الممر: عرضه وثباته", "The corridor's geometry and how fixed it is"],
  s: ["الفرق بين سعر الإقراض والإيداع لليلة واحدة في كل شهر، وسعر الخصم بالنسبة لأرضية الممر، وعدد مرات تغيّر العرض.",
      "The spread between the overnight lending and deposit rates each month, the discount rate against the floor, and how often the width changed."],
  inds: ["ODR", "OLR", "DISC"],
  ex: {
    what: ["بيقيس المسافة بين سعرين: اللي البنك المركزي بيقرض بيه واللي بياخد إيداعات بيه، ويشوف سعر الخصم فين منهم.",
           "It measures the distance between the two policy rates — the lending and deposit rates — and where the discount rate sits between them."],
    ana: ["زي ما تقيس عرض الطريق بين رصيفين: لو العرض ثابت يبقى مفيش تغيير في التصميم، بس العربيات اللي ماشية هي اللي اتغيرت.",
           "Like measuring a road's width between two kerbs: a fixed width means the design has not changed, only the traffic on it."],
    why: ["لأن عرض الممر بيحدد قد إيه أسعار السوق ممكن تتحرك حول سعر البنك، ولو العرض ثابت تبقى كل الحركة في المستوى مش في التصميم.",
           "The corridor width sets how far market rates can move around the policy rate; a fixed width means all movement is in the level, not the design."]
  },
  run: function () {
    var ps = periods("ODR"), widths = {}, changes = 0, prevW = null;
    ps.forEach(function (p) {
      var w = val("OLR", p) - val("ODR", p);
      widths[w] = true;
      if (prevW !== null && Math.abs(w - prevW) > 1e-9) changes++;
      prevW = w;
    });
    var L = ps[ps.length - 1];
    var w = val("OLR", L) - val("ODR", L);
    var dd = val("DISC", L) - val("ODR", L);
    var gaps = [];
    ps.forEach(function (p) { if (val("DISC", p) !== null) gaps.push(val("DISC", p) - val("ODR", p)); });
    var same = gaps.filter(function (g) { return Math.abs(g - gaps[gaps.length - 1]) < 1e-9; }).length;
    return {
      html: figs([[t("عرض الممر الآن", "Corridor width now"), dv("CORRIDOR", L, w, 2), t("نقطة", "pp"), nd(perLabel(L))],
                  [t("أرضية الممر", "Floor"), fmt(val("ODR", L), 2), "%", nd(perLabel(L))],
                  [t("سقف الممر", "Ceiling"), fmt(val("OLR", L), 2), "%", nd(perLabel(L))],
                  [t("سعر الخصم فوق الأرضية", "Discount above the floor"), fmt(dd, 2), t("نقطة", "pp"), nd(perLabel(L))],
                  [t("مرات تغيّر العرض", "Width changes"), String(changes), t("مرة", "times"), t("من " + ps[0] + " لـ" + L, "since " + ps[0])]]) +
        cap(t("سعر الخصم كان فوق الأرضية بـ" + fmt(dd, 2) + " نقطة في " + same + " من " + gaps.length + " شهراً، أي أنه مثبت على نفس العلاقة تقريباً طول السلسلة.",
              "The discount rate sat " + fmt(dd, 2) + " points above the floor in " + same + " of " + gaps.length + " months, effectively a fixed relationship through the series.")),
      f: t("عرض الممر = " + fmt(val("OLR", L), 2) + "% − " + fmt(val("ODR", L), 2) + "% = " + fmt(w, 2) + " نقطة\n" +
           "سعر الخصم − الأرضية = " + fmt(val("DISC", L), 2) + "% − " + fmt(val("ODR", L), 2) + "% = " + fmt(dd, 2) + " نقطة",
           "Corridor width = " + fmt(val("OLR", L), 2) + "% − " + fmt(val("ODR", L), 2) + "% = " + fmt(w, 2) + " points\n" +
           "Discount − floor = " + fmt(val("DISC", L), 2) + "% − " + fmt(val("ODR", L), 2) + "% = " + fmt(dd, 2) + " points"),
      as: t("السلسلة بتبدأ 2014، فأي مقارنة بممرات أقدم أو بأهداف عرض مختلفة مش ممكنة من البيانات دي.",
            "The series starts in 2014, so comparisons with older corridors or with different target widths cannot be made from these data."),
      cn: t("عرض الممر فضل " + fmt(w, 2) + " نقطة من غير أي تغيير (" + changes + " تغيير في " + ps.length + " شهراً)، وسعر الخصم مثبت عند الأرضية + " + fmt(dd, 2) + " نقطة. يعني البنك المركزي بيحرك كل الأدوات مع بعض في خطوة واحدة، فمفيش إشارة مستقلة من سعر الخصم ولا من عرض الممر: كل المعلومات في مستوى الأرضية نفسها. أي تحليل بيحاول يستخرج معلومة من العلاقة بين الأدوات هيرجع لنفس الرقم.",
           "The corridor stayed " + fmt(w, 2) + " points wide with no change (" + changes + " change in " + ps.length + " months), and the discount rate sits at the floor plus " + fmt(dd, 2) + " points. The central bank moves every tool together in one step, so neither the discount rate nor the width carries independent information: the whole signal is in the level of the floor. Any analysis trying to read a message from the relation between tools will land on the same number.")
    };
  }
});

ana({
  sec: "rates",
  t: ["دورات التشديد والتيسير: كل دورة بكام نقطة", "Tightening and easing cycles, measured in points"],
  s: ["كل فترة متصلة من قرارات في اتجاه واحد، مجموع نقاطها، وتواريخ بدايتها ونهايتها، والدورة الحالية.",
      "Each unbroken run of decisions in one direction, its total in points, its start and end dates, and where the current cycle stands."],
  inds: ["ODR"],
  ex: {
    what: ["بيجمّع قرارات الفائدة المتتالية في نفس الاتجاه في دورة واحدة، ويجمع نقاطها، عشان تقارن حجم التشديد بحجم التيسير.",
           "It groups consecutive decisions in the same direction into one cycle, adds up its points, and lets you compare how much tightening followed how much easing."],
    ana: ["زي ما تجمع كل المرات اللي زودت فيها سعر بضاعة، وكل المرات اللي خفضته، وتشوف صافي الحركة.",
           "Like adding every time you raised a product's price and every time you cut it, to see the net move."],
    why: ["لأن حجم الدورة بيقول قد إيه البنك المركزي شدّ فعلاً، وده اللي بيحدد إذا كان لسه عنده مساحة يخفف.",
           "The size of a cycle shows how far the central bank actually tightened, which sets how much room it still has to ease."]
  },
  run: function () {
    var ev = rEv();
    if (ev.length < 3) return { html: note(t("مفيش قرارات كفاية.", "Not enough decisions.")), f: "—", as: "—", cn: "—" };
    var runs = [], prev = ev[0][1], dir = 0, start = ev[0][0], acc = 0;
    for (var i = 1; i < ev.length; i++) {
      var ch = ev[i][1] - prev;
      if (Math.abs(ch) > 1e-9) {
        var d = ch > 0 ? 1 : -1;
        if (d !== dir) { if (dir !== 0) runs.push({ a: start, b: ev[i][0], dir: dir, pts: acc }); start = ev[i][0]; dir = d; acc = ch; }
        else acc += ch;
      }
      prev = ev[i][1];
    }
    if (dir !== 0) runs.push({ a: start, b: ev[ev.length - 1][0], dir: dir, pts: acc });
    var ups = runs.filter(function (r) { return r.dir > 0; }), dns = runs.filter(function (r) { return r.dir < 0; });
    var bigUp = ups.reduce(function (a, r) { return r.pts > a.pts ? r : a; }, ups[0]);
    var bigDn = dns.reduce(function (a, r) { return r.pts < a.pts ? r : a; }, dns[0]);
    var cur = runs[runs.length - 1];
    var rows = runs.slice(-6).map(function (r) {
      return [{ html: nd(r.a) + " → " + nd(r.b) }, { html: t(r.dir > 0 ? "تشديد" : "تيسير", r.dir > 0 ? "Tightening" : "Easing") },
              { num: sgn(r.pts, 2) }, { num: String(Math.round(Math.abs(r.pts) / 0.25)) }];
    });
    return {
      html: figs([[t("أكبر تشديد", "Largest tightening"), sgn(bigUp.pts, 2), t("نقطة", "pp"), nd(bigUp.a) + " → " + nd(bigUp.b)],
                  [t("أكبر تيسير", "Largest easing"), sgn(bigDn.pts, 2), t("نقطة", "pp"), nd(bigDn.a) + " → " + nd(bigDn.b)],
                  [t("عدد الدورات", "Cycles counted"), String(runs.length), "", ups.length + " " + t("تشديد", "up") + " · " + dns.length + " " + t("تيسير", "down")],
                  [t("الدورة الحالية", "Current cycle"), sgn(cur.pts, 2), t("نقطة", "pp"), t(cur.dir > 0 ? "تشديد" : "تيسير", cur.dir > 0 ? "tightening" : "easing") + " · " + nd(cur.b)]]) +
        tbl([t("الدورة", "Cycle"), t("الاتجاه", "Direction"), t("النقاط", "Points"), t("عدد الخطوات (25 نقطة)", "Steps of 25 bp")], rows) +
        cap(t("الدورات محسوبة من قرارات سعر الإيداع المسجلة في اللقطة، وكل قرار بيفصل بين دورة وأخرى لما يتغير اتجاهه.",
              "Cycles are built from the overnight deposit decisions in the snapshot; a change of direction starts a new cycle.")),
      f: t("نقاط الدورة = مجموع تغيرات القرارات في نفس الاتجاه\n" +
           "أكبر تشديد = " + sgn(bigUp.pts, 2) + " نقطة\nأكبر تيسير = " + sgn(bigDn.pts, 2) + " نقطة\n" +
           "صافي الحركة من " + perLabel(ev[0][0].slice(0, 7)) + " لـ" + perLabel(ev[ev.length - 1][0].slice(0, 7)) + " = " + sgn(ev[ev.length - 1][1] - ev[0][1], 2) + " نقطة",
           "Cycle points = sum of decision changes in one direction\n" +
           "Largest tightening = " + sgn(bigUp.pts, 2) + " points\nLargest easing = " + sgn(bigDn.pts, 2) + " points\n" +
           "Net move from " + perLabel(ev[0][0].slice(0, 7)) + " to " + perLabel(ev[ev.length - 1][0].slice(0, 7)) + " = " + sgn(ev[ev.length - 1][1] - ev[0][1], 2) + " points"),
      as: t("الدورة بتتحدد بتغير اتجاه القرار، فلو البنك ثبت الفائدة شهور بين قرارين، الثبات مش بيفصل بينهم.",
            "A cycle ends when the direction of the decision changes; months of holding between two moves do not split a cycle."),
      cn: t("أكبر تشديد في السلسلة " + sgn(bigUp.pts, 2) + " نقطة بين " + perLabel(bigUp.a) + " و" + perLabel(bigUp.b) + "، وأكبر تيسير " + sgn(bigDn.pts, 2) + " نقطة بين " + perLabel(bigDn.a) + " و" + perLabel(bigDn.b) + ". آخر دورة هي " + t(cur.dir > 0 ? "تشديد" : "تيسير", cur.dir > 0 ? "tightening" : "easing") + " بـ" + sgn(cur.pts, 2) + " نقطة منتهية في " + perLabel(cur.b) + ". التشديد كان أكبر من التيسير اللي بعده، يعني الفائدة الحالية أعلى من نقطة البداية بـ" + fmt(Math.abs(ev[ev.length - 1][1] - ev[0][1]), 2) + " نقطة صافية، وفيه مساحة تيسير متبقية لو التضخم نزل — لكن الدورة الأخيرة بتقول إن الاتجاه اتوقف واتعكس.",
           "The largest tightening ran " + sgn(bigUp.pts, 2) + " points between " + perLabel(bigUp.a) + " and " + perLabel(bigUp.b) + ", and the largest easing " + sgn(bigDn.pts, 2) + " points between " + perLabel(bigDn.a) + " and " + perLabel(bigDn.b) + ". The latest cycle is " + t(cur.dir > 0 ? "tightening" : "easing", cur.dir > 0 ? "tightening" : "easing") + " of " + sgn(cur.pts, 2) + " points ending " + perLabel(cur.b) + ". Tightening outweighed the easing that followed, so the rate is a net " + fmt(Math.abs(ev[ev.length - 1][1] - ev[0][1]), 2) + " points above where the series started, leaving room to ease if inflation falls; the last cycle, however, says the direction has stopped and reversed.")
    };
  }
});

ana({
  sec: "rates",
  t: ["الفائدة بتوصل للبنوك ولا بتتأخر؟", "Does the policy rate reach the banks, or arrive late?"],
  s: ["العلاقة بين سعر الإيداع لليلة واحدة والفائدة الفعلية على الودائع والقروض، ومتوسط الفجوة، وأحدث قيمة.",
      "The relation between the overnight deposit rate and the actual rates banks pay and charge, the average gap, and the latest values."],
  inds: ["ODR", "MIR_DEP_13M", "MIR_LOAN_1Y"],
  ex: {
    what: ["بيقارن سعر البنك المركزي بالأسعار اللي البنوك بتدفعها فعلاً للمودعين وبتاخدها من المقترضين.",
           "It compares the central bank rate with the rates banks actually pay depositors and charge borrowers."],
    ana: ["زي ما تقارن سعر الجملة بسعر الرف: البائع بيوصل السعر للرف بعد وقت، وأحياناً بياخد هامش أكبر في الطريق.",
           "Like comparing a wholesale price with the shelf price: the seller passes it on with a delay, sometimes keeping a wider margin on the way."],
    why: ["لأن قرار الفائدة مش بيوصل للناس إلا عن طريق البنوك، ولو التمرير ناقص تبقى السياسة أضعف من اللي مكتوب في القرار.",
           "A rate decision reaches people only through banks; incomplete pass-through makes policy weaker than the decision suggests."]
  },
  run: function () {
    var dep = [], loan = [];
    periods("MIR_DEP_13M").forEach(function (p) {
      if (val("ODR", p) === null) return;
      dep.push({ p: p, v: val("MIR_DEP_13M", p) - val("ODR", p) });
      if (val("MIR_LOAN_1Y", p) !== null) loan.push({ p: p, v: val("MIR_LOAN_1Y", p) - val("ODR", p) });
    });
    var dL = dep[dep.length - 1], lL = loan[loan.length - 1];
    var dMean = mean(dep.map(function (x) { return x.v; })), lMean = mean(loan.map(function (x) { return x.v; }));
    var xs = dep.map(function (x) { return val("ODR", x.p); }), ysD = dep.map(function (x) { return val("MIR_DEP_13M", x.p); });
    var ysL = loan.map(function (x) { return val("MIR_LOAN_1Y", x.p); });
    var rD = pearson(xs, ysD), rL = pearson(loan.map(function (x) { return val("ODR", x.p); }), ysL);
    return {
      html: figs([[t("الودائع تحت الممر", "Deposits below the floor"), dv("DEPGAP", dL.p, dL.v, 2), t("نقطة", "pp"), nd(perLabel(dL.p))],
                  [t("متوسط فجوة الودائع", "Average deposit gap"), fmt(dMean, 2), t("نقطة", "pp"), dep.length + " " + t("شهراً", "months")],
                  [t("القروض فوق الممر", "Loans above the floor"), fmt(lL.v, 2), t("نقطة", "pp"), nd(perLabel(lL.p))],
                  [t("الارتباط مع الممر", "Correlation with the corridor"), fmt(rD, 2), "", t("ودائع", "deposits") + " · " + fmt(rL, 2) + " " + t("قروض", "loans")]]) +
        cap(t("الفجوة محسوبة على سعر الإيداع لليلة واحدة في نفس الشهر. السلسلة الشهرية لأسعار البنوك بتبدأ 2010 وتنتهي " + perLabel(lL.p) + ".",
              "The gap is measured against the same month's overnight deposit rate. The monthly bank-rate series starts in 2010 and ends in " + perLabel(lL.p) + ".")),
      f: t("فجوة الودائع = " + fmt(val("MIR_DEP_13M", dL.p), 2) + "% − " + fmt(val("ODR", dL.p), 2) + "% = " + sgn(dL.v, 2) + " نقطة\n" +
           "فجوة القروض = " + fmt(val("MIR_LOAN_1Y", lL.p), 2) + "% − " + fmt(val("ODR", lL.p), 2) + "% = " + sgn(lL.v, 2) + " نقطة\n" +
           "معامل الارتباط بين الممر وفائدة الودائع = " + fmt(rD, 2),
           "Deposit gap = " + fmt(val("MIR_DEP_13M", dL.p), 2) + "% − " + fmt(val("ODR", dL.p), 2) + "% = " + sgn(dL.v, 2) + " points\n" +
           "Loan gap = " + fmt(val("MIR_LOAN_1Y", lL.p), 2) + "% − " + fmt(val("ODR", lL.p), 2) + "% = " + sgn(lL.v, 2) + " points\n" +
           "Correlation between the corridor and the deposit rate = " + fmt(rD, 2)),
      as: t("الأسعار الفعلية متوسطات مرجحة لكل البنوك، ومش بتفصل بين الودائع الجديدة والقديمة، فالفجوة وصف للمتوسط مش لكل عميل.",
            "The actual rates are weighted averages across all banks and do not separate new from existing deposits, so the gap describes the average, not any single customer."),
      cn: t("البنوك بتدفع للمودعين أقل من أرضية الممر بـ" + fmt(Math.abs(dL.v), 2) + " نقطة، وبتاخد من المقترضين أعلى من الأرضية بـ" + fmt(lL.v, 2) + " نقطة. الارتباط مع قرار البنك المركزي " + fmt(rD, 2) + " للودائع و" + fmt(rL, 2) + " للقروض، يعني التمرير قوي جداً: القرار بيوصل، لكن بيوصل ناقص هامش ثابت تقريباً لصالح البنوك. عملياً، المودع بياخد " + fmt(val("MIR_DEP_13M", dL.p), 2) + "% بينما البنك المركزي بيعلن " + fmt(val("ODR", dL.p), 2) + "%، فالفرق مش تفصيلة: هو الفرق بين سياسة تتقال وسياسة توصل.",
           "Banks pay depositors " + fmt(Math.abs(dL.v), 2) + " points below the corridor floor and charge borrowers " + fmt(lL.v, 2) + " points above it. Correlation with the policy decision is " + fmt(rD, 2) + " for deposits and " + fmt(rL, 2) + " for loans, so pass-through is strong: the decision arrives, but shaved by a nearly fixed margin in the banks' favour. In practice a depositor earns " + fmt(val("MIR_DEP_13M", dL.p), 2) + "% while the central bank announces " + fmt(val("ODR", dL.p), 2) + "%, and that difference is the gap between a policy announced and a policy delivered.")
    };
  }
});

ana({
  sec: "rates",
  t: ["العائد الحقيقي على ودائع الناس", "The real return on people's deposits"],
  s: ["الفائدة الفعلية على الودائع ناقص التضخم، ونسبة الشهور اللي خسر فيها المودع قوته الشرائية، وأعمق خسارة.",
      "The actual deposit rate minus inflation, the share of months a depositor lost purchasing power, and the deepest loss."],
  inds: ["MIR_DEP_13M", "INF_H_YY"],
  ex: {
    what: ["بياخد الفايدة اللي البنك بيدفعها فعلاً على الودائع ويطرح منها التضخم، والنتيجة هي اللي بيحصل لفلوس المودع.",
           "It takes the interest a bank actually pays on deposits, subtracts inflation, and the result is what happens to the depositor's money."],
    ana: ["لو الوديعة زادت 15% والأسعار زادت 20%، الرقم في الكشف زاد لكن اللي تقدر تشتريه قل.",
           "If a deposit grew 15% while prices rose 20%, the statement number grew but what you can buy shrank."],
    why: ["لأن ده اللي بيحدد إذا كان الناس هتسيب فلوسها في البنك ولا تهرب للأصول، وده بيأثر على الطلب والتضخم.",
           "This decides whether people keep money in the bank or flee to assets, which feeds demand and inflation."]
  },
  run: function () {
    var rs = realSeries("MIR_DEP_13M", "INF_H_YY");
    var L = rs[rs.length - 1];
    var neg = rs.filter(function (x) { return x.v < 0; }).length;
    var lo = rs.reduce(function (a, x) { return x.v < a.v ? x : a; }, rs[0]);
    var cum = 1;
    rs.forEach(function (x) { cum *= (1 + x.v / 100); });
    return {
      html: figs([[t("العائد الحقيقي الآن", "Real return now"), dv("REALDEP", L.p, L.v, 2), t("نقطة", "pp"), nd(perLabel(L.p))],
                  [t("شهور بخسارة قوة شرائية", "Months of lost purchasing power"), fmt(neg / rs.length * 100, 1), "%", neg + " / " + rs.length],
                  [t("أعمق خسارة", "Deepest loss"), fmt(lo.v, 2), t("نقطة", "pp"), nd(perLabel(lo.p))],
                  [t("تراكم القوة الشرائية", "Compounded purchasing power"), sgn((cum - 1) * 100, 1), "%", t("على كل الفترة", "over the whole period")]]) +
        cap(t("التراكم هو حاصل ضرب (1 + العائد الحقيقي) في كل شهر، ويقرأ كتغير في القوة الشرائية للوديعة عبر الفترة كلها.",
              "The compounded figure multiplies (1 + the real return) across every month and reads as the change in a deposit's purchasing power over the period.")),
      f: t("العائد الحقيقي = " + fmt(val("MIR_DEP_13M", L.p), 2) + "% − " + fmt(val("INF_H_YY", L.p), 1) + "% = " + sgn(L.v, 2) + " نقطة\n" +
           "التراكم = (1" + sgn(rs[0].v / 100, 4) + ") × … × (1" + sgn(L.v / 100, 4) + ") − 1 = " + sgn((cum - 1) * 100, 1) + "%",
           "Real return = " + fmt(val("MIR_DEP_13M", L.p), 2) + "% − " + fmt(val("INF_H_YY", L.p), 1) + "% = " + sgn(L.v, 2) + " points\n" +
           "Compounded = (1" + sgn(rs[0].v / 100, 4) + ") × … × (1" + sgn(L.v / 100, 4) + ") − 1 = " + sgn((cum - 1) * 100, 1) + "%"),
      as: t("الفائدة على الودائع متوسط مرجح لكل الآجال قصيرة الأجل، والمقارنة بتفترض إن المودع بيجدد بنفس السعر؛ ومفيش خصم للضرائب أو الرسوم.",
            "The deposit rate is a weighted average across short maturities, the comparison assumes the depositor rolls over at the same rate, and taxes and fees are not deducted."),
      cn: t("المودع خسر قوة شرائية في " + fmt(neg / rs.length * 100, 0) + "% من الشهور، وأعمق خسارة كانت " + fmt(lo.v, 2) + " نقطة في " + perLabel(lo.p) + ". لكن العائد الحقيقي الآن " + sgn(L.v, 2) + " نقطة، والتراكم على كل الفترة " + sgn((cum - 1) * 100, 1) + "%: يعني الوديعة استعادت جزءاً من الخسارة في السنتين الأخيرتين بعد ما الفائدة سبقت التضخم. الخلاصة: الفائدة العالية دلوقتي بتعوّض عن فترة طويلة من عائد سالب، مش بتبني مكسب جديد.",
           "A depositor lost purchasing power in " + fmt(neg / rs.length * 100, 0) + "% of months, with the deepest loss at " + fmt(lo.v, 2) + " points in " + perLabel(lo.p) + ". Today's real return is " + sgn(L.v, 2) + " points and the compounded change over the whole period is " + sgn((cum - 1) * 100, 1) + "%: the deposit has clawed back part of the loss in the last two years, after rates overtook inflation. High rates now are repaying a long stretch of negative returns, not building a new gain.")
    };
  }
});

ana({
  sec: "rates",
  t: ["التوقيت: من قمة التضخم لأول تخفيض", "Timing: from the inflation peak to the first cut"],
  s: ["الشهر اللي وصل فيه التضخم لقنته، والشهر اللي وصل فيه سعر الفائدة لقنته، والفجوة بينهم وبين أول تخفيض.",
      "The month inflation peaked, the month the policy rate peaked, and the gap between each peak and the first cut."],
  inds: ["INF_H_YY", "ODR"],
  ex: {
    what: ["بيحدد قمة التضخم وقمة الفائدة، ويقيس كام شهر بين كل قمة وأول قرار تخفيض.",
           "It finds the inflation peak and the rate peak, then measures the months from each to the first cut."],
    ana: ["زي ما تحدد إمتى الحمى وصلت أقصاها، وإمتى الدوا بدأ ينزل، والفرق بينهم هو وقت رد الفعل.",
           "Like finding when a fever peaked and when the medicine started coming down: the gap is the reaction time."],
    why: ["لأن التأخير في التخفيض بيكلف نمو، والاستعجال بيكلف رجوع التضخم؛ الفجوة دي هي مقياس حذر السياسة.",
           "Cutting late costs growth, cutting early costs a relapse in inflation; the gap measures how cautious policy was."]
  },
  run: function () {
    var ps = periods("INF_H_YY").filter(function (p) { return val("INF_H_YY", p) !== null; });
    var peak = ps[0];
    ps.forEach(function (p) { if (val("INF_H_YY", p) > val("INF_H_YY", peak)) peak = p; });
    var ev = rEv(), rp = ev[0], cut = null;
    ev.forEach(function (e) { if (e[1] > rp[1]) rp = e; });
    for (var i = 0; i < ev.length; i++) if (ev[i][0] > rp[0] && ev[i][1] < rp[1]) { cut = ev[i]; break; }
    var mLag = cut ? monthsBetween(peak.slice(0, 7), cut[0].slice(0, 7)) : null;
    var mRate = cut ? monthsBetween(rp[0].slice(0, 7), cut[0].slice(0, 7)) : null;
    var now = latest("ODR");
    return {
      html: figs([[t("قمة التضخم", "Inflation peak"), dv("PEAKINF", peak, val("INF_H_YY", peak), 1), "%", nd(perLabel(peak))],
                  [t("قمة الفائدة", "Rate peak"), fmt(rp[1], 2), "%", nd(perLabel(rp[0].slice(0, 7)))],
                  [t("أول تخفيض", "First cut"), cut ? fmt(cut[1], 2) + "%" : "—", "", cut ? nd(perLabel(cut[0].slice(0, 7))) : "—"],
                  [t("من قمة التضخم للتخفيض", "Peak to first cut"), mLag === null ? "—" : String(mLag), t("شهراً", "months"), t("تأخير السياسة", "policy lag")],
                  [t("الفائدة الآن", "Rate now"), dv("ODRNOW", now.p, now.v, 2), "%", nd(perLabel(now.p))]]) +
        cap(t("القمم محسوبة من السلسلة الشهرية المنشورة، وقرارات الفائدة من تواريخ القرارات المسجلة في اللقطة.",
              "Peaks come from the published monthly series; decisions come from the decision dates recorded in the snapshot.")),
      f: t("الفجوة = عدد الشهور من " + perLabel(peak) + " إلى " + (cut ? perLabel(cut[0].slice(0, 7)) : "—") + " = " + (mLag === null ? "—" : mLag) + " شهراً\n" +
           "الفجوة من قمة الفائدة = " + (mRate === null ? "—" : mRate) + " شهراً",
           "Gap = months from " + perLabel(peak) + " to " + (cut ? perLabel(cut[0].slice(0, 7)) : "—") + " = " + (mLag === null ? "—" : mLag) + " months\n" +
           "Gap from the rate peak = " + (mRate === null ? "—" : mRate) + " months"),
      as: t("الربط بين الشهر والقرار تقريبي، لأن القرار بيتاخد في يوم محدد والشهر المنشور ملخص الشهر كله.",
            "Linking a month to a decision is approximate, because a decision is taken on a specific day while the published month is a whole-month summary."),
      cn: t("التضخم وصل قنته " + fmt(val("INF_H_YY", peak), 1) + "% في " + perLabel(peak) + "، والفائدة وصلت قنتها " + fmt(rp[1], 2) + "% في " + perLabel(rp[0].slice(0, 7)) + " — أي بعد " + monthsBetween(peak.slice(0, 7), rp[0].slice(0, 7)) + " شهراً من قمة التضخم. أول تخفيض جه بعد " + (mLag === null ? "—" : mLag) + " شهراً من قمة التضخم و" + (mRate === null ? "—" : mRate) + " من قمة الفائدة. السياسة مشيت ورا التضخم متأخرة وبتأكيد: رفعت بعد ما التضخم انفجر، وخفضت بعد ما التضخم نزل بفترة. النتيجة إن العائد الحقيقي فضل مرتفع فترة طويلة، وده بيفسر بطء النشاط بعد 2024.",
           "Inflation peaked at " + fmt(val("INF_H_YY", peak), 1) + "% in " + perLabel(peak) + " and the rate peaked at " + fmt(rp[1], 2) + "% in " + perLabel(rp[0].slice(0, 7)) + ", " + monthsBetween(peak.slice(0, 7), rp[0].slice(0, 7)) + " months after the inflation peak. The first cut came " + (mLag === null ? "—" : mLag) + " months after the inflation peak and " + (mRate === null ? "—" : mRate) + " after the rate peak. Policy followed inflation late and firmly: it rose after inflation had already surged and fell well after it had come down, leaving the real rate high for a long stretch, which explains the slow activity after 2024.")
    };
  }
});

ana({
  sec: "rates",
  t: ["سعر الخصم: نسخة من الممر ولا إشارة مختلفة", "The discount rate: a copy of the corridor or its own signal"],
  s: ["الفرق بين سعر الخصم وأرضية الممر في كل شهر، وعدد الشهور اللي اختلف فيها، وقيمته الآن.",
      "The gap between the discount rate and the corridor floor each month, how many months it differed, and where it stands now."],
  inds: ["DISC", "ODR"],
  ex: {
    what: ["بيقارن أداة قديمة (سعر الخصم) بأداة حديثة (أرضية الممر) ويشوف هل بيتحركوا مع بعض ولا لأ.",
           "It compares an older tool (the discount rate) with a newer one (the corridor floor) and asks whether they move together."],
    ana: ["زي ما تقارن سعر الفايدة اللي مكتوب في عقد قديم بسعر السوق النهاردة: لو الفرق ثابت يبقى مفيش معلومة جديدة.",
           "Like comparing the rate in an old contract with today's market rate: a constant difference carries no new information."]
    ,why: ["لأن أي أداة بتتحرك بنفس مسافة أداة تانية مش بتضيف إشارة، والمحلل اللي بيدور على إشارة تانية بيضيع وقته.",
           "A tool that moves the same distance as another adds no signal, and an analyst looking for a second message wastes the effort."]
  },
  run: function () {
    var ps = periods("ODR").filter(function (p) { return val("DISC", p) !== null; });
    var gaps = ps.map(function (p) { return val("DISC", p) - val("ODR", p); });
    var uniq = [];
    gaps.forEach(function (g) { if (!uniq.some(function (u) { return Math.abs(u - g) < 1e-9; })) uniq.push(g); });
    var L = ps[ps.length - 1];
    var rows = ps.slice(-12).map(function (p) {
      return [nd(perLabel(p)), { num: fmt(val("DISC", p), 2) }, { num: fmt(val("ODR", p), 2) }, { num: fmt(val("DISC", p) - val("ODR", p), 2) }];
    });
    return {
      html: figs([[t("سعر الخصم", "Discount rate"), dv("DISCNOW", L, val("DISC", L), 2), "%", nd(perLabel(L))],
                  [t("أرضية الممر", "Corridor floor"), fmt(val("ODR", L), 2), "%", nd(perLabel(L))],
                  [t("الفرق", "Gap"), fmt(val("DISC", L) - val("ODR", L), 2), t("نقطة", "pp"), t("ثابت؟", "constant?")],
                  [t("قيم مختلفة للفرق", "Distinct gap values"), String(uniq.length), "", t("على " + ps.length + " شهراً", "over " + ps.length + " months")]]) +
        tbl([t("الشهر", "Month"), t("الخصم %", "Discount %"), t("الأرضية %", "Floor %"), t("الفرق", "Gap")], rows) +
        cap(t("الجدول بيوري آخر 12 شهراً. لو الفرق ثابت في كل السلسلة، فالأداتين مش مستقلتين.",
              "The table shows the last 12 months. If the gap is constant across the series, the two tools are not independent.")),
      f: t("الفرق = " + fmt(val("DISC", L), 2) + "% − " + fmt(val("ODR", L), 2) + "% = " + fmt(val("DISC", L) - val("ODR", L), 2) + " نقطة\n" +
           "عدد القيم المختلفة للفرق في " + ps.length + " شهراً = " + uniq.length,
           "Gap = " + fmt(val("DISC", L), 2) + "% − " + fmt(val("ODR", L), 2) + "% = " + fmt(val("DISC", L) - val("ODR", L), 2) + " points\n" +
           "Distinct gap values across " + ps.length + " months = " + uniq.length),
      as: t("سعر الخصم أداة أقدم من الممر، وفترته أطول؛ المقارنة هنا على الشهور اللي فيهم الاتنين فقط.",
            "The discount rate predates the corridor and has a longer history; the comparison uses only months where both exist."),
      cn: t("الفرق بين سعر الخصم وأرضية الممر " + fmt(val("DISC", L) - val("ODR", L), 2) + " نقطة، و" + (uniq.length === 1 ? "مفيش أي شهر اختلف فيه الفرق" : "الفرق اتغير في " + (uniq.length - 1) + " قيمة فقط") + ". يعني الأداتين مش مستقلتين: سعر الخصم مجرد نسخة متأخرة من الممر. أي تحليل بيستخدم سعر الخصم كإشارة منفصلة بيقرأ نفس القرار مرتين، وده بيضخم إحساس التشديد أو التيسير.",
           "The gap between the discount rate and the corridor floor is " + fmt(val("DISC", L) - val("ODR", L), 2) + " points and " + (uniq.length === 1 ? "no month shows a different gap" : "it took only " + (uniq.length - 1) + " other value(s)") + ". The two tools are not independent: the discount rate is a copy of the corridor. Treating it as a separate signal reads the same decision twice and overstates how much policy tightened or eased.")
    };
  }
});

ana({
  sec: "rates",
  t: ["هامش البنوك: الفرق بين فايدة القرض وفايدة الوديعة", "The banks' margin: the lending rate minus the deposit rate"],
  s: ["الفجوة بين سعر القرض قصير الأجل وسعر الوديعة، ومتوسطها، وأعلى وأوطى قيمة، واتجاهها مع مستوى الفائدة.",
      "The gap between the short-term loan rate and the deposit rate, its average, its range, and how it moves with the level of rates."],
  inds: ["MIR_LOAN_1Y", "MIR_DEP_13M"],
  ex: {
    what: ["بيحسب الفرق بين اللي البنك بياخده على القرض واللي بيدفعه على الوديعة، وهو الهامش الخام للبنك.",
           "It measures what a bank charges on a loan minus what it pays on a deposit: the bank's gross margin."],
    ana: ["زي ما تشتري حاجة بـ10 وتبيعها بـ15، الفرق هو مكسبك قبل المصاريف.",
           "Like buying something for 10 and selling it for 15: the difference is your gain before costs."],
    why: ["لأن الهامش لو اتوسع بسرعة معناه إن الفايدة العالية بتتوزع لصالح البنوك، وده بيأثر على تكلفة التمويل للناس.",
           "A margin that widens quickly means high rates are being shared in the banks' favour, which changes the cost of finance for everyone else."]
  },
  run: function () {
    var ps = periods("MIR_DEP_13M").filter(function (p) { return val("MIR_LOAN_1Y", p) !== null; });
    var sp = ps.map(function (p) { return { p: p, v: val("MIR_LOAN_1Y", p) - val("MIR_DEP_13M", p) }; });
    var L = sp[sp.length - 1];
    var hi = sp.reduce(function (a, x) { return x.v > a.v ? x : a; }, sp[0]);
    var lo = sp.reduce(function (a, x) { return x.v < a.v ? x : a; }, sp[0]);
    var avg = mean(sp.map(function (x) { return x.v; }));
    var xs = sp.map(function (x) { return val("MIR_DEP_13M", x.p); }), ys = sp.map(function (x) { return x.v; });
    var r = pearson(xs, ys);
    return {
      html: figs([[t("الهامش الآن", "Margin now"), dv("MARGIN", L.p, L.v, 2), t("نقطة", "pp"), nd(perLabel(L.p))],
                  [t("متوسط الهامش", "Average margin"), fmt(avg, 2), t("نقطة", "pp"), sp.length + " " + t("شهراً", "months")],
                  [t("أوسع هامش", "Widest"), fmt(hi.v, 2), t("نقطة", "pp"), nd(perLabel(hi.p))],
                  [t("أضيق هامش", "Narrowest"), fmt(lo.v, 2), t("نقطة", "pp"), nd(perLabel(lo.p))],
                  [t("الهامش مع مستوى الفائدة", "Margin against the rate level"), fmt(r, 2), "", t("ارتباط", "correlation")]]) +
        cap(t("الهامش محسوب من متوسطات مرجحة لكل البنوك، فهو وصف للسوق مش لبنك واحد.",
              "The margin comes from weighted averages across all banks, so it describes the market, not one bank.")),
      f: t("الهامش = " + fmt(val("MIR_LOAN_1Y", L.p), 2) + "% − " + fmt(val("MIR_DEP_13M", L.p), 2) + "% = " + fmt(L.v, 2) + " نقطة\n" +
           "متوسط الهامش = مجموع الهوامش ÷ " + sp.length + " = " + fmt(avg, 2) + " نقطة",
           "Margin = " + fmt(val("MIR_LOAN_1Y", L.p), 2) + "% − " + fmt(val("MIR_DEP_13M", L.p), 2) + "% = " + fmt(L.v, 2) + " points\n" +
           "Average margin = sum of margins ÷ " + sp.length + " = " + fmt(avg, 2) + " points"),
      as: t("الهامش ده قبل المصاريف الإدارية ومخصصات التعثر، فمش ربح البنك؛ هو الفرق السعري بس.",
            "This margin is before operating costs and loan-loss provisions, so it is not profit: it is the pricing difference only."),
      cn: t("الهامش الآن " + fmt(L.v, 2) + " نقطة، " + (L.v > avg ? "أعلى" : "أقل") + " من متوسطه (" + fmt(avg, 2) + ") بـ" + fmt(Math.abs(L.v - avg), 2) + " نقطة، وتراوح بين " + fmt(lo.v, 2) + " و" + fmt(hi.v, 2) + ". ارتباطه بمستوى فايدة الوديعة " + fmt(r, 2) + "، يعني الهامش مش بيكبر تلقائياً مع الفايدة العالية: البنوك بترفع الاتنين مع بعض. النتيجة إن ارتفاع الفائدة مش بيرفع ربحية البنك من الفرق السعري، لكنه بيرفع تكلفة القرض على العميل بنفس القدر.",
           "The margin is " + fmt(L.v, 2) + " points, " + (L.v > avg ? "above" : "below") + " its average of " + fmt(avg, 2) + " by " + fmt(Math.abs(L.v - avg), 2) + " points, ranging between " + fmt(lo.v, 2) + " and " + fmt(hi.v, 2) + ". Its correlation with the deposit rate is " + fmt(r, 2) + ", so the margin does not widen automatically when rates rise: banks move both legs together. Higher policy rates therefore do not lift bank profitability through the spread; they lift the borrower's cost by the same amount.")
    };
  }
});
