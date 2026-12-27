/* ============================================================================
   Part 3 of 6: what each indicator measures, in plain words (AR + EN)
   ========================================================================== */
var EX = {};
var INDEX = {};

EX.overview = {
  what: ["الصفحة دي بتعرض آخر رقم منشور لكل مؤشر رئيسي، وتاريخ آخر رقم، ومصدره. الأرقام كلها منشورة من البنك المركزي المصري، ومفيش أي رقم محسوب إلا لما يكون مكتوب جنبه إنه محسوب.",
         "This page shows the latest published value of each headline indicator, the period it belongs to, and its source. Every number is published by the Central Bank of Egypt; a computed number is always labelled as computed."],
  ana: ["زي عدّاد في العربية: بيقول لك السرعة الحالية بس، مش الرحلة كلها. لو عايز تعرف إنت جاي منين ورايح فين، تفتح شاشة السلاسل الزمنية.",
        "Like a car's speedometer: it shows the current speed, not the whole journey. To see where a number came from and where it is heading, open the series screen."],
  where: ["من لقطة بيانات مسحوبة من موقع البنك المركزي المصري بتاريخ 26 ديسمبر 2026: واجهة البيانات التاريخية للأرقام القياسية وأسعار الفائدة وأسعار الصرف، وملفات Excel الرسمية للسيولة وميزان المدفوعات والدين الخارجي والناتج المحلي.",
          "From a snapshot taken from the Central Bank of Egypt website on 26 December 2026: the site's own historical-data endpoint for prices, interest rates and exchange rates, plus CBE's official Excel files for liquidity, the balance of payments, external debt and GDP."],
  why: ["الأرقام دي هي نفسها اللي بتُستخدم في قرارات لجنة السياسة النقدية وفي تقارير صندوق النقد والبنوك. إنك تشوفها من مصدرها الأول، بتاريخها، معناه إنك مش بتعتمد على ملخص حد تاني.",
        "These are the same figures used in Monetary Policy Committee decisions and in IMF and bank reports. Seeing them at their original source, with their dates, means you are not relying on someone else's summary."]
};

INDEX.INF_H_YY = {
  what: ["نسبة الزيادة في أسعار سلة السلع والخدمات اللي بيشتريها سكان المدن، مقارنة بنفس الشهر من السنة اللي فاتت. لو الرقم 14.3%، فالسلة اللي كانت بتتكلف 100 جنيه في نوفمبر 2025 بتتكلف 114.3 جنيه في نوفمبر 2026.",
        "The percentage increase in the price of the basket of goods and services urban households buy, compared with the same month a year earlier. At 14.3%, a basket that cost EGP 100 in November 2025 costs EGP 114.3 in November 2026."],
  ana: ["زي ما تلاحظ إن فاتورة السوبر ماركت الشهرية بقت أغلى من نفس الشهر السنة اللي فاتت. الرقم بيقيس الغلاء اللي إنت حاسه، مش سعر سلعة واحدة.",
        "Like noticing that this month's supermarket bill is higher than the same month last year. It measures the price rise you actually feel, not the price of one item."],
  where: ["البنك المركزي المصري، صفحة معدلات التضخم، البيانات التاريخية، شهري من يناير 2000 لنوفمبر 2026. الأرقام محسوبة على مؤشر أسعار المستهلكين في المناطق الحضرية الذي يجمعها الجهاز المركزي للتعبئة العامة والإحصاء.",
          "Central Bank of Egypt, inflation rates page, historical data, monthly from January 2000 to November 2026. The figures are based on the urban consumer price index compiled by CAPMAS."],
  why: ["لأنه المؤشر اللي بيتحدد على أساسه سعر الفائدة. لما التضخم يزيد، البنك المركزي بيرفع الفائدة عشان يهديه، وده بيأثر على أقساط القروض وعائد الودائع وأسعار كل حاجة.",
        "It is the number the policy interest rate reacts to. When inflation rises, the central bank raises rates to slow it, which affects loan instalments, deposit returns and the price of everything."]
};
INDEX.INF_C_YY = {
  what: ["نفس فكرة التضخم العام، لكن بعد استبعاد السلع اللي الحكومة بتحدد سعرها (زي الوقود والكهرباء) والفواكه والخضروات اللي سعرها بيتحرك بسرعة. الرقم ده بيوري الاتجاه الحقيقي المستقر.",
        "The same idea as headline inflation, but excluding items whose prices the government sets (fuel, electricity) and fruit and vegetables, whose prices swing quickly. It shows the steadier underlying trend."],
  ana: ["زي ما تحكم على طقس السنة من متوسط الحرارة، مش من أشد يوم حر. التضخم الأساسي بيشيل الأيام الشاذة عشان يبان الاتجاه.",
        "Like judging the year's weather from the average temperature rather than the hottest day. Core inflation removes the outliers so the trend shows."],
  where: ["البنك المركزي المصري، نفس صفحة التضخم، عمود «الأساسي»، شهري من يناير 2005 لنوفمبر 2026.",
          "Central Bank of Egypt, the same inflation page, the core column, monthly from January 2005 to November 2026."],
  why: ["لأن لجنة السياسة النقدية بتبص على الأساسي أكتر من العام وقت قرار الفائدة، بحجة إن العام بيتأثر بعوامل مؤقتة. لو عايز تتوقع القرار الجاي، الأساسي أهم.",
        "The Monetary Policy Committee watches core more than headline when setting rates, on the grounds that headline is moved by temporary factors. To anticipate the next decision, core matters more."]
};
INDEX.INF_H_MM = {
  what: ["نسبة التغير في الأسعار من شهر لشهر، مش من سنة لسنة. رقم صغير زي 1.7% في شهر واحد معناه إن الأسعار زادت 1.7% في شهر واحد بس.",
        "The month-on-month change in prices, not year-on-year. A figure like 1.7% in a single month means prices rose 1.7% in that month alone."],
  ana: ["زي ما تقيس سرعة العربية كل ثانية بدل ما تقيس المسافة كل ساعة. الشهري بيوري التسارع، والسنوي بيوري الاتجاه.",
        "Like measuring a car's speed every second rather than the distance covered every hour. The monthly figure shows momentum; the annual figure shows the trend."],
  where: ["البنك المركزي المصري، صفحة التضخم، عمود «العام (شهري)»، من يناير 2005 لنوفمبر 2026.",
          "Central Bank of Egypt, inflation page, the headline month-on-month column, January 2005 to November 2026."],
  why: ["لأن الشهري هو اللي بيقول لك هل الضغط بيزيد دلوقتي ولا بيهدأ. لو جمعت 12 شهر منه تقدر تقارن بالسنوي المنشور وتتأكد إن الاتنين متسقين.",
        "The monthly figure tells you whether pressure is building or easing right now. Twelve months of it can be compounded and compared with the published annual rate as a consistency check."]
};
INDEX.INF_C_MM = {
  what: ["تغير المؤشر الأساسي من شهر لشهر. بيعزل الحركة الشهرية في الأسعار اللي مش متأثرة بقرارات إدارية أو بموسم الخضار.",
        "The month-on-month change in the core index. It isolates monthly price movement that is not driven by administrative decisions or the vegetable season."],
  ana: ["زي ما تفصل ضوضاء الشارع عن صوت المحرك عشان تسمع الموتور نضيف.",
        "Like filtering street noise out of a recording so you can hear the engine cleanly."],
  where: ["البنك المركزي المصري، صفحة التضخم، عمود «الأساسي (شهري)»، من يناير 2005 لنوفمبر 2026.",
          "Central Bank of Egypt, inflation page, the core month-on-month column, January 2005 to November 2026."],
  why: ["لأنه أنضف إشارة شهرية لضغط الأسعار، وبيستخدم في مقارنة شهور مختلفة من غير ما تخدعك موجة غلا خضار أو زيادة بنزين.",
        "It is the cleanest monthly signal of price pressure and lets you compare months without being misled by a vegetable price spike or a fuel increase."]
};
INDEX.INF_R_YY = {
  what: ["تضخم السلع والخدمات اللي الحكومة بتحدد سعرها أو بتراقبه: الوقود، الكهرباء، المياه، خدمات النقل الحكومية، وبعض الرسوم. بيتحرك في قفزات وقت قرارات الدعم.",
        "Inflation in goods and services whose prices the government sets or controls: fuel, electricity, water, some public transport and fees. It moves in jumps around subsidy decisions."],
  ana: ["زي ما سعر تذكرة المترو يفضل ثابت سنين وبعدين يزيد مرة واحدة. المتوسط على السنة مش بيوري القفزة، لكن الشهر اللي فيها بيبان.",
        "Like a metro ticket that stays fixed for years and then rises once. The yearly average hides the jump; the month it happens shows it."],
  where: ["البنك المركزي المصري، صفحة التضخم، عمود «السلع المُسعَّرة إدارياً»، من يناير 2005 لنوفمبر 2026.",
          "Central Bank of Egypt, inflation page, the regulated-items column, January 2005 to November 2026."],
  why: ["لأن جزء كبير من صدمات التضخم في مصر بييجي من قرارات إدارية، وده اللي بيفسر ليه التضخم العام بيتحرك بعيد عن الأساسي في شهور معينة.",
        "A large part of Egypt's inflation shocks comes from administrative decisions, which explains why headline moves away from core in particular months."]
};
INDEX.INF_FV_YY = {
  what: ["تغير أسعار الفواكه والخضروات الطازجة. أكثر بند متقلب في سلة الغذاء لأنه بيتأثر بالموسم والطقس والتخزين والنقل.",
        "The change in fresh fruit and vegetable prices. It is the most volatile item in the food basket because it reacts to season, weather, storage and transport."],
  ana: ["زي سعر الطماطم: ممكن يتضاعف في شهر وينزل للنص في شهرين، من غير ما يكون فيه تغير حقيقي في الاقتصاد.",
        "Like tomato prices: they can double in a month and halve in two, without any real change in the economy."],
  where: ["البنك المركزي المصري، صفحة التضخم، عمود «الفواكه والخضروات»، من يناير 2005 لنوفمبر 2026.",
          "Central Bank of Egypt, inflation page, the fruits and vegetables column, January 2005 to November 2026."],
  why: ["لأنه بيفسر جزء من التقلب اللي الناس حاسة بيه في السوق، وبيعرفك ليه التضخم العام ممكن يطلع شهر وينزل الشهر اللي بعده.",
        "It explains part of the volatility people feel in the market and why headline inflation can jump one month and fall the next."]
};
INDEX.FX_USD = {
  what: ["متوسط سعر صرف الدولار بالجنيه المصري في الشهر، محسوب من أسعار البيع والشراء اليومية اللي بيعلنها البنك المركزي.",
        "The average EGP price of one US dollar during the month, computed from the daily buy and sell rates the Central Bank of Egypt publishes."],
  ana: ["زي ما تحسب متوسط سعر تذكرة الطيران على الشهر بدل ما تاخد سعر يوم واحد. المتوسط بيمنع إن رقم يوم واحد يضللك.",
        "Like averaging a flight ticket price over the month instead of taking one day's price. The average stops a single day from misleading you."],
  where: ["البنك المركزي المصري، صفحة أسعار الصرف، البيانات التاريخية، يومي من 25 نوفمبر 2014 لـ24 ديسمبر 2026؛ المتوسط الشهري محسوب في بناء اللقطة.",
          "Central Bank of Egypt, exchange rates page, historical data, daily from 25 November 2014 to 24 December 2026; the monthly average is computed when the snapshot is built."],
  why: ["لأن سعر الدولار هو سعر كل حاجة مستوردة، ومنه بتيجي أسعار الأدوية والسلع والماكينات. تحركه بيوصل للتضخم بعد شهور.",
        "The dollar price is the price of everything imported, from medicine to machinery. Its movement reaches inflation months later."]
};
INDEX.FX_EUR = {
  what: ["متوسط سعر اليورو بالجنيه في الشهر، محسوب من الأسعار اليومية الرسمية.",
        "The average EGP price of one euro during the month, computed from the official daily rates."],
  ana: ["زي ما تقارن سعر العربية المستوردة من ألمانيا بسعرها المستورد من أمريكا: الاتنين بيتحسبوا بالجنيه، بس بعملة مختلفة.",
        "Like comparing the EGP price of a car imported from Germany with one imported from America: both are paid in pounds, but priced in different currencies."],
  where: ["البنك المركزي المصري، أسعار الصرف التاريخية، يومي من نوفمبر 2014، متوسط شهري محسوب.",
          "Central Bank of Egypt, historical exchange rates, daily from November 2014, monthly average computed."],
  why: ["لأن أوروبا شريك تجاري كبير لمصر، وسعر اليورو بيحدد تكلفة جزء من الواردات والسياحة الأوروبية.",
        "Europe is a large trading partner, and the euro price sets the cost of part of Egypt's imports and of European tourism."]
};
INDEX.FX_GBP = {
  what: ["متوسط سعر الجنيه الإسترليني بالجنيه المصري في الشهر.",
        "The average EGP price of one pound sterling during the month."],
  ana: ["زي ما تعرف إن سعر نفس الحاجة بيختلف حسب البلد اللي جاية منها.",
        "Like knowing the same item costs different amounts depending on the country it comes from."],
  where: ["البنك المركزي المصري، أسعار الصرف التاريخية، متوسط شهري محسوب.",
          "Central Bank of Egypt, historical exchange rates, monthly average computed."],
  why: ["لأن بريطانيا سوق مهم للسياحة وللدراسة، وتقلب الإسترليني بيأثر على تكاليف المصريين اللي بيتعاملوا بالعملة دي.",
        "Britain is an important market for tourism and study, and sterling swings affect Egyptians who deal in that currency."]
};
INDEX.FX_SAR = {
  what: ["متوسط سعر الريال السعودي بالجنيه. الريال مربوط بالدولار بسعر ثابت، فتحركه مقابل الجنيه بيعكس تحرك الدولار تقريباً.",
        "The average EGP price of one Saudi riyal. The riyal is pegged to the dollar at a fixed rate, so its move against the pound mirrors the dollar."],
  ana: ["زي ما يكون عندك مقياسين لنفس المسافة بوحدتين مختلفتين: لو الوحدة مربوطة بالتانية بثبات، القراءتين بيتحركوا مع بعض.",
        "Like having two rulers for the same distance in different units: if the units are fixed against each other, both readings move together."],
  where: ["البنك المركزي المصري، أسعار الصرف التاريخية، متوسط شهري محسوب.",
          "Central Bank of Egypt, historical exchange rates, monthly average computed."],
  why: ["لأن السعودية أكبر مصدر لتحويلات المصريين بالخارج، فسعر الريال بيحدد قيمة التحويلات بالجنيه.",
        "Saudi Arabia is the largest source of Egyptian remittances, so the riyal price determines what those transfers are worth in pounds."]
};
INDEX.ODR = {
  what: ["سعر الفائدة اللي البنك المركزي بيدفعه للبنوك على ودائعها عنده لليلة واحدة. ده الحد الأدنى لممر أسعار الفائدة، وبيتحدد في اجتماعات لجنة السياسة النقدية.",
        "The rate the central bank pays banks on their overnight deposits with it. It is the floor of the policy corridor and is set at Monetary Policy Committee meetings."],
  ana: ["زي سعر الفائدة اللي البنك بيعلنه على حساب التوفير: كل أسعار الفائدة التانية في السوق بتتظبط حواليه.",
        "Like the rate a bank advertises on a savings account: the rest of the market's rates arrange themselves around it."],
  where: ["البنك المركزي المصري، صفحة العائد على الودائع والإقراض لليلة واحدة، البيانات التاريخية، من يوليو 2014 (بداية نشر الممر بهذا الشكل) لنوفمبر 2026. الرقم في كل شهر هو آخر سعر ساري فيه.",
          "Central Bank of Egypt, overnight deposit and lending rate page, historical data, from July 2014 to November 2026. Each month carries the last rate in force."],
  why: ["لأنه بيحدد تكلفة الاقتراض وعائد الادخار لكل الاقتصاد. لما يتحرك، بتتحرك معاه أقساط القروض وأرباح الودائع وشهادات الادخار.",
        "It sets the cost of borrowing and the return on saving across the economy. When it moves, loan instalments, deposit returns and savings certificates move with it."]
};
INDEX.OLR = {
  what: ["سعر الفائدة اللي البنك المركزي بياخده من البنوك لما تقترض منه لليلة واحدة. ده سقف الممر، وأعلى سعر في السوق الرسمي.",
        "The rate the central bank charges banks for overnight borrowing. It is the corridor ceiling and the highest rate in the official market."],
  ana: ["زي أعلى سعر فايدة في السوق السوداء الرسمية: مفيش بنك هيدفع أكتر من كده لإنه يقدر يقترض من البنك المركزي بسعر أقل.",
        "Like the official top of the market: no bank will pay more than this, because it can borrow from the central bank more cheaply."],
  where: ["البنك المركزي المصري، نفس صفحة ممر الفائدة، من يوليو 2014 لنوفمبر 2026.",
          "Central Bank of Egypt, the same corridor page, July 2014 to November 2026."],
  why: ["لأن الفرق بين السقف والأرضية هو عرض الممر، وده بيحدد قد إيه البنوك حرة في تسعير الفائدة للعملاء.",
        "The gap between ceiling and floor is the width of the corridor, which sets how much freedom banks have in pricing rates for customers."]
};
INDEX.DISC = {
  what: ["السعر اللي البنك المركزي بيخصم بيه أذون الخزانة، ويُستخدم كسعر مرجعي في حالات معينة. تاريخه أطول من الممر، فبيسمح بمقارنة عبر عقود.",
        "The rate at which the central bank discounts Treasury bills, used as a reference rate in specific cases. Its history is longer than the corridor's, which allows comparison across decades."],
  ana: ["زي سعر الفائدة القديم اللي لسه مكتوب على عقد قرض قديم: مش هو السعر المستخدم دلوقتي، بس بيوريك فين كانت الفلوس زمان.",
        "Like the old rate still printed on an old loan contract: not today's rate, but it shows what money cost back then."],
  where: ["البنك المركزي المصري، صفحة أسعار الخصم، البيانات التاريخية، تغييرات من 1991 لـ1 نوفمبر 2026.",
          "Central Bank of Egypt, discount rates page, historical data, changes from 1991 to 1 November 2026."],
  why: ["لأنه أطول سلسلة فائدة متاحة، وبيسمح بمقارنة السياسة النقدية في التسعينات والألفينات واليوم على نفس المقياس.",
        "It is the longest available rate series and allows monetary policy in the 1990s, 2000s and today to be compared on one measure."]
};
INDEX.MIR_DEP_13M = {
  what: ["المتوسط المرجح للفائدة اللي البنوك بتدفعها فعلاً على ودائع الأفراد بالجنيه لمدة من شهر لثلاث شهور. محسوب على 23 بنكاً تمثل أكثر من 80% من ودائع الجهاز المصرفي.",
        "The weighted average rate banks actually pay on EGP deposits with a maturity of one to three months, calculated across 23 banks holding over 80% of banking-sector deposits."],
  ana: ["زي ما تسأل عن متوسط الفايدة اللي الناس بتاخدها فعلاً، مش الفايدة المعلنة على باب البنك.",
        "Like asking what interest people actually receive, not what is advertised at the bank door."],
  where: ["البنك المركزي المصري، صفحة أسعار الفائدة الشهرية، البيانات التاريخية، من يونيو 2010 لأكتوبر 2026.",
          "Central Bank of Egypt, monthly interest rates page, historical data, June 2010 to October 2026."],
  why: ["لأنه الرقم اللي يقيس العائد الحقيقي على المدخرات. لما تقارنه بالتضخم تعرف هل الفلوس في البنك بتكسب ولا بتخسر قوتها الشرائية.",
        "It measures the real return on savings. Compared with inflation, it shows whether money in the bank is gaining or losing purchasing power."]
};
INDEX.MIR_LOAN_1Y = {
  what: ["المتوسط المرجح للفائدة اللي البنوك بتاخدها على قروض الشركات بالجنيه لمدة سنة أو أقل.",
        "The weighted average rate banks charge on EGP corporate loans of one year or less."],
  ana: ["زي سعر الجملة: الشركات بتقترض بسعر أقل من الأفراد، والسعر ده بيحدد تكلفة الإنتاج وبالتالي الأسعار.",
        "Like a wholesale price: firms borrow more cheaply than households, and that rate feeds into production costs and therefore prices."],
  where: ["البنك المركزي المصري، صفحة أسعار الفائدة الشهرية، من يونيو 2010 لأكتوبر 2026.",
          "Central Bank of Egypt, monthly interest rates page, June 2010 to October 2026."],
  why: ["لأن الفرق بين سعر الإقراض وسعر الودائع هو هامش البنك، واتساعه أو ضيقه بيقول حاجة عن شهية الإقراض وتكلفة التمويل.",
        "The gap between lending and deposit rates is the bank's margin; its width says something about lending appetite and funding cost."]
};
INDEX.M2 = {
  what: ["إجمالي النقود المتاحة في الاقتصاد: النقد المتداول + الودائع الجارية + الودائع الآجلة والتوفير بالجنيه والعملات الأجنبية. بالمليون جنيه، آخر شهر في كل فترة.",
        "Total money in the economy: currency in circulation plus demand deposits plus time and savings deposits in pounds and foreign currency. In EGP millions, at the last month of each period."],
  ana: ["زي مجموع الفلوس اللي في جيوب الناس وفي حساباتهم في البنوك في نفس اللحظة.",
        "Like adding up all the cash in people's pockets and all the money in their bank accounts at one moment."],
  where: ["البنك المركزي المصري، ملف Excel الرسمي لمسح البنوك: السيولة المحلية والأصول المقابلة، شهري من يوليو 2004 ليونيو 2023 (آخر شهر منشور في الملف).",
          "Central Bank of Egypt, official Excel file for the banking survey: domestic liquidity and counterpart assets, monthly from July 2004 to June 2023 (the last month published in that file)."],
  why: ["لأن نمو النقود أسرع من نمو الإنتاج هو أحد أسباب التضخم. مقارنة الاثنين بتقول هل الزيادة في الأسعار جاية من طلب أو من تكاليف.",
        "Money growing faster than output is one cause of inflation. Comparing the two shows whether price rises come from demand or from costs."]
};
INDEX.M1 = {
  what: ["النقد المتداول خارج البنوك + الودائع الجارية بالجنيه. ده الجزء «السائل» من النقود اللي الناس بتقدر تصرفه فوراً.",
        "Currency outside banks plus local-currency demand deposits. This is the liquid part of money that people can spend immediately."],
  ana: ["زي الفلوس اللي في المحفظة والرصيد اللي تقدر تسحبه من الماكينة دلوقتي، مش شهادة ادخار لمدة 3 سنين.",
        "Like the cash in your wallet and the balance you can withdraw right now, not a three-year savings certificate."],
  where: ["البنك المركزي المصري، ملف مسح البنوك، شهري من يوليو 2004 ليونيو 2023.",
          "Central Bank of Egypt, banking survey file, monthly from July 2004 to June 2023."],
  why: ["لأن نسبة M1 من M2 بتوري ثقة الناس في النظام البنكي: لما تزيد، معناها إن الناس بتحتفظ بفلوس سائلة أكتر وبتقلق من التثبيت طويل الأجل.",
        "The M1 share of M2 shows confidence in the banking system: when it rises, people are holding more liquid money and committing less for the long term."]
};
INDEX.CUR = {
  what: ["قيمة الأوراق النقدية والعملات المعدنية اللي بره خزائن البنوك، أي في أيدي الناس وفي المحلات.",
        "The value of notes and coins outside bank vaults, meaning in people's hands and in shops."],
  ana: ["زي ما تعد الفلوس الكاش اللي بره البنك في أي يوم، مش اللي في الخزنة.",
        "Like counting the cash outside the bank on any given day, not the cash in the vault."],
  where: ["البنك المركزي المصري، ملف مسح البنوك، شهري من يوليو 2004 ليونيو 2023.",
          "Central Bank of Egypt, banking survey file, monthly from July 2004 to June 2023."],
  why: ["لأن نمو النقد المتداول أسرع من نمو الودائع معناه إن الناس بتفضل الكاش، وده بيضعف أثر أدوات السياسة النقدية.",
        "Currency growing faster than deposits means people prefer cash, which weakens the reach of monetary policy tools."]
};
INDEX.NFA = {
  what: ["الفرق بين الأصول الأجنبية والالتزامات الأجنبية للجهاز المصرفي، مقوَّم بالجنيه. لما يكون سالباً، معناه إن التزامات البنوك بالعملة الأجنبية أكبر من أصولها.",
        "The difference between the banking system's foreign assets and foreign liabilities, in EGP. A negative value means banks owe more in foreign currency than they hold."],
  ana: ["زي ما يكون عندك حساب بالدولار في البنك وحساب تاني عليك بالدولار: الفرق بينهم هو صافي مركزك.",
        "Like holding a dollar account and owing dollars on another: the difference is your net position."],
  where: ["البنك المركزي المصري، ملف مسح البنوك، شهري من يوليو 2004 ليونيو 2023.",
          "Central Bank of Egypt, banking survey file, monthly from July 2004 to June 2023."],
  why: ["لأن تحوله من موجب لسالب إشارة على ضغط على العملة الأجنبية، وده اللي بيسبق التعويم أو نقص الدولار في السوق.",
        "Its swing from positive to negative signals pressure on foreign currency, the kind that precedes a devaluation or a dollar shortage."]
};
INDEX.DC = {
  what: ["صافي الائتمان الممنوح من الجهاز المصرفي للحكومة وللقطاع الخاص، بالمليون جنيه.",
        "Net credit extended by the banking system to the government and to the private sector, in EGP millions."],
  ana: ["زي مجموع القروض اللي البنوك مدياها للحكومة والشركات والأفراد في نفس الوقت.",
        "Like adding up all the loans banks have extended to the government, firms and households at once."],
  where: ["البنك المركزي المصري، ملف مسح البنوك، شهري من يوليو 2004 ليونيو 2023.",
          "Central Bank of Egypt, banking survey file, monthly from July 2004 to June 2023."],
  why: ["لأن نمو الائتمان هو الوقود اللي بيحرك الطلب. لما ينمو أسرع بكتير من الاقتصاد، بيغذي التضخم؛ ولما يوقف، بيبطئ النشاط.",
        "Credit growth is the fuel behind demand. Growing far faster than the economy it feeds inflation; stalling it slows activity."]
};
INDEX.FXDEP = {
  what: ["مجموع الودائع الجارية والآجلة بالعملات الأجنبية داخل البنوك، بمعادل الجنيه. حصتها من إجمالي الودائع بتسمى «الدولرة».",
        "Demand plus time deposits in foreign currency inside banks, in EGP equivalent. Its share of total deposits is what is called dollarisation."],
  ana: ["زي ما الناس تحول مدخراتها من الجنيه للدولار لما يخافوا من انخفاض قيمة الجنيه، وبعدين ترجع للجنيه لما يطمنوا.",
        "Like people moving savings from pounds into dollars when they fear depreciation, then back when they feel safe."],
  where: ["البنك المركزي المصري، ملف مسح البنوك، شهري من يوليو 2004 ليونيو 2023.",
          "Central Bank of Egypt, banking survey file, monthly from July 2004 to June 2023."],
  why: ["لأن نسبة الدولرة مقياس مباشر لثقة الناس في الجنيه، وهي بترتفع قبل الأزمات وبتنزل بعد الاستقرار.",
        "The dollarisation share is a direct measure of confidence in the pound; it rises before crises and falls after stability returns."]
};
INDEX.LOCDEP = {
  what: ["الودائع الآجلة والتوفير بالجنيه، أي الفلوس اللي الناس بتربطها في البنك لفترة مقابل فائدة.",
        "Time and savings deposits in Egyptian pounds: money people lock in the bank for a period in return for interest."],
  ana: ["زي شهادة الادخار اللي بتسيبها سنة أو تلاتة مقابل عائد أعلى من الحساب الجاري.",
        "Like a savings certificate you leave for a year or three in return for a higher return than a current account."],
  where: ["البنك المركزي المصري، ملف مسح البنوك، شهري من يوليو 2004 ليونيو 2023.",
          "Central Bank of Egypt, banking survey file, monthly from July 2004 to June 2023."],
  why: ["لأنها أهم مصدر تمويل للبنوك، وتحركها بيحدد قدرة البنوك على الإقراض وتكلفة التمويل في الاقتصاد.",
        "It is the banks' main funding source; its movement sets their lending capacity and the cost of finance in the economy."]
};
INDEX.BOP_CA = {
  what: ["صافي المعاملات مع العالم الخارجي: الصادرات والخدمات والدخل والتحويلات ناقص الواردات والمدفوعات. بالسالب معناه إن مصر بتستورد وتدفع أكتر مما بتستقبل.",
        "Net transactions with the rest of the world: exports, services, income and transfers minus imports and payments. A negative value means Egypt imports and pays more than it receives."],
  ana: ["زي ميزانية البيت مع الجيران: لو صرفت عليهم أكتر مما استلمت منهم، الفرق لازم يتغطى من المدخرات أو قرض.",
        "Like a household's budget with the neighbours: if you pay them more than you receive, the gap has to come from savings or borrowing."],
  where: ["البنك المركزي المصري، ملف Excel الرسمي لميزان المدفوعات، سنوي، السنة المالية من يوليو ليونيو، من 2004/05 لـ2025/26.",
          "Central Bank of Egypt, official balance of payments Excel file, annual, fiscal year July to June, from 2004/05 to 2025/26."],
  why: ["لأن عجز الحساب الجاري هو أهم مؤشر على الضغط الخارجي، وهو اللي بيحدد إذا كانت الدولة محتاجة تمويل خارجي أو تعويم.",
        "The current account deficit is the main signal of external pressure and determines whether a country needs foreign financing or a devaluation."]
};
INDEX.BOP_TRADE = {
  what: ["قيمة الصادرات السلعية ناقص الواردات السلعية. بالسالب دايماً في مصر لأن الواردات أكبر من الصادرات.",
        "The value of goods exports minus goods imports. Negative in Egypt because imports exceed exports."],
  ana: ["زي الفرق بين اللي بتبيعه واللي بتشتريه من السوق: لو بتشتري أكتر، الفرق عجز.",
        "Like the difference between what you sell and what you buy: if you buy more, the gap is a deficit."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي من 2004/05 لـ2025/26.",
          "Central Bank of Egypt, balance of payments file, annual from 2004/05 to 2025/26."],
  why: ["لأن الميزان التجاري هو أكبر بند في الحساب الجاري، وأي تحسن أو تدهور فيه بيحدد مسار العجز كله.",
        "The trade balance is the largest item in the current account; its improvement or deterioration sets the path of the whole deficit."]
};
INDEX.BOP_EXPORTS = {
  what: ["قيمة الصادرات السلعية المصرية بالدولار، بما فيها البترول والغاز.",
        "The dollar value of Egypt's goods exports, including oil and gas."],
  ana: ["زي إجمالي إيرادات مصنع من بيعه للخارج.",
        "Like a factory's total revenue from selling abroad."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي.",
          "Central Bank of Egypt, balance of payments file, annual."],
  why: ["لأن الصادرات هي مصدر الدولار الأساسي، ونموها بيقلل الحاجة للاقتراض الخارجي.",
        "Exports are the main source of dollars; their growth reduces the need for foreign borrowing."]
};
INDEX.BOP_IMPORTS = {
  what: ["قيمة الواردات السلعية بالدولار، مسجلة بالسالب كما ينشرها البنك المركزي.",
        "The dollar value of goods imports, recorded as a negative value as CBE publishes it."],
  ana: ["زي فاتورة المشتريات من الخارج: كل ما تزيد، كل ما زاد احتياجك للدولار.",
        "Like a bill for purchases from abroad: the more it grows, the more dollars you need."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي.",
          "Central Bank of Egypt, balance of payments file, annual."],
  why: ["لأن الواردات بتتأثر بسعر الصرف، وانخفاضها وقت الأزمة بيبقى مؤشر على ضغط العملة مش على تحسن حقيقي.",
        "Imports react to the exchange rate, and a fall during a crisis signals currency pressure rather than genuine improvement."]
};
INDEX.BOP_SERVICES = {
  what: ["صافي ميزان الخدمات: النقل (منه رسوم قناة السويس) + السفر (السياحة) + متحصلات حكومية وأخرى، ناقص المدفوعات.",
        "The net services balance: transport (including Suez Canal dues), travel (tourism), government and other receipts, minus payments."],
  ana: ["زي دخل بيت من تأجير أوض لضيوف ومن خدمة توصيل: مش سلع، بس فلوس داخلة.",
        "Like a household earning from renting rooms to guests and from a delivery service: not goods, but money coming in."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي.",
          "Central Bank of Egypt, balance of payments file, annual."],
  why: ["لأن مصر من أكبر مصدري الخدمات في المنطقة (قناة السويس والسياحة)، والخدمات هي اللي بتغطي جزء كبير من عجز التجارة.",
        "Egypt is a large services exporter in the region (Suez Canal, tourism), and services cover a big part of the trade deficit."]
};
INDEX.BOP_SUEZ = {
  what: ["رسوم عبور السفن في قناة السويس، بالدولار، وهي جزء من بند النقل في الخدمات.",
        "The dollar fees ships pay to transit the Suez Canal, part of the transport item in services."],
  ana: ["زي رسوم طريق سريع بيدفعها كل اللي بيعدي، والفرق إن اللي بيعدي هنا سفن بحمولات ضخمة.",
        "Like tolls on a motorway paid by everyone who passes, except the traffic here is ships with enormous cargo."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي.",
          "Central Bank of Egypt, balance of payments file, annual."],
  why: ["لأنها مصدر دولار مستقر تقريباً بلا تكلفة استيراد، وأي انخفاض فيها (زي أزمة البحر الأحمر) بيضرب الحساب الجاري فوراً.",
        "It is an almost cost-free source of dollars, and any drop (as in the Red Sea disruption) hits the current account immediately."]
};
INDEX.BOP_TRAVEL = {
  what: ["متحصلات بند السفر في ميزان المدفوعات، أي ما ينفقه السياح الأجانب في مصر.",
        "Travel receipts in the balance of payments: what foreign visitors spend in Egypt."],
  ana: ["زي إيراد فندق من نزلائه الأجانب في الموسم.",
        "Like a hotel's revenue from foreign guests in season."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي.",
          "Central Bank of Egypt, balance of payments file, annual."],
  why: ["لأن السياحة مصدر دولار كبير وسريع التأثر، وتقلبها بيظهر في الحساب الجاري وفي سعر الصرف.",
        "Tourism is a large and quickly moving source of dollars, and its swings show up in the current account and the exchange rate."]
};
INDEX.BOP_REMIT = {
  what: ["تحويلات المصريين العاملين بالخارج، بالدولار، عبر القنوات الرسمية.",
        "Transfers sent home by Egyptians working abroad, in dollars, through official channels."],
  ana: ["زي فلوس ابنك اللي بيبعتلك كل شهر من الخارج، بس على مستوى ملايين الأسر.",
        "Like the money a son abroad sends home every month, multiplied across millions of families."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي.",
          "Central Bank of Egypt, balance of payments file, annual."],
  why: ["لأن التحويلات أكبر مصدر منفرد للدولار في مصر، وتتحرك مع الفرق بين سعر الصرف الرسمي والموازي وبتأثر مباشرة على الاستهلاك.",
        "Remittances are Egypt's single largest source of dollars; they move with the gap between official and parallel rates and feed directly into consumption."]
};
INDEX.BOP_FDI = {
  what: ["صافي تدفق الاستثمار الأجنبي المباشر إلى مصر: شراء أصول ومصانع وأسهم طويلة الأجل، ناقص التخارج.",
        "Net foreign direct investment into Egypt: purchases of assets, plants and long-term equity, minus exits."],
  ana: ["زي شريك أجنبي يفتح مصنع في البلد ويفضل سنين، مش مستثمر بيشتري أسهم ويبيعها بكرة.",
        "Like a foreign partner opening a factory and staying for years, not an investor buying shares and selling tomorrow."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي.",
          "Central Bank of Egypt, balance of payments file, annual."],
  why: ["لأن الاستثمار المباشر أكثر استقراراً من الأموال الساخنة، ووجوده بيخلق وظائف ودولار طويل الأجل.",
        "Direct investment is steadier than hot money and brings both jobs and long-term dollars."]
};
INDEX.BOP_PORTF = {
  what: ["صافي استثمارات المحافظ الأجنبية في أوراق مالية مصرية (سندات وأذون)، وهي أموال سريعة الحركة.",
        "Net foreign portfolio investment in Egyptian securities (bonds and bills): money that moves quickly."],
  ana: ["زي مستثمر بيحط فلوسه في شهادة عالية العائد وينقلها في أي لحظة لبلد تاني لو العائد نزل.",
        "Like an investor parking money in a high-yield note and moving it abroad the moment the yield falls."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي.",
          "Central Bank of Egypt, balance of payments file, annual."],
  why: ["لأن الأموال الساخنة بتدخل بسرعة وبتخرج بسرعة، وهي سبب رئيسي لتقلب سعر الصرف والاحتياطي.",
        "Hot money enters and exits fast and is a main driver of exchange-rate and reserve volatility."]
};
INDEX.BOP_OVERALL = {
  what: ["حصيلة كل المعاملات: الحساب الجاري + الحساب الرأسمالي والمالي + صافي السهو والخطأ. بيساوي التغير في الاحتياطيات بإشارة معاكسة.",
        "The result of all transactions: current account plus capital and financial account plus net errors and omissions. It equals the change in reserves with the opposite sign."],
  ana: ["زي ما تجمع كل الإيرادات والمصروفات في الشهر: الفرق هو اللي بيدخل أو يخرج من المدخرات.",
        "Like adding all monthly income and spending: the difference is what goes into or out of savings."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي.",
          "Central Bank of Egypt, balance of payments file, annual."],
  why: ["لأنه المؤشر النهائي للتوازن الخارجي، وعلاقته بالتغير في الاحتياطيات بتأكد إن الحسابات مقفولة.",
        "It is the bottom line of external balance, and its link to the change in reserves confirms the accounts close."]
};
INDEX.BOP_RESCHG = {
  what: ["التغير في الأصول الاحتياطية للبنك المركزي خلال السنة، منشور بإشارة سالبة عند الزيادة. ده تغير، مش مستوى الاحتياطي.",
        "The change in the central bank's reserve assets during the year, published with a negative sign when reserves rise. It is a change, not the reserve level."],
  ana: ["زي ما تقول إن رصيد حسابك زاد 1000 جنيه الشهر ده: الرقم ده تغير، مش رصيدك الكلي.",
        "Like saying your account grew by EGP 1,000 this month: that is a change, not your total balance."],
  where: ["البنك المركزي المصري، ملف ميزان المدفوعات، سنوي.",
          "Central Bank of Egypt, balance of payments file, annual."],
  why: ["لأنه بيوري هل الدولة بتكسب دولار ولا بتصرف من احتياطيها. الاعتماد على الاحتياطي لفترة طويلة إنذار مبكر.",
        "It shows whether the country is gaining dollars or drawing down reserves. Prolonged drawdown is an early warning."]
};
INDEX.EXTDEBT = {
  what: ["إجمالي الدين الخارجي المستحق على مصر (حكومة وبنك مركزي وقطاع خاص مضمون وغير مضمون) في آخر يونيو من كل سنة، بالدولار.",
        "Egypt's total external debt (government, central bank, and private sector, guaranteed and non-guaranteed) at the end of June each year, in dollars."],
  ana: ["زي مجموع كل الأقساط المستحقة عليك للبنوك، مش القسط الشهري بس.",
        "Like the total of every instalment you owe the bank, not just this month's payment."],
  where: ["البنك المركزي المصري، ملف الدين الخارجي ومؤشراته، سنوي، آخر يونيو، من 2004 لـ2026.",
          "Central Bank of Egypt, external debt and indicators file, annual, end-June, from 2004 to 2026."],
  why: ["لأن الدين الخارجي لازم يتسدد بالدولار، فزيادته السريعة مع ضعف الصادرات بتخلق ضغط على العملة والاحتياطي.",
        "External debt must be repaid in dollars, so rapid growth combined with weak exports creates pressure on the currency and reserves."]
};
INDEX.DEBTSERV = {
  what: ["إجمالي ما دفعته مصر على دينها الخارجي خلال السنة: فوائد + أقساط أصل الدين.",
        "The total Egypt paid on its external debt during the year: interest plus principal repayments."],
  ana: ["زي إجمالي اللي بيدفعه البيت على القروض في السنة: فوايد + أصل القرض.",
        "Like a household's total annual loan payments: interest plus principal."],
  where: ["البنك المركزي المصري، ملف الدين الخارجي، سنوي.",
          "Central Bank of Egypt, external debt file, annual."],
  why: ["لأن خدمة الدين بتاكل من الدولار المتاح، وارتفاعها بيقلل المساحة المتاحة لاستيراد السلع الأساسية.",
        "Debt service eats into available dollars and reduces the space left for essential imports."]
};
INDEX.DEBT_INT = {
  what: ["الفوائد المدفوعة على الدين الخارجي خلال السنة، وهي الجزء اللي مش بيرجع أصل الدين.",
        "Interest paid on external debt during the year: the part that does not reduce the principal."],
  ana: ["زي فايدة البطاقة الائتمانية: بتدفعها ومش بتقلل اللي عليك.",
        "Like credit-card interest: you pay it and it does not reduce what you owe."],
  where: ["البنك المركزي المصري، ملف الدين الخارجي، سنوي.",
          "Central Bank of Egypt, external debt file, annual."],
  why: ["لأن ارتفاع حصة الفوائد معناه إن الدين بيغلي حتى لو أصله ثابت، وده بيستهلك الدولار بسرعة.",
        "A rising interest share means debt is getting more expensive even if the principal is flat, which consumes dollars quickly."]
};
INDEX.GDP_MP = {
  what: ["قيمة كل ما أنتجته مصر في السنة بأسعار السوق الجارية، بالمليار جنيه، بدون خصم التضخم.",
        "The market value of everything Egypt produced in the year, in EGP billions, without removing inflation."],
  ana: ["زي ما تحسب إجمالي مبيعات شركة في السنة بأسعار البيع الفعلية، مش بأسعار ثابتة.",
        "Like calculating a company's total annual sales at actual prices, not constant prices."],
  where: ["البنك المركزي المصري، ملف الناتج المحلي الإجمالي بالإنفاق (أسعار جارية)، سنوي، من 2001/02 لـ2021/22.",
          "Central Bank of Egypt, GDP by expenditure file (current prices), annual, from 2001/02 to 2021/22."],
  why: ["لأنه المقام اللي بنقيس بيه أي نسبة (دين/ناتج، سيولة/ناتج). من غيره مفيش طريقة تعرف إذا كان الرقم كبير ولا صغير.",
        "It is the denominator for every ratio (debt to GDP, money to GDP). Without it there is no way to judge whether a number is large or small."]
};
