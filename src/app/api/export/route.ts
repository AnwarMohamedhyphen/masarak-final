import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const SECRET='masarak2026';
const SB_URL='https://fyhowiymxnnurgloaprb.supabase.co';
const SB_KEY='sb_secret_VGkvm4ltUB_pRFBnbOJoyw_7s_fS9LM';

export async function GET(req:NextRequest){
  const p=new URL(req.url).searchParams;
  if(p.get('key')!==SECRET)return NextResponse.json({error:'غير مصرح'},{status:401});
  const format=p.get('format')||'csv';
  const sb=createClient(SB_URL,SB_KEY);
  const{data,error}=await sb.from('masarak_results').select('id,session_id,created_at,country,age_range,education,marital_status,financial_status,recommended_path,recommended_path_2,confidence_level,question_count,session_duration_seconds,full_report').order('created_at',{ascending:false});
  if(error)return NextResponse.json({error:error.message},{status:500});
  const rows=data||[];
  if(format==='json')return new NextResponse(JSON.stringify(rows,null,2),{headers:{'Content-Type':'application/json','Content-Disposition':`attachment; filename="masarak-${Date.now()}.json"`}});
  const headers=['ID','Session','التاريخ','البلد','العمر','التعليم','الحالة','المادي','المسار1','المسار2','الثقة','الأسئلة','المدة','ملخص'];
  const csv='\uFEFF'+[headers.join(','),...rows.map(r=>[r.id,r.session_id,new Date(r.created_at).toLocaleString('ar-SA'),r.country||'',r.age_range||'',r.education||'',r.marital_status||'',r.financial_status||'',r.recommended_path||'',r.recommended_path_2||'',r.confidence_level||'',r.question_count||0,r.session_duration_seconds||0,(r.full_report||'').replace(/\n/g,' ').substring(0,200)].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(','))].join('\n');
  return new NextResponse(csv,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="masarak-${Date.now()}.csv"`}});
}
