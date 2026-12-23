import {today,add,shift,start,cycle,week,sum,annual,money,tables,validate} from './finance.js';
import {styleMenus,arrange} from './controls.js';
import {english,locale,t,translate,months,setLanguage} from './i18n.js';

const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog');
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const key='cashly.1';
let demo=false,sort='Recenti',filtersOpen=false;
const titles={home:'Oggi',log:'Movimenti',stats:'Analisi',more:'Altro',settings:'Impostazioni',expenses:'Spese',income:'Entrate',subs:'Abbonamenti',funds:'Investimenti',categories:'Categorie',sources:'Fonti di entrata'};
const singular={expenses:'Spesa',income:'Entrata',subs:'Abbonamento',funds:'Investimento',categories:'Categoria',sources:'Fonte'};
const methods=['Carta','Contanti','Bonifico','Apple Pay','Google Pay','PayPal','Revolut'];
const fields={
  expenses:['amount','name','ref','date','method','recurring','notes'],income:['amount','name','ref','date','notes'],
  categories:['name','kind'],sources:['name'],subs:['name','amount','frequency','status','date','notes'],
  funds:['name','isin','amount','value','date','link','notes'],settings:['year','budget']
};
const choices={method:methods,frequency:['Mensile','Settimanale','Trimestrale','Ogni 6 mesi','Annuale'],status:['Attivo','In pausa','Annullato'],kind:['Essenziale','Stile di vita','Crescita','Risparmi','Altro']};
const names={amount:'Importo (€)',name:'Nome',ref:'Categoria',date:'Data',method:'Metodo di pagamento',recurring:'Ricorrente',notes:'Note',kind:'Tipo',frequency:'Frequenza di rinnovo',status:'Stato',isin:'ISIN',value:'Valore attuale (€)',link:'Link al fondo',year:'Anno attivo',budget:'Budget settimanale (€)'};
const colors=['var(--accent)','#f59973','#53c9bc','#e681c4','#859aff','#deb94f','#95a6b9'];
const themes=['Sistema','Chiaro','Scuro'];
const designs={glass:'Liquid Glass',minimal:'Minimale'};
const browserColors={glass:['#eef0f8','#0a0914'],minimal:['#fafafa','#0e0e10']};
const accents={Viola:261,Blu:220,Acqua:177,Rosa:329,Corallo:12,Ambra:36};
const systemDark=matchMedia('(prefers-color-scheme: dark)');
let theme=localStorage.getItem('cashly.theme')||'Sistema';
let accent=localStorage.getItem('cashly.accent')||'Viola';
let design=localStorage.getItem('easy-finance.design')||'glass';
if(!Object.hasOwn(designs,design))design='glass';
if(!themes.includes(theme))theme='Sistema';
if(!Object.hasOwn(accents,accent))accent='Viola';
function applyLook(){
  const dark=theme==='Scuro'||(theme==='Sistema'&&systemDark.matches);
  document.documentElement.dataset.mode=dark?'dark':'light';
  document.documentElement.dataset.design=design;
  document.documentElement.style.setProperty('--h',accents[accent]);
  // Aqua and amber are too light at the shared lightness to carry text.
  document.documentElement.toggleAttribute('data-bright',accent==='Acqua'||accent==='Ambra');
  $('meta[name="theme-color"]').content=browserColors[design][+dark];
}
systemDark.addEventListener('change',()=>{applyLook();quickSettings()});
applyLook();
function swatches(){
  return `<div class="swatches">${Object.entries(accents).map(([name,h])=>`<button style="--tone:${h}" aria-label="${t(name)}" title="${t(name)}" aria-pressed="${accent===name}" data-go="accent:${name}">${accent===name?'✓':''}</button>`).join('')}</div>`;
}
function quickSettings(){
  const activeTheme=document.documentElement.dataset.mode==='dark'?'Scuro':'Chiaro';
  const icons={
    Chiaro:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    Scuro:'<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>',
  };
  const color=`${t('Colore')}: ${t(accent)}`;
  const designIcons={
    glass:'<path d="M12 3s7 7.2 7 11.5a7 7 0 0 1-14 0C5 10.2 12 3 12 3Z"/><path d="M8.5 14.5a3.5 3.5 0 0 0 3 3.5"/>',
    minimal:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16"/>',
  };
  $('#quick').innerHTML=`<div role="group" aria-label="${english?'Language':'Lingua'}">
    <button data-go="language:it" aria-label="Italiano" aria-pressed="${!english}">IT</button>
    <button data-go="language:en" aria-label="English" aria-pressed="${english}">EN</button></div>
    <div role="group" aria-label="${english?'Theme':'Tema'}">${Object.entries(icons).map(([name,icon])=>`<button data-go="theme:${name}" title="${t(name)}" aria-label="${t(name)}" aria-pressed="${name===activeTheme}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></button>`).join('')}</div>
    <div role="group" aria-label="Design">${Object.entries(designIcons).map(([name,icon])=>`<button data-go="design:${name}" title="${t(designs[name])}" aria-label="${t(designs[name])}" aria-pressed="${design===name}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></button>`).join('')}</div>
    <button data-go="palette" title="${color}" aria-label="${color}" aria-haspopup="dialog"><i></i></button>`;
  $('#settings').title=t('Impostazioni');
  $('#settings').setAttribute('aria-label',t('Impostazioni'));
}
function appearance(){
  return card('Aspetto',`<p>${english?'Language':'Lingua'}</p><div class="modes"><button data-go="language:it" aria-pressed="${!english}">Italiano</button><button data-go="language:en" aria-pressed="${english}">English</button></div><p>Design</p><div class="modes">${Object.entries(designs).map(([id,name])=>`<button data-go="design:${id}" aria-pressed="${design===id}">${name}</button>`).join('')}</div><p>${english?'Theme':'Tema'}</p><div class="modes">${themes.map(t=>`<button data-go="theme:${t}" aria-pressed="${theme===t}">${t}</button>`).join('')}</div>
    <p>Colore · ${accent}</p>${swatches()}`);
}
const label=m=>months[Number(m.slice(5))-1]+' '+m.slice(0,4);
const short=d=>d.slice(8)+'/'+d.slice(5,7);
const pct=(a,b)=>b?(100*a/b).toLocaleString(locale,{maximumFractionDigits:2})+'%':'—';
const empty={version:1,settings:{budget:25000,year:+cycle(today()).slice(0,4)},...Object.fromEntries(tables.map(k=>[k,[]]))};
let db=validate(JSON.parse(localStorage.getItem(key))??empty);
let page='home', month=cycle(today()), fullYear=false, filter='',query='',scope='month',category='',payment='';
const refs=k=>k==='expenses'?'categories':'sources';
const find=id=>[...db.categories,...db.sources].find(r=>r.id===id)?.name||t('Da assegnare');
const paymentMethods=()=>[...new Set([...methods,...(db.methods||[]),...db.expenses.map(r=>r.method).filter(Boolean)])];
const valid=r=>r.date&&r.ref&&r.amount!=null;
const all=()=>[...db.expenses,...db.income].sort((a,b)=>b.date.localeCompare(a.date));
const period=(k,p)=>db[k].filter(r=>valid(r)&&cycle(r.date).startsWith(p));
const button=(go,text)=>`<button data-go="${go}">${text}</button>`;
const card=(title,body)=>`<section>${title?`<h2>${title}</h2>`:''}${body}</section>`;
const line=(a,b)=>`<div class="line"><span>${a}</span><b>${b}</b></div>`;
const metric=(a,b)=>`<div><small>${a}</small><strong>${b}</strong></div>`;
const grid=(...items)=>`<div class="grid">${items.join('')}</div>`;
const bar=(a,b,color='var(--accent)')=>`<div class="track"><i style="width:${Math.min(100,Math.max(0,100*a/(b||1)))}%;background:${color}"></i></div>`;
const noData='<p>Nessun dato per questo periodo.</p>';
// Names often start with an emoji, which must not drive the alphabetical order.
const sortName=r=>String(r.name).replace(/^[^\p{L}\p{N}]+/u,'');
const byName=(a,b)=>sortName(a).localeCompare(sortName(b),english?'en':'it',{sensitivity:'base',numeric:true});
const sorted=list=>[...list].sort(byName);
const options=(items,v)=>items.map(x=>{
  const [id,name]=typeof x==='string'?[x,x]:[x.id,x.name];
  const custom=typeof x==='object'&&x.id&&('kind' in x||db.sources.includes(x)||db.categories.includes(x));
  const display=custom?name:english&&name==='Altro'?'Other':t(name);
  return `<option value="${esc(id)}" ${v===id?'selected':''}>${esc(display)}</option>`;
}).join('');
function save(next){
  try{
    if(demo){db=validate(next);hideToast();return true}
    const old=localStorage.getItem(key);
    if(old&&old!==JSON.stringify(db)) throw Error(t('Archivio aggiornato altrove. Ricarica Easy Finance.'));
    localStorage.setItem(key,JSON.stringify(validate(next)));
    db=next;
    hideToast();
    keep();
    return true;
  }catch(e){alert((english?'Save failed. ':'Salvataggio non riuscito. ')+e.message);return false}
}
// Ask once per session, while saving, so the browser can exempt the archive from automatic eviction.
let asked=false;
function keep(){
  if(asked||!navigator.storage?.persist)return;
  asked=true;
  navigator.storage.persisted().then(done=>done||navigator.storage.persist()).then(storageStatus,()=>{});
}
function storageStatus(){
  navigator.storage?.persisted?.().then(done=>{if($('#storage'))$('#storage').textContent=t(done?'Archiviazione persistente attiva':'Archiviazione persistente non attiva')});
}
function selector(){
  return `<div class="switch">${button('prev','‹')}${button('pick',fullYear?month.slice(0,4):label(month))}${button('next','›')}</div>`;
}
function balance(p){
  const out=sum(period('expenses',p)),inc=sum(period('income',p));
  return `<section class="hero"><small>Saldo del periodo <span>${p.length===4?p:short(start(p))+' – '+short(add(start(shift(p,1)),-1))}</span></small><h1>${money(inc-out)}</h1>${grid(metric('↙ Entrate',money(inc)),metric('↗ Spese',money(out)))}</section>`;
}
function groups(rows,by){
  const map=new Map();
  for(const r of rows){const k=by(r);map.set(k,(map.get(k)||0)+r.amount)}
  return [...map].sort((a,b)=>b[1]-a[1]);
}
const byRef=r=>r.ref||'';
function rank(rows,by,ring=false,limit=Infinity,drill=''){
  const data=groups(rows,by), total=sum(rows);
  if(!data.length)return noData;
  let angle=0;
  const stops=data.map(([,n],i)=>`${colors[i%7]} ${angle}% ${angle+=100*n/(total||1)}%`);
  const chart=ring&&total?`<div class="ring" style="background:conic-gradient(${stops.join(',')})"><b>${money(total)}</b></div>`:'';
  return chart+data.slice(0,limit).map(([k,n],i)=>{
    const ref=by===byRef?k:'';
    const name=`<i class="dot" style="background:${colors[i%7]}"></i><span translate="no">${esc(by===byRef?find(k):t(k))}</span> <small>${pct(n,total)}</small>`;
    const track=!ring?bar(n,data[0][1],colors[i%7]):'';
    return drill&&ref?`<button class="drill" data-go="drill:${ref}:${drill}"><span class="line"><span>${name}</span><b>${money(n)}</b></span>${track}</button>`:line(name,money(n))+track;
  }).join('');
}
function weekCard(){
  const now=today(),m=cycle(now),w=week(now),from=add(start(m),w*7),end=start(shift(m,1));
  const rows=period('expenses',m).filter(r=>week(r.date)===w),spent=sum(rows),budget=db.settings.budget;
  return card('Questa settimana',`<small>W${w+1} · ${short(from)} – ${short(add(from,6)<end?add(from,6):add(end,-1))} · ${rows.length} spese</small>`+line('Disponibile',money(budget-spent))+bar(spent,budget,spent>budget?'#cd614d':undefined)+line(`<small>${money(spent)} su ${money(budget)}</small>`,pct(spent,budget))+`<details><summary>Per categoria</summary>${rank(rows,byRef)}</details>`);
}
function row(k,r,grouped=false){
  let caption='',amount='',income=k==='income';
  if(k==='expenses'||income){
    const date=r.date?short(r.date)+'/'+r.date.slice(0,4):'Senza data';
    amount=r.amount==null?'—':(income?'+':'−')+money(r.amount);
    return `<button class="row transaction" data-go="edit:${k}:${r.id}">
      <span class="description" translate="no">${esc(r.name||t('Da completare'))}${r.recurring?` <small>${t('Ricorrente')}</small>`:''}</span>
      ${grouped?'':`<small class="date">${esc(date)}</small>`}<small class="category" translate="no">${esc(find(r.ref))}</small>
      <small class="payment">${esc(r.method||'—')}</small><b class="${income?'plus':''}">${amount}</b></button>`;
  }else if(k==='subs'){
    caption=[r.status,r.frequency,r.date&&t('Rinnovo')+' '+short(r.date),r.amount!=null&&`${money(annual(r)/12)}/${english?'month':'mese'} · ${money(annual(r))}/${english?'year':'anno'}`].filter(Boolean).join(' · ');
    amount=r.amount==null?'—':money(r.amount);
  }else if(k==='funds'){
    caption=[r.isin,r.value!=null&&`${money(r.value-r.amount)} · ${pct(r.value-r.amount,r.amount)}`,r.date].filter(Boolean).join(' · ');
    amount=r.value==null?'—':money(r.value);
  }else{
    const items=period(k==='categories'?'expenses':'income',String(db.settings.year)).filter(x=>x.ref===r.id);
    caption=[r.kind==='Altro'&&english?'Other':r.kind,`${items.length} movimenti`,items.length&&t('Media')+' '+money(sum(items)/items.length)].filter(Boolean).join(' · ');
    amount=money(sum(items));
  }
  return `<button class="row" data-go="edit:${k}:${r.id}"><span><span translate="no">${esc(r.name||t('Da completare'))}</span><small>${esc(caption)}</small></span><b class="${income?'plus':''}">${amount}</b></button>`;
}
function list(rows){return rows.map(r=>row(db.income.includes(r)?'income':'expenses',r)).join('')||noData}
function home(){
  const expenses=period('expenses',month),pending=all().filter(r=>!valid(r)).length;
  return selector()+(pending?`<aside>${button('pending',`${pending} movimenti da completare · esclusi dai totali ›`)}</aside>`:'')+
    `<div class="dashboard">`+balance(month)+(month===cycle(today())?weekCard():'')+card('Spese per categoria',rank(expenses,byRef,true,4,month)+button('stats','Esplora le spese →'))+
    card('Ultimi movimenti',list(all().filter(r=>cycle(r.date)===month).slice(0,5))+button('log','Vedi tutti →'))+'</div>';
}
function log(){
  const filters=grid(
    `<select id="scope">${options(['month','year','all','pending'].map((id,i)=>({id,name:['Mese selezionato',month.slice(0,4),'Tutto','Da completare'][i]})),scope)}</select>`,
    `<select id="filter">${options([{id:'',name:'Tutti i tipi'},...['Spese','Entrate','Ricorrenti','Piccole','Medie','Grandi']],filter)}</select>`,
    `<select id="category">${options([{id:'',name:'Categoria / fonte'},...sorted(db.categories),...sorted(db.sources)],category)}</select>`,
    `<select id="payment">${options([{id:'',name:'Pagamento'},...paymentMethods()],payment)}</select>`,
    `<label class="sorting">Ordina per<select id="sort">${options(['Recenti','Meno recenti','Importo maggiore','Importo minore'],sort)}</select></label>`);
  const active=[
    scope!=='month'&&['scope',{year:month.slice(0,4),all:'Tutto',pending:'Da completare'}[scope]],
    filter&&!['Entrate','Spese','Ricorrenti'].includes(filter)&&['filter',filter],
    category&&['category',find(category),true],
    payment&&['payment',payment],
    sort!=='Recenti'&&['sort',sort],
  ].filter(Boolean).map(([id,name,custom])=>{
    const text=custom?name:t(name);
    return `<button data-go="unset:${id}" aria-label="${t('Rimuovi filtro')}: ${esc(text)}"><span translate="no">${esc(text)}</span> ×</button>`;
  }).join('');
  return `<div class="search-row"><input type="search" id="query" aria-label="Cerca nei movimenti" placeholder="Cerca nei movimenti…" value="${esc(query)}">
      <button data-go="filters" aria-expanded="${filtersOpen}">${t('Filtri')} ${filtersOpen?'⌃':'⌄'}</button></div>
    <div id="chips"></div><div class="applied">${active}</div>
    <div class="ledger"><aside class="filters" data-open="${filtersOpen}"><div class="line"><b>Filtri</b>${button('log','Azzera')}</div><div class="filter-fields">${scope==='month'?selector():''}${filters}</div></aside><div id="results"></div></div>`;
}
const signed=n=>(n<0?'−':n>0?'+':'')+money(Math.abs(n));
const net=rows=>sum(rows.filter(valid),r=>db.income.includes(r)?r.amount:-r.amount);
function dayName(d){
  if(!d)return 'Senza data';
  if(d===today())return 'Oggi';
  if(d===add(today(),-1))return 'Ieri';
  return new Date(d).toLocaleDateString(locale,{weekday:'short',day:'numeric',month:'short',timeZone:'UTC',...(d.slice(0,4)!==today().slice(0,4)&&{year:'numeric'})});
}
function byDay(rows){
  const days=new Map();
  for(const r of rows)days.set(r.date,[...days.get(r.date)??[],r]);
  return [...days].map(([date,items])=>`<div class="day"><h3>${dayName(date)}</h3>${items.some(valid)?`<b>${signed(net(items))}</b>`:''}</div>`+
    items.map(r=>row(db.income.includes(r)?'income':'expenses',r,true)).join('')).join('');
}
function results(){
  const matches=all().filter(r=>{
    if(scope==='pending'&&valid(r)||scope==='month'&&cycle(r.date)!==month||scope==='year'&&!cycle(r.date).startsWith(month.slice(0,4)))return false;
    if(category&&r.ref!==category||payment&&r.method!==payment)return false;
    return [r.name,r.notes,r.method,t(r.method),find(r.ref)].join(' ').toLowerCase().includes(query.toLowerCase());
  });
  const accepts=(r,f)=>!f||(db.income.includes(r)?f==='Entrate':f==='Spese'||f===(r.amount>=50000?'Grandi':r.amount>=10000?'Medie':'Piccole')||f==='Ricorrenti'&&r.recurring);
  $('#chips').innerHTML=['','Entrate','Spese','Ricorrenti'].map(f=>`<button data-go="chip:${f}" aria-pressed="${filter===f}">${f||'Tutti'} <b>${matches.filter(r=>accepts(r,f)).length}</b></button>`).join('');
  const rows=matches.filter(r=>accepts(r,filter)),flat=sort.startsWith('Importo');
  if(sort==='Meno recenti')rows.reverse();
  if(flat)rows.sort((a,b)=>(a.amount-b.amount)*(sort==='Importo minore'?1:-1));
  const range={month:label(month),year:month.slice(0,4),all:'Tutto',pending:'Da completare'}[scope];
  const heading=`<div class="columns"><span>Movimento</span>${flat?'<span>Data</span>':''}<span>Categoria / fonte</span><span>Pagamento</span><span>Importo</span></div>`;
  $('#results').classList.toggle('by-day',!flat);
  $('#results').innerHTML=line(`${range} · ${rows.length} movimenti`,money(net(rows)))+(rows.length?heading+(flat?list(rows):byDay(rows)):noData);
  translate($('#chips'));translate($('#results'));
}
function trend(values,title){
  const max=Math.max(1,...values.flatMap(x=>[x.out,x.inc]));
  const bars=values.map(x=>{
    const info=`${x.name} · Entrate ${money(x.inc)} · Spese ${money(x.out)}`;
    return `<button data-go="${x.m.length===4?'year':'month'}:${x.m}" title="${info}" aria-label="${info}"><i class="in" style="height:${100*x.inc/max}%"></i><i class="out" style="height:${100*x.out/max}%"></i><small>${x.name.slice(0,4)===x.m?x.m:x.name.slice(0,3)}</small></button>`;
  }).join('');
  return card(title,`<small><i class="dot in"></i>Entrate　<i class="dot out"></i>Spese</small><div class="chart">${bars}</div>`+
    `<details><summary>Entrate, spese e saldo</summary>${values.map(x=>button(`${x.m.length===4?'year':'month'}:${x.m}`,line(x.name,money(x.inc-x.out))+`<small>+ ${money(x.inc)} / − ${money(x.out)} · Risparmio ${pct(x.inc-x.out,x.inc)}</small>`)).join('')}</details>`);
}
function columns(values,budget=0){
  const peak=Math.max(1,budget,...values.map(x=>x.amount));
  const mark=budget?`<div class="limit" style="bottom:${budget*100/peak}%"></div>`:'';
  return `<div class="chart single">${mark}${values.map(x=>`<div title="${x.name} · ${money(x.amount)}"><i class="out" style="height:${100*x.amount/peak}%"></i><small>${x.tick}</small></div>`).join('')}</div>`;
}
function annualCharts(y,expenses){
  const totals=(m,name)=>({m,name,inc:sum(period('income',m)),out:sum(period('expenses',m))});
  const monthly=months.map((name,i)=>totals(shift(y+'-01',i),name));
  const years=[2,1,0].map(n=>totals(String(+y-n),String(+y-n)));
  const leading=groups(expenses,byRef).slice(0,5).map(([ref])=>ref);
  const legend=[...leading.map(find),'Altre categorie'];
  const peak=Math.max(1,...monthly.map(x=>x.out));
  const stack=monthly.map(x=>{
    const parts=legend.map(()=>0);
    for(const row of expenses.filter(r=>cycle(r.date)===x.m)){
      const index=leading.indexOf(byRef(row));
      parts[index<0?leading.length:index]+=row.amount;
    }
    return `<button data-go="month:${x.m}" aria-label="${x.name} · ${money(x.out)}">${parts.map((v,j)=>`<i title="${esc(legend[j])}: ${money(v)}" style="height:${100*v/peak}%;background:${colors[j]}"></i>`).join('')}<small>${x.name.slice(0,3)}</small></button>`;
  }).join('');
  const breakdown=card('Spese mensili per categoria',expenses.length?`<small>Picco · ${money(peak)}</small><div class="chart stack">${stack}</div><div class="legend" translate="no">${legend.map((name,i)=>`<small><i class="dot" style="background:${colors[i]}"></i>${esc(i===leading.length?t(name):name)}</small>`).join('')}</div>`:noData);
  const ranking=monthly.filter(x=>x.out).sort((a,b)=>b.out-a.out);
  const comparison=years.slice().reverse().map(x=>line(x.name, money(x.inc-x.out))+`<small>Media spese mensili ${money(x.out/12)} · Risparmio ${pct(x.inc-x.out,x.inc)}</small>`).join('');
  return trend(monthly,`Entrate e spese · ${y}`)+breakdown+
    trend(years,'Confronto su tre anni')+card('Saldo per anno',comparison)+
    card('Classifica dei mesi',ranking.map(x=>line(x.name,money(x.out))+bar(x.out,peak)).join('')||noData)+
    card('Classifica delle categorie',rank(expenses,byRef,false,Infinity,y));
}
function curve(title,subtitle,points,compare=''){
  const values=points.flatMap(x=>[x.value,x.prev]).filter(Number.isFinite);
  if(!values.length)return card(title,noData);
  const min=Math.min(0,...values),max=Math.max(100,...values);
  const x=i=>60+i*286/(points.length-1),y=n=>12+120*(max-n)/(max-min);
  function series(key){
    const coords=points.flatMap((p,i)=>Number.isFinite(p[key])?[[x(i),y(p[key])]]:[]);
    if(!coords.length)return '';
    const path=coords.map(c=>c.join(',')).join(' ');
    const area=key==='value'?`<polygon points="${coords[0][0]},${y(0)} ${path} ${coords.at(-1)[0]},${y(0)}"/>`:'';
    return `<g class="${key}">${area}<polyline points="${path}"/>${coords.map(([cx,cy])=>`<circle cx="${cx}" cy="${cy}" r="${points.length>12?2:3.4}"/>`).join('')}</g>`;
  }
  const ticks=Array.from({length:6},(_,j)=>{
    const i=Math.round(j*(points.length-1)/5);
    return `<text x="${x(i)}" y="149">${points[i].tick}</text>`;
  }).join('');
  const scale=Array.from({length:5},(_,j)=>{
    const n=max-(max-min)*j/4;
    const amount=(n/100).toLocaleString(locale,{notation:'compact',maximumFractionDigits:1});
    return `<path d="M60 ${y(n)} H346"/><text class="axis" x="53" y="${y(n)+4}">${amount} €</text>`;
  }).join('');
  const svg=`<svg class="curve" role="img" aria-label="${title}" viewBox="0 0 360 156">
    ${scale}<path class="zero" d="M60 ${y(0)} H346"/>${series('prev')}${series('value')}${ticks}</svg>`;
  const fmt=n=>Number.isFinite(n)?money(n):'—';
  return card(title,`<small>${subtitle}</small>${svg}<div class="legend"><small><i class="dot out"></i>Periodo selezionato</small>${compare?`<small><i class="dot in"></i>${compare}</small>`:''}</div>`+
    `<details><summary>Vedi importi</summary>${points.map(p=>line(p.name,fmt(p.value)+(compare?`<small>${fmt(p.prev)}</small>`:''))).join('')}</details>`);
}
function spendingCurve(rows,p){
  const previous=shift(p,-1),past=period('expenses',previous),now=today();
  const points=[],end=start(shift(p,1));
  let total=0,old=0;
  for(let d=start(p);d<end;d=add(d,1)){
    const before=add(start(previous),points.length);
    total+=sum(rows.filter(r=>r.date===d));
    old+=sum(past.filter(r=>r.date===before));
    points.push({name:short(d),tick:d.slice(8),value:d<=now&&rows.length?total:null,
      prev:past.length&&before<start(p)&&before<=now?old:null});
  }
  return curve('Spese accumulate','Confronto per giorno del ciclo',points,past.length?label(previous):'');
}
function monthlySeries(){
  const first=fullYear?month.slice(0,4)+'-01':shift(month,-11);
  const current=cycle(today());
  return months.map((_,i)=>{
    const m=shift(first,i),items=period('expenses',m),income=period('income',m);
    return {name:label(m),tick:label(m).slice(0,3),future:m>current,out:sum(items),inc:sum(income),count:items.length};
  });
}
function monthlyCurve(data,title,fn){
  const points=data.map(p=>({...p,value:p.future?null:fn(p)}));
  const caption=`${data[0].name} – ${data.at(-1).name}`;
  return curve(title,caption,points);
}
function chartLibrary(){
  const p=fullYear?month.slice(0,4):month,rows=period('expenses',p);
  const data=monthlySeries();
  const weekdays=(english?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:['Lun','Mar','Mer','Gio','Ven','Sab','Dom']).map((name,i)=>({name,tick:name,
    amount:sum(rows.filter(r=>(new Date(r.date).getUTCDay()+6)%7===i))}));
  const extra=[
    monthlyCurve(data,'Saldo mensile',x=>x.inc-x.out),
    monthlyCurve(data,'Entrate mensili',x=>x.inc),
    monthlyCurve(data,'Spesa media per movimento',x=>x.count?x.out/x.count:null),
    card('Spese per giorno della settimana',rows.length?columns(weekdays)+`<details><summary>Totali per giorno</summary>${weekdays.map(d=>line(d.name,money(d.amount))).join('')}</details>`:noData),
    card('Spese per tipo di categoria',rank(rows,r=>db.categories.find(c=>c.id===r.ref)?.kind||'Altro'))
  ];
  if(page==='home')extra.unshift(monthlyCurve(data,'Andamento mensile delle spese',x=>x.out),spendingCurve(rows,month));
  return extra.map(html=>html.replace('<section>','<section data-extra>')).join('');
}
function stats(){
  const y=month.slice(0,4),p=fullYear?y:month,e=period('expenses',p),i=period('income',p),out=sum(e),inc=sum(i);
  const previous=fullYear?String(+y-1):shift(month,-1);
  const last=sum(period('expenses',previous));
  const max=[...e].sort((a,b)=>b.amount-a.amount)[0];
  const biggest=max?button('edit:expenses:'+max.id,line(`${t('Spesa più alta')} · <span translate="no">${esc(max.name)}</span>`,money(max.amount))):'';
  const views=`<div class="modes" role="group" aria-label="${t('Periodo')}">${[['month','Mese'],['year','Anno']].map(([id,name])=>`<button data-go="view:${id}" aria-pressed="${fullYear===(id==='year')}">${name}</button>`).join('')}</div>`;
  let html=`<div class="tools">${views}${selector()}${button('review','Note e riflessioni')}</div>`+balance(p)+card('In sintesi',grid(metric('Spese',e.length),metric('Risparmio',pct(inc-out,inc)),metric('Media per spesa',e.length?money(out/e.length):'—'),metric('Spese vs '+(fullYear?previous:label(previous)),pct(out-last,last)))+biggest);
  html+=monthlyCurve(monthlySeries(),'Andamento mensile delle spese',x=>x.out);
  if(fullYear)html+=annualCharts(y,e);
  if(!fullYear){
    html+=spendingCurve(e,p);
    const end=start(shift(p,1)),budget=db.settings.budget;
    const weekly=[],daily=[];
    for(let d=start(p);d<end;d=add(d,1)){
      daily.push({name:short(d),tick:daily.length%5?'':d.slice(8),amount:sum(e.filter(x=>x.date===d))});
    }
    let weeks='';
    for(let d=start(p),w=0;d<end;d=add(d,7),w++){
      const rows=e.filter(r=>week(r.date)===w),cost=sum(rows);
      weekly.push({name:short(d),tick:`W${w+1}`,amount:cost});
      weeks+=`<details><summary>W${w+1} · ${short(d)} · ${money(cost)}</summary>${rank(rows,r=>short(r.date))}${list(rows)}</details>`+bar(cost,budget,cost>budget?'#cd614d':undefined)+line('Residuo',money(budget-cost));
    }
    html+=card('Budget settimanale',`<small>Linea tratteggiata · ${money(budget)}</small>`+columns(weekly,budget)+`<details><summary>Dettaglio delle settimane</summary>${weeks}</details>`)+
      card('Spese giornaliere',`<small>Picco · ${money(Math.max(...daily.map(x=>x.amount)))}</small>`+columns(daily)+`<details><summary>Importi per giorno</summary>${daily.map(x=>line(x.name,money(x.amount))).join('')}</details>`)+
      card('Spese per categoria',rank(e,byRef,true,Infinity,p));
  }
  if(fullYear)html+=card('Spese per categoria',rank(e,byRef,true,Infinity,p))+card('Metodi di pagamento',rank(e,r=>r.method||'Non indicato',true));
  else html+=card('Metodi di pagamento',rank(e,r=>r.method||'Non indicato',true))+card('Dimensione delle spese',rank(e,r=>r.amount>=50000?'Grandi':r.amount>=10000?'Medie':'Piccole',true));
  return html+card('Fonti di entrata',rank(i,byRef,false,Infinity,p))+card('Frequenza',rank(e,r=>r.recurring?'Ricorrenti':'Occasionali'));
}
function review(){
  const p=fullYear?month.slice(0,4):month;
  const saved=db.reviews?.[p];
  const defaults=fullYear?['Ho raggiunto i miei obiettivi?','Cosa posso migliorare?']:['Ho rispettato il budget?','Qual è stata la mia migliore decisione finanziaria del mese?','Cosa mi ha sorpreso?','Una cosa da migliorare il mese prossimo','Importo risparmiato / investito questo mese'];
  const tasks=saved?.tasks?.length?saved.tasks:defaults.map(text=>({text,done:false}));
  show(fullYear?p:label(p),`<form>${tasks.map((task,i)=>`<label>${esc(task.text)}<input type="checkbox" name="t${i}" ${task.done?'checked':''}></label>`).join('')}<label>Note<textarea name="notes" rows="6">${esc(saved?.notes)}</textarea></label><button class="primary">Salva</button></form>`);
  $('form').onsubmit=e=>{
    e.preventDefault();const data=new FormData(e.target);
    const item={notes:data.get('notes'),tasks:tasks.map((t,i)=>({...t,done:data.has('t'+i)}))};
    if(save({...db,reviews:{...db.reviews,[p]:item}}))modal.close();
  };
}
function collection(k){
  const rows=db[k],active=rows.filter(r=>r.status==='Attivo'),valued=rows.filter(r=>r.value!=null),gain=sum(valued,r=>r.value-r.amount);
  let top=`<small>Anno attivo · ${db.settings.year}</small>`;
  if(k==='subs')top=card(`${active.length} attivi`,grid(metric('Al mese',money(sum(active,r=>Math.round(annual(r)/12)))),metric('All’anno',money(sum(active,annual)))));
  if(k==='funds')top=card('Portafoglio',grid(metric('Investito',money(sum(rows))),metric('Valore',money(sum(valued,r=>r.value))),metric('Guadagno / perdita',money(gain)),metric('Rendimento',pct(gain,sum(valued)))));
  let extra='';
  if(k==='subs'){
    const payments=period('expenses',String(db.settings.year)).filter(r=>/abbonamenti|subscriptions/i.test(find(r.ref))).sort((a,b)=>b.date.localeCompare(a.date));
    extra=card('Spese di abbonamento · '+db.settings.year,line('Registrate',money(sum(payments)))+list(payments));
  }
  return top+card('',button('edit:'+k,'＋ '+singular[k])+(['categories','sources'].includes(k)?sorted(rows):rows).map(r=>row(k,r)).join(''))+extra;
}
const restoreButton=()=>button('restore','Importa archivio Easy Finance');
const demoOptions=()=>`<div class="demo-options">${button('demo','Prova con dati di esempio')}<a href="demo.json" download="Easy-Finance-demo.json">Scarica JSON di test</a></div>`;
function enterDemo(data){
  db=validate(data);demo=true;
  month=cycle(all().find(valid)?.date||today());
  page='log';fullYear=false;resetFilters();remember('log');render();scrollTo(0,0);
}
function render(){
  quickSettings();
  $('#demo-bar').firstChild.data=t('Demo · dati di esempio')+' ';
  $('#demo-bar button').textContent=t('Esci dalla demo');
  $('#demo-bar').hidden=!demo;
  if(undoable&&undoable.after!==db)hideToast();
  $('#toast button').textContent=english?'Undo':'Annulla';
  const welcome=db===empty&&page!=='settings';
  $('header').toggleAttribute('data-welcome',welcome);
  $('.where').textContent=t(titles[page]);
  main.dataset.page=page;
  $('#settings').hidden=db===empty;
  $('nav').innerHTML=['home','log','add','stats','more'].map((k,i)=>`<button data-go="${k}" class="${k==='add'?'add':k===page?'selected':''}" aria-label="${titles[k]||'Aggiungi'}"><svg viewBox="0 0 24 24"><path d="${['M3 10L12 3L21 10V21H15V14H9V21H3Z','M4 7H20L16 3M20 17H4L8 21','M5 12H19M12 5V19','M4 20V12M12 20V4M20 20V8','M4 4H9V9H4ZM15 4H20V9H15ZM4 15H9V20H4ZM15 15H20V20H15Z'][i]}"/></svg>${titles[k]||''}</button>`).join('');
  if(welcome){
    main.innerHTML=`<section class="hero welcome"><small>Benvenuto in Easy Finance</small><h1>Il tuo mese,<br>in sintesi.</h1><p>Segui le spese e scopri quanto riesci a risparmiare. I dati restano su questo dispositivo.</p>${restoreButton()}${button('blank','Inizia da zero')}${demoOptions()}</section>${appearance()}`;
    $('nav').hidden=true;translate(main);return;
  }
  $('nav').hidden=false;
  const views={home,stats,log,more:()=>card('',tables.map(k=>button(k,line(titles[k],`${db[k].length} ›`))).join('')+button('settings','Impostazioni e backup →')),
    settings:()=>appearance()+card('Budget e calendario',button('edit:settings',line('Anno attivo',db.settings.year)+line('Budget settimanale',money(db.settings.budget)))+'<p>Il mese inizia il 10. Se cade di sabato, parte il venerdì prima. Se cade di domenica, parte il lunedì dopo.</p>')+card('Archivio locale','<p>Salva una copia prima di cambiare dispositivo. Importare un archivio sostituisce i dati locali.</p>'+button('backup','Esporta backup JSON')+restoreButton()+`<p id="offline"></p><p id="storage"></p>`)};
  main.innerHTML=(page==='home'?'':`<h1>${titles[page]}</h1>`)+(views[page]?.()??collection(page));
  if(page==='settings'){
    if(!demo)main.lastElementChild.insertAdjacentHTML('beforeend',demoOptions());
    else main.lastElementChild.innerHTML='<h2>Demo</h2><p>Le modifiche ai dati di esempio sono temporanee. Esci dalla demo per importare il tuo archivio.</p>'+button('backup','Esporta backup JSON')+button('leave','Esci dalla demo');
  }
  translate($('nav'));
  if(page==='home'||page==='stats'){
    (main.querySelector('.dashboard')||main).insertAdjacentHTML('beforeend',chartLibrary());
    arrange(main,page==='home'?'home':fullYear?'year':'month',show,render);
  }
  translate(main);
  styleMenus(main);
  if(page==='log'){
    results();$('#query').oninput=e=>{query=e.target.value;results()};
    for(const id of ['scope','filter','category','payment','sort'])$('#'+id).onchange=e=>{
      const v=e.target.value;
      if(id==='sort')sort=v;
      if(id==='scope')scope=v;if(id==='filter')filter=v;if(id==='category')category=v;if(id==='payment')payment=v;render();
    };
  }
  if($('#offline'))$('#offline').textContent=t(offline?'Accesso offline pronto':'Accesso offline non confermato');
  if($('#storage'))storageStatus();
}
function show(title,body){
  modal.className='';
  modal.innerHTML=`<div class="line"><h2>${title}</h2>${button('close','Chiudi')}</div>${body}`;
  translate(modal);styleMenus(modal);
  modal.showModal();modal.scrollTop=0;
  fitKeyboard();
}
// iOS keeps the layout viewport when the keyboard opens, which would leave the Save bar underneath it.
function fitKeyboard(){
  const view=window.visualViewport;
  if(!view)return;
  const covered=modal.open&&innerHeight-view.height*view.scale>120;
  Object.assign(modal.style,covered?{top:view.offsetTop+8+'px',bottom:'auto',marginTop:'0',maxHeight:view.height-16+'px'}:{top:'',bottom:'',marginTop:'',maxHeight:''});
}
window.visualViewport?.addEventListener('resize',fitKeyboard);
window.visualViewport?.addEventListener('scroll',fitKeyboard);
let undoable=null,toastTimer;
function hideToast(){clearTimeout(toastTimer);undoable=null;$('#toast').hidden=true}
function notify(text,before){
  hideToast();
  undoable={before,after:db};
  $('#toast').hidden=false;
  $('#toast span').textContent=text.split(' · ').map(t).join(' · ');
  toastTimer=setTimeout(hideToast,10000);
}
const cash=['amount','value','budget'];
function field(k,f,r){
  const v=r[f]??'',tag=`name="${f}"`,ref=f==='ref';
  const text=({income:{ref:'Fonte'},expenses:{notes:'Descrizione'},subs:{date:'Prossimo rinnovo'},funds:{name:'Fondo',date:'Ultimo aggiornamento',amount:'Importo investito (€)'}}[k]?.[f])||names[f];
  let input;
  if(ref||choices[f]){
    const items=ref?sorted(db[refs(k)]):f==='method'?paymentMethods():choices[f];
    input=`<select ${tag} ${f!=='method'?'required':''}><option value="">${t('Seleziona…')}</option>${options(items,v)}</select>`;
  }else if(cash.includes(f))input=`<input ${tag} inputmode="decimal" pattern="[0-9]+([,.][0-9]{1,2})?" placeholder="${english?'0.00':'0,00'}" value="${v===''?'':(v/100).toFixed(2).replace('.',english?'.':',')}" ${f==='value'?'':'required'}>`;
  else if(f==='recurring')input=`<input ${tag} type="checkbox" ${v?'checked':''}>`;
  else if(f==='notes')input=`<textarea ${tag}>${esc(v)}</textarea>`;
  else if(f==='year')input=`<input ${tag} required type="number" min="1900" max="9900" value="${v}">`;
  else input=`<input ${tag} type="${f==='date'?'date':f==='link'?'url':'text'}" value="${esc(v)}" ${f==='name'||f==='date'&&['expenses','income'].includes(k)?'required':''}>`;
  const create=ref?(k==='expenses'?'Nuova categoria':'Nuova fonte'):f==='method'?'Nuovo metodo':'';
  return `<label>${text}${input}</label>`+(create?`<button type="button" class="create-option" data-field="${f}">＋ ${create}</button>`:'');
}
function createOption(k,f){
  const select=modal.querySelector(`select[name="${f}"]`),opener=modal.querySelector(`.create-option[data-field="${f}"]`);
  const collection=f==='method'?'methods':refs(k);
  const title=f==='method'?'Nuovo metodo':k==='expenses'?'Nuova categoria':'Nuova fonte';
  const hidden=[...modal.children].slice(1),box=document.createElement('form');
  box.className='sub';
  box.innerHTML=`<h3>${title}</h3>${field(collection,'name',{})}${collection==='categories'?field(collection,'kind',{kind:'Altro'}):''}<div class="save-bar"><button type="button" class="cancel">Annulla</button><button class="primary">Salva</button></div>`;
  for(const el of hidden)el.hidden=true;
  modal.append(box);translate(box);styleMenus(box);
  const done=()=>{box.remove();for(const el of hidden)el.hidden=false;opener.focus()};
  box.querySelector('.cancel').onclick=done;
  box.onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(box),name=data.get('name').trim();
    if(!name)return alert(t('Inserisci un nome'));
    const same=[...select.options].find(o=>o.value&&o.text.toLowerCase()===name.toLowerCase());
    if(same)select.value=same.value;
    else{
      const id=crypto.randomUUID();
      const entry=f==='method'?name:{id,name,...(data.has('kind')?{kind:data.get('kind')}:{})};
      if(!save({...db,[collection]:[...(db[collection]||[]),entry]}))return;
      const after=f!=='method'&&[...select.options].find(o=>o.value&&byName({name},{name:o.text})<0);
      select.add(new Option(name,f==='method'?name:id,true,true),after||null);
    }
    done();select.dispatchEvent(new Event('change'));
  };
  box.querySelector('input').focus();
}
modal.oncancel=e=>{
  const cancel=modal.querySelector('.sub .cancel');
  if(cancel){e.preventDefault();cancel.click()}
};
function recent(k){
  const used=db[k].filter(r=>r.ref&&r.date).sort((a,b)=>b.date.localeCompare(a.date)).map(r=>r.ref);
  return [...new Set(used)].slice(0,4).map(id=>db[refs(k)].find(x=>x.id===id));
}
const extras=['method','recurring','notes'];
const saved={expenses:'Spesa salvata',income:'Entrata salvata',subs:'Abbonamento salvato',funds:'Investimento salvato',categories:'Categoria salvata',sources:'Fonte salvata'};
// A new entry being typed survives switching type and the detour through "Other…".
let drafts={};
const carried=['amount','name','date','notes'];
function typed(form,k){
  return Object.fromEntries(fields[k].map(f=>[f,f==='recurring'?form.elements[f].checked:form.elements[f].value]));
}
function fill(form,values){
  for(const [f,v] of Object.entries(values)){
    const input=form.elements[f];
    if(!input)continue;
    if(f==='recurring')input.checked=v;
    else if(input.tagName==='SELECT'){input.value=v;input.dispatchEvent(new Event('change'))}
    else input.value=v;
  }
  const details=form.querySelector('details');
  if(details&&(values.notes||values.recurring||values.method&&values.method!=='Carta'))details.open=true;
}
const common=values=>Object.fromEntries(carried.filter(f=>f in values).map(f=>[f,values[f]]));
function others(from){
  show('Aggiungi',tables.filter(x=>!['expenses','income'].includes(x)).map(x=>button('edit:'+x,singular[x])).join('')+button('draft:'+from,'‹ Torna al modulo'));
}
function edit(k,id,draft){
  const settings=k==='settings',movement=['expenses','income'].includes(k);
  const r=settings?db.settings:id?db[k].find(x=>x.id===id):{id:crypto.randomUUID(),date:today(),method:'Carta',status:'Attivo',frequency:'Mensile',kind:'Altro'};
  const main=fields[k].filter(f=>!movement||!extras.includes(f));
  const more=fields[k].filter(f=>movement&&extras.includes(f));
  const chips=movement?recent(k):[];
  const quick=chips.length?`<div class="recent" role="group" aria-label="${t('Usate di recente')}">${chips.map(x=>`<button type="button" data-ref="${x.id}" translate="no">${esc(x.name)}</button>`).join('')}</div>`:'';
  const kinds=movement&&!id?`<div class="modes kinds" role="group" aria-label="${t('Tipo')}">${[['expenses','Spesa'],['income','Entrata'],['other','Altro…']].map(([x,name])=>`<button type="button" data-kind="${x}" aria-pressed="${x===k}">${name}</button>`).join('')}</div>`:'';
  const body=main.map(f=>{
    const html=field(k,f,r);
    return f==='ref'&&movement?html.replace('</label>','</label>'+quick):html;
  }).join('')+(more.length?`<details class="more-fields"${r.recurring||r.notes?' open':''}><summary>Altri dettagli</summary>${more.map(f=>field(k,f,r)).join('')}</details>`:'');
  show(singular[k]||titles[k],`<form>${kinds}${body}${id?button('delete','Elimina').replace('<button','<button type="button"'):''}<div class="save-bar"><button class="primary" type="submit">Salva</button></div></form>`);
  modal.className='with-save';
  const form=modal.querySelector('form'),select=form.querySelector('select[name=ref]');
  for(const b of form.querySelectorAll('.create-option'))b.onclick=()=>createOption(k,b.dataset.field);
  if(select){
    const mark=()=>{for(const b of form.querySelectorAll('[data-ref]'))b.setAttribute('aria-pressed',b.dataset.ref===select.value)};
    select.addEventListener('change',mark);mark();
    for(const b of form.querySelectorAll('[data-ref]'))b.onclick=()=>{select.value=b.dataset.ref;select.dispatchEvent(new Event('change'))};
  }
  for(const b of form.querySelectorAll('[data-kind]'))b.onclick=()=>{
    const kind=b.dataset.kind;
    if(kind===k)return;
    const values=typed(form,k);
    drafts={...drafts,[k]:values,common:common(values),from:k};
    modal.close();
    if(kind==='other')others(k);
    else edit(kind,undefined,{...drafts[kind],...drafts.common});
  };
  if(!id&&draft)fill(form,draft);
  if(movement&&!id)form.elements.amount.focus();
  form.onsubmit=e=>{
    e.preventDefault();const data=new FormData(e.target),item=id||settings?{...r}:{id:r.id},before=db;
    for(const f of fields[k]){
      const v=data.get(f)?.trim();
      item[f]=cash.includes(f)?v?Math.round(Number(v.replace(',','.'))*100):null:f==='year'?Number(v):f==='recurring'?data.has(f):v;
    }
    if(!settings&&!item.name)return alert(t('Inserisci un nome'));
    if(!save({...db,[k]:settings?item:id?db[k].map(x=>x.id===id?item:x):[item,...db[k]]}))return;
    if(settings)month=item.year+month.slice(4);
    modal.close();render();
    if(!settings&&!id){
      const elsewhere=movement&&!cycle(item.date).startsWith(fullYear?month.slice(0,4):month);
      notify(saved[k]+(elsewhere?' · '+label(cycle(item.date)):''),before);
      // A category or source was a detour: go back to the movement left open.
      if(['categories','sources'].includes(k)&&drafts.from)edit(drafts.from,undefined,{...drafts[drafts.from],...drafts.common});
    }
  };
  if(id)$('[data-go="delete"]').onclick=()=>{
    if(all().some(x=>x.ref===id))return alert(t('Voce in uso. Riassegna prima i movimenti collegati.'));
    if(confirm(t('Eliminare questa voce?'))&&save({...db,[k]:db[k].filter(x=>x.id!==id)})){modal.close();render()}
  };
}
function resetFilters(){filter=query=category=payment='';scope='month';sort='Recenti'}
// History entries let the Android back gesture return to the previous screen. Main tabs replace each other above Today,
// and opening a screen already in the trail goes back to it, so the stack stays short and Today is always the root.
const nested=['expenses','income','subs','funds','categories','sources','settings'];
function remember(key){
  const now=history.state??{key:'home',trail:[]},trail=now.trail??[],index=trail.indexOf(key),entry={key,page,filter,scope,trail};
  if(index>=0)history.go(index-trail.length);
  else if(key===now.key||trail.length&&!nested.includes(key)&&!nested.includes(now.key))history.replaceState(entry,'');
  else history.pushState({...entry,trail:[...trail,now.key]},'');
}
function navigate(target){
  const [action,k,id]=target.split(':');
  if(action==='delete')return;
  if(unwinding){queued=()=>navigate(target);return}
  if(action==='close'&&modal.querySelector('.sub'))return modal.querySelector('.sub .cancel').click();
  if(action==='undo'){
    const last=undoable;hideToast();
    if(last&&last.after===db&&save(last.before))render();
    return;
  }
  const adding=modal.open;
  modal.close();
  if(action==='close')return;
  if(action==='draft')return edit(k,undefined,{...drafts[k],...drafts.common});
  if(action==='palette')return show(`${t('Colore')} · ${t(accent)}`,swatches());
  if(action==='language'){
    localStorage.setItem('easy-finance.language',k);
    setLanguage(k);render();return;
  }
  if(action==='chip'){filter=k;render();return}
  if(action==='filters'){filtersOpen=!filtersOpen;render();return}
  if(action==='unset'){
    const index=[...main.querySelectorAll('.applied button')].findIndex(b=>b.dataset.go===target);
    if(k==='scope')scope='month';if(k==='filter')filter='';if(k==='category')category='';if(k==='payment')payment='';if(k==='sort')sort='Recenti';
    render();
    const toggle=$('[data-go="filters"]');
    (main.querySelectorAll('.applied button')[index]??(toggle.offsetParent?toggle:$('.filters [data-go="log"]'))).focus({preventScroll:true});
    return;
  }
  if(action==='drill'){
    // The chart entry keeps its period and position, so Back returns to it.
    history.replaceState({...history.state,month,fullYear,scroll:scrollY},'');
    const {key:from,trail=[]}=history.state;
    page='log';resetFilters();category=k;fullYear=false;
    scope=id.length===4?'year':'month';month=id.length===4?id+month.slice(4):id;
    history.pushState({key:'drill',page,filter,scope,category,month,trail:[...trail,from]},'');
    render();scrollTo(0,0);return;
  }
  if(action==='demo')return fetch('./demo.json').then(r=>r.json()).then(enterDemo).catch(()=>alert(t('Demo non disponibile. Riapri l’app online.')));
  if(action==='leave'){location.reload();return}
  if(action==='design'){
    design=k;localStorage.setItem('easy-finance.design',k);
    applyLook();render();return;
  }
  if(action==='theme'||action==='accent'){
    if(action==='theme')theme=k;else accent=k;
    localStorage.setItem('cashly.'+action,k);
    applyLook();render();return;
  }
  if(action==='review')return review();
  if(action==='restore')return $('#restore').click();
  if(action==='backup'){
    const a=document.createElement('a');a.download=`Easy-Finance-${demo?'demo-':''}${today()}.json`;
    a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return;
  }
  if(action==='blank'){
    if(!save({...empty,categories:[{id:crypto.randomUUID(),name:t('Varie'),kind:'Altro'}],sources:[{id:crypto.randomUUID(),name:t('Stipendio')}]}))return;
  }else if(action==='edit'){
    if(!adding)drafts={};
    return edit(k,id,adding&&['subs','funds'].includes(k)&&!id?drafts.common:undefined);
  }else if(action==='add'){drafts={};return edit('expenses')}
  else if(action==='pick')return show('Seleziona ciclo',button('home','Oggi')+grid(...months.map((m,i)=>button('month:'+shift(month.slice(0,4)+'-01',i),m))));
  else if(action==='month'){month=k;fullYear=false}
  else if(action==='year'){month=k+month.slice(4);fullYear=true}
  else if(action==='view'){
    if(fullYear===(k==='year'))return;
    fullYear=!fullYear;if(fullYear)month=db.settings.year+month.slice(4);
  }
  else if(action==='prev'||action==='next')month=shift(month,(action==='prev'?-1:1)*(fullYear?12:1));
  else{
    // History changes wait until the panel entries are gone.
    if(history.state?.layer){queued=()=>navigate(target);sync();return}
    page=action==='pending'?'log':action;fullYear=false;resetFilters();
    if(action==='pending')scope='pending';
    if(page==='home')month=cycle(today());
    if(page==='expenses'||page==='income'){filter=titles[page];scope='all';page='log'}
    remember(action);
  }
  render();scrollTo(0,0);
}
document.onclick=e=>{const b=e.target.closest('[data-go]');if(b)navigate(b.dataset.go)};
$('#restore').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    const data=validate(JSON.parse(await file.text()));
    if(data.demo===true)return enterDemo(data);
    if(!confirm(english?`Import ${data.expenses.length} expenses and ${data.income.length} income entries?${db===empty?'':' Current data will be replaced. Export a backup first.'}`:`Importare ${data.expenses.length} spese e ${data.income.length} entrate?${db===empty?'':' I dati attuali saranno sostituiti. Esporta prima un backup.'}`))return;
    if(save(data))navigate('home');
  }catch{alert(t('File non valido. Scegli un archivio JSON di Easy Finance.'))}
};
let offline=false;
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
  offline=true;if($('#offline'))$('#offline').textContent=t('Accesso offline pronto');
}).catch(()=>{});
let lastDay=today();
document.onvisibilitychange=()=>{
  if(!document.hidden&&lastDay!==today()&&!modal.open){if(month===cycle(lastDay))month=cycle(today());lastDay=today();render()}
};
// Every open panel owns a history entry, so Back closes just that panel and leaves the page where it is.
let unwinding=false,queued=null;
const layers=()=>document.querySelectorAll('dialog[open],dialog[open] .sub').length;
function sync(){
  if(unwinding)return;
  const want=layers(),have=history.state?.layer??0;
  for(let i=have+1;i<=want;i++)history.pushState({...history.state,layer:i},'');
  if(want<have){unwinding=true;history.go(want-have)}
}
function closePanels(keep){
  while(layers()>keep){
    const menu=document.querySelector('dialog.pick-list[open]'),sub=modal.querySelector('.sub .cancel');
    if(menu)menu.close();else if(sub)sub.click();else modal.close();
  }
}
new MutationObserver(sync).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
history.scrollRestoration='manual';
if(history.state?.trail?.length){
  ({page,filter='',scope='month',category='',month=month}=history.state);
  if(![...db.categories,...db.sources].some(x=>x.id===category))category='';
}
else history.replaceState({key:'home',page:'home',filter:'',scope:'month',trail:[]},'');
addEventListener('popstate',({state})=>{
  if(unwinding){
    unwinding=false;
    const next=queued;queued=null;
    next?next():sync();
    return;
  }
  const depth=state?.layer??0;
  if(layers()>depth)return closePanels(depth);
  // Forward into a panel that is no longer open.
  if(depth){unwinding=true;history.go(-depth);return}
  const {page:p='home',filter:f='',scope:s='month',category:c=''}=state??{};
  const chart=state?.scroll!==undefined;
  if(chart){const {month:m,fullYear:y,scroll,...rest}=state;history.replaceState(rest,'')}
  if(p===page&&f===filter&&s===scope&&c===category)return;
  resetFilters();page=p;filter=f;scope=s;category=c;fullYear=!!state?.fullYear;
  month=state?.month??(page==='home'?cycle(today()):month);
  render();scrollTo(0,state?.scroll??0);
});
render();
sync();
