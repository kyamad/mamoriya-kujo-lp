(()=>{
 const box=document.querySelector('[data-area-ticker]');if(!box)return;
 const track=box.querySelector('.hg-ticker__track');
 const endpoint=new URL('areas-api.php',location.hostname==='kyamad.github.io'?'https://mamoriya-kujo.com/':document.currentScript.src);
 let last='',active=null,stamp=0,inflight=false;
 function render(payload){
  const key=payload.date+'|'+payload.revision+'|'+payload.areas.map(a=>a.id).join(',');if(key===last)return;last=key;
  track.replaceChildren();box.hidden=!payload.areas.length;if(box.hidden)return;
  const group=document.createElement('div');group.className='hg-ticker__group';
  payload.areas.forEach(a=>{const item=document.createElement('span');item.className='hg-ticker__item';const d=document.createElement('span');d.className='d';d.textContent=payload.date;const p=document.createElement('span');p.className='p';p.textContent=a.label;item.append(d,p);group.append(item)});
  // Repeat very short lists too, so there is no empty gap on wide displays.
  while(group.children.length<8)payload.areas.forEach((a,i)=>group.append(group.children[i].cloneNode(true)));
  const copy=group.cloneNode(true);copy.setAttribute('aria-hidden','true');track.append(group,copy);
  requestAnimationFrame(()=>track.style.setProperty('--area-duration',Math.max(20,group.getBoundingClientRect().width/45)+'s'));
 }
 async function refresh(){if(inflight)return;inflight=true;try{const r=await fetch(endpoint,{cache:'no-store'});if(!r.ok)throw Error('Unavailable');const v=await r.json();if(!Array.isArray(v.areas)||!/^\d{2}\/\d{2}$/.test(v.date))throw Error('Invalid');active=v;stamp=Date.now();render(v);}catch{if(!stamp||Date.now()-stamp>120000){box.hidden=true;last='';}}finally{inflight=false}}
 refresh();setInterval(refresh,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
