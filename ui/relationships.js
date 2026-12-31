// 인연(2026-12-26 사용자: 찾아가거나 뭐가 너무 힘들다. 사람이 많아졌을 때도 생각한다). 한 줄에 한 사람. 얼굴, 사이, 지금 형편, 할 수 있는 일이 줄에 다 있다.
// 줄을 누르면 자세한 내용이 아래로 펴지고, 줄 끝의 단추로 바로 찾아간다. 못 가면 까닭이 그 자리에 적힌다. 단추와 길 고르기는 ui/wayui.js(WAY), 규칙은 v2/engine/world/journey.js(LIFE.GO)
/* global LIFE, Game, npcFace, imgTag, PLACES2, WAY */
(function () {
const R=LIFE.REL;if(!R)return;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state={seed:null,query:'',scope:'main',open:null,more:{}},STEP=14;
const has=(n,...l)=>(n.rels||[]).some(r=>l.includes(r));
const role=n=>(n.rels||[]).filter(r=>!['아는 사람','제안자','가족'].includes(r)).slice(0,2).map(r=>r==='형제자매'&&LIFE.kinWord&&Game.P&&LIFE.kinWord(Game.P,n)||r).join(' · ')||((n.rels||[]).includes('가족')?'가족':'아는 사람');
const nm=id=>(PLACES2[id]||{}).n||'';
const unk=n=>typeof unkName==='function'&&unkName(n.name);
const call=n=>unk(n)?'???':n.name;
const scopes=[['main','중요한 사람'],['now','바로 볼 사람'],['long','오래 못 본 사람'],['town','고을별'],['family','가족'],['sect','사문과 동료'],['foe','원한'],['all','모두']];
const FAM=['아버지','어머니','형제자매','배우자','자식','할아버지','할머니','외할아버지','외할머니','사촌','친척','가족'],SECT=['스승','사부','제자','사형','사저','사제','사매','동문','동료','사문 어른','사숙','사백','사고','수하'];
const RANK=[['배우자','정인','혼약','정혼자'],['마음에 둔 사람','아버지','어머니','자식'],['스승','사부','의형제','원수'],['제자','벗','형제자매','은인','맞수'],['사형','사저','사제','사매','할아버지','할머니','수하']];
// 누가 중요한가: 맺은 사이, 쌓인 정, 이야기가 있는 사람, 지금 곤란한 사람의 차례
const weight=n=>{const i=RANK.findIndex(l=>has(n,...l));return (i<0?0:[90,66,60,42,24][i])+Math.min(70,Math.abs(n.bond||0))*.8+(n.v2id&&(window.LEAD_EV||{})[n.v2id]?22:0)+(n.trouble?30:0);};
// 얼굴을 본 지 몇 해인가. 함께 살거나 올해 보았으면 0
const gap=(P,n)=>{const y=Math.max(n.lastPhysical??-1e4,n.observed?.year??-1e4,n.seenY??-1e4,n.met??-1e4,n.since??-1e4);return y<-9e3?null:Math.max(0,P.year-y);};
const deadKnown=(P,n)=>n.alive===false&&R.deathKnown(P,n);
const people=P=>(LIFE.bondsByDepth?LIFE.bondsByDepth(P):P.bonds).filter(n=>(n.rels||[]).length&&!n.beast&&n.name);
function info(P,n){ // 한 사람에게 필요한 셈을 한 번만 한다
 const v=LIFE.GO?LIFE.GO.visit(P,n):{ok:false},at=v.at||(n.alive===false||n.missing||!LIFE.GO?null:LIFE.GO.where(P,n));
 return {n,v,at,w:weight(n),g:gap(P,n),dead:deadKnown(P,n),lost:n.alive===false&&!deadKnown(P,n)||!!n.missing};
}
function match(P,x,q){
 const n=x.n,k=R.knowledge(P,n),t=[unk(n)?'':n.name,(n.rels||[]).join(' '),n.role,k>=2?n.org:'',k>=2?n.title:'',k>=3?n.temper:'',n.epithet,nm(x.at),(PLACES2[x.at]||{}).r].join(' ').toLowerCase();
 return q.toLowerCase().split(/\s+/).filter(Boolean).every(w=>t.includes(w));
}
const home9=(P,n)=>n.alive!==false&&has(n,'아버지','어머니','할아버지','할머니','형제자매','자식')&&!n.apart&&!n.far&&!n.missing&&n.home===P.home&&P.place===P.home&&(n.age<18||P.age<18); // 한 지붕 아래 사는 식구
const YR=n=>LIFE.yearsWord?LIFE.yearsWord(n):'';
function where(P,x){
 const n=x.n;if(x.dead)return '세상을 떠났다';if(n.missing)return '어디에 있는지 모른다';
 if(!x.at)return n.alive===false||x.v.why==='어디 사는지 모른다'?'':'어디 사는지 모른다';if(P.road)return x.at===P.road.from&&has(n,'배우자')?'집에 있다':nm(x.at);
 if(x.at===P.place)return has(n,'배우자')||home9(P,n)?'한집에 산다':window.V4?'이 고을에 산다':'이 고을 사람';const mo=LIFE.GO.plan(P,x.at,{round:true}).mo;return window.V4?`${nm(x.at)}에 산다고 들었다`:`${nm(x.at)}, ${LIFE.GO.road(mo)}`;
}
function row(P,x){
 const n=x.n,k='n:'+n.id,open=state.open===n.id,last=n.observed,away=R.away(P,n),pic=away&&last&&!((last.age??n.age)<16&&n.age>=16)?Object.assign({},n,{age:last.age,realm:last.realm,stage:last.stage}):n,face=unk(n)?null:npcFace(pic,P); /* 만나 본 사람은 얼굴이 뜬다. 전에는 잠깐 마주친 사람이 「人」으로 비어 있었다(2026-12-31 사용자 「사람 사라짐 이슈」) */
 const st=x.dead?'':n.trouble?'곤란한 일이 있다':R.attitude&&R.attitude(P,n)||R.label(P,n),g=x.dead||!R.away(P,n)||x.g==null||x.g<2||has(n,'배우자')?'':`${YR(x.g)} 못 봤다`;
 const act=x.dead||home9(P,n)&&x.v.why&&P.age<10?'':WAY.act(P,n);
 return `<div class="bp${open?' open':''}${x.dead?' dead':''}${has(n,'원수','숙적')?' foe':''}" data-person="${n.id}"><button type="button" class="bp-m" data-bp="${n.id}" aria-expanded="${open}"><span class="bp-f">${face?imgTag(face,'',true):'<i aria-hidden="true">人</i>'}</span><span class="bp-t"><b>${E(call(n))}</b> <em>${E(role(n))}</em><small>${[st,g].filter(Boolean).map(E).join(' · ')}</small><small class="bp-w">${E(where(P,x))}</small></span></button><div class="bp-a">${act}</div>${WAY.opened(k)&&x.at&&x.v.ok?WAY.plan(P,x.at,n):''}${open?detail(P,n):''}</div>`;
}
function detail(P,n){
 const pr=LIFE.npcProse?LIFE.npcProse(P,n):{list:[],prose:''};
 return `<div class="bp-d"><div class="kv pinfo">${pr.list.map(([k,v])=>`<span>${E(k)}</span><b>${E(v)}</b>`).join('')}</div>${pr.prose?`<p class="pprose">${E(pr.prose)}</p>`:''}${LIFE.RP?LIFE.RP.cardHtml(P,n,E):R.cardHtml(P,n,E)}</div>`;
}
const list=(P,key,l)=>{const n=state.more[key]||STEP;return l.slice(0,n).map(x=>row(P,x)).join('')+(l.length>n?`<button type="button" class="bond-more" data-bond-more="${E(key)}">${LIFE.menWord(l.length-n)} 더 보기</button>`:'');};
const sec=(P,key,t,l,extra='')=>l.length?`<section class="bs"><h4>${E(t)} <small>${LIFE.menWord(l.length)}</small>${extra}</h4>${list(P,key,l)}</section>`:'';
const byW=(a,b)=>b.w-a.w;
function body(P){
 const all=people(P).map(n=>info(P,n)),live=all.filter(x=>!x.dead).sort(byW),dead=all.filter(x=>x.dead).sort(byW),q=state.query.trim();
 if(q){const l=live.concat(dead).filter(x=>match(P,x,q));return {n:l.length,h:list(P,'q',l)||`<p class="mut">「${E(q)}」에 맞는 사람이 없다. 이름, 사이, 소속, 고을로 찾을 수 있다.</p>`};}
 const s=state.scope,not=t=>`<p class="mut">${t}</p>`;
 if(s==='main'){const l=live.filter(x=>!x.lost&&x.w>=30);return {n:l.length,h:sec(P,'main','중요한 사람',l)+sec(P,'rest','그 밖에 아는 사람',live.filter(x=>!x.lost&&x.w<30))+sec(P,'lost','소식이 끊긴 사람',live.filter(x=>x.lost))||not('아직 인연을 맺은 사람이 없다.')};}
 if(s==='now'){const near=live.filter(x=>x.v.ok&&x.v.kind==='near'),days=live.filter(x=>x.v.ok&&x.v.kind==='trip'&&LIFE.GO.plan(P,x.at,{round:true}).mo<1);return {n:near.length+days.length,h:sec(P,'near','같은 고을',near)+sec(P,'days','며칠 길',days)||not(`지금 바로 볼 수 있는 사람이 없다.${P.age<10?' 열 살이 되면 혼자 찾아갈 수 있다.':''}`)};}
 if(s==='long'){const l=live.filter(x=>x.g>=2&&!x.lost&&!has(x.n,'원수')&&x.w>=12).sort((a,b)=>b.g*(20+b.w)-a.g*(20+a.w));return {n:l.length,h:sec(P,'long','오래 못 본 사람',l)||not('두 해 넘게 못 본 사람이 없다.')};}
 if(s==='town'){const m=new Map();for(const x of live){const k=x.at||'';(m.get(k)||m.set(k,[]).get(k)).push(x);}
  const L=[...m].sort((a,b)=>(a[0]===P.place?-1:b[0]===P.place?1:!a[0]?1:!b[0]?-1:LIFE.GO.path(P.place,a[0]).d-LIFE.GO.path(P.place,b[0]).d));
  return {n:live.length,h:L.map(([at,l])=>{const mo=at&&at!==P.place?LIFE.GO.plan(P,at).mo:0,k='p:'+at;return `<section class="bs"><h4>${at?E(nm(at)):'어디 사는지 모르는 사람'} <small>${at===P.place?'지금 있는 곳, ':at?(mo<1?'며칠 길, ':LIFE.GO.word(mo)+' 길, '):''}${LIFE.menWord(l.length)}</small>${at&&at!==P.place&&!P.road?`<span class="bs-a">${WAY.placeBtn(P,at)}</span>`:''}</h4>${WAY.opened(k)?WAY.plan(P,at):''}${list(P,k,l)}</section>`;}).join('')||not('아직 인연을 맺은 사람이 없다.')};}
 const f={family:x=>has(x.n,...FAM),sect:x=>has(x.n,...SECT)||P.member&&x.n.fid===P.member.fid&&R.knowledge(P,x.n)>=2,foe:x=>has(x.n,'원수','숙적','맞수','습격자','추적자')||x.n.cut&&x.n.cut.m==='hostile'}[s];
 if(f){const l=live.filter(f),d=dead.filter(f);return {n:l.length,h:sec(P,s,scopes.find(x=>x[0]===s)[1],l)+sec(P,s+'d','세상을 떠난 사람',d)||not('여기에 드는 사람이 없다.')};}
 return {n:all.length,h:sec(P,'all','살아 있는 사람',live)+sec(P,'dead','세상을 떠난 사람',dead)||not('아직 인연을 맺은 사람이 없다.')};
}
R.html=function(P){
 if(state.seed!==P.seed){Object.assign(state,{seed:P.seed,query:'',scope:'main',open:null,more:{}});WAY.reset();}
 const b=body(P);
 return `<div class="bonds-explorer" data-bond-seed="${P.seed}"><div class="bond-controls" data-bond-strip>${WAY.strip(P)}<label class="bond-search"><span class="sr">인연 찾기</span><input type="search" data-bond-search placeholder="이름, 사이, 소속, 고을로 찾기" value="${E(state.query)}" autocomplete="off" enterkeyhint="search"></label><div class="bond-filters" role="group" aria-label="인연 묶어 보기">${scopes.map(([k,t])=>`<button type="button" data-bond-scope="${k}" aria-pressed="${!state.query&&state.scope===k}">${t}</button>`).join('')}</div></div><div data-bond-results>${b.h}</div></div>`;
};
function refresh(root){
 const P=typeof Game!=='undefined'?Game.P:null;if(!P||!root)return;
 root.querySelector('[data-bond-results]').innerHTML=body(P).h;root.querySelectorAll('[data-bond-scope]').forEach(b=>b.setAttribute('aria-pressed',String(!state.query&&b.dataset.bondScope===state.scope)));
}
document.addEventListener('input',e=>{if(!e.target.matches('[data-bond-search]'))return;state.query=e.target.value;refresh(e.target.closest('.bonds-explorer'));});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-bond-search]')){e.preventDefault();e.stopPropagation();e.target.blur();}},true);
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-bond-scope],[data-bond-more],[data-bp]');if(!b)return;const root=b.closest('.bonds-explorer');if(!root)return;
 if(b.dataset.bondScope){state.scope=b.dataset.bondScope;state.query='';state.open=null;WAY.reset();const i=root.querySelector('[data-bond-search]');if(i)i.value='';const p=root.closest('.pane');if(p)p.scrollTop=0;}
 else if(b.dataset.bondMore)state.more[b.dataset.bondMore]=(state.more[b.dataset.bondMore]||STEP)+30;
 else state.open=state.open===+b.dataset.bp?null:+b.dataset.bp;
 refresh(root);
});
R.show=function(id){state.scope='all';state.query='';state.open=+id;}; // 지도에서 사람을 눌러 넘어올 때
const css=document.createElement('style');css.textContent=`
.bonds-explorer .bond-controls{position:sticky;top:0;z-index:5;margin:0 -2px;padding:2px 2px 10px;border-bottom:1px solid var(--line,#d7c9ae)}
.bonds-explorer .bond-search{display:block;margin:0 0 8px}.bond-search .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.bonds-explorer .bond-search input{width:100%;box-sizing:border-box;min-height:40px;padding:8px 12px;border:1px solid #cdb98f;border-radius:5px;background:#fffdf6;font:16px/1.3 "Noto Sans KR",sans-serif;color:#2b2218}
.bonds-explorer .bond-filters{display:flex;flex-wrap:wrap;gap:6px;margin:0}.bonds-explorer .bond-filters button{min-height:34px;padding:6px 11px;border:1px solid #cdb98f;border-radius:4px;background:#fffaf0;color:#4a3d2c;font:600 13px/1.2 "Noto Sans KR",sans-serif;cursor:pointer}.bonds-explorer .bond-filters button[aria-pressed=true]{background:#2f261b;border-color:#2f261b;color:#fff3d6}
.bs h4{display:flex;align-items:center;gap:8px;margin:16px 0 4px;font:700 15px/1.4 var(--serif,"Gowun Batang",serif);color:#3a2d1e}.bs h4 small{font:500 12.5px/1.4 "Noto Sans KR",sans-serif;color:#7b6c56}.bs-a{margin-left:auto}
.bp{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:0 10px;padding:8px 0;border-bottom:1px solid var(--line,#e3d8c0)}.bp>.wy-plan,.bp-d{grid-column:1/-1}.bp>.wy-plan{margin:8px 0 4px}
.bp-m{display:grid;grid-template-columns:52px minmax(0,1fr);gap:11px;align-items:center;padding:0;border:0;background:none;text-align:left;cursor:pointer;color:inherit;font:inherit;min-height:56px}.bp-m:focus-visible{outline:2px solid #c8961e;outline-offset:2px;border-radius:4px}
.bp-f{display:block;width:52px;height:56px;border-radius:5px;overflow:hidden;background:#e9dfc8}.bp-f img{display:block;width:100%;height:auto;transform:scale(2.05);transform-origin:50% 5%}.bp-f i{display:grid;place-items:center;height:100%;font:20px var(--serif,"Gowun Batang",serif);color:#a08f72}
.bp-t{min-width:0;display:block;word-break:keep-all}.bp-t b{font:700 15.5px/1.35 "Noto Sans KR",sans-serif;color:#2b2218}.bp-t em{font:600 12.5px/1.35 "Noto Sans KR",sans-serif;color:#8f2a1d;margin-left:3px}.bp-t small{display:block;font:400 12.5px/1.45 "Noto Sans KR",sans-serif;color:#5f523f}.bp-t .bp-w{color:#7b6c56}
.bp-a{max-width:128px;text-align:right}.bp.foe .bp-t em{color:#5e1611}.bp.dead{opacity:.72}.bp.dead img{filter:grayscale(1)}
.bp-d{padding:8px 0 6px}.bond-more{width:100%;margin:8px 0 4px;min-height:42px;border:1px solid #cdb98f;border-radius:4px;background:#fffaf0;color:#4a3d2c;font:600 13.5px "Noto Sans KR",sans-serif;cursor:pointer}
@media(max-width:700px){.bonds-explorer .bond-filters{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-right:-14px;padding-right:14px}.bonds-explorer .bond-filters button{flex:none;min-height:40px}}`;document.head.append(css);
})();
