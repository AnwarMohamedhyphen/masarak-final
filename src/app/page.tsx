'use client';
import { useState, useEffect } from 'react';

const T = {
  bg:'#f8fafc', card:'#fff', border:'#e2e8f0',
  primary:'#3b82f6', primaryBg:'#eff6ff', primaryDark:'#1d4ed8',
  text:'#0f172a', muted:'#64748b', mutedBg:'#f1f5f9',
  green:'#10b981', orange:'#f59e0b',
  shadow:'0 1px 3px rgba(0,0,0,0.08)',
  shadowLg:'0 10px 30px rgba(0,0,0,0.1)',
};

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href:'/assessment', label:'ابدأ التقييم', icon:'🚀', primary:true },
    { href:'/refugee',    label:'للنازحين',     icon:'🏕️', primary:false },
    { href:'/profile',    label:'ملفي الشخصي',  icon:'👤', primary:false },
    { href:'/admin',      label:'لوحة التحكم',  icon:'⚙️', primary:false },
  ];

  return (
    <div style={{ minHeight:'100vh', background:T.bg, fontFamily:'Cairo,sans-serif', color:T.text, direction:'rtl' }}>
      <style>{`
        * { box-sizing:border-box; }
        @keyframes msfloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
        @keyframes msfadein { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes msdropdown { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* Header */}
      <header style={{ background:T.card, borderBottom:`1px solid ${T.border}`, height:64, position:'sticky', top:0, zIndex:100, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', boxShadow:T.shadow }}>
        <span style={{ color:T.primary, fontWeight:900, fontSize:22 }}>🧭 مسارك</span>
        <div style={{ position:'relative' }}>
          <button onClick={()=>setMenuOpen(o=>!o)} style={{ background:menuOpen?T.primaryBg:'transparent', border:`1px solid ${menuOpen?T.primary:T.border}`, borderRadius:12, padding:'8px 16px', color:menuOpen?T.primary:T.muted, fontFamily:'Cairo,sans-serif', fontWeight:600, fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>
            القائمة <span style={{ fontSize:10, transform:menuOpen?'rotate(180deg)':'none', transition:'transform 0.2s' }}>▼</span>
          </button>
          {menuOpen && (
            <div style={{ position:'absolute', top:'calc(100% + 8px)', left:0, background:T.card, border:`1px solid ${T.border}`, borderRadius:16, boxShadow:T.shadowLg, minWidth:200, overflow:'hidden', animation:'msdropdown 0.18s ease', zIndex:200 }}>
              {navItems.map((item,i)=>(
                <a key={item.href} href={item.href} style={{ display:'flex', alignItems:'center', gap:10, padding:'13px 18px', color:item.primary?T.primary:T.text, textDecoration:'none', fontWeight:600, fontSize:14, borderBottom:i<navItems.length-1?`1px solid ${T.border}`:'none', background:'transparent', transition:'background 0.12s' }}
                  onMouseEnter={e=>(e.currentTarget as HTMLAnchorElement).style.background=T.mutedBg}
                  onMouseLeave={e=>(e.currentTarget as HTMLAnchorElement).style.background='transparent'}
                >
                  <span style={{ fontSize:18 }}>{item.icon}</span>{item.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'60px 24px 40px', textAlign:'center', animation:'msfadein 0.7s ease' }}>
        <img src="https://cdn-icons-png.flaticon.com/512/854/854894.png" alt="" style={{ width:80, height:80, marginBottom:24, animation:'msfloat 4s ease-in-out infinite' }}/>
        <h1 style={{ fontSize:'clamp(28px,5vw,48px)', fontWeight:900, lineHeight:1.3, marginBottom:12 }}>
          🌟 منصّة <span style={{ color:T.primary }}>مسارك</span>
        </h1>
        <p style={{ color:T.muted, fontSize:'clamp(15px,2.5vw,20px)', fontStyle:'italic', marginBottom:40 }}>
          🌱 "اختر طريقك... وابدأ بخطوة اليوم قبل الغد"
        </p>

        {/* Main cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:18, maxWidth:900, width:'100%', marginBottom:40 }}>
          {[
            { href:'/assessment', icon:'🤖', title:'روبوت التوجيه المهني', desc:'محادثة ذكية تحلل شخصيتك وترشح لك مسارك المهني مع خطة عمل كاملة', color:T.primary, bg:T.primaryBg },
            { href:'/profile',   icon:'📊', title:'ملفك المهني الشخصي',  desc:'تابع تقدمك، خطة عملك، المرشدين، سوق العمل، والإنجازات', color:T.green, bg:'#ecfdf5' },
            { href:'/refugee',   icon:'🏕️', title:'مسارك للنازحين',      desc:'نسخة مخصصة تعمل بدون إنترنت — 4 لغات، توصيات واقعية فورية', color:T.orange, bg:'#fffbeb' },
          ].map((card,i)=>(
            <a key={i} href={card.href} style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:20, padding:'28px 22px', textDecoration:'none', color:T.text, transition:'all 0.2s', display:'flex', flexDirection:'column', alignItems:'flex-start', textAlign:'right' }}
              onMouseEnter={e=>{ (e.currentTarget as HTMLAnchorElement).style.transform='translateY(-4px)'; (e.currentTarget as HTMLAnchorElement).style.boxShadow=T.shadowLg; (e.currentTarget as HTMLAnchorElement).style.borderColor=card.color+'60'; }}
              onMouseLeave={e=>{ (e.currentTarget as HTMLAnchorElement).style.transform='none'; (e.currentTarget as HTMLAnchorElement).style.boxShadow='none'; (e.currentTarget as HTMLAnchorElement).style.borderColor=T.border; }}
            >
              <div style={{ width:56, height:56, borderRadius:16, background:card.bg, border:`1px solid ${card.color}20`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, marginBottom:16 }}>{card.icon}</div>
              <h3 style={{ color:T.text, fontWeight:900, fontSize:17, marginBottom:8 }}>{card.title}</h3>
              <p style={{ color:T.muted, fontSize:13, lineHeight:1.7, marginBottom:16, flex:1 }}>{card.desc}</p>
              <span style={{ background:card.bg, color:card.color, borderRadius:50, padding:'7px 18px', fontSize:12, fontWeight:700 }}>ابدأ الآن ←</span>
            </a>
          ))}
        </div>

        {/* Stats */}
        <div style={{ display:'flex', gap:40, flexWrap:'wrap', justifyContent:'center', marginBottom:40 }}>
          {[['+10','أسئلة ذكية'],['1-2','مسار مخصص'],['4','لغات'],['100%','مجاني']].map(([n,l],i)=>(
            <div key={i} style={{ textAlign:'center' }}>
              <div style={{ color:T.primary, fontSize:26, fontWeight:900, marginBottom:4 }}>{n}</div>
              <div style={{ color:T.muted, fontSize:12, fontWeight:600 }}>{l}</div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <p style={{ color:T.muted, fontSize:12 }}>© {new Date().getFullYear()} أنور جعفر — جميع الحقوق محفوظة</p>
      </div>
    </div>
  );
}
