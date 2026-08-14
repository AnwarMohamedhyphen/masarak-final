import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const SECRET = 'masarak2026';
const SB_URL = 'https://fyhowiymxnnurgloaprb.supabase.co';
const SB_KEY = 'sb_secret_VGkvm4ltUB_pRFBnbOJoyw_7s_fS9LM';
const CORS = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type,Authorization'};

export async function OPTIONS(){return new NextResponse(null,{status:200,headers:CORS});}

export async function POST(req:NextRequest){
  const auth=req.headers.get('authorization')||'';
  if(auth!==`Bearer ${SECRET}`)return NextResponse.json({error:'غير مصرح'},{status:401,headers:CORS});
  let body:Record<string,unknown>;
  try{body=await req.json();}catch{return NextResponse.json({error:'بيانات غير صالحة'},{status:400,headers:CORS});}
  const sb=createClient(SB_URL,SB_KEY);
  const{data,error}=await sb.from('masarak_results').insert([{
    session_id:body.session_id||crypto.randomUUID(),
    created_at:new Date().toISOString(),
    country:body.country||null, age_range:body.age_range||null,
    education:body.education||null, marital_status:body.marital_status||null,
    financial_status:body.financial_status||null,
    recommended_path:body.recommended_path||null, recommended_path_2:body.recommended_path_2||null,
    confidence_level:body.confidence_level||null, full_report:body.full_report||null,
    conversation_history:body.conversation_history||null,
    question_count:body.question_count||0, session_duration_seconds:body.session_duration_seconds||0,
  }]).select();
  if(error)return NextResponse.json({error:error.message},{status:500,headers:CORS});
  return NextResponse.json({success:true,id:data?.[0]?.id},{headers:CORS});
}
