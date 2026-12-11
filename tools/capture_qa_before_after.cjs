// 동일한 관찰 상태를 원본 커밋과 현재 화면에 넣어 실제 렌더링을 비교한다.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const OUT='artifacts/qa-depth-before-after';
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const result={method:'고정된 인연 상태를 실제 tBonds 렌더러에 전달. 자연 플레이 전체의 증거가 아님.',baseline:'fbe0545',cases:[]};
 for(const width of [1440,390])for(const version of ['before','after']){
  const p=await browser.newPage({viewport:{width,height:960},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(`http://127.0.0.1:${version==='before'?3001:3000}/v2/`,{waitUntil:'networkidle'});
  await p.evaluate(()=>{
   const P=V2.create({seed:731,start:'tang',custom:{apt:{근골:85,오성:85,심성:80},traits:['b_0']}});P.auto=true;LIFE.run(P).next();
   Object.assign(P,{age:26,year:1516,realm:3,stage:1,member:null,bonds:[],spouse:null});Game.P=P;
   const add=(name,overrides)=>{
    const n=LIFE._in.makeNpc(P,'길에서 만난 무인',[0,0],{martial:true});
    Object.assign(n,{name,age:30,realm:2,stage:0,know:1,rels:['아는 사람'],bond:0,alive:true,contact:'far',home:'luoyang',fid:null,org:'청운장',title:'소속 무사',temper:'다정함',likes:'차',hates:'거짓말',past:'',secret:null,sok:null,tk:null,mem:[]},overrides);
    LIFE._in.meet(P,n);return n;
   };
   const friend=add('서린',{know:5,bond:85,rels:['벗'],age:30,realm:2});
   P.year=1510;if(LIFE.REL)LIFE.REL.see(P,friend);P.year=1516;
   Object.assign(friend,{realm:7,title:'새로 맡은 직책(미확인)',org:'새 소속(미확인)',far:true,contact:'far',met:1510});
   const teacher=add('문사부',{know:4,bond:60,rels:['스승'],age:61,realm:5});
   const enemy=add('흑의검객',{know:1,bond:-60,rels:['원수'],realm:4});
   const passers=Array.from({length:30},(_,i)=>add('스친무인'+String(i+1).padStart(2,'0'),{}));
   window.qaPeople={friend,teacher,enemy,passers};window.qaAll=P.bonds.slice();
   const host=document.createElement('main');host.id='qa-before-after';host.style.cssText='position:fixed;inset:0;background:#f7f1e4;padding:20px;overflow:auto;z-index:99999;box-sizing:border-box';document.body.appendChild(host);
   window.qaRender=(scenario)=>{
    P.bonds=scenario==='overview'?qaAll:scenario==='known'?[qaPeople.friend]:[qaPeople.passers[29]];
    host.innerHTML=tBonds();host.scrollTop=0;
   };qaRender('overview');
  });
  for(const scenario of ['overview','known','unknown']){
   await p.evaluate(s=>qaRender(s),scenario);
   if(scenario==='unknown' && version==='after')await p.locator('[data-bond-scope=all]').click();
   if(scenario!=='overview')await p.locator('#qa-before-after .pp>summary').first().click();
   await p.waitForTimeout(200);
   const file=`${version}-${scenario}-${width}.png`;await p.screenshot({path:OUT+'/'+file});
   const text=await p.locator('#qa-before-after').innerText();
   const metrics=await p.evaluate(()=>{const h=document.querySelector('#qa-before-after');return {cards:h.querySelectorAll('.pp').length,photos:h.querySelectorAll('.pp img').length,search:!!h.querySelector('input[type=search]'),horizontalOverflow:h.scrollWidth>innerWidth+2,htmlHeight:h.scrollHeight};});
   if(version==='after'){
    assert(!metrics.horizontalOverflow);
    if(scenario==='known'){assert(!text.includes('새로 맡은 직책'));assert(!text.includes('새 소속'));assert(text.includes('이류'));}
    if(scenario==='unknown'){assert.equal(metrics.photos,0);assert(!text.includes('속으로는'));}
   }
   result.cases.push({version,width,scenario,file,text,metrics,errors:errors.slice()});
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 await browser.close();fs.writeFileSync(OUT+'/screens.json',JSON.stringify(result,null,2));console.log(result.cases.map(({version,width,scenario,metrics})=>({version,width,scenario,...metrics})));
})().catch(e=>{console.error(e);process.exit(1);});
