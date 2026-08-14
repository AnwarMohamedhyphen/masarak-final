import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const SECRET='masarak2026';
const SB_URL='https://fyhowiymxnnurgloaprb.supabase.co';
const SB_KEY='sb_secret_VGkvm4ltUB_pRFBnbOJoyw_7s_fS9LM';

export async function GET(req:NextRequest){
  if(new URL(req.url).searchParams.get('key')!==SECRET)return NextResponse.json({error:'غير مصرح'},{status:401});
  const sb=createClient(SB_URL,SB_KEY);
  const{data,error}=await sb.from('masarak_results').select('country,recommended_path,recommended_path_2,question_count,session_duration_seconds,created_at');
  if(error)return NextResponse.json({error:error.message},{status:500});
  const rows=data||[];
  const total=rows.length;
  const byCountry:Record<string,number>={};
  const byPath:Record<string,number>={};
  rows.forEach(r=>{
    if(r.country)byCountry[r.country]=(byCountry[r.country]||0)+1;
    if(r.recommended_path)byPath[r.recommended_path]=(byPath[r.recommended_path]||0)+1;
    if(r.recommended_path_2)byPath[r.recommended_path_2]=(byPath[r.recommended_path_2]||0)+1;
  });
  const today=new Date().toISOString().split('T')[0];
  return NextResponse.json({
    total_sessions:total,
    today_sessions:rows.filter(r=>r.created_at?.startsWith(today)).length,
    avg_questions:total?Math.round(rows.reduce((s,r)=>s+(r.question_count||0),0)/total):0,
    avg_duration_minutes:total?Math.round(rows.reduce((s,r)=>s+(r.session_duration_seconds||0),0)/total/60):0,
    by_country:byCountry,
    by_path:byPath,
  });
}
