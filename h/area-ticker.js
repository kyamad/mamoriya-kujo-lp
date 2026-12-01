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
 function render(payload){
  const areas=orderedAreas(payload.areas,payload.prefecture);
  const key=payload.date+'|'+payload.revision+'|'+areas.map(a=>a.id+':'+a.label).join(',');if(key===last)return;last=key;
  track.replaceChildren();box.hidden=!areas.length;if(box.hidden)return;
  const group=document.createElement('div');group.className='mk-ticker__group';
  areas.forEach(a=>{const item=document.createElement('span');item.className='mk-ticker__item';const d=document.createElement('span');d.className='d';d.textContent=payload.date;const p=document.createElement('span');p.className='p';p.textContent=a.label;item.append(d,p);group.append(item)});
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
   const v=await r.json();if(!Array.isArray(v.areas)||!/^\d{2}\/\d{2}$/.test(v.date)||!v.areas.every(a=>typeof a.id==='string'&&typeof a.label==='string'))throw Error('Invalid');
   stamp=Date.now();failures=0;render(v);
  }catch{
   failures++;if(!stamp||Date.now()-stamp>120000){box.hidden=true;last='';}
  }finally{
   clearTimeout(timeout);inflight=false;
   if(!document.hidden)timer=setTimeout(refresh,failures?Math.min(30000,3000*2**Math.min(failures,4)):3000);
  }
 }
 if(box.dataset.mode==='preview'){
  const date=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',month:'2-digit',day:'2-digit'}).format(new Date());
  render({date,revision:0,prefecture:null,areas:[{id:'preview-tokyo',label:'東京都中野区',prefecture:'tokyo'},{id:'preview-kanagawa',label:'神奈川県横浜市',prefecture:'kanagawa'},{id:'preview-saitama',label:'埼玉県さいたま市',prefecture:'saitama'},{id:'preview-chiba',label:'千葉県千葉市',prefecture:'chiba'}]});
  return;
 }
 refresh();document.addEventListener('visibilitychange',()=>{clearTimeout(timer);if(!document.hidden)refresh()});
})();
