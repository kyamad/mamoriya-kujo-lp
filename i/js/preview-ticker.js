// Client-review sample only. No API, IP lookup or production state is accessed.
(() => {
 const track=document.querySelector('[data-preview-ticker] > div');if(!track)return;
 const examples=[['東京都中野区','ネズミ'],['神奈川県横浜市','コウモリ'],['埼玉県川口市','ハクビシン'],['千葉県船橋市','アライグマ'],['東京都世田谷区','イタチ'],['神奈川県川崎市','ネズミ']];
 let previous='';
 function render(){
  const date=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tokyo',month:'2-digit',day:'2-digit'}).format(new Date());
  if(date===previous)return;previous=date;track.replaceChildren();
  for(let copy=0;copy<2;copy++)for(const [area,animal] of examples){
   const item=document.createElement('span');if(copy)item.setAttribute('aria-hidden','true');
   const day=document.createElement('em');day.textContent=date;
   item.append(day,document.createTextNode(area+'　'+animal));track.append(item);
  }
 }
 render();setInterval(render,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
})();
