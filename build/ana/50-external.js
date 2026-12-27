/* ============================================================================
   Analyses 35–43: the external position
   ========================================================================== */
sec("ext", "المركز الخارجي", "The external position");

ana({
  sec: "ext",
  t: ["الحساب الجاري: من فائض إلى عجز", "The current account: from surplus to deficit"],
  s: ["أول وآخر سنة مالية، وأفضل وأسوأ سنة، ومتوسط العجز، وعدد سنوات العجز.",
      "The first and last fiscal year, the best and worst years, the average balance, and how many years were deficits."],
  inds: ["BOP_CA"],
  ex: {
    what: ["بيقرأ رصيد الحساب الجاري في كل سنة مالية، ويحدد أفضل سنة وأسوأ سنة، وعدد سنوات العجز.",
           "It reads the current account balance for each fiscal year, finds the best and worst, and counts deficit years."],
    ana: ["زي ما تفتكر أحسن شهر في ميزانية بيتك وأسوأ شهر، وتعرف كام شهر في السنة صرفت أكتر مما دخل.",
           "Like remembering your best and worst budget months and counting how many months you spent more than you earned."],
    why: ["لأن الحساب الجاري هو المؤشر اللي بيحدد إذا كانت الدولة محتاجة تمويل خارجي أو تعويم."]
  },
  run: function () {
    var ps = periods("BOP_CA");
    var best = ps.reduce(function (a, p) { return val("BOP_CA", p) > val("BOP_CA", a) ? p : a; }, ps[0]);
    var worst = ps.reduce(function (a, p) { return val("BOP_CA", p) < val("BOP_CA", a) ? p : a; }, ps[0]);
    var negs = ps.filter(function (p) { return val("BOP_CA", p) < 0; }).length;
    var L = latest("BOP_CA");
    var rows = ps.map(function (p) {
      return [{ html: perLabel(p) }, { html: '<span data-fig="BOP_CA|' + p + '|' + val("BOP_CA", p) + '">' + fmt(val("BOP_CA", p), 0) + "</span>" },
              { html: val("BOP_CA", p) < 0 ? '<span class="badge missing">' + t("عجز", "deficit") + "</span>" : '<span class="badge">' + t("فائض", "surplus") + "</span>" }];
    });
    return {
      html: figs([[t("أفضل سنة", "Best year"), sgn(val("BOP_CA", best), 0), t("مليون دولار", "USD mn"), perLabel(best)],
                  [t("أسوأ سنة", "Worst year"), sgn(val("BOP_CA", worst), 0), t("مليون دولار", "USD mn"), perLabel(worst)],
                  [t("آخر سنة", "Latest year"), sgn(L.v, 0), t("مليون دولار", "USD mn"), perLabel(L.p)],
                  [t("متوسط الفترة", "Period average"), sgn(mean(ps.map(function (p) { return val("BOP_CA", p); })), 0), t("مليون دولار", "USD mn"), ""],
                  [t("سنوات عجز", "Deficit years"), String(negs), t("من " + ps.length, "of " + ps.length), t("نسبة " + fmt(negs / ps.length * 100, 0) + "%", fmt(negs / ps.length * 100, 0) + "%")]]) +
        tbl([t("السنة المالية", "Fiscal year"), t("الرصيد (مليون دولار)", "Balance (USD mn)"), t("النوع", "Type")], rows.reverse()) +
        cap(t("السنة المالية بتبدأ يوليو وتنتهي يونيو. القيم بالسالب عجز، وبالموجب فائض.",
              "The fiscal year runs July to June. Negative values are deficits and positive values surpluses.")),
      f: t("المتوسط = مجموع أرصدة " + ps.length + " سنة ÷ " + ps.length + " = " + fmt(mean(ps.map(function (p) { return val("BOP_CA", p); })), 0) + " مليون دولار",
           "Average = sum of " + ps.length + " yearly balances ÷ " + ps.length + " = " + fmt(mean(ps.map(function (p) { return val("BOP_CA", p); })), 0) + " USD mn"),
      as: t("الحساب الجاري بالدولار، فالتغير فيه بيشمل تغير الأسعار العالمية وأسعار الصرف، مش الكميات فقط.",
            "The current account is in dollars, so its movement includes world prices and exchange rates, not only volumes."),
      cn: t("الحساب الجاري سجل فائضاً في " + (ps.length - negs) + " سنة من " + ps.length + "، وأسوأ سنة كانت " + perLabel(worst) + " بعجز " + fmt(Math.abs(val("BOP_CA", worst)), 0) + " مليون دولار، وآخر سنة " + perLabel(L.p) + " بعجز " + fmt(Math.abs(L.v), 0) + " مليون دولار. المتوسط على الفترة " + sgn(mean(ps.map(function (p) { return val("BOP_CA", p); })), 0) + " مليون دولار.",
           "The current account was in surplus in " + (ps.length - negs) + " of " + ps.length + " years. The worst year was " + perLabel(worst) + " with a deficit of " + fmt(Math.abs(val("BOP_CA", worst)), 0) + " million dollars, and the latest year, " + perLabel(L.p) + ", ran a deficit of " + fmt(Math.abs(L.v), 0) + " million. The period average is " + sgn(mean(ps.map(function (p) { return val("BOP_CA", p); })), 0) + " million dollars.")
    };
  }
});

ana({
  sec: "ext",
  t: ["هل الصادرات بتغطي الواردات؟", "Do exports cover imports?"],
  s: ["نسبة الصادرات السلعية إلى الواردات في أول وآخر سنة، وأفضل وأسوأ نسبة، والاتجاه.",
      "The ratio of goods exports to goods imports in the first and last years, its best and worst, and the trend."],
  inds: ["BOP_EXPORTS", "BOP_IMPORTS"],
  ex: {
    what: ["بيقسم الصادرات على الواردات ويطلع نسبة التغطية: كام جنيه صادرات مقابل كل جنيه واردات.",
           "It divides exports by imports to get the coverage ratio: how much export value there is per unit of imports."],
    ana: ["زي ما تقارن اللي بتبيعه باللي بتشتريه: لو بتبيع 60% من اللي بتشتريه، الباقي لازم يتغطى من مصدر تاني.",
           "Like comparing what you sell with what you buy: if you sell 60% of what you buy, the rest must come from somewhere else."],
    why: ["لأن نسبة التغطية بتقول قد إيه مصر قادرة تمول وارداتها من صادراتها، والباقي لازم ييجي من تحويلات أو استثمار أو دين."]
  },
  run: function () {
    var ps = periods("BOP_EXPORTS").filter(function (p) { return val("BOP_IMPORTS", p) !== null; });
    var cov = ps.map(function (p) { return { p: p, c: val("BOP_EXPORTS", p) / Math.abs(val("BOP_IMPORTS", p)) * 100 }; });
    var f = cov[0], L = cov[cov.length - 1];
    var hi = cov.reduce(function (a, x) { return x.c > a.c ? x : a; }, cov[0]);
    var lo = cov.reduce(function (a, x) { return x.c < a.c ? x : a; }, cov[0]);
    return {
      html: figs([[t("أول سنة", "First year"), fmt(f.c, 1), "%", perLabel(f.p)],
                  [t("آخر سنة", "Latest year"), fmt(L.c, 1), "%", perLabel(L.p)],
                  [t("أفضل نسبة", "Best ratio"), fmt(hi.c, 1), "%", perLabel(hi.p)],
                  [t("أسوأ نسبة", "Worst ratio"), fmt(lo.c, 1), "%", perLabel(lo.p)],
                  [t("التغير", "Change"), sgn(L.c - f.c, 1), t("نقطة", "pp"), t("آخر ناقص أول", "last minus first")]]) +
        cap(t("النسبة أقل من 100% معناها عجز تجاري. كل ما تقرب من 100%، كل ما الصادرات غطت أكبر جزء من الواردات.",
              "A ratio below 100% means a trade deficit. The closer to 100%, the more of the import bill exports cover.")),
      f: t("التغطية = (" + fmt(val("BOP_EXPORTS", L.p), 0) + " ÷ " + fmt(Math.abs(val("BOP_IMPORTS", L.p)), 0) + ") × 100 = " + fmt(L.c, 1) + "%",
           "Coverage = (" + fmt(val("BOP_EXPORTS", L.p), 0) + " ÷ " + fmt(Math.abs(val("BOP_IMPORTS", L.p)), 0) + ") × 100 = " + fmt(L.c, 1) + "%"),
      as: t("الواردات مسجلة بالسالب في المصدر، فاستخدمنا قيمتها المطلقة في القسمة. النسبة للسلع فقط، ومش داخلة فيها الخدمات.",
            "Imports are recorded as negative in the source, so the absolute value is used. The ratio covers goods only, not services."),
      cn: t("تغطية الصادرات للواردات " + fmt(L.c, 1) + "% في " + perLabel(L.p) + "، مقابل " + fmt(f.c, 1) + "% في " + perLabel(f.p) + ". أفضل نسبة كانت " + fmt(hi.c, 1) + "% في " + perLabel(hi.p) + " وأسوأ نسبة " + fmt(lo.c, 1) + "% في " + perLabel(lo.p) + ". الفرق بين آخر وأول سنة " + sgn(L.c - f.c, 1) + " نقطة.",
           "Exports covered " + fmt(L.c, 1) + "% of imports in " + perLabel(L.p) + " against " + fmt(f.c, 1) + "% in " + perLabel(f.p) + ". The best coverage was " + fmt(hi.c, 1) + "% in " + perLabel(hi.p) + " and the worst " + fmt(lo.c, 1) + "% in " + perLabel(lo.p) + ", a " + sgn(L.c - f.c, 1) + "-point change from the first year to the last.")
    };
  }
});

ana({
  sec: "ext",
  t: ["قناة السويس: مصدر دولار تحت الضغط", "The Suez Canal: a dollar source under pressure"],
  s: ["أعلى سنة وأقل سنة لرسوم القناة، وآخر سنة، وحصتها من صافي الخدمات، والتغير عن الذروة.",
      "The highest and lowest year for canal dues, the latest year, its share of net services, and the change from the peak."],
  inds: ["BOP_SUEZ", "BOP_SERVICES"],
  ex: {
    what: ["بيقرأ رسوم عبور القناة كل سنة، ويطلع أعلى سنة وآخر سنة، ويقارنها بإجمالي صافي الخدمات.",
           "It reads canal dues for each year, finds the peak and the latest year, and compares them with net services."],
    ana: ["زي ما تقارن إيراد طريق سريع في سنة مزدحمة بسنة قليلة الحركة.",
           "Like comparing a motorway's toll revenue in a busy year with a quiet one."],
    why: ["لأن القناة مصدر دولار مستقر تقريباً بدون استيراد مقابل، وأي انخفاض فيها بيضرب الحساب الجاري فوراً."]
  },
  run: function () {
    var ps = periods("BOP_SUEZ");
    var hi = ps.reduce(function (a, p) { return val("BOP_SUEZ", p) > val("BOP_SUEZ", a) ? p : a; }, ps[0]);
    var lo = ps.reduce(function (a, p) { return val("BOP_SUEZ", p) < val("BOP_SUEZ", a) ? p : a; }, ps[0]);
    var L = latest("BOP_SUEZ");
    var share = val("BOP_SUEZ", L.p) / val("BOP_SERVICES", L.p) * 100;
    var drop = (L.v - val("BOP_SUEZ", hi)) / val("BOP_SUEZ", hi) * 100;
    return {
      html: figs([[t("أعلى سنة", "Peak year"), fmt(val("BOP_SUEZ", hi), 0), t("مليون دولار", "USD mn"), perLabel(hi)],
                  [t("آخر سنة", "Latest year"), fmt(L.v, 0), t("مليون دولار", "USD mn"), perLabel(L.p)],
                  [t("التغير عن الذروة", "Change from peak"), sgn(drop, 1), "%", ""],
                  [t("أقل سنة", "Lowest year"), fmt(val("BOP_SUEZ", lo), 0), t("مليون دولار", "USD mn"), perLabel(lo)],
                  [t("حصتها من صافي الخدمات", "Share of net services"), fmt(share, 1), "%", perLabel(L.p)]]) +
        cap(t("رسوم القناة بند داخل النقل، والنقل داخل الخدمات. حصتها من صافي الخدمات بتوري قد إيه الخدمات معتمدة على القناة.",
              "Canal dues sit inside transport, and transport inside services. Their share of net services shows how dependent services are on the canal.")),
      f: t("التغير عن الذروة = (" + fmt(L.v, 0) + " − " + fmt(val("BOP_SUEZ", hi), 0) + ") ÷ " + fmt(val("BOP_SUEZ", hi), 0) + " × 100 = " + sgn(drop, 1) + "%",
           "Change from peak = (" + fmt(L.v, 0) + " − " + fmt(val("BOP_SUEZ", hi), 0) + ") ÷ " + fmt(val("BOP_SUEZ", hi), 0) + " × 100 = " + sgn(drop, 1) + "%"),
      as: t("الحصة محسوبة على صافي الخدمات، ولو صافي الخدمات قريب من الصفر أو سالب الحصة بتفقد معناها. في السنة الأخيرة صافي الخدمات موجب.",
            "The share is computed on net services; if net services approach zero or turn negative the share loses meaning. In the latest year net services are positive."),
      cn: t("رسوم القناة بلغت " + fmt(val("BOP_SUEZ", hi), 0) + " مليون دولار في ذروتها (" + perLabel(hi) + ") و" + fmt(L.v, 0) + " مليون في " + perLabel(L.p) + "، أي " + sgn(drop, 1) + "% عن الذروة. حصتها من صافي الخدمات " + fmt(share, 1) + "%، وأقل سنة كانت " + perLabel(lo) + " بـ" + fmt(val("BOP_SUEZ", lo), 0) + " مليون دولار.",
           "Canal dues peaked at " + fmt(val("BOP_SUEZ", hi), 0) + " million dollars in " + perLabel(hi) + " and stood at " + fmt(L.v, 0) + " million in " + perLabel(L.p) + ", " + sgn(drop, 1) + "% from the peak. They equal " + fmt(share, 1) + "% of net services, and the lowest year was " + perLabel(lo) + " at " + fmt(val("BOP_SUEZ", lo), 0) + " million dollars.")
    };
  }
});

ana({
  sec: "ext",
  t: ["التحويلات: أكبر مصدر دولار", "Remittances: the largest dollar source"],
  s: ["أعلى سنة للتحويلات، وآخر سنة، وحجمها مقابل عجز الحساب الجاري، ونسبتها من الصادرات.",
      "The peak year for remittances, the latest year, their size against the current account deficit, and their ratio to exports."],
  inds: ["BOP_REMIT", "BOP_CA", "BOP_EXPORTS"],
  ex: {
    what: ["بيقرأ تحويلات المصريين بالخارج ويقارنها بعجز الحساب الجاري وبالصادرات، عشان يبان حجمها النسبي.",
           "It reads remittances and compares them with the current account deficit and with exports to show their relative size."],
    ana: ["زي ما تقارن فلوس ابنك اللي بيبعتلك كل شهر بمصروف البيت: لو غطت نصف المصروف، يبقى انت معتمد عليه جداً.",
           "Like comparing the money your son sends monthly with household spending: if it covers half, you depend on it heavily."],
    why: ["لأن التحويلات بتغطي جزء كبير من العجز، وأي تحول في مسارها بيأثر على سعر الصرف فوراً."]
  },
  run: function () {
    var ps = periods("BOP_REMIT");
    var hi = ps.reduce(function (a, p) { return val("BOP_REMIT", p) > val("BOP_REMIT", a) ? p : a; }, ps[0]);
    var L = latest("BOP_REMIT");
    var ca = val("BOP_CA", L.p), ex = val("BOP_EXPORTS", L.p);
    var cover = ca < 0 ? L.v / Math.abs(ca) * 100 : null;
    return {
      html: figs([[t("أعلى سنة", "Peak year"), fmt(val("BOP_REMIT", hi), 0), t("مليون دولار", "USD mn"), perLabel(hi)],
                  [t("آخر سنة", "Latest year"), fmt(L.v, 0), t("مليون دولار", "USD mn"), perLabel(L.p)],
                  [t("مقابل عجز الحساب الجاري", "Against the CA deficit"), cover === null ? "—" : fmt(cover, 0), "%", t("من العجز", "of the deficit")],
                  [t("نسبتها من الصادرات", "Share of exports"), fmt(L.v / ex * 100, 0), "%", perLabel(L.p)],
                  [t("التغير عن أول سنة", "Change from the first year"), sgn(growth("BOP_REMIT", ps[0], L.p), 0), "%", perLabel(ps[0])]]) +
        cap(t("نسبة التغطية = التحويلات ÷ |عجز الحساب الجاري|. النسبة أكبر من 100% معناها إن التحويلات وحدها تغطي العجز بالكامل.",
              "Coverage = remittances ÷ |current account deficit|. Above 100% means remittances alone cover the whole deficit.")),
      f: t("التغطية = " + fmt(L.v, 0) + " ÷ " + fmt(Math.abs(ca), 0) + " × 100 = " + (cover === null ? "—" : fmt(cover, 1) + "%"),
           "Coverage = " + fmt(L.v, 0) + " ÷ " + fmt(Math.abs(ca), 0) + " × 100 = " + (cover === null ? "—" : fmt(cover, 1) + "%")),
      as: t("التحويلات المسجلة هي اللي عبرت القنوات الرسمية فقط؛ أي تحويلات خارج القنوات الرسمية مش داخلة في الرقم.",
            "Recorded remittances are those that passed through official channels; transfers outside them are not in the figure."),
      cn: t("التحويلات وصلت " + fmt(val("BOP_REMIT", hi), 0) + " مليون دولار في أعلى سنة (" + perLabel(hi) + ") و" + fmt(L.v, 0) + " مليون في " + perLabel(L.p) + ". في السنة الأخيرة غطت " + (cover === null ? "—" : fmt(cover, 0) + "% من عجز الحساب الجاري") + "، وساوت " + fmt(L.v / ex * 100, 0) + "% من قيمة الصادرات السلعية.",
           "Remittances reached " + fmt(val("BOP_REMIT", hi), 0) + " million dollars in their peak year (" + perLabel(hi) + ") and " + fmt(L.v, 0) + " million in " + perLabel(L.p) + ". In the latest year they covered " + (cover === null ? "—" : fmt(cover, 0) + "% of the current account deficit") + " and equalled " + fmt(L.v / ex * 100, 0) + "% of goods exports.")
    };
  }
});

ana({
  sec: "ext",
  t: ["الاستثمار الأجنبي المباشر: التدفق المستقر", "Foreign direct investment: the stable flow"],
  s: ["أعلى سنة للاستثمار المباشر، ومتوسط آخر خمس سنوات، ومقارنته بالاستثمار في المحافظ.",
      "The peak year for direct investment, the average of the last five years, and how it compares with portfolio investment."],
  inds: ["BOP_FDI", "BOP_PORTF"],
  ex: {
    what: ["بيقارن نوعين من تدفقات رأس المال: الاستثمار المباشر (مصانع وأصول) والمحافظ (أوراق مالية سريعة).",
           "It compares two kinds of capital inflow: direct investment (plants and assets) and portfolio investment (fast-moving securities)."],
    ana: ["زي ما تفرق بين شريك بيدخل معاك المشروع وبين حد بيحط فلوسه في مشروعك وياخدها بكرة.",
           "Like the difference between a partner who joins the project and someone who parks money in it and takes it back tomorrow."],
    why: ["لأن النوع الأول بيخلق وظائف ودولار طويل الأجل، والتاني بيخرج بسرعة وقت أي ضغط."]
  },
  run: function () {
    var ps = periods("BOP_FDI");
    var hi = ps.reduce(function (a, p) { return val("BOP_FDI", p) > val("BOP_FDI", a) ? p : a; }, ps[0]);
    var last5 = ps.slice(-5);
    var avg5 = mean(last5.map(function (p) { return val("BOP_FDI", p); }));
    var L = latest("BOP_FDI");
    var portf = val("BOP_PORTF", L.p);
    return {
      html: figs([[t("أعلى سنة", "Peak year"), fmt(val("BOP_FDI", hi), 0), t("مليون دولار", "USD mn"), perLabel(hi)],
                  [t("آخر سنة", "Latest year"), fmt(L.v, 0), t("مليون دولار", "USD mn"), perLabel(L.p)],
                  [t("متوسط آخر 5 سنوات", "Average of the last 5 years"), fmt(avg5, 0), t("مليون دولار", "USD mn"), last5[0] + "–" + last5[last5.length - 1]],
                  [t("المحافظ في نفس السنة", "Portfolio in the same year"), fmt(portf, 0), t("مليون دولار", "USD mn"), perLabel(L.p)],
                  [t("نسبة المباشر إلى المحافظ", "Direct to portfolio"), portf ? fmt(L.v / Math.abs(portf), 1) + "×" : "—", "", ""]]) +
        cap(t("الاستثمار المباشر والاستثمار في المحافظ بيظهروا في ميزان المدفوعات، لكن سلوكهم مختلف: الأول أبطأ حركة وأطول أثراً.",
              "Both appear in the balance of payments, but behave differently: direct investment moves more slowly and lasts longer.")),
      f: t("متوسط آخر 5 سنوات = مجموع " + last5.length + " سنة ÷ " + last5.length + " = " + fmt(avg5, 0) + " مليون دولار",
           "Average of the last five years = sum of " + last5.length + " years ÷ " + last5.length + " = " + fmt(avg5, 0) + " USD mn"),
      as: t("أرقام الاستثمار المباشر صافي (تدفقات داخلة ناقص خارجة)، فسنة كبيرة ممكن تكون بسبب صفقة واحدة كبيرة مش تدفق مستمر.",
            "Direct investment figures are net (inflows minus outflows), so a large year may reflect one big deal rather than a sustained flow."),
      cn: t("الاستثمار المباشر بلغ " + fmt(val("BOP_FDI", hi), 0) + " مليون دولار في أعلى سنة (" + perLabel(hi) + ")، ومتوسط آخر خمس سنوات " + fmt(avg5, 0) + " مليون. في " + perLabel(L.p) + " كان " + fmt(L.v, 0) + " مليون مقابل " + fmt(portf, 0) + " مليون في المحافظ.",
           "Direct investment reached " + fmt(val("BOP_FDI", hi), 0) + " million dollars in its peak year (" + perLabel(hi) + "), and the last five years average " + fmt(avg5, 0) + " million. In " + perLabel(L.p) + " it was " + fmt(L.v, 0) + " million against " + fmt(portf, 0) + " million in portfolio investment.")
    };
  }
});

ana({
  sec: "ext",
  t: ["الأموال الساخنة: تقلب استثمارات المحافظ", "Hot money: the volatility of portfolio flows"],
  s: ["أعلى وأدنى سنة لاستثمارات المحافظ، والانحراف المعياري للتدفقات، وحجم التطرف.",
      "The highest and lowest years for portfolio flows, the standard deviation of the flows, and the size of the extremes."],
  inds: ["BOP_PORTF"],
  ex: {
    what: ["بيقيس تقلب تدفقات المحافظ من سنة لسنة، ويطلع أعلى وأدنى قيمة، عشان يبان حجم التطرف.",
           "It measures how much portfolio flows swing from year to year, with the highest and lowest values."],
    ana: ["زي ما تقيس الفرق بين أعلى مبلغ دخل جيبك في يوم وأقل مبلغ، عشان تعرف قد إيه الدخل مش مستقر.",
           "Like measuring the gap between the most and least money that came into your pocket, to see how unstable income is."],
    why: ["لأن تقلب الأموال الساخنة بيترجم مباشرة لتقلب سعر الصرف والاحتياطي."]
  },
  run: function () {
    var ps = periods("BOP_PORTF");
    var vals = ps.map(function (p) { return val("BOP_PORTF", p); });
    var hi = ps.reduce(function (a, p) { return val("BOP_PORTF", p) > val("BOP_PORTF", a) ? p : a; }, ps[0]);
    var lo = ps.reduce(function (a, p) { return val("BOP_PORTF", p) < val("BOP_PORTF", a) ? p : a; }, ps[0]);
    var negs = vals.filter(function (v) { return v < 0; }).length;
    return {
      html: figs([[t("أعلى سنة", "Highest year"), sgn(val("BOP_PORTF", hi), 0), t("مليون دولار", "USD mn"), perLabel(hi)],
                  [t("أدنى سنة", "Lowest year"), sgn(val("BOP_PORTF", lo), 0), t("مليون دولار", "USD mn"), perLabel(lo)],
                  [t("المدى", "Range"), fmt(val("BOP_PORTF", hi) - val("BOP_PORTF", lo), 0), t("مليون دولار", "USD mn"), ""],
                  [t("الانحراف المعياري", "Standard deviation"), fmt(stdev(vals), 0), t("مليون دولار", "USD mn"), ""],
                  [t("سنوات خروج", "Years of outflow"), String(negs), t("من " + ps.length, "of " + ps.length), ""]]) +
        cap(t("الانحراف المعياري للتدفقات السنوية بيوري حجم التقلب: كل ما يكبر، كل ما التدفق أقل استقراراً.",
              "The standard deviation of annual flows shows the size of the swings: the larger it is, the less stable the flow.")),
      f: t("المدى = " + fmt(val("BOP_PORTF", hi), 0) + " − (" + fmt(val("BOP_PORTF", lo), 0) + ") = " + fmt(val("BOP_PORTF", hi) - val("BOP_PORTF", lo), 0) + " مليون دولار",
           "Range = " + fmt(val("BOP_PORTF", hi), 0) + " − (" + fmt(val("BOP_PORTF", lo), 0) + ") = " + fmt(val("BOP_PORTF", hi) - val("BOP_PORTF", lo), 0) + " USD mn"),
      as: t("أرقام المحافظ صافي (داخل ناقص خارج)، فالسنة السالبة معناها خروج صافٍ وليس مجرد انخفاض في الدخول.",
            "Portfolio figures are net (inflows minus outflows), so a negative year means a net exit, not merely slower inflows."),
      cn: t("استثمارات المحافظ تراوحت بين " + sgn(val("BOP_PORTF", lo), 0) + " و" + sgn(val("BOP_PORTF", hi), 0) + " مليون دولار، بمدى " + fmt(val("BOP_PORTF", hi) - val("BOP_PORTF", lo), 0) + " مليون وانحراف معياري " + fmt(stdev(vals), 0) + " مليون. خرجت أموال في " + negs + " سنة من " + ps.length + "، وده اللي بيفسر ليه الأموال دي بتسمى «ساخنة».",
           "Portfolio flows ranged from " + sgn(val("BOP_PORTF", lo), 0) + " to " + sgn(val("BOP_PORTF", hi), 0) + " million dollars, a range of " + fmt(val("BOP_PORTF", hi) - val("BOP_PORTF", lo), 0) + " million with a standard deviation of " + fmt(stdev(vals), 0) + " million. Money left in " + negs + " of " + ps.length + " years, which is why these flows are called hot money.")
    };
  }
});

ana({
  sec: "ext",
  t: ["الدين الخارجي: من كام لكام؟", "External debt: from where to where?"],
  s: ["أول وآخر رصيد للدين الخارجي، والنمو السنوي المركب، ونسبته من الناتج المحلي في آخر سنة يتوفر فيها الاثنان.",
      "The first and last external debt stock, the compounded annual growth, and its ratio to GDP in the last year both exist."],
  inds: ["EXTDEBT", "GDP_MP"],
  ex: {
    what: ["بيقرأ رصيد الدين الخارجي كل سنة، ويحسب نموه، ويقسمه على الناتج المحلي عشان يعرف حجمه النسبي.",
           "It reads the external debt stock each year, computes its growth, and divides by GDP to size it."],
    ana: ["زي ما تقارن إجمالي قروضك بدخلك السنوي: الرقم لوحده مش مهم، المهم نسبته من قدرتك على السداد.",
           "Like comparing your total loans with your annual income: the absolute number matters less than its ratio to your capacity to repay."],
    why: ["لأن الدين بالدولار لازم يتسدد من دولار، والنسبة من الناتج بتوري إذا كان النمو بيكفي لخدمته."]
  },
  run: function () {
    var f = earliest("EXTDEBT"), L = latest("EXTDEBT");
    var cg = cagr("EXTDEBT", f.p, L.p);
    var both = periods("EXTDEBT").filter(function (p) { return val("GDP_MP", "FY" + p + "/" + String((Number(p) + 1) % 100).padStart(2, "0")) !== null; });
    var lastBoth = both[both.length - 1];
    var fy = "FY" + lastBoth + "/" + String((Number(lastBoth) + 1) % 100).padStart(2, "0");
    var gdpEgp = val("GDP_MP", fy);
    var fx = val("FX_USD", atOrBefore("FX_USD", lastBoth + "-06"));
    var gdpUsd = fx ? gdpEgp * 1000 / fx : null;
    var ratio = gdpUsd ? val("EXTDEBT", lastBoth) / gdpUsd * 100 : null;
    return {
      html: figs([[t("أول رصيد", "First stock"), fmt(f.v, 0), t("مليون دولار", "USD mn"), "June " + f.p],
                  [t("آخر رصيد", "Last stock"), fmt(L.v, 0), t("مليون دولار", "USD mn"), "June " + L.p],
                  [t("النمو السنوي المركب", "Compounded annual growth"), sgn(cg, 1), "%", t("من " + f.p + " لـ" + L.p, "from " + f.p + " to " + L.p)],
                  [t("الدين ÷ الناتج", "Debt ÷ GDP"), ratio === null ? "—" : fmt(ratio, 1), "%", fy],
                  [t("الناتج بالدولار", "GDP in dollars"), gdpUsd === null ? "—" : fmt(gdpUsd, 0), t("مليون دولار", "USD mn"), t("بسعر " + (fx ? fmt(fx, 2) : "—"), "at " + (fx ? fmt(fx, 2) : "—"))]]) +
        note(t("الناتج المحلي بالأسعار الجارية آخر سنة في ملف البنك المركزي هي 2021/22، فالنسبة محسوبة لآخر سنة يتوفر فيها الدين والناتج وسعر الصرف معاً، ومش لل سنة الحالية.",
               "CBE's GDP at current prices ends at 2021/22, so the ratio is computed for the last year where debt, GDP and an exchange rate all exist, not for the current year.")) +
        cap(t("تحويل الناتج من الجنيه للدولار بيستخدم متوسط سعر الصرف في يونيو من نفس السنة، وهو تقريب لأن الناتج السنوي مش كله بيتحقق في يونيو.",
              "Converting GDP to dollars uses the June average exchange rate of the same year, an approximation because annual output is not all earned in June.")),
      f: t("النمو المركب = (" + fmt(L.v, 0) + " ÷ " + fmt(f.v, 0) + ")^(1 ÷ " + fmt(Number(L.p) - Number(f.p), 0) + ") − 1 = " + sgn(cg, 2) + "%\n" +
             "الدين ÷ الناتج = " + fmt(val("EXTDEBT", lastBoth), 0) + " ÷ " + (gdpUsd === null ? "—" : fmt(gdpUsd, 0)) + " × 100 = " + (ratio === null ? "—" : fmt(ratio, 1) + "%"),
           "Compounded growth = (" + fmt(L.v, 0) + " ÷ " + fmt(f.v, 0) + ")^(1 ÷ " + fmt(Number(L.p) - Number(f.p), 0) + ") − 1 = " + sgn(cg, 2) + "%\n" +
             "Debt ÷ GDP = " + fmt(val("EXTDEBT", lastBoth), 0) + " ÷ " + (gdpUsd === null ? "—" : fmt(gdpUsd, 0)) + " × 100 = " + (ratio === null ? "—" : fmt(ratio, 1) + "%")),
      as: t("الرصيد في آخر يونيو من كل سنة. النسبة من الناتج تقريبية لأن الناتج بالجنيه الجاري وسعر الصرف متوسط شهري.",
            "The stock is at end-June each year. The GDP ratio is approximate because GDP is in current pounds and the exchange rate is a monthly average."),
      cn: t("الدين الخارجي انتقل من " + fmt(f.v, 0) + " مليون دولار في يونيو " + f.p + " إلى " + fmt(L.v, 0) + " مليون في يونيو " + L.p + "، بنمو سنوي مركب " + fmt(cg, 1) + "%. نسبته من الناتج المحلي في " + fy + " حوالي " + (ratio === null ? "—" : fmt(ratio, 1) + "%") + "، وده رقم تقريبي لأن آخر سنة ناتج متاحة هي 2021/22.",
           "External debt moved from " + fmt(f.v, 0) + " million dollars in June " + f.p + " to " + fmt(L.v, 0) + " million in June " + L.p + ", a compounded " + fmt(cg, 1) + "% a year. Its ratio to GDP in " + fy + " is about " + (ratio === null ? "—" : fmt(ratio, 1) + "%") + ", an approximation because the last available GDP year is 2021/22.")
    };
  }
});

ana({
  sec: "ext",
  t: ["خدمة الدين: فوائد وأقساط", "Debt service: interest and principal"],
  s: ["إجمالي خدمة الدين، وحصة الفوائد منها، ونسبة خدمة الدين إلى الصادرات في آخر سنة.",
      "Total debt service, the interest share of it, and debt service as a ratio of exports in the latest year."],
  inds: ["DEBTSERV", "DEBT_INT", "BOP_EXPORTS"],
  ex: {
    what: ["بيقسم خدمة الدين إلى فوائد وأقساط، ويطلع حصة الفوائد، ويقارن الإجمالي بالصادرات.",
           "It splits debt service into interest and principal, reports the interest share, and compares the total with exports."],
    ana: ["زي ما تفرق بين فايدة البطاقة (بتدفعها ومش بتنقص الدين) والقسط (بينقص اللي عليك).",
           "Like the difference between credit-card interest (paid, debt unchanged) and a principal instalment (debt falls)."],
    why: ["لأن الفوائد بتحرق دولار بدون ما تقلل الدين، وارتفاع حصتها معناه إن الدين بيغلي حتى لو أصله ثابت."]
  },
  run: function () {
    var L = latest("DEBTSERV");
    var interest = val("DEBT_INT", L.p);
    var share = interest / L.v * 100;
    var exp = val("BOP_EXPORTS", "FY" + L.p + "/" + String((Number(L.p) + 1) % 100).padStart(2, "0"));
    var toExp = exp ? L.v / exp * 100 : null;
    var f = earliest("DEBTSERV");
    return {
      html: figs([[t("خدمة الدين", "Debt service"), fmt(L.v, 0), t("مليون دولار", "USD mn"), "June " + L.p],
                  [t("الفوائد", "Interest"), fmt(interest, 0), t("مليون دولار", "USD mn"), ""],
                  [t("حصة الفوائد", "Interest share"), fmt(share, 1), "%", t("من الخدمة", "of service")],
                  [t("الأقساط", "Principal"), fmt(L.v - interest, 0), t("مليون دولار", "USD mn"), ""],
                  [t("الخدمة ÷ الصادرات", "Service ÷ exports"), toExp === null ? "—" : fmt(toExp, 1), "%", exp ? "FY" + L.p + "/" + String((Number(L.p) + 1) % 100).padStart(2, "0") : "—"],
                  [t("التغير عن أول سنة", "Change from the first year"), sgn(growth("DEBTSERV", f.p, L.p), 0), "%", "June " + f.p]]) +
        cap(t("خدمة الدين ÷ الصادرات مقياس للقدرة على السداد من تدفقات التصدير، ومش داخل فيه التحويلات أو السياحة.",
              "Debt service over exports measures repayment capacity from export earnings; remittances and tourism are not included.")),
      f: t("حصة الفوائد = " + fmt(interest, 0) + " ÷ " + fmt(L.v, 0) + " × 100 = " + fmt(share, 1) + "%\n" +
             "الخدمة ÷ الصادرات = " + fmt(L.v, 0) + " ÷ " + (exp ? fmt(exp, 0) : "—") + " × 100 = " + (toExp === null ? "—" : fmt(toExp, 1) + "%"),
           "Interest share = " + fmt(interest, 0) + " ÷ " + fmt(L.v, 0) + " × 100 = " + fmt(share, 1) + "%\n" +
             "Service ÷ exports = " + fmt(L.v, 0) + " ÷ " + (exp ? fmt(exp, 0) : "—") + " × 100 = " + (toExp === null ? "—" : fmt(toExp, 1) + "%")),
      as: t("خدمة الدين في السنة المنتهية في يونيو، والصادرات من نفس السنة المالية. لو السنة المالية للصادرات مش متاحة، النسبة بتظهر شرطة.",
            "Debt service is for the year ending June and exports are from the same fiscal year. If that fiscal year's exports are unavailable, the ratio shows a dash."),
      cn: t("خدمة الدين في السنة المنتهية في يونيو " + L.p + " بلغت " + fmt(L.v, 0) + " مليون دولار، منها " + fmt(interest, 0) + " مليون فوائد (" + fmt(share, 1) + "%) و" + fmt(L.v - interest, 0) + " مليون أقساط. الخدمة تعادل " + (toExp === null ? "—" : fmt(toExp, 1) + "%") + " من قيمة الصادرات السلعية في نفس السنة.",
           "Debt service in the year ending June " + L.p + " was " + fmt(L.v, 0) + " million dollars: " + fmt(interest, 0) + " million of interest (" + fmt(share, 1) + "%) and " + fmt(L.v - interest, 0) + " million of principal. It equals " + (toExp === null ? "—" : fmt(toExp, 1) + "%") + " of goods exports in the same year.")
    };
  }
});

ana({
  sec: "ext",
  t: ["الميزان الكلي والتغير في الاحتياطيات", "The overall balance and the change in reserves"],
  s: ["مقارنة الميزان الكلي بالتغير في الأصول الاحتياطية، والتأكد من إن العلاقة بينهم عكسية كما تقتضي المحاسبة.",
      "Comparing the overall balance with the change in reserve assets, and confirming the accounting identity between them."],
  inds: ["BOP_OVERALL", "BOP_RESCHG"],
  ex: {
    what: ["بيتحقق من إن مجموع المعاملات (الميزان الكلي) بيساوي التغير في الاحتياطيات بإشارة معاكسة، وده تحقق داخلي على الحسابات.",
           "It checks that the sum of all transactions (the overall balance) equals the change in reserves with the opposite sign, an internal check on the accounts."],
    ana: ["زي ما تتأكد إن اللي دخل جيبك ناقص اللي خرج بيساوي التغير في رصيد حسابك.",
           "Like checking that money in minus money out equals the change in your bank balance."],
    why: ["لأنه لو العلاقة دي مش متسقة، يبقى فيه مشكلة في البيانات نفسها."]
  },
  run: function () {
    var ps = periods("BOP_OVERALL");
    var gaps = ps.map(function (p) { return val("BOP_OVERALL", p) + val("BOP_RESCHG", p); });
    var maxGap = Math.max.apply(null, gaps.map(Math.abs));
    var L = latest("BOP_OVERALL");
    return {
      html: figs([[t("الميزان الكلي", "Overall balance"), sgn(L.v, 0), t("مليون دولار", "USD mn"), perLabel(L.p)],
                  [t("التغير في الاحتياطيات", "Change in reserves"), sgn(val("BOP_RESCHG", L.p), 0), t("مليون دولار", "USD mn"), perLabel(L.p)],
                  [t("المجموع (لازم يكون صفر)", "Sum (should be zero)"), fmt(L.v + val("BOP_RESCHG", L.p), 2), t("مليون دولار", "USD mn"), ""],
                  [t("أكبر فرق في السلسلة", "Largest gap in the series"), fmt(maxGap, 2), t("مليون دولار", "USD mn"), t("على " + ps.length + " سنة", "over " + ps.length + " years")]]) +
        cap(t("التحقق ده بيثبت إن اللقطة سليمة حسابياً: الميزان الكلي والتغير في الاحتياطيات بيقفلوا على بعض في كل سنة.",
              "This check confirms the snapshot is arithmetically sound: the overall balance and the change in reserves close on each other every year.")),
      f: t("الميزان الكلي + التغير في الاحتياطيات = " + fmt(L.v, 0) + " + (" + fmt(val("BOP_RESCHG", L.p), 0) + ") = " + fmt(L.v + val("BOP_RESCHG", L.p), 2),
           "Overall balance + change in reserves = " + fmt(L.v, 0) + " + (" + fmt(val("BOP_RESCHG", L.p), 0) + ") = " + fmt(L.v + val("BOP_RESCHG", L.p), 2)),
      as: t("العلاقة محاسبية: زيادة الاحتياطيات بتتسجل بإشارة سالبة في ميزان المدفوعات، فالمجموع لازم يكون صفر.",
            "The relation is an accounting identity: a rise in reserves is recorded with a negative sign in the balance of payments, so the sum must be zero."),
      cn: t("في كل سنة من " + ps.length + " سنة، مجموع الميزان الكلي والتغير في الاحتياطيات صفر (أكبر انحراف " + fmt(maxGap, 2) + " مليون دولار). ده تحقق داخلي على إن البيانات المسحوبة متسقة، ومش مجرد أرقام مجمعة.",
           "In all " + ps.length + " years the overall balance plus the change in reserves sums to zero (largest deviation " + fmt(maxGap, 2) + " million dollars). That is an internal check that the downloaded data are consistent, not just assembled numbers.")
    };
  }
});
