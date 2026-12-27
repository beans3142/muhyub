// 삽화와 분리된 전환 컷신. 이미지 없이도 문장·빛·시간의 흐름으로 동작한다.
(function(){
const C=LIFE.CUT={}, seen=new WeakMap();let active=null;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const items=[
 ['training','수련','반복한 만큼, 어제와 다른 손끝이 남는다.',1,/앞으로.*(수련|무공에만)|수련에 매달린 한 해/],
 ['lesson','가르침','한 번 더. 이번에는 숨이 끊기는 곳부터.',1,/내 초식을 천천히 따라 시킨|중요한 구결.*전수/],
 ['meditation','운기조식','흩어진 기운을 한 호흡에 모은다.',1,/남은 약기.*운기로 녹인다/],
 ['closed','문을 걸다','바깥의 계절이 바뀌는 동안, 안에서는 한 수를 닦는다.',2,/폐관에 들|폐관했다|폐관에 든다/],
 ['return','다시 문밖으로','달라진 빛 속으로 한 걸음을 내딛는다.',2,/폐관을 마치|문을 열고 나왔다|출관했다/],
 ['mastery','손에 익은 이치','수없이 되풀이한 초식이 비로소 하나로 이어졌다.',2,/대성에 이르렀다/],
 ['breakthrough','벽 너머','익숙했던 길 끝에서, 처음 보는 길이 열렸다.',3,/의 경지에 올랐다/],
 ['entry','산문을 넘다','뒤돌아본 길은 이제 조금 멀어졌다.',2,/산문을 넘었다|삼대제자가 되었다/],
 ['travel','길 위에서','낯선 바람과 함께 다음 이야기가 시작된다.',1,/길을 떠났다|하산했다/],
 ['war','전선으로','나도 그 행렬 안에 있었다.',3,/명이 내려왔다.*(전선|친다|총공세|칼을 들)|출정했다|전쟁이 시작되었다/],
 ['warEnd','돌아오는 길','함께 떠났던 사람들의 이름을 헤아렸다.',3,/전쟁이 끝났다|진을 거뒀다/],
 ['victorySmall','한 고을의 박수','가까운 자리에서 시작된 이름.',1,/작은.*대회.*우승|고을.*비무.*우승/],
 ['victoryMedium','이름을 얻다','함께 겨룬 사람들이 내 이름을 기억했다.',2,/지역대회.*우승|문파.*대회.*우승/],
 ['victoryLarge','강호의 시선','여러 깃발 사이에서 내 이름이 불렸다.',3,/무림대회.*우승|대회에서 우승/],
 ['dragonPhoenix','용봉의 이름','그날, 후기지수들이 지켜보는 가운데 이름이 불렸다.',4,/용봉지회에서 우승/],
 ['numberOne','천하제일','마지막 한 수 뒤로, 비무장이 고요해졌다.',4,/천하제일.*우승|천하제일.*등극/],
 ['discovery','남겨진 흔적','오래 묻혀 있던 이야기가 내 앞에 놓였다.',2,/비고를 열었다|전설.*비급.*찾았다/],
 ['bond','함께 걷는 길','서로 다른 두 걸음이 잠시 나란해졌다.',2,/혼례를 올렸다|의형제를 맺었다|오랜 벗.*재회/]
];
// Completed scene illustration: a Tang instructor demonstrating and a learner following.
C.visual=scene=>scene.fid==='tang'&&['training','lesson'].includes(scene.id)?'assets/transitions/tang-lesson.webp':null;
C.catalog=items.map(([id,title,line,size])=>({id,title,line,size}));
C.mode=()=>{try{return localStorage.getItem('muhyub_cutscenes')||'brief';}catch{return 'brief';}};
C.setMode=mode=>{try{localStorage.setItem('muhyub_cutscenes',mode);}catch{} if(mode==='off')C.skip();};
C.skip=()=>{if(active)active();};
C.classify=function(text){
 const clean=String(text||'').replace(/<[^>]*>/g,'');
 const candidates=items.filter(x=>x[4].test(clean)).sort((a,b)=>b[3]-a[3]);
 if(!candidates.length)return null;
 const [id,title,line,size]=candidates[0];return {id,title,line,size};
};
C.collect=function(P){
 let s=seen.get(P);if(!s){s={card:0,line:0,keys:new Set(),last:{},pending:[]};seen.set(P,s);}
 for(;s.card<(P.log||[]).length;s.card++,s.line=0){const card=P.log[s.card];for(;s.line<(card.lines||[]).length;s.line++){
  const record=card.lines[s.line];if(['pick','opts','qtext'].includes(record.cls))continue;
  const event=C.classify(record.t);if(!event)continue;
  const key=(card.year||P.year)+':'+event.id;
  if(s.keys.has(key))continue;
  if(event.size<=2 && P.year-(s.last[event.id]??-99)<3)continue;
  if(event.id==='war' && !/명이 내려왔다|출정/.test(record.t) && !P.chain)continue; // 듣기만 한 전쟁 소문을 전장 체험처럼 보이지 않는다.
  s.keys.add(key);s.last[event.id]=P.year;
  s.pending.push({...event,fid:P.member?.fid||null,year:card.year||P.year,context:event.id==='breakthrough'?String(record.t).replace(/<[^>]*>/g,'').split('!')[0]:''});
 }
 if(s.card===P.log.length-1)break;
 }
 return s;
};
C.show=function(scene,options={}){
 C.skip();if(C.mode()==='off'||!scene)return Promise.resolve();
 return new Promise(resolve=>{
  const layer=document.createElement('div');layer.className=`life-cutscene cut-${scene.id} cut-size-${scene.size}`;
  layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label',scene.title);
  const duration=options.duration??(C.mode()==='full'?(scene.size>=3?2600:1600):(scene.size>=3?1200:650));
  layer.style.setProperty('--cut-duration',duration+'ms');
  const visual=C.visual(scene);if(visual)layer.classList.add('illustrated');
  layer.innerHTML=`${visual?`<picture>${visual==='assets/transitions/tang-lesson.webp'?'<source media="(max-width:700px)" srcset="assets/transitions/tang-lesson-mobile.webp">':''}<img class="cut-illustration" src="${E(visual)}" alt="" aria-hidden="true"></picture><div class="cut-shade" aria-hidden="true"></div>`:''}<div class="cut-rays" aria-hidden="true"></div><div class="cut-copy"><span class="cut-year">${E(scene.year||'')} ${scene.year?'년':''}</span><h2>${E(scene.title)}</h2><p>${E(scene.context||scene.line)}</p><div class="cut-actions"><button type="button" data-cut-skip>계속 <kbd>Space</kbd></button><label>연출 <select aria-label="컷신 연출" data-cut-mode><option value="brief">짧게</option><option value="full">여유롭게</option><option value="off">끄기</option></select></label></div></div>`;
  const picture=layer.querySelector('.cut-illustration');if(picture)picture.onerror=()=>{picture.remove();layer.classList.remove('illustrated');};
  const previous=document.activeElement;document.body.appendChild(layer);
  const t0=Date.now();let timer,check;const finish=()=>{clearTimeout(timer);clearInterval(check);document.removeEventListener('keydown',key,true);layer.remove();active=null;if(previous?.isConnected)previous.focus({preventScroll:true});resolve();};
  // 넘기는 키를 누르고 있던 손에 바로 닫히지 않게 처음 잠깐은 키를 막기만 한다
  const key=e=>{if(['Escape',' ','Enter'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();if(Date.now()-t0>=500)finish();}else if(e.key==='Tab'){const nodes=[...layer.querySelectorAll('button,select')],i=nodes.indexOf(document.activeElement);e.preventDefault();nodes[(i+(e.shiftKey?-1:1)+nodes.length)%nodes.length].focus();}};
  active=finish;document.addEventListener('keydown',key,true);layer.querySelector('[data-cut-skip]').onclick=finish;
  const select=layer.querySelector('select');select.value=C.mode();select.onchange=()=>C.setMode(select.value);
  // 저절로 닫지 않는다: 배속에서도 글을 읽고 넘긴다(2026-12-14 사용자: 너무 빨라서 한 글자도 못 읽는다). 글을 누르거나 Space로 넘긴다. 연출 고르는 칸을 누를 때는 닫지 않는다
  layer.querySelector('button').focus({preventScroll:true});layer.onclick=e=>{if(!e.target.closest('select,label,button'))finish();};if(options.duration)timer=setTimeout(finish,duration);
  if(options.cancelled)check=setInterval(()=>{if(options.cancelled())finish();},80);
 });
};
C.flush=async function(P,options={}){
 const s=C.collect(P),list=s.pending.splice(0).sort((a,b)=>b.size-a.size);
 // v2는 성장·수련·한 해 돌아보기를 대화창 장면(v2/index.html showGrow)으로 보인다. 같은 일을 전환 컷으로 또 띄우면 겹쳐서 난잡하고, 컷은 저절로 닫혀 읽을 틈이 없었다(2026-12-14 사용자)
 if(window.V2)return;
 if(!P.alive||options.fast||C.mode()==='off')return;
 // 한 번에 여러 완료 기록이 쌓여도 가장 중요한 한 장면만 보여 준다.
 if(list.length)await C.show(list[0],options);
};
// 시작 전에도 연출 설정에 접근할 수 있다.
addEventListener('DOMContentLoaded',()=>{
 const host=document.querySelector('#introSet')||document.querySelector('#life .controls')||document.querySelector('#life header')||document.querySelector('#intro');if(!host)return;
 const label=document.createElement('label');label.className='cut-setting';label.innerHTML='전환 연출 <select aria-label="전환 연출 설정"><option value="brief">짧게</option><option value="full">여유롭게</option><option value="off">끄기</option></select>';
 const select=label.querySelector('select');select.value=C.mode();select.onchange=()=>C.setMode(select.value);host.appendChild(label);
});
})();
