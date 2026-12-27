// 갈림의 기억(2026-12-25 대개편 3-5): 무게가 있는 자리에서 내가 고른 길과 가지 않은 길 하나를 적어 둔다.
// 적는 자리는 한 곳이다: src/engine/events/depth.js의 LIFE.run이 답을 받은 직후 FORK.note(P, 조각, 답)을 부른다.
// 읽는 자리는 둘이다: 장이 끝날 때의 「이 시절의 나」(src/engine/activities/chapters.js CHAP.recap)와 생이 끝난 화면의 「갈림길」(v2/index.html).
// 무게: 4 사경·삶의 마디처럼 생을 가른 자리(q.fork 또는 q.stake 3 이상) · 3 큰 줄기의 장면(연표·전쟁) · 2 주연과 마주 앉은 장면의 첫 갈림 · 1 그 밖의 장면의 첫 갈림(모자랄 때만 쓴다)
// 기록: P.forks = [{ y, age, n 제목, t 고른 길, x 가지 않은 길, w, who }]. 무게 1은 예순 개까지만 남긴다.
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const FORK = LIFE.FORK = {};
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const label = o => plain(Array.isArray(o) ? o[0] : o && typeof o === 'object' ? (o.t || o.n || '') : o);
// 차림표처럼 고르는 물음(가게·할 일·찾아가기·싸움의 한 수)은 갈림이 아니다
const MENU = /^(이번 달 할 일|앞으로 몇 해|찾아가기|가게|장터|약방|대장간|헌책방|큰 가게|골동품점|흑점|초식|이름|사당)$|싸움|결단|난전|결전|방어전|척후|마지막 한 수|쓰러진 상대|추격|대치|생사결|비무/;
const BIG = /(^|>)(arc:|d:v2|WAR\.|warCall|chain:war)/;

FORK.note = function (P, v, a) {
  if (!P || !P.alive && !(v && v.fork) || typeof a !== 'number' || !v) return;
  let n, opts, w, who = null;
  if (v.talk) { const q = v.talk; if (!q.opts || q.opts.length < 2 || !q.title) return; const k = 'lev:' + q.id + ':' + q.ev; if (P._forkLev === k) return; P._forkLev = k; // 한 장면의 첫 갈림만
    n = q.title; opts = q.opts.map(label); w = 2; who = q.npc && q.npc.name || null; }
  else if (v.ask && Array.isArray(v.options) && v.options.length > 1 && !v.notice && !v.input) {
    const fam = plain(v.ask); n = plain(LIFE.DIR && LIFE.DIR.head ? LIFE.DIR.head(P, v) : v.ask); opts = v.options.map(label); // 적는 제목은 화면에 보인 그 판의 제목, 가르는 것은 갈래 이름
    const src = (LIFE.srcOf ? LIFE.srcOf(P) : []).join('>');
    w = v.fork ? Math.max(3, +v.fork || 3) : (v.stake || 0) >= 3 ? 4 : v.sys || v._menu || v.step || MENU.test(fam) || MENU.test(n) ? 0 : BIG.test(src) ? 3 : 1;
    who = (v.who && v.who.name) || (v.npc && v.npc.name) || null;
  } else return;
  const t = opts[a]; if (!w || !t || t.length < 4) return;
  const x = opts.find((o, k) => k !== a && o.length >= 4 && o !== t) || '';
  const L = P.forks || (P.forks = []);
  L.push({ y: P.year, age: P.age, n, t, x, w, who });
  if (w === 1) { const low = L.filter(f => f.w === 1); if (low.length > 60) L.splice(L.indexOf(low[0]), 1); }
};

// 고른 길을 지난 일로 적는다. 바꾸지 못하는 꼴은 그대로 둔다
FORK.past = function (t) {
  t = plain(t); const C = LIFE.CHAP && LIFE.CHAP.past; if (!C) return t.replace(/[.。]$/, '');
  const m = t.match(/^(["“].*["”])\s*(\S.*다)\.?$/); // "…" 하고 …한다: 말은 두고 뒤의 움직임만 지난 일로
  if (m) return `${m[1]} ${(C(m[2]) || m[2]).replace(/[.。]$/, '')}`;
  return (C(t) || t).replace(/[.。]$/, '');
};

// 끝 화면에 올릴 갈림: 무거운 것부터 고르되 생의 앞뒤로 고르게 퍼지게, 같은 제목은 한 번만. 차례는 겪은 순서
// 고른 길이 「…하고 있다」처럼 본 것을 적은 글이면 갈림이 아니다(둘러볼 곳을 고른 자리)
FORK.list = function (P, max = 8) {
  const all = P.forks || [], ok = f => !/\d/.test(f.t + f.x + f.n) && !/있다\.?$/.test(f.t), out = [], seen = new Set();
  const far = f => (out.length ? Math.min(...out.map(o => Math.abs(o.age - f.age))) : 30);
  const pool = all.filter(f => ok(f) && (f.w >= 2 || f.x)); // 가벼운 갈림도 무거운 것과 나이가 멀면 실린다(전쟁 몇 해에 몰리지 않게)
  const pick = (l, cap) => { while (out.length < cap) { let best = null, bs = -1; for (const f of l) { if (seen.has(f.n) || seen.has(f.t)) continue; const sc = f.w * 6 + Math.min(far(f), 20); if (sc > bs) { bs = sc; best = f; } } if (!best) break; seen.add(best.n); seen.add(best.t); out.push(best); } };
  pick(pool, max);
  return out.sort((a, b) => a.y - b.y || all.indexOf(a) - all.indexOf(b)).map(f => ({ age: f.age, when: LIFE.ageWord ? LIFE.ageWord(Math.max(1, f.age)) : '', n: f.n, did: FORK.past(f.t), alt: f.x, who: f.who, w: f.w }));
};
// 어느 시절(나이 a~b)의 가장 무거운 갈림 하나: 「이 시절의 나」가 쓴다. 큰 줄기 장면은 그쪽 기록(arcLog)이 따로 적으므로 뺀다
FORK.best = function (P, a, b) {
  const L = (P.forks || []).filter(f => f.age >= a && f.age <= b && (f.w === 4 || f.w === 2) && !/\d/.test(f.t + f.n));
  const f = L.sort((x, y) => y.w - x.w)[0]; return f ? { n: f.n, did: FORK.past(f.t) } : null;
};
})(typeof window !== 'undefined' ? window : globalThis);
