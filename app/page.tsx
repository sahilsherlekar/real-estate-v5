
'use client';
import React from 'react';
import Link from 'next/link';
import { Card, Button, Input, Badge, Sheet, SheetContent, Slider, currency, pct, monthlyPI } from '@/components/ui';

type Listing = {
  id:string; zpid?:string; address:string; city:string; state:string; zip:string;
  price:number; beds:number; baths:number; sqft:number; images?:string[]; img?:string; daysOnMarket?:number;
  rentEstimate?:number; rentSource?:'zestimate'|'ai'|'unknown'; zillowUrl?:string; comps?: any[];
};

async function searchRapid(term:string): Promise<Listing[]> {
  const r = await fetch(`/api/search?location=${encodeURIComponent(term)}`);
  const j = await r.json();
  const arr = (j?.results || j?.data || []).slice(0,36);
  return arr.map((it:any,i:number)=>({
    id: String(it.zpid||it.id||i),
    zpid: String(it.zpid||''),
    address: it.address?.streetAddress || it.address || it.streetAddress || '',
    city: it.address?.city || it.city || '',
    state: it.address?.state || it.state || '',
    zip: it.address?.zipcode || it.zipcode || it.zip || '',
    price: it.price || it.unformattedPrice || 0,
    beds: it.bedrooms || it.beds || 0,
    baths: it.bathrooms || it.baths || 0,
    sqft: it.livingArea || it.area || it.sqft || 0,
    img: it.imgSrc || undefined,
    images: (it.photos?.map((p:any)=>p.url).filter(Boolean) || (it.imgSrc?[it.imgSrc]:[]))?.slice(0,10),
    daysOnMarket: it.daysOnZillow || it.dom || undefined,
    rentEstimate: it.rentZestimate || 0,
    rentSource: it.rentZestimate ? 'zestimate' : 'unknown',
    zillowUrl: it.detailUrl || it.hdpUrl || undefined,
  }));
}
async function hydrate(l:Listing): Promise<Listing>{
  if(!l.zpid) return l;
  try{
    const r=await fetch(`/api/listing?zpid=${l.zpid}`); const j=await r.json();
    if(j?.ok){ return {...l, images: (j.photos?.length? j.photos : l.images)||[], zillowUrl: j.url||l.zillowUrl}; }
  }catch{} return l;
}

export default function App(){
  const [q,setQ]=React.useState('');
  const [items,setItems]=React.useState<Listing[]>([]);
  const [filtersOpen,setFiltersOpen]=React.useState(false);
  const [open,setOpen]=React.useState<Listing|null>(null);

  const [pmin,setPmin]=React.useState<number|undefined>();
  const [pmax,setPmax]=React.useState<number|undefined>();

  const [dp,setDp]=React.useState(20);
  const [rate,setRate]=React.useState(6.5);
  const [term,setTerm]=React.useState(30);
  const [rehab,setRehab]=React.useState(0);
  const [vac,setVac]=React.useState(5);
  const [maint,setMaint]=React.useState(8);
  const [mgmt,setMgmt]=React.useState(8);
  const [assumed,setAssumed]=React.useState<number|undefined>();

  async function runSearch(){ const data=await searchRapid(q||''); const first=await Promise.all(data.slice(0,12).map(hydrate)); const merged=data.map((l,i)=>i<first.length?first[i]:l); setItems(merged); }

  React.useEffect(()=>{ if(q.length<2) return; const t=setTimeout(runSearch,400); return ()=>clearTimeout(t); },[q]);

  const filtered = items.filter(l=> (pmin?l.price>=pmin:true) && (pmax?l.price<=pmax:true) );

  return <div>
    <div className="header">
      <div className="container" style={{display:'flex',gap:8,alignItems:'center'}}>
        <b>Investor Finder</b><Badge>AI Deep Research</Badge>
        <form onSubmit={e=>{e.preventDefault(); runSearch();}} style={{marginLeft:'auto',display:'flex',gap:8,alignItems:'center',width:'min(520px,100%)'}}>
          <Input placeholder="Search city, state, ZIP, or address" value={q} onChange={e=>setQ(e.target.value)}/>
          <Button>Search</Button>
        </form>
      </div>
      <div className="container" style={{display:'flex',gap:8,alignItems:'center',paddingTop:8,paddingBottom:8}}>
        <Input placeholder="Min $" onChange={e=>setPmin(e.target.value?Number(e.target.value):undefined)} style={{width:120}}/>
        <Input placeholder="Max $" onChange={e=>setPmax(e.target.value?Number(e.target.value):undefined)} style={{width:120}}/>
        <Button variant="ghost" style={{marginLeft:'auto'}} onClick={()=>setFiltersOpen(true)}>All filters</Button>
      </div>
    </div>

    <div className="container">
      {filtered.length===0 && <div className="small">Start typing above. Click a card for full details, math, rent/comps, images and Zillow link.</div>}
      <div className="grid grid-3">
        {filtered.map(l=>(
          <Card key={l.id} className="card" onClick={()=>setOpen(l)} style={{cursor:'pointer',padding:12}}>
            <div className="scroll-row">
              {(l.images?.length?l.images:(l.img?[l.img]:[])).map((src,i)=>(<img key={i} src={src} alt={l.address} style={{height:160,width:'100%',objectFit:'cover',borderRadius:12}}/>))}
            </div>
            <div style={{marginTop:8,fontWeight:700}}>{currency(l.price)}</div>
            <div className="small">{l.address}, {l.city}, {l.state} {l.zip}</div>
            <div className="small">{l.beds} bd • {l.baths} ba • {l.sqft?.toLocaleString?.()} sqft</div>
            <div className="small">Rent: {currency(l.rentEstimate)} <span className="small">{l.rentSource==='ai'?'(AI)':l.rentSource==='zestimate'?'(Zestimate)':''}</span></div>
          </Card>
        ))}
      </div>
    </div>

    <Sheet open={!!open} onOpenChange={()=>setOpen(null)}>
      <SheetContent>
        {open && <div style={{padding:16}}>
          <div className="kv"><b>{open.address}, {open.city}, {open.state} {open.zip}</b> <a className="link" href={open.zillowUrl||'#'} target="_blank">View on Zillow</a></div>
          <div className="scroll-row" style={{marginTop:8}}>
            {(open.images?.length?open.images:(open.img?[open.img]:[])).map((src,i)=>(<img key={i} src={src} alt={open.address} style={{height:220,width:'100%',objectFit:'cover',borderRadius:12}}/>))}
          </div>

          <div className="grid grid-2" style={{marginTop:12}}>
            <div className="metric"><div className="label">Price</div><div className="val">{currency(assumed??open.price)}</div>
              <div className="small">Assume price: <Input placeholder="Enter $" onChange={e=>setAssumed(e.target.value?Number(e.target.value):undefined)} /></div>
            </div>
            <div className="metric"><div className="label">Rent Est.</div><div className="val">{currency(open.rentEstimate)}</div><div className="small">{open.rentSource==='ai'?'AI (web/GPT)':'Zestimate'}</div></div>
          </div>

          <div className="metrics" style={{marginTop:12}}>
            <CalcBlock listing={open} assumed={assumed} dp={dp} rate={rate} term={term} rehab={rehab} vac={vac} maint={maint} mgmt={mgmt} />
          </div>

          <div style={{marginTop:12}} className="grid grid-2">
            <div className="card" style={{padding:12}}>
              <div className="kv"><b>Assumptions</b></div>
              <div className="kv">Down Payment <span>{dp}%</span></div>
              <Slider value={[dp]} onValueChange={v=>setDp(v[0])} min={0} max={50} step={1}/>
              <div className="kv">Interest <span>{rate}%</span></div>
              <Slider value={[rate]} onValueChange={v=>setRate(v[0])} min={0} max={12} step={0.125}/>
              <div className="kv">Term <span>{term} yrs</span></div>
              <Slider value={[term]} onValueChange={v=>setTerm(v[0])} min={10} max={40} step={1}/>
              <div className="kv">Vacancy <span>{vac}%</span></div>
              <Slider value={[vac]} onValueChange={v=>setVac(v[0])} min={0} max={20} step={0.5}/>
              <div className="kv">Maintenance <span>{maint}%</span></div>
              <Slider value={[maint]} onValueChange={v=>setMaint(v[0])} min={0} max={20} step={0.5}/>
              <div className="kv">Mgmt <span>{mgmt}%</span></div>
              <Slider value={[mgmt]} onValueChange={v=>setMgmt(v[0])} min={0} max={20} step={0.5}/>
              <div className="kv">Rehab Budget <span>${rehab.toLocaleString()}</span></div>
              <Slider value={[rehab]} onValueChange={v=>setRehab(v[0])} min={0} max={200000} step={1000}/>
            </div>
            <div className="card" style={{padding:12}}>
              <b>Actions</b>
              <div className="grid" style={{marginTop:8}}>
                <Link className="link" href={`/analysis/${open.id}?address=${encodeURIComponent(open.address)}&city=${encodeURIComponent(open.city)}&state=${encodeURIComponent(open.state)}&zip=${encodeURIComponent(open.zip)}`}>Open detailed analysis →</Link>
                <button className="link" onClick={async()=>{
                  if(open.rentEstimate) return;
                  const url=`/api/deepfill?type=rent&address=${encodeURIComponent(open.address)}&city=${encodeURIComponent(open.city)}&state=${encodeURIComponent(open.state)}&zip=${encodeURIComponent(open.zip)}&beds=${open.beds}&baths=${open.baths}&sqft=${open.sqft}`;
                  const r=await fetch(url); const j=await r.json();
                  if(j?.ok && j.ai?.rentPoint){ open.rentEstimate = j.ai.rentPoint; open.rentSource='ai'; alert('AI rent filled.'); }
                }}>AI: fill missing rent</button>
                <button className="link" onClick={async()=>{
                  const url=`/api/deepfill?type=comps&address=${encodeURIComponent(open.address)}&city=${encodeURIComponent(open.city)}&state=${encodeURIComponent(open.state)}&zip=${encodeURIComponent(open.zip)}&beds=${open.beds}&baths=${open.baths}&sqft=${open.sqft}`;
                  const r=await fetch(url); const j=await r.json();
                  if(j?.ok){ alert('AI comps generated. Check analysis later.'); }
                }}>AI: generate comps</button>
              </div>
            </div>
          </div>
        </div>}
      </SheetContent>
    </Sheet>

    <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
      <SheetContent>
        <div style={{padding:16}}>
          <h3>All Filters</h3>
          <div className="grid grid-2">
            <Input placeholder="Beds ≥" />
            <Input placeholder="Baths ≥" />
            <Input placeholder="Sqft ≥" />
            <Input placeholder="DOM ≤" />
          </div>
          <div style={{marginTop:8,display:'flex',gap:8}}><Button onClick={()=>setFiltersOpen(false)}>Apply</Button><Button variant="ghost" onClick={()=>{}}>Reset</Button></div>
        </div>
      </SheetContent>
    </Sheet>
  </div>;
}

function CalcBlock({listing,assumed,dp,rate,term,rehab,vac,maint,mgmt}:{listing:Listing;assumed?:number;dp:number;rate:number;term:number;rehab:number;vac:number;maint:number;mgmt:number}){
  const price = assumed ?? listing.price;
  const down = (dp/100)*price;
  const loan = Math.max(price - down, 0);
  const pi = monthlyPI(loan, rate, term);
  const rent = listing.rentEstimate||0;
  const annualRent = rent*12;
  const vacancy = annualRent*(vac/100);
  const maintenance = annualRent*(maint/100);
  const management = annualRent*(mgmt/100);
  const taxes = price*0.015; // estimator
  const insurance = price*0.0035; // estimator
  const operating = vacancy + maintenance + management + taxes + insurance;
  const noi = annualRent - operating;
  const annualPI = pi*12;
  const cashFlowMo = (noi - annualPI)/12;
  const initialCash = down + rehab + price*0.03; // + closing costs (3%)
  const coc = initialCash>0 ? (cashFlowMo*12)/initialCash : 0;
  const cap = price? noi/price : 0;
  return <>
    <div className="metric"><div className="label">Monthly P&I</div><div className="val">{currency(pi)}</div><div className="small">Loan {currency(loan)} @ {rate}%/{term}y</div></div>
    <div className="metric"><div className="label">NOI (yr)</div><div className="val">{currency(noi)}</div><div className="small">Rent×12 − OpEx</div></div>
    <div className="metric"><div className="label">Cap Rate</div><div className="val">{pct(cap)}</div></div>
    <div className="metric"><div className="label">Cash Flow / mo</div><div className="val">{currency(cashFlowMo)}</div><div className="small">NOI − Debt ÷ 12</div></div>
    <div className="metric"><div className="label">CoC Return</div><div className="val">{pct(coc)}</div><div className="small">CF(yr) ÷ (Down+Rehab+CC)</div></div>
  </>;
}
