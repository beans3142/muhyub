// 실제 판정기 양쪽에 같은 판단기를 적용한다. 목표 승률 강제 보정은 하지 않는다.
const assert=require('node:assert/strict'), B=require('../../src/combat/engine/bout.js'), {performance}=require('node:perf_hooks');
const N=Math.max(20,Number(process.argv[2])||400), started=performance.now();
const P={빠름:[.85,1.35,.85,1],셈:[1.3,.8,1.2,.85],기술:[.9,1,.95,1.3],고름:[1,1,1,1]}, K=Object.keys(P);
const MY={평:0,쾌:1,강:1,중:1,유:1,변:1,환:1};
const fighter=(k,realm=3)=>({n:k,realm,stage:1,sty:'강',base:P[k],exp:.7,myos:{...MY},forms:[{n:'일격',pow:.5,t:'공',weapon:'검'}]});
function run(me,foe,seed,hand='ai',extra={}){
 const b=B.create({...extra,sim:true,me,foes:[{...foe,id:'f1'}],seed});let steps=0;
 while(!b.over&&steps++<400){
  if(B.waiting(b)==='me'){
   const d=hand==='plain'?{form:b.fighters.me.forms[0],myo:'평'}:B.decideAttack(b,b.fighters.me,b.fighters.f1);
   B.act(b,d.stance?{kind:'stance'}:{kind:'atk',...d,target:'f1'});
  }else B.step(b,plan=>hand==='plain'?'막기':B.decideGuard(b,b.fighters.me,b.fighters[plan.who],plan.myo,plan.shown));
 }
 const r=B.result(b);assert(r.stage,'미종결 판');assert(Number.isFinite(r.hp)&&Number.isFinite(r.clock),'유한한 결과');
 return {win:['대승','승','신승'].includes(r.stage)?1:0,turns:r.turns,clock:r.clock};
}
const pct=x=>(100*x).toFixed(1)+'%';
const rate=(a,b,n=N,hand='ai',extra={})=>{let wins=0;for(let i=0;i<n;i++)wins+=run(a,b,10000+i,hand,extra).win;return wins/n;};
const mirror={};for(const k of K)mirror[k]=rate(fighter(k),fighter(k));
console.log('같은 몸·같은 무공·같은 판단기 거울 검사',JSON.stringify(mirror));
for(const [k,v]of Object.entries(mirror))assert(Math.abs(v-.5)<Math.max(.12,2/Math.sqrt(N)),k+' 거울 편향');
console.log('신체 교차 대전: 같은 무공·묘리를 가진 경우, 행=나/열=상대');
const matrix={};for(const a of K){matrix[a]={};for(const f of K)matrix[a][f]=pct(rate(fighter(a),fighter(f)));console.log(a,JSON.stringify(matrix[a]));}
const gaps={};for(const g of [-2,-1,0,1,2])gaps[g]=rate(fighter('고름',3),fighter('고름',3+g));
console.log('상대와의 경지 차이',JSON.stringify(gaps));
assert(gaps[-2]>=gaps[-1]&&gaps[-1]>=gaps[0]&&gaps[0]>=gaps[1]&&gaps[1]>=gaps[2],'경지 역전');
const me=fighter('고름'), foe=fighter('고름');
const plain=rate(me,foe,N,'plain'),smart=rate(me,foe,N,'ai');console.log('같은 판, 평·막기만 반복',pct(plain),'판단기',pct(smart));
const durations=[];for(let i=0;i<100;i++){const t=performance.now();B.create({me,foes:[{...foe,id:'f1'}],seed:i});durations.push(performance.now()-t);}
durations.sort((a,b)=>a-b);
console.log('전투 생성 ms',JSON.stringify({median:durations[50],p95:durations[95],max:durations[99]}));
console.log('표본',N,'총 실행 ms',Math.round(performance.now()-started));
