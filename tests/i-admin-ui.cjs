const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:900}});let errors=[];
  await context.route('https://preview.local/**',async r=>{
   const url=new URL(r.request().url());let relative=decodeURIComponent(url.pathname).replace(/^\//,'');if(relative.endsWith('/'))relative+='index.html';
   const file=path.resolve('_site',relative);if(!file.startsWith(path.resolve('_site')+path.sep))return r.abort();
   const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png'}[path.extname(file)]||'text/plain';
   if(!fs.existsSync(file))return r.fulfill({status:404,body:'missing'});return r.fulfill({contentType:type,body:fs.readFileSync(file)});
  });
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto('https://preview.local/i/manage-preview/');await page.locator('[data-area="tokyo-0"]').waitFor();
  assert.equal(await page.locator('[data-display="media"]').getAttribute('aria-pressed'),'false');
  await page.locator('[data-edit-animals="tokyo-0"]').click();await page.locator('#animals-off').click();await page.locator('[data-animal="rat"]').click();await page.locator('#close-animals').click();
  await page.locator('[data-display="media"]').click();await page.locator('[data-display="reviewGoogleLogo"]').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('mamoriya-i-admin-preview-v2')),null,'draft must not save');
  await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#save').disabled);
  let state=await page.evaluate(()=>JSON.parse(localStorage.getItem('mamoriya-i-admin-preview-v2')));assert.deepEqual(state.areaAnimals['tokyo-0'],['rat']);assert.equal(state.areaAnimals['tokyo-1'].length,9);assert.equal(state.display.media,true);
  const lp=await context.newPage();lp.on('pageerror',e=>errors.push(e.message));await lp.goto('https://preview.local/i/');assert.equal(await lp.locator('#media:visible').count(),0,'empty media stays hidden');
  assert.equal(await lp.locator('[data-g]:visible').count(),0,'empty reviews stay hidden');
  await lp.evaluate(()=>{const img=document.createElement('img');img.src='img/logo_1a.svg';document.querySelector('#media').append(img);document.querySelectorAll('[data-g]').forEach(e=>e.dataset.displayReady='true');document.dispatchEvent(new Event('mamoriya:content-ready'))});
  await lp.waitForFunction(()=>!document.querySelector('#media').hidden);
  assert.equal(await lp.locator('[data-display-section="reviewGoogleLogo"]:visible').count(),2);
  const items=await lp.locator('.mk-ticker__group').first().locator('.mk-ticker__item').allTextContents();const area0=items.filter(x=>x.includes('千代田区'));assert.equal(area0.length,1);assert.ok(area0[0].includes('ネズミ'));
  await page.reload();await page.locator('[data-edit-animals="tokyo-0"]').click();assert.equal(await page.locator('[data-animal="rat"]').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('[data-animal="bat"]').getAttribute('aria-pressed'),'false');
  await page.screenshot({path:`/private/tmp/mamoriya-i-admin-animals-${width}.png`});
  await page.locator('#close-animals').click();await page.locator('[data-display="media"]').click();await page.locator('#undo').click();await page.locator('#confirm-discard').click();assert.equal(await page.locator('[data-display="media"]').getAttribute('aria-pressed'),'true');
  await page.locator('#global-off').click();await page.locator('[data-display="media"]').click();await page.locator('[data-display="reviewGoogleLogo"]').click();await page.locator('#save').click();
  await lp.waitForFunction(()=>document.querySelector('.mk-ticker').hidden&&document.querySelector('#media').hidden);assert.equal(await lp.locator('[data-display-section="reviewGoogleLogo"]:visible').count(),0);
  await page.locator('[data-pref="kanagawa"]').click();assert.equal(await page.locator('#all-on').textContent(),'神奈川県をすべてON');
  await page.screenshot({path:`/private/tmp/mamoriya-i-admin-${width}.png`,fullPage:false});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
  console.log(`PASS ${width}px: per-area animals, save/reload, display sync, undo, all-off, prefecture buttons, no overflow`);await context.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
