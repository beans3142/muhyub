// 23단계(docs/phases/p23-foresight.md): 선택지마다 결과를 미리 읽는다, 제안 뒤의 속사정(순수·영입·장물·찾는 물건)과 그 뒤끝.
// life.js 뒤, depth.js 앞에 불러야 한다. runTpl이 LIFE.V.under / readUnder / hint / afterUnder를 부르고, hookEvent가 LIFE.V.hook을 부른다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const V = LIFE.V = {};

// ---------- 읽는 힘 ----------
// 판정 갈래의 바탕값(자질은 ×2)과 눈치 중 큰 값에 경지마다 12를 더한다.
// 50 이상: 될지 말지를 짐작, 70 이상: 무엇을 얻고 잃을지까지 짐작, 95 이상: 거의 확정으로 안다.
// 서른 살 무작위 생의 갈래 바탕값 중앙 40~58, 눈치 중앙 45 → 범인·삼류는 반쯤만 짐작, 일류는 얻고 잃을 것까지, 절정 이상은 확정.
function statVal(P, st) {
  if (!st || st === '없음' || st === '싸움') return null;
  if (P.age < 15 && LIFE.statMod && P.st && st in P.st) return 100 + LIFE.statMod(P, st) * 4;
  if (st.startsWith('자질:')) return (P.apt[st.slice(3)] || 50) * 2;
  if (st === '풍모') return P.apt.풍모 * 2;
  if (P.st && st in P.st) return I().baseOf(P, st);
  return null;
}
function insight(P, st) {
  const s = statVal(P, st), sh = LIFE.D && LIFE.D.sharp ? LIFE.D.sharp(P) : 0;
  return Math.max(s == null ? 0 : s, sh) + P.realm * 12 + (P.age >= 40 ? 5 : 0) - (P.age < 12 ? 30 : 0);
}
V.insight = insight;
const LV = v => v >= 95 ? 3 : v >= 70 ? 2 : v >= 50 ? 1 : 0;
// check()와 같은 셈으로 성공 확률을 구한다(굴리지 않는다)
function odds(P, st, dc, extra = 0) {
  const i = I(); let mod = extra;
  if (st && st.startsWith('자질:')) mod += (P.apt[st.slice(3)] - 50) / 2;
  else if (st === '풍모') mod += LIFE.aptMod(P.apt.풍모, 2);
  else if (st && P.st && st in P.st) mod += LIFE.statMod ? LIFE.statMod(P, st) : (i.baseOf(P, st) - 100) / 4;
  for (const c of i.fxAll(P, 'check')) if (typeof c[st] === 'number') mod += c[st];
  if (P.hurt) mod -= [0, 5, 10, 20][P.hurt];
  const need = Math.ceil(dc - mod), lo = Math.max(6, need), hits = 5 + Math.max(0, 95 - lo + 1);
  return Math.max(0.05, Math.min(1, hits / 100));
}
V.odds = odds;

// ---------- 효과를 말로 ----------
const PILL_YEARS = { 하품: 5, 중품: 15, 상품: 30, 극품: 60, 내단: 40 };
const REL_GAIN = { 벗: '벗 하나', 스승: '스승', 제자: '제자', 의형제: '의형제', 정인: '정인', 혼약: '혼약', 배우자: '배필', '은혜 입은 이': '은혜를 입은 사람', 수하: '수하', '마음에 둔 사람': '마음에 둘 사람', 은인: '은인' };
const REL_LOSS = { 원수: '원수가 생길', 맞수: '맞수가 생길' };
function gainOf(e) {
  const i = I(); let m;
  if ((m = e.match(/^wealth\+(\d+(?:\.\d+)?)$/))) return +m[1] >= 1 ? i.money(+m[1]) : null;
  if (/^wealth%\+/.test(e)) return '큰돈';
  if ((m = e.match(/^fame\+(\d+)$/))) return +m[1] >= 1000 ? '큰 이름' : +m[1] >= 100 ? '이름' : null;
  if (/^art:/.test(e)) return '새 무공'; if (/^manual:/.test(e)) return '비급';
  if ((m = e.match(/^pill:([^:]+)/))) return `영약(내공 약 ${PILL_YEARS[m[1]] || 10}년)`;
  if ((m = e.match(/^qi\+(\d+)$/))) return `내공 ${m[1]}년`;
  if ((m = e.match(/^weapon:(.+)$/))) return m[1];
  if ((m = e.match(/^trait:([^-].*)$/))) { const t = (G.TRAITS_ALL_BY_N || {})[m[1]]; return t && t.good === false ? null : `「${m[1]}」`; }
  if ((m = e.match(/^rel:([^-].*)$/))) return REL_GAIN[m[1]] || null;
  if (/^rep\+/.test(e)) return '세력의 신임'; if (/^(enlight|realm\+1)$/.test(e)) return '깨달음의 실마리';
  if ((m = e.match(/^men\+(\d+)$/))) return `따르는 이 ${m[1]}명`;
  if ((m = e.match(/^real\+(\d+)$/))) return +m[1] >= 20 ? '싸움 경험' : null;
  if (/^(rank|rung)\+1$/.test(e)) return '더 높은 자리'; if (/^epithet/.test(e)) return '별호';
  if (/^(heal|treat)/.test(e)) return '치료'; if (/^rumor:/.test(e)) return '쓸 만한 소문'; if (/^skill\+/.test(e)) return '솜씨';
  if (/^biz\+1$/.test(e)) return '가진 것 하나'; if (/^thread:/.test(e)) return '새 실마리';
  return null;
}
function lossOf(e) {
  const i = I(); let m;
  if ((m = e.match(/^hurt:([^:]+)/))) return { 경상: '조금 다칠', 중상: '크게 다칠', 위중: '목숨이 위태로울' }[m[1]] || '다칠';
  if ((m = e.match(/^death:(\d+)$/))) return '목숨을 잃을 수도 있을';
  if ((m = e.match(/^wealth-(\d+(?:\.\d+)?)$/))) return +m[1] >= 1 ? `${i.money(+m[1])}을 잃을` : null;
  if (/^wealth%-/.test(e)) return '재산을 잃을';
  if (/^fame-/.test(e)) return '이름에 흠이 갈'; if (/^infamy\+/.test(e)) return '악명이 붙을';
  if ((m = e.match(/^rel:([^-].*)$/))) return REL_LOSS[m[1]] || null;
  if (/^rep-/.test(e)) return '세력의 눈 밖에 날'; if (/^poison:/.test(e)) return '독에 당할';
  if ((m = e.match(/^trait:-(.+)$/))) return `${I().J('「' + m[1] + '」', '을를')} 잃을`;
  if ((m = e.match(/^trait:(.+)$/))) { const t = (G.TRAITS_ALL_BY_N || {})[m[1]]; return t && t.good === false ? `${I().J('「' + m[1] + '」', '이가')} 몸에 남을` : null; }
  if (/^men-/.test(e)) return '사람을 잃을'; if (/^bond-/.test(e)) return '사이가 멀어질';
  if ((m = e.match(/^chance:(\d+):(.+)$/))) return +m[1] >= 30 ? lossOf(m[2]) : null;
  return null;
}
function gainsOf(list) {
  const out = []; for (const e of list || []) { let m, g;
    if ((m = e.match(/^chance:(\d+):(.+)$/))) { g = +m[1] >= 30 ? gainOf(m[2]) : null; if (g && +m[1] < 60) g = '운이 좋으면 ' + g; } else g = gainOf(e);
    if (g && !out.includes(g)) out.push(g); }
  return out.slice(0, 3);
}
function lossesOf(list) { const out = []; for (const e of list || []) { const l = lossOf(e); if (l && !out.includes(l)) out.push(l); } return out.slice(0, 2); }
const EAT = /먹|삼킨|마신|복용|달여/;
// 얻을 것 한 문장: "60냥·이름을 얻을 것 같다" / 먹는 선택이면 "먹으면 내공이 약 15년 늘 것이다"
function gainSentence(gs, end, eat) {
  if (!gs.length) return '';
  const pill = gs.find(g => /^영약|^내공/.test(g));
  if (eat && pill) { const y = (pill.match(/(\d+)년/) || [])[1]; return `먹으면 내공이 약 ${y}년 늘 ${end}`; }
  const last = gs[gs.length - 1].replace(/^운이 좋으면 /, '');
  return `${gs.join('·')}${I().J(last, '을를').slice(-1)} 얻을 ${end}`;
}
function lossSentence(ls, end) { return ls.length ? `${ls[0]} ${end}` : ''; }
const TEN = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
function oddsWord(p, sure) {
  if (sure) return p >= 0.92 ? '틀림없이 된다' : p >= 0.75 ? '거의 될 것이다' : p >= 0.58 ? '될 공산이 크다' : p >= 0.42 ? '될지 말지 반반이다' : p >= 0.22 ? '쉽지 않을 것이다' : '거의 안 된다';
  return p >= 0.8 ? '어렵지 않아 보인다' : p >= 0.55 ? '해볼 만해 보인다' : p >= 0.3 ? '쉽지 않아 보인다' : '어려워 보인다';
}
V.oddsWord = oddsWord;
// 성공했을 때의 효과: 써 둔 결과 이야기가 효과를 바꾸면 그것을 따른다(상태에 맞는 첫 변주)
function effOf(P, c, stage, npc) {
  let eff = stage === 'ok' ? c.ok || [] : (c.bad || []).concat(c.fum && c.fum.length && !(c.bad || []).length ? c.fum : []);
  const ov = c.r && I().pickOutcome ? I().pickOutcome(P, c.r, stage === 'ok' ? '성공' : '실패', npc) : null;
  if (ov && ov.fx) eff = ov.fx; if (ov && ov.plus) eff = eff.concat(ov.plus);
  return eff;
}
// 가능성 말(앞)과 결과 말(뒤) 사이에 SEP를 둔다. engine/events/choice.js가 앞말을 이음꼴로 바꿔 행동 앞에 세운다
const SEP = '\u241E';
const tidy = a => a.filter(Boolean).join('. ').replace(/([?!])\./g, '$1').replace(/\.\./g, '.');
const split2 = (parts, n) => { const pre = tidy(parts.slice(0, n)), post = tidy(parts.slice(n)); return pre ? pre + SEP + post : post; };
// 선택지 하나의 힌트. 돌려주는 값이 빈 문자열이면 아무것도 안 보인다
// 사건마다 직접 쓴 문장(data/foresight*.js, G.FORESIGHT[id] = { r: [짐작, 눈치, 확신 도입부], c: [[짐작, 확신], …] })이 있으면 그것을 쓴다
V.hint = function (P, c, npc, per, U, t) {
  if (!c) return '';
  // 능력으로 푸는 길(몸을 뺀다·이름을 댄다)도 될지 말지를 말한다. 안 되면 그대로 싸움이 된다는 것까지(2026-12-15 감사: 「몸을 뺀다」의 절반 가까이가 말없이 싸움이 됐다)
  if (c.ab) { const gap = ((npc && npc.realm) || 0) - (P.realm || 0), i = I();
    if (c.ab === '경공') return `${oddsWord(odds(P, '순발', 50 + gap * 10, c.art && i.s12 ? i.s12(c.art) * 2 : 0))}. 막히면 그대로 싸움이 된다`;
    if (c.ab === '이름') return `${oddsWord(odds(P, '풍모', 55, (i.stageOf ? i.stageOf(P.fame || 0) : 0) * 5))}. 통하지 않으면 칼이 먼저 나온다`;
    return ''; }
  const RD = LIFE.READ; if (!RD) return oldHint(P, c, npc, per, U, t);
  const L = RD.lens(P), fight = c.c === '싸움', st = fight ? null : c.c, free = !c.c || c.c === '없음';
  if (RD.famTick) RD.famTick(P, free || fight ? '일' : st, `${t ? t.id : ''}/${P.year}/${P.month}/`); // 같은 갈래의 일을 겪은 횟수(R.depth)
  const k = RD.clarity(P, free || fight ? null : st, L), b = RD.band(k), pk = a => RD.pk(P, a); L._used = new Set();
  const A = t && (G.FORESIGHT || {})[t.id], ai = A && A.c ? t.ch.indexOf(c) : -1, own = ai >= 0 && A.c[ai];
  const okE = effOf(P, c, 'ok', npc), badE = effOf(P, c, 'bad', npc), eat = EAT.test(c.t || '');
  const parts = [];
  // 될까 말까: 싸움은 상대를 가늠하고, 판정은 내 눈으로 짐작한다
  let p = 1;
  if (fight) { if (per && I().guessOdds) parts.push(I().guessOdds(P, npc, per)); }
  else if (!free) { p = odds(P, c.c, c.dc || 50); parts.push(RD.chance(P, p, k, L)); }
  let nPre = parts.length;
  // 무엇을 얻고 잃나: 사건마다 쓴 문장이 있으면 그것, 없으면 효과를 느낌으로
  const au = RD.authored(P, own, k, L);
  if (au) parts.push(au);
  else if (b >= 1) {
    const kg = Math.max(0, k - 0.1), gs = RD.gains(P, okE, L);
    if (gs.length && RD.band(kg) >= 1 && b >= 2) { // 무엇을 얻을지는 짐작이 설 만큼 겪은 뒤에야 보인다(2026-12-09)
      const pre = free || eat || gs[0].luck ? '' : fight ? pk(['이기면 ', '꺾으면 ', '이겨 내면 ']) : pk(['잘되면 ', '일이 풀리면 ', '뜻대로 되면 ']);
      parts.push(pre + RD.hedge(P, RD.gainClaim(P, gs, eat, L), kg, L, !!pre));
      if (gs[1] && gs[1].pri >= 2 && b >= 3 && P.R() < 0.45) { const p2 = pk(['게다가 ', '덤으로 ', '']); parts.push(p2 + RD.hedge(P, gs[1].a, kg, L, !!p2)); }
    }
    const ls = free ? RD.losses(P, okE, L, true) : RD.losses(P, badE, L);
    if (ls.length && RD.band(kg) >= 1 && (b >= 3 || (b >= 2 && (free || p < 0.5 || fight)))) {
      const pre = free ? '' : fight ? pk(['지면 ', '밀리면 ']) : pk(['잘못되면 ', '일이 꼬이면 ', '틀어지면 ']);
      parts.push(pre + RD.hedge(P, ls[0], kg, L, !!pre));
    }
  }
  // 속사정을 읽었으면 받는 선택지에 뒤끝을 단다
  if (U && U.ci === c && U.seen) parts.push(U.seen >= 2 ? UNDER_WARN[U.k][1] : UNDER_WARN[U.k][0]);
  if (!parts.length) return '';
  const fl = RD.flavor(P, L, { npc, st: fight ? '싸움' : st, head: LIFE.isHead && LIFE.isHead(P) }); if (fl && parts.length >= 2) { parts.unshift(fl.replace(/\.$/, '')); if (nPre) nPre++; }
  return split2(parts, nPre);
};
function oldHint(P, c, npc, per, U, t) {
  if (!c || c.ab) return '';
  const fight = c.c === '싸움', st = fight ? null : c.c;
  const v = insight(P, st), lv = LV(v), sure = lv >= 3, end = sure ? '것이다' : '것 같다';
  const A = t && (G.FORESIGHT || {})[t.id], ai = A && A.c ? t.ch.indexOf(c) : -1, own = ai >= 0 && A.c[ai];
  if (own) {
    const parts = [];
    if (fight && per && I().guessOdds) parts.push(I().guessOdds(P, npc, per));
    else if (c.c && c.c !== '없음' && !fight && lv >= 1) parts.push(oddsWord(odds(P, c.c, c.dc || 50), sure));
    if (lv >= 3 && own[1]) parts.push(own[1]); else if (lv >= 2 && own[0]) parts.push(own[0]);
    if (U && U.ci === c && U.seen) parts.push(U.seen >= 2 ? UNDER_WARN[U.k][1] : UNDER_WARN[U.k][0]);
    return parts.filter(Boolean).join('. ').replace(/\.\./g, '.');
  }
  const parts = [];
  const okE = effOf(P, c, 'ok', npc), badE = effOf(P, c, 'bad', npc), eat = EAT.test(c.t || '');
  if (fight) {
    if (per && I().guessOdds) parts.push(I().guessOdds(P, npc, per));
    if (lv >= 2) { const g = gainSentence(gainsOf(okE), end, false); if (g) parts.push('이기면 ' + g); }
    if (lv >= 3) { const l = lossSentence(lossesOf(badE), end); if (l) parts.push('지면 ' + l); }
  } else if (!c.c || c.c === '없음') {
    if (lv >= 1) { const g = gainSentence(gainsOf(okE), end, eat), l = lossSentence(lossesOf(okE), end); if (g) parts.push(g); if (l && lv >= 2) parts.push(l); }
  } else {
    const p = odds(P, c.c, c.dc || 50);
    if (lv >= 1) parts.push(oddsWord(p, sure));
    if (lv >= 2) { const g = gainSentence(gainsOf(okE), end, eat); if (g) parts.push(`${eat ? '' : '잘되면 '}${g}`); }
    if (lv >= 3 || (lv >= 2 && p < 0.45)) { const l = lossSentence(lossesOf(badE), end); if (l) parts.push('잘못되면 ' + l); }
  }
  // 속사정을 읽었으면 받는 선택지에 뒤끝을 단다
  if (U && U.ci === c && U.seen) parts.push(U.seen >= 2 ? UNDER_WARN[U.k][1] : UNDER_WARN[U.k][0]);
  return parts.filter(Boolean).join('. ');
}
// 겪은 만큼만(R.depth): 눈치가 밝아도 겪어 보지 못한 사람은 도입부의 낌새를 읽지 못한다(2026-12-09)
const capLV = (P, lv, st) => { const RD = LIFE.READ; if (!RD || !RD.depth) return lv; const d = RD.depth(P, st); return Math.min(lv, d >= 0.8 ? 3 : d >= 0.5 ? 2 : d >= 0.3 ? 1 : 0); };
V.fore = (P, c) => capLV(P, LV(insight(P, c && c.c)), c && c.c);
// 도입부: 사건마다 쓴 세 단(눈치·경지로 읽는 깊이). 높은 단이 낮은 단을 대신한다
V.intro = function (P, t) { const A = (G.FORESIGHT || {})[t.id]; if (!A || !A.r) return ''; const lv = capLV(P, LV(insight(P, null))); if (P._twPre && A.tw && lv >= 2) { const l = A.tw[lv >= 3 ? 1 : 0] || A.tw[0]; if (l) return l; } for (let k = Math.min(lv, A.r.length); k >= 2; k--) if (A.r[k - 1]) return A.r[k - 1]; return ''; }; // 1단(짐작)은 본문을 한 줄로 되풀이할 뿐이라 쓰지 않는다
// ---------- 엔진에 박힌 사건의 귀띔(T15) ----------
// 데이터 사건은 V.hint가 선택지의 효과 목록을 읽는다. 습격·재난·추살대·포로·원수처럼 엔진에 박힌 사건은 효과 목록이 없으므로,
// 그 자리에서 실제로 굴리는 판정(odds)과 싸움 가늠(guessOdds)에, 그 코드가 실제로 내는 손해·이득을 말로 얹는다. 숫자는 쓰지 않는다.
// o = { st, dc, extra: 판정 그대로 / foe, per: 싸움 상대(noOdds면 승산은 본문이 이미 말했다) / gain: 잘되면 얻는 것(ㄹ꼴)
//       lose: 잘못되면 흔히 오는 손해(ㄹ꼴) / worst: 드물게 오는 가장 나쁜 끝(ㄹ꼴) / note: 고르면 늘 치르는 값(문장) }
V.eng = function (P, o) {
  const RD = LIFE.READ; if (!RD) return o.note || '';
  const L = RD.lens(P); L._used = new Set(); const pk = a => RD.pk(P, a), parts = [];
  let k, p = 1;
  if (o.foe) { const per = o.per || LIFE.perceive(P, o.foe), gp = I().guessP ? I().guessP(P, o.foe, per) : null; k = RD.clarity(P, '수읽기', L); if (gp != null) p = gp; else p = 0.5; if (!o.noOdds) parts.push(I().guessOdds(P, o.foe, per)); }
  else if (o.st) { k = RD.clarity(P, o.st, L); p = odds(P, o.st, o.dc, o.extra || 0); parts.push(RD.chance(P, p, k, L)); }
  else k = RD.clarity(P, null, L);
  const b = RD.band(k), cond = !!(o.st || o.foe), nPre = parts.length;
  if (o.gain && b >= 2) { const pre = cond ? (o.foe ? pk(['이기면 ', '꺾으면 ']) : pk(['잘되면 ', '뜻대로 되면 '])) : ''; parts.push(pre + RD.hedge(P, o.gain, k, L, !!pre)); }
  // 잃을 것은 일이 틀어질 만할 때만 말한다: 될 것이 뻔한 일에 '잘못되면'을 달지 않는다
  if (o.lose && b >= 2 && (!cond || p < (b >= 3 ? 0.9 : 0.75))) { const pre = cond ? (o.foe ? pk(['지면 ', '밀리면 ']) : pk(['잘못되면 ', '틀어지면 ', '일이 꼬이면 '])) : ''; parts.push(pre + RD.hedge(P, o.lose, k, L, !!pre)); }
  if (o.note) parts.push(o.note);
  if (o.worst && b >= 2 && (!cond || p < 0.6)) parts.push(RD.hedge(P, o.worst, Math.min(k, 0.3), L)); // 드문 끝은 단정하지 않는다
  return split2(parts.filter(Boolean).slice(0, 3), nPre);
};
// 엔진 사건의 도입부 낌새: V.intro처럼 눈치·경지 2단(눈치)·3단(확신)에서만 한 줄. 1단은 본문을 되풀이할 뿐이라 쓰지 않는다
V.sense = function (P, l2, l3) { const lv = capLV(P, LV(insight(P, null))); const l = lv >= 3 ? l3 || l2 : lv >= 2 ? l2 : ''; return l ? `<div class="sense">${l}</div>` : ''; };

// ---------- 제안 뒤의 속사정 ----------
// 겉으로는 같은 "~가 ~를 제안한다"이다. 속은 순수한 호의, 사람을 끌어들이려는 첫 수(영입), 장물, 어느 세력이 찾는 물건 넷 중 하나다.
// 받는 선택지(얻는 것이 있는 선택)를 골라 일이 잘되면 속사정이 떡밥으로 남아 1~3년 뒤 찾아온다.
const OFFER_S = /제안|건네|내민|내놓|주겠|준다|주마|사례|팔겠|판다|팔려|넘기|선물|청한다|부탁|구한다|맡아|맡긴|가져가|권한다|빌려|나눠/;
const TAKE_C = /받|산다|사들|챙긴|맡는|맡는다|응한|따라간|함께|돕는|받아들|먹는|가져|산다|빌린|들어간|나선다/;
const UNDER_WARN = {
  recruit: ['받으면 그쪽에서 다시 찾아올 것 같다', '받으면 그 세력이 사람을 보내 올 것이다'],
  stolen: ['받으면 나중에 탈이 날 것 같다', '장물이다. 받으면 임자가 찾아올 것이다'],
  sought: ['찾는 이들이 올 것 같다', '받으면 그 세력이 찾아 나설 것이다'],
  used: ['부탁한 사람이 다 말하지 않은 것 같다', '거짓 사연으로 내 칼을 빌리려는 것이다. 들어주면 언젠가 그 값이 돌아온다'],
  test: ['누가 내 솜씨를 지켜보는 것 같다', '어느 세력이 이 일로 나를 시험한다. 해내면 그쪽에서 찾아온다'],
};
const ITEMISH = e => /^(wealth\+|weapon:|manual:|art:|pill:|qi\+|biz\+1)/.test(e);
const PRIZE = e => /^(weapon:|manual:|pill:|qi\+)/.test(e);
// 부탁·의뢰(T6, 2026-12-08): 받을 물건이 없는 일에도 속사정이 있다. 순수한 부탁, 거짓 사연으로 내 칼을 빌리는 것(빌린 칼), 어느 세력이 솜씨를 보는 시험 셋 중 하나다
const REQ_SRC = new Set(['의뢰', '의뢰반전', '협행', '강호', '벗', '유람']);
const HELP_C = /돕|나선|맡는|들어준|해결|찾아 ?준|되찾|쫓|잡는|혼내|따라간|대신 간|대신 싸|손봐 준|가 본다/;
const GRUDGE_S = /원수|빚|억울|빼앗|떼먹|행패|괴롭|혼내|복수|앙갚|쫓아내/;
const CLOSE_REL = ['배우자', '아버지', '어머니', '가족', '스승', '제자', '의형제', '자식', '형제자매'];
V.under = function (P, t, npc, chs) {
  if (t.hookContext || (G.V2BOOK || []).includes(t)) return null; // 이 사건의 속사정은 대본이 정한다. 무작위 속셈을 겹쳐 붙이지 않는다.
  if (!npc || t.src === '생업' || t.src === '생업관문' || npc.family || /* 내 생업의 거래(땅·볍씨·송아지)에 장물·세력 영입 속셈을 붙이지 않는다(2026-12-04: 고을 아전의 둠벙 논 호의가 북해빙궁의 첫 수) */ (npc.rels || []).some(r => CLOSE_REL.includes(r)) || P.age < 14 || !chs || chs.length < 2) return null;
  const ci = chs.find(c => c.c !== '싸움' && !c.ab && TAKE_C.test(c.t || '') && (c.ok || []).some(e => ITEMISH(e) || /^rel:(벗|스승|은혜 입은 이)/.test(e)));
  if (!ci || !(OFFER_S.test(t.s || '') || /제안|선물|거래|흥정|의뢰|부탁/.test(t.n))) return reqUnder(P, t, npc, chs);
  const i = I(), item = (ci.ok || []).some(ITEMISH), prize = (ci.ok || []).some(PRIZE);
  const ks = [['pure', 62], ['recruit', P.age <= 45 && !(LIFE.isHead && LIFE.isHead(P)) ? 13 : 0], ['stolen', item ? 13 : 0], ['sought', prize ? 12 : 0]];
  const k = i.wpick(P, ks, x => x[1])[0];
  const U = { k, ci, t: t.n, npc };
  if (k === 'recruit') { const l = i.nearFactions(P, f => i.sideOk(P, f) && (f.prestige || 0) >= 1 && !(P.member && P.member.fid === f.id), 260); if (!l.length) U.k = 'pure'; else U.fid = i.pk(P, l).id; }
  if (k === 'sought') { const l = LIFE.nearOnly(P, G.FACTIONS.filter(f => i.factionAlive(P, f.id) && (f.prestige || 0) >= 1)); U.fid = i.pk(P, l).id; }
  if (k === 'stolen') U.owner = i.pk(P, ['상단 행수', '세가의 집사', '관아의 포두', '전당포 주인', '부잣집 가솔']);
  U.what = (ci.ok || []).some(e => /^pill:|^qi\+/.test(e)) ? '영약' : (ci.ok || []).some(e => /^weapon:/.test(e)) ? '병기' : (ci.ok || []).some(e => /^(manual|art):/.test(e)) ? '비급' : '재물';
  return U;
};
function reqUnder(P, t, npc, chs) {
  if (!(REQ_SRC.has(t.src) || /의뢰|부탁|청/.test(t.n || '') || /부탁|도와 ?주|청한다|청했다|맡아 ?주/.test(t.s || ''))) return null;
  const hc = chs.find(c => !c.ab && HELP_C.test(c.t || '')); if (!hc) return null;
  const i = I(), head = LIFE.isHead && LIFE.isHead(P);
  const grudge = GRUDGE_S.test((t.s || '') + (t.n || '')) || chs.some(c => c.c === '싸움');
  const ks = [['pure', 64], ['used', grudge ? 20 : 0], ['test', P.age <= 45 && !head && P.realm >= 1 ? 16 : 0]];
  const U = { k: i.wpick(P, ks, x => x[1])[0], ci: hc, t: t.n, npc, what: '부탁' };
  if (U.k === 'test') { const l = i.nearFactions(P, f => i.sideOk(P, f) && (f.prestige || 0) >= 1 && !(P.member && P.member.fid === f.id), 260); if (!l.length) U.k = 'pure'; else U.fid = i.pk(P, l).id; }
  return U;
}
// 도입부에서 속사정을 얼마나 읽나: 장물·영입은 눈치, 찾는 물건은 학식과 경지(기운을 알아본다)
V.readUnder = function (P, U) {
  if (!U) return '';
  const i = I(), sh = LIFE.D ? LIFE.D.sharp(P) : 0, f = U.fid && i.facDef(U.fid);
  if (U.k === 'pure') { if (sh + P.realm * 8 >= 90) return U.what === '부탁' ? '다른 속셈은 없어 보인다. 말 그대로의 부탁이다.' : '다른 속셈은 없어 보인다. 말 그대로의 호의다.'; return ''; } /* 경호를 청하는 일은 호의가 아니라 부탁이다(2026-12-15 정독) */
  if (U.k === 'stolen') { const v = sh + P.realm * 8; U.seen = v >= 88 ? 2 : v >= 62 ? 1 : 0; return U.seen === 2 ? `${U.what === '재물' ? '돈' : U.what}의 출처가 수상하다. 장물이다. 받으면 언젠가 임자가 찾아올 것이다.` : U.seen ? `${U.what === '재물' ? '이 돈' : '이 물건'}의 출처가 개운치 않은 것 같다.` : ''; }
  if (U.k === 'sought') { const v = Math.max(i.baseOf(P, '학식'), P.realm * 22) + (P.career === 'doctor' || P.career === 'herb' || P.career === 'smith' ? 20 : 0); U.seen = v >= 95 ? 2 : v >= 68 ? 1 : 0; return U.seen === 2 ? `${f.n}에서 잃어버린 비전의 ${U.what}이다. 그들이 찾아 나섰을 것이다.` : U.seen ? `예사 ${I().J(U.what, '이가')} 아닌 것 같다. 어디선가 애타게 찾고 있을지도 모르겠다.`.replace('영약가', '영약이').replace('비급가', '비급이') : ''; }
  if (U.k === 'used') { const v = sh + P.realm * 6; U.seen = v >= 88 ? 2 : v >= 62 ? 1 : 0; return U.seen === 2 ? '사연에 앞뒤가 안 맞는다. 억울한 쪽은 저 사람이 아니다. 내 손을 빌려 제 앙갚음을 하려는 것이다.' : U.seen ? '사연이 너무 매끈하다. 다 말하지 않은 것 같다.' : ''; }
  if (U.k === 'test') { const v = sh + P.realm * 6; U.seen = v >= 88 ? 2 : v >= 62 ? 1 : 0; return U.seen === 2 ? `${f.n} 사람이 멀찍이서 지켜본다. 이 일은 내 솜씨를 보려는 시험이다.` : U.seen ? '구경꾼 가운데 눈빛이 다른 사람이 하나 있다.' : ''; }
  if (U.k === 'recruit') { const v = sh + P.realm * 6; U.seen = v >= 88 ? 2 : v >= 62 ? 1 : 0; return U.seen === 2 ? `${f.n}에서 사람을 모으는 중이다. 이 호의는 첫 수다.` : U.seen ? '호의 뒤에 사람을 끌어들이려는 셈이 있는 것 같다.' : ''; }
  return '';
};
// 받는 선택을 골라 일이 잘되면 떡밥을 남긴다
V.afterUnder = function (P, t, c, stage, U) {
  if (!U || U.k === 'pure' || c !== U.ci || !['성공', '대성공'].includes(stage) || !P.alive) return;
  const i = I(), due = P.year + 1 + Math.floor(P.R() * 3);
  const why = `「${t.n}」 때 ${U.npc.name}에게서 받은 ${U.what}`;
  if (U.k === 'stolen') { const o = i.makeNpc(P, U.owner, [-1, 0]); i.addHook(P, { k: '장물', n: o, due, why, u: { what: U.what, giver: U.npc.name, t: t.n, eat: /먹|삼킨|마신/.test(c.t) } }); }
  else if (U.k === 'sought') { const f = i.facDef(U.fid), o = i.makeNpc(P, `${f.n}의 추적자`, [0, 1]); o.org = f.n; o.fid = f.id; i.addHook(P, { k: '찾는 물건', n: o, due, why, u: { what: U.what, fid: f.id, giver: U.npc.name, t: t.n, eat: U.what === '영약' } }); }
  else if (U.k === 'used') { const o = i.makeNpc(P, '그때 내가 손봐 준 쪽의 사람', [-1, 0]); i.addHook(P, { k: '빌린 칼', n: o, due, why: `「${t.n}」 때 ${U.npc.name}의 부탁을 들어준 일`, u: { client: U.npc.name, t: t.n } }); }
  else if (U.k === 'test') { U.npc.hiddenFid = U.fid; i.addHook(P, { k: '영입의 첫 수', n: U.npc, due, why: `「${t.n}」 때 ${U.npc.name}의 부탁을 들어준 일`, u: { fid: U.fid, t: t.n } }); }
  else if (U.k === 'recruit') { U.npc.hiddenFid = U.fid; i.addHook(P, { k: '영입의 첫 수', n: U.npc, due, why, u: { fid: U.fid, t: t.n } }); }
};
V.HOOKS = ['장물', '찾는 물건', '영입의 첫 수', '사문의 추격', '빌린 칼'];
// 명시적으로 쓰인 사건의 뒤끝: 물건과 부탁한 사람을 예약 시점에 보존한다.
V.explicitHook = function (P, h, t, giver) {
  const ctx = t.hookContext;
  h.u = Object.assign({ t: t.n, giver: giver.name, client: giver.name }, ctx);
  if (['장물', '찾는 물건', '빌린 칼', '뒤탈'].includes(h.k)) {
    h.n = I().makeNpc(P, h.k === '빌린 칼' || h.k === '뒤탈' ? '그 일로 손해를 본 사람' : '물건의 행방을 묻는 무인', [0, 1]);
  }
};

// ---------- 칭호(23단계): 지금 가진 것은 「현」, 내려놓은 것은 「전」 ----------
// P.titles = [{ n, at, y0, y1 }] — y1이 있으면 전(前). 사건 효과 title:이름 / title-:이름, 소속·겸직·내 세력·별호의 변화는 해마다 맞춰 본다.
function addTitle(P, n, at, o = {}) { const l = P.titles || (P.titles = []); if (l.some(t => t.n === n && t.y1 == null)) return; l.push({ n, at: at || null, y0: P.year, event: !!o.event, kid: !!o.kid }); }
function endTitle(P, n) { for (const t of P.titles || []) if (t.n === n && t.y1 == null) t.y1 = P.year; }
V.addTitle = addTitle; V.endTitle = endTitle;
V.titles = function (P) {
  V.latentYear(P);
  // 24단계: 같은 자리(같은 세력·같은 생업) 안에서 오르면 칭호를 갈아 끼운다. 그 자리를 떠날 때만 마지막 칭호가 「전」으로 남는다
  const i = I(), now = new Map();
  if (P.member) { const f = i.facDef(P.member.fid); const rk = LIFE.rankName ? LIFE.rankName(P) : null; if (f && rk) now.set('m:' + f.id, `${f.n} ${rk}`); }
  for (const p of P.posts || []) { const f = i.facDef(p.fid); if (f) now.set('p:' + f.id, `${f.n} ${p.k}`); }
  if (P.force) now.set('f', `${P.force.name}의 주인`);
  if (P.career && LIFE.careerDef) { const c = LIFE.careerDef(P.career); if (c && P.rung >= 2) now.set('c:' + P.career, c.lad[P.rung]); }
  const l = P.titles || (P.titles = []);
  for (const [key, n] of now) { const cur = l.find(t => t.key === key && t.y1 == null); if (cur) cur.n = n; else if (!l.some(t => t.n === n && t.y1 == null)) l.push({ n, key, at: null, y0: P.year }); }
  for (const t of l) if (t.y1 == null && t.key && !now.has(t.key)) t.y1 = P.year;
  // 예전 방식으로 붙은 칭호(key 없음, 사건 칭호 아님)는 하나만 남기고 정리한다
  for (const t of l) if (t.y1 == null && !t.key && !t.event && ![...now.values()].includes(t.n)) t.y1 = P.year;
  // 아이 때의 칭호는 열다섯에 끝난다
  for (const t of l) if (t.y1 == null && t.kid && P.age >= 15) t.y1 = P.year;
  // 같은 이름의 「전」 칭호는 하나만
  const seen = new Set(); P.titles = l.filter(t => { if (t.y1 == null) return true; const k = t.n; if (seen.has(k)) return false; seen.add(k); return true; });
};
// ---------- 살면서 드러나는 특성(data/latent.js) ----------
// P.latent[이름] = 0 숨김 / 1 짐작(화면에 「이름?」) / 2 드러남. 계기가 맞으면 한 단계씩 나아간다.
function latentInit(P) {
  if (P.latent) return; P.latent = {};
  const inh = new Set((P.inherited || []).map(x => x.n));
  for (const t of P.traits) if ((G.LATENT || {})[t.n] && !inh.has(t.n) && !(P.opts && P.opts.revealTraits) && !(P.opts && P.opts.custom && Array.isArray(P.opts.custom.traits))) { P.latent[t.n] = 0; if (!P.hidden.includes(t.id)) P.hidden.push(t.id); }
}
function latentStep(P, n, how) {
  const i = I(), L = G.LATENT[n], t = P.traits.find(x => x.n === n); if (!L || !t) return;
  if (P.latent[n] === 0) { P.latent[n] = 1; i.say(P, `${L[1]}`, 'hint'); return; }
  P.latent[n] = 2; P.hidden = P.hidden.filter(x => x !== t.id);
  const who = how === 'teacher' ? (i.relPeople(P, ['스승']).find(b => b.alive) || null) : null;
  // 스승이 없는데 「스승이 말했다」로 드러나지 않게(2026-12-16 송진 생 QA): 곁에 있는 어른이 대신 말한다
  let l2 = String(L[2]);
  if (!who && /^(스승|사부)이 /.test(l2)) {
    const m = P.member, f = m && i.facDef(m.fid), par = (i.familyOf ? i.familyOf(P) : []).find(b => b.alive && !b.apart && (b.rels || []).some(r => r === '어머니' || r === '아버지'));
    const sp = f ? (f.t === '마' ? '교관' : f.rel === '불' ? '교두승' : '교두') : par ? (par.rels.includes('어머니') ? '어머니' : '아버지') : '동네 어른';
    l2 = l2.replace(/^(스승|사부)이 /, `${i.J(sp, '이가')} `);
  }
  { const own = who && /^(스승|사부)이 /.test(l2); i.say(P, `${own ? `${i.J(who.name, '이가')} ${l2.replace(/^(스승|사부)이 /, '')}` : `${who ? `${i.J(who.name, '이가')} 오래 지켜본 끝에 나를 두고 이렇게 일렀다. ` : ''}${l2}`} — <b>${n}</b>`, 'big'); }
}
// kinds: 계기 목록. sure: 이번 계기로 단번에 확실해질 수 있는가(영약을 먹은 몸·첫 술처럼 몸이 바로 말해 주는 것)
V.latent = function (P, kinds, sure) {
  if (!P.traits || !G.LATENT) return; latentInit(P);
  for (const [n, st] of Object.entries(P.latent)) {
    if (st >= 2) continue;
    const t = P.traits.find(x => x.n === n); if (!t || !P.hidden.includes(t.id)) { P.latent[n] = 2; continue; }
    const tr = G.LATENT[n][0];
    if (!kinds.some(k => tr.includes(k))) continue;
    if (P.R() < (st === 0 ? (sure ? 0.7 : 0.45) : (sure ? 0.6 : 0.35))) latentStep(P, n, kinds[0]);
  }
};
// 싸움에서 그 몸이 실제로 쓰였을 때(v2/combat/engine/nature.js). 한 판에 하나만 나아간다
V.latentOf = function (P, names) {
  if (!P.traits || !G.LATENT || !names.length) return; latentInit(P);
  const n = names.find(n => P.latent[n] != null && P.latent[n] < 2 && P.traits.some(t => t.n === n && P.hidden.includes(t.id)));
  if (n && P.R() < 0.5) latentStep(P, n, 'fight');
};
// 해마다: 나이가 된 짐작, 스승의 눈, 생업, 글·무공 배우기, 의원, 심법
V.latentYear = function (P) {
  if (!P.traits || !G.LATENT) return; latentInit(P);
  const i = I(), teacher = i.relPeople(P, ['스승']).some(b => b.alive), heart = P.arts && P.arts.some(a => a.def.role === '심법');
  for (const [n, st] of Object.entries(P.latent)) {
    if (st >= 2) continue;
    const t = P.traits.find(x => x.n === n); if (!t || !P.hidden.includes(t.id)) { P.latent[n] = 2; continue; }
    const tr = G.LATENT[n][0], age = tr.map(x => /^age:(\d+)$/.exec(x)).filter(Boolean).map(m => +m[1])[0];
    if (age != null && st === 0 && P.age >= age) { latentStep(P, n, 'age'); continue; }
    if (age != null && st === 1 && P.age >= age + 2 && P.R() < 0.4) { latentStep(P, n, 'age'); continue; }
    if (tr.includes('teacher') && teacher && P.R() < 0.3) { if (P.latent[n] === 0) P.latent[n] = 1; latentStep(P, n, 'teacher'); continue; }
    if (tr.includes('qi') && heart && P.R() < 0.5) { latentStep(P, n, 'qi'); continue; }
    if (tr.includes('craft') && P.career && P.age >= 12 && P.R() < 0.35) { latentStep(P, n, 'craft'); continue; }
    if (tr.includes('study') && (P.arts.length || P.age >= 7) && P.R() < 0.25) { latentStep(P, n, 'study'); continue; }
    if (tr.includes('doctor') && P.hurt && P.R() < 0.4) { latentStep(P, n, 'doctor'); continue; }
  }
};
V.latentHint = (P, t) => { const st = P.latent && P.latent[t.n]; return st === 1 ? G.LATENT[t.n][1] : null; };
V.latentWhen = (P, t) => { const L = (G.LATENT || {})[t.n]; if (!L) return null; const W = { fight: '싸우다 보면', crisis: '크게 다쳐 봐야', teacher: '스승이 짚어 주면', qi: '심법을 익히면', pill: '영약을 먹어 보면', drink: '술을 마셔 보면', craft: '일을 해 보면', doctor: '앓아 보면', study: '배워 보면', crowd: '사람들 앞에 서 보면' };
  const a = L[0].map(x => /^age:(\d+)$/.test(x) ? `${x.slice(4)}살 무렵` : W[x]).filter(Boolean); return a.slice(0, 2).join(', 또는 ') + ' 드러난다.'; };

// 화면용: 현 칭호 먼저, 그다음 전 칭호(최근 것부터)
V.titleList = P => { const l = (P.titles || []).slice(); return l.filter(t => t.y1 == null).map(t => '현 ' + t.n + (t.at ? `(${t.at})` : '')).concat(l.filter(t => t.y1 != null).sort((a, b) => b.y1 - a.y1).map(t => '전 ' + t.n + (t.at ? `(${t.at})` : ''))); };

// ---------- 떡밥이 찾아온다 ----------
function opt(P, t, ch, npc, per) { const h = V.hint(P, ch, npc, per); return [t, h, 'fore']; }
V.hook = function* (P, h, mo) {
  const i = I(), n = h.n, u = h.u || {}, lead = i.recallLine(P, { y: h.y, m: null, from: u.t, pick: null });
  if (h.k === '장물') {
    const val = Math.max(10, Math.round(30 + P.realm * P.realm * 15));
    const text = `${lead} ${n.role} ${i.J(n.name, '이가')} 찾아왔다. 그때 ${u.giver}${/^[가-힣]{2,4}$/.test(u.giver) ? '에게서 받은' : '에서 얻은'} ${u.what}${i.J(u.what, '은는').slice(-1)} 훔친 것이었다. ${u.eat ? '이미 먹어 버린 것을 알고 값을 치르라 한다.' : '내놓으라 한다.'}`;
    const per = i.perceive(P, n);
    const C = [
      { t: u.eat ? '사정을 말하고 값을 치른다' : '돌려주고 사정을 말한다', c: '성품', dc: 45, ok: [`wealth-${Math.round(val * 0.5)}`, 'fame+50'], bad: [`wealth-${val}`],
        okT: `${i.J(n.name, '이가')} 내 이야기를 끝까지 들었다. "속은 사람을 탓할 수야 없지." ${u.eat ? '값은 반만 받겠다며 손을 내저었다.' : '물건을 싸 들면서도 그동안 찾아다닌 품값만은 받아 갔다.'}`,
        badT: `${i.J(n.name, '은는')} 사정 이야기를 귓등으로 흘렸다. "훔친 물건을 받은 손도 같은 손이오." 값은 한 푼도 깎이지 않았다.` },
      { t: '잡아뗀다', c: '지략', dc: 60, ok: [], bad: ['infamy+80', `wealth-${val}`],
        okT: `"그런 물건은 본 적도 없소." 눈 한 번 깜빡이지 않았다. ${i.J(n.name, '은는')} 한참 내 얼굴을 보다가 바닥에 침을 뱉고 돌아섰다.`,
        badT: `${i.J(n.name, '이가')} 품에서 종이 한 장을 꺼냈다. 그날 그 물건을 받는 나를 본 사람들의 이름이 적혀 있었다. 둘러선 사람들이 수군거렸고, 결국 값을 다 물었다.` },
      { t: '힘으로 쫓아낸다', c: '싸움', ok: ['infamy+60', 'rel:원수'], bad: ['hurt:중상', `wealth-${val}`],
        okT: `${i.J(n.name, '이가')} 피 묻은 입가를 훔치며 물러났다. "장물을 쥐고 칼까지 뽑았다고 강호에 다 퍼질 거요." 그 말이 문간에 오래 남았다.`,
        badT: `칼을 거두었을 때 바닥에 누운 쪽은 나였다. ${i.J(n.name, '이가')} 내 전낭을 풀어 값을 셈해 가져갔다.` },
    ];
    const ch = yield { ask: '장물의 임자', text, month: mo, who: n, major: true, options: C.map(c => opt(P, c.t, c, n, per)) };
    yield* resolve(P, C[ch] || C[0], n, '장물의 임자', mo, text);
    return;
  }
  if (h.k === '찾는 물건') {
    const f = i.facDef(u.fid); n.men = n.men || 4 + Math.floor(P.R() * 10);
    const what = u.what || '물건', subject = f ? `${f.n}의 사람들` : `${n.role} ${n.name}`;
    const text = `${lead} ${subject}${i.J(subject, '이가').slice(subject.length)} 찾아왔다. "그때 받은 ${what}, 어디 있소?" ${u.eat ? '이미 썼다고 하자 값을 치르라 한다.' : '물건의 내력을 대며 돌려 달라 한다.'}`;
    const per = i.perceive(P, n);
    const C = [
      { t: u.eat ? '사죄하고 값을 치른다' : '내준다', c: '없음', ok: [`wealth-${u.eat ? 20 + P.realm * 30 : 0}`, 'rep+20', 'rel:은혜 입은 이'], fac: f && f.id,
        okT: `${u.eat ? '값을 치르며 고개를 숙였다.' : `${i.J(what, '을를')} 내주었다.`} ${i.J(n.name, '이가')} 셈을 확인하고 포권했다. "몰랐다는 말은 믿겠소. 이 일은 여기서 닫겠소."` },
      { t: '못 준다며 맞선다', c: '싸움', ok: ['fame+200', 'rep-30'], bad: ['hurt:중상', 'rep-20'], fac: f && f.id,
        okT: `${i.J(n.name, '이가')} 칼을 거두며 이를 갈았다. "${f ? f.n : '우리'}의 물건은 언젠가 돌아온다." 일행이 다친 사람을 부축해 물러갔다.`,
        badT: `무릎이 꺾였다. ${i.J(n.name, '이가')} 칼끝으로 내 턱을 들어 올렸다. "목숨은 두고 가겠소. 오늘 일은 강호가 다 알게 될 거요."` },
      { t: '밤을 틈타 달아난다', c: '순발', dc: 55, ok: ['move', 'rep-10'], bad: ['hurt:경상', 'rep-20'],
        okT: '객잔 뒷담을 넘어 밤길을 달렸다. 새벽녘 고개 너머에서 돌아보니 횃불은 따라오지 않았다. 이 고을에는 한동안 돌아오지 못한다.',
        badT: '담을 넘다 발목을 접질렸다. 뒤에서 날아든 암기가 어깨를 스쳤다. 피를 흘리며 간신히 숲으로 숨어들었다.' },
    ];
    const title = f ? `${f.n} · 물건을 찾는 사람들` : '물건의 행방';
    const ch = yield { ask: title, text: text + (LIFE.senseScene ? LIFE.senseScene(P, n) : ''), month: mo, who: n, major: true, options: C.map(c => opt(P, c.t, c, n, per)) };
    yield* resolve(P, C[ch] || C[0], n, title, mo, text);
    return;
  }
  // 빌린 칼(T6): 부탁한 사람이 거짓 사연을 댔다. 그때 내가 손봐 준 쪽에서 사람이 와서 앞뒤를 말한다
  if (h.k === '빌린 칼') {
    const text = `${lead} ${i.J(n.name, '이가')} 찾아왔다. "${u.complaint || `${u.client}가 댄 사연은 거짓이오. 먼저 손해를 본 쪽은 우리였소. 그 일로 우리 집 가장이 아직 자리에서 일어나지 못하오.`}"`.replace(`${u.client}가`, i.J(u.client, '이가'));
    const per = i.perceive(P, n);
    const C = [
      { t: '잘못을 인정하고 약값을 댄다', c: '없음', ok: [`wealth-${10 + P.realm * 10}`, 'align+5', 'fame+40', 'rel:은혜 입은 이'],
        okT: `약값을 들고 ${n.name}의 집을 찾아가 고개를 숙였다. 누워 있던 가장이 한참 천장만 보다가 "칼은 잘못이 없소" 하고 눈을 감았다. ${i.J(n.name, '이가')} 문간까지 따라 나와 처음으로 내게 포권했다.` },
      { t: `${u.client}를 찾아가 따진다`.replace(`${u.client}를`, i.J(u.client, '을를')), c: '위압', dc: 50, ok: [`wealth+${10 + P.realm * 10}`, 'align+3', 'fame+60'], bad: ['fame-20'],
        okT: `${i.J(u.client, '을를')} 찾아가 문을 두드렸다. 처음엔 큰소리치던 ${i.J(u.client, '이가')} 내 눈을 보고 말끝을 흐렸다. 그날 일로 받은 삯을 내 앞에 고스란히 내놓았다. 그 돈은 그대로 ${n.name}의 집으로 보냈다.`,
        badT: `${i.J(u.client, '은는')} 문을 걸어 잠그고 하인만 내보냈다. "그런 부탁을 한 적이 없다 하십니다." 돌아서는 등 뒤로 담장 안의 웃음소리가 들렸다.` },
      { t: '지난 일이라며 돌려보낸다', c: '없음', ok: ['align-5', 'infamy+40', 'rel:원수'],
        okT: `"지난 일이오." ${i.J(n.name, '은는')} 아무 대꾸도 하지 않았다. 대문을 나서며 한 번 돌아보았는데, 그 눈빛이 오래 마음에 걸렸다.` },
    ];
    const ch = yield { ask: '빌린 칼', text, month: mo, who: n, major: true, options: C.map(c => opt(P, c.t, c, n, per)) };
    const c = C[ch] || C[0];
    yield* resolve(P, c, n, '빌린 칼', mo, text);
    return;
  }
  if (h.k === '사문의 추격') {
    const f = i.facDef(u.fid); if (!f || !i.factionAlive(P, f.id)) return;
    // 등진 뒤 처음 오는 추격에 옛 스승이 살아 있으면 스승이 혼자 온다(원장 L-A326, data/act_after.js)
    { const m = LIFE.masterHunter && LIFE.masterHunter(P, f); if (m) { (P.flags.masterHunted = P.flags.masterHunted || {})[f.id] = P.year; yield* LIFE.ACT.run(P, { id: 'px_master_hunt', n: '옛 스승', arg: { m, f } }, mo); return; } }
    const text = `${lead} ${f.n}에서 사람이 왔다. ${i.J(n.name, '이가')} 길을 막고 말했다. "우리 무공을 두고 가라."`;
    const per = i.perceive(P, n);
    const C = [
      { t: '맞선다', c: '싸움', ok: ['fame+200', 'rep-20'], bad: ['hurt:중상', 'rep-10'], fac: f.id,
        okT: `${i.J(n.name, '이가')} 무릎을 꿇은 채 웃었다. "사문은 사람을 또 보낼 거다." 길에 떨어진 그의 칼자루에 ${f.n}의 표식이 새겨져 있었다.`,
        badT: `칼이 손에서 튕겨 나갔다. ${i.J(n.name, '이가')} 숨을 고르며 말했다. "오늘은 경고다. 다음엔 우리 어른이 직접 오신다."` },
      { t: '떠나온 사문의 무공을 스스로 폐한다', c: '없음', ok: ['rep+30'], seal: 1, fac: f.id },
      { t: '옛정에 호소한다', c: '성품', dc: 60, ok: ['rep+10'], bad: ['hurt:경상'], fac: f.id,
        okT: `산문에서 보낸 첫해, 새벽마다 돌계단을 쓸던 이야기를 꺼냈다. ${i.J(n.name, '이가')} 칼끝을 내리고 오래 말이 없었다. "이번엔 못 찾은 것으로 하겠소." 그는 돌아서서 다시 보지 않았다.`,
        badT: `${i.J(n.name, '은는')} 끝까지 듣지 않았다. "옛정은 사문을 등지던 날 끊겼소." 칼등이 내 어깨를 내리쳤다.` },
    ];
    const title = `${f.n} · 무공을 거두러 온 사람`;
    const ch = yield { ask: title, text: text + (LIFE.senseScene ? LIFE.senseScene(P, n) : ''), month: mo, who: n, major: true, options: C.map(c => opt(P, c.t, c, n, per)) };
    const c = C[ch] || C[0];
    if (c.seal) { const a = P.arts.find(x => x.def.f === f.id) || i.mainArt(P); i.say(P, text, 'big', mo); i.say(P, `▸ ${c.t}`, 'pick', mo); if (a) { /* 폐한 무공은 몸에서 지운다. 성취만 깎아 두면 몇 해 뒤 다시 자라 주력이 되었다(2026-12-25 60생 기록 02a). 산문 앞에서 스스로 거두는 길(life.js 자폐무공)과 같게 */
      const held = P.arts.filter(x => x.def.f === f.id); if (!held.includes(a)) held.push(a);
      for (const x of held) P.arts.splice(P.arts.indexOf(x), 1);
      const was = P.realm; P.realm = Math.max(0, P.realm - 1); P.stage = 0; P.qi = Math.floor((P.qi || 0) * 0.5);
      i.say(P, `스스로 「${a.def.n}」의 혈을 끊었다. 몸에서 무언가가 빠져나갔다. ${i.J(n.name, '이가')} 고개를 끄덕이고 돌아갔다.`, 'ng', mo);
      i.hurtMe(P, 2, { kind: '내상', why: '사문의 무공을 스스로 끊다' }); if (i.realmFell) i.realmFell(P, was, '무공을 스스로 끊으며'); } i.repAdd(P, f.id, 30); return; }
    if (P.R() < 0.4) i.addHook(P, Object.assign({}, h, { due: P.year + 2 + Math.floor(P.R() * 4), n: i.makeNpc(P, `${f.n}의 추격자`, [0, 1]) }));
    yield* resolve(P, c, n, title, mo, text);
    return;
  }
  if (h.k === '영입의 첫 수') {
    const f = i.facDef(u.fid); if (f && !i.factionAlive(P, f.id)) return;
    const head = LIFE.isHead && LIFE.isHead(P), canJoin = f && !head && i.sideOk(P, f) && !(P.member && P.member.fid === f.id);
    const text = `${lead} ${i.J(n.name, '이가')} 다시 찾아왔다. ${f ? `이제야 자기가 ${f.n} 사람이라고 밝힌다.` : `그때 이야기한 ${u.group || '일'} 이야기를 다시 꺼낸다.`} "그때부터 눈여겨봤소. 함께하지 않겠소?"${canJoin && P.member ? ' 지금 소속을 떠나야 한다.' : ''}`;
    const C = [
      canJoin ? { t: '그 손을 잡는다', c: '없음', ok: [], join: f.id } : null,
      { t: '뜻만 받고 도울 일이 있으면 돕겠다 한다', c: '성품', dc: 45, ok: ['rep+15', 'bond+10'], bad: ['bond-5'],
        okT: `${i.J(n.name, '이가')} 껄껄 웃었다. "들어오진 않아도 등을 맡길 사람은 생겼군." 헤어질 때 연락할 곳 하나를 일러 주었다.`,
        badT: `${i.J(n.name, '이가')} 웃음을 거두었다. "반쪽짜리 대답은 대답이 아니오." 찻값만 치르고 먼저 일어섰다.` },
      { t: '속은 기분이라며 돌려보낸다', c: '없음', ok: ['bond-15', 'rep-5'],
        okT: `"속을 감추고 다가온 사람과는 손을 잡지 않소." ${i.J(n.name, '은는')} 무어라 하려다 입을 다물었다. 그 뒤로 그쪽에서는 사람이 오지 않았다.` },
    ].filter(Boolean);
    const title = f ? `${f.n} · 다시 온 권유` : '다시 온 권유';
    const ch = yield { ask: title, text, month: mo, who: n, options: C.map(c => opt(P, c.t, c, n, null)) };
    const c = C[ch] || C[C.length - 1];
    i.say(P, text, 'big', mo); i.say(P, `▸ ${c.t}`, 'pick', mo);
    if (c.join) { i.join(P, f.id, `${n.name}의 손을 잡고 `, Math.min(2, Math.max(0, P.realm - 1)), null); n.rels.push('벗'); return; }
    yield* resolve(P, c, n, title, mo, null, true);
  }
};
function* resolve(P, c, n, title, mo, text, said) {
  const i = I();
  if (!said && text) { i.say(P, text, 'big', mo); i.say(P, `▸ ${c.t}`, 'pick', mo); }
  let ok = true;
  const tell = () => { const t = ok ? c.okT : c.badT; if (t) i.say(P, t, ok ? 'ok' : 'ng', mo); return !!t; }; // 고른 길마다의 뒷이야기(2026-12-22 4차 검수 p22: 「뜻대로 풀렸다」 한 줄뿐이던 것)
  if (c.c === '싸움') { const r = yield* i.fightAsk(P, n, title, { parley: true }); ok = !!r.win; if (r.retreat) return; if (P.alive) tell(); }
  else if (c.c && c.c !== '없음') { const r = i.check(P, c.c, c.dc || 50); ok = r.ok; if (!tell()) i.say(P, ok ? '뜻대로 풀렸다.' : '뜻대로 되지 않았다.', ok ? 'ok' : 'ng', mo); }
  else tell();
  if (!P.alive) return;
  const eff = ok ? c.ok || [] : c.bad || [];
  P.fxWhy = `「${title}」에서`;
  for (const e of eff) { if (/^rep[+-]/.test(e) && c.fac) { i.repAdd(P, c.fac, +e.slice(3)); continue; } yield* i.applyFx(P, [e], n, null); }
  P.fxWhy = null;
}

// 특성 이름으로 찾기(좋고 나쁨을 말할 때)
V.init = function () { const m = {}; for (const t of [...(G.TRAITS || []), ...(G.TRAITS_MINOR || []), ...(G.TRAITS_ACQ || []), ...(G.TRAITS_LIFE || []), ...(G.TRAITS_EVENT || []), ...(G.TRAITS_AGE || [])]) if (t && t.n && !m[t.n]) m[t.n] = t; G.TRAITS_ALL_BY_N = m; };
})(typeof window !== 'undefined' ? window : globalThis);
