
'use client';
import React from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, Badge, Button } from '@/components/ui';
export default function Page(){ 
  const sp = useSearchParams();
  const address = sp.get('address')||''; const city=sp.get('city')||''; const state=sp.get('state')||''; const zip=sp.get('zip')||'';
  const [data,setData]=React.useState<any>(null); const [err,setErr]=React.useState<string|null>(null);
  React.useEffect(()=>{ (async()=>{ try{ const r=await fetch(`/api/analysis?address=${encodeURIComponent(address)}&city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}&zip=${encodeURIComponent(zip)}`); const j=await r.json(); if(!j.ok) throw new Error(j.error||'failed'); setData(j.data);}catch(e:any){setErr(e?.message||'failed')}})() },[address,city,state,zip]);
  return <div className="container">
    <Button variant="ghost" onClick={()=>history.back()}>← Back</Button>
    <h2>Detailed Analysis</h2>
    <div className="small">{address}, {city}, {state} {zip}</div>
    {err && <div className="small" style={{color:'#b91c1c'}}>Error: {err}</div>}
    {data && <div className="grid">
      <Card className="card"><div style={{padding:16}}>
        <div className="kv"><b>Neighborhood</b></div>
        <div className="small">{data.neighborhood?.summary}</div>
        <div className="kv"><span>Walkability</span><Badge>{data.neighborhood?.walkability}</Badge></div>
        <div className="kv"><span>Transit</span><Badge>{data.neighborhood?.transit}</Badge></div>
        <div className="kv"><span>Median Income</span><Badge>{data.neighborhood?.income}</Badge></div>
      </div></Card>
      <Card className="card"><div style={{padding:16}}>
        <div className="kv"><b>Crime</b><span className="small">{data.crimeRate?.notes}</span></div>
        <div className="kv"><span>Overall</span><Badge>{data.crimeRate?.score}</Badge></div>
      </div></Card>
    </div>}
  </div>;
}
