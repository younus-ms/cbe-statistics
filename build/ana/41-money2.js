/* ============================================================================
   Analyses 61–68: money, liquidity and credit, second block
   ========================================================================== */

function fyEndMonth(fy) {
  var parts = String(fy).split("/");
  var end = parts.length > 1 ? parts[1] : parts[0];
  return end.length === 2 ? "20" + end + "-06" : end + "-06";
}
function ratioToGdp(code) {
  var out = [];
  periods("GDP_MP").forEach(function (fy) {
    var m = fyEndMonth(fy);
    if (val(code, m) !== null && val("GDP_MP", fy) !== null) out.push({ fy: fy, m: m, v: val(code, m) / 1e3 / val("GDP_MP", fy) * 100 });
  });
  return out;
}
function yoyG(code, p) {
  var q = addMonths(p, -12);
  if (val(code, q) === null || val(code, p) === null || val(code, q) === 0) return null;
  return (val(code, p) / val(code, q) - 1) * 100;
}

ana({
  sec: "money",
  t: ["السيولة مقابل الناتج: البلد بتتعامل بكام جنيه", "Liquidity against output: how many pounds the economy carries"],
  s: ["نسبة السيولة المحلية (M2) إلى الناتج المحلي بالأسعار الجارية في كل سنة مالية متاحة، وأعلى وأوطى نسبة.",
      "Domestic liquidity (M2) as a share of GDP at current prices for every available fiscal year, with the highest and lowest ratio."],
  inds: ["M2", "GDP_MP"],
  ex: {
    what: ["بيقسم حجم الأرصدة في البنوك على حجم الاقتصاد، ويطلع نسبة بتقول قد إيه الجهاز المصرفي كبير بالنسبة للنشاط.",
           "It divides the money held in banks by the size of the economy, giving a ratio that says how large the banking system is relative to activity."],
    ana: ["زي ما تقارن حجم مخزون محل بالنسبة لمبيعاته السنوية: المخزون كبير لكن مبيعاته قليلة، أو العكس.",
           "Like comparing a shop's stock with its annual sales: a big stock against small sales, or the reverse."],
    why: ["لأن النسبة العالية معناها فلوس كثيرة مقابل نشاط قليل، وده بيخلي أي نمو في النقود يتحول لأسعار أسرع من إنتاجه لسلع.",
           "A high ratio means a lot of money for little activity, which turns money growth into prices faster than into goods."]
  },
  run: function () {
    var r = ratioToGdp("M2");
    var hi = r.reduce(function (a, x) { return x.v > a.v ? x : a; }, r[0]);
    var lo = r.reduce(function (a, x) { return x.v < a.v ? x : a; }, r[0]);
    var L = r[r.length - 1];
    var rows = r.map(function (x) { return [{ html: esc(x.fy) }, { num: fmt(x.v, 1) }, { num: fmt(val("M2", x.m), 0) }, { num: fmt(val("GDP_MP", x.fy), 0) }]; });
    return {
      html: figs([[t("النسبة الآن", "Ratio now"), dv("M2GDP", L.fy, L.v, 1), "%", esc(L.fy)],
                  [t("أعلى نسبة", "Highest"), fmt(hi.v, 1), "%", esc(hi.fy)],
                  [t("أوطى نسبة", "Lowest"), fmt(lo.v, 1), "%", esc(lo.fy)],
                  [t("التغير من أول سنة", "Change since the first year"), sgn(L.v - r[0].v, 1), t("نقطة", "pp"), r[0].fy + " → " + L.fy]]) +
        svgBars(r.slice(-10).map(function (x) { return { label: x.fy.replace("FY", ""), per: "%", v: x.v, color: COLORS[0] }; }),
          { dec: 1, aria: t("نسبة السيولة إلى الناتج", "Liquidity to output") }) +
        tbl([t("السنة المالية", "Fiscal year"), t("M2 ÷ الناتج %", "M2 ÷ GDP %"), t("M2 (مليون جنيه)", "M2 (EGP mn)"), t("الناتج (مليار جنيه)", "GDP (EGP bn)")], rows) +
        cap(t("الناتج بالأسعار الجارية وآخر سنة متاحة " + L.fy + "، والـM2 مأخوذ من شهر يونيو اللي بيقفل نفس السنة المالية. النسبة بتتوقف عند السنة دي ومش متقدَّرة بعدها.",
              "GDP at current prices ends at " + L.fy + ", and M2 is taken from the June that closes the same fiscal year. The ratio stops there and is not estimated later.")),
      f: t("النسبة = M2 (" + fmt(val("M2", L.m), 0) + " مليون) ÷ الناتج (" + fmt(val("GDP_MP", L.fy), 0) + " مليار) ÷ 1000 × 100 = " + fmt(L.v, 1) + "%",
           "Ratio = M2 (" + fmt(val("M2", L.m), 0) + " mn) ÷ GDP (" + fmt(val("GDP_MP", L.fy), 0) + " bn) ÷ 1000 × 100 = " + fmt(L.v, 1) + "%"),
      as: t("الناتج اسمي مش حقيقي، فالنسبة بتتحرك مع التضخم نفسه؛ والناتج السنوي بيتقارن برصيد في نهاية السنة، مش بمتوسط السنة.",
            "GDP is nominal, so the ratio moves with inflation itself, and the annual output is compared with an end-of-year stock rather than an annual average."),
      cn: t("السيولة بقت " + fmt(L.v, 1) + "% من الناتج في " + L.fy + "، بعد ما كانت " + fmt(r[0].v, 1) + "% في " + r[0].fy + " و" + fmt(lo.v, 1) + "% في " + lo.fy + ". النسبة عمالة تكبر، يعني الجهاز المصرفي بيكبر أسرع من الاقتصاد الحقيقي. الخلاصة: مع تضخم مرتفع، النسبة دي بتصعّب كبح الأسعار، لأن كل جنيه جديد بيقابل سلع أقل، والرقم الحالي قريب من أعلى مستوى في السلسلة.",
           "Liquidity reached " + fmt(L.v, 1) + "% of output in " + L.fy + ", from " + fmt(r[0].v, 1) + "% in " + r[0].fy + " and a low of " + fmt(lo.v, 1) + "% in " + lo.fy + ". The ratio keeps climbing, so the banking system is growing faster than the real economy. With high inflation that makes containing prices harder, since each new pound meets fewer goods, and today's ratio sits near the top of its range.")
    };
  }
});

ana({
  sec: "money",
  t: ["الائتمان مقابل الناتج: البنوك بتمول الاقتصاد بأد إيه", "Credit against output: how much banks fund the economy"],
  s: ["نسبة الائتمان المحلي إلى الناتج في كل سنة متاحة، ومقارنتها بنسبة السيولة، والاتجاه.",
      "Domestic credit as a share of GDP in every available year, compared with the liquidity ratio, and the direction."],
  inds: ["DC", "GDP_MP"],
  ex: {
    what: ["بيقيس حجم القروض والتمويل اللي البنوك ضخته في الاقتصاد كنسبة من الناتج.",
           "It measures the loans banks have extended as a share of output."],
    ana: ["زي ما تقيس ديون محل بالنسبة لمبيعاته: لو الدين أكبر من المبيعات يبقى المحل مشغول بسداد مش بتوسع.",
           "Like measuring a shop's debt against its sales: debt above sales means the shop is busy repaying, not expanding."],
    why: ["لأن الائتمان لو كبر أسرع من الناتج لفترة طويلة، بيبقى فيه ضغط على القدرة على السداد وجودة الأصول.",
           "Credit that outgrows output for long puts pressure on repayment capacity and asset quality."]
  },
  run: function () {
    var dc = ratioToGdp("DC"), m2 = ratioToGdp("M2");
    var L = dc[dc.length - 1];
    var hi = dc.reduce(function (a, x) { return x.v > a.v ? x : a; }, dc[0]);
    var lo = dc.reduce(function (a, x) { return x.v < a.v ? x : a; }, dc[0]);
    var m2L = m2[m2.length - 1];
    var rows = dc.map(function (x) {
      var m = null;
      m2.forEach(function (y) { if (y.fy === x.fy) m = y.v; });
      return [{ html: esc(x.fy) }, { num: fmt(x.v, 1) }, { num: m === null ? "—" : fmt(m, 1) }, { num: m === null ? "—" : sgn(x.v - m, 1) }];
    });
    return {
      html: figs([[t("الائتمان ÷ الناتج", "Credit ÷ GDP"), dv("DCGDP", L.fy, L.v, 1), "%", esc(L.fy)],
                  [t("السيولة ÷ الناتج", "Liquidity ÷ GDP"), fmt(m2L.v, 1), "%", esc(m2L.fy)],
                  [t("أعلى نسبة ائتمان", "Highest credit ratio"), fmt(hi.v, 1), "%", esc(hi.fy)],
                  [t("أوطى نسبة ائتمان", "Lowest credit ratio"), fmt(lo.v, 1), "%", esc(lo.fy)]]) +
        tbl([t("السنة المالية", "Fiscal year"), t("الائتمان %", "Credit %"), t("السيولة %", "Liquidity %"), t("الفرق", "Gap")], rows.slice(-8)) +
        cap(t("الفرق الموجب معناه إن الائتمان أكبر من الودائع، أي إن البنوك بتقرض أكتر من اللي جمعته من العملاء — بتمول الفرق من مصادر تانية.",
              "A positive gap means credit exceeds deposits: banks are lending more than they gathered and funding the difference elsewhere.")),
      f: t("الائتمان ÷ الناتج = " + fmt(val("DC", L.m), 0) + " ÷ " + fmt(val("GDP_MP", L.fy), 0) + " ÷ 1000 × 100 = " + fmt(L.v, 1) + "%\n" +
           "الفرق عن السيولة = " + fmt(L.v, 1) + "% − " + fmt(m2L.v, 1) + "% = " + sgn(L.v - m2L.v, 1) + " نقطة",
           "Credit ÷ GDP = " + fmt(val("DC", L.m), 0) + " ÷ " + fmt(val("GDP_MP", L.fy), 0) + " ÷ 1000 × 100 = " + fmt(L.v, 1) + "%\n" +
           "Gap to liquidity = " + fmt(L.v, 1) + "% − " + fmt(m2L.v, 1) + "% = " + sgn(L.v - m2L.v, 1) + " points"),
      as: t("الائتمان المحلي بيشمل الائتمان للحكومة، فالنسبة مش مقياس لتمويل القطاع الخاص وحده.",
            "Domestic credit includes credit to government, so the ratio is not a measure of private-sector funding alone."),
      cn: t("الائتمان " + fmt(L.v, 1) + "% من الناتج في " + L.fy + "، أعلى من السيولة (" + fmt(m2L.v, 1) + "%) بـ" + fmt(Math.abs(L.v - m2L.v), 1) + " نقطة. أعلى نسبة في السلسلة " + fmt(hi.v, 1) + "% في " + hi.fy + "، وأوطى " + fmt(lo.v, 1) + "% في " + lo.fy + ". النسبة دلوقتي قريبة من قمتها، وده معناه إن البنوك مشغولة بتمويل قائم أكتر من تمويل جديد، والهامش بين الائتمان والودائع بيتقلص، وده بيحد من قدرة الجهاز على التوسع في التمويل لو الطلب زاد.",
           "Credit is " + fmt(L.v, 1) + "% of output in " + L.fy + ", " + fmt(Math.abs(L.v - m2L.v), 1) + " points above liquidity (" + fmt(m2L.v, 1) + "%). The series peak is " + fmt(hi.v, 1) + "% in " + hi.fy + " and the low " + fmt(lo.v, 1) + "% in " + lo.fy + ". The ratio is near its peak, meaning banks are occupied with existing financing more than new lending, and the gap between credit and deposits is narrowing, which limits how far the system can expand lending if demand rises.")
    };
  }
});

ana({
  sec: "money",
  t: ["سرعة دوران النقود: الناتج لكل جنيه", "Velocity: output per pound"],
  s: ["الناتج مقسوماً على السيولة في كل سنة متاحة، واتجاه الرقم، ومعناه للتضخم.",
      "Output divided by liquidity in every available year, the direction of the number, and what it implies for inflation."],
  inds: ["GDP_MP", "M2"],
  ex: {
    what: ["بيقيس كام جنيه ناتج بيتولد من كل جنيه سيولة في السنة، وهو مقلوب نسبة السيولة للناتج.",
           "It measures how many pounds of output each pound of liquidity supports in a year; the inverse of the liquidity ratio."],
    ana: ["زي ما تقيس كام مرة بيدور فيها نفس الجنيه في السوق خلال السنة: لو بيدور أسرع، نفس كمية النقود بتعمل مشتريات أكتر.",
           "Like counting how many times the same pound changes hands in a year: faster circulation lets the same money buy more."],
    why: ["لأن النقود اللي بتدور ببطء معناها إن الزيادة في المعروض بتتحول لأسعار أسرع، أو بتتحبس في أرصدة مش بتتصرف.",
           "Slower circulation means new money turns into prices faster, or sits in balances that are not being spent."]
  },
  run: function () {
    var rows = [];
    periods("GDP_MP").forEach(function (fy) {
      var m = fyEndMonth(fy);
      if (val("M2", m) === null) return;
      rows.push({ fy: fy, v: val("GDP_MP", fy) / (val("M2", m) / 1e3), m: m });
    });
    var first = rows[0], last = rows[rows.length - 1];
    var hi = rows.reduce(function (a, x) { return x.v > a.v ? x : a; }, rows[0]);
    var lo = rows.reduce(function (a, x) { return x.v < a.v ? x : a; }, rows[0]);
    return {
      html: figs([[t("السرعة الآن", "Velocity now"), dv("VEL", last.fy, last.v, 3), "", esc(last.fy)],
                  [t("أعلى سرعة", "Highest"), fmt(hi.v, 3), "", esc(hi.fy)],
                  [t("أوطى سرعة", "Lowest"), fmt(lo.v, 3), "", esc(lo.fy)],
                  [t("التغير", "Change"), sgn(last.v - first.v, 3), "", first.fy + " → " + last.fy]]) +
        svgBars(rows.slice(-10).map(function (x) { return { label: x.fy.replace("FY", ""), per: "", v: x.v, color: COLORS[3] }; }),
          { dec: 2, aria: t("سرعة دوران النقود", "Velocity of money") }) +
        cap(t("السرعة = الناتج السنوي ÷ السيولة في نهاية نفس السنة. الرقم أقل من 1 معناه إن السيولة أكبر من الناتج السنوي.",
              "Velocity = annual output ÷ liquidity at the end of the same year. A number below 1 means liquidity exceeds annual output.")),
      f: t("السرعة = " + fmt(val("GDP_MP", last.fy), 0) + " مليار ÷ (" + fmt(val("M2", last.m), 0) + " مليون ÷ 1000) = " + fmt(last.v, 3),
           "Velocity = " + fmt(val("GDP_MP", last.fy), 0) + " bn ÷ (" + fmt(val("M2", last.m), 0) + " mn ÷ 1000) = " + fmt(last.v, 3)),
      as: t("الحساب بيستخدم الناتج الاسمي ورصيد آخر السنة، فمش بيتعدل للموسمية ولا لاختلاف توقيت القياس؛ الرقم مؤشر اتجاه مش قياس دقيق.",
            "The calculation uses nominal output and an end-of-year stock, so it is not adjusted for seasonality or timing; treat it as a direction indicator, not a precise measure."),
      cn: t("كل جنيه سيولة بيدعم " + fmt(last.v, 3) + " جنيه ناتج في " + last.fy + "، مقابل " + fmt(first.v, 3) + " في " + first.fy + ". السرعة نزلت " + fmt(Math.abs(last.v - first.v), 3) + "، يعني النقود بتدور أبطأ. الخلاصة: النمو في السيولة أسرع من النمو في الناتج، وده بيضعف فرض ثبات السرعة في أي تحليل كمي للنقود، وبيخلي الزيادة النقدية تتحول لأسعار أكتر ما تتحول لنشاط.",
           "Each pound of liquidity supports " + fmt(last.v, 3) + " pounds of output in " + last.fy + ", against " + fmt(first.v, 3) + " in " + first.fy + ". Velocity fell " + fmt(Math.abs(last.v - first.v), 3) + ", so money circulates more slowly. Liquidity has grown faster than output, which weakens any constant-velocity assumption in a quantity analysis of money and makes monetary growth feed prices more than activity.")
    };
  }
});

ana({
  sec: "money",
  t: ["الائتمان بيكبر أسرع من الودائع ولا لأ", "Is credit growing faster than deposits"],
  s: ["الفرق بين نمو الائتمان المحلي ونمو السيولة شهراً بشهر، ومتوسط الفرق، وآخر قيمة.",
      "The gap between domestic credit growth and liquidity growth month by month, the average gap, and the latest value."],
  inds: ["DC", "M2"],
  ex: {
    what: ["بيحسب نمو الاتنين على أساس سنوي ويطرحهم، والفرق بيقول مين بيكبر أسرع.",
           "It computes both growth rates year on year, subtracts them, and the gap says which is growing faster."],
    ana: ["زي ما تقارن زيادة مصروفك بزيادة دخلك: لو المصروف أسرع، الفرق بيتغطى من المدخرات أو القروض.",
           "Like comparing the rise in your spending with the rise in your income: if spending is faster, the gap is covered from savings or borrowing."],
    why: ["لأن الائتمان اللي بيكبر أسرع من الودائع معناه إن التمويل بيتوسع بمصادر مش مستقرة، وده مصدر هشاشة.",
           "Credit growing faster than deposits means funding expands on less stable sources, a source of fragility."]
  },
  run: function () {
    var gap = [];
    periods("DC").forEach(function (p) {
      var g = yoyG("DC", p), m = yoyG("M2", p);
      if (g === null || m === null) return;
      gap.push({ p: p, v: g - m, dc: g, m2: m });
    });
    var L = gap[gap.length - 1];
    var avg = mean(gap.map(function (x) { return x.v; }));
    var pos = gap.filter(function (x) { return x.v > 0; }).length;
    var top = gap.slice().sort(function (a, b) { return b.v - a.v; })[0];
    return {
      html: figs([[t("الفرق الآن", "Gap now"), dv("DCM2GAP", L.p, L.v, 2), t("نقطة", "pp"), nd(perLabel(L.p))],
                  [t("نمو الائتمان", "Credit growth"), fmt(L.dc, 1), "%", nd(perLabel(L.p))],
                  [t("نمو السيولة", "Liquidity growth"), fmt(L.m2, 1), "%", nd(perLabel(L.p))],
                  [t("متوسط الفرق", "Average gap"), fmt(avg, 2), t("نقطة", "pp"), gap.length + " " + t("شهراً", "months")],
                  [t("شهور الائتمان أسرع", "Months credit led"), fmt(pos / gap.length * 100, 1), "%", pos + " / " + gap.length]]) +
        svgBars(gap.slice(-8).map(function (x) { return { label: perLabel(x.p), per: t("نقطة", "pp"), v: x.v, color: x.v >= 0 ? COLORS[2] : COLORS[1] }; }),
          { dec: 2, aria: t("فرق النمو بين الائتمان والسيولة", "Credit growth minus liquidity growth") }) +
        cap(t("أعلى فرق في السلسلة " + sgn(top.v, 2) + " نقطة في " + perLabel(top.p) + ". السلسلة بتتوقف عند آخر شهر في ملف مسح البنوك.",
              "The widest gap is " + sgn(top.v, 2) + " points in " + perLabel(top.p) + ". The series stops at the last month in the banking-survey file.")),
      f: t("الفرق = نمو الائتمان (" + fmt(L.dc, 1) + "%) − نمو السيولة (" + fmt(L.m2, 1) + "%) = " + sgn(L.v, 2) + " نقطة",
           "Gap = credit growth (" + fmt(L.dc, 1) + "%) − liquidity growth (" + fmt(L.m2, 1) + "%) = " + sgn(L.v, 2) + " points"),
      as: t("الائتمان والسيولة من نفس ملف مسح البنوك، فالاتساق مضمون، لكن الملف نفسه متأخر عن الواقع بسنتين ونصف.",
            "Credit and liquidity come from the same banking-survey file, so they are consistent, but that file lags reality by about two and a half years."),
      cn: t("الائتمان كبر أسرع من السيولة بـ" + fmt(Math.abs(L.v), 1) + " نقطة في " + perLabel(L.p) + "، وكان أسرع في " + fmt(pos / gap.length * 100, 0) + "% من الشهور بمتوسط فرق " + fmt(avg, 2) + " نقطة. يعني التوسع في التمويل مش مدعوم بالكامل بودائع، وده مصدر ضغط على السيولة في البنوك. المشكلة الحقيقية إن الصورة دي متوقفة عند " + perLabel(L.p) + ": أي حديث عن 2024–2026 مبني على تخمين مش على بيانات.",
           "Credit grew " + fmt(Math.abs(L.v), 1) + " points faster than liquidity in " + perLabel(L.p) + " and led in " + fmt(pos / gap.length * 100, 0) + "% of months with an average gap of " + fmt(avg, 2) + " points. Lending is therefore not fully funded by deposits, which strains bank liquidity. The real problem is that this picture stops at " + perLabel(L.p) + ": any claim about 2024–2026 rests on inference, not data.")
    };
  }
});

ana({
  sec: "money",
  t: ["النمو الحقيقي للسيولة: بعد خصم التضخم", "Real money growth: after inflation"],
  s: ["نمو السيولة السنوي ناقص التضخم في نفس الشهر، ونسبة الشهور اللي كان فيها النمو الحقيقي سالباً.",
      "Annual liquidity growth minus inflation in the same month, and the share of months with negative real growth."],
  inds: ["M2", "INF_H_YY"],
  ex: {
    what: ["بياخد نمو النقود ويطرح منه التضخم، والفرق هو النمو الحقيقي: هل الأرصدة بتزيد أكتر من الأسعار ولا لأ.",
           "It subtracts inflation from money growth; the difference is real growth: whether balances outpace prices."],
    ana: ["لو حسابك البنكي زاد 20% والأسعار زادت 25%، رصيدك الحقيقي قل.",
           "If your bank balance grew 20% while prices rose 25%, your real balance fell."],
    why: ["لأن النمو الحقيقي هو اللي بيحدد إذا كان فيه سيولة فائضة بتضغط على الأسعار ولا انكماش بيضغط على النشاط.",
           "Real growth shows whether there is excess liquidity pushing prices up or a squeeze weighing on activity."]
  },
  run: function () {
    var rows = [];
    periods("M2").forEach(function (p) {
      var g = yoyG("M2", p);
      if (g === null || val("INF_H_YY", p) === null) return;
      rows.push({ p: p, v: g - val("INF_H_YY", p), g: g, inf: val("INF_H_YY", p) });
    });
    var L = rows[rows.length - 1];
    var neg = rows.filter(function (x) { return x.v < 0; }).length;
    var lo = rows.reduce(function (a, x) { return x.v < a.v ? x : a; }, rows[0]);
    return {
      html: figs([[t("النمو الحقيقي الآن", "Real growth now"), dv("REALM2", L.p, L.v, 2), "%", nd(perLabel(L.p))],
                  [t("نمو السيولة", "Liquidity growth"), fmt(L.g, 1), "%", nd(perLabel(L.p))],
                  [t("التضخم", "Inflation"), fmt(L.inf, 1), "%", nd(perLabel(L.p))],
                  [t("شهور نمو حقيقي سالب", "Months of negative real growth"), fmt(neg / rows.length * 100, 1), "%", neg + " / " + rows.length],
                  [t("أعمق نمو سالب", "Deepest negative"), fmt(lo.v, 2), "%", nd(perLabel(lo.p))]]) +
        svgBars(rows.slice(-8).map(function (x) { return { label: perLabel(x.p), per: "%", v: x.v, color: x.v >= 0 ? COLORS[0] : COLORS[5] }; }),
          { dec: 2, aria: t("النمو الحقيقي للسيولة", "Real money growth") }) +
        cap(t("النمو الحقيقي محسوب على أساس سنوي، وبيتوقف عند آخر شهر في ملف مسح البنوك (" + perLabel(L.p) + ") لأن التضخم متاح بعد كده.",
              "Real growth is computed year on year and stops at the last month of the banking-survey file (" + perLabel(L.p) + "), since inflation is available beyond it.")),
      f: t("النمو الحقيقي = " + fmt(L.g, 1) + "% − " + fmt(L.inf, 1) + "% = " + sgn(L.v, 2) + " نقطة",
           "Real growth = " + fmt(L.g, 1) + "% − " + fmt(L.inf, 1) + "% = " + sgn(L.v, 2) + " points"),
      as: t("طرح التضخم من نمو الأرصدة تقريب شائع (مش حساب فيشر الدقيق)، وبيغلط أكتر لما التضخم عالي جداً.",
            "Subtracting inflation from balance growth is a common approximation (not the exact Fisher calculation) and errs more when inflation is very high."),
      cn: t("النمو الحقيقي للسيولة " + sgn(L.v, 2) + " نقطة في " + perLabel(L.p) + "، وكان سالباً في " + fmt(neg / rows.length * 100, 0) + "% من الشهور وأعمق قيمة " + fmt(lo.v, 2) + "% في " + perLabel(lo.p) + ". يعني في فترات كبيرة الأرصدة كانت بتكبر أبطأ من الأسعار، أي انكماش حقيقي في النقود — وده اللي بيكبح الطلب. أحدث قيمة سالبة بتحصل مع تضخم مرتفع، وده وضع صعب: النقود الحقيقية بتنكمش والنشاط بيضعف في نفس الوقت.",
           "Real liquidity growth is " + sgn(L.v, 2) + " points in " + perLabel(L.p) + ", negative in " + fmt(neg / rows.length * 100, 0) + "% of months, and at its deepest " + fmt(lo.v, 2) + "% in " + perLabel(lo.p) + ". For long stretches balances grew slower than prices, a real contraction in money that damps demand. The latest negative reading comes with high inflation, a hard combination: real money shrinks while activity weakens.")
    };
  }
});

ana({
  sec: "money",
  t: ["النقد المتداول كنسبة من السيولة", "Currency in circulation as a share of liquidity"],
  s: ["نسبة النقد خارج البنوك إلى السيولة، وأعلى وأوطى نسبة، وما بتقوله عن سلوك الناس في السحب والدفع.",
      "Currency outside banks as a share of liquidity, its high and low, and what it says about cash behaviour."],
  inds: ["CUR", "M2"],
  ex: {
    what: ["بيقيس قد إيه من النقود موجود كاش بره البنوك مقابل إجمالي السيولة.",
           "It measures how much of the money stock sits as cash outside banks against total liquidity."],
    ana: ["زي ما تلاحظ إن الناس بتسحب كاش أكتر وقت الأزمات وبتسيب فلوسها في البنك وقت الطمأنينة.",
           "Like noticing people withdraw more cash in uncertain times and leave money in the bank when they feel safe."],
    why: ["لأن ارتفاع النسبة معناه ثقة أقل في الجهاز المصرفي أو اعتماد أكبر على الاقتصاد غير الرسمي، والاتنين بيأثروا على السياسة.",
           "A higher share means less trust in banks or more reliance on the informal economy, and both affect policy."]
  },
  run: function () {
    var rows = [];
    periods("CUR").forEach(function (p) {
      if (val("M2", p) === null || val("M2", p) === 0) return;
      rows.push({ p: p, v: val("CUR", p) / val("M2", p) * 100 });
    });
    var L = rows[rows.length - 1];
    var hi = rows.reduce(function (a, x) { return x.v > a.v ? x : a; }, rows[0]);
    var lo = rows.reduce(function (a, x) { return x.v < a.v ? x : a; }, rows[0]);
    return {
      html: figs([[t("النسبة الآن", "Share now"), dv("CURRATIO", L.p, L.v, 2), "%", nd(perLabel(L.p))],
                  [t("أعلى نسبة", "Highest"), fmt(hi.v, 2), "%", nd(perLabel(hi.p))],
                  [t("أوطى نسبة", "Lowest"), fmt(lo.v, 2), "%", nd(perLabel(lo.p))],
                  [t("المدى", "Range"), fmt(hi.v - lo.v, 2), t("نقطة", "pp"), t("بين القمتين", "high minus low")]]) +
        svgBars(rows.slice(-8).map(function (x) { return { label: perLabel(x.p), per: "%", v: x.v, color: COLORS[4] }; }),
          { dec: 2, aria: t("نسبة النقد المتداول من السيولة", "Currency share of liquidity") }) +
        cap(t("النسبة محسوبة من نفس ملف مسح البنوك، فبتتوقف عند " + perLabel(L.p) + ".",
              "The share comes from the same banking-survey file and stops at " + perLabel(L.p) + ".")),
      f: t("النسبة = " + fmt(val("CUR", L.p), 0) + " ÷ " + fmt(val("M2", L.p), 0) + " × 100 = " + fmt(L.v, 2) + "%",
           "Share = " + fmt(val("CUR", L.p), 0) + " ÷ " + fmt(val("M2", L.p), 0) + " × 100 = " + fmt(L.v, 2) + "%"),
      as: t("النسبة بتتحرك مع الموسم (سحب الأعياد والعطلات) ومع الثقة؛ الرقم الشهري مش مؤشر ثقة لوحده.",
            "The share moves with season (holiday withdrawals) and with confidence; a single month is not a confidence gauge on its own."),
      cn: t("النقد المتداول " + fmt(L.v, 2) + "% من السيولة في " + perLabel(L.p) + "، وأعلى نسبة كانت " + fmt(hi.v, 2) + "% في " + perLabel(hi.p) + " وأوطى " + fmt(lo.v, 2) + "% في " + perLabel(lo.p) + ". القمة القديمة بتوافق فترات عدم استقرار سياسي وأمني، والهبوط الحالي معناه إن الناس بتسيب فلوسها في البنوك أكتر. الخلاصة: النسبة الآن قريبة من أوطى مستوى ليها، وده مؤشر ثقة في الجهاز المصرفي، لكنه كمان معناه إن الكاش اللي بيتحرك بره البنوك أقل، أي نشاط غير رسمي أقل أو تحول للدفع الإلكتروني.",
           "Currency is " + fmt(L.v, 2) + "% of liquidity in " + perLabel(L.p) + ", with a peak of " + fmt(hi.v, 2) + "% in " + perLabel(hi.p) + " and a low of " + fmt(lo.v, 2) + "% in " + perLabel(lo.p) + ". The old peak coincides with periods of political and security instability, and the current low means people are leaving more money in banks. The share is now near its floor: a sign of trust in the banking system, and also of less cash circulating outside it, whether because informal activity is smaller or because payments moved electronic.")
    };
  }
});

ana({
  sec: "money",
  t: ["الدولرة: قد إيه الودائع بقت بالعملة الأجنبية", "Dollarisation: how much of deposits sits in foreign currency"],
  s: ["نسبة الودائع بالعملة الأجنبية من الودائع المدرجة في اللقطة، وأعلى وأوطى نسبة، والمسار بعد تحرير سعر الصرف.",
      "Foreign-currency deposits as a share of the deposits in the snapshot, the high and low, and the path after exchange-rate liberalisations."],
  inds: ["FXDEP", "LOCDEP"],
  ex: {
    what: ["بيقسم الودائع بالدولار على كل الودائع المدرجة، ويطلع نسبة بتقول قد إيه الناس بتحوط بالعملة الأجنبية.",
           "It divides foreign-currency deposits by the deposits in the snapshot, giving the share of hedging through hard currency."],
    ana: ["زي ما تحول جزء من مدخراتك لدولار لما تخاف من غلا الأسعار، والنسبة دي بتقيس قد إيه الناس عملت كده.",
           "Like moving part of your savings into dollars when you fear inflation; the share measures how many people did that."],
    why: ["لأن الدولرة العالية بتضعف تأثير السياسة النقدية، لأن جزء من النقود بيبقى خارج سيطرة البنك المركزي.",
           "High dollarisation weakens monetary policy, since part of the money stock escapes the central bank's reach."]
  },
  run: function () {
    var rows = [];
    periods("FXDEP").forEach(function (p) {
      if (val("LOCDEP", p) === null || val("M1", p) === null || val("CUR", p) === null) return;
      var demand = val("M1", p) - val("CUR", p);
      var tot = val("FXDEP", p) + val("LOCDEP", p) + demand;
      if (!tot) return;
      rows.push({ p: p, v: val("FXDEP", p) / tot * 100, demand: demand, tot: tot });
    });
    var L = rows[rows.length - 1];
    var hi = rows.reduce(function (a, x) { return x.v > a.v ? x : a; }, rows[0]);
    var lo = rows.reduce(function (a, x) { return x.v < a.v ? x : a; }, rows[0]);
    var pick = rows.filter(function (x) { return x.p === "2022-12" || x.p === "2023-06" || x.p === "2021-12"; });
    return {
      html: figs([[t("النسبة الآن", "Share now"), dv("DOLL", L.p, L.v, 2), "%", nd(perLabel(L.p))],
                  [t("أعلى نسبة", "Highest"), fmt(hi.v, 2), "%", nd(perLabel(hi.p))],
                  [t("أوطى نسبة", "Lowest"), fmt(lo.v, 2), "%", nd(perLabel(lo.p))],
                  [t("المدى", "Range"), fmt(hi.v - lo.v, 2), t("نقطة", "pp"), t("حجم التحوط", "size of the hedge")]]) +
        svgBars(rows.slice(-8).map(function (x) { return { label: perLabel(x.p), per: "%", v: x.v, color: COLORS[1] }; }),
          { dec: 2, aria: t("نسبة الودائع بالعملة الأجنبية", "Foreign-currency deposit share") }) +
        cap(t("المقام هو كل الودائع: محلية لأجل + أجنبية + ودائع تحت الطلب بالعملة المحلية (M1 ناقص النقد المتداول). النسبة على كل الودائع، مش على جزء منها.",
              "The denominator is total deposits: local-currency time and savings, foreign currency, and local-currency demand deposits (M1 minus currency in circulation). The share covers all deposits, not a subset.") +
          (pick.length ? " " + t("قيم مختارة: ", "Selected values: ") + pick.map(function (x) { return perLabel(x.p) + " " + fmt(x.v, 2) + "%"; }).join(" · ") : "")),
      f: t("النسبة = " + fmt(val("FXDEP", L.p), 0) + " ÷ (" + fmt(val("FXDEP", L.p), 0) + " + " + fmt(val("LOCDEP", L.p), 0) + " + " + fmt(L.demand, 0) + ") × 100 = " + fmt(L.v, 2) + "%",
           "Share = " + fmt(val("FXDEP", L.p), 0) + " ÷ (" + fmt(val("FXDEP", L.p), 0) + " + " + fmt(val("LOCDEP", L.p), 0) + " + " + fmt(L.demand, 0) + ") × 100 = " + fmt(L.v, 2) + "%"),
      as: t("الودائع تحت الطلب محسوبة كـM1 ناقص النقد المتداول، وده تعريف قياسي لكنه مش بالضرورة مطابق لتقسيم البنك المركزي في كل شهر.",
            "Demand deposits are derived as M1 minus currency in circulation, a standard definition that need not match CBE's own breakdown in every month."),
      cn: t("الودائع بالعملة الأجنبية " + fmt(L.v, 1) + "% من الودائع المدرجة في " + perLabel(L.p) + "، بعد ما وصلت " + fmt(hi.v, 1) + "% في " + perLabel(hi.p) + " و" + fmt(lo.v, 1) + "% في " + perLabel(lo.p) + ". يعني حوالي ربع الودائع بره تأثير الفائدة المحلية، والبنك المركزي بيتحكم في تلات أرباع بس. الخلاصة: كل ما الدولرة تعلى، الفائدة المحلية بتفقد جزء من قوتها، والسياسة بتحتاج أدوات تانية غير سعر الفائدة.",
           "Foreign-currency deposits are " + fmt(L.v, 1) + "% of the deposits in the snapshot in " + perLabel(L.p) + ", after " + fmt(hi.v, 1) + "% in " + perLabel(hi.p) + " and " + fmt(lo.v, 1) + "% in " + perLabel(lo.p) + ". About a quarter of deposits sit outside the reach of local interest rates, leaving the central bank control over three quarters. The higher dollarisation goes, the more the local rate loses force and the more policy needs tools other than the interest rate.")
    };
  }
});

ana({
  sec: "money",
  t: ["صافي الأصول الأجنبية: متى عبر الصفر وبكام", "Net foreign assets: when they crossed zero and by how much"],
  s: ["صافي الأصول الأجنبية للجهاز المصرفي، وأعلى قيمة وأوطى قيمة، وعدد الشهور اللي كان فيها سالباً، وحجم التأرجح.",
      "The banking system's net foreign assets, their peak and trough, the months spent negative, and the size of the swing."],
  inds: ["NFA"],
  ex: {
    what: ["بيقيس الفرق بين أصول البنوك بالعملة الأجنبية والتزاماتها، والرقم السالب معناه إن التزاماتها أكتر من أصولها.",
           "It measures the gap between banks' foreign-currency assets and liabilities; a negative number means liabilities exceed assets."],
    ana: ["زي ما تحسب اللي معاك بالدولار ناقص اللي عليك بالدولار: لو النتيجة سالبة، انت محتاج دولار مش معاك.",
           "Like counting the dollars you hold minus the dollars you owe: a negative result means you need dollars you do not have."],
    why: ["لأن الرقم ده هو مؤشر الضغط على العملة الأجنبية قبل أي أزمة سعر صرف.",
           "This is the pressure gauge on foreign currency before any exchange-rate crisis."]
  },
  run: function () {
    var ps = periods("NFA");
    var hi = ps.reduce(function (a, p) { return val("NFA", p) > val("NFA", a) ? p : a; }, ps[0]);
    var lo = ps.reduce(function (a, p) { return val("NFA", p) < val("NFA", a) ? p : a; }, ps[0]);
    var negs = ps.filter(function (p) { return val("NFA", p) < 0; });
    var firstNeg = negs.length ? negs[0] : null;
    var L = latest("NFA");
    var swing = val("NFA", hi) - val("NFA", lo);
    return {
      html: figs([[t("القيمة الآن", "Value now"), dv("NFALVL", L.p, L.v, 0), t("مليون جنيه", "EGP mn"), nd(perLabel(L.p))],
                  [t("أعلى قيمة", "Peak"), fmt(val("NFA", hi), 0), t("مليون جنيه", "EGP mn"), nd(perLabel(hi))],
                  [t("أوطى قيمة", "Trough"), fmt(val("NFA", lo), 0), t("مليون جنيه", "EGP mn"), nd(perLabel(lo))],
                  [t("حجم التأرجح", "Swing"), fmt(swing, 0), t("مليون جنيه", "EGP mn"), t("من القمة للقاع", "peak to trough")],
                  [t("أول شهر سالب", "First negative month"), firstNeg ? perLabel(firstNeg) : "—", "", negs.length + " " + t("شهراً سالباً", "negative months")]]) +
        svgBars([{ label: perLabel(hi), per: t("مليون", "mn"), v: val("NFA", hi), color: COLORS[0] },
                 { label: perLabel(lo), per: t("مليون", "mn"), v: val("NFA", lo), color: COLORS[5] },
                 { label: perLabel(L.p), per: t("مليون", "mn"), v: L.v, color: COLORS[2] }],
          { dec: 0, aria: t("صافي الأصول الأجنبية: قمة وقاع وآخر قيمة", "Net foreign assets: peak, trough, latest") }) +
        cap(t("القيم بالمليون جنيه وبالأسعار الجارية، فالتأرجح بيتضمن أثر تغير سعر الصرف على تقييم الأصول بالجنيه.",
              "Values are in current-price Egyptian pounds, so the swing includes the effect of exchange-rate changes on the pound value of assets.")),
      f: t("حجم التأرجح = " + fmt(val("NFA", hi), 0) + " − (" + fmt(val("NFA", lo), 0) + ") = " + fmt(swing, 0) + " مليون جنيه\n" +
           "عدد الشهور السالبة = " + negs.length + " من " + ps.length,
           "Swing = " + fmt(val("NFA", hi), 0) + " − (" + fmt(val("NFA", lo), 0) + ") = " + fmt(swing, 0) + " EGP mn\n" +
           "Negative months = " + negs.length + " of " + ps.length),
      as: t("الأرقام بالجنيه وبتتأثر بتقييم الأصول الأجنبية بسعر الصرف الجاري، فالتأرجح مش كله تدفقات حقيقية.",
            "The figures are in pounds and are affected by revaluing foreign assets at the current rate, so not all of the swing is a real flow."),
      cn: t("صافي الأصول الأجنبية عبر من " + fmt(val("NFA", hi), 0) + " مليون في " + perLabel(hi) + " لـ" + fmt(val("NFA", lo), 0) + " في " + perLabel(lo) + "، بتأرجح " + fmt(swing / 1e3, 0) + " مليار جنيه. أول شهر سالب كان " + (firstNeg ? perLabel(firstNeg) : "—") + "، والرقم فضل سالب " + negs.length + " شهراً. الخلاصة: التحول من فائض كبير لعجز كبير في أقل من أربع سنين هو أقوى إشارة في البيانات على ضغط العملة الأجنبية، وهو اللي سبق تخفيض 2024. غياب التحديث بعد " + perLabel(L.p) + " معناه إننا مش عارفين الوضع الحالي.",
           "Net foreign assets moved from " + fmt(val("NFA", hi), 0) + " million in " + perLabel(hi) + " to " + fmt(val("NFA", lo), 0) + " in " + perLabel(lo) + ", a swing of " + fmt(swing / 1e3, 0) + " billion pounds. The first negative month was " + (firstNeg ? perLabel(firstNeg) : "—") + " and the balance stayed negative for " + negs.length + " months. The turn from a large surplus to a large deficit in under four years is the strongest foreign-currency signal in the data, and it preceded the 2024 devaluation. No update after " + perLabel(L.p) + " means today's position is unknown.")
    };
  }
});

ana({
  sec: "money",
  t: ["M1 كنسبة من السيولة: النقود السائلة", "M1 as a share of liquidity: the spendable money"],
  s: ["نسبة النقود السائلة (M1) من إجمالي السيولة، وأعلى وأوطى نسبة، ومعناها لسرعة الإنفاق.",
      "M1 as a share of total liquidity, its high and low, and what it implies for the speed of spending."],
  inds: ["M1", "M2"],
  ex: {
    what: ["بيقيس قد إيه من السيولة موجود في صورة قابلة للصرف فوراً مقابل ودائع لأجل.",
           "It measures how much of liquidity is instantly spendable money against time deposits."],
    ana: ["زي ما تفرق بين الكاش اللي في جيبك والفلوس المربوطة في شهادة: الاتنين ملكك، بس واحد بيتصرف فوراً.",
           "Like the difference between cash in your pocket and money locked in a certificate: both are yours, one spends instantly."],
    why: ["لأن ارتفاع النسبة معناه إن الناس مستعدة تصرف بسرعة، وده بيخلي التضخم أسرع في الاستجابة.",
           "A higher share means people are ready to spend quickly, which makes inflation respond faster."]
  },
  run: function () {
    var rows = [];
    periods("M1").forEach(function (p) {
      if (val("M2", p) === null || val("M2", p) === 0) return;
      rows.push({ p: p, v: val("M1", p) / val("M2", p) * 100 });
    });
    var L = rows[rows.length - 1], F = rows[0];
    var hi = rows.reduce(function (a, x) { return x.v > a.v ? x : a; }, rows[0]);
    var lo = rows.reduce(function (a, x) { return x.v < a.v ? x : a; }, rows[0]);
    return {
      html: figs([[t("النسبة الآن", "Share now"), dv("M1SHARE", L.p, L.v, 2), "%", nd(perLabel(L.p))],
                  [t("أول نسبة", "First share"), fmt(F.v, 2), "%", nd(perLabel(F.p))],
                  [t("أعلى نسبة", "Highest"), fmt(hi.v, 2), "%", nd(perLabel(hi.p))],
                  [t("أوطى نسبة", "Lowest"), fmt(lo.v, 2), "%", nd(perLabel(lo.p))]]) +
        svgBars(rows.slice(-8).map(function (x) { return { label: perLabel(x.p), per: "%", v: x.v, color: COLORS[4] }; }),
          { dec: 2, aria: t("نسبة النقود السائلة من السيولة", "M1 share of liquidity") }) +
        cap(t("النسبة محسوبة من ملف مسح البنوك وبتتوقف عند " + perLabel(L.p) + "؛ بعد كده مفيش بيانات سيولة في المصدر المستخدم.",
              "The share comes from the banking-survey file and stops at " + perLabel(L.p) + "; there is no liquidity data in the source after that.")),
      f: t("النسبة = " + fmt(val("M1", L.p), 0) + " ÷ " + fmt(val("M2", L.p), 0) + " × 100 = " + fmt(L.v, 2) + "%\n" +
           "التغير عن أول شهر = " + fmt(L.v, 2) + "% − " + fmt(F.v, 2) + "% = " + sgn(L.v - F.v, 2) + " نقطة",
           "Share = " + fmt(val("M1", L.p), 0) + " ÷ " + fmt(val("M2", L.p), 0) + " × 100 = " + fmt(L.v, 2) + "%\n" +
           "Change since the first month = " + fmt(L.v, 2) + "% − " + fmt(F.v, 2) + "% = " + sgn(L.v - F.v, 2) + " points"),
      as: t("التعريفات الرسمية لـM1 وM2 ممكن تتغير مع الوقت، واللقطة بتستخدم التعريف السائد في كل فترة منشورة.",
            "Official definitions of M1 and M2 can change over time, and the snapshot uses the definition prevailing in each published period."),
      cn: t("النقود السائلة بقت " + fmt(L.v, 1) + "% من السيولة، أعلى من أول نسبة (" + fmt(F.v, 1) + "%) بـ" + fmt(L.v - F.v, 1) + " نقطة. الاتجاه الصاعد معناه إن مزيج النقود بيتحول لصالح الجزء القابل للصرف، وده بيخلي الإنفاق أسرع استجابة لأي زيادة في المعروض — وده سبب إضافي لصعوبة كبح التضخم حتى مع فائدة عالية.",
           "Spendable money is now " + fmt(L.v, 1) + "% of liquidity, " + fmt(L.v - F.v, 1) + " points above the first reading (" + fmt(F.v, 1) + "%). The upward path means the money mix is shifting toward the instantly spendable part, which makes spending respond faster to any increase in the stock: one more reason inflation is hard to contain even with high rates.")
    };
  }
});
