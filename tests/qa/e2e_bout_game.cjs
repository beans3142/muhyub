const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const base=process.env.BOUT_URL||'http://127.0.0.1:8891',out=path.resolve(__dirname,'../../_workspace/combat-status-qa');
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch();const reports=[];
 try{for(const mode of ['gan','ilhap','yeonui']){
  const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{const now=performance.now.bind(performance),raf=requestAnimationFrame.bind(window),timeout=setTimeout.bind(window);performance.now=()=>now()*50;window.requestAnimationFrame=cb=>raf(t=>cb(t*50));window.setTimeout=(f,t,...a)=>timeout(f,Math.min(t||0,20),...a);Object.defineProperty(navigator,'webdriver',{get:()=>false});});
  await page.goto(base+'/index.html');await page.getByText('태어나기',{exact:true}).click();await page.waitForFunction(()=>typeof Game!=='undefined'&&Game.P);await page.evaluate(()=>Game.paused=true);
  await page.evaluate(mode=>{
   const P=Game.P;P.age=24;P.realm=3;P.stage=1;P.real=400;P.auto=false;P.qi=100;P.capa=150;P.flow=50;P.year=1500;P.month=1;P.poison=1;P.combatItems={해독단:1};P.hurt=0;P.wounds=[];
   for(const k of Object.keys(P.st))P.st[k]=170;
   const defs=window.ARTS||[],art=defs.find(a=>a.k==='검'&&(a.roles||[a.role]).includes('공격')&&a.g==='일류');
   if(art)P.arts.push({def:art,sung:6,id:'qa'});
   const raw=LIFE._in.makeNpc(P,'검객',[0,0]),n=Object.assign(raw,{name:'검증 검객',realm:3,stage:1,role:'검객',rels:mode==='gan'?['맞수']:[],men:mode==='ilhap'?5:0});
   const ally=mode==='ilhap'?Object.assign(LIFE._in.makeNpc(P,'벗',[0,0]),{name:'검증 동료',realm:3,rels:['벗']}):null;
   window.__foe=n;window.__ally=ally;window.__res=null;window.__failure=null;BOUT.pickMode=()=>mode;
   const g=LIFE._in.fight(P,n,{spar:mode==='gan',lethal:mode!=='gan',noGap:true,noScene:true,res:'평상',noReverse:true,boutAlly:ally?{who:ally,k:'bond'}:null});
   (async()=>{let r=g.next(),steps=0;while(!r.done&&steps++<300){if(r.value?.combat){window.__spec=r.value.combat;window.__got=await openBout(r.value.combat,P);r=g.next(window.__got);}else r=g.next(r.value?.ask?0:undefined);}window.__res=r.value||{};})().catch(e=>window.__failure=e.stack);
  },mode);
  const start=Date.now();let clicks=0,usedAntidote=false;
  while(Date.now()-start<90000){
   const state=await page.evaluate(()=>({done:!!window.__res,error:window.__failure}));if(state.error)throw Error(state.error);if(state.done)break;
   const frame=page.frames().find(f=>/live=1/.test(f.url()));
   if(frame){const aid=frame.getByRole('button',{name:'해독단을 쓴다',exact:true});if(mode==='gan'&&!usedAntidote&&await aid.isVisible().catch(()=>false)){await frame.evaluate(()=>window.NEXT=null);await aid.click({force:true});usedAntidote=true;await page.waitForTimeout(200);continue;}const commands=await frame.evaluate(()=>{const n=window.NEXT;window.NEXT=null;return n;}).catch(()=>null);
    if(commands)for(const cmd of commands){const [act,...r]=cmd.split(':'),arg=r.join(':');if(act==='wait')await page.waitForTimeout(+arg>=1000?300:80);else if(act==='hover')await frame.locator(arg).hover({force:true,timeout:1000}).catch(()=>{});else if(act==='click'){await frame.locator(arg).click({force:true,timeout:1000}).catch(()=>{});clicks++;}}
    if(await frame.evaluate(()=>window.DONE).catch(()=>false)){const b=frame.locator('#endGo,#again');if(await b.count())await b.first().click({force:true,timeout:1000}).catch(()=>{});}
   }await page.waitForTimeout(40);
  }
  const result=await page.evaluate(()=>({done:!!window.__res,stage:window.__got?.stage,lastBout:Game.P.lastBout,poison:Game.P.poison,wounds:Game.P.wounds,foes:window.__spec?.foes.length,allies:window.__spec?.allies.length,allyBody:window.__ally?.body,body:window.__foe?.body}));
  await page.screenshot({path:path.join(out,'game-'+mode+'.png')});reports.push({mode,...result,clicks,errors});console.log(JSON.stringify({mode,done:result.done,stage:result.stage,foes:result.foes,allies:result.allies,errors}));
  assert(result.done&&result.lastBout,mode+' did not return to game');assert.equal(errors.length,0);if(mode==='gan'){assert(usedAntidote,'해독단 선택지');assert.equal(result.poison,0,'해독 결과 본편 반영');}if(mode==='ilhap'){assert(result.foes>1);assert(result.allies>0);}await page.close();
 }}finally{fs.writeFileSync(path.join(out,'game-e2e.json'),JSON.stringify(reports,null,2));await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
