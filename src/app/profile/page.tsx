'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// ── Config ──
const SB_URL  = 'https://fyhowiymxnnurgloaprb.supabase.co';
const SB_ANON = 'sb_publishable__SOe8Vzfy6pFs1WP1CAWEg_hkyzLX_y';
const sb = createClient(SB_URL, SB_ANON);

// ── Theme ──
const T = {
  bg:'#f8fafc', card:'#fff', border:'#e2e8f0',
  primary:'#3b82f6', primaryBg:'#eff6ff', primaryDark:'#1d4ed8',
  text:'#0f172a', muted:'#64748b', mutedBg:'#f1f5f9',
  green:'#10b981', greenBg:'#ecfdf5',
  red:'#ef4444', redBg:'#fee2e2',
  orange:'#f59e0b', orangeBg:'#fffbeb',
  purple:'#8b5cf6', purpleBg:'#f5f3ff',
  shadow:'0 1px 3px rgba(0,0,0,0.08)',
  shadowMd:'0 4px 12px rgba(0,0,0,0.08)',
  shadowLg:'0 10px 30px rgba(0,0,0,0.1)',
};

// ── i18n ──
const LANGS: Record<string,Record<string,string>> = {
  ar: {
    appName:'مسارك', tagline:'ملفك المهني', home:'الرئيسية',
    plan:'خطة العمل', resources:'المصادر', community:'المجتمع',
    progress:'تقدمي', achievements:'إنجازاتي', mentors:'المرشدون',
    market:'سوق العمل', loading:'جارٍ التحميل...', notFound:'ملف غير موجود',
    notFoundDesc:'لم نجد ملفاً مرتبطاً بهذا الرابط.',
    startAssessment:'ابدأ التقييم في مسارك',
    yourPath:'مسارك المهني', progressLabel:'تقدم',
    weeklyUpdate:'تحديث أسبوعي', saveUpdate:'حفظ التحديث',
    updatePlaceholder:'ماذا فعلت هذا الأسبوع نحو هدفك؟',
    joinGroup:'انضم للمجموعة', visit:'زيارة',
    unlocked:'مفتوح', locked:'مقفل',
    whatsappAlert:'سيتم إرسال تذكير أسبوعي على واتساب',
    phoneLabel:'رقم واتساب (مع كود البلد)',
    subscribe:'اشترك في التذكيرات',
    forOrgs:'مسارك للمؤسسات',
    orgsDesc:'هل أنت مسؤول في جامعة أو منظمة أو مركز تدريب؟',
    contactUs:'تواصل معنا',
  },
  en: {
    appName:'Masarak', tagline:'Your Career Profile', home:'Home',
    plan:'Action Plan', resources:'Resources', community:'Community',
    progress:'Progress', achievements:'Achievements', mentors:'Mentors',
    market:'Job Market', loading:'Loading...', notFound:'Profile Not Found',
    notFoundDesc:'No profile linked to this URL.',
    startAssessment:'Start Assessment at Masarak',
    yourPath:'Your Career Path', progressLabel:'Progress',
    weeklyUpdate:'Weekly Update', saveUpdate:'Save Update',
    updatePlaceholder:'What did you do this week toward your goal?',
    joinGroup:'Join Group', visit:'Visit',
    unlocked:'Unlocked', locked:'Locked',
    whatsappAlert:'A weekly reminder will be sent to your WhatsApp',
    phoneLabel:'WhatsApp number (with country code)',
    subscribe:'Subscribe to Reminders',
    forOrgs:'Masarak for Organizations',
    orgsDesc:'Are you a manager at a university, NGO, or training center?',
    contactUs:'Contact Us',
  },
  am: {
    appName:'መሳራክ', tagline:'የሙያ መዝገብዎ', home:'ዋና ገጽ',
    plan:'የስራ እቅድ', resources:'ሀብቶች', community:'ማህበረሰብ',
    progress:'እድገቴ', achievements:'ስኬቶቼ', mentors:'አማካሪዎች',
    market:'የስራ ገበያ', loading:'በመጫን ላይ...', notFound:'መዝገብ አልተገኘም',
    notFoundDesc:'ለዚህ ሊንክ ምንም መዝገብ አልተገኘም።',
    startAssessment:'ምዘናን ጀምር',
    yourPath:'የሙያ ጎዳናዎ', progressLabel:'እድገት',
    weeklyUpdate:'ሳምንታዊ ዝማኔ', saveUpdate:'ዝማኔ አስቀምጥ',
    updatePlaceholder:'በዚህ ሳምንት ምን አደረጉ?',
    joinGroup:'ቡድን ይቀላቀሉ', visit:'ጎብኝ',
    unlocked:'ተከፍቷል', locked:'ተቆልፏል',
    whatsappAlert:'ሳምንታዊ አስታዋሽ ወደ ዋትሳፕዎ ይላካል',
    phoneLabel:'የዋትሳፕ ቁጥር (ከሀገር ኮድ ጋር)',
    subscribe:'ለማስታወሻዎች ይመዝገቡ',
    forOrgs:'ለድርጅቶች', orgsDesc:'የዩኒቨርሲቲ ወይም ድርጅት ሃላፊ ነዎት?',
    contactUs:'ያግኙን',
  },
  fr: {
    appName:'Masarak', tagline:'Votre Profil Professionnel', home:'Accueil',
    plan:"Plan d'action", resources:'Ressources', community:'Communauté',
    progress:'Progrès', achievements:'Réalisations', mentors:'Mentors',
    market:'Marché de travail', loading:'Chargement...', notFound:'Profil introuvable',
    notFoundDesc:'Aucun profil lié à cette URL.',
    startAssessment:'Commencer l\'évaluation',
    yourPath:'Votre parcours', progressLabel:'Progrès',
    weeklyUpdate:'Mise à jour hebdomadaire', saveUpdate:'Enregistrer',
    updatePlaceholder:'Qu\'avez-vous fait cette semaine?',
    joinGroup:'Rejoindre le groupe', visit:'Visiter',
    unlocked:'Débloqué', locked:'Verrouillé',
    whatsappAlert:'Un rappel hebdomadaire sera envoyé sur WhatsApp',
    phoneLabel:'Numéro WhatsApp (avec indicatif pays)',
    subscribe:'S\'abonner aux rappels',
    forOrgs:'Masarak pour les organisations',
    orgsDesc:'Êtes-vous responsable d\'une université ou ONG?',
    contactUs:'Contactez-nous',
  },
};

// ── Achievements ──
const ACHIEVEMENTS = [
  {id:'first_view',    icon:'🎯', title:'أول خطوة',        titleEn:'First Step',    desc:'فتحت ملفك المهني لأول مرة',     points:10,  condition:(s:Set<string>)=>true},
  {id:'first_check',  icon:'✅', title:'منجز',              titleEn:'Achiever',      desc:'أكملت أول خطوة في خطة العمل',   points:20,  condition:(s:Set<string>)=>s.size>=1},
  {id:'week_done',    icon:'🏃', title:'أسبوع كامل',        titleEn:'Full Week',     desc:'أكملت كل خطوات الأسبوع الأول', points:50,  condition:(s:Set<string>)=>s.size>=3},
  {id:'half_plan',    icon:'⚡', title:'في المنتصف',        titleEn:'Halfway',       desc:'أكملت 50% من خطة العمل',        points:100, condition:(_:Set<string>,p:number)=>p>=50},
  {id:'full_plan',    icon:'🏆', title:'بطل مسارك',         titleEn:'Masarak Hero',  desc:'أكملت خطة العمل كاملة',         points:200, condition:(_:Set<string>,p:number)=>p>=100},
  {id:'weekly_note',  icon:'📝', title:'مداوم',             titleEn:'Consistent',    desc:'سجّلت 3 تحديثات أسبوعية',       points:30,  condition:(_:Set<string>,__:number,n:number)=>n>=3},
  {id:'shared',       icon:'🌟', title:'ملهم',              titleEn:'Inspiring',     desc:'شاركت إنجازك مع الآخرين',       points:40,  condition:()=>false},
];

// ── Resources ──
const RESOURCES: Record<string,{title:string,url:string,type:string,icon:string}[]> = {
  'التقنية':  [{title:'CS50 Harvard',url:'https://cs50.harvard.edu/x/',type:'كورس مجاني',icon:'🏫'},{title:'freeCodeCamp',url:'https://www.freecodecamp.org/',type:'منصة مجانية',icon:'💻'},{title:'رواق - تقنية',url:'https://www.rwaq.org',type:'عربي',icon:'📚'},{title:'Coursera Python',url:'https://www.coursera.org/learn/python',type:'كورس',icon:'🎓'}],
  'التجارة':  [{title:'Coursera Business',url:'https://www.coursera.org/browse/business',type:'كورس',icon:'🎓'},{title:'رواق - إدارة',url:'https://www.rwaq.org',type:'عربي',icon:'📚'},{title:'LinkedIn Learning',url:'https://www.linkedin.com/learning',type:'منصة',icon:'💼'},{title:'edX Business',url:'https://www.edx.org/search?q=business',type:'كورس',icon:'🏫'}],
  'التصميم':  [{title:'Canva Design School',url:'https://www.canva.com/learn/',type:'مجاني',icon:'🎨'},{title:'Google UX Design',url:'https://www.coursera.org/professional-certificates/google-ux-design',type:'كورس',icon:'🎓'},{title:'Figma عربي',url:'https://www.youtube.com/results?search_query=figma+arabic',type:'يوتيوب',icon:'▶️'}],
  'التعليم':  [{title:'رواق - تعليم',url:'https://www.rwaq.org',type:'عربي',icon:'📚'},{title:'Coursera Education',url:'https://www.coursera.org/browse/education',type:'كورس',icon:'🎓'}],
  'الخدمات':  [{title:'PMI Resources',url:'https://www.pmi.org/learning',type:'مكتبة',icon:'📖'},{title:'LinkedIn Learning',url:'https://www.linkedin.com/learning',type:'منصة',icon:'💼'}],
  'الصناعة':  [{title:'Coursera Engineering',url:'https://www.coursera.org/browse/engineering',type:'كورس',icon:'🎓'},{title:'edX Industrial',url:'https://www.edx.org/search?q=industrial',type:'كورس',icon:'🏫'}],
  'الفنون':   [{title:'MasterClass',url:'https://www.masterclass.com/',type:'منصة',icon:'✏️'},{title:'يوتيوب فنون',url:'https://www.youtube.com/results?search_query=تعليم+فنون',type:'يوتيوب',icon:'▶️'}],
};

// ── Action Plans ──
const PLANS: Record<string,{week1:string[],month1:string[],month3:string[],month6:string[],year1:string[]}> = {
  'التقنية':  {week1:['حدد لغة برمجة (Python موصى بها)','سجّل في CS50 أو freeCodeCamp','أنشئ حساب GitHub'],month1:['أكمل الكورس الأساسي','ابنِ مشروعاً صغيراً','انضم لمجتمع مطورين'],month3:['تعلّم framework واحد','ابنِ portfolio','قدّم على أول فرصة عمل'],month6:['3 مشاريع في portfolio','شهادة Google/AWS','5 وظائف أو 3 عملاء'],year1:['وظيفة أو دخل مستقل ثابت','تعلم مستمر','شبكة علاقات مهنية']},
  'التجارة':  {week1:['احضر كورس أساسيات الأعمال','اقرأ كتاباً في ريادة الأعمال','حدد مجالاً تجارياً'],month1:['ادرس سوقاً محلياً','تحدث مع 5 أشخاص في المجال','ضع خطة عمل بسيطة'],month3:['جرّب بيع منتج أو خدمة','تعلم التسويق الرقمي','احضر ورشة عمل'],month6:['طور الفكرة','ابنِ علامة تجارية','استهدف دخلاً أوليّاً'],year1:['مشروع قائم أو وظيفة إدارية','شبكة علاقات قوية','خطة توسع']},
  'default':  {week1:['ابحث عن مصادر تعليمية','حدد هدفاً واضحاً للأسبوع','تحدث مع متخصص في المجال'],month1:['أكمل كورساً أساسياً','طبّق ما تعلمته','تعرف على سوق العمل'],month3:['احصل على مهارة قابلة للقياس','ابنِ portfolio','قدّم على فرص عمل'],month6:['راجع تقدمك','وسّع شبكة علاقاتك','استهدف دخلاً أو ترقية'],year1:['حقق هدفك المهني','خطط للمرحلة التالية','شارك تجربتك']},
};

// ── Mentors ──
const MENTORS = [
  {name:'د. خالد المهدي',path:'التقنية',exp:'10 سنوات في تطوير البرمجيات',country:'السودان 🇸🇩',available:true,whatsapp:'+249912345678'},
  {name:'أ. سارة إبراهيم',path:'التجارة',exp:'مؤسسة شركة ناشئة في القاهرة',country:'مصر 🇪🇬',available:true,whatsapp:'+201098765432'},
  {name:'م. يوسف تسفاي',path:'التقنية',exp:'مهندس برمجيات في أديس أبابا',country:'إثيوبيا 🇪🇹',available:false,whatsapp:''},
  {name:'أ. فاطمة نور',path:'التصميم',exp:'مصممة UI/UX خبرة 7 سنوات',country:'السودان 🇸🇩',available:true,whatsapp:'+249922222222'},
  {name:'م. عمر حسن',path:'التعليم',exp:'محاضر جامعي ومدرب معتمد',country:'تشاد 🇹🇩',available:true,whatsapp:'+23566666666'},
];

// ── Market Data ──
const MARKET = [
  {path:'التقنية',   demand:95, avgSalary:'800-2500 دولار/شهر', topSkills:['Python','React','AI/ML'],  growth:'+35% سنوياً'},
  {path:'التجارة',   demand:78, avgSalary:'400-1500 دولار/شهر', topSkills:['تسويق رقمي','تحليل بيانات','ريادة أعمال'], growth:'+20% سنوياً'},
  {path:'التصميم',   demand:82, avgSalary:'500-2000 دولار/شهر', topSkills:['Figma','UI/UX','Branding'], growth:'+28% سنوياً'},
  {path:'التعليم',   demand:70, avgSalary:'300-800 دولار/شهر',  topSkills:['تدريس أونلاين','محتوى رقمي','LMS'], growth:'+15% سنوياً'},
  {path:'الخدمات',   demand:72, avgSalary:'400-1200 دولار/شهر', topSkills:['إدارة مشاريع','PMP','Customer Success'], growth:'+18% سنوياً'},
  {path:'الصناعة',   demand:65, avgSalary:'500-1500 دولار/شهر', topSkills:['هندسة','AutoCAD','Supply Chain'], growth:'+12% سنوياً'},
  {path:'الفنون',    demand:58, avgSalary:'300-1200 دولار/شهر', topSkills:['Content Creation','Video Editing','Photography'], growth:'+22% سنوياً'},
];

const COMMUNITY_MSGS = [
  {name:'أحمد',path:'التقنية',msg:'حصلت على أول مشروع Freelance بعد 3 أشهر! 🎉',time:'ساعتين'},
  {name:'فاطمة',path:'التصميم',msg:'أنهيت كورس Figma وبدأت أول تصميم لعميل حقيقي',time:'5 ساعات'},
  {name:'عمر',path:'التجارة',msg:'بدأت مشروع بيع أونلاين، النتائج ممتازة',time:'يوم'},
  {name:'مريم',path:'التعليم',msg:'انضممت لمنصة تعليمية وبدأت التدريس عن بعد',time:'يومان'},
  {name:'يوسف',path:'التقنية',msg:'نجحت في مقابلة عمل تقنية بعد 6 أشهر دراسة 💪',time:'3 أيام'},
];

// ════════════════════
// MAIN APP
// ════════════════════
export default function MasarakProfile() {
  const [lang, setLang] = useState<'ar'|'en'|'am'|'fr'>('ar');
  const [tab, setTab] = useState<'home'|'plan'|'resources'|'community'|'progress'|'achievements'|'mentors'|'market'>('home');
  const [result, setResult] = useState<Record<string,unknown>|null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<Set<string>>(new Set());
  const [weeklyNote, setWeeklyNote] = useState('');
  const [notes, setNotes] = useState<{text:string,date:string}[]>([]);
  const [phone, setPhone] = useState('');
  const [phoneSaved, setPhoneSaved] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const t = LANGS[lang];

  useEffect(()=>{
    const params = new URLSearchParams(window.location.search);
    const sid = params.get('session')||params.get('id')||'';
    const l = params.get('lang') as 'ar'|'en'|'am'|'fr'||'ar';
    if (LANGS[l]) setLang(l);
    setSessionId(sid);
    if (sid) fetchResult(sid);
    else { setLoading(false); setNotFound(true); }
    const sp = localStorage.getItem(`masarak_progress_${sid}`);
    if (sp) setCheckedSteps(new Set(JSON.parse(sp)));
    const sn = localStorage.getItem(`masarak_notes_${sid}`);
    if (sn) setNotes(JSON.parse(sn));
    // Mark first_view achievement
    const sa = JSON.parse(localStorage.getItem(`masarak_achievements_${sid}`)||'[]');
    if (!sa.includes('first_view')) {
      localStorage.setItem(`masarak_achievements_${sid}`, JSON.stringify([...sa,'first_view']));
    }
  },[]);

  const fetchResult = async (sid:string)=>{
    const {data} = await sb.from('masarak_results').select('*').eq('session_id',sid).single();
    if (data) setResult(data); else setNotFound(true);
    setLoading(false);
  };

  const toggleStep = (key:string)=>{
    const next = new Set(checkedSteps);
    next.has(key)?next.delete(key):next.add(key);
    setCheckedSteps(next);
    localStorage.setItem(`masarak_progress_${sessionId}`,JSON.stringify([...next]));
  };

  const addNote = ()=>{
    if (!weeklyNote.trim()) return;
    const n = [{text:weeklyNote.trim(),date:new Date().toLocaleDateString('ar-SA')},...notes];
    setNotes(n); setWeeklyNote('');
    localStorage.setItem(`masarak_notes_${sessionId}`,JSON.stringify(n));
  };

  const shareAchievement = (title:string)=>{
    const text = `🏆 حصلت على إنجاز "${title}" في منصة مسارك المهنية!\n🧭 جرّب مسارك: https://masarak2g.vercel.app`;
    if (navigator.share) navigator.share({text});
    else { navigator.clipboard.writeText(text); alert('تم نسخ النص! شاركه على واتساب أو تيليغرام'); }
  };

  const path1 = result?.recommended_path as string||'';
  const plan = PLANS[path1]||PLANS['default'];
  const resources = RESOURCES[path1]||RESOURCES['التقنية'];
  const allSteps = [...plan.week1,...plan.month1,...plan.month3,...plan.month6,...plan.year1];
  const progress = allSteps.length?Math.round((checkedSteps.size/allSteps.length)*100):0;
  const marketData = MARKET.find(m=>m.path===path1)||MARKET[0];
  const pathMentors = MENTORS.filter(m=>m.path===path1||m.path==='التقنية').slice(0,3);

  const unlockedIds = new Set(JSON.parse(typeof window!=='undefined'?localStorage.getItem(`masarak_achievements_${sessionId}`)||'[]':'[]'));
  const unlockedAchievements = ACHIEVEMENTS.filter(a=>unlockedIds.has(a.id)||a.condition(checkedSteps,progress,notes.length));
  const totalPoints = unlockedAchievements.reduce((s,a)=>s+a.points,0);

  const Card = ({children,style}:{children:React.ReactNode,style?:React.CSSProperties})=>(
    <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:'18px',boxShadow:T.shadow,...style}}>{children}</div>
  );

  const isRTL = lang==='ar';
  const dir = isRTL?'rtl':'ltr';

  const navItems = [
    {id:'home'        as const,icon:'🏠',label:t.home},
    {id:'plan'        as const,icon:'📋',label:t.plan},
    {id:'achievements'as const,icon:'🏆',label:t.achievements},
    {id:'mentors'     as const,icon:'👨‍🏫',label:t.mentors},
    {id:'market'      as const,icon:'📈',label:t.market},
    {id:'resources'   as const,icon:'📚',label:t.resources},
    {id:'community'   as const,icon:'👥',label:t.community},
    {id:'progress'    as const,icon:'📊',label:t.progress},
  ];

  if (loading) return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:16,background:T.bg}}>
      <div style={{display:'flex',gap:7}}>
        {[0,1,2].map(i=><div key={i} style={{width:12,height:12,borderRadius:'50%',background:T.primary,animation:`mb${i} 1.1s ease-in-out ${i*0.15}s infinite`}}/>)}
      </div>
      <style>{`@keyframes mb0{0%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}}@keyframes mb1{0%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}}@keyframes mb2{0%,100%{transform:translateY(0)}40%{transform:translateY(-8px)}}*{box-sizing:border-box;}textarea,input{outline:none!important;}::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:4px;}@keyframes fadein{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <span style={{color:T.muted,fontSize:14,fontWeight:600}}>{t.loading}</span>
    </div>
  );

  if (notFound) return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:16,padding:24,textAlign:'center',background:T.bg}}>
      <style>{`*{box-sizing:border-box;}`}</style>
      <div style={{fontSize:56}}>🔍</div>
      <h1 style={{color:T.text,fontSize:24,fontWeight:900}}>{t.notFound}</h1>
      <p style={{color:T.muted,fontSize:15,maxWidth:400}}>{t.notFoundDesc}</p>
      <a href="https://masarak2g.vercel.app" style={{background:T.primary,color:'#fff',borderRadius:50,padding:'14px 32px',textDecoration:'none',fontWeight:700,fontSize:15,fontFamily:'Cairo,sans-serif'}}>
        🚀 {t.startAssessment}
      </a>
    </div>
  );

  return (
    <div style={{minHeight:'100vh',background:T.bg,paddingBottom:90,direction:dir}}>
      <style>{`*{box-sizing:border-box;}textarea,input{outline:none!important;}::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:4px;}@keyframes fadein{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>

      {/* HEADER */}
      <header style={{background:T.card,borderBottom:`1px solid ${T.border}`,padding:'0 16px',height:56,display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:100,boxShadow:T.shadow}}>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <span style={{fontSize:20}}>🧭</span>
          <span style={{color:T.primary,fontWeight:900,fontSize:18}}>{t.appName}</span>
          <span style={{color:T.muted,fontSize:11,fontWeight:600}}>— {t.tagline}</span>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:6}}>
          {/* Lang switcher */}
          <select value={lang} onChange={e=>setLang(e.target.value as 'ar'|'en'|'am'|'fr')}
            style={{border:`1px solid ${T.border}`,borderRadius:10,padding:'4px 8px',fontSize:11,fontFamily:'Cairo,sans-serif',color:T.muted,background:T.bg,cursor:'pointer'}}>
            <option value="ar">🇸🇩 عربي</option>
            <option value="en">🇬🇧 English</option>
            <option value="am">🇪🇹 አማርኛ</option>
            <option value="fr">🇫🇷 Français</option>
          </select>
          <div style={{background:T.greenBg,border:`1px solid ${T.green}30`,borderRadius:20,padding:'3px 10px',fontSize:10,color:T.green,fontWeight:700}}>
            {t.progressLabel} {progress}%
          </div>
          <div style={{background:T.purpleBg,border:`1px solid ${T.purple}30`,borderRadius:20,padding:'3px 10px',fontSize:10,color:T.purple,fontWeight:700}}>
            ⭐ {totalPoints}
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <div style={{maxWidth:680,margin:'0 auto',padding:'16px',animation:'fadein 0.4s ease'}} key={tab}>

        {/* ══ HOME ══ */}
        {tab==='home'&&(
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            <Card style={{background:`linear-gradient(135deg,${T.primary},${T.primaryDark})`,border:'none',color:'#fff',textAlign:'center',padding:'28px 20px'}}>
              <div style={{fontSize:44,marginBottom:10}}>🎯</div>
              <h1 style={{fontSize:20,fontWeight:900,margin:'0 0 10px'}}>{t.yourPath}</h1>
              <div style={{display:'flex',justifyContent:'center',gap:8,flexWrap:'wrap',marginBottom:12}}>
                {path1&&<span style={{background:'rgba(255,255,255,0.22)',borderRadius:20,padding:'5px 16px',fontSize:14,fontWeight:700}}>{path1}</span>}
                {result?.recommended_path_2&&<span style={{background:'rgba(255,255,255,0.14)',borderRadius:20,padding:'5px 14px',fontSize:13,fontWeight:600}}>{result.recommended_path_2 as string}</span>}
              </div>
              <p style={{opacity:0.8,fontSize:12,margin:0}}>
                {result?.created_at?new Date(result.created_at as string).toLocaleDateString('ar-SA'):'اليوم'}
              </p>
            </Card>

            <Card>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                <span style={{color:T.text,fontWeight:800,fontSize:13}}>📊 {t.progress}</span>
                <span style={{color:T.primary,fontWeight:900,fontSize:15}}>{progress}%</span>
              </div>
              <div style={{background:T.mutedBg,borderRadius:8,height:10,overflow:'hidden'}}>
                <div style={{width:`${progress}%`,height:'100%',background:`linear-gradient(90deg,${T.primary},${T.green})`,borderRadius:8,transition:'width 0.5s'}}/>
              </div>
              <div style={{color:T.muted,fontSize:11,marginTop:6}}>{checkedSteps.size}/{allSteps.length} خطوة · ⭐ {totalPoints} نقطة</div>
            </Card>

            {/* Quick nav grid */}
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:8}}>
              {[
                {id:'plan'        as const,icon:'📋',label:t.plan,       color:T.primary},
                {id:'achievements'as const,icon:'🏆',label:t.achievements,color:T.orange},
                {id:'mentors'     as const,icon:'👨‍🏫',label:t.mentors,    color:T.purple},
                {id:'market'      as const,icon:'📈',label:t.market,      color:T.green},
                {id:'resources'   as const,icon:'📚',label:t.resources,   color:T.primaryDark},
                {id:'community'   as const,icon:'👥',label:t.community,   color:T.red},
                {id:'progress'    as const,icon:'📊',label:t.progress,    color:T.muted},
              ].map(({id,icon,label,color})=>(
                <button key={id} onClick={()=>setTab(id)} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:'12px 6px',cursor:'pointer',fontFamily:'Cairo,sans-serif',transition:'all 0.2s',display:'flex',flexDirection:'column',alignItems:'center',gap:4}}
                  onMouseEnter={e=>{(e.currentTarget as HTMLButtonElement).style.borderColor=color;(e.currentTarget as HTMLButtonElement).style.transform='translateY(-2px)';}}
                  onMouseLeave={e=>{(e.currentTarget as HTMLButtonElement).style.borderColor=T.border;(e.currentTarget as HTMLButtonElement).style.transform='none';}}
                >
                  <span style={{fontSize:20}}>{icon}</span>
                  <span style={{color:T.text,fontWeight:700,fontSize:10,textAlign:'center'}}>{label}</span>
                </button>
              ))}
              {/* WhatsApp reminder button */}
              <button onClick={()=>setTab('progress')} style={{background:`linear-gradient(135deg,#25d366,#128c7e)`,border:'none',borderRadius:14,padding:'12px 6px',cursor:'pointer',fontFamily:'Cairo,sans-serif',display:'flex',flexDirection:'column',alignItems:'center',gap:4}}>
                <span style={{fontSize:20}}>📱</span>
                <span style={{color:'#fff',fontWeight:700,fontSize:10,textAlign:'center'}}>واتساب</span>
              </button>
            </div>

            {/* B2B Banner */}
            <Card style={{background:`linear-gradient(135deg,${T.purpleBg},#fdf4ff)`,border:`1px solid ${T.purple}25`,textAlign:'center',padding:'18px'}}>
              <div style={{fontSize:28,marginBottom:6}}>🏛️</div>
              <h3 style={{color:T.purple,fontWeight:900,fontSize:14,margin:'0 0 6px'}}>{t.forOrgs}</h3>
              <p style={{color:T.muted,fontSize:12,margin:'0 0 12px',lineHeight:1.6}}>{t.orgsDesc}</p>
              <a href="mailto:masarak@example.com?subject=مسارك للمؤسسات" style={{background:T.purple,color:'#fff',borderRadius:50,padding:'8px 20px',textDecoration:'none',fontSize:12,fontWeight:700,fontFamily:'Cairo,sans-serif'}}>
                ✉️ {t.contactUs}
              </a>
            </Card>
          </div>
        )}

        {/* ══ ACTION PLAN ══ */}
        {tab==='plan'&&(
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            <h2 style={{color:T.text,fontSize:18,fontWeight:900,margin:0}}>📋 {t.plan}</h2>
            {([
              {label:'🚀 الأسبوع الأول',steps:plan.week1,color:T.red},
              {label:'📅 الشهر الأول',steps:plan.month1,color:T.orange},
              {label:'🎯 3 أشهر',steps:plan.month3,color:T.primary},
              {label:'💪 6 أشهر',steps:plan.month6,color:T.green},
              {label:'🏆 سنة كاملة',steps:plan.year1,color:T.primaryDark},
            ]).map(({label,steps,color})=>(
              <Card key={label} style={{borderRight:`4px solid ${color}`}}>
                <h3 style={{color,fontWeight:900,fontSize:13,marginBottom:10}}>{label}</h3>
                {steps.map((step,i)=>{
                  const key=`${label}-${i}`;
                  const done=checkedSteps.has(key);
                  return (
                    <div key={key} onClick={()=>toggleStep(key)} style={{display:'flex',alignItems:'flex-start',gap:10,padding:'9px 0',borderBottom:`1px solid ${T.border}`,cursor:'pointer'}}>
                      <div style={{width:20,height:20,borderRadius:6,border:`2px solid ${done?color:T.border}`,background:done?color:'transparent',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,transition:'all 0.2s',marginTop:1}}>
                        {done&&<span style={{color:'#fff',fontSize:11,fontWeight:900}}>✓</span>}
                      </div>
                      <span style={{color:done?T.muted:T.text,fontSize:13,lineHeight:1.6,textDecoration:done?'line-through':'none'}}>{step}</span>
                    </div>
                  );
                })}
              </Card>
            ))}
          </div>
        )}

        {/* ══ ACHIEVEMENTS ══ */}
        {tab==='achievements'&&(
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <h2 style={{color:T.text,fontSize:18,fontWeight:900,margin:0}}>🏆 {t.achievements}</h2>
              <div style={{background:T.purpleBg,border:`1px solid ${T.purple}30`,borderRadius:20,padding:'4px 14px',color:T.purple,fontSize:13,fontWeight:900}}>⭐ {totalPoints} نقطة</div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
              {ACHIEVEMENTS.map(a=>{
                const done = unlockedAchievements.some(u=>u.id===a.id);
                return (
                  <Card key={a.id} style={{textAlign:'center',opacity:done?1:0.5,border:done?`2px solid ${T.orange}40`:`1px solid ${T.border}`,background:done?T.orangeBg:T.card,transition:'all 0.3s'}}>
                    <div style={{fontSize:32,marginBottom:6,filter:done?'none':'grayscale(1)'}}>{a.icon}</div>
                    <div style={{color:done?T.text:T.muted,fontWeight:800,fontSize:13,marginBottom:4}}>{a.title}</div>
                    <div style={{color:T.muted,fontSize:10,lineHeight:1.5,marginBottom:8}}>{a.desc}</div>
                    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                      <span style={{color:done?T.orange:T.muted,fontSize:11,fontWeight:700}}>⭐ {a.points}</span>
                      {done?(
                        <button onClick={()=>shareAchievement(a.title)} style={{background:T.orange,border:'none',borderRadius:20,padding:'3px 10px',color:'#fff',fontSize:10,fontWeight:700,cursor:'pointer',fontFamily:'Cairo,sans-serif'}}>
                          مشاركة 🔗
                        </button>
                      ):(
                        <span style={{color:T.muted,fontSize:10}}>🔒 {t.locked}</span>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* ══ MENTORS ══ */}
        {tab==='mentors'&&(
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            <h2 style={{color:T.text,fontSize:18,fontWeight:900,margin:0}}>👨‍🏫 {t.mentors}</h2>
            <Card style={{background:`linear-gradient(135deg,${T.purpleBg},#fdf4ff)`,border:`1px solid ${T.purple}25`,textAlign:'center',padding:'18px'}}>
              <p style={{color:T.muted,fontSize:13,margin:'0 0 10px',lineHeight:1.7}}>
                تواصل مع متخصصين ناجحين في مسارك للحصول على توجيه مباشر. جلسة 30 دقيقة مجانية.
              </p>
            </Card>
            {pathMentors.map((m,i)=>(
              <Card key={i}>
                <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:10}}>
                  <div style={{width:48,height:48,borderRadius:'50%',background:`hsl(${i*80},60%,85%)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0,fontWeight:900,color:T.text}}>
                    {m.name[0]}
                  </div>
                  <div style={{flex:1}}>
                    <div style={{color:T.text,fontWeight:800,fontSize:14}}>{m.name}</div>
                    <div style={{color:T.muted,fontSize:12}}>{m.country} · {m.path}</div>
                    <div style={{color:T.muted,fontSize:11,marginTop:2}}>{m.exp}</div>
                  </div>
                  <div style={{background:m.available?T.greenBg:T.redBg,border:`1px solid ${m.available?T.green:T.red}30`,borderRadius:20,padding:'3px 10px',fontSize:10,color:m.available?T.green:T.red,fontWeight:700,flexShrink:0}}>
                    {m.available?'متاح':'مشغول'}
                  </div>
                </div>
                {m.available&&m.whatsapp&&(
                  <a href={`https://wa.me/${m.whatsapp.replace(/\+/,'').replace(/\s/,'')}?text=مرحباً، وجدت ملفك على منصة مسارك وأريد الاستفادة من خبرتك في مجال ${m.path}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{display:'inline-flex',alignItems:'center',gap:6,background:'#25d366',borderRadius:50,padding:'8px 16px',color:'#fff',textDecoration:'none',fontSize:12,fontWeight:700,fontFamily:'Cairo,sans-serif'}}>
                    📱 تواصل على واتساب
                  </a>
                )}
              </Card>
            ))}
            <Card style={{textAlign:'center',border:`1px solid ${T.purple}25`,background:T.purpleBg,padding:'18px'}}>
              <p style={{color:T.muted,fontSize:13,margin:'0 0 12px'}}>هل أنت متخصص ناجح وتريد الانضمام كمرشد؟</p>
              <a href="mailto:masarak@example.com?subject=أريد الانضمام كمرشد في مسارك" style={{background:T.purple,color:'#fff',borderRadius:50,padding:'9px 20px',textDecoration:'none',fontSize:13,fontWeight:700,fontFamily:'Cairo,sans-serif'}}>
                انضم كمرشد ←
              </a>
            </Card>
          </div>
        )}

        {/* ══ JOB MARKET ══ */}
        {tab==='market'&&(
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            <h2 style={{color:T.text,fontSize:18,fontWeight:900,margin:0}}>📈 {t.market}</h2>
            {/* Your path highlight */}
            {marketData&&(
              <Card style={{border:`2px solid ${T.primary}30`,background:T.primaryBg}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:12}}>
                  <h3 style={{color:T.primary,fontWeight:900,fontSize:15,margin:0}}>🎯 مسارك: {path1}</h3>
                  <span style={{background:T.green,color:'#fff',borderRadius:20,padding:'3px 12px',fontSize:12,fontWeight:700}}>{marketData.growth}</span>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:12}}>
                  <div style={{background:T.card,borderRadius:12,padding:'12px',textAlign:'center'}}>
                    <div style={{color:T.primary,fontSize:22,fontWeight:900,marginBottom:2}}>{marketData.demand}%</div>
                    <div style={{color:T.muted,fontSize:11}}>الطلب في السوق</div>
                  </div>
                  <div style={{background:T.card,borderRadius:12,padding:'12px',textAlign:'center'}}>
                    <div style={{color:T.green,fontSize:14,fontWeight:900,marginBottom:2}}>{marketData.avgSalary}</div>
                    <div style={{color:T.muted,fontSize:11}}>متوسط الراتب</div>
                  </div>
                </div>
                <div>
                  <div style={{color:T.text,fontSize:12,fontWeight:700,marginBottom:6}}>أكثر المهارات طلباً:</div>
                  <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                    {marketData.topSkills.map(s=>(
                      <span key={s} style={{background:T.card,border:`1px solid ${T.primary}25`,borderRadius:20,padding:'3px 10px',fontSize:11,color:T.primary,fontWeight:600}}>{s}</span>
                    ))}
                  </div>
                </div>
              </Card>
            )}
            {/* All paths */}
            <h3 style={{color:T.text,fontSize:14,fontWeight:800,margin:'4px 0 0'}}>مقارنة جميع المسارات</h3>
            {MARKET.map((m,i)=>(
              <Card key={i} style={{border:m.path===path1?`2px solid ${T.primary}30`:`1px solid ${T.border}`}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                  <span style={{color:T.text,fontWeight:700,fontSize:13}}>{m.path}</span>
                  <div style={{display:'flex',gap:6,alignItems:'center'}}>
                    <span style={{color:T.green,fontSize:11,fontWeight:700}}>{m.growth}</span>
                    {m.path===path1&&<span style={{background:T.primary,color:'#fff',borderRadius:20,padding:'2px 8px',fontSize:9,fontWeight:700}}>مسارك</span>}
                  </div>
                </div>
                <div style={{background:T.mutedBg,borderRadius:6,height:7,overflow:'hidden',marginBottom:6}}>
                  <div style={{width:`${m.demand}%`,height:'100%',background:m.path===path1?T.primary:T.muted,borderRadius:6,opacity:m.path===path1?1:0.5}}/>
                </div>
                <div style={{display:'flex',justifyContent:'space-between'}}>
                  <span style={{color:T.muted,fontSize:10}}>{m.demand}% طلب</span>
                  <span style={{color:T.green,fontSize:10,fontWeight:600}}>{m.avgSalary}</span>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* ══ RESOURCES ══ */}
        {tab==='resources'&&(
          <div style={{display:'flex',flexDirection:'column',gap:12}}>
            <h2 style={{color:T.text,fontSize:18,fontWeight:900,margin:0}}>📚 {t.resources} — {path1}</h2>
            {resources.map((r,i)=>(
              <Card key={i} style={{display:'flex',alignItems:'center',gap:12}}>
                <div style={{width:44,height:44,borderRadius:13,background:T.primaryBg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>{r.icon}</div>
                <div style={{flex:1}}>
                  <div style={{color:T.text,fontWeight:800,fontSize:13,marginBottom:2}}>{r.title}</div>
                  <div style={{color:T.muted,fontSize:11,marginBottom:7}}>{r.type}</div>
                  <a href={r.url} target="_blank" rel="noopener noreferrer" style={{background:T.primaryBg,border:`1px solid ${T.primary}25`,borderRadius:10,padding:'4px 12px',color:T.primary,fontSize:11,fontWeight:700,textDecoration:'none',fontFamily:'Cairo,sans-serif'}}>
                    {t.visit} ↗
                  </a>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* ══ COMMUNITY ══ */}
        {tab==='community'&&(
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            <h2 style={{color:T.text,fontSize:18,fontWeight:900,margin:0}}>👥 {t.community}</h2>
            <Card style={{background:`linear-gradient(135deg,${T.primaryBg},${T.greenBg})`,border:`1px solid ${T.primary}20`,textAlign:'center',padding:'20px'}}>
              <div style={{fontSize:32,marginBottom:8}}>🌍</div>
              <div style={{color:T.text,fontWeight:800,fontSize:14,marginBottom:6}}>مجتمع مسارك العربي</div>
              <div style={{color:T.muted,fontSize:12,marginBottom:14,lineHeight:1.7}}>انضم لمجموعة تيليغرام للتواصل مع أشخاص في نفس مسارك من السودان ومصر وإثيوبيا وتشاد</div>
              <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap'}}>
                <a href="https://t.me/masarak_community" target="_blank" rel="noopener noreferrer" style={{background:T.primary,color:'#fff',borderRadius:50,padding:'9px 20px',textDecoration:'none',fontSize:12,fontWeight:700,fontFamily:'Cairo,sans-serif'}}>
                  📣 تيليغرام
                </a>
                <a href="https://wa.me/+1234567890?text=أريد الانضمام لمجتمع مسارك" target="_blank" rel="noopener noreferrer" style={{background:'#25d366',color:'#fff',borderRadius:50,padding:'9px 20px',textDecoration:'none',fontSize:12,fontWeight:700,fontFamily:'Cairo,sans-serif'}}>
                  💬 واتساب
                </a>
              </div>
            </Card>
            <h3 style={{color:T.text,fontSize:14,fontWeight:800,margin:'4px 0 0'}}>💬 آخر القصص</h3>
            {COMMUNITY_MSGS.map((m,i)=>(
              <Card key={i}>
                <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}>
                  <div style={{width:34,height:34,borderRadius:'50%',background:`hsl(${i*60},60%,85%)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,flexShrink:0,fontWeight:900}}>{m.name[0]}</div>
                  <div>
                    <div style={{color:T.text,fontWeight:700,fontSize:13}}>{m.name}</div>
                    <div style={{color:T.muted,fontSize:10}}>{m.path} · منذ {m.time}</div>
                  </div>
                </div>
                <p style={{color:T.text,fontSize:13,lineHeight:1.6,margin:0}}>{m.msg}</p>
              </Card>
            ))}
          </div>
        )}

        {/* ══ PROGRESS + WHATSAPP ══ */}
        {tab==='progress'&&(
          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            <h2 style={{color:T.text,fontSize:18,fontWeight:900,margin:0}}>📊 {t.progress}</h2>

            {/* Progress */}
            <Card style={{textAlign:'center',background:`linear-gradient(135deg,${T.primaryBg},${T.greenBg})`}}>
              <div style={{fontSize:44,fontWeight:900,color:T.primary,marginBottom:4}}>{progress}%</div>
              <div style={{color:T.text,fontWeight:700,fontSize:13,marginBottom:10}}>من خطة العمل مكتملة</div>
              <div style={{background:'rgba(255,255,255,0.7)',borderRadius:8,height:12,overflow:'hidden',margin:'0 20px'}}>
                <div style={{width:`${progress}%`,height:'100%',background:`linear-gradient(90deg,${T.primary},${T.green})`,borderRadius:8,transition:'width 0.5s'}}/>
              </div>
              <div style={{color:T.muted,fontSize:11,marginTop:8}}>{checkedSteps.size}/{allSteps.length} خطوة · ⭐ {totalPoints} نقطة</div>
            </Card>

            {/* WhatsApp reminders */}
            <Card style={{border:`1px solid #25d36640`,background:'#f0fdf4'}}>
              <h3 style={{color:'#16a34a',fontWeight:900,fontSize:14,marginBottom:8}}>📱 تذكيرات واتساب الأسبوعية</h3>
              <p style={{color:T.muted,fontSize:12,lineHeight:1.7,marginBottom:12}}>
                سنرسل لك تذكيراً أسبوعياً على واتساب بالخطوة التالية في مسارك، حتى تبقى على المسار.
              </p>
              {!phoneSaved?(
                <>
                  <input value={phone} onChange={e=>setPhone(e.target.value)}
                    placeholder="+249912345678"
                    style={{width:'100%',border:`1.5px solid ${T.border}`,borderRadius:12,padding:'10px 14px',fontSize:13,fontFamily:'Cairo,sans-serif',color:T.text,background:T.bg,marginBottom:10,boxSizing:'border-box',direction:'ltr',textAlign:'left'}}
                    onFocus={e=>e.target.style.borderColor='#25d366'}
                    onBlur={e=>e.target.style.borderColor=T.border}
                  />
                  <button onClick={()=>{if(phone.trim()){setPhoneSaved(true);localStorage.setItem(`masarak_phone_${sessionId}`,phone);}}}
                    disabled={!phone.trim()} style={{background:'#25d366',border:'none',borderRadius:50,padding:'10px 24px',color:'#fff',fontSize:13,fontWeight:700,cursor:phone.trim()?'pointer':'not-allowed',fontFamily:'Cairo,sans-serif',opacity:phone.trim()?1:0.5}}>
                    📱 {t.subscribe}
                  </button>
                </>
              ):(
                <div style={{background:'#dcfce7',border:'1px solid #86efac',borderRadius:12,padding:'12px',textAlign:'center'}}>
                  <div style={{fontSize:24,marginBottom:4}}>✅</div>
                  <div style={{color:'#16a34a',fontWeight:700,fontSize:13}}>تم التسجيل! سنتواصل معك على {phone}</div>
                </div>
              )}
            </Card>

            {/* Weekly note */}
            <Card>
              <h3 style={{color:T.text,fontWeight:900,fontSize:14,marginBottom:10}}>📝 {t.weeklyUpdate}</h3>
              <textarea value={weeklyNote} onChange={e=>setWeeklyNote(e.target.value)}
                placeholder={t.updatePlaceholder} rows={3}
                style={{width:'100%',border:`1.5px solid ${T.border}`,borderRadius:12,padding:'11px 14px',fontSize:13,fontFamily:'Cairo,sans-serif',color:T.text,background:T.bg,resize:'none',direction:'rtl',lineHeight:1.6,boxSizing:'border-box',transition:'border-color 0.2s'}}
                onFocus={e=>e.target.style.borderColor=T.primary}
                onBlur={e=>e.target.style.borderColor=T.border}
              />
              <button onClick={addNote} disabled={!weeklyNote.trim()} style={{marginTop:10,background:T.primary,border:'none',borderRadius:50,padding:'9px 22px',color:'#fff',fontSize:13,fontWeight:700,cursor:weeklyNote.trim()?'pointer':'not-allowed',fontFamily:'Cairo,sans-serif',opacity:weeklyNote.trim()?1:0.5}}>
                {t.saveUpdate} ✓
              </button>
            </Card>

            {notes.length>0&&(
              <Card>
                <h3 style={{color:T.text,fontWeight:900,fontSize:14,marginBottom:10}}>📅 سجل تحديثاتك</h3>
                {notes.map((n,i)=>(
                  <div key={i} style={{borderBottom:i<notes.length-1?`1px solid ${T.border}`:'none',padding:'10px 0'}}>
                    <div style={{color:T.muted,fontSize:10,marginBottom:3}}>{n.date}</div>
                    <p style={{color:T.text,fontSize:13,lineHeight:1.6,margin:0}}>{n.text}</p>
                  </div>
                ))}
              </Card>
            )}

            <Card style={{background:T.orangeBg,border:`1px solid ${T.orange}30`,textAlign:'center',padding:'16px'}}>
              <p style={{color:T.text,fontSize:13,fontWeight:700,lineHeight:1.7,margin:0}}>
                💡 "النجاح ليس نهاية الطريق، بل مجموع الخطوات الصغيرة التي اتخذتها كل يوم"
              </p>
            </Card>
          </div>
        )}
      </div>

      {/* BOTTOM NAV */}
      <nav style={{position:'fixed',bottom:0,left:0,right:0,background:T.card,borderTop:`1px solid ${T.border}`,display:'flex',justifyContent:'space-around',padding:'6px 0',zIndex:100,boxShadow:'0 -2px 10px rgba(0,0,0,0.06)',overflowX:'auto'}}>
        {navItems.map(({id,icon,label})=>(
          <button key={id} onClick={()=>setTab(id)} style={{background:'none',border:'none',cursor:'pointer',display:'flex',flexDirection:'column',alignItems:'center',gap:2,padding:'3px 8px',fontFamily:'Cairo,sans-serif',minWidth:50,flexShrink:0}}>
            <span style={{fontSize:18}}>{icon}</span>
            <span style={{fontSize:9,fontWeight:700,color:tab===id?T.primary:T.muted,whiteSpace:'nowrap'}}>{label}</span>
            {tab===id&&<div style={{width:3,height:3,borderRadius:'50%',background:T.primary}}/>}
          </button>
        ))}
      </nav>
    </div>
  );
}
