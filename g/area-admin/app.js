const $=s=>document.querySelector(s);
const data=await fetch('areas.json').then(r=>{if(!r.ok)throw Error('地域データを読み込めません');return r.json()}).catch(e=>{$('.shell').innerHTML='<p class="error">地域データを読み込めませんでした。ページを再読み込みしてください。</p>';throw e});
const areas=data.flatMap(p=>p.areas.map(a=>({...a,pref:p.name})));const valid=new Set(areas.map(a=>a.id));
let csrf='';
async function api(payload){const r=await fetch('api.php',payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,csrf})}:{cache:'no-store'});const v=await r.json();if(!r.ok)throw Error(v.error||'通信できませんでした。');if(v.csrf)csrf=v.csrf;return v;}
let saved;
try{saved=(await api()).state;}catch(e){$('.shell').innerHTML='<p class="error">設定を読み込めませんでした。再ログインしてお試しください。</p><a href="login.php">ログイン画面へ</a>';throw e;}
let draft=new Set(saved.ids),current='tokyo',bannerKey='',saving=false;
const date=()=>new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'2-digit',day:'2-digit'}).format(new Date());
const time=value=>new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(value));
const selected=(ids)=>areas.filter(a=>ids.has(a.id));
const countPref=p=>p.areas.filter(a=>draft.has(a.id)).length;
function banner(ids){const key=date()+'|'+[...ids].sort().join(',');if(key===bannerKey)return;bannerKey=key;const target=$('#ticker'),items=selected(ids);target.classList.toggle('no-banner',!items.length);if(!items.length){target.innerHTML='受付エリアがないため、バナーは非表示です。';return}
 const pills=items.map(a=>`<span class="ticker-item"><time>${date()}</time>${a.pref}${a.name}</span>`).join('');target.innerHTML=`<span class="ticker-label">受付中</span><div class="ticker-clip"><div class="ticker-track"><div style="display:flex;gap:10px">${pills}</div><div style="display:flex;gap:10px" aria-hidden="true">${pills}</div></div></div>`;
 target.querySelector('.ticker-track').style.animationDuration=Math.max(20,items.length*5)+'s';
 target.setAttribute('aria-label','本日の受付エリア '+items.map(a=>a.pref+a.name).join('、'));
}
function changes(){return areas.filter(a=>draft.has(a.id)!==saved.ids.includes(a.id)).length}
function renderTabs(){ $('#tabs').innerHTML=data.map(p=>`<button role="tab" id="tab-${p.id}" aria-selected="${current===p.id}" aria-controls="groups" tabindex="${current===p.id?0:-1}" class="pref-tab" data-pref="${p.id}">${p.name}</button>`).join('') }
function renderGroups(){const pref=data.find(p=>p.id===current),q=$('#search').value.trim();$('#pref-title').textContent=pref.name;$('#groups').setAttribute('role','tabpanel');$('#groups').setAttribute('aria-labelledby','tab-'+current);
 $('#all-on').textContent=pref.name+'をすべてON';$('#all-off').textContent=pref.name+'をすべてOFF';
 const shown=pref.areas.filter(a=>!q||a.name.includes(q));
 $('#empty').hidden=shown.length!==0;
 $('#groups').innerHTML=[...new Set(shown.map(a=>a.group))].map(group=>{const list=shown.filter(a=>a.group===group),all=pref.areas.filter(a=>a.group===group),n=all.filter(a=>draft.has(a.id)).length;return `<section class="group"><div class="group-head"><h3>${group}</h3><button data-group="${group}">${n===all.length?'まとめてOFF':'まとめてON'}</button></div><div class="area-grid">${list.map(a=>`<button class="area-btn" data-area="${a.id}" aria-pressed="${draft.has(a.id)}" aria-label="${pref.name}${a.name}"><span>${group.endsWith('市')?a.name.slice(group.length):a.name}</span><span class="state" aria-hidden="true">${draft.has(a.id)?'ON':'OFF'}</span></button>`).join('')}</div></section>`}).join('')}
function status(){const n=changes();$('#status-text').textContent=n?`${n} エリアの変更が未保存です`:'変更はすべて保存済みです';$('.save-status').classList.toggle('dirty',n>0);$('#saved-at').textContent=saved.at?'最終保存 '+time(saved.at):'初期設定：全エリアON';$('#save').disabled=!n;$('#undo').disabled=!n;$('#change-count').textContent=n?'('+n+')':'';$('.draft-badge').textContent=n?'未保存のプレビュー':'保存済み';banner(draft)}
function render(){renderTabs();renderGroups();status()}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3200)}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-pref]');if(!b)return;current=b.dataset.pref;$('#search').value='';render();$('#tab-'+current).focus()});
$('#tabs').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();let i=data.findIndex(p=>p.id===current);i=e.key==='Home'?0:e.key==='End'?3:(i+(e.key==='ArrowRight'?1:3))%4;current=data[i].id;$('#search').value='';render();$('#tab-'+current).focus()});
$('#groups').addEventListener('click',e=>{const b=e.target.closest('[data-area],[data-group]');if(!b)return;if(b.dataset.area){draft.has(b.dataset.area)?draft.delete(b.dataset.area):draft.add(b.dataset.area)}else{const list=data.find(p=>p.id===current).areas.filter(a=>a.group===b.dataset.group),all=list.every(a=>draft.has(a.id));list.forEach(a=>all?draft.delete(a.id):draft.add(a.id))}const id=b.dataset.area,group=b.dataset.group;render();const next=id?document.querySelector(`[data-area="${id}"]`):document.querySelector(`[data-group="${group}"]`);next?.focus()});
$('#search').addEventListener('input',renderGroups);$('#clear-filter').addEventListener('click',()=>{$('#search').value='';renderGroups()});
for(const state of ['on','off'])$('#global-'+state).addEventListener('click',()=>{draft=state==='on'?new Set(areas.map(a=>a.id)):new Set();render()});
for(const state of ['on','off'])$('#all-'+state).addEventListener('click',()=>{data.find(p=>p.id===current).areas.forEach(a=>state==='on'?draft.add(a.id):draft.delete(a.id));render()});
$('#save').addEventListener('click',async()=>{if(saving)return;saving=true;$('#save').disabled=true;try{const v=await api({action:'save',ids:[...draft],revision:saved.revision});saved=v.state;render();toast(saved.ids.length?'LPの対応エリアを更新しました':'全地域をOFFにしました。LPのバナーは非表示になります。');}catch(e){toast(e.message);}finally{saving=false;$('#save').disabled=!changes();}});
$('#logout').addEventListener('click',async()=>{if(changes()&&!confirm('保存していない変更があります。ログアウトしますか？'))return;try{await api({action:'logout'});draft=new Set(saved.ids);location.href='login.php';}catch(e){toast(e.message);}});
$('#undo').addEventListener('click',()=>$('#discard-dialog').showModal());$('#cancel-discard').addEventListener('click',()=>$('#discard-dialog').close());$('#confirm-discard').addEventListener('click',()=>{draft=new Set(saved.ids);$('#discard-dialog').close();render();toast('保存済みの状態に戻しました')});
window.addEventListener('beforeunload',e=>{if(changes()){e.preventDefault();e.returnValue=''}});setInterval(()=>banner(draft),30000);render();
