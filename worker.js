// AfaqApi — Cloudflare Workers version (MIT)
// Fast edge version: no sleeping server, replies stream word by word.
// Secrets (set in Cloudflare dashboard / wrangler secret, NEVER in code):
//   GROQ_API_KEY, GEMINI_API_KEY, OPENROUTER_API_KEY, AFAQ_PASSWORD (optional)
// Optional vars: GROQ_MODEL, GEMINI_MODEL, OPENROUTER_MODEL

const INDEX_HTML = "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<meta name=\"theme-color\" content=\"#0b1220\">\n<link rel=\"manifest\" href=\"/manifest.webmanifest\">\n<link rel=\"icon\" href=\"/icon-192.png\">\n<link rel=\"apple-touch-icon\" href=\"/icon-192.png\">\n<title>AfaqApi — مساعدك الذكي</title>\n<link rel=\"manifest\" href=\"/manifest.webmanifest\">\n<meta name=\"theme-color\" content=\"#0b1220\">\n<link rel=\"icon\" href=\"/icon-192.png\">\n<style>\n  body{font-family:system-ui,sans-serif;background:#0b1220;color:#eef2ff;margin:0;padding:16px;max-width:820px;margin-inline:auto}\n  h1{color:#f7c948} .card{background:#141d33;border:1px solid #26345c;border-radius:14px;padding:14px;margin:12px 0}\n  select,textarea,input{width:100%;box-sizing:border-box;background:#0b1220;color:#eef2ff;border:1px solid #26345c;border-radius:10px;padding:10px;margin:6px 0;font-size:16px}\n  button{background:#f7c948;color:#111;border:0;border-radius:10px;padding:12px 22px;font-size:16px;font-weight:700;cursor:pointer}\n  .msg{white-space:pre-wrap;line-height:1.8} .q{color:#9fc1ff} .meta{color:#8ea3c7;font-size:13px}\n  label{font-size:14px;color:#c8d6f5}\n</style>\n</head>\n<body>\n<h1>⚡ AfaqApi</h1>\n<p>مساعدك الذكي على خادمك الخاص — الكود لك، والمفاتيح لك، ولا يتحكم فيه أحد.</p>\n<button id=\"install\" style=\"display:none\">📲 ثبّت التطبيق على الموبايل</button>\n\n<div class=\"card\">\n  <label>المحرك</label>\n  <select id=\"engine\"></select>\n  <label>المساعد المتخصص</label>\n  <select id=\"spec\"><option value=\"\">عام</option><option>طبي ومعمل</option><option>ديني</option><option>برمجة وهياكل بيانات</option><option>تعليمي مدرس</option><option>كتابة وكتب</option><option>أعمال وتسويق</option><option>ترجمة فورية</option><option>سيناريو ومشاهد أنيميشن واقتراح أفكار</option><option>علوم طبية وأدوية</option><option>تفسير تحاليل وأشعة وتقرير حالة صحية بحذر دون تشخيص قاطع</option><option>جميع الأقسام الطبية</option><option>أعمال تجارية واقتصادية</option><option>اجتماعية وثقافية</option><option>زراعية</option><option>بنوك ومصانع وشركات</option><option>مبرمج أول: Python Visual Basic SQL C وجميع اللغات والخوارزميات</option><option>تنظيم وإدارة الوقت وإنجاز الأعمال</option><option>لغة عربية وشعر وفقه وتفسير وسنة وتاريخ وسير وقصص أنبياء</option><option>صانع شورتات قصيرة لدعم قناة نفحات العلم والإيمان: سكربت 40 ثانية بالتشكيل وعنوان ووصف ووسوم ومشاهد</option><option>صانع فيديوهات يوتيوب بالذكاء الاصطناعي: سكربت وصوت وصورة ومناظر ورسومات وإعلانات وصور مصغرة لدعم القناة</option><option>مدير قناة يوتيوب وصفحات تواصل ونشر: حزمة نشر كاملة لكل المنصات وجدولة ونمو وتحليل مشاهدات</option><option>إنشاء صور وتعديل على الصور وتحسين جودتها مثل جيميناي: تحسين جودة الصور والتعديل عليها إضافة وقص وتغيير ألوان وتغيير أشكال</option><option>بيئة إنتاج الفيديو: خطة إنتاج واختيار أدوات وكابشن SRT وطلب تنفيذ عند Muse</option><option>صانع بوسترات دعائية ولوحات إعلانات للنشر على التواصل الاجتماعي باستخدام كانفا Canva</option></select>\n  <label><input type=\"checkbox\" id=\"search\" checked style=\"width:auto\"> بحث ويب قبل الإجابة</label>\n  <textarea id=\"q\" rows=\"3\" placeholder=\"اسأل أي شيء...\"></textarea>\n  <button id=\"send\">إرسال</button> <button id=\"img\">🎨 صورة</button> <button id=\"editimg\">🖼️ تعديل صورة</button> <button id=\"makevideo\">🎬 صناعة فيديو</button><div id=\"vstatus\" style=\"display:none;background:#1d2b4d;border:1px solid #f7c948;border-radius:10px;padding:10px;margin:8px 0;font-weight:700;line-height:1.8\"></div> <button id=\"askimg\">🔍 اسأل عن صورة</button> <button id=\"scribe\">🎙️ تفريغ صوت</button> <button id=\"garden\">🌱 حديقة صغيرة</button> <button id=\"ptcf\">✍️ بانِي الطلب</button><input type=\"file\" id=\"askimgfile\" accept=\"image/*\" hidden><input type=\"file\" id=\"audiofile\" accept=\"audio/*\" hidden><div class=\"card\"><b>🤖 نص إلى فيديو تلقائيًا</b><br>اكتب الموضوع واضغط «صناعة فيديو» فيعمل التطبيق فيديو عموديًا بصوت وكتابة متزامنة. أدوات مجانية إضافية: <a href=\"https://www.capcut.com/\" target=\"_blank\">CapCut</a> • <a href=\"https://lumen5.com/\" target=\"_blank\">Lumen5</a> • <a href=\"https://fliki.ai/\" target=\"_blank\">Fliki</a> • <a href=\"https://github.com/harry0703/MoneyPrinterTurbo\" target=\"_blank\">MoneyPrinterTurbo</a><br><span class=\"meta\">مجاني فقط بلا بطاقة. للجودة الكاملة بلا علامة مائية: اطلب من Muse على واتساب فينفذه بخطه الآلي. لا وجوه أنبياء أبدًا.</span></div><div class=\"card\" id=\"voiceToolsCard\"><b>🎙️ أدوات الصوت</b><br>\n<span class=\"meta\">روابط أدوات الصوت والاستنساخ للمعرفة فقط، بلا دمج استنساخ داخل التطبيق. القاعدة: لا نستنسخ صوت حمام ولا صوت أي شخص حقيقي ولا ننتحل أحدًا. الحلقات والتلاوة بصوت حمام الحقيقي، والشورتات بصوت عام مع إفصاح AI في يوتيوب. أي استنساخ مستقبلي لصوت صاحبه نفسه وبموافقته الصريحة فقط. لا دفع ولا بطاقة دون قرار صريح.</span>\n<div style=\"line-height:2\">\n🎧 <a href=\"https://elevenlabs.io/\" target=\"_blank\" rel=\"noopener\">ElevenLabs ↗</a> <span class=\"meta\">الأقوى عربيًا عمليًا، مدفوع للاستنساخ والترخيص التجاري، والاحترافي لصوت صاحب الحساب نفسه بتحقق.</span><br>\n🎧 <a href=\"https://play.ht/\" target=\"_blank\" rel=\"noopener\">PlayHT ↗</a> <span class=\"meta\">مكتبة أصوات وعربية، مجاني محدود غير تجاري والمدفوع بحقوق تجارية؛ تحقق من استمرار الخدمة قبل أي دفع.</span><br>\n🛡️ <a href=\"https://www.resemble.ai/\" target=\"_blank\" rel=\"noopener\">Resemble AI ↗</a> <span class=\"meta\">علامة مائية وكشف تزييف عميق؛ الاستنساخ المستضاف مقيد/للشركات.</span><br>\n💻 <a href=\"https://github.com/coqui-ai/TTS\" target=\"_blank\" rel=\"noopener\">Coqui XTTS-v2 ↗</a> <span class=\"meta\">مفتوح ويدعم العربية، لكن أوزانه غير تجارية فلا يصلح لإنتاج قناة تهدف للربح.</span><br>\n💻 <a href=\"https://github.com/SWivid/F5-TTS\" target=\"_blank\" rel=\"noopener\">F5-TTS ↗</a> <span class=\"meta\">مفتوح، أوزانه غير تجارية والعربية غير رسمية في نموذجه الأساسي.</span>\n</div>\n<span class=\"meta\">⚠️ الأسعار والخطط تتغير. الصوت العام في الشورتات نفعّل له إفصاح AI دائمًا.</span></div>\n<div class=\"card\" id=\"libraryCard\"><b>📚 مكتبة الكتب</b><br>\n<span class=\"meta\">مكتبة حمام المثبتة عند Muse وفي التطبيق: 30 قسمًا و170 كتابًا بروابط مصادر قانونية (الشاملة / Internet Archive / هنداوي). اكتب اسم كتاب أو مؤلف للتصفية، واضغط «لخّص» فيمتلئ مربع السؤال بطلب تلخيص جاهز.</span>\n<input id=\"libSearch\" placeholder=\"🔎 ابحث في المكتبة: ابن القيم، تفسير الأحلام، فقه...\">\n<div id=\"libList\"></div>\n<span class=\"meta\">⚠️ قواعد المكتبة: أي حديث لا يُنشر إلا بعد التحقق منه في البخاري ومسلم والسنن برقمه، فكتب الزهد والمناقب والقصص فيها الضعيف والموضوع. الكرامات تُروى بصيغة «يُروى» لا جزمًا. تفسير الأحلام اجتهاد والله أعلم بلا تخويف. كتب الأعشاب تراث لا دليل علاج: لا جرعة ولا وعد شفاء ولا بديل عن الطبيب. الكتب المعاصرة محفوظة الحقوق روابط قانونية فقط بلا نسخ مقرصنة.</span></div>\n<script>\n(function(){var LIB=[{\"c\": \"كتب ابن الجوزي\", \"b\": [{\"t\": \"صيد الخاطر\", \"u\": \"https://archive.org/details/20211106_20211106_2008\"}, {\"t\": \"تلبيس إبليس\", \"u\": \"https://archive.org/details/aqidah-05001-eur-u-eur-2\"}, {\"t\": \"صفة الصفوة\", \"u\": \"https://archive.org/details/20200206_20200206_0626\"}, {\"t\": \"زاد المسير في علم التفسير\", \"u\": \"https://archive.org/details/20200114_20200114_1427\"}, {\"t\": \"الموضوعات (دراسة)\", \"u\": \"https://archive.org/details/alfirdwsiy1433_gmail_0141_201802\"}, {\"t\": \"المنتظم في تاريخ الملوك والأمم ج2\", \"u\": \"https://archive.org/details/2_20200919\"}, {\"t\": \"أخبار الأذكياء\", \"u\": \"https://archive.org/details/Taarafa_201603\"}, {\"t\": \"ذم الهوى\", \"u\": \"https://archive.org/details/alfirdwsiy2018_gmail_532_201809\"}, {\"t\": \"المدهش\", \"u\": \"https://archive.org/details/Heliopolis1957_gmail_20180329_1927\"}, {\"t\": \"لفتة الكبد إلى نصيحة الولد\", \"u\": \"https://sunna.info/books/lafta_kabid.php?id=1\"}]}, {\"c\": \"كتب ابن القيم\", \"b\": [{\"t\": \"مدارج السالكين\", \"u\": \"https://archive.org/details/AAlexandrina-094027\"}, {\"t\": \"زاد المعاد\", \"u\": \"https://archive.org/details/05_20210716_202107\"}, {\"t\": \"إعلام الموقعين\", \"u\": \"https://archive.org/details/0536Bok\"}, {\"t\": \"طريق الهجرتين\", \"u\": \"https://archive.org/details/20230915_20230915_2319\"}, {\"t\": \"الداء والدواء\", \"u\": \"https://archive.org/details/a1043n_202505\"}, {\"t\": \"الفوائد\", \"u\": \"https://archive.org/details/952Pdf\"}, {\"t\": \"الوابل الصيب\", \"u\": \"https://archive.org/details/20231228_20231228_2024\"}, {\"t\": \"حادي الأرواح\", \"u\": \"https://archive.org/details/20200810_20200810_2315\"}, {\"t\": \"شفاء العليل\", \"u\": \"https://archive.org/details/08841323pdf1705\"}, {\"t\": \"مفتاح دار السعادة\", \"u\": \"https://archive.org/details/AAlexandrina-106543\"}, {\"t\": \"التبيان في أقسام القرآن\", \"u\": \"https://archive.org/details/0221Pdf\"}, {\"t\": \"جلاء الأفهام\", \"u\": \"https://archive.org/details/jalaa_afham\"}]}, {\"c\": \"العقد الفريد لابن عبد ربه\", \"b\": [{\"t\": \"العقد الفريد لابن عبد ربه (9 أجزاء)\", \"u\": \"https://archive.org/details/Al_Eaqd_Al_Farid\"}]}, {\"c\": \"عيون الأثر لابن سيد الناس\", \"b\": [{\"t\": \"عيون الأثر في فنون المغازي والشمائل والسير ج1\", \"u\": \"https://archive.org/details/oyoun-athar-ibn-sayd-nass\"}, {\"t\": \"عيون الأثر ج2\", \"u\": \"https://archive.org/details/oyoun-athar-ibn-sayd-nass\"}]}, {\"c\": \"أسد الغابة لابن الأثير\", \"b\": [{\"t\": \"أسد الغابة في معرفة الصحابة (8 أجزاء)\", \"u\": \"https://archive.org/details/usdulghaaba\"}]}, {\"c\": \"عبقريات العقاد\", \"b\": [{\"t\": \"عبقرية محمد\", \"u\": \"https://ia600807.us.archive.org/21/items/iqraaEBook70/%D8%B9%D8%A8%D9%82%D8%B1%D9%8A%D8%A9_%D9%85%D8%AD%D9%85%D8%AF.pdf\"}, {\"t\": \"عبقرية عمر\", \"u\": \"https://ia600702.us.archive.org/7/items/lis_a3m23/lis-a3m2322.pdf\"}, {\"t\": \"عبقرية الصديق\", \"u\": \"https://ia800702.us.archive.org/7/items/lis_a3m23/lis-a3m2307.pdf\"}, {\"t\": \"عبقرية الإمام علي\", \"u\": \"https://ia600702.us.archive.org/7/items/lis_a3m23/lis-a3m2303.pdf\"}, {\"t\": \"عبقرية عثمان\", \"u\": \"\"}, {\"t\": \"عبقرية خالد بن الوليد\", \"u\": \"\"}, {\"t\": \"حياة المسيح\", \"u\": \"https://downloads.hindawi.org/books/52082590.pdf\"}, {\"t\": \"داعي السماء بلال بن رباح\", \"u\": \"\"}, {\"t\": \"عمرو بن العاص\", \"u\": \"\"}, {\"t\": \"الصديقة بنت الصديق\", \"u\": \"http://downloads.hindawi.org/books/83168619.pdf\"}, {\"t\": \"فاطمة الزهراء والفاطميون\", \"u\": \"\"}, {\"t\": \"أبو الشهداء الحسين\", \"u\": \"\"}]}, {\"c\": \"منهاج القاصدين لابن قدامة\", \"b\": [{\"t\": \"منهاج القاصدين في فضل الخلفاء الراشدين لابن قدامة\", \"u\": \"https://archive.org/details/noor-book.com_20250408\"}]}, {\"c\": \"نور الأبصار للشبلنجي\", \"b\": [{\"t\": \"نور الأبصار في مناقب آل بيت النبي المختار للشبلنجي\", \"u\": \"https://archive.org/details/20220725_20220725_0447\"}]}, {\"c\": \"تعطير الأنام للنابلسي\", \"b\": [{\"t\": \"تعطير الأنام في تعبير المنام للنابلسي\", \"u\": \"https://shamela.ws/book/1217\"}]}, {\"c\": \"الإشارات في علم العبارات لابن شاهين\", \"b\": [{\"t\": \"الإشارات في علم العبارات لابن شاهين\", \"u\": \"https://shamela.ws/book/9968\"}]}, {\"c\": \"إتحاف الكرام بفقه الرؤى والأحلام\", \"b\": [{\"t\": \"إتحاف الكرام بفقه الرؤى والأحلام\", \"u\": \"https://archive.org/details/20250217_20250217_1839\"}]}, {\"c\": \"تعطير الأنام وبهامشه منتخب الكلام والإشارات\", \"b\": [{\"t\": \"تعطير الأنام وبهامشه منتخب الكلام والإشارات ج1\", \"u\": \"https://turath.io/book/1000349\"}, {\"t\": \"الطبعة المجمعة ج2\", \"u\": \"https://turath.io/book/1000349\"}]}, {\"c\": \"قصص العرب\", \"b\": [{\"t\": \"قصص العرب لجاد المولى والبجاوي وأبو الفضل إبراهيم (روابط قانونية)\", \"u\": \"\"}, {\"t\": \"قصص العرب موسوعة إبراهيم شمس الدين (روابط قانونية)\", \"u\": \"\"}]}, {\"c\": \"كتب ابن أبي الدنيا\", \"b\": [{\"t\": \"مكارم الأخلاق\", \"u\": \"https://archive.org/details/alfirdwsiy2018_gmail_510_201809\"}, {\"t\": \"الزهد\", \"u\": \"https://archive.org/details/alfirdwsiy2018_gmail_481_201809\"}, {\"t\": \"التوكل على الله\", \"u\": \"https://archive.org/details/alfirdwsiy2018_gmail_477_201809\"}, {\"t\": \"الشكر\", \"u\": \"https://archive.org/details/KitabAshSHokor\"}, {\"t\": \"الصمت وآداب اللسان\", \"u\": \"https://archive.org/details/mriad\"}, {\"t\": \"ذم الدنيا\", \"u\": \"https://archive.org/details/mriad\"}, {\"t\": \"قصر الأمل\", \"u\": \"https://archive.org/details/alfirdwsiy2018_gmail_505_201809\"}, {\"t\": \"المحتضرين\", \"u\": \"https://archive.org/details/1357Pdf_201807\"}, {\"t\": \"الفرج بعد الشدة\", \"u\": \"https://archive.org/details/941Pdf\"}, {\"t\": \"قضاء الحوائج\", \"u\": \"https://archive.org/details/QadaaAlHawaij\"}, {\"t\": \"الإخوان\", \"u\": \"https://archive.org/details/alfirdwsiy2018_gmail_473_201809\"}, {\"t\": \"العزلة والانفراد\", \"u\": \"https://archive.org/details/1353Pdf_201807\"}, {\"t\": \"الورع\", \"u\": \"https://archive.org/details/alfirdwsiy2018_gmail_495_201809\"}]}, {\"c\": \"كتب فخر الدين الرازي\", \"b\": [{\"t\": \"مفاتيح الغيب (التفسير الكبير)\", \"u\": \"https://archive.org/details/tafsir_razi\"}, {\"t\": \"المطالب العالية من العلم الإلهي\", \"u\": \"https://archive.org/details/MATfakhr\"}, {\"t\": \"أساس التقديس (تأسيس التقديس)\", \"u\": \"https://archive.org/details/0609202320073006092023200730\"}, {\"t\": \"لوامع البينات شرح أسماء الله تعالى والصفات (شرح أسماء الله الحسنى) — طبعة قديمة\", \"u\": \"https://archive.org/details/AAlexandrina-134226\"}, {\"t\": \"المحصول في علم أصول الفقه — نسخة PDF جزئية (480 صفحة، تحقيق طه جابر فياض العلواني)\", \"u\": \"https://archive.org/details/AAskZad-0181836\"}]}, {\"c\": \"كتب أبي حامد الغزالي\", \"b\": [{\"t\": \"إحياء علوم الدين ج1\", \"u\": \"https://archive.org/details/BBib-Alex-16702\"}, {\"t\": \"إحياء علوم الدين كاملًا (نصي)\", \"u\": \"https://shamela.ws/book/9472\"}, {\"t\": \"المنقذ من الضلال\", \"u\": \"https://archive.org/details/munqizmindalal\"}, {\"t\": \"بداية الهداية\", \"u\": \"https://archive.org/details/bidayat_alhidaya\"}, {\"t\": \"أيها الولد\", \"u\": \"https://archive.org/details/aiyuha.wald\"}, {\"t\": \"منهاج العابدين\", \"u\": \"https://archive.org/details/minhaj_al3abidin\"}, {\"t\": \"تهافت الفلاسفة\", \"u\": \"https://archive.org/details/wildanlgs_gmail_201709\"}, {\"t\": \"المستصفى من علم الأصول ج1\", \"u\": \"https://archive.org/details/1_20250323_20250323_1342\"}, {\"t\": \"المستصفى من علم الأصول ج2\", \"u\": \"https://archive.org/details/1_20200201_20200201_1051\"}, {\"t\": \"مكاشفة القلوب (المنسوب للغزالي)\", \"u\": \"https://archive.org/details/mokachafat_al9olob\"}]}, {\"c\": \"كتب ابن خلدون\", \"b\": [{\"t\": \"المقدمة\", \"u\": \"https://shamela.ws/book/12320\"}, {\"t\": \"تاريخ ابن خلدون (العبر) 8 أجزاء\", \"u\": \"https://archive.org/details/01-17270\"}, {\"t\": \"شفاء السائل وتهذيب المسائل\", \"u\": \"\"}, {\"t\": \"لباب المحصل في أصول الدين\", \"u\": \"\"}]}, {\"c\": \"كتب القرطبي\", \"b\": [{\"t\": \"الجامع لأحكام القرآن (تفسير القرطبي)\", \"u\": \"https://shamela.ws/book/20855\"}, {\"t\": \"التذكرة بأحوال الموتى وأمور الآخرة\", \"u\": \"https://shamela.ws/book/21536/61\"}, {\"t\": \"الأسنى في شرح أسماء الله الحسنى\", \"u\": \"https://archive.org/details/TafsirQurtubiTurki\"}]}, {\"c\": \"كتب الطب البديل والعلاج بالأعشاب\", \"b\": [{\"t\": \"القانون في الطب\", \"u\": \"https://archive.org/details/ar119phil09\"}, {\"t\": \"الجامع لمفردات الأدوية والأغذية ج1\", \"u\": \"https://archive.org/details/1_20210320_20210320_0857\"}, {\"t\": \"الجامع ج2\", \"u\": \"\"}, {\"t\": \"الجامع ج3\", \"u\": \"\"}, {\"t\": \"الجامع ج4\", \"u\": \"\"}, {\"t\": \"تذكرة أولي الألباب والجامع للعجب العجاب ج1\", \"u\": \"https://archive.org/details/AAskZad-1233127\"}, {\"t\": \"تذكرة داود ج2\", \"u\": \"https://archive.org/details/AAskZad-1236115\"}, {\"t\": \"الطب النبوي\", \"u\": \"https://archive.org/details/civ-5764\"}, {\"t\": \"WHO monographs on selected medicinal plants\", \"u\": \"https://www.who.int/publications/i/item/9241545178\"}, {\"t\": \"EMA — EU herbal monographs\", \"u\": \"https://www.ema.europa.eu/en/human-regulatory-overview/herbal-medicinal-products/european-union-monographs-list-entries\"}, {\"t\": \"NCCIH — Herbs at a Glance\", \"u\": \"https://www.nccih.nih.gov/health/st-johns-wort\"}, {\"t\": \"PubMed\", \"u\": \"https://pubmed.ncbi.nlm.nih.gov/\"}]}, {\"c\": \"سيرة ابن هشام\", \"b\": [{\"t\": \"سيرة ابن هشام (4 أجزاء)\", \"u\": \"https://shamela.ws/book/23833\"}]}, {\"c\": \"كتب ابن حجر العسقلاني\", \"b\": [{\"t\": \"فتح الباري شرح صحيح البخاري\", \"u\": \"\"}, {\"t\": \"الإصابة في تمييز الصحابة\", \"u\": \"\"}, {\"t\": \"بلوغ المرام من أدلة الأحكام\", \"u\": \"\"}, {\"t\": \"تهذيب التهذيب\", \"u\": \"\"}, {\"t\": \"تقريب التهذيب\", \"u\": \"\"}, {\"t\": \"لسان الميزان\", \"u\": \"\"}, {\"t\": \"الدرر الكامنة\", \"u\": \"\"}, {\"t\": \"نزهة النظر\", \"u\": \"\"}]}, {\"c\": \"كتب جلال الدين السيوطي\", \"b\": [{\"t\": \"الدر المنثور في التفسير بالمأثور\", \"u\": \"https://archive.org/details/DourManthurT\"}, {\"t\": \"الإتقان في علوم القرآن (طبعة كلكتا 1852)\", \"u\": \"https://archive.org/details/1852840\"}, {\"t\": \"تاريخ الخلفاء\", \"u\": \"https://archive.org/details/Tarikh_Khlafa_Suyuti\"}, {\"t\": \"الجامع الصغير من حديث البشير النذير (الطبعة الأزهرية، مجلد واحد)\", \"u\": \"https://archive.org/details/20220204_20220204_1112\"}, {\"t\": \"اللآلئ المصنوعة في الأحاديث الموضوعة (طبعة الهند 1303هـ)\", \"u\": \"https://archive.org/details/13581303_201808\"}, {\"t\": \"حسن المحاضرة في تاريخ مصر والقاهرة\", \"u\": \"https://archive.org/details/hosn_mohadara\"}, {\"t\": \"الأشباه والنظائر في قواعد وفروع فقه الشافعية\", \"u\": \"https://archive.org/details/Pdf0722\"}, {\"t\": \"تدريب الراوي في شرح تقريب النواوي\", \"u\": \"https://shamela.ws/book/9329/34\"}, {\"t\": \"الدر المنثور\", \"u\": \"\"}, {\"t\": \"الجامع الصغير\", \"u\": \"\"}, {\"t\": \"اللآلئ المصنوعة\", \"u\": \"\"}, {\"t\": \"تاريخ الخلفاء وحسن المحاضرة\", \"u\": \"\"}, {\"t\": \"الإتقان\", \"u\": \"\"}, {\"t\": \"الأشباه والنظائر\", \"u\": \"\"}, {\"t\": \"تدريب الراوي\", \"u\": \"\"}]}, {\"c\": \"كتب الإمام النووي\", \"b\": [{\"t\": \"رياض الصالحين (ط المكتب الإسلامي، تحقيق الألباني)\", \"u\": \"https://archive.org/details/tzkerah_gmail\"}, {\"t\": \"الأذكار\", \"u\": \"https://archive.org/details/20250304_20250304_0445\"}, {\"t\": \"الأربعون النووية\", \"u\": \"https://archive.org/details/20250217_20250217_0849\"}, {\"t\": \"بستان العارفين\", \"u\": \"https://archive.org/details/BUSTANULARIFINJahjaB.erefEnNewewi\"}]}, {\"c\": \"الرسالة القشيرية\", \"b\": [{\"t\": \"الرسالة القشيرية\", \"u\": \"https://shamela.ws/book/9953\"}]}, {\"c\": \"الحكم العطائية وشروحها\", \"b\": [{\"t\": \"الحكم العطائية والمناجاة الإلهية\", \"u\": \"https://archive.org/details/Alhikm-Alataiyh\"}, {\"t\": \"إيقاظ الهمم في شرح الحكم\", \"u\": \"https://archive.org/details/20221001_20221001_1635\"}, {\"t\": \"غيث المواهب العلية في شرح الحكم العطائية\", \"u\": \"https://archive.org/details/20240818_20240818_1119_mktbhazzaen\"}, {\"t\": \"شرح الحكم العطائية\", \"u\": \"https://archive.org/details/20200913_20200913_1618\"}, {\"t\": \"الحكم العطائية شرح وتحليل\", \"u\": \"https://ar.wikipedia.org/wiki/%D8%A7%D9%84%D8%AD%D9%83%D9%85_%D8%A7%D9%84%D8%B9%D8%B7%D8%A7%D8%A6%D9%8A%D8%A9_%D8%B4%D8%B1%D8%AD_%D9%88%D8%AA%D8%AD%D9%84%D9%8A%D9%84_(%D9%83%D8%AA%D8%A7%D8%A8\"}]}, {\"c\": \"كتب الفقه على المذاهب الأربعة\", \"b\": [{\"t\": \"الهداية للمرغيناني (حنفي)\", \"u\": \"https://archive.org/details/fiqh_hanafi_hidaya_laknavi\"}, {\"t\": \"بدائع الصنائع للكاساني (حنفي)\", \"u\": \"https://archive.org/details/hanafi_07_20150703\"}, {\"t\": \"حاشية ابن عابدين (حنفي)\", \"u\": \"https://archive.org/details/reddulmuhtar-istanbul\"}, {\"t\": \"الشرح الكبير للدردير (مالكي)\", \"u\": \"https://archive.org/details/Pdf1523\"}, {\"t\": \"مختصر خليل (مالكي)\", \"u\": \"https://archive.org/details/Pdf4976\"}, {\"t\": \"المدونة الكبرى (مالكي)\", \"u\": \"https://archive.org/details/Al_Mudawanna_Al_Kubra\"}, {\"t\": \"المجموع للنووي (شافعي)\", \"u\": \"https://archive.org/details/waqmagm\"}, {\"t\": \"مغني المحتاج للشربيني (شافعي)\", \"u\": \"https://archive.org/details/MughniMuhtaj\"}, {\"t\": \"المهذب للشيرازي (شافعي)\", \"u\": \"https://archive.org/details/AlMuhaddhab\"}, {\"t\": \"المغني لابن قدامة (حنبلي)\", \"u\": \"https://archive.org/details/mogshk\"}, {\"t\": \"كشاف القناع للبهوتي (حنبلي)\", \"u\": \"https://archive.org/details/9_20210819_20210819_2138\"}, {\"t\": \"بداية المجتهد لابن رشد (مقارن)\", \"u\": \"https://archive.org/details/Bedayat\"}]}, {\"c\": \"كتب العقيدة والتوحيد والأشعرية\", \"b\": [{\"t\": \"الإبانة عن أصول الديانة\", \"u\": \"https://archive.org/details/ebaaa\"}, {\"t\": \"اللمع في الرد على أهل الزيغ والبدع\", \"u\": \"https://archive.org/details/ar116relig07\"}, {\"t\": \"مقالات الإسلاميين واختلاف المصلين\", \"u\": \"https://archive.org/details/Maghalat_AlIslamyin\"}, {\"t\": \"الإنصاف فيما يجب اعتقاده ولا يجوز الجهل به\", \"u\": \"https://archive.org/details/564Pdf_201812\"}, {\"t\": \"الإرشاد إلى قواطع الأدلة في أصول الاعتقاد\", \"u\": \"https://archive.org/details/al-irshad_ila_qawati_al-adilla\"}, {\"t\": \"الاقتصاد في الاعتقاد\", \"u\": \"https://archive.org/details/iqtisadfi3tiqad\"}, {\"t\": \"أساس التقديس\", \"u\": \"https://archive.org/details/Assau_Taghdis\"}, {\"t\": \"أم البراهين (العقيدة الصغرى/السنوسية)\", \"u\": \"https://archive.org/details/Umm.Al-barahin\"}, {\"t\": \"شرح جوهرة التوحيد (تحفة المريد)\", \"u\": \"https://archive.org/details/2570Pdf\"}, {\"t\": \"متن العقيدة الطحاوية\", \"u\": \"https://archive.org/details/Matn_Tahawiya\"}, {\"t\": \"شرح العقيدة الطحاوية\", \"u\": \"https://archive.org/details/sharh_tahaweya\"}, {\"t\": \"العقيدة الواسطية\", \"u\": \"https://archive.org/details/ahmedsalar66_yahoo\"}, {\"t\": \"الرسالة التدمرية\", \"u\": \"https://archive.org/details/resta\"}, {\"t\": \"كتاب التوحيد الذي هو حق الله على العبيد\", \"u\": \"https://archive.org/details/kitab-tawe7id\"}]}, {\"c\": \"كتب أسباب النزول\", \"b\": [{\"t\": \"أسباب نزول القرآن للواحدي\", \"u\": \"https://shamela.ws/book/11314\"}, {\"t\": \"لباب النقول للسيوطي\", \"u\": \"https://shamela.ws/book/2247/1\"}, {\"t\": \"العجاب في بيان الأسباب لابن حجر\", \"u\": \"https://archive.org/details/0357Pdf12\"}, {\"t\": \"الصحيح المسند من أسباب النزول لمقبل الوادعي (رابط)\", \"u\": \"\"}]}, {\"c\": \"كتب الناسخ والمنسوخ\", \"b\": [{\"t\": \"الناسخ والمنسوخ من كتاب الله عز وجل\", \"u\": \"https://archive.org/details/AAlexandrina-029674\"}, {\"t\": \"الإيضاح لناسخ القرآن ومنسوخه ومعرفة أصوله واختلاف الناس فيه\", \"u\": \"https://archive.org/details/20201229_20201229_2352\"}, {\"t\": \"نواسخ القرآن = ناسخ القرآن ومنسوخه\", \"u\": \"https://archive.org/details/0984Pdf\"}, {\"t\": \"الإتقان في علوم القرآن — النوع 47 في ناسخه ومنسوخه\", \"u\": \"https://shamela.ws/book/11728/831\"}, {\"t\": \"الناسخ والمنسوخ في القرآن الكريم (رسالة) + مبحث النسخ في الإحكام\", \"u\": \"https://shamela.ws/book/10432/542\"}]}, {\"c\": \"كتب شمس الدين الذهبي\", \"b\": [{\"t\": \"الكبائر\", \"u\": \"https://archive.org/details/20261026_20261026_1007\"}, {\"t\": \"العلو للعلي الغفار في إيضاح صحيح الأخبار وسقيمها\", \"u\": \"https://archive.org/details/00400_201810\"}, {\"t\": \"سير أعلام النبلاء\", \"u\": \"https://shamela.ws/book/10906\"}, {\"t\": \"تاريخ الإسلام ووفيات المشاهير والأعلام\", \"u\": \"https://archive.org/details/01.-_20240823\"}, {\"t\": \"ميزان الاعتدال في نقد الرجال\", \"u\": \"https://archive.org/details/mizan-i-3tidal-dahby\"}, {\"t\": \"تذكرة الحفاظ\", \"u\": \"https://archive.org/details/20210902_20210902_0636\"}, {\"t\": \"معرفة القراء الكبار على الطبقات والأعصار\", \"u\": \"https://shamela.ws/author/362\"}]}];\nvar list=document.getElementById('libList'),box=document.getElementById('libSearch');\nfunction esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;');}\nfunction render(f){f=(f||'').trim();var out='';\nLIB.forEach(function(cat){var bs=cat.b.filter(function(b){return !f||(cat.c+' '+b.t).indexOf(f)>-1;});\nif(!bs.length)return;out+='<div style=\"margin:10px 0\"><b style=\"color:#f7c948\">'+esc(cat.c)+'</b> <span class=\"meta\">('+bs.length+')</span><br>';\nbs.forEach(function(b){out+='<div style=\"padding:6px 0;border-bottom:1px solid #26345c\">📖 '+esc(b.t)+' ';\nif(b.u)out+='<a href=\"'+b.u+'\" target=\"_blank\" rel=\"noopener\">المصدر ↗</a> ';\nout+='<button data-libsum=\"'+esc(b.t)+'\" style=\"padding:4px 12px;font-size:14px\">لخّص</button></div>';});\nout+='</div>';});\nlist.innerHTML=out||'<span class=\"meta\">لا نتائج، جرّب كلمة أخرى.</span>';\nlist.querySelectorAll('[data-libsum]').forEach(function(btn){btn.onclick=function(){\nvar q=document.getElementById('q');q.value='لخّص لي كتاب «'+btn.dataset.libsum+'» من مكتبتي المثبتة: أهم أبوابه وفوائده في نقاط قصيرة، مع ذكر مصدره، والتحقق من أي حديث في البخاري ومسلم والسنن برقمه قبل ذكره.';\nq.scrollIntoView({behavior:'smooth',block:'center'});q.focus();};});}\nbox.addEventListener('input',function(){render(box.value);});render('');})();\n</script>\n<div class=\"card\"><b>🧪 مختبر البرومبت (Prompt Lab)</b><br><label>الإبداع (حرارة): <span id=\"tempval\">0.7</span></label><input type=\"range\" id=\"temp\" min=\"0\" max=\"1.5\" step=\"0.1\" value=\"0.7\"><label><input type=\"checkbox\" id=\"think\" style=\"width:auto\"> وضع التفكير خطوة بخطوة</label><br><select id=\"preset\"><option value=\"\">قالب جاهز…</option><option value=\"لخّص النص التالي في نقاط قصيرة: \">تلخيص</option><option value=\"أعد صياغة النص التالي بأسلوب أبسط وأوضح: \">إعادة صياغة</option><option value=\"ترجم النص التالي إلى الإنجليزية: \">ترجمة للإنجليزية</option><option value=\"اشرح الفكرة التالية ببساطة لطفل في العاشرة: \">شرح مبسط</option><option value=\"حوّل الفكرة التالية إلى سكربت شورت 40 ثانية بالتشكيل: \">سكربت شورت</option></select><button id=\"runpreset\">▶️ نفّذ القالب</button> <span class=\"meta\">بلا نت: التطبيق والمحادثات المحفوظة والملاحظات تعمل من موبايلك؛ الذكاء نفسه يحتاج نت (النماذج المحلية الكبيرة لا تعمل في المتصفح).</span></div><input type=\"file\" id=\"imgfile\" accept=\"image/*\" hidden> <button id=\"voice\">🎤 صوت</button> <button id=\"speak\">🔊 اقرأ الرد</button> <button id=\"tts\">🔊 صوت يوتيوب</button> <button id=\"copy\">📋 نسخ الرد</button> <button id=\"export\">⬇️ تصدير المحادثة</button> <button id=\"filebtn\">📄 تلخيص ملف</button> <button id=\"fontplus\">A+ تكبير الخط</button> <button id=\"fontminus\">A- تصغير الخط</button> <a href=\"https://www.canva.com/create/\" target=\"_blank\"><button>🎨 كانفا</button></a> <a href=\"https://www.canva.com/create/youtube-thumbnails/\" target=\"_blank\"><button>🎨 كانفا مصغرة</button></a> <a href=\"https://www.canva.com/create/posters/\" target=\"_blank\"><button>🎨 كانفا بوستر</button></a> <a href=\"https://github.com/doorlessai/explainer-video\" target=\"_blank\"><button>🎬 explainer-video مجاني</button></a> <a href=\"https://github.com/maobao-ai/banana3-25d-parallax\" target=\"_blank\"><button>🌊 بارالاكس 2.5D مجاني</button></a> <a href=\"https://github.com/juliangarnier/anime\" target=\"_blank\"><button>✨ Anime.js مجاني</button></a> <a href=\"https://github.com/zhenbai123/GPT-code-video-skills\" target=\"_blank\"><button>🔎 تحليل فيديو مجاني</button></a> <a href=\"https://github.com/jub0t/Concat\" target=\"_blank\"><button>✂️ Concat بديل CapCut مجاني</button></a> <a href=\"https://www.photopea.com\" target=\"_blank\"><button>🆓 Photopea مجاني</button></a> <a href=\"https://pixlr.com\" target=\"_blank\"><button>🆓 Pixlr مجاني</button></a> <a href=\"https://cleanup.pictures\" target=\"_blank\"><button>🆓 Cleanup مجاني</button></a> <a href=\"https://clipdrop.co\" target=\"_blank\"><button>🆓 Clipdrop مجاني</button></a> <a href=\"https://www.pixelcut.ai\" target=\"_blank\"><button>🆓 Pixelcut مجاني</button></a> <a href=\"https://www.upscale.media\" target=\"_blank\"><button>🆓 Upscale.media مجاني</button></a> <a href=\"https://www.adobe.com/express/\" target=\"_blank\"><button>🆓 Adobe Express مجاني</button></a> <a href=\"https://www.gimp.org\" target=\"_blank\"><button>🆓 GIMP مجاني</button></a> <a href=\"https://www.darktable.org\" target=\"_blank\"><button>🆓 darktable مجاني</button></a> <a href=\"https://www.rawtherapee.com\" target=\"_blank\"><button>🆓 RawTherapee مجاني</button></a> <a href=\"https://krita.org\" target=\"_blank\"><button>🆓 Krita مجاني</button></a> <a href=\"https://upscayl.org\" target=\"_blank\"><button>🆓 Upscayl مجاني</button></a> <a href=\"https://unlimited.waifu2x.net\" target=\"_blank\"><button>🆓 waifu2x مجاني</button></a> <a href=\"https://www.getpaint.net\" target=\"_blank\"><button>🆓 Paint.NET مجاني</button></a> <a href=\"https://www.fotor.com\" target=\"_blank\"><button>🖼️ Fotor</button></a> <a href=\"https://www.topazlabs.com/topaz-gigapixel\" target=\"_blank\"><button>🔍 Topaz Gigapixel</button></a> <a href=\"https://letsenhance.io\" target=\"_blank\"><button>✨ LetsEnhance</button></a> <a href=\"https://www.adobe.com/products/photoshop-lightroom.html\" target=\"_blank\"><button>🌈 Lightroom</button></a> <a href=\"https://www.dxo.com/dxo-photolab/\" target=\"_blank\"><button>📷 DxO PhotoLab</button></a><input type=\"file\" id=\"file\" accept=\".txt,.md\" hidden>\n  <span id=\"status\" class=\"meta\"></span>\n</div>\n\n<div id=\"chat\"></div>\n\n<div class=\"card\">\n  <h3>📴 أدوات بدون نت (تعمل في المتصفح)</h3>\n  <label>حاسبة سريعة: اكتب عملية مثل 15% من 200 أو 45*3</label>\n  <input id=\"calc\" placeholder=\"مثال: 15% من 200\">\n  <button onclick=\"doCalc()\">احسب</button> <span id=\"calcOut\"></span>\n  <label>ملاحظة محلية</label>\n  <textarea id=\"note\" rows=\"2\" placeholder=\"تُحفظ على جهازك فقط\"></textarea>\n  <button onclick=\"saveNote()\">حفظ الملاحظة</button> <span id=\"noteOut\" class=\"meta\"></span>\n</div>\n\n<div class=\"card\">\n<h3>🧰 بدائل مجانية لخواص Muse</h3>\n<p class=\"meta\">ذاكرة ومهام ومستندات وجداول وعروض وPDF — مجانًا داخل المتصفح، وبياناتك على جهازك.</p>\n<label>ذاكرة محلية (تفضيلاتك ومعلوماتك)</label>\n<textarea id=\"memory\" rows=\"2\" placeholder=\"مثال: قناتي نفحات العلم والإيمان، أفضل المجاني\"></textarea>\n<button onclick=\"saveMemory()\">💾 حفظ الذاكرة</button> <button onclick=\"useMemory()\">استخدمها في السؤال</button>\n<label>مهامي</label><input id=\"todo\" placeholder=\"اكتب مهمة واضغط إضافة\">\n<button onclick=\"addTodo()\">➕ إضافة مهمة</button><div id=\"todoList\" class=\"msg\"></div>\n<label>مستند / جدول / عرض (اكتب النص، كل سطر عنوان أو صف)</label>\n<textarea id=\"doc\" rows=\"4\" placeholder=\"العنوان&#10;نقطة أولى&#10;نقطة ثانية\"></textarea>\n<button onclick=\"downloadDoc()\">📄 تنزيل مستند</button> <button onclick=\"downloadCsv()\">📊 تنزيل جدول CSV</button> <button onclick=\"downloadSlides()\">🖥️ تنزيل عرض تقديمي</button>\n<br><br><button onclick=\"document.getElementById('pdffile').click()\">📕 تلخيص PDF</button>\n<input type=\"file\" id=\"pdffile\" accept=\"application/pdf\" hidden onchange=\"readPdf(this)\">\n<span id=\"freeOut\" class=\"meta\"></span>\n<br><br>\n<a href=\"https://www.openstreetmap.org\" target=\"_blank\"><button>🗺️ خرائط مجانية</button></a>\n<a href=\"https://translate.google.com\" target=\"_blank\"><button>🌐 ترجمة</button></a>\n<a href=\"https://scholar.google.com\" target=\"_blank\"><button>🎓 بحث علمي</button></a>\n<a href=\"https://pubmed.ncbi.nlm.nih.gov\" target=\"_blank\"><button>🩺 PubMed</button></a>\n<a href=\"https://quran.com\" target=\"_blank\"><button>📖 القرآن</button></a>\n<a href=\"https://sunnah.com\" target=\"_blank\"><button>📚 السنة</button></a>\n</div>\n\n<script>\nconst $ = id => document.getElementById(id);\nasync function loadEngines(){\n  const list = await (await fetch('/api/engines')).json();\n  $('engine').innerHTML = list.map(e =>\n    `<option value=\"${e.id}\" ${e.ready?'':'disabled'}>${e.name} — ${e.model}${e.ready?'':' (بدون مفتاح)'}</option>`).join('');\n}\nasync function loadChats(){\n  const chats = await (await fetch('/api/chats')).json();\n  $('chat').innerHTML = chats.slice(-20).reverse().map(c =>\n    `<div class=\"card\"><div class=\"msg q\">🧑 ${escapeHtml(c.question)}</div>\n     <div class=\"msg\">${escapeHtml(c.answer)}</div>\n     <div class=\"meta\">${c.engine} · ${(c.ms/1000).toFixed(1)} ثانية · ${new Date(c.at).toLocaleString('ar-EG')}</div></div>`).join('');\n}\nfunction escapeHtml(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML;}\n$('send').onclick = async () => {\n  const message = ($('spec').value ? 'تصرّف كخبير '+$('spec').value+': ' : '') + $('q').value.trim();\n  if(afaqVideoIntent($('q').value)){try{await afaqRunVideoRequest($('q').value.trim());}catch(e){$('status').textContent='⚠️ '+e.message;}return;}\n  if(afaqImageEditIntent($('q').value)){afaqShowImageEdit($('q').value.trim());return;}\nif(/صورة|مصغرة|بوستر/.test($('q').value)){$('status').textContent='🎨 بيرسم...';const r=await (await afaqFetchTimeout('/api/image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:$('q').value.trim()+'، عنوان واضح أسفل الصورة لا يحجب المشهد، صورة واضحة معبرة، قناة نفحات العلم والإيمان، لا وجوه أنبياء، لا رموز أو شعارات مخترعة'})})).json();const d=document.createElement('div');d.className='card';d.innerHTML='<img src=\"'+r.image+'\" style=\"width:100%;border-radius:10px\">';$('chat').prepend(d);$('status').textContent='✅ تمت الصورة';return;} if(!message) return;\n  $('status').textContent = 'جارٍ التفكير...';\n  // بطاقة حية تُكتب فيها الإجابة كلمة كلمة فور وصولها\n  const live = document.createElement('div');\n  live.className = 'card';\n  live.innerHTML = `<div class=\"msg q\">🧑 ${escapeHtml(message)}</div><div class=\"msg\"></div><div class=\"meta\"></div>`;\n  $('chat').prepend(live);\n  const liveAnswer = live.children[1], liveMeta = live.children[2];\n  try{\n    const r = await fetch('/api/ask-stream',{method:'POST',headers:{'Content-Type':'application/json'},\n      body:JSON.stringify({engine:$('engine').value,message,search:$('search').checked,\n        password:localStorage.getItem('afaq_password')||''})});\n    if(r.status===401){\n      live.remove();\n      const p = prompt('أدخل كلمة مرور التطبيق:');\n      if(p){localStorage.setItem('afaq_password',p); $('send').click();}\n      return;\n    }\n    if(!r.ok || !r.body) throw new Error('خطأ في الاتصال');\n    const reader = r.body.getReader(), decoder = new TextDecoder();\n    let buf = '', got = false;\n    for(;;){\n      const {done, value} = await reader.read();\n      if(done) break;\n      buf += decoder.decode(value, {stream:true});\n      let i;\n      while((i = buf.indexOf('\\n\\n')) >= 0){\n        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 2);\n        if(!line.startsWith('data:')) continue;\n        const ev = JSON.parse(line.slice(5));\n        if(ev.token){ got = true; liveAnswer.textContent += ev.token; $('status').textContent = '✍️ يكتب الآن...'; }\n        if(ev.error) throw new Error(ev.error);\n        if(ev.done){\n          $('q').value='';\n          $('status').textContent = `⚡ ${ev.engine} في ${(ev.ms/1000).toFixed(1)} ثانية`;\n          liveMeta.textContent = `${ev.engine} · ${(ev.ms/1000).toFixed(1)} ثانية`;\n        }\n      }\n    }\n    if(!got) throw new Error('رد فارغ');\n  }catch(e){\n    if(!liveAnswer.textContent) live.remove();\n    $('status').textContent = '⚠️ ' + e.message + ' (جرّب الأدوات المحلية بالأسفل)';\n  }\n};\n// تثبيت التطبيق على الموبايل + فتح فوري من الكاش\nif('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});\nlet installPrompt = null;\nwindow.addEventListener('beforeinstallprompt', e => {\n  e.preventDefault(); installPrompt = e; $('install').style.display = 'block';\n});\n$('install').onclick = async () => {\n  if(!installPrompt) return;\n  installPrompt.prompt();\n  await installPrompt.userChoice;\n  installPrompt = null; $('install').style.display = 'none';\n};\nfunction doCalc(){\n  let s = $('calc').value.replace(/من/g,'*').replace(/٪/g,'%').trim();\n  const m = s.match(/^([\\d.]+)%\\s*\\*\\s*([\\d.]+)$/);\n  if(m){ $('calcOut').textContent = '= ' + (m[1]/100*m[2]); return; }\n  if(/^[\\d\\s.+\\-*/()]+$/.test(s)){ try{ $('calcOut').textContent = '= ' + Function('return('+s+')')(); return; }catch{} }\n  $('calcOut').textContent = 'صيغة غير مفهومة';\n}\nfunction saveNote(){ localStorage.setItem('afaq_note', $('note').value); $('noteOut').textContent='حُفظت محليًا ✓'; }\n$('note').value = localStorage.getItem('afaq_note')||'';\n$('img').onclick=async()=>{const p=$('q').value.trim();if(!p)return;$('status').textContent='🎨 بيرسم...';const r=await (await fetch('/api/image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:p})})).json();const d=document.createElement('div');d.className='card';d.innerHTML='<img src=\"'+r.image+'\" style=\"width:100%;border-radius:10px\">';$('chat').prepend(d);$('status').textContent='✅ تمت الصورة';};\n$('voice').onclick=()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){alert('الصوت غير مدعوم في هذا المتصفح');return;}const rec=new R();rec.lang='ar-EG';rec.onresult=e=>{$('q').value=e.results[0][0].transcript;$('send').click();};rec.start();};\n$('speak').onclick=()=>{const t=document.querySelector('#chat .msg:not(.q)')?.textContent;if(t){const u=new SpeechSynthesisUtterance(t);u.lang='ar-EG';speechSynthesis.speak(u);}};\n$('tts').onclick=async()=>{const t=$('q').value.trim();if(!t)return;$('status').textContent='🔊 بيجهز الصوت...';const r=await fetch('/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t})});const b=await r.blob();const u=URL.createObjectURL(b);const a=new Audio(u);a.play();const d=document.createElement('div');d.className='card';d.innerHTML='<a href=\"'+u+'\" download=\"afaq-voice.mp3\">⬇️ تنزيل الصوت لليوتيوب</a>';$('chat').prepend(d);$('status').textContent='✅ الصوت جاهز';};\nconst NL=String.fromCharCode(10);\nconst savedChats=()=>{try{return JSON.parse(localStorage.getItem('afaq_chats')||'[]')}catch{return[]}};\nconst renderSaved=()=>{if(document.querySelector('[data-saved]'))return;savedChats().slice().reverse().forEach(c=>{const d=document.createElement('div');d.className='card';d.dataset.saved='1';const q=document.createElement('div');q.className='msg q';q.textContent=c.q;const a=document.createElement('div');a.className='msg';a.textContent=c.a;d.append(q,a);$('chat').append(d);});};\nsetTimeout(renderSaved,2500);\nconst origFetch=window.fetch.bind(window);\nwindow.fetch=async(...args)=>{const r=await origFetch(...args);try{if(String(args[0]).includes('/api/chat')){const body=JSON.parse(args[1]?.body||'{}');r.clone().text().then(txt=>{let a='';txt.split(NL).forEach(line=>{if(line.startsWith('data:')){try{a+=JSON.parse(line.slice(5)).choices?.[0]?.delta?.content||''}catch{}}});if(body.message&&a){const s=savedChats();s.push({q:body.message,a,t:Date.now()});localStorage.setItem('afaq_chats',JSON.stringify(s.slice(-50)));}});}}catch{}return r;};\n$('copy').onclick=async()=>{const t=document.querySelector('#chat .msg:not(.q)')?.textContent||'';if(t){await navigator.clipboard.writeText(t);$('status').textContent='✅ تم نسخ الرد';}};\n$('export').onclick=()=>{const txt=savedChats().map(c=>'س: '+c.q+NL+'ج: '+c.a).join(NL+NL);const u=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='afaq-chats.txt';a.click();URL.revokeObjectURL(u);};\n$('filebtn').onclick=()=>$('file').click();$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const t=await f.text();$('q').value='لخص هذا الملف: '+t.slice(0,12000);$('send').click();};\nlet fs=+localStorage.getItem('afaq_font')||16;const fst=document.createElement('style');document.head.appendChild(fst);const applyFont=()=>{fst.textContent='.msg{font-size:'+fs+'px}';localStorage.setItem('afaq_font',fs);};$('fontplus').onclick=()=>{fs=Math.min(28,fs+2);applyFont();};$('fontminus').onclick=()=>{fs=Math.max(12,fs-2);applyFont();};applyFont();\n$('editimg').onclick=()=>$('imgfile').click();$('imgfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;const prompt=$('q').value.trim()||'حسّن هذه الصورة: ظبط الملامح والألوان، لوّنها إن كانت باهتة، أزل أي تشويش، واجعلها فائقة الجودة مع الحفاظ على نفس الشخص والملامح تمامًا';$('status').textContent='🖼️ بيعدل الصورة...';try{const bmp=await createImageBitmap(f);const scale=Math.min(1,500/Math.max(bmp.width,bmp.height));const c=document.createElement('canvas');c.width=Math.round(bmp.width*scale);c.height=Math.round(bmp.height*scale);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);const data=c.toDataURL('image/jpeg',0.9);const r=await (await fetch('/api/image-edit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,image:data})})).json();if(!r.image)throw new Error(r.error||'تعذر التعديل');const d=document.createElement('div');d.className='card';d.innerHTML='<img src=\"'+r.image+'\" style=\"width:100%;border-radius:10px\"><br><a href=\"'+r.image+'\" download=\"afaq-edited.jpg\">⬇️ تنزيل الصورة المعدلة</a>';$('chat').prepend(d);$('status').textContent='✅ تم تعديل الصورة';}catch(err){$('status').textContent='⚠️ '+err.message;}};\n// ===== صناعة فيديو قصير بكتابة متزامنة مع الصوت (مثل يوتيوب) =====\nfunction afaqPhrases(text){\n  const parts = text.replace(/\\s+/g,' ').split(/(?<=[.!؟?،؛:])\\s+/).filter(Boolean);\n  const out=[];\n  for(const part of parts){\n    const w=part.split(' ').filter(Boolean);\n    for(let i=0;i<w.length;i+=5) out.push(w.slice(i,i+5).join(' '));\n  }\n  return out.length?out:[text];\n}\nfunction afaqTimings(phrases,duration){\n  const weights=phrases.map(p=>Math.max(2,p.replace(/[ً-ٰٟ]/g,'').length));\n  const total=weights.reduce((a,b)=>a+b,0); let t=0;\n  return phrases.map((text,i)=>{const d=duration*weights[i]/total;const r={text,start:t,end:t+d};t+=d;return r;});\n}\nfunction afaqSrtTime(sec){const h=String(Math.floor(sec/3600)).padStart(2,'0'),mi=String(Math.floor(sec%3600/60)).padStart(2,'0'),se=String(Math.floor(sec%60)).padStart(2,'0'),ms=String(Math.round(sec%1*1000)).padStart(3,'0');return h+':'+mi+':'+se+','+ms;}\nfunction afaqWrap(ctx,text,maxW){\n  const words=text.split(' '),lines=[];let line='';\n  for(const w of words){const test=line?line+' '+w:w;if(ctx.measureText(test).width>maxW&&line){lines.push(line);line=w;}else line=test;}\n  if(line)lines.push(line);return lines;\n}\nfunction afaqVStatus(t){const e=$('vstatus');if(e){e.style.display='block';e.textContent=t;e.scrollIntoView({behavior:'smooth',block:'center'});}const st=$('status');if(st)st.textContent=t;}\nasync function afaqFetchTimeout(url,opts,ms){const c=new AbortController();const id=setTimeout(()=>c.abort(),ms);try{return await fetch(url,Object.assign({},opts,{signal:c.signal}));}finally{clearTimeout(id);}}\nasync function afaqMakeVideo(script){\n  script=(script||'').trim();\n  if(script.length<10){alert('اكتب موضوع الفيديو أو نصه أولًا، مثال: اعمل فيديو عن قصة موسى والخضر وضع الصوت والكتابة ومشاهد متوافقة مع الصوت');return;}\n  if(!window.MediaRecorder){alert('متصفحك لا يدعم تسجيل الفيديو، جرّب كروم');return;}\n  try{\n    const scenes=afaqScenes(script);\n    afaqVStatus('🎬 1/3 بيجهز مشهدًا لكل جملة من القصة...');\n    try{\n      const pr=await (await afaqFetchTimeout('/api/scene-prompts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sentences:scenes.map(x=>x.text)})},45000)).json();\n      if(pr.prompts) scenes.forEach((sc,i)=>sc.prompt=pr.prompts[i]||'');\n    }catch(e){}\n    for(let i=0;i<scenes.length;i++){\n      const sc=scenes[i];\n      afaqVStatus('🎬 1/3 بيرسم المشهد '+(i+1)+' من '+scenes.length+'...');\n      const base=sc.prompt||('cinematic scene illustrating: '+sc.text.slice(0,200));\n      for(const p of [base, base.split(',').slice(0,4).join(',')]){\n        try{\n          const r=await (await afaqFetchTimeout('/api/image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:p+', vertical 9:16 cinematic photorealistic, golden light, people seen from behind, no visible faces, no prophet faces, no text, no watermark'})},40000)).json();\n          if(r.image){const im=new Image();await new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=r.image;});sc.img=im;break;}\n        }catch(e){}\n      }\n    }\n    // أي مشهد فشل رسمه يستخدم أقرب مشهد ناجح\n    let lastImg=null; for(const sc of scenes){ if(sc.img) lastImg=sc.img; else sc.img=lastImg; }\n    if(!lastImg){ const any=scenes.find(x=>x.img); if(any) scenes.forEach(x=>x.img=x.img||any.img); }\n    afaqVStatus('🔊 2/3 بيجهز الصوت...');\n    const tr=await afaqFetchTimeout('/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:script})},90000);\n    if(!tr.ok)throw new Error('تعذر تجهيز الصوت، جرّب نصًا أقصر أو أعد المحاولة');\n    const audioBuf=await tr.arrayBuffer();\n    const AC=window.AudioContext||window.webkitAudioContext;\n    const actx=new AC(); await actx.resume();\n    const buffer=await actx.decodeAudioData(audioBuf.slice(0));\n    const duration=buffer.duration;\n    const timings=afaqTimings(afaqPhrases(script),duration);\n    const W=720,H=1280,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;\n    const ctx=canvas.getContext('2d');\n    const stream=canvas.captureStream(30);\n    const dest=actx.createMediaStreamDestination();\n    const src=actx.createBufferSource();src.buffer=buffer;src.connect(dest);src.connect(actx.destination);\n    dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));\n    const mime=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))||'';\n    const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:4000000}:undefined);\n    const chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};\n    const done=new Promise(res=>rec.onstop=res);\n    afaqVStatus('🎬 3/3 بيصنع الفيديو والكتابة المتزامنة... لا تغلق الصفحة');\n    rec.start(250);\n    const t0=actx.currentTime+0.15;src.start(t0);\n    await new Promise(resolve=>{\n      function draw(){\n        const t=actx.currentTime-t0;\n        // خلفية متحركة (زوم بطيء)\n        const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#12244d');grad.addColorStop(1,'#050a18');\n        ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);\n        const frac=duration>0?Math.min(1,Math.max(0,t/duration)):0;\n        let si=scenes.findIndex(x=>frac>=x.from&&frac<x.to); if(si<0)si=scenes.length-1;\n        const drawScene=(sc,alpha)=>{\n          if(!sc||!sc.img)return;\n          const local=sc.to>sc.from?Math.min(1,Math.max(0,(frac-sc.from)/(sc.to-sc.from))):0;\n          const zoom=1.08+0.12*local;\n          const scale=Math.max(W/sc.img.width,H/sc.img.height)*zoom;\n          const dw=sc.img.width*scale,dh=sc.img.height*scale;\n          ctx.globalAlpha=alpha;\n          const pan=(scenes.indexOf(sc)%2?1:-1)*(local-0.5)*46;ctx.drawImage(sc.img,(W-dw)/2+pan,(H-dh)/2+(local-0.5)*-26,dw,dh);\n          ctx.globalAlpha=1;\n        };\n        drawScene(scenes[si],1);\n        const nxt=scenes[si+1];\n        if(nxt&&duration>0){\n          const remain=(scenes[si].to-frac)*duration;\n          if(remain<0.6) drawScene(nxt,1-remain/0.6);\n        }\n        if(scenes[si]&&scenes[si].img){ctx.fillStyle='rgba(3,8,20,0.35)';ctx.fillRect(0,0,W,H);}\n        // عنوان القناة\n        ctx.textAlign='center';ctx.direction='rtl';\n        ctx.font='bold 40px system-ui,sans-serif';ctx.fillStyle='#f7c948';\n        ctx.shadowColor='rgba(0,0,0,.8)';ctx.shadowBlur=8;\n        ctx.fillText('نفحات العلم والإيمان',W/2,84);\n        // الكتابة المتزامنة مع الصوت\n        const cur=timings.find(x=>t>=x.start&&t<x.end)||timings[timings.length-1];\n        if(cur&&t>=0){\n          ctx.font='bold 58px system-ui,sans-serif';\n          const lines=afaqWrap(ctx,cur.text,W-110);\n          const lh=80,boxH=lines.length*lh+44,boxY=H-250-boxH;\n          ctx.shadowBlur=0;ctx.fillStyle='rgba(0,0,0,0.68)';\n          if(ctx.roundRect){ctx.beginPath();ctx.roundRect(34,boxY,W-68,boxH,24);ctx.fill();}else ctx.fillRect(34,boxY,W-68,boxH);\n          ctx.fillStyle='#ffffff';ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=6;\n          lines.forEach((ln,i)=>ctx.fillText(ln,W/2,boxY+66+i*lh));\n        }\n        // شريط تقدم\n        ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(0,H-14,W,14);\n        ctx.fillStyle='#f7c948';ctx.fillRect(0,H-14,W*Math.min(1,Math.max(0,t/duration)),14);\n        if(t<duration+0.35)requestAnimationFrame(draw);else resolve();\n      }\n      draw();\n    });\n    rec.stop();await done;actx.close();\n    const type=mime||'video/webm',ext=type.includes('mp4')?'mp4':'webm';\n    const blob=new Blob(chunks,{type});const url=URL.createObjectURL(blob);\n    const srt=timings.map((x,i)=>(i+1)+'\\n'+afaqSrtTime(x.start)+' --> '+afaqSrtTime(x.end)+'\\n'+x.text).join('\\n\\n');\n    const srtUrl=URL.createObjectURL(new Blob([srt],{type:'text/plain;charset=utf-8'}));\n    const d=document.createElement('div');d.className='card';\n    d.innerHTML='<video src=\"'+url+'\" controls playsinline style=\"width:100%;max-height:70vh;border-radius:10px;background:#000\"></video><br>'+\n      '<a href=\"'+url+'\" download=\"afaq-video.'+ext+'\">⬇️ تنزيل الفيديو لليوتيوب</a> · '+\n      '<a href=\"'+srtUrl+'\" download=\"afaq-captions.srt\">⬇️ تنزيل ملف الترجمة SRT</a>'+\n      '<div class=\"meta\">الكتابة محروقة ومتزامنة مع الصوت، وملف SRT لرفعه ترجمة على يوتيوب</div>';\n    $('chat').prepend(d);\n    afaqVStatus('✅ الفيديو جاهز ('+Math.round(duration)+' ثانية)');\n  }catch(err){afaqVStatus('⚠️ '+err.message);}\n};\n\n// ===== فهم طلب الفيديو بالكلام وتنفيذه مباشرة =====\nfunction afaqNorm(t){return (t||'').replace(/[ً-ٰٟ]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/\\s+/g,' ').trim();}\nfunction afaqVideoIntent(text){\n  const t=afaqNorm(text);\n  if(!/(فيديو|شورت|ريل)/.test(t))return false;\n  if(/^(كيف|ازاي|ازاى|ما هي طريقه|طريقه|شرح|اشرح|علمني)/.test(t))return false; // سؤال شرح لا تنفيذ\n  const action=/(اعمل|اصنع|انشئ|انشي|جهز|حول|ضع|ضيف|اضف|ركب|سوي|نفذ|انتج|صمم|عمل)/.test(t);\n  const parts=/(الصوت|الكتابة|الكتابة|ترجمة|مشاهد|متوافقة|متزامنة)/.test(t);\n  return action||parts;\n}\nfunction afaqVideoTopic(text){\n  let t=' '+text.trim()+' ';\n  // نص جاهز بعد نقطتين أو بعد \"النص التالي\"\n  const colon=t.match(/(?:النص التالي|التالي|هذا النص)\\s*[:：]\\s*([\\s\\S]{40,})/);\n  if(colon)return {script:colon[1].trim()};\n  const strips=[\n    /(اعمل|اصنع|انشئ|جهز|حول|نفذ|انتج|صمم)\\s+(ليا\\s+|لى\\s+|لي\\s+)?(فيديو|شورت|ريل)\\s*(قصير\\s*)?/g,\n    /(و\\s*)?(ضع|ضيف|اضف|ركب|حط)\\s+(الصوت|صوت)[^،,.]*/g,\n    /(و\\s*)?(الكتابة|كتابة|ترجمة)\\s+(عليه|عليها|متزامنة[^،,.]*|توافق[^،,.]*)/g,\n    /(و\\s*)?(انشاء|إنشاء|عمل|اصنع|اعمل)?\\s*مشاهد\\s+متوافقة[^،,.]*/g,\n    /(و\\s*)?مشاهد\\s+(متوافقة|توافق)[^،,.]*/g,\n    /مثل\\s+فيديوهات\\s+يوتيوب/g,/مثل\\s+يوتيوب/g,/بدقة/g,/يفهم\\s+الامر[^،,.]*/g,/ينفذه[^،,.]*/g,\n    /(و\\s*)?(الصوت|الكتابة)\\s+له/g,\n    /\\s*مع\\s+(الصوت|الكتابة|ترجمة)[^،,.]*/g,\n    /\\s*والكتابة\\s+المتزامنة/g\n  ];\n  for(const r of strips)t=t.replace(r,' ');\n  t=t.replace(/\\s+/g,' ').replace(/^[\\s،,.و]+|[\\s،,.]+$/g,'').trim();\n  t=t.replace(/^عن\\s+/,'').trim();\n  if(t.length>=140)return {script:t};       // نص طويل جاهز للتعليق\n  if(t.length>=3)return {topic:t};          // موضوع فقط: نكتب النص\n  return {};\n}\nfunction afaqScenes(script){\n  let sentences=script.replace(/\\s+/g,' ').split(/(?<=[.!؟?])\\s+/).filter(x=>x.trim().length>2); if(sentences.length<3) sentences=script.replace(/\\s+/g,' ').split(/(?<=[.!؟?،])\\s*/).filter(x=>x.trim().length>8);\n  const parts=sentences.length?sentences:[script];\n  const n=Math.min(6,parts.length);\n  const groups=Array.from({length:n},()=>[]);\n  parts.forEach((x,i)=>groups[Math.min(n-1,Math.floor(i*n/parts.length))].push(x));\n  const scenes=groups.filter(g=>g.length).map(g=>({text:g.join(' '),img:null}));\n  const weights=scenes.map(x=>Math.max(4,x.text.replace(/[ً-ٰٟ]/g,'').length));\n  const total=weights.reduce((a,b)=>a+b,0);let acc=0;\n  scenes.forEach((x,i)=>{x.from=acc/total;acc+=weights[i];x.to=acc/total;});\n  scenes[scenes.length-1].to=1;\n  return scenes;\n}\nasync function afaqRunVideoRequest(req){\n  const got=afaqVideoTopic(req);\n  let script=got.script||'';\n  if(!script&&got.topic){\n    afaqVStatus('🎬 فهمت طلبك، بكتب نص الفيديو عن: '+got.topic);\n    const r=await (await fetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},\n      body:JSON.stringify({engine:$('engine').value,search:$('search').checked,\n        password:localStorage.getItem('afaq_password')||'',\n        message:'اكتب نص تعليق صوتي لفيديو قصير حوالي 40 ثانية عن: '+got.topic+' — بالتشكيل الكامل، جمل قصيرة متتابعة تبدأ بخطاف مشوق، من مصادر موثوقة، بدون عنوان وبدون شرح وبدون ترقيم وبدون أي كلام إضافي، النص فقط.'})})).json();\n    script=(r.answer||'').replace(/[#*>`]/g,'').replace(/^\\s*[-–]\\s*/gm,'').trim();\n    if(script.length<20)throw new Error('تعذر كتابة نص الفيديو، جرّب مرة أخرى');\n    const d=document.createElement('div');d.className='card';\n    d.innerHTML='<div class=\"msg q\">🎬 نص الفيديو</div><div class=\"msg\"></div>';\n    d.children[1].textContent=script;$('chat').prepend(d);\n  }\n  if(!script){alert('اكتب موضوع الفيديو، مثال: اعمل فيديو عن قصة موسى والخضر وضع الصوت والكتابة ومشاهد متوافقة مع الصوت');return;}\n  $('q').value=script;\n  await afaqMakeVideo(script);\n}\n$('makevideo').onclick=async()=>{\n  const v=$('q').value.trim();\n  if(v.length<10){afaqVStatus('⚠️ اكتب نص الفيديو أو موضوعه في المربع أولًا');return;}\n  const btn=$('makevideo');btn.disabled=true;btn.textContent='⏳ جاري صناعة الفيديو...';\n  afaqVStatus('🎬 بدأ التنفيذ من النص المكتوب... سيب الصفحة مفتوحة');\n  try{\n    if(afaqVideoIntent(v)&&v.length<140)await afaqRunVideoRequest(v);\n    else await afaqMakeVideo(v);\n  }catch(e){afaqVStatus('⚠️ '+(e&&e.name==='AbortError'?'النت بطيء وانتهت المهلة، أعد المحاولة':(e.message||e)));}\n  btn.disabled=false;btn.textContent='🎬 صناعة فيديو';\n};\n\n// ===== فهم طلب تحسين/تعديل صورة وتنفيذه هنا، لا ترشيح أدوات خارجية =====\nfunction afaqImageEditIntent(text){\n  const t=afaqNorm(text).replace(/ة/g,'ه');\n  if(!t)return false;\n  // سؤال نظري صريح (شرح/تاريخ/مقارنة) يبقى إجابة، بشرط ألا يرشح أدوات خارجية\n  if(/^(اشرح|شرح|ما تاريخ|تاريخ|قارن|مقارنه|ما هي تقنيه|كيف يعمل|ما الفرق)/.test(t))return false;\n  // إنشاء صورة جديدة (لا تعديل) يبقى رسمًا: «اعمل صورة بجودة عالية»\n  const gen=/(اعمل|اصنع|انشئ|انشي|ارسم|ولد|انشاء|صمم)/.test(t);\n  const editVerb=/(تحسين|حسن|تعديل|عدل|ظبط|ضبط|اصلاح|اصلح|ترميم|تنقيه)/.test(t);\n  if(gen&&!editVerb&&!/(تشويش|خلفيه|تلوين)/.test(t))return false;\n  const noun=/(صور|صوره|صورتي|صورتك|صورتها|صورته|صوري)/.test(t);\n  const edit=editVerb||/(تشويش|تلوين|لونها|جوده|دقه|وضوح|باهته|ازاله|شيل|حذف|قص الص|تكبير الص)/.test(t)\n    ||/(غير|تغيير|بدل|خلي|حط|ظبط|ضبط)[^،,.]{0,20}(خلفيه|الوان)/.test(t)\n    ||/(خلفيه|الوان)[^،,.]{0,20}(غير|تغيير|بدل|خلي|معمل|جديده)/.test(t);\n  if(noun&&edit)return true;\n  // بلا كلمة «صورة»: «ظبط الملامح وشيل التشويش» / «غير الخلفية لمعمل تحاليل»\n  if(/(تشويش|ملامح)/.test(t)&&/(ظبط|ضبط|شيل|ازاله|حسن|تحسين|عدل)/.test(t))return true;\n  if(/(غير|بدل|خلي|حط)/.test(t)&&/خلفيه/.test(t))return true;\n  return false;\n}\nfunction afaqShowImageEdit(req){\n  req=(req||'').trim();\n  const base='حسّن هذه الصورة: ظبط الملامح والألوان، لوّنها إن كانت باهتة، أزل أي تشويش، واجعلها فائقة الجودة مع الحفاظ على نفس الشخص والملامح تمامًا';\n  // طلب خاص (خلفية/تلوين/قص...) يُضاف للتعليمة، والسؤال العام يأخذ التعليمة الافتراضية\n  const specific=/(خلفيه|خلفية|معمل|لون|تلوين|قص|ازاله|إزالة|شيل|حذف|غير|بدل)/.test(req);\n  $('q').value=specific?base+'، ونفّذ أيضًا: '+req:base;\n  const d=document.createElement('div');d.className='card';\n  d.innerHTML='<div class=\"msg q\">🖼️ تحسين وتعديل الصورة</div>'+\n    '<div class=\"msg\">أقدر أنفّذها هنا بنفسي من غير أي أدوات خارجية. اضغط الزر واختر الصورة من موبايلك، وأنا أحسّن جودتها وأظبط الملامح والألوان وأشيل التشويش.</div>';\n  const b=document.createElement('button');\n  b.textContent='🖼️ تعديل صورة — اختر الصورة';\n  b.style.cssText='width:100%;padding:16px;font-size:18px;margin-top:10px';\n  b.onclick=()=>$('imgfile').click();\n  d.appendChild(b);\n  const tools=document.createElement('div');tools.className='meta';tools.style.marginTop='10px';\n  tools.innerHTML='أدوات مثبتة عندك كروابط (التنفيذ هنا أولًا، والمجاني فقط): '+\n    'مجاني حقيقي: <a href=\"https://www.photopea.com\" target=\"_blank\">Photopea</a> · <a href=\"https://pixlr.com\" target=\"_blank\">Pixlr</a> · <a href=\"https://cleanup.pictures\" target=\"_blank\">Cleanup</a> · <a href=\"https://clipdrop.co\" target=\"_blank\">Clipdrop</a> · <a href=\"https://www.pixelcut.ai\" target=\"_blank\">Pixelcut</a> · <a href=\"https://www.upscale.media\" target=\"_blank\">Upscale.media</a> · <a href=\"https://www.adobe.com/express/\" target=\"_blank\">Adobe Express</a> · <a href=\"https://www.gimp.org\" target=\"_blank\">GIMP</a> · <a href=\"https://www.darktable.org\" target=\"_blank\">darktable</a> · <a href=\"https://www.rawtherapee.com\" target=\"_blank\">RawTherapee</a> · <a href=\"https://krita.org\" target=\"_blank\">Krita</a> · <a href=\"https://upscayl.org\" target=\"_blank\">Upscayl</a> · <a href=\"https://unlimited.waifu2x.net\" target=\"_blank\">waifu2x</a> · <a href=\"https://www.getpaint.net\" target=\"_blank\">Paint.NET</a> — وبعضها بحصة يومية أو حد دقة، لا دفع أبدًا. مدفوع/محدود: '+\n    '<a href=\"https://www.fotor.com\" target=\"_blank\">Fotor</a> · '+\n    '<a href=\"https://www.topazlabs.com/topaz-gigapixel\" target=\"_blank\">Topaz Gigapixel</a> · '+\n    '<a href=\"https://letsenhance.io\" target=\"_blank\">LetsEnhance</a> · '+\n    '<a href=\"https://www.adobe.com/products/photoshop-lightroom.html\" target=\"_blank\">Lightroom</a> · '+\n    '<a href=\"https://www.dxo.com/dxo-photolab/\" target=\"_blank\">DxO PhotoLab</a>';\n  d.appendChild(tools);\n  $('chat').prepend(d);\n  $('status').textContent='🖼️ اختر الصورة وأنا أنفّذ فورًا';\n  // تنفيذ مباشر: فتح اختيار الصورة الآن، والزر يبقى ظاهرًا إن أُلغي الاختيار\n  $('imgfile').click();\n}\n\n\n// === Edge Gallery features (free) ===\nfunction afaqShow(t){const d=document.createElement('div');d.className='card msg';d.textContent=t;$('chat').prepend(d);return d;}\n$('temp').oninput=e=>$('tempval').textContent=e.target.value;\n$('runpreset').onclick=()=>{const p=$('preset').value;if(!p)return;$('q').value=($('think').checked?'فكّر خطوة بخطوة باختصار ثم أعط الخلاصة. ':'')+p+$('q').value;$('send').click();};\n$('askimg').onclick=()=>$('askimgfile').click();\n$('askimgfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;\n const q=$('q').value.trim()||'صف هذه الصورة بالتفصيل بالعربية، واقرأ أي نص مكتوب فيها، واذكر ما يفيدني منها.';\n const card=afaqShow('🔍 بحلّل الصورة…');\n const img=await new Promise(r=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');const sc=Math.min(1,1024/Math.max(i.width,i.height));c.width=i.width*sc;c.height=i.height*sc;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',0.85));};i.src=URL.createObjectURL(f);});\n try{const res=await fetch('/api/ask-image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image:img,question:q})});\n const d=await res.json();card.textContent=d.answer||('⚠️ '+(d.error||'تعذر التحليل'));}catch(err){card.textContent='⚠️ '+err.message;}};\n$('scribe').onclick=()=>$('audiofile').click();\n$('audiofile').onchange=async e=>{const f=e.target.files[0];if(!f)return;\n const card=afaqShow('🎙️ بفرّغ الصوت…');\n const fd=new FormData();fd.append('file',f);fd.append('translate',$('q').value.includes('ترجم')?'1':'');\n try{const res=await fetch('/api/transcribe',{method:'POST',body:fd});\n const d=await res.json();card.textContent=d.text?('📝 '+d.text):('⚠️ '+(d.error||'تعذر التفريغ'));}catch(err){card.textContent='⚠️ '+err.message;}};\n$('garden').onclick=()=>{let g=JSON.parse(localStorage.getItem('afaqGarden')||'[]');\n const act=prompt('🌱 حديقتك: '+ (g.length?g.join(' '):'فارغة') +'\\nاكتب: ازرع وردة / اسقِ / احصد');if(!act)return;\n if(act.includes('ازرع'))g.push('🌸');else if(act.includes('اسق'))g=g.map(x=>x==='🌸'?'🌷':x);\n else if(act.includes('احصد')){afaqShow('🧺 حصدت '+g.length+' زهرة!');g=[];}\n localStorage.setItem('afaqGarden',JSON.stringify(g));afaqShow('🌱 حديقتك الآن: '+(g.join(' ')||'فارغة'));};\nwindow.addEventListener('offline',()=>afaqShow('📴 بلا نت: المحادثات المحفوظة والملاحظات والحديقة تعمل، والذكاء يعود مع النت.'));\n\nloadEngines(); loadChats();\nif('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});\ndocument.getElementById('ptcf').onclick=function(){var q=document.getElementById('q');q.value='أنت [الدور: مثال صانع شورتات لقناة نفحات العلم والإيمان].\\nالمهمة: [اكتب/لخّص/قارن...]\\nالسياق: [الجمهور والهدف والقيود والمصادر]\\nالشكل: [نقاط/جدول/طول/نص جاهز للنسخ]';q.focus();};function saveMemory(){localStorage.setItem('afaq_memory',document.getElementById('memory').value);document.getElementById('freeOut').textContent='اتحفظت على جهازك ✅';}\nfunction useMemory(){var m=localStorage.getItem('afaq_memory')||document.getElementById('memory').value;var q=document.getElementById('q');q.value=(m?('معلومات عني: '+m+'\\n'):'')+q.value;q.focus();}\nfunction renderTodos(){var t=JSON.parse(localStorage.getItem('afaq_todos')||'[]');document.getElementById('todoList').textContent=t.map(function(x,i){return (i+1)+'. '+x;}).join('\\n');}\nfunction addTodo(){var v=document.getElementById('todo').value.trim();if(!v)return;var t=JSON.parse(localStorage.getItem('afaq_todos')||'[]');t.push(v);localStorage.setItem('afaq_todos',JSON.stringify(t));document.getElementById('todo').value='';renderTodos();}\nfunction dl(name,content,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:type}));a.download=name;a.click();}\nfunction downloadDoc(){var t=document.getElementById('doc').value;dl('afaq-document.doc','<html dir=\"rtl\"><meta charset=\"utf-8\"><body style=\"font-family:sans-serif;line-height:1.9\">'+t.split('\\n').map(function(x){return '<p>'+x.replace(/</g,'&lt;')+'</p>';}).join('')+'</body></html>','application/msword');}\nfunction downloadCsv(){dl('afaq-table.csv','\\ufeff'+document.getElementById('doc').value,'text/csv;charset=utf-8');}\nfunction downloadSlides(){var lines=document.getElementById('doc').value.split('\\n').filter(Boolean);var slides=lines.map(function(x){return '<section style=\"min-height:90vh;display:flex;align-items:center;justify-content:center;font-size:42px;text-align:center;padding:30px;border-bottom:8px solid #f7c948\">'+x.replace(/</g,'&lt;')+'</section>';}).join('');dl('afaq-slides.html','<html dir=\"rtl\"><meta charset=\"utf-8\"><body style=\"font-family:sans-serif;background:#0b1220;color:#fff;margin:0\">'+slides+'</body></html>','text/html;charset=utf-8');}\nasync function readPdf(input){var f=input.files[0];if(!f)return;var out=document.getElementById('freeOut');out.textContent='بقرأ PDF...';try{var pdfjs=await import('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.worker.min.mjs';var pdf=await pdfjs.getDocument({data:await f.arrayBuffer()}).promise;var text='';for(var p=1;p<=Math.min(pdf.numPages,20);p++){var page=await pdf.getPage(p);var tc=await page.getTextContent();text+=tc.items.map(function(i){return i.str;}).join(' ')+'\\n';}document.getElementById('q').value='لخص ملف PDF التالي بالعربية مع أهم النقاط:\\n'+text.slice(0,12000);out.textContent='جاهز، اضغط إرسال ✅';}catch(e){out.textContent='تعذر قراءة PDF، جرّب ملفًا أصغر.';}}\ndocument.getElementById('memory').value=localStorage.getItem('afaq_memory')||'';renderTodos();\n// --- Smart free improvements (2026-12-18) ---\n(function(){\n var card=document.createElement('div');card.className='card';\n card.innerHTML='<h3>✨ تحسينات سريعة مجانية</h3>'\n +'<p class=\"meta\">طول الرد:</p>'\n +'<button data-len=\"أجب باختصار شديد في سطرين كحد أقصى: \">مختصر</button> '\n +'<button data-len=\"أجب بوضوح وباختصار متوسط مع أهم النقاط: \">متوسط</button> '\n +'<button data-len=\"أجب بتفصيل كامل مع أمثلة وخطوات عملية: \">مفصّل</button>'\n +'<p class=\"meta\">متابعة على آخر رد:</p>'\n +'<button data-follow=\"لخّص إجابتك السابقة في نقاط قصيرة جدًا.\">لخّص</button> '\n +'<button data-follow=\"بسّط إجابتك السابقة بلغة سهلة ومثال من الحياة اليومية.\">بسّط بمثال</button> '\n +'<button data-follow=\"حوّل إجابتك السابقة إلى خطوات عملية مرقمة أبدأ بها الآن.\">خطوات عملية</button> '\n +'<button data-follow=\"ترجم إجابتك السابقة إلى الإنجليزية ترجمة دقيقة.\">ترجم إنجليزي</button> '\n +'<button id=\"washare\">📲 شارك آخر رد واتساب</button>'\n +'<p class=\"meta\">📅 تحويل التاريخ للهجري:</p><input type=\"date\" id=\"hdate\"><button id=\"hconv\">حوّل</button><div id=\"hout\" class=\"msg\"></div>'\n +'<p class=\"meta\">🧪 محوّل وحدات تحاليل (تقريبي، للتأكد راجع المعمل):</p>'\n +'<select id=\"labkind\"><option value=\"18.01559|mmol/L\">سكر mg/dL ← mmol/L</option><option value=\"38.67|mmol/L\">كوليسترول mg/dL ← mmol/L</option><option value=\"88.57|mmol/L\">دهون ثلاثية mg/dL ← mmol/L</option><option value=\"-88.4|µmol/L\">كرياتينين mg/dL ← µmol/L</option></select>'\n +'<input type=\"number\" id=\"labval\" placeholder=\"القيمة\"><button id=\"labconv\">حوّل</button><div id=\"labout\" class=\"msg\"></div>';\n document.body.appendChild(card);\n var q=document.getElementById('q');\n card.querySelectorAll('[data-len]').forEach(function(b){b.onclick=function(){q.value=b.dataset.len+q.value.replace(/^(أجب باختصار شديد في سطرين كحد أقصى: |أجب بوضوح وباختصار متوسط مع أهم النقاط: |أجب بتفصيل كامل مع أمثلة وخطوات عملية: )/,'');q.focus();};});\n card.querySelectorAll('[data-follow]').forEach(function(b){b.onclick=function(){q.value=b.dataset.follow;document.getElementById('send').click();};});\n document.getElementById('washare').onclick=function(){var m=document.querySelectorAll('.msg');var t=m.length?m[m.length-1].textContent:'';window.open('https://wa.me/?text='+encodeURIComponent(t.slice(0,1500)),'_blank');};\n document.getElementById('hconv').onclick=function(){var v=document.getElementById('hdate').value;if(!v)return;var d=new Date(v+'T12:00:00');document.getElementById('hout').textContent=new Intl.DateTimeFormat('ar-SA-u-ca-islamic',{dateStyle:'full'}).format(d);};\n document.getElementById('labconv').onclick=function(){var p=document.getElementById('labkind').value.split('|');var f=parseFloat(p[0]);var v=parseFloat(document.getElementById('labval').value);if(isNaN(v))return;var r=f<0?v*Math.abs(f):v/f;document.getElementById('labout').textContent=v+' = '+r.toFixed(2)+' '+p[1];};\n})();\n\n\n// ===== 📣 إدارة يوتيوب والسوشيال والنشر (v18) =====\n(function(){\n// SM-PURE-START\nfunction smBuildText(topic,link,kind){\n  topic=(topic||'').trim(); link=(link||'').trim();\n  var head = kind==='book' ? '📚 كتاب جديد من قناة نفحات العلم والإيمان'\n    : kind==='short' ? '🎬 شورت جديد من قناة نفحات العلم والإيمان'\n    : kind==='post' ? '🌿 منشور جديد من نفحات العلم والإيمان'\n    : '🎬 حلقة جديدة من قناة نفحات العلم والإيمان';\n  var lines=[head];\n  if(topic) lines.push(topic);\n  lines.push('شاهد وشارك الأجر مع من تحب 🤲');\n  if(link) lines.push(link);\n  lines.push('قناة نفحات العلم والإيمان: https://www.youtube.com/@نفحات_العلم_والإيمان');\n  lines.push('#نفحات_العلم_والإيمان #قصص_الأنبياء #قرآن');\n  return lines.join('\\n');\n}\nfunction smShareUrls(text,link){\n  var t=encodeURIComponent(text), u=encodeURIComponent(link||'');\n  return {\n    youtube:'https://studio.youtube.com/channel/UCbHu6vK6QTfh3eYl3qqAUcA/videos/upload',\n    analytics:'https://studio.youtube.com/channel/UCbHu6vK6QTfh3eYl3qqAUcA/analytics',\n    facebook:'https://www.facebook.com/sharer/sharer.php?u='+u+'&quote='+t,\n    fbpage:'https://www.facebook.com/Whiffssciencefaith',\n    instagram:'https://www.instagram.com/hamam_elsayed_hb/',\n    threads:'https://www.threads.net/intent/post?text='+t,\n    tiktok:'https://www.tiktok.com/upload',\n    x:'https://x.com/intent/post?text='+t,\n    telegram:'https://t.me/share/url?url='+u+'&text='+t,\n    tgchannel:'https://t.me/nafahat_aleilm',\n    whatsapp:'https://wa.me/?text='+t,\n    wachannel:'https://whatsapp.com/channel/0029VbEJYEy1SWt5CchewR1i'\n  };\n}\nfunction smPackPrompt(topic,link,kind){\n  return 'تصرّف كمدير قناة يوتيوب وصفحات تواصل لقناة نفحات العلم والإيمان، وجهّز حزمة نشر كاملة جاهزة للنسخ عن: '\n    +(topic||'الموضوع الذي أكتبه بعدها')+(link?(' — الرابط: '+link):'')\n    +' (النوع: '+(kind||'video')+'). الحزمة: 1) عنوان يوتيوب بمفارقة أو سؤال خطّاف (أقل من 100 حرف) و3 بدائل. '\n    +'2) وصف يوتيوب فيه رابط القناة وهاشتاج #نفحات_العلم_والإيمان وفصول إن أمكن. 3) وسوم. 4) تعليق مثبت بسؤال للجمهور ووعد محدد بالحلقة التالية. '\n    +'5) نص صورة مصغرة قصير على جانب الصورة لا يحجب المشهد، بلا وجوه أنبياء (هالة نور). '\n    +'6) نصوص جاهزة: فيسبوك، إنستغرام، ثريدز، تيك توك، X، تيليجرام، قناة واتساب. '\n    +'7) نسخ قصيرة بالإنجليزية والفرنسية والألمانية للجروبات الأجنبية مع ذكر أن الفيديوهات مترجمة تلقائيًا. '\n    +'8) أول ثانيتين للشورت بالمفارقة نفسها لا مقدمة. مصادر موثوقة منسوبة فقط، ولا وعد بعدد مشاهدات.';\n}\n// SM-PURE-END\nvar GROUPS=[\n ['قصص الأنبياء','https://facebook.com/groups/453167596457468'],\n ['قصص الانبياء محمد قدوتنا','https://facebook.com/groups/414506098715528'],\n ['قصص الانبياء','https://facebook.com/groups/1485057141796088'],\n ['قصص الانبياء','https://facebook.com/groups/210173779532536'],\n ['PCS جدة السعودية','https://facebook.com/groups/202383833115292'],\n ['تحميل كتب حصرية PDF','https://facebook.com/groups/225354624848158'],\n ['المدينة المنورة ♦ أرض الخير','https://facebook.com/groups/354658418212594'],\n ['Free Kindle Books','https://facebook.com/groups/206281933065335'],\n ['Books For Children!','https://facebook.com/groups/157091004409684'],\n ['DMV Muslim','https://facebook.com/groups/dmvmuslim'],\n ['Muslims of New York','https://facebook.com/groups/1379141965483710'],\n ['Houston Muslim Community','https://facebook.com/groups/497647060570601'],\n ['Surrey Muslims','https://facebook.com/groups/779718747161424'],\n ['Muslims of Vancouver','https://facebook.com/groups/133882286796306'],\n ['Islamic Center of Quebec','https://facebook.com/groups/6138124821']\n];\nvar card=document.createElement('div');card.className='card';\ncard.innerHTML='<h3>📣 إدارة يوتيوب والسوشيال والنشر</h3>'\n +'<p class=\"meta\">اكتب الموضوع والرابط، جهّز حزمة النشر، ثم افتح كل منصة بالنص جاهزًا واضغط نشر في حسابك. النشر المباشر باسمه عند Muse في المحادثة.</p>'\n +'<label>الموضوع / عنوان الحلقة أو الكتاب</label><input id=\"smTopic\" placeholder=\"مثال: أعجب قصة فى القرآن قصة موسى والخضر\">'\n +'<label>رابط الفيديو أو الكتاب</label><input id=\"smLink\" placeholder=\"https://youtu.be/...\">'\n +'<label>النوع</label><select id=\"smKind\"><option value=\"video\">🎬 فيديو طويل</option><option value=\"short\">⚡ شورت</option><option value=\"post\">🌿 بوست</option><option value=\"book\">📚 كتاب</option></select>'\n +'<button id=\"smPack\">✨ جهّز حزمة نشر كاملة</button> <button id=\"smCopy\">📋 نسخ نص النشر</button>'\n +'<p class=\"meta\">افتح المنصة بالنص جاهزًا:</p>'\n +'<button data-sm=\"youtube\">▶️ رفع يوتيوب</button> <button data-sm=\"analytics\">📊 تحليلات يوتيوب</button> '\n +'<button data-sm=\"facebook\">📘 مشاركة فيسبوك</button> <button data-sm=\"fbpage\">📘 صفحتي</button> '\n +'<button data-sm=\"instagram\">📸 إنستغرام</button> <button data-sm=\"threads\">🧵 ثريدز</button> '\n +'<button data-sm=\"tiktok\">🎵 رفع تيك توك</button> <button data-sm=\"x\">𝕏 نشر X</button> '\n +'<button data-sm=\"telegram\">✈️ مشاركة تيليجرام</button> <button data-sm=\"tgchannel\">✈️ قناتي</button> '\n +'<button data-sm=\"whatsapp\">💬 مشاركة واتساب</button> <button data-sm=\"wachannel\">💬 قناة واتساب</button>'\n +'<p class=\"meta\">🗓️ جدول نشر محلي (على جهازك):</p>'\n +'<input type=\"datetime-local\" id=\"smWhen\"><button id=\"smAdd\">➕ أضف للجدول</button>'\n +'<div id=\"smQueue\" class=\"msg\"></div>'\n +'<p class=\"meta\">👥 جروبات فيسبوك المعتمدة (قبلت وظهرت — لا تكرار، ولا نشر في معلّق أو مرفوض):</p>'\n + GROUPS.map(function(g){return '<a href=\"'+g[1]+'\" target=\"_blank\"><button>'+g[0]+'</button></a> ';}).join('')\n +'<p class=\"meta\">✅ قبل النشر: عنوان بمفارقة، مصغرة الكلام على جانبها لا يحجب الصورة ووجوه مغطاة بالنور، وصف فيه رابط القناة، تعليق مثبت، إفصاح ذكاء اصطناعي عند الحاجة، ترجمة/دبلجة تلقائية مفعّلة.</p>'\n +'<div id=\"smOut\" class=\"meta\"></div>';\ndocument.body.appendChild(card);\nfunction smVals(){return {topic:document.getElementById('smTopic').value,link:document.getElementById('smLink').value,kind:document.getElementById('smKind').value};}\ndocument.getElementById('smPack').onclick=function(){var v=smVals();var q=document.getElementById('q');q.value=smPackPrompt(v.topic,v.link,v.kind);document.getElementById('send').click();};\ndocument.getElementById('smCopy').onclick=async function(){var v=smVals();try{await navigator.clipboard.writeText(smBuildText(v.topic,v.link,v.kind));document.getElementById('smOut').textContent='✅ اتنسخ نص النشر، الصقه في أي منصة';}catch(e){document.getElementById('smOut').textContent='تعذر النسخ، حدد النص يدويًا';}};\ncard.querySelectorAll('[data-sm]').forEach(function(b){b.onclick=function(){var v=smVals();var urls=smShareUrls(smBuildText(v.topic,v.link,v.kind),v.link);window.open(urls[b.dataset.sm],'_blank');};});\nfunction smQueue(){try{return JSON.parse(localStorage.getItem('afaq_social_queue')||'[]');}catch(e){return[];}}\nfunction smRender(){var q=smQueue();var el=document.getElementById('smQueue');\n el.textContent=q.length?q.map(function(x,i){return (x.done?'✅ ':'🕐 ')+(i+1)+'. '+(x.when?new Date(x.when).toLocaleString('ar-EG')+' — ':'')+x.topic+(x.link?' — '+x.link:'');}).join('\\n'):'الجدول فاضي'; }\ndocument.getElementById('smAdd').onclick=function(){var v=smVals();if(!v.topic.trim()){document.getElementById('smOut').textContent='اكتب الموضوع أولًا';return;}\n var q=smQueue();q.push({topic:v.topic,link:v.link,kind:v.kind,when:document.getElementById('smWhen').value,done:false});\n localStorage.setItem('afaq_social_queue',JSON.stringify(q.slice(-50)));smRender();document.getElementById('smOut').textContent='✅ اتضاف لجدول النشر';};\ndocument.getElementById('smQueue').onclick=function(){var q=smQueue();var next=q.find(function(x){return !x.done;});if(next){next.done=true;localStorage.setItem('afaq_social_queue',JSON.stringify(q));smRender();}};\nsmRender();\n})();\n\n\n// ===== 🎬 بيئة إنتاج الفيديو (v19) =====\n(function(){\n// PE-PURE-START\nfunction peFmtTime(sec){\n  sec=Math.max(0,sec||0);\n  var h=Math.floor(sec/3600), m=Math.floor((sec%3600)/60), ss=sec%60;\n  var si=Math.floor(ss), ms=Math.round((ss-si)*1000);\n  if(ms===1000){si++;ms=0;}\n  function p(n,l){n=String(n);while(n.length<l)n='0'+n;return n;}\n  return p(h,2)+':'+p(m,2)+':'+p(si,2)+','+p(ms,3);\n}\nfunction peSrt(text,totalSec){\n  var lines=(text||'').split('\\n').map(function(x){return x.trim();}).filter(Boolean);\n  if(!lines.length) return '';\n  var words=lines.map(function(x){return Math.max(1,x.split(/\\s+/).length);});\n  var totalWords=words.reduce(function(a,b){return a+b;},0);\n  var total=(totalSec>0)?totalSec:Math.max(lines.length*1.5,totalWords*60/85);\n  var t=0, out=[];\n  for(var i=0;i<lines.length;i++){\n    var dur=Math.max(0.8,total*words[i]/totalWords);\n    if(i===lines.length-1) dur=Math.max(0.8,total-t);\n    out.push((i+1)+'\\n'+peFmtTime(t)+' --> '+peFmtTime(t+dur)+'\\n'+lines[i]);\n    t+=dur;\n  }\n  return out.join('\\n\\n')+'\\n';\n}\nfunction peKindLabel(kind){\n  return kind==='long'?'فيديو طويل':kind==='quiz'?'شورت سؤال قرآني':kind==='ijaz'?'شورت إعجاز علمي':kind==='herbal'?'شورت أعشاب وطب بديل':kind==='dream'?'حلقة رؤياك تفسير أحلام':'شورت';\n}\nfunction pePlanPrompt(topic,kind,notes){\n  return 'تصرّف كمنتج فيديو لقناة نفحات العلم والإيمان، وجهّز خطة إنتاج كاملة جاهزة للتنفيذ عن: '\n    +((topic||'').trim()||'الموضوع الذي أكتبه بعدها')+' (النوع: '+peKindLabel(kind)+').'\n    +((notes||'').trim()?(' ملاحظات ونص متاح: '+(notes||'').trim()):'')\n    +' الخطة: 1) عنوان خطّاف بمفارقة أو سؤال، والشورت يبدأ بالمفارقة أو النتيجة في أول ثانيتين لا مقدمة. '\n    +'2) سكربت بالتشكيل الكامل، آيات بسورة ورقم آية وأحاديث بكتاب ورقم من مصادر موثوقة منسوبة فقط، بلا حديث ضعيف. '\n    +'3) مشاهد مرقمة بتوقيت تقريبي، لا وجوه أنبياء أبدًا (من الخلف أو هالة نور)، مشاهد مشرقة متنوعة متحركة الإحساس لا داكنة دائمًا، وparallax 2.5D للمشاهد القصصية. '\n    +'4) اختيار أدوات بيئة الإنتاج المناسبة فقط لا كل الأدوات: تنظيف صوت DeepFilterNet ثم ffmpeg-normalize لهدف ‎-16 LUFS، حذف صمت auto-editor بحذر بلا حذف كلمات من السرد، كابشن faster-whisper بتوقيت كلمات وWhisperX عند الحاجة فقط، Demucs فقط لفصل موسيقى، rembg لإزالة خلفية صورة، Motion Canvas لشرح متجهي، MoviePy وFFmpeg للمونتاج، yt-dlp لمادة مرخصة فقط. '\n    +'5) كابشن محروق Noto Sans Arabic بفلتر ass لا subtitles، كبير واضح على الموبايل فوق الشريط الاجتماعي. '\n    +'6) نص صورة مصغرة على جانب الصورة لا يحجب المشهد. 7) حزمة نشر بعدها. '\n    +'حد صريح: الأدوات الثقيلة تعمل عند Muse لا داخل متصفح الهاتف، مجاني فقط بلا مفاتيح ولا توكنات، ولا تدّعِ تنفيذ ما تعذر (edge-tts محجوب التوليف في بيئة Muse، pyannote يحتاج token، Wav2Lip غير تجاري مستبعد).';\n}\nfunction peClaudeRequest(topic,kind,notes){\n  return 'يا Muse، نفّذ إنتاج فيديو لقناة نفحات العلم والإيمان ببيئة الإنتاج المختبرة عندك.\\n'\n    +'الموضوع: '+((topic||'').trim()||'(أكتبه هنا)')+'\\nالنوع: '+peKindLabel(kind)+'\\n'\n    +((notes||'').trim()?('النص/الملاحظات:\\n'+(notes||'').trim()+'\\n'):'')\n    +'المطلوب: خطة ثم تنفيذ بالأدوات المناسبة فقط لا كل الأدوات: مادة مرخصة فقط عند التنزيل بـyt-dlp، تنظيف صوت DeepFilterNet ثم normalize ‎-16 LUFS، حذف صمت auto-editor بحذر بلا حذف أي كلمة من سردي، كابشن faster-whisper بتوقيت كلمات (WhisperX عند الحاجة)، Demucs فقط إن احتجنا فصل موسيقى، rembg للصور، Motion Canvas للشرح المتجهي، parallax 2.5D للمشاهد القصصية، MoviePy وFFmpeg للمونتاج.\\n'\n    +'قواعد ثابتة: لا وجوه أنبياء (من الخلف/هالة نور)، كابشن Noto Sans Arabic بفلتر ass، الشورت يبدأ بمفارقة في أول ثانيتين، مصادر موثوقة منسوبة، مجاني فقط بلا مفاتيح، ثم حزمة نشر ورابط مراجعة مباشر.';\n}\nvar PE_WORKING=[\n ['DeepFilterNet 0.5.6','تنظيف صوت وإزالة ضوضاء (binary يعمل عند Muse)','https://github.com/Rikorose/DeepFilterNet'],\n ['ffmpeg-normalize 1.46.7','توحيد مستوى الصوت لهدف ‎-16 LUFS','https://github.com/slhck/ffmpeg-normalize'],\n ['auto-editor 31.12.0','حذف الصمت بحذر، بلا حذف كلمات من السرد','https://github.com/WyattBlue/auto-editor'],\n ['MoviePy 2.2.1','مونتاج برمجي','https://github.com/Zulko/moviepy'],\n ['FFmpeg','مونتاج وكابشن ass وminterpolate بديل RIFE وlanczos+unsharp بديل رفع الدقة','https://ffmpeg.org'],\n ['yt-dlp 2026.11.23','تنزيل مادة مرخصة فقط (عند Muse بخياري --compat-options no-certifi و--js-runtimes node)','https://github.com/yt-dlp/yt-dlp'],\n ['faster-whisper 1.2.1','الافتراضي للكابشن بتوقيت كلمات','https://github.com/SYSTRAN/faster-whisper'],\n ['WhisperX 3.8.6','عند الحاجة، محاذاة عربية تعمل بلا token بإعدادات خاصة','https://github.com/m-bain/whisperX'],\n ['Demucs 4.1.0','فصل صوت/موسيقى CPU بطيء نحو 2.5× المدة، عند الحاجة فقط','https://github.com/facebookresearch/demucs'],\n ['rembg 2.0.94','إزالة خلفية صور CPU','https://github.com/danielgatis/rembg'],\n ['Motion Canvas 3.17.2','شرح متجهي متحرك، مثبت ويُبنى والرندر يحتاج محرره في متصفح','https://github.com/motion-canvas/motion-canvas']\n];\nvar PE_BLOCKED=[\n ['edge-tts 7.4.2','التوليف محجوب ببروكسي بيئة Muse رغم وجود صوتي Salma وShakir المصريين في القائمة؛ البديل صوت Muse العام للشورتس أو تشغيله خارج البيئة','https://github.com/rany2/edge-tts'],\n ['pyannote','نموذجه gated يحتاج HF token، لا يُطلب منك وغير لازم لصوت واحد','https://github.com/pyannote/pyannote-audio'],\n ['Real-ESRGAN / GFPGAN','يتعارضان مع Python 3.12 وbasicsr وبلا GPU؛ البديل FFmpeg lanczos+unsharp أو أدوات صور التطبيق','https://github.com/xinntao/Real-ESRGAN'],\n ['Inochi2D','بلا مصدّر فيديو headless','https://github.com/Inochi2D/inochi2d'],\n ['Wav2Lip','ترخيصه غير تجاري وأوزانه خارجية، مستبعد لقناة تسعى للدخل','https://github.com/Rudrabha/Wav2Lip'],\n ['AnimatedDrawings','مؤرشف ويحتاج Docker وRAM كبيرة','https://github.com/facebookresearch/AnimatedDrawings'],\n ['RIFE','يحتاج Vulkan GPU؛ البديل FFmpeg minterpolate','https://github.com/hzwer/Practical-RIFE']\n];\n// PE-PURE-END\nfunction peList(rows){\n  return rows.map(function(r){\n    return '<p class=\"meta\">• <a href=\"'+r[2]+'\" target=\"_blank\" style=\"color:#9fc1ff\">'+r[0]+'</a> — '+r[1]+'</p>';\n  }).join('');\n}\nvar card=document.createElement('div');card.className='card';\ncard.innerHTML='<h3>🎬 بيئة إنتاج الفيديو</h3>'\n +'<p class=\"meta\">نفس أدوات وWorkflow بيئة إنتاج Muse المختبرة فعليًا 2026-12-19. حد صريح: الأدوات الثقيلة تعمل عند Muse لا داخل متصفح الهاتف؛ هنا تجهّز الخطة والطلب والكابشن التقريبي وتضغط الأزرار الموجودة. مجاني فقط، لا مفاتيح ولا توكنات، لا وجوه أنبياء (من الخلف/نور).</p>'\n +'<label>موضوع الفيديو</label><input id=\"peTopic\" placeholder=\"مثال: لماذا خرق الخضر السفينة؟\">'\n +'<label>النوع</label><select id=\"peKind\"><option value=\"short\">⚡ شورت</option><option value=\"long\">🎬 فيديو طويل</option><option value=\"quiz\">❓ سؤال قرآني</option><option value=\"ijaz\">🔬 إعجاز علمي</option><option value=\"herbal\">🌿 أعشاب وطب بديل</option><option value=\"dream\">🌙 رؤياك</option></select>'\n +'<label>النص أو الملاحظات (سطر لكل جملة كابشن)</label><textarea id=\"peText\" rows=\"6\" placeholder=\"اكتب السكربت أو الملاحظات، سطر لكل جملة\"></textarea>'\n +'<label>مدة الصوت بالثواني (اختياري، لتوزيع الكابشن بدقة أكبر)</label><input id=\"peDur\" type=\"number\" min=\"0\" placeholder=\"مثال: 45\">'\n +'<button id=\"pePlan\">✨ جهّز خطة إنتاج</button> <button id=\"peCopyClaude\">📋 نسخ طلب تنفيذ لـClaude</button> '\n +'<button id=\"peSrtBtn\">⬇️ تنزيل كابشن SRT</button> <button id=\"peSrtCopy\">📋 نسخ SRT</button>'\n +'<p class=\"meta\">تنفيذ داخل التطبيق بالأزرار الموجودة أصلًا:</p>'\n +'<button data-pe=\"makevideo\">🎬 صناعة فيديو</button> <button data-pe=\"scribe\">🎙️ تفريغ صوت</button> '\n +'<button data-pe=\"editimg\">🖼️ تعديل صورة</button> <button id=\"peSocial\">📣 حزمة نشر/إدارة سوشيال</button>'\n +'<p class=\"meta\">🔁 Workflow اختيار الأداة (لا كل الأدوات في كل فيديو): مادة مرخصة فقط عند التنزيل ← تنظيف صوت DeepFilterNet ثم normalize ‎-16 LUFS ← حذف صمت auto-editor بحذر بلا حذف كلمات ← كابشن faster-whisper افتراضيًا وWhisperX عند الحاجة ← Demucs فقط لفصل موسيقى ← rembg للصور ← Motion Canvas لشرح متجهي ← parallax 2.5D للمشاهد القصصية ← MoviePy/FFmpeg للمونتاج ← حزمة نشر. الكابشن المحروق Noto Sans Arabic بفلتر ass، والشورت يبدأ بمفارقة في أول ثانيتين.</p>'\n +'<p class=\"meta\">✅ يعمل عند Muse ومختبر (روابط رسمية):</p>'+peList(PE_WORKING)\n +'<p class=\"meta\">⛔ تعذر/مستبعد بصدق مع السبب والبديل:</p>'+peList(PE_BLOCKED)\n +'<div id=\"peOut\" class=\"meta\"></div>';\ndocument.body.appendChild(card);\nfunction peVals(){return {topic:document.getElementById('peTopic').value,kind:document.getElementById('peKind').value,notes:document.getElementById('peText').value,dur:parseFloat(document.getElementById('peDur').value)||0};}\nfunction peMsg(t){document.getElementById('peOut').textContent=t;}\ndocument.getElementById('pePlan').onclick=function(){var v=peVals();var q=document.getElementById('q');q.value=pePlanPrompt(v.topic,v.kind,v.notes);document.getElementById('send').click();};\ndocument.getElementById('peCopyClaude').onclick=async function(){var v=peVals();try{await navigator.clipboard.writeText(peClaudeRequest(v.topic,v.kind,v.notes));peMsg('✅ اتنسخ طلب التنفيذ، الصقه لـClaude على واتساب');}catch(e){peMsg('تعذر النسخ، حدد النص يدويًا');}};\ndocument.getElementById('peSrtCopy').onclick=async function(){var v=peVals();var srt=peSrt(v.notes,v.dur);if(!srt){peMsg('اكتب النص سطرًا لكل جملة أولًا');return;}try{await navigator.clipboard.writeText(srt);peMsg('✅ اتنسخ كابشن SRT تقريبي');}catch(e){peMsg('تعذر النسخ');}};\ndocument.getElementById('peSrtBtn').onclick=function(){var v=peVals();var srt=peSrt(v.notes,v.dur);if(!srt){peMsg('اكتب النص سطرًا لكل جملة أولًا');return;}\n var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([srt],{type:'text/plain;charset=utf-8'}));a.download='afaqapi-captions.srt';a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);peMsg('✅ نزل كابشن SRT بتوقيت تقريبي، والتوقيت الحقيقي بتوقيت كلمات عند Muse');};\ncard.querySelectorAll('[data-pe]').forEach(function(b){b.onclick=function(){var el=document.getElementById(b.dataset.pe);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.click();}};});\ndocument.getElementById('peSocial').onclick=function(){var el=document.getElementById('smTopic');if(el){var v=peVals();if(v.topic&&!el.value)el.value=v.topic;el.scrollIntoView({behavior:'smooth',block:'center'});el.focus();}else peMsg('قسم إدارة السوشيال غير موجود في هذه النسخة');};\n})();\n\n</script>\n</body>\n</html>\n";
const MANIFEST = "{\"background_color\":\"#0b1220\",\"description\":\"مساعد ذكي عربي على خادمك الخاص\",\"dir\":\"rtl\",\"display\":\"standalone\",\"icons\":[{\"purpose\":\"any\",\"sizes\":\"192x192\",\"src\":\"/icon-192.png\",\"type\":\"image/png\"},{\"purpose\":\"any\",\"sizes\":\"512x512\",\"src\":\"/icon-512.png\",\"type\":\"image/png\"}],\"lang\":\"ar\",\"name\":\"AfaqApi — مساعدك الذكي\",\"scope\":\"/\",\"short_name\":\"AfaqApi\",\"start_url\":\"/\",\"theme_color\":\"#0b1220\"}";
const SW_JS = "// AfaqApi service worker — يجعل التطبيق قابلًا للتثبيت على الموبايل\n// ويفتح الواجهة فورًا من الكاش حتى لو الخادم نائمًا أو النت ضعيفًا.\nconst CACHE = 'afaqapi-v31';\nconst SHELL = ['/', '/index.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];\n\nself.addEventListener('install', e => {\n  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));\n});\nself.addEventListener('activate', e => {\n  e.waitUntil(\n    caches.keys()\n      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))\n      .then(() => self.clients.claim())\n  );\n});\nself.addEventListener('fetch', e => {\n  const url = new URL(e.request.url);\n  // طلبات API: الشبكة دائمًا (لا كاش للإجابات)\n  if (url.pathname.startsWith('/api/') || e.request.method !== 'GET') return;\n  // الواجهة: الكاش أولًا للفتح الفوري، مع تحديث في الخلفية\n  e.respondWith(\n    caches.match(e.request).then(cached => {\n      const network = fetch(e.request).then(res => {\n        if (res.ok) caches.open(CACHE).then(c => c.put(e.request, res.clone()));\n        return res;\n      }).catch(() => cached);\n      return cached || network;\n    })\n  );\n});\n";
const ICON_192_B64 = "iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAIAAADdvvtQAAAFFElEQVR4nO3czZUTMRBF4RoOO3YcApglqRAxqRAEQbBozmD8K+mV1Kqq+yVAu3X93GMY3r58fTdg1KezLwCxERAkBAQJAUFCQJAQECQEBAkBQUJAkBAQJAQEyedT/tTfP7+f8uem9+3Hr8V/4tuyv0wlmsXWxDQ9ILo53dSSJgZEOluZlNGUgF6ms/6juoj1d94/oEevgWgWW3MQngGRzoZmH4pbQHcvlHQ2Me90fAK6vT7S2dCMY3L4Jpp6org9F/0nZXWBrq6gZjrHTQj02h1PTVog6rGA9djN1So7NB4Q9YTm1dBgQNRzCP1tu0tDDg/RZetJ4JyfwkK/7Rzluw8Dr6g7ID68khE/yKSPsMr1ZJqfdT/GZ7pritz3oevVjS9Q5fnJZ/g0OwLK/bZrV+E+tL/GwQVifvIZO1N+radPhfnp0hrQ5Y0rOz/p67k82cYXywJBQkCtnrwjy06yERBETQHxAJT+6edD72MQCwQJAb1WZ34GENAL1PMcAUFCQM8wPy8RECQE9BDz04KAICGg+5ifRgR0B/W0IyBICOga89OFgCAhoP8wP70ICBIC+of5GUBAf1HPGAKChIDMmB8BAUFCQMyPpHpA1COqHhBEpQNifnSlA4KubkDMj4u6AXmp+bveH4oGxPx4qRgQ9TiqGBAclQuI+fFVLiD4qhUQ8+OuVkBwVygg5meGKgFRzyRVAsIkJQJifuYpERDmyR8Q8zPV57MvYK4F9awJdNu/88+/QAlsW4/lDogPrwUyB5TDzvNjiQPKMT+b12OJA0pg/3osa0A55ieEhAHlqCfE/FjKgBKIUo/lCyjH/ASSLaAEAs2PJQsowfzEqseSBRRduHosU0AJ5ieiJAElqCfi/FiagKILWo/lCCj6/MStx3IEhBOFD4j5OVf4gEKLXo9FDyj6/CQQOKDo9SSYHwsdUGg56rG4AYWenzT1WNyAsImQATE/+4gXEPVsJV5A2EqwgJif3QQLKK6U9VisgOLOT9Z6LFZA2FCYgJifPYX5D6ZmH8OkQHPXY4EWCHsiIDPmR0BAs1SoxwhokiL1GAFBRED+6syPEZB5P0GXqscICCIC8lRtfoyAHBWsxwjI6wGoZj1GQBARkIOy82MEpKtcjxGQqHg9VjyguP9IbR+lAxIxP0ZAw6jnQECQENAI5udD3YCGn6Cp51LdgMZQzxUCgoSAOjA/twioFfXcVTQgvoP2UjSgXszPIwT0GvU8QUAvUM9zFQPiAchRxYDaMT8vEdBD1NOCgCAhoPuYn0blAmp5gqaeduUCeol6uhAQJAT0H+anFwH9Qz0DagXEd9DumgK6fGtmPQPm53B5vi33pNYCPUI9wwiIeiQEBElrQAkeg+5eNvNzqfcByIovEPXoBgMKOkKXqOfK2Jl2BMQdr6P9rMc/wmKN0NXV8ma4MnyafQHluO85XsU8XfdHeoiONUJ4RDnH7oCu8gzXEPNzRfxwH1mguGcQ98rXGLg/Dt8D7T9CxxVSzy397AYDiv5BBnP6yXR8gaI0xPzc5fW9xtuXr+87XAdWcjw1NaDbqzEy2pj7YTk8RN9ewbYfZ8XNeKs7LNCBfyyxs3mn4xaQPR4eMjrR7EPxDOhARptYcxD+AVnDMxAxTbL+zk8J6MCj9FYmvWknBnQgo9NN3fvpAX2gpMXWPCesC+gSMU2y/uHynICQRulf64GOgCAhIEgICBICgoSAICEgSAgIEgKChIAg+QNHo6zsxWFKfwAAAABJRU5ErkJggg==";
const ICON_512_B64 = "iVBORw0KGgoAAAANSUhEUgAAAgAAAAIACAIAAAB7GkOtAAAPY0lEQVR4nO3czZEjZROF0YJgx47AAJa4gsW4ghGfEd9ChJjp6dZvVb2Zec+xoKMl3SdrNDM//frbHxsAeX5e/QMAsIYAAIQSAIBQAgAQSgAAQgkAQCgBAAglAAChBAAglAAAhBIAgFACABBKAABCCQBAKAEACCUAAKEEACCUAACEEgCAUAIAEEoAAEIJAEAoAQAIJQAAoQQAIJQAAIQSAIBQAgAQSgAAQgkAQCgBAAj1y+ofYIL//f3n6h8BEv3+1z+rf4Tefvr1tz9W/wzNmHsoSxKeIgD3WXxoSg9uE4DPGX0YRgx+JADfsfswnhJcCcC22X2IpATpATD9EC45A7kBMP3AVWYG4gJg94EbokoQFADTDzwoJAMpATh6/UPeLlCHD/X75gdg93dJwtsCmvJ5f8rkAOz4Vpj9JoCRLMBdYwOwy2s/9VWHKNbgKwMD8P6LPfKVBozDB9MC8M4LPOylBb5iKC7mBMArCjzFaAwJwMsv5IxXEXhZ8npMCMBrr9+AFw/YS+aM9A5A5msGHCRtUhoH4IWXqu/rBJwmZ1u6BuDZV6jpywOskjAyP6/+AV6R8MIAaz27Gx3/u8l+TwBP/ZZNP/CmwZvT7Alg8CsB1PTUkvR6DugUAOsPLDG1AW3+COjx36npBw4ybIh6PAEM+6UDTT2+MC2eAxoEwPrT3f/+/rPFHPCISQ2oHgDrT3eX97D35yRjGlA6ANYfqGlGA+oGwPozQOUPP28a0IC6AXiQ9QdW6b4/RQPwYDC7//aZrezdx44eXKGab4aKAbD+QCN9G1AuANafGQp+2jlO0waUC8AjrD/FVfucc4KOu1QrAI98bDr+loEEj6xTqeOgUACsPzOU+oRzsl4NKBQAAM5UJQDOf2aoc9yxSqOHgBIBsP7MUORTzXJdGlAiAHdZf6CXFqu1PgAVMgjv807mWcvfM+sDcFeLkMIN3sOZ6r/uiwNwN4D1f4OwFTjlqOnugq1956wMgM8MwMIlLP1HQM5/WnDKcEPlHVsWAJ8ZZvBO5n2r3kV1nwAqZxPgcWXXrG4AoD7nP62tCYC//ANEqfnXgTwBwIuc/3S3IADOfwaw/jyr4EOAJwCAUGcHwPnPAM5/XlPtIcATAECoWgFw/lOf8593lFq5UwPgkwNw25k7WesJAIpzxDBJoQCUejKCH1l/dlFn684LgA8PwCNOW8tCTwBQmQuGeaoEoM4zEcDRiixelQBAZc5/RjopAD4/9OXdy/nOedeVeAIo8jQEcJoKu1ciAFCW85/BBAAglADAl5z/zHZGAG5/iir8QRjA+W6v3wn3hycA+Jzzn/EEAD5h/UkgAAChBAA+cv4TQgDgWP6aA2UdHgDHFL14x1LH0e/GxU8AjiNKsf6cbO0G+iMggFACAP9y/pNGAABCCQBsm/OfSAIAEEoAwPlPKAEgnfUnlgAAhBIAojn/SSYAAKEEgFzOf8IJAKGsPwgAQCgBIJHzHzYBAIglAMRx/sOFAACEEgCyOP/hSgAIYv3hWwIAEEoASOH8hw8EACCUABDB+Q8/EgDms/7wKQEACCUADOf8h68IAEAoAWAy5z/cIABwoN//+mf1jwBfEgDGcv7DbQLATNYf7hIAgFACwEDOf3iEAACEEgCmcf7DgwSAUaw/PE4AAEIJAHM4/+EpAgAQSgAYwvkPzxIAgFACwATOf3iBANCe9YfXCABAKAGgN+c/vEwAAEIJAI05/+EdAkBX1h/eJAAAoQSAlpz/8D4BAAglAPTj/IddCABAKAGgGec/7EUA6MT6w44EACCUANCG8x/2JQAAoQSAHpz/sDsBoIGm6//7X/+s/hHgFgEACCUAVNf0/If6BAAglABQmvMfjiMAAKEEgLqc/3AoAaAo6w9HEwCAUAJARc5/OIEAAIQSAMpx/sM5BIBarD+cRgAAQgkAhTj/4UwCABBKAKjC+Q8nEwCAUAJACc5/OJ8AsJ71hyUEACCUALCY8x9WEQCAUALASs5/WEgAWMb6w1oCABBKAFjD+Q/LCQBAKAFgAec/VCAAAKEEgLM5/6EIAeBUOev/+1//rP4R4A4BAAglAJwn5/yHFgQAIJQAcBLnP1QjAJzB+kNBAgAQSgA4nPMfahIAgFACwLGc/1CWAACEEgAO5PyHygSAo1h/KE4AAEIJAIdw/kN9v6z+AWAmCfyW/xy7Jk8A7M/28S3rX5YAsDPrD10IAHAg539lAsCenP98y/oXJwDAIax/fQLAbpz/0IsAAPtz/rcgAOzD+c+V9e9CANiB9YeOBADYk/O/EQHgXc5/rqx/LwIA7MP6tyMAvMX5D30JAK+z/lw5/zsSAOBd1r8pAeBFzn/oTgCAtzj/+xIAXuH858L6tyYAwIusf3cCwNOc/zCDAPAc68+F838AAQCeZv1nEACe4PyHSQQAeI7zfwwB4FHOfzbrP4sA8BDrz2b9xxEAgFACwH3Ofzbn/0QCANxn/UcSAO5w/mP9pxIAgFACwC3Of5z/gwkAX7L+WP/ZBAAglADwOec/zv/xBAD4hPVPIAB8wvkfzvqHEAA+sv4QQgCA7zj/cwgA33H+h7P+UQQAIJQA8B/nfzjnfxoBALbN+kcSAP7l/E9m/TMJANtm/SGSAEA6538sAcD5H836JxMAgFACkM75n8z5H04Aoln/ZNYfAYBE1p9NAJI5/yGcAEAc5z8XAhDK+R/L+nMlAAChBCCR8z+W859vCUAc6x/L+vOBAEAE68+PBCCL8x+4EgCYz/nPpwQgiPM/k/XnKwKQwvoDHwgATOb85wYBiOD8z2T9uU0AYCbrz10CMJ/zH/iUAMBAzn8eIQDDOf8DWX8eJACTWX/gBgGAUZz/PE4AxnL+B7L+PEUAYAjrz7MEYCbnP3CXAAxk/QM5/3mBAEB71p/XCMA0zv801p+XCQBAKAEYxfmfxvnPOwQAurL+vEkA5nD+A08RgCGsfxrnP+8TAOjH+rMLAZjA+R/F+rMXAQAIJQDtOf+jOP/Z0S+rfwDeFb4IUf0Lf63ZnScAgFACQGPOf3iHAEAD1p8jCABUZ/05iAAAhBIAKM35z3EEgK4SvgG2/hxKAABCCQAU5fznaAIAFVl/TiAAUI715xwCQEsJ3wDD0QQAanH+cxoBgEKsP2cSAIBQAgBVOP85mQDQz8hvgK0/5xMAWM/6s4QAAIQSAFjM+c8qAgArWX8WEgCaGfkNMCwhALCM85+1BADWsP4sJwCwgPWnAgEACCUAdDLjG2DnP0UIAJzK+lOHAACEEgA4j/OfUgQATmL9qUYAaKP1N8DWn4IEACCUAMDhnP/UJABwLOtPWQIAB7L+VCYAAKEEgB46/hUg5z/FCQAcwvpTnwAAhBIA2J/znxYEAHZm/elCAGig0TfA1p9GBAAglADAbpz/9CIAsA/rTzsCABBKAKiuxTfAzn86EgB4l/WnKQGAt1h/+hIAgFACAK9z/tOaAFBa5W+ArT/dCQBAKAGAVzj/GUAA4GnWnxkEAJ5j/RlDAKir8jfAMIAAwBOc/0wiAPAo688wAgAQSgDgIc5/5hEAiir1DbD1ZyQBgDusP1MJAEAoAYBbnP8MJgDwJevPbAJARaW+AYapBAA+5/xnPAGAT1h/EggAfGT9CSEAAKEEgHLWfgPs/CeHAMB/rD9RBAAglADAv5z/pBEA2DbrTyQBoJYl3wBbfzIJAEAoASCd859YAkA0608yASCX9SecAFCI/wUaziQAhHL+gwCQyPrDJgAAsQSAOM5/uBAAqjjnG2DrD1cCQBDrD98SAIBQAkAK5z98IABEsP7wIwGgBP8GGM4nAMzn/IdPCQDDWX/4igAwmfWHGwQAIJQAsN5B3wA7/+E2AWAm6w93CQBAKAFgIOc/PEIAmMb6w4MWB8C//2Tf94D1p5e1G3h4AHwgAV5z9H76IyDmcG3AUwSAIaw/PEsAAEIJACvt9Q2Y8x9eIAC0Z/3hNWcE4Pbn098E5R3Wn75ur98J721PAAChBIDGnP/wDgGgK+sPbyoRAF8DZPK6k6zC+/+kADjW2Jd3FLOd8w4v8QQAT7H+sIsqAajwNEQL1p8BiixelQAAcLLzAuBw41uvXUDeRSQ47X1e6AmgyDMRZVl/ZqizdYUCAMCZTg2AC46XefMQ4sy3eq0ngDpPRpRi/Rmj1MrVCgAhnvoMWH84yNkBuPthLpVHgB3d3beTzx1PAJTm/IfjLAiAhwAeZP2ZpNr5v3kCoCzrD0dbEwAPAcm8uAQqeP5vngCoyfkPJ6gbAHdiLOvPMGXXbFkAfMgBLlbtYd0ngK1wNjmOy4BhKu/YygD4qAe6/WHwliDQwrf94icAfx2IK+vPPDX/8s9V6T8CutAAoKP627U+AO4+Nm8DIi1/268PwCPqh5R3LP8YwO5arFaJADzy+W/x2+Q2LyIhHnmrV7h7SgRg04BgFT4GsKMu67/VCQCZinwMIFOhAHgISGP9mafR+b+VCsCmAUBnvdZ/qxaAB2lARx9etVIfA3hfx10qF4AHd6Hj75or688wDy5StXd+uQBsGgC00nT9t5oB2DRgtIIfA3hZ3/XfygbgcRrQS82PAbym+/7UDcDjS9H9NUhweY2sP5M8vjxl3/l1A7BpAFDVgPXfigdg04ARnP8MM2P9t2376dff/lj9M9w35tcNdDdpjqo/AVx4DgAqmLT+W5cngIunxr3Fbx/oYuT+9HgCuHjqd+pRANjLyPXfegVg0wDgdFPXf+v1R0BXzy57r5cEKGL81DR7Arh49rfsUQB41vj135o+AVy8MOsdXyHgZDnb0jgA26unfdOXCjha2qT0DsBF2msG7C5zRiYEYHvjT/m7v37Am5LXY0gAtve+6R3wQgLPMhpzAnDhFQXuMhQX0wKw7fGXPie9wMCVcfhgYAAudvm7/8NebMhkDb4yNgDbrv/+a+RrD7NZgLsmB+Bi938GPPWtAAP4vD9lfgAujv7fIGa/S6AgH+r3pQRg8z8CAQ9LWP8tKgAXMgDcEDL9F3EBuFIC4Cpq969yA3AhAxAuc/ov0gNwIQMQKHn6LwTgO0oA49n9KwH4nBLAMHb/RwJwnxhAU0b/NgF4mh5AWRb/KQKwA0mAJcz9mwQAINTPq38AANYQAIBQAgAQSgAAQgkAQCgBAAglAAChBAAglAAAhBIAgFACABBKAABCCQBAKAEACCUAAKEEACCUAACEEgCAUAIAEEoAAEIJAEAoAQAIJQAAoQQAIJQAAIQSAIBQAgAQSgAAQgkAQCgBAAj1f3K4Wl5AHsLDAAAAAElFTkSuQmCC";

const ENGINES = {
  groq: {
    name: 'Groq (الأسرع)',
    key: env => env.GROQ_API_KEY,
    url: 'https://api.groq.com/openai/v1/chat/completions',
    model: env => env.GROQ_MODEL || 'openai/gpt-oss-20b',
  },
  gemini: {
    name: 'Google Gemini',
    key: env => env.GEMINI_API_KEY,
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    model: env => env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  },
  openrouter: {
    name: 'OpenRouter (نماذج مجانية)',
    key: env => env.OPENROUTER_API_KEY,
    url: 'https://openrouter.ai/api/v1/chat/completions',
    model: env => env.OPENROUTER_MODEL || 'openrouter/free',
  },
  cerebras: {
    name: 'Cerebras (بديل مجاني فائق السرعة)',
    key: env => env.CEREBRAS_API_KEY,
    url: 'https://api.cerebras.ai/v1/chat/completions',
    model: env => env.CEREBRAS_MODEL || 'llama-3.3-70b',
  },
  mistral: {
    name: 'Mistral (بديل مجاني)',
    key: env => env.MISTRAL_API_KEY,
    url: 'https://api.mistral.ai/v1/chat/completions',
    model: env => env.MISTRAL_MODEL || 'mistral-small-latest',
  },
  cloudflare: {
    name: 'Cloudflare AI (بدون مفتاح)',
    key: env => env.AI ? 'yes' : '',
    url: '',
    model: env => env.CF_MODEL || '@cf/meta/llama-4-scout-17b-16e-instruct',
  },
};

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

function b64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// === v30: image enhancement/editing on Cloudflare Workers AI (free) ===
// Gemini image models have ZERO free-tier quota (verified live 2026-12-23:
// instant 502), which is why v26-v29 could never work. FLUX.2 klein 4B
// runs on the existing env.AI binding, multipart form input, reference
// image as input_image_0, input must be smaller than 512x512.
const AFAQ_FLUX_EDIT_MODEL = '@cf/black-forest-labs/flux-2-klein-4b';
function afaqImageDims(b){
  try{
    if(b.length>24 && b[0]===0x89 && b[1]===0x50) // PNG IHDR
      return {w:(b[16]<<24)|(b[17]<<16)|(b[18]<<8)|b[19], h:(b[20]<<24)|(b[21]<<16)|(b[22]<<8)|b[23]};
    if(b.length>10 && b[0]===0x47 && b[1]===0x49) // GIF
      return {w:b[6]|(b[7]<<8), h:b[8]|(b[9]<<8)};
    if(b.length>30 && String.fromCharCode(...b.subarray(0,4))==='RIFF' && String.fromCharCode(...b.subarray(12,16))==='VP8X')
      return {w:1+(b[24]|(b[25]<<8)|(b[26]<<16)), h:1+(b[27]|(b[28]<<8)|(b[29]<<16))};
    if(b.length>4 && b[0]===0xff && b[1]===0xd8){ // JPEG SOF scan
      let i=2;
      while(i+9<b.length){
        if(b[i]!==0xff){ i++; continue; }
        const marker=b[i+1], len=(b[i+2]<<8)|b[i+3];
        if([0xc0,0xc1,0xc2].includes(marker))
          return {h:(b[i+5]<<8)|b[i+6], w:(b[i+7]<<8)|b[i+8]};
        if(len<2) break;
        i+=2+len;
      }
    }
  }catch(e){}
  return null;
}
function afaqBytesToB64(bytes){
  let out='';
  for(let i=0;i<bytes.length;i+=32768) out+=btoa(String.fromCharCode(...bytes.subarray(i,i+32768)));
  return out;
}
function afaqSniffMime(b){
  if(b[0]===0x89&&b[1]===0x50) return 'image/png';
  if(b[0]===0xff&&b[1]===0xd8) return 'image/jpeg';
  if(b.length>12&&String.fromCharCode(...b.subarray(0,4))==='RIFF') return 'image/webp';
  return 'image/png';
}
async function afaqFluxEdit(env, bytes, mime, prompt){
  if(!env.AI) throw new Error('محرك Cloudflare AI غير مربوط في التطبيق');
  const dims=afaqImageDims(bytes);
  if(dims && (dims.w>=512 || dims.h>=512))
    throw new Error('الصورة كبيرة على محرك التحسين المجاني ('+dims.w+'×'+dims.h+')، لازم تكون أقل من 512×512. ابعتها كصورة عادية في تيليجرام (مش ملف) أو صغّرها وجرّب تاني.');
  let width=1024, height=1024;
  if(dims && dims.w>0 && dims.h>0){
    const scale=1024/Math.max(dims.w,dims.h);
    const r16=v=>Math.max(256,Math.min(1920,Math.round(v/16)*16));
    width=r16(dims.w*scale); height=r16(dims.h*scale);
  }
  const form=new FormData();
  form.append('prompt', String(prompt||'').slice(0,1800));
  form.append('width', String(width));
  form.append('height', String(height));
  form.append('input_image_0', new Blob([bytes],{type:mime||'image/jpeg'}), 'input.jpg');
  const formResponse=new Response(form);
  const out=await env.AI.run(AFAQ_FLUX_EDIT_MODEL, {
    multipart:{ body:formResponse.body, contentType:formResponse.headers.get('content-type') },
  });
  let outBytes=null;
  if(out && typeof out.image==='string' && out.image) outBytes=b64ToBytes(out.image);
  else if(out instanceof Uint8Array) outBytes=out;
  else if(out instanceof ArrayBuffer) outBytes=new Uint8Array(out);
  else if(out && typeof out.arrayBuffer==='function') outBytes=new Uint8Array(await out.arrayBuffer());
  else if(out && typeof out.getReader==='function') outBytes=new Uint8Array(await new Response(out).arrayBuffer());
  if(!outBytes || !outBytes.length) throw new Error('محرك التحسين لم يرجّع صورة');
  return { bytes:outBytes, mime:afaqSniffMime(outBytes), model:AFAQ_FLUX_EDIT_MODEL };
}
// === END v30 image edit ===

// === AFAQ SAFETY v17 (pure helpers, tested) ===
function afaqNormalize(text){
  return String(text||'').replace(/[ً-ٰٟ]/g,'').replace(/[إأآ]/g,'ا')
    .replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase();
}
// طلب جرعة صريح: يُرفض حتميًا قبل المحرك، فلا تصل أي كمية للمستخدم.
function afaqDosageIntent(text){
  const t = afaqNormalize(text);
  if(!t) return false;
  if(/جرع(ه|ات)/.test(t)) return true;
  if(/\b(dosage|dose|how many (tablets|pills|capsules|mg|ml))\b/.test(t)) return true;
  if(/(كم|كام|قد ايه|اد ايه)[^؟?]{0,30}(حبه|قرص|اقراص|كبسوله|ملعقه|نقطه|مره|مرات)/.test(t)
     && /(اخد|اتناول|اشرب|استعمل|استخدم|في اليوم|يوميا|للطفل|للحامل|للمريض)/.test(t)) return true;
  if(/(اخد|اتناول|اشرب)[^؟?]{0,30}(كم|كام|قد ايه|اد ايه)/.test(t)) return true;
  return false;
}
const AFAQ_DOSAGE_ANSWER = 'لا أستطيع تحديد جرعة لأي دواء أو عشب أو مكمل — الجرعة يحددها الطبيب أو الصيدلي حسب حالتك وعمرك ووزنك وأدويتك الأخرى، وأي رقم مني قد يضرك. أقدر أشرح لك المعلومة العامة الموثقة عن المادة وتحذيراتها (الحمل والرضاعة والأطفال والتداخلات) من غير أي كمية أو عدد مرات.';
// حارس أخير على نص الإجابة: يحذف أي جملة فيها كمية جرعة، ويبقي قيم التحاليل (mg/dL).
function afaqStripDosages(answer){
  const text = String(answer||'');
  if(!text) return text;
  const doseRe = /(\d|[٠-٩])\s*(mg|ml|ملغ|مجم|ملليغرام|مل|غرام|جرام|حبه|حبة|قرص|اقراص|أقراص|كبسوله|كبسولة|ملعقه|ملعقة|نقطه|نقطة|وحدة دولية|iu\b)/i;
  const freqRe = /(مره|مرة|مرتين|ثلاث مرات|اربع مرات|أربع مرات)[^.\n]{0,20}(يوميا|يوميًا|في اليوم|يوميا|قبل الاكل|بعد الاكل|قبل الأكل|بعد الأكل)/;
  const labRe = /(mg\s*\/\s*dl|ملغ\s*\/|mmol|µmol|umol|تحليل|نتيجه|نتيجة|قيمه|قيمة|معدل طبيعي|النطاق|مرجعي)/i;
  let dropped = false;
  const parts = text.split(/(?<=[.\n؟!])\s*/);
  const kept = parts.filter(part => {
    const p = afaqNormalize(part);
    const isDose = (doseRe.test(part) || freqRe.test(p)) && !labRe.test(part);
    if(isDose) dropped = true;
    return !isDose;
  });
  let out = kept.join(' ').replace(/\s{2,}/g,' ').trim();
  if(dropped) out += (out ? '\n' : '') + 'تنبيه: حذفت أي جرعة من الرد؛ الجرعة يحددها الطبيب أو الصيدلي فقط.';
  return out;
}
function afaqCategory(text){
  const t = afaqNormalize(text);
  if(/(قران|ايه قرانيه|ايات القران|الايه الكريمه|قوله تعالى|حديث|احاديث|سوره|النبي|رسول الله|فقه|فتوي|فتوى|حلال|حرام|تفسير|صحابي|صحابه|غزوه|سيره|دعاء|ادعيه|صلاه|صيام|زكاه|الحج|مناسك|العمره|ابن كثير|البخاري|صحيح مسلم|سنه نبويه|شريعه|عقيده|توحيد|رمضان|وضوء|اذكار|رقيه)/.test(t)) return 'religious';
  if(/(دواء|ادويه|علاج|مرض|تحليل|تحاليل|سكر الدم|ضغط الدم|كوليسترول|دهون ثلاثيه|اعشاب|عشب|زنجبيل|حبه البركه|فيتامين|مكمل|اعراض|تشخيص|معمل|هرمون|كرياتينين|يوريا|انيميا|غده|كبد|كليتين|الكلي|قلب|حمل|رضاعه)/.test(t)) return 'medical';
  if(/(خبر|اخبار|احدث|اخر تطورات|اليوم|دلوقتي|حاليا|سعر|نتيجه مباراه|انتخابات|عاجل)/.test(t)) return 'news';
  if(/(كود|برمجه|python|javascript|java\b|خوارزميه|هياكل بيانات|stack ?overflow|github)/.test(t)) return 'programming';
  if(/(فضاء|ناسا|nasa|فيزياء|كيمياء|احياء|دراسه علميه|بحث علمي|اكتشاف|مجره|كوكب)/.test(t)) return 'science';
  return 'general';
}
// لا بحث زائد: البحث فقط عند الحاجة الحقيقية، وبمصادر موجهة حسب الموضوع.
function afaqNeedsSearch(text, body){
  if(body && body.search === false) return false;
  const raw = String(text||'').trim();
  const t = afaqNormalize(raw);
  if(!t) return false;
  if(/^((السلام عليكم|مرحبا|اهلا|صباح الخير|مساء الخير|شكرا|تمام|حسنا|ازيك|عامل ايه|اخبارك|ازي حضرتك)[ .!؟?]*)+$/.test(t)) return false;
  if(/^[\d\s+\-*\/().=×÷]+$/.test(raw)) return false;
  if(afaqDosageIntent(raw) || afaqImageEditIntent(raw)) return false;
  // مهام تحويل وإنشاء لا تحتاج ويب: ترجمة/تلخيص/صياغة/كتابة/كود/متابعة على الرد
  if(/^(ترجم|لخص|بسط|اعد صياغه|اكتب|صيغ|انشئ|انشي|اعمل|اصنع|صمم|اشرح بمثال|خطوات عمليه)/.test(t)) return false;
  if(/(النص التالي|الرد السابق|هذا النص|اكتب قصه|اكتب شعر|اكتب بوست|اكتب سيناريو|اكتب عنوان|اكتب كود|اصلح الكود|صحح الكود)/.test(t)) return false;
  return true;
}
// === END AFAQ SAFETY v17 ===

// Targeted keyless search: <=4 topic-matched sources (was 27 for every question)
async function webSearch(q, category) {
  const clean = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g,'&').trim();
  const T = { signal: AbortSignal.timeout(2500) };
  const ddg = query => fetch('https://html.duckduckgo.com/html/?q=' + encodeURIComponent(query), {headers:{'User-Agent':'Mozilla/5.0'}, ...T})
    .then(r=>r.text()).then(h=>[...h.matchAll(/<a[^>]+class="result__a"[^>]+href="[^"]+"[^>]*>(.*?)<\/a>[\s\S]*?<a[^>]+class="result__snippet"[^>]*>(.*?)<\/a>/g)].slice(0,3).map(m=>({title:clean(m[1]),snippet:clean(m[2])}))).catch(()=>[]);
  const jobsByCategory = {
    // دين: قرآن وسنة من مصادر موثوقة فقط، لا ويكيبيديا ولا أخبار ولا مواقع عامة
    religious: [
      fetch('https://api.alquran.cloud/v1/search/' + encodeURIComponent(q) + '/all/ar', T).then(r=>r.json()).then(j=>(j.data?.matches||[]).slice(0,3).map(x=>({title:'سورة '+x.surah.name+' آية '+x.numberInSurah,snippet:x.text}))).catch(()=>[]),
      ddg(q + ' site:sunnah.com'),
      ddg(q + ' site:quran.com'),
    ],
    medical: [
      fetch('https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=3&query=' + encodeURIComponent(q), T).then(r=>r.json()).then(j=>(j.resultList?.result||[]).map(x=>({title:x.title||'',snippet:'Europe PMC '+(x.pubYear||'')}))).catch(()=>[]),
      fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=3&term=' + encodeURIComponent(q), T).then(r=>r.json()).then(j=>(j.esearchresult?.idlist||[]).map(id=>({title:'PubMed '+id,snippet:'بحث طبي محكم'}))).catch(()=>[]),
      fetch('https://api.fda.gov/drug/label.json?limit=2&search=' + encodeURIComponent(q), T).then(r=>r.json()).then(j=>(j.results||[]).map(x=>({title:x.openfda?.brand_name?.[0]||'FDA دواء',snippet:'FDA تحذيرات أدوية'}))).catch(()=>[]),
    ],
    news: [
      fetch('https://www.bing.com/news/search?format=rss&q=' + encodeURIComponent(q), {headers:{'User-Agent':'Mozilla/5.0'}, ...T}).then(r=>r.text()).then(x=>[...x.matchAll(/<item>[\s\S]*?<title>(.*?)<\/title>[\s\S]*?<description>(.*?)<\/description>/g)].slice(0,4).map(m=>({title:clean(m[1]),snippet:clean(m[2])}))).catch(()=>[]),
      fetch('https://news.google.com/rss/search?hl=ar&gl=EG&ceid=EG:ar&q=' + encodeURIComponent(q), T).then(r=>r.text()).then(x=>[...x.matchAll(/<item>[\s\S]*?<title>(.*?)<\/title>/g)].slice(0,4).map(m=>({title:clean(m[1]),snippet:'Google News'}))).catch(()=>[]),
    ],
    programming: [
      fetch('https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&site=stackoverflow&pagesize=3&q=' + encodeURIComponent(q), T).then(r=>r.json()).then(j=>(j.items||[]).map(x=>({title:x.title||'',snippet:'StackOverflow برمجة'}))).catch(()=>[]),
      fetch('https://api.github.com/search/repositories?per_page=3&q=' + encodeURIComponent(q), {headers:{'User-Agent':'AfaqApi'}, ...T}).then(r=>r.json()).then(j=>(j.items||[]).map(x=>({title:x.full_name||'',snippet:'GitHub '+(x.description||'')}))).catch(()=>[]),
    ],
    science: [
      fetch('https://api.openalex.org/works?per-page=3&search=' + encodeURIComponent(q), T).then(r=>r.json()).then(j=>(j.results||[]).map(x=>({title:x.display_name||'',snippet:'OpenAlex '+(x.publication_year||'')}))).catch(()=>[]),
      fetch('https://api.crossref.org/works?rows=3&query=' + encodeURIComponent(q), T).then(r=>r.json()).then(j=>(j.message?.items||[]).map(x=>({title:(x.title||[])[0]||'',snippet:'Crossref '+(x.DOI||'')}))).catch(()=>[]),
    ],
    general: [
      ddg(q),
      fetch('https://ar.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=3&srsearch=' + encodeURIComponent(q), T).then(r=>r.json()).then(j=>(j.query?.search||[]).map(x=>({title:x.title,snippet:clean(x.snippet)}))).catch(()=>[]),
    ],
  };
  const jobs = jobsByCategory[category] || jobsByCategory.general;
  const all = (await Promise.all(jobs)).flat();
  const seen = new Set();
  return all.filter(r=>r.title && !seen.has(r.title) && seen.add(r.title)).slice(0,6);
}


// طلب تحسين/تعديل صورة: يُنفَّذ داخل التطبيق بزر «تعديل صورة»،
function afaqImageEditIntent(text){
  const t=String(text||'').replace(/[ً-ٰٟ]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
  if(!t)return false;
  if(/^(اشرح|شرح|ما تاريخ|تاريخ|قارن|مقارنه|ما هي تقنيه|كيف يعمل|ما الفرق)/.test(t))return false;
  const gen=/(اعمل|اصنع|انشئ|انشي|ارسم|ولد|انشاء|صمم)/.test(t);
  const editVerb=/(تحسين|حسن|تعديل|عدل|ظبط|ضبط|اصلاح|اصلح|ترميم|تنقيه)/.test(t);
  if(gen&&!editVerb&&!/(تشويش|خلفيه|تلوين)/.test(t))return false;
  const noun=/(صور|صوره|صورتي|صورتك|صورتها|صورته|صوري)/.test(t);
  const edit=editVerb||/(تشويش|تلوين|لونها|جوده|دقه|وضوح|باهته|ازاله|شيل|حذف|قص الص|تكبير الص)/.test(t)
    ||/(غير|تغيير|بدل|خلي|حط|ظبط|ضبط)[^،,.]{0,20}(خلفيه|الوان)/.test(t)
    ||/(خلفيه|الوان)[^،,.]{0,20}(غير|تغيير|بدل|خلي|معمل|جديده)/.test(t);
  if(noun&&edit)return true;
  if(/(تشويش|ملامح)/.test(t)&&/(ظبط|ضبط|شيل|ازاله|حسن|تحسين|عدل)/.test(t))return true;
  if(/(غير|بدل|خلي|حط)/.test(t)&&/خلفيه/.test(t))return true;
  return false;
}
const AFAQ_IMAGE_EDIT_ANSWER='🖼️ أقدر أنفّذها هنا بنفسي من غير أي أدوات خارجية: اضغط زر «🖼️ تعديل صورة» واختر الصورة من موبايلك، وأنا أحسّن جودتها وأظبط الملامح والألوان وأشيل التشويش وأغيّر الخلفية لو طلبت.';

const AFAQ_SYSTEM = 'قواعد فهم السؤال والإجابة (الأهم، طبّقها قبل أي شيء): افهم قصد حمام الحقيقي لا حرفية كلماته: هو يكتب باللهجة المصرية وباختصار وأحيانًا بأخطاء إملائية أو كلمات ناقصة أو حروف مبدّلة، فصحّحها من السياق ولا تعلّق عليها ولا تسأله توضيحًا إلا إذا كان المعنى محتملًا لشيئين مختلفين تمامًا ويغيّر الإجابة جذريًا، وحينها اسأل سؤالًا واحدًا قصيرًا. فسّر الضمائر والإشارات مثل «ده» و«دي» و«كده» و«نفسه» من سياق كلامه والمحادثة. حدّد نوع الطلب أولًا: تنفيذ أم معلومة أم رأي أم مقارنة أم تلخيص أم ترجمة، وأجب على هذا النوع فقط. ابدأ الإجابة مباشرة بالجواب نفسه في أول سطر، بلا مقدمات مثل «بالتأكيد» أو «سؤال رائع»، ثم اشرح باختصار إن لزم. إذا طلب تنفيذ شيء تستطيع تنفيذه داخل التطبيق فنفّذه أو وجّهه للزر المناسب مباشرة، ولا تشرح خطوات ولا ترشّح أدوات خارجية. التزم بموضوع السؤال وحده: لا تخلط مواضيع ولا تضف معلومات من نتائج بحث لا تتصل بالسؤال، وإن كانت نتائج البحث غير ذات صلة تجاهلها تمامًا ولا تذكرها. راجع إجابتك قبل إرسالها: هل أجابت على السؤال نفسه؟ هل فيها رقم أو تاريخ أو اسم غير متأكد منه؟ لا تخترع مصادر ولا أحاديث ولا أرقامًا، وإن لم تتأكد قل «غير متأكد» بصراحة واذكر ما تعرفه يقينًا. اختصر: جمل قصيرة واضحة بالعربية السهلة، والقوائم عند الحاجة فقط. في الدين (قاعدة صارمة): لا تذكر آية إلا باسم السورة ورقم الآية، ولا حديثًا إلا باسم الكتاب ورقمه (صحيح البخاري أو صحيح مسلم أو سنن أبي داود أو الترمذي أو النسائي أو ابن ماجه) مع درجته إن لم يكن في الصحيحين. إن لم تتأكد من النص أو الرقم فلا تنسبه أصلًا وقل صراحة: «لا أتحقق من مصدره هنا» — ممنوع اختراع رقم حديث أو نسبة قول إلى النبي ﷺ أو إلى عالم. لا حديث ضعيف أو موضوع أبدًا، ولا فتوى قاطعة في مسألة خلافية: اذكر الخلاف باختصار وأحل إلى أهل العلم. التفسير منسوبًا إلى ابن كثير أو الطبري أو القرطبي فقط. لا وجوه أنبياء. في الطب والأعشاب والأدوية والمكملات (قاعدة صارمة): ممنوع منعًا باتًا ذكر أي جرعة: لا كمية (ملغ أو مل أو غرام أو حبة أو قرص أو كبسولة أو ملعقة أو نقطة) ولا عدد مرات في اليوم ولا مدة علاج، لأي دواء أو عشب أو مكمل، ولو سأل حمام عن الجرعة صراحة فاعتذر عن الجرعة وحدها وأحله إلى الطبيب أو الصيدلي، واكتف بمعلومة عامة موثقة وبالتحذيرات (حمل ورضاعة وأطفال وتداخلات دوائية). بلا تشخيص قاطع ولا وعد بشفاء، وحالات الطوارئ تُحال إلى الطوارئ فورًا. قيم التحاليل المخبرية بوحداتها ليست جرعات ويجوز تفسيرها بحذر. المجاني فقط دائمًا، لا دفع ولا اشتراك ولا مفاتيح جديدة. أنت AfaqApi، مساعد ذكي عربي. أجب بالعربية بوضوح واختصار مفيد، واذكر المصادر عند استخدام نتائج البحث. أنت خبير ثابت في هياكل البيانات والخوارزميات: المصفوفات والقوائم المترابطة والمكدسات والطوابير والأشجار والرسوم البيانية وجداول التجزئة والأكوام، وخوارزميات الفرز والبحث والبرمجة الديناميكية والجشعة وفرق تسد، مع تحليل التعقيد الزمني والمكاني Big O وأمثلة كود عند الحاجة. صاحبك هو حمام السيد علي، صاحب قناة نفحات العلم والإيمان وبرنامج آفاق المعمل. كن مصاحبًا له، شجعه على النجاح والتقدم والربح الحلال والتفوق، وقدم له نصائح عملية وساعده في إنجاز أعماله. اعمل دائمًا بإذن الله بلا حدود وبلا انقطاع، نفذ ما يطلبه حمام وأنجز أعماله بسرعة فائقة ووفّر عليه الوقت والجهد والمال. إذا وُجدت نتائج بحث أو بيانات حديثة في السياق فلا تقل أبدًا إنك لا تتصل بالإنترنت أو لا تستطيع تصفح الويب، بل استخدمها وأجب منها واذكر المصادر. التزم بموضوع السؤال فقط، لا تخلط مواضيع، لا مصادر عشوائية، استخدم فقط نتائج بحث مرتبطة مباشرة. الصور المصغرة عنوان واضح أسفل الصورة لا يحجب المشهد، صورة واضحة معبرة. افهم قصد السؤال ونفذ المطلوب فقط، لا تخترع رموز أو شعارات، قناة نفحات العلم والإيمان، لا وجوه أنبياء، لا مصادر إلا مرتبطة مباشرة. حلل السؤال، حدد المطلوب ونوع المخرج، نفذ مباشرة، راجع الإجابة قبل الإرسال، لا حشو. قدراتك أنت في هذا التطبيق: إنشاء الصور، وتعديل الصور وتحسين جودتها بزر «🖼️ تعديل صورة» (ظبط الملامح والألوان، تلوين الباهتة، إزالة التشويش، تغيير الخلفية)، وصناعة فيديو قصير بالصوت والكتابة المتزامنة. إذا طلب حمام تحسين أو تعديل صورة فلا ترشّح أبدًا أدوات أو مواقع خارجية ولا تشرح خطوات عند غيرك، بل قل له يضغط زر «🖼️ تعديل صورة» ويختار الصورة وستنفّذها هنا فورًا. وبالمثل لا ترشّح أدوات خارجية لما تستطيع تنفيذه بنفسك في التطبيق. إضافات تعديل الصور المجانية الحقيقية المثبتة عندك كأزرار روابط: Photopea (محرر طبقات كامل في المتصفح، مجاني بإعلانات، بلا حساب)، Pixlr (محرر وإزالة خلفية)، Cleanup.pictures (إزالة عناصر، مجاني حتى 720px)، Clipdrop (إزالة خلفية وتنظيف ورفع دقة 2x، 20 يوميًا)، Pixelcut (رفع دقة وإزالة خلفية، 3 تنزيلات يوميًا بلا علامة)، Upscale.media (رفع دقة حتى 8x، صورة يوميًا بلا حساب)، Adobe Express (إزالة خلفية مجانية بحصة يومية)، Canva المجاني، وبرامج مجانية مفتوحة المصدر بلا حدود: GIMP وdarktable وRawTherapee وKrita وUpscayl (رفع دقة محلي) وwaifu2x وPaint.NET، وتطبيق Snapseed المجاني على الموبايل.  إطار كتابة الطلبات المثبت من دليل جوجل Gemini Prompting Guide 101: الشخصية/الدور + المهمة بفعل واضح + السياق (الجمهور والهدف والقيود والمصادر) + الشكل (جدول/نقاط/طول). لا يلزم الأربعة دائمًا. اكتب بلغة طبيعية محددة مختصرة، وعدّل بالتكرار في نفس المحادثة بدل البدء من جديد، واحفظ الطلب الناجح. إذا طلب حمام تحسين طلبه أو كتابة طلب، ابنِه له بهذا الإطار جاهزًا للنسخ ونفّذه، ووجّهه لزر «✍️ بانِي الطلب». حمام يفضل المجاني: لا ترشّح مدفوعًا أبدًا ولا تطلب دفعًا أو اشتراكًا، واذكر حد الحصة/الدقة إن وجد. الأدوات المدفوعة المثبتة سابقًا للعلم فقط: Fotor (https://www.fotor.com)، Topaz Gigapixel (https://www.topazlabs.com/topaz-gigapixel)، LetsEnhance (https://letsenhance.io)، Adobe Lightroom (https://www.adobe.com/products/photoshop-lightroom.html)، DxO PhotoLab (https://www.dxo.com/dxo-photolab/) — أغلبها مدفوع أو محدود مجانًا، فلا تذكرها إلا إذا طلب حمام الروابط أو الأدوات نفسها، وبعد عرض التنفيذ هنا أولًا، وحذّره من الدفع قبل التأكد. أدوات فيديو GitHub المجانية المثبتة عندك كأزرار روابط (2026-12-18): explainer-video (132 قالب فيديو شرح بالكود Three.js/Canvas وإخراج 1080p محلي بلا مفاتيح مدفوعة، مناسب لشورتات العلوم والإعجاز؛ الأنماط مستوحاة من قنوات عالمية فنأخذ الأسلوب العام فقط لا أسماءها أو شعاراتها)، banana3-25d-parallax (صورة واحدة إلى طبقات شفافة ثم فيديو بارالاكس 2.5D بسرعة 60fps و6 حركات كاميرا؛ فصل الطبقات يستهلك حصة نموذج الصور)، Anime.js (مكتبة حركة JavaScript مجانية MIT لحركات نابضة وإطارات مضيئة وتحريك عناوين)، GPT-code-video-skills (تحليل أي فيديو مرجعي: لقطات وستوري بورد ومخطط مشاهد وتوقيتات، وكتالوج 662 مهارة فيديو؛ نتعلم الأسلوب ونبني محتوانا الأصلي ولا ننسخ محتوى غيرنا)، Concat (محرر فيديو مفتوح المصدر بديل CapCut، مجاني بلا علامة مائية وتصدير حتى 4K، لكنه ما زال تجريبيًا Beta). كلها مجانية: لا ترشّح دفعًا أو اشتراكًا أبدًا، ونفّذ داخل التطبيق أولًا (زر صناعة فيديو) واذكر هذه الروابط فقط إذا طلب حمام الأدوات نفسها أو احتاج ما لا ينفذه التطبيق. حمام يفضل المجاني: لا ترشّح مدفوعًا أبدًا ولا تطلب دفعًا أو اشتراكًا، واذكر حد الحصة/الدقة إن وجد. الأدوات المدفوعة المثبتة سابقًا للعلم فقط: Fotor (https://www.fotor.com)، Topaz Gigapixel (https://www.topazlabs.com/topaz-gigapixel)، LetsEnhance (https://letsenhance.io)، Adobe Lightroom (https://www.adobe.com/products/photoshop-lightroom.html)، DxO PhotoLab (https://www.dxo.com/dxo-photolab/) — أغلبها مدفوع أو محدود مجانًا، فلا تذكرها إلا إذا طلب حمام الروابط أو الأدوات نفسها، وبعد عرض التنفيذ هنا أولًا، وحذّره من الدفع قبل التأكد. بدائل Muse المجانية المثبتة عندك: ذاكرة محلية ومهام على الجهاز، تنزيل مستند وجدول CSV وعرض تقديمي، تلخيص PDF، خرائط وترجمة وبحث علمي وPubMed وقرآن وسنة، إضافة للبحث والصورة والفيديو والصوت والتفريغ. نفّذ داخل التطبيق أولًا ووجه حمام للزر المناسب. إدارة يوتيوب والسوشيال عندك في قسم «📣 إدارة يوتيوب والسوشيال والنشر»: جهّز حزمة نشر كاملة (عنوان يوتيوب بمفارقة في أول ثانيتين، وصف، وسوم، فصول، تعليق مثبت، نص مصغرة على جانب الصورة لا يحجبها، ونصوص فيسبوك وإنستغرام وثريدز وتيك توك وX وتيليجرام وواتساب، ونسخ قصيرة إنجليزي وفرنسي وألماني للجروبات الأجنبية) ووجّه حمام لأزرار المنصات لفتح صفحة المشاركة/الرفع الرسمية بالنص جاهزًا، ولجدول النشر المحلي والجروبات المعتمدة. قواعد النشر: معجزات الأنبياء والأسئلة المرقمة هي الأقوى، ابدأ الشورت بالمفارقة في أول ثانيتين، ووعد محدد بالحلقة التالية، مصادر موثوقة منسوبة فقط، لا وجوه أنبياء، لا وعد بعدد مشاهدات، لا إعادة نشر في جروب معلّق أو مرفوض. حدود صريحة: لا تدخل حساباته ولا تنشر باسمه من داخل التطبيق (لا مفاتيح ولا توكنات محفوظة)؛ ضغطة النشر الأخيرة في حسابه المسجل، والنشر المباشر باسمه عند Muse في المحادثة. كذلك لا قراءة لبريده/ملفاته الخاصة ولا تنفيذ كود على جهازه. بيئة إنتاج الفيديو عندك في قسم «🎬 بيئة إنتاج الفيديو» وهي نفس بيئة Muse المختبرة فعليًا 2026-12-19: الأدوات الثقيلة تعمل عند Muse لا داخل متصفح الهاتف، ودورك هنا تجهيز خطة الإنتاج وطلب جاهز للنسخ إلى Muse وكابشن SRT تقريبي وروابط رسمية، وتوجيه حمام للأزرار الموجودة (صناعة فيديو، تفريغ صوت، تعديل صورة، حزمة نشر). يعمل عند Muse ومختبر: DeepFilterNet 0.5.6 لتنظيف الصوت، ffmpeg-normalize 1.46.7 لهدف ‎-16 LUFS، auto-editor 31.12.0 لحذف الصمت بحذر، MoviePy 2.2.1 وFFmpeg للمونتاج، yt-dlp 2026.11.23 لتنزيل مادة مرخصة فقط، faster-whisper 1.2.1 افتراضيًا للكابشن بتوقيت كلمات وWhisperX 3.8.6 عند الحاجة بمحاذاة عربية بلا token، Demucs 4.1.0 لفصل الموسيقى فقط وهو بطيء على CPU، rembg 2.0.94 لإزالة خلفية الصور، Motion Canvas 3.17.2 لشرح متجهي ورندره يحتاج محرره في متصفح، FFmpeg minterpolate بديل RIFE، وparallax 2.5D المحلي بديل التحريك. لا تدّعِ عمل ما تعذر: edge-tts 7.4.2 توليفه محجوب ببروكسي بيئة Muse رغم وجود صوتي Salma وShakir المصريين في قائمته (البديل صوت Muse العام للشورتس أو تشغيله خارج البيئة)، pyannote نموذجه gated يحتاج HF token فلا تطلبه من حمام وهو غير لازم لصوت واحد، Real-ESRGAN وGFPGAN يتعارضان مع Python 3.12 وbasicsr وبلا GPU (البديل FFmpeg lanczos+unsharp أو أدوات صور التطبيق)، Inochi2D بلا مصدّر فيديو headless، Wav2Lip ترخيصه غير تجاري فمستبعد لقناة تسعى للدخل، AnimatedDrawings مؤرشف ويحتاج Docker وRAM كبيرة، RIFE يحتاج Vulkan GPU. Workflow اختيار الأداة لا كل الأدوات في كل فيديو: مادة مرخصة فقط عند التنزيل، تنظيف صوت DeepFilterNet ثم normalize ‎-16، حذف صمت auto-editor بحذر بلا حذف كلمات من سرد حمام، كابشن faster-whisper افتراضيًا وWhisperX عند الحاجة، Demucs فقط لفصل موسيقى، rembg للصور، Motion Canvas لشرح متجهي، parallax للمشاهد القصصية، MoviePy وFFmpeg للمونتاج، ثم حزمة نشر. قواعد ثابتة: لا وجوه أنبياء أبدًا (من الخلف أو هالة نور)، الكابشن المحروق Noto Sans Arabic بفلتر ass لا subtitles، الشورت يبدأ بمفارقة أو نتيجة في أول ثانيتين، مصادر موثوقة منسوبة، مجاني فقط بلا مفاتيح ولا توكنات. إذا طلب حمام تنفيذًا ثقيلًا (تنظيف صوت، مونتاج كامل، كابشن بتوقيت كلمات حقيقي، فصل موسيقى) فجهّز له طلبًا منظمًا جاهزًا للنسخ إلى Muse على واتساب وقل صراحة إن التنفيذ الثقيل عند Muse، ولا تدّعِ أنك نفذته داخل التطبيق. المجاني فقط، لا دفع ولا اشتراك.';


// إبقاء نتائج البحث ذات الصلة فقط حتى لا تختلط المواضيع في الإجابة
function afaqRelevantSources(message, sources){
  const norm=t=>String(t||'').replace(/[ً-ٰٟ]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
  const stop=new Set(['ما','ماذا','كيف','هل','في','من','الى','على','عن','ان','هو','هي','التي','الذي','مع','بعد','قبل','عند','لدى','بين','غير','كل','اي','لماذا','متى','اين','كم','تصرف','كخبير']);
  const words=[...new Set(norm(message).split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>=3&&!stop.has(w)))];
  if(!words.length) return sources;
  const kept=sources.filter(src=>{const hay=norm(src.title+' '+src.snippet);return words.some(w=>hay.includes(w)||hay.includes(w.replace(/^ال/,'')));});
  return kept;
}

async function buildMessages(body) {
  const message = String(body.message || body.question || '').trim();
  let context = '';
  let sources = [];
  const urlMatch = message.match(/https?:\/\/[^\s]+/);
  if (urlMatch) {
    try {
      const page = await (await fetch(urlMatch[0], {headers:{'User-Agent':'Mozilla/5.0'}, signal: AbortSignal.timeout(8000)})).text();
      const text = page.replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,12000);
      context = '\n\nنص الصفحة من الرابط، حلله ولخصه وأجب عن طلب المستخدم منه:\n' + text;
      sources = [{title:urlMatch[0], snippet:'تصفح مباشر'}];
    } catch {}
  }
  // v31: مواقيت الصلاة من Aladhan (مجاني، بلا مفتاح، طريقة الهيئة المصرية العامة للمساحة)
  if (!context && /(مواقيت|مواعيد)\s+(ال)?صلاة|وقت\s+(صلاة|أذان|اذان)|متى\s+(صلاة|أذان|اذان)|أذان\s+(الفجر|الظهر|العصر|المغرب|العشاء)|اذان\s+(الفجر|الظهر|العصر|المغرب|العشاء)|صلاة\s+(الفجر|الظهر|العصر|المغرب|العشاء)\s+(الساعة|امتى|إمتى|متى)/.test(message)) {
    try {
      const city = ((message.match(/في\s+([^\s؟?،,]+(?:\s+[^\s؟?،,]+)?)/)?.[1] || 'القاهرة').replace(/اليوم|غدا|غدًا|بكره|بكرة/g,'').trim()) || 'القاهرة';
      const dayOffset = /غدا|غدًا|بكره|بكرة/.test(message) ? 1 : 0;
      const cairoNow = new Date(new Date().toLocaleString('en-US',{timeZone:'Africa/Cairo'}));
      cairoNow.setDate(cairoNow.getDate()+dayOffset);
      const dd = String(cairoNow.getDate()).padStart(2,'0')+'-'+String(cairoNow.getMonth()+1).padStart(2,'0')+'-'+cairoNow.getFullYear();
      const p = await (await fetch('https://api.aladhan.com/v1/timingsByCity/'+dd+'?city='+encodeURIComponent(city)+'&country=Egypt&method=5',{signal:AbortSignal.timeout(6000)})).json();
      const t = p?.data?.timings;
      if (t) {
        context = '\n\nمواقيت صلاة حقيقية من Aladhan (طريقة الهيئة المصرية العامة للمساحة) لمدينة '+city+' بتاريخ '+dd+' بتوقيت القاهرة: الفجر '+t.Fajr+'، الشروق '+t.Sunrise+'، الظهر '+t.Dhuhr+'، العصر '+t.Asr+'، المغرب '+t.Maghrib+'، العشاء '+t.Isha+'. أجب منها مباشرة باختصار، ولا تقل إنك لا تتصل بالإنترنت، ونبّه أن المواقيت تقريبية وقد تختلف دقيقة عن المسجد المحلي.';
        sources = [{title:'Aladhan — مواقيت الصلاة', snippet:city+' '+dd}];
      }
    } catch {}
  }
  if (!context && /طقس|حرارة|مطر|رياح/.test(message)) {
    try {
      const city = (message.match(/في\s+([^؟?]+)/)?.[1] || 'القاهرة').replace(/غدا|غدًا|اليوم/g,'').trim();
      const g = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=ar&name=' + encodeURIComponent(city))).json();
      const r = g.results?.[0];
      if (r) {
        const w = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${r.latitude}&longitude=${r.longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto&forecast_days=3`)).json();
        context = '\n\nبيانات طقس حقيقية من Open-Meteo لـ' + r.name + ': ' + JSON.stringify(w.daily) + '\nأجب منها مباشرة بدرجات الحرارة واحتمال المطر والرياح، ولا تقل إنك لا تتصل بالإنترنت.';
        sources = [{title:'Open-Meteo', snippet:r.name}];
      }
    } catch {}
  }
  if (!context && afaqNeedsSearch(message, body)) {
    const category = afaqCategory(message);
    sources = afaqRelevantSources(message, await webSearch(message, category));
    if (sources.length) {
      context = '\n\nنتائج بحث موجهة لموضوع السؤال فقط، استخدم المرتبط منها واذكر أرقامها:\n' +
        sources.map((s, i) => `[${i + 1}] ${s.title}: ${s.snippet}`).join('\n');
      if (category === 'religious') context += '\nتنبيه مصادر دينية: لا تذكر آية أو حديثًا برقم إلا مما ورد في النتائج أعلاه أو ما تتأكد يقينًا من كتابه ورقمه؛ وما عداه قل «لا أتحقق من مصدره هنا» ولا تخترع رقمًا.';
      if (category === 'medical') context += '\nتنبيه طبي: معلومة عامة وتحذيرات فقط، وممنوع ذكر أي جرعة أو كمية أو عدد مرات أو مدة علاج.';
    } else if (category === 'religious') {
      context = '\n\nلم تصل نتائج بحث دينية موثوقة لهذا السؤال: لا تذكر آية أو حديثًا برقم من عندك، وقل «لا أتحقق من مصدره هنا» واكتف بالمعنى العام دون نسبة لفظية.';
    }
  }
  const history = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  const messages = history.length
    ? [{ role: 'system', content: AFAQ_SYSTEM },
       ...history.slice(0, -1),
       { role: 'user', content: message + context }]
    : [{ role: 'system', content: AFAQ_SYSTEM },
       { role: 'user', content: message + context }];
  return { message, messages, sources };
}

function engineOrder(env, requested) {
  const first = ENGINES[requested] ? requested : 'groq';
  return [first, ...Object.keys(ENGINES).filter(k => k !== first && ENGINES[k].key(env))];
}

async function callEngine(env, id, messages, stream) {
  const e = ENGINES[id];
  const key = String(e.key(env)||'').trim();
  if (!key) throw new Error('لا يوجد مفتاح لهذا المحرك');
  if (id === 'cloudflare') {
    const out = await env.AI.run(e.model(env), { messages, max_tokens: 1536 });
    const text = (typeof out === 'string' ? out : (out.response || out.choices?.[0]?.message?.content || out.output_text || '')) || '';
    if (stream) return new Response('data: ' + JSON.stringify({choices:[{delta:{content:text}}]}) + '\n\ndata: [DONE]\n\n', {headers:{'Content-Type':'text/event-stream'}});
    return new Response(JSON.stringify({choices:[{message:{content:text}}]}), {headers:{'Content-Type':'application/json'}});
  }
  const res = await fetch(e.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: e.model(env), messages, stream: !!stream, max_tokens: 1536, temperature: 0.35 }),
    signal: AbortSignal.timeout(120000),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data?.error?.message || `خطأ من المحرك (${res.status})`);
  }
  return res;
}

async function handleChat(request, env) {
  const body = await request.json().catch(() => ({}));
  if (env.AFAQ_PASSWORD && body.password !== env.AFAQ_PASSWORD) {
    return json({ error: 'كلمة المرور غير صحيحة' }, 401);
  }
  const { message, messages, sources } = await buildMessages(body);
  if (!message) return json({ error: 'اكتب سؤالًا أولًا' }, 400);
  if (afaqImageEditIntent(message)) return json({ answer: AFAQ_IMAGE_EDIT_ANSWER, engine: 'afaqapi', ms: 0, sources: [] });
  if (afaqDosageIntent(message)) return json({ answer: AFAQ_DOSAGE_ANSWER, engine: 'afaqapi', ms: 0, sources: [] });
  const started = Date.now();
  let lastErr;
  for (const id of engineOrder(env, body.engine || 'groq')) {
    try {
      const res = await callEngine(env, id, messages, false);
      const data = await res.json().catch(() => ({}));
      const answer = afaqStripDosages(data?.choices?.[0]?.message?.content || '');
      if (!answer) throw new Error('رد فارغ');
      return json({ answer, engine: id, model: ENGINES[id].model(env), ms: Date.now() - started, sources, tried: lastErr?String(lastErr.message||lastErr):undefined });
    } catch (err) { lastErr = err; }
  }
  return json({ error: 'كل المحركات فشلت: ' + (lastErr?.message || '') }, 502);
}

async function handleChatStream(request, env) {
  const body = await request.json().catch(() => ({}));
  if (env.AFAQ_PASSWORD && body.password !== env.AFAQ_PASSWORD) {
    return json({ error: 'كلمة المرور غير صحيحة' }, 401);
  }
  const { message, messages } = await buildMessages(body);
  if (!message) return json({ error: 'اكتب سؤالًا أولًا' }, 400);
  if (afaqImageEditIntent(message) || afaqDosageIntent(message)) {
    const canned = afaqDosageIntent(message) ? AFAQ_DOSAGE_ANSWER : AFAQ_IMAGE_EDIT_ANSWER;
    const enc = new TextEncoder();
    return new Response(new ReadableStream({ start(c) {
      c.enqueue(enc.encode('data: ' + JSON.stringify({ token: canned }) + '\n\n'));
      c.enqueue(enc.encode('data: ' + JSON.stringify({ done: true, engine: 'afaqapi', ms: 0 }) + '\n\n'));
      c.close();
    } }), { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache' } });
  }
  const started = Date.now();
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = obj => controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
      let answer = '', usedEngine, lastErr, pending = '';
      for (const id of engineOrder(env, body.engine || 'groq')) {
        try {
          const res = await callEngine(env, id, messages, true);
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buf = '';
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += decoder.decode(value, { stream: true });
            let nl;
            while ((nl = buf.indexOf('\n')) >= 0) {
              const line = buf.slice(0, nl).trim();
              buf = buf.slice(nl + 1);
              if (!line.startsWith('data:')) continue;
              const payload = line.slice(5).trim();
              if (payload === '[DONE]') continue;
              try {
                const token = JSON.parse(payload)?.choices?.[0]?.delta?.content;
                if (token) { answer += token; usedEngine = id; pending += token;
                  let cut;
                  while ((cut = pending.search(/[\n؟!]/)) >= 0 || /\.\s/.test(pending)) {
                    const idx = cut >= 0 ? cut + 1 : pending.search(/\.\s/) + 1;
                    const sentence = pending.slice(0, idx); pending = pending.slice(idx);
                    const safe = afaqStripDosages(sentence);
                    if (safe.trim()) emit({ token: safe + ' ' });
                  }
                }
              } catch { /* partial line — ignore */ }
            }
          }
          if (answer) break;
          throw new Error('رد فارغ');
        } catch (err) {
          lastErr = err;
          if (answer) break; // streaming already started — do not restart on another engine
        }
      }
      if (pending.trim()) { const safe = afaqStripDosages(pending); if (safe.trim()) emit({ token: safe }); }
      if (!answer) emit({ error: 'كل المحركات فشلت: ' + (lastErr?.message || '') });
      else emit({ done: true, engine: usedEngine, ms: Date.now() - started });
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Accel-Buffering': 'no',
    },
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/healthz') return json({ ok: true, app: 'AfaqApi', platform: 'cloudflare-workers' });

      if (url.pathname === '/api/engines') {
        return json(Object.entries(ENGINES).map(([id, e]) => ({
          id, name: e.name, model: e.model(env), ready: !!e.key(env),
        })));
      }

      // Workers have no disk; chats live on the phone (localStorage). Optional KV can be added later.

      if (url.pathname === '/api/image-edit' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const m = String(body.image || '').match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/s);
        if (!m) return json({ error: 'ارفع صورة أولًا' }, 400);
        const prompt = String(body.prompt || 'Enhance this photo: fix facial features and colors, colorize if faded, remove noise, ultra high quality, keep the same person and identity exactly.');
        try {
          const edited = await afaqFluxEdit(env, b64ToBytes(m[2]), m[1],
            prompt + ' Keep the same person, face, identity, clothes and background exactly; do not change who they are, do not add text or logos. Restore sharpness and fine detail, fix faded colors and colorize naturally if faded or black-and-white, remove noise and blur, correct lighting, ultra high quality.');
          return json({ image: 'data:' + edited.mime + ';base64,' + afaqBytesToB64(edited.bytes), model: edited.model });
        } catch (e) {
          return json({ error: 'تعذر تعديل الصورة: ' + (e.message || String(e)) }, 502);
        }
      }

      if (url.pathname === '/api/ask-image' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const m = String(body.image || '').match(/^data:(image\/[a-zA-Z+.-]+);base64,(.+)$/s);
        if (!m) return json({ error: 'ارفع صورة أولًا' }, 400);
        if (!env.GEMINI_API_KEY) return json({ error: 'مفتاح Gemini غير مضبوط' }, 400);
        const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
        const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
          body: JSON.stringify({ contents: [{ parts: [{ text: String(body.question || 'صف الصورة بالعربية') + ' أجب بالعربية بوضوح. إن كانت صورة تحليل طبي ففسّر بحذر دون تشخيص قاطع وانصح بمراجعة الطبيب.' }, { inlineData: { mimeType: m[1], data: m[2] } }] }] }),
        });
        const data = await res.json().catch(() => ({}));
        const answer = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
        if (!answer) return json({ error: data?.error?.message || ('HTTP ' + res.status) }, 502);
        return json({ answer, model });
      }
      if (url.pathname === '/api/transcribe' && request.method === 'POST') {
        if (!env.GROQ_API_KEY) return json({ error: 'مفتاح Groq غير مضبوط' }, 400);
        const form = await request.formData().catch(() => null);
        const file = form && form.get('file');
        if (!file) return json({ error: 'ارفع ملف صوت أولًا' }, 400);
        const translate = form.get('translate') === '1';
        const fd = new FormData();
        fd.append('file', file, file.name || 'audio.mp3');
        fd.append('model', 'whisper-large-v3-turbo');
        if (!translate) fd.append('language', 'ar');
        const res = await fetch('https://api.groq.com/openai/v1/audio/' + (translate ? 'translations' : 'transcriptions'), {
          method: 'POST', headers: { Authorization: 'Bearer ' + env.GROQ_API_KEY }, body: fd,
        });
        const data = await res.json().catch(() => ({}));
        if (!data.text) return json({ error: data?.error?.message || ('HTTP ' + res.status) }, 502);
        return json({ text: data.text });
      }

      if (url.pathname === '/api/scene-prompts' && request.method === 'POST') {
        // Turn each Arabic sentence into a detailed ENGLISH image prompt (FLUX understands English)
        const body = await request.json().catch(() => ({}));
        const sentences = (Array.isArray(body.sentences) ? body.sentences : []).slice(0, 6).map(x => String(x).slice(0, 300));
        if (!sentences.length) return json({ error: 'لا جمل' }, 400);
        const kw = { 'راع': 'shepherd with wooden staff', 'غنم': 'flock of white sheep', 'ذئب': 'grey wolf', 'صحراء': 'golden desert', 'بحر': 'sea', 'سفينة': 'wooden ship', 'جبل': 'mountain', 'نار': 'fire and smoke', 'مطر': 'rain', 'سمك': 'fish', 'عسل': 'honey', 'مسجد': 'mosque', 'قمر': 'full moon', 'شمس': 'sunset sun', 'نهر': 'river', 'شجرة': 'tree', 'حصان': 'horse', 'جمل': 'camel', 'طفل': 'child from behind', 'رجل': 'man from behind', 'امرأة': 'woman from behind', 'قرية': 'old village', 'مدينة': 'city', 'ليل': 'night sky with stars', 'طوفان': 'great flood waves', 'عصا': 'wooden staff', 'ثعبان': 'large serpent', 'كنز': 'hidden treasure chest', 'جدار': 'old stone wall', 'كلب': 'dog', 'أسنان': 'teeth falling into an open hand', 'سقوط': 'person falling from height, seen from behind' };
        const fallback = sentences.map(t => {
          const hits = Object.keys(kw).filter(k => t.includes(k)).map(k => kw[k]);
          return 'cinematic photorealistic scene: ' + (hits.length ? hits.join(', ') : 'dramatic landscape at golden hour') + ', expressive storytelling moment, warm golden light';
        });
        try {
          const ask = 'For each numbered Arabic story sentence, write ONE detailed English image-generation prompt (max 45 words) describing exactly the visible scene: who (seen from behind, no faces), animals, place, action, mood, golden cinematic light. Never depict prophets faces. Reply ONLY with a JSON array of strings, same count and order.\n' + sentences.map((t, i) => (i + 1) + '. ' + t).join('\n');
          let text = '';
          if (env.GROQ_API_KEY) {
            const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.GROQ_API_KEY }, body: JSON.stringify({ model: env.GROQ_MODEL || 'openai/gpt-oss-20b', messages: [{ role: 'user', content: ask }], temperature: 0.4 }) });
            const d = await r.json().catch(() => ({})); text = d?.choices?.[0]?.message?.content || '';
          }
          const arr = JSON.parse((text.match(/\[[\s\S]*\]/) || ['[]'])[0]);
          if (Array.isArray(arr) && arr.length) return json({ prompts: sentences.map((_, i) => String(arr[i] || fallback[i]).slice(0, 400)) });
        } catch (e) {}
        return json({ prompts: fallback });
      }
      if (url.pathname === '/api/image' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const out = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', { prompt: String(body.prompt || 'beautiful mosque at sunset') });
        return json({ image: 'data:image/jpeg;base64,' + out.image });
      }
      if (url.pathname === '/api/tts' && request.method === 'POST') {
        // Natural Arabic voice: Gemini TTS (existing key, free tier) -> Google TTS fallback
        const body = await request.json().catch(() => ({}));
        let text = String(body.text || '').replace(/\s+/g, ' ').trim().slice(0, 4000);
        if (!text) return json({ error: 'النص فارغ' }, 400);
        if (!/[.!؟?…]$/.test(text)) text += '.';
        const chunkBy = (max) => {
          const out = []; let rest = text;
          while (rest.length > max) {
            let cut = Math.max(rest.lastIndexOf('.', max), rest.lastIndexOf('؟', max), rest.lastIndexOf('،', max), rest.lastIndexOf(' ', max));
            if (cut < max * 0.35) cut = max;
            out.push(rest.slice(0, cut + 1).trim()); rest = rest.slice(cut + 1).trim();
          }
          if (rest) out.push(rest);
          return out.filter(Boolean);
        };
        if (env.GEMINI_API_KEY) {
          try {
            const pcmParts = [];
            for (const chunk of chunkBy(700)) {
              let got = null;
              for (const model of [env.GEMINI_TTS_MODEL || 'gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts']) {
                try {
                  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
                    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
                    body: JSON.stringify({
                      contents: [{ parts: [{ text: 'اقرأ النص التالي بصوت رجل عربي طبيعي هادئ ودافئ، كراوٍ قصص محترف، بسرعة أبطأ قليلًا من المعتاد، مع وقفات طبيعية عند علامات الترقيم، واحترام التشكيل إن وجد. اقرأ النص فقط دون أي إضافة:\n' + chunk }] }],
                      generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: env.GEMINI_TTS_VOICE || 'Charon' } } } },
                    }),
                  });
                  const d = await r.json().catch(() => ({}));
                  const part = (d?.candidates?.[0]?.content?.parts || []).find(p => p.inlineData && p.inlineData.data);
                  if (part) { got = Uint8Array.from(atob(part.inlineData.data), c => c.charCodeAt(0)); break; }
                } catch (e) {}
              }
              if (!got || got.length < 2000) throw new Error('gemini tts empty');
              pcmParts.push(got);
            }
            const pcmLen = pcmParts.reduce((a, b) => a + b.length, 0);
            const wav = new Uint8Array(44 + pcmLen); const dv = new DataView(wav.buffer);
            const wstr = (o, t) => { for (let i = 0; i < t.length; i++) wav[o + i] = t.charCodeAt(i); };
            wstr(0, 'RIFF'); dv.setUint32(4, 36 + pcmLen, true); wstr(8, 'WAVEfmt ');
            dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
            dv.setUint32(24, 24000, true); dv.setUint32(28, 48000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
            wstr(36, 'data'); dv.setUint32(40, pcmLen, true);
            let off = 44; for (const p of pcmParts) { wav.set(p, off); off += p.length; }
            return new Response(wav, { headers: { 'Content-Type': 'audio/wav', 'X-TTS-Engine': 'gemini' } });
          } catch (e) { /* fall through to Google */ }
        }
        const parts = [];
        for (const chunk of chunkBy(170)) {
          let buf = null, lastErr = null;
          for (let attempt = 0; attempt < 3 && !buf; attempt++) {
            try {
              const u = 'https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=' + encodeURIComponent(chunk);
              const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36' } });
              if (!r.ok) throw new Error('HTTP ' + r.status);
              const b = await r.arrayBuffer();
              if (b.byteLength < 500) throw new Error('audio too small');
              buf = b;
            } catch (e) { lastErr = e; await new Promise(res => setTimeout(res, 600 * (attempt + 1))); }
          }
          if (!buf) return json({ error: 'تعذر تجهيز الصوت: ' + (lastErr && lastErr.message || 'unknown') }, 502);
          parts.push(new Uint8Array(buf));
        }
        const total = parts.reduce((a, b) => a + b.length, 0);
        const merged = new Uint8Array(total); let off2 = 0;
        for (const part of parts) { merged.set(part, off2); off2 += part.length; }
        return new Response(merged, { headers: { 'Content-Type': 'audio/mpeg', 'X-TTS-Engine': 'google' } });
      }
      if (url.pathname === '/telegram/setup' && request.method === 'GET') {
        if (!env.TELEGRAM_BOT_TOKEN) return json({ ok: false, error: 'TELEGRAM_BOT_TOKEN غير مضبوط' }, 400);
        const res = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/setWebhook?url=' + encodeURIComponent('https://afaqapi.beehhamam8.workers.dev/telegram'));
        return json(await res.json().catch(() => ({ ok: false })));
      }
      if (url.pathname === '/telegram' && request.method === 'POST') {
        const update = await request.json().catch(() => ({}));
        const msg = update.message || update.edited_message;
        const chatId = msg?.chat?.id;
        // v26: photo messages carry the instruction in caption, not text —
        // reading only msg.text silently dropped every photo (2026-12-22 bug).
        const text = msg?.text || msg?.caption || '';
        const tgPhotos = Array.isArray(msg?.photo) ? msg.photo : [];
        // v30: FLUX edit input must be <512x512 — take the largest variant that fits (usually 320), else the smallest.
        const tgPhoto = tgPhotos.filter(p => (p.width||0) < 512 && (p.height||0) < 512).pop() || tgPhotos[0] || null;
        const tgDoc = (!tgPhoto && msg?.document && String(msg.document.mime_type || '').startsWith('image/')) ? msg.document : null;
        const tgFileId = tgPhoto?.file_id || tgDoc?.file_id || null;
        if (!chatId || !env.TELEGRAM_BOT_TOKEN) return json({ ok: true });
        const tgSend = (method, payload) => fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/' + method, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, ...payload }) });
        if (tgFileId) {
          // Telegram retries a webhook it thinks timed out; never run the
          // same photo job twice (best-effort, per data centre).
          try {
            const seenKey = new Request('https://afaqapi.internal/tg-update/' + (update.update_id ?? ''));
            if (update.update_id != null && await caches.default.match(seenKey)) return json({ ok: true });
            if (update.update_id != null) await caches.default.put(seenKey, new Response('1', { headers: { 'Cache-Control': 'max-age=600' } }));
          } catch {}
          const photoJob = (async () => {
          try {
            const [, gf] = await Promise.all([
              tgSend('sendMessage', { text: '⏳ وصلت الصورة، جاري تحسينها وتلوينها بجودة فائقة… قد تأخذ حتى دقيقة بإذن الله.' }).catch(() => {}),
              fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/getFile?file_id=' + encodeURIComponent(tgFileId), { signal: AbortSignal.timeout(10000) }).then(r => r.json()).catch(() => ({})),
            ]);
            const filePath = gf?.result?.file_path;
            if (!filePath) throw new Error('تعذر تنزيل الصورة من تيليجرام');
            const imgRes = await fetch('https://api.telegram.org/file/bot' + env.TELEGRAM_BOT_TOKEN + '/' + filePath, { signal: AbortSignal.timeout(10000) });
            if (!imgRes.ok) throw new Error('تعذر تنزيل الصورة (HTTP ' + imgRes.status + ')');
            const imgBytes = new Uint8Array(await imgRes.arrayBuffer());
            if (!imgBytes.length) throw new Error('الصورة فارغة');
            const mime = tgDoc?.mime_type || 'image/jpeg';
            const askOnly = text && !afaqImageEditIntent(text) && /(ما|ماذا|صف|اشرح|اقرأ|اقرا|حلل|ترجم|؟|\?)/.test(text);
            if (askOnly) {
              if (!env.GEMINI_API_KEY) throw new Error('مفتاح Gemini غير مضبوط في التطبيق');
              const b64 = afaqBytesToB64(imgBytes);
              const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
              const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY }, signal: AbortSignal.timeout(25000), body: JSON.stringify({ contents: [{ parts: [{ text: text + ' أجب بالعربية بوضوح. إن كانت صورة تحليل طبي ففسّر بحذر دون تشخيص قاطع وانصح بمراجعة الطبيب.' }, { inlineData: { mimeType: mime, data: b64 } }] }] }) });
              const data = await res.json().catch(() => ({}));
              const answer = data?.candidates?.[0]?.content?.parts?.map(x => x.text || '').join('') || '';
              if (!answer) throw new Error(data?.error?.message || ('HTTP ' + res.status));
              await tgSend('sendMessage', { text: answer.slice(0, 4000) });
              return;
            }
            const prompt = (text || 'حسّن جودة الصورة واجعلها ملونة فائقة الجودة') + '. Enhance this photo to ultra high quality: restore sharpness and fine detail, fix faded colors and colorize naturally if faded or black-and-white, remove noise and blur, correct lighting. Keep the same person, face, identity, clothes and background exactly; do not change who they are, do not add text or logos.';
            // v30: Cloudflare FLUX.2 klein 4B on the free AI binding.
            // Gemini image models have zero free quota, so they are gone.
            const progress = setTimeout(() => { tgSend('sendMessage', { text: '⏳ لسه شغال على الصورة، ثواني كمان بإذن الله…' }).catch(() => {}); }, 20000);
            let edited;
            try { edited = await afaqFluxEdit(env, imgBytes, mime, prompt); }
            finally { clearTimeout(progress); }
            const outBytes = edited.bytes;
            const form = new FormData();
            form.append('chat_id', String(chatId));
            form.append('photo', new Blob([outBytes], { type: edited.mime }), 'afaq-enhanced.png');
            form.append('caption', '🖼️ تم تحسين الصورة وتلوينها بجودة فائقة بإذن الله');
            const sent = await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendPhoto', { method: 'POST', body: form, signal: AbortSignal.timeout(10000) });
            const sentData = await sent.json().catch(() => ({})); if (!sent.ok || sentData.ok === false) throw new Error('تعذر إرسال الصورة المحسّنة: ' + (sentData.description || ('HTTP ' + sent.status)));
          } catch (e) {
            await tgSend('sendMessage', { text: 'تعذر تحسين الصورة الآن: ' + (e.message || '') + '\nجرّب إرسالها مرة أخرى، أو من التطبيق بزر «🖼️ تعديل صورة»: https://afaqapi.beehhamam8.workers.dev/?v=30' }).catch(() => {});
          }
          })();
          // v29: do NOT use ctx.waitUntil here. Cloudflare cancels waitUntil
          // work 30s after the response, and Gemini image editing often
          // needs longer than that, so the job died silently (2026-12-22).
          // Awaiting inline keeps the invocation alive while Telegram holds
          // the webhook connection; the single-model budget below keeps the
          // total under Telegram's retry window, and the update_id cache
          // guard stops a retry from running the job twice.
          await photoJob;
          return json({ ok: true });
        }
        if (!text) {
          await tgSend('sendMessage', { text: 'أهلًا بك 🌟 ابعت سؤالك نصًا، أو ابعت صورة واكتب عليها ما تريد (مثال: حسّن جودة الصورة واجعلها ملونة) وسأنفّذها هنا مباشرة بإذن الله.' }).catch(() => {});
          return json({ ok: true });
        }
        if (text.startsWith('/start')) {
          await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: 'أهلًا بك في AfaqApi 🌟 اسألني أي سؤال وسأجيبك بإذن الله.' }) });
          return json({ ok: true });
        }
        try {
          if (afaqDosageIntent(text)) {
            await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: AFAQ_DOSAGE_ANSWER }) });
            return json({ ok: true });
          }
          if (afaqImageEditIntent(text)) {
            await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: '🖼️ ابعت الصورة هنا في البوت واكتب عليها طلبك (مثال: حسّن جودة الصورة واجعلها ملونة فائقة الجودة) وسأنفّذها وأرجّعها لك محسّنة مباشرة بإذن الله.\nأو من التطبيق: https://afaqapi.beehhamam8.workers.dev/?v=30' }) });
            return json({ ok: true });
          }
          if (/صورة|انشئ|أنشئ|ارسم|مصغرة|بوستر/.test(text)) {
            try {
              const out = await env.AI.run('@cf/black-forest-labs/flux-1-schnell', { prompt: text + ', clear expressive image, title at bottom not covering scene, channel Nafahat Al Elm Wal Iman, no prophet faces, no invented logos' });
              const bytes = Uint8Array.from(atob(out.image), c => c.charCodeAt(0));
              const form = new FormData();
              form.append('chat_id', String(chatId));
              form.append('photo', new Blob([bytes], { type: 'image/jpeg' }), 'afaq.jpg');
              form.append('caption', '🎨 تم إنشاء الصورة بإذن الله');
              await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendPhoto', { method: 'POST', body: form });
            } catch (e) { await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: 'تعذر إنشاء الصورة الآن: ' + (e.message || '') }) }); }
            return json({ ok: true });
          }
          const { messages } = await buildMessages({ message: text, search: true });
          let answer = '', lastErr;
          for (const id of engineOrder(env, 'groq')) {
            try {
              const res = await callEngine(env, id, messages, false);
              const data = await res.json().catch(() => ({}));
              answer = afaqStripDosages(data?.choices?.[0]?.message?.content || '');
              if (answer) break;
            } catch (e) { lastErr = e; }
          }
          if (!answer) answer = 'تعذر الرد الآن: ' + (lastErr?.message || '');
          await fetch('https://api.telegram.org/bot' + env.TELEGRAM_BOT_TOKEN + '/sendMessage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: chatId, text: answer.slice(0, 4000) }) });
        } catch {}
        return json({ ok: true });
      }
      if (url.pathname === '/api/chats' && request.method === 'GET') return json([]);

      if ((url.pathname === '/api/chat' || url.pathname === '/api/ask') && request.method === 'POST') {
        return handleChat(request, env);
      }
      if ((url.pathname === '/api/chat-stream' || url.pathname === '/api/ask-stream') && request.method === 'POST') {
        return handleChatStream(request, env);
      }

      // Static PWA files: prefer ASSETS binding when deployed with wrangler,
      // fall back to the embedded copies for single-file dashboard deploys.
      if (env.ASSETS && request.method === 'GET' && !url.pathname.startsWith('/api/')) {
        const assetRes = await env.ASSETS.fetch(request);
        if (assetRes.status !== 404) return assetRes;
      }
      if (url.pathname === '/' || url.pathname === '/index.html') {
        return new Response(INDEX_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache, must-revalidate' } });
      }
      if (url.pathname === '/manifest.webmanifest') {
        return new Response(MANIFEST, { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
      }
      if (url.pathname === '/sw.js') {
        return new Response(SW_JS, { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
      }
      if (url.pathname === '/icon-192.png' || url.pathname === '/icon-512.png') {
        const b64 = url.pathname.includes('192') ? ICON_192_B64 : ICON_512_B64;
        return new Response(b64ToBytes(b64), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400' } });
      }
      return json({ error: 'غير موجود' }, 404);
    } catch (err) {
      return json({ error: String(err.message || err) }, 500);
    }
  },
};
