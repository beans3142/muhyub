// 내가 세운 세력의 터와 건물. 자료는 v2/data/estate.js, 그림은 ui/buildart.js, 화면은 ui/estateui.js. 설계는 docs/design/world/my-hall.md
//  P.force.est = { s: 터, b: [{ k, y 지은 해 }], w: { k, due } | null, t: 알린 크기 }
//  세력을 세운 이듬해 여름에 터를 묻는다. 건물은 한 번에 하나씩, 세력 탭이나 달마다의 할 일에서 고른다. 짓는 돈은 곳간에서 먼저 나간다
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE || !G.ESTATE) return;
const E = LIFE.EST = {}, D = G.ESTATE, I = () => LIFE._in, J = (w, p) => I().J(w, p), say = (P, t, c) => I().say(P, t, c || 'act', P.month);
const F = P => P && P.force, pick = l => l || [];
const est = E.of = P => { const f = F(P); if (!f) return null; return f.est || (f.est = { s: null, b: [], w: null, t: f.tier || 0 }); };
const list = E.list = P => D.KIND[F(P) && F(P).kind] || D.KIND.방회, def = (P, k) => list(P).find(x => x.k === k);
E.has = (P, k) => !!F(P) && est(P).b.some(x => x.k === k);
// 지은 것들의 힘을 더한다
E.sum = function (P, key) { if (!F(P)) return 0; const e = est(P); let v = (e.s && D.SITE[e.s] && D.SITE[e.s].fx[key]) || 0; for (const x of e.b) { const d = def(P, x.k); if (d) v += d.fx[key] || 0; } return v; };
E.train = P => F(P) && P.place === F(P).home ? 1 + E.sum(P, 'train') : 1; // 내 터에 있을 때만
E.guard = P => Math.min(4, E.sum(P, 'guard'));

// ---------- 터 ----------
const wet = id => { const L = LIFE.LAND, p = (G.PLACES2 || {})[id] || {}, b = L && L.biome ? (G.LAND.BIOME[L.biome(id)] || {}) : {}, t = b.ter || []; return p.t === '진' || p.t === '섬' || ['강', '호수', '바다'].some(x => t.includes(x)); };
const hilly = id => { const L = LIFE.LAND, p = (G.PLACES2 || {})[id] || {}, b = L && L.biome ? (G.LAND.BIOME[L.biome(id)] || {}) : {}, t = b.ter || []; return p.t === '산' || p.t === '관문' || ['산', '벼랑', '언덕'].some(x => t.includes(x)); };
E.sites = P => { const h = F(P).home, k = F(P).kind; return Object.keys(D.SITE).filter(s => D.SITE[s].on === '산' ? hilly(h) || k === '산채' : D.SITE[s].on === '물' ? wet(h) : s === '성' ? k !== '산채' : true); };
const auto = P => { const l = E.sites(P), k = F(P).kind; return k === '산채' && l.includes('산') ? '산' : (G.PLACES2[F(P).home] || {}).t === '산' ? '산' : k === '상단' || k === '방회' ? '성' : l.includes('성') ? '성' : l[0]; };
const second = P => { const f = F(P), l = pick(f.posts).map(x => ({ x, b: (P.bonds || []).find(n => n.id === x.id) })).filter(o => o.b && o.b.alive !== false && !o.b.gone && !o.b.captive); return l[0] || null; };
function pay(P, c) { const f = F(P), t = Math.min(Math.max(0, f.treasury || 0), c); f.treasury = (f.treasury || 0) - t; P.wealth = Math.max(0, (P.wealth || 0) - (c - t)); }
const purse = E.purse = P => Math.max(0, F(P).treasury || 0) + Math.max(0, P.wealth || 0);
function* siteAsk(P) {
  const f = F(P), e = est(P), h = second(P), who = h ? h.b : null, fk = D.SAY.site[f.kind] || '식구', l = E.sites(P).filter(s => !(D.SITE[s].c > purse(P)));
  const lead = who ? `${h.x.post} ${J(who.name, '이가')}` : `나이 많은 ${fk} 하나가`;
  const text = `${J(f.name, '을를')} ${e.wait ? '세우고도 아직 빌린 집에서 지낸다. 올해도 장마가 오기 전에' : '세우고 처음 맞는 여름이다. 장마가 오기 전에'} ${lead} 목수를 데리고 왔다. "${D.SAY.call[f.kind] || '주인어른'}, ${fk}들이 언제까지 남의 집에서 잘 수는 없습니다. 어디에 기둥을 세울지 오늘 정해 주십시오."`;
  const ch = LIFE.AUTO.delegated(P) ? Math.max(0, l.indexOf(auto(P))) : yield { ask: `${f.name}의 터`, text, who: who || undefined, npc: who || undefined, month: P.month, options: l.map(s => [D.SITE[s].t, D.SITE[s].h]).concat([['아직 정하지 않고 빌린 집에서 한 해 더 지낸다', '내년에 다시 정한다']]) };
  say(P, text); if (!(ch < l.length)) { say(P, '▸ 아직 정하지 않고 빌린 집에서 한 해 더 지낸다', 'pick'); say(P, `목수를 돌려보냈다. ${fk}들은 다시 마루에 이불을 폈다. 내년에 다시 정하기로 했다.`, 'muted'); e.wait = P.year; return; }
  const s = D.SITE[l[ch]]; say(P, `▸ ${s.t}`, 'pick'); if (s.c) pay(P, s.c); e.s = l[ch]; say(P, s.say, 'ok'); P.events.push(`${P.age}세에 ${f.name}의 터를 ${s.n}에 잡았다`);
}

// ---------- 짓기 ----------
E.why = function (P, k) { // 못 짓는 까닭. 빈 글이면 지을 수 있다
  const f = F(P), d = f && def(P, k); if (!d) return '지을 수 없다'; const e = est(P);
  if (E.has(P, k)) return '이미 지었다'; if (e.w) return e.w.k === k ? '짓고 있다' : '지금 짓는 것이 끝나야 한다'; if (!e.s) return '터부터 정해야 한다';
  if ((f.tier || 0) < d.t) return `${J(E.tierName(f.kind, d.t), '이가')} 되어야 한다`; if (d.need && !E.has(P, d.need)) return `${J(d.need, '이가')} 먼저 있어야 한다`;
  if (P.captivity || P.jail) return '갇힌 몸으로는 할 수 없다'; if (purse(P) < d.c) return '돈이 모자란다'; return '';
};
E.tierName = (kind, t) => (LIFE.FORCE_TIERS[kind] || LIFE.FORCE_TIERS.방회).n[t];
E.bare = (P, k) => { const d = def(P, k); return !!d && (F(P).treasury || 0) - d.c < F(P).men * .5; }; // 짓고 나면 곳간이 바닥나는가
E.open = P => F(P) ? list(P).filter(d => !E.why(P, d.k)) : [];
E.start = function (P, k) { if (E.why(P, k)) return false; const d = def(P, k), f = F(P), e = est(P); pay(P, d.c); e.w = { k, due: P.year + d.y, y: P.year }; say(P, `${f.name}에 ${J(k, '을를')} 짓기 시작했다. ${d.y > 1 ? '두 해는 걸릴 일이라고 목수가 말했다' : '한 해면 된다고 목수가 말했다'}.`); if (LIFE.FR) LIFE.FR.note(P, `${J(k, '을를')} 짓기 시작했다`); return true; };
// 달마다의 할 일(engine/life.js opportunity)에 끼는 「건물을 올린다」
E.offers = function (P) {
  const f = F(P); if (!f || !est(P).s || est(P).w) return []; const l = E.open(P).slice(0, 5); if (!l.length) return [];
  return [{ n: `${f.name}에 건물을 올린다`, hint: `지을 만한 것: ${l.slice(0, 3).map(d => d.k).join(', ')}`, go: function* () {
    const l = E.open(P).slice(0, 5); if (!l.length) return;
    const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '무엇을 지을까', text: `${f.name}의 빈터를 한 바퀴 돌았다. 곳간의 돈과 일손을 보니 한 번에 하나는 지을 수 있겠다. 무엇부터 올릴까.`, month: P.month, options: l.map(d => [`${J(d.k, '을를')} 짓는다`, `${d.d}. ${I().money(d.c)}`]).concat([['돈을 아끼고 다음에 짓는다', '']]) };
    if (ch < l.length) E.start(P, l[ch].k); else say(P, '빈터는 그대로 두었다. 곳간을 조금 더 채운 뒤에 다시 보기로 했다.', 'muted');
  } }];
};

// ---------- 한 해 ----------
// 여름의 물음(engine/organizations/forcerun.js FR.year보다 먼저). 터를 정한 적 없는 옛 저장은 묻지 않고 땅을 보고 정한다
E.year = function* (P) { const f = F(P); if (!f) return; const e = est(P); if (e.s || f.home !== P.place) return; if (P.year - f.since > 4 && !e.wait) { e.s = auto(P); return; } if (P.year > f.since) yield* siteAsk(P); };
// 해를 넘길 때(engine/life.js forceYear): 다 지은 집, 지은 것들이 주는 힘
E.turn = function (P) {
  const f = F(P); if (!f) return; const e = est(P), sum = k => E.sum(P, k);
  if (!e.s && f.home !== P.place && P.year - f.since >= 2) { e.s = auto(P); const h = second(P); say(P, `내가 다른 고을에 머무는 사이 ${h ? `${h.x.post} ${J(h.b.name, '이가')}` : '남은 사람들이'} ${f.name}의 터를 ${D.SITE[e.s].n}에 잡았다. ${D.SITE[e.s].say}`); }
  if (e.w && P.year >= e.w.due) { const d = def(P, e.w.k); e.b.push({ k: e.w.k, y: P.year }); e.w = null; if (d) { say(P, `<b>${f.name}</b>에 ${J(d.k, '이가')} 다 지어졌다. ${d.done}`, 'big'); P.events.push(`${P.age}세에 ${f.name}에 ${J(d.k, '을를')} 지었다`); if (LIFE.FR) LIFE.FR.note(P, `${J(d.k, '이가')} 다 지어졌다`); } }
  if (e.t < (f.tier || 0)) { e.t = f.tier; const nw = list(P).filter(d => d.t === e.t && !E.has(P, d.k)).map(d => d.k); if (nw.length) say(P, `${E.tierName(f.kind, e.t)}의 살림이 되니 지을 수 있는 것이 늘었다. ${nw.slice(0, 4).join(', ')}${nw.length > 4 ? ' 들이다' : J(nw[Math.min(3, nw.length - 1)], '이다').slice(nw[Math.min(3, nw.length - 1)].length)}.`, 'muted'); }
  f.avg = Math.min(Math.max(f.avg || 1, Math.max(1, P.realm - 1)), (f.avg || 1) + sum('avg')); f.mood = Math.max(0, Math.min(100, (f.mood ?? 60) + sum('mood'))); f.treasury = (f.treasury || 0) + Math.round(sum('inc') * (1 + (f.tier || 0) * .3)); if (sum('name')) I().addFame(P, sum('name'));
  if (P.auto && e.s && !e.w) { const l = E.open(P); if (l.length && (f.treasury || 0) > l[0].c * 1.6) E.start(P, l[0].k); }
};
// 그림과 다음 대에 넘길 것
E.look = function (P) { const f = F(P); if (!f) return null; const e = est(P); return { kind: f.kind, tier: Math.min(4, f.tier || 0), site: e.s || '', has: e.b.map(x => x.k), n: f.name }; };
E.arts = (kind, has) => { const l = D.KIND[kind] || D.KIND.방회; return pick(has).map(k => (l.find(x => x.k === k) || {}).art).filter(Boolean); };
E.keep = P => F(P) && F(P).est ? { s: F(P).est.s, b: F(P).est.b.slice(), w: null, t: 0 } : null;
// 문파의 크기(지도와 대문 카드의 말): 셋 소, 중, 대. 이름값과 사람 수로 가른다
const FIVE = ['namgung', 'zhuge', 'peng', 'tang', 'murong']; // 오대세가(data/seat_realms.js)
E.rank = f => { const p = f.prestige || 1, s = f.size || 0; return p >= 3 ? 3 : p === 2 ? (['구파일방', '사교', '대형 문파'].includes(f.cat) || FIVE.includes(f.id) || s >= 700 ? 3 : 2) : s >= 200 ? 2 : 1; };
E.word = f => { const r = E.rank(f), W = { sect: ['소문파', '중문파', '대문파'], clan: ['작은 세가', '세가', '큰 세가'], gang: ['작은 방회', '방회', '큰 방회'], escort: ['표국', '표국', '큰 표국'], beggar: ['거지들의 방회', '거지들의 방회', '거지들의 방회'] , demon: ['작은 교단', '교단', '큰 교단'], bandit: ['흑도 무리', '흑도 무리', '큰 흑도 무리'], assassin: ['살수 무리', '살수 무리', '살수 무리'], info: ['장사와 소문의 무리', '장사와 소문의 무리', '장사와 소문의 무리'], guard: ['관의 무사들', '관의 무사들', '관의 무사들'] }[f.lad]; return W ? W[r - 1] : '세력'; };
})(typeof window !== 'undefined' ? window : globalThis);
