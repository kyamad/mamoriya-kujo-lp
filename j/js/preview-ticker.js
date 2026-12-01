// Client review samples only; no production management or analytics requests.
(()=>{
 const track=document.querySelector('[data-preview-ticker] > div');if(!track)return;
 const samples=[['東京都中野区','ネズミ'],['神奈川県横浜市','コウモリ'],['埼玉県さいたま市','ハクビシン'],['千葉県松戸市','イタチ'],['東京都練馬区','アライグマ'],['神奈川県川崎市','ネズミ']];
 let last='';
 function render(){
  const date=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',month:'2-digit',day:'2-digit'}).format(new Date());if(date===last)return;last=date;
  track.replaceChildren();
  for(let copy=0;copy<2;copy++)for(const [area,animal] of samples){const item=document.createElement('span'),day=document.createElement('em');day.textContent=date;item.append(day,area+'　'+animal);if(copy)item.setAttribute('aria-hidden','true');track.append(item)}
 }
 render();setInterval(render,60000);
})();
