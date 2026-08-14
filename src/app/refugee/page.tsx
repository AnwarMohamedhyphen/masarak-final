'use client';
import { useState, useEffect, useRef } from 'react';

// ══════════════════════════════════════════════════
// LANGUAGES
// ══════════════════════════════════════════════════
type Lang = 'ar' | 'en' | 'am' | 'fr';

const L: Record<Lang, Record<string, string>> = {
  ar: {
    title: 'مسارك للنازحين',
    subtitle: 'نساعدك تلاقي شغل مناسب لوضعك الحالي',
    start: 'ابدأ الآن',
    next: 'التالي ←',
    back: '← رجوع',
    result: 'توصيتنا لك',
    restart: 'ابدأ من جديد',
    print: 'اطبع النتيجة',
    share: 'شارك على واتساب',
    q1: 'وين أنت الحين؟',
    q2: 'عمرك كم سنة؟',
    q3: 'قدرت تكمّل دراستك؟',
    q4: 'عندك أي خبرة سابقة؟',
    q5: 'عندك وصول للإنترنت؟',
    q6: 'قادر تتنقل للعمل؟',
    q7: 'شنو أهم شيء بالنسبة ليك في الشغل؟',
    q8: 'عندك هاتف ذكي؟',
    offline_note: '✅ يعمل بدون إنترنت بعد التحميل',
    orgs: 'منظمات تساعدك',
    skills_title: 'المهارات الموصى بها',
    plan_title: 'خطة أول 30 يوم',
    income_title: 'الدخل المتوقع',
    step: 'خطوة',
  },
  en: {
    title: 'Masarak for Displaced People',
    subtitle: 'We help you find suitable work for your current situation',
    start: 'Start Now',
    next: 'Next →',
    back: '← Back',
    result: 'Our Recommendation',
    restart: 'Start Over',
    print: 'Print Result',
    share: 'Share on WhatsApp',
    q1: 'Where are you now?',
    q2: 'How old are you?',
    q3: 'Did you complete your education?',
    q4: 'Do you have any previous experience?',
    q5: 'Do you have internet access?',
    q6: 'Can you travel for work?',
    q7: 'What matters most to you in a job?',
    q8: 'Do you have a smartphone?',
    offline_note: '✅ Works offline after first load',
    orgs: 'Organizations that can help',
    skills_title: 'Recommended Skills',
    plan_title: 'First 30-Day Plan',
    income_title: 'Expected Income',
    step: 'Step',
  },
  am: {
    title: 'ለተፈናቃዮች ማሳራክ',
    subtitle: 'ለአሁኑ ሁኔታዎ ተስማሚ ሥራ እንዲያገኙ እንረዳዎታለን',
    start: 'አሁን ጀምር',
    next: 'ቀጣይ →',
    back: '← ተመለስ',
    result: 'ምክራችን',
    restart: 'እንደገና ጀምር',
    print: 'አትም',
    share: 'በዋትሳፕ አጋራ',
    q1: 'አሁን የት ነዎት?',
    q2: 'ዕድሜዎ ስንት ነው?',
    q3: 'ትምህርትዎን ጨርሰዋል?',
    q4: 'ቀደም ሲል ልምድ አለዎት?',
    q5: 'ኢንተርኔት አለዎት?',
    q6: 'ለሥራ መጓዝ ይችላሉ?',
    q7: 'በሥራ ምን ያስፈልጎታል?',
    q8: 'ስማርትፎን አለዎት?',
    offline_note: '✅ ከመጀመሪያ ጭነት በኋላ ያለ ኢንተርኔት ይሠራል',
    orgs: 'የሚረዱ ድርጅቶች',
    skills_title: 'የሚመከሩ ክህሎቶች',
    plan_title: 'የመጀመሪያ 30 ቀን እቅድ',
    income_title: 'የሚጠበቅ ገቢ',
    step: 'ደረጃ',
  },
  fr: {
    title: 'Masarak pour les Déplacés',
    subtitle: 'Nous vous aidons à trouver un emploi adapté à votre situation',
    start: 'Commencer',
    next: 'Suivant →',
    back: '← Retour',
    result: 'Notre Recommandation',
    restart: 'Recommencer',
    print: 'Imprimer',
    share: 'Partager sur WhatsApp',
    q1: 'Où êtes-vous maintenant?',
    q2: 'Quel âge avez-vous?',
    q3: 'Avez-vous terminé vos études?',
    q4: 'Avez-vous une expérience précédente?',
    q5: 'Avez-vous accès à internet?',
    q6: 'Pouvez-vous vous déplacer pour le travail?',
    q7: 'Qu\'est-ce qui compte le plus pour vous?',
    q8: 'Avez-vous un smartphone?',
    offline_note: '✅ Fonctionne sans internet après chargement',
    orgs: 'Organisations qui peuvent aider',
    skills_title: 'Compétences Recommandées',
    plan_title: 'Plan des 30 premiers jours',
    income_title: 'Revenu attendu',
    step: 'Étape',
  },
};

// ══════════════════════════════════════════════════
// QUESTIONS
// ══════════════════════════════════════════════════
type Answer = { label: string; labelEn: string; labelAm: string; labelFr: string; value: string };
type Question = { key: string; labelKey: string; answers: Answer[]; icon: string };

const QUESTIONS: Question[] = [
  {
    key: 'location', labelKey: 'q1', icon: '📍',
    answers: [
      { label:'داخل السودان (مخيم أو منطقة آمنة)', labelEn:'Inside Sudan (camp/safe area)', labelAm:'ሱዳን ውስጥ', labelFr:'Au Soudan', value:'sudan_camp' },
      { label:'مصر', labelEn:'Egypt', labelAm:'ግብፅ', labelFr:'Égypte', value:'egypt' },
      { label:'تشاد', labelEn:'Chad', labelAm:'ቻድ', labelFr:'Tchad', value:'chad' },
      { label:'إثيوبيا', labelEn:'Ethiopia', labelAm:'ኢትዮጵያ', labelFr:'Éthiopie', value:'ethiopia' },
      { label:'دولة أخرى', labelEn:'Other country', labelAm:'ሌላ ሀገር', labelFr:'Autre pays', value:'other' },
    ],
  },
  {
    key: 'age', labelKey: 'q2', icon: '🎂',
    answers: [
      { label:'أقل من 18', labelEn:'Under 18', labelAm:'ከ18 በታች', labelFr:'Moins de 18', value:'youth' },
      { label:'18 - 30', labelEn:'18 - 30', labelAm:'18 - 30', labelFr:'18 - 30', value:'young_adult' },
      { label:'31 - 50', labelEn:'31 - 50', labelAm:'31 - 50', labelFr:'31 - 50', value:'adult' },
      { label:'أكثر من 50', labelEn:'Over 50', labelAm:'ከ50 በላይ', labelFr:'Plus de 50', value:'senior' },
    ],
  },
  {
    key: 'education', labelKey: 'q3', icon: '📖',
    answers: [
      { label:'ما أكملت المدرسة', labelEn:'Did not finish school', labelAm:'ትምህርት አልጨረስኩም', labelFr:'N\'ai pas fini l\'école', value:'none' },
      { label:'ثانوي', labelEn:'Secondary school', labelAm:'ሁለተኛ ደረጃ', labelFr:'Lycée', value:'secondary' },
      { label:'جامعي أو أعلى', labelEn:'University or higher', labelAm:'ዩኒቨርሲቲ+', labelFr:'Université+', value:'university' },
    ],
  },
  {
    key: 'experience', labelKey: 'q4', icon: '💼',
    answers: [
      { label:'زراعة أو رعي', labelEn:'Farming/Herding', labelAm:'እርሻ/እርባታ', labelFr:'Agriculture/Élevage', value:'farming' },
      { label:'بناء أو حرف يدوية', labelEn:'Construction/Crafts', labelAm:'ግንባታ/የእጅ ሥራ', labelFr:'Construction/Artisanat', value:'crafts' },
      { label:'تجارة أو بيع', labelEn:'Trade/Sales', labelAm:'ንግድ/ሽያጭ', labelFr:'Commerce/Vente', value:'trade' },
      { label:'تعليم أو صحة', labelEn:'Education/Health', labelAm:'ትምህርት/ጤና', labelFr:'Éducation/Santé', value:'edu_health' },
      { label:'ما عندي خبرة', labelEn:'No experience', labelAm:'ልምድ የለኝም', labelFr:'Pas d\'expérience', value:'none' },
    ],
  },
  {
    key: 'internet', labelKey: 'q5', icon: '📶',
    answers: [
      { label:'نعم، عندي إنترنت كافي', labelEn:'Yes, enough internet', labelAm:'አዎ፣ ኢንተርኔት አለ', labelFr:'Oui, assez d\'internet', value:'good' },
      { label:'أحياناً فقط', labelEn:'Sometimes only', labelAm:'አንዳንዴ ብቻ', labelFr:'Parfois seulement', value:'sometimes' },
      { label:'لا، ما عندي إنترنت', labelEn:'No internet', labelAm:'ኢንተርኔት የለኝም', labelFr:'Pas d\'internet', value:'none' },
    ],
  },
  {
    key: 'mobility', labelKey: 'q6', icon: '🚶',
    answers: [
      { label:'أقدر أتنقل بسهولة', labelEn:'Can travel easily', labelAm:'በቀላሉ መጓዝ እችላለሁ', labelFr:'Peut se déplacer', value:'yes' },
      { label:'محدود (مسافة قريبة فقط)', labelEn:'Limited (short distance)', labelAm:'ውስን (አጭር ርቀት)', labelFr:'Limité (courte distance)', value:'limited' },
      { label:'ما أقدر أتنقل', labelEn:'Cannot travel', labelAm:'መጓዝ አልችልም', labelFr:'Ne peut pas se déplacer', value:'no' },
    ],
  },
  {
    key: 'priority', labelKey: 'q7', icon: '⭐',
    answers: [
      { label:'دخل سريع (خلال أسبوعين)', labelEn:'Quick income (2 weeks)', labelAm:'ፈጣን ገቢ (2 ሳምንት)', labelFr:'Revenu rapide (2 semaines)', value:'fast' },
      { label:'مهارة تدوم طويلاً', labelEn:'Long-lasting skill', labelAm:'ዘላቂ ክህሎት', labelFr:'Compétence durable', value:'skill' },
      { label:'عمل من البيت', labelEn:'Work from home', labelAm:'ከቤት ሥራ', labelFr:'Travail à domicile', value:'remote' },
    ],
  },
  {
    key: 'smartphone', labelKey: 'q8', icon: '📱',
    answers: [
      { label:'نعم', labelEn:'Yes', labelAm:'አዎ', labelFr:'Oui', value:'yes' },
      { label:'هاتف عادي بس', labelEn:'Basic phone only', labelAm:'መሠረታዊ ስልክ ብቻ', labelFr:'Téléphone basique', value:'basic' },
      { label:'لا', labelEn:'No', labelAm:'አይ', labelFr:'Non', value:'no' },
    ],
  },
];

// ══════════════════════════════════════════════════
// RECOMMENDATION ENGINE
// ══════════════════════════════════════════════════
type Answers = Record<string, string>;

type Recommendation = {
  title: string; titleEn: string; titleAm: string; titleFr: string;
  icon: string;
  desc: string; descEn: string;
  skills: string[]; skillsEn: string[];
  plan: string[]; planEn: string[];
  income: string; incomeEn: string;
  resources: { name: string; url: string; free: boolean }[];
  orgs: { name: string; desc: string; contact: string }[];
  printable: boolean;
};

function getRecommendation(answers: Answers): Recommendation {
  const { location, experience, internet, mobility, priority, smartphone, education } = answers;

  // ── لا إنترنت + لا تنقل → مهارات يدوية محلية
  if (internet === 'none' && mobility === 'no') {
    return {
      title: 'الحِرَف اليدوية والإنتاج المنزلي',
      titleEn: 'Handicrafts & Home Production',
      titleAm: 'የእጅ ሥራና የቤት ምርት',
      titleFr: 'Artisanat & Production à domicile',
      icon: '🧵',
      desc: 'يمكنك تعلم حرفة يدوية وبيع منتجاتها في محيطك مباشرة — لا يحتاج إنترنت أو تنقل.',
      descEn: 'You can learn a handicraft and sell products locally — no internet or travel needed.',
      skills: ['خياطة وتطريز', 'صناعة الصابون والشموع', 'نسج وحياكة', 'صناعة الغذاء المنزلي (مربى، عصير)'],
      skillsEn: ['Sewing & Embroidery', 'Soap & Candle making', 'Weaving', 'Home food production'],
      plan: [
        'الأيام 1-3: تحدّث مع نساء ورجال في مخيمك — من يعلم خياطة؟ اطلب أن يعلمك مجاناً',
        'الأيام 4-10: تدرّب يومياً ساعتين على يد شخص خبير في المخيم',
        'الأيام 11-20: اصنع 5 قطع وعرضها للبيع داخل المخيم',
        'الأيام 21-30: وسّع للبيع خارج المخيم عبر شخص يتنقل',
      ],
      planEn: [
        'Days 1-3: Talk to people in your camp — who knows sewing? Ask to learn for free',
        'Days 4-10: Practice 2 hours daily with an expert in the camp',
        'Days 11-20: Make 5 items and offer them for sale inside the camp',
        'Days 21-30: Expand sales outside via someone who travels',
      ],
      income: '20-80 دولار في الشهر — يزيد مع الخبرة',
      incomeEn: '$20-80/month — increases with experience',
      resources: [
        { name: 'يوتيوب - تعلم خياطة بدون إنترنت (حمّل مسبقاً)', url: 'https://www.youtube.com/results?search_query=تعلم+خياطة+للمبتدئين', free: true },
        { name: 'UNHCR - برامج تدريب مهني', url: 'https://www.unhcr.org/livelihood', free: true },
      ],
      orgs: [
        { name: 'UNHCR', desc: 'يقدم تدريب مهني مجاني في المخيمات', contact: 'unhcr.org/sudan' },
        { name: 'IRC', desc: 'برامج دعم اقتصادي للنازحين', contact: 'rescue.org' },
        { name: 'WFP', desc: 'برامج الغذاء والتدريب المهني', contact: 'wfp.org/sudan' },
      ],
      printable: true,
    };
  }

  // ── إنترنت أحياناً + شاب → تعلم أونلاين محدود
  if ((internet === 'sometimes' || internet === 'good') && answers.age !== 'senior' && smartphone === 'yes') {
    if (priority === 'fast' || experience === 'trade') {
      return {
        title: 'التجارة الصغيرة والبيع المحلي',
        titleEn: 'Small Trade & Local Sales',
        titleAm: 'ትንሽ ንግድ እና የአካባቢ ሽያጭ',
        titleFr: 'Petit Commerce & Vente locale',
        icon: '🛒',
        desc: 'ابدأ بتجارة صغيرة برأس مال بسيط — شراء وبيع داخل المخيم أو المنطقة.',
        descEn: 'Start small trade with minimal capital — buy and sell within the camp or area.',
        skills: ['مهارات التفاوض والبيع', 'إدارة المال البسيطة', 'فهم الطلب المحلي', 'التسويق الشفهي'],
        skillsEn: ['Negotiation & Sales', 'Basic money management', 'Understanding local demand', 'Word-of-mouth marketing'],
        plan: [
          'الأيام 1-5: راقب ماذا يحتاج الناس في محيطك (أكل، ملابس، أدوات)',
          'الأيام 6-10: ابدأ بمبلغ صغير (5-10 دولار) اشترِ وبيع',
          'الأيام 11-20: وسّع تدريجياً مع الربح',
          'الأيام 21-30: ادخر 20% من الأرباح لتوسيع رأس المال',
        ],
        planEn: [
          'Days 1-5: Observe what people need around you',
          'Days 6-10: Start with $5-10, buy and sell',
          'Days 11-20: Expand gradually with profits',
          'Days 21-30: Save 20% of profits to grow capital',
        ],
        income: '30-150 دولار في الشهر',
        incomeEn: '$30-150/month',
        resources: [
          { name: 'كورس تجارة صغيرة - ILO', url: 'https://www.ilo.org/siyb', free: true },
          { name: 'Kheyra - تطبيق تحويل مال آمن', url: 'https://kheyra.com', free: true },
        ],
        orgs: [
          { name: 'ILO - Start Your Business', desc: 'كورس مجاني لبدء مشروع صغير', contact: 'ilo.org/siyb' },
          { name: 'Mercy Corps', desc: 'دعم مالي صغير للنازحين', contact: 'mercycorps.org' },
        ],
        printable: true,
      };
    }

    // تعليم + صحة
    if (experience === 'edu_health' || education === 'university') {
      return {
        title: 'التعليم والتدريب عن بُعد',
        titleEn: 'Remote Teaching & Training',
        titleAm: 'ከርቀት ማስተማር',
        titleFr: 'Enseignement à distance',
        icon: '📚',
        desc: 'مهارتك في التعليم أو الصحة قيّمة جداً — يمكنك تعليم الأطفال في المخيم أو تدريب الكبار.',
        descEn: 'Your education/health skills are valuable — teach children in the camp or train adults.',
        skills: ['تعليم القراءة والكتابة', 'التدريس لأطفال المخيم', 'الإسعافات الأولية', 'التوعية الصحية'],
        skillsEn: ['Literacy teaching', 'Teaching camp children', 'First aid', 'Health awareness'],
        plan: [
          'الأيام 1-3: تواصل مع مدرسة المخيم أو UNHCR للتطوع',
          'الأيام 4-14: ابدأ تعليم مجموعة صغيرة (5-10 أطفال)',
          'الأيام 15-25: قدّم لبرامج المعلمين المدفوعة في المنظمات',
          'الأيام 26-30: احصل على شهادة تطوع رسمية من المنظمة',
        ],
        planEn: [
          'Days 1-3: Contact camp school or UNHCR to volunteer',
          'Days 4-14: Start teaching a small group (5-10 children)',
          'Days 15-25: Apply for paid teacher programs in NGOs',
          'Days 26-30: Get official volunteer certificate',
        ],
        income: '50-200 دولار (منظمات) + شهادات خبرة',
        incomeEn: '$50-200 (NGOs) + experience certificates',
        resources: [
          { name: 'UNHCR Teacher Training', url: 'https://www.unhcr.org/teaching', free: true },
          { name: 'UNESCO - تعليم في حالات الطوارئ', url: 'https://en.unesco.org/themes/education-emergencies', free: true },
        ],
        orgs: [
          { name: 'UNICEF', desc: 'توظيف معلمين في مخيمات اللاجئين', contact: 'unicef.org/sudan' },
          { name: 'NRC', desc: 'Norwegian Refugee Council - تعليم', contact: 'nrc.no' },
          { name: 'Save the Children', desc: 'برامج تعليم الطوارئ', contact: 'savethechildren.org' },
        ],
        printable: true,
      };
    }
  }

  // ── إنترنت جيد + شاب + هاتف ذكي → مهارات رقمية
  if (internet === 'good' && smartphone === 'yes' && answers.age !== 'senior') {
    return {
      title: 'العمل الرقمي عن بُعد',
      titleEn: 'Remote Digital Work',
      titleAm: 'ከርቀት ዲጂታል ሥራ',
      titleFr: 'Travail numérique à distance',
      icon: '💻',
      desc: 'الإنترنت والهاتف الذكي يفتح لك أبواب العمل من أي مكان في العالم.',
      descEn: 'Internet and smartphone open doors to work from anywhere in the world.',
      skills: ['الترجمة (عربي-إنجليزي)', 'إدخال البيانات', 'تصميم بسيط بـ Canva', 'كتابة محتوى عربي'],
      skillsEn: ['Translation (Arabic-English)', 'Data entry', 'Simple design with Canva', 'Arabic content writing'],
      plan: [
        'الأيام 1-7: أنشئ حساباً على Upwork وFilipino واملأ ملفك الشخصي',
        'الأيام 8-14: قدّم على 5 مشاريع صغيرة يومياً (ترجمة، إدخال بيانات)',
        'الأيام 15-22: أكمل أول مشروع واحصل على تقييم إيجابي',
        'الأيام 23-30: وسّع بمهارة ثانية (Canva أو كتابة)',
      ],
      planEn: [
        'Days 1-7: Create accounts on Upwork/Fiverr, fill your profile',
        'Days 8-14: Apply to 5 small projects daily (translation, data entry)',
        'Days 15-22: Complete first project and get positive review',
        'Days 23-30: Expand with second skill (Canva or writing)',
      ],
      income: '50-300 دولار في الشهر',
      incomeEn: '$50-300/month',
      resources: [
        { name: 'Upwork - عمل حر', url: 'https://www.upwork.com', free: true },
        { name: 'Canva - تصميم مجاني', url: 'https://www.canva.com', free: true },
        { name: 'رواق - كورسات عربية مجانية', url: 'https://www.rwaq.org', free: true },
      ],
      orgs: [
        { name: 'Mercy Corps Digital', desc: 'تدريب رقمي مدفوع للنازحين', contact: 'mercycorps.org/digital' },
        { name: 'GIZ', desc: 'برامج مهارات رقمية مجانية', contact: 'giz.de/sudan' },
      ],
      printable: true,
    };
  }

  // Default → زراعة ورعي
  return {
    title: 'الزراعة والإنتاج الغذائي',
    titleEn: 'Agriculture & Food Production',
    titleAm: 'እርሻ እና የምግብ ምርት',
    titleFr: 'Agriculture & Production alimentaire',
    icon: '🌱',
    desc: 'خبرتك الزراعية قيمة — يمكن تطويرها حتى في المخيم بزراعة حديقة صغيرة.',
    descEn: 'Your farming experience is valuable — develop it even in a camp with a small garden.',
    skills: ['زراعة الخضار في مساحة صغيرة', 'الزراعة بدون تربة (Hydroponics بسيط)', 'تخزين وحفظ الغذاء', 'تربية الدواجن الصغيرة'],
    skillsEn: ['Vegetable growing in small spaces', 'Simple hydroponics', 'Food storage & preservation', 'Small poultry raising'],
    plan: [
      'الأيام 1-5: اطلب من WFP أو FAO بذور مجانية للمخيم',
      'الأيام 6-15: ابدأ حديقة صغيرة 2×2 متر',
      'الأيام 16-25: تعلم تخزين الإنتاج الزائد وبيعه',
      'الأيام 26-30: علّم الجيران وابنِ مجموعة زراعية',
    ],
    planEn: [
      'Days 1-5: Request free seeds from WFP or FAO',
      'Days 6-15: Start a small 2x2m garden',
      'Days 16-25: Learn to store and sell surplus',
      'Days 26-30: Teach neighbors and build farming group',
    ],
    income: '20-60 دولار + غذاء للعائلة',
    incomeEn: '$20-60 + food for family',
    resources: [
      { name: 'FAO - زراعة الطوارئ', url: 'https://www.fao.org/emergencies', free: true },
      { name: 'WFP - دعم غذائي وزراعي', url: 'https://www.wfp.org/sudan', free: true },
    ],
    orgs: [
      { name: 'FAO', desc: 'بذور وأدوات زراعية مجانية', contact: 'fao.org/sudan' },
      { name: 'WFP', desc: 'دعم غذائي ومهارات إنتاج', contact: 'wfp.org/sudan' },
      { name: 'ACF', desc: 'Action Contre la Faim - زراعة', contact: 'actionagainsthunger.org' },
    ],
    printable: true,
  };
}

// ══════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════
export default function MasarakRefugee() {
  const [lang, setLang]     = useState<Lang>('ar');
  const [step, setStep]     = useState<'intro' | 'questions' | 'result'>('intro');
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [selected, setSelected] = useState<string>('');
  const [rec, setRec]       = useState<Recommendation | null>(null);
  const t = L[lang];
  const isRTL = lang === 'ar';

  const C = {
    bg: '#0f172a', card: '#1e293b', border: '#334155',
    primary: '#f59e0b', primaryBg: '#451a03',
    text: '#f1f5f9', muted: '#94a3b8',
    green: '#10b981', red: '#ef4444',
    shadow: '0 4px 16px rgba(0,0,0,0.4)',
  };

  const Q = QUESTIONS[qIndex];
  const getLabelForLang = (a: Answer) =>
    lang === 'ar' ? a.label : lang === 'en' ? a.labelEn : lang === 'am' ? a.labelAm : a.labelFr;
  const getTitle = (r: Recommendation) =>
    lang === 'ar' ? r.title : lang === 'en' ? r.titleEn : lang === 'am' ? r.titleAm : r.titleFr;
  const getDesc = (r: Recommendation) => lang === 'ar' ? r.desc : r.descEn;
  const getSkills = (r: Recommendation) => lang === 'ar' ? r.skills : r.skillsEn;
  const getPlan = (r: Recommendation) => lang === 'ar' ? r.plan : r.planEn;
  const getIncome = (r: Recommendation) => lang === 'ar' ? r.income : r.incomeEn;

  const handleNext = () => {
    if (!selected) return;
    const newAnswers = { ...answers, [Q.key]: selected };
    setAnswers(newAnswers);
    setSelected('');
    if (qIndex < QUESTIONS.length - 1) {
      setQIndex(i => i + 1);
    } else {
      const r = getRecommendation(newAnswers);
      setRec(r);
      setStep('result');
    }
  };

  const handleBack = () => {
    if (qIndex > 0) { setQIndex(i => i - 1); setSelected(''); }
    else setStep('intro');
  };

  const handleShare = () => {
    if (!rec) return;
    const txt = `🧭 مسارك للنازحين أوصى لي بـ: ${rec.title}\n📋 ${rec.desc}\n💰 الدخل المتوقع: ${rec.income}\n\nجرّب مسارك: https://masarak2g.vercel.app/refugee`;
    if (navigator.share) navigator.share({ text: txt });
    else { navigator.clipboard.writeText(txt); alert(lang === 'ar' ? 'تم النسخ!' : 'Copied!'); }
  };

  const handlePrint = () => window.print();

  const restart = () => { setStep('intro'); setQIndex(0); setAnswers({}); setSelected(''); setRec(null); };

  const Btn = ({ children, onClick, color = C.primary, disabled = false }: { children: React.ReactNode; onClick: () => void; color?: string; disabled?: boolean }) => (
    <button onClick={onClick} disabled={disabled} style={{
      background: disabled ? C.border : color, border: 'none', borderRadius: 50,
      padding: '14px 28px', color: '#fff', fontSize: 16, fontWeight: 900,
      cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: 'Cairo,sans-serif',
      opacity: disabled ? 0.5 : 1, transition: 'all 0.2s', display: 'inline-flex',
      alignItems: 'center', gap: 8,
    }}>{children}</button>
  );

  return (
    <div style={{ minHeight: '100vh', background: C.bg, color: C.text, fontFamily: 'Cairo,sans-serif', direction: isRTL ? 'rtl' : 'ltr' }}>
      <style>{`
        * { box-sizing: border-box; }
        @keyframes fadein { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }
        @media print { .no-print { display: none !important; } body { background: white !important; color: black !important; } }
      `}</style>

      {/* HEADER */}
      <header className="no-print" style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 22 }}>🧭</span>
          <span style={{ color: C.primary, fontWeight: 900, fontSize: 17 }}>{t.title}</span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {(['ar','en','am','fr'] as Lang[]).map(l => (
            <button key={l} onClick={() => setLang(l)} style={{
              background: lang === l ? C.primary : 'transparent',
              border: `1px solid ${lang === l ? C.primary : C.border}`,
              borderRadius: 8, padding: '4px 8px', color: lang === l ? '#fff' : C.muted,
              fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'Cairo,sans-serif',
            }}>{l === 'ar' ? '🇸🇩' : l === 'en' ? '🇬🇧' : l === 'am' ? '🇪🇹' : '🇫🇷'} {l.toUpperCase()}</button>
          ))}
        </div>
      </header>

      <div style={{ maxWidth: 600, margin: '0 auto', padding: '20px 16px', animation: 'fadein 0.4s ease' }} key={`${step}-${qIndex}`}>

        {/* ══ INTRO ══ */}
        {step === 'intro' && (
          <div style={{ textAlign: 'center', paddingTop: 20 }}>
            <div style={{ fontSize: 72, marginBottom: 16, animation: 'pulse 2s ease-in-out infinite' }}>🧭</div>
            <h1 style={{ color: C.primary, fontSize: 'clamp(22px,5vw,32px)', fontWeight: 900, marginBottom: 10 }}>{t.title}</h1>
            <p style={{ color: C.muted, fontSize: 16, lineHeight: 1.8, marginBottom: 8 }}>{t.subtitle}</p>

            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: '16px', marginBottom: 24, textAlign: 'right' }}>
              {[
                { icon: '✅', text: lang === 'ar' ? 'بدون إنترنت بعد أول تحميل' : 'Works offline after first load' },
                { icon: '🗣️', text: lang === 'ar' ? '4 لغات: عربي، إنجليزي، أمهرية، فرنسية' : '4 languages: Arabic, English, Amharic, French' },
                { icon: '⏱️', text: lang === 'ar' ? '5 دقائق فقط' : 'Only 5 minutes' },
                { icon: '🖨️', text: lang === 'ar' ? 'النتيجة قابلة للطباعة' : 'Result is printable' },
                { icon: '💰', text: lang === 'ar' ? 'توصيات واقعية بدون رأس مال' : 'Realistic recommendations without capital' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < 4 ? `1px solid ${C.border}` : 'none' }}>
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  <span style={{ color: C.muted, fontSize: 14 }}>{item.text}</span>
                </div>
              ))}
            </div>

            <Btn onClick={() => setStep('questions')}>{t.start} ▶</Btn>

            <div style={{ marginTop: 24, padding: '14px', background: '#1e3a2e', border: '1px solid #10b98140', borderRadius: 12 }}>
              <p style={{ color: C.green, fontSize: 12, margin: 0, lineHeight: 1.7 }}>
                🔒 {lang === 'ar' ? 'خصوصيتك محفوظة — لا نحفظ أي بيانات شخصية. كل شيء في هاتفك فقط.' : 'Your privacy is protected — no personal data is stored. Everything stays on your device.'}
              </p>
            </div>
          </div>
        )}

        {/* ══ QUESTIONS ══ */}
        {step === 'questions' && (
          <div>
            {/* Progress */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ color: C.muted, fontSize: 12 }}>{t.step} {qIndex + 1} / {QUESTIONS.length}</span>
                <span style={{ color: C.primary, fontSize: 12, fontWeight: 700 }}>{Math.round(((qIndex + 1) / QUESTIONS.length) * 100)}%</span>
              </div>
              <div style={{ background: C.border, borderRadius: 6, height: 6, overflow: 'hidden' }}>
                <div style={{ width: `${((qIndex + 1) / QUESTIONS.length) * 100}%`, height: '100%', background: C.primary, borderRadius: 6, transition: 'width 0.4s' }} />
              </div>
            </div>

            {/* Question card */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 20, padding: '24px 20px', marginBottom: 16, boxShadow: C.shadow }}>
              <div style={{ fontSize: 40, textAlign: 'center', marginBottom: 14 }}>{Q.icon}</div>
              <h2 style={{ color: C.text, fontSize: 'clamp(17px,4vw,22px)', fontWeight: 900, textAlign: 'center', marginBottom: 20, lineHeight: 1.5 }}>
                {t[Q.labelKey]}
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {Q.answers.map(a => (
                  <button key={a.value} onClick={() => setSelected(a.value)} style={{
                    background: selected === a.value ? `${C.primary}20` : 'transparent',
                    border: `2px solid ${selected === a.value ? C.primary : C.border}`,
                    borderRadius: 14, padding: '14px 18px',
                    color: selected === a.value ? C.primary : C.text,
                    fontSize: 15, fontWeight: selected === a.value ? 700 : 400,
                    textAlign: isRTL ? 'right' : 'left', cursor: 'pointer',
                    fontFamily: 'Cairo,sans-serif', transition: 'all 0.2s',
                    display: 'flex', alignItems: 'center', gap: 10,
                  }}>
                    <span style={{ width: 22, height: 22, borderRadius: '50%', border: `2px solid ${selected === a.value ? C.primary : C.border}`, background: selected === a.value ? C.primary : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
                      {selected === a.value && <span style={{ color: '#fff', fontSize: 12, fontWeight: 900 }}>✓</span>}
                    </span>
                    {getLabelForLang(a)}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
              <Btn onClick={handleBack} color={C.border}>{t.back}</Btn>
              <Btn onClick={handleNext} disabled={!selected}>{t.next}</Btn>
            </div>
          </div>
        )}

        {/* ══ RESULT ══ */}
        {step === 'result' && rec && (
          <div>
            {/* Hero */}
            <div style={{ background: `linear-gradient(135deg, #451a03, #78350f)`, border: `1px solid ${C.primary}40`, borderRadius: 20, padding: '28px 20px', textAlign: 'center', marginBottom: 16, boxShadow: C.shadow }}>
              <div style={{ fontSize: 56, marginBottom: 12 }}>{rec.icon}</div>
              <h2 style={{ color: C.primary, fontSize: 'clamp(18px,4vw,24px)', fontWeight: 900, marginBottom: 10 }}>{t.result}</h2>
              <h1 style={{ color: C.text, fontSize: 'clamp(20px,5vw,28px)', fontWeight: 900, marginBottom: 12 }}>{getTitle(rec)}</h1>
              <p style={{ color: C.muted, fontSize: 15, lineHeight: 1.8, margin: 0 }}>{getDesc(rec)}</p>
            </div>

            {/* Income */}
            <div style={{ background: '#1e3a2e', border: '1px solid #10b98140', borderRadius: 16, padding: '16px 20px', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 28 }}>💰</span>
              <div>
                <div style={{ color: C.green, fontWeight: 900, fontSize: 13, marginBottom: 3 }}>{t.income_title}</div>
                <div style={{ color: C.text, fontWeight: 700, fontSize: 16 }}>{getIncome(rec)}</div>
              </div>
            </div>

            {/* Skills */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: '18px 20px', marginBottom: 14 }}>
              <h3 style={{ color: C.primary, fontWeight: 900, fontSize: 15, marginBottom: 12 }}>🎯 {t.skills_title}</h3>
              {getSkills(rec).map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < rec.skills.length - 1 ? `1px solid ${C.border}` : 'none' }}>
                  <span style={{ color: C.green, fontWeight: 900, fontSize: 16 }}>✓</span>
                  <span style={{ color: C.text, fontSize: 14 }}>{s}</span>
                </div>
              ))}
            </div>

            {/* Plan */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: '18px 20px', marginBottom: 14 }}>
              <h3 style={{ color: C.primary, fontWeight: 900, fontSize: 15, marginBottom: 14 }}>📅 {t.plan_title}</h3>
              {getPlan(rec).map((p, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: i < rec.plan.length - 1 ? `1px solid ${C.border}` : 'none' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 900, flexShrink: 0, marginTop: 2 }}>{i + 1}</div>
                  <span style={{ color: C.muted, fontSize: 13, lineHeight: 1.7 }}>{p}</span>
                </div>
              ))}
            </div>

            {/* Resources */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: '18px 20px', marginBottom: 14 }}>
              <h3 style={{ color: C.primary, fontWeight: 900, fontSize: 15, marginBottom: 12 }}>🔗 مصادر مجانية</h3>
              {rec.resources.map((r, i) => (
                <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < rec.resources.length - 1 ? `1px solid ${C.border}` : 'none', textDecoration: 'none' }}>
                  <span style={{ color: C.text, fontSize: 13 }}>{r.name}</span>
                  <span style={{ background: C.green, color: '#fff', borderRadius: 20, padding: '3px 10px', fontSize: 10, fontWeight: 700, flexShrink: 0 }}>مجاني ↗</span>
                </a>
              ))}
            </div>

            {/* Organizations */}
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: '18px 20px', marginBottom: 20 }}>
              <h3 style={{ color: C.primary, fontWeight: 900, fontSize: 15, marginBottom: 12 }}>🏛️ {t.orgs}</h3>
              {rec.orgs.map((o, i) => (
                <div key={i} style={{ padding: '10px 0', borderBottom: i < rec.orgs.length - 1 ? `1px solid ${C.border}` : 'none' }}>
                  <div style={{ color: C.text, fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{o.name}</div>
                  <div style={{ color: C.muted, fontSize: 12, marginBottom: 4 }}>{o.desc}</div>
                  <span style={{ color: C.primary, fontSize: 11 }}>🌐 {o.contact}</span>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="no-print" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
              <button onClick={handleShare} style={{ flex: 1, minWidth: 120, background: '#25d366', border: 'none', borderRadius: 50, padding: '13px', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Cairo,sans-serif' }}>
                📱 {t.share}
              </button>
              <button onClick={handlePrint} style={{ flex: 1, minWidth: 120, background: C.primary, border: 'none', borderRadius: 50, padding: '13px', color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Cairo,sans-serif' }}>
                🖨️ {t.print}
              </button>
              <button onClick={restart} style={{ flex: 1, minWidth: 120, background: 'transparent', border: `1px solid ${C.border}`, borderRadius: 50, padding: '13px', color: C.muted, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Cairo,sans-serif' }}>
                🔄 {t.restart}
              </button>
            </div>

            {/* Footer note */}
            <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, padding: '14px', textAlign: 'center' }}>
              <p style={{ color: C.muted, fontSize: 12, margin: 0, lineHeight: 1.7 }}>
                🤲 {lang === 'ar' ? 'هذه الخدمة مجانية تماماً — إذا أفادتك، شاركها مع شخص يحتاجها.' : 'This service is completely free — if it helped you, share it with someone who needs it.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
