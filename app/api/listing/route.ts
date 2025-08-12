
import { NextResponse } from "next/server";
export async function GET(req: Request){
  const { searchParams } = new URL(req.url);
  const zpid = searchParams.get("zpid");
  const host = process.env.VITE_RAPIDAPI_HOST || "real-time-zillow-data.p.rapidapi.com";
  const key = process.env.VITE_RAPIDAPI_KEY;
  if(!key) return NextResponse.json({error:"Missing RapidAPI key"}, {status:500});
  if(!zpid) return NextResponse.json({error:"Missing zpid"}, {status:400});
  const url = new URL(`https://${host}/property`); url.searchParams.set("zpid", zpid);
  const res = await fetch(url, { headers: { "X-RapidAPI-Key": key, "X-RapidAPI-Host": host } });
  const text = await res.text(); if(!res.ok) return NextResponse.json({error:`Upstream ${res.status}`, details:text},{status:500});
  let data:any; try { data = JSON.parse(text); } catch { return NextResponse.json({error:"Bad JSON",raw:text},{status:500}) }
  const photos:string[] = (data?.photos?.map((p:any)=>p?.url||p?.mixedSources?.jpeg?.[0]?.url).filter(Boolean)) ?? [];
  const urlZ = data?.hdpUrl || data?.detailUrl || data?.canonicalUrl || null;
  return NextResponse.json({ok:true, photos, url:urlZ});
}
