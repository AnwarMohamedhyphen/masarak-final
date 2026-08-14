'use client';
import { useState, useEffect, useRef, useCallback } from 'react';

const T = {
  bg:'#f8fafc', card:'#fff', border:'#e2e8f0',
  primary:'#3b82f6', primaryDark:'#1d4ed8', primaryBg:'#eff6ff',
  text:'#0f172a', muted:'#64748b', mutedBg:'#f1f5f9',
  green:'#10b981', greenBg:'#ecfdf5',
  shadow:'0 1px 3px rgba(0,0,0,0.08)',
  shadowMd:'0 4px 6px rgba(0,0,0,0.07)',
  shadowLg:'0 10px 25px rgba(0,0,0,0.1)',
};

type Msg = {role:'user'|'assistant', content:string};

function parseMessage(text:string){
  if(/نهاية:\s*\[true\]/i.test(text))return{clean:text.replace(/نهاية:\s*\[true\]/i,'').trim(),options:[],isFinal:true};
  const match=text.match(/خياراتك:\s*\[([^\]]*)\]/s);
  if(!match)return{clean:text.trim(),options:[],isFinal:false};
  const options=match[1].trim()===''?[]:match[1].split('|').map(s=>s.trim()).filter(Boolean);
  return{clean:text.replace(/خياراتك:\s*\[([^\]]*)\]/s,'').trim(),options,isFinal:false};
}

async function callChat(messages:Msg[], onChunk:(t:string)=>void, onDone:(t:string)=>void, onError:(e:string)=>void){
  try{
    const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages})});
    if(!res.ok){const d=await res.json().catch(()=>({}));onError((d as Record<string,string>).error||'خطأ');return;}
    const reader=res.body!.getReader();
    const decoder=new TextDecoder();
    let full='';
    while(true){
      const{done,value}=await reader.read();
      if(done)break;
      const lines=decoder.decode(value).split('\n').filter(l=>l.startsWith('data:'));
      for(const line of lines){
        const data=line.replace('data:','').trim();
        if(data==='[DONE]')continue;
        try{const delta=JSON.parse(data)?.delta?.text||'';if(delta){full+=delta;onChunk(full);}}catch{}
      }
    }
    onDone(full);
  }catch(e){onError((e as Error).message||'خطأ في الاتصال');}
}

function extractInfo(history:Msg[]){
  const text=history.map(m=>m.content).join(' ');
  const find=(arr:string[])=>arr.find(a=>text.includes(a))||'غير محدد';
  return{
    country:find(['السودان','مصر','إثيوبيا','إريتريا','تشاد']),
    age_range:find(['أقل من 18','18-24','25-34','35-44','45+']),
    education:find(['ثانوي أو أقل','طالب جامعي','خريج جامعي','دراسات عليا']),
    marital_status:find(['أعزب','متزوج وأعول أسرة','متزوج']),
    financial_status:find(['مستقر ومريح','مقبول ويكفي','محدود وأبحث عن تحسين']),
  };
}

function extractPaths(report:string){
  const paths=['التقنية','التجارة','التصميم','التعليم','الخدمات','الصناعة','الفنون'];
  const found=paths.filter(p=>report.includes(p));
  return{recommended_path:found[0]||'غير محدد',recommended_path_2:found[1]||null};
}

async function saveResult(report:string,history:Msg[],startTime:number){
  try{
    const info=extractInfo(history);
    const paths=extractPaths(report);
    await fetch('/api/save',{
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer masarak2026'},
      body:JSON.stringify({
        session_id:crypto.randomUUID(),
        ...info,...paths,
        confidence_level:paths.recommended_path_2?'medium':'high',
        full_report:report,
        conversation_history:history,
        question_count:history.filter(m=>m.role==='user').length,
        session_duration_seconds:Math.round((Date.now()-startTime)/1000),
      }),
    });
  }catch(e){console.warn('Save failed:',e);}
}

function generatePDF(content:string){
  const clean=content.replace(/\*\*(.*?)\*\*/g,'$1').replace(/##+ /g,'');
  const html=`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"/><title>تقرير مسارك</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
body{font-family:'Cairo',sans-serif;padding:40px;color:#0f172a;direction:rtl}
.header{background:linear-gradient(135deg,#3b82f6,#1d4ed8);color:#fff;padding:32px;border-radius:16px;margin-bottom:32px;text-align:center}
h1{margin:0 0 8px;font-size:28px;font-weight:900}.sub{margin:0;opacity:0.85;font-size:14px}
.content{font-size:15px;line-height:1.9;white-space:pre-wrap}
.footer{margin-top:40px;border-top:1px solid #e2e8f0;padding-top:20px;color:#64748b;font-size:12px;text-align:center}
</style></head><body>
<div class="header"><h1>🧭 تقرير مسارك المهني</h1><p class="sub">${new Date().toLocaleDateString('ar-SA')}</p></div>
<div class="content">${clean}</div>
<div class="footer">منصة مسارك © ${new Date().getFullYear()} أنور جعفر — masarak.vercel.app</div>
</body></html>`;
  const win=window.open(URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),'_blank');
  if(win)win.onload=()=>win.print();
}

function StreamText({text,done}:{text:string,done:boolean}){
  return(
    <span style={{whiteSpace:'pre-wrap',wordBreak:'break-word'}}>
      <span dangerouslySetInnerHTML={{__html:text.replace(/\*\*(.*?)\*\*/g,`<strong style="color:${T.primary}">$1</strong>`).replace(/## (.*?)(\n|$)/g,`<h3 style="color:${T.text};font-size:17px;font-weight:900;margin:18px 0 6px 0">$1</h3>`).replace(/### (.*?)(\n|$)/g,`<h4 style="color:${T.primary};font-size:14px;font-weight:800;margin:12px 0 4px 0">$1</h4>`).replace(/\n/g,'<br/>')}}/>
      {!done&&<span style={{display:'inline-block',width:2,height:'1em',background:T.primary,marginRight:2,animation:'mscursor 0.8s ease-in-out infinite',verticalAlign:'text-bottom'}}/>}
    </span>
  );
}

function QuestionCard({question,options,onAnswer,isStreaming,streamText,qNum,isDeep,cardKey}:{question:string,options:string[],onAnswer:(a:string)=>void,isStreaming:boolean,streamText:string,qNum:number,isDeep:boolean,cardKey:number}){
  const [visible,setVisible]=useState(false);
  const [text,setText]=useState('');
  const taRef=useRef<HTMLTextAreaElement>(null);
  useEffect(()=>{setText('');setVisible(false);const t=setTimeout(()=>{setVisible(true);if(!isStreaming&&options.length===0&&taRef.current)taRef.current.focus();},60);return()=>clearTimeout(t);},[cardKey]);
  useEffect(()=>{if(!isStreaming&&options.length===0&&taRef.current)taRef.current.focus();},[isStreaming]);
  const submit=(val?:string)=>{const v=(val||text).trim();if(!v||isStreaming)return;setText('');onAnswer(v);};
  return(
    <div style={{opacity:visible?1:0,transform:visible?'translateY(0)':'translateY(22px)',transition:'opacity 0.45s ease, transform 0.45s cubic-bezier(0.34,1.2,0.64,1)'}}>
      <div style={{background:T.card,border:isDeep?`2px solid ${T.primary}35`:`1px solid ${T.border}`,borderRadius:20,padding:'28px 22px',boxShadow:isDeep?`0 0 0 4px ${T.primary}08,${T.shadowLg}`:T.shadowLg,position:'relative',overflow:'hidden'}}>
        {isDeep&&<div style={{position:'absolute',top:0,left:0,right:0,height:3,background:`linear-gradient(90deg,${T.primary},${T.primaryDark})`}}/>}
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:18}}>
          <div style={{width:44,height:44,borderRadius:12,background:isDeep?T.primary:T.primaryBg,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,flexShrink:0,transition:'all 0.4s'}}>{isDeep?'🔍':'🧭'}</div>
          <div>
            <div style={{color:isDeep?T.primary:T.muted,fontSize:10,fontWeight:700,letterSpacing:2,textTransform:'uppercase'}}>{isDeep?'تحقيق معمّق':'مرشد مسارك'}</div>
            {qNum>0&&<div style={{color:T.muted,fontSize:11,marginTop:2}}>سؤال {qNum}</div>}
          </div>
          {isDeep&&<div style={{marginRight:'auto',display:'flex',alignItems:'center',gap:6}}><div style={{width:6,height:6,borderRadius:'50%',background:T.primary,animation:'mspulse 1.5s ease-in-out infinite'}}/><span style={{color:T.primary,fontSize:10,fontWeight:700,letterSpacing:2}}>تحليل نشط</span></div>}
        </div>
        <div style={{color:T.text,fontSize:'clamp(15px,3vw,20px)',fontWeight:800,lineHeight:1.7,marginBottom:20,direction:'rtl',textAlign:'right',minHeight:36}}>
          {isStreaming?<StreamText text={streamText} done={false}/>:question}
        </div>
        {!isStreaming&&options.length>0&&(
          <div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:14}}>
            {options.map((opt,i)=>(
              <button key={i} onClick={()=>submit(opt)} style={{background:T.bg,border:`1.5px solid ${T.border}`,borderRadius:12,padding:'12px 16px',color:T.text,fontSize:14,fontWeight:600,textAlign:'right',direction:'rtl',cursor:'pointer',fontFamily:'Cairo,sans-serif',transition:'all 0.18s',display:'flex',alignItems:'center',gap:10}}
                onMouseEnter={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.background=T.primaryBg;b.style.borderColor=T.primary;b.style.color=T.primary;b.style.transform='translateX(-3px)';}}
                onMouseLeave={e=>{const b=e.currentTarget as HTMLButtonElement;b.style.background=T.bg;b.style.borderColor=T.border;b.style.color=T.text;b.style.transform='translateX(0)';}}
              >
                <span style={{width:24,height:24,borderRadius:7,background:T.mutedBg,border:`1px solid ${T.border}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,color:T.muted,fontWeight:700,flexShrink:0}}>{i+1}</span>
                {opt}
              </button>
            ))}
          </div>
        )}
        {!isStreaming&&options.length>0&&<div style={{display:'flex',alignItems:'center',gap:10,marginBottom:12}}><div style={{flex:1,height:1,background:T.border}}/><span style={{color:T.muted,fontSize:11,fontWeight:700,letterSpacing:1.5,whiteSpace:'nowrap'}}>أو اكتب بحرية</span><div style={{flex:1,height:1,background:T.border}}/></div>}
        {!isStreaming&&(
          <div style={{display:'flex',gap:8,alignItems:'flex-end'}}>
            <textarea ref={taRef} value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submit();}}}
              placeholder={options.length>0?'اكتب إجابة مختلفة...':'اكتب إجابتك هنا...'}
              rows={2} style={{flex:1,background:T.bg,border:`1.5px solid ${T.border}`,borderRadius:12,padding:'11px 14px',color:T.text,fontSize:14,fontFamily:'Cairo,sans-serif',resize:'none',direction:'rtl',lineHeight:1.6,outline:'none',transition:'border-color 0.2s'}}
              onFocus={e=>e.target.style.borderColor=T.primary} onBlur={e=>e.target.style.borderColor=T.border}
            />
            <button onClick={()=>submit()} disabled={!text.trim()} style={{width:44,height:44,borderRadius:12,flexShrink:0,background:text.trim()?T.primary:T.mutedBg,border:'none',cursor:text.trim()?'pointer':'not-allowed',display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,transition:'all 0.2s',color:text.trim()?'#fff':T.muted,boxShadow:text.trim()?T.shadowMd:'none'}}>←</button>
          </div>
        )}
        {isStreaming&&<div style={{display:'flex',alignItems:'center',gap:10,padding:'10px 0'}}><div style={{display:'flex',gap:5}}>{[0,1,2].map(i=><div key={i} style={{width:7,height:7,borderRadius:'50%',background:T.primary,animation:`msbounce 1.1s ease-in-out ${i*0.18}s infinite`}}/>)}</div><span style={{color:T.muted,fontSize:12,fontWeight:600}}>المرشد يكتب...</span></div>}
      </div>
    </div>
  );
}

export default function AssessmentPage(){
  const [stage,setStage]=useState<'intro'|'init'|'chat'|'results'>('intro');
  const [currentQ,setCurrentQ]=useState({text:'',options:[] as string[]});
  const [history,setHistory]=useState<Msg[]>([]);
  const [isStreaming,setIsStreaming]=useState(false);
  const [streamText,setStreamText]=useState('');
  const [qNum,setQNum]=useState(0);
  const [isDeep,setIsDeep]=useState(false);
  const [finalResult,setFinalResult]=useState('');
  const [cardKey,setCardKey]=useState(0);
  const [error,setError]=useState('');
  const startTime=useRef(Date.now());
  const topRef=useRef<HTMLDivElement>(null);

  useEffect(()=>{topRef.current?.scrollIntoView({behavior:'smooth',block:'start'});},[cardKey,stage]);

  const handleStream=(msgs:Msg[],onSuccess:(clean:string,opts:string[],isFinal:boolean,fullH:Msg[])=>void)=>{
    setIsStreaming(true);setStreamText('');setError('');
    callChat(msgs,
      partial=>setStreamText(partial),
      full=>{
        const{clean,options,isFinal}=parseMessage(full);
        const fullH=[...msgs,{role:'assistant' as const,content:full}];
        setHistory(fullH);setIsStreaming(false);
        onSuccess(clean,options,isFinal,fullH);
      },
      err=>{setIsStreaming(false);setError(err);}
    );
  };

  const startChat=()=>{
    startTime.current=Date.now();
    setStage('init');
    const msgs:Msg[]=[{role:'user',content:'مرحباً، ابدأ معي'}];
    handleStream(msgs,(clean,options,isFinal)=>{
      if(isFinal){setFinalResult(clean);setStage('results');}
      else{setCurrentQ({text:clean,options});setQNum(1);setCardKey(k=>k+1);setStage('chat');}
    });
  };

  const handleAnswer=useCallback((answer:string)=>{
    if(isStreaming)return;
    const newHistory:Msg[]=[...history,{role:'user',content:answer}];
    setCurrentQ({text:'',options:[]});setCardKey(k=>k+1);
    handleStream(newHistory,(clean,options,isFinal,fullH)=>{
      if(isFinal){
        setFinalResult(clean);
        setStage('results');
        generatePDF(clean);
        saveResult(clean,fullH,startTime.current);
      }else{
        setCurrentQ({text:clean,options});
        setQNum(n=>n+1);
        setIsDeep(fullH.length>14);
        setCardKey(k=>k+1);
      }
    });
  },[history,isStreaming]);

  const restart=()=>{setStage('intro');setHistory([]);setCurrentQ({text:'',options:[]});setQNum(0);setIsDeep(false);setFinalResult('');setCardKey(0);setStreamText('');setError('');};

  return(
    <div style={{background:T.bg,minHeight:'100vh',fontFamily:'Cairo,sans-serif',direction:'rtl'}} ref={topRef}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');
        @keyframes msbounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
        @keyframes mspulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.5;transform:scale(1.18)}}
        @keyframes msfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
        @keyframes msfadein{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes msslidein{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
        @keyframes mscursor{0%,100%{opacity:1}50%{opacity:0}}
        *{box-sizing:border-box;}textarea{outline:none!important;}
        ::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:4px;}
      `}</style>

      {/* Header */}
      <header style={{background:T.card,borderBottom:`1px solid ${T.border}`,height:56,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 20px',position:'sticky',top:0,zIndex:100,boxShadow:T.shadow}}>
        <a href="/" style={{color:T.primary,fontWeight:900,fontSize:20,textDecoration:'none'}}>🧭 مسارك</a>
        <div style={{display:'flex',gap:8}}>
          <a href="/refugee" style={{color:T.muted,fontSize:12,textDecoration:'none',border:`1px solid ${T.border}`,borderRadius:10,padding:'5px 12px'}}>للنازحين 🏕️</a>
          <a href="/profile" style={{color:T.muted,fontSize:12,textDecoration:'none',border:`1px solid ${T.border}`,borderRadius:10,padding:'5px 12px'}}>ملفي 👤</a>
        </div>
      </header>

      <div style={{maxWidth:640,margin:'0 auto',padding:'28px 16px'}}>
        {error&&<div style={{background:'#fee2e2',border:'1px solid #ef444430',borderRadius:12,padding:'12px 16px',color:'#ef4444',fontSize:13,marginBottom:14,textAlign:'center'}}>{error}<button onClick={()=>setError('')} style={{background:'none',border:'none',color:'#ef4444',cursor:'pointer',marginRight:8,fontWeight:700}}>✕</button></div>}

        {/* INTRO */}
        {stage==='intro'&&(
          <div style={{animation:'msfadein 0.6s ease'}}>
            {/* YouTube intro */}
            <div style={{width:'100%',height:'60vh',minHeight:360,position:'relative',borderRadius:20,overflow:'hidden',boxShadow:T.shadowLg,marginBottom:20}}>
              <iframe src="https://www.youtube.com/embed/CFGLoQIhmow?autoplay=1&mute=0&controls=0&rel=0&loop=1&playlist=CFGLoQIhmow&modestbranding=1"
                allow="autoplay; encrypted-media" allowFullScreen
                style={{position:'absolute',inset:0,width:'100%',height:'100%',border:'none',transform:'scale(1.08)',pointerEvents:'none'}}
                title="مقدمة مسارك"
              />
              <div style={{position:'absolute',inset:0,background:'linear-gradient(to top,rgba(0,0,0,0.9) 0%,rgba(0,0,0,0.4) 50%,rgba(0,0,0,0.15) 100%)',zIndex:2}}/>
              <div style={{position:'absolute',inset:0,zIndex:3,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'24px',textAlign:'center',color:'#fff'}}>
                <div style={{background:'rgba(255,255,255,0.15)',backdropFilter:'blur(12px)',borderRadius:'50%',padding:14,marginBottom:20,animation:'mspulse 2s ease-in-out infinite'}}>🔊</div>
                <h1 style={{fontSize:'clamp(22px,5vw,48px)',fontWeight:900,textShadow:'0 2px 20px rgba(0,0,0,0.5)',marginBottom:14,lineHeight:1.2,animation:'msslidein 0.6s ease 0.3s both'}}>مرحباً بك في رحلة اكتشافك</h1>
                <p style={{fontSize:'clamp(13px,2.5vw,20px)',color:'rgba(255,255,255,0.9)',lineHeight:1.7,maxWidth:500,marginBottom:8,animation:'msslidein 0.6s ease 0.5s both'}}>استرخِ، خذ نفساً عميقاً، واستعد لبدء محادثة قصيرة.</p>
                <p style={{fontSize:'clamp(14px,3vw,24px)',fontWeight:700,animation:'msslidein 0.6s ease 0.5s both'}}>لا توجد إجابات صحيحة أو خاطئة، فقط كن على طبيعتك.</p>
                <div style={{animation:'msslidein 0.6s ease 0.7s both',marginTop:28}}>
                  <button onClick={startChat} style={{background:'#fff',color:T.primary,border:'4px solid rgba(255,255,255,0.25)',borderRadius:50,padding:'18px 52px',fontSize:'clamp(16px,2.5vw,22px)',fontWeight:900,cursor:'pointer',fontFamily:'Cairo,sans-serif',boxShadow:'0 8px 32px rgba(0,0,0,0.3)',transition:'all 0.2s'}}
                    onMouseEnter={e=>(e.currentTarget as HTMLButtonElement).style.transform='scale(1.08)'}
                    onMouseLeave={e=>(e.currentTarget as HTMLButtonElement).style.transform='scale(1)'}
                  >▶ أنا مستعد، لنبدأ!</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LOADING */}
        {stage==='init'&&(
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:80,gap:16}}>
            <div style={{display:'flex',gap:7}}>{[0,1,2].map(i=><div key={i} style={{width:11,height:11,borderRadius:'50%',background:T.primary,animation:`msbounce 1.1s ease-in-out ${i*0.18}s infinite`}}/>)}</div>
            <span style={{color:T.muted,fontSize:14,fontWeight:600}}>جاري تحميل المرشد...</span>
          </div>
        )}

        {/* CHAT */}
        {stage==='chat'&&(
          <QuestionCard key={cardKey} cardKey={cardKey}
            question={currentQ.text} options={currentQ.options}
            onAnswer={handleAnswer} isStreaming={isStreaming} streamText={streamText}
            qNum={qNum} isDeep={isDeep}
          />
        )}

        {/* RESULTS */}
        {stage==='results'&&(
          <div style={{animation:'msfadein 0.5s ease'}}>
            <div style={{textAlign:'center',marginBottom:24}}>
              <div style={{fontSize:48,marginBottom:10}}>🎯</div>
              <h2 style={{color:T.text,fontSize:24,fontWeight:900,marginBottom:6}}>نتائج تحليلك المهني</h2>
              <p style={{color:T.muted,fontSize:14}}>تم حفظ نتيجتك وفتح PDF تلقائياً</p>
            </div>
            <div style={{background:T.card,border:`2px solid ${T.primary}30`,borderRadius:20,padding:'24px',marginBottom:18,boxShadow:`0 0 0 4px ${T.primary}06,${T.shadowLg}`}}>
              <div style={{color:T.text,fontSize:15,lineHeight:1.9,direction:'rtl',textAlign:'right'}}>
                <StreamText text={finalResult} done={true}/>
              </div>
            </div>
            <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
              <button onClick={restart} style={{flex:1,minWidth:120,background:'transparent',border:`1.5px solid ${T.primary}`,borderRadius:50,padding:'12px',color:T.primary,fontSize:14,fontWeight:700,cursor:'pointer',fontFamily:'Cairo,sans-serif'}}>🔄 ابدأ من جديد</button>
              <button onClick={()=>generatePDF(finalResult)} style={{flex:1,minWidth:120,background:T.green,border:'none',borderRadius:50,padding:'12px',color:'#fff',fontSize:14,fontWeight:700,cursor:'pointer',fontFamily:'Cairo,sans-serif'}}>📄 حمّل PDF</button>
              <a href="/profile" style={{flex:1,minWidth:120,background:T.primary,border:'none',borderRadius:50,padding:'12px',color:'#fff',fontSize:14,fontWeight:700,cursor:'pointer',fontFamily:'Cairo,sans-serif',textDecoration:'none',textAlign:'center',display:'block'}}>👤 ملفي الشخصي</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
