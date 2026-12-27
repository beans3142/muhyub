// PLAYWRIGHT_MODULE이 없으면 프로젝트에 설치된 playwright를 사용한다.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict');
const base=process.env.BOUT_URL || 'http://127.0.0.1:8891';
const out=path.resolve(__dirname,'../../_workspace/combat-status-qa');fs.mkdirSync(out,{recursive:true});
const cases=process.argv.slice(2).length?process.argv.slice(2):['1-ilhap:duel','1-ilhap:horde','1-ilhap:join','1-ilhap:war','2-yeonui:duel','2b-webtoon:duel','2c-hancut:duel','5-gan:duel'];
(async()=>{
 const browser=await chromium.launch({headless:true});const reports=[];
 try {
  for(const key of cases){
   const [mode,scene]=key.split(':'),page=await browser.newPage({viewport:{width:+process.env.VW||1440,height:+process.env.VH||900}}), errors=[];let result=null;
   page.on('pageerror',e=>errors.push(e.message));
   await page.exposeFunction('__reportBout',r=>{result=r;});
   await page.addInitScript(()=>{
    const now=performance.now.bind(performance), raf=requestAnimationFrame.bind(window), timeout=setTimeout.bind(window);
    performance.now=()=>now()*50;window.requestAnimationFrame=cb=>raf(t=>cb(t*50));
    window.setTimeout=(fn,t,...a)=>timeout(fn,Math.min(t||0,20),...a);
    Object.defineProperty(navigator,'webdriver',{get:()=>false});
   });
   await page.route('**/engine/bout.js*',async route=>{const response=await route.fetch();const body=await response.text();await route.fulfill({response,body:body+`\n{const cr=BOUT.create, rs=BOUT.result;BOUT.create=s=>{s.seed=13579;const b=cr(s);window.__testBout=b;return b;}; BOUT.result=b=>{const r=rs(b);if(r.stage)window.__reportBout(r);return r;};}`});});
   await page.goto(`${base}/v2/combat/draft/${mode}/?sc=${scene}`,{waitUntil:'load'});
   await page.addStyleTag({content:'*,*::before,*::after{animation-duration:.02s!important;transition-duration:.02s!important}'});
   const started=Date.now();let clicks=0;
   while(!result&&Date.now()-started<60000){
    const commands=await page.evaluate(()=>{const n=window.NEXT;window.NEXT=null;return n;}).catch(()=>null);
    if(commands)for(const cmd of commands){const [action,...rest]=cmd.split(':'),arg=rest.join(':');
     if(action==='wait'){await page.waitForTimeout(+arg >= 1000 ? 300 : 80);continue;}
     if(action==='click'){await page.locator(arg).click({force:true,timeout:1000}).catch(e=>console.log('click retry',arg,e.message.slice(0,90)));clicks++;}
     if(action==='hover')await page.locator(arg).hover({force:true,timeout:1000}).catch(()=>{});
    }
    await page.waitForTimeout(40);
   }
   await page.screenshot({path:path.join(out,key.replace(':','-')+'-'+(+process.env.VW||1440)+'.png')});
   reports.push({key,stage:result?.stage,turns:result?.turns,ms:Date.now()-started,clicks,errors});
   console.log(JSON.stringify(reports.at(-1)));await page.close();
   assert.equal(errors.length,0,key+' script errors');assert(result?.stage,key+' did not finish');
  }
 } finally {await browser.close();fs.writeFileSync(path.join(out,'e2e-'+(+process.env.VW||1440)+'.json'),JSON.stringify(reports,null,2));}
})().catch(e=>{console.error(e);process.exitCode=1;});
