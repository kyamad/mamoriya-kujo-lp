(()=>{
 const box=document.querySelector('[data-area-ticker]');if(!box)return;
 const track=box.querySelector('.mk-ticker__track');
 const endpoint=new URL('areas-api.php',document.currentScript.src);
 // One random anchor per page visit; polling never reshuffles an unchanged list.
 const randomStart=Math.random();
 let last='',stamp=0,inflight=false,timer=null,failures=0;
 function orderedAreas(areas,prefecture){
  if(!areas.length)return areas;
  const preferred=areas.filter(a=>a.prefecture===prefecture);
  if(prefecture&&preferred.length)return preferred.concat(areas.filter(a=>a.prefecture!==prefecture));
  const start=Math.floor(randomStart*areas.length);
  return areas.slice(start).concat(areas.slice(0,start));
 }
 let display={};
 function applyDisplay(){
  document.querySelectorAll('[data-display-section]').forEach(el=>{
   const ready=el.hasAttribute('data-media')?!!el.querySelector('img[src]'):el.dataset.displayReady!=='false';
   el.hidden=display[el.dataset.displaySection]!==true||!ready;
  });
 }
 document.addEventListener('mamoriya:content-ready',applyDisplay);
 function render(payload){
  display=payload.display||{};applyDisplay();
  // Presentation and data availability are independent.
  const areas=orderedAreas(payload.areas,payload.prefecture).flatMap(area=>Array.isArray(area.animals)?area.animals.map(animal=>({...area,id:area.id+':'+animal,animal})):[area]);
  const key=payload.date+'|'+payload.revision+'|'+areas.map(a=>a.id+':'+a.label).join(',');if(key===last)return;last=key;
  track.replaceChildren();box.hidden=!areas.length;if(box.hidden)return;
  const group=document.createElement('div');group.className='mk-ticker__group';
  areas.forEach(a=>{const item=document.createElement('span');item.className='mk-ticker__item';const d=document.createElement('span');d.className='d';d.textContent=payload.date;const p=document.createElement('span');p.className='p';p.textContent=a.label;item.append(d,p);if(a.animal){const animal=document.createElement('span');animal.className='a';animal.textContent=a.animal;item.append(animal)}group.append(item)});
  while(group.children.length<8)areas.forEach((a,i)=>group.append(group.children[i].cloneNode(true)));
  const copy=group.cloneNode(true);copy.setAttribute('aria-hidden','true');track.append(group,copy);
  // Restart at the chosen area after a saved change (not on unchanged polling).
  track.style.animation='none';
  requestAnimationFrame(()=>{track.style.setProperty('--area-duration',Math.max(20,group.getBoundingClientRect().width/45)+'s');track.style.animation='';});
 }
 async function refresh(){
  clearTimeout(timer);if(inflight||document.hidden)return;inflight=true;
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),5000);
  try{
   const r=await fetch(endpoint,{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('Unavailable');
   const v=await r.json();if(!Array.isArray(v.areas)||!/^\d{2}\/\d{2}$/.test(v.date)||!v.areas.every(a=>typeof a.id==='string'&&typeof a.label==='string'&&(!a.animals||Array.isArray(a.animals)&&a.animals.every(n=>typeof n==='string'))))throw Error('Invalid');
   stamp=Date.now();failures=0;render(v);
  }catch{
   failures++;if(!stamp||Date.now()-stamp>120000){box.hidden=true;last='';}
  }finally{
   clearTimeout(timeout);inflight=false;
   if(!document.hidden)timer=setTimeout(refresh,failures?Math.min(30000,3000*2**Math.min(failures,4)):3000);
  }
 }
 if(box.dataset.mode==='preview'){
  // Preview settings stay in this browser and never call production APIs.
  const base=new URL('manage-preview/',document.currentScript.src);
  Promise.all([fetch(new URL('areas.json',base)).then(r=>r.json()),fetch(new URL('settings-schema.json',base)).then(r=>r.json())]).then(([catalog,schema])=>{
   const update=()=>{let state={};try{state=JSON.parse(localStorage.getItem('mamoriya-i-admin-preview-v2')||'{}')}catch{}
    const date=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',month:'2-digit',day:'2-digit'}).format(new Date());
    const areas=catalog.flatMap(pref=>pref.areas.filter(area=>!Array.isArray(state.ids)||state.ids.includes(area.id)).map(area=>({id:area.id,label:pref.name+area.name,prefecture:pref.id,animals:schema.animals.filter(animal=>!Array.isArray(state.areaAnimals?.[area.id])||state.areaAnimals[area.id].includes(animal.id)).map(animal=>animal.label)})));
    render({date,revision:state.revision||0,prefecture:null,areas,display:state.display||{}});
   };
   update();setInterval(update,3000);window.addEventListener('storage',update);
  }).catch(()=>{box.hidden=true;});
  return;
 }
 refresh();document.addEventListener('visibilitychange',()=>{clearTimeout(timer);if(!document.hidden)refresh()});
})();
