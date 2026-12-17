import {locale,t} from './i18n.js';
const day=86400000;
const iso=t=>new Date(t).toISOString().slice(0,10);
export const today=()=>iso(Date.now()-new Date().getTimezoneOffset()*60000);
export const add=(d,n)=>iso(Date.parse(d)+n*day);
export function shift(month,n){
  const d=new Date(month+'-01');
  return iso(d.setUTCMonth(d.getUTCMonth()+n)).slice(0,7);
}
export function start(month){
  const d=month+'-10', w=new Date(d).getUTCDay();
  return add(d,w===6?-1:w===0?1:0);
}
export function cycle(date){
  if(!date) return '';
  const m=date.slice(0,7);
  return date<start(m)?shift(m,-1):m;
}
export const week=date=>Math.floor((Date.parse(date)-Date.parse(start(cycle(date))))/(7*day));
export const sum=(rows,fn=r=>r.amount)=>rows.reduce((n,r)=>n+(fn(r)??0),0);
export const annual=r=>r.amount*({Settimanale:52,Mensile:12,Trimestrale:4,'Ogni 6 mesi':2,Annuale:1}[r.frequency]||1);
export const money=n=>(n/100).toLocaleString(locale,{style:'currency',currency:'EUR'});
export const tables=['expenses','income','subs','funds','categories','sources'];
export function validate(data){
  const fail=()=>{throw Error(t('Archivio Easy Finance non valido'))};
  if(data?.methods!==undefined&&(!Array.isArray(data.methods)||data.methods.some(m=>typeof m!=='string')))fail();
  const cents=n=>Number.isSafeInteger(n)&&Math.abs(n)<1e13;
  if(data?.version!==1||!Number.isInteger(data.settings?.year)||data.settings.year<1900||data.settings.year>9900||!cents(data.settings.budget)) fail();
  const ids=new Set();
  for(const item of Object.values(data.reviews??{})){
    if(typeof item?.notes!=='string'||!Array.isArray(item.tasks)||item.tasks.some(t=>typeof t?.text!=='string'||typeof t.done!=='boolean')) fail();
  }
  for(const key of tables){
    if(!Array.isArray(data[key])) fail();
    for(const r of data[key]){
      if(typeof r.name!=='string'||typeof r.id!=='string'||!/^[-\w]+$/.test(r.id)||ids.has(r.id)) fail();
      ids.add(r.id);
      if(['expenses','income'].includes(key)&&typeof r.date!=='string')fail();
      if(r.date&&(!/^\d{4}-\d\d-\d\d$/.test(r.date)||iso(r.date)!==r.date)) fail();
      if(!['categories','sources'].includes(key)&&r.amount!==null&&!cents(r.amount)) fail();
      if(r.value!=null&&!cents(r.value)) fail();
      for(const [k,v] of Object.entries(r)) if(v!=null&&!['amount','value','recurring'].includes(k)&&typeof v!=='string') fail();
    }
  }
  for(const [key,list] of [['expenses','categories'],['income','sources']]){
    const refs=new Set(data[list].map(r=>r.id));
    if(data[key].some(r=>r.ref&&!refs.has(r.ref))) fail();
  }
  return data;
}
