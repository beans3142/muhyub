// 성향 층(2026-12-15 사용자: 「플레이어 성격(정사마 혹은 성정)에 선택지 바리에이션 증가 및 이벤트」). 설계: docs/v3-audit.md 성향 층.
// 측정(120생): 열다섯 이후 장면 중 성정 길이 붙은 것 3.3%, 정사가 여는 길 0.4%. 소속이 있으면 정사를 ±60 흔들어도 선택지가 같았다.
// 까닭은 stance.js가 사건 글을 정규식으로 읽어 갈래를 15%만 잡기 때문이다. 이 층은 글 대신 선택지 자체(판정 갈래·효과·글의 동사)를 읽어
// 「어떤 손」인지 가르고, 그 바탕 길을 내 성정·정사 구간의 손으로 한 번 더 그려 준다. 판정과 결과 글은 바탕 길 것을 쓰고 끝에 한 문장만 붙인다.
//  · P.bent: 성정 여덟 갈래의 값(0~100). 태어난 성정 특성이 씨앗(40). 고른 길이 값을 올리고(feed), 해마다 씨앗 쪽으로 조금 되돌아간다
//  · 문턱: 값이 일흔을 넘으면 그 갈래의 대표 특성이 붙고(까닭 한 줄), 스물다섯 아래로 내려가면 이 층이 붙인 특성은 다시 떨어진다
//  · 정사 구간: P.align(정 ≥ 30, 사 ≤ −30, 마는 편이 마이거나 마공 심법). 소속과 상관없이 내 마음이 선택지에 닿는다
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const B = LIFE.BENT = {};
const GS = ['hot', 'cold', 'sly', 'loyal', 'proud', 'zeal', 'timid', 'grudge'];
B.GS = GS;
function seedOf(P) { const s = {}; for (const g of GS) s[g] = 0; if (LIFE.ST && LIFE.ST.tempersOf) for (const x of LIFE.ST.tempersOf(P)) s[x.g] = 40; return s; }
B.of = function (P) {
  if (!P.bent) { const s = seedOf(P); P.bent = { v: Object.assign({}, s), seed: s, gave: [], last: {} }; }
  return P.bent;
};
B.band = function (P) {
  const X = I(), side = X.sideOf ? X.sideOf(P) : null;
  if (side === '마') return '마';
  if ((P.align || 0) >= 30) return '정';
  if ((P.align || 0) <= -30) return '사';
  return '중';
};
// ---------- 손 가르기: 바탕 선택지의 판정 갈래·효과·글 ----------
const VIOLENT = new Set(['칼', '모질게']);
const fxOf = c => [].concat(c.ok || [], c.bad || []).join(' ');
B.handOf = function (c) {
  if (!c || c._src || c.input) return null;
  const t = String(c.t || ''), fx = fxOf(c), k = String(c.c || '');
  if (/물러|피한|피해|달아|모른 척|지나친|지나간|외면|돌아선|자리를 뜬|숨는|숨어|거절|사양|그만둔|손을 뗀/.test(t)) return '물러남';
  if (k === '싸움' || c.fight) return /숨통|목을 벤|죽인다|끝장/.test(t) || /st:kill/.test(fx) ? '모질게' : '칼';
  if (/align-\d|infamy\+|st:kill/.test(fx) || /협박|겁을 준|빼앗|윽박|짓밟|으름장|본보기|혼쭐|패 준/.test(t)) return '모질게';
  if (/아뢴|알린다|고한다|신고|관아에|사문에 맡|맡긴다|일러바/.test(t)) return '윗선';
  if (/wealth-\d/.test(fx) && /align\+|bond\+/.test(fx)) return '베풂';
  if (/wealth\+\d/.test(fx)) return '챙김';
  if (/지략|속임|간파|잠입|손재주|수읽기/.test(k) || /꾀|속여|떠본|슬쩍|몰래|엿듣|뒤를 밟/.test(t)) return '꾀';
  if (/설득|언변|풍모|성품|말/.test(k) || /달랜|타이른|설득|말로|사정을 묻|물어본|따진|부탁/.test(t)) return '말';
  if (/받아들|응한|따른다|수락|맡는다|돕는다|도와|들어준|간다$|나선다$/.test(t)) return '받아들임';
  return null;
};
// ---------- 고르기 ----------
const fill = (s, npc) => String(s).replace(/\{who\}/g, npc ? (npc.name || npc.role || '그') : '그');
const tailOn = (r, tail) => {
  if (!r || !tail) return r;
  const one = x => typeof x === 'string' ? `${x} ${tail}` : x && typeof x === 'object' && typeof x.t === 'string' ? Object.assign({}, x, { t: `${x.t} ${tail}` }) : x;
  const out = {}; for (const [k, v] of Object.entries(r)) out[k] = Array.isArray(v) ? v.map(one) : one(v); return out;
};
function topTemper(P) {
  const b = B.of(P), l = GS.filter(g => b.v[g] >= 30).sort((x, y) => b.v[y] - b.v[x]);
  if (!l.length) return null;
  // 가장 센 것 위주로, 둘째 성정도 가끔 얼굴을 내민다
  return l.length > 1 && P.R() < 0.3 ? l[1] : l[0];
}
B.choices = function (P, t, chs, npc) {
  if (!P.alive || P.captivity || P.age < 14 || !G.BENT_VAR) return [];
  const b = B.of(P), seen = P.flags.bentSeen || (P.flags.bentSeen = {});
  const base = chs.filter(c => !c._src && !c.input && B.handOf(c));
  if (!base.length) return [];
  const out = [], used = new Set(chs.map(c => c.t));
  const tryKey = (key, val, label) => {
    const cand = [];
    for (const c of base) { const h = B.handOf(c); for (const v of G.BENT_VAR) if (v.h === h && v[key] === val) cand.push([c, v]); }
    if (!cand.length) return;
    cand.sort((x, y) => (seen[x[1].t[0]] || 0) - (seen[y[1].t[0]] || 0) + (P.R() - 0.5) * 0.5);
    const [c, v] = cand[0], txt = fill(v.t[Math.floor(P.R() * v.t.length)], npc);
    if (used.has(txt)) return;
    seen[v.t[0]] = (seen[v.t[0]] || 0) + 1;
    const a = Object.assign({}, c, { t: `${txt} 「${label}」`, ok: (c.ok || []).concat(v.ok || []), bad: (c.bad || []).concat(v.bad || []), r: tailOn(c.r, fill(v.tail || '', npc)), _bent: key === 'g' ? val : 'band:' + val, _hand: v.h, traitCh: true });
    if (v.dc != null && c.dc != null) a.dc = Math.max(0, c.dc + v.dc);
    delete a.need;
    used.add(txt);
    // 칼·모진 길은 바탕 길을 내 식으로 바꿔 그린다(덧붙이지 않는다). 덧붙이면 싸움 길의 몫이 늘어 서른 전 죽음이 셋에 하나 더 늘었다(2026-12-15 측정)
    if (VIOLENT.has(v.h)) { const k = chs.indexOf(c); if (k >= 0) { a._src = 'bent'; a.tagged = true; chs[k] = a; return; } }
    out.push(a);
  };
  const g = topTemper(P);
  // stance가 이미 같은 성정의 길을 냈으면 겹치지 않게 그 성정은 건너뛴다
  if (g && !chs.some(c => c._src === 'tmp')) {
    const has = (LIFE.ST && LIFE.ST.tempersOf ? LIFE.ST.tempersOf(P) : []).find(x => x.g === g);
    tryKey('g', g, has ? has.n : G.BENT_TAG[g]);
  }
  const band = B.band(P);
  if (band !== '중' && P.R() < (out.length ? 0.5 : 0.85)) tryKey('band', band, G.BENT_TAG[band]);
  return out;
};
// ---------- 고른 길이 성정을 굳힌다(engine/depth.js D.afterTpl) ----------
const HAND_FEED = { 칼: { hot: 4 }, 모질게: { cold: 5 }, 챙김: { sly: 4 }, 베풂: { loyal: 5 }, 꾀: { sly: 4 }, 윗선: { timid: 2, loyal: 1 }, 물러남: { timid: 4 }, 받아들임: { loyal: 1 }, 말: {} };
B.feed = function (P, c, npc) {
  if (!c || P.age < 12) return;
  const b = B.of(P), add = (g, n) => { if (!(g in b.v)) return; b.v[g] = Math.max(0, Math.min(100, b.v[g] + n)); if (n > 0) b.last[g] = { y: P.year, npc: npc ? npc.name : null }; };
  if (c._bent && !String(c._bent).startsWith('band:')) add(c._bent, 6);
  const h = c._hand || B.handOf(Object.assign({}, c, { _src: null }));
  for (const [g, n] of Object.entries(HAND_FEED[h] || {})) add(g, n);
  const t = String(c.t || ''), fx = fxOf(c);
  if (/rel:원수|복수|갚아 주|잊지 않/.test(fx + ' ' + t)) add('grudge', 5);
  if (/한 손으로|가르쳐 주지|무릎|내려다/.test(t)) add('proud', 4);
  // 이름을 걸고 나서는 길(명성이 걸린 비무·도전·대회)은 자존심을, 맞서 싸우는 길이 거듭되면 성미를 키운다
  if (h === '칼' && /fame\+(\d+)/.test(fx) && +fx.match(/fame\+(\d+)/)[1] >= 10) add('proud', 2);
  if (/도전|비무|겨루|대회|이름을 걸/.test(t)) add('proud', 2);
  if (h === '칼' && /먼저|곧장|단숨에|달려든|덤벼/.test(t)) add('hot', 3);
  if (P.member && /merit\+/.test(fx) && /천마|교의|교주|믿음|가르침/.test(t)) add('zeal', 4);
  // 반대 갈래는 조금 식는다
  if (h === '칼') add('timid', -2); if (h === '물러남') add('hot', -2); if (h === '베풂') add('cold', -2); if (h === '모질게') add('loyal', -2);
};
// ---------- 해마다: 씨앗 쪽으로 돌아가고, 문턱을 넘으면 특성이 붙고 떨어진다(engine/traitfx.js alignYear 옆에서 부른다) ----------
B.year = function (P) {
  if (!P.alive || P.age < 12) return;
  const X = I(), b = B.of(P), names = new Set((P.traits || []).map(t => t.n)), temp = LIFE.ST && LIFE.ST.tempersOf ? LIFE.ST.tempersOf(P) : [];
  for (const g of GS) {
    b.v[g] += ((b.seed[g] || 0) - b.v[g]) * 0.1;
    const rep = G.BENT_TRAIT && G.BENT_TRAIT[g];
    if (!rep) continue;
    if (b.v[g] >= 70 && !temp.some(x => x.g === g) && !names.has(rep[0]) && !(b.gaveY > P.year - 2)) {
      if (X.gainTrait) X.gainTrait(P, rep[0], rep[1]); b.gave.push(rep[0]); b.gaveY = P.year;
    } else if (b.v[g] < 25 && b.gave.includes(rep[0]) && names.has(rep[0])) {
      P.traits = P.traits.filter(t => t.n !== rep[0]); b.gave = b.gave.filter(n => n !== rep[0]);
      X.say(P, `${rep[0] === '겁' ? '겁이 많던 마음' : `「${rep[0]}」이라 불리던 성미`}가 어느새 누그러졌다.`, 'muted');
    }
  }
};
// 사건 틀의 조건(engine/life.js tplOk): need.bent = { g, min } · need.alignBand = '정'|'사'|'마'|['정','중']
B.ok = function (P, need) {
  if (!need) return true;
  if (need.bent) { const b = B.of(P), l = [].concat(need.bent); if (!l.every(x => (b.v[x.g] || 0) >= (x.min || 50))) return false; }
  if (need.alignBand) { if (![].concat(need.alignBand).includes(B.band(P))) return false; }
  return true;
};
})(typeof window !== 'undefined' ? window : globalThis);
