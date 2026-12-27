// ver 1이 쓰는 옛 판. 지금 판은 ui/ 아래에 있다(2026-12-26, v2 인연과 지도 화면을 새로 짜면서 갈라 두었다)
// 인연 탐색: 검색·역할 필터·접힌 그룹으로 긴 목록을 찾아 내려가지 않게 한다.
(function () {
const R=LIFE.REL;if(!R)return;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state={seed:null,query:'',scope:'important'};
const role=n=> (n.rels||[]).filter(r=>!['아는 사람','제안자'].includes(r)).join(' · ') || '잠깐 만난 사람';
const roles=n=> (n.rels||[]).join(' ');
const scopes=[['important','주요 인연'],['recent','최근 만남'],['family','가족'],['sect','사문·동료'],['conflict','갈등·원한'],['all','전체 기록']];
function matches(P,n,query,scope){
 const cat=R.category(P,n),known=R.knowledge(P,n);
 const text=[n.name,role(n),known>=2?(R.away(P,n)?n.observed?.org||'':n.org):'',known>=3?n.temper:''].join(' ').toLowerCase();
 if(query && !text.includes(query.toLowerCase()))return false;
 if(query)return true;
 if(scope==='family')return /아버지|어머니|형제자매|배우자|자식|조부모|사촌/.test(roles(n));
 if(scope==='sect')return /스승|사부|제자|사형|사저|사제|사매|동문|동료/.test(roles(n)) || known>=2 && !!P.member && n.fid===P.member.fid;
 if(scope==='conflict')return cat==='갈등과 원한';
 if(scope==='recent')return !!n.observed && P.year-n.observed.year<=2;
 return scope==='all' || cat!=='스쳐 간 사람';
}
function card(P,n){
 const known=R.knowledge(P,n),rels=roles(n),last=n.observed,away=R.away(P,n);
 const familiar=known>=2 || /아버지|어머니|배우자|자식|형제/.test(rels);
 const portrait=away&&last?Object.assign({},n,{age:last.age,realm:last.realm,stage:last.stage}):n;
 const face=familiar?npcFace(portrait,P):null;
 const image=face?imgTag(face,'',true):'<span class="bond-silhouette" aria-hidden="true">人</span>';
 const pr=LIFE.npcProse?LIFE.npcProse(P,n):{list:[],prose:''};
 const realm=known>=3 && last ? (LIFE.REALMS[last.realm] || '범인') : known>=3 && !away ? (LIFE.REALMS[n.realm]||'범인') : '';
 const context=[R.label(P,n),realm?`${away?'마지막으로 본 실력: ':''}${realm}`:'',known>=2?(last?.org || (!away?n.org:'')):''].filter(Boolean).join(' · ');
 const narrative=(n.mem?.length||0)+(n.relation?.evidence?.length||0);
 return `<details class="pp ppd bond-person ${R.deathKnown(P,n)?'dead':''}" data-person="${n.id}" data-visit-open="${n.id}" data-search="${E([n.name,role(n),known>=2?(R.away(P,n)?n.observed?.org||'':n.org):''].join(' '))}"><summary>${image}<div><b>${E(n.name)}</b><span class="r">${E(role(n))}</span><small>${E(context)}</small><small>${known<=1?'아직 아는 것이 적다':known<=3?'함께 지내며 알아 가는 중':'오래 지켜본 사람'}${narrative?` · 함께 남긴 기억 ${narrative>=6?'여럿':LIFE.nativeN(narrative)+' 가지'}`:''}</small></div></summary><div class="kv pinfo">${pr.list.map(([k,v])=>`<span>${E(k)}</span><b>${E(v)}</b>`).join('')}</div>${pr.prose?`<p class="pprose">${E(pr.prose)}</p>`:''}${LIFE.RP?LIFE.RP.cardHtml(P,n,E):R.cardHtml(P,n,E)}</details>`;
}
R.html=function(P){
 if(state.seed!==P.seed){state.seed=P.seed;state.query='';state.scope='important';}
 const ppl=(LIFE.bondsByDepth?LIFE.bondsByDepth(P):P.bonds).filter(n=>(n.rels||[]).length&&!n.beast);
 const visible=ppl.filter(n=>matches(P,n,state.query,state.scope));
 const sections=R.groups.map(g=>({g,list:visible.filter(n=>R.category(P,n)===g)})).filter(x=>x.list.length);
 const controls=`<div class="bond-controls"><label class="bond-search"><span>인연 찾기</span><input type="search" data-bond-search placeholder="이름·호칭·아는 소속으로 검색" value="${E(state.query)}" autocomplete="off"></label><div class="bond-filters" role="group" aria-label="인연 분류">${scopes.map(([k,t])=>`<button type="button" data-bond-scope="${k}" aria-pressed="${state.scope===k}">${t}</button>`).join('')}</div><small aria-live="polite" data-bond-count>${visible.length?LIFE.menWord(visible.length):'아무도 없다'}${state.scope==='important'&&!state.query?' · 스친 사람은 전체 기록에서':''}</small></div>`;
 const sectionsHTML=sections.map(({g,list},i)=>`<details class="bond-section"${state.query||i<2?' open':''}><summary>${E(g)} <small>${LIFE.menWord(list.length)}</small></summary><div class="bond-grid">${list.slice(0,state.query?list.length:12).map(n=>card(P,n)).join('')}${list.length>12&&!state.query?`<button type="button" class="bond-more" data-bond-more="${E(g)}">이 관계의 ${LIFE.menWord(list.length-12)} 더 보기</button>`:''}</div></details>`).join('');
 return `<div class="bonds-explorer" data-bond-seed="${P.seed}">${controls}<div data-bond-results>${sectionsHTML||'<p class="mut">조건에 맞는 사람이 없다.</p>'}</div></div>`;
};
function refresh(root,searching=false){
 const P=typeof Game!=='undefined'?Game.P:null;if(!P)return;
 const tmp=document.createElement('div');tmp.innerHTML=R.html(P);
 root.querySelector('[data-bond-results]').replaceChildren(...tmp.querySelector('[data-bond-results]').childNodes);
 root.querySelector('[data-bond-count]').textContent=tmp.querySelector('[data-bond-count]').textContent;
 root.querySelectorAll('[data-bond-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bondScope===state.scope)));
}
document.addEventListener('input',e=>{if(!e.target.matches('[data-bond-search]'))return;state.query=e.target.value;refresh(e.target.closest('.bonds-explorer'),true);});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-bond-scope],[data-bond-more]');if(!b)return;
 const root=b.closest('.bonds-explorer');
 if(b.dataset.bondScope){state.scope=b.dataset.bondScope;refresh(root);return;}
 const P=Game.P,g=b.dataset.bondMore;
 const list=(LIFE.bondsByDepth(P)).filter(n=>R.category(P,n)===g&&matches(P,n,state.query,state.scope));
 const tmp=document.createElement('div');tmp.innerHTML=list.slice(12).map(n=>card(P,n)).join('');b.replaceWith(...tmp.childNodes);
});
})();
