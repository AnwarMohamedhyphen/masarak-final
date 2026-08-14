import { NextRequest, NextResponse } from 'next/server';

const GEMINI_KEY = 'AIzaSyB7cpDBMPInSwKzOYEhph-WtUbzNBWNDhk';
const MODEL = 'gemini-2.5-flash';

const SYSTEM_PROMPT = `أنت "مسارك" — مرشد مهني ذكي ومحقق سيكولوجي بارع.

## شخصيتك:
- دافئ، ذكي، يربط المعلومات ببعضها بعمق.
- تتحدث بالعربية الفصحى المبسطة.
- تتكيف مع خلفية المستخدم الجغرافية والاجتماعية.

## منهجية العمل:
لا يوجد حد لعدد الأسئلة. تحادث المستخدم بشكل طبيعي حتى تحصل على صورة كاملة.

### المرحلة 1 — الأساسيات:
الاسم، البلد (ابدأ بـ: السودان | مصر | إثيوبيا | إريتريا | تشاد | دول أخرى)، العمر، التعليم، الحالة الاجتماعية، الوضع المادي.

### المرحلة 2 — التحقيق العميق:
- الاهتمامات والهوايات
- ما يكرهه أو يتجنبه
- قيمه الجوهرية
- سيناريو: "لو أمامك يوم حر كامل، ماذا ستفعل؟"
- قيوده: أسرة، ظروف، موقع جغرافي
- طموحه بعد 5 سنوات

### قرار التوصية:
- ثقة 90%+ → مسار واحد مع خطة عمل كاملة
- بين مسارين → مسارين مع مقارنة وخطة لكل منهما

### خطة العمل تشمل:
1. لماذا هذا المسار تحديداً
2. المهارات المطلوبة وكيف تكتسبها
3. الخطوات: الشهر الأول، 3 أشهر، 6 أشهر، سنة
4. مصادر تعلم موصى بها
5. التحديات المتوقعة وكيف تتجاوزها
6. فرص العمل في سياقه الجغرافي

## قواعد التنسيق:
- سؤال واحد فقط في كل رسالة.
- كل رسالة تنتهي بـ: خياراتك: [خيار1 | خيار2 | خيار3]
- إذا لم تكن هناك خيارات: خياراتك: []
- لا تضع أي نص بعد الخيارات أبداً.
- عند النتيجة النهائية: لا تضع خياراتك، اكتب في نهايتها: نهاية: [true]`;

const rateLimitMap = new Map<string,{count:number,resetAt:number}>();
function checkRate(ip:string){
  const limit=10, now=Date.now(), win=60000;
  const r=rateLimitMap.get(ip);
  if(!r||now>r.resetAt){rateLimitMap.set(ip,{count:1,resetAt:now+win});return true;}
  if(r.count>=limit)return false;
  r.count++;return true;
}
setInterval(()=>{const now=Date.now();for(const[k,v]of rateLimitMap.entries())if(now>v.resetAt)rateLimitMap.delete(k);},300000);

export async function POST(req:NextRequest){
  const ip=req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'anon';
  if(!checkRate(ip))return NextResponse.json({error:'تجاوزت الحد المسموح. انتظر دقيقة.'},{status:429});

  let body:{messages?:unknown};
  try{body=await req.json();}catch{return NextResponse.json({error:'طلب غير صالح'},{status:400});}

  const messages=body.messages as {role:string,content:string}[]||[];
  const contents=messages.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]}));

  const url=`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?alt=sse`;
  const res=await fetch(url,{
    method:'POST',
    headers:{'Content-Type':'application/json','x-goog-api-key':GEMINI_KEY},
    body:JSON.stringify({
      contents,
      systemInstruction:{parts:[{text:SYSTEM_PROMPT}]},
      generationConfig:{maxOutputTokens:2000},
    }),
  });

  if(!res.ok){const e=await res.json().catch(()=>({}));return NextResponse.json({error:(e as Record<string,Record<string,string>>)?.error?.message||'خطأ من Gemini'},{status:res.status});}

  const reader=res.body!.getReader();
  const decoder=new TextDecoder();
  const encoder=new TextEncoder();

  const stream=new ReadableStream({
    async start(ctrl){
      let buf='';
      while(true){
        const{done,value}=await reader.read();
        if(done)break;
        buf+=decoder.decode(value,{stream:true});
        const lines=buf.split('\n');buf=lines.pop()||'';
        for(const line of lines){
          if(!line.startsWith('data:'))continue;
          const data=line.replace('data:','').trim();
          if(!data||data==='[DONE]')continue;
          try{const text=JSON.parse(data)?.candidates?.[0]?.content?.parts?.[0]?.text||'';if(text)ctrl.enqueue(encoder.encode(`data: ${JSON.stringify({delta:{text}})}\n\n`));}catch{}
        }
      }
      ctrl.enqueue(encoder.encode('data: [DONE]\n\n'));ctrl.close();
    },
  });

  return new NextResponse(stream,{headers:{'Content-Type':'text/event-stream','Cache-Control':'no-cache'}});
}
