// 영약 흡수 검산: 그릇·다루는 힘·스승·호법·계열 내성·평생 한 번·덜 녹인 약 기운·잡박을 실제 엔진으로 잰다.
// 기준(2026-12-14 사용자 확정 설계): 공청석유(두 갑자)를 먹어도 사람마다 받는 몫이 크게 다르다.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..', '..');global.window=global;
const html=fs.readFileSync(path.join(root,'v2/index.html'),'utf8');
for(const [,file] of html.matchAll(/<script src="([^"?]+)/g)){
 if(!/^(data|engine|v2\/data|v2\/engine)\//.test(file))continue;
 let source=fs.readFileSync(path.join(root,file),'utf8');
 if(file==='engine/life.js')source=source.replace('G.LIFE = LIFE;','LIFE.pillTest={birth,pillWorth,pillMark,absorbPill,pillHelp};G.LIFE = LIFE;');
 vm.runInThisContext(source,{filename:file});
}
const L=global.LIFE;L.init();const T=L.pillTest;
function drain(g){let r=g.next(),n=0;while(!r.done&&n++<10000)r=g.next(r.value?.ask?0:undefined);}
const heart=g=>ARTS.find(a=>a.g===g&&(a.roles||[a.role]).includes('심법'));
function man({realm,age,apt,qi,capa,enl,hg,sung=.5}){
 const P=L.create({seed:731,noWorld:true,custom:{year:1490,origin:'tang_178',apt}});P.auto=true;drain(T.birth(P));
 Object.assign(P,{realm,stage:1,age,year:1510,qi,capa,pqi:0,pur:95,flow:70,enl,hurt:0,wounds:[],alive:true,bonds:[]});
 P.apt={...P.apt,...apt};P.cultivation={formed:true,intent:true,history:[]};P.flags={};P.gates={};P.R=()=>.9;
 const d=heart(hg);P.arts=[{def:d,sung:L._in.artMax(d)*sung,prof:0}];return P;
}
const kq=P=>T.pillWorth(P,'극품','공청석유').qi;
const eat=(P,o={})=>{const q=kq(P);const r=T.absorbPill(P,q,.25,null,{pur:100,...o});return r;};
const rows=[];const show=(label,P,r)=>{rows.push([label,Math.round(r.potency),Math.round(r.retained),Math.round(r.ratio*100)+'%',Math.round(r.vessel),Math.round(r.room),r.skill.toFixed(2)]);return r;};
const kid=()=>man({realm:2,age:15,apt:{근골:50,오성:50,심성:50},qi:15,capa:40,enl:1,hg:'이류'});
const a=show('열다섯 이류, 혼자',null,eat(kid()));
const b=show('같은 소년, 스승과 호법',null,eat(kid(),{master:true,guard:true}));
const c=show('마흔 해 절정, 명문 심법',null,eat(man({realm:4,age:32,apt:{근골:70,오성:70,심성:70},qi:40,capa:120,enl:4,hg:'상승'})));
const d=show('화경, 단전이 거의 참',null,eat(man({realm:6,age:68,apt:{근골:70,오성:80,심성:80},qi:300,capa:360,enl:7,hg:'절세'})));
const gifted=man({realm:2,age:15,apt:{근골:95,오성:95,심성:90},qi:15,capa:40,enl:2,hg:'일류'});
const e=show('열다섯 이류, 근골·오성 뛰어남',null,eat(gifted));
console.table(rows.map(r=>({누구:r[0],약력:r[1],붙듦:r[2],비율:r[3],그릇:r[4],남은자리:r[5],다루는힘:r[6]})));
let n=0;const t=(name,fn)=>{fn();n++;console.log('pass:',name);};
t('같은 약도 사람에 따라 크게 다르다',()=>{assert(b.retained>a.retained*1.4);assert(e.retained>a.retained*1.2);assert(a.retained<a.potency*.25);});
t('열다섯 이류는 열 해 남짓, 스승이 있으면 일류 문턱을 넘길 만큼',()=>{assert(a.retained>=7&&a.retained<=16,a.retained);assert(b.retained>=18,b.retained);});
t('단전이 거의 찬 화경은 제 내공에 비해 얼마 못 받는다',()=>{assert(d.retained<c.retained,`${d.retained} ${c.retained}`);assert(d.retained/300<.15);assert(c.retained/40>.6);});
t('작은 약은 큰 약보다 받는 비율이 높다',()=>{const P=kid();const r=T.absorbPill(P,8,.25,null,{pur:60});assert(r.ratio>a.ratio*2.5,r.ratio);});
t('덜 녹인 약 기운이 있으면 다음 약을 덜 받는다',()=>{const P=kid(),r1=eat(P);const Q=kid();const r0=T.absorbPill(Q,60,.25,null,{});const P2=kid();P2.pqi=Q.pqi;const r2=T.absorbPill(P2,60,.25,null,{});const P3=kid();const r3=T.absorbPill(P3,60,.25,null,{});assert(r2.retained<r3.retained*.8,`${r2.retained} ${r3.retained}`);});
t('최상급은 평생 한 번',()=>{const P=kid();T.pillMark(P,'공청석유');assert.equal(T.pillWorth(P,'극품','공청석유').qi,0);assert(T.pillWorth(P,'극품','대환단').qi>0);});
t('같은 계열은 이름이 달라도 두 번째부터 크게 준다',()=>{const P=kid();const before=T.pillWorth(P,'상품','천년설삼').qi;T.pillMark(P,'백년설삼');const after=T.pillWorth(P,'상품','천년설삼').qi;assert(after<before*.65&&after>0,`${before} ${after}`);});
t('탁한 약 기운은 정순도를 낮춘다',()=>{const P=kid();P.pur=95;T.absorbPill(P,30,.25,null,{pur:50});assert(P.pur<95);});
t('천무지체 같은 흡수 체질은 더 받는다',()=>{const P=kid(),Q=kid();L.T.pillAbsorb=(x=>x===Q?1.6:1);const r1=eat(P),r2=eat(Q);assert(r2.retained>r1.retained*1.3);});
console.log(`check_pill_absorb: ${n} passed`);
