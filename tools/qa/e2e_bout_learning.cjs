const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const reports=[];const out=process.env.QA_REPORT_DIR||'artifacts/depth';fs.mkdirSync(out,{recursive:true});const base=process.env.QA_BOUT_BASE||'http://127.0.0.1:3000/v2/combat/draft';
for(const [mode,route]of [['gan','5-gan'],['ilhap','1-ilhap'],['yeonui','2-yeonui']]){
 if(process.env.QA_BOUT_MODE && process.env.QA_BOUT_MODE!==mode)continue;
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.stack||e.message));
 await page.addInitScript(()=>{const realNow=performance.now.bind(performance),epoch=realNow(),raf=requestAnimationFrame;Object.defineProperty(performance,'now',{value:()=>epoch+(realNow()-epoch)*80});window.requestAnimationFrame=fn=>raf(()=>fn(performance.now()));const timeout=window.setTimeout;window.setTimeout=(fn,ms,...args)=>timeout(fn,Math.min(20,ms*.006),...args);window.addEventListener('message',e=>{if(e.data?.type==='bout-result')window.qaResult=e.data.result;});});
 await page.goto(`${base}/${route}/?live=1`,{waitUntil:'networkidle'});
 await page.evaluate(()=>{
  const create=BOUT.create;BOUT.create=function(spec){return window.qaBout=create(spec);};BOUT.tune({BASE_DMG:.065});
  const fighter={n:'검산',realm:3,stage:1,sty:'강',base:[1,1,1.5,1],exp:.7,myos:{평:0,강:2,중:1,유:1,변:1,쾌:1},forms:[{n:'시험일식',pow:.5,t:'공',weapon:'검'},{n:'시험이식',pow:.55,t:'변',weapon:'검'},{n:'시험삼식',pow:.65,t:'살',weapon:'검'}]};
  window.postMessage({type:'bout-spec',spec:{seed:41,important:true,spar:true,maxTurns:70,canFlee:false,items:{},allies:[],me:{...fighter,n:'나'},foes:[{...fighter,id:'f1',n:'검산상대'}]}},'*');
 });
 await page.waitForFunction(()=>!!window.qaBout);
 const choices=[];let steps=0;
 while(steps++<350 && !(await page.evaluate(()=>!!window.DONE || !!window.qaResult))){
  const next=await page.evaluate(()=>window.NEXT);
  if(mode==='gan'){
   const loc=page.locator('.glint').first();
   if(await loc.count()){
    const text=await page.locator('#labels').innerText();const turn=await page.evaluate(()=>qaBout.turn);if(!choices.some(x=>x.turn===turn))choices.push({turn,count:await page.locator('.glint').count(),labels:text});
    try{await loc.click({force:true,timeout:300});}catch{}
   }
  }else for(const cmd of next||[]){
   if(!/^(click|hover):/.test(cmd))continue;
   const loc=page.locator(cmd.slice(cmd.indexOf(':')+1)).first();
   if(await loc.count())try{if(cmd.startsWith('click:'))await loc.click({force:true,timeout:300});else await loc.hover({force:true,timeout:300});}catch{}
   await page.waitForTimeout(25);
  }
  await page.waitForTimeout(35);
 }
 const state=await page.evaluate(()=>({done:!!window.DONE||!!window.qaResult,turns:qaBout.turn,over:qaBout.over,memory:qaBout.fighters.me.adaptation}));
 assert.deepEqual(errors,[],mode+' browser errors');assert(state.over,mode+' ends');
 if(mode==='gan' && state.memory){assert(choices.some(c=>c.count>=4),'gan adds choices after observations');assert(Object.values(state.memory||{}).some(m=>m.exchanges>2));}
 reports.push({mode,turns:state.turns,choices:mode==='gan'?choices:undefined,errors});
 if(mode==='gan')await page.screenshot({path:out+'/bout-learning.png'});await page.close();
}
await browser.close();fs.writeFileSync(out+'/combat-qa.json',JSON.stringify(reports,null,2));console.log(reports.map(r=>({mode:r.mode,turns:r.turns,errors:r.errors,choiceCounts:r.choices?.map(c=>c.count)})));
})().catch(e=>{console.error(e);process.exit(1);});
