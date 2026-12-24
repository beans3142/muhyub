// 17단계 깊이 2(docs/p17-depth2.md). life.js가 LIFE.D의 함수를 연결 지점에서 부른다.
// 데이터: data/situations.js(표), data/traitbook.js(특성 사건), data/agebook.js(나이 특성·사건), data/depthbook.js(요양·소문·가족·관부·병기·의뢰 반전)
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const D = LIFE.D = {};
const st = P => P.p17 || (P.p17 = { tcShown: 0, tcPick: 0, src: {}, seeds: 0 });
// 한 생 안에서 같은 문장을 되도록 다시 쓰지 않는다
function fresh(P, key, list) { const u = st(P).used || (st(P).used = {}); const seen = u[key] || (u[key] = []); const l = list.filter(x => !seen.includes(x)); const t = I().pk(P, l.length ? l : list); seen.push(t); return t; }

// ---------- 2-1 상황 태그 ----------
function tagsOf(text) { const out = new Set(); for (const [re, tags] of G.SIT_RULES || []) if (re.test(text)) for (const t of tags) out.add(t); return [...out]; }
D.tagsOf = tagsOf;
D.init = function (TPL) {
  for (const t of TPL) {
    const base = [t.n, t.s, t.at].join(' ');
    t._sit = tagsOf(base).concat(t.sit || []);
    for (const c of t.ch || []) {
      const own = tagsOf(c.t || '');
      c._sit = [...new Set(t._sit.concat(own, c.sit || []))];
      // 2-7 떡밥 씨앗: 선택 문장과 인물 역할로
      const role = (t.who && t.who.r) || '';
      if (!c.seed && !(c.ok || []).concat(c.bad || []).some(e => /^rel:은혜 입은 이|^hook:/.test(e))) for (const r of G.SEED_RULES || []) if (r.ch.test(c.t || '') && r.who.test(role)) { c.seed = r; break; }
    }
  }
};
D.sitLabel = function (P, t, c, month) {
  const l = (c._sit || t._sit || []).slice();
  const season = I().SEASON(month || P.month || 1), r = P.region || '';
  if (season === '겨울' || /요동|대막|북해|서장/.test(r)) l.push('북방·겨울 사건');
  if (season === '여름' || /광동|남만|운남|복건|해남/.test(r)) l.push('남방·여름 사건');
  return l.join(' ');
};
// 싸움의 상황 보정: 상황 태그·생사결·주무공 갈래에 맞는 check 키(싸움·비무 제외)를 절반만 더한다
D.fightSit = function (P, opts) {
  if (D.skip && D.skip.includes('fs')) return 0;
  const { fxAll, mainArt } = I();
  const words = (opts.sit || []).join(' ') + (opts.lethal ? ' 생사결 첫 합' : '') + (opts.spar ? ' 대회·비무 지켜보는 눈이 많은' : '');
  const m = mainArt(P), ak = m && m.def.k;
  let v = 0;
  // 2026-12-23 특성 감사: 무공 종류 열쇠(암기·기습 회피 같은)는 싸움(life.js kindCk)이 이미 더한다. 여기서 다시 반을 더해 신속이 +22.5%가 됐다. 여기서는 싸움 자리의 낱말만 읽고,
  // 한 특성 안에서는 같은 쪽으로 가장 큰 것 하나만 센다(check와 같은 규칙)
  for (const c of fxAll(P, 'check')) {
    let up = 0, dn = 0, ku = null, kd = null;
    for (const [k, w] of Object.entries(c)) {
      if (typeof w !== 'number' || !w || k === '싸움' || k === '비무') continue;
      const parts = k.split(/[·:, ]/);
      if (!(words && parts.some(z => z.length >= 2 && z !== ak && words.includes(z)))) continue;
      if (w > up) { up = w; ku = k; } else if (w < dn) { dn = w; kd = k; }
    }
    for (const [k, w] of [[ku, up], [kd, dn]]) if (k) { v += w / 2; const h = P.ckHit || (P.ckHit = {}); h[k] = (h[k] || 0) + 1; }
  }
  return v;
};
D.fightMul = function (P, opts) {
  const { hasTrait } = I();
  if (opts.lethal && hasTrait(P, '마지막 불꽃') && !P.flags.flameUsed) { P.flags.flameUsed = 1; P.flags.flameY = P.year; I().say(P, '늙은 몸에서 마지막 불꽃이 솟았다. 젊은 날보다 빠른 칼이 나갔다.', 'big'); return 1.5; }
  let m = 1;
  if (hasTrait(P, '취중 고수') && (P.deeds.술 || 0) > 0 && P.R() < 0.3) m *= 1.08;
  // 동행이 곁에 있으면 등을 맡긴다. 비무·결투는 혼자 치른다. 동행의 경지가 높을수록 힘이 된다
  const c = compOf(P); if (c && !opts.spar && !opts.duel && !opts.quiet) { m *= 1 + Math.max(0.03, Math.min(0.3, 0.08 + ((c.realm || 0) - P.realm) * 0.07)) + (c.duo || 0) * 0.03; /* 합격술 단계만큼 더 */ P.compFought = c.id; }
  return m;
};

// ---------- 2-2 특성이 여는 선택지 ----------
D.traitChoices = function (P, t, chs, npc) {
  if (D.skip && D.skip.includes('tc')) return [];
  const { hasTrait, cond } = I();
  const text = [t.n, t.s, t.at].join(' '); // An unchosen extra option is not evidence that its object exists.
  const fightOk = chs.some(c => c.c === '싸움');
  const tradeEv = t.src === '생업' || t.src === '생업관문';
  const l = (G.TRAIT_CHOICES || []).filter(c => hasTrait(P, c.tr) && !(c.off && c.off.test(text)) /* 그 특성 길이 거꾸로 서는 글(물에 빠진 게 나인데 「물속으로 뛰어든다」, 2026-12-21) */ && (c.tr!=='효심'||I().familyOf(P).some(n=>n.alive!==false&&n.rels.some(r=>['아버지','어머니'].includes(r))&&(!LIFE.CONT||LIFE.CONT.contact(P,n)==='visit'))) && !(tradeEv && c.tr === '손버릇' && P.career !== 'thief') /* 내 송아지·볍씨를 팔고 사는 장터에서 슬쩍하기는 길이 아니다(2026-12-04) */ && c.on.test(text) && (c.c !== '싸움' || fightOk) && (!c.need || cond(P, c.need, npc)) && !chs.some(x => x.t === c.t));
  if (!l.length) return [];
  // 34단계(2026-12-23 사용자: 판정 기준·선택지 등장 기준도 등급을 따라야): 그 특성이 얕으면(하) 길이 잘 떠오르지 않고, 깊을수록 늘 떠오르며 판정도 쉽다
  //  하 열에 넷 남짓 · 중 열에 여덟 · 상·극·등급 없는 몸은 늘. 난이도는 한 등급에 6씩(하 +6 · 중 0 · 상 −6 · 극 −12)
  const GR = LIFE.TG, lvOf = c => { const t0 = P.traits.find(x => x.n === c.tr) || P.traits.find(x => hasTrait({ traits: [x] }, c.tr)); return !GR || !t0 ? 2 : GR.lv(P, t0) || 3; };
  const l2 = l.filter(c => { const v = lvOf(c); return v >= 3 || P.R() < (v === 2 ? 0.8 : 0.45); });
  if (!l2.length) return [];
  const c0 = I().pk(P, l2), lvC = lvOf(c0), c = c0.dc ? Object.assign({}, c0, { dc: Math.max(5, c0.dc - 6 * (lvC - 2)) }) : c0;
  if(c.tr==='왜소증'){
    const target=chs.find(x=>/기어|잠입|빠져나|몰래 들어|숨어 들어|틈으로/.test(x.t));
    if(!target)return [];
    st(P).tcShown++;return [{...target,t:c.t+' 「'+c.tr+'」',_sit:t._sit,traitCh:true}];
  }
  st(P).tcShown++;
  return [Object.assign({}, c, { t: `${c.t} 「${c.tr}」`, _sit: t._sit })];
};

// ---------- 결과 뒤: 씨앗·의뢰 반전·특성 선택지 통계 ----------
D.afterTpl = function* (P, t, c, stage, npc, month) {
  const { addHook, hasTrait, pk } = I();
  if (c.traitCh) st(P).tcPick++;
  if (LIFE.BENT) LIFE.BENT.feed(P, c, npc); // 고른 길이 성정을 굳힌다(engine/bent.js)
  if (/엿들|엿보|밀담|밀서|비밀 장부|보아선 안 될|들어선 안 될|입막음/.test((t.s || '') + ' ' + (c.t || '')) && /엿|숨어|몰래|훔쳐|뒤를 밟|살핀|본다/.test(c.t || '')) P.flags.sawSecret = P.flags.sawSecret || P.year; // 알아선 안 될 것을 보았다(engine/growk.js)
  if (/기루|기녀/.test((t.at || '') + (t.s || ''))) { P.flags.gibang = (P.flags.gibang || 0) + 1; if (P.flags.gibang >= 3) I().gainTrait(P, '기루의 단골', '기루를 자주 드나들었다.'); }
  // 2-17 스승을 얻은 사건 뒤 드물게: 스승이 사문을 등진 사람이었다
  if (npc && npc.rels.includes('스승') && (c.ok || []).includes('rel:스승') && P.R() < 0.06) I().gainTrait(P, '배신자의 제자', `${npc.name}의 옛 사문에서 사람이 찾아와 문 앞에서 그를 "배신자"라 불렀다. ${I().J(npc.name, '은는')} 대꾸하지 않았다.`);
  // 살인 뒤 고을을 떠야 할 때: 쫓기는 과거
  if (P.wanted > P.year && !I().hasTrait(P, '쫓기는 과거') && P.R() < 0.3) I().gainTrait(P, '쫓기는 과거', '관아의 방이 붙었다. 이제 쫓기는 몸이다.');
  /* 외면이 앙금이 되려면 그 사람이 도움이 필요했던 장면이어야 하고, 앙금은 네 해에 한 번만 심는다(2026-12-08 UI QA: 바둑 두는 노인을 지나친 일이 13년 뒤 원한으로, 다섯 해에 세 번) */
  const needy = /굶|다친|다쳐|울|앓|빚|도와|구걸|거지|쫓기|매를 맞|떨고|애원|살려|도움|피투성이|쓰러|헐벗|버려|구해/.test((t.s || '') + ' ' + (t.n || ''));
  if (c.seed && c.seed.k === '앙금' && (!needy || /표적|귀신|사기|도적|산적|흉적|자객|살수|마두/.test((npc && npc.role) || '') || /청부|암살/.test(t.n || '') || P.year - (st(P).grudgeY || -99) < 4)) { /* 심지 않는다 */ }
  else if (c.seed && npc && !npc.family && !npc.saga) {
    const p = c.seed.p * (c.seed.k === '연' && hasTrait(P, '은혜는 반드시 갚음') ? 1.5 : 1);
    if (P.R() < p && (P.hooks || []).filter(h => h.k === '앙금' || h.k === '연').length < 3) { addHook(P, { k: c.seed.k, n: npc, due: P.year + c.seed.a + Math.floor(P.R() * (c.seed.b - c.seed.a + 1)), why: `「${t.n}」 때 ${c.seed.k === '연' ? '도와준 일' : '외면한 일'}` }); st(P).seeds++; if (c.seed.k === '앙금') st(P).grudgeY = P.year; }
  }
  // 2-12 의뢰의 숨은 사정
  if (D.skip && D.skip.includes('cw')) return;
  if (t.src !== '의뢰반전' && (/표행|호위|현상|의뢰|표물/.test(t.n) || t.src === '표행') && P.R() < 0.2) {
    const tw = I().pickTpl(P, '의뢰반전'); if (tw) { st(P).src.의뢰반전 = (st(P).src.의뢰반전 || 0) + 1; yield* I().runTpl(P, tw, month); }
  }
};
// 2-8 일반 실패 문구 뒤의 대가
D.failCost = function* (P, t, month) {
  if (P.R() >= 0.3) return;
  const l = (G.FAIL_COST || {})[t.src] || (G.FAIL_COST || {}).유람; if (!l) return;
  const [s, fx] = I().pk(P, l); I().say(P, s, 'muted', month); if (fx.length) yield* I().applyFx(P, fx);
};

// ---------- 2-4·2-18 특성 붙고 떨어질 때 ----------
// 34단계: 특성이 자질에 얹는 몫은 LIFE.TG.refreshApt가 한곳에서 다시 계산한다(등급·더함·곱함). 예전 기록(P.aptFx)은 처음 한 번 풀어 둔다
D.traitOn = function (P, t) { if (P.aptFx) { for (const d of Object.values(P.aptFx)) for (const [k, v] of Object.entries(d)) P.apt[k] -= v; delete P.aptFx; } if (LIFE.TG) LIFE.TG.refreshApt(P); };
D.traitOff = function (P, n) { if (P.aptFx && P.aptFx[n]) { for (const [k, v] of Object.entries(P.aptFx[n])) P.apt[k] -= v; delete P.aptFx[n]; } if (LIFE.TG) setTimeout0(P); };
// 특성이 빠진 뒤에 다시 계산해야 하므로(호출하는 쪽이 P.traits에서 빼는 것은 traitOff 다음이다) 다음 해 결산 전에 한 번 더 맞춘다
function setTimeout0(P) { P._aptDirty = 1; }
function traitDef(n) { for (const k of ['TRAITS', 'TRAITS_MINOR', 'TRAITS_ACQ', 'TRAITS_EVENT', 'TRAITS_LIFE', 'TRAITS_AGE', 'TRAITS_COND']) { const t = (G[k] || []).find(x => x.n === n); if (t) return t; } return null; }
D.traitDef = traitDef;
function flipTrait(P, n) {
  const { hasTrait, say, J } = I();
  if (!hasTrait(P, n)) return false;
  const f = (G.TRAIT_FLIPS || {})[n];
  D.traitOff(P, n); P.traits = P.traits.filter(t => t.n !== n); if (LIFE.TG) LIFE.TG.refreshApt(P);
  say(P, `${f ? f.s + ' ' : ''}「${n}」${J(n, '이가').slice(-1)} 사라졌다.`, 'ok');
  if (f && f.to && !hasTrait(P, f.to)) { const t = traitDef(f.to); if (t) { P.traits.push(t); D.traitOn(P, t); say(P, `<b>「${f.to}」</b>${J(f.to, '이가').slice(-1)} 몸에 붙었다.`, 'big'); } }
  (P.flips = P.flips || []).push(n); P.events.push(`${P.age}세에 ${I().J('「' + n + '」', '을를')} 넘어섰다`);
  return true;
}
D.flipTrait = flipTrait;
// 새 효과: flip:특성, hook:종류:최소:최대, blade:fix|pass|lose|name, jail:년, debt:냥, trait+:이름(확률 없이 특성), grand+1
D.fx = function (P, e, npc, t) {
  let m;
  if ((m = e.match(/^flip:(.+)$/))) return flipTrait(P, m[1]);
  if ((m = e.match(/^bent:(\w+)([+-])(\d+)$/))) { if (LIFE.BENT) { const b = LIFE.BENT.of(P); if (m[1] in b.v) b.v[m[1]] = Math.max(0, Math.min(100, b.v[m[1]] + (m[2] === '-' ? -1 : 1) * +m[3])); } return true; } // 성정 값을 직접 움직인다(data/bentevents.js)
  if ((m = e.match(/^hook:([^:]+):(\d+):(\d+)$/))) {
    if (npc && !npc.family) {
      const h = { k: m[1], n: npc, due: P.year + +m[2] + Math.floor(P.R() * (+m[3] - +m[2] + 1)), why: t ? `「${t.n}」 때의 일` : '그때의 일' };
      if (t && t.hookContext && LIFE.V && LIFE.V.explicitHook) LIFE.V.explicitHook(P, h, t, npc);
      I().addHook(P, h); st(P).seeds++;
    }
    return true;
  }
  if ((m = e.match(/^blade:(.+)$/))) { bladeFx(P, m[1]); return true; }
  if (e === 'jail:0') { if (P.jail) { P.jail = 0; I().say(P, '옥을 나왔다. 햇빛이 눈을 찔렀다.', 'big'); } return true; }
  if ((m = e.match(/^jail:(\d+)$/))) { P.jail = +m[1]; st(P).jailed = 1; I().say(P, `옥에 갇혔다. ${m[1]}년을 살아야 한다.`, 'ng'); P.events.push(`${P.age}세에 옥에 갇혔다`); return true; }
  if ((m = e.match(/^debt\+(\d+)$/))) { P.debt = (P.debt || 0) + +m[1]; I().gainTrait(P, '빚진 몸', `${I().money(+m[1])}의 빚을 졌다.`); return true; }
  if (e === 'debt:pay') { if (P.debt && P.wealth >= P.debt) { P.wealth -= P.debt; P.debt = 0; flipTrait(P, '빚진 몸'); } return true; }
  if (e === 'wanted') { P.wanted = P.year + 3; return true; }
  if (e === 'unwanted') { P.wanted = 0; return true; }
  if (e === 'grand+1') { P.grandkids = (P.grandkids || 0) + 1; return true; }
  if (e === 'retire') { if (!P.flags.retired) { P.flags.retired = true; P.flags.retireY = P.year; if (LIFE.W && LIFE.W.goQuiet) LIFE.W.goQuiet(P); } return true; } // 금분세수는 조용한 삶으로 이어진다(2026-12-20 정독: 손을 씻고도 구역 다툼·결투가 이어졌다)
  if (e === 'calm') { P.flags.calm = P.year; return true; }
  return false;
};

// ---------- 2-7 떡밥이 돌아온다 ----------
D.seedReturn = function* (P, h, mo) {
  if (D.skip && D.skip.includes('seed')) return;
  const { say, J, pk, meet, fleshOut, check, money, makeNpc, fightAsk, addFame, addAch, treatWound, hasTrait, applyFx, COMMON_GRADE } = I();
  const n = h.n, ago = Math.max(1, P.year - h.y);
  const wasKid = /아이|소녀|소년|고아|동무|도련님/.test(n.role || '');
  const was = n.role;
  if (wasKid) {
    n.age = Math.max(16, (n.age || 10) + ago);
    n.role = pk(P, h.k === '앙금' ? ['하오문 정보원', '산채의 졸개', '관아의 포두', '객잔 주인', '전장의 집사', '흑도 왈패'] : ['표국의 표사', '하오문 정보원', '관아의 포두', '객잔 주인', '상단의 행수', '문파의 제자']);
    n.realm = Math.max(n.realm || 0, P.R() < 0.5 ? 1 : 2); n.g = COMMON_GRADE[n.realm]; n.shown = n.realm;
  }
  fleshOut(P, n); st(P).src[h.k] = (st(P).src[h.k] || 0) + 1;
  const who = wasKid ? `그때의 ${was}, 이제는 ${n.role} ${n.name}` : n.name;
  if (h.k === '연') {
    meet(P, n, '아는 사람'); n.bond = Math.max(n.bond || 0, 30);
    const lead = `${I().agoText(P, h.y)} ${h.why}. ${J(who, '이가')} 그 일을 잊지 않고 찾아왔다.`; // 숫자 대신 말로(4차 검수)
    const r = P.R();
    if (r < 0.3) { say(P, `${lead} 귀한 소식을 귀띔해 주고 갔다.`, 'bond', mo); yield* applyFx(P, ['rumor:any']); }
    else if (r < 0.5 && (P.wounds || []).length) { say(P, `${lead} 구하기 어려운 약을 들고 왔다.`, 'bond', mo); treatWound(P, 0.3, '상처가 한결 나아졌다.'); }
    else if (r < 0.75 && h.owe === 'me') { say(P, `${lead} "그때 그 아이가 이렇게 컸구나." 한참 내 얼굴을 보다가 갔다. 은혜를 갚을 길은 아직 찾지 못했다.`, 'bond', mo); n.bond = (n.bond || 0) + 5; } // 살려 준 사람이 고맙다며 돈을 두고 가던 것(2026-12-24 옥청 기록)
    else if (r < 0.75) { const w = 10 + Math.floor(P.R() * 30); P.wealth += w; say(P, `${lead} "그때 받은 것에 비하면 작습니다." ${money(w)}을 놓고 갔다.`, 'bond', mo); }
    else { say(P, `${lead} 이 고을 일이라면 자기가 길을 열어 주겠다 한다.`, 'bond', mo); if (!n.rels.includes('벗')) n.rels.push('벗'); }
    addAch(P, '돌아온 인연'); n.log.push(`${P.age}세 · 은혜를 갚으러 옴`);
    return;
  }
  const grudge = hasTrait(P, '원한은 반드시 갚음');
  // 찾아온 사람의 속(상처·앙갚음·약점·떠보기)과 나에게서 나오는 선택지(data/act_grudge.js, 2026-12-21)
  if (G.LIFE.ACT && G.LIFE.ACT.def('px_grudge')) { meet(P, n, '아는 사람'); yield* G.LIFE.ACT.run(P, { id: 'px_grudge', n: '묵은 앙금', arg: { n, who, why: h.why, ago: I().agoText(P, h.y), years: ago, was, grudge } }, mo); return; }
  const lead = `${I().agoText(P, h.y)} ${h.why}. ${J(who, '이가')} 그 일을 기억하고 있었다. 눈빛이 곱지 않다.`;
  const opts = [['그때 일을 사과한다', '성품'], ['보상을 내민다', money(20)], ['모른 척한다', '앙금이 남는다']];
  const ch = yield { ask: '묵은 앙금', text: lead + (grudge ? ' 무엇을 꾸미는지 먼저 알아챘다.' : ''), who: n, month: mo, options: opts };
  say(P, lead, 'ng', mo); say(P, `▸ ${(opts[ch] || opts[2])[0]}`, 'pick', mo);
  meet(P, n, '아는 사람');
  if (ch === 0) {
    if (check(P, '성품', grudge ? 40 : 55).ok) { n.bond += 25; say(P, `${J(n.name, '이가')} 한참 말이 없다가 고개를 끄덕였다. "그때는 나도 어렸소."`, 'ok', mo); addAch(P, '앙금을 풀다'); return; }
    say(P, '"이제 와서?" 사과는 받아들여지지 않았다.', 'ng', mo);
  } else if (ch === 1) {
    if (P.wealth >= 20) { P.wealth -= 20; n.bond += 10; say(P, '돈을 받아 넣었다. 얼굴은 풀리지 않았지만 더 따지지 않았다.', 'muted', mo); return; }
    say(P, '내밀 돈이 없었다.', 'ng', mo);
  }
  if (!n.rels.includes('원수')) n.rels.push('원수'); n.bond = Math.min(n.bond || 0, -20);
  if (/정보원|포두|관아|집사/.test(n.role)) { const loss = Math.round(P.wealth * 0.15); P.wealth -= loss; say(P, `${J(n.name, '이가')} 내 뒤를 캐 관아에 흘렸다. 벌금과 뇌물로 ${money(loss)}이 샜다.`, 'ng', mo); }
  else if (/졸개|왈패|흑도/.test(n.role) && P.realm <= 3) { const e = makeNpc(P, '흑도 두목', [0, 1]); say(P, `${J(n.name, '이가')} 패거리를 끌고 왔다.`, 'ng', mo); if (grudge) say(P, '먼저 알고 기다리고 있었다.', 'muted', mo); yield* fightAsk(P, e, '묵은 앙금', { lethal: P.realm >= 2, pMul: grudge ? 1.15 : 1 }); }
  else { say(P, `${J(n.name, '이가')} 가는 곳마다 내 험담을 퍼뜨렸다.`, 'ng', mo); addFame(P, -60); }
};
// 2-8 스승·벗의 부탁에 실패했을 때
D.favorFail = function (P, n) {
  const { makeNpc, meet, say, J } = I();
  if (!n.rels.includes('스승') || P.R() >= 0.3) return;
  const sx = makeNpc(P, P.sex === 'f' ? '사저' : '사형', [0, 1], { surname: null });
  meet(P, sx, '맞수'); n.bond -= 8; if (P.member) P.merit = Math.max(0, P.merit - 10);
  say(P, `결국 같은 문하의 ${J(sx.role + ' ' + sx.name, '이가')} 대신 일을 풀었다. 스승이 그를 칭찬하는 소리를 문밖에서 들었다.`, 'ng', P.month);
};

// ---------- 2-9 소문 씨앗 ----------
const NEWS_KIND = [[/독에 당해/, '독살'], [/명검을 벼렸다/, '명검'], [/서역에서 온 고수/, '서역 고수'], [/칼 차는 것을 금/, '금도'], [/복면 고수/, '복면 도적'], [/강시/, '강시'], [/금의위/, '금의위'], [/무관 일곱/, '무관 깨기'], [/마교의 사자/, '마교 사자'], [/비급 한 권이 사라/, '비급 도난'], [/산문을 열어/, '산문 개방'], [/파문당한 자가/, '파문자의 문파'], [/약점을 판다/, '하오문'], [/역병/, '역병']];
D.newsSeed = function (P, raw, f1, nm, pl) {
  const k = NEWS_KIND.find(([re]) => re.test(raw)); if (!k) return;
  P.newsSeeds = (P.newsSeeds || []).filter(s => s.year > P.year - 4).slice(-5);
  P.newsSeeds.push({ kind: k[1], place: pl, year: P.year, f: f1.n, nm });
};

// ---------- 칸 배치(year()) ----------
const R12 = P => 1 + Math.floor(P.R() * 12);
D.plan = function (P, put, closed, sch) {
  const { oldAge, regionOf } = I();
  if (P.jail) { put(6, 'd:jail'); return; }
  if (closed) return;
  if (P.age >= 8 && P.R() < 0.18) put(R12(P), 'd:trait');
  if (P.age >= 50 && P.R() < 0.35) put(R12(P), 'd:age');
  if (P.age >= 18 && P.R() < 0.15) put(R12(P), 'd:fam');
  if ((P.plan === '요양') && (P.wounds || []).length && P.R() < 0.4) put(R12(P), 'd:rest');
  if (P.blade && P.age >= 15 && P.R() < 0.08) put(R12(P), 'd:blade');
  if (P.age >= 15) { const sd = (P.newsSeeds || []).find(s => s.year < P.year && regionOf(s.place) === P.region); if (sd && P.R() < 0.5) { P.newsSeeds = P.newsSeeds.filter(x => x !== sd); P.seedNow = sd; put(R12(P), 'd:news'); } }
  if (P.age >= 16 && (P.kills || 0) > (P.flags.lawK || 0) && ['성', '진'].includes((G.PLACES2[P.place] || {}).t) && P.R() < 0.1) { P.flags.lawK = P.kills; put(R12(P), 'd:law'); }
  if (P.wanted > P.year && P.R() < 0.3) put(R12(P), 'd:law');
  if (P.debt && P.R() < 0.3) put(R12(P), 'd:debt');
  if (P.fakeChase && P.age >= 15) put(R12(P), 'd:fake');
  if (P.age >= 15 && !P.captivity) { if (compOf(P) ? P.R() < 0.45 : P.R() < 0.2 && compCand(P)) put(R12(P), 'd:comp'); }
  if (P.force && P.R() < 0.55) put(R12(P), 'd:force');
  { const v = veinOf(P); if (v && !P.flags.veinDx && P.age >= 6 && P.age <= 12) put(R12(P), 'd:vein'); else if (v && P.flags.veinDx && P.age >= 8 && P.year - (P.flags.veinY ?? -99) >= 2 && P.R() < 0.6) put(R12(P), 'd:vein'); }
  if (!P.flags.seenBy && P.age >= 6 && P.age <= 16 && (rareBody(P) || (veinOf(P) || {}).sev >= 2) && P.R() < 0.08) put(R12(P), 'd:seen');
  if (!P.flags.hermit && P.age >= 12 && P.age <= 45 && !P.captivity && P.R() < hermitRate(P)) put(R12(P), 'd:hermit');
  if (P.flags.crippled && !P.flags.bodyPath && P.age >= 12 && P.year - (P.flags.mendY ?? -99) >= 2 && P.R() < 0.5) put(R12(P), 'd:mend');
  if (P.age >= 13 && !P.fakeChase && P.year - (P.flags.doubtY ?? -99) >= 5 && P.R() < 0.08 && doubtTarget(P)) { P.flags.doubtY = P.year; put(R12(P), 'd:doubt'); }
  if (P.age >= 16 && !P.captivity && (guTarget(P) || guHeld(P)) && P.R() < (guHeld(P) ? 0.7 : 0.05)) put(R12(P), 'd:gu');
  // 아이의 몸 먼저(2026-12-04 사용자 지적: 몸도 갖추기 전에 무공부터 받는다). 무인 집안 아이는 여섯 살에 부모 곁에서 몸을 만들기 시작한다
  if (P.origin && P.origin.martial && !P.member && !P.captivity && P.age >= 6 && P.age <= 12 && (P.age === 6 ? !P.flags.kinDrill : P.flags.kinDrill > 0 && P.flags.kinY !== P.year)) put(R12(P), 'd:kin');
  if (P.flags.artLater && P.age >= 10 && !P.captivity) put(R12(P), 'd:later');
  if (LIFE.H && P.age >= 5) LIFE.H.plan(P, put); // 인연의 속내(engine/heart.js)
};
const SLOT_SRC = { trait: '특성', age: '나이', fam: '가족2', rest: '요양', blade: '병기', law: '관부', jail: '옥중', debt: '빚' };
D.slot = function* (P, k, mo) {
  if (D.skip && D.skip.includes(k)) return;
  const { pickTpl, runTpl, atText } = I();
  if (k === 'heart') { if (LIFE.H) yield* LIFE.H.slot(P, mo); return; }
  if (k === 'fake') { yield* fakeChase(P, mo); return; }
  if (k === 'comp') { yield* compSlot(P, mo); return; }
  if (k === 'force') { yield* forceSlot(P, mo); return; }
  if (k === 'vein') { yield* veinSlot(P, mo); return; }
  if (k === 'seen') { yield* seenSlot(P, mo); return; }
  if (k === 'kin') { yield* kinDrill(P, mo); return; }
  if (k === 'later') { artLaterSlot(P, mo); return; }
  if (k === 'mend') { yield* mendSlot(P, mo); return; }
  if (k === 'hermit') { yield* hermitSlot(P, mo); return; }
  if (k === 'gu') { yield* guSlot(P, mo); return; }
  if (k === 'doubt') { yield* bookDoubt(P, mo); return; }
  if (k === 'news') {
    const sd = P.seedNow; P.seedNow = null; if (!sd) return;
    const l = LIFE.TPL.filter(x => x.src === '소문' && x.kind === sd.kind && I().tplOk(P, x)); if (!l.length) return;
    const t0 = I().pk(P, l);
    const PJ = { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를', 과: '과와', 와: '과와' };
    const sub = s => s.replace(/\{f\}(이|가|은|는|을|를|과|와)(?![가-힣])/g, (_, p) => I().J(sd.f, PJ[p])).replace(/\{f\}/g, sd.f).replace(/\{n\}(이|가|은|는|을|를|과|와)(?![가-힣])/g, (_, p) => I().J(sd.nm, PJ[p])).replace(/\{n\}/g, sd.nm).replace(/\{p\}/g, atText({ place: sd.place }));
    st(P).src.소문 = (st(P).src.소문 || 0) + 1;
    yield* runTpl(P, Object.assign({}, t0, { s: sub(t0.s), ch: JSON.parse(sub(JSON.stringify(t0.ch))), facts: t0.facts && JSON.parse(sub(JSON.stringify(t0.facts))) }), mo, { npcName: sd.nm });
    return;
  }
  if (k === 'jail') {
    const t = pickTpl(P, '옥중'); if (t) { st(P).src.옥중 = (st(P).src.옥중 || 0) + 1; yield* runTpl(P, t, mo); }
    if (P.jail) { P.jail--; if (!P.jail) { I().say(P, '옥문이 열렸다. 햇빛이 눈을 찔렀다.', 'big', 12); P.wanted = 0; } }
    return;
  }
  // 특성 칸은 35%로 내 특성의 기연(tk)을 먼저 찾는다
  if (k === 'trait' && P.R() < 0.35) { const l = LIFE.TPL.filter(x => x.tk && I().tplOk(P, x)); if (l.length) { const t = I().wpick(P, l, x => x.w || 10); st(P).src.특성기연 = (st(P).src.특성기연 || 0) + 1; yield* runTpl(P, t, mo); return; } }
  const t = pickTpl(P, SLOT_SRC[k]); if (!t) return;
  st(P).src[SLOT_SRC[k]] = (st(P).src[SLOT_SRC[k]] || 0) + 1;
  yield* runTpl(P, t, mo);
};
// 조건 문법 토큰
D.cond = function (P, tok, npc) {
  const { hasTrait, relPeople } = I();
  if (tok === 'blade') return !!P.blade && !P.blade.lost && !P.blade.broken; // 부러진 칼에 이름을 붙이거나 제자에게 물려주지 않는다. 부러진 칼은 bladeBroken이 맡는다(원장 L-I121)
  if (tok === 'frail') return P.age >= 70 || (P.hurt || 0) >= 2 || (P.wounds || []).some(w => w.k === '내상' && w.lv >= 2) || ['짧아진 숨', '굳은 관절', '중풍의 기미', '흩어지는 내공'].some(n => hasTrait(P, n)); // 몸이 기우는 까닭이 있다(원장 L-A323)
  if (tok === 'noFight3') return P.year - (P.fightY ?? -99) >= 3; // 세 해 넘게 칼을 쓰지 않았다(원장 L-A444)
  if (tok === 'edge') return !!P.blade && /^[검도]$/.test(P.blade.kind || ''); // 지닌 병기가 칼(검·도)이다. 「칼」 글이 봉·창에 붙지 않게(원장 L-A284)
  if (tok === 'arts2') return (P.arts || []).filter(a => a.def && !/심법|경공|보법|진법|잡술|외공/.test((a.def.k || '') + (a.def.role || ''))).length >= 2; // 싸우는 무공이 둘 이상(원장 L-A395)
  if (tok === 'comp') return !!compOf(P); // 곁에 동행이 있다(원장 L-A276: 함께 싸운 이가 없는데 「그날 싸움을 함께한 이」를 부름)
  if (tok === 'idleBlade') return !!P.blade && !P.blade.lost && P.year - (P.fightY ?? -99) >= 3;
  if (tok === 'bladeBroken') return !!(P.blade && P.blade.broken);
  if (tok === 'bladeNamed') return !!(P.blade && P.blade.name && !P.blade.broken && !P.blade.lost);
  if (tok === 'wanted') return (P.wanted || 0) > P.year;
  if (tok === 'jail') return !!P.jail;
  if (tok === 'debt') return (P.debt || 0) > 0;
  if (tok === 'martialParent') return !!(P.origin && P.origin.martial);
  if (tok === 'kids') return P.bonds.some(b => b.alive && b.rels.includes('자식') && (b.age || 0) >= 15);
  if (tok === 'grand') return (P.grandkids || 0) > 0;
  if (tok === 'disciple') return relPeople(P, ['제자']).some(b => b.alive);
  if (tok === 'sib') return P.bonds.some(b => b.alive && b.rels.includes('형제자매'));
  if (tok === 'enemy') return relPeople(P, ['원수']).some(b => b.alive);
  if (tok === 'retired') return !!P.flags.retired;
  if (tok === 'kills') return (P.kills || 0) > 0;
  if (tok === 'teacher') return relPeople(P, ['스승']).some(b => b.alive);
  if (tok === 'deadTeacher') return relPeople(P, ['스승']).some(b => !b.alive);
  if (tok === 'spouse') return !!(P.spouse && P.spouse.alive);
  if (tok === 'widow') return !!(P.spouse && !P.spouse.alive);
  if (tok === 'oldflame') return P.bonds.some(b => b.alive && b.rels.includes('정인') && b !== P.spouse);
  if (tok === 'fameDrop') return P.fameMax >= 50000 && P.fame < P.fameMax * 0.5;
  let m;
  if ((m = tok.match(/^fame>=(\d+)$/))) return P.fameMax >= +m[1];
  if ((m = tok.match(/^oa(>=|<)(\d+)$/))) { const oa = I().oldAge(P); return m[1] === '>=' ? oa >= +m[2] : oa < +m[2]; }
  return null;
};

// ---------- 2-16 죽을 고비 ----------
D.nearDeath = function (P, kind) {
  // 초기 특전 「어미의 정성」: 하 — 여섯 살 전 병사의 절반, 중 — 열 살 전 열에 아홉, 상 — 열 살 전 전부를 조용히 넘긴다
  const care = (P.opts && P.opts.childCare) | 0;
  if (care && (kind === 'child' || P.age < 10) && P.age < (care >= 2 ? 10 : 6) && P.R() < [0, 0.5, 0.9, 1][care]) return true;
  if (D.skip && D.skip.includes('nd')) return false;
  const { say, makeNpc, meet, addHook, gainTrait, hasTrait, pk } = I();
  if (kind === 'child') {
    if (P.flags.nearDeath || P.R() >= (hasTrait(P, '병약') ? 0.4 : 0.6)) return false;
  } else {
    if (!P.illYear) return false;
    if (P.age < 15) { if (P.flags.nearDeath || P.R() >= 0.3) return false; }
    else if (P.age <= 40) { if (P.flags.nearDeath2 || P.R() >= 0.25) return false; P.flags.nearDeath2 = 1; say(P, `${I().J(P.illYear, '으로')} 사경을 헤맸다. 사흘 밤을 넘기지 못할 거라 했지만 나흘째 아침 눈을 떴다.`, 'big'); gainTrait(P, '죽다 살아난 몸', '죽음의 문턱까지 갔다 돌아왔다.'); P.events.push(`${P.age}세에 사경에서 돌아왔다`); st(P).src.사경 = (st(P).src.사경 || 0) + 1; return true; }
    else return false;
  }
  P.flags.nearDeath = 1;
  const [role, scene, tr] = pk(P, G.NEAR_DEATH || [['떠돌이 의원', '떠돌이 의원이 아이를 살렸다.', '죽다 살아난 몸']]);
  const n = makeNpc(P, role, [0, 2], { keep: true }); n.age = 35 + Math.floor(P.R() * 30);
  meet(P, n, '은인');
  say(P, scene, 'big');
  if (tr === '죽다 살아난 몸') gainTrait(P, tr, '죽음의 문턱에서 돌아왔다.'); else gainTrait(P, tr, '살아났지만 몸이 약해졌다.');
  addHook(P, { k: '연', n, due: P.year + 10 + Math.floor(P.R() * 8), why: '어린 날 목숨을 건져 준 일', owe: 'me' }); // 은혜를 입은 쪽은 나다
  P.events.push(`${P.age}세에 죽을 고비를 넘겼다`); st(P).src.사경 = (st(P).src.사경 || 0) + 1;
  return true;
};
D.extraQ = function (P) {
  const { hasTrait } = I();
  let q = 0;
  if (hasTrait(P, '중풍의 기미')) q += 0.01;
  if (P.flags.flameY === P.year) q += 0.25;
  return q;
};

// ---------- 2-11 수련 깨달음 ----------
const KIND_KEY = { 검: '검', 도: '도', 권: '권', 조: '권', 외공: '권', 장: '장', 각: '각', 창: '창', 봉: '봉', 암기: '암기', 경공: '경공', 신법: '경공', 보법: '경공', 심법: '심법', 지: '지법', 독공: '독', 편: '편' };
D.insight = function (P, a, focus, cnt) {
  const { check, say, pk, artMax, sungCap, s12 } = I();
  const blocked = P.flags.blockedArt; P.flags.blockedArt = null;
  if (!a || P.age < 12 || P.closed && !cnt.폐관) return;
  const trained = (cnt.수련 || 0) + (cnt.폐관 || 0) + (cnt.운기 || 0);
  if (!trained) return;
  const target = blocked || a;
  if (P.R() >= (blocked ? 0.3 : 0.1)) return;
  const pool = (G.INSIGHT_SCENES || {})[KIND_KEY[target.def.k] || '기타'] || G.INSIGHT_SCENES.기타;
  const scene = fresh(P, 'ins', pool);
  const r = check(P, '이해', 55, LIFE.aptMod(P.apt.오성, 3));
  st(P).src.깨달음 = (st(P).src.깨달음 || 0) + 1;
  if (!r.ok) { say(P, `${scene} 무언가 보일 듯하다 사라졌다.`, 'muted'); return; }
  if (blocked) { P.trigger = Math.max(P.trigger || 0, 1); say(P, `${scene} ${I().J('「' + target.def.n + '」', '을를')} 막고 있던 벽 너머가 잠깐 비쳐 보였다.`, 'art'); return; }
  const cap = sungCap(P, target) / 12 * artMax(target.def);
  const before = s12(target);
  target.sung = Math.min(cap, target.sung + artMax(target.def) / 12 * (r.crit ? 1 : 0.5));
  say(P, `${scene} 「${target.def.n}」의 한 대목이 비로소 몸에 붙었다${s12(target) > before + 0.4 ? '' : ' — 이제 경지가 받쳐 주어야 한다'}.`, 'art');
};

// ---------- 2-13 병기 일대기 ----------
const BLADE_KIND = { 검: '검', 도: '도', 창: '창', 봉: '봉', 편: '편' };
const BLADE_FRONT = ['청상', '추풍', '낙월', '한광', '유수', '백야', '묵운', '소요', '단심', '비연', '설영', '현철', '적하', '고월', '청명', '혈영'];
D.onLearn = function (P, def) {
  if (P.blade || !BLADE_KIND[def.k] || P.age < 10) return;
  P.blade = { kind: BLADE_KIND[def.k], name: null, born: P.year, broken: false, lost: false, kills: 0 };
};
function nameBlade(P) {
  const b = P.blade; if (!b || b.name) return;
  b.name = I().pk(P, BLADE_FRONT) + b.kind;
  I().say(P, `손에 익은 ${b.kind}에 처음으로 이름을 붙였다. 「${b.name}」.`, 'big');
  P.events.push(`${P.age}세에 ${b.kind}에 ${I().J('「' + b.name + '」', '이라')}는 이름을 붙였다`);
}
function bladeFx(P, k) {
  const b = P.blade; if (!b) return;
  const { say } = I();
  if (k === 'name') nameBlade(P);
  else if (k === 'fix') { b.broken = false; b.reforged = (b.reforged || 0) + 1; say(P, `부러진 ${I().J('「' + (b.name || b.kind) + '」', '을를')} 다시 벼렸다. 칼날에 옛 금이 희미하게 남았다.`, 'ok'); }
  else if (k === 'new') { const old = b.name; Object.assign(b, { name: null, broken: false, born: P.year }); say(P, `${old ? `「${old}」의 조각을 묻고 ` : ''}새 ${I().J(b.kind, '을를')} 손에 쥐었다.`, 'muted'); }
  else if (k === 'lose') { b.lost = true; say(P, `${I().J('「' + (b.name || b.kind) + '」', '을를')} 잃었다.`, 'ng'); P.events.push(`${P.age}세에 ${I().J('「' + (b.name || b.kind) + '」', '을를')} 잃었다`); }
  else if (k === 'pass') { b.passed = P.year; b.lost = true; say(P, `${I().J('「' + (b.name || b.kind) + '」', '을를')} 물려주었다. 손이 가벼웠다.`, 'big'); P.events.push(`${P.age}세에 ${I().J('「' + (b.name || b.kind) + '」', '을를')} 물려주었다`); }
}
D.afterFight = function (P, n, stage, win, opts) {
  if (P.compFought) { const c = compOf(P); P.compFought = null; if (c) compAfterFight(P, c, n, win, opts || {}); }
  if (opts.sparKill) { opts.sparKill = false; sparKill(P, n, win, opts); }
  const b = P.blade;
  if (b && !b.lost) {
    if (win && opts.lethal) { b.kills++; if (!b.name && !b.broken && P.R() < 0.3) nameBlade(P); }
    if (stage === '대패' && !b.broken && P.R() < 0.2) { b.broken = true; I().say(P, `${b.name ? `「${b.name}」` : '손에 쥔 ' + b.kind}이 부러졌다.`, 'ng'); }
  }
  // 2-5 조합 별호
  if (win && (opts.lethal || opts.spar) && !P.epithet && P.R() < 0.5) comboEpithet(P);
};
function comboEpithet(P) {
  const { hasTrait, mainArt, say, addAch } = I();
  const m = mainArt(P), k = m ? m.def.k : '';
  const e = (G.COMBO_EPITHETS || []).find(x => x.need.every(n => hasTrait(P, n)) && (!x.art || x.art.test(k)) && (!x.age || P.age >= x.age));
  if (!e) return;
  st(P).comboEp = 1;
  const line = `사람들이 나를 ${I().J('「' + e.ep + '」', '이라')} 부르기 시작했다. ${e.s}라는 뜻이다.`;
  if (LIFE.EP) { LIFE.EP.add(P, { n: e.ep, from: '소문', why: e.s + '라는 뜻' }, { line, replace: false }); return; } // 여러 별호(engine/epithet.js)
  P.epithet = e.ep;
  say(P, line, 'big'); addAch(P, '별호');
}

// ---------- 가짜 비급(2026-12-01): 사는 순간이 아니라 익히다가 드러난다 ----------
const SHARP_BOOK = { 꼼꼼함: 20, 박학: 20, 일목십행: 15, '눈치 빠름': 15, '늙은 여우': 20, '책을 가까이함': 10, 난독증: -20, 문맹: -40 };
D.fakeBook = function (P, t, who) {
  const { check, say, learn, pickArtDef, money } = I();
  const bonus = P.traits.reduce((x, tr) => x + (SHARP_BOOK[tr.n] || 0), 0) + LIFE.aptMod(P.apt.오성, 3);
  // 아주 밝은 눈이면 그 자리에서 알아챈다(드물다)
  if (check(P, '학식', 95 + t[1] * 5, bonus).ok) {
    const back = Math.round(t[2] / 2);
    if (P.R() < 0.5) { P.wealth += back; say(P, `책장을 넘기다 구결 두 줄이 앞뒤로 이어지지 않는 것을 보았다. ${I().J(who, '을를')} 쫓아가 ${money(back)}을 돌려받았다.`, 'ok', P.month); }
    else say(P, `책장을 넘기다 구결 두 줄이 앞뒤로 이어지지 않는 것을 보았다. 고개를 드니 ${I().J(who, '은는')} 벌써 사라지고 없었다.`, 'ng', P.month);
    return;
  }
  const def = pickArtDef(P, t[1]); if (!def) return;
  const a = learn(P, def, `${who}에게서 산 책으로 익히기 시작했다`);
  if (a) a.fake = { y: P.year, n: 0, who, p: t[2] || 0, at: P.place };
};
// 가짜 구결: 몇 성 이상 오르지 않고, 운기하다 기혈이 뒤틀린다. 해가 갈수록 이상한 점이 보인다
D.fakeYear = function (P, cnt) {
  const { check, say, hurtMe, artMax } = I();
  const trained = (cnt.수련 || 0) + (cnt.폐관 || 0) + (cnt.운기 || 0);
  for (const a of P.arts.slice()) {
    if (!a.fake || !trained) continue;
    a.fake.n++;
    a.sung = Math.min(a.sung, artMax(a.def) / 12 * 3);
    const heart = a.def.role === '심법' || a.def.k === '심법';
    let found = null;
    if (P.R() < (heart ? 0.25 : 0.12)) {
      hurtMe(P, 2, { kind: '내상', why: `「${a.def.n}」의 구결대로 기를 돌리다` }); P.pur = Math.max(30, (P.pur || 100) - 5);
      found = P.R() < 0.5 ? `기혈이 뒤틀리고서야 알았다. ${I().J('「' + a.def.n + '」', '은는')} 가짜 구결이었다.` : null;
    }
    if (!found && check(P, '이해', 85 - a.fake.n * 10, LIFE.aptMod(P.apt.오성, 3)).ok) found = `${['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][a.fake.n] || a.fake.n} 해를 매달린 「${a.def.n}」의 구결이 어디서 끊기는지 마침내 보였다. 가짜였다. ${I().J(a.fake.who, '은는')} 이미 오래전에 자취를 감췄다.`;
    if (found) { P.arts.splice(P.arts.indexOf(a), 1); say(P, found, 'ng'); P.events.push(`${P.age}세에 가짜 비급에 속았던 것을 알았다`); if (a.fake.who && !/사문|장경각/.test(a.fake.who)) P.fakeChase = { who: a.fake.who, art: a.def.n, y: a.fake.y, p: a.fake.p || 0, at: a.fake.at || P.place }; }
  }
};


// ---------- 동행(2026-12-02) ----------
// 정이 깊은 사람(벗·의형제·정인·배우자·제자·수하, 정 50 이상)은 길을 함께 나선다. 싸움에서 등을 맡기고, 길 위에서 저만의 이야기를 꺼낸다.
// 장면은 조건을 겹쳐 짓는다: 관계, 정의 깊이, 그 사람의 경지·지난날·숨은 사정, 내 성향이 각각 문장을 더한다
const lay = (...xs) => xs.filter(Boolean).join(' ');
const COMP_REL = ['배우자', '정인', '의형제', '벗', '제자', '수하', '사형', '사제', '사저', '사매', '동료', '옛 동문'];
function compOf(P) { const c = P.comp && P.bonds.find(b => b.id === P.comp); if (c && c.alive && !c.captive) return c; if (P.comp) P.comp = null; return null; }
D.compOf = compOf;
function compCand(P) { return P.bonds.filter(b => b.alive && !b.captive && (b.age || 20) >= 15 && b.bond >= 50 && !(P.year - (b.compAskY ?? -99) < 6) && (b.compStay || 0) < 2 && (b.compNo || 0) < 2 && b.rels.some(r => COMP_REL.includes(r))).sort((a, b) => b.bond - a.bond)[0] || null; }
const relOf = c => COMP_REL.find(r => c.rels.includes(r)) || '벗';
const isLove = rel => rel === '정인' || rel === '배우자';
function compAfterFight(P, c, foe, win, opts) {
  const { say, J, pk } = I(); const rel = relOf(c);
  if (win) {
    /* 2026-12-09 QA: 싸울 때마다 같은 세 줄이 나왔다. 이 싸움에서 이미 끼어든 장면이 있거나 두 해 안에 했으면 말하지 않는다 */
    if (P._allyBeat === P.year * 12 + (P.month || 0) || (c._afterY != null && P.year - c._afterY < 2)) { c.bond += 2; return; }
    if (P.R() < 0.35 && (c._afterY = P.year)) say(P, lay(`${J(c.name, '이가')} ${pk(P, ['내 등 뒤를 막아섰다.', '내 왼편을 맡았다.', '상대의 퇴로를 끊고 섰다.', '한 발 뒤에서 내 빈 곳을 살폈다.'])}`,
      (c.realm || 0) > P.realm ? '나보다 한 수 위의 칼이 내 빈틈을 메웠다.' : (c.realm || 0) < P.realm ? '실력은 나보다 아래였지만 한 걸음도 물러서지 않았다.' : '서로 빈틈을 메우는 데 말이 필요 없었다.',
      isLove(rel) ? '싸움이 끝나자 내 옷에 묻은 피가 누구 것인지부터 살폈다.' : rel === '제자' ? '"사부, 방금 그 초식 다시 보여 주십시오." 숨도 고르지 않고 물었다.' : rel === '수하' ? '"역시 우리 두령이오!" 목소리가 쩌렁쩌렁 울렸다.' : '싸움이 끝나고 둘이 마주 보며 웃었다.'), 'bond');
    c.bond += 2; return;
  }
  // 진 싸움, 그것도 목숨을 건 싸움이면 동행이 대신 다치거나 죽을 수 있다
  if (!opts.lethal || P.R() >= 0.12) return;
  if (P.R() < 0.25) {
    c.alive = false; c.died = P.year; P.comp = null;
    say(P, lay(`${J(c.name, '이가')} 나를 밀쳐 내고 칼을 대신 받았다.`, '"가… 가."',
      isLove(rel) ? '마지막까지 내 손을 놓지 않았다.' : rel === '제자' ? '"사부… 제 초식… 늘었지요?" 그 말이 마지막이었다.' : rel === '수하' ? '"모실 수 있어… 좋았습니다." 그렇게 눈을 감았다.' : '"빚은… 이걸로 갚은 걸로 하세." 웃으며 눈을 감았다.',
      '나는 그 자리에서 한참을 일어나지 못했다.'), 'big');
    P.events.push(`${P.age}세에 ${J(c.name, '이가')} 나를 대신해 죽었다`); I().gainTrait(P, '동료를 잃은 자', ''); return;
  }
  say(P, lay(`${J(c.name, '이가')} 나를 감싸다 크게 다쳤다.`, '업고 달리는 내내 등이 뜨겁게 젖었다.', isLove(rel) ? '"괜찮아. 괜찮으니까 울지 마."' : '"이 정도로 안 죽네. 엄살 떨지 말게."'), 'ng');
  c.hurtY = P.year; c.bond += 8;
}
function* compSlot(P, mo) {
  const { say, J, pk, money, makeNpc, fightAsk, addFame, atText, know } = I();
  let c = compOf(P);
  if (!c) { // 함께 가겠다고 나선다
    c = compCand(P); if (!c) return; const rel = relOf(c);
    const low = rel === '제자' || rel === '수하', prev = c.compLast;
    const again = prev === 'stay' ? (low ? '"지난번엔 남아서 문을 지켰습니다. 이번만은 곁에 서게 해 주십시오."' : rel === '배우자' ? '"지난번엔 집을 지켰어요. 이번엔 같이 가요."' : '"지난번엔 남았지. 이번엔 나도 가겠네."')
      : prev === 'no' ? (low ? '"지난번에도 혼자 가셨습니다. 이번에는 말리셔도 따라가겠습니다."' : rel === '배우자' ? '"또 혼자 가려고요? 이번엔 안 돼요."' : '"또 혼자 갈 생각인가? 이번엔 못 보내네."')
      : prev === 'with' ? (low ? '"이번에도 제가 뒤를 맡겠습니다. 지난번처럼."' : rel === '배우자' ? '"이번에도 같이 가요. 지난번처럼."' : '"이번에도 같이 가지. 지난번 길이 나쁘지 않았네."') : '';
    const text = lay(rel === '배우자' ? `${J(c.name, '이가')} 짐을 꾸리는 내 곁에 제 짐을 내려놓았다.` : `${J(c.name, '이가')} ${prev ? '또 ' : ''}찾아왔다.`,
      again ? again : rel === '제자' ? ((c.realm || 0) >= 4 ? '"사부, 이번 길은 제가 뒤를 맡겠습니다."' : '"사부, 이번 길에는 저도 데려가 주십시오. 산속에서 초식만 외우는 건 이제 지겹습니다."') : rel === '수하' ? '"어디를 가시든 앞장서겠습니다."' : isLove(rel) ? '"혼자 보내 놓고 밤마다 문밖을 내다보는 건 이제 못 하겠어."' : rel === '의형제' ? '"형제가 혼자 강호를 떠도는 꼴을 어찌 보고만 있겠나."' : '"혼자 다니는 꼴을 더는 못 보겠네. 나도 가지."',
      c.bond >= 80 && '대답을 기다리지도 않는 얼굴이었다.', (c.realm || 0) < P.realm - 1 && '실력이 나보다 한참 아래라는 걸 본인도 알았다. 그래도 눈빛은 흔들리지 않았다.');
    // 2026-12-09 선택지 세분화: 식구·제자·수하에게는 「남아서 맡아 달라」는 길이 있다(서운함 대신 믿음)
    const stay = ['배우자', '제자', '수하'].includes(rel) ? [['남아서 집을 맡아 달라고 한다', '서운해하지 않을 것 같다', 'fore']] : [];
    const ch = P.auto ? (P.R() < 0.7 ? 0 : 1) : yield { ask: '함께 가겠다는 사람', month: mo, who: c, text, options: [['함께 간다', '싸움에서 등을 맡긴다. 위험도 함께 진다', 'fore'], ['이번에는 혼자 간다', '서운해할 것이다', 'fore']].concat(stay) };
    say(P, text, 'bond', mo);
    c.compAskY = P.year; c.compLast = ch === 0 ? 'with' : ch === 2 && stay.length ? 'stay' : 'no'; if (c.compLast === 'stay') c.compStay = (c.compStay || 0) + 1; if (c.compLast === 'no') c.compNo = (c.compNo || 0) + 1;
    if (ch === 2 && stay.length) { c.bond += 2; say(P, (c.compStay >= 2 ? `이번에도 ${c.name}에게 ${rel === '제자' ? '문을' : '집을'} 맡겼다. ${J(c.name, '은는')} 더 조르지 않았다. 내가 없는 동안 지킬 자리가 제 자리라는 것을 받아들인 얼굴이었다.` : `${c.name}에게 ${rel === '제자' ? '문을' : '집을'} 맡겼다. "돌아올 때까지 여기는 ${low || rel === '배우자' ? '네' : '자네'} 몫이다." ${J(c.name, '이가')} 등을 펴고 고개를 끄덕였다.`), 'bond', mo); return; }
    if (ch === 0) { P.comp = c.id; say(P, `${J(c.name, '과와')} 길을 함께 나섰다.`, 'ok', mo); }
    else { c.bond -= 3; say(P, c.compNo >= 2 ? `이번에도 혼자 가겠다고 했다. ${J(c.name, '은는')} 한참 나를 보다가 돌아섰다. 다시는 따라나서겠다는 말을 꺼내지 않았다.` : `이번에는 혼자 가겠다고 했다. ${J(c.name, '은는')} 고개를 끄덕였지만 서운한 기색을 감추지 못했다.`, 'muted', mo); }
    return;
  }
  const rel = relOf(c), r = P.R();
  if (LIFE.BE && LIFE.BE.travel && !(c.hurtY != null && P.year - c.hurtY <= 1) && P.R() < 0.6 + Math.min(0.25, I().fxAll(P, 'check').reduce((x, k) => x + ((k && k.유람) || 0), 0) / 60)) { yield* LIFE.BE.travel(P, c, mo); return; } // 유람 사건: 함께 풀고 함께 강해진다
  if (c.hurtY != null && P.year - c.hurtY <= 1) { // 다친 동행을 돌본다
    const rich = P.wealth >= 30;
    say(P, lay(`${c.name}의 상처가 덧났다. 객잔 방에 눕혀 놓고 밤새 이마의 열을 쟀다.`, rich && '가진 돈을 털어 이름난 의원을 불렀다.',
      isLove(rel) ? `새벽녘 ${J(c.name, '이가')} 눈을 뜨고 내 얼굴을 만졌다. "꼴이 말이 아니네."` : `${J(c.name, '이가')} 열에 들떠 고향 이야기를 했다. 처음 듣는 이야기였다.`), 'bond', mo);
    if (rich) P.wealth -= 30; c.hurtY = null; c.bond += 6; know(P, c); return;
  }
  // 같은 사람이 같은 부탁을 글자째 되풀이하지 않는다. 세 가지를 다 꺼냈으면 더 부탁하지 않고 모닥불 이야기로 간다(원장 L-A442)
  const ASKS = ['늙은 어머니가 혼자 계시네', '돌봐야 할 어린 동생이 있어', '내가 갚아야 할 빚이 하나 남아 있어'], askLeft = ASKS.filter(t => !(c.askUsed || []).includes(t));
  const askOk = P.year - (c.askY ?? -99) >= 4 && askLeft.length > 0;
  if (r < 0.5 || (r < 0.75 && !askOk)) { // 모닥불 이야기: 그 사람의 지난날이 드러난다
    know(P, c);
    const tell = c.secret && !c.secret.shown && c.bond >= 75 && P.R() < 0.5;
    if (tell) c.secret.shown = true;
    const nightPlace=pk(P,['들판에 불을 피우고','비 내리는 사당 처마 밑에서','객잔 뒷마당 우물가에서']);
    say(P, lay(`${nightPlace} ${J(c.name, '과와')} 늦도록 이야기했다.`,
      tell ? `${J(c.name, '이가')} 한참 불만 보다가 입을 열었다. "아무한테도 안 한 이야기야. ${c.secret.t}"` : c.backstory ? `${J(c.name, '이가')} 제 지난날을 꺼냈다. ${c.backstory}.` : (c.fireN || 0) === 0 ? `${J(c.name, '이가')} 어릴 적 이야기를 했다. 처음 듣는 이야기였다.` : pk(P, [`${J(c.name, '과와')} 지나온 길에서 만난 사람들 이야기를 주고받았다. 웃다가 한 사람 이름에서 둘 다 말이 없어졌다.`, `${J(c.name, '이가')} 늙으면 어디서 살고 싶은지 물었다. 대답을 못 했다.`, `${nightPlace.includes('비 내리는')?'처마 끝에서 떨어지는 빗소리가 늦도록 이어졌다.':'별이 많은 밤이었다.'} ${J(c.name, '이가')} 먼저 잠들었고, 나는 불이 꺼지지 않게 나뭇가지를 넣었다.`]),
      !tell && c.secret && !c.secret.shown && c.bond >= 60 && '말하다 말고 입을 다물었다. 아직 꺼내지 못한 무언가가 있는 얼굴이었다.',
      rel === '제자' && '"사부는 왜 칼을 잡으셨습니까?" 그 물음에 한참 불만 보았다.',
      isLove(rel) && '불빛에 비친 옆얼굴을 오래 보다 들켜서 둘이 같이 웃었다.',
      P.align <= -30 && `"자네 손에 너무 쉽게 피가 묻는 것 같아." ${J(c.name, '이가')} 조심스레 말했다.`,
      P.align >= 40 && '"자네 같은 사람이 있어서 강호가 아직 살 만한 거지." 쑥스러운 말을 불쑥 했다.'), 'bond', mo);
    c.fireN = (c.fireN || 0) + 1; c.bond += tell ? 8 : 4; return;
  }
  if (r < 0.75) { // 동행의 부탁: 그 사람 자신의 일(같은 사람의 부탁은 몇 해에 한 번)
    c.askY = P.year;
    const home = c.home && c.home !== P.place ? atText({ place: c.home }) : '고향', why = pk(P, askLeft); (c.askUsed || (c.askUsed = [])).push(why);
    const text = lay(`${J(c.name, '이가')} 망설이다 입을 열었다. "${home}에 ${why}. 요즘 산적들이 그 길목을 막고 있다는데…"`, c.bond >= 80 && '부탁한다는 말은 끝내 하지 않았다. 그래서 더 알 수 있었다.');
    const ch = P.auto ? (P.R() < 0.7 ? 0 : 1) : yield { ask: '동행의 부탁', month: mo, who: c, text, options: [['함께 가서 길을 뚫는다', '산적과 싸운다', 'fore'], ['지금은 어렵다', '정이 식는다', 'fore']] };
    say(P, text, 'bond', mo);
    if (ch === 1) { c.bond -= 8; say(P, `${J(c.name, '은는')} "그래, 자네 사정도 있지" 하고 웃었다. 그 밤 혼자 떠났다가 보름 뒤 지친 얼굴로 돌아왔다.`, 'muted', mo); return; }
    const n = makeNpc(P, '길목을 막은 산적 두목', [-1, 1]);
    const x = yield* fightAsk(P, n, '동행의 부탁', {});
    if (!P.alive) return;
    if (x.win) { c.bond += 15; addFame(P, 60); P.align = Math.min(100, P.align + 4); say(P, lay('길이 뚫렸다.', `${home}에 닿자 ${J(c.name, '이가')} 먼저 달려 들어갔다.`, '그날 저녁 그 집 밥상에 나도 앉았다. 주인 노인이 내 그릇에만 고기를 얹었다.', `"이 은혜는…" ${J(c.name, '이가')} 말을 잇지 못했다. "갚을 생각 마. 우리 사이에."`), 'ok', mo); }
    else if (!x.retreat) { c.bond += 5; say(P, `길을 뚫지 못했다. ${J(c.name, '이가')} 다친 내 팔을 싸매 주며 말했다. "됐네. 자네가 나서 준 것만으로 됐어."`, 'ng', mo); }
    return;
  }
  // 갈림길: 오래 함께한 동행도 제 길이 있다
  if (c.bond < 60 || (c.age || 30) >= 55 || P.R() < 0.3) {
    P.comp = null;
    say(P, lay(`${J(c.name, '이가')} 갈림길에서 걸음을 멈췄다.`, (c.age || 30) >= 55 ? '"이제 무릎이 말을 안 듣네. 나는 여기서 쉬겠네."' : rel === '제자' ? '"이제 제 길을 가 보겠습니다. 배운 걸로 부끄럽지 않게 살겠습니다."' : isLove(rel) ? '"집에서 기다릴게. 이번엔 꼭 돌아와."' : '"여기서부터는 내 길일세."',
      c.bond >= 70 && '술 한 병을 나눠 마시고 각자의 길로 돌아섰다. 돌아보지 않기로 했지만 둘 다 한 번씩 돌아보았다.'), 'bond', mo);
    c.bond += 3; return;
  }
  say(P, `${J(c.name, '과와')} 함께 길을 걸었다. 한참을 아무 말 없이 걸었는데 어색하지 않았다.`, 'bond', mo); c.bond += 2;
}

// ---------- 세력을 이끈다(2026-12-02) ----------
// 우두머리의 결정 하나가 사람들의 삶을 바꾼다. 세력의 크기, 내 성향, 곳간 사정에 따라 장면이 겹친다
function lieutenants(P) {
  const { makeNpc, meet } = I(), f = P.force;
  const l = P.bonds.filter(b => b.alive && !b.captive && b.lt && b.rels.includes('수하'));
  while (l.length < 2) { const n = makeNpc(P, l.length ? (f.kind === '문파' ? '대사형' : '부두목') : (f.kind === '문파' ? '총관' : '책사'), [-2, 0]); n.lt = true; n.bond = 30 + Math.floor(P.R() * 30); meet(P, n, '수하'); l.push(n); }
  return l;
}
function* forceSlot(P, mo) {
  const { say, J, pk, check, money, addFame, atText, makeNpc, fightAsk } = I();
  const f = P.force; if (!f) return;
  const [a, b] = lieutenants(P), big = f.men >= 100, good = P.align >= 20, bad = P.align <= -20, r0 = P.R();
  // 같은 갈래(수하 다툼·흉년·경조사·이웃의 시험)는 여덟 해 안에 되풀이하지 않는다(2026-12-09 143세 생: 흉년의 곳간이 83세·86세에 같은 글로)
  const MID = [0.15, 0.42, 0.65, 0.88], kOf = x => x < 0.3 ? 0 : x < 0.55 ? 1 : x < 0.75 ? 2 : 3, fy = P.flags.fsY = P.flags.fsY || {};
  let k = kOf(r0); if (fy[k] > P.year - 8) { const free = [0, 1, 2, 3].filter(x => !(fy[x] > P.year - 8)); if (!free.length) return; k = free[Math.floor(P.R() * free.length)]; }
  fy[k] = P.year; const r = kOf(r0) === k ? r0 : MID[k];
  if (r < 0.3) { // 두 수하의 다툼(한 쟁점을 두고 맞선다)
    const q = Math.floor(P.R() * 3);
    const text = lay(a.role === b.role ? `${f.name}의 ${a.role} 둘, ${J(a.name, '과와')} ${J(b.name, '이가')} 대청에서 언성을 높였다.` : `${f.name}의 ${J(a.role, '과와')} ${J(b.role, '이가')} 대청에서 언성을 높였다.`,
      `${a.name}: "${['우리 몫을 줄여서 이웃 패거리 배를 불리자는 말이오?', '지금 칼을 들면 다 죽소!', '저 사람이 장부를 만진 뒤로 은자가 샌다고!'][q]}"`,
      `${b.name}: "${['몫을 나눠야 싸움이 안 나오. 그게 세력을 지키는 길이오.', '지금 칼을 들지 않으면 영영 못 드오!', '증거를 대 보시오, 증거를!'][q]}"`,
      big && '대청 밖에서 수하들이 숨을 죽였다. 오늘 누구 편을 드느냐가 내일의 세력을 가른다.');
    const ch = P.auto ? Math.floor(P.R() * 3) : yield { ask: '수하들의 다툼', month: mo, who: a, text, options: [[`${a.name}의 손을 들어 준다`, '', 'fore'], [`${b.name}의 손을 들어 준다`, '', 'fore'], ['둘 다 꾸짖고 술상을 차린다', '풍모', 'fore']] };
    say(P, text, 'act', mo);
    if (ch === 2) { const ok = check(P, '풍모', 50 + (big ? 10 : 0)).ok; say(P, ok ? '"오늘 밤 이 술을 다 비우기 전엔 아무도 못 나간다." 새벽녘 두 사람이 어깨를 겯고 노래를 불렀다. 다툼은 술과 함께 넘어갔다.' : '술상은 엎어졌다. 둘 다 내가 제 편을 들지 않았다며 등을 돌렸다.', ok ? 'ok' : 'ng', mo); a.bond += ok ? 5 : -8; b.bond += ok ? 5 : -8; return; }
    const win = ch === 0 ? a : b, lose = ch === 0 ? b : a; win.bond += 10; lose.bond -= 15;
    say(P, lay(`${J(win.name, '이가')} 고개를 숙였다.`, `${J(lose.name, '은는')} 아무 말 없이 대청을 나갔다.`, lose.bond < 20 && `그날 밤 ${lose.name}의 방에 늦도록 불이 켜져 있었다. 드나드는 사람이 여럿이었다.`), 'muted', mo);
    if (lose.bond < 10) { const gone = Math.max(2, Math.round(f.men * 0.08)); f.men = Math.max(1, f.men - gone); lose.rels = lose.rels.filter(x => x !== '수하').concat('원수'); lose.lt = false; say(P, `보름 뒤 ${J(lose.name, '이가')} ${gone >= 10 ? '제 사람 여럿' : '가까운 수하 몇'}을 데리고 떠났다. 떠나며 남긴 말은 하나였다. "두고 봅시다."`, 'ng', mo); }
    return;
  }
  if (r < 0.55) { // 흉년: 곳간을 열 것인가
    const need = Math.max(30, Math.round(f.men * 1.5)), full = P.wealth >= need;
    const text = lay(`${atText({ place: f.home || P.place })}에 흉년이 들었다.`, `${f.name}의 문 앞에 굶주린 사람들이 모여들었다.`, full ? `곳간을 열면 ${money(need)}이 든다.` : '곳간도 넉넉하지 않다.',
      bad && `${J(b.name, '이가')} 귓속말을 했다. "이참에 땅을 헐값에 사 두면…"`, good && `${J(a.name, '이가')} 나를 보았다. 무엇을 할지 이미 아는 얼굴이었다.`);
    const ch = P.auto ? (P.R() < 0.5 ? 0 : 1) : yield { ask: '고을의 흉년', month: mo, text, options: [['곳간을 연다', full ? money(need) : '모자라 다 먹이지는 못한다', 'fore'], ['우리 사람만 챙긴다', '', 'fore']].concat(bad ? [['땅을 헐값에 사들인다', '돈이 되지만 원성이 쌓인다', 'fore']] : []).concat([['고을 부호들을 찾아가 함께 곳간을 열자고 한다', '설득이 먹히면 반값으로 고을을 먹인다', 'fore'], ['굶는 이들에게 둑 쌓는 일을 주고 품삯으로 먹인다', `${money(Math.round(need * 0.6))}. 고을 일도 된다`, 'fore']]).slice(0, 4) };
    say(P, text, 'act', mo);
    if (ch === 0) { const pay = Math.min(P.wealth, need); P.wealth -= pay; addFame(P, Math.round(pay * 4)); P.align = Math.min(100, P.align + 6); f.men += Math.round(f.men * 0.05) + 2; say(P, lay('곳간을 열었다. 죽 끓이는 줄은 사흘 밤낮 이어졌다.', pay < need && '모두를 먹이지는 못했다. 끝줄에 선 노인에게 내 몫의 죽을 건넸다.', '한 아낙이 아이를 안고 와 이마를 땅에 댔다. "이 은혜는 이 아이가 갚을 겁니다."', '이듬해 봄, 그 고을 젊은이들이 제 발로 찾아와 이름을 올렸다.'), 'ok', mo); }
    else if (ch >= 2 && !(bad && ch === 2)) { /* 2026-12-09 선택지 세분화 */
      if (ch === (bad ? 3 : 2)) { const r = I().check(P, '성품', 50, I().stageOf(P.fame) * 4); if (r.ok) { const pay = Math.min(P.wealth, Math.round(need / 2)); P.wealth -= pay; addFame(P, Math.round(need * 4)); P.align = Math.min(100, P.align + 5); say(P, '부호 셋을 차례로 찾아갔다. 마지막 집 주인이 한숨을 쉬더니 곳간 열쇠를 내놓았다. "그쪽이 먼저 연다면야." 고을의 솥 다섯이 한꺼번에 걸렸다.', 'ok', mo); } else { say(P, '부호들은 차만 내오고 곳간 이야기는 못 들은 척했다. 결국 혼자 곳간을 열었다.', 'muted', mo); const pay = Math.min(P.wealth, need); P.wealth -= pay; addFame(P, Math.round(pay * 3)); P.align = Math.min(100, P.align + 4); } }
      else { const pay = Math.min(P.wealth, Math.round(need * 0.6)); P.wealth -= pay; addFame(P, Math.round(pay * 3)); P.align = Math.min(100, P.align + 3); f.men += 2; say(P, '굶는 이들에게 삽을 쥐여 주고 무너진 둑을 다시 쌓게 했다. 품삯은 죽과 보리였다. 가을 장마에 그 둑이 고을을 지켰다.', 'ok', mo); }
    }
    else if (ch === 2) { P.wealth += need * 2; P.align = Math.max(-100, P.align - 8); addFame(P, 200, 'infamy'); say(P, '땅문서가 쌓였다. 장부의 숫자는 늘었는데 장터를 지날 때 사람들의 눈이 달라졌다.', 'ng', mo); }
    else { a.bond -= 5; say(P, `문을 닫았다. 담 너머로 아이 우는 소리가 며칠 들리다 그쳤다. ${J(a.name, '은는')} 그 뒤로 한동안 말이 없었다.`, 'muted', mo); }
    return;
  }
  if (r < 0.75) { // 수하의 경조사
    const n = P.R() < 0.5 ? a : b, wed = P.R() < 0.5;
    say(P, lay(wed ? `${J(n.name, '이가')} 혼례를 올렸다.` : `${n.name}의 노모가 세상을 떠났다.`, wed ? '우두머리가 오느냐 마느냐로 수하들 사이에 내기가 붙었다고 했다.' : '빈소는 작은 초가였다.', '나는 직접 찾아갔다.',
      wed ? `상석에 앉자 ${J(n.name, '이가')} 술잔을 들고 무릎을 꿇었다. "평생 모시겠습니다."` : `상주 자리의 ${J(n.name, '이가')} 나를 보자 이를 악물고 울음을 삼켰다. 그날 밤 그 곁에서 향을 지켰다.`), 'bond', mo);
    n.bond += 12; return;
  }
  // 바깥의 손: 이웃 세력이 시험해 온다
  const foe = makeNpc(P, pk(P, ['이웃 고을 흑도 두목', '세를 넓히려는 신흥 문파의 당주', '통행세를 요구하는 수채의 채주']), [-1, 1]);
  const text = lay(`${foe.role} ${J(foe.name, '이가')} 사람을 보내왔다. "${pk(P, ['이 고을 장터 몫의 절반을 내놓으시오.', '우리 사람 셋을 다치게 한 놈을 내놓으시오.', '이 길목은 원래 우리 것이었소.'])}"`, big ? '뒤에 선 무리만 쉰은 되어 보였다.' : '사자의 눈길이 우리 수하들의 머릿수를 세고 있었다.', `${J(a.name, '이가')} 칼자루를 쥐었다.`);
  const ch = P.auto ? (P.R() < 0.6 ? 0 : 1) : yield { ask: '바깥의 손', month: mo, who: foe, text, options: [['우두머리끼리 결판을 낸다', '이기면 세력이 늘고, 지면 잃는다', 'fore'], ['몫을 나눠 주고 화평한다', '돈이 나가고 수하들 기가 꺾인다', 'fore']] };
  say(P, text, 'act', mo);
  if (ch === 1) { const pay = Math.min(P.wealth, 50); P.wealth -= pay; a.bond -= 6; say(P, `${money(pay)}을 내주고 돌려보냈다. 그날 저녁 술자리가 유난히 조용했다.`, 'muted', mo); return; }
  const x = yield* fightAsk(P, foe, '우두머리의 결판', {}); if (!P.alive) return;
  if (x.win) { const g = Math.max(3, Math.round(f.men * 0.1)); f.men += g; addFame(P, 300); a.bond += 6; b.bond += 6; say(P, `${J(foe.name, '이가')} 무릎을 꿇었다. 그를 따르던 ${g >= 10 ? '무리가 통째로' : '졸개 몇이'} 그날로 ${f.name}의 깃발 아래 섰다. 수하들이 내 이름을 연호했다.`, 'ok', mo); }
  else if (!x.retreat) { const l = Math.max(2, Math.round(f.men * 0.08)); f.men = Math.max(1, f.men - l); say(P, `졌다. 장터 몫을 내주었고 ${l >= 10 ? '수하 여럿이' : '수하 몇이'} 떠났다. ${J(a.name, '이가')} 피 묻은 내 팔을 싸매며 말했다. "다음엔 이깁니다. 우리가 있잖습니까."`, 'ng', mo); }
}

// ---------- 고수의 인연: 절맥·지체·깨진 단전·은거기인(2026-12-02) ----------
// docs/서사-작법.md 3장. 높은 고수는 그냥 오지 않는다: 남다른 몸을 알아보거나, 죽어 가는 노인을 살리거나, 절벽·동굴에서 만난다.
// 절맥은 진단 → 길 찾기 → 낫거나 죽는 줄기, 깨진 단전은 신의·영약·외공의 세 길, 기연 스승은 가르침 끝에 공력을 넘겨줄 수 있다.
const VEIN = { 단음절맥: 1, 삼음절맥: 2, 구음절맥: 3, 구양절맥: 3, 음양절맥: 3 };
function veinOf(P) { const t = P.traits.find(t => VEIN[t.n]); return t ? { n: t.n, sev: VEIN[t.n], yang: t.n === '구양절맥', both: t.n === '음양절맥' } : null; }
const RARE_TIER = { 천품: 6, 극품: 4 };
function rareBody(P) { return P.traits.filter(t => ['지체', '맥', '골'].includes(t.c) && RARE_TIER[t.tier] && !/절맥|사맥|기형/.test(t.n)).sort((a, b) => RARE_TIER[b.tier] - RARE_TIER[a.tier])[0] || null; }
const gift = P => (P.apt.근골 + P.apt.오성) / 2;
function hiNpc(P, role, lo, hi) { return I().makeNpc(P, role, [lo - P.realm, hi - P.realm], { band: [lo, hi], keep: true }); }
function parentsOf(P) { return P.bonds.filter(b => b.alive && !b.apart && (b.rels.includes('아버지') || b.rels.includes('어머니'))); }
const clanKid = P => P.member && P.member.kind !== '객경' && P.member.kind !== '고용' && P.age < 18;
function fixDeath(P) { const { fxAll } = I(); P.deathWin = fxAll(P, 'death')[0] || null; }

// 절맥이 풀리면 막혀 있던 기운이 내력이 된다(전화위복). 절맥이 무거울수록 크게 쏟아진다
function cureVein(P, v, how, mo) {
  const { say, loseTrait } = I();
  loseTrait(P, v.n, false); fixDeath(P); P.flags.veinCured = P.year;
  const gain = v.sev * 8; P.capa = Math.max(P.capa || 0, (P.capa || 0) + gain); P.qi = Math.min(P.capa, (P.qi || 0) + gain);
  say(P, lay(how,
    v.both ? '몸 안에서 서로 물어뜯던 찬 기운과 뜨거운 기운이 처음으로 한 길로 흘렀다.' : v.yang ? '들끓던 열이 길을 찾아 단전으로 가라앉았다.' : '얼음장 같던 손끝에 피가 돌았다.',
    v.sev >= 2 && '막혀 있던 맥에 고여 있던 기운이 한꺼번에 단전으로 쏟아졌다. 몇 해를 앉아 쌓아야 할 내력이 하룻밤에 들어찼다.',
    v.sev >= 3 && '사람들이 스물을 넘기지 못한다던 몸이었다. 그 몸이 이제 남들이 부러워하는 그릇이 되었다.'), 'big', mo);
  P.events.push(`${P.age}세에 ${I().J(v.n, '이가')} 풀렸다`);
}
function mendDan(P, how, mo) {
  const { say, loseTrait } = I();
  P.flags.crippled = false; if(LIFE.FOUNDATION){const f=LIFE.FOUNDATION.state(P);f.formed=true;f.restoredYear=P.year;} for (const k of ['단전 파괴', '폐공']) loseTrait(P, k); P.qi = 0; P.pqi = 0;
  say(P, lay(how, '아랫배에 콩알만 한 온기가 다시 고였다. 쌓아 온 것은 다 사라졌지만, 이제 다시 쌓을 수 있다.'), 'big', mo);
  P.events.push(`${P.age}세에 깨진 단전이 다시 붙었다`);
}

// 1) 절맥: 진단, 그리고 해마다 길을 찾는다
function* veinSlot(P, mo) {
  const { say, J, pk, check, money, makeNpc, relPeople, hasTrait } = I();
  const v = veinOf(P); if (!v) return;
  const par = parentsOf(P), dad = par.find(b => b.rels.includes('아버지')), mom = par.find(b => b.rels.includes('어머니'));
  const rich = P.wealth >= 300 || (P.origin && P.origin.wealth >= 3), poor = P.wealth < 30;
  if (!P.flags.veinDx) {
    P.flags.veinDx = P.year; P.flags.veinY = P.year;
    const doc = makeNpc(P, '마을 의원', [0, 0]);
    say(P, lay(v.both ? '몸 한쪽은 얼음장이고 한쪽은 불덩이였다.' : v.yang ? '한겨울에도 열이 내리지 않았다. 이불을 걷어차고 헛소리를 했다.' : '한여름에도 손발이 얼음장 같았다. 입술이 늘 푸르스름했다.',
      `의원 ${J(doc.name, '이가')} 손목을 짚더니 한참 말이 없었다.`,
      v.sev === 1 ? '"맥 하나가 막혔습니다. 약을 꾸준히 달여 먹이면 크면서 풀립니다."' : v.sev === 2 ? '"맥 셋이 막혔습니다. 반대 기운을 품은 영약 한 뿌리면 낫습니다만… 그 값이 집 한 채입니다."' : `"${v.n}입니다. 의술로는 손을 쓸 수 없습니다." 의원이 목소리를 낮췄다. "스물을 넘기기 어렵습니다."`,
      clanKid(P) ? '그날 밤 가주가 장로들을 불러 모았다. 사랑채의 불이 새벽까지 꺼지지 않았다.' : rich && dad ? `${J(dad.name, '이가')} 그날로 전장에 맡긴 문서를 꺼내 왔다. "얼마가 들든 상관없소."` : poor && mom ? `${J(mom.name, '이가')} 머리에서 비녀를 빼 의원 손에 쥐여 주었다. 하나뿐인 은비녀였다.` : par.length ? '부모는 서로 얼굴만 보았다. 그날 밤 부엌에서 낮은 울음소리가 들렸다.' : '나를 붙들고 울어 줄 사람은 없었다. 의원이 혀를 차며 약 한 첩을 그냥 두고 갔다.',
      (hasTrait(P, '천재') || LIFE.aptAt(P.apt.오성, '열에하나')) && '"이런 아이들이 꼭 총명하지요." 의원이 덧붙였다. 나는 그 말을 오래 기억했다.'), 'ng', mo);
    return;
  }
  P.flags.veinY = P.year;
  if (v.sev === 1) { // 약으로 다스린다
    const cost = 10; if (P.wealth >= cost) P.wealth -= cost;
    P.flags.veinHerb = (P.flags.veinHerb || 0) + 1;
    if (P.flags.veinHerb >= 3 || P.age >= 15) { cureVein(P, v, lay(`쓴 탕약을 몇 해째 마셨다.`, mom ? `${J(mom.name, '이가')} 새벽마다 약탕기를 지켰다.` : '약탕기 앞을 지킨 것은 나 혼자였다.', '어느 아침 일어나 보니 손끝이 따뜻했다.'), mo); return; }
    say(P, lay('올해도 쓴 탕약을 마셨다.', mom && `${J(mom.name, '이가')} 약 사발을 내밀며 꿀 한 숟가락을 몰래 타 주었다.`), 'muted', mo); return;
  }
  // 절맥을 고칠 길: 높은 고수의 추궁과혈 > 신의 > 반대 기운의 영물
  const master = P.bonds.filter(b => b.alive && !b.captive && (b.realm || 0) >= 5 && b.bond >= 50).sort((a, b) => b.realm - a.realm)[0];
  if (master) {
    say(P, lay(`${J(master.name, '이가')} 내 맥을 짚어 보고 한숨을 쉬었다. "왜 진작 말하지 않았느냐."`, '그 밤 문을 걸어 잠그고 등 뒤에 앉았다.', '막힌 혈을 남의 내력으로 밀어 뚫는 일이었다. 시뻘겋게 달군 쇠꼬챙이로 온몸을 쑤시는 것 같았다.', v.sev >= 3 && `새벽녘 ${master.name}의 얼굴이 잿빛이었다. 반 갑자의 공력을 쏟았다고 했다.`), 'act', mo);
    master.bond += 15; cureVein(P, v, '열흘을 앓고 일어났다.', mo); return;
  }
  const fee = v.sev * 120, seek = P.age >= 14 ? '내가' : dad ? `${J(dad.name, '이가')}` : mom ? `${J(mom.name, '이가')}` : null;
  const yangLine = v.yang ? '극음의 빙정' : '극양의 화리 내단';
  const text = lay(`${pk(P, ['객잔 손님들', '약재상', '떠돌이 의원'])}에게서 소문을 들었다.`, `${pk(P, ['귀수신의', '만리의선', '백수의선'])}라 불리는 의원이 ${pk(P, ['사천의 깊은 골짜기', '동정호 남쪽 섬', '장백산 아래'])}에 숨어 산다고. 그리고 ${I().J(yangLine, '이가')} 어느 산에서 났다는 말도.`,
    P.deathWin && P.age >= P.deathWin[0] - 3 && '요즘 숨이 부쩍 짧아졌다. 시간이 많지 않았다.');
  if (!seek) { say(P, text, 'rumor', mo); return; }
  // 재능이 하늘에 닿았으면 체질에 맞는 심법을 스스로 지을 수 있다. 같은 결의 기운을 다루는 문파 최고수에게 배우는 길도 있다
  const { facDef, giveArt, meet, hurtMe } = I();
  const genius = P.age >= 13 && (gift(P) >= 85 || hasTrait(P, '창안의 재능') || hasTrait(P, '천재'));
  const kin = facDef(v.both ? 'wudang' : v.yang ? 'taiyanggong' : 'bingung');
  const opts = [['신의를 찾아간다', `${money(fee)}. 신의가 받아 줄지는 모른다`, 'fore'], [`${I().J(yangLine, '을를')} 구하러 간다`, '산에서 다른 무리와 다툴 수 있다', 'fore'], ['올해는 그대로 버틴다', '', 'fore']] // 「그대로」: 덧붙은 수가 끝나면 이 길로 조용히 닫힌다(4차 검수: 마지막 길이 고치러 가는 길이면 덧붙은 수 뒤에 몰래 치료 시도가 돌았다)
    .concat(genius ? [['체질에 맞는 심법을 스스로 짓는다', '이해가 깊어야 한다. 잘못 돌리면 기혈이 뒤집힌다', 'fore']] : [])
    .concat(kin && P.age >= 12 ? [[`${kin.n}의 최고수를 찾아간다`, v.both ? '음양을 함께 다루는 곳이다' : v.yang ? '극양의 기운을 다루는 곳이다' : '극음의 기운을 다루는 곳이다', 'fore']] : []);
  let ch = P.auto ? (genius ? 3 : P.wealth >= fee ? 0 : 1) : yield { ask: '절맥을 고칠 길', month: mo, text, options: opts };
  say(P, text, 'rumor', mo);
  const pick = opts[ch][0];
  if (pick === '체질에 맞는 심법을 스스로 짓는다') {
    const r = check(P, '이해', 70, LIFE.aptMod(P.apt.오성, 2) + (hasTrait(P, '창안의 재능') ? 15 : 0));
    if (!r.ok) { say(P, lay('막힌 맥을 피해 도는 길을 그려 보았다. 셋째 날 밤 기운이 그린 길을 벗어났다.', '피를 한 사발 토하고 쓰러졌다. 그래도 그린 종이는 버리지 않았다.'), 'ng', mo); hurtMe(P, 2, { kind: '내상', why: '스스로 지은 운기로를 잘못 돌려' }); return; }
    giveArt(P, '상승', null, '체질에 맞춰 스스로 지었다');
    cureVein(P, v, lay('남들의 심법은 막힌 맥 앞에서 다 멈췄다. 그래서 막힌 맥을 길로 삼는 심법을 그렸다.', '여섯 달 동안 종이 백 장을 버렸다. 백한 장째에 기운이 처음으로 끝까지 돌았다.', v.yang ? '넘치던 열이 그대로 무공이 되었다.' : '얼어붙던 기운이 그대로 무공이 되었다.'), mo);
    return;
  }
  if (kin && pick === `${kin.n}의 최고수를 찾아간다`) {
    const top = hiNpc(P, `${kin.n}의 ${v.both ? '태상장로' : '궁주'}`, 6, 6); top.org = kin.n; top.fid = kin.id;
    const r = check(P, '자질:근골', 55, LIFE.aptMod(P.apt.오성, 4) + (v.sev >= 3 ? 10 : 0));
    if (!r.ok) { say(P, lay(`${kin.n}의 문 앞에서 열흘을 기다렸다.`, `만나 준 것은 집사 한 사람이었다. "${v.both ? '태상장로' : '궁주'}께서는 외인을 보지 않으십니다."`), 'ng', mo); return; }
    meet(P, top, '은인'); top.bond = 40;
    say(P, lay(`${kin.n}의 ${J(top.role.split(' ').pop(), '이가')} 나를 직접 불렀다.`, `"${v.n}이라. 우리 쪽에서는 그걸 병이라 부르지 않는다. 다룰 줄 모르는 그릇이라 부르지."`, P.member && P.member.fid !== kin.id ? '"남의 문하라도 상관없다. 그 몸이 썩는 꼴은 못 보겠구나."' : ''), 'big', mo);
    giveArt(P, '상승', top, `${kin.n}의 심법을 전해 받았다`);
    cureVein(P, v, '석 달 동안 그 문파의 심법으로 막힌 맥에 고인 기운을 하나씩 풀었다.', mo);
    return;
  }
  ch = pick === '신의를 찾아간다' ? 0 : pick === '올해는 그대로 버틴다' ? 2 : 1;
  if (ch === 2) { say(P, lay('올해도 버텼다.', P.deathWin && P.age >= P.deathWin[0] && '밤마다 가슴이 얼어붙는 꿈을 꾸었다.'), 'muted', mo); return; }
  if (ch === 0) {
    if (P.wealth < fee) { say(P, `${money(fee)}을 마련하지 못했다. 신의의 골짜기 입구에서 발길을 돌렸다.`, 'ng', mo); return; }
    const good = P.align >= 30, r = check(P, '자질:기연', 55, good ? 15 : 0);
    if (!r.ok) { P.wealth -= Math.round(fee / 3); say(P, `골짜기를 찾았을 때 신의는 이미 떠난 뒤였다. 빈 초가에 마른 약초 냄새만 남아 있었다.`, 'ng', mo); return; }
    P.wealth -= good ? 0 : fee;
    cureVein(P, v, lay(`신의는 깡마른 노인이었다. 내 손목을 짚고 코웃음을 쳤다. "이걸 못 고친다고들 하더냐."`, good && '"협객에게서는 돈을 받지 않는다. 네 소문은 들었다." 내민 전낭을 도로 밀어 놓았다.', '침 아흔아홉 대가 온몸에 꽂혔다. 사흘을 정신을 잃었다 깨기를 거듭했다.'), mo); return;
  }
  const n = makeNpc(P, `${I().J(yangLine, '을를')} 노리는 무리의 우두머리`, [0, 1]);
  say(P, `${seek === '내가' ? '' : seek + ' 나를 대신해 '}산에 올랐다. 먼저 와 있는 무리가 있었다.`, 'act', mo);
  if (seek !== '내가') { const by = dad || mom; const ok = check(P, '자질:기연', 60).ok; if (ok) { cureVein(P, v, `${J(by.name, '이가')} 피투성이가 되어 돌아왔다. 품에서 꺼낸 것은 아직 온기가 남은 내단이었다. "먹어라. 어서."`, mo); by.bond += 15; } else { say(P, `${J(by.name, '이가')} 빈손으로 돌아왔다. 팔에 붕대를 감고 있었다. "다음엔… 다음엔 꼭."`, 'ng', mo); by.hurtY = P.year; } return; }
  const x = yield* I().fightAsk(P, n, '영물의 내단', {}); if (!P.alive) return;
  if (x.win) cureVein(P, v, '피 묻은 손으로 내단을 삼켰다. 목구멍이 타들어 갔다.', mo);
  else say(P, '빈손으로 산을 내려왔다. 그해 겨울은 유난히 추웠다.', 'ng', mo);
}

// 2) 지체를 알아보는 눈: 높은 사람만 알아본다(알아보는 사람의 경지가 몸의 품보다 높아야 한다)
function* seenSlot(P, mo) {
  const { say, J, pk, meet, relHook, giveArt, money } = I();
  const t = rareBody(P), v = veinOf(P); if (!t && !(v && v.sev >= 2)) return;
  P.flags.seenBy = -1;
  const need = t ? RARE_TIER[t.tier] : 5;
  const n = hiNpc(P, pk(P, ['지나던 노도사', '삿갓 쓴 검객', '탁발하던 노승', '이름난 문파의 장로']), need, Math.min(7, need + 1));
  const look = !t ? '"막힌 맥 속에 고인 기운이 바다만 하구나. 풀기만 하면…"' : /양|화행/.test(t.n) ? '"한겨울인데 손바닥이 화로 같구나."' : /음|수행/.test(t.n) ? '"숨결에 서리가 맺히는구나."' : /독/.test(t.n) ? '"독충이 너를 피해 가는구나. 이런 몸이 아직 있었나."' : /검골/.test(t.n) ? '"목검 쥔 손목 각도가 가르친 적 없는 각도다."' : /천무/.test(t.n) ? '노인의 손이 떨렸다. "하늘이 내린 몸이다. 살아서 다시 볼 줄은 몰랐다."' : `"${t.n}… 책에서만 보던 몸이다."`;
  const ask = clanKid(P) || P.age < 12;
  const par = parentsOf(P), head = par.sort((a, b) => (b.realm || 0) - (a.realm || 0))[0];
  const text = lay(`${J(n.role, '이가')} 길을 가다 멈춰 서서 내 손목을 잡았다. 한참을 놓지 않았다.`, look,
    ask && head ? `그 길로 ${J(head.name, '을를')} 찾아가 무릎을 맞대고 앉았다. "이 아이를 내게 맡기시오."` : '"나를 따라오겠느냐."',
    clanKid(P) && '세가의 핏줄을 밖으로 내보내는 일은 없었다. 그래도 어른들이 쉽게 고개를 젓지 못했다. 손님의 경지가 가주보다 높았다.');
  const ch = P.auto ? (P.R() < 0.6 ? 0 : 1) : yield { ask: '알아본 사람', month: mo, who: n, text, options: [[ask ? '어른들께 가겠다고 한다' : '따라간다', '높은 사람에게 배운다', 'fore'], ['남는다', '언젠가 다시 만날지 모른다', 'fore']] };
  say(P, text, 'big', mo);
  if (ch === 1) { meet(P, n, '아는 사람'); n.bond = 25; P.flags.seenBy = n.id; say(P, lay(`${J(n.name, '은는')} 아쉬운 얼굴로 패 하나를 내 손에 쥐여 주었다.`, '"마음이 바뀌면 이걸 들고 찾아오너라."'), 'muted', mo); return; }
  meet(P, n, '스승'); relHook(P, n, '스승'); n.bond = 45; P.flags.seenBy = n.id;
  say(P, lay(clanKid(P) ? '가주는 해마다 몇 달씩만 보낸다는 조건으로 허락했다.' : `${J(n.name, '을를')} 따라 길을 나섰다.`, gift(P) >= 85 && `첫날 보여 준 걸음을 이튿날 그대로 밟자 ${J(n.name, '이가')} 웃음을 터뜨렸다. "십 년을 기다린 보람이 있구나."`), 'ok', mo);
  giveArt(P, gift(P) >= 85 && P.R() < 0.3 ? '절세' : '상승', n, `${n.name}에게서 배웠다`);
  if (v && v.sev >= 2) cureVein(P, v, `${J(n.name, '이가')} 내 등 뒤에 앉아 막힌 맥을 하나씩 밀어 뚫었다. "이걸 풀어야 네 몸이 제 값을 한다."`, mo);
}

// 아이의 몸 먼저: 열 살 전에는 초식보다 다리와 숨이다(2026-12-04 사용자: 일반인 기준으로 그냥 운동한다 정도는 괜찮다)
const KID_BODY = ['근력', '체력', '강골', '유연', '지속'];
function kidBody(P, rate) { for (const s of KID_BODY) I().grow(P, s, rate); }
D.kidBody = kidBody;
// 무인 부모가 있는 집: 여섯 살에 묻고, 일곱~아홉 살은 새벽 단련, 열 살에 집안 무공
function* kinDrill(P, mo) {
  const { say, J, pk, giveArt, check } = I();
  const par = parentsOf(P).filter(b => (b.realm || 0) >= 1).sort((a, b) => (b.realm || 0) - (a.realm || 0));
  if (P.age === 6) {
    const head = par[0]; if (!head) { P.flags.kinDrill = -1; return; }
    const side = head.rels.includes('아버지') ? '아버지' : '어머니';
    const text = lay(`새벽 마당에서 ${side}가 혼자 수련하는 것을 문틈으로 훔쳐보다 들켰다.`, `${J(side, '은는')} 나를 불러 세우고 한참 내려다보았다.`, '"배우고 싶으냐."');
    const ch = P.auto ? (P.R() < 0.7 ? 0 : 1) : yield { ask: `${side}의 새벽 마당`, month: mo, who: head, text, options: [['"네."', '무공이 아니라 몸부터. 매일 새벽', 'fore'], ['"그냥 구경한 건데요."', '하던 대로 논다', 'fore']] };
    say(P, text, '', mo);
    if (ch === 1) { P.flags.kinDrill = -1; say(P, lay(`${J(side, '은는')} 피식 웃었다.`, '"그래, 아직은 뛰어노는 게 일이다."'), 'muted', mo); kidBody(P, 0.03); return; }
    P.flags.kinDrill = head.id; head.bond = (head.bond || 0) + 5;
    say(P, lay(`${J(side, '은는')} 내 다리를 벌려 세우고 무릎을 눌렀다.`, '"초식은 아직이다. 다리가 서야 손이 산다."', '그날부터 해 뜨기 전에 마당에서 마보를 섰다.'), 'bond', mo);
    kidBody(P, 0.08); return;
  }
  P.flags.kinY = P.year;
  const head = P.bonds.find(b => b.id === P.flags.kinDrill);
  if (!head || !head.alive || head.apart) { P.flags.kinDrill = -1; say(P, '새벽 마당은 혼자 섰다. 다리를 눌러 줄 사람이 없었다.', 'muted', mo); kidBody(P, 0.04); return; }
  const side = head.rels.includes('아버지') ? '아버지' : '어머니';
  if (P.age < 10) {
    const used = P.flags.kinUsed = P.flags.kinUsed || [];
    const DR = [
      lay('물동이를 양손에 들고 마보를 섰다. 향 한 대가 다 탈 때까지.', `${J(side, '이가')} 말없이 향을 하나 더 꽂았다.`),
      lay('산길을 뛰어 오르내렸다. 처음엔 중턱에서 주저앉았다.', `"오늘은 어디까지 갔느냐." "바위 둘째 것까지요." "내일은 셋째다."`),
      lay('앉았다 일어서기를 백 번 했다. 다리가 후들거려 밥상 앞에서 숟가락을 떨어뜨렸다.', `${J(side, '이가')} 못 본 척 반찬을 내 쪽으로 밀었다.`),
      lay('나무 막대로 허공을 찌르는 흉내를 냈다가 꿀밤을 맞았다.', '"아직이라 했다. 숨부터 고르게 쉬어라."'),
    ];
    const left = DR.map((_, i) => i).filter(i => !used.includes(i)), i = left.length ? pk(P, left) : -1;
    if (i < 0) { kidBody(P, 0.08); return; }
    used.push(i); say(P, DR[i], 'muted', mo);
    kidBody(P, 0.08); return;
  }
  // 열 살: 몸이 섰다. 집안에 내려온 것을 처음 손에 쥐여 준다
  P.flags.kinDrill = -1;
  say(P, lay(`열 살 되던 ${I().SEASON(mo || 3)}, ${J(side, '이가')} 목검 하나를 내밀었다.`, '"이제 초식을 배워도 되겠다. 다리가 섰다."'), 'bond', mo);
  giveArt(P, '삼류', head, `${side}께 배우기 시작했다`);
}
// 열 살 전에 미뤄 둔 가르침: 그 사람이 살아 있고 연락이 닿으면 약속대로, 아니면 혼자 배운다
function artLaterSlot(P, mo) {
  const { say, J, giveArt } = I();
  const L = P.flags.artLater; P.flags.artLater = null; if (!L) return;
  const n = L.id != null && P.bonds.find(b => b.id === L.id);
  if (n && n.alive && !n.captive) {
    say(P, lay(`열 살이 넘거든 오라던 말을 잊지 않고 ${J(n.name, '을를')} 찾아갔다.`, `${J(n.name, '은는')} 내 종아리를 눌러 보더니 고개를 끄덕였다.`, '"이제 가르쳐도 되겠구나."'), 'bond', mo);
    if (!(LIFE.W && LIFE.W.eventArt(P, L.g, n, null, []))) giveArt(P, L.g, n, `${n.name}에게서 배웠다`);
  } else if (LIFE.W && LIFE.W.basicFor) {
    const d = LIFE.W.basicFor(P); if (d) I().learn(P, d, '어릴 적 들은 대로 혼자 흉내 내며 익히기 시작했다');
  }
}

// 3) 깨진 단전: 신의, 영약, 외공
function* mendSlot(P, mo) {
  const { say, J, pk, check, money, makeNpc, gainTrait } = I();
  if (!P.flags.crippled) return;
  P.flags.mendY = P.year;
  const hi = P.bonds.filter(b => b.alive && !b.captive && (b.realm || 0) >= 6 && b.bond >= 60)[0];
  if (hi) { hi.bond += 12; mendDan(P, lay(`${J(hi.name, '이가')} 내 단전을 짚고 오래 말이 없었다. "깨진 그릇이라도 붙일 수는 있다. 대신 아플 게다."`, '열흘 밤을 등 뒤에 앉아 깨진 틈을 공력으로 메웠다. 일어선 그의 머리가 하얗게 세어 있었다.'), mo); return; }
  const fee = 200;
  const text = lay('깨진 단전을 붙인 사람이 있다는 이야기를 들었다.', `${pk(P, ['귀수신의', '만리의선'])}라는 의원이 그런 일을 했다고 했다.`, '공청석유 한 방울이면 된다는 말도 있었다. 어느 동굴 천장에서 떨어진다고.',
    P.real >= 300 && '그런데 몸은 아직 싸움을 기억했다. 내공이 없어도 주먹은 나갔다.');
  const opts = [['신의를 찾아간다', `${money(fee)}`, 'fore'], ['공청석유를 쫓는다', '다른 무리와 다툴 수 있다', 'fore'], ['몸을 단련하는 길을 간다', '내공 없이 외공으로 싸운다', 'fore'], ['받아들인다', '', 'fore']];
  const ch = P.auto ? (P.wealth >= fee ? 0 : P.R() < 0.5 ? 1 : 2) : yield { ask: '깨진 단전', month: mo, text, options: opts };
  say(P, text, 'rumor', mo);
  if (ch === 3) { say(P, '이대로 살기로 했다. 칼 대신 붓을 들어 보았다. 손이 어색했다.', 'muted', mo); return; }
  if (ch === 2) {
    gainTrait(P, '외공의 길', '깨진 단전을 두고 몸을 단련하기로 했다.'); P.flags.bodyPath = P.year;
    say(P, lay('돌을 지고 산을 올랐다. 쇠모래에 손을 찔렀다. 피가 나고 굳은살이 앉고 다시 피가 났다.', LIFE.aptAt(P.apt.근골, '열에하나') ? '타고난 뼈가 버텨 주었다. 한 해가 지나자 맨손으로 기왓장 다섯 장이 쪼개졌다.' : '뼈가 약해 몇 번이고 쓰러졌다. 그래도 그만두지 않았다.', '"내공이 없는 놈의 주먹"을 비웃던 자들이 하나둘 입을 다물었다.'), 'ok', mo); return;
  }
  if (ch === 0) {
    if (P.wealth < fee) { say(P, `${money(fee)}이 없었다. 신의의 문 앞에서 사흘을 서 있다가 돌아섰다.`, 'ng', mo); return; }
    const evil = P.align <= -30, r = check(P, '자질:기연', 55, P.align >= 30 ? 15 : 0);
    if (!r.ok) { P.wealth -= 50; say(P, '신의는 내 단전을 짚고 고개를 저었다. "너무 오래 버려 두었다. 한 해만 일찍 왔어도."', 'ng', mo); return; }
    P.wealth -= fee; if (evil) P.align = Math.min(100, P.align + 15);
    mendDan(P, lay('신의는 말없이 침통을 열었다.', evil && '"피 냄새가 나는 손이군. 고쳐 주마. 대신 앞으로 열 사람을 살려라. 안 지키면 내가 다시 깨러 간다."', '금침이 단전 둘레에 꽂힐 때마다 몸이 활처럼 휘었다.'), mo); return;
  }
  const n = makeNpc(P, '공청석유를 노리는 무리의 우두머리', [0, 1]);
  say(P, '동굴을 찾았을 때 먼저 와 있는 자들이 있었다.', 'act', mo);
  const x = yield* I().fightAsk(P, n, '공청석유', {}); if (!P.alive) return;
  if (x.win) mendDan(P, '천장에서 떨어지는 젖빛 한 방울을 혀로 받았다. 그 한 방울이 깨진 단전 자리로 스며들었다.', mo);
  else say(P, '물러날 수밖에 없었다. 동굴 안에서 그들이 환호하는 소리가 들렸다.', 'ng', mo);
}

// 4) 은거기인: 절벽, 죽어 가는 노인, 동굴. 가르침 끝에 공력을 넘겨줄 수 있다(격체전력)
function hermitRate(P) {
  const g = gift(P); let r = 0.01 + (g >= 85 ? 0.012 : g >= 72 ? 0.004 : 0) + (P.align >= 30 ? 0.004 : 0) + (P.flags.crippled ? 0.03 : 0) + (veinOf(P) ? 0.008 : 0) + (P.flags.seenBy > 0 ? 0.004 : 0);
  return Math.min(0.06, r);
}
const HERMIT_NAME = ['검마', '창천신검', '무영신수', '천수노인', '일장진천', '혈수서생', '백발검선', '고목선생'];
function* hermitSlot(P, mo) {
  const { say, J, pk, check, money, meet, relHook, giveArt, hurtMe, addAch, makeNpc } = I();
  P.flags.hermit = P.year;
  const g = gift(P), hurt = (P.hurt || 0) > 0 || (P.flags.lossY === P.year);
  const route = hurt ? 'cliff' : P.align >= 0 && P.R() < 0.6 ? 'dying' : 'cave';
  const ms = hiNpc(P, '은거기인', 5, g >= 85 && P.R() < 0.25 ? 7 : 6); ms.age = 80 + Math.floor(P.R() * 30); ms.epithet = pk(P, HERMIT_NAME);
  ms.grudge = P.R() < 0.6;
  if (route === 'dying') {
    const text = lay('관도에서 벗어난 숲길에 노인 하나가 엎어져 있었다.', '등에 손바닥 자국이 시커멓게 찍혀 있었다. 독장이었다. 숨이 거의 없었다.', '지나가던 행상 둘이 힐끗 보고는 걸음을 빨리했다.');
    const opts = [['업고 의원을 찾는다', `${money(20)}쯤 든다`, 'fore']].concat(P.qi >= 5 ? [['내 내공을 불어넣는다', '쌓은 내공 절반이 든다', 'fore']] : []).concat([['지나친다', '', 'fore']]);
    const ch = P.auto ? (P.align >= 0 ? 0 : opts.length - 1) : yield { ask: '쓰러진 노인', month: mo, text, options: opts };
    say(P, text, 'act', mo);
    if (ch === opts.length - 1) { say(P, '걸음을 옮겼다. 고개를 넘다 돌아보니 노인이 있던 자리가 비어 있었다. 흙 위에 지팡이 자국만 남아 있었다.', 'muted', mo); return; }
    if (ch === 0) P.wealth = Math.max(0, P.wealth - 20); else P.qi = P.qi / 2;
    say(P, lay(ch === 0 ? '노인을 업고 밤새 걸어 고을 의원의 문을 두드렸다.' : '노인의 등에 손을 대고 내 기운을 밀어 넣었다. 독기가 손바닥을 타고 거꾸로 올라왔다.',
      '사흘 만에 노인이 눈을 떴다. 나를 한참 보더니 피식 웃었다.', P.align >= 30 ? '"죽어 가는 늙은이 앞에 멈춘 놈은 네가 처음이다. 그 길을 지나간 놈이 열은 넘었는데."' : '"쓸데없는 짓을 했구나. 그래도 고맙다."'), 'bond', mo);
  } else if (route === 'cliff') {
    say(P, lay('쫓기다 발을 헛디뎠다. 절벽 아래로 떨어지며 나뭇가지에 몇 번이고 부딪혔다.', '눈을 떴을 때는 동굴이었다. 모닥불 건너편에서 백발노인이 죽을 젓고 있었다.', '"뼈가 다섯 군데 부러졌는데 살았구나. 명이 질긴 놈이다."'), 'big', mo);
  } else {
    const r = check(P, '이해', 50, LIFE.aptMod(P.apt.오성, 3));
    say(P, lay('비를 피해 들어간 동굴 안쪽 벽에 검흔이 가득했다.', r.ok ? '보면 볼수록 그 검흔들이 하나의 검로로 이어졌다. 그 앞을 떠나지 못하고 석 달을 앉아 있었다.' : '무엇인가 있는 것 같았지만 끝내 알아보지 못했다. 비가 그치자 동굴을 나왔다.'), r.ok ? 'act' : 'muted', mo);
    if (!r.ok) return;
    say(P, '어느 날 등 뒤에서 목소리가 들렸다. "내 검흔을 석 달 들여다본 놈은 네가 처음이다."', 'big', mo);
  }
  // 가르침
  meet(P, ms, '스승'); relHook(P, ms, '스승'); ms.bond = 50;
  say(P, lay(`노인은 스스로를 ${I().J('「' + ms.epithet + '」', '이라')} 했다. 처음 듣는 이름이었다. 강호에서 그 이름이 사라진 지 사십 년이 넘었다는 것은 나중에야 알았다.`,
    g >= 85 ? `내 손목을 짚더니 눈빛이 변했다. "허, 이런 뼈가 이런 데서 굴러다니다니."` : g >= 72 ? '"뼈는 쓸 만하다."' : '"뼈는 평범하다. 그래도 마음 하나는 쓸 만하다."',
    LIFE.aptBelow(P.apt.근골, '보통아래') && '수련은 지독했다. 밤마다 뼈가 부러지는 것 같았다.', LIFE.aptAt(P.apt.오성, '열에하나') && '한 번 보여 준 초식을 이튿날 그대로 펼치자 노인이 한참 말을 잃었다.'), 'bond', mo);
  giveArt(P, g >= 85 && P.R() < 0.35 ? '절세' : '상승', ms, `「${ms.epithet}」에게서 배웠다`);
  addAch(P, '은거기인의 제자');
  const v = veinOf(P); if (v) cureVein(P, v, '"이 맥부터 풀어야겠다." 노인이 내 등 뒤에 앉았다.', mo);
  if (P.flags.crippled) mendDan(P, '"단전이 깨졌구나." 노인이 껄껄 웃었다. "깨진 그릇이니 오히려 바다를 담을 수 있다." 한 달 동안 깨진 틈으로 기운을 돌리는 법을 배웠다.', mo);
  // 격체전력: 늙고 다친 노인은 떠나기 전에 남은 공력을 넘겨주려 한다
  if (route !== 'dying' && ms.age < 95) { say(P, `한 해 뒤 노인이 동굴 입구에서 등을 떠밀었다. "가르칠 것은 다 가르쳤다. 이제 네 강호를 살아라."`, 'muted', mo); return; }
  const text = lay('노인의 숨이 날마다 가늘어졌다.', route === 'dying' ? '독장의 독은 끝내 다 빠지지 않았다.' : '백 년 가까이 산 몸이었다.', '어느 밤 노인이 나를 불러 앉혔다. "내 공력을 가져가라. 무덤까지 들고 가 봐야 흙이 된다."');
  const ch = P.auto ? 0 : yield { ask: '격체전력', month: mo, who: ms, text, options: [['받는다', '공력이 크게 늘지만 다 받아 내지 못하면 내상을 입는다', 'fore'], ['사양한다', '', 'fore']] };
  say(P, text, 'big', mo);
  if (ch === 0) {
    const r = check(P, '정신력', 55 + Math.max(0, (ms.realm - P.realm) * 4));
    const add = Math.round((ms.realm * 6 + 10) * (r.ok ? 1 : 0.5));
    P.capa = (P.capa || 0) + add; P.qi = Math.min(P.capa, (P.qi || 0) + add); P.pillYear = P.year;
    say(P, lay('노인의 손바닥이 등에 닿자 강물 같은 기운이 밀려 들어왔다.', r.ok ? '혈도가 터져 나가는 것 같았다. 이를 악물고 끝까지 받아 냈다.' : '절반도 받기 전에 기혈이 뒤집혔다. 넘친 기운이 입으로 피가 되어 쏟아졌다.', '새벽에 눈을 떴을 때 노인은 벽에 기대 웃는 얼굴로 식어 있었다.'), r.ok ? 'big' : 'ng', mo);
    if (!r.ok) hurtMe(P, 2, { kind: '내상', why: '넘치는 공력을 다 받아 내지 못해' });
  } else { giveArt(P, '견식', ms, '마지막 가르침'); say(P, '"욕심이 없는 놈이라 더 주고 싶었는데." 노인이 웃었다. 그 밤 마지막 구결 하나를 입으로 일러 주고 눈을 감았다.', 'bond', mo); }
  ms.alive = false; ms.died = P.year;
  if (ms.grudge) {
    const foe = hiNpc(P, '은거기인의 원수', Math.max(3, ms.realm - 2), ms.realm - 1); meet(P, foe, '원수'); foe.bond = -40;
    foe.age = Math.max(foe.age || 0, Math.min((ms.age || 90) - 5, 62 + Math.floor(P.R() * 18))); // 사십 년도 더 전에 노인의 사부를 독살한 사람이다. 젊은 원수를 세우지 않는다(원장 L-I147)
    say(P, lay(`숨이 끊어지기 전 노인이 한 이름을 말했다. 「${foe.name}」.`, '"내 사부를 독살하고 문파를 삼킨 놈이다. 내가 못 한 일이다…"', '노인을 동굴 앞 소나무 아래 묻었다. 무덤 앞에 그 이름을 새긴 돌을 하나 더 놓았다.'), 'big', mo);
  } else say(P, lay('"내 무공이 세상에서 끊기지 않게만 해 다오." 그것이 마지막 말이었다.', '노인을 동굴 앞 소나무 아래 묻었다.'), 'big', mo);
  P.events.push(`${P.age}세에 「${ms.epithet}」의 마지막 제자가 되었다`);
}

// ---------- 고독(모자고)에 묶인 사람(2026-12-02, docs/무협-클리셰-사전.md 1-1) ----------
// 가까운 사람 하나가 모자고의 새끼 고를 품고 있다. 어미 고를 쥔 자가 그를 부린다.
// 1막: 보름마다 식은땀, 목 옆을 지나가는 꿈틀거림(내가 본 것만). 의술·독공을 알면 고독이라 알아챈다
// 2막: 정이 깊으면(70+) 털어놓고, 얕으면 배신이 먼저 온다
// 3막: 어미 고를 쥔 자를 찾아 꺾거나, 고를 꾀어내거나, 놓친다. 해독약 한 첩으로 풀리지 않는다
const GU_REL = ['벗', '의형제', '수하', '동행', '사형', '사저', '사제', '사매', '정인'];
function guRisk(P) { const dz = (P.era && P.era.dz) || {}; return (dz.demon || 0) >= 0.3 || /묘강|남만|운남/.test(I().atText(P)) || (P.bonds || []).some(b => b.alive && /오독|혈교|마교/.test(b.org || '')); }
function guTarget(P) { if (P.flags.guDone || (P.bonds || []).some(b => b.gu) || !guRisk(P)) return null; /* 고를 품은 사람이 죽어도 같은 고를 새 사람에게 다시 붙이지 않는다(원장 L-I104) */ return (P.bonds || []).find(b => b.alive && !b.captive && b.bond >= 25 && GU_REL.some(r => b.rels.includes(r)) && !b.family) || null; }
function guHeld(P) { return (P.bonds || []).find(b => b.alive && b.gu && b.gu.stage < 3) || null; }
const knowsGu = P => ['의원의 손', '독공의 재능', '만독불침', '독을 아는 혀'].some(t => P.traits.some(x => x.n === t)) || P.career === 'doctor' || (P.arts || []).some(a => /독|고/.test(a.def.sp || '') || /오독|독/.test(a.def.n));
function* guSlot(P, mo) {
  const { say, J, pk, check, makeNpc, meet, fight, addFame, hurtMe } = I();
  let n = guHeld(P);
  if (!n) {
    n = guTarget(P); if (!n) return;
    n.gu = { stage: 1, y: P.year, by: pk(P, ['마교', '혈교', '오독문']) };
    const sense = knowsGu(P);
    say(P, lay(`보름날 밤, ${J(n.name, '이가')} 또 자리를 비웠다.`, `새벽에 돌아온 ${n.name}의 얼굴이 종이처럼 하얬다. 식은땀에 옷이 젖어 있었다.`,
      '물을 건네다 보았다. 목 옆 살갗 아래로 무언가 꿈틀하고 지나갔다.',
      sense ? '맥을 짚어 볼 것도 없었다. 병이 아니라 산 것이었다. 누군가 이 사람 몸에 고를 심어 두었다.' : `"체한 것뿐이야." ${J(n.name, '이가')} 웃었다. 병이 깊은가 보다 했다.`), 'act', mo);
    if (LIFE.STA) LIFE.STA.expose(n,'gu',.7,{realm:Math.max(3,P.realm),say:false,known:sense,identified:sense});
    if (sense) n.gu.seen = true;
    return;
  }
  const g = n.gu, years = P.year - g.y;
  if (g.stage === 1 && years >= 1) {
    g.stage = 2;
    if (n.bond >= 70 || g.seen) {
      say(P, lay(`${J(n.name, '이가')} 술잔을 내려놓고 오래 말이 없었다.`, `"${g.by}의 고야. 열다섯에 먹었어. 보름마다 해약 대신 명을 받아."`,
        `"너한테 칼을 겨누라는 명이 오면… 그날 나는 죽을 거야. 그러니 그 전에 말해 두는 거다."`, n.bond >= 85 && '떨리는 손으로 소매를 걷어 보였다. 손목에 검은 줄이 팔꿈치까지 올라와 있었다.'), 'bond', mo);
    } else {
      const lost = Math.min(300, Math.round(P.wealth * 0.3)); P.wealth -= lost;
      say(P, lay(`돌아와 보니 ${n.name}의 짐이 없었다. 내 궤짝도 비어 있었다.${lost ? ` ${I().money(lost)}이 사라졌다.` : ''}`, '탁자 위에 쪽지 한 장이 남아 있었다. "미안하다. 날짜를 넘기면 안 됐어."',
        g.seen ? '목 옆을 지나가던 그것이 떠올랐다. 도둑질이 아니라 명이었다.' : '처음에는 화가 났다. 그러다 보름마다 하얗던 얼굴이 떠올랐다.'), 'ng', mo);
      n.bond -= 10; g.betrayed = true;
    }
    return;
  }
  if (g.stage !== 2) return;
  // 3막: 어미 고를 쥔 자
  const holder = makeNpc(P, `${g.by}의 고주`, [0, 1], {});
  const opts = [['어미 고를 쥔 자를 찾아간다', `${I().J(n.name, '을를')} 살리는 길은 그것뿐일 것 같다`, 'fore'], ...(knowsGu(P) ? [['고를 꾀어낸다', '내력과 손이 버텨야 한다', 'fore']] : []), ['손을 뗀다', `${n.name}의 일이다`, 'fore']];
  const text = lay(`${n.name}의 손목에 오른 검은 줄이 어깨까지 닿았다.`, g.betrayed ? `소식을 수소문했다. ${J(n.name, '이가')} ${g.by}의 거처 근처에서 보였다고 했다.` : `"다음 보름이 마지막일 거야." ${J(n.name, '이가')} 담담하게 말했다.`);
  const ch = yield { ask: '어미 고', text, who: n, month: mo, options: opts };
  const pick = (opts[ch] || opts[opts.length - 1])[0]; say(P, text, 'act', mo); say(P, `▸ ${pick}`, 'pick', mo);
  g.stage = 3; P.flags.guDone = true;
  if (pick === '손을 뗀다') { n.alive = false; n.died = P.year; say(P, `보름이 지나고 ${n.name}의 부고가 왔다. 마지막까지 내 이름은 말하지 않았다고 했다.`, 'ng', mo); P.trigger = Math.max(P.trigger || 0, 1); return; }
  if (pick === '고를 꾀어낸다') {
    const r = check(P, '정신력', 60, (P.realm - 2) * 5);
    if (r.ok) { if(n.statuses){delete n.statuses.gu;delete n.statuses.toxin_jincan;} n.bond += 25; say(P, lay(`${n.name}의 등 뒤에 앉아 손바닥에 내력을 모았다. 사흘째 밤, 피와 함께 손가락만 한 검은 벌레가 기어 나왔다.`, '벌레를 불에 던지자 비명 같은 소리가 났다.', `${J(n.name, '이가')} 처음으로 보름날 밤을 잤다.`), 'ok', mo); addFame(P, 300); return; }
    hurtMe(P, 2, { kind: '내상', why: '고를 꾀어내다 내력이 거꾸로 흘러' }); n.alive = false; n.died = P.year;
    say(P, '벌레가 내력을 거슬러 심맥으로 파고들었다. 손을 떼었을 때는 늦었다. 마지막에 그가 내 손을 쥐었다.', 'ng', mo); return;
  }
  meet(P, holder, '원수');
  say(P, lay(`${g.by}의 거처는 강가 사당이었다. 향로 옆에 검게 옻칠한 단지가 놓여 있었다.`, `${J(holder.name, '이가')} 단지를 쓰다듬으며 웃었다. "그 아이 대신 네가 먹으러 왔느냐."`), 'act', mo);
  const r = yield* fight(P, holder, { lethal: true });
  if (!P.alive) return;
  if (r.win) {
    if(n.statuses){delete n.statuses.gu;delete n.statuses.toxin_jincan;} n.bond += 30; addFame(P, 800); holder.rels = holder.rels.filter(x => x !== '원수');
    say(P, lay('단지를 깨뜨렸다. 안에서 주먹만 한 벌레가 꿈틀거리다 멎었다.', `그 시각, ${J(n.name, '이가')} 피를 한 사발 토하고 쓰러졌다가 일어났다고 했다. 목 옆의 꿈틀거림은 다시 오지 않았다.`,
      '사당 뒤 움막에는 같은 고를 품은 사람이 여럿 있었다. 모두 한꺼번에 주저앉아 울었다.'), 'big', mo);
  } else { n.alive = false; n.died = P.year; say(P, `${holder.name}의 손에서 겨우 몸을 뺐다. 보름이 지나고 ${n.name}의 부고가 왔다.`, 'ng', mo); }
}
// ---------- 가짜 비급의 뒤끝(2026-12-02) ----------
// 익히다 가짜임을 알면 판 사람을 찾아 나서거나 관아에 고발한다. 해가 오래 지났을수록 이미 떠났을 공산이 크다
function* fakeChase(P, mo) {
  const { say, check, pk, J, money, addFame, atText, makeNpc, meet } = I();
  const fc = P.fakeChase; P.fakeChase = null; if (!fc) return;
  const yrs = Math.max(0, P.year - fc.y), where = atText({ place: fc.at });
  const ch = P.auto ? (P.R() < 0.5 ? 0 : P.R() < 0.5 ? 1 : 2) : yield { ask: '가짜 비급', month: mo, text: `「${fc.art}」에 매달린 ${I().J(['몇 달', '한 해', '두 해', '세 해'][yrs] || '여러 해', '이가')} 헛것이었다. 책을 내밀며 웃던 ${fc.who}의 얼굴이 떠오른다. ${where}에서 산 책이다.`, options: [['판 사람을 찾아 나선다', yrs >= 3 ? '이미 떠났을지도 모른다' : '아직 그 고을에 있을지도 모른다', 'fore'], ['관아에 고발한다', '포두가 움직여 줄지는 모른다', 'fore'], ['속은 값으로 치고 넘긴다', '내 눈이 어두웠던 탓이다', 'fore']] };
  if (ch === 0) {
    say(P, `${I().J(where, '으로')} 가 ${fc.who}의 행방을 물었다.`, 'act', mo);
    if (P.R() < Math.min(0.85, 0.2 + yrs * 0.15)) {
      say(P, pk(P, [`객잔 주인이 고개를 저었다. "그 사람이라면 ${yrs >= 2 ? '재작년' : '석 달 전'}에 떠났소. 당신 말고도 찾아온 사람이 둘이나 더 있었지." 빈손으로 돌아섰다.`, `그가 묵던 방에는 다른 장사꾼이 들어 있었다. 벽 틈에 그가 쓰다 만 가짜 구결 몇 장이 끼어 있었다. 같은 책이 몇 권이나 팔려 나갔을까.`]), 'ng', mo);
      return;
    }
    const n = makeNpc(P, fc.who.replace(/주인$/, '') || '책장수', [0, 0], { band: [0, 1] }); meet(P, n, '아는 사람');
    say(P, `장터 끝 좌판에서 ${J(n.name, '을를')} 찾았다. 나를 알아본 그의 얼굴이 하얗게 질렸다.`, 'act', mo);
    if (check(P, '풍모', 45, P.realm * 8).ok) {
      const back = Math.round((fc.p || 10) * 1.5); P.wealth += back; addFame(P, 30); P.align = Math.min(100, P.align + 3);
      say(P, `"살려 주시오. 처자식이 굶어서 그랬소." 그는 무릎을 꿇고 ${money(back)}을 내놓았다. 같은 책을 산 사람들의 이름도 털어놓았다. 그 가운데 아직 그 책으로 기를 돌리는 아이가 있다 하여 찾아가 일러 주었다. 아이의 어미가 문간에서 몇 번이고 고개를 숙였다.`, 'ok', mo);
    } else say(P, `그는 좌판을 엎고 인파 속으로 달아났다. 쫓아갔지만 골목 셋을 지나자 놓쳤다. 손에는 그가 떨어뜨린 가짜 비급 두 권만 남았다.`, 'ng', mo);
  } else if (ch === 1) {
    const town = ['성', '진'].includes((G.PLACES2[fc.at] || {}).t);
    say(P, `${where} 관아에 고발장을 냈다.`, 'act', mo);
    if (town && P.R() < 0.45) { const back = Math.round((fc.p || 10) * 0.5); P.wealth += back; say(P, `몇 달 뒤 포두가 사람을 보내왔다. "그 책장수를 잡았소. 가짜 비급 서른 권이 나왔더이다." 돌려받은 돈은 ${money(back)}뿐이었지만, 더 속는 사람은 없을 것이다.`, 'ok', mo); }
    else say(P, `포두는 하품을 하며 고발장을 서류 더미 위에 올려놓았다. "책 한 권 일로 사람을 풀 수는 없소." 그 뒤로 소식은 없었다.`, 'muted', mo);
  } else say(P, pk(P, ['책을 아궁이에 넣었다. 불길이 구결을 한 줄씩 삼켰다. 다음부터는 책보다 판 사람을 먼저 보기로 했다.', '분했지만 찾아 나설 일은 아니었다. 속은 값으로 눈 하나를 얻었다고 여기기로 했다.']), 'muted', mo);
}
// 누군가 내 비급이 가짜라 일러 준다. 그 사람의 경지가 책보다 낮으면 그 말이 틀릴 수도 있다
const BOUGHT = /산 책|비급|책장수|흑점|헌책방|장터|좌판/;
function doubtTarget(P) { return P.arts.find(a => !a.doubted && (a.fake || BOUGHT.test(a.from || '')) && P.year - (a.year || P.year) >= 1); }
function* bookDoubt(P, mo) {
  const { say, pk, J, gIdx, relPeople, makeNpc, perceive, REALMS, check } = I();
  const a = doubtTarget(P); if (!a) return; a.doubted = P.year;
  const g = gIdx(a.def.g), fake = !!a.fake;
  const adv = relPeople(P, ['스승']).find(b => b.alive && b.realm >= 1) || P.bonds.find(b => b.alive && b.realm >= 1 && b.rels.some(r => ['벗', '사형', '의형제', '아는 사람', '맞수'].includes(r))) || makeNpc(P, '지나던 무인', [-1, 1]);
  const reads = (adv.realm || 0) >= g + 2; // 책 등급보다 두 경지 위라야 제대로 읽는다(삼류 책은 이류부터)
  const saysFake = reads ? fake : (fake ? P.R() < 0.7 : P.R() < 0.55);
  if (!saysFake) return; // "괜찮은 책이다"는 일이 되지 않는다
  const who = J(adv.name, '이가'), low = !reads && P.realm >= (adv.realm || 0);
  const text = `${who} 내 「${a.def.n}」 필사본을 몇 장 넘기더니 미간을 좁혔다. "이건 엉터리다. 구결이 앞뒤가 맞지 않아. 이대로 기를 돌리다간 몸 상한다."${low ? ` 그런데 ${J(adv.name, '은는')} 이 책의 윗대목을 읽을 만한 경지가 아니다. 그 말을 다 믿어도 될까.` : ''}`;
  const ch = P.auto ? Math.floor(P.R() * 3) : yield { ask: '의심', month: mo, who: adv, text, options: [['책을 불사른다', '그 말을 믿는다', 'fore'], ['그 말을 흘려듣고 계속 익힌다', '내 몸으로 확인한다', 'fore'] /* 「흘려」: 덧붙은 수 뒤에 노잣돈 드는 길이 몰래 돌지 않게(4차 검수) */, ['더 높은 고수에게 보인다', '수소문과 노잣돈이 든다', 'fore']] };
  say(P, text, 'act', mo);
  if (ch === 0) {
    P.arts.splice(P.arts.indexOf(a), 1);
    if (fake) say(P, `책을 불에 넣었다. 며칠 뒤 운기하다 늘 걸리던 혈 자리가 시원하게 뚫렸다. ${J(adv.name, '이가')} 옳았다.`, 'ok', mo);
    else { say(P, '책을 불에 넣었다. 타오르는 책장 사이로 한 초식의 그림이 오래 눈에 남았다.', 'muted', mo); (P.lostBooks = P.lostBooks || []).push({ n: a.def.n, y: P.year, adv: adv.name }); }
  } else if (ch === 1) {
    if (fake) say(P, `"내 몸은 내가 안다." 그렇게 말하고 책을 덮었다. ${J(adv.name, '은는')} 더 말하지 않았다. 그날 밤 운기 끝에 가슴 한쪽이 바늘로 찌르듯 아팠다.`, 'ng', mo);
    else say(P, `"조금만 더 해 보겠습니다." ${J(adv.name, '은는')} 혀를 찼다. 석 달 뒤 막혔던 대목이 풀렸다. 그 대목은 ${J(adv.name, '이가')} 읽을 수 없던 곳이었다.`, 'ok', mo);
  } else {
    if (P.wealth < 20) { say(P, '노잣돈이 모자라 고수를 찾아갈 수 없었다. 책은 서랍 깊이 넣어 두었다.', 'muted', mo); return; }
    P.wealth -= 20;
    if (fake) { P.arts.splice(P.arts.indexOf(a), 1); say(P, `이름난 노고수를 수소문해 찾아갔다. 노인은 첫 장만 보고 책을 돌려주었다. "베껴 쓴 자가 구결을 모르고 그림만 따라 그렸구나. 다행이다, 아직 몸이 상하진 않았어."`, 'ok', mo); }
    else say(P, `이름난 노고수를 수소문해 찾아갔다. 노인은 책을 끝까지 넘기고는 한참 웃었다. "진짜다. 윗대목은 읽는 이를 가리지. 네 벗이 못 읽은 게야." 돌아오는 길이 가벼웠다.`, 'ok', mo);
  }
}
// ---------- 비무의 사생결단(2026-12-01) ----------
// 원수·맞수이거나 마음이 거칠면 비무에서 상대를 죽이려 들 수 있다. 이기면 상대가 죽고, 이름이 땅에 떨어지며 공개된 자리면 무림공적이 된다
D.sparResolve = function* (P, n) {
  const { hasTrait } = I();
  const grudge = n && (n.rels || []).some(r => r === '원수' || r === '맞수');
  const dark = P.align <= -20 || P.traits.some(t => ['잔혹', '살기', '광기', '피에 익숙함', '광신'].includes(t.n));
  if (!n || !(grudge || dark) || P.age < 15) return false;
  if (P.auto) return P.R() < (grudge && dark ? 0.06 : 0.012);
  const mk = P.year * 12 + P.month; if (n._sparAsk && n._sparAsk[0] === mk) return n._sparAsk[1]; /* 한 판 안에서 같은 상대에게 두 번 묻지 않는다(2026-12-08 플레이 QA: 도장 깨기 중간에 또 물음) */
  const ch = yield { ask: '비무', text: `${I().J(n.name, '과와')} 마주 섰다. ${grudge ? '묵은 감정이 칼끝에 실린다.' : I().pk(P, ['피 냄새가 그리운 손이다.', '칼자루를 쥔 손에 살기가 번진다.', '이번에도 손속에 사정을 둘지 모르겠다.'])}`, who: n, options: [['살기를 흘려보내고 비무답게 겨룬다', '' /* 「흘려」: 덧붙은 수가 끝나면 이 길로 닫힌다. 예전 글이면 덧붙은 수 뒤에 사생결단이 몰래 골라졌다(4차 검수) */], ['사생결단으로 나선다', '비무에서 사람을 죽이면 강호가 용서하지 않을 것 같다']] };
  n._sparAsk = [mk, ch === 1];
  return ch === 1;
};
function sparKill(P, n, win, opts) {
  const { say, J, addFame, repAdd, facDef, addHook, hurtMe } = I();
  if (!win) { say(P, `${J(n.name, '이가')} 살기를 읽고 칼을 거두지 않았다. 죽이려 덤빈 값을 몸으로 치렀다.`, 'ng'); hurtMe(P, 2, { why: '죽이려 덤볐다가 오히려 크게 당했다' }); return; }
  // 이름 없는 자들끼리의 일이면 무림맹까지 움직이지 않는다: 일류 이상이 끼었거나 한 지방에 이름이 난 뒤라야 공적이 된다
  const big = P.realm >= 3 || (n.realm || 0) >= 3 || I().stageOf(Math.max(P.fame, P.infamy)) >= 2;
  n.alive = false; n.died = P.year; P.kills = (P.kills || 0) + 1; P.deeds.비무살인 = (P.deeds.비무살인 || 0) + 1;
  if (LIFE.KS && LIFE.KS.onKill) LIFE.KS.onKill(P, n); // 비무에서 죽인 사람도 살성의 셈에 든다
  const lost = Math.round(P.fame * 0.6); P.fame -= lost; P.fameMax = Math.min(P.fameMax, Math.max(P.fame * 1.5, 1000));
  addFame(P, 2000 + 1500 * (n.realm || 0), 'infamy'); P.align = Math.max(-100, P.align - 15);
  say(P, `비무였다. 그런데도 ${n.name}의 숨통을 끊었다. 지켜보던 사람들이 얼어붙었다. 그날 이후 ${P.epithet ? `「${P.epithet}」${I().J(P.epithet, '이가').slice(-1) === '이' ? '이라는' : '라는'} 이름` : '내 이름'}은 다른 뜻으로 불리기 시작했다.`, 'big');
  P.events.push(`${P.age}세에 비무에서 ${I().J(n.name, '을를')} 죽였다`);
  const fid = n.fid || null; if (fid) repAdd(P, fid, -40);
  if (n.surname || n.name) addHook(P, { k: '복수', n, due: P.year + 3 + Math.floor(P.R() * 5), why: `비무에서 ${I().J(n.name, '을를')} 죽인 일` });
  const righteous = n.t === '정' || (fid && facDef(fid) && facDef(fid).t === '정');
  if (!big && !P.flags.gongjeok) { say(P, (P.flags.nobodyKillN = (P.flags.nobodyKillN || 0) + 1) === 1 ? '이름 없는 자들 사이의 일이라 무림맹까지 움직이지는 않았다. 대신 관아에서 살인범을 잡는다는 방이 붙었고, 고을 사람들은 나를 보면 길을 비켰다.' : I().pk(P, ['관아 담벼락에 내 인상착의를 적은 방이 또 붙었다. 이번엔 그림까지 그려져 있었다.', '고을 사람들 사이에 또 한 사람이 죽었다는 말이 돌았다. 이제는 내 이름이 먼저 오르내린다.', '포졸들이 객잔마다 낯선 사람을 묻고 다닌다. 묵을 곳을 자주 바꿨다.']), 'ng'); /* 같은 방(榜) 글이 생마다 서너 번 되풀이됐다(2026-12-16 정독) */ return; }
  if (!P.flags.gongjeok && (opts.quiet || righteous || P.deeds.비무살인 >= 2)) {
    P.flags.gongjeok = P.year; if (LIFE.SOC) LIFE.SOC.onOutlaw(P, 'duel');
    say(P, '비무에서 사람을 죽인 자를 강호는 두고 보지 않았다. 무림맹이 나를 <b>무림공적</b>으로 선포했다. 정파의 문은 모두 닫혔고 추살령이 내렸다.', 'big');
    P.events.push(`${P.age}세에 무림공적이 되었다`);
    for (const f of G.FACTIONS) if (f.t === '정') repAdd(P, f.id, -40);
    if (LIFE.outlawFallout) LIFE.outlawFallout(P);
  } else if (!P.flags.gongjeok) say(P, '비무에서 사람을 죽였다는 소문이 강호에 퍼졌다. 한 번만 더 그러면 무림맹이 움직일 것이다.', 'ng');
}
// ---------- 2-19 반복 문장 ----------
D.restIn = function (P) {
  const L = (G.REST_LINES || {}).in || {}, w = (P.wounds || []).slice().sort((a, b) => b.lv - a.lv)[0];
  const k = I().oldAge(P) >= 60 && P.R() < 0.4 ? '늙음' : w ? w.k : '외상';
  return fresh(P, 'in' + k, L[k] || L.외상 || ['상처를 다스리려 한동안 요양하기로 했다.']);
};
// 같은 줄이 해마다 반복되지 않게: 기본 문장(30%)과 변주
const VARY = {
  가족: ['이해에는 가족과 함께 지냈다.', '이해에는 집 일을 거들며 보냈다.', '식구들 곁에서 조용한 한 해를 보냈다.', '이해에는 집에 머물렀다. 밥상에 둘러앉는 날이 많았다.', '이해에는 고향 집 지붕을 새로 이었다.', '부모 곁에서 한 해를 보냈다. 칼보다 호미를 더 많이 잡았다.'],
  유람: ['이해에는 강호를 떠돌았다.', '이해에는 발 닿는 대로 걸었다.', '고을 몇을 지나며 한 해를 길 위에서 보냈다.', '이해에는 객잔에서 객잔으로 옮겨 다녔다.', '봇짐 하나로 한 해를 떠돌았다. 신발이 두 켤레 닳았다.'],
  협행: ['이해에는 어려운 사람들을 도우며 다녔다.', '이해에는 억울한 일을 찾아다녔다.', '도울 일이 있는 곳으로 발길을 옮기며 한 해를 보냈다.'],
  의뢰: ['이해에는 의뢰를 맡아 길 위에서 보냈다.', '이해에는 이 일 저 일을 맡아 품을 팔았다.', '의뢰 몇 건으로 한 해가 갔다.'],
  운기: ['이해에는 운기조식으로 기를 다스렸다.', '이해에는 가부좌를 틀고 앉은 날이 더 많았다.', '숨을 고르고 기를 돌리며 한 해를 보냈다.'],
  폐관: ['문을 걸어 잠그고 폐관했다.', '석실에 들어가 한 해 동안 나오지 않았다.', '문밖의 계절이 바뀌는 것도 모르고 폐관했다.'],
  글공부: ['이해에는 글을 읽었다.', '이해에는 등잔 기름이 남아나지 않았다.', '책 더미 속에서 한 해를 보냈다.'],
  막힘: ['몸을 빼려다 길이 막혔다. 싸울 수밖에 없다.', '물러설 길이 없었다. 칼을 뽑았다.', '뒤를 보니 이미 둘러싸였다. 싸워야 한다.', '달아날 틈이 보이지 않았다.'],
  집안: ['집안 이야기로 밤을 새웠다. 동네 누가 죽고 누가 혼인했는지 다 들었다.', '국 끓는 냄새가 나는 부엌 앞에서 집 이야기를 했다. 이야기는 끝이 없었다.', '집 앞 감나무가 그새 많이 컸다. 밤늦게까지 이야기했다.', '식구들과 둘러앉아 옛날 이야기를 했다. 웃다가 울다가 했다.', '오랜만에 고향 집 구들에 등을 댔다. 잠이 잘 왔다.'],
  빠짐: ['틈을 보아 몸을 뺐다.', '연막처럼 흙을 뿌리고 빠져나왔다.', '등을 보이지 않고 한 걸음씩 물러나 빠져나왔다.', '숲으로 뛰어들어 추격을 따돌렸다.', '경공을 끌어올려 단숨에 거리를 벌렸다.'],
};
D.vary = function (P, k, t) { let l = VARY[k];
  if(k==='가족'&&LIFE.CONT){const summary=LIFE.CONT.familySummary(P);if(summary)return summary;}
  // 글을 모르는 사람의 글공부는 글자 깨치기다
  if (k === '글공부' && P.traits && P.traits.some(x => x.n === '맹인')) return fresh(P, 'v맹인', ['이해에는 남이 읽어 주는 글을 귀로 외웠다.', '서당 처마 밑에서 글 읽는 소리를 받아 외우며 한 해를 보냈다.']);
  if (k === '글공부' && P.traits && P.traits.some(x => x.n === '문맹')) return fresh(P, 'v문맹', ['이해에는 글자를 깨치려 붓을 쥐었다. 획 하나가 산 하나 같았다.', '이해에는 천자문 첫 장을 붙들고 한 해를 보냈다.', '서당 아이들 틈에 끼어 글자를 따라 그렸다.']);
  // 산문에 묶인 몸은 집이 아니라 사문에서 한 해를 보낸다
  if (k === '가족' && LIFE.orgBound && LIFE.orgBound(P)) l = ['이해에는 사형제들과 부대끼며 지냈다.', '사문의 일과 속에 조용한 한 해가 갔다.', '고향에서 온 편지를 몇 번이고 다시 읽었다. 이해에는 산문을 나서지 않았다.'];
  // 산채·마교·살막에 몸을 둔 사람(고용이라도)은 그 소굴에서 한 해를 보낸다
  else if (k === '가족' && P.member && !P.captivity) { const f = I().facDef(P.member.fid); if (f && ['bandit', 'demon', 'assassin', 'shadow'].includes(f.lad)) l = [`이해에는 ${f.n}의 일로 한 해가 갔다.`, `${f.n}의 ${f.lad === 'demon' ? '교도들과' : f.lad === 'bandit' ? '패거리와' : '동료들과'} 부대끼며 한 해를 보냈다.`, '시키는 일을 하며 한 해를 넘겼다. 고향 소식은 장꾼 편에 가끔 들었다.']; }
  // 곁에 없는 식구를 곁에 있는 것처럼 쓰지 않는다
  if (k === '가족' && l) { const near = P.bonds.filter(b => b.alive && !b.apart && b.rels.some(r => ['아버지', '어머니', '형제자매', '배우자', '자식'].includes(r))); const par = near.some(b => b.rels.includes('아버지') || b.rels.includes('어머니')); l = l.filter(x => par || !/부모/.test(x)); if (!near.length) { l = ['이해에는 집에 머물렀다.', '빈집을 지키며 한 해를 보냈다.']; t = l[0]; } } if (!l || P.R() < 0.2) return t; return fresh(P, 'v' + k, l); };
D.restOut = function (P) { return fresh(P, 'out', ((G.REST_LINES || {}).out) || ['몸을 추스르고 하던 일로 돌아갔다.']); };

// ---------- 2-4 해마다 뒤집기 · 2-6 나이 특성 ----------
const AGE_RULES = [
  ['희어진 머리', (P, oa) => oa >= 45, 1],
  ['노안', (P, oa) => oa >= 45, 0.12],
  ['굳은 관절', (P, oa) => oa >= 50 && I().baseOf(P, '유연') < 110, 0.1],
  ['쑤시는 옛 상처', (P, oa) => oa >= 50 && ((P.cnt || {}).중상 || 0) >= 2, 0.15],
  ['짧아진 숨', (P, oa) => oa >= 55, 0.12],
  ['빠진 이', (P, oa) => oa >= 60 && !I().hasTrait(P, '튼튼한 이'), 0.15],
  ['어두워진 귀', (P, oa) => oa >= 60 && !I().hasTrait(P, '가는귀') && !I().hasTrait(P, '밝은 귀') && !I().hasTrait(P, '귀가 밝음'), 0.1],
  ['중풍의 기미', (P, oa) => oa >= 65, P => 0.06 * (P.traits.some(t => ['술꾼', '성급함', '노름꾼', '불같음', '성급한 버릇'].includes(t.n)) ? 3 : 1)],
  ['노망기', (P, oa) => oa >= 72, 0.1],
  ['무르익은 내공', P => P.age >= 50 && P.realm >= 3 && ((P.cnt || {}).운기년 || 0) >= 20, 0.5],
  ['노익장', P => P.age >= 60 && ((P.cnt || {}).노수련 || 0) >= 10, 1],
  ['둥글어진 칼', P => P.age >= 55 && P.realm >= 2 && I().baseOf(P, '성품') >= 100 && (P.kills || 0) < 5, 0.3],
  ['날 선 칼', P => P.age >= 55 && (P.kills || 0) >= 10, 0.3],
  ['노련한 손', P => !!P.career && ((P.cnt || {})['업:' + P.career] || 0) >= 25, 1],
  ['고집', P => P.age >= 60 && P.traits.some(t => ['고집이 셈', '오만함', '오만', '교만', '꺾이지 않는 고집'].includes(t.n)), 0.2],
  ['외로운 늘그막', P => P.age >= 60 && !P.bonds.some(b => b.alive && b.rels.some(r => ['가족', '배우자', '벗', '의형제', '제자', '자식', '정인'].includes(r))), 0.5],
  ['손주 바보', P => (P.grandkids || 0) >= 1, 0.6],
  ['회한', P => P.age >= 60 && (I().relPeople(P, ['원수']).some(b => b.alive) || (P.flags.expelled && !P.flags.expelHealed)), 0.25],
  ['노욕', P => P.age >= 60 && (P.force || (P.member && P.member.rank >= 5)) && I().baseOf(P, '성품') < 90, 0.2],
  ['지난 영광', P => P.age >= 50 && P.fameMax >= 50000 && P.fame < P.fameMax * 0.5, 0.3],
  ['죽음을 받아들임', P => P.age >= 70 && I().baseOf(P, '의지') >= 100, 0.3],
  ['물러난 몸', P => !!P.flags.retired, 1],
  ['마지막 불꽃', P => P.age >= 70 && P.realm >= 4, 0.15],
  ['흩어지는 내공', P => P.age >= 65 && P.qi > 0 && (P.traits.some(t => /심마|주화입마|기혈역류|탁기/.test(t.n)) || ((P.cnt || {}).주화 || 0) > 0), 0.2],
];
// ---------- 특성의 깊이(단계) ----------
// 이로운 특성: 그 특성이 쓰인 해(판정에 보탬이 됨, 그 결의 일을 함)마다 익어 간다. 열 해쯤이면 2단계(깊음), 서른 해쯤 + 큰 고비를 넘기면 3단계(극)
// 해로운 특성: 그 특성 때문에 고생한 해마다 의지로 버티면 옅어진다. 2단계(옅어짐), 3단계면 이겨 내고 사라진다
const T_STAGE_N = { good: ['', '얕음', '깊음', '극에 달함'], bad: ['', '짙음', '옅어짐', '이겨 냄'] };
D.T_STAGE_N = T_STAGE_N;
const T_DEEP_LINE = {
  재능: ['타고난 재주가 손에 붙어 제 것이 되었다.', '재주가 한 겹 더 트였다. 남이 열 번 할 것을 세 번에 한다.'],
  몸: ['타고난 몸이 단련 끝에 제 모양을 찾았다.', '몸이 그 결대로 끝까지 자랐다.'],
  맥: ['경맥이 그 성질대로 더 깊이 열렸다.', '기운이 흐르는 길이 그 결로 완전히 굳었다.'],
  지체: ['타고난 체질이 내공과 맞물려 깨어났다.', '체질이 극에 달했다. 몸 안의 기운이 저절로 돈다.'],
  운명: ['운명의 실이 더 단단하게 감겼다.', '운명이 제 길을 다 드러냈다.'],
  후천: [['몸에 밴 것이 버릇을 넘어 본성이 되었다.', '이제는 생각하기 전에 그렇게 한다.', '해가 갈수록 그 결이 짙어진다.', '남들이 먼저 그것으로 나를 알아본다.'], ['오래 쌓인 것이 끝내 그 사람이 되었다.', '이제 그것을 빼고는 나를 말할 수 없다.', '평생 쌓은 것이 끝에 닿았다.']],
  _: ['타고난 것이 한 겹 더 깊어졌다.', '타고난 것이 끝에 닿았다.'],
};
const FX_KEYS_ST = new Set(['check', 'cap', 'grow', 'train', 'enlight', 'mastery', 'inner', 'outer', 'ng', 'capa', 'resolve', 'real', 'flow', 'career', 'bond', 'stat', 'break', 'add', 'mult', 'artPow', 'artTrain', 'bd', 'bdg', 'wpn']);
function traitXp(P, t, sch, snap) {
  const fx = t.fx || {}; let xp = 0;
  const ck = Object.keys(fx.check || {}), hits = P.ckHit || {};
  const used = ck.reduce((a, k) => a + Math.max(0, (hits[k] || 0) - (snap[k] || 0)), 0);
  if (used) xp += Math.min(3, used);
  if ((fx.train || fx.grow || fx.mastery || fx.enlight || fx.ng || fx.cap || fx.stat || fx.add || fx.mult || fx.bd || fx.bdg || fx.artTrain || fx.artPow || fx.wpn) && (sch.cnt.수련 || sch.cnt.폐관 || sch.cnt.운기)) xp += 1;
  if (fx.career && sch.cnt.생업) xp += 1;
  if (fx.bond && (sch.cnt.가족 || sch.cnt.벗 || sch.cnt.연애)) xp += 1;
  if ((fx.resolve || fx.outer || fx.inner) && ((P.cnt || {}).생사결 || 0) > (snap['@생사'] || 0)) xp += 2;
  return xp;
}
D.traitStages = function (P, sch) {
  // 34단계(docs/p34-trait-grades.md): 등급은 하·중·상·극. 자라는 특성(GR 'grow')만 오르고, 타고난 재능(GR 'fixed')은 태어난 등급 그대로다.
  // 해로운 특성의 등급은 심한 정도다. 버틸수록 한 칸씩 내려가고, 하에서 이겨 내면 사라진다. 몸에 새겨진 것은 하에서 멈추고 몸에 익는다
  const { say, check, J, loseTrait } = I(); if (!P.tst) P.tst = {};
  const GR = LIFE.TG, NM = GR ? GR.NAMES : ['하', '중', '상', '극'];
  const snap = P.ckSnap || {}, deep = [];
  for (const t of P.traits.slice()) {
    if (!t.fx || !Object.keys(t.fx).some(k => FX_KEYS_ST.has(k))) continue;
    if (['살심', '광증', '이지 상실'].includes(t.n)) continue; // 광기의 단계는 engine/madness.js가 정한다(2026-12-09: 이 표가 「이지 상실」을 지워도 날뛰는 달은 이어졌다)
    if (GR && !GR.graded(t) && t.good !== 0) continue; // 등급 없는 좋은 것은 오르지 않는다. 등급 없는 흠은 예전처럼 이겨 내거나(처지) 몸에 익는다
    if (t.lvBy) continue; // 등급을 다른 값이 정한다(병기술은 무기술 값, engine/arms.js)
    const r = P.tst[t.n] || (P.tst[t.n] = { lv: t.good === 0 ? 2 : 1, xp: 0 });
    if (t.good === 0) {
      const xp = traitXp(P, t, sch, snap) + (P.age >= 16 ? 0.5 : 0);
      if (xp > 0.5 && check(P, '의지', 55).ok) r.xp += xp;
      const perm = LIFE.MK && LIFE.MK.perm(t.n), need = (perm ? 10 : 12) * (1 + 0.4 * (r.lv - 1));
      if (r.xp < need) continue;
      r.xp = 0;
      if (r.lv > 1 && (!GR || GR.graded(t))) { r.lv--; P._bdC = null; if (GR) GR.refreshApt(P); say(P, perm ? (LIFE.MK.soft(t.n) ? `「${t.n}」의 아픔이 조금 무뎌졌다.` : `「${t.n}」${J(t.n, '이가').slice(-1)} 몸에 조금 더 익었다.`) : `「${t.n}」${J(t.n, '이가').slice(-1)} 조금 옅어졌다. 이제 <b>${NM[r.lv - 1]}</b>이다.`, 'ok'); }
      else if (perm) { if (!r.adapted) LIFE.MK.adapt(P, t.n); }
      else loseTrait(P, t.n, `여러 해를 버틴 끝에 「${t.n}」${J(t.n, '을를').slice(-1)} 이겨 냈다.`);
      continue;
    }
    r.xp += traitXp(P, t, sch, snap) * (t.good === 2 ? 0.7 : 1);
    if (GR && GR.kind(t) !== 'grow') continue; // 타고난 재능은 오르지 않는다(2026-12-22 사용자: 도재 같은 것은 타고나는 것). 쌓인 경험은 거듭남(상위 특성)에 쓴다
    const lv = r.lv || 1;
    if (lv === 1 && r.xp >= 8) deep.push([t, r, 2]);
    else if (lv === 2 && r.xp >= 22) deep.push([t, r, 3]);
    else if (lv === 3 && r.xp >= 45 && P.age >= 25 && (P.realm >= 4 || ((P.cnt || {}).생사결 || 0) >= 5 || r.xp >= 70)) deep.push([t, r, 4]);
  }
  // 한 해에 하나만 오른다
  if (deep.length) {
    const [t, r, lv] = deep[0]; r.lv = lv; P._bdC = null; if (GR) GR.refreshApt(P);
    const L = T_DEEP_LINE[t.c] || T_DEEP_LINE._;
    // 같은 맺음말을 해마다 되풀이하지 않는다(2026-12-03 QA: 한 생에 같은 줄이 서른 번). 깊어짐은 조용히, 극은 크게 적는다
    const li = lv >= 4 ? 1 : 0, ln = Array.isArray(L[li]) ? (() => { const pool = L[li].filter(x => x !== P.flags.deepLast); return pool[Math.floor(P.R() * pool.length)]; })() : L[li]; P.flags.deepLast = ln;
    say(P, `<b>「${t.n}」</b>${J(t.n, '이가').slice(-1)} ${lv >= 4 ? '극에 달했다.' : `한층 깊어졌다. 이제 <b>${NM[lv - 1]}</b>이다.`} ${ln}`, lv >= 4 ? 'big' : 'muted');
    P.events.push(`${P.age}세에 ${I().J('「' + t.n + '」', '이가')} ${lv >= 4 ? '극에 달했다' : NM[lv - 1] + '에 올랐다'}`);
  }
  P.ckSnap = Object.assign({}, P.ckHit || {}, { '@생사': (P.cnt || {}).생사결 || 0 });
};

// ---------- 특성의 거듭남과 합쳐짐(2026-12-02) ----------
// 거듭남: 깊어질 대로 깊어진 특성은 한 단계 위의 특성이 된다(눈썰미 → 매의 눈). 작은 특성은 '깊음'에서 오래 묵으면, 큰 특성은 '극에 달함'에서
// 합쳐짐: 몇 가지가 함께 무르익으면 하나의 경지가 된다(검재 + 싸움 감각 + 집념 + 검을 쓰는 몸 → 신검합일). 재료 특성은 남는다
const EVO_NEW = [
  { n: '궁지의 범', e: '몰릴수록 사나워진다. 벼랑 끝에서 오히려 칼이 맑아진다.', fx: { resolve: 10, check: { 싸움: 4 } } },
  { n: '일격필살', e: '첫 칼에 모든 것을 싣는다. 첫 수를 막아 낸 사람이 드물다.', fx: { check: { 싸움: 6, 기습: 12 } } },
  { n: '전장의 감', e: '칼끝이 오기 전에 몸이 먼저 안다. 싸울수록 밝아진다.', fx: { real: { gain: { mul: 1.8 } }, inner: { mul: 1.08 } } },
  { n: '검심', e: '검을 손이 아니라 마음으로 쥔다. 검법의 이치가 저절로 풀린다.', fx: { mastery: { 검: 2 }, train: { mul: 1.45 } } },
  { n: '도심', e: '칼을 휘두르는 것이 숨 쉬는 것처럼 자연스럽다.', fx: { mastery: { 도: 2 }, train: { mul: 1.45 } } },
  { n: '권심', e: '맨주먹이 곧 병기다. 권장의 이치가 몸에 붙는다.', fx: { mastery: { 권: 2 }, train: { mul: 1.45 } } },
  { n: '창심', e: '창끝과 몸이 한 줄로 이어진다.', fx: { mastery: { 창: 2 }, train: { mul: 1.45 } } },
  { n: '꿰뚫어 보는 눈', e: '말보다 눈빛을 먼저 읽는다. 속이려 드는 사람이 먼저 눈을 피한다.', fx: { check: { 지략: 10, 간파: 15 } } },
  { n: '신검합일', e: '검과 몸의 경계가 사라졌다. 검을 들면 검이 길을 안다.', fx: { mastery: { 검: 2 }, inner: { mul: 1.12 }, check: { 싸움: 6 } } },
  { n: '인도합일', e: '사람과 칼이 하나다. 칼이 무거운 줄을 모른다.', fx: { mastery: { 도: 2 }, inner: { mul: 1.12 }, check: { 싸움: 6 } } },
  { n: '이목총명', e: '눈과 귀가 함께 열렸다. 어둠 속 기척도, 먼 데 칼빛도 놓치지 않는다.', fx: { check: { 수읽기: 12, '기습 간파': 15, 반응: 6 } } },
  { n: '만독불침', e: '독을 먹고 독을 다루며 살아온 몸이다. 웬만한 독은 몸이 받아들이지 않는다.', fx: { check: { 독: 25, '독 감별': 15 } } },
  { n: '불굴의 몸', e: '꺾여도 다시 일어선다. 몸이 먼저 포기하지 않는다.', fx: { check: { 체력: 8, 의지: 8 }, resolve: 6 } },
  { n: '노강호', e: '강호의 길, 사람, 죽음을 두루 겪었다. 웬만한 수작은 첫눈에 보인다.', fx: { check: { 수읽기: 15, 간파: 10 }, inner: { mul: 1.05 } } },
  { n: '일대종사', e: '배우고 가르치며 한 길을 끝까지 갔다. 그 이름 아래 사람들이 모인다.', fx: { train: { mul: 1.2 }, enlight: { mul: 1.2 }, check: { 가르침: 20 } } },
];
// [이전 이름] → [새 이름, 거듭날 때의 말]
const EVOLVE = {
  눈썰미: ['매의 눈', '보이는 것이 달라졌다. 멀리서도 칼끝의 떨림이 보인다.'],
  '귀가 조금 밝음': ['밝은 귀', '바람 소리 사이로 발소리가 갈려 들린다.'],
  '냄새에 민감함': ['개코', '음식에 탄 독 냄새까지 맡게 되었다.'],
  '기억력이 조금 좋음': ['과목불망', '한 번 본 것은 잊히지 않는다.'],
  '손재주가 조금 있음': ['손재주', '손이 머리보다 먼저 안다.'],
  손재주: ['신의 손', '손끝이 귀신같다는 말을 듣는다.'],
  끈기: ['꾸준함', '하루도 거르지 않은 날들이 쌓였다.'],
  근면: ['꾸준함', '하루도 거르지 않은 날들이 쌓였다.'],
  '넉살 좋음': ['말재주', '말 한마디로 막힌 일이 풀린다.'],
  대담함: ['강심장', '칼 앞에서도 심장이 고르게 뛴다.'],
  '위기에 강함': ['궁지의 범', '몰릴수록 칼이 맑아진다.'],
  '첫 수에 강함': ['일격필살', '첫 칼에 모든 것을 싣게 되었다.'],
  '싸움 감각': ['전장의 감', '칼끝이 오기 전에 몸이 먼저 안다.'],
  검재: ['검심', '검을 마음으로 쥐게 되었다.'], 도재: ['도심', '칼이 숨처럼 자연스럽다.'], 권재: ['권심', '주먹이 곧 병기다.'], 창재: ['창심', '창끝과 몸이 한 줄로 이어졌다.'],
  똑똑함: ['천재', '막히던 이치가 한꺼번에 풀렸다.'],
  '눈치 빠름': ['꿰뚫어 보는 눈', '말보다 눈빛이 먼저 읽힌다.'],
};
const WPN_TAL = { 검재: '검', 도재: '도', 권재: '권', 창재: '창' };
const any = (P, l) => l.some(n => P.traits.some(t => t.n === n));
const FUSE = [
  { n: '신검합일', need: [['검재', '검심'], ['싸움 감각', '전장의 감'], ['집념', '꾸준함', '끈기', '한 우물']], rule: P => P.realm >= 4 && ((I().mainArt(P) || {}).def || {}).k === '검', line: '어느 새벽, 검을 휘두르는 내가 없고 검만 있었다.' },
  { n: '인도합일', need: [['도재', '도심'], ['싸움 감각', '전장의 감'], ['대담함', '강심장', '궁지의 범']], rule: P => P.realm >= 4 && ((I().mainArt(P) || {}).def || {}).k === '도', line: '칼을 든 손이 가벼웠다. 칼이 나를 이끌었다.' },
  { n: '이목총명', need: [['매의 눈'], ['밝은 귀'], ['눈치 빠름', '꿰뚫어 보는 눈', '눈치 빠른 아이']], rule: P => P.age >= 20, line: '눈과 귀가 한꺼번에 열렸다.' },
  { n: '만독불침', need: [['독에 익은 손'], ['튼튼한 위장', '비위가 좋음', '아무거나 잘 먹음'], ['개코', '냄새에 민감함']], rule: P => P.age >= 25, line: '독이 더는 몸에 들지 않는다.' },
  { n: '불굴의 몸', need: [['털고 일어남', '궁지의 쥐'], ['집념', '끈기'], ['흉터투성이', '맞으며 자란 몸', '사선을 넘은 눈']], rule: P => P.age >= 25, line: '쓰러질 때마다 조금씩 더 단단해졌다.' },
  { n: '노강호', need: [['길 위의 사람'], ['잡학', '술벗이 많음'], ['사람을 잃어 본 마음', '패배를 아는 칼']], rule: P => P.age >= 40, line: '강호에서 볼 것은 다 보았다.' },
  { n: '일대종사', need: [['가르치는 눈'], ['한 우물', '꾸준함'], ['검심', '도심', '권심', '창심', '신검합일', '인도합일', '천재']], rule: P => P.realm >= 5 && P.age >= 45, line: '내 무공이 한 갈래의 길이 되었다.' },
];
function defOf(n) {
  const l = (G.TRAITS_ACQ || []).concat(G.TRAITS_LIFE || [], G.TRAITS_AGE || [], G.TRAITS || [], G.TRAITS_MINOR || []);
  return l.find(t => t.n === n);
}
G.TRAITS_LIFE = G.TRAITS_LIFE || [];
for (const t of EVO_NEW) if (!G.TRAITS_LIFE.some(x => x.n === t.n)) G.TRAITS_LIFE.push({ id: 'evo_' + t.n, n: t.n, e: t.e, fx: t.fx, how: '거듭남', lose: '-', tier: '후천', c: '후천', good: 1 });
// 큰 특성·작은 특성에서 데려온 것도 얻을 수 있게 후천 목록에 사본을 둔다
for (const [, [to]] of Object.entries(EVOLVE)) if (!G.TRAITS_LIFE.some(x => x.n === to)) { const d = defOf(to); if (d) G.TRAITS_LIFE.push(Object.assign({}, d, { id: 'evo_' + to, c: '후천', how: '거듭남' })); }
function addT(P, n) {
  const d = (G.TRAITS_LIFE || []).find(t => t.n === n) || defOf(n); if (!d) return null;
  const t = Object.assign({}, d); if (LIFE.traitClash) P.traits = P.traits.filter(x => !LIFE.traitClash([t], x)); P.traits.push(t); if (D.traitOn) D.traitOn(P, t); (P.tst = P.tst || {})[n] = { lv: 1, xp: 0 }; return t;
}
D.evolve = function (P) {
  const { say, J } = I();
  if (P.year - (P.flags.evoY ?? -99) < 3) return;
  for (const t of P.traits.slice()) {
    const e = EVOLVE[t.n], r = (P.tst || {})[t.n]; if (!e || !r || P.traits.some(x => x.n === e[0])) continue;
    // 34단계: 자라는 특성은 극에 닿고 묵은 뒤, 타고난 재능은 등급이 상 이상이고 오래 쓴 뒤(무기 재능은 그 병기술이 상급에 닿은 뒤) 거듭난다
    const gk = LIFE.TG ? LIFE.TG.kind(t) : 'grow', wg = WPN_TAL[t.n];
    const ok = gk === 'grow' ? (r.lv >= 4 && r.xp >= 55 && P.age >= 16) : gk === 'fixed' ? (wg ? ((P.wpn || {})[wg] || 0) >= 85 && P.realm >= 3 : r.lv >= 3 && r.xp >= 40 && P.age >= 18) : false;
    if (!ok) continue;
    P.traits = P.traits.filter(x => x !== t); delete P.tst[t.n];
    const nt = addT(P, e[0]); if (!nt) { P.traits.push(t); continue; }
    if (LIFE.TG) LIFE.TG.set(P, nt, Math.max(2, r.lv - 1)); // 34단계: 거듭난 특성은 한 칸 낮은 등급에서 이어 간다(극 → 상)
    P.flags.evoY = P.year;
    say(P, `<b>「${t.n}」${J(t.n, '이가').slice(-1)} 「${e[0]}」${J(e[0], '으로').slice(e[0].length)} 거듭났다.</b> ${e[1]}`, 'big');
    P.events.push(`${P.age}세에 ${I().J('「' + t.n + '」', '이가')} ${I().J('「' + e[0] + '」', '으로')} 거듭났다`);
    return;
  }
  for (const f of FUSE) {
    if (P.traits.some(t => t.n === f.n)) continue;
    if (!f.need.every(g => any(P, g)) || !f.rule(P)) continue;
    if (!addT(P, f.n)) continue;
    P.flags.evoY = P.year;
    const parts = f.need.map(g => g.find(n => P.traits.some(t => t.n === n))).map(n => `「${n}」`).join(', ');
    say(P, `<b>${parts}${J(parts, '이가').slice(-1)} 하나로 모여 「${f.n}」${J(f.n, '이가').slice(-1)} 되었다.</b> ${f.line}`, 'big');
    P.events.push(`${P.age}세에 「${f.n}」에 이르렀다`);
    return;
  }
};
// ---------- 살며 얻는 특성(추가) ----------
const LIFE_MORE = [
  { n: '굳은살 박인 손', e: '열 해를 넘게 같은 동작을 되풀이했다. 정교·근력 판정 +6', fx: { check: { 정교: 6, 근력: 6 } }, how: '열 해 넘게 수련', good: 1, rule: P => ((P.cnt || {}).운기년 || 0) >= 10, p: 0.4, why: '손바닥의 굳은살이 칼자루 모양으로 굳었다.' },
  { n: '흉터투성이', e: '큰 상처를 세 번 넘게 입었다. 위협 +10, 풍모 판정 -3', fx: { check: { 위협: 10, 풍모: -3 } }, how: '중상 세 번', good: 2, rule: P => ((P.cnt || {}).중상 || 0) >= 3, p: 0.6, why: '몸에 남은 칼자국이 셋을 넘었다. 낯선 사람이 먼저 눈을 피한다.' },
  { n: '사선을 넘은 눈', e: '생사결을 여러 번 넘겼다. 목숨을 건 싸움에서 기세 +10, 의지 판정 +5', fx: { resolve: 10, check: { 의지: 5 } }, how: '생사결 다섯 번', good: 1, rule: P => ((P.cnt || {}).생사결 || 0) >= 5, p: 0.5, why: '죽음 앞에서 눈을 감지 않게 되었다.' },
  { n: '길 위의 사람', e: '여러 해 떠돌았다. 수읽기·지속 판정 +5, 병에 덜 걸린다', fx: { check: { 수읽기: 5, 지속: 5, 회복: 4 } }, how: '유람 여섯 해', good: 1, rule: P => ((P.cnt || {}).유람 || 0) >= 6, p: 0.5, why: '어느 객잔에서 자든 잠이 온다. 길이 집이 되었다.' },
  { n: '돈 냄새', e: '큰돈을 만져 보았다. 장사·흥정 판정 +8', fx: { check: { 흥정: 8, 장사: 8, 지략: 3 } }, how: '천 냥을 모음', good: 1, rule: P => P.wealth >= 1000, p: 0.4, why: '어디에 돈이 고이는지 눈에 보인다.' },
  { n: '외톨이 칼', e: '곁에 아무도 두지 않고 칼만 쥐었다. 싸움 +5, 인연이 덜 생긴다', fx: { check: { 싸움: 5 }, bond: { rate: 0.8 } }, how: '서른 넘어 곁에 사람이 없고 다섯을 벰', good: 2, rule: P => P.age >= 30 && (P.kills || 0) >= 5 && !P.bonds.some(b => b.alive && b.rels.some(r => ['배우자', '벗', '의형제', '정인', '제자'].includes(r))), p: 0.4, why: '아무도 곁에 두지 않았다. 칼이 유일한 벗이다.' },
  { n: '정 많은 손', e: '남의 일에 여러 번 나섰다. 인연이 잘 생기고 협행 판정 +5', fx: { bond: { rate: 1.2 }, check: { 협행: 5, 성품: 3 } }, how: '협행 열 번', good: 1, rule: P => ((P.deeds || {}).협행 || 0) >= 10, p: 0.5, why: '도와준 사람들이 길에서 먼저 인사를 한다.' },
  { n: '패배를 아는 칼', e: '여러 번 지고도 살아남았다. 실전에서 얻는 것 ×1.15', fx: { real: { mul: 1.15 }, check: { 싸움: 3 } }, how: '열 번 넘게 지고 살아남음', good: 1, rule: P => (P.fights || 0) - (P.wins || 0) >= 10, p: 0.4, why: '지는 법을 알게 되자 덜 지게 되었다.' },
  { n: '명검의 주인', e: '이름 있는 병기를 오래 썼다. 싸움 +6', fx: { check: { 싸움: 6 } }, how: '좋은 병기를 다섯 해 씀', good: 1, rule: P => (P.weapon || 0) >= 3 && ((P.cnt.명검년 = (P.cnt.명검년 || 0) + 1) >= 5), p: 0.5, why: '칼이 손의 일부가 되었다.' },
  { n: '가르치는 눈', e: '제자를 여럿 길렀다. 남을 가르치는 판정 +10, 이해 +3', fx: { check: { 가르침: 10, 이해: 3 } }, how: '제자 셋', good: 1, rule: P => (P.disciples || 0) >= 3, p: 0.5, why: '제자의 잘못을 보다가 내 잘못을 보게 되었다.' },
  { n: '술벗이 많음', e: '술자리를 자주 했다. 인연이 잘 생기고, 술 판정 +8', fx: { bond: { rate: 1.15 }, check: { 술: 8 } }, how: '술자리 열 번', good: 2, rule: P => ((P.deeds || {}).술 || 0) >= 10, p: 0.5, why: '어느 고을에 가도 같이 마실 사람이 있다.' },
  { n: '독에 익은 손', e: '독공을 오래 다뤘다. 독 판정 +10, 독에 덜 상한다', fx: { check: { 독: 10, 회복: 3 } }, how: '독공을 다섯 해 익힘', good: 1, rule: P => { const m = I().mainArt(P); return !!m && /독/.test(m.def.k) && ((P.cnt.독공년 = (P.cnt.독공년 || 0) + 1) >= 5); }, p: 0.5, why: '손끝이 독을 먼저 안다.' },
  { n: '굶주림을 아는 몸', e: '여러 해 굶주렸다. 지속·체력 판정 +5, 돈 앞에서 흔들린다', fx: { check: { 지속: 5, 체력: 5, 흥정: -3 } }, how: '세 해 넘게 굶주림', good: 2, rule: P => ((P.cnt || {}).굶주림 || 0) >= 3, p: 0.5, why: '배고픔을 오래 겪은 몸은 쉽게 쓰러지지 않는다.' },
  { n: '한 우물', e: '한 무공만 오래 팠다. 수련 ×1.15', fx: { train: { mul: 1.15 } }, how: '무공 하나를 대성하고 다른 무공을 셋 아래로', good: 1, rule: P => P.arts.length <= 3 && P.arts.some(a => I().s12(a) >= 12), p: 0.5, why: '한 가지를 끝까지 판 사람만 아는 것이 있다.' },
  { n: '잡학', e: '무공을 여럿 익혔다. 깨달음 ×1.1, 수읽기 +4', fx: { enlight: { mul: 1.1 }, check: { 수읽기: 4 } }, how: '무공 여덟', good: 1, rule: P => P.arts.length >= 8, p: 0.5, why: '여러 무공을 기웃거린 끝에 서로 닮은 이치가 보였다.' },
  { n: '사람을 잃어 본 마음', e: '가까운 사람을 여럿 떠나보냈다. 의지 +6, 인연이 덜 생긴다', fx: { check: { 의지: 6 }, bond: { rate: 0.85 } }, how: '가까운 이 셋을 잃음', good: 2, rule: P => P.bonds.filter(b => !b.alive && b.rels.some(r => ['가족', '배우자', '벗', '의형제', '정인', '스승', '제자'].includes(r))).length >= 3, p: 0.4, why: '세 번째 무덤 앞에서 더는 울지 않았다.' },
];
G.TRAITS_LIFE = G.TRAITS_LIFE || [];
for (const t of LIFE_MORE) if (!G.TRAITS_LIFE.some(x => x.n === t.n)) G.TRAITS_LIFE.push({ id: 'lm_' + t.n, n: t.n, e: t.e, fx: t.fx, how: t.how, lose: '-', tier: '후천', c: '후천', good: t.good });
D.lifeMore = function (P) {
  const { hasTrait, gainTrait } = I();
  if (!P.cnt) P.cnt = {};
  if (P.flags.gainY === P.year || P.year - (P.flags.lmY ?? -99) < 2) return;
  for (const t of LIFE_MORE) { if (hasTrait(P, t.n)) continue; let ok = false; try { ok = t.rule(P); } catch (e) { ok = false; } if (ok && P.R() < t.p && gainTrait(P, t.n, t.why)) { P.flags.lmY = P.year; return; } }
};
D.acq = function (P, sch) {
  if (D.skip && D.skip.includes('acq')) return;
  const { hasTrait, gainTrait, loseTrait, oldAge, pk, relPeople } = I();
  const c = P.cnt || (P.cnt = {});
  if (P.age >= 8) { D.traitStages(P, sch); D.evolve(P); D.lifeMore(P); }
  if (sch.cnt.운기 || sch.cnt.수련 || sch.cnt.폐관) c.운기년 = (c.운기년 || 0) + 1;
  if (P.age >= 50 && ['수련', '폐관'].includes(P.plan)) c.노수련 = (c.노수련 || 0) + 1; else if (P.age >= 50) c.노수련 = 0;
  // 뒤집기(해마다)
  const base = n => (c['fb:' + n] ??= (c.생사승 || 0));
  if (hasTrait(P, '술이 약함') && (P.deeds.술 || 0) >= 3) flipTrait(P, '술이 약함');
  else if (hasTrait(P, '길치') && (c.유람 || 0) >= 6) flipTrait(P, '길치');
  else if ((hasTrait(P, '새가슴') || hasTrait(P, '긴장하면 굳음')) && [...P.ach].some(a => /입상|우승/.test(a))) flipTrait(P, hasTrait(P, '새가슴') ? '새가슴' : '긴장하면 굳음');
  else if (hasTrait(P, '칼이 두려움') && (c.생사승 || 0) - base('칼이 두려움') >= 2) flipTrait(P, '칼이 두려움');
  else if (hasTrait(P, '비위가 약함') && (c['업:doctor'] || 0) >= 3) flipTrait(P, '비위가 약함');
  else if (hasTrait(P, '피공포증') && (P.kills || 0) >= 3) flipTrait(P, '피공포증');
  else if (hasTrait(P, '겁') && (c.생사승 || 0) - base('겁') >= 3) flipTrait(P, '겁');
  if (hasTrait(P, '칼날의 악몽')) { if (P.closed || P.plan === '요양' || P.flags.retired) c.악몽쉼 = (c.악몽쉼 || 0) + 1; if (c.악몽쉼 >= 3) flipTrait(P, '칼날의 악몽'); }
  // 나이 특성: 해마다 하나까지
  const oa = oldAge(P);
  for (const [n, f, p] of AGE_RULES) {
    if (hasTrait(P, n) || !f(P, oa)) continue;
    const pr = typeof p === 'function' ? p(P) : p;
    if (P.R() >= pr) continue;
    const why = (oa - P.age >= 5 && hasTrait(P, '단명 집안') ? '단명한 집안의 내림이 몸에 일찍 찾아왔다. ' : '') /* 이른 노화를 집안 내림과 잇는다(원장 L-A386) */ + pk(P, (G.AGE_SCENES || {})[n] || ['나이가 들었다.']);
    if (gainTrait(P, n, why)) { st(P).ageGain = (st(P).ageGain || 0) + 1; break; }
  }
  // 나이 특성이 떨어지는 조건
  if (hasTrait(P, '외로운 늘그막') && P.bonds.some(b => b.alive && b.met >= P.year - 1 && b.rels.some(r => ['벗', '의형제', '제자', '정인', '배우자'].includes(r)))) loseTrait(P, '외로운 늘그막', '늘그막에 곁을 지킬 사람이 생겼다.');
  if (hasTrait(P, '지난 영광') && P.fame >= P.fameMax * 0.7) loseTrait(P, '지난 영광', '이름이 다시 오르내린다.');
  if (hasTrait(P, '회한') && !relPeople(P, ['원수']).some(b => b.alive) && !(P.flags.expelled && !P.flags.expelHealed)) flipTrait(P, '회한');
  if (hasTrait(P, '흩어지는 내공')) P.qi *= 0.97;
};
D.yearEnd = function (P, sch) {
  const { say, J, pk } = I();
  // 초기 특전 「노잣돈」·「기본기」
  const coin = (P.opts && P.opts.startCoin) | 0;
  if (coin && P.age === 15 && !P.flags.startCoin) {
    P.flags.startCoin = 1; const amt = [0, 20, 50, 150][coin]; P.wealth += amt;
    say(P, `성인식 날 아침, 집에서 노잣돈 ${['', '스무', '쉰', '백오십'][coin]} 냥을 꾸려 주었다.${coin >= 2 ? ' 먼 친척 앞으로 쓴 소개 편지도 한 통 들려 주었다.' : ''} "몸조심해라."`, 'bond');
    if (coin >= 2) P.flags.letter = 1;
  }
  const basic = (P.opts && P.opts.startBasic) | 0, bAge = basic >= 2 ? 6 : 8;
  if (basic && P.age === bAge && !P.arts.length && !P.flags.startBasic) {
    P.flags.startBasic = 1;
    // 어디서 누구에게서 본 것인지 장면으로 먼저 보인다(2026-12-16 사용자: 여섯 살에 무관 담장 너머로 엿본 무공이 맥락 없이 생긴다. 교도 마을에 무관 담장이 왜 있나)
    const fam = (I().familyOf ? I().familyOf(P) : []).filter(b => b.alive !== false && !b.apart && !b.missing);
    const sib = fam.find(b => (b.rels || []).includes('형제자매') && (b.age || 0) >= P.age + 3), dad = fam.find(b => (b.rels || []).includes('아버지') && (b.martial || (b.realm || 0) > 0));
    const home = P.member ? I().facDef(P.member.fid) : null, og = P.origin || {}, jf = og.join && I().facDef(og.join[0]);
    const cult = [home, jf].some(f => f && (f.t === '마' || (f.t === '암' && f.rel === '마')));
    const sibW = sib ? (sib.sex === 'f' ? (P.sex === 'f' ? '언니' : '누나') : (P.sex === 'f' ? '오빠' : '형')) : '';
    const scenes = [];
    if (sib) scenes.push([`새벽마다 마당에서 ${sibW} ${J(sib.name, '이가')} 같은 동작을 되풀이했다. 나는 부엌 문 뒤에서 그것을 따라 했다. 사흘째 되던 날 ${J(sib.name, '이가')} 돌아보더니 혀를 찼다. "그렇게 하면 허리 나간다. 이리 와 봐." 그날부터 ${sibW} 옆에 섰다.`, `${sibW}에게서 배운 동작을 날마다 되풀이하며 익히기 시작했다`]);
    if (dad) scenes.push([`아버지 ${J(dad.name, '이가')} 장작을 패다 말고 나를 불렀다. "손이 남는구나. 이거나 해 봐라." 아버지가 보여 준 것은 무인이 처음 배우는 숨쉬기와 자세였다.`, '아버지가 보여 준 동작을 날마다 되풀이하며 익히기 시작했다']);
    if (cult) scenes.push(['교도 마을 공터에서 교의 어른이 큰아이들을 모아 자세를 가르쳤다. 나는 담벼락에 붙어 서서 보았다. 어른이 나를 보더니 손짓했다. "보기만 할 거면 가라. 할 거면 줄 끝에 서라."', '공터 줄 끝에 서서 큰아이들 동작을 따라 하며 익히기 시작했다']);
    if (!cult) scenes.push(['장터에서 떠돌이 무사가 동전을 받고 칼춤을 보였다. 사람들이 흩어진 뒤에도 나는 남아 있었다. 무사가 웃었다. "따라 해 보고 싶으냐. 처음 세 동작만이다. 나머지는 돈 내고 배워라."', '떠돌이 무사가 보여 준 세 동작을 날마다 되풀이하며 익히기 시작했다']);
    const [scene, how] = pk(P, scenes); say(P, scene, 'big');
    for (let n = 0; n < (basic >= 3 ? 2 : 1); n++) {
      const def = I().pickArtDef(P, 0); if (!def) break;
      const a = I().learn(P, def, n ? '그 곁에서 본 다른 동작도 따라 하며 익히기 시작했다' : how);
      if (a && basic >= 2) { a.sung = I().artMax(def) * (basic >= 3 ? 5 : 3) / 12; if (a.cmo) a.cu = Math.ceil(a.sung - 1e-9); }
    }
    if (basic >= 2) say(P, `해가 바뀌도록 아침저녁으로 같은 동작을 되풀이했다. 몸이 먼저 기억한다.`, 'art');
  }
  // 손주는 혼인한 자식에게서 실제 인물로만 생긴다(engine/romance.js). 여기서 따로 세던 숫자는 혼인 확인이 없어 혼인 안 한 자식의 손주를 만들었다(2026-12-15 QA)
  // 빚: 해마다 이자
  if (P.debt) P.debt = Math.round(P.debt * 1.1);
};
// 이 파일은 데이터보다 뒤, life.js 바로 뒤에 불러야 한다
})(typeof window !== 'undefined' ? window : globalThis);

// ---------- 선택지 힌트(2026-12-01 사용자 요청): 모두에게 보이지 않는다 ----------
// 판정·스탯 이름을 말하는 힌트는 지운다. 일의 결과를 짐작하는 힌트는 눈치(지략·수읽기와 눈치 특성)가 있어야 보이고, "~것 같다" 말투로 바꾼다.
// 값(냥)·싸움의 승산(기감)·이미 아는 사실(시험 형식)은 그대로 둔다.
(function () {
  const LIFE = (typeof window !== 'undefined' ? window : globalThis).LIFE, D = LIFE.D;
  const MECH = /판정|근골|오성|심성|풍모|지략|순발|실전|이해|성품|의지|반응|학식|수읽기|체력|정교|자질|^대결$|^싸움$|^생사결$|무리 싸움|도주/;
  const KEEP = /냥|^\d|이길 만하다|팽팽하다|어렵다|승산|가늠할 수 없다|방심할 수 없다|돈이 모자라다/;
  const GUESS = {
    '지면 달아날 틈을 본다': '지더라도 달아날 틈은 있을 것 같다', '의지가 받쳐야 한다': '마음이 버텨 주지 않으면 흔들릴 것 같다', '함께 죽을 각오': '살아 돌아오기 어려울 것 같다',
    '지금 소속과 맡을 일을 고려한다': '지금 몸담은 곳과 부딪칠 것 같다', '시험에 합격하면 말단부터 시작': '붙더라도 말단부터일 것 같다',
    '보수는 크지만 악명이 남는다': '돈은 되겠지만 뒤가 구릴 것 같다', '도주·실패 시 나포 또는 죽음': '잡히면 끝일 것 같다',
    '실패하면 부상·가족 피해': '자칫하면 식구가 다칠 것 같다', '더 어려운 판정': '혼자 몸보다 훨씬 힘들 것 같다', '가족을 돌볼 여유가 없다': '식구를 챙길 겨를이 없을 것 같다',
    '거래가 깨질 수도 있다': '저쪽이 약속을 지킬지 모르겠다', '실패하면 나포·죽음 위험': '들키면 살아 나오기 어려울 것 같다',
    '실패하면 처벌·죽음': '붙잡히면 목숨이 위태로울 것 같다', '부상 위험': '몸이 상할 것 같다', '시험·기존 소속 상실': '받아 준다면 지금 소속은 잃을 것 같다',
    '지략·도주 실패 시 추격': '들키면 쫓길 것 같다', '협상 실패 가능': '돈을 받고도 놓아줄지 모르겠다', '패배하면 죽음·나포': '지면 살아남기 어려울 것 같다',
    '쫓길 수 있다': '쫓는 사람이 있을 것 같다', '몸값을 모은다': '몸값을 모으는 데 오래 걸릴 것 같다', '도망 노비가 된다': '도망 노비로 쫓길 것 같다',
    '몇 해 뒤를 따른다': '몇 해는 따라다녀야 할 것 같다', '사문의 일을 맡는다': '사문의 일이 쌓일 것 같다',
    '세 번 싸운다': '여러 번 칼을 맞대야 할 것 같다', '명성이 깎인다': '이름에 흠이 갈 것 같다', '명성이 조금 깎인다': '이름에 조금 흠이 갈 것 같다',
    '다른 고을로 떠난다': '이 고을을 떠나야 할 것 같다', '몸이 버텨야 한다': '몸이 버텨 줄지 모르겠다',
    '악명이 조금 붙을 수 있다': '좋은 소리는 못 들을 것 같다', '협명': '좋은 소문이 날 것 같다', '받아 줄지는 모른다': '받아 줄지는 모르겠다', '만나서 정한다': '만나 봐야 알 것 같다',
    '생사를 함께한다': '죽을 때까지 함께 가야 할 것 같다', '자식이 제자가 된다': '자식이 내 길을 따를 것 같다', '무림과는 먼 길': '칼과는 먼 길로 갈 것 같다',
    '깨달음의 계기': '무언가 깨칠 것 같다', '시험이 있다': '쉽게 받아 주지는 않을 것 같다', '비무. 지더라도 배운다': '지더라도 배울 것이 있을 것 같다',
    '수하가 된다': '내 사람이 될 것 같다', '머릿수가 줄 수 있다': '사람을 잃을 것 같다', '동맹이 깨진다': '동맹이 깨질 것 같다',
    '입을 다문다': '이 일은 묻어 두어야 할 것 같다', '남몰래 한 일': '남이 알면 곤란할 것 같다', '남몰래 한 일이 늘어난다': '숨길 일이 하나 더 생길 것 같다', '드러난다': '감춘 일이 드러날 것 같다',
    '쫓는 자들과 부딪칠 수 있다': '쫓는 자들과 부딪칠 것 같다', '사례가 걸려 있다': '사례가 있을 것 같다', '사이가 멀어진다': '사이가 멀어질 것 같다', '정파에 알린다': '정파 사람들이 알게 될 것 같다',
    '사례가 올 것이다': '사례가 올 것 같다', '그 세가와 틀어진다': '그 세가와 틀어질 것 같다', '큰돈': '돈이 많이 들 것 같다', '돈과 학식': '돈도 들고 공부도 해야 할 것 같다',
    '앙금이 남는다': '앙금이 남을 것 같다', '단서를 조사한 뒤 결정한다': '좀 더 살피면 무언가 보일 것 같다', '정교·순발. 걸리면 큰일': '걸리면 큰일 날 것 같다',
    '강호를 떠나 조용히 산다': '강호와는 멀어질 것 같다', '속가 제자로 떠돈다': '사문 밖을 떠돌게 될 것 같다', '칼과 말을 배운다': '칼과 말을 배우게 될 것 같다',
    '낭인으로 강호를 떠돈다': '혼자 떠돌게 될 것 같다', '글공부로 벼슬길에': '붓으로 길을 찾게 될 것 같다', '절이나 도관에 든다': '속세와 멀어질 것 같다', '뒷골목 방회': '뒷골목에 발을 들일 것 같다',
  };
  const SUFFIX = [[/깎인다$/, '깎일 것 같다'], [/깨진다$/, '깨질 것 같다'], [/늘어난다$/, '늘어날 것 같다'], [/가까워진다$/, '가까워질 것 같다'], [/흔들린다$/, '흔들릴 것 같다'], [/틀어진다$/, '틀어질 것 같다'], [/된다$/, '될 것 같다'], [/진다$/, '질 것 같다'], [/있다$/, '있을 것 같다'], [/없다$/, '없을 것 같다']];
  const SHARP = { '눈치 빠름': 35, '꿰뚫어 보는 눈': 40, /* 눈치 빠름이 거듭난 것(2026-12-23 감사: 거듭나면 +35가 0이 되던 것) */ '눈치 빠른 아이': 25, '늙은 여우': 40, '노강호': 30, '강호 견문': 20, '전략가의 머리': 30, '육감': 20, '의심': 10, '의심의 눈': 10, '천하를 본 눈': 15, '똑똑함': 20, '천재': 25, '열린 귀': 20,
    '둔감': -30, '멍청함': -40, '경계선 지능': -30, '천치': -50, '순진함': -15, '세상 물정 모름': -20, '사람을 잘 믿음': -10, '귀가 얇음': -10, '노망기': -30 };
  // 22단계(docs/p22-events.md 4장): 같은 사건도 눈치에 따라 읽히는 것이 다르다.
  // 눈치 60 이상(스물다섯 살의 위 2할쯤)은 짐작으로, 85 이상은 확신으로 말한다. 거짓은 말하지 않는다: 실제로 있는 것만 읽는다
  D.readScene = function (P, t, npc, per, shown) {
    if (P.age < 10) return '';
    const sh = D.sharp(P), out = [], fight = (t.ch || []).some(c => c.c === '싸움');
    const stranger = npc && !(npc.rels || []).length && !npc.family;
    if (sh < 50) return '';
    // 상대가 어디 사람인지: 문장에 소속이 드러나지 않았을 때만
    if (stranger && npc.org && !npc.local && !fight && !String(t.s || '').includes(npc.org) && !String(shown || '').includes(npc.org) && !(P.member && (npc.fid === P.member.fid || (LIFE.facDef && (LIFE.facDef(P.member.fid) || {}).n === npc.org))) && !(npc.fid != null && npc.fid === P.homeFid)) { /* 내 사문 사람에게 「철검문 사람이 틀림없다」를 붙이지 않는다(2026-12-21 정독) */ /* 채워진 본문에 이미 소속이 나왔으면 짐작을 덧붙이지 않는다(2026-12-21 정독: 「석가장의 사냥터지기」 뒤에 「석가장 사람이 틀림없다」) */
      if (sh >= 85) out.push(`${npc.org} 사람이 틀림없다. 손에 밴 굳은살과 말끝의 버릇이 그렇다.`);
      else if (sh >= 60) out.push(`말씨와 차림새로 보아 ${npc.org} 쪽 사람인 것 같다.`);
    }
    // 상대가 감춘 사정
    if (npc && npc.secret && !npc.secret.shown && sh >= 70) out.push(sh >= 95 ? '웃는 얼굴 뒤에 감춘 사정이 있다. 언젠가 드러날 것이다.' : '웃는 얼굴 뒤에 무언가 감추고 있는 것 같다.');
    // 살펴볼 거리가 있는 사건: 아주 밝으면 단서를 바로 본다
    const own = ((typeof window !== 'undefined' ? window : globalThis).FORESIGHT || {})[t.id]; // 사건마다 쓴 도입부가 있으면 단서·반전 낌새는 그쪽이 말한다
    if (t.inspect && t.clue && !own) { if (sh >= 95) out.push(t.clue); else if (sh >= 65) out.push('자세히 보면 걸리는 데가 있을 것 같다.'); }
    // 반전의 낌새(미리 정해 둔 것만)
    if (P._twPre && sh >= 75 && !own) out.push(sh >= 100 ? '일이 말처럼 단순하지 않다. 뒤에 다른 사정이 숨어 있다.' : '일이 말처럼 단순하지는 않을 것 같다.');
    // 상대의 성정
    if (stranger && npc.temper && sh >= 65 && !fight && out.length < 2 && (LIFE.TEMPER_ADN || {})[npc.temper]) out.push(`${LIFE.TEMPER_ADN[npc.temper]} 사람 같다.`);
    return out.length ? `<div class="sense">${out.join(' ')}</div>` : '';
  };
  // 눈치: 지략·수읽기 바탕값(보통 사람 100 안팎)에 특성을 더한다. 열 살 아래는 거의 못 읽는다
  D.sharp = function (P) {
    const I = LIFE._in, base = Math.max(I.baseOf(P, '지략'), I.baseOf(P, '수읽기'));
    let s = base + P.traits.reduce((a, t) => a + (SHARP[t.n] || 0), 0);
    if (P.age < 10) s -= 40;
    // 살아온 경험(사람·길·큰일)만큼 더 읽는다(engine/heart.js)
    if (LIFE.H) s += LIFE.H.worldly(P) * 0.5;
    return s;
  };
  function guessOf(h) {
    if (GUESS[h]) return GUESS[h];
    for (const [re, to] of SUFFIX) if (re.test(h)) return h.replace(re, to);
    if (/(것 같다|모르겠다)$/.test(h)) return h;
    return null; // 짐작 말투로 바꿀 수 없는 힌트는 내지 않는다
  }
  D.hints = function (P, q) {
    if (!q || !Array.isArray(q.options)) return q;
    const p = Math.max(0.05, Math.min(0.95, (D.sharp(P) - 70) / 80)) * (LIFE.READ && LIFE.READ.depth ? Math.min(1, LIFE.READ.depth(P) / 0.45) : 1); // 눈치가 밝아도 겪은 만큼만(2026-12-09)
    const read = P.R() < p;
    // 2026-12-09 사용자: 짐작 글씨가 너무 자주 나오고 AI 같다 → 값(냥)만 늘 밝히고, 짐작은 한 물음에 많아야 하나, 그것도 가끔만 문장에 녹인다
    // 「앞으로 몇 해」의 길 설명은 짐작이 아니라 길의 내용이다. 그대로 둔다
    if (q.ask === '앞으로 몇 해') return q;
    const cand = [];
    const options = q.options.map((o, i) => {
      if (!Array.isArray(o) || !o[1]) return o;
      const h = String(o[1]), fore = o[2] === 'fore'; // fore: foresee.js 등이 이미 눈의 밝기로 지은 짐작
      if (/냥|돈이 모자라다/.test(h)) return [o[0], (h.replace(/\u241E/g, ' ').match(/[^.·]*(냥|돈이 모자라다)[^.·]*/) || [h])[0].trim()];
      if (!fore && (MECH.test(h) || !read)) return [o[0], ''];
      const g = fore ? (/\u241E/.test(h) ? (h.split('\u241E')[0].trim() ? h : '') : h) : KEEP.test(h) ? h : guessOf(h);
      if (g) cand.push([i, g]);
      return [o[0], ''];
    });
    let hh = 7; for (const ch of `${q.ask}|${P.year}|${P.month}|${q.options.length}`) hh = (hh * 31 + ch.charCodeAt(0)) >>> 0; // 난수 흐름은 건드리지 않는다
    const show = cand.length && hh % 100 < (q.major ? 45 : 22) ? cand[(hh >>> 8) % cand.length] : null;
    if (show) options[show[0]] = [options[show[0]][0], show[1]].concat(options[show[0]].slice(2));
    return Object.assign({}, q, { options });
  };
  const plainT = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  // 질문 본문은 고른 뒤에 본다: 엔진이 앞뒤 어디에도 같은 글을 남기지 않았을 때만 고른 줄 앞에 끼운다
  // 선택지 밑에 옅은 글씨(짐작)가 보였으면 기록에도 같이 남긴다: 「옵션 (짐작: …)」(2026-12-09)
  D.optRec = o => { if (!Array.isArray(o)) return plainT(o); const l = plainT(o[0]), h = o[1] ? plainT(LIFE.aptLabel ? LIFE.aptLabel(o[1]) : o[1]).split('␞').map(x => x.trim().replace(/[.。]\s*$/, '')).filter(Boolean).join('. ').split(/,\s*|·\s*(?=[^·]*[+−-]\d)/).filter(x => !/[+−-]\s*\d/.test(x)).join(', ') : ''; /* 기록에 「정 +6, 평판 −1」 같은 셈 숫자가 그대로 남았다(2026-12-16 정독). 셈 조각은 빼고 말만 남긴다 */ return !h ? l : GUESSY.test(h) ? `${l} (짐작: ${h})` : `${l} (${h})`; }; // 2026-12-16 사용자: 기록 내려받기에 선택지의 설명까지 다 남긴다
  const GUESSY = /(것 같|지도|듯하|성싶|것으로 보|것이다|공산|틀림없|분명|거다|모르겠|몰라|보인다|일이다|감이|가늠|무섭|세 보|상대가|상대다|기도가|호각|방심|낌새|기운|기색)/; // 짐작 말투인 귀띔만(계획 메뉴의 설명 글은 빼고)
  D.recAsk = function (P, v) {
    const card = P.log[P.log.length - 1];
    return { card, at: card ? card.lines.length : 0, last: card ? card.lines[card.lines.length - 1] : null, m: P.month || null, opts: Array.isArray(v.options) ? v.options.map(o => plainT(o[0])) : [], optsH: Array.isArray(v.options) ? v.options.map(D.optRec) : [] };
  };
  // 고를 수 있던 길 줄: 묶음을 열고 들어갔으면 그 걸음도 차례로 적는다
  const optLines = (rec, m) => (rec.trail || []).map(s => ({ t: `고를 수 있던 길: ${s.opts.join(' · ')} (연 것: ${s.pick})`, cls: 'opts', m })).concat([{ t: `고를 수 있던 길: ${(rec.optsH || rec.opts).join(' · ')}`, cls: 'opts', m }]);
  D.recPick = function (P, v, a, rec) {
    const card = rec.card; if (!card) return;
    const added = card.lines.slice(rec.at), add = [];
    const body = plainT(v.text), head = body.slice(0, 30);
    if (body && !card.lines.slice(Math.max(0, rec.at - 12)).some(l => plainT(l.t).includes(head))) add.push({ t: `【${plainT(v.ask)}】 ${v.text}`, cls: 'qtext', m: rec.m || P.month || null }); // 물은 달로 적는다(고른 뒤 엔진이 몇 달 더 흘러도)
    if (!added.some(l => l.cls === 'pick') && !(P._askSeq && card.lines.some(l => l.cls === 'pick' && l.q === P._askSeq))) {
      const pick = typeof a === 'string' ? a : rec.opts[a];
      if (pick || a != null) {
        add.push({ t: `▸ ${pick || a}`, cls: 'pick', m: rec.m || P.month || null, q: P._askSeq });
        if (rec.opts.length > 1) add.push(...optLines(rec, rec.m || P.month || null));
        P._optsRec = null;
      }
    }
    else if (rec.opts.length > 1) { // 엔진이 고른 줄만 남기고 선택지를 안 남겼으면 그 줄 바로 뒤에
      const k = added.findIndex(l => l.cls === 'pick'), nx = added[k + 1];
      if (k >= 0 && !(nx && nx.cls === 'opts')) card.lines.splice(rec.at + k + 1, 0, ...optLines(rec, added[k].m || null));
    }
    // 엔진이 질문 본문을 고른 뒤에야 남겼으면(찾아온 고수 둘, 탁발 노승 등) 고른 줄이 본문보다 먼저 찍혔다. 본문 줄 바로 뒤로 옮긴다(2026-12-09 QA)
    // 물은 자리: 그 사이 줄이 지워지거나 끼어들어 번호가 밀렸으면 물을 때 마지막 줄을 찾아 그 뒤에 둔다(2026-12-09 143세 생: 3월에 숨을 끊은 상대를 묻는 【쓰러진 상대】가 6월 줄 뒤에 찍혀 죽은 사람이 다시 나온 것처럼 보였다)
    let at = rec.at; if (rec.last && card.lines[rec.at - 1] !== rec.last) { const k = card.lines.indexOf(rec.last); if (k >= 0) at = k + 1; }
    if (head) { const j = added.findIndex(l => l.cls !== 'pick' && l.cls !== 'opts' && plainT(l.t).replace(/^【[^】]*】\s*/, '').startsWith(head.slice(0, 16))); if (j >= 0) at = rec.at + j + 1; } /* 본문 첫머리로 시작하는 줄만 본문의 되풀이로 본다. 「봇짐을 메고 강호를 떠돌기로…」 물음 본문이 결과 줄 「앞으로 두 해, 봇짐을 메고…」에 걸려 결과 뒤에 찍혔다(2026-12-20) */
    /* 물음 본문을 적는다면, 엔진이 따로 남긴 같은 첫머리 요약 줄(「장매가 돈을 빌리러 왔다.」)은 겹치니 뺀다(2026-12-15 정독) */
    if (add.length && add[0].cls === 'qtext') for (const l of added) { const x = plainT(l.t).trim(); if (x.length >= 6 && !['pick', 'opts', 'qtext'].includes(l.cls) && (body.startsWith(x) || l.cls === 'intro' /* 인연 사건의 장면 요약(heart.js echo)도 본문과 겹친다: 「장매가 남풍관 빚에 쫓겼다」 */)) { const k = card.lines.indexOf(l); if (k >= 0) { card.lines.splice(k, 1); if (k < at) at--; } } }
    if (add.length) card.lines.splice(at, 0, ...add);
  };
  // 모든 질문은 LIFE.run을 지난다. 여기서 한 번에 거른다
  const run0 = LIFE.run;
  LIFE.run = function* (P) {
    const g = run0(P); let r = g.next();
    while (!r.done) {
      let v = r.value && r.value.ask && r.value.options ? D.hints(P, r.value) : r.value, keep = null;
      // 몸과 머리가 막는 길은 어느 질문에서든 뺀다(벙어리의 '묻는다' 등). 다 막히면 그대로 둔다. 고른 번호는 원래 번호로 돌려준다
      if (v && v.ask && Array.isArray(v.options) && v.options.length > 1 && LIFE.traitBlocked) {
        const k = v.options.map((o, i) => i).filter(i => !LIFE.traitBlocked(P, v.options[i][0]));
        if (k.length && k.length < v.options.length) { keep = k; v = Object.assign({}, v, { options: k.map(i => v.options[i]) }); if (LIFE.V3) v = LIFE.V3.recountMenu(v); }
      }
      // 기록에 고를 수 있던 길을 남긴다(2026-12-03 사용자 요청: 기록만 보고도 그때 무엇을 고를 수 있었는지 알게). 고른 줄(▸) 바로 뒤에 붙는다
      if (v && v.ask && typeof v.text === 'string' && LIFE.senseFix) { const t2 = LIFE.senseFix(P, v.text); if (t2 !== v.text) v = Object.assign({}, v, { text: t2 }); }
      /* 고를 길의 글도 같은 고침을 거친다. 마교 아이의 본문은 「교의 글선생」인데 길은 「훈장님께」로 남았다(2026-12-16 정독) */
      if (v && v.ask && Array.isArray(v.options) && LIFE.senseFix) { let ch = false; const o2 = v.options.map(o => { if (Array.isArray(o) && typeof o[0] === 'string') { const a = LIFE.senseFix(P, o[0]); if (a !== o[0]) { ch = true; return [a].concat(o.slice(1)); } } else if (typeof o === 'string') { const a = LIFE.senseFix(P, o); if (a !== o) { ch = true; return a; } } return o; }); if (ch) v = Object.assign({}, v, { options: o2 }); }
      if (v && v.ask && Array.isArray(v.options) && v.options.length > 1) { if (!P._askN || P._askN.y !== P.year) P._askN = { y: P.year, n: 0 }; P._askN.n++; } // 한 해에 받은 질문 수: 붐비는 해에는 곁가지 사건을 덜 꺼낸다
      P._optsRec = v && v.ask && Array.isArray(v.options) && v.options.length > 1 ? v.options.map(D.optRec) : null;
      // QA(2026-12-09 사용자: 이벤트의 선택·대화가 기록에 전부 나와야 한다): 질문 본문과 고른 것을 엔진이 안 남겼으면 여기서 남긴다
      const rec = v && v.ask && !v.notice ? D.recAsk(P, v) : null;
      if (rec) P._askSeq = (P._askSeq || 0) + 1;
      P._shown = null; P._shownTrail = null;
      const a = yield v;
      if (rec && P._shown) { rec.optsH = P._shown; rec.trail = P._shownTrail; } P._shown = null; P._shownTrail = null; // 실제로 뜬 목록(engine/record.js)
      r = g.next(keep && a != null && keep[a] != null ? keep[a] : a);
      if (rec) D.recPick(P, v, a, rec);
      P._optsRec = null; // 이 물음의 「고를 수 있던 길」은 이 물음의 답 사이에서만 쓴다. 남은 것이 다음 물음의 ▸ 뒤에 붙지 않게(2026-12-15 감사)
    }
    return r.value;
  };
})();
