/*
|--------------------------------------------------------------------------
| STAR GROUP — BUILT-IN TRANSLATIONS
|--------------------------------------------------------------------------
| Each row: [ English (this is the KEY), Hindi, Arabic, Nepali, Chinese, German ]
| Greek, Romanian, Russian and Bosnian are in extra-languages.js
| The English text must match the text shown on the website exactly.
| Admin → Languages → Translations can override any of these, add texts,
| and translate into any language the admin adds.
*/

const { EXTRA_LANG_ORDER, EXTRA_ROWS } = require('./extra-languages');
const { NEW_LANG_ORDER, NEW_ROWS } = require('./chatbot-404-titles');
const { MK_HY_LANG_ORDER, MK_HY_ROWS } = require('./mk-hy-languages');
const { SR_CNR_LANG_ORDER, SR_CNR_ROWS } = require('./sr-cnr-languages');
const { COUNTRY_LANG_ORDER, COUNTRY_ROWS, AR_EXTRA } = require('./country-strings');

const LANG_ORDER = ['hi', 'ar', 'ne', 'zh', 'de'];

const ROWS = [
  // ---------- navigation / common ----------
  ['Home', 'होम', 'الرئيسية', 'गृहपृष्ठ', '首页', 'Startseite'],
  ['About Us', 'हमारे बारे में', 'من نحن', 'हाम्रो बारेमा', '关于我们', 'Über uns'],
  ['Services', 'सेवाएँ', 'خدماتنا', 'सेवाहरू', '服务', 'Leistungen'],
  ['Jobs', 'नौकरियाँ', 'الوظائف', 'जागिरहरू', '职位', 'Stellen'],
  ['Locations', 'स्थान', 'المواقع', 'स्थानहरू', '地点', 'Standorte'],
  ['Contact', 'संपर्क', 'اتصل بنا', 'सम्पर्क', '联系', 'Kontakt'],
  ['HOME', 'होम', 'الرئيسية', 'गृहपृष्ठ', '首页', 'STARTSEITE'],
  ['FIND A JOB', 'नौकरी खोजें', 'ابحث عن وظيفة', 'जागिर खोज्नुहोस्', '查找职位', 'JOB FINDEN'],
  ['Company', 'कंपनी', 'الشركة', 'कम्पनी', '公司', 'Unternehmen'],
  ['Candidates', 'उम्मीदवार', 'المرشحون', 'उम्मेदवारहरू', '求职者', 'Kandidaten'],
  ['Browse Jobs', 'नौकरियाँ देखें', 'تصفح الوظائف', 'जागिरहरू हेर्नुहोस्', '浏览职位', 'Stellen ansehen'],
  ['Apply Now', 'अभी आवेदन करें', 'قدّم الآن', 'अहिले आवेदन दिनुहोस्', '立即申请', 'Jetzt bewerben'],
  ['Candidate Support', 'उम्मीदवार सहायता', 'دعم المرشحين', 'उम्मेदवार सहयोग', '求职者支持', 'Kandidaten-Support'],
  ['Doha, Qatar', 'दोहा, कतर', 'الدوحة، قطر', 'दोहा, कतार', '卡塔尔多哈', 'Doha, Katar'],
  ['STAR GROUP. All rights reserved.', 'STAR GROUP. सर्वाधिकार सुरक्षित।', 'STAR GROUP. جميع الحقوق محفوظة.', 'STAR GROUP. सर्वाधिकार सुरक्षित।', 'STAR GROUP。保留所有权利。', 'STAR GROUP. Alle Rechte vorbehalten.'],
  ['Privacy Policy • Terms of Service', 'गोपनीयता नीति • सेवा की शर्तें', 'سياسة الخصوصية • شروط الخدمة', 'गोपनीयता नीति • सेवाका सर्तहरू', '隐私政策 • 服务条款', 'Datenschutz • Nutzungsbedingungen'],
  ['Privacy Policy', 'गोपनीयता नीति', 'سياسة الخصوصية', 'गोपनीयता नीति', '隐私政策', 'Datenschutz'],
  ['Terms of Service', 'सेवा की शर्तें', 'شروط الخدمة', 'सेवाका सर्तहरू', '服务条款', 'Nutzungsbedingungen'],
  ['Connecting Talent. Creating Opportunities.', 'प्रतिभा को जोड़ना। अवसर बनाना।', 'نربط المواهب. نصنع الفرص.', 'प्रतिभालाई जोड्दै। अवसर सिर्जना गर्दै।', '连接人才，创造机遇。', 'Talente verbinden. Chancen schaffen.'],
  ['Connecting Talent. Creating Opportunities. STAR GROUP is a trusted recruitment partner based in Qatar, placing qualified candidates with employers across Europe.',
    'प्रतिभा को जोड़ना। अवसर बनाना। STAR GROUP कतर में स्थित एक भरोसेमंद भर्ती साझेदार है, जो योग्य उम्मीदवारों को पूरे यूरोप के नियोक्ताओं से जोड़ता है।',
    'نربط المواهب. نصنع الفرص. STAR GROUP شريك توظيف موثوق مقره قطر، يوفّر مرشحين مؤهلين لأصحاب العمل في جميع أنحاء أوروبا.',
    'प्रतिभालाई जोड्दै। अवसर सिर्जना गर्दै। STAR GROUP कतारमा रहेको भरपर्दो भर्ना साझेदार हो, जसले योग्य उम्मेदवारहरूलाई युरोपभरका रोजगारदाताहरूसँग जोड्छ।',
    '连接人才，创造机遇。STAR GROUP 是总部位于卡塔尔的可信赖招聘合作伙伴，为欧洲各地的雇主输送合格的求职者。',
    'Talente verbinden. Chancen schaffen. STAR GROUP ist ein vertrauenswürdiger Recruiting-Partner mit Sitz in Katar und vermittelt qualifizierte Kandidaten an Arbeitgeber in ganz Europa.'],
  ['Loading', 'लोड हो रहा है', 'جارٍ التحميل', 'लोड हुँदैछ', '加载中', 'Wird geladen'],
  ['Loading…', 'लोड हो रहा है…', 'جارٍ التحميل…', 'लोड हुँदैछ…', '加载中…', 'Wird geladen…'],
  ['Previous slide', 'पिछली स्लाइड', 'الشريحة السابقة', 'अघिल्लो स्लाइड', '上一张', 'Vorherige Folie'],
  ['Next slide', 'अगली स्लाइड', 'الشريحة التالية', 'अर्को स्लाइड', '下一张', 'Nächste Folie'],
  ['Language', 'भाषा', 'اللغة', 'भाषा', '语言', 'Sprache'],

  // ---------- home ----------
  ['Leading Recruitment Agency in Qatar', 'कतर की अग्रणी भर्ती एजेंसी', 'وكالة التوظيف الرائدة في قطر', 'कतारको अग्रणी भर्ना एजेन्सी', '卡塔尔领先的招聘机构', 'Führende Personalagentur in Katar'],
  ['Connecting European Employers With Exceptional Talent', 'यूरोपीय नियोक्ताओं को असाधारण प्रतिभा से जोड़ना', 'نربط أصحاب العمل الأوروبيين بمواهب استثنائية', 'युरोपेली रोजगारदाताहरूलाई असाधारण प्रतिभासँग जोड्दै', '为欧洲雇主连接卓越人才', 'Europäische Arbeitgeber mit Spitzentalenten verbinden'],
  ['STAR GROUP provides employers with qualified and carefully selected candidates for Europe. Our experienced consultants conduct proper interviews and screening to ensure the right candidate for every employer.',
    'STAR GROUP नियोक्ताओं को यूरोप के लिए योग्य और सावधानी से चुने गए उम्मीदवार उपलब्ध कराता है। हमारे अनुभवी सलाहकार हर नियोक्ता के लिए सही उम्मीदवार सुनिश्चित करने हेतु उचित साक्षात्कार और जाँच करते हैं।',
    'توفر STAR GROUP لأصحاب العمل مرشحين مؤهلين ومختارين بعناية لأوروبا. يجري مستشارونا ذوو الخبرة المقابلات والفحص اللازمين لضمان المرشح المناسب لكل صاحب عمل.',
    'STAR GROUP ले रोजगारदाताहरूलाई युरोपका लागि योग्य र होसियारीपूर्वक छानिएका उम्मेदवारहरू उपलब्ध गराउँछ। हाम्रा अनुभवी सल्लाहकारहरूले प्रत्येक रोजगारदाताका लागि सही उम्मेदवार सुनिश्चित गर्न उचित अन्तर्वार्ता र छानबिन गर्छन्।',
    'STAR GROUP 为雇主提供经过精心挑选的合格欧洲岗位候选人。我们经验丰富的顾问会进行严格的面试和筛选，确保为每位雇主找到合适的人选。',
    'STAR GROUP stellt Arbeitgebern qualifizierte und sorgfältig ausgewählte Kandidaten für Europa zur Verfügung. Unsere erfahrenen Berater führen Interviews und Vorauswahlen durch, damit jeder Arbeitgeber den passenden Kandidaten erhält.'],
  ['BROWSE JOBS', 'नौकरियाँ देखें', 'تصفح الوظائف', 'जागिरहरू हेर्नुहोस्', '浏览职位', 'STELLEN ANSEHEN'],
  ['TALK TO US', 'हमसे बात करें', 'تحدث إلينا', 'हामीसँग कुरा गर्नुहोस्', '联系我们', 'SPRECHEN SIE UNS AN'],
  // ---------- home hero: country headline + highlight cards ----------
  ["Leading Recruitment Agency — {country}", "अग्रणी भर्ती एजेंसी — {country}", "وكالة التوظيف الرائدة — {country}", "अग्रणी भर्ना एजेन्सी — {country}", "领先的招聘机构 — {country}", "Führende Personalagentur — {country}"],
  ["Connecting {country} Employers With Exceptional Talent", "{country} के नियोक्ताओं को असाधारण प्रतिभा से जोड़ना", "نربط أصحاب العمل في {country} بمواهب استثنائية", "{country} का रोजगारदाताहरूलाई असाधारण प्रतिभासँग जोड्दै", "为{country}雇主连接卓越人才", "Arbeitgeber in {country} mit außergewöhnlichen Talenten verbinden"],
  ["STAR GROUP connects qualified, carefully screened candidates with trusted employers in {country}. Our experienced consultants conduct proper interviews and verification for every role.", "STAR GROUP योग्य और सावधानी से जाँचे गए उम्मीदवारों को {country} के भरोसेमंद नियोक्ताओं से जोड़ता है। हमारे अनुभवी सलाहकार हर पद के लिए उचित साक्षात्कार और सत्यापन करते हैं।", "تربط STAR GROUP مرشحين مؤهلين ومدقَّقين بعناية بأصحاب عمل موثوقين في {country}. يجري مستشارونا ذوو الخبرة المقابلات والتحقق اللازمين لكل وظيفة.", "STAR GROUP ले योग्य र होसियारीपूर्वक जाँचिएका उम्मेदवारहरूलाई {country} का भरपर्दो रोजगारदाताहरूसँग जोड्छ। हाम्रा अनुभवी सल्लाहकारहरूले प्रत्येक पदका लागि उचित अन्तर्वार्ता र प्रमाणीकरण गर्छन्।", "STAR GROUP 为{country}值得信赖的雇主连接经过严格筛选的合格候选人。我们经验丰富的顾问会为每个职位进行规范的面试和核实。", "STAR GROUP verbindet qualifizierte, sorgfältig geprüfte Kandidaten mit vertrauenswürdigen Arbeitgebern in {country}. Unsere erfahrenen Berater führen für jede Stelle ordnungsgemäße Interviews und Überprüfungen durch."],
  ["100% Screened", "100% जाँचे गए", "فحص 100%", "100% जाँचिएका", "100% 严格筛选", "100 % geprüft"],
  ["Every candidate undergoes thorough interviews and document verification.", "हर उम्मीदवार का गहन साक्षात्कार और दस्तावेज़ सत्यापन किया जाता है।", "يخضع كل مرشح لمقابلات شاملة وتحقق من المستندات.", "प्रत्येक उम्मेदवारको गहन अन्तर्वार्ता र कागजात प्रमाणीकरण गरिन्छ।", "每位候选人都会经过严格的面试和文件核实。", "Jeder Kandidat durchläuft gründliche Interviews und eine Dokumentenprüfung."],
  ["Europe & Global", "यूरोप और विश्व स्तर पर", "أوروبا والعالم", "युरोप र विश्वव्यापी", "欧洲及全球", "Europa & weltweit"],
  ["Direct recruitment pipelines connecting skilled workers with trusted employers.", "कुशल कामगारों को भरोसेमंद नियोक्ताओं से जोड़ने वाले सीधे भर्ती चैनल।", "قنوات توظيف مباشرة تربط العمال المهرة بأصحاب عمل موثوقين.", "कुशल कामदारहरूलाई भरपर्दो रोजगारदाताहरूसँग जोड्ने प्रत्यक्ष भर्ना च्यानलहरू।", "直接招聘渠道，将技术工人与值得信赖的雇主连接起来。", "Direkte Rekrutierungswege, die Fachkräfte mit vertrauenswürdigen Arbeitgebern verbinden."],
  ["Fast Mobilization", "तेज़ मोबिलाइज़ेशन", "تعبئة سريعة", "छिटो परिचालन", "快速派遣", "Schnelle Entsendung"],
  ["End-to-end visa, trade testing, and deployment coordination.", "वीज़ा, ट्रेड टेस्टिंग और तैनाती का संपूर्ण समन्वय।", "تنسيق شامل للتأشيرات واختبارات المهنة والتوظيف الميداني.", "भिसा, ट्रेड परीक्षण र खटाइको सम्पूर्ण समन्वय।", "从签证、技能测试到派遣的全流程协调。", "Durchgängige Koordination von Visum, Fachtest und Entsendung."],
  ["Dedicated Support", "समर्पित सहायता", "دعم مخصص", "समर्पित सहयोग", "专属支持", "Persönliche Betreuung"],
  ["Experienced consultants guiding both employers and candidates at every step.", "अनुभवी सलाहकार हर कदम पर नियोक्ताओं और उम्मीदवारों दोनों का मार्गदर्शन करते हैं।", "مستشارون ذوو خبرة يرشدون أصحاب العمل والمرشحين في كل خطوة.", "अनुभवी सल्लाहकारहरूले प्रत्येक चरणमा रोजगारदाता र उम्मेदवार दुवैलाई मार्गदर्शन गर्छन्।", "经验丰富的顾问在每一步为雇主和候选人提供指导。", "Erfahrene Berater begleiten Arbeitgeber und Kandidaten bei jedem Schritt."],
  ['Life at STAR GROUP', 'STAR GROUP में जीवन', 'الحياة في STAR GROUP', 'STAR GROUP मा जीवन', 'STAR GROUP 的工作生活', 'Leben bei STAR GROUP'],
  ['STAR GROUP — Connecting Talent. Creating Opportunities.', 'STAR GROUP — प्रतिभा को जोड़ना। अवसर बनाना।', 'STAR GROUP — نربط المواهب. نصنع الفرص.', 'STAR GROUP — प्रतिभालाई जोड्दै। अवसर सिर्जना गर्दै।', 'STAR GROUP — 连接人才，创造机遇。', 'STAR GROUP — Talente verbinden. Chancen schaffen.'],
  ['Built on People. Driven by Opportunities.', 'लोगों पर आधारित। अवसरों से संचालित।', 'مبنية على الناس. مدفوعة بالفرص.', 'मानिसमा आधारित। अवसरले सञ्चालित।', '以人为本，以机遇为动力。', 'Auf Menschen gebaut. Von Chancen getrieben.'],
  ['Our Story', 'हमारी कहानी', 'قصتنا', 'हाम्रो कथा', '我们的故事', 'Unsere Geschichte'],
  ['STAR GROUP started with one clear vision — to connect the right people with the right opportunities. From Qatar, we have grown into a trusted recruitment partner, helping European employers find qualified and carefully selected talent.',
    'STAR GROUP की शुरुआत एक स्पष्ट दृष्टि से हुई — सही लोगों को सही अवसरों से जोड़ना। कतर से शुरू होकर हम एक भरोसेमंद भर्ती साझेदार बन गए हैं, जो यूरोपीय नियोक्ताओं को योग्य और चुनी हुई प्रतिभा खोजने में मदद करता है।',
    'بدأت STAR GROUP برؤية واضحة — ربط الأشخاص المناسبين بالفرص المناسبة. من قطر، نمونا لنصبح شريك توظيف موثوقًا، نساعد أصحاب العمل الأوروبيين في العثور على مواهب مؤهلة ومختارة بعناية.',
    'STAR GROUP एउटा स्पष्ट दृष्टिकोणबाट सुरु भयो — सही मानिसलाई सही अवसरसँग जोड्ने। कतारबाट हामी भरपर्दो भर्ना साझेदार बनेका छौं, जसले युरोपेली रोजगारदाताहरूलाई योग्य र होसियारीपूर्वक छानिएका प्रतिभा फेला पार्न मद्दत गर्छ।',
    'STAR GROUP 始于一个明确的愿景——将合适的人才与合适的机会联系起来。我们从卡塔尔起步，已发展成为值得信赖的招聘合作伙伴，帮助欧洲雇主找到合格且经过精心挑选的人才。',
    'STAR GROUP begann mit einer klaren Vision: die richtigen Menschen mit den richtigen Chancen zusammenzubringen. Von Katar aus sind wir zu einem vertrauenswürdigen Recruiting-Partner gewachsen und helfen europäischen Arbeitgebern, qualifizierte und sorgfältig ausgewählte Talente zu finden.'],
  ['With experienced consultants, personal interviews, and a commitment to quality, we continue to build lasting connections between employers and candidates.',
    'अनुभवी सलाहकारों, व्यक्तिगत साक्षात्कारों और गुणवत्ता के प्रति प्रतिबद्धता के साथ, हम नियोक्ताओं और उम्मीदवारों के बीच स्थायी संबंध बनाते रहते हैं।',
    'بفضل المستشارين ذوي الخبرة والمقابلات الشخصية والالتزام بالجودة، نواصل بناء علاقات دائمة بين أصحاب العمل والمرشحين.',
    'अनुभवी सल्लाहकारहरू, व्यक्तिगत अन्तर्वार्ता र गुणस्तरप्रतिको प्रतिबद्धताका साथ हामी रोजगारदाता र उम्मेदवारबीच दीर्घकालीन सम्बन्ध निर्माण गरिरहेका छौं।',
    '凭借经验丰富的顾问、一对一面试以及对质量的坚持，我们持续在雇主与求职者之间建立长久的联系。',
    'Mit erfahrenen Beratern, persönlichen Gesprächen und dem Anspruch an Qualität bauen wir dauerhafte Verbindungen zwischen Arbeitgebern und Kandidaten auf.'],
  ['Countries We Recruit For', 'जिन देशों के लिए हम भर्ती करते हैं', 'الدول التي نوظف لها', 'हामी भर्ना गर्ने देशहरू', '我们招聘的国家', 'Länder, für die wir rekrutieren'],
  ['Years of Recruitment Experience', 'वर्षों का भर्ती अनुभव', 'سنوات من الخبرة في التوظيف', 'वर्षको भर्ना अनुभव', '年招聘经验', 'Jahre Recruiting-Erfahrung'],
  ['Successful Placements', 'सफल नियुक्तियाँ', 'تعيينات ناجحة', 'सफल नियुक्तिहरू', '成功安置', 'Erfolgreiche Vermittlungen'],
  ['Trusted Employers', 'भरोसेमंद नियोक्ता', 'أصحاب عمل موثوقون', 'भरपर्दो रोजगारदाताहरू', '值得信赖的雇主', 'Vertrauenswürdige Arbeitgeber'],
  ['Live Projects', 'चालू परियोजनाएँ', 'مشاريع قائمة', 'चालू परियोजनाहरू', '进行中的项目', 'Laufende Projekte'],
  ['Gallery', 'गैलरी', 'معرض الصور', 'ग्यालरी', '图库', 'Galerie'],
  ['LEARN MORE ABOUT US →', 'हमारे बारे में और जानें →', 'اعرف المزيد عنا ←', 'हाम्रोबारे थप जान्नुहोस् →', '了解更多关于我们 →', 'MEHR ÜBER UNS →'],
  ['Save Time & Effort', 'समय और मेहनत बचाएँ', 'وفّر الوقت والجهد', 'समय र मेहनत बचत गर्नुहोस्', '节省时间和精力', 'Zeit & Aufwand sparen'],
  ['Save Time. Find the Right Candidates.', 'समय बचाएँ। सही उम्मीदवार पाएँ।', 'وفّر وقتك. اعثر على المرشحين المناسبين.', 'समय बचाउनुहोस्। सही उम्मेदवार पाउनुहोस्।', '节省时间，找到合适的人选。', 'Zeit sparen. Die richtigen Kandidaten finden.'],
  ['Our recruitment team helps employers reduce hiring time by presenting carefully screened and qualified candidates.',
    'हमारी भर्ती टीम सावधानी से जाँचे गए और योग्य उम्मीदवार प्रस्तुत करके नियोक्ताओं का भर्ती समय घटाने में मदद करती है।',
    'يساعد فريق التوظيف لدينا أصحاب العمل على تقليل وقت التوظيف من خلال تقديم مرشحين مؤهلين تم فحصهم بعناية.',
    'हाम्रो भर्ना टोलीले होसियारीपूर्वक जाँच गरिएका र योग्य उम्मेदवारहरू प्रस्तुत गरेर रोजगारदाताहरूको भर्ना समय घटाउन मद्दत गर्छ।',
    '我们的招聘团队通过提供经过严格筛选的合格候选人，帮助雇主缩短招聘时间。',
    'Unser Recruiting-Team hilft Arbeitgebern, die Einstellungszeit zu verkürzen, indem es sorgfältig geprüfte und qualifizierte Kandidaten vorstellt.'],
  ['Candidate screening', 'उम्मीदवार की जाँच', 'فحص المرشحين', 'उम्मेदवार छनौट', '候选人筛选', 'Kandidaten-Screening'],
  ['Professional interviews', 'पेशेवर साक्षात्कार', 'مقابلات احترافية', 'व्यावसायिक अन्तर्वार्ता', '专业面试', 'Professionelle Interviews'],
  ['Experience verification', 'अनुभव का सत्यापन', 'التحقق من الخبرة', 'अनुभव प्रमाणीकरण', '经验核实', 'Erfahrungsprüfung'],
  ['Shortlisted candidates', 'चयनित उम्मीदवार', 'المرشحون المختارون', 'छोटो सूचीमा परेका उम्मेदवारहरू', '入围候选人', 'Vorausgewählte Kandidaten'],
  ['Documentation support', 'दस्तावेज़ सहायता', 'دعم الوثائق', 'कागजात सहयोग', '文件支持', 'Unterstützung bei Unterlagen'],
  ['What We Do', 'हम क्या करते हैं', 'ماذا نفعل', 'हामी के गर्छौं', '我们的业务', 'Was wir tun'],
  ['Where Exceptional Recruitment Meets the Right Talent', 'जहाँ असाधारण भर्ती सही प्रतिभा से मिलती है', 'حيث يلتقي التوظيف الاستثنائي بالموهبة المناسبة', 'जहाँ असाधारण भर्ना सही प्रतिभासँग भेट्छ', '卓越招聘，遇见合适人才', 'Wo exzellentes Recruiting auf das richtige Talent trifft'],
  ['We understand the importance of finding the right people for every role. Our recruitment team provides carefully selected candidates based on your requirements.',
    'हम हर भूमिका के लिए सही लोगों को खोजने का महत्व समझते हैं। हमारी भर्ती टीम आपकी आवश्यकताओं के अनुसार सावधानी से चुने गए उम्मीदवार उपलब्ध कराती है।',
    'نحن ندرك أهمية العثور على الأشخاص المناسبين لكل وظيفة. يوفر فريق التوظيف لدينا مرشحين مختارين بعناية وفقًا لمتطلباتك.',
    'हामी प्रत्येक भूमिकाका लागि सही मानिस फेला पार्नुको महत्व बुझ्छौं। हाम्रो भर्ना टोलीले तपाईंको आवश्यकता अनुसार होसियारीपूर्वक छानिएका उम्मेदवारहरू उपलब्ध गराउँछ।',
    '我们深知为每个岗位找到合适人选的重要性。我们的招聘团队会根据您的需求提供精心挑选的候选人。',
    'Wir wissen, wie wichtig es ist, für jede Position die richtigen Menschen zu finden. Unser Recruiting-Team stellt sorgfältig ausgewählte Kandidaten entsprechend Ihren Anforderungen bereit.'],
  ['Executive Search', 'एग्ज़ीक्यूटिव सर्च', 'البحث عن الكفاءات التنفيذية', 'एक्जिक्युटिभ खोज', '高管猎聘', 'Executive Search'],
  ['For senior and hard-to-find positions', 'वरिष्ठ और दुर्लभ पदों के लिए', 'للمناصب العليا وصعبة الإيجاد', 'वरिष्ठ र फेला पार्न गाह्रो पदहरूका लागि', '适用于高级和稀缺职位', 'Für Führungs- und schwer zu besetzende Positionen'],
  ['Our Executive Search service is built for senior, specialist and technically demanding positions where the right appointment can make a measurable difference to your organisation.',
    'हमारी एग्ज़ीक्यूटिव सर्च सेवा वरिष्ठ, विशेषज्ञ और तकनीकी रूप से कठिन पदों के लिए बनी है, जहाँ सही नियुक्ति आपके संगठन में मापने योग्य अंतर ला सकती है।',
    'خدمة البحث عن الكفاءات التنفيذية لدينا مصممة للمناصب العليا والمتخصصة والتقنية الصعبة، حيث يمكن للتعيين المناسب أن يُحدث فرقًا ملموسًا في مؤسستك.',
    'हाम्रो एक्जिक्युटिभ खोज सेवा वरिष्ठ, विशेषज्ञ र प्राविधिक रूपमा कठिन पदहरूका लागि बनेको हो, जहाँ सही नियुक्तिले तपाईंको संस्थामा मापन योग्य फरक ल्याउन सक्छ।',
    '我们的高管猎聘服务专为高级、专业和技术要求高的职位而设，合适的任命能为贵组织带来可衡量的改变。',
    'Unser Executive-Search-Service ist für leitende, spezialisierte und technisch anspruchsvolle Positionen gedacht, bei denen die richtige Besetzung einen messbaren Unterschied für Ihr Unternehmen macht.'],
  ['We combine targeted candidate identification, structured interviews, experience verification and a clear understanding of your business requirements to connect you with professionals who fit both the role and the wider organisation.',
    'हम लक्षित उम्मीदवार पहचान, संरचित साक्षात्कार, अनुभव सत्यापन और आपकी व्यावसायिक आवश्यकताओं की स्पष्ट समझ को जोड़कर आपको ऐसे पेशेवरों से मिलाते हैं जो भूमिका और पूरे संगठन दोनों के अनुरूप हों।',
    'نجمع بين تحديد المرشحين المستهدفين والمقابلات المنظمة والتحقق من الخبرة وفهم واضح لاحتياجات عملك لنربطك بمحترفين يناسبون الدور والمؤسسة ككل.',
    'हामी लक्षित उम्मेदवार पहिचान, संरचित अन्तर्वार्ता, अनुभव प्रमाणीकरण र तपाईंको व्यावसायिक आवश्यकताको स्पष्ट बुझाइ मिलाएर तपाईंलाई भूमिका र संस्था दुवैसँग मेल खाने पेशेवरहरूसँग जोड्छौं।',
    '我们结合精准的人选定位、结构化面试、经验核实以及对您业务需求的清晰理解，为您对接既适合岗位又契合整体组织的专业人士。',
    'Wir verbinden gezielte Kandidatenansprache, strukturierte Interviews, Erfahrungsprüfung und ein klares Verständnis Ihrer Anforderungen, um Fachkräfte zu finden, die sowohl zur Position als auch zum Unternehmen passen.'],
  ['Learn more →', 'और जानें →', 'اعرف المزيد ←', 'थप जान्नुहोस् →', '了解更多 →', 'Mehr erfahren →'],
  ['Permanent Recruitment', 'स्थायी भर्ती', 'التوظيف الدائم', 'स्थायी भर्ना', '长期招聘', 'Festanstellung'],
  ['Qualified talent for long-term employment', 'दीर्घकालिक रोज़गार के लिए योग्य प्रतिभा', 'مواهب مؤهلة للتوظيف طويل الأمد', 'दीर्घकालीन रोजगारीका लागि योग्य प्रतिभा', '面向长期雇佣的合格人才', 'Qualifizierte Talente für langfristige Beschäftigung'],
  ['We connect employers with qualified candidates for long-term roles, backed by thorough screening, interviews and verification of experience and documents.',
    'हम नियोक्ताओं को दीर्घकालिक भूमिकाओं के लिए योग्य उम्मीदवारों से जोड़ते हैं, जिसमें गहन जाँच, साक्षात्कार तथा अनुभव और दस्तावेज़ों का सत्यापन शामिल है।',
    'نربط أصحاب العمل بمرشحين مؤهلين لوظائف طويلة الأمد، مدعومين بفحص شامل ومقابلات وتحقق من الخبرة والمستندات.',
    'हामी रोजगारदाताहरूलाई दीर्घकालीन भूमिकाका लागि योग्य उम्मेदवारहरूसँग जोड्छौं, जसमा गहिरो छनौट, अन्तर्वार्ता तथा अनुभव र कागजातको प्रमाणीकरण समावेश छ।',
    '我们为雇主对接长期岗位的合格候选人，并提供全面筛选、面试以及经验和文件核实。',
    'Wir verbinden Arbeitgeber mit qualifizierten Kandidaten für langfristige Positionen – mit gründlicher Vorauswahl, Interviews und Prüfung von Erfahrung und Dokumenten.'],
  ['Contract Recruitment', 'अनुबंध भर्ती', 'التوظيف بعقود مؤقتة', 'करार भर्ना', '合同制招聘', 'Zeitarbeit & Vertragsrekrutierung'],
  ['Flexible talent for projects and changing workforce needs', 'परियोजनाओं और बदलती कार्यबल ज़रूरतों के लिए लचीली प्रतिभा', 'مواهب مرنة للمشاريع واحتياجات القوى العاملة المتغيرة', 'परियोजना र परिवर्तनशील जनशक्ति आवश्यकताका लागि लचिलो प्रतिभा', '满足项目和不断变化的用工需求的灵活人才', 'Flexible Talente für Projekte und wechselnden Personalbedarf'],
  ['We provide suitable candidates for temporary and project-based requirements, scaled to your project timelines and changing workforce needs.',
    'हम अस्थायी और परियोजना-आधारित आवश्यकताओं के लिए उपयुक्त उम्मीदवार उपलब्ध कराते हैं, जो आपकी परियोजना की समय-सीमा और बदलती कार्यबल ज़रूरतों के अनुसार होते हैं।',
    'نوفر مرشحين مناسبين للاحتياجات المؤقتة والقائمة على المشاريع، بما يتناسب مع الجداول الزمنية لمشاريعك واحتياجات القوى العاملة المتغيرة.',
    'हामी अस्थायी र परियोजनामा आधारित आवश्यकताका लागि उपयुक्त उम्मेदवारहरू उपलब्ध गराउँछौं, जुन तपाईंको परियोजनाको समयसीमा र परिवर्तनशील जनशक्ति आवश्यकता अनुसार हुन्छ।',
    '我们为临时和项目制需求提供合适的候选人，并根据您的项目周期和不断变化的用工需求灵活调配。',
    'Wir stellen passende Kandidaten für befristete und projektbezogene Anforderungen bereit – abgestimmt auf Ihre Projektzeiten und Ihren wechselnden Personalbedarf.'],
  ['Recruitment Campaigns', 'भर्ती अभियान', 'حملات التوظيف', 'भर्ना अभियान', '招聘活动', 'Recruiting-Kampagnen'],
  ['Structured hiring for bulk and urgent manpower requirements', 'बड़ी संख्या और तत्काल जनशक्ति आवश्यकताओं के लिए संरचित भर्ती', 'توظيف منظم لاحتياجات القوى العاملة الكبيرة والعاجلة', 'ठूलो संख्या र तत्काल जनशक्ति आवश्यकताका लागि व्यवस्थित भर्ना', '针对大批量和紧急用工需求的有序招聘', 'Strukturierte Einstellung für große und dringende Personalbedarfe'],
  ['Focused recruitment campaigns for bulk and urgent manpower requirements, delivered quickly without compromising on candidate quality.',
    'बड़ी संख्या और तत्काल जनशक्ति आवश्यकताओं के लिए केंद्रित भर्ती अभियान, उम्मीदवार की गुणवत्ता से समझौता किए बिना तेज़ी से पूरे किए जाते हैं।',
    'حملات توظيف مركزة لاحتياجات القوى العاملة الكبيرة والعاجلة، تُنجز بسرعة دون المساومة على جودة المرشحين.',
    'ठूलो संख्या र तत्काल जनशक्ति आवश्यकताका लागि केन्द्रित भर्ना अभियान, उम्मेदवारको गुणस्तरमा सम्झौता नगरी छिटो उपलब्ध गराइन्छ।',
    '针对大批量和紧急用工需求的专项招聘活动，在不降低候选人质量的前提下快速交付。',
    'Gezielte Recruiting-Kampagnen für große und dringende Personalbedarfe – schnell geliefert, ohne Abstriche bei der Kandidatenqualität.'],
  ['Featured Jobs', 'विशेष नौकरियाँ', 'وظائف مميزة', 'विशेष जागिरहरू', '精选职位', 'Aktuelle Stellenangebote'],
  ['Keyword', 'कीवर्ड', 'كلمة مفتاحية', 'कुञ्जीशब्द', '关键词', 'Stichwort'],
  ['Location', 'स्थान', 'الموقع', 'स्थान', '地点', 'Standort'],
  ['SEARCH →', 'खोजें →', 'بحث ←', 'खोज्नुहोस् →', '搜索 →', 'SUCHEN →'],
  ['View All', 'सभी देखें', 'عرض الكل', 'सबै हेर्नुहोस्', '查看全部', 'Alle ansehen'],
  ['Loading latest opportunities…', 'नवीनतम अवसर लोड हो रहे हैं…', 'جارٍ تحميل أحدث الفرص…', 'पछिल्ला अवसरहरू लोड हुँदैछन्…', '正在加载最新机会…', 'Neueste Stellen werden geladen…'],
  ['Our Offices', 'हमारे कार्यालय', 'مكاتبنا', 'हाम्रा कार्यालयहरू', '我们的办公室', 'Unsere Büros'],
  ['Our Global Presence', 'हमारी वैश्विक उपस्थिति', 'حضورنا العالمي', 'हाम्रो विश्वव्यापी उपस्थिति', '我们的全球布局', 'Unsere globale Präsenz'],
  ['We operate in multiple countries to connect global talent with trusted employers.', 'हम कई देशों में काम करते हैं ताकि वैश्विक प्रतिभा को भरोसेमंद नियोक्ताओं से जोड़ सकें।', 'نعمل في عدة دول لربط المواهب العالمية بأصحاب العمل الموثوقين.', 'हामी विश्वव्यापी प्रतिभालाई भरपर्दो रोजगारदाताहरूसँग जोड्न धेरै देशहरूमा काम गर्छौं।', '我们在多个国家开展业务，将全球人才与值得信赖的雇主连接起来。', 'Wir sind in mehreren Ländern tätig, um globale Talente mit vertrauenswürdigen Arbeitgebern zu verbinden.'],
  ['Loading locations…', 'स्थान लोड हो रहे हैं…', 'جارٍ تحميل المواقع…', 'स्थानहरू लोड हुँदैछन्…', '正在加载地点…', 'Standorte werden geladen…'],
  ['Read More', 'और पढ़ें', 'اقرأ المزيد', 'थप पढ्नुहोस्', '阅读更多', 'Mehr lesen'],
  ['Read More →', 'और पढ़ें →', 'اقرأ المزيد ←', 'थप पढ्नुहोस् →', '阅读更多 →', 'Mehr lesen →'],
  ['Contact us for recruiting services', 'भर्ती सेवाओं के लिए हमसे संपर्क करें', 'اتصل بنا لخدمات التوظيف', 'भर्ना सेवाका लागि हामीलाई सम्पर्क गर्नुहोस्', '联系我们获取招聘服务', 'Kontaktieren Sie uns für Recruiting-Leistungen'],
  ['Full Name', 'पूरा नाम', 'الاسم الكامل', 'पूरा नाम', '全名', 'Vollständiger Name'],
  ['Email address', 'ईमेल पता', 'البريد الإلكتروني', 'इमेल ठेगाना', '电子邮箱', 'E-Mail-Adresse'],
  ['Which best describes you?', 'आपको कौन सा सबसे अच्छा बताता है?', 'ما الوصف الأنسب لك؟', 'तपाईंलाई कुन कुराले राम्रोसँग वर्णन गर्छ?', '哪一项最符合您的身份？', 'Was beschreibt Sie am besten?'],
  ['Employer', 'नियोक्ता', 'صاحب عمل', 'रोजगारदाता', '雇主', 'Arbeitgeber'],
  ['Candidate', 'उम्मीदवार', 'مرشح', 'उम्मेदवार', '求职者', 'Kandidat'],
  ['How can we help?', 'हम कैसे मदद कर सकते हैं?', 'كيف يمكننا مساعدتك؟', 'हामी कसरी मद्दत गर्न सक्छौं?', '我们能为您做什么？', 'Wie können wir helfen?'],
  ['We provide salary benchmarks, reference checks, behavioral/cognitive assessments', 'हम वेतन बेंचमार्क, संदर्भ जाँच, व्यवहारिक/संज्ञानात्मक मूल्यांकन प्रदान करते हैं', 'نقدم مقارنات الرواتب وفحص المراجع وتقييمات السلوك والقدرات المعرفية', 'हामी तलब बेन्चमार्क, सन्दर्भ जाँच, व्यवहारिक/संज्ञानात्मक मूल्याङ्कन प्रदान गर्छौं', '我们提供薪资基准、背景调查以及行为/认知测评', 'Wir bieten Gehaltsbenchmarks, Referenzprüfungen sowie Verhaltens- und kognitive Assessments'],
  ['All information shared will remain confidential.', 'साझा की गई सभी जानकारी गोपनीय रहेगी।', 'ستبقى جميع المعلومات المشاركة سرية.', 'साझा गरिएका सबै जानकारी गोप्य रहनेछन्।', '所提供的所有信息都将严格保密。', 'Alle mitgeteilten Informationen bleiben vertraulich.'],
  ['Get in Touch', 'संपर्क करें', 'تواصل معنا', 'सम्पर्कमा रहनुहोस्', '联系我们', 'Kontakt aufnehmen'],
  ['GET IN TOUCH →', 'संपर्क करें →', 'تواصل معنا ←', 'सम्पर्क गर्नुहोस् →', '联系我们 →', 'KONTAKT AUFNEHMEN →'],
  ['Find Us', 'हमें खोजें', 'جد موقعنا', 'हामीलाई भेट्टाउनुहोस्', '找到我们', 'So finden Sie uns'],
  ['Open in Google Maps →', 'Google Maps में खोलें →', 'افتح في خرائط Google ←', 'Google Maps मा खोल्नुहोस् →', '在 Google 地图中打开 →', 'In Google Maps öffnen →'],
  ['E.g. Welder', 'जैसे वेल्डर', 'مثال: لحّام', 'जस्तै: वेल्डर', '例如：焊工', 'z. B. Schweißer'],
  ['E.g. Greece', 'जैसे ग्रीस', 'مثال: اليونان', 'जस्तै: ग्रीस', '例如：希腊', 'z. B. Griechenland'],
  ['Previous job', 'पिछली नौकरी', 'الوظيفة السابقة', 'अघिल्लो जागिर', '上一个职位', 'Vorherige Stelle'],
  ['Next job', 'अगली नौकरी', 'الوظيفة التالية', 'अर्को जागिर', '下一个职位', 'Nächste Stelle'],
  ['Our office locations', 'हमारे कार्यालय स्थान', 'مواقع مكاتبنا', 'हाम्रा कार्यालय स्थानहरू', '我们的办公地点', 'Unsere Bürostandorte'],
  ['Thank you — your message has been received. Our team will be in touch shortly.', 'धन्यवाद — आपका संदेश प्राप्त हो गया है। हमारी टीम शीघ्र ही आपसे संपर्क करेगी।', 'شكرًا لك — لقد تم استلام رسالتك. سيتواصل معك فريقنا قريبًا.', 'धन्यवाद — तपाईंको सन्देश प्राप्त भयो। हाम्रो टोलीले छिट्टै सम्पर्क गर्नेछ।', '谢谢——我们已收到您的留言，团队将尽快与您联系。', 'Vielen Dank – Ihre Nachricht ist eingegangen. Unser Team meldet sich in Kürze.'],

  // ---------- about ----------
  ['About STAR GROUP', 'STAR GROUP के बारे में', 'عن STAR GROUP', 'STAR GROUP बारेमा', '关于 STAR GROUP', 'Über STAR GROUP'],
  ['STAR GROUP is a well-established recruitment agency in Qatar, providing employers with qualified and carefully selected candidates for Europe. Our experienced consultants conduct proper interviews and screening to ensure the right candidate for every employer, while keeping our recruitment process transparent and fair for candidates.',
    'STAR GROUP कतर की एक स्थापित भर्ती एजेंसी है, जो नियोक्ताओं को यूरोप के लिए योग्य और चुने हुए उम्मीदवार उपलब्ध कराती है। हमारे अनुभवी सलाहकार हर नियोक्ता के लिए सही उम्मीदवार सुनिश्चित करने हेतु उचित साक्षात्कार और जाँच करते हैं, और भर्ती प्रक्रिया को उम्मीदवारों के लिए पारदर्शी और निष्पक्ष रखते हैं।',
    'STAR GROUP وكالة توظيف راسخة في قطر، توفر لأصحاب العمل مرشحين مؤهلين ومختارين بعناية لأوروبا. يجري مستشارونا ذوو الخبرة المقابلات والفحص اللازمين لضمان المرشح المناسب لكل صاحب عمل، مع الحفاظ على شفافية وعدالة عملية التوظيف للمرشحين.',
    'STAR GROUP कतारमा स्थापित भर्ना एजेन्सी हो, जसले रोजगारदाताहरूलाई युरोपका लागि योग्य र होसियारीपूर्वक छानिएका उम्मेदवारहरू उपलब्ध गराउँछ। हाम्रा अनुभवी सल्लाहकारहरूले प्रत्येक रोजगारदाताका लागि सही उम्मेदवार सुनिश्चित गर्न उचित अन्तर्वार्ता र छानबिन गर्छन्, र उम्मेदवारहरूका लागि भर्ना प्रक्रिया पारदर्शी र निष्पक्ष राख्छन्।',
    'STAR GROUP 是卡塔尔一家成熟的招聘机构，为雇主提供经过精心挑选的合格欧洲岗位候选人。我们经验丰富的顾问会进行严格的面试和筛选，确保为每位雇主找到合适人选，同时保持对求职者透明、公平的招聘流程。',
    'STAR GROUP ist eine etablierte Personalagentur in Katar und stellt Arbeitgebern qualifizierte, sorgfältig ausgewählte Kandidaten für Europa zur Verfügung. Unsere erfahrenen Berater führen Interviews und Vorauswahlen durch und halten den Recruiting-Prozess für Kandidaten transparent und fair.'],
  ['Our Values', 'हमारे मूल्य', 'قيمنا', 'हाम्रा मूल्यहरू', '我们的价值观', 'Unsere Werte'],
  ['Why Employers & Candidates Trust Us', 'नियोक्ता और उम्मीदवार हम पर भरोसा क्यों करते हैं', 'لماذا يثق بنا أصحاب العمل والمرشحون', 'रोजगारदाता र उम्मेदवारहरूले हामीमा किन विश्वास गर्छन्', '雇主和求职者为何信任我们', 'Warum Arbeitgeber und Kandidaten uns vertrauen'],
  ['Transparency', 'पारदर्शिता', 'الشفافية', 'पारदर्शिता', '透明', 'Transparenz'],
  ['A fair, honest recruitment process for every employer and candidate.', 'हर नियोक्ता और उम्मीदवार के लिए निष्पक्ष और ईमानदार भर्ती प्रक्रिया।', 'عملية توظيف عادلة وصادقة لكل صاحب عمل ومرشح.', 'प्रत्येक रोजगारदाता र उम्मेदवारका लागि निष्पक्ष र इमानदार भर्ना प्रक्रिया।', '为每位雇主和求职者提供公平、诚信的招聘流程。', 'Ein fairer, ehrlicher Recruiting-Prozess für jeden Arbeitgeber und Kandidaten.'],
  ['Quality Screening', 'गुणवत्तापूर्ण जाँच', 'فحص عالي الجودة', 'गुणस्तरीय छनौट', '严格筛选', 'Qualitätsprüfung'],
  ['Rigorous interviews and verification before any candidate is shortlisted.', 'किसी भी उम्मीदवार को चुनने से पहले कठोर साक्षात्कार और सत्यापन।', 'مقابلات صارمة وتحقق دقيق قبل إدراج أي مرشح في القائمة المختصرة.', 'कुनै पनि उम्मेदवारलाई छोटो सूचीमा राख्नुअघि कडा अन्तर्वार्ता र प्रमाणीकरण।', '在任何候选人入围之前都会进行严格的面试和核实。', 'Strenge Interviews und Überprüfungen, bevor ein Kandidat in die engere Wahl kommt.'],
  ['Speed', 'गति', 'السرعة', 'गति', '高效', 'Schnelligkeit'],
  ['Reduced hiring timelines through carefully pre-screened candidates.', 'पहले से जाँचे गए उम्मीदवारों के माध्यम से भर्ती का समय कम।', 'تقليص مدة التوظيف من خلال مرشحين تم فحصهم مسبقًا بعناية.', 'पहिले नै होसियारीपूर्वक जाँचिएका उम्मेदवारमार्फत भर्ना समय घटाइन्छ।', '通过预先严格筛选的候选人缩短招聘周期。', 'Kürzere Einstellungszeiten durch sorgfältig vorgeprüfte Kandidaten.'],
  ['Global Reach', 'वैश्विक पहुँच', 'انتشار عالمي', 'विश्वव्यापी पहुँच', '全球网络', 'Globale Reichweite'],
  ['An active network spanning 15+ countries across Europe.', 'यूरोप के 15 से अधिक देशों में फैला सक्रिय नेटवर्क।', 'شبكة نشطة تمتد عبر أكثر من 15 دولة في أوروبا.', 'युरोपका १५ भन्दा बढी देशहरूमा फैलिएको सक्रिय सञ्जाल।', '覆盖欧洲 15 个以上国家的活跃网络。', 'Ein aktives Netzwerk in über 15 Ländern Europas.'],
  ['A Look Inside STAR GROUP', 'STAR GROUP की एक झलक', 'نظرة داخل STAR GROUP', 'STAR GROUP भित्रको एक झलक', '走进 STAR GROUP', 'Ein Blick in STAR GROUP'],
  ['Ready to build your team with STAR GROUP?', 'STAR GROUP के साथ अपनी टीम बनाने के लिए तैयार हैं?', 'هل أنت مستعد لبناء فريقك مع STAR GROUP؟', 'STAR GROUP सँग आफ्नो टोली बनाउन तयार हुनुहुन्छ?', '准备好与 STAR GROUP 一起组建团队了吗？', 'Bereit, mit STAR GROUP Ihr Team aufzubauen?'],

  // ---------- services ----------
  ['What We Offer', 'हम क्या प्रदान करते हैं', 'ما نقدمه', 'हामी के प्रदान गर्छौं', '我们提供什么', 'Was wir anbieten'],
  ['Our Recruitment Services', 'हमारी भर्ती सेवाएँ', 'خدمات التوظيف لدينا', 'हाम्रा भर्ना सेवाहरू', '我们的招聘服务', 'Unsere Recruiting-Leistungen'],
  ['Our Services', 'हमारी सेवाएँ', 'خدماتنا', 'हाम्रा सेवाहरू', '我们的服务', 'Unsere Leistungen'],
  ['For senior, specialized, and hard-to-find positions. We identify and approach top-tier candidates who match your leadership and technical requirements.', 'वरिष्ठ, विशेषज्ञ और दुर्लभ पदों के लिए। हम आपकी नेतृत्व और तकनीकी आवश्यकताओं से मेल खाने वाले शीर्ष उम्मीदवारों की पहचान कर उनसे संपर्क करते हैं।', 'للمناصب العليا والمتخصصة وصعبة الإيجاد. نحدد المرشحين المتميزين الذين يطابقون متطلباتك القيادية والتقنية ونتواصل معهم.', 'वरिष्ठ, विशेषज्ञ र फेला पार्न गाह्रो पदहरूका लागि। हामी तपाईंको नेतृत्व र प्राविधिक आवश्यकतासँग मेल खाने उच्चस्तरीय उम्मेदवारहरू पहिचान गरी सम्पर्क गर्छौं।', '适用于高级、专业和稀缺职位。我们会识别并联系符合您领导力和技术要求的顶尖候选人。', 'Für leitende, spezialisierte und schwer zu besetzende Positionen. Wir identifizieren und sprechen Top-Kandidaten an, die Ihren Führungs- und Fachanforderungen entsprechen.'],
  ['Connecting employers with qualified candidates for long-term employment, backed by thorough screening and verification.', 'नियोक्ताओं को दीर्घकालिक रोज़गार के लिए योग्य उम्मीदवारों से जोड़ना, गहन जाँच और सत्यापन के साथ।', 'ربط أصحاب العمل بمرشحين مؤهلين للتوظيف طويل الأمد، مدعومًا بفحص شامل وتحقق دقيق.', 'रोजगारदाताहरूलाई दीर्घकालीन रोजगारीका लागि योग्य उम्मेदवारसँग जोड्ने, गहिरो छनौट र प्रमाणीकरणसहित।', '为雇主对接长期雇佣的合格候选人，并提供全面的筛选与核实。', 'Wir verbinden Arbeitgeber mit qualifizierten Kandidaten für langfristige Beschäftigung – mit gründlicher Prüfung und Verifizierung.'],
  ['Providing suitable candidates for temporary and project-based requirements, scaled to your project timelines.', 'अस्थायी और परियोजना-आधारित आवश्यकताओं के लिए उपयुक्त उम्मीदवार, आपकी परियोजना की समय-सीमा के अनुसार।', 'توفير مرشحين مناسبين للاحتياجات المؤقتة والقائمة على المشاريع، بما يتناسب مع جداولك الزمنية.', 'अस्थायी र परियोजनामा आधारित आवश्यकताका लागि उपयुक्त उम्मेदवार, तपाईंको परियोजनाको समयसीमा अनुसार।', '为临时和项目制需求提供合适的候选人，并根据项目周期灵活调配。', 'Wir stellen passende Kandidaten für befristete und projektbezogene Anforderungen bereit – abgestimmt auf Ihre Projektzeiten.'],
  ['Focused recruitment for bulk and urgent manpower requirements, delivered quickly without compromising quality.', 'बड़ी संख्या और तत्काल जनशक्ति आवश्यकताओं के लिए केंद्रित भर्ती, गुणवत्ता से समझौता किए बिना तेज़ी से।', 'توظيف مركّز لاحتياجات القوى العاملة الكبيرة والعاجلة، يُنجز بسرعة دون التضحية بالجودة.', 'ठूलो संख्या र तत्काल जनशक्ति आवश्यकताका लागि केन्द्रित भर्ना, गुणस्तरमा सम्झौता नगरी छिटो।', '针对大批量和紧急用工需求的专项招聘，在不降低质量的前提下快速交付。', 'Gezieltes Recruiting für große und dringende Personalbedarfe – schnell und ohne Qualitätsabstriche.'],
  ['Areas We Specialize In', 'हमारी विशेषज्ञता के क्षेत्र', 'المجالات التي نتخصص فيها', 'हामी विशेषज्ञता भएका क्षेत्रहरू', '我们的专长领域', 'Unsere Spezialgebiete'],
  ['Industries We Recruit For', 'जिन उद्योगों के लिए हम भर्ती करते हैं', 'القطاعات التي نوظف لها', 'हामी भर्ना गर्ने उद्योगहरू', '我们招聘的行业', 'Branchen, für die wir rekrutieren'],
  ['Construction & Infrastructure', 'निर्माण और बुनियादी ढाँचा', 'البناء والبنية التحتية', 'निर्माण र पूर्वाधार', '建筑与基础设施', 'Bau & Infrastruktur'],
  ['Manufacturing & Industrial', 'विनिर्माण और औद्योगिक', 'التصنيع والصناعة', 'उत्पादन र औद्योगिक', '制造与工业', 'Fertigung & Industrie'],
  ['Welding & Fabrication', 'वेल्डिंग और फैब्रिकेशन', 'اللحام والتصنيع المعدني', 'वेल्डिङ र फ्याब्रिकेसन', '焊接与金属加工', 'Schweißen & Metallbau'],
  ['Hospitality & Tourism', 'आतिथ्य और पर्यटन', 'الضيافة والسياحة', 'आतिथ्य र पर्यटन', '酒店与旅游', 'Gastgewerbe & Tourismus'],
  ['Healthcare', 'स्वास्थ्य सेवा', 'الرعاية الصحية', 'स्वास्थ्य सेवा', '医疗保健', 'Gesundheitswesen'],
  ['Logistics & Transportation', 'लॉजिस्टिक्स और परिवहन', 'الخدمات اللوجستية والنقل', 'लजिस्टिक्स र यातायात', '物流与运输', 'Logistik & Transport'],
  ['Cleaning & Facility Services', 'सफ़ाई और सुविधा सेवाएँ', 'خدمات التنظيف والمرافق', 'सरसफाइ र सुविधा सेवाहरू', '清洁与设施服务', 'Reinigung & Facility Services'],
  ['Automotive', 'ऑटोमोटिव', 'السيارات', 'अटोमोटिभ', '汽车', 'Automobilbranche'],
  ['Agriculture & Food Processing', 'कृषि और खाद्य प्रसंस्करण', 'الزراعة وتصنيع الأغذية', 'कृषि र खाद्य प्रशोधन', '农业与食品加工', 'Landwirtschaft & Lebensmittelverarbeitung'],
  ['Technical & Skilled Trades', 'तकनीकी और कुशल व्यवसाय', 'المهن الفنية والماهرة', 'प्राविधिक र सीपमूलक पेशाहरू', '技术与技能工种', 'Technische & Fachberufe'],
  ["Need to hire? Let's talk about your requirements.", 'भर्ती करनी है? अपनी आवश्यकताओं पर बात करें।', 'هل تحتاج إلى التوظيف؟ لنتحدث عن متطلباتك.', 'भर्ना गर्नु छ? तपाईंको आवश्यकताबारे कुरा गरौं।', '需要招聘？让我们聊聊您的需求。', 'Sie möchten einstellen? Sprechen wir über Ihre Anforderungen.'],

  // ---------- jobs ----------
  ['Careers', 'करियर', 'الوظائف المهنية', 'क्यारियर', '职业机会', 'Karriere'],
  ['Latest Opportunities in Europe', 'यूरोप में नवीनतम अवसर', 'أحدث الفرص في أوروبا', 'युरोपमा पछिल्ला अवसरहरू', '欧洲最新机会', 'Aktuelle Chancen in Europa'],
  ['All Countries', 'सभी देश', 'جميع الدول', 'सबै देशहरू', '所有国家', 'Alle Länder'],
  ['Loading jobs…', 'नौकरियाँ लोड हो रही हैं…', 'جارٍ تحميل الوظائف…', 'जागिरहरू लोड हुँदैछन्…', '正在加载职位…', 'Stellen werden geladen…'],
  ["Can't find the right role? Let's talk.", 'सही भूमिका नहीं मिल रही? बात करें।', 'لا تجد الوظيفة المناسبة؟ لنتحدث.', 'सही भूमिका भेट्टाउनुभएन? कुरा गरौं।', '没找到合适的职位？聊一聊吧。', 'Nichts Passendes gefunden? Sprechen Sie uns an.'],
  ['Search by job title...', 'नौकरी के शीर्षक से खोजें...', 'ابحث بمسمى الوظيفة...', 'जागिरको शीर्षकबाट खोज्नुहोस्...', '按职位名称搜索...', 'Nach Jobtitel suchen...'],
  ['No jobs match your search right now.', 'आपकी खोज से मेल खाने वाली कोई नौकरी अभी नहीं है।', 'لا توجد وظائف تطابق بحثك حاليًا.', 'तपाईंको खोजसँग मेल खाने कुनै जागिर अहिले छैन।', '目前没有符合您搜索条件的职位。', 'Zurzeit passen keine Stellen zu Ihrer Suche.'],
  ['View Job →', 'नौकरी देखें →', 'عرض الوظيفة ←', 'जागिर हेर्नुहोस् →', '查看职位 →', 'Stelle ansehen →'],
  ['Vacancies', 'रिक्तियाँ', 'الشواغر', 'रिक्त पदहरू', '空缺职位', 'Offene Stellen'],

  // ---------- job detail ----------
  ['Job Detail', 'नौकरी विवरण', 'تفاصيل الوظيفة', 'जागिर विवरण', '职位详情', 'Stellendetails'],
  ['Loading job details…', 'नौकरी का विवरण लोड हो रहा है…', 'جارٍ تحميل تفاصيل الوظيفة…', 'जागिर विवरण लोड हुँदैछ…', '正在加载职位详情…', 'Stellendetails werden geladen…'],
  ['Position', 'पद', 'المنصب', 'पद', '职位', 'Position'],
  ['Complete the form below and our recruitment team will contact you if you are shortlisted.', 'नीचे दिया गया फ़ॉर्म भरें; यदि आप चयनित होते हैं तो हमारी भर्ती टीम आपसे संपर्क करेगी।', 'أكمل النموذج أدناه وسيتواصل معك فريق التوظيف إذا تم ترشيحك.', 'तलको फारम भर्नुहोस्; छोटो सूचीमा परेमा हाम्रो भर्ना टोलीले तपाईंलाई सम्पर्क गर्नेछ।', '请填写下方表格，如果您入围，我们的招聘团队会与您联系。', 'Füllen Sie das Formular aus; unser Recruiting-Team meldet sich, falls Sie in die engere Wahl kommen.'],
  ['Phone / WhatsApp', 'फ़ोन / व्हाट्सऐप', 'الهاتف / واتساب', 'फोन / ह्वाट्सएप', '电话 / WhatsApp', 'Telefon / WhatsApp'],
  ['Email', 'ईमेल', 'البريد الإلكتروني', 'इमेल', '电子邮箱', 'E-Mail'],
  ['Passport Number', 'पासपोर्ट नंबर', 'رقم جواز السفر', 'राहदानी नम्बर', '护照号码', 'Passnummer'],
  ['CV (PDF/DOC)', 'सीवी (PDF/DOC)', 'السيرة الذاتية (PDF/DOC)', 'सीभी (PDF/DOC)', '简历 (PDF/DOC)', 'Lebenslauf (PDF/DOC)'],
  ['Experience Certificate', 'अनुभव प्रमाणपत्र', 'شهادة الخبرة', 'अनुभव प्रमाणपत्र', '工作经验证明', 'Arbeitszeugnis'],
  ['Photo', 'फ़ोटो', 'الصورة', 'फोटो', '照片', 'Foto'],
  ['Working Video (if required)', 'कार्य वीडियो (यदि आवश्यक हो)', 'فيديو العمل (إذا لزم)', 'कार्य भिडियो (आवश्यक भएमा)', '工作视频（如需要）', 'Arbeitsvideo (falls erforderlich)'],
  ['SUBMIT APPLICATION →', 'आवेदन जमा करें →', 'إرسال الطلب ←', 'आवेदन बुझाउनुहोस् →', '提交申请 →', 'BEWERBUNG ABSENDEN →'],
  ['Thank you — your application has been received. Our team will be in touch if shortlisted.', 'धन्यवाद — आपका आवेदन प्राप्त हो गया है। चयनित होने पर हमारी टीम संपर्क करेगी।', 'شكرًا لك — لقد تم استلام طلبك. سيتواصل معك فريقنا في حال الترشيح.', 'धन्यवाद — तपाईंको आवेदन प्राप्त भयो। छोटो सूचीमा परेमा हाम्रो टोलीले सम्पर्क गर्नेछ।', '谢谢——我们已收到您的申请。如果入围，团队将与您联系。', 'Vielen Dank – Ihre Bewerbung ist eingegangen. Bei Vorauswahl melden wir uns.'],
  ['Submitting...', 'जमा हो रहा है...', 'جارٍ الإرسال...', 'बुझाउँदैछ...', '提交中...', 'Wird gesendet...'],
  ['Sending...', 'भेजा जा रहा है...', 'جارٍ الإرسال...', 'पठाउँदैछ...', '发送中...', 'Wird gesendet...'],
  ['Salary', 'वेतन', 'الراتب', 'तलब', '薪资', 'Gehalt'],
  ['Experience Required', 'आवश्यक अनुभव', 'الخبرة المطلوبة', 'आवश्यक अनुभव', '所需经验', 'Erforderliche Erfahrung'],
  ['Documents Required', 'आवश्यक दस्तावेज़', 'المستندات المطلوبة', 'आवश्यक कागजातहरू', '所需文件', 'Erforderliche Unterlagen'],
  ['Application Deadline', 'आवेदन की अंतिम तिथि', 'الموعد النهائي للتقديم', 'आवेदन दिने अन्तिम मिति', '申请截止日期', 'Bewerbungsfrist'],
  ['Country', 'देश', 'الدولة', 'देश', '国家', 'Land'],

  // ---------- locations page ----------
  ['Across Key European Destinations', 'प्रमुख यूरोपीय गंतव्यों में', 'عبر الوجهات الأوروبية الرئيسية', 'प्रमुख युरोपेली गन्तव्यहरूमा', '遍布欧洲主要目的地', 'In wichtigen europäischen Zielländern'],
  ['Looking to recruit in a country not listed here?', 'किसी ऐसे देश में भर्ती करना चाहते हैं जो यहाँ सूचीबद्ध नहीं है?', 'هل تريد التوظيف في دولة غير مدرجة هنا؟', 'यहाँ सूचीबद्ध नभएको देशमा भर्ना गर्न चाहनुहुन्छ?', '想在此未列出的国家招聘？', 'Sie möchten in einem hier nicht aufgeführten Land rekrutieren?'],
  ['Our Global Presence', 'हमारी वैश्विक उपस्थिति', 'حضورنا العالمي', 'हाम्रो विश्वव्यापी उपस्थिति', '我们的全球布局', 'Unsere globale Präsenz'],
  ['Locations are temporarily unavailable. Please try again shortly.', 'स्थान अस्थायी रूप से उपलब्ध नहीं हैं। कृपया थोड़ी देर में पुनः प्रयास करें।', 'المواقع غير متاحة مؤقتًا. يرجى المحاولة مرة أخرى بعد قليل.', 'स्थानहरू अस्थायी रूपमा उपलब्ध छैनन्। कृपया छिट्टै फेरि प्रयास गर्नुहोस्।', '地点暂时不可用，请稍后再试。', 'Standorte sind vorübergehend nicht verfügbar. Bitte versuchen Sie es gleich noch einmal.'],
  ['No locations to show right now. Please check back soon.', 'अभी दिखाने के लिए कोई स्थान नहीं है। कृपया जल्द ही फिर देखें।', 'لا توجد مواقع لعرضها حاليًا. يرجى العودة قريبًا.', 'अहिले देखाउन कुनै स्थान छैन। कृपया छिट्टै फेरि हेर्नुहोस्।', '目前没有可显示的地点，请稍后再来查看。', 'Derzeit keine Standorte vorhanden. Bitte schauen Sie bald wieder vorbei.'],

  // ---------- location detail ----------
  ['Recruitment Destination', 'भर्ती गंतव्य', 'وجهة التوظيف', 'भर्ना गन्तव्य', '招聘目的地', 'Recruiting-Zielland'],
  ['About {country}', '{country} के बारे में', 'نبذة عن {country}', '{country} बारेमा', '关于{country}', 'Über {country}'],
  ['Contact — {country}', 'संपर्क — {country}', 'اتصل — {country}', 'सम्पर्क — {country}', '联系方式 — {country}', 'Kontakt — {country}'],
  ['VIEW JOBS IN {country} →', '{country} में नौकरियाँ देखें →', 'عرض الوظائف في {country} ←', '{country} मा जागिरहरू हेर्नुहोस् →', '查看{country}的职位 →', 'STELLEN IN {country} ANSEHEN →'],
  ['Requirements', 'आवश्यकताएँ', 'المتطلبات', 'आवश्यकताहरू', '要求', 'Anforderungen'],
  ['Benefits', 'लाभ', 'المزايا', 'सुविधाहरू', '福利', 'Vorteile'],
  ['Visa & Recruitment Process', 'वीज़ा और भर्ती प्रक्रिया', 'التأشيرة وعملية التوظيف', 'भिसा र भर्ना प्रक्रिया', '签证与招聘流程', 'Visum & Recruiting-Prozess'],
  ['More Information', 'अधिक जानकारी', 'مزيد من المعلومات', 'थप जानकारी', '更多信息', 'Weitere Informationen'],
  ['Videos', 'वीडियो', 'مقاطع الفيديو', 'भिडियोहरू', '视频', 'Videos'],
  ['Photos', 'तस्वीरें', 'الصور', 'तस्बिरहरू', '照片', 'Fotos'],
  ['More details for this destination are coming soon.', 'इस गंतव्य के बारे में अधिक जानकारी जल्द ही आ रही है।', 'ستتوفر قريبًا مزيد من التفاصيل عن هذه الوجهة.', 'यस गन्तव्यबारे थप विवरण छिट्टै आउँदैछ।', '该目的地的更多详情即将推出。', 'Weitere Details zu diesem Ziel folgen in Kürze.'],
  ['Location not found', 'स्थान नहीं मिला', 'لم يتم العثور على الموقع', 'स्थान फेला परेन', '未找到该地点', 'Standort nicht gefunden'],
  ['This destination is not available right now.', 'यह गंतव्य अभी उपलब्ध नहीं है।', 'هذه الوجهة غير متاحة حاليًا.', 'यो गन्तव्य अहिले उपलब्ध छैन।', '该目的地目前不可用。', 'Dieses Ziel ist derzeit nicht verfügbar.'],
  ['← BACK TO LOCATIONS', '← स्थानों पर वापस जाएँ', 'العودة إلى المواقع →', '← स्थानहरूमा फर्कनुहोस्', '← 返回地点列表', '← ZURÜCK ZU DEN STANDORTEN'],
  ['CONTACT US', 'हमसे संपर्क करें', 'اتصل بنا', 'हामीलाई सम्पर्क गर्नुहोस्', '联系我们', 'KONTAKT'],
  ['Contact Us', 'हमसे संपर्क करें', 'اتصل بنا', 'हामीलाई सम्पर्क गर्नुहोस्', '联系我们', 'Kontakt'],
  ['Address', 'पता', 'العنوان', 'ठेगाना', '地址', 'Adresse'],
  ['Website', 'वेबसाइट', 'الموقع الإلكتروني', 'वेबसाइट', '网站', 'Webseite'],
  ['Phone', 'फ़ोन', 'الهاتف', 'फोन', '电话', 'Telefon'],

  // ---------- contact ----------
  ['Get In Touch', 'संपर्क करें', 'تواصل معنا', 'सम्पर्कमा रहनुहोस्', '联系我们', 'Kontakt aufnehmen'],
  ['Speak with a STAR GROUP recruitment expert today and explore the right opportunities for your business and career.', 'आज ही STAR GROUP के भर्ती विशेषज्ञ से बात करें और अपने व्यवसाय और करियर के लिए सही अवसर खोजें।', 'تحدث اليوم مع خبير توظيف في STAR GROUP واستكشف الفرص المناسبة لعملك ومسيرتك المهنية.', 'आजै STAR GROUP का भर्ना विशेषज्ञसँग कुरा गर्नुहोस् र आफ्नो व्यवसाय र क्यारियरका लागि सही अवसरहरू खोज्नुहोस्।', '今天就与 STAR GROUP 的招聘专家交流，探索适合您业务和职业发展的机会。', 'Sprechen Sie noch heute mit einem Recruiting-Experten von STAR GROUP und entdecken Sie passende Chancen für Ihr Unternehmen und Ihre Karriere.'],
  ['Tell us about your journey so far. We would love to hear from you and help you find the right next step.', 'अब तक की अपनी यात्रा के बारे में हमें बताएँ। हम आपसे सुनना और सही अगला कदम खोजने में मदद करना चाहेंगे।', 'أخبرنا عن رحلتك حتى الآن. يسعدنا أن نسمع منك ونساعدك في إيجاد الخطوة التالية المناسبة.', 'अहिलेसम्मको आफ्नो यात्राबारे हामीलाई बताउनुहोस्। हामी तपाईंको कुरा सुन्न र सही अर्को कदम फेला पार्न मद्दत गर्न चाहन्छौं।', '请告诉我们您目前的经历。我们很乐意听取您的想法，并帮助您找到合适的下一步。', 'Erzählen Sie uns von Ihrem bisherigen Werdegang. Wir freuen uns, von Ihnen zu hören und den passenden nächsten Schritt zu finden.'],
  ['Contact Now', 'अभी संपर्क करें', 'تواصل الآن', 'अहिले सम्पर्क गर्नुहोस्', '立即联系', 'Jetzt kontaktieren'],
  ['Submit', 'जमा करें', 'إرسال', 'बुझाउनुहोस्', '提交', 'Absenden'],
  ['Contact Details', 'संपर्क विवरण', 'تفاصيل الاتصال', 'सम्पर्क विवरण', '联系方式', 'Kontaktdaten'],
  ['For Employers', 'नियोक्ताओं के लिए', 'لأصحاب العمل', 'रोजगारदाताहरूका लागि', '雇主专区', 'Für Arbeitgeber'],
  ['Please share your proposal to', 'कृपया अपना प्रस्ताव यहाँ भेजें', 'يرجى مشاركة اقتراحك على', 'कृपया आफ्नो प्रस्ताव यहाँ पठाउनुहोस्', '请将您的方案发送至', 'Bitte senden Sie Ihr Angebot an'],
  ['For Candidates', 'उम्मीदवारों के लिए', 'للمرشحين', 'उम्मेदवारहरूका लागि', '求职者专区', 'Für Kandidaten'],
  ['please share your CV to', 'कृपया अपना सीवी यहाँ भेजें', 'يرجى إرسال سيرتك الذاتية إلى', 'कृपया आफ्नो सीभी यहाँ पठाउनुहोस्', '请将您的简历发送至', 'senden Sie bitte Ihren Lebenslauf an'],
  ['Office', 'कार्यालय', 'المكتب', 'कार्यालय', '办公室', 'Büro'],
  ['Download Our Brochure', 'हमारा ब्रोशर डाउनलोड करें', 'حمّل كتيبنا', 'हाम्रो ब्रोसर डाउनलोड गर्नुहोस्', '下载我们的宣传册', 'Broschüre herunterladen'],
  ['Name *', 'नाम *', 'الاسم *', 'नाम *', '姓名 *', 'Name *'],
  ['Your Email *', 'आपका ईमेल *', 'بريدك الإلكتروني *', 'तपाईंको इमेल *', '您的邮箱 *', 'Ihre E-Mail *'],
  ['Your phone', 'आपका फ़ोन', 'هاتفك', 'तपाईंको फोन', '您的电话', 'Ihre Telefonnummer'],
  ['Message', 'संदेश', 'الرسالة', 'सन्देश', '留言', 'Nachricht'],
  ['Call Us Now!', 'अभी कॉल करें!', 'اتصل بنا الآن!', 'अहिले फोन गर्नुहोस्!', '立即致电！', 'Rufen Sie uns jetzt an!'],
  ['Drop Us a Line!', 'हमें संदेश भेजें!', 'راسلنا!', 'हामीलाई सन्देश पठाउनुहोस्!', '给我们留言！', 'Schreiben Sie uns!'],
  ['Visit Our Office', 'हमारे कार्यालय आएँ', 'زر مكتبنا', 'हाम्रो कार्यालयमा आउनुहोस्', '欢迎到访我们的办公室', 'Besuchen Sie unser Büro'],
  ['Working Hours', 'कार्य समय', 'ساعات العمل', 'कार्य समय', '工作时间', 'Öffnungszeiten'],
  ['Employer Contact', 'नियोक्ता संपर्क', 'اتصال أصحاب العمل', 'रोजगारदाता सम्पर्क', '雇主联系', 'Kontakt für Arbeitgeber'],
  ['Candidate Contact', 'उम्मीदवार संपर्क', 'اتصال المرشحين', 'उम्मेदवार सम्पर्क', '求职者联系', 'Kontakt für Kandidaten'],
  ['Help Line', 'हेल्पलाइन', 'خط المساعدة', 'हेल्पलाइन', '服务热线', 'Hotline'],
  ['Useful Links', 'उपयोगी लिंक', 'روابط مفيدة', 'उपयोगी लिङ्कहरू', '实用链接', 'Nützliche Links'],

  // ---------- page titles / meta ----------
  ['About Us | STAR GROUP Recruitment', 'हमारे बारे में | STAR GROUP भर्ती', 'من نحن | STAR GROUP للتوظيف', 'हाम्रो बारेमा | STAR GROUP भर्ना', '关于我们 | STAR GROUP 招聘', 'Über uns | STAR GROUP Recruiting'],
  ['Contact | STAR GROUP Recruitment', 'संपर्क | STAR GROUP भर्ती', 'اتصل بنا | STAR GROUP للتوظيف', 'सम्पर्क | STAR GROUP भर्ना', '联系 | STAR GROUP 招聘', 'Kontakt | STAR GROUP Recruiting'],
  ['Home | STAR GROUP Recruitment', 'होम | STAR GROUP भर्ती', 'الرئيسية | STAR GROUP للتوظيف', 'गृहपृष्ठ | STAR GROUP भर्ना', '首页 | STAR GROUP 招聘', 'Startseite | STAR GROUP Recruiting'],
  ['Job Detail | STAR GROUP Recruitment', 'नौकरी विवरण | STAR GROUP भर्ती', 'تفاصيل الوظيفة | STAR GROUP للتوظيف', 'जागिर विवरण | STAR GROUP भर्ना', '职位详情 | STAR GROUP 招聘', 'Stellendetails | STAR GROUP Recruiting'],
  ['Jobs | STAR GROUP Recruitment', 'नौकरियाँ | STAR GROUP भर्ती', 'الوظائف | STAR GROUP للتوظيف', 'जागिरहरू | STAR GROUP भर्ना', '职位 | STAR GROUP 招聘', 'Stellen | STAR GROUP Recruiting'],
  ['Location | STAR GROUP Recruitment', 'स्थान | STAR GROUP भर्ती', 'الموقع | STAR GROUP للتوظيف', 'स्थान | STAR GROUP भर्ना', '地点 | STAR GROUP 招聘', 'Standort | STAR GROUP Recruiting'],
  ['Locations | STAR GROUP Recruitment', 'स्थान | STAR GROUP भर्ती', 'المواقع | STAR GROUP للتوظيف', 'स्थानहरू | STAR GROUP भर्ना', '地点 | STAR GROUP 招聘', 'Standorte | STAR GROUP Recruiting'],
  ['Services | STAR GROUP Recruitment', 'सेवाएँ | STAR GROUP भर्ती', 'الخدمات | STAR GROUP للتوظيف', 'सेवाहरू | STAR GROUP भर्ना', '服务 | STAR GROUP 招聘', 'Leistungen | STAR GROUP Recruiting']
];

/*
|--------------------------------------------------------------------------
| PENDING COUNTRIES — Albania, Slovakia, Poland, Croatia, Malta, Germany, Canada
|--------------------------------------------------------------------------
| One file per language in ./pending-countries/<code>.json maps every English
| text (KEYS + SITE_STRINGS) to its translation. Built-in rows above always win.
| To add a language, drop a <code>.json file in that folder.
*/
const PENDING_DIR = require('path').join(__dirname, 'pending-countries');
const PENDING_COUNTRY_CODES = require('fs').readdirSync(PENDING_DIR)
  .filter(f => f.endsWith('.json'))
  .map(f => f.slice(0, -'.json'.length))
  .sort();

function mergePendingCountries(out) {
  PENDING_COUNTRY_CODES.forEach(code => {
    const dict = require(require('path').join(PENDING_DIR, code + '.json'));
    out[code] = out[code] || {};
    Object.keys(dict).forEach(key => {
      if (dict[key] && !out[code][key]) out[code][key] = dict[key];
    });
  });
}

function buildDefaults() {
  const out = { en: {} };
  LANG_ORDER.forEach(code => { out[code] = {}; });
  EXTRA_LANG_ORDER.forEach(code => { out[code] = {}; });
  MK_HY_LANG_ORDER.forEach(code => { out[code] = {}; });
  SR_CNR_LANG_ORDER.forEach(code => { out[code] = {}; });
  ROWS.forEach(row => {
    const key = row[0];
    out.en[key] = key;
    LANG_ORDER.forEach((code, i) => {
      if (row[i + 1]) out[code][key] = row[i + 1];
    });
  });
  /* Greek, Romanian, Russian, Bosnian live in their own file (same English keys). */
  EXTRA_ROWS.forEach(row => {
    const key = row[0];
    EXTRA_LANG_ORDER.forEach((code, i) => {
      if (row[i + 1]) out[code][key] = row[i + 1];
    });
  });
  /* Chatbot, 404 page and browser-tab titles: new English keys, el/ro/ru/bs only. */
  NEW_ROWS.forEach(row => {
    const key = row[0];
    out.en[key] = key;
    NEW_LANG_ORDER.forEach((code, i) => {
      if (row[i + 1]) out[code][key] = row[i + 1];
    });
  });
  /* Macedonian (mk) and Armenian (hy) cover all base + chatbot/404/title keys. */
  MK_HY_ROWS.forEach(row => {
    const key = row[0];
    MK_HY_LANG_ORDER.forEach((code, i) => {
      if (row[i + 1]) out[code][key] = row[i + 1];
    });
  });
  /* Serbian (Cyrillic) and Montenegrin (Latin): all base + chatbot/404/title keys. */
  SR_CNR_ROWS.forEach(row => {
    const key = row[0];
    SR_CNR_LANG_ORDER.forEach((code, i) => {
      if (row[i + 1]) out[code][key] = row[i + 1];
    });
  });
  /* Arabic: chatbot, 404 page and browser-tab titles. */
  Object.keys(AR_EXTRA).forEach(key => {
    if (AR_EXTRA[key] && !out.ar[key]) out.ar[key] = AR_EXTRA[key];
  });
  /* Country-website texts (eyebrows, contact labels, job cards, titles ...)
     for the languages of the country pages. Existing rows are not overwritten. */
  COUNTRY_ROWS.forEach(row => {
    const key = row[0];
    out.en[key] = key;
    COUNTRY_LANG_ORDER.forEach((code, i) => {
      if (!out[code]) out[code] = {};
      if (row[i + 1] && !out[code][key]) out[code][key] = row[i + 1];
    });
  });
  /* Countries that are not active yet: their languages get the full text. */
  mergePendingCountries(out);
  return out;
}

const DEFAULT_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', isDefault: 1 },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', isDefault: 0 },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', isDefault: 0 },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr', isDefault: 0 },
  { code: 'zh', name: 'Chinese', nativeName: '中文', dir: 'ltr', isDefault: 0 },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr', isDefault: 0 },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', dir: 'ltr', isDefault: 0 },
  { code: 'ro', name: 'Romanian', nativeName: 'Română', dir: 'ltr', isDefault: 0 },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr', isDefault: 0 },
  { code: 'bs', name: 'Bosnian', nativeName: 'Bosanski', dir: 'ltr', isDefault: 0 },
  { code: 'mk', name: 'Macedonian', nativeName: 'Македонски', dir: 'ltr', isDefault: 0 },
  { code: 'hy', name: 'Armenian', nativeName: 'Հայերեն', dir: 'ltr', isDefault: 0 },
  { code: 'sr', name: 'Serbian', nativeName: 'Српски', dir: 'ltr', isDefault: 0 },
  { code: 'cnr', name: 'Montenegrin', nativeName: 'Crnogorski', dir: 'ltr', isDefault: 0 },
  { code: 'sq', name: 'Albanian', nativeName: 'Shqip', dir: 'ltr', isDefault: 0 },
  { code: 'sk', name: 'Slovak', nativeName: 'Slovenčina', dir: 'ltr', isDefault: 0 },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', dir: 'ltr', isDefault: 0 },
  { code: 'hr', name: 'Croatian', nativeName: 'Hrvatski', dir: 'ltr', isDefault: 0 },
  { code: 'mt', name: 'Maltese', nativeName: 'Malti', dir: 'ltr', isDefault: 0 },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', isDefault: 0 }
];

/* Languages added after the first release. Existing databases receive them
   once (see db/i18n.js) without touching languages the admin already changed. */
const ADDED_LANGUAGE_CODES = ['el', 'ro', 'ru', 'bs', 'mk', 'hy', 'sr', 'cnr'];

/* country-strings.js keys that are not already in ROWS / NEW_ROWS */
const BASE_KEY_SET = new Set(ROWS.map(r => r[0]).concat(NEW_ROWS.map(r => r[0])));
const COUNTRY_ONLY_KEYS = COUNTRY_ROWS.map(r => r[0]).filter(k => !BASE_KEY_SET.has(k));

module.exports = {
  DEFAULTS: buildDefaults(),
  DEFAULT_LANGUAGES,
  ADDED_LANGUAGE_CODES,
  KEYS: ROWS.map(r => r[0]).concat(NEW_ROWS.map(r => r[0])).concat(COUNTRY_ONLY_KEYS),
  /* Keys that only the newer languages have (see chatbot-404-titles.js). */
  NEW_KEYS: NEW_ROWS.map(r => r[0]),
  NEW_LANG_CODES: NEW_LANG_ORDER.concat(MK_HY_LANG_ORDER).concat(SR_CNR_LANG_ORDER).concat(['ar']).concat(PENDING_COUNTRY_CODES),
  /* Country-website keys (country-strings.js) and the languages that must have them. */
  COUNTRY_ONLY_KEYS,
  COUNTRY_LANG_CODES: COUNTRY_LANG_ORDER.concat(PENDING_COUNTRY_CODES)
};