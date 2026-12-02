const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});
for(const width of [320,390,700,1440]){
 const p=await browser.newPage({viewport:{width,height:900}});let errors=[],missing=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://preview.local/**',r=>{let url=new URL(r.request().url()),rel=url.pathname.slice(1);if(rel.endsWith('/'))rel+='index.html';const file=path.resolve('_site',rel);if(!fs.existsSync(file)){missing.push(rel);return r.fulfill({status:404,body:'missing'})}return r.fulfill({contentType:({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'text/plain',body:fs.readFileSync(file)})});
 await p.goto('https://preview.local/i/');await p.evaluate(async()=>{for(const i of document.images){i.loading='eager';await i.decode().catch(()=>{})}});
 await p.waitForFunction(()=>document.querySelector('.mk-ticker').hidden);assert.equal(await p.locator('.mk-ticker__item').count(),0);
 assert.equal(await p.locator('[data-g]:visible').count(),0);assert.equal(await p.locator('[data-media]:visible').count(),0);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await p.screenshot({path:`/private/tmp/i-top-${width}.png`});
 // Empty and partial answers must not open the offer; each guide is independent.
 for(let n=0;n<2;n++){
  const offer=p.locator('[data-offer]').nth(n),q=p.locator('.q').nth(n);
  await offer.click();assert.equal(await p.locator('#offerBox').evaluate(e=>e.open),false);
  await q.locator('[data-a]').first().click();await offer.click();assert.equal(await p.locator('#offerBox').evaluate(e=>e.open),false);
  await q.locator('[data-h]').first().click();assert.match(await q.locator('.out span').textContent(),/ネズミ/);
  await offer.click();assert.equal(await p.locator('#offerBox').evaluate(e=>e.open),true);
  await p.locator('#offerBox [data-close]').first().click();
 }
 const initial=await p.locator('#voiceList > :visible').count();await p.locator('.vm').click();const all=await p.locator('#voiceList > :visible').count();assert.ok(all>initial);assert.equal(all,10);
 await p.locator('[data-offer]').first().click();assert.equal(await p.locator('#offerBox').evaluate(e=>e.open),true);await p.screenshot({path:`/private/tmp/i-popup-${width}.png`});await p.locator('#offerBox [data-close]').first().click();assert.equal(await p.locator('#offerBox').evaluate(e=>e.open),false);
 for(const d of await p.locator('#faq details').all()){await d.locator('summary').click();assert.equal(await d.evaluate(e=>e.open),true)}
 assert.deepEqual(missing,[]);assert.deepEqual(errors,[]);assert.equal(await p.locator('img').evaluateAll(imgs=>imgs.filter(i=>!i.naturalWidth).length),0);
 console.log(`PASS ${width}px: ticker, guide, 10 reviews, popup, FAQ, assets, no overflow/errors`);await p.close();
}await browser.close()})().catch(e=>{console.error(e);process.exit(1)});
