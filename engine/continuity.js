// Player-known event history: physical access, learned experience and the consequences of chosen actions.
(function(G){
'use strict';const L=G.LIFE,C=L.CONT={},I=()=>L._in,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),plain=s=>String(s||'').replace(/<[^>]*>/g,'');
C.state=P=>P.continuity||(P.continuity={version:1,events:{},shared:{},practice:{},family:{},military:null});
C.key=n=>String(n?.v2id??n?.id??n?.name??'');
C.contact=function(P,n){
 if(!n||n.alive===false||n.missing||n.gone||n.captive||n.storyOnly)return 'none';
 const samePlace=n.home!=null&&n.home===P.place,near=!n.far&&(n.contact==='near'||samePlace||n.home==null&&n.fid&&n.fid===P.member?.fid);
 if(P.jail)return n.visitPermit&&samePlace?'visit':'none';
 if(P.captivity){if(n.captiveWith===P.captivity.owner&&samePlace)return 'visit';return P.captivity.mailAllowed&&C.canRead(P)?'letter':'none';}
 if(n.far||n.contact==='far'||n.home!=null&&n.home!==P.place)return 'letter';
 return near||n.family&&!(n.apart||P.flags.leftHome||P.flags.wasSold)&&P.place===P.home?'visit':n.home==null&&!n.far?'visit':'letter';
};
C.canRead=P=>!I().hasTrait(P,'문맹');
C.study=function(P,amount,source){
 const s=P.literacy||(P.literacy={progress:I().hasTrait(P,'문맹')?0:100,learned:!I().hasTrait(P,'문맹'),sources:[]});
 const was=s.learned;s.progress=clamp(s.progress+amount,0,100);if(source&&!s.sources.includes(source))s.sources.push(source);
 if(s.progress>=100&&!was){s.learned=true;I().loseTrait(P,'문맹');I().say(P,'서툴지만 짧은 글월을 혼자 읽고 답을 적었다. 외운 소리와 글자가 비로소 맞물렸다.','big');}return s;
};
C.nearFamily=P=>(P.bonds||[]).filter(n=>n.alive!==false&&!n.apart&&['아버지','어머니','형제자매','배우자','자식'].some(r=>n.rels?.includes(r))&&C.contact(P,n)==='visit');
C.familySummary=P=>P.captivity?`${P.captivity.owner||(P.captivity.fid&&G.FACTIONS?.find?.(f=>f.id===P.captivity.fid)?.n)||'붙잡힌 곳'}에서 일을 하며 지냈다. 가족 곁으로 돌아갈 자유는 없었다.`:P.jail?'옥 안에서 한 해를 보냈다. 바깥의 가족 소식은 닿는 만큼만 들었다.':P.flags.wasSold&&!C.nearFamily(P).length?'나를 판 집으로 돌아가지 않았다. 지금 머무는 곳에서 품을 팔고 살림을 꾸렸다.':!C.nearFamily(P).length?['곁에 함께 사는 식구는 없었다. 지금 머무는 곳의 살림을 돌보며 지냈다.','혼자 사는 살림이라 손 갈 데가 적었다. 끼니와 잠자리만 챙겼다.','기다리는 식구 없이 한 해를 보냈다. 빈 방에 혼자 등잔을 켜는 날이 많았다.','집안일이라 해 봐야 내 한 몸 건사하는 것이었다.'][(P.flags.famSumN=(P.flags.famSumN||0)+1)%4]/* 한 생에 같은 줄 네 번(2026-12-17 정독) */:null;
C.memory=(P,n,k)=>(C.state(P).shared[C.key(n)]||[]).filter(e=>!k||e.kind===k);
C.shared=function(P,n,kind,text,detail={}){if(!n)return;const a=C.state(P).shared[C.key(n)]||(C.state(P).shared[C.key(n)]=[]);const key=[P.year,P.month,kind,detail.event||text].join(':');if(a.some(e=>e.key===key))return;a.push({key,year:P.year,month:P.month,kind,text,...detail});if(a.length>40)a.shift();/* 함께 겪은 일 기억: 싸움만 「등을 맞댔던」, 나머지는 「같이 애썼던」. 인연 장면·수련은 저마다 기억을 따로 남기므로 겹쳐 적지 않는다(2026-12-21 정독: 단골 객잔·새벽 대련·초식 교정이 「그날 등 맞댔던 거 기억하냐?」로 나왔다) */if(kind!=='rapport'&&kind!=='training')L.RP?.note(P,n,'together',{t:text,fight:kind==='combat'});};
C.allowed=function(P,t){
 const r=C.state(P).events[t.id],name=t.n||'';
 if(L.ED&&!L.ED.allowed(P,t))return false;
 if(t.id==='disband_sect'||t.id==='p13_disband_sect'){// 2026-12-15: 실제 id는 p13_ 접두가 붙어 조건이 걸리지 않았다
  const f=P.member&&P.world?.F?.[P.member.fid];if(!f||!(['몰락','쇠락','와해','붕괴'].includes(f.state)||(f.coh??60)<30))return false;}// 세계 상태(engine/world.js)는 정상·봉문·잠적·몰락·멸문이다. 옛 이름도 받는다
 if(r&&/^나무칼$|^첫 싸움$|가전 무공 첫 수업|성인식/.test(name))return false;
 if((P.captivity||P.jail||(L.V3&&L.V3.stayWhy&&L.V3.stayWhy(P)))&&t.who?.k==='family')return false;// 폐관·진산·관생에 묶인 몸에게도 집안 사건(제사상, 아버지의 부름)이 오지 않는다(원장 L-A061)
 if(P.hurt>=2&&(/산채|추격|원정|표행|출행/.test(name))&&!t.forced)return false;
 if(P.career==='military'&&P.military?.onDuty&&!/군영|군량|군무|부대|순찰|병영|상관|병졸|토벌|요양|내상|수련|소식|가족/.test(name+' '+t.src)&&/유람|의뢰|표행|기연/.test(t.src||''))return false;
 return true;
};
C.before=function(P,t){
 t=L.ED?L.ED.template(P,t):t;let x=t;const prev=C.state(P).events[t.id];
 if(prev&&prev.lastYear<P.year&&P.year-prev.lastYear<6){x={...x,s:`지난번에는 「${String(prev.choice).replace(/\s*「[^」]*」\s*$/,'').replace(/\s*\([^)]*\)\s*$/,'')}」라고 마음먹고 움직였다. ${prev.success?'그 일은 마무리됐지만':'뜻대로 되지 않아'} 이번에는 그 뒤의 사정부터 살폈다. `+x.s};}
 if(t.id==='s_army_raid'&&P.career==='military'){
  const m=C.military(P);if(m.rank===0)x={...x,s:'산채를 치라는 명이 내려왔다. 나는 창을 든 군졸로 대열에 섰다. 지휘관이 지도를 짚고 경로를 정했다. 내게 맡긴 것은 앞길의 흔적과 퇴로를 살피는 일이었다. 고참이 낮게 물었다. "우리 조는 어디로 가면 좋겠나? 본 게 있으면 조장께 알려 드리게."',ch:x.ch.map(c=>({...c,t:c.t.replace('명한다','조장에게 건의한다').replace('이끈다','조와 함께 따른다'),r:{ok:['조장이 내 건의를 듣고 대열의 역할을 나눴다. 나는 맡은 길을 지켰다. 돌아온 뒤 내 이름과 맡았던 일이 군공 장부에 적혔다.'],bad:['맡은 길에서 적의 저항에 밀렸다. 고참의 신호에 맞춰 물러나 부상자를 진 안으로 옮겼다. 지휘관이 실패한 지점부터 다시 물었다.']}}))};
 }
 return x;
};
C.record=function(P,t,c,n,stage){
 const a=C.state(P),old=a.events[t.id],success=['성공','대성공','대승','승','신승'].includes(stage),r={count:(old?.count||0)+1,failures:(old?.failures||0)+(success?0:1),lastYear:P.year,month:P.month,choice:plain(c.t),stage,success,npcId:C.key(n)};a.events[t.id]=r;
 if(n&&success&&!/^지나|거절|사양|모른 척/.test(c.t))C.shared(P,n,'event',`${t.n}: ${plain(c.t)}`,{event:t.id});
 if(n?.family&&/품|돕|약|부양|말린|설득/.test(c.t)){const f=a.family[C.key(n)]||(a.family[C.key(n)]={support:0,attempts:0});f.attempts++;if(success)f.support+=1;f.last=P.year;}
 if(P.career==='military'&&success&&/군영|군량|군무|부대|상관|병졸|토벌/.test(t.n+' '+t.s))C.militaryMerit(P,/싸움|토벌/.test(t.n+' '+c.c)?3:1,t.n);
};
C.practiceBonus=function(P,stat,label){const k=stat+':'+label;return Math.min(10,(C.state(P).practice[k]?.failures||0)*2);};
C.recordCheck=function(P,stat,label,ok){if(!label)return;const k=stat+':'+label,a=C.state(P).practice,r=a[k]||(a[k]={attempts:0,failures:0});r.attempts++;if(!ok)r.failures++;};
C.military=function(P){let m=C.state(P).military;if(!m){m=C.state(P).military={joined:P.year,rank:Math.max(0,P.rung||0),merit:0,onDuty:true,history:[]};}P.military=m;return m;};
C.militaryMerit=function(P,n,why){const m=C.military(P);m.merit+=n;m.history.push({year:P.year,why,merit:n});};
C.militaryYear=function(P){if(P.career!=='military')return;const m=C.military(P);if(m.year===P.year)return;m.year=P.year;m.onDuty=true;
 if(P.hurt>=2){m.onDuty=false;I().say(P,'군의관이 행군 명부에서 내 이름을 뺐다. 상처가 아물 때까지 진 안에서 장비 손질과 가벼운 일만 맡았다.','muted');return;}
 if(m.rank===0&&m.merit>=6&&P.year-m.joined>=2){P.rung=Math.max(1,P.rung||0);P.flags.rung_military=P.rung;}
 const old=m.rank;m.rank=Math.max(m.rank,P.rung||0);if(m.rank>old){const title=G.CAREERS.find(c=>c.id==='military')?.lad[m.rank]||'윗계급';m.history.push({year:P.year,promotion:title});I().say(P,`${title}에 임명한다는 군령을 받았다. 이름을 적은 명부와 맡을 인원이 바뀌었다. 동료들이 그날부터 새 직책으로 불렀다.`,'big');}
 else if(P.year===m.joined)I().say(P,'군적에 이름을 올리고 창과 군복을 받았다. 새벽 점호, 대열 걷기, 보초 교대부터 배웠다. 명을 정하는 사람은 따로 있었고 나는 맡은 자리를 지켰다.','path');
 else I().say(P,`${P.hurt?'몸을 살피며 ':''}점호와 보초, 대열 훈련을 이어 갔다. ${m.merit?'지난 공은 군공 장부에 남아 있다.':'아직 나를 따로 지휘관으로 부르는 사람은 없다.'}`,'muted');};
C.lesson=function(P,n,m){const s=n.lessonTrack||(n.lessonTrack={art:m.def.n,count:0,lastYear:null});if(s.art!==m.def.n){s.art=m.def.n;s.count=0;}s.count++;s.lastYear=P.year;/* 같은 무공을 배운 횟수는 스승이 바뀌어도 이어 센다. 새 스승이 「첫 번째 공부」부터 다시 세지 않게(원장 L-A312) */const la=C.state(P).lessons||(C.state(P).lessons={}),g=la[m.def.n]=(la[m.def.n]||0)+1;const point=['발을 놓는 자리','팔꿈치와 손목의 힘','초식 사이에 숨이 끊기는 곳','허리가 먼저 도는 순서','눈이 가는 곳','거두는 손의 무게'][(g-1)%6];C.shared(P,n,'training',`${m.def.n}의 ${I().J(point,'을를')} 함께 교정했다`);const nm=`${n.name}${I().J(n.name,'은는').slice(n.name.length)}`,k=s.count,art=`「${m.def.n}」`,pc=I().J(m.def.n,'을를').slice(m.def.n.length),ps=I().J(m.def.n,'이가').slice(m.def.n.length),pt=I().J(point,'을를');const T=k===1?`${nm} ${art}에서 ${pt} 짚었다. 직접 펼쳐 보이고 내 손을 다시 고쳤다.`:[`${nm} 지난번 고친 자리부터 확인했다. 이번에는 ${art}에서 ${pt} 짚었다.`,`${nm} 말없이 ${art}${pc} 한 번 펼쳐 보였다. 따라 하자 곧장 ${pt} 짚었다.`,`${nm} 오늘은 ${pt} 보자고 했다. ${art}의 같은 초식을 해가 질 때까지 되풀이했다.`,`${nm} 내 초식을 끝까지 지켜보다가 ${pt} 고쳐 주었다. ${art}${ps} 한결 매끄러워졌다.`][(k-2)%4];return g <= 3 ? `${T} ${g === 1 ? "첫" : LIFE.nativeN(g)} 번째 공부다.` : T;}; /* 네 번째부터는 셈을 세지 않는다 */
C.personTopic=function(P,n,id,text){
 const age=n.age??P.age;if(age<16)return ({practice:'배운 동작이 같은 곳에서 자꾸 틀린다',place:'심부름과 연습을 어떻게 나누면 좋을지 모르겠다',family:'집안 어른들 걱정이 커 보여 마음이 쓰인다',choice:'내가 좋아하는 것을 어른들도 좋아해 줄까',past:'잘못한 일을 혼날까 봐 말하지 못했다'})[id]||text;
 const authored=G.REL_TOPICS?.[n.v2id]||G.REL_TOPICS?.[n.name];if(authored?.[id])return authored[id][0];
 const trusted=L.REL.state(P,n).trust>=40;
 if(n.name==='당소미')return id==='practice'?'흩뿌린 바늘 가운데 진짜 한 침의 끝이 자꾸 흔들린다':id==='choice'?'당가의 이름 뒤에 숨지 않고 내 바늘로 이름을 얻고 싶다':id==='past'&&trusted?'사람을 쓰러뜨리는 수와 더는 던지지 말아야 할 때를 자꾸 생각한다':text;
 if(n.name==='당설')return id==='practice'?'같은 약을 써도 사람마다 맥이 다르게 반응하는 까닭을 끝까지 풀고 싶다':id==='choice'?'독을 다룬다는 이유만으로 살린 사람까지 의심받는 것이 답답하다':id==='past'&&trusted?'사람을 살린 공보다 해독법이 제대로 전해지는 일이 중요하지만 서운함까지 없어지지는 않는다':text;
 const mem=C.memory(P,n).filter(e=>!/제\d+장|(?<![가-힣])제[일이삼사오육칠팔구십]+장(?![가-힣])/.test(e.text||'')).at(-1);return mem&&id==='past'?`지난 「${mem.text}」 일을 내 입으로 다시 이야기하고 싶다`:text;
};
C.canDepart=P=>!P.captivity&&!P.jail&&!(P.hurt>=2)&&!(P.career==='military'&&C.military(P).onDuty);
C.orgDuty=function(P,c,e){
 const id='org:'+c.f.id+':'+e.t,previous=C.state(P).events[id];
 const text=(previous?C.dutyRecall(e.t,previous):'')+e.s(P,c),opts=e.o.filter(o=>!o.need||o.need(P,c));
 if(previous&&e.t==='야간 경계')opts.push({t:'동료와 구간을 나누고 지난 흔적과 대조한다',h:'지난 당번의 경험을 쓴다',go:function*(P){const r=I().check(P,'수읽기',45,Math.min(10,previous.count*2),'경계 흔적 대조');if(r.ok){P.merit=(P.merit||0)+4;I().say(P,'지난번의 발자국 자리와 새로 눌린 풀을 대조했다. 동료와 확인한 구간을 나눠 보고하고 빈 곳에는 순찰을 더 붙였다.','ok');}else I().say(P,'남은 흔적만으로는 사람인지 짐승인지 가리지 못했다. 추측을 사실처럼 보고하지 않고, 동료와 번갈아 새벽까지 지켰다.','muted');}});
 return {text,opts,record(choice){C.state(P).events[id]={count:(previous?.count||0)+1,lastYear:P.year,choice};}};
};
/* 2026-12-14 사용자: 「나선다」 방법을 썼다·확인한 곳을 다시 살폈다는 야간 경계 말이 호위 차출에도 붙어 어색했다. 일마다 지난번을 다르게 떠올린다 */
C.dutyRecall=(t,p)=>{const y=p.lastYear,ch=p.choice||'',out=/빠진다|핑계/.test(ch);
 if(t==='야간 경계'){const did={'소리를 내어 알린다':'소리를 내어 사람들을 깨웠다','혼자 다가가 확인한다':'혼자 다가가 확인했다','기척을 죽이고 나무 위에서 지켜본다':'나무 위에서 숨죽여 지켜보았다','돌을 던져 떠본다':'돌을 던져 떠보았다','동료와 구간을 나누고 지난 흔적과 대조한다':'동료와 구간을 나눠 흔적을 대조했다'}[ch];return `지난번에도 이 담을 지켰다. ${did?`그때는 ${did}. `:''}그때 확인한 곳과 비워 두었던 곳부터 다시 살폈다. `;}
 if(t==='호위 차출')return out?`지난번에는 수련을 핑계로 빠졌다. `:`전에 한 번 호위를 다녀왔다. `;
 return out?`지난번에는 이 일에서 빠졌다. `:/수련|대련|점검|마보|강론/.test(t)?`전에도 같은 수련을 했다. `:/차출|당번|순찰|경계|호송|심부름|쓰는 일|말리기|모으기|장부|심문|경비|수금|사절|사신|징발|운반|망/.test(t)?`전에도 이 일을 맡은 적이 있다. `:``;};
C.civilAddress=(P,n)=>P.career==='military'&&C.military(P).rank===0?'동무':null;

C.sagaAllowed=function(P,ch){return !(P.career==='military'&&C.military(P).onDuty&&/산채|도주|길을 떠/.test(ch.s))&&!P.captivity&&!P.jail&&!(P.hurt>=2&&/산채|도주|길을 떠|관아.*달아|정면/.test(ch.s));};
C.beforeSaga=function(P,ch,n){
 if(P.saga?.def.id!=='brotherhood'||ch.id!=='c3'||!P.saga.flags.gave||(n?.bond||0)<70)return ch;
 return {...ch,s:'{의형}이 관아의 체포 명부를 들고 먼저 찾아왔다. "관은을 훔쳤다는 증언을 하라더군. 지난번 자네가 내 공을 빠뜨리지 않았던 일을 잊을 수 없었소. 내 이름을 팔아 살지는 않겠소." 우리가 겪은 일을 증언할 사람과 장부를 모아야 한다.',ch:[{t:'의형과 함께 증인과 장부를 모아 맞선다',c:'지략',dc:50,ok:['bond+15','fame+150'],bad:['wealth%-20','bond+5'],go:null,r:['함께 구했던 사람들의 증언과 그날의 장부를 관아에 냈다. 모함은 물러갔고, 우리는 서로를 팔지 않고 등을 지켰다.','증언만으로는 장부의 빈칸을 다 메우지 못했다. 보증금을 내고 조사를 더 받았지만 의형은 끝까지 함께 남았다.'],end:[{n:'지킨 맹세',s:'함께 겪은 일과 돌려 준 공이 배신의 갈림길을 바꾸었다.'},{n:'의심 속의 동행',s:'누명은 완전히 벗지 못했어도 서로를 팔지 않았다.'}]}]};
};
C.role=function(P,n){if(!P.v2||n.v2id||!n.fid||!(G.V2_PEOPLE||[]).some(p=>p.fid===n.fid))return;const own=(G.V2_PEOPLE||[]).some(p=>p.name===n.name);if(own)return;if(/태상가주|가주|장문인|교주/.test(n.role||''))n.role=n.family?n.rels?.includes('할아버지')?'할아버지':'집안 어른':'방계 집안의 원로';if(/태상가주|가주|장문인|교주/.test(n.title||''))n.title='방계 집안의 어른';};
C.mournKnown=function*(P){const n=(P.bonds||[]).find(n=>n.alive===false&&n.deathKnown&&!n.mourned&&['아버지','어머니','할아버지','할머니','형제자매'].some(r=>n.rels?.includes(r)));if(!n)return;n.mourned=P.year;const q={ask:'멀리서 들은 부고',text:`${n.name}의 부고가 닿았다. 지금은 ${P.captivity?'속박된 몸이라':P.jail?'옥에 갇혀':'맡은 자리를 떠날 수 없어'} 직접 달려갈 수 없다.`,options:[['있는 자리에서 절하고 애도한다','함께했던 일을 기억한다'],['답신을 맡길 길을 알아본다','문서가 닿는 때까지 기다린다']]};const k=P.auto?0:yield q;I().say(P,k===1?'믿을 만한 사람에게 부고를 전한 이의 행방을 물었다. 나를 대신해 절해 달라는 말을 맡겼다. 내 몫의 절은 이곳에서 따로 올렸다.':'있는 자리에서 고개를 숙였다. 먼 곳의 상에 달려가지는 못했지만, 함께했던 일을 잊지 않기로 했다.','bond');};
// Replace unplayed accomplishments by a sequence of playable danger, pact, expedition and public credit.
const saga=(G.SAGAS||[]).find(s=>s.id==='brotherhood');
if(saga){
 const K=(id,n,when,who,s,ch)=>({id,n,when,who,s,ch}),O=(t,c,dc,ok,bad,go,r,x={})=>({t,c,dc,ok,bad,go,r,...x});
 saga.cast['추격자']={role:'길을 막은 흑도 무인',band:[1,2],cap:3,sex:'m'};
 saga.cast['채주']={role:'산채의 우두머리',band:[1,2],cap:4,sex:'m'};
 const tail=saga.ch.filter(c=>!['c1','c2'].includes(c.id));
 saga.ch=[
 K('c1','제1장 좁아지는 길',{age:[16,23]},'의형','골목 끝에서 흑도 무리가 길을 막았다. 처음 보는 {의형}도 반대편에서 몰려왔다. 사내가 벽 위를 보며 말했다. "뒤쪽 담은 낮아 보이오. 서로 등을 봐 주겠소?" 아직 함께 빠져나오지도, 맹세하지도 않은 사이다.',[
 O('서로 등을 봐 주며 담 쪽으로 빠진다','순발',45,['meet:의형','bond+8'],['meet:의형','hurt:경상'],['pact','retry'],['한 사람은 돌을 던지고 한 사람은 낮은 담을 짚었다. 번갈아 등을 봐 주며 장터의 불빛 속으로 빠져나왔다.','담 앞에서 길이 막혔다. 각자 흩어져 몸을 숨겼다. 나는 넘어지며 상처를 입었고 그 사람과는 시장 어귀에서 다시 만나기로 했다.']),
 O('소리쳐 사람을 부르고 함께 큰길로 나간다','지략',45,['meet:의형','bond+6'],['meet:의형','hurt:경상'],['pact','retry'],['도둑이 들었다고 외치자 가게들이 문을 열었다. 흑도 무리가 흩어지는 사이 둘이 큰길로 빠져나왔다.','사람들은 겁이 나 문을 열지 않았다. 흩어져 도망치느라 약속한 자리에서 다시 만나야 했다.'])]),
 K('retry','엇갈린 뒤의 약속',{gap:[1,2]},'의형','그날 따로 몸을 피한 {의형}을 약속했던 시장 어귀에서 만났다. 먼저 내 상처를 살핀다. "그날은 끝까지 함께 빠져나오지 못했군. 그래도 돌아와 줘서 고맙소."',[
 O('지난 일을 이야기하며 다시 인사를 나눈다','없음',0,['bond+6'],[],'pact',['우리는 각자 어떻게 살아 나왔는지 이야기했다. 그날 무서웠던 이야기가 먼저 나와 둘이 한참 웃었다.'])]),
 K('pact','복숭아나무 아래',{now:true},'의형','{의형}과 함께 위험에서 빠져나온 일을 돌아보았다. "그날 등을 맡겼던 사람을 그냥 벗이라 부르기는 아쉽소." 복숭아나무 아래 술상을 놓고 앞으로 어떤 사이로 남을지 물었다.',[
 O('결의형제를 맺는다','없음',0,['meet:의형','castrel:의형:의형제','bond+20'],[],'c2',['함께 겪은 일을 이름 삼아 맹세했다. 앞으로 서로의 사정을 먼저 듣고, 위험한 일은 혼자 정하지 않기로 했다.']),
 O('벗으로 오래 지내자고 한다','없음',0,['castrel:의형:벗','bond+10'],[],null,['맹세를 서두르지 않고 벗으로 남았다. 헤어지는 길에 다음에 만날 장터를 정했다.'],{end:[{n:'등을 맡긴 벗',s:'한 번의 위험을 함께 겪은 뒤에도 서로의 삶을 존중했다.'},{n:'등을 맡긴 벗',s:''}]})]),
 K('c2','제2장 산채 아래',{gap:[2,5]},'의형','장꾼들이 산채에 붙잡힌 사람들을 구해 달라 했다. {의형}이 흙 위에 길을 그렸다. "나는 뒷문과 인질을 맡겠소. 자네는 앞길을 어떻게 열겠소?" 인질은 여럿이고 산채 사람은 그보다 많다.',[
 O('의형이 사람을 빼내는 동안 우두머리를 막는다','싸움',0,['fame+120','bond+10'],['hurt:경상','bond+2'],['credit','recover'],['우두머리가 물러난 사이 {의형}이 뒷문에서 인질들을 데리고 나왔다. 장꾼들이 횃불을 들고 길을 지켜 주어 모두 마을로 돌아왔다.','나는 앞길을 열지 못했다. {의형}도 사람들을 데리고 나오지 못해 둘이 퇴로부터 지켜야 했다. 다친 몸을 추슬러 다른 길을 찾아야 한다.'],{fight:'채주',ally:'의형',spar:true}),
 O('몸값과 풀어 줄 사람을 놓고 교섭한다','언변',55,['wealth%-5','fame+60','bond+8'],['bond+2'],['credit','recover'],['마을 대표를 증인으로 세우고 빼앗은 사람부터 풀어 주기로 약속을 받았다. {의형}이 숫자를 세어 마지막 사람까지 데리고 나왔다.','조건이 맞지 않았다. 무리하게 들어가지 않고 돌아와 마을 사람들에게 아직 구하지 못했다고 그대로 알렸다.']),
 O('힘이 부족하니 마을과 관아의 도움부터 구한다','없음',0,['bond+3'],[],'recover',['행동을 서두르지 않았다. 우리가 살핀 길과 인질 수를 마을 대표에게 전했다. 장정들이 모이는 동안 {의형}과 번갈아 산채 길목을 지켜보았다.'])]),
 K('recover','다시 살핀 길',{gap:[1,3]},'의형','지난번 산채 앞에서 물러난 일을 잊지 않았다. {의형}이 새로 알아낸 초소 위치를 펴 보였다. 이번에는 마을 장정들도 퇴로를 지켜 주겠다고 했다.',[
 O('역할과 퇴로를 다시 정해 나선다','없음',0,['real+5','bond+4'],[],'c2',['들킨 길을 피하고, 물러날 신호를 먼저 맞췄다. 이번에는 장정들이 횃불을 들고 퇴로 양쪽에 섰다.'])]),
 K('credit','마을에 돌아와',{now:true},'의형','사람들이 두 사람이 한 일을 물었다. 앞길을 지킨 내 모습을 본 사람도 있고, {의형}에게 이끌려 나온 사람도 있었다. {의형}은 제 공은 말하지 않고 술잔만 비웠다.',[
 O('의형이 맡았던 일을 구체적으로 알린다','없음',0,['fame+200','bond+12','flag:gave'],[],'c3',['사람들 앞에서 {의형}이 사람 수를 세고 퇴로를 지킨 일을 하나씩 이야기했다. 그가 말없이 내 잔을 채웠다.']),
 O('두 이름과 맡았던 일을 함께 남긴다','없음',0,['fame+250','bond+8'],[],'c3',['마을 장부에 두 이름과 맡았던 일을 나란히 적었다. 돌아온 사람들이 저마다 본 것을 덧붙였다.'])]),...tail];
}
})(typeof window!=='undefined'?window:globalThis);
