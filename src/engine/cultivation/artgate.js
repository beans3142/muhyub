// 무공의 벽(2026-12-07 사용자: 깨달음·계기·숙련·신체·내공 조건이 있어야 무공을 더 극한으로 펼친다. 9성에서 대성으로 넘어가려면 깨달음을 요한다).
// 성은 수련으로 오르지만, 두 군데에서 멈춘다.
//   극성의 벽: 극성(10성 체계 9성, 12성 체계 10성, 심법은 그 비율의 층)에 들기 전. 이류 이상 무공에만.
//   대성의 벽: 마지막 한 성(층) 앞. 모든 무공.
// 벽을 넘는 조건(모두 채워야 한다):
//   숙련  — 그 무공을 몸에 붙인 세월과 실전에서 펼친 횟수(a.prof). 수련하는 해, 싸움에서 초식을 쓸 때 쌓인다
//   신체  — 다음 성에 필요한 스탯(src/engine/cultivation/forms.js 성 조건)
//   내공  — 등급마다 필요한 유효 내공(심법은 내공을 만드는 쪽이라 없다)
//   무공의 깨달음 — 그 무공 자체의 깨달음(a.wk). 수련만으로는 오지 않고 계기가 있어야 온다:
//                  생사를 건 싸움, 폐관, 스승의 한마디, 큰 깨달음(경지의 깨달음), 싸움 속 돈오, 수천 번의 반복. 오성이 높을수록 잘 온다
// 벽 앞에서 성은 바로 아래에서 멈춘다(9성 → 대성이면 9성에 머문다). 조건이 차면 그해에 벽이 열리고 다시 오른다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const AG = LIFE.AG = {};
const jo = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 && !(a === '으로' && c % 28 === 8) ? a : b) /* ㄹ 받침 뒤는 「로」 */; };
const isHeart = d => d.k === '심법' || d.role === '심법';
const noGate = d => d.k === '잡술' || d.role === '잡';
const QI1 = [0, 5, 15, 30, 60, 100], QI2 = [1, 10, 25, 50, 90, 150];
// 벽의 자리(그 무공 자신의 단위로): [극성 벽, 대성 벽]
function gates(def) {
  const i = I(), mx = i.artMax(def), gi = i.gIdx(def.g);
  const k1 = !def.layers && mx === 10 ? 9 : Math.ceil(mx * 10 / 12);
  return { k1: gi >= 1 && k1 < mx ? k1 : null, k2: mx, mx, gi };
}
AG.gates = gates;
// 이 무공이 지금 막힌 벽(1 또는 2), 없으면 0. 이미 그 성을 넘었으면(예전 기록·승계) 열린 것으로 본다
function blocked(a) {
  if (noGate(a.def)) return 0;
  const g = gates(a.def), o = a.gOpen || {};
  if (g.k1 && !o[1] && a.sung < g.k1 - 1e-6) return 1;
  if (!o[2] && a.sung < g.k2 - 1e-6) return 2;
  return 0;
}
// sungCap에 얹는 상한(12성 환산)
AG.cap12 = function (P, a) {
  const b = blocked(a); if (!b) return 12;
  const g = gates(a.def), k = b === 1 ? g.k1 : g.k2;
  return Math.max(0, (k - 1e-3) * 12 / g.mx);
};
// 벽의 조건
function need(P, a, b) {
  const i = I(), g = gates(a.def), gi = g.gi, heart = isHeart(a.def);
  const prof = b === 1 ? 2 + gi * 2 : 4 + gi * 3;
  const qi = heart ? 0 : (b === 1 ? QI1 : QI2)[gi];
  const wk = b === 1 ? (gi >= 3 ? 1 : 0) : (gi === 0 ? 0 : gi >= 3 ? 2 : 1);
  return { prof, qi, wk };
}
// 갖춘 정도를 말로(화면 글에 숫자를 쓰지 않는다). src/engine/cultivation/forms.js도 쓴다
const lackWord = AG.lackWord = r => r >= 1 ? '갖췄다' : r >= 0.8 ? '조금 모자란다' : r >= 0.45 ? '모자란다' : '한참 모자란다';
function state(P, a, b) {
  const i = I(), n = need(P, a, b), miss = LIFE.FM ? LIFE.FM.missing(P, a) : [];
  const rows = [
    ['숙련', lackWord((a.prof || 0) / n.prof), (a.prof || 0) >= n.prof],
    ...(n.qi ? [['내공', lackWord(i.effQi(P) / n.qi), i.effQi(P) >= n.qi]] : []),
    ['신체', miss.length ? miss.map(m => `${m.k} ${lackWord(m.have / m.v)}`).join(', ') : '갖췄다', !miss.length],
    ...(n.wk ? [['무공의 깨달음', (a.wk || 0) >= n.wk ? '얻었다' : a.wk ? '하나를 얻었고 더 와야 한다' : '아직 오지 않았다', (a.wk || 0) >= n.wk]] : []),
  ];
  return { rows, ok: rows.every(r => r[2]), n };
}
AG.state = (P, a) => { const b = blocked(a); return b ? Object.assign({ b }, state(P, a, b)) : null; };
// 벽 앞에 섰나(성이 벽 바로 아래까지 찼나)
const atWall = (a, b) => { const g = gates(a.def), k = b === 1 ? g.k1 : g.k2; return a.sung >= k - 1 - 1e-6; };
const WALL_N = b => b === 1 ? '극성의 벽' : '대성의 벽';

// 무공의 깨달음 하나를 준다(계기가 무엇이었는지 문장으로)
const WK_LINE = {
  폐관: n => `폐관한 지 석 달째 되는 밤, 「${n}」의 막혀 있던 대목이 문득 이어졌다. 초식과 초식 사이에 숨어 있던 길이 보였다.`,
  생사: n => `목숨을 걸고 펼친 「${n}」의 한 수가 싸움이 끝난 뒤에도 머릿속을 떠나지 않았다. 그 한 수에 이 무공의 끝이 있었다.`,
  스승: (n, t) => `${jo(t, '이', '가')} 지나가며 던진 한마디에 「${n}」의 막힌 대목이 풀렸다. "힘을 빼라. 그 초식은 네가 내는 것이 아니다."`,
  반복: n => `「${n}」을 수천 번 되풀이하던 어느 새벽, 손이 생각보다 먼저 갔다. 같은 동작인데 전혀 다른 것이 되어 있었다.`,
  깨달음: n => `마음이 한 단계 열리자 「${n}」의 이치도 함께 열렸다.`,
  돈오: n => `생사의 갈림길에서 본 길이 「${n}」의 마지막 대목과 겹쳤다.`,
};
AG.giveWk = function (P, a, why, who) {
  if (!a) return false;
  const b = blocked(a); if (!b) return false;
  const n = need(P, a, b); if ((a.wk || 0) >= n.wk) return false;
  a.wk = (a.wk || 0) + 1;
  I().say(P, `${(WK_LINE[why] || WK_LINE.반복)(a.def.n, who || '스승')}${a.wk >= n.wk ? '' : ' 벽을 넘으려면 이런 깨달음이 한 번 더 와야 한다.'}`, 'big'); // 기록에는 숫자를 적지 않는다(2026-12-09 사용자: 내공 말고는 숫자 금지).
  return true;
};

// 해마다: 숙련이 쌓이고, 벽 앞의 무공은 계기를 기다리고, 조건이 차면 벽이 열린다
AG.year = function (P, cnt, focus) {
  const i = I(), m = i.mainArt(P), h = i.heartArt(P);
  const trained = !!(cnt.수련 || cnt.폐관 || cnt.운기 || cnt.사문);
  const teacher = (P.bonds || []).find(x => x.alive !== false && (x.rels || []).includes('스승'));
  for (const a of P.arts) {
    if (a.lock || noGate(a.def)) continue;
    const b = blocked(a);
    // 숙련: 주무공·심법은 매일 쓰니 해마다, 그 밖에는 수련의 초점일 때만
    const main = a === m || a === h, foc = (focus || []).includes(a);
    if (main || foc) a.prof = (a.prof || 0) + (trained ? (main ? 1 : 0.6) : 0.3);
    if (!b || !atWall(a, b)) continue;
    const st = state(P, a, b), key = `${b}:${P.realm}`;
    // 무공의 깨달음: 계기가 있어야 온다
    if ((a.wk || 0) < st.n.wk && (main || foc)) {
      const o = (P.apt.오성 ?? 50), gi = gates(a.def).gi;
      const trig = cnt.폐관 ? '폐관' : P.trigger > 0 ? '생사' : teacher && P.R() < 0.4 ? '스승' : (a.prof || 0) >= st.n.prof * 1.5 ? '반복' : null;
      const p = (trig === '폐관' ? 0.2 : trig === '생사' ? 0.16 : trig === '스승' ? 0.12 : trig === '반복' ? 0.06 : 0.015) * (0.5 + o / 100) * i.mulOf(P, 'enlight') * (LIFE.BS ? Math.max(0.6, 1 + (LIFE.BS.v(P, '집중력') - 50) / 150) : 1) * Math.pow(0.8, Math.max(0, gi - 2));
      if (P.R() < p) AG.giveWk(P, a, trig || '반복', teacher && teacher.name);
    }
    const st2 = state(P, a, b);
    if (st2.ok) {
      a.gOpen = Object.assign({}, a.gOpen, { [b]: P.year });
      i.say(P, b === 1 ? `「${a.def.n}」 ${WALL_N(b)}을 넘었다. 손에 익은 것을 넘어 뜻으로 펼치기 시작했다 — 이제 극성으로 오른다.` : `「${a.def.n}」 ${WALL_N(b)}을 넘었다. 마지막 한 ${a.def.layers ? '층' : '성'}이 열렸다.`, 'big');
      P.events.push(`${P.age}세에 「${a.def.n}」의 ${WALL_N(b)}을 넘었다`);
      a.gNote = null;
    } else if (a.gNote !== key && (main || foc)) {
      a.gNote = key;
      const lack = st2.rows.filter(r => !r[2]).map(r => r[0] === '숙련' ? '손이 덜 익었다' : r[0] === '내공' ? '내공이 모자란다' : r[0] === '신체' ? '몸이 받쳐 주지 못한다' : '깨달음이 오지 않았다').join(', ');
      i.say(P, `「${a.def.n}」${jo(a.def.n, '이', '가').slice(-1)} ${i.sungTxt(a)}에서 멈췄다. 손에는 다 익었는데 그 너머가 보이지 않는다 — ${WALL_N(b)}. (${lack})`, 'muted');
    }
  }
};
// 경지의 깨달음이 오면: 벽 앞의 주무공·심법에 무공의 깨달음도 하나
AG.onEnl = function (P) { const i = I(); for (const a of [i.mainArt(P), i.heartArt(P)]) if (a && blocked(a) && atWall(a, blocked(a))) AG.giveWk(P, a, '깨달음'); };
// 싸움에서 초식을 펼치면 숙련이 붙는다
AG.onUse = function (P, a, lethal) { if (!a) return; a.prof = (a.prof || 0) + 0.3 * (LIFE.BS ? Math.max(0.6, 1 + (LIFE.BS.v(P, '모방') - 50) / 150) : 1); if (lethal) a.lethalY = P.year; };

// 무공 화면
AG.html = function (P, a) {
  const s = AG.state(P, a); if (!s) return '';
  const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const g = gates(a.def), k = s.b === 1 ? g.k1 : g.k2, unit = a.def.layers ? '층' : '성';
  return `<div class="fm-r"><b>${WALL_N(s.b)}</b> ${LIFE.stepWord(k, unit)} 앞 ${atWall(a, s.b) ? '(지금 막혀 있다)' : ''} ${s.rows.map(r => `<span class="${r[2] ? 'ok' : 'ng'}">${esc(r[0])} ${esc(r[1])}</span>`).join(' ')}</div>`;
};
})(typeof window !== 'undefined' ? window : globalThis);
