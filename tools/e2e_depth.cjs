const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const report={cases:[],errors:[]};fs.mkdirSync('artifacts/depth',{recursive:true});
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});page.on('pageerror',e=>report.errors.push(e.message));
  await page.goto('http://127.0.0.1:3000/v2/',{waitUntil:'networkidle'});
  await page.evaluate(()=>{
   const P=V2.create({seed:731,start:'tang',custom:{apt:{근골:85,오성:85,심성:80},traits:['b_0']}});P.auto=true;
   const g=LIFE.run(P);let r=g.next(),guard=0;while(!r.done&&P.age<20&&guard++<20000)r=g.next(r.value?.ask?LIFE.autoPick(P,r.value.options||[],P.R):undefined);
   Game.P=P;Game.paused=true;
   const make=(name,opts)=>{const n=LIFE._in.makeNpc(P,'동문',[0,0],{martial:true});Object.assign(n,{name,realm:3,know:2,rels:['동문'],bond:30,alive:true},opts);LIFE._in.meet(P,n);return n;};
   for(let i=0;i<30;i++)make('기록인물'+i,{know:1,bond:0,rels:['아는 사람']});
   const enemy=make('검산원수',{know:1,bond:-50,rels:['원수']});const friend=make('검산벗',{know:4,bond:65,rels:['벗']});LIFE.REL.see(P,friend);
   const host=document.createElement('div');host.id='qa-bonds';host.style.cssText='position:absolute;inset:0;background:#f7f1e4;padding:16px;z-index:10000;box-sizing:border-box;overflow:auto';host.innerHTML=LIFE.REL.html(P);document.body.appendChild(host);
  });
  await page.getByRole('button',{name:'전체 기록',exact:true}).click();
  await page.locator('[data-bond-search]').fill('검산원수');
  assert.equal(await page.locator('.bond-person').count(),1);
  assert((await page.locator('.bond-person').innerText()).includes('원수'));
  await page.locator('[data-bond-search]').fill('기록인물29');assert.equal(await page.locator('.bond-person').count(),1);
  assert.equal(await page.locator('.bond-person img').count(),0);
  await page.locator('[data-bond-search]').fill('검산벗');
  await page.locator('.bond-person>summary').click();
  const overflow=await page.evaluate(()=>document.querySelector('#qa-bonds').scrollWidth>innerWidth+2);assert(!overflow,'mobile overflow');
  await page.screenshot({path:`artifacts/depth/bonds-${width}.png`});
  await page.evaluate(()=>{document.querySelector('#qa-bonds').remove();LIFE.CUT.setMode('full');window.cutPromise=LIFE.CUT.show({id:'dragonPhoenix',title:'용봉의 이름',line:'그날, 내 이름이 불렸다.',year:1511,size:4},{duration:30000});});
  await page.getByRole('dialog',{name:'용봉의 이름'}).waitFor();assert.equal(await page.locator('.life-cutscene select').inputValue(),'full');
  await page.screenshot({path:`artifacts/depth/cutscene-${width}.png`});
  await page.keyboard.press('Escape');await page.locator('.life-cutscene').waitFor({state:'detached'});
  await page.evaluate(async()=>{LIFE.CUT.setMode('off');await LIFE.CUT.show({id:'training',title:'수련',line:'연습',size:1});});
  assert.equal(await page.locator('.life-cutscene').count(),0);
  // 중복 프레임을 보여 주지 않고 전쟁 소문을 출정 장면으로 바꾸지 않는다.
  assert(await page.evaluate(()=>{
   const P={alive:true,year:1510,log:[{year:1510,lines:[{t:'어딘가에서 전쟁이 시작되었다.',cls:'world'}]}]};
   const s=LIFE.CUT.collect(P);if(s.pending.length)return false;
   P.log[0].lines.push({t:'용봉지회에서 우승했다.',cls:'big'});LIFE.CUT.collect(P);const n=s.pending.length;LIFE.CUT.collect(P);return n===1&&s.pending.length===1;
  }));
  report.cases.push({width,search:true,unknownPortraitHidden:true,mobileLayout:true,skip:true,disable:true,cutsceneDedup:true});await page.close();
 }
 const page=await browser.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 await page.goto('http://127.0.0.1:3000/v2/',{waitUntil:'networkidle'});await page.evaluate(()=>LIFE.CUT.setMode('off'));await page.locator('#goBtn').click();
 await page.waitForFunction(()=>Game.P&&Game.P.log.length>0);await page.waitForTimeout(1000);assert(await page.evaluate(()=>Game.P.alive));report.cases.push({actualGameStart:true});
 await browser.close();assert.deepEqual(report.errors,[]);fs.writeFileSync('artifacts/depth/browser-qa.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exit(1);});
