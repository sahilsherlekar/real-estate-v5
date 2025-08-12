
import { NextResponse } from "next/server";
import { rentQueries, compsQueries } from "@/lib/deepfill";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const TAVILY_API_KEY = process.env.TAVILY_API_KEY;

async function tavilySearch(q: string){
  if(!TAVILY_API_KEY) return null;
  const res = await fetch("https://api.tavily.com/search", { method:"POST", headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${TAVILY_API_KEY}` }, body: JSON.stringify({ query:q, max_results:5 }) });
  if(!res.ok) return null; try { return await res.json(); } catch { return null; }
}
async function askOpenAI(prompt: string){
  if(!OPENAI_API_KEY) throw new Error("Missing OPENAI_API_KEY");
  const res = await fetch("https://api.openai.com/v1/chat/completions", { method:"POST", headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${OPENAI_API_KEY}` }, body: JSON.stringify({ model: OPENAI_MODEL, temperature: 0.2, response_format:{type:"json_object"}, messages:[{role:"system",content:"Return JSON only."},{role:"user",content:prompt}] }) });
  if(!res.ok) throw new Error(`OpenAI ${res.status}`);
  const j = await res.json(); const c = j.choices?.[0]?.message?.content || "{}"; return JSON.parse(c);
}

export async function GET(req: Request){
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "rent";
  const address = searchParams.get("address") || "";
  const city = searchParams.get("city") || "";
  const state = searchParams.get("state") || "";
  const zip = searchParams.get("zip") || "";
  const beds = Number(searchParams.get("beds")||"");
  const baths = Number(searchParams.get("baths")||"");
  const sqft = Number(searchParams.get("sqft")||"");

  try{
    const queries = type==="comps" ? compsQueries({address,city,state,zip,beds,baths,sqft}) : rentQueries({address,city,state,zip,beds,baths,sqft});
    const snippets:any[] = [];
    for(const q of queries){ const r = await tavilySearch(q); if(r?.results?.length) snippets.push({query:q, results:r.results.map((x:any)=>({title:x.title,url:x.url,content:x.content?.slice(0,400)}))}); }
    const payload = { type, subject:{address,city,state,zip,beds,baths,sqft}, snippets };
    const schema = type==="comps" ? {comps:[{address:"string",beds:"number",baths:"number",sqft:"number",soldPrice:"number",soldDate:"YYYY-MM-DD",distanceMi:"number",source:"string"}],confidence:"number"} : {rentPoint:"number",rentLow:"number",rentHigh:"number",confidence:"number",sources:["string"]};
    const ai = await askOpenAI(JSON.stringify({ task: type==="comps"?"produce 3-5 nearby sold comps":"estimate current market rent", schema, ...payload }));
    return NextResponse.json({ok:true, ai, queries, usedSearch: !!TAVILY_API_KEY});
  }catch(e:any){
    return NextResponse.json({ok:false, error: e?.message||"deepfill error"}, {status:500});
  }
}
