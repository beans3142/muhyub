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
  for (const c of fxAll(P, 'check')) for (const [k, w] of Object.entries(c)) {
    if (typeof w !== 'number' || k === '싸움' || k === '비무') continue;
    const parts = k.split(/[·:, ]/);
    const hit = (words && parts.some(z => z.length >= 2 && words.includes(z))) || (ak && k.includes('·') && parts.includes(ak));
    if (hit) { v += w / 2; const h = P.ckHit || (P.ckHit = {}); h[k] = (h[k] || 0) + 1; }
  }
  return v;
};
D.fightMul = function (P, opts) {
  const { hasTrait } = I();
  if (opts.lethal && hasTrait(P, '마지막 불꽃') && !P.flags.flameUsed) { P.flags.flameUsed = 1; P.flags.flameY = P.year; I().say(P, '늙은 몸에서 마지막 불꽃이 솟았다. 젊은 날보다 빠른 칼이 나갔다.', 'big'); return 1.5; }
  if (hasTrait(P, '취중 고수') && (P.deeds.술 || 0) > 0 && P.R() < 0.3) return 1.08;
  return 1;
};

// ---------- 2-2 특성이 여는 선택지 ----------
D.traitChoices = function (P, t, chs, npc) {
  if (D.skip && D.skip.includes('tc')) return [];
  const { hasTrait, cond } = I();
  const text = [t.n, t.s, t.at, ...chs.map(c => c.t)].join(' ');
  const fightOk = chs.some(c => c.c === '싸움');
  const l = (G.TRAIT_CHOICES || []).filter(c => hasTrait(P, c.tr) && c.on.test(text) && (c.c !== '싸움' || fightOk) && (!c.need || cond(P, c.need, npc)) && !chs.some(x => x.t === c.t));
  if (!l.length) return [];
  const c = I().pk(P, l); st(P).tcShown++;
  return [Object.assign({}, c, { t: `${c.t} 「${c.tr}」`, _sit: t._sit })];
};

// ---------- 결과 뒤: 씨앗·의뢰 반전·특성 선택지 통계 ----------
D.afterTpl = function* (P, t, c, stage, npc, month) {
  const { addHook, hasTrait, pk } = I();
  if (c.traitCh) st(P).tcPick++;
  // 2-17 스승을 얻은 사건 뒤 드물게: 스승이 사문을 등진 사람이었다
  if (npc && npc.rels.includes('스승') && (c.ok || []).includes('rel:스승') && P.R() < 0.06) I().gainTrait(P, '배신자의 제자', `알고 보니 ${npc.name}은 사문을 등지고 나온 사람이었다.`);
  // 살인 뒤 고을을 떠야 할 때: 쫓기는 과거
  if (P.wanted > P.year && !I().hasTrait(P, '쫓기는 과거') && P.R() < 0.3) I().gainTrait(P, '쫓기는 과거', '관아의 방이 붙었다. 이제 쫓기는 몸이다.');
  if (c.seed && npc && !npc.family && !npc.saga) {
    const p = c.seed.p * (c.seed.k === '연' && hasTrait(P, '은혜는 반드시 갚음') ? 1.5 : 1);
    if (P.R() < p && (P.hooks || []).filter(h => h.k === '앙금' || h.k === '연').length < 3) { addHook(P, { k: c.seed.k, n: npc, due: P.year + c.seed.a + Math.floor(P.R() * (c.seed.b - c.seed.a + 1)), why: `「${t.n}」 때 ${c.seed.k === '연' ? '도와준 일' : '외면한 일'}` }); st(P).seeds++; }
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
D.traitOn = function (P, t) {
  const sv = t.fx && t.fx.stat; if (!sv || !P.apt) return;
  P.aptFx = P.aptFx || {}; if (P.aptFx[t.n]) return;
  const d = {}; for (const [k, v] of Object.entries(sv)) if (k in P.apt) { const b = P.apt[k]; P.apt[k] = I().clamp(b + v, 15, 100); d[k] = P.apt[k] - b; }
  P.aptFx[t.n] = d;
};
D.traitOff = function (P, n) { const d = P.aptFx && P.aptFx[n]; if (!d) return; for (const [k, v] of Object.entries(d)) P.apt[k] -= v; delete P.aptFx[n]; };
function traitDef(n) { for (const k of ['TRAITS', 'TRAITS_MINOR', 'TRAITS_ACQ', 'TRAITS_EVENT', 'TRAITS_LIFE', 'TRAITS_AGE', 'TRAITS_COND']) { const t = (G[k] || []).find(x => x.n === n); if (t) return t; } return null; }
D.traitDef = traitDef;
function flipTrait(P, n) {
  const { hasTrait, say, J } = I();
  if (!hasTrait(P, n)) return false;
  const f = (G.TRAIT_FLIPS || {})[n];
  D.traitOff(P, n); P.traits = P.traits.filter(t => t.n !== n);
  say(P, `${f ? f.s + ' ' : ''}「${n}」${J(n, '이가').slice(-1)} 사라졌다.`, 'ok');
  if (f && f.to && !hasTrait(P, f.to)) { const t = traitDef(f.to); if (t) { P.traits.push(t); D.traitOn(P, t); say(P, `<b>「${f.to}」</b>${J(f.to, '이가').slice(-1)} 몸에 붙었다.`, 'big'); } }
  (P.flips = P.flips || []).push(n); P.events.push(`${P.age}세에 「${n}」을 넘어섰다`);
  return true;
}
D.flipTrait = flipTrait;
// 새 효과: flip:특성, hook:종류:최소:최대, blade:fix|pass|lose|name, jail:년, debt:냥, trait+:이름(확률 없이 특성), grand+1
D.fx = function (P, e, npc, t) {
  let m;
  if ((m = e.match(/^flip:(.+)$/))) return flipTrait(P, m[1]);
  if ((m = e.match(/^hook:([^:]+):(\d+):(\d+)$/))) { if (npc && !npc.family) { I().addHook(P, { k: m[1], n: npc, due: P.year + +m[2] + Math.floor(P.R() * (+m[3] - +m[2] + 1)), why: t ? `「${t.n}」 때의 일` : '그때의 일' }); st(P).seeds++; } return true; }
  if ((m = e.match(/^blade:(.+)$/))) { bladeFx(P, m[1]); return true; }
  if (e === 'jail:0') { if (P.jail) { P.jail = 0; I().say(P, '옥을 나왔다. 햇빛이 눈을 찔렀다.', 'big'); } return true; }
  if ((m = e.match(/^jail:(\d+)$/))) { P.jail = +m[1]; st(P).jailed = 1; I().say(P, `옥에 갇혔다. ${m[1]}년을 살아야 한다.`, 'ng'); P.events.push(`${P.age}세에 옥에 갇혔다`); return true; }
  if ((m = e.match(/^debt\+(\d+)$/))) { P.debt = (P.debt || 0) + +m[1]; I().gainTrait(P, '빚진 몸', `${I().money(+m[1])}의 빚을 졌다.`); return true; }
  if (e === 'debt:pay') { if (P.debt && P.wealth >= P.debt) { P.wealth -= P.debt; P.debt = 0; flipTrait(P, '빚진 몸'); } return true; }
  if (e === 'wanted') { P.wanted = P.year + 3; return true; }
  if (e === 'unwanted') { P.wanted = 0; return true; }
  if (e === 'grand+1') { P.grandkids = (P.grandkids || 0) + 1; return true; }
  if (e === 'retire') { P.flags.retired = true; return true; }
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
    const lead = `${ago}년 전 ${h.why}. ${J(who, '이가')} 그 일을 잊지 않고 찾아왔다.`;
    const r = P.R();
    if (r < 0.3) { say(P, `${lead} 귀한 소식을 귀띔해 주고 갔다.`, 'bond', mo); yield* applyFx(P, ['rumor:any']); }
    else if (r < 0.5 && (P.wounds || []).length) { say(P, `${lead} 구하기 어려운 약을 들고 왔다.`, 'bond', mo); treatWound(P, 0.3, '상처가 한결 나아졌다.'); }
    else if (r < 0.75) { const w = 10 + Math.floor(P.R() * 30); P.wealth += w; say(P, `${lead} "그때 받은 것에 비하면 작습니다." ${money(w)}을 놓고 갔다.`, 'bond', mo); }
    else { say(P, `${lead} 이 고을 일이라면 자기가 길을 열어 주겠다 한다.`, 'bond', mo); if (!n.rels.includes('벗')) n.rels.push('벗'); }
    addAch(P, '돌아온 인연'); n.log.push(`${P.age}세 · 은혜를 갚으러 옴`);
    return;
  }
  const grudge = hasTrait(P, '원한은 반드시 갚음');
  const lead = `${ago}년 전 ${h.why}. ${J(who, '이가')} 그 일을 기억하고 있었다. 눈빛이 곱지 않다.`;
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
};
const SLOT_SRC = { trait: '특성', age: '나이', fam: '가족2', rest: '요양', blade: '병기', law: '관부', jail: '옥중', debt: '빚' };
D.slot = function* (P, k, mo) {
  if (D.skip && D.skip.includes(k)) return;
  const { pickTpl, runTpl, atText } = I();
  if (k === 'news') {
    const sd = P.seedNow; P.seedNow = null; if (!sd) return;
    const l = LIFE.TPL.filter(x => x.src === '소문' && x.kind === sd.kind && I().tplOk(P, x)); if (!l.length) return;
    const t0 = I().pk(P, l);
    const sub = s => s.replace(/\{f\}/g, sd.f).replace(/\{n\}/g, sd.nm).replace(/\{p\}/g, atText({ place: sd.place }));
    st(P).src.소문 = (st(P).src.소문 || 0) + 1;
    yield* runTpl(P, Object.assign({}, t0, { s: sub(t0.s), ch: JSON.parse(sub(JSON.stringify(t0.ch))) }), mo);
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
  if (tok === 'blade') return !!P.blade && !P.blade.lost;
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
  if (D.skip && D.skip.includes('nd')) return false;
  const { say, makeNpc, meet, addHook, gainTrait, hasTrait, pk } = I();
  if (kind === 'child') {
    if (P.flags.nearDeath || P.R() >= (hasTrait(P, '병약') ? 0.4 : 0.6)) return false;
  } else {
    if (!P.illYear) return false;
    if (P.age < 15) { if (P.flags.nearDeath || P.R() >= 0.3) return false; }
    else if (P.age <= 40) { if (P.flags.nearDeath2 || P.R() >= 0.25) return false; P.flags.nearDeath2 = 1; say(P, `${P.illYear}으로 사경을 헤맸다. 사흘 밤을 넘기지 못할 거라 했지만 나흘째 아침 눈을 떴다.`, 'big'); gainTrait(P, '죽다 살아난 몸', '죽음의 문턱까지 갔다 돌아왔다.'); P.events.push(`${P.age}세에 사경에서 돌아왔다`); st(P).src.사경 = (st(P).src.사경 || 0) + 1; return true; }
    else return false;
  }
  P.flags.nearDeath = 1;
  const [role, scene, tr] = pk(P, G.NEAR_DEATH || [['떠돌이 의원', '떠돌이 의원이 아이를 살렸다.', '죽다 살아난 몸']]);
  const n = makeNpc(P, role, [0, 2], { keep: true }); n.age = 35 + Math.floor(P.R() * 30);
  meet(P, n, '은인');
  say(P, scene, 'big');
  if (tr === '죽다 살아난 몸') gainTrait(P, tr, '죽음의 문턱에서 돌아왔다.'); else gainTrait(P, tr, '살아났지만 몸이 약해졌다.');
  addHook(P, { k: '연', n, due: P.year + 10 + Math.floor(P.R() * 8), why: '어린 날 목숨을 건져 준 일' });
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
  const r = check(P, '이해', 55, (P.apt.오성 - 50) / 3);
  st(P).src.깨달음 = (st(P).src.깨달음 || 0) + 1;
  if (!r.ok) { say(P, `${scene} 무언가 보일 듯하다 사라졌다.`, 'muted'); return; }
  if (blocked) { P.trigger = Math.max(P.trigger || 0, 1); say(P, `${scene} 「${target.def.n}」을 막고 있던 벽 너머가 잠깐 비쳐 보였다.`, 'art'); return; }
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
  P.events.push(`${P.age}세에 ${b.kind}에 「${b.name}」이라는 이름을 붙였다`);
}
function bladeFx(P, k) {
  const b = P.blade; if (!b) return;
  const { say } = I();
  if (k === 'name') nameBlade(P);
  else if (k === 'fix') { b.broken = false; b.reforged = (b.reforged || 0) + 1; say(P, `부러진 「${b.name || b.kind}」을 다시 벼렸다. 칼날에 옛 금이 희미하게 남았다.`, 'ok'); }
  else if (k === 'new') { const old = b.name; Object.assign(b, { name: null, broken: false, born: P.year }); say(P, `${old ? `「${old}」의 조각을 묻고 ` : ''}새 ${b.kind}을 손에 쥐었다.`, 'muted'); }
  else if (k === 'lose') { b.lost = true; say(P, `「${b.name || b.kind}」을 잃었다.`, 'ng'); P.events.push(`${P.age}세에 「${b.name || b.kind}」을 잃었다`); }
  else if (k === 'pass') { b.passed = P.year; b.lost = true; say(P, `「${b.name || b.kind}」을 물려주었다. 손이 가벼웠다.`, 'big'); P.events.push(`${P.age}세에 「${b.name || b.kind}」을 물려주었다`); }
}
D.afterFight = function (P, n, stage, win, opts) {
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
  P.epithet = e.ep; st(P).comboEp = 1;
  say(P, `사람들이 그를 「${e.ep}」이라 부르기 시작했다. ${e.s}라는 뜻이다.`, 'big'); addAch(P, '별호');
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
  빠짐: ['틈을 보아 몸을 뺐다.', '연막처럼 흙을 뿌리고 빠져나왔다.', '등을 보이지 않고 한 걸음씩 물러나 빠져나왔다.', '숲으로 뛰어들어 추격을 따돌렸다.', '지붕 위로 몸을 날려 달아났다.'],
};
D.vary = function (P, k, t) { const l = VARY[k]; if (!l || P.R() < 0.2) return t; return fresh(P, 'v' + k, l); };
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
D.acq = function (P, sch) {
  if (D.skip && D.skip.includes('acq')) return;
  const { hasTrait, gainTrait, loseTrait, oldAge, pk, relPeople } = I();
  const c = P.cnt || (P.cnt = {});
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
    const why = pk(P, (G.AGE_SCENES || {})[n] || ['나이가 들었다.']);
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
  // 손주: 스물이 넘은 자식이 있으면 가끔
  const kid = P.bonds.find(b => b.alive && b.rels.includes('자식') && (b.age || 0) >= 20);
  if (kid && P.R() < 0.1) { P.grandkids = (P.grandkids || 0) + 1; say(P, `${J(kid.name, '이가')} 아이를 낳았다. ${P.grandkids === 1 ? '첫 손주다.' : `손주가 ${P.grandkids}이 되었다.`}`, 'bond'); }
  // 빚: 해마다 이자
  if (P.debt) P.debt = Math.round(P.debt * 1.1);
};
// 이 파일은 데이터보다 뒤, life.js 바로 뒤에 불러야 한다
})(typeof window !== 'undefined' ? window : globalThis);
