
import { NextResponse } from "next/server";
export async function GET(req: Request){
  const { searchParams } = new URL(req.url);
  const location = searchParams.get("location") || "";
  const host = process.env.VITE_RAPIDAPI_HOST || "real-time-zillow-data.p.rapidapi.com";
  const key = process.env.VITE_RAPIDAPI_KEY;
  if(!key) return NextResponse.json({error:"Missing RapidAPI key"}, {status:500});
  const url = new URL(`https://${host}/search`); url.searchParams.set("location", location); url.searchParams.set("status","for_sale");
  const res = await fetch(url, { headers: { "X-RapidAPI-Key": key, "X-RapidAPI-Host": host } });
  const text = await res.text(); if(!res.ok) return NextResponse.json({error:`Upstream ${res.status}`, details:text},{status:500});
  try { return NextResponse.json(JSON.parse(text)); } catch { return NextResponse.json({error:"Bad upstream JSON", details:text.slice(0,500)},{status:500}); }
}
