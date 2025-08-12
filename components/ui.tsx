
'use client';
import React from 'react';
export const Button = (p:React.ButtonHTMLAttributes<HTMLButtonElement> & {variant?:'default'|'ghost'})=>(
  <button {...p} className={(p.className||'')+' btn '+(p.variant==='ghost'?'ghost':'')}/>
);
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>((p,ref)=>(
  <input ref={ref} {...p} className={(p.className||'')+' input'}/>
)); Input.displayName='Input';
export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({className,...p}) => <div {...p} className={(className||'')+' card'} />;
export const Badge: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({className,...p}) => <span {...p} className={(className||'')+' badge'} />;
export const Sheet: React.FC<{open:boolean,onOpenChange?:(o:boolean)=>void,children:React.ReactNode}> = ({open,onOpenChange,children}) => open ? <div data-open onClick={()=>onOpenChange?.(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.35)',zIndex:50}}>{children}</div> : null;
export const SheetContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({className,...p}) => <div {...p} className={(className||'')+' card'} style={{position:'absolute',right:0,top:0,height:'100%',width:'min(560px,100%)',overflow:'auto'}}/>;
export const Slider: React.FC<{value:number[],onValueChange:(v:number[])=>void,min?:number,max?:number,step?:number}> = ({value,onValueChange,min=0,max=100,step=1}) => <input type="range" min={min} max={max} step={step} value={value[0]??0} onChange={e=>onValueChange([Number(e.target.value)])} style={{width:'100%'}}/>;
export function currency(n?: number){ if(n==null||Number.isNaN(n)) return '-'; return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n); }
export function pct(n?: number){ if(n==null||Number.isNaN(n)) return '-'; return `${(n*100).toFixed(1)}%`; }
export function monthlyPI(principal:number, annualRatePct:number, termYears:number){ const r=annualRatePct/100/12; const n=termYears*12; if(r===0) return principal/n; return (principal*r*Math.pow(1+r,n))/(Math.pow(1+r,n)-1); }
