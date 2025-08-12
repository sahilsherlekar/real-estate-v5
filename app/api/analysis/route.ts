
import { NextResponse } from "next/server";
const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
export async function GET(req: Request){
  const { searchParams } = new URL(req.url);
  const address = searchParams.get("address")||"";
  const city = searchParams.get("city")||"";
  const state = searchParams.get("state")||"";
  const zip = searchParams.get("zip")||"";
  if(!OPENAI_API_KEY) return NextResponse.json({ok:false,error:"Missing OPENAI_API_KEY"}, {status:500});
  const sys = "Return JSON only. If unknown, use 'unknown'.";
  const user = { instruction:"Neighborhood investor brief", address, city, state, zip, schema:{ neighborhood:{summary:"string",walkability:"string",transit:"string",income:"string"}, crimeRate:{score:"string",notes:"string"}, demographics:{population:"string",age:"string",households:"string",ownerVsRenter:"string",education:"string",diversityIndex:"string"}, schools:[{name:"string",rating:"string",distanceMi:"string",grades:"string"}], district:{name:"string",rating:"string"}, recentCrimes:[{date:"string",type:"string",distanceMi:"string"}], section8:{source:"string",bedroomRents:{"0":"string","1":"string","2":"string","3":"string","4":"string"}} } };
  const r = await fetch("https://api.openai.com/v1/chat/completions", { method:"POST", headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${OPENAI_API_KEY}` }, body: JSON.stringify({ model: MODEL, response_format:{type:"json_object"}, temperature:0.2, messages:[{role:"system",content:sys},{role:"user",content:JSON.stringify(user)}] }) });
  if(!r.ok){ const t=await r.text(); return NextResponse.json({ok:false,error:`OpenAI ${r.status}`,details:t},{status:500}); }
  const j = await r.json(); const c = j.choices?.[0]?.message?.content || "{}";
  return NextResponse.json({ok:true,data: JSON.parse(c)});
}
