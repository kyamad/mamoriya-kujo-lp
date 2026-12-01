const {readFileSync}=require('node:fs');
const vm=require('node:vm'),assert=require('node:assert/strict');
class Element {
 constructor(){this.children=[];this.style={setProperty(){}};this.hidden=true;}
 append(...els){this.children.push(...els)}
 replaceChildren(){this.children=[]}
 setAttribute(){}
 cloneNode(){const e=new Element();e.children=this.children.map(c=>c.cloneNode());e.textContent=this.textContent;return e}
 getBoundingClientRect(){return {width:1000}}
}
const areas=[{id:'a',label:'東京都A',prefecture:'tokyo'},{id:'b',label:'神奈川県B',prefecture:'kanagawa'},{id:'c',label:'東京都C',prefecture:'tokyo'},{id:'d',label:'千葉県D',prefecture:'chiba'}];
async function run(prefecture){
 const track=new Element(),box=new Element(),timers=new Map(),media=new Element(),google=new Element();media.dataset={displaySection:'media'};google.dataset={displaySection:'reviewGoogleLogo'};let tid=0,calls=0;
 box.querySelector=()=>track;box.dataset={mode:'live'};
 let payload={date:'11/30',revision:1,areas,prefecture};
 const document={hidden:false,currentScript:{src:'https://mamoriya-kujo.com/area-ticker.js'},querySelector:()=>box,querySelectorAll:()=>[media,google],createElement:()=>new Element(),addEventListener(_,cb){this.visibility=cb}};
 const ctx={document,location:{hostname:'mamoriya-kujo.com'},URL,AbortController,Date,Math:Object.assign(Object.create(Math),{random:()=>.6}),requestAnimationFrame:fn=>fn(),setTimeout:(fn,ms)=>{timers.set(++tid,{fn,ms});return tid},clearTimeout:id=>timers.delete(id),fetch:async()=>{calls++;return {ok:true,json:async()=>payload}}};
 vm.runInNewContext(readFileSync('h/area-ticker.js','utf8'),ctx);
 const flush=()=>new Promise(resolve=>setImmediate(resolve));await flush();
 const labels=()=>track.children[0].children.slice(0,4).map(e=>e.children[1].textContent);
 assert.deepEqual(labels(),prefecture==='tokyo'?['東京都A','東京都C','神奈川県B','千葉県D']:['東京都C','千葉県D','東京都A','神奈川県B']);
 let group=track.children[0];let poll=[...timers.values()].find(t=>t.ms===3000);assert.ok(poll);await poll.fn();await flush();assert.equal(track.children[0],group,'unchanged polling preserves animation');
 payload={...payload,date:'12/01'};await poll.fn();await flush();assert.equal(track.children[0].children[0].children[0].textContent,'12/01');assert.equal(payload.areas.length,4);
 payload={...payload,revision:2,areas:[{id:'a',label:'東京都A',prefecture:'tokyo',animals:['ネズミ','コウモリ']},{id:'b',label:'千葉県B',prefecture:'chiba',animals:[]}],display:{media:true,reviewGoogleLogo:false}};await poll.fn();await flush();assert.equal(track.children[0].children[0].children[2].textContent,'ネズミ');assert.equal(track.children[0].children[1].children[2].textContent,'コウモリ');assert.equal(media.hidden,false);assert.equal(google.hidden,true);
 payload={...payload,revision:3,display:{media:false,reviewGoogleLogo:true},areas:[]};await poll.fn();await flush();assert.equal(box.hidden,true);assert.equal(media.hidden,true);assert.equal(google.hidden,false);
 document.hidden=true;const before=calls;await poll.fn();assert.equal(calls,before);
 document.hidden=false;payload={...payload,revision:3,areas};document.visibility();await flush();assert.equal(box.hidden,false);
}
(async()=>{await run('tokyo');await run(null);await run('saitama');console.log('PASS: prefecture priority, random fallback, stable polling, 3s refresh, midnight, all-off, visibility resume')})().catch(e=>{console.error(e);process.exit(1)});
