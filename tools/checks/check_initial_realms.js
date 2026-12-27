require('../../v2/combat/engine/conditions.js');
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');global.window=global;
for(const [,f]of fs.readFileSync('v2/index.html','utf8').matchAll(/<script src="([^"?]+)/g))if(/^(data|engine|v2\/data|v2\/engine)\//.test(f))vm.runInThisContext(fs.readFileSync(f,'utf8'),{filename:f});
LIFE.init();let count=0;const test=(n,f)=>{f();count++;console.log('pass:',n)};
const person=n=>V2_PEOPLE.find(p=>p.name===n);
const hero=(realm,stage)=>{const P=V2.create({seed:731,start:'tang'});LIFE.run(P).next();Object.assign(P,{realm,stage,age:30,year:1490,qi:300,flow:100,pur:100});P.cultivation={formed:true,intent:true,history:[]};P.arts=[{def:ARTS.find(a=>a.g==='신공'&&a.k==='검'&&(a.roles||[a.role]).includes('공격')),sung:12}];return P};
// 1490년 고정 경지(realm1490)는 1차 무림대전을 1512년으로 당기며(b3196a1) 인물표를 다시 만들 때 없어졌다. 대신 모든 인물이 어느 해에나 말이 되는 경지·숙련을 갖는지 본다
test('인물마다 1490년 경지·숙련이 범위 안에 있다',()=>{const people=V2_PEOPLE.filter(p=>p.born<1490&&(!p.died||p.died>=1490));assert(people.length>100);for(const p of people){const r=V2.realmAt(p,1490),s=V2.stageAt(p,1490);assert(r>=0&&r<=7,p.name+' '+r);assert(s>=0&&s<=2,p.name+' '+s);assert(r<=(p.realm??7),p.name+' 최종 경지보다 높다')}});
test('1490년 현경은 삼신이며 생사경은 없다',()=>{const p=V2_PEOPLE.filter(p=>p.born<1490&&(!p.died||p.died>=1490));assert.deepEqual(p.filter(p=>V2.realmAt(p,1490)===7).map(p=>p.name).sort(),['독고무','진무량','혁무진']);assert(!p.some(p=>V2.realmAt(p,1490)>=8))});
test('삼신도 어린 시절에는 현경이 아니다',()=>{for(const n of ['진무량','독고무','혁무진'])assert(V2.realmAt(person(n),person(n).born+8)<=1)});
test('젊은 인물은 스물셋이라는 이유만으로 초절정이 되지 않는다',()=>assert.equal(V2.realmAt({born:1490,realm:5},1513),4));
test('확정된 화경 돌파 해에는 초입으로 시작한다',()=>{const p=V2_PEOPLE.find(p=>p.hwa&&p.hwa>1490);assert(p);assert(V2.realmAt(p,p.hwa-1)<6);assert.equal(V2.realmAt(p,p.hwa),6);assert.equal(V2.stageAt(p,p.hwa),0)});
test('실제 만남에도 그해의 경지·숙련이 적용된다',()=>{const P=hero(3,0),p=person('혜공'),n=V2.meetV2(P,p,'아는 사람');assert.equal(n.realm,V2.realmAt(p,P.year));assert.equal(n.stage,V2.stageAt(p,P.year))});
test('삼신은 실제 교전 진입에서도 현경 초기 배치를 유지한다',()=>{for(const name of ['진무량','독고무','혁무진']){const P=hero(3,0),n=V2.meetV2(P,person(name),'아는 사람');P.auto=true;LIFE._in.fight(P,n,{noScene:true,noGap:true,noBout:true,quiet:true}).next();assert.equal(n.realm,7,name);assert.equal(n.stage,0)}});
test('전설로 등장해도 모든 인물을 극으로 덮어쓰지 않는다',()=>{const P=hero(3,0),saved=NAMED;global.NAMED=[{...person('혜공'),stage:1,died:1600}];try{assert.equal(LIFE._in.legendNpc(P).stage,1)}finally{global.NAMED=saved}});
// docs/design/systems/v2-realms.md(2026-12-15 사용자 기준): 일류는 내공이 없어도 되지만 깨달음 「견리」는 있어야 한다
test('일류는 내공 없이 오르되 깨달음은 요구한다',()=>{assert.equal(LIFE._in.NEXT[3][0],0);assert(LIFE._in.NEXT[3][1]>=1)});
test('초절정 극부터 탄검강을 안내한다',()=>{assert(!LIFE.QC.attainments(hero(5,1)).includes('탄검강'));assert(LIFE.QC.attainments(hero(5,2)).includes('탄검강'))});
test('화경 초입은 삼화취정·환골탈태, 극은 오기조원, 현경은 두 번째 환골탈태와 반로환동',()=>{const P=hero(6,0);P.traits=[];LIFE.realmTraits(P);const has=n=>P.traits.some(t=>t.n===n);for(const n of ['삼화취정','임독양맥 타통','환골탈태'])assert(has(n),n);for(const n of ['오기조원','두 번째 환골탈태','반로환동'])assert(!has(n),n);P.stage=2;LIFE.realmTraits(P);assert(has('오기조원'));assert(!has('반로환동'));P.realm=7;P.stage=0;LIFE.realmTraits(P);for(const n of ['두 번째 환골탈태','반로환동'])assert(has(n),n);assert(!LIFE.GA.axis1(hero(6,0)).tip.includes('오기조원'))});
test('현경의 이기어검·검강·이기유형과 생사경의 무형검을 구별한다',()=>{const has=(r,s,n)=>LIFE.QC.attainments(hero(r,s)).includes(n);assert(has(7,0,'이기어검'));assert(!has(7,0,'이기어검강'));assert(has(7,1,'이기어검강'));assert(!has(7,1,'이기유형'));assert(has(7,2,'이기유형'));assert(!has(7,2,'무형검'));assert(has(8,0,'무형검'))});
console.log('initial realms:',count,'checks passed');
