'use client';
import { useState } from 'react';

const T = {
  bg:'#f8fafc', card:'#fff', border:'#e2e8f0',
  primary:'#3b82f6', text:'#0f172a', muted:'#64748b', mutedBg:'#f1f5f9',
  green:'#10b981', red:'#ef4444',
  shadow:'0 1px 3px rgba(0,0,0,0.08)',
  shadowLg:'0 10px 25px rgba(0,0,0,0.1)',
};

type Stats = {
  total_sessions:number; today_sessions:number;
  avg_questions:number; avg_duration_minutes:number;
  by_country:Record<string,number>; by_path:Record<string,number>;
};

export default function AdminPage(){
  const [key,setKey]=useState('');
  const [authed,setAuthed]=useState(false);
  const [stats,setStats]=useState<Stats|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');

  const login=async()=>{
    if(!key.trim())return;
    setLoading(true);setError('');
    try{
      const res=await fetch(`/api/stats?key=${encodeURIComponent(key.trim())}`);
      if(!res.ok){setError('المفتاح غير صحيح');setLoading(false);return;}
      setStats(await res.json());setAuthed(true);
    }catch{setError('خطأ في الاتصال');}
    setLoading(false);
  };

  const dl=(format:string)=>window.open(`/api/export?key=${encodeURIComponent(key)}&format=${format}`,'_blank');

  if(!authed)return(
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:T.bg,fontFamily:'Cairo,sans-serif'}}>
      <style>{`*{box-sizing:border-box;}`}</style>
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:24,padding:'44px 36px',width:380,boxShadow:T.shadowLg,textAlign:'center',direction:'rtl'}}>
        <div style={{fontSize:48,marginBottom:16}}>🧭</div>
        <h1 style={{color:T.text,fontSize:22,fontWeight:900,marginBottom:6}}>لوحة تحكم مسارك</h1>
        <p style={{color:T.muted,fontSize:13,marginBottom:24}}>أدخل مفتاح الوصول</p>
        <input value={key} onChange={e=>setKey(e.target.value)} onKeyDown={e=>e.key==='Enter'&&login()}
          type="password" placeholder="masarak2026"
          style={{width:'100%',border:`1.5px solid ${T.border}`,borderRadius:12,padding:'12px 16px',fontSize:14,fontFamily:'Cairo,sans-serif',color:T.text,background:T.bg,marginBottom:error?8:14,boxSizing:'border-box',direction:'ltr'}}
        />
        {error&&<p style={{color:T.red,fontSize:13,marginBottom:12}}>{error}</p>}
        <button onClick={login} disabled={!key.trim()||loading} style={{width:'100%',background:T.primary,border:'none',borderRadius:50,padding:'13px',color:'#fff',fontSize:15,fontWeight:700,cursor:'pointer',fontFamily:'Cairo,sans-serif',opacity:key.trim()&&!loading?1:0.6}}>
          {loading?'⏳ جارٍ الدخول...':'دخول ←'}
        </button>
        <p style={{color:T.muted,fontSize:11,marginTop:16}}>المفتاح: <code>masarak2026</code></p>
      </div>
    </div>
  );

  const total=stats?.total_sessions||0;
  const byCountry=stats?.by_country||{};
  const byPath=stats?.by_path||{};

  return(
    <div style={{minHeight:'100vh',background:T.bg,padding:'24px 16px',fontFamily:'Cairo,sans-serif',direction:'rtl'}}>
      <style>{`*{box-sizing:border-box;}`}</style>
      <div style={{maxWidth:900,margin:'0 auto'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:24,flexWrap:'wrap',gap:12}}>
          <div>
            <h1 style={{color:T.text,fontSize:24,fontWeight:900,margin:0}}>🧭 لوحة تحكم مسارك</h1>
            <p style={{color:T.muted,fontSize:12,margin:'4px 0 0'}}>بيانات حية من Supabase</p>
          </div>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            <button onClick={()=>dl('csv')} style={{background:T.green,border:'none',borderRadius:12,padding:'9px 16px',color:'#fff',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:'Cairo,sans-serif'}}>⬇️ CSV</button>
            <button onClick={()=>dl('json')} style={{background:T.primary,border:'none',borderRadius:12,padding:'9px 16px',color:'#fff',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:'Cairo,sans-serif'}}>⬇️ JSON</button>
            <a href="/" style={{background:'transparent',border:`1px solid ${T.border}`,borderRadius:12,padding:'9px 16px',color:T.muted,fontSize:13,textDecoration:'none',fontFamily:'Cairo,sans-serif'}}>← الرئيسية</a>
          </div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))',gap:14,marginBottom:20}}>
          {([['إجمالي الجلسات',total,T.primary],['جلسات اليوم',stats?.today_sessions||0,T.green],['متوسط الأسئلة',stats?.avg_questions||0,T.text],['متوسط المدة (دقيقة)',stats?.avg_duration_minutes||0,T.muted]] as [string,number,string][]).map(([label,val,color])=>(
            <div key={label} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:'18px 20px',boxShadow:T.shadow}}>
              <div style={{color:T.muted,fontSize:11,fontWeight:600,marginBottom:6}}>{label}</div>
              <div style={{color,fontSize:28,fontWeight:900}}>{val}</div>
            </div>
          ))}
        </div>

        {total===0?(
          <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:'40px',textAlign:'center',boxShadow:T.shadow}}>
            <div style={{fontSize:40,marginBottom:12}}>📭</div>
            <h3 style={{color:T.text,fontWeight:800,marginBottom:8}}>لا توجد بيانات بعد</h3>
            <p style={{color:T.muted,fontSize:14}}>ستظهر هنا بيانات المستخدمين بعد إتمام أول تقييم.</p>
            <a href="/assessment" style={{display:'inline-block',marginTop:16,background:T.primary,color:'#fff',borderRadius:50,padding:'10px 24px',textDecoration:'none',fontWeight:700,fontSize:14,fontFamily:'Cairo,sans-serif'}}>← جرّب التقييم</a>
          </div>
        ):(
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
            {[{title:'🌍 توزيع البلدان',data:byCountry,color:T.primary},{title:'🎯 توزيع المسارات',data:byPath,color:T.green}].map(({title,data,color})=>(
              <div key={title} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:16,padding:'20px',boxShadow:T.shadow}}>
                <h3 style={{color:T.text,fontWeight:900,fontSize:14,marginBottom:14}}>{title}</h3>
                {Object.entries(data).sort((a,b)=>b[1]-a[1]).map(([k,n])=>(
                  <div key={k} style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
                    <span style={{color:T.text,fontSize:12,fontWeight:600}}>{k}</span>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <div style={{width:70,height:5,borderRadius:3,background:T.mutedBg}}>
                        <div style={{width:`${(n/total)*100}%`,height:'100%',background:color,borderRadius:3}}/>
                      </div>
                      <span style={{color:T.muted,fontSize:11,fontWeight:700,minWidth:16}}>{n}</span>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
