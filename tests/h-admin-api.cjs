// Run only against an isolated test server seeded with revision 7 and tokyo-0.
const assert=require('node:assert/strict');
const base=process.argv[2];if(!base||!base.startsWith('http://127.0.0.1:'))throw Error('isolated localhost URL required');
let cookie='',csrf='';
async function request(route,payload,origin=base){let r=await fetch(base+route,{headers:{...(cookie?{Cookie:cookie}:{}),...(payload?{'Content-Type':'application/json',Origin:origin}:{})},...(payload?{method:'POST',body:JSON.stringify(payload)}:{})});const cookies=r.headers.getSetCookie();if(cookies.length)cookie=cookies.map(c=>c.split(';')[0]).join('; ');const text=await r.text();let data;try{data=JSON.parse(text)}catch{throw Error('Invalid API response '+r.status+': '+text.slice(0,500))}return {status:r.status,data};}
(async()=>{
 let r=await request('/area-admin/api.php');assert.equal(r.status,401);
 r=await request('/area-admin/api.php',{action:'login',password:'test-only-password'});assert.equal(r.status,200);
 r=await request('/area-admin/api.php');assert.equal(r.status,200);let state=r.data.state;csrf=r.data.csrf;assert.equal(state.revision,7);assert.deepEqual(state.ids,['tokyo-0']);assert.equal(state.areaAnimals['tokyo-0'].length,9);assert.equal(state.display.media,false);
 const good={action:'save',csrf,revision:state.revision,ids:['tokyo-0','chiba-0'],areaAnimals:state.areaAnimals,display:{media:true,reviewGoogleLogo:true}};good.areaAnimals['tokyo-0']=['rat'];good.areaAnimals['chiba-0']=['bat'];
 assert.equal((await request('/area-admin/api.php',{...good,csrf:'wrong'})).status,403);
 assert.equal((await request('/area-admin/api.php',good,'https://wrong.example')).status,403);
 assert.equal((await request('/area-admin/api.php',{...good,areaAnimals:{...good.areaAnimals,'tokyo-0':['invalid']}})).status,400);
 assert.equal((await request('/area-admin/api.php',{...good,display:{media:'yes',reviewGoogleLogo:true}})).status,400);
 r=await request('/area-admin/api.php',good);assert.equal(r.status,200);assert.equal(r.data.state.revision,8);
 r=await request('/areas-api.php');assert.equal(r.status,200);assert.deepEqual(r.data.areas.map(a=>a.animals),[['ネズミ'],['コウモリ']]);assert.equal(r.data.display.media,true);assert.equal(r.data.revision,8);assert.match(r.data.date,/^\d\d\/\d\d$/);
 assert.equal((await request('/area-admin/api.php',good)).status,409);
 // Older area-only clients must preserve new fields.
 r=await request('/area-admin/api.php',{action:'save',csrf,revision:8,ids:[]});assert.equal(r.status,200);assert.deepEqual(r.data.state.areaAnimals['tokyo-0'],['rat']);assert.equal(r.data.state.display.media,true);
 r=await request('/areas-api.php');assert.deepEqual(r.data.areas,[]);assert.equal(r.data.display.reviewGoogleLogo,true);
 await request('/area-admin/api.php',{action:'logout',csrf});assert.equal((await request('/area-admin/api.php')).status,401);
 console.log('PASS: auth, legacy migration, per-area save, validation, CSRF, origin, conflicts, public feed, old-client preservation, all-off, logout');
})().catch(e=>{console.error(e);process.exit(1)});
