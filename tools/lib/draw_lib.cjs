// 뽑기 장면을 아무 처지에나 세워 보는 도구들의 바탕. 처지는 조건 이름으로 부른다: set(P, n, '크게다침'), set(P, n, '나말재주')
// 쓰는 곳: tools/qa/show_draw.cjs(읽어 보기), tools/checks/check_draw.cjs(점검), tools/metrics/count_choice_use.cjs(특성이 무엇을 바꾸나)
const base = require('../qa/show_base.cjs'), { S, D, I } = base, T = LIFE.SITU, NV = LIFE.NV;
const LAD = { 정파: ['sect'], 사파: ['bandit', 'gang'], 마교: ['cult'], 관부: ['gov'], 표국: ['merc'], 세가: ['clan'], 절: ['monk'] };
const trait = (P, nm) => { if (P.traits.some(t => t.n === nm)) return; const d = [G.TRAITS, G.TRAITS_MINOR, G.TRAITS_LIFE, G.TRAITS_AGE, G.TALENT_NEW].flatMap(l => l || []).find(t => t.n === nm); P.traits.push(Object.assign({}, d || { n: nm, c: '성정', fx: {} })); };
const G = globalThis;
const join = (P, ks) => { const f = G.FACTIONS ? (Array.isArray(G.FACTIONS) ? G.FACTIONS : Object.values(G.FACTIONS)) : []; for (const x of f) { P.member = { fid: x.id, rank: 2, disc: null, since: P.year - 5, kind: '정식' }; if (ks.includes(S.bucket(P))) return true; } P.member = null; return false; };
const nick = P => { P.epithet = P.epithet || '낙화검'; };
const rel = r => (P, n) => { n.rels = (n.rels || []).filter(x => !['원수', '숙적', '습격자'].includes(x)).concat(r); };
const ally = (P, r, react) => { const m = I.makeNpc(P, '벗', [2, 2], {}); m.age = 25; m.sex = 'f'; I.meet(P, m, r || '벗'); m.bond = 60; m.home = P.place; if (react) m.react = react; return m; };
const SET = {
  성함: P => { P.hurt = 0; }, 다침: P => { P.hurt = 1; }, 크게다침: P => { P.hurt = 2; }, 무공: P => { P.realm = Math.max(2, P.realm); }, 고수: P => { P.realm = 5; }, 무공없음: P => { P.realm = 0; P.arts = []; },
  무명: P => { P.fame = 0; P.infamy = 0; P.epithet = null; }, 이름남: P => { P.fame = 60000; nick(P); }, 알려짐: P => { P.fame = 600000; nick(P); }, 악명: P => { P.infamy = 60000; P.fame = 100; nick(P); }, 별호: nick,
  빈털터리: P => { P.wealth = 2; }, 가난: P => { P.wealth = 12; }, 부자: P => { P.wealth = 500; }, 큰부자: P => { P.wealth = 3000; },
  자리없음: P => { P.member = null; }, 떠돎: P => { P.member = null; P.force = null; }, 문파: P => join(P, ['sect']), 말단: P => { join(P, ['sect']); P.member.rank = 0; }, 가운데자리: P => { join(P, ['sect']); P.member.rank = 3; }, 윗자리: P => { join(P, ['sect']); P.member.rank = 9; }, 우두머리: P => { P.force = { n: '청류문', men: 20, kind: '문파' }; }, 문주: P => { P.force = { n: '청류문', men: 20, kind: '문파' }; }, 수하있음: P => { P.men = 12; },
  내선함: P => { P.align = 50; }, 내악함: P => { P.align = -50; }, 나다혈: P => trait(P, '불같음'), 나냉정: P => trait(P, '냉정'), 나꾀: P => trait(P, '의심'), 나의리: P => trait(P, '의리'), 나오만: P => trait(P, '오만'), 나겁: P => trait(P, '겁'), 나뒤끝: P => trait(P, '집념'),
  아이: P => { P.age = 12; }, 젊은이: P => { P.age = 20; }, 중년: P => { P.age = 42; }, 늙은이: P => { P.age = 62; }, 남: P => { P.sex = 'm'; }, 여: P => { P.sex = 'f'; }, 유부: P => { const m = ally(P, '배우자'); P.spouse = m; }, 홀몸: P => { P.spouse = null; },
  산문안: P => { join(P, ['sect']); P.plan = '수련'; }, 길위: P => { P.road = P.road || { ids: [P.place], at: 0, with: [], cum: [0], d: 1 }; }, 고향: P => { P.birthHome = P.place; }, 폐관: P => { P.closed = true; }, 수련중: P => { P.plan = '수련'; }, 요양중: P => { P.plan = '요양'; }, 이야기중: P => { P.chain = { id: 'manual', step: 'x', v: {}, n: {} }; }, 전쟁: P => { P.chain = { id: 'war', step: 'x', v: {}, n: {} }; }, 매인몸: P => { P.jail = 1; },
  봄: P => { P.month = 4; }, 여름: P => { P.month = 7; }, 가을: P => { P.month = 10; }, 겨울: P => { P.month = 12; },
  한참위: (P, n) => { P.realm = Math.max(P.realm, 5); n.realm = Math.min(n.realm, P.realm - 2); }, 한참아래: (P, n) => { P.realm = Math.min(P.realm, 1); n.realm = P.realm + 3; }, 강함: (P, n) => { n.realm = 1; P.realm = 2; }, 약함: (P, n) => { P.realm = 1; n.realm = 2; }, 비등: (P, n) => { n.realm = P.realm; },
  데면: (P, n) => { n.bond = 5; }, 가까움: (P, n) => { n.bond = 45; }, 깊음: (P, n) => { n.bond = 80; }, 틀어짐: (P, n) => { n.bond = -20; }, 원수: (P, n) => { rel('원수')(P, n); n.bond = -50; }, 은인: rel('은인'), 살려줬음: (P, n) => { n.spared = P.year - 3; }, 식구원수: (P, n) => { rel('원수')(P, n); n.bond = -60; P.flags.familyFoe = n.id; }, 습격: rel('습격자'), 죽일까닭: (P, n) => { rel('원수')(P, n); n.bond = -50; },
  같은문파: (P, n) => { if (!P.member) join(P, ['sect']); n.fid = P.member.fid; }, 그다침: (P, n) => { n.hurt = 2; }, 그여: (P, n) => { n.sex = 'f'; }, 그남: (P, n) => { n.sex = 'm'; }, 손위: (P, n) => { n.age = P.age + 12; }, 손아래: (P, n) => { n.age = Math.max(8, P.age - 9); }, 또래: (P, n) => { n.age = P.age; },
  동행: P => { P.comp = ally(P).id; }, 스승있음: P => ally(P, '스승'), 제자있음: P => ally(P, '제자'), 자식있음: P => ally(P, '자식'), 부모있음: P => ally(P, '어머니'), 정인있음: P => ally(P, '정인'), 형제같은벗: P => ally(P, '벗'), 원수있음: P => ally(P, '원수'),
  사람죽여봄: P => { P.kills = 2; }, 손에피많음: P => { P.kills = 12; }, 사람안죽임: P => { P.kills = 0; }, 협행이력: P => { P.deeds.협행 = 4; }, 구휼이력: P => { P.deeds.구휼 = 3; }, 표행이력: P => { P.deeds.표행 = 4; }, 약탈이력: P => { P.deeds.약탈 = 3; }, 청부이력: P => { P.deeds.청부 = 3; }, 술이력: P => { P.deeds.술 = 4; },
  빚있음: P => { P.debt = 20; }, 수배중: P => { P.wanted = true; }, 마기낌: P => { P.mad = { lv: 2 }; }, 이겨본몸: P => { P.fights = 12; P.wins = 11; }, 져본몸: P => { P.fights = 10; P.wins = 2; }, 옛상처: P => { P.wounds = [{ k: '외상', lv: 1, part: '팔' }]; }, 영약있음: P => { P.pills = [{ g: '하품', n: '소청단' }]; }, 비급있음: P => { P.books = [{ def: { n: '흑교월창법' } }]; }, 좋은병기: P => { P.weapon = 2; }, 의술앎: P => { P.skill.doctor = 200; }, 회임: P => { P.sex = 'f'; P.preg = {}; }, 아이가짐: P => { P.preg = {}; }, 새신랑신부: P => { const m = ally(P, '배우자'); P.spouse = m; P.married = P.year; },
};
// 조건 이름 하나를 참이 되게 처지를 만진다. 못 만들면 false
function set(P, n, t) {
  if (t[0] === '!') { const k = t.slice(1); const un = { 무공: '무공없음', 크게다침: '성함', 다침: '성함', 가난: '부자', 빈털터리: '부자', 남: '여', 여: '남', 문파: '떠돎', 유부: '홀몸', 원수: '데면', 그여: '그남', 그남: '그여', 수하있음: null }[k]; return un ? set(P, n, un) : true; }
  if (/^(모름|앎):/.test(t)) return set(P, n, t.slice(t.indexOf(':') + 1)); let m;
  if (/^(판|나온말|지난|고른|값|성공|실패|다시)/.test(t)) return true;
  if ((m = t.match(/^곁:(.+)$/))) { let c = T.mates(P)[0]; if (!c) { SET.동행(P); c = T.mates(P)[0]; } if (T.REACTS.includes(m[1])) c.react = m[1]; else return m[1].split('/').some(k => T.REACTS.includes(k) ? (c.react = k, true) : set(P, c, k)); return true; }
  if (t.includes('/') && !t.includes(':')) { const l = t.split('/'); return set(P, n, l[(P.seed || 0) % l.length]) || l.some(k => set(P, n, k)); }
  if (T.REACTS.includes(t)) { n.react = t; return true; } if (SET[t]) return SET[t](P, n) !== false; if (LAD[t]) return join(P, LAD[t]);
  if (/^나/.test(t) && G.SITU_TRAITS[t.slice(1)]) { const l = G.SITU_TRAITS[t.slice(1)]; trait(P, l[(P.seed || 0) % l.length]); return true; }
  if ((m = t.match(/^(돈|나이|경지|그나이):(\d+)/))) { if (m[1] === '돈') P.wealth = Math.max(P.wealth || 0, +m[2] + 5); else if (m[1] === '나이') P.age = +m[2]; else if (m[1] === '그나이') n.age = +m[2]; else P.realm = +m[2]; return true; }
  if ((m = t.match(/^특:([^/]+)/))) { trait(P, m[1].replace(/_/g, ' ')); return true; } if ((m = t.match(/^직업:([^/]+)/))) { P.career = T.JOB[m[1]]; return true; }
  if ((m = t.match(/^지님:([^/]+)/))) { (P.bag = P.bag || { no: 0, items: [] }).items.push({ id: 'x', n: m[1], tags: [m[1]] }); return true; } if ((m = t.match(/^다친곳:([^/]+)/))) { P.wounds = [{ k: '외상', lv: 2, part: m[1] }]; P.hurt = 1; return true; }
  if ((m = t.match(/^병기:([^/]+)/))) { P.arts = []; P.wpnFocus = m[1]; return true; } if ((m = t.match(/^결:([^/]+)/))) { const f = LIFE.PS.base; n._base = m[1]; if (!f._w) { LIFE.PS.base = x => (x && x._base) || f(x); LIFE.PS.base._w = 1; } return true; }
  if ((m = t.match(/^(지방|바이옴):([^/]+)/))) { const id = Object.keys(G.PLACES2).find(k => (m[1] === '지방' ? G.PLACES2[k].r : LIFE.LAND.biome(k)) === m[2] || m[1] === '바이옴' && (G.LAND.BIOME[LIFE.LAND.biome(k)] || {}).up === m[2]); if (!id) return false; P.place = id; return true; }
  if (['다정', '느긋', '여림', '수다', '짓궂', '당차', '고집', '의리', '뚝뚝', '냉', '셈', '허영'].includes(t)) return set(P, n, '결:' + t); return false;
}
// 장면 하나를 세운다. o: { state: ['크게다침', …], seed, sex, past }
function scene(key, o = {}) {
  const [id, hid] = key.split('/'), D0 = S.def(id), h = D0.happen.find(x => x.id === hid), sc = D.parse()[key], P = base.make(o.seed || 11, o.sex), who = (sc && sc.who) || h.main || 'n';
  P.age = 26; P.deeds = P.deeds || {}; P.skill = P.skill || {}; P.wealth = 40; P.traits = []; const n = I.makeNpc(P, o.role || '동료', [2, 2], {}); n.age = 27; n.sex = (o.seed || 1) % 3 ? 'm' : 'f'; I.meet(P, n, '아는 사람'); n.realm = 2; n.home = P.home; n.bond = 12;
  const st = (o.state || []).slice().sort((a, b) => (/자리|문파|사파|정파|마교|관부|세가|절|표국/.test(a) ? 0 : 1) - (/자리|문파|사파|정파|마교|관부|세가|절|표국/.test(b) ? 0 : 1)), pre = st.map(t => set(P, n, t));
  if (o.past) (P.actMem[id] = P.actMem[id] || []).push({ y: P.year - 5, h: hid, pick: o.past, ok: true, picks: [o.past], peer: n.name });
  const t = { id, n: h.title, at: '길가', arg: { n, cast: { n }, cost: 3, enough: true, pay() {}, done() { return true; }, can: { kneel: true, hide: false }, hint: {}, g: '오만' } }; let c = null; try { c = D0.ctx(P, t); } catch (e) { c = null; }
  if (!c) c = { fake: 1 }; c.cast = c.cast || {}; c.label = c.label || {}; Object.assign(c, { P, mem: (P.actMem || {})[id] || [], picks: [], acc: {}, me: c.me || S.me(P) }); c.last = c.mem[c.mem.length - 1] || null; c.lastOf = k => c.mem.filter(m => m.h === k).pop() || null;
  try { if (h.prep) h.prep(c); } catch (e) { c.fake = 1; }
  const own = c.cast[who]; if (!own || c.fake) { c.cast[who] = n; c.label[who] = c.label[who] || n.name; } const n2 = c.cast[who]; if (n2 !== n) { const pr = P.realm; for (const t of st) if (/^(데면|가까움|깊음|틀어짐|원수|은인|살려줬음|식구원수|습격|그다침|그여|그남|죽일까닭|한참위|한참아래|강함|약함|비등|결:)/.test(t) || T.REACTS.includes(t)) set(P, n2, t); if (/^(한참|강함|약함|비등)/.test(st.join(' '))) void pr; }
  if (sc) for (const s of [sc.open, ...Object.values(sc.nodes)].flatMap(p => p.slots).concat([...sc.opts, ...Object.values(sc.nodes).flatMap(q => q.opts)].flatMap(w => [...w.slots, ...Object.values(w.after || {}).flatMap(a => a.slots)]))) for (const u of s.l) for (const b of u.beats) if (/^[a-z]+$/.test(b.who) && !c.cast[b.who]) { c.cast[b.who] = I.makeNpc(P, '사람', [0, 0], {}); c.label[b.who] = c.label[b.who] || c.cast[b.who].name; }
  c.h = hid; return { P, n: n2, c, h, sc, t };
}
const strip = s => String(s || '').replace(/\u2060|\u241E/g, '').replace(/<[^>]+>/g, '');
const text = (c, beats) => strip(S.render(c, beats)), lab = (c, s) => strip(S.render(c, [['nar', typeof s === 'function' ? s(c) : s]]));
module.exports = Object.assign({}, base, { set, SET, scene, text, lab, strip, trait, T });
