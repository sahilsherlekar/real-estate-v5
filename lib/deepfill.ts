
export function rentQueries({address,city,state,zip,beds,baths,sqft}:{address:string;city:string;state:string;zip:string;beds?:number;baths?:number;sqft?:number}){
  const place=[address,city,state,zip].filter(Boolean).join(", ");
  const bb=[beds?`${beds} bed`:"",baths?`${baths} bath`:""].filter(Boolean).join(" ");
  return [`${place} average rent ${bb}`,`${city} ${state} median rent ${zip}`,`${place} rent estimate ${sqft||''}`.trim()];
}
export function compsQueries({address,city,state,zip,beds,baths,sqft}:{address:string;city:string;state:string;zip:string;beds?:number;baths?:number;sqft?:number}){
  const place=[city,state,zip].filter(Boolean).join(" ");
  return [`recent sold comparable homes near ${address} ${place}`,`sold comps ${place} similar sqft ${sqft||''}`.trim()];
}
