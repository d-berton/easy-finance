const filterLabels={scope:'Periodo',filter:'Tipo di movimento',category:'Categoria o fonte',payment:'Pagamento',sort:'Ordina per'};

import {t,translate} from './i18n.js';
// Keep the form control as the source of truth for validation and submission.
export function styleMenus(root){
  for(const select of root.querySelectorAll('select')){
    const label=t(filterLabels[select.id]||select.parentElement.firstChild.textContent);
    const trigger=document.createElement('button');
    trigger.type='button';
    trigger.className='picker';
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.setAttribute('aria-expanded','false');
    select.hidden=true;
    select.before(trigger);
    function update(){
      const value=select.selectedOptions[0]?.textContent||'Seleziona…';
      trigger.textContent=value;
      trigger.setAttribute('aria-label',`${label}: ${value}`);
      trigger.removeAttribute('aria-invalid');
    }
    update();
    select.addEventListener('change',update);
    select.oninvalid=e=>{
      e.preventDefault();
      trigger.setAttribute('aria-invalid','true');
      trigger.focus();
    };
    trigger.onclick=()=>openMenu(select,trigger,label);
    trigger.onkeydown=e=>{
      if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();trigger.click()}
    };
  }
}

function openMenu(select,trigger,label){
  const menu=document.createElement('dialog');
  menu.className='pick-list';
  menu.setAttribute('aria-label',label);
  const options=Array.from(select.options,(option,index)=>{
    const item=document.createElement('button');
    item.type='button';
    item.textContent=option.textContent;
    item.setAttribute('aria-pressed',String(option.selected));
    item.onclick=()=>{
      menu.close();
      select.selectedIndex=index;
      select.dispatchEvent(new Event('change',{bubbles:true}));
      // Changing a movement filter rebuilds the whole filter bar.
      const next=select.id?document.getElementById(select.id)?.previousElementSibling:trigger;
      next?.focus({preventScroll:true});
    };
    menu.append(item);
    return item;
  });
  function position(){
    const rect=trigger.getBoundingClientRect();
    const width=Math.min(innerWidth-24,Math.max(230,rect.width));
    const below=innerHeight-rect.bottom-18,above=rect.top-18;
    const upwards=below<Math.min(320,menu.scrollHeight)&&above>below;
    Object.assign(menu.style,{
      width:width+'px',left:Math.max(12,Math.min(innerWidth-width-12,rect.left))+'px',
      top:upwards?'auto':rect.bottom+6+'px',bottom:upwards?innerHeight-rect.top+6+'px':'auto',
      maxHeight:Math.min(360,Math.max(100,upwards?above:below))+'px'
    });
  }
  menu.onkeydown=e=>{
    const index=options.indexOf(document.activeElement);
    const keys={ArrowDown:index+1,ArrowUp:index-1,Home:0,End:options.length-1};
    if(Object.hasOwn(keys,e.key)){
      e.preventDefault();options[(keys[e.key]+options.length)%options.length].focus();
    }
  };
  menu.onclick=e=>{if(e.target===menu)menu.close()};
  menu.onclose=()=>{
    trigger.setAttribute('aria-expanded','false');
    window.removeEventListener('resize',position);
    menu.remove();
  };
  trigger.setAttribute('aria-expanded','true');
  document.body.append(menu);
  menu.showModal();
  position();
  window.addEventListener('resize',position);
  options[select.selectedIndex]?.focus();
}

function dragPanel(handle,panel,drop){
  handle.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    e.preventDefault();
    const id=e.pointerId;
    handle.setPointerCapture(id);
    const ghost=document.createElement('div');
    ghost.className='drag-label';
    ghost.textContent=t(panel.dataset.panel);
    document.body.append(ghost);
    panel.classList.add('dragging');
    let target=null,x=e.clientX,y=e.clientY,frame;
    function track(){
      if(!panel.isConnected){finish(false);return}
      const speed=y<65?-12:y>innerHeight-65?12:0;
      if(speed)window.scrollBy(0,speed);
      ghost.style.left=Math.max(6,Math.min(innerWidth-ghost.offsetWidth-6,x-30))+'px';
      ghost.style.top=Math.max(6,y-56)+'px';
      const under=document.elementFromPoint(x,y)?.closest('[data-panel]');
      target?.classList.remove('drop-target');
      target=under!==panel?under:null;
      target?.classList.add('drop-target');
      frame=requestAnimationFrame(track);
    }
    function finish(commit){
      cancelAnimationFrame(frame);
      ghost.remove();panel.classList.remove('dragging');target?.classList.remove('drop-target');
      handle.onpointermove=handle.onpointerup=handle.onlostpointercapture=handle.onpointercancel=null;
      if(commit&&target)drop(target.dataset.panel);
    }
    handle.onpointermove=event=>{x=event.clientX;y=event.clientY};
    handle.onpointerup=event=>{
      if(event.pointerId!==id)return;
      x=event.clientX;y=event.clientY;cancelAnimationFrame(frame);track();finish(true);
    };
    handle.onlostpointercapture=handle.onpointercancel=()=>finish(false);
    track();
  };
}

export function arrange(main,view,show,render){
  const container=main.querySelector('.dashboard')||main;
  const key=(document.querySelector('#demo-bar').hidden?'cashly.layout.':'demo.layout.')+view;
  const panels=new Map();
  for(const panel of container.querySelectorAll(':scope > section')){
    const name=panel.querySelector('h2')?.textContent.replace(/ · \d{4}$/,'')||'Saldo del periodo';
    panel.dataset.panel=name;
    panels.set(name,panel);
  }
  const defaults=[...panels.keys()];
  const saved=JSON.parse(localStorage.getItem(key)||'{}');
  const extras=defaults.filter(name=>panels.get(name).hasAttribute('data-extra'));
  let order=[...new Set([...(saved.order||[]),...defaults])];
  const hidden=new Set(saved.hidden);
  for(const name of extras)if(!saved.order?.includes(name))hidden.add(name);
  const sizes={...saved.sizes};
  const modes=['Normale','Grande','Compatta'];
  const tools=document.createElement('div');
  tools.className='layout-tools';
  // At rest the controls close the page; while editing they move to the top, where they stick.
  function place(){
    if(!editing)container.append(tools);
    else if(container===main)main.querySelector('.tools').after(tools);
    else container.before(tools);
  }
  let editing=false;
  function action(parent,text,fn,label=text){
    const b=document.createElement('button');
    b.type='button';b.textContent=t(text);b.title=t(label);b.setAttribute('aria-label',t(label));
    b.onclick=fn;parent.append(b);return b;
  }
  function save(){
    localStorage.setItem(key,JSON.stringify({order,hidden:[...hidden],sizes}));
  }
  function gallery(){
    show('Aggiungi grafici','<p>Scegli una scheda da aggiungere a questa vista.</p><div class="gallery"></div>');
    const list=document.querySelector('.gallery');
    for(const name of [...new Set([...extras,...defaults])]){
      if(!hidden.has(name))continue;
      action(list,'＋ '+name,()=>{
        hidden.delete(name);order=order.filter(x=>x!==name);order.push(name);
        list.closest('dialog').close();
        if(!editing)save();
        draw();panels.get(name).scrollIntoView({block:'center'});
      });
    }
    if(!list.children.length)list.textContent=t('Hai già aggiunto tutte le schede disponibili.');
  }
  function move(name,to){
    const index=order.indexOf(to);
    order.splice(order.indexOf(name),1);order.splice(index,0,name);
    draw();panels.get(name).scrollIntoView({block:'nearest'});
  }
  function draw(){
    tools.replaceChildren();tools.classList.toggle('editing',editing);
    if(!editing){
      action(tools,'Personalizza grafici',()=>{editing=true;draw();tools.scrollIntoView()}).className='customize';
    }else{
      action(tools,'Annulla',render);
      action(tools,'Ripristina',()=>{
        order=[...defaults];hidden.clear();extras.forEach(n=>hidden.add(n));
        for(const k in sizes)delete sizes[k];draw();
      });
      action(tools,'Salva',()=>{save();editing=false;draw()}).className='apply-layout';
    }
    action(tools,'＋ Aggiungi grafici',gallery);
    const visible=order.filter(n=>panels.has(n)&&!hidden.has(n));
    for(const panel of panels.values())panel.remove();
    for(const [i,name] of visible.entries()){
      const panel=panels.get(name);
      panel.querySelector('.panel-tools')?.remove();
      const size=sizes[name]||0;
      panel.dataset.size=String(size);
      if(editing){
        const bar=document.createElement('div');bar.className='panel-tools';
        const grip=document.createElement('span');grip.textContent='⠿';grip.title=t('Trascina la scheda');
        bar.append(grip);dragPanel(grip,panel,to=>move(name,to));
        action(bar,'↑',()=>move(name,visible[i-1]),'Sposta su · '+name).disabled=!i;
        action(bar,'↓',()=>move(name,visible[i+1]),'Sposta giù · '+name).disabled=i===visible.length-1;
        action(bar,modes[size],()=>{sizes[name]=(size+1)%modes.length;draw()},'Cambia dimensione · '+name);
        action(bar,'−',()=>{hidden.add(name);draw()},'Rimuovi · '+name);
        panel.prepend(bar);
      }
      container.append(panel);
      if(!panel.dataset.localized){translate(panel);panel.dataset.localized='true'}
    }
    place();
  }
  draw();
}
