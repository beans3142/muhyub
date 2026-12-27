require('../../v2/combat/engine/conditions.js');
// 실제 엔진을 통해 성장·선택·관계의 관찰 정보·전쟁 이탈·전투 학습을 검산한다.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..', '..');global.window=global;
const html=fs.readFileSync(path.join(root,'v2/index.html'),'utf8');
for(const [,file] of html.matchAll(/<script src="([^"?]+)/g)){
 if(!/^(data|engine|v2\/data|v2\/engine)\//.test(file))continue;
 let source=fs.readFileSync(path.join(root,file),'utf8');
 if(file==='engine/life.js')source=source.replace('G.LIFE = LIFE;','LIFE.depthTest={birth,earlyYear,trainYear,breakYear,storyFx,sagaYear,learn,pillWorth,absorbPill,bookYear};G.LIFE = LIFE;');
 if(file==='v2/engine/v2.js')source=source.replace('V2.BIG =','V2.depthTest={reach,orderScene,inviteScene,startSetup};V2.BIG =');
 vm.runInThisContext(source,{filename:file});
}
const L=global.LIFE;L.init();const T=L.depthTest;
function drain(g,answer=0){let r=g.next(),n=0;while(!r.done&&n++<10000)r=g.next(r.value?.ask?(typeof answer==='function'?answer(r.value):answer):undefined);assert(r.done);return r.value;}
function hero(realm=3){
 const P=L.create({seed:731,noWorld:true,custom:{year:1490,origin:'tang_178',apt:{근골:90,오성:90,심성:90,풍모:70,기연:60}}});P.auto=true;drain(T.birth(P));
 Object.assign(P,{realm,stage:0,age:20,year:1510,qi:50,capa:100,pqi:0,pur:100,flow:80,enl:3,hurt:0,wounds:[],fights:0,real:200,alive:true,plan:'수련'});P.cultivation={formed:realm>0,intent:realm>0,history:[]};P.flags={};P.gates={};P.R=()=>.25;
 const def=ARTS.find(a=>a.g==='일류'&&(a.roles||[a.role]).includes('공격'));P.arts=[{def,sung:L._in.artMax(def)*.25,prof:0}];return P;
}
function person(P,ext={}){const n=L._in.makeNpc(P,'동문',[0,0],{martial:true});Object.assign(n,{name:'검산',realm:2,age:22,know:2,bond:35,alive:true,home:P.place,rels:['동문'],temper:'다정함'},ext);L._in.meet(P,n);return n;}
let count=0;const test=(name,fn)=>{fn();count++;console.log('pass:',name);};
test('자질 성장 배율의 한계효용이 줄어든다',()=>{assert(L.T.cur(150)>L.T.cur(90));assert(L.T.cur(200)-L.T.cur(150)<L.T.cur(150)-L.T.cur(100));assert(L.T.growthMul({realm:1})>L.T.growthMul({realm:6}));});
test('하위 호칭에 초입·완숙·극을 표시하지 않는다',()=>{for(let r=1;r<=3;r++)for(let stage=0;stage<3;stage++){const P=hero(r);P.stage=stage;assert(!/초입|완숙|극|수준/.test(L.GA.axis1(P).v));}const P=hero(4);assert.equal(L.GA.axis1(P).k,'깨달음');});
test('하위 성장에 극 단계 대기를 요구하지 않는다',()=>{const P=hero(2);assert(L.nextAxes(P).ok[4]);const Q=hero(4);assert(!L.nextAxes(Q).ok[4]);});
test('나이 보정이 상위 깨달음을 자동 지급하지 않는다',()=>{const P=hero(4);P.age=90;P.apt.근골=P.apt.오성=150;const before=[P.qi,P.enl,P.realm];L.paceUp(P);assert.deepEqual([P.qi,P.enl,P.realm],before);});
test('개량한 무공의 원본을 다시 배워도 복제되지 않는다',()=>{const P=hero(),def=P.arts[0].def;P.arts[0].lineage=[def.n];P.arts[0].def={...def,n:'진'+def.n};T.learn(P,def,'가문의 과정을 따라 전수받았다');assert.equal(P.arts.length,1);});
test('영약은 내공·그릇·남은 약기에 남고 같은 약을 다시 먹으면 크게 줄되 없어지지는 않는다',()=>{const P=hero();P.qi=95;P.capa=100;const a=T.pillWorth(P,'상품','검산단').qi;P.pillAte={'검산단':1};const b=T.pillWorth(P,'상품','검산단').qi;assert(b>a*.4&&b<a*.65);T.absorbPill(P,a,.25);assert(P.capa>100);assert(P.qi>95);assert(P.pqi>0);const stored=P.pqi;P.qi=P.capa;T.trainYear(P,{수련:2});assert(P.pqi>=stored,'그릇이 찼다고 약기를 버리지 않는다');});
test('입문은 거절할 수 있고 가출한 아이를 다시 끌고 오지 않는다',()=>{const P=hero(0);P.age=10;P.member=null;P.place=P.home;P.flags.sectAt={fid:'huashan',age:10,sure:true,rank:0};const g=T.earlyYear(P),q=g.next();assert.equal(q.value.ask,'산문의 제자 시험');g.next(1);assert.equal(P.member,null);P.flags.leftHome=P.year;P.flags.sectAt={fid:'huashan',age:10};assert(T.earlyYear(P).next().done);});
test('은거는 기존 소속 때문에 해제되지 않으며 전쟁은 종료된다',()=>{const P=hero();L.W.goQuiet(P);L.W.year(P,{생업:4});assert(P.flags.quiet);assert.equal(L.C.start(P,'war'),false);P.chain={id:'war',v:{sworn:1},step:'order'};drain(L.C.month(P,4));assert.equal(P.chain,null);});
test('반쪽 비급 첫 장에는 부모 사망·무공 이름 공개를 강요하지 않는다',()=>{const s=SAGAS.find(s=>s.id==='legacy');for(const ch of s.ch.slice(0,2))for(const c of ch.ch){assert(!(c.ok||[]).some(e=>/^kill:/.test(e)));assert(!(c.ok||[]).some(e=>/^book:/.test(e)));}assert(s.ch[1].ch.length>=4);});
test('관계 수치는 선물만으로 신뢰와 충성을 올리지 않는다',()=>{const P=hero(),n=person(P),s=L.REL.state(P,n),trust=s.trust,loyalty=s.loyalty;L.RP.note(P,n,'gift',{item:'차'});assert.equal(s.trust,trust);assert.equal(s.loyalty,loyalty);assert(s.affection>25);});
test('같은 사건 기억은 관계 효과를 중복 지급하지 않는다',()=>{const P=hero(),n=person(P);L.RP.note(P,n,'helped',{t:'검산'});const before=L.REL.state(P,n).trust;L.RP.note(P,n,'helped',{t:'검산'});assert.equal(L.REL.state(P,n).trust,before);});
test('같은 조언도 인물과 관계·상황에 따라 결과가 달라진다',()=>{const P=hero(),n=person(P),s=L.REL.state(P,n);s.trust=90;s.respect=80;s.openness=60;P.R=()=>.5;let t={id:'choice',text:'앞으로의 길',status:'open',attempts:0};assert(L.REL.resolve(P,n,t,'advice').success);s.trust=0;s.respect=0;s.openness=0;s.resentment=90;P.apt.심성=10;t={...t,attempts:0,status:'open'};assert(!L.REL.resolve(P,n,t,'advice').success);});
test('매듭지은 고민은 다음 대화에서 다시 초기화되지 않는다',()=>{const P=hero(),n=person(P),s=L.REL.state(P,n);s.trust=100;s.respect=100;s.openness=100;P.R=()=>0;const t=L.REL.topic(P,n);L.REL.resolve(P,n,t,'advice');assert.equal(t.status,'open');assert.equal(L.REL.topic(P,n)?.id,t.id);P.year++;assert(L.ED.followup(P,n,t));L.REL.resolve(P,n,t,'listen');assert.equal(t.status,'closed');assert.notEqual(L.REL.topic(P,n)?.id,t.id);});
test('가르침은 실제 초식·숙련을 올리고 같은 해 중복 효과가 없다',()=>{const P=hero(),n=person(P,{realm:5,rels:['스승']});const m=P.arts[0],before=m.sung;const out=L.REL.lesson(P,n);assert(out.gain>0&&m.sung>before&&m.prof>0);assert.equal(L.REL.lesson(P,n),null);});
test('내 수련 지도가 상대에게도 남고 누적 후 성장한다',()=>{const P=hero(4),n=person(P,{realm:1,cap:3});for(let j=0;j<4;j++)L.REL.influence(P,n,'practice',2);assert.equal(n.realm,2);assert(n.real>0&&n.prof>0);assert(L.REL.observed(P,n).some(x=>x[0]==='내가 남긴 영향'));});
test('잘 모르는 인물의 정확한 경지·속내·취향을 보이지 않는다',()=>{const P=hero(),n=person(P,{know:1,realm:7,secret:{shown:false,t:'숨김'},home:'luoyang'}),rows=L.npcInfo(P,n);assert(!rows.some(([k])=>['경지','속내','사는 곳','성정'].includes(k)));assert(!L.npcProse(P,n).prose.includes('숨김'));});
test('멀리 있는 인물의 새 경지와 직책은 마지막 만남을 덮어쓰지 않는다',()=>{const P=hero(),n=person(P,{know:4,realm:2,org:'옛 문파'});L.REL.see(P,n);n.realm=7;n.org='새 문파';n.far=true;n.contact='far';n.fid=null;P.year+=5;const rows=L.npcInfo(P,n);assert(rows.some(([k,v])=>k==='경지'&&v.includes('이류')));assert(!JSON.stringify(rows).includes('새 문파'));});
test('원수는 친밀도와 무관하게 중요한 관계로 남고 스친 사람과 구분한다',()=>{const P=hero(),n=person(P,{know:1,bond:-60,rels:['원수']});assert.equal(L.REL.category(P,n),'갈등과 원한');const m=person(P,{know:1,bond:0,rels:['아는 사람']});assert.equal(L.REL.category(P,m),'스쳐 간 사람');});
test('멀리서 소식 없이 죽은 인물의 사망을 전지적으로 알려주지 않는다',()=>{const P=hero(),n=person(P,{know:4});L.REL.see(P,n);P.year+=5;n.far=true;n.contact='far';n.fid=null;n.alive=false;assert(!L.REL.deathKnown(P,n));assert.notEqual(L.REL.category(P,n),'기억에 남은 사람');assert(!L.REL.label(P,n).includes('고인'));});
const B=require('../../v2/combat/engine/bout.js');
function bout(){return B.create({seed:42,spar:true,me:{n:'나',realm:3,stage:1,sty:'강',myos:{평:1,강:2,유:2,변:2},ax:{str:130,spd:130,tough:300,tec:130}},foes:[{id:'f1',n:'상대',realm:3,stage:1,sty:'강',myos:{평:1,강:2,유:2},ax:{str:130,spd:130,tough:300,tec:130},exp:.8}]});}
test('초반에는 학습된 대응과 전술이 없으며 실패 경험 뒤에 열린다',()=>{const b=bout(),a=b.fighters.f1,d=b.fighters.me;b.R=()=>.99;const p={who:'f1',myo:'강',shown:'강'};assert.equal(B.defenseChoices(b,p).length,0);for(let j=0;j<2;j++){d.hp=1;a.hp=1;B.strike(b,'f1','me',a.forms[0],'강','막기');}const choices=B.defenseChoices(b,p);assert(choices.some(x=>x.guard==='막기'));assert(B.attackTactics(b,'f1').some(x=>x.tactic==='timing'));});
test('방어를 개선하면 실패해도 피해가 줄며 상대도 학습한다',()=>{const b=bout(),a=b.fighters.f1,d=b.fighters.me;b.R=()=>.99;for(let j=0;j<2;j++){d.hp=1;B.strike(b,'f1','me',a.forms[0],'강','막기');}d.hp=1;const raw=B.strike(b,'f1','me',a.forms[0],'강','막기')[0].dmg;d.hp=1;const learned=B.strike(b,'f1','me',a.forms[0],'강',{guard:'막기',strategy:'완충'})[0];assert(learned.learned);assert(learned.dmg<raw);assert(B.adaptation(a,d).responses.막기>=4);});
test('보지 못한 상처를 노리는 전술은 나타나지 않는다',()=>{const b=bout(),a=b.fighters.f1,d=b.fighters.me;B.adaptation(d,a).exchanges=4;a.hurt.왼팔=2;a.info.seen.delete('hurt:왼팔');assert(!B.attackTactics(b).some(x=>x.tactic==='pressure'));a.info.seen.add('hurt:왼팔');assert(B.attackTactics(b).some(x=>x.tactic==='pressure'));});
console.log(`depth: ${count} checks passed`);
