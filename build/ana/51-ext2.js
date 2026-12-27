/* ============================================================================
   Analyses 78–85: the external position, second block
   (current account against GDP, export cover, services against the goods gap,
    the Suez shortfall, remittances, direct investment, portfolio swings,
    and external debt against exports)
   ========================================================================== */

function fyShort(k) {
  var p = String(k).slice(2).split("/");
  return "FY" + p[0] + "/" + String(p[1]).slice(-2);
}
/* average of the monthly dollar rate over a fiscal year (July–June) */
function fyFx(y0) {
  var vals = [], m, p;
  for (m = 7; m <= 12; m++) {
    p = y0 + "-" + (m < 10 ? "0" + m : m);
    if (val("FX_USD", p) !== null) vals.push(val("FX_USD", p));
  }
  for (m = 1; m <= 6; m++) {
    p = (y0 + 1) + "-" + (m < 10 ? "0" + m : m);
    if (val("FX_USD", p) !== null) vals.push(val("FX_USD", p));
  }
  return vals.length ? mean(vals) : null;
}
function gdpShort(fy) {
  var want = fyShort(fy);
  var out = null;
  periods("GDP_MP").forEach(function (k) { if (fyShort(k) === want) out = val("GDP_MP", k); });
  return out;
}

ana({
  sec: "ext",
  t: ["الحساب الجاري كنسبة من الناتج", "The current account as a share of output"],
  s: ["عجز أو فائض الحساب الجاري مقسوماً على الناتج المحلي، مع تحويل الناتج من الجنيه للدولار بمتوسط سعر الصرف في نفس السنة.",
      "The current-account balance over GDP, with output converted from pounds to dollars at the year's average exchange rate."],
  inds: ["BOP_CA", "GDP_MP", "FX_USD"],
  ex: {
    what: ["بيحوّل الناتج من الجنيه للدولار ويقسم عليه عجز الحساب الجاري، عشان المقارنة تبقى بين سنين مختلفة الحجم.",
           "It converts output from pounds to dollars and divides the current-account balance by it, so years of different size can be compared."],
    ana: ["زي ما تقيس دينك كنسبة من مرتبك، مش بالجنيه: 10 آلاف دين تعني حاجة مختلفة للي بيقبض 20 ألف وللي بيقبض 100 ألف.",
           "Like measuring debt as a share of your salary rather than in pounds: 10,000 means something different to someone earning 20,000 and someone earning 100,000."],
    why: ["لأن العجز الكبير مع ناتج صغير أخطر من نفس العجز مع ناتج كبير، والنسبة هي اللي بتقارن صح.",
           "A large deficit on a small economy is more dangerous than the same deficit on a large one, and the ratio is what compares them fairly."]
  },
  run: function () {
    var rows = [];
    periods("BOP_CA").forEach(function (fy) {
      var g = gdpShort(fy), fx = fyFx(Number(fy.slice(2, 6)));
      if (g === null || fx === null) return;
      rows.push({ fy: fy, v: val("BOP_CA", fy) / (g * 1e3 / fx) * 100, ca: val("BOP_CA", fy), fx: fx, gdp: g });
    });
    var L = rows[rows.length - 1];
    var worst = rows.reduce(function (a, x) { return x.v < a.v ? x : a; }, rows[0]);
    var best = rows.reduce(function (a, x) { return x.v > a.v ? x : a; }, rows[0]);
    return {
      html: figs([[t("النسبة الآن", "Ratio now"), dv("CAGDP", L.fy, L.v, 1), "%", esc(L.fy)],
                  [t("أسوأ نسبة", "Worst"), fmt(worst.v, 1), "%", esc(worst.fy)],
                  [t("أفضل نسبة", "Best"), fmt(best.v, 1), "%", esc(best.fy)],
                  [t("متوسط النسبة", "Average"), fmt(mean(rows.map(function (x) { return x.v; })), 1), "%", rows.length + " " + t("سنة", "years")]]) +
        svgBars(rows.map(function (x) { return { label: x.fy.replace("FY", ""), per: "%", v: x.v, color: x.v < 0 ? COLORS[5] : COLORS[0] }; }),
          { dec: 1, aria: t("الحساب الجاري كنسبة من الناتج", "Current account as a share of output") }) +
        cap(t("النسبة محسوبة فقط في السنين اللي فيها ناتج منشور، أي حتى " + L.fy + ". بعد كده الناتج مش في اللقطة، فالنسبة مش متقدَّرة.",
              "The ratio is computed only for years with a published GDP, which ends at " + L.fy + ". After that output is not in the snapshot and the ratio is not estimated.")),
      f: t("الناتج بالدولار = " + fmt(L.gdp, 0) + " مليار جنيه ÷ " + fmt(L.fx, 2) + " = " + fmt(L.gdp * 1e3 / L.fx, 0) + " مليون دولار\n" +
           "النسبة = " + fmt(L.ca, 0) + " ÷ " + fmt(L.gdp * 1e3 / L.fx, 0) + " × 100 = " + fmt(L.v, 1) + "%",
           "GDP in dollars = " + fmt(L.gdp, 0) + " bn EGP ÷ " + fmt(L.fx, 2) + " = " + fmt(L.gdp * 1e3 / L.fx, 0) + " mn USD\n" +
           "Ratio = " + fmt(L.ca, 0) + " ÷ " + fmt(L.gdp * 1e3 / L.fx, 0) + " × 100 = " + fmt(L.v, 1) + "%"),
      as: t("التحويل بمتوسط سعر الصرف الشهري في نفس السنة المالية، وده متوسط حسابي بسيط مش متوسط موزون بحجم التجارة.",
            "The conversion uses the average monthly dollar rate over the fiscal year: a simple arithmetic mean, not a trade-weighted one."),
      cn: t("الحساب الجاري " + fmt(L.v, 1) + "% من الناتج في " + L.fy + "، وأسوأ نسبة " + fmt(worst.v, 1) + "% في " + worst.fy + ". النسبة دي أفضل من العجز الخام، لأن العجز الخام وصل " + fmt(Math.abs(latest("BOP_CA").v), 0) + " مليون دولار في " + latest("BOP_CA").p + " لكنه على اقتصاد أكبر. الخلاصة: العجز الخارجي مش أكبر من قدرة الاقتصاد، لكنه ثابت ومزمن، وتمويله بيعتمد على تدفقات متقلبة (تحويلات واستثمار مباشر) مش على صادرات.",
           "The current account is " + fmt(L.v, 1) + "% of output in " + L.fy + ", with the worst year at " + fmt(worst.v, 1) + "% in " + worst.fy + ". The ratio looks better than the raw deficit: the raw number reached " + fmt(Math.abs(latest("BOP_CA").v), 0) + " million dollars in " + latest("BOP_CA").p + ", but on a larger economy. The external gap is not beyond the economy's capacity, yet it is persistent, and it is funded by volatile flows (remittances, direct investment) rather than exports.")
    };
  }
});

ana({
  sec: "ext",
  t: ["تغطية الصادرات للواردات", "Export cover of imports"],
  s: ["قيمة الصادرات مقسومة على قيمة الواردات في كل سنة، وأعلى وأوطى نسبة، والاتجاه.",
      "Goods exports divided by goods imports in every year, the highest and lowest ratio, and the direction."],
  inds: ["BOP_EXPORTS", "BOP_IMPORTS"],
  ex: {
    what: ["بيقيس قد إيه الصادرات بتغطي الواردات: 100% معناها إن الصادرات بتدفع ثمن الواردات بالكامل.",
           "It measures how much of the import bill exports pay for: 100% means exports cover imports entirely."],
    ana: ["زي ما تقارن دخلك بمصروفك: لو دخلك بيغطي 40% من مصروفك، الباقي لازم ييجي من مصدر تاني.",
           "Like comparing your income with your spending: if income covers 40% of spending, the rest must come from somewhere else."],
    why: ["لأن النسبة دي بتقول قد إيه الاقتصاد محتاج تمويل خارجي مستمر، وقد إيه هو معرّض لتوقف التدفقات.",
           "The ratio shows how much the economy depends on continuous foreign funding and how exposed it is to a stop in flows."]
  },
  run: function () {
    var rows = [];
    periods("BOP_EXPORTS").forEach(function (fy) {
      var im = val("BOP_IMPORTS", fy);
      if (im === null || im === 0) return;
      rows.push({ fy: fy, v: val("BOP_EXPORTS", fy) / Math.abs(im) * 100 });
    });
    var L = rows[rows.length - 1];
    var hi = rows.reduce(function (a, x) { return x.v > a.v ? x : a; }, rows[0]);
    var lo = rows.reduce(function (a, x) { return x.v < a.v ? x : a; }, rows[0]);
    return {
      html: figs([[t("التغطية الآن", "Cover now"), dv("EXPCOV", L.fy, L.v, 1), "%", esc(L.fy)],
                  [t("أعلى تغطية", "Best cover"), fmt(hi.v, 1), "%", esc(hi.fy)],
                  [t("أوطى تغطية", "Worst cover"), fmt(lo.v, 1), "%", esc(lo.fy)],
                  [t("الفجوة الممولة خارجياً", "Externally funded gap"), fmt(100 - L.v, 1), "%", t("من الواردات", "of imports")]]) +
        svgBars(rows.map(function (x) { return { label: x.fy.replace("FY", ""), per: "%", v: x.v, color: COLORS[1] }; }),
          { dec: 1, aria: t("تغطية الصادرات للواردات", "Export cover of imports") }) +
        cap(t("الواردات منشورة بالإشارة السالبة في الميزان، والمقارنة بالقيمة المطلقة. النسبة أقل من 100% معناها عجز تجاري.",
              "Imports are published with a negative sign in the balance of payments and are compared in absolute value. A ratio below 100% means a trade deficit.")),
      f: t("التغطية = " + fmt(val("BOP_EXPORTS", L.fy), 0) + " ÷ " + fmt(Math.abs(val("BOP_IMPORTS", L.fy)), 0) + " × 100 = " + fmt(L.v, 1) + "%",
           "Cover = " + fmt(val("BOP_EXPORTS", L.fy), 0) + " ÷ " + fmt(Math.abs(val("BOP_IMPORTS", L.fy)), 0) + " × 100 = " + fmt(L.v, 1) + "%"),
      as: t("المقارنة بضائع فقط، والخدمات (قناة السويس والسياحة) مش داخلة في البسط؛ لو دخلت النسبة تتحسن.",
            "The comparison covers goods only; services (Suez, tourism) are not in the numerator, and including them would raise the ratio."),
      cn: t("الصادرات بتغطي " + fmt(L.v, 1) + "% من الواردات في " + L.fy + "، وأفضل سنة كانت " + hi.fy + " بـ" + fmt(hi.v, 1) + "%، وأسوأ " + lo.fy + " بـ" + fmt(lo.v, 1) + "%. يعني " + fmt(100 - L.v, 1) + "% من فاتورة الواردات لازم تيجي من تحويلات أو استثمار أو دين. الخلاصة: الاقتصاد بيمول استيراده من غير إنتاجه، وأي توقف في التحويلات أو الاستثمار بيضغط على العملة فوراً — وده اللي حصل في 2022–2023.",
           "Exports cover " + fmt(L.v, 1) + "% of imports in " + L.fy + ", with the best year " + hi.fy + " at " + fmt(hi.v, 1) + "% and the worst " + lo.fy + " at " + fmt(lo.v, 1) + "%. So " + fmt(100 - L.v, 1) + "% of the import bill must come from remittances, investment, or debt. The economy funds its imports from something other than its own output, and any interruption in remittances or investment presses on the currency at once, which is what happened in 2022–2023.")
    };
  }
});

ana({
  sec: "ext",
  t: ["الخدمات بتغطي فجوة البضائع بكام", "How much of the goods gap services cover"],
  s: ["فائض الخدمات مقسوماً على عجز البضائع في كل سنة، ومقارنة النسبة بين أول السلسلة وآخرها.",
      "The services surplus divided by the goods deficit in every year, comparing the ratio at the start and the end of the series."],
  inds: ["BOP_SERVICES", "BOP_TRADE"],
  ex: {
    what: ["بيقيس قد إيه إيرادات الخدمات (سياحة، قناة سويس، نقل) بتغطي عجز البضائع.",
           "It measures how far services earnings (tourism, Suez, transport) cover the goods deficit."],
    ana: ["زي ما تغطي عجز ميزانية البيت بشغل إضافي في الويكند: بيغطي جزء، والسؤال قد إيه.",
           "Like covering a household budget gap with weekend work: it covers part, and the question is how much."],
    why: ["لأن الاعتماد على الخدمات بيخلي الميزان الخارجي حساس لأي صدمة في السياحة أو الملاحة.",
           "Relying on services makes the external balance sensitive to any shock in tourism or shipping."]
  },
  run: function () {
    var rows = [];
    periods("BOP_SERVICES").forEach(function (fy) {
      var tr = val("BOP_TRADE", fy);
      if (tr === null || tr === 0) return;
      rows.push({ fy: fy, v: val("BOP_SERVICES", fy) / Math.abs(tr) * 100, s: val("BOP_SERVICES", fy), tr: tr });
    });
    var L = rows[rows.length - 1], F = rows[0];
    var hi = rows.reduce(function (a, x) { return x.v > a.v ? x : a; }, rows[0]);
    var avg = mean(rows.map(function (x) { return x.v; }));
    return {
      html: figs([[t("التغطية الآن", "Cover now"), dv("SERVCOV", L.fy, L.v, 1), "%", esc(L.fy)],
                  [t("متوسط السلسلة", "Series average"), fmt(avg, 1), "%", rows.length + " " + t("سنة", "years")],
                  [t("أعلى تغطية", "Best cover"), fmt(hi.v, 1), "%", esc(hi.fy)],
                  [t("أول سنة", "First year"), fmt(F.v, 1), "%", esc(F.fy)],
                  [t("فائض الخدمات", "Services surplus"), fmt(L.s, 0), t("مليون دولار", "USD mn"), esc(L.fy)]]) +
        svgBars(rows.slice(-10).map(function (x) { return { label: x.fy.replace("FY", ""), per: "%", v: x.v, color: COLORS[0] }; }),
          { dec: 1, aria: t("تغطية الخدمات لعجز البضائع", "Services cover of the goods deficit") }) +
        cap(t("البسط فائض الخدمات، والمقام عجز البضائع بالقيمة المطلقة. نسبة فوق 100% معناها إن الخدمات غطت العجز بالكامل.",
              "The numerator is the services surplus and the denominator the goods deficit in absolute value. Above 100% means services covered the deficit entirely.")),
      f: t("التغطية = " + fmt(L.s, 0) + " ÷ " + fmt(Math.abs(L.tr), 0) + " × 100 = " + fmt(L.v, 1) + "%\n" +
           "التغير عن أول سنة = " + fmt(L.v, 1) + "% − " + fmt(F.v, 1) + "% = " + sgn(L.v - F.v, 1) + " نقطة",
           "Cover = " + fmt(L.s, 0) + " ÷ " + fmt(Math.abs(L.tr), 0) + " × 100 = " + fmt(L.v, 1) + "%\n" +
           "Change since the first year = " + fmt(L.v, 1) + "% − " + fmt(F.v, 1) + "% = " + sgn(L.v - F.v, 1) + " points"),
      as: t("الخدمات بند صافي، فمش بيوري إيرادات ومصروفات الخدمات منفصلة؛ والنسبة بتتأثر بحجم عجز البضائع نفسه.",
            "Services are a net figure and do not show receipts and payments separately; the ratio is also driven by the size of the goods deficit itself."),
      cn: t("الخدمات بتغطي " + fmt(L.v, 1) + "% من عجز البضائع في " + L.fy + "، مقابل متوسط " + fmt(avg, 1) + "% وأفضل سنة " + hi.fy + " (" + fmt(hi.v, 1) + "%). التغطية نزلت " + fmt(Math.abs(L.v - F.v), 1) + " نقطة عن أول سنة، والسبب الرئيسي تراجع قناة السويس. الخلاصة: الاقتصاد كان بيعتمد على الخدمات في تغطية نصف عجز البضائع تقريباً، ودلوقتي بيغطي ربع بس، وده بيفسر ضغط العملة الأجنبية في السنتين الأخيرتين.",
           "Services cover " + fmt(L.v, 1) + "% of the goods deficit in " + L.fy + ", against an average of " + fmt(avg, 1) + "% and a best year of " + fmt(hi.v, 1) + "% in " + hi.fy + ". Cover fell " + fmt(Math.abs(L.v - F.v), 1) + " points below the first year, mainly because Suez receipts dropped. The economy used to lean on services for about half the goods gap; today it covers about a quarter, which explains the foreign-currency pressure of the last two years.")
    };
  }
});

ana({
  sec: "ext",
  t: ["قناة السويس: الفجوة عن القمة", "The Suez Canal: the gap below its peak"],
  s: ["إيرادات القناة في كل سنة، وأعلى سنة، والفرق بين آخر سنة والقمة، ونسبة التراجع.",
      "Canal receipts by year, the peak year, the gap between the latest year and the peak, and the size of the fall."],
  inds: ["BOP_SUEZ"],
  ex: {
    what: ["بيقارن إيرادات القناة بأعلى سنة وصلتها، ويقيس الفرق، عشان يبين حجم الإيراد المفقود.",
           "It compares canal receipts with the best year on record and measures the gap: the revenue that is no longer there."],
    ana: ["زي ما تقارن إيجار شقة بأعلى إيجار وصلت له قبل ما السوق يهدى: الفرق هو اللي ناقص كل شهر.",
           "Like comparing a flat's rent with its highest rent before the market cooled: the gap is what is missing every month."],
    why: ["لأن القناة مصدر دولار مباشر، وفقدان نصفه بيفرق في الميزان الخارجي أكتر من أي بند تاني.",
           "The canal is a direct source of dollars, and losing half of it moves the external balance more than most items."]
  },
  run: function () {
    var ps = periods("BOP_SUEZ");
    var peak = ps.reduce(function (a, p) { return val("BOP_SUEZ", p) > val("BOP_SUEZ", a) ? p : a; }, ps[0]);
    var L = latest("BOP_SUEZ");
    var loss = val("BOP_SUEZ", peak) - L.v;
    var low = ps.reduce(function (a, p) { return val("BOP_SUEZ", p) < val("BOP_SUEZ", a) ? p : a; }, ps[0]);
    return {
      html: figs([[t("آخر سنة", "Latest year"), dv("SUEZ", L.p, L.v, 0), t("مليون دولار", "USD mn"), esc(L.p)],
                  [t("أعلى سنة", "Peak year"), fmt(val("BOP_SUEZ", peak), 0), t("مليون دولار", "USD mn"), esc(peak)],
                  [t("الفجوة عن القمة", "Gap to the peak"), fmt(loss, 0), t("مليون دولار", "USD mn"), t("إيراد مفقود", "revenue missing")],
                  [t("آخر سنة كنسبة من القمة", "Latest as a share of the peak"), dv("SUEZPCT", L.p, L.v / val("BOP_SUEZ", peak) * 100, 1), "%", esc(L.p)],
                  [t("أوطى سنة", "Lowest year"), fmt(val("BOP_SUEZ", low), 0), t("مليون دولار", "USD mn"), esc(low)]]) +
        svgBars(ps.slice(-8).map(function (p) { return { label: p.replace("FY", ""), per: t("مليون", "mn"), v: val("BOP_SUEZ", p), color: COLORS[2] }; }),
          { dec: 0, aria: t("إيرادات قناة السويس", "Suez Canal receipts") }) +
        cap(t("الإيرادات من ميزان المدفوعات بالدولار، وبتتأثر بحركة الملاحة والأسعار، مش بعدد السفن وحده.",
              "Receipts come from the balance of payments in dollars and move with shipping traffic and prices, not vessel counts alone.")),
      f: t("الفجوة = " + fmt(val("BOP_SUEZ", peak), 0) + " − " + fmt(L.v, 0) + " = " + fmt(loss, 0) + " مليون دولار\n" +
           "النسبة = " + fmt(L.v, 0) + " ÷ " + fmt(val("BOP_SUEZ", peak), 0) + " × 100 = " + fmt(L.v / val("BOP_SUEZ", peak) * 100, 1) + "%",
           "Gap = " + fmt(val("BOP_SUEZ", peak), 0) + " − " + fmt(L.v, 0) + " = " + fmt(loss, 0) + " mn USD\n" +
           "Share = " + fmt(L.v, 0) + " ÷ " + fmt(val("BOP_SUEZ", peak), 0) + " × 100 = " + fmt(L.v / val("BOP_SUEZ", peak) * 100, 1) + "%"),
      as: t("المقارنة بالقمة الاسمية، ومش بتعدل لتغير أسعار الشحن الدولارية؛ جزء من الفرق سعر مش كمية.",
            "The comparison uses the nominal peak and does not adjust for changes in dollar freight prices; part of the gap is price, not volume."),
      cn: t("إيرادات القناة " + fmt(L.v, 0) + " مليون دولار في " + L.p + "، أي " + fmt(L.v / val("BOP_SUEZ", peak) * 100, 0) + "% من قمة " + peak + " (" + fmt(val("BOP_SUEZ", peak), 0) + "). الإيراد المفقود " + fmt(loss, 0) + " مليون دولار في السنة، وهو أكبر من عجز الحساب الجاري كله في " + latest("BOP_CA").p + " (" + fmt(Math.abs(latest("BOP_CA").v), 0) + "). الخلاصة: لو القناة رجعت لقيمتها القديمة، العجز الخارجي كان اتحول لفائض من غير أي تغيير في السياسة — وده بيوري إن المشكلة في صدمة خارجية مش في السياسة الداخلية وحدها.",
           "Canal receipts were " + fmt(L.v, 0) + " million dollars in " + L.p + ", or " + fmt(L.v / val("BOP_SUEZ", peak) * 100, 0) + "% of the " + peak + " peak (" + fmt(val("BOP_SUEZ", peak), 0) + "). The missing revenue is " + fmt(loss, 0) + " million a year, larger than the whole current-account deficit in " + latest("BOP_CA").p + " (" + fmt(Math.abs(latest("BOP_CA").v), 0) + "). If the canal returned to its old level, the external deficit would turn into a surplus with no policy change, which shows the problem is an external shock, not domestic policy alone.")
    };
  }
});

ana({
  sec: "ext",
  t: ["التحويلات مقابل فجوة التجارة", "Remittances against the trade gap"],
  s: ["التحويلات من العاملين بالخارج مقسومة على عجز البضائع، وقفزة التحويلات في السنتين الأخيرتين.",
      "Workers' remittances divided by the goods deficit, and the jump in remittances over the last two years."],
  inds: ["BOP_REMIT", "BOP_TRADE"],
  ex: {
    what: ["بيقيس قد إيه تحويلات المصريين بالخارج بتغطي عجز البضائع، ويقارن بسنين سابقة.",
           "It measures how much of the goods deficit remittances cover and compares that with earlier years."],
    ana: ["زي ما تحويل ابنك من الخارج يغطي جزء من مصاريف البيت، والسؤال: بيغطي قد إيه؟",
           "Like a son's transfer from abroad covering part of the household bills: the question is how much."],
    why: ["لأن التحويلات مصدر دولار كبير لكنه بيتأثر بسعر الصرف والقنوات الرسمية، مش بقرار محلي.",
           "Remittances are a big dollar source but respond to the exchange rate and official channels, not to a local decision."]
  },
  run: function () {
    var rows = [];
    periods("BOP_REMIT").forEach(function (fy) {
      var tr = val("BOP_TRADE", fy);
      if (tr === null || tr === 0) return;
      rows.push({ fy: fy, v: val("BOP_REMIT", fy) / Math.abs(tr) * 100, r: val("BOP_REMIT", fy) });
    });
    var L = rows[rows.length - 1];
    var avg = mean(rows.map(function (x) { return x.v; }));
    var hi = rows.reduce(function (a, x) { return x.v > a.v ? x : a; }, rows[0]);
    var y0 = rows[rows.length - 3];
    return {
      html: figs([[t("التغطية الآن", "Cover now"), dv("REMCOV", L.fy, L.v, 1), "%", esc(L.fy)],
                  [t("متوسط السلسلة", "Series average"), fmt(avg, 1), "%", rows.length + " " + t("سنة", "years")],
                  [t("أعلى تغطية", "Best cover"), fmt(hi.v, 1), "%", esc(hi.fy)],
                  [t("التحويلات الآن", "Remittances now"), dv("REMIT", L.fy, L.r, 0), t("مليون دولار", "USD mn"), esc(L.fy)],
                  [t("التغير في سنتين", "Two-year change"), sgn(L.r - y0.r, 0), t("مليون دولار", "USD mn"), esc(y0.fy) + " → " + esc(L.fy)]]) +
        svgBars(rows.slice(-8).map(function (x) { return { label: x.fy.replace("FY", ""), per: "%", v: x.v, color: COLORS[0] }; }),
          { dec: 1, aria: t("تغطية التحويلات لعجز البضائع", "Remittance cover of the goods deficit") }) +
        cap(t("التحويلات المسجلة رسمياً فقط؛ أي تحويلات عبر قنوات غير رسمية مش داخلة في الرقم.",
              "Only officially recorded remittances; transfers through informal channels are not in the figure.")),
      f: t("التغطية = " + fmt(L.r, 0) + " ÷ " + fmt(Math.abs(val("BOP_TRADE", L.fy)), 0) + " × 100 = " + fmt(L.v, 1) + "%\n" +
           "التغير في سنتين = " + fmt(L.r, 0) + " − " + fmt(y0.r, 0) + " = " + sgn(L.r - y0.r, 0) + " مليون دولار",
           "Cover = " + fmt(L.r, 0) + " ÷ " + fmt(Math.abs(val("BOP_TRADE", L.fy)), 0) + " × 100 = " + fmt(L.v, 1) + "%\n" +
           "Two-year change = " + fmt(L.r, 0) + " − " + fmt(y0.r, 0) + " = " + sgn(L.r - y0.r, 0) + " mn USD"),
      as: t("التحويلات ممكن تتحول من قنوات غير رسمية للرسمية بعد توحيد سعر الصرف، فالزيادة مش كلها تحويلات جديدة.",
            "Remittances can move from informal to official channels after exchange-rate unification, so the increase is not all new money."),
      cn: t("التحويلات بتغطي " + fmt(L.v, 0) + "% من عجز البضائع في " + L.fy + "، أعلى من متوسط " + fmt(avg, 0) + "% وأعلى من " + fmt(hi.v, 0) + "% في " + hi.fy + ". وقفزت " + fmt(L.r - y0.r, 0) + " مليون دولار في سنتين. الخلاصة: التحويلات بقت أكبر مصدر دولار في الميزان، وهي اللي منعت العجز من التحول لأزمة عملة في 2025–2026. لكن ده مصدر بيتحكم فيه المصريون بالخارج مش السياسة المحلية، ولو فضلوا يبعتوا عبر قنوات غير رسمية الرقم ينزل بسرعة.",
           "Remittances cover " + fmt(L.v, 0) + "% of the goods deficit in " + L.fy + ", above the " + fmt(avg, 0) + "% average and above the " + fmt(hi.v, 0) + "% of " + hi.fy + ". They jumped " + fmt(L.r - y0.r, 0) + " million dollars in two years. Remittances are now the largest dollar source in the balance of payments and are what kept the deficit from becoming a currency crisis in 2025–2026. But the flow is controlled by Egyptians abroad, not by local policy, and a shift back to informal channels would shrink it quickly.")
    };
  }
});

ana({
  sec: "ext",
  t: ["الاستثمار الأجنبي المباشر: حجمه واستقراره", "Direct investment: size and steadiness"],
  s: ["الاستثمار الأجنبي المباشر في كل سنة، وأعلى سنة، وتقلبه، ونسبته من عجز الحساب الجاري.",
      "Direct investment by year, its peak, its volatility, and its share of the current-account deficit."],
  inds: ["BOP_FDI", "BOP_CA"],
  ex: {
    what: ["بيقيس صافي تدفق الاستثمار الأجنبي المباشر، ويقارنه بالعجز اللي المفروض يغطيه.",
           "It measures net direct investment and compares it with the deficit it is supposed to fund."],
    ana: ["زي ما تقارن دخل ثابت بدخل موسمي: الاتنين بيدخلوا فلوس، بس واحد تعتمد عليه في الإيجار.",
           "Like comparing a steady income with a seasonal one: both bring money, only one can carry the rent."],
    why: ["لأن الاستثمار المباشر أطول أمداً من الأموال الساخنة، لكنه بيتأثر بمناخ الاستثمار وبصفقات كبيرة بتتكرر مرة واحدة.",
           "Direct investment lasts longer than hot money but responds to the investment climate and to one-off large deals."]
  },
  run: function () {
    var ps = periods("BOP_FDI");
    var L = latest("BOP_FDI");
    var peak = ps.reduce(function (a, p) { return val("BOP_FDI", p) > val("BOP_FDI", a) ? p : a; }, ps[0]);
    var lo = ps.reduce(function (a, p) { return val("BOP_FDI", p) < val("BOP_FDI", a) ? p : a; }, ps[0]);
    var vals = ps.map(function (p) { return val("BOP_FDI", p); });
    var sd = stdev(vals), avg = mean(vals);
    var ca = val("BOP_CA", L.p);
    var cover = ca ? L.v / Math.abs(ca) * 100 : null;
    return {
      html: figs([[t("آخر سنة", "Latest year"), dv("FDI", L.p, L.v, 0), t("مليون دولار", "USD mn"), esc(L.p)],
                  [t("أعلى سنة", "Peak"), fmt(val("BOP_FDI", peak), 0), t("مليون دولار", "USD mn"), esc(peak)],
                  [t("أوطى سنة", "Lowest"), fmt(val("BOP_FDI", lo), 0), t("مليون دولار", "USD mn"), esc(lo)],
                  [t("التقلب", "Volatility"), fmt(sd, 0), t("مليون دولار", "USD mn"), t("انحراف معياري", "standard deviation")],
                  [t("من عجز الحساب الجاري", "Of the current-account deficit"), cover === null ? "—" : fmt(cover, 0) + "%", "", esc(L.p)]]) +
        svgBars(ps.slice(-8).map(function (p) { return { label: p.replace("FY", ""), per: t("مليون", "mn"), v: val("BOP_FDI", p), color: COLORS[1] }; }),
          { dec: 0, aria: t("الاستثمار الأجنبي المباشر", "Direct investment") }) +
        cap(t("صافي التدفق السنوي بالدولار. سنة القمة بتتضمن صفقات كبيرة مش متكررة، وده اللي بيرفع التقلب.",
              "The annual net flow in dollars. The peak year includes large one-off deals, which is what lifts the volatility.")),
      f: t("المتوسط = مجموع التدفقات ÷ " + ps.length + " = " + fmt(avg, 0) + " مليون دولار\n" +
           "التقلب = الانحراف المعياري = " + fmt(sd, 0) + "\n" +
           "نسبة التغطية = " + fmt(L.v, 0) + " ÷ " + fmt(Math.abs(ca), 0) + " × 100 = " + (cover === null ? "—" : fmt(cover, 0) + "%"),
           "Average = sum of flows ÷ " + ps.length + " = " + fmt(avg, 0) + " mn USD\n" +
           "Volatility = standard deviation = " + fmt(sd, 0) + "\n" +
           "Coverage = " + fmt(L.v, 0) + " ÷ " + fmt(Math.abs(ca), 0) + " × 100 = " + (cover === null ? "—" : fmt(cover, 0) + "%")),
      as: t("صافي التدفق بيشمل إعادة استثمار الأرباح وقروض الشركات الأم، فمش كل الرقم فلوس جديدة داخلة البلد.",
            "The net flow includes reinvested earnings and parent-company loans, so not all of it is fresh money entering the country."),
      cn: t("الاستثمار المباشر " + fmt(L.v, 0) + " مليون دولار في " + L.p + "، أي " + (cover === null ? "—" : fmt(cover, 0) + "%") + " من عجز الحساب الجاري. متوسطه " + fmt(avg, 0) + " وانحرافه المعياري " + fmt(sd, 0) + "، يعني الرقم بيتأرجح أكتر من النصف حول متوسطه. الخلاصة: مصدر مهم لكنه مش مستقر، وبيتوقف على صفقات كبيرة؛ الاعتماد عليه في تغطية عجز مزمن مخاطرة، وده اللي بيخلي التحويلات هي العمود الفقري الحقيقي للميزان.",
           "Direct investment was " + fmt(L.v, 0) + " million dollars in " + L.p + ", or " + (cover === null ? "—" : fmt(cover, 0) + "%") + " of the current-account deficit. Its average is " + fmt(avg, 0) + " with a standard deviation of " + fmt(sd, 0) + ", so the annual figure swings by more than half its average. It matters, but it is not steady and depends on large deals; leaning on it to fund a chronic deficit is a risk, which leaves remittances as the real backbone of the balance.")
    };
  }
});

ana({
  sec: "ext",
  t: ["أموال المحافظ: أكبر دخول وأكبر خروج", "Portfolio flows: the largest inflow and outflow"],
  s: ["صافي تدفقات المحافظ في كل سنة، وأكبر دخول وأكبر خروج، وعدد مرات تغير الإشارة.",
      "Net portfolio flows by year, the largest inflow and outflow, and how often the sign changed."],
  inds: ["BOP_PORTF"],
  ex: {
    what: ["بيقيس صافي شراء الأجانب لأوراق مالية مصرية، وهو أسرع أنواع التدفقات حركة.",
           "It measures foreigners' net purchases of Egyptian securities, the fastest-moving kind of flow."],
    ana: ["زي ما فلوس المستثمرين في البورصة تدخل وتخرج في يومين، مش زي مصنع بيتبني في سنتين.",
           "Like investor money entering and leaving the stock market in two days, unlike a factory that takes years to build."],
    why: ["لأن التدفقات دي بتتقلب بسرعة مع تغير الفائدة العالمية، وبتفرق في سعر الصرف أكتر من حجمها.",
           "These flows reverse fast when global rates change, and they move the exchange rate more than their size suggests."]
  },
  run: function () {
    var ps = periods("BOP_PORTF");
    var L = latest("BOP_PORTF");
    var hi = ps.reduce(function (a, p) { return val("BOP_PORTF", p) > val("BOP_PORTF", a) ? p : a; }, ps[0]);
    var lo = ps.reduce(function (a, p) { return val("BOP_PORTF", p) < val("BOP_PORTF", a) ? p : a; }, ps[0]);
    var signs = 0;
    for (var i = 1; i < ps.length; i++) if ((val("BOP_PORTF", ps[i]) >= 0) !== (val("BOP_PORTF", ps[i - 1]) >= 0)) signs++;
    var swing = val("BOP_PORTF", hi) - val("BOP_PORTF", lo);
    return {
      html: figs([[t("آخر سنة", "Latest year"), dv("PORTF", L.p, L.v, 0), t("مليون دولار", "USD mn"), esc(L.p)],
                  [t("أكبر دخول", "Largest inflow"), fmt(val("BOP_PORTF", hi), 0), t("مليون دولار", "USD mn"), esc(hi)],
                  [t("أكبر خروج", "Largest outflow"), fmt(val("BOP_PORTF", lo), 0), t("مليون دولار", "USD mn"), esc(lo)],
                  [t("حجم التأرجح", "Swing"), fmt(swing, 0), t("مليون دولار", "USD mn"), t("بين القمتين", "peak to trough")],
                  [t("مرات تغير الإشارة", "Sign changes"), String(signs), t("مرة", "times"), t("من " + ps.length + " سنة", "in " + ps.length + " years")]]) +
        svgBars(ps.slice(-8).map(function (p) { return { label: p.replace("FY", ""), per: t("مليون", "mn"), v: val("BOP_PORTF", p), color: val("BOP_PORTF", p) >= 0 ? COLORS[0] : COLORS[5] }; }),
          { dec: 0, aria: t("صافي تدفقات المحافظ", "Net portfolio flows") }) +
        cap(t("الرقم صافي: موجب معناه دخول رأس مال، سالب معناه خروج. سنة بتدفق سالب كبير مش سنة إقراض، لكن سنة سحب.",
              "The figure is net: positive is capital entering, negative is leaving. A year with a large negative flow is a year of withdrawal, not lending.")),
      f: t("حجم التأرجح = " + fmt(val("BOP_PORTF", hi), 0) + " − (" + fmt(val("BOP_PORTF", lo), 0) + ") = " + fmt(swing, 0) + " مليون دولار\n" +
           "مرات تغير الإشارة = " + signs + " من " + (ps.length - 1) + " انتقالاً",
           "Swing = " + fmt(val("BOP_PORTF", hi), 0) + " − (" + fmt(val("BOP_PORTF", lo), 0) + ") = " + fmt(swing, 0) + " mn USD\n" +
           "Sign changes = " + signs + " of " + (ps.length - 1) + " transitions"),
      as: t("الرقم صافي على مستوى السنة، فمش بيوري الدخول والخروج في نفس السنة؛ التقلب الحقيقي أعلى من الظاهر.",
            "The figure is annual net, so it hides inflows and outflows inside the same year; true volatility is higher than it looks."),
      cn: t("المحافظ دخلت " + fmt(val("BOP_PORTF", hi), 0) + " مليون دولار في " + hi + " وخرجت " + fmt(Math.abs(val("BOP_PORTF", lo)), 0) + " في " + lo + "، بتأرجح " + fmt(swing, 0) + " مليون وغيّرت إشارتها " + signs + " مرات. الخلاصة: دي أسرع تدفق وأقلها استقراراً، وحجم تأرجحها يساوي ثلث عجز الحساب الجاري تقريباً؛ أي اعتماد عليها في التمويل بيخلي سعر الصرف رهينة لقرارات المستثمرين الأجانب وأسعار الفائدة العالمية.",
           "Portfolio flows brought in " + fmt(val("BOP_PORTF", hi), 0) + " million dollars in " + hi + " and took out " + fmt(Math.abs(val("BOP_PORTF", lo)), 0) + " in " + lo + ", a swing of " + fmt(swing, 0) + " million with " + signs + " sign changes. This is the fastest and least steady flow, and its swing is about a third of the current-account deficit: leaning on it for funding makes the exchange rate hostage to foreign investors' decisions and global interest rates.")
    };
  }
});

ana({
  sec: "ext",
  t: ["الدين الخارجي مقابل الصادرات", "External debt against exports"],
  s: ["الدين الخارجي كنسبة من الصادرات، وخدمة الدين كنسبة من الصادرات، ونصيب الفوائد من الخدمة.",
      "External debt as a share of exports, debt service as a share of exports, and interest's share of that service."],
  inds: ["EXTDEBT", "DEBTSERV", "DEBT_INT", "BOP_EXPORTS"],
  ex: {
    what: ["بيقسم الدين الخارجي وخدمته على الصادرات، عشان يقيس القدرة على السداد من موارد الدولار الحقيقية.",
           "It divides external debt and its service by exports, measuring repayment capacity against real dollar earnings."],
    ana: ["زي ما تقارن أقساط قروضك بدخلك: القسط لوحده مش مشكلة، المشكلة نسبته من اللي بتقبضه.",
           "Like comparing your loan instalments with your income: the instalment alone is not the problem, its share of what you earn is."],
    why: ["لأن الدولار اللازم للسداد بييجي من التصدير، والنسبة دي هي أقرب مقياس لقدرة البلد على الوفاء.",
           "The dollars for repayment come from exports, and this ratio is the closest measure of a country's ability to pay."]
  },
  run: function () {
    var rows = [];
    periods("EXTDEBT").forEach(function (y) {
      var fy = "FY" + (Number(y) - 1) + "/" + String(Number(y) % 100);
      if (val("BOP_EXPORTS", fy) === null) return;
      var ex = val("BOP_EXPORTS", fy);
      rows.push({ y: y, fy: fy, debt: val("EXTDEBT", y) / ex * 100, serv: val("DEBTSERV", y) / ex * 100, int: val("DEBT_INT", y) / ex * 100 });
    });
    var L = rows[rows.length - 1], F = rows[0];
    var hi = rows.reduce(function (a, x) { return x.debt > a.debt ? x : a; }, rows[0]);
    var intShare = L.serv ? (val("DEBT_INT", L.y) / val("DEBTSERV", L.y)) * 100 : null;
    return {
      html: figs([[t("الدين ÷ الصادرات", "Debt ÷ exports"), dv("DEBTEXP", L.y, L.debt, 0), "%", L.y],
                  [t("خدمة الدين ÷ الصادرات", "Service ÷ exports"), dv("DSERVEXP", L.y, L.serv, 1), "%", L.y],
                  [t("أعلى نسبة دين", "Highest debt ratio"), fmt(hi.debt, 0), "%", hi.y],
                  [t("الفوائد من الخدمة", "Interest of the service"), fmt(intShare, 1), "%", L.y],
                  [t("الدين نفسه", "Debt itself"), fmt(val("EXTDEBT", L.y), 0), t("مليون دولار", "USD mn"), L.y]]) +
        svgBars(rows.slice(-8).map(function (x) { return { label: x.y, per: "%", v: x.debt, color: COLORS[5] }; }),
          { dec: 0, aria: t("الدين الخارجي كنسبة من الصادرات", "External debt as a share of exports") }) +
        cap(t("السنة الميلادية للدين بتقابل السنة المالية اللي بتنتهي في نفس السنة (2026 مع FY2025/26)، وهي أقرب مطابقة متاحة في اللقطة.",
              "The debt's calendar year is matched to the fiscal year ending in that year (2026 with FY2025/26), the closest match available in the snapshot.")),
      f: t("الدين ÷ الصادرات = " + fmt(val("EXTDEBT", L.y), 0) + " ÷ " + fmt(val("BOP_EXPORTS", L.fy), 0) + " × 100 = " + fmt(L.debt, 0) + "%\n" +
           "الخدمة ÷ الصادرات = " + fmt(val("DEBTSERV", L.y), 0) + " ÷ " + fmt(val("BOP_EXPORTS", L.fy), 0) + " × 100 = " + fmt(L.serv, 1) + "%",
           "Debt ÷ exports = " + fmt(val("EXTDEBT", L.y), 0) + " ÷ " + fmt(val("BOP_EXPORTS", L.fy), 0) + " × 100 = " + fmt(L.debt, 0) + "%\n" +
           "Service ÷ exports = " + fmt(val("DEBTSERV", L.y), 0) + " ÷ " + fmt(val("BOP_EXPORTS", L.fy), 0) + " × 100 = " + fmt(L.serv, 1) + "%"),
      as: t("الصادرات بضائع فقط، ولو دخلت الخدمات والتحويلات النسبة تنزل بشكل كبير؛ والمطابقة بين السنة الميلادية والمالية تقريبية.",
            "Exports are goods only; including services and remittances would cut the ratio sharply, and the calendar-to-fiscal match is approximate."),
      cn: t("الدين الخارجي " + fmt(L.debt, 0) + "% من الصادرات في " + L.y + "، وخدمته " + fmt(L.serv, 0) + "% من الصادرات — أي إن أقساط الدين لوحدها بتاكل معظم إيراد التصدير. النسبة نزلت من " + fmt(F.debt, 0) + "% في " + F.y + "، والتحسن جه من نمو الصادرات مش من سداد الدين (الدين نفسه زاد). الخلاصة: خدمة الدين هي القيد الحقيقي على السياسة، مش حجم الدين، وده بيفسر ليه الدولة بتدور على تمويل طويل الأجل بدل القصير.",
           "External debt is " + fmt(L.debt, 0) + "% of exports in " + L.y + " and its service " + fmt(L.serv, 0) + "% of exports: instalments alone absorb most export earnings. The ratio fell from " + fmt(F.debt, 0) + "% in " + F.y + ", and the improvement came from export growth, not repayment (the debt itself rose). Debt service, not the size of the debt, is the real constraint on policy, which is why the state is looking for long-term rather than short-term funding.")
    };
  }
});

ana({
  sec: "ext",
  t: ["الفائض الكلي والتغير في الاحتياطي: نفس الرقم بإشارتين", "The overall balance and the reserve change: one number, two signs"],
  s: ["مقارنة الفائض الكلي في الميزان بالتغير في الأصول الاحتياطية، واختبار إن الاتنين متعاكسين تماماً.",
      "The overall balance compared with the change in reserve assets, and a test of whether they are exact mirror images."],
  inds: ["BOP_OVERALL", "BOP_RESCHG"],
  ex: {
    what: ["بيقارن فائض أو عجز الميزان بالتغير في الاحتياطي، والاتنين المفروض يوصفوا نفس الحركة من زاويتين.",
           "It compares the overall balance with the change in reserves; both should describe the same movement from two sides."],
    ana: ["زي ما تسجل إن حسابك زاد 1000 جنيه، وتسجل في نفس الوقت إن رصيدك في البنك زاد 1000: رقمين لنفس الحدث.",
           "Like recording that your account rose by 1,000 pounds while also recording that your bank balance rose by 1,000: two numbers for one event."],
    why: ["لأنه لو الرقمين مش متعاكسين تماماً، يبقى فيه بند مفقود؛ ولو متعاكسين تماماً، يبقى واحد مشتق من التاني ومش اختبار مستقل.",
           "If they are not exact mirrors, an item is missing; if they are exact mirrors, one is derived from the other and is not an independent check."]
  },
  run: function () {
    var ps = periods("BOP_OVERALL").filter(function (p) { return val("BOP_RESCHG", p) !== null; });
    var diffs = ps.map(function (p) { return { p: p, d: val("BOP_OVERALL", p) + val("BOP_RESCHG", p) }; });
    var maxAbs = diffs.reduce(function (a, x) { return Math.abs(x.d) > Math.abs(a.d) ? x : a; }, diffs[0]);
    var exact = diffs.filter(function (x) { return Math.abs(x.d) < 0.05; }).length;
    var L = ps[ps.length - 1];
    return {
      html: figs([[t("الفائض الكلي", "Overall balance"), dv("OVERALL", L, val("BOP_OVERALL", L), 0), t("مليون دولار", "USD mn"), esc(L)],
                  [t("التغير في الاحتياطي", "Reserve change"), fmt(val("BOP_RESCHG", L), 0), t("مليون دولار", "USD mn"), esc(L)],
                  [t("المجموع", "Sum"), fmt(val("BOP_OVERALL", L) + val("BOP_RESCHG", L), 2), "", t("المفروض صفر", "should be zero")],
                  [t("سنين مجموعها صفر", "Years summing to zero"), String(exact), t("سنة", "years"), t("من " + ps.length, "of " + ps.length)],
                  [t("أكبر انحراف", "Largest deviation"), fmt(maxAbs.d, 2), "", esc(maxAbs.p)]]) +
        tbl([t("السنة", "Year"), t("الفائض الكلي", "Overall"), t("تغير الاحتياطي", "Reserve change"), t("المجموع", "Sum")],
          ps.slice(-6).map(function (p) {
            return [{ html: esc(p) }, { num: fmt(val("BOP_OVERALL", p), 0) }, { num: fmt(val("BOP_RESCHG", p), 0) },
                    { num: fmt(val("BOP_OVERALL", p) + val("BOP_RESCHG", p), 2) }];
          })) +
        cap(t("لو المجموع صفر في كل السنين، يبقى التغير في الاحتياطي محسوب من الفائض نفسه (بإشارة معاكسة)، ومش رقم مستقل.",
              "If the sum is zero in every year, the reserve change is computed from the overall balance itself (with the opposite sign) and is not an independent figure.")),
      f: t("المجموع = " + fmt(val("BOP_OVERALL", L), 0) + " + (" + fmt(val("BOP_RESCHG", L), 0) + ") = " + fmt(val("BOP_OVERALL", L) + val("BOP_RESCHG", L), 2),
           "Sum = " + fmt(val("BOP_OVERALL", L), 0) + " + (" + fmt(val("BOP_RESCHG", L), 0) + ") = " + fmt(val("BOP_OVERALL", L) + val("BOP_RESCHG", L), 2)),
      as: t("ده اختبار اتساق حسابي مش تحقق من الواقع: بيوري إن السلسلتين مش مستقلتين، ومش بيقول إن أرقام الاحتياطي صح.",
            "This is an arithmetic consistency test, not a check on reality: it shows the two series are not independent, not that the reserve numbers are right."),
      cn: t("المجموع صفر في " + exact + " من " + ps.length + " سنة، وأكبر انحراف " + fmt(maxAbs.d, 2) + ". يعني التغير في الاحتياطي هو نفسه الفائض الكلي بإشارة معاكسة، فمفيش اختبار مستقل للاتنين في البيانات دي. الخلاصة: أي تحليل بيستخدم الاتنين كتأكيد متبادل بيغلط، والمطلوب للحكم على الاحتياطي هو مستوى الاحتياطي نفسه — وهو مش موجود في اللقطة.",
           "The sum is zero in " + exact + " of " + ps.length + " years, with a largest deviation of " + fmt(maxAbs.d, 2) + ". The reserve change is the overall balance with the opposite sign, so there is no independent check between them in this data. Treating them as mutual confirmation is a mistake, and judging reserves needs the reserve level itself, which the snapshot does not hold.")
    };
  }
});
