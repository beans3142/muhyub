const assert = require('node:assert/strict');
const B = require('../../v2/combat/engine/bout.js');
let count = 0;
const test = (name, fn) => { try { fn(); count++; console.log('OK', name); } catch (e) { console.error('FAIL', name); throw e; } };
const spec = extra => Object.assign({seed: 123, p: .5, noCal: true, me: {realm: 3, sty: '강', myos: {평: 0, 중: 1}}, foes: [{id:'f1', realm:3, sty:'강'}]}, extra);
const make = extra => B.create(spec(extra));
const toxin = {n:'독침', pow:.5, kind:'pierce', fx:['중독']};
test('효과 무공을 피하면 중독되지 않는다', () => {
  const b = make(); b.R = () => .01;
  B.strike(b,'me','f1',toxin,'평','피하기');
  assert.equal(b.fighters.f1.conditions?.poison, undefined);
});
test('적중한 독침은 실제 중독을 만들고 독 내성은 축적량을 줄인다', () => {
  const dose = resistance => { const b = make({foes:[{id:'f1',realm:3,resist:{poison:resistance}}]}); b.R = () => .5; B.strike(b,'me','f1',toxin,'평',null); return b.fighters.f1.conditions?.poison?.power || 0; };
  assert(dose(50)>0, '이벤트 글만 아닌 실제 독 상태'); assert(dose(140)<dose(50));
});
test('같은 경과 시간에는 같은 출혈량: 나눠 진행해도 동일', () => {
  const a=make({me:{realm:3,hurt:{오른팔:3}}}), b=make({me:{realm:3,hurt:{오른팔:3}}});
  assert.equal(typeof B.advance,'function','시간 진행 API');
  B.advance(a,20); [2,4,9,12,20].forEach(t=>B.advance(b,t));
  assert(Math.abs(a.fighters.me.hp-b.fighters.me.hp)<1e-10);
  assert(a.fighters.me.hp<1);
});
test('팔 저림은 공격·막기를, 다리 저림은 빠르기를 바꾼다', () => {
  const c=make(), arm=make({me:{realm:3,conditions:{numb:{power:1,until:30,part:'오른팔'}}}}), leg=make({me:{realm:3,conditions:{numb:{power:1,until:30,part:'오른다리'}}}});
  const hit=b=>{b.R=()=>.5;return B.strike(b,'me','f1',{n:'권',pow:.5},'강',null)[0].dmg;};
  assert(hit(arm)<hit(c)); assert(B.baseWait(leg,leg.fighters.me)>B.baseWait(c,c.fighters.me));
});
test('경직을 반복해도 다음 행동까지 누적 지연에 상한이 있다',()=>{
  const b=make(); b.R=()=>.5; const f=b.fighters.f1, t=f.t; f.hp=100;
  for(let i=0;i<30;i++) B.strike(b,'me','f1',{n:'중타',pow:.01},'중',null);
  assert(f.t-t<=6.000001); assert(f.t>t);
});
test('상태가 만료되면 능력이 돌아오고 대상별로 상태를 공유하지 않는다',()=>{
  const b=make({me:{realm:3,conditions:{numb:{power:1,until:5,part:'오른다리'}}}});
  const before=B.baseWait(b,b.fighters.me); B.advance(b,6);
  assert(B.baseWait(b,b.fighters.me)<before); assert(!b.fighters.f1.conditions.numb);
});
test('전투 생성은 목표 승률 맞춤용 내부 모의전을 기본 실행하지 않는다',()=>{
  const a=make({p:.1}), b=make({p:.9});
  assert.equal(a.A,1); assert.equal(b.A,1);
});
test('알려진 중독·내상은 공개 상태와 결과에 남는다',()=>{
  const b=make(); b.R=()=>.5; B.strike(b,'me','f1',toxin,'평',null);
  assert(B.statusOf(b,'f1').some(s=>s.includes('독')));
  const r=B.result(b); assert(r.foeConditions.poison);
});
test('같은 시드와 선택은 상태와 승패가 재현된다',()=>{
  const run=()=>{ const b=make(); for(let i=0;i<80&&!b.over;i++) {if(B.waiting(b)==='me') B.act(b,{kind:'atk',form:toxin,myo:'평',target:'f1'});else B.step(b,()=> '막기');} return B.result(b); };
  assert.deepEqual(run(),run());
});
test('게임의 무공 종류·효과와 독 내성을 전투 명세에 전달한다',()=>{
  const art={n:'독혈검',k:'검',role:'공격',my:['쾌'],fx:['중독','출혈']};
  const P={name:'나',realm:3,stage:1,traits:[],arts:[{def:art,sung:6}],st:{},wounds:[],poison:1,myori:{},R:()=>.5};
  const L={mainArt:()=>P.arts[0],FM:{forms:()=>[{n:'독검',t:'공',pow:.5,fx:'중독'}],unlocked:()=>[{n:'독검',t:'공',pow:.5,fx:'중독'}]},BS:{v:(p,k)=>k==='독 내성'?130:50},_in:{},G:{ARTS:[art]}};
  const sp=B.specFromGame(L,P,{name:'적',realm:3,arts:['독혈검'],traits:[],role:'검객'}, {},.5);
  assert.equal(sp.me.forms[0].weapon,'검'); assert.equal(sp.me.resist.poison,130); assert(sp.me.conditions.poison); assert(sp.foes[0].forms.some(f=>B.conditions.effects(f).includes('중독')));
});
test('게임 복귀 시 부위별 악화와 중독·내상을 한번만 반환한다',()=>{
  const calls=[], P={traits:[],arts:[],year:1500,myori:{},cnt:{}},n={name:'적',body:{myos:{}}};
  const r={spar:false,insights:[],foeGain:[],woundChanges:{오른팔:2,왼다리:1},conditions:{poison:{power:.6},internal:{power:.8}},conditionChanges:{poison:{power:.6},internal:{power:.8}}};
  B.applyResult({_in:{hurtMe:(p,lv,o)=>calls.push([lv,o])}},P,n,r);
  assert.equal(P.poison,1); assert(calls.some(([lv,o])=>o.part==='오른팔'&&lv===2)); assert(calls.some(([,o])=>o.kind==='내상'));
  const before=calls.length; B.applyResult({_in:{hurtMe:(...a)=>calls.push(a)}},P,n,r); assert.equal(calls.length,before,'같은 결과를 두 번 적용하지 않는다');
});
test('존재하지 않는 팔에는 부상·저림이 생기지 않는다',()=>{
  const b=make({foes:[{id:'f1',realm:3,missing:['왼팔'],traits:['외팔']}]});b.R=()=>.1;
  for(let i=0;i<6&&b.fighters.f1.alive;i++) B.strike(b,'me','f1',{n:'혈',pow:.15,fx:'마비'},'평',null,'왼팔');
  assert(!b.fighters.f1.hurt.왼팔); assert.notEqual(b.fighters.f1.conditions.numb?.part,'왼팔');
});
test('전투 시간이 다하면 양쪽이 같은 경과 시간을 갖고 기록된다',()=>{
  const b=make();let i=0;while(!b.over&&i++<200){if(B.waiting(b)==='me')B.act(b,{kind:'stance'});else B.step(b,()=> '막기');}
  assert(b.over);assert(Number.isFinite(B.result(b).clock));
});
test('기존 중독과 내상은 긴 싸움 도중 치료 없이 사라지지 않는다',()=>{
  const b=make({me:{realm:3,conditions:{poison:{power:.1,until:Infinity},internal:{power:.5,until:Infinity}}}});B.advance(b,95);assert(b.fighters.me.conditions.poison);assert(b.fighters.me.conditions.internal);
});
test('다른 부위의 저림이 서로 지워지지 않는다',()=>{
  const b=make(); const f=b.fighters.f1;
  B.conditions.impact(b,b.fighters.me,f,{fx:'둔화'}, {dmg:.2,k:'hit',aim:'오른팔'},[]);
  b.R=()=>0; B.conditions.impact(b,b.fighters.me,f,{fx:'마비'},{dmg:.2,k:'hit',aim:'오른팔'},[]);
  B.conditions.impact(b,b.fighters.me,f,{fx:'마비'},{dmg:.2,k:'hit',aim:'오른다리'},[]);
  assert(B.conditions.limb(f,'오른팔')<1);assert(B.conditions.limb(f,'오른다리')<1);
});
test('외팔인 왼손잡이는 남은 왼팔로 공격한다',()=>{
  const b=make({me:{realm:3,traits:['외팔','왼손잡이']}});b.R=()=>.5;
  assert(!b.fighters.me.missing.includes('왼팔'));assert(B.strike(b,'me','f1',{n:'장',pow:.5},'강',null)[0].dmg>0);
});
test('대치·결단의 구체 배율이 수동 공격에 반영된다',()=>{
 const plain=make(), strong=make({context:{power:1.2,foePower:1,guard:0,cost:1}});
 plain.R=strong.R=()=>.5;const hit=b=>B.strike(b,'me','f1',{n:'권',pow:.5},'평',null)[0].dmg;
 assert(hit(strong)>hit(plain));
});
test('동귀어진은 목숨을 건 싸움에서 몰렸을 때 한 번만 뜬다',()=>{
 const has=b=>B.specialMoves(b,'f1').some(x=>x.id==='doom');
 const b=make({lethal:true});assert(!has(b));b.fighters.me.hp=.3;assert(has(b));
 const spar=make({lethal:true,spar:true});spar.fighters.me.hp=.3;assert(!has(spar));
 b.R=()=>.1;b.fighters.f1.hp=.05;b.fighters.me.hp=.01;
 const f=b.fighters.me.forms[0];B.act(b,{kind:'atk',form:f,myo:'강',target:'f1',special:'doom'});
 const r=B.result(b);assert(r.doomed&&r.mutual&&!r.dead);assert.equal(r.stage,'신승');assert(!has(b));
});
test('돈오는 게임이 정해 보낸 판에서 몰렸을 때만 터진다',()=>{
 const b=make({lethal:true,donoReady:{line:'말'}});b.R=()=>.5;B.act(b,{kind:'stance'});assert(!b.dono);
 b.fighters.me.hp=.2;b.fighters.f1.t=99;b.fighters.me.t=0;B.act(b,{kind:'stance'});assert(b.dono);
});
test('수하가 있는 상대는 본편 명세에서도 실제 무리와 함께 싸운다',()=>{
 const sp=B.specFromGame({_in:{},G:{ARTS:[]}},{realm:3,traits:[],arts:[],st:{},wounds:[],R:()=>.5},{name:'두목',realm:2,men:20,traits:[]},{},.5);
 assert(sp.foes.some(f=>f.mob));assert.notEqual(B.pickMode({...sp,important:true},.1),'gan');
});
test('NPC의 새 상처와 내상은 남고 경과개월에 회복된다',()=>{
 const P={year:1500,month:1,realm:3,traits:[],arts:[],st:{},wounds:[],R:()=>.5},L={_in:{},G:{ARTS:[]}},n={name:'적',realm:3,traits:[]};
 B.specFromGame(L,P,n,{},.5);
 B.applyResult(L,P,n,{insights:[],foeGain:[],foeWounds:{오른팔:3},foeConditions:{internal:{power:1},poison:{power:.5}}});
 const first=B.specFromGame(L,P,n,{},.5);assert.equal(first.foes[0].hurt.오른팔,3);assert(first.foes[0].conditions.internal);
 P.year+=2;const later=B.specFromGame(L,P,n,{},.5);assert((later.foes[0].hurt.오른팔||0)<3);assert(!later.foes[0].conditions.internal);assert(!later.foes[0].conditions.poison);
});
test('칠상권의 기존 고유 내상 효과가 전투 무공으로 연결된다',()=>{
 const a={n:'칠상권',k:'권',role:'공격',my:['중'],fx:[],uq:{at:10,k:{foeInner:1}}},P={realm:4,traits:[],arts:[{def:a,sung:10}],st:{},wounds:[],R:()=>.5};
 const L={_in:{},G:{ARTS:[a]},mainArt:()=>P.arts[0],FM:{forms:()=>[{n:'칠상',pow:.5,t:'공'}],unlocked:()=>[{n:'칠상',pow:.5,t:'공'}]}};
 const sp=B.specFromGame(L,P,{name:'적',realm:4,traits:[]},{},.5);assert(B.conditions.effects(sp.me.forms[0]).includes('내상'));
});
test('적 약화 배율이 아군 공격을 약화시키지 않는다',()=>{
 const hit=foePower=>{const b=make({context:{foePower},allies:[{id:'a1',realm:3,sty:'강'}]});b.R=()=>.5;return B.strike(b,'a1','f1',{n:'권',pow:.5},'평',null)[0].dmg;};
 assert.equal(hit(.7),hit(1));
});
test('반복해서 만나도 기존 NPC 상처의 회복 기준월은 밀리지 않는다',()=>{
 const P={year:1500,month:1,realm:3,traits:[],arts:[],st:{},wounds:[],R:()=>.5},L={_in:{},G:{ARTS:[]}},n={name:'적',realm:3,traits:[]};B.specFromGame(L,P,n,{},.5);
 B.applyResult(L,P,n,{insights:[],foeGain:[],foeWounds:{오른팔:2},foeWoundChanges:{오른팔:2},foeConditions:{}});
 const at=n.body.woundAt;P.month=2;B.applyResult(L,P,n,{insights:[],foeGain:[],foeWounds:{오른팔:2},foeWoundChanges:{},foeConditions:{}});assert.equal(n.body.woundAt,at);
});
test('일반 비무의 실제 상처는 양쪽 NPC·주인공에 똑같이 남는다',()=>{
 const n={body:{myos:{}}},P={year:1500,month:1,myori:{}};
 B.applyResult({_in:{}},P,n,{spar:true,insights:[],foeGain:[],foeWounds:{오른팔:2},foeWoundChanges:{오른팔:2},foeConditions:{}});assert.equal(n.body.wounds.오른팔,2);
});
test('실제 동료의 상처와 내상도 본편 인물에 반환된다',()=>{
 const P={year:1500,month:1,myori:{}},npc={name:'동료',body:{myos:{}}},spec={allies:[{id:'a1',npc}]};
 B.applyResult({_in:{}},P,{body:{myos:{}}},{insights:[],foeGain:[],allies:[{id:'a1',wounds:{왼다리:3},woundChanges:{왼다리:3},conditions:{internal:{power:1}},conditionChanges:{internal:{power:1}}}]},spec);
 assert.equal(npc.body.wounds.왼다리,3);assert.equal(npc.body.internal,1);
});
test('약은 보유량만 쓰고 깊은 상처 자체를 지우지 않는다',()=>{
 const b=make({items:{금창약:1},me:{realm:3,hp:.5,hurt:{오른팔:3}}});b.fighters.me.t=0;
 B.act(b,{kind:'item',item:'금창약'});assert.equal(b.items.금창약,0);assert.equal(b.fighters.me.hurt.오른팔,3);
 const hp=b.fighters.me.hp;B.act(b,{kind:'item',item:'금창약'});assert.equal(b.fighters.me.hp,hp);
});
test('해독단은 보유량을 소모하고 약한 독을 실제로 없앤다',()=>{
 const b=make({items:{해독단:1},me:{realm:3,conditions:{poison:{power:.5,until:1e9}}}});b.fighters.me.t=0;B.act(b,{kind:'item',item:'해독단'});
 assert(!b.fighters.me.conditions.poison);assert.equal(b.items.해독단,0);assert(B.result(b).curedPoison);
});
console.log(`${count} combat status checks passed`);
