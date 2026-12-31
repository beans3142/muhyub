// 관계의 내부 수치와 주인공이 직접 겪어 아는 사실은 별도로 보관한다.
(function (G) {
'use strict';
const L = G.LIFE, I = () => L._in, R = L.REL = {};
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const hash = s => [...String(s)].reduce((v, c) => (v * 31 + c.charCodeAt(0)) >>> 0, 7);
const has = (n, rs) => (n.rels || []).some(r => rs.includes(r));
const alive = n => n && n.alive !== false && !n.gone && !n.missing && !n.captive && !n.storyOnly;
const ESC = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
R.state = function (P, n) {
  if (!n.relation) {
    const b = n.bond || 0;
    n.relation = { affection: clamp(25 + b * .65), trust: clamp(15 + Math.max(0, b) * .35), respect: 25,
      loyalty: has(n, ['수하','제자']) ? 25 : 0, resentment: clamp(-b), openness: 0,
      evidence: [], topics: {}, practice: 0, lastBond: b, version: 1 };
  }
  const s = n.relation, delta = (n.bond || 0) - s.lastBond;
  if (delta) { s.affection = clamp(s.affection + delta * .4); s.lastBond = n.bond || 0; }
  return s;
};
R.context = function (P, n) {
  const s = R.state(P, n), persona = [n.temper,n.persona,n.voice,n.want].filter(Boolean).join(' ');
  return { s, persona, strict: /엄격|고집|원칙|도도|자존|냉정/.test(persona), warm: /다정|의리|온화|사려|인자/.test(persona),
    quiet: /과묵|무뚝뚝|수줍|말수|신중/.test(persona), ambitious: /야심|야망|명예|승부|호승/.test(persona),
    peer: Math.abs((n.age ?? P.age) - P.age) <= 10, mentor: has(n,['스승','사부']), subordinate: has(n,['제자','수하']),
    sameOrg: !!(P.member && n.fid === P.member.fid), gap: P.realm - (n.realm || 0),
    fame: I().stageOf(P.fame || 0), rank: P.member?.rank || 0, hurt: P.hurt || 0,
    memory: (n.mem || []).slice(-6), apt: (P.apt?.심성 || 50), age: P.age };
};
R.record = function (P, n, kind, delta = {}, text = '') {
  const s = R.state(P,n);
  for (const [k,v] of Object.entries(delta)) if (typeof s[k] === 'number') s[k] = clamp(s[k] + v);
  if (text) {
    s.evidence.push({ y:P.year, a:P.age, k:kind, t:text });
    if (s.evidence.length > 24) s.evidence.shift();
  }
  s.lastBond = n.bond || 0;
  return s;
};
// 기존 사건의 기억도 같은 관계 축에 연결한다. 같은 기억을 거듭 기록해도 증폭하지 않는다.
const changes = {
  helped:{trust:5,loyalty:3}, helpMe:{trust:3}, repaid:{trust:7}, together:{trust:4,respect:2},
  gift:{affection:3}, teach:{respect:4,trust:2}, taught:{respect:4,trust:3}, confide:{trust:5,openness:8},
  reconcile:{resentment:-12,trust:4}, betray:{trust:-30,resentment:25,loyalty:-25},
  wronged:{trust:-15,resentment:12}, quarrel:{resentment:7}, refused:{trust:-2}, spar:{respect:3}, talk:{affection:2,openness:2}
};
if (L.RP) {
  const oldNote = L.RP.note;
  L.RP.note = function (P,n,k,o={}) {
    const before = new Set(n?.mem || []), e = oldNote(P,n,k,o);
    if (e && !before.has(e)) R.record(P,n,k,changes[k] || {});
    return e;
  };
}
R.knowledge = (P,n) => Math.max(1, Math.min(5, L.knowOf ? L.knowOf(P,n) : n.know || 1));
R.category = function (P,n) {
  if (n.alive === false && !n.missing && R.deathKnown(P,n)) return '기억에 남은 사람';
  if (has(n,['원수','숙적','습격자']) || ['hostile','disown'].includes(n.cut?.m) || (n.bond || 0) <= -25) return '갈등과 원한';
  if (has(n,['아버지','어머니','배우자','자식','형제자매','스승','사부','제자','정인','의형제'])) return '깊이 맺어진 인연';
  const evidence = (n.mem?.length || 0) + (n.relation?.evidence?.length || 0);
  if ((n.bond || 0) >= 35 && (evidence >= 2 || R.knowledge(P,n)>=4)) return '가까이 지내는 사람';
  if (R.knowledge(P,n) >= 2 || evidence >= 2) return n.far ? '소식이 뜸한 사람' : '알아 가는 사람';
  return '스쳐 간 사람';
};
R.groups = ['깊이 맺어진 인연','가까이 지내는 사람','알아 가는 사람','갈등과 원한','소식이 뜸한 사람','기억에 남은 사람','스쳐 간 사람'];
R.label = function(P,n) {
  const k = R.knowledge(P,n), e = n.relation?.evidence || [];
  if (n.missing) return '소식을 알 수 없다';
  if (n.alive === false) return R.deathKnown(P,n) ? '고인' : '그 뒤의 소식은 아직 모른다';
  if (['hostile','disown'].includes(n.cut?.m) || has(n,['원수','숙적'])) return '풀리지 않은 원한이 있다';
  if (e.some(x=>x.k==='confide')) return '속을 털어놓은 적이 있다';
  if (k < 2) return has(n, ['벗', '정인', '의형제', '배우자']) || (n.bond || 0) >= 35 ? '가까이 지낸 사이' : '잠깐 마주쳤다';
  if (k>=4 && (n.bond||0)>=40) return '말을 편히 나누는 사이';
  if ((n.bond || 0) >= 60 && (n.mem?.length || 0) + e.length >= 3) return '여러 일을 함께 겪었다';
  return n.far ? '한동안 만나지 못했다' : '서로 알아 가는 중이다';
};
const HOUSE = ['아버지','어머니','할아버지','할머니','외할아버지','외할머니','형제자매','자식'];
// 이 사람이 나를 어떻게 여기는가(v3 설계 5.2). 알 만큼 알아야 보인다. 숫자가 아니라 말로.
R.attitude = function(P,n) {
  if (R.knowledge(P,n) < 2 || n.alive === false) return '';
  const s = R.state(P,n), gap = P.realm - (n.realm || 0), older = (n.age ?? P.age) - P.age;
  if (['hostile','disown'].includes(n.cut?.m) || has(n,['원수','숙적']) || s.resentment >= 35) return s.resentment >= 60 ? '나를 원수로 여긴다' : '아직 나를 탓한다';
  if (has(n,['수하','제자'])) return (s.loyalty || 0) >= 50 ? '나를 따를 만한 윗사람으로 여긴다' : n.rpRestless ? '마음이 다른 곳에 가 있다' : '아직 나를 지켜보는 중이다';
  if (has(n,['스승','사부'])) return gap >= 1 ? '나를 자랑스럽게 여기면서도 조금 어려워한다' : (n.bond || 0) >= 50 ? '나를 아끼는 제자로 여긴다' : '아직 나를 가르칠 것이 많은 아이로 본다';
  /* 한집 식구는 무공의 높낮이로 나를 재지 않는다(2026-12-31 사용자 그림: 어머니가 「나를 아직 한 수 아래로 본다」) */
  if (has(n,HOUSE)) { const b = n.bond || 0; if (has(n,['아버지','어머니','할아버지','할머니','외할아버지','외할머니'])) return b >= 30 ? (P.age < 15 ? '나를 아낀다' : gap >= 1 ? '나를 자랑으로 여긴다' : '늘 나를 걱정한다') : b >= 0 ? '나를 엄하게 대한다' : '나를 못마땅해한다'; if (has(n,['자식'])) return b >= 30 ? '나를 잘 따른다' : b >= 0 ? '나를 어려워한다' : '내게 마음을 닫았다'; return b >= 25 ? older < 0 ? '나를 잘 따른다' : '나를 잘 챙긴다' : b >= 0 ? '나와 아직 데면데면하다' : '나를 고깝게 여긴다'; }
  if ((n.owe || 0) > 0) return '내게 빚을 졌다고 여긴다';
  if (gap >= 3 && (n.bond || 0) < 40) return '내 무공을 두려워한다';
  if (gap >= 2) return '내 무공을 어려워한다';
  if (gap <= -2 && s.respect < 45) return '나를 아직 한 수 아래로 본다';
  if (older >= 20 && P.age < 20) return '나를 아직 어린애로 본다';
  if (s.trust >= 45) return '나를 믿는다';
  if ((n.bond || 0) >= 30) return '나를 반긴다';
  return '나를 아직 잘 모른다';
};
// 화면에는 관찰된 사실과 불확실성을 보인다. 내부 호감·충성의 정확한 수치는 공개하지 않는다.
R.observed = function(P,n) {
  const k = R.knowledge(P,n), s = R.state(P,n), e = s.evidence;
  const rows = [['나와의 사이',R.label(P,n)]], att = R.attitude(P,n);
  if (att) rows.push(['나를 보는 눈',att]);
  if (e.length) rows.push(['최근에 겪은 일',e[e.length-1].t]);
  const memories = n.mem || [];
  if (memories.some(m=>['helped','together','repaid'].includes(m.k))) rows.push(['신뢰의 단서','도움을 주고받거나 함께 일을 치렀다']);
  if (memories.some(m=>['teach','taught'].includes(m.k))) rows.push(['존중의 단서','서로의 공부에 도움을 주었다']);
  if (e.some(m=>m.k==='promise')) rows.push(['약속','내 앞에서 약속하고 그 뒤의 소식을 전했다']);
  if (k >= 3 && e.some(m=>m.k==='confide')) rows.push(['나눈 속사정','직접 털어놓은 고민이 있다']);
  const open = Object.values(s.topics).find(t=>t.shown && t.status==='open');
  if (open) rows.push(['들어 둔 고민',open.text]);
  if (n.influence?.last) rows.push(['내가 남긴 영향',n.influence.last]);
  return rows;
};
R.voice = function(P,n,kind) {
  const c=R.context(P,n),profile=G.REL_VOICES?.[n.v2id]||G.REL_VOICES?.[n.name];
  const persona=G.V2_LEADS?.[n.v2id]?.personality||G.V2_LEADS?.[n.name]?.personality;
  const phase=c.s.resentment>=35||has(n,['원수','숙적'])?'conflict':c.s.trust>=45?'trusted':'distant';
  const young=(n.age??28)<13;
  const child={thanks:['들어 줘서 고마워.','다음에 해 보고 또 얘기해도 돼?'],reserved:['그 얘기는 아직 말하기 어려워.','조금만 더 생각해 볼래.'],lesson:['여기서 자꾸 틀려. 같이 해 볼래?','천천히 하면 되는데, 급하면 또 틀려.'],listen:['응. 천천히 말해도 돼.','나도 잘 모르지만 듣고 있을게.'],conflict:['그때 일은 아직 속상해.','아직 괜찮다고는 못 하겠어.']};
  const ordinary={thanks:c.quiet?['…들어 줘서 고맙다.','기억해 두겠소.']:['털어놓고 나니 속이 좀 트이는군.','다음에 또 이야기합시다.'] /* 고민을 들어 준 뒤의 고맙다는 말. 「혼자 볼 때는 놓친 곳」은 문제를 풀어 줄 때 말이라 어긋났다(2026-12-16 1배 QA) */,reserved:['아직은 여기까지만 말하겠습니다.','조금 더 생각할 시간을 주시오.'],lesson:c.strict?['발을 먼저 놓고 손을 내라. 다시 해 보아라.','빠르게 하려 하지 말고 끝까지 정확하게 해라.']:['한 번만 천천히 해 보아라.','숨이 끊기는 곳에서 멈춰 보아라.'],listen:c.quiet?['…말해 보시오.','듣고 있소.']:['사정부터 들어 봅시다.','답을 정해 두지 않고 듣겠소.'],conflict:['그 일은 아직 마음에 남아 있소.','먼저 지난 일부터 짚어야겠소.']};
  let line=young?(child[phase==='conflict'?'conflict':kind]||child.listen):phase==='conflict'?(profile?.conflict||ordinary.conflict):profile?.[kind]||(kind==='listen'?profile?.[phase]:null)||(kind==='listen'&&persona?.voice?.length?persona.voice:null)||ordinary[kind]||ordinary.listen;
  const track=c.s.voice||(c.s.voice={}),key=phase+':'+kind,turn=track[key]||0;track[key]=turn+1;
  const options=Array.isArray(line)?line:[line];line=options[(hash(n.v2id||n.name)+turn)%options.length];
  // In a close relationship listening should not fall back to a first-meeting introduction.
  if(!young&&phase==='trusted'&&kind==='listen'&&profile?.trusted){const options=[].concat(profile.trusted);line=options[(hash(n.v2id||n.name)+turn)%options.length];}
  /* 말한 사람이 글에 없어 SP.event가 말단계를 못 맞췄다. 형이 아우에게 「조금 더 생각할 시간을 주시오」(2026-12-15 정독). 그 사람과 나의 사이로 바로 맞춘다 */
  const quote='"'+line+'"';if(young||profile)return quote;const rg=L.SP?.rel&&L.SP.fit?(L.SP.rel(P,n)||{}).reg:null;return rg?'"'+L.SP.fit(line,rg)+'"':L.SP?.event?L.SP.event(P,n,quote):quote;
};
// 가르침의 효과: 초식뿐 아니라 참오·실전 숙련·막힌 몸의 수련에 실제로 남는다.
R.lesson = function(P,n,passive=false) {
  if (!alive(n) || !P.arts?.length || P.hurt >= 2 || L.CONT&&L.CONT.contact(P,n)!=='visit') return null;
  const s=R.state(P,n);if(s.resentment>=50||has(n,['원수','숙적']))return null;const m=I().mainArt(P) || P.arts.find(a=>!a.lock);
  if (!m || m.lock || n.lessonYear===P.year) return null;
  const compatible = (n.realm||0)>=P.realm || has(n,['스승','사부']) && (n.g||0)>=I().gIdx(m.def.g);
  if (!compatible) return null;
  // 짚어 줄 수 있는 무공만 짚는다: 남의 문파 무공(숭산 권사가 하오문 암기를)·혼자 익힌 비급·심법은 스승이 아니면 손대지 않는다(원장 L-A376)
  const tch=has(n,['스승','사부']), src=String((m.learnedFrom||{}).source||m.from||'');
  if (!tch && ((m.def.f && n.fid && m.def.f!==n.fid) || (!m.def.f && /비급|동굴|벽화|기연|홀로|혼자/.test(src)) || m.def.k==='심법')) return null;
  n.lessonYear=P.year;
  const cap=I().sungCap(P,m)/12*I().artMax(m.def), before=m.sung, before12=I().s12(m);
  const effort=passive ? .55 : 1, gain=I().artMax(m.def)/12 * effort * (.6+Math.min(100,s.trust)/150);
  if (m.cmo) m.cu=Math.min(I().artMax(m.def), (m.cu||0)+1);
  m.sung=Math.max(before, Math.min(cap,before+gain)); m.prof=(m.prof||0)+effort;
  I().grow(P,'정교',.025*effort);
  if (L.FM && I().s12(m)>before12) L.FM.onSung(P,m,before12,I().s12(m));
  R.record(P,n,'lesson',{respect:2,trust:1},`함께 「${m.def.n}」의 막힌 대목을 연습했다`);
  L.RP?.note(P,n,'teach',{art:m.def.n});
  const changed=m.sung>before;
  /* 가르친 장면(CONT.lesson)이 이미 무엇을 고쳤는지 말한다. 같은 덧말(「손목과 발의 위치를 고쳐 주었다」)과 같은 한마디(「한 번만 천천히 해 보아라」)를 해마다 붙이지 않는다(2026-12-16 정독: 한 생에 아홉 번) */
  const ct=L.CONT?L.CONT.lesson(P,n,m):'',k=(n.lessonTrack||{}).count||1;
  const qi=m.def.k==='심법'; /* 심법 수업에 손목·발 자리 교정을 붙이지 않는다(원장 L-A376) */
  const text=(ct&&!qi?ct+' ':qi?`${I().J(n.name,'이가')} 내 숨이 걸리는 자리를 짚고 기운 돌리는 순서를 다시 일러 주었다. `:`${I().J(n.name,'이가')} 내 초식을 천천히 따라 시킨 뒤 손목과 발의 위치를 고쳐 주었다. `)+`${!qi&&(k<=2||!ct)?R.voice(P,n,'lesson')+' ':''}${changed ? `다시 펼친 「${m.def.n}」이 전보다 이어졌다 (${I().sungTxt(m)}).` : `초식의 성취는 그대로였지만, 「${m.def.n}」을 펼칠 때 손이 덜 흔들렸다.`}`;
  I().say(P,text,'art',P.month);
  return {art:m.def.n,gain:m.sung-before,proficiency:effort};
};
R.influence = function(P,n,kind,strength=1) {
  const s=R.state(P,n), v=n.influence || (n.influence={practice:0,resolve:0,help:0});
  v[kind]=(v[kind]||0)+strength;
  if (kind==='practice') {
    n.prof=Math.min(100,(n.prof||0)+strength*2); n.real=(n.real||0)+strength*5;
    v.last=`내가 짚어 준 버릇을 함께 고쳤다. 함께 익힌 초식이 전보다 안정되었다`;
    if(P.realm>(n.realm||0) && LIFE.GROW && LIFE.GROW.teach(P,n,0.15*strength)) {
      v.practice=0; v.last=`내게 배운 것을 꾸준히 닦은 뒤 ${I().REALMS[n.realm]}의 실력을 보여 주었다`;
    }
  } else if(kind==='resolve') v.last='내 조언을 듣고 미뤄 두었던 일을 직접 해 보겠다고 했다';
  else v.last='감당할 수 있는 몫을 보탰다. 다음에 만나 그 뒤의 사정을 듣기로 했다';
  R.record(P,n,'influence',{trust:3,respect:2,loyalty:has(n,['수하','제자'])?3:0},v.last);
  return v.last;
};
const TOPICS=[
 {id:'practice',text:'초식 하나가 늘 같은 곳에서 끊긴다',need:(P,n)=>(n.realm||0)>0},
 {id:'place',text:'맡은 자리와 하고 싶은 공부 사이에서 망설인다',need:(P,n)=>!!n.fid},
 {id:'family',text:'집안에 부칠 돈이 모자라 걱정이다',need:(P,n)=>!n.v2id&&(n.age||20)>=16&&!/장문|가주|교주|원로|장로|총관/.test(n.role||'')&&(n.seatLv||0)<4&&(n.wealth||0)<100},
 {id:'choice',text:'앞으로 어떤 길을 걸어야 할지 망설인다',need:()=>true},
 {id:'past',text:'지난 실수를 누구에게도 말하지 못했다',need:(P,n)=>R.state(P,n).trust>=35}
];
// 다시 만나 듣기로 하고 열어 둔 고민이 있는 채로 그 사람이 죽으면 부고가 그 이야기를 짚는다(원장 L-A328)
R.unfinished = function(P,n) {
  const t=n&&n.relation&&Object.values(n.relation.topics||{}).find(t=>t.status==='open'&&t.shown&&t.attempts>0);
  if(!t)return ''; t.status='closed';
  return `${I().J(n.name,'이가')} 털어놓던 고민, 「${t.text}」의 뒤는 끝내 듣지 못했다.`;
};
R.topic = function(P,n) {
  const s=R.state(P,n), pending=Object.values(s.topics).find(t=>t.status==='open');
  if(pending) return pending;
  const pool=TOPICS.filter(t=>!s.topics[t.id] && t.need(P,n));
  if(!pool.length) return null;
  const authored=G.REL_TOPICS?.[n.v2id]||G.REL_TOPICS?.[n.name];
  const t=pool.find(t=>authored?.[t.id]&&!s.topics[t.id])||pool[hash(n.v2id||n.name)%pool.length];
  const young=(n.age??99)<16,childText={practice:'배운 동작이 자꾸 같은 곳에서 틀린다',place:'어른들 심부름을 하느라 연습할 틈이 없다',family:'집안 어른들이 요즘 돈 이야기만 해서 걱정이다',choice:'내가 좋아하는 것을 어른들도 좋아해 줄지 모르겠다',past:'지난번 잘못을 혼날까 봐 아직 말하지 못했다'};
  return s.topics[t.id]={id:t.id,text:L.CONT?L.CONT.personTopic(P,n,t.id,t.text):young?childText[t.id]:t.text,status:'open',shown:false,attempts:0};
};
R.resolve = function(P,n,t,choice) {
  const c=R.context(P,n), s=c.s;
  const score=s.trust*.35+s.respect*.15+s.openness*.1+c.apt*.22 + (c.sameOrg?8:0)+(c.mentor?6:0)+Math.min(8,c.fame*2)
    +(c.warm?6:0)+Math.min(6,I().fxAll(P,'teach').filter(x=>typeof x==='number').reduce((a,b)=>a+b,0))-(c.strict && choice==='advice'?8:0)-(s.resentment*.3)-(c.hurt>=2?5:0);
  const chance=clamp((score+(choice==='listen'?18:choice==='help'?25:choice==='practice'?c.gap*5:0))/100,.12,.92);
  let success=P.R()<chance;const strong=success && score>=65;
  t.attempts++; t.shown=true;
  if(choice==='leave') {R.record(P,n,'distance',{openness:-2},L.CONT?.contact(P,n)==='letter'?'오늘은 더 묻지 않고 글월로 안부를 전했다':'오늘은 더 묻지 않고 곁에 있어 주었다'); const lv=['오늘은 더 묻지 않았다. 다음에 이야기할 여지를 남겼다.','캐묻지 않았다. 말하고 싶을 때 말하겠지.','고개만 끄덕이고 자리를 떴다. 그 얼굴이 조금 풀려 있었다.'],lt=lv.filter(x=>x!==P.flags.relLeave)[Math.floor(P.R()*2)];P.flags.relLeave=lt;if(L.CONT?.contact(P,n)==='letter')return {success:false,text:'더 캐묻지 않고 안부만 적어 보냈다.'};/* 글월에는 차·자리 뜨기 틀을 쓰지 않는다(원장 L-A253) */return {success:false,text:lt};}
  if(choice==='help') {
    var aidCost=Math.max(1,Math.min(10,Math.round((P.wealth||0)*.03))); const cost=aidCost;
    if((P.wealth||0)<cost) return {success:false,text:'도울 마음은 있었지만 지금은 내 살림도 여의치 않았다.'};
    P.wealth-=cost; n.wealth=(n.wealth||0)+cost;t.aidGiven=(t.aidGiven||0)+cost;success=true;
  }
  if(success) {
    t.status=t.followups?'closed':'open';L.ED?.plan(P,n,t,choice);
    n.bond=(n.bond||0)+(strong?7:4); n.know=Math.min(5,(n.know||1)+1);
    R.record(P,n,'confide',{trust:strong?7:4,openness:8,resentment:-2},`「${t.text}」라는 이야기를 직접 들었다`);
    let impact='';
    if(choice==='practice') impact=R.influence(P,n,'practice',2);
    else if(choice==='help') impact=R.influence(P,n,'help',1);
    else if(choice==='advice') impact=R.influence(P,n,'resolve',1);
    const text=`${choice==='help'&&aidCost?`${I().J(I().money(aidCost),'을를')} 꺼내 ${n.name}의 손에 쥐여 주었다. 가장 급한 데부터 막으라고 했다.`:L.ED?L.ED.topicDetail(P,n,t):I().J(n.name,'이가')+' 조금 더 이야기를 이어 갔다.'} ${R.voice(P,n,'thanks')} ${impact || (t.status==='closed'?'이야기는 여기서 잠시 접었다. 문제가 모두 풀렸다고 하지는 않았다.':'오늘 답을 정하지는 않았다. 다시 만나 그 뒤를 이야기하기로 했다.')}`;
    return {success:true,text,strong};
  }
  if(t.attempts>=2)t.status='closed';
  R.record(P,n,'reserved',{openness:choice==='listen'?1:-2},'더 묻자 말을 아꼈다. 아직 내게 다 말할 사이는 아닌 듯했다');
  // 글월로 오간 자리에는 마주 앉은 틀(「잠시 생각하다」)을 쓰지 않는다(원장 L-A253)
  if(L.CONT?.contact(P,n)==='letter')return {success:false,text:`${I().J(n.name,'은는')} 답신에서 그 일만은 말을 아꼈다. ${R.voice(P,n,'reserved')}`};
  return {success:false,text:`${I().J(n.name,'이가')} 잠시 생각하다 말을 아꼈다. ${R.voice(P,n,'reserved')} 오늘은 여기까지 듣기로 했다.`};
};
// 누가 누구에게 속을 터놓는가(2026-12-14 사용자: 무사대 대주라는 어른이 열네 살 아이에게 「맡은 자리와 하고 싶은 공부 사이에서 망설인다」고 털어놓았다).
// 아이에게는 또래만 고민을 말한다. 어른이 된 뒤에도 스무 해 넘게 위인 어른이나 가주·장문 같은 윗자리는, 스승·부모·벗처럼 가까운 사이가 아니면 고민을 꺼내지 않는다
R.confides = function(P,n) {
  const a=n.age??P.age, d=a-P.age, close=has(n,['벗','의형제','배우자','정인','형제자매','스승','사부','아버지','어머니']);
  if(P.age<16) return Math.abs(d)<=5 || has(n,['형제자매'])&&Math.abs(d)<=8;
  if(!close&&!has(n,['할아버지','할머니','외할아버지','외할머니','자식'])&&(n.bond||0)<18) return false; // 몇 번 본 사이에 속사정을 털어놓지 않는다
  if(d>=20&&!close) return false;
  if(/가주|장문|교주|맹주|련주|태상|원로/.test(n.role||'')&&!close&&!(P.member&&(P.member.rank||0)>=3)) return false;
  return true;
};
const ELDER_TALK=[
  n=>`${I().J(n.name,'이가')} 내 손바닥의 굳은살을 한 번 보고 고개를 끄덕였다. "게으르지는 않구나. 내일도 그만큼 해라."`,
  n=>`${I().J(n.name,'이가')} 요즘 무엇을 익히는지 물었다. 대답을 듣고는 짧게 일렀다. "손보다 발이 먼저다. 서두르지 마라."`,
  n=>`${I().J(n.name,'이가')} 지나가다 걸음을 멈추고 내 이름을 불렀다. 몇 마디 안부를 묻고는 다시 제 일로 돌아갔다.`
];
// 또래인데 아직 서먹한 사람. 어른의 훈계 대신 가벼운 말이 오간다
const PLAIN_TALK=[
  n=>`${I().J(n.name,'과와')} 날씨 이야기를 하다가 할 말이 떨어졌다. 둘 다 차를 한 모금씩 더 마셨다.`,
  n=>`${I().J(n.name,'이가')} 어디 국숫집이 맛있는지 물었다. 아는 데를 일러 주자 다음에 가 보겠다고 했다.`,
  n=>`${I().J(n.name,'이가')} 요즘 길이 험하더냐고 물었다. 들은 대로 말해 주고 헤어졌다.`
];
// 고민은 서술로 전한다. 따옴표로 감싸면 그 사람이 「…망설인다.」 하고 제 일을 남 말하듯 읊는 대사처럼 보였다(2026-12-14 사용자: 저게 대사인 것 같지도 않다)
const toldThat=t=>{const x=String(t).replace(/(^|\s)내가 /g,'$1자기가 ').replace(/(^|\s)나를 /g,'$1자기를 ').replace(/(^|\s)내 /g,'$1제 ');return /다$/.test(x)?x.replace(/이다$/,'이라고').replace(/다$/,'다고'):x+' 하는 마음을';};
// 이야기를 꺼내는 자리는 사이와 나이와 처지에 따라 다르다(2026-12-15 정독: 한 생에 「X와 마주 앉았다」가 열다섯 번)
const kinCall=n=>['어머니','아버지','할머니','할아버지','외할머니','외할아버지'].find(r=>(n.rels||[]).includes(r)); /* 한집에 사는 어머니를 이름으로 불렀다(2026-12-16 정독: 「위월비가 내 옆에 와 앉았다」) */
const sitWith=(P,n)=>{const J=I().J,nm=kinCall(n)||n.name,k=hash(nm+P.year),pick=a=>a[k%a.length];
  if(P.age<16)return pick([P.member&&L.indoors&&L.indoors(P)?`물독 옆 섬돌에 ${J(nm,'과와')} 나란히 앉았다.`:`강가 돌무더기에 ${J(nm,'과와')} 나란히 앉았다.`,`${J(nm,'이가')} 내 소매를 끌고 담 모퉁이로 갔다.`,`해 질 녘 ${J(nm,'과와')} 둘이서 돌을 던지며 놀다가 ${J(nm,'이가')} 손을 멈췄다.`]);
  if(has(n,['형제자매','아버지','어머니','배우자','자식']))return pick([`저녁상을 물린 뒤 ${J(nm,'이가')} 내 옆에 와 앉았다.`,`늦은 밤 ${J(nm,'과와')} 등잔 하나를 켜 두고 마주 앉았다.`,`${J(nm,'과와')} 마당에서 장작을 패다가 둘 다 손을 쉬었다.`]);
  if(has(n,['벗','의형제','정인']))return pick([`${J(nm,'과와')} 술 한 병을 사이에 두고 앉았다.`,`밤이 깊도록 ${J(nm,'과와')} 등잔 하나를 사이에 두고 앉았다.`,`${J(nm,'과와')} 객잔 구석 자리에 마주 앉았다.`]);
  if(has(n,['동료','동문','사형','사제','사저','사매','수하']))return pick([`일을 마치고 돌아오는 길에 ${J(nm,'과와')} 나란히 걸었다.`,`${J(nm,'이가')} 칼을 닦다 말고 나를 불렀다.`,`${J(nm,'과와')} 마주 앉았다.`]);
  return `${J(nm,'과와')} 마주 앉았다.`;};
R.conversation = function* (P,n) {
  if(!alive(n))return;
  if(!R.confides(P,n)){
    if(L.CONT&&L.CONT.contact(P,n)!=='visit')return;
    { const fam=(n.rels||[]).some(r=>['아버지','어머니','할아버지','할머니','외할아버지','외할머니'].includes(r)), FL=[x=>`${I().J(kinCall(x)||x.name,'이가')} 하던 일손을 멈추고 내 얼굴을 한참 보았다. "그새 또 컸구나."`, x=>`${I().J(kinCall(x)||x.name,'과와')} 마루에 나란히 앉아 저녁 해를 보았다. 별 말은 없었다.`, x=>`${I().J(kinCall(x)||x.name,'이가')} 해진 소매를 기워 주며 요즘 무얼 하고 지내는지 물었다.`]; /* 한집에 사는 어머니를 「지나가다 걸음을 멈추고 안부를 묻는」 어른처럼 썼다(2026-12-16 정독). 부모는 이름 대신 어머니·아버지로 부른다(원장 L-A047) */
    I().say(P,(LT=>LT[(hash(n.v2id||n.name)+P.year)%LT.length](n))(fam?FL:(n.age??P.age)-P.age>=12?ELDER_TALK:PLAIN_TALK),'bond'); }R.record(P,n,'greet',{respect:1},'짧게 안부를 묻고 일렀다');return;
  }
  const mode=L.CONT?L.CONT.contact(P,n):'visit';
  if(mode==='none'){I().say(P,'지금은 그 사람을 만나거나 서신을 전할 길이 없다. 소식을 물을 길부터 찾아야 했다.','muted');return;}
  const remote=mode==='letter';
  const t=R.topic(P,n), s=R.state(P,n);
  if(t){const follow=L.ED?.followup(P,n,t,remote);if(follow)I().say(P,(remote?'돌아온 글월에 지난 대화의 뒷이야기가 있었다. ':'')+follow,'bond');}
  if(!t){I().say(P,`${remote?n.name+'에게 글월로 안부를 전했다.':I().J(kinCall(n)||n.name,'과와')+' 차를 마시며 그동안의 안부를 나눴다.'} 이미 매듭지은 고민을 다시 캐묻지는 않았다.`,'bond');return;}
  t.shown=true;
  const opts=[{k:'listen',t:'판단을 서두르지 않고 끝까지 듣는다'}];
  if(s.trust>=25 || R.knowledge(P,n)>=3)opts.push({k:'advice',t:'내가 겪은 일에 비추어 조언한다'});
  if(!remote && t.id==='practice' && P.realm>=(n.realm||0) && P.arts?.length)opts.push({k:'practice',t:'같이 펼쳐 보고 막히는 곳을 찾는다'});
  if(t.id==='family' && (P.wealth||0)>=1&&(P.age>=16||(n.age||0)<16))opts.push({k:'help',t:'감당할 수 있는 만큼 직접 돕는다'});
  opts.push({k:'leave',t:remote?'더 묻지 않고 안부를 전한다':'오늘은 더 묻지 않고 곁에 있어 준다'});
  const q={ask:remote?`${n.name} · 보낼 서신`:`${n.name} · 나눈 이야기`,/* 4차 검수 p21: 이름 뒤 가운뎃점으로 갈라 사건 전용 항목(data/rp_ev_p21.js)이 붙게 */text:`${remote?L.CONT.canRead(P)?n.name+'에게 글월을 보냈다.':n.name+'에게 보낼 글월을 믿을 만한 사람에게 대필시켰다. 며칠 뒤 온 답신은 그 사람이 읽어 주었다.'/* 대필 편지에 받는 사람·읽어 준 사람을 적는다(원장 L-A253) */:sitWith(P,n)} ${t.attempts?'지난번에 하던 이야기를 다시 꺼냈다. ':''}${remote?'돌아온 답에는 '+toldThat(t.text)+' 적혀 있었다.':I().J(kinCall(n)||n.name,'이가')+' '+toldThat(t.text)+' 털어놓았다.'}`,who:remote?null:n,npc:remote?null:n,options:opts.map(o=>[o.t,''])};
  const ix=P.auto?0:yield q;
  const picked=opts[ix]||opts[0];P.curPick=picked.t;const out=R.resolve(P,n,t,picked.k);
  I().say(P,q.text,'bond');I().say(P,'▸ '+picked.t,'pick');I().say(P,remote?'돌아온 답신: '+out.text:out.text,out.success?'ok':'bond');
  if(remote)R.record(P,n,'letter',{trust:out.success?2:0},'서신으로 고민을 듣고 답했다');else L.RP?.saw(P,n);
};
R.confide = function* (P,n) {
  const contact=L.CONT?L.CONT.contact(P,n):'visit';if(contact==='none'){I().say(P,'지금은 속마음을 전할 길이 닿지 않는다. 만나지 못한 사람 앞에 앉은 듯 말하지 않았다.','muted');return;}if(contact==='letter'){yield*R.conversation(P,n);return;}
  const s=R.state(P,n), options=[];
  if(P.hurt)options.push('다친 뒤 수련이 두려워졌다는 말을 꺼낸다');
  if(P.kills>0)options.push('싸움 뒤로 남은 마음을 털어놓는다');
  if(P.arts?.length)options.push('요즘 수련에서 막힌 대목을 털어놓는다');
  options.push('앞으로의 삶을 함께 이야기한다');
  const ix=P.auto?0:yield {ask:'내 이야기를 꺼내다',text:`${n.name} 앞에서 말하기 어려웠던 것을 꺼낼까 생각했다.`,who:n,npc:n,options:options.map(t=>[t,''])};
  const t=options[ix]||options[0], accepted=P.R()<clamp((s.trust+s.affection)/150,.2,.95);
  I().say(P,'▸ '+t,'pick');
  /* 무엇을 털어놓았는지가 글에 없었다(4차 검수 p21). 고른 이야기의 한 줄을 먼저 */
  const told=/다친 뒤/.test(t)?'다친 자리는 아물었는데 칼끝이 스칠 때마다 몸이 먼저 움츠러든다고 했다.':/싸움 뒤로/.test(t)?'싸움이 끝난 밤이면 쓰러진 얼굴이 하나씩 떠오른다고 했다.':/막힌 대목/.test(t)?'같은 초식이 늘 같은 자리에서 끊겨, 요즘은 그 자리가 오기 전부터 손이 굳는다고 했다.':'어디에 뿌리를 내리고 무엇으로 늙어 갈지 아직 모르겠다고 했다.';
  I().say(P,`${told} ${I().J(n.name,'이가')} ${accepted?'말을 끊지 않고 들어 주었다. '+R.voice(P,n,'listen'):'말없이 찻잔을 밀어 주었다. 당장 답을 얻지는 못했다.'}`,'bond');
  R.record(P,n,'confide',{trust:accepted?5:1,openness:accepted?6:2},'내 고민을 직접 털어놓고 함께 시간을 보냈다');
  L.RP?.note(P,n,'confide',{me:true});
};
// 정기 수련은 사부가 존재하고 접근할 수 있을 때만. 해마다 새 비급을 주는 대신 같은 공부가 이어진다.
R.trainingYear = function(P,cnt) {
  if(!P.alive || P.hurt>=2 || P.captivity || P.jail || P.plan==='폐관' || !((cnt.수련||0)+(cnt.사문||0)))return;
  const teachers=(P.bonds||[]).filter(n=>alive(n)&&has(n,['스승','사부'])&&(L.CONT?L.CONT.contact(P,n)==='visit':n.home===P.place||n.fid===P.member?.fid||n.contact==='near'));
  const n=teachers.find(n=>n.lessonYear!==P.year);
  if(n)R.lesson(P,n,true);
};
// 마지막 만남의 정보. 멀리 떨어진 사람의 현재 경지·직책을 자동으로 알아내지 않는다.
R.away = (P,n) => L.CONT?L.CONT.contact(P,n)!=='visit':!has(n,['배우자']) && !(P.age<15 && has(n,['아버지','어머니','형제자매'])) &&
  !(n.contact==='near' || P.member && n.fid===P.member.fid && !n.far) && (P.year-(n.met ?? n.since ?? P.year)>1 || !!n.far || !!n.missing);
// 집에서 자라던 때에 여읜 식구는 소식을 기다릴 사람이 아니다. 전에는 태어나고 이레 만에 여읜 아버지가 「소식이 끊긴 사람 · 여섯 해 못 봤다」로 떴다(2026-12-31 사용자 그림)
R.lostYoung = (P,n) => n.alive===false && !n.missing && has(n,HOUSE) && n.home===P.home && (n.died==null || n.died-(P.year-P.age)<=(P.flags.sectAt?.age ?? 12));
R.deathKnown = (P,n) => n.alive===false && (!R.away(P,n) || R.lostYoung(P,n) || n.deathKnown || n.observed?.alive===false || n.newsY >= (n.died ?? Infinity));
R.see = function(P,n) {
  if(!n || !P.bonds?.includes(n))return;
  n.observed={year:P.year,alive:n.alive!==false,age:n.age,realm:n.realm||0,stage:n.stage||0,org:n.org||'',title:n.title||'',home:n.home||null};
};
if(L.RP){const saw=L.RP.saw;L.RP.saw=function(P,n){saw(P,n);R.see(P,n);};}
const info=L.npcInfo;
L.npcInfo=function(P,n){
  const k=R.knowledge(P,n),away=R.away(P,n),last=n.observed;
  const view=away?Object.assign({},n,{alive:n.alive===false&&!R.deathKnown(P,n)?true:n.alive},last?{age:last.age,realm:last.realm,stage:last.stage,org:last.org,title:last.title,home:last.home}:{}):n;
  let rows=info(P,view).filter(([key])=>!['속내','나를 대하는 마음','숨은 사정','무재'].includes(key));
  rows=rows.filter(([key])=>key!=='사는 곳'||k>=3&&!away);
  if(k<3 || away&&!last)rows=rows.filter(([key])=>!['경지','병기술','성정','사연','좋아하는 것','싫어하는 것'].includes(key));
  rows=rows.map(([key,value])=>[key,away&&['경지','나이','하는 일'].includes(key)?'마지막으로 알기로는 '+value:value]).map(([key,value])=>[key,L.recText(P,value)]);
  rows.push(['나를 대하는 모습',R.label(P,n)]);
  return rows;
};
L.npcProse=function(P,n){
  const k=R.knowledge(P,n),away=R.away(P,n),last=n.observed;
  // 기존 문장은 숨은 속내나 현재 수치를 재조합할 수 있어 관찰 가능한 줄로 다시 작성한다.
  const rows=L.npcInfo(P,n).filter(([key,v])=>v&&v!=='아직 모른다'&&!['함께한 일','사이','나를 대하는 모습'].includes(key));
  const fields=rows.filter(([key])=>['나이','하는 일','사는 곳','경지','병기술','처음 만남'].includes(key));
  const facts=rows.filter(([key])=>k>=3&&['성정','좋아하는 것','싫어하는 것','사연'].includes(key)).map(([key,v])=>key+': '+v);
  if(away)facts.unshift(last?`${L.whenWord(P,last.year)} 직접 만난 기억이다. 그 뒤로 달라졌는지는 아직 모른다.`:'요즘 어떻게 지내는지는 아직 모른다.');
  if(k<2)facts.push((has(n,['벗','정인','의형제','배우자'])||(n.bond||0)>=35?'가까이 지내지만 ':'오래 겪은 사이가 아니라 ')+'성격이나 속사정은 아직 다 알지 못한다.');
  // 곁에서 보는 사람이면 다친 데, 요즘 하는 수련, 가까운 싸움과 함께 다녀서 좋은 점까지 적는다(v2/engine/systems/growth.js, compfx.js)
  const now=k>=2&&!away?[L.GROW&&L.GROW.lifeLine&&L.GROW.lifeLine(P,n),L.CF&&L.CF.line(P,n)].filter(Boolean).join(' '):'';
  const got=k>=3&&!away&&L.GROW&&L.GROW.gotOf?L.GROW.gotOf(P,n):[];if(got.length)facts.push('살면서 얻은 특성: '+got.join(', '));
  return {list:fields,prose:[facts.join(' · '),now].filter(Boolean).join('. ')};
};
R.cardHtml = function(P,n,esc=ESC) {
  return `<div class="kv relationship-evidence">${R.observed(P,n).map(([k,v])=>`<span>${esc(k)}</span><b>${esc(L.recText(P,v))}</b>`).join('')}</div>`;
};
})(typeof window !== 'undefined' ? window : globalThis);
