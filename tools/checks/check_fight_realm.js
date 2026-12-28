// 경지의 벽·초식·난전·협공의 회귀 검사(2026-12-09).
// 실행: node tools/checks/check_fight_realm.js [생 수] [--part 1/2]  (1/2는 ①, 2/2는 ②만 본다)
// ① 자동으로 산 생에서 경지마다 가운데값: 세부 능력치(화면 값), 전투력, 한 경지 위·아래 상대와의 이길 몫(LIFE.duelOdds)
// ② 장면으로 산 생(아무렇게나 고름)에서 경지 차이별 승패, 초식을 펼친 횟수·통한 횟수, 난전·협공·지형 서술 횟수
global.window = global;
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const I = LIFE._in, args = process.argv.slice(2), PART = args.includes('--part') ? args[args.indexOf('--part') + 1] : '', ONE = PART !== '2/2', TWO = PART !== '1/2', N = +(/^\d+$/.test(args[0]) ? args[0] : 40);
const med = a => { const s = a.filter(x => !isNaN(x)).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const pc = x => isNaN(x) ? '  - ' : `${Math.round(x * 100)}%`.padStart(4);
function foe(P, realm) { const r = P.R; return { name: '시험', role: '무사', realm, stage: Math.floor(r() * 3), g: Math.max(0, Math.min(5, I.COMMON_GRADE[realm] - (r() < 0.3 ? 1 : 0))), sung: 6 + Math.floor(r() * 6), qiK: 0.8 + r() * 0.7, real: 100 + Math.floor(r() * 600), rels: [] }; }
const odds = (P, realm) => { let s = 0; for (let k = 0; k < 16; k++) s += LIFE.duelOdds(P, foe(P, realm)); return s / 16; };
const snaps = {};
const fights = [], forms = [];
LIFE.fightSpy = (P, n, opts, stage) => { if (n && n.realm != null && !P.auto) fights.push({ g: n.realm - P.realm, win: /승/.test(stage) }); };
const use0 = LIFE.FM.use; LIFE.FM.use = function (P, pk, n) { const u = use0.apply(this, arguments); forms.push({ g: n && typeof n === 'object' ? n.realm - P.realm : null, ok: u.ok }); return u; };
const lines = [];
function live(seed, auto) {
  const P = V2.create({ seed, start: V2.START_IDS[(seed) % V2.START_IDS.length] }); P.auto = auto;
  const g = LIFE.run(P); let r = g.next(), k = 0, y = P.year;
  while (!r.done && k++ < 200000) {
    if (auto && P.year !== y) { y = P.year; if (P.realm >= 1 && P.age >= 16) (snaps[P.realm] = snaps[P.realm] || new Map()).set(seed, { cp: LIFE.CP.of(P), 완력: LIFE.BS.shown(P, '완력'), 반사신경: LIFE.BS.shown(P, '반사신경'), 골강도: LIFE.BS.shown(P, '골강도'), up1: P.realm < 8 ? odds(P, P.realm + 1) : NaN, up2: P.realm < 7 ? odds(P, P.realm + 2) : NaN, same: odds(P, P.realm) }); }
    if (P.age === 16 && !P.flags.persona) { P.flags.persona = 1; if (P.arts.length) P.plan = ['수련', '협행·의뢰', '강호 유람'][seed % 3]; }
    r = g.next(r.value && r.value.ask ? Math.floor(P.R() * Math.max(1, (r.value.options || []).length)) : undefined);
  }
  if (!auto) for (const c of P.log) for (const l of c.lines || []) lines.push(String(l.t));
}
if (ONE) for (let s = 0; s < N; s++) live(7000 + s, true);
if (TWO) for (let s = 0; s < N; s++) live(9000 + s, false);
console.log('경지   표본 | 완력 반사 골강(화면) | 전투력 | 같은 경지 · 한 경지 위 · 두 경지 위');
const row = {}, cnt = {};
for (let r = 1; r <= 7; r++) { const L = [...(snaps[r] || new Map()).values()]; if (!L.length) continue; const m = k => med(L.map(o => o[k])); cnt[r] = L.length; row[r] = { 완력: m('완력'), up1: m('up1'), up2: m('up2'), same: m('same') };
  console.log(`${I.REALMS[r].padEnd(4)} ${String(L.length).padStart(4)} | ${['완력', '반사신경', '골강도'].map(k => Math.round(m(k)).toString().padStart(5)).join('')} | ${LIFE.CP.fmt(m('cp')).padStart(7)} | ${pc(m('same'))} ${pc(m('up1'))} ${pc(m('up2'))}`); }
const gap = {}; for (const f of fights) { const k = Math.max(-2, Math.min(3, f.g)); (gap[k] = gap[k] || [0, 0]); gap[k][0]++; if (f.win) gap[k][1]++; }
console.log('장면 싸움 경지 차이(상대−나)별 승: ' + Object.keys(gap).sort((a, b) => a - b).map(k => `${k}: ${gap[k][1]}/${gap[k][0]}`).join(' · '));
const fg = {}; for (const f of forms) { const k = f.g == null ? '?' : Math.max(-1, Math.min(2, f.g)); (fg[k] = fg[k] || [0, 0]); fg[k][0]++; if (f.ok) fg[k][1]++; }
console.log(`초식 ${forms.length}번 펼쳐 ${forms.filter(f => f.ok).length}번 통함 · 경지 차이별 ` + Object.keys(fg).map(k => `${k}: ${fg[k][1]}/${fg[k][0]}`).join(' · '));
const S = LIFE.SC.stat, natural = S.crowd + S.foeGang + S.joint;
// 졸개를 거느린 우두머리와의 싸움은 드물어 마흔 생에 한 번도 안 올 때가 있다. 운에 맡기지 않고 직접 붙여 본다
if (TWO) for (let s = 0; s < 6; s++) { const P = V2.create({ seed: 9100 + s, start: V2.START_IDS[s % V2.START_IDS.length] }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && P.age < 24 && k++ < 50000) r = g.next(r.value && r.value.ask ? 0 : undefined); if (!P.alive || P.age < 24) continue;
  P.auto = false; P.realm = Math.max(P.realm, 2); P.hurt = 0; P.wounds = []; const n = I.makeNpc(P, '산적 두목', [0, 0], { sex: 'm' }); n.realm = P.realm; n.men = 14;
  const f = (I.fight ? I.fight(P, n, {}) : LIFE.SC.duel(P, n, {}, I.perceive(P, n))); let x = f.next(); k = 0; while (!x.done && k++ < 400) x = f.next(x.value && (x.value.options || []).length ? Math.floor(P.R() * x.value.options.length) : undefined); }
console.log(`졸개 거느린 싸움: 생에서 ${natural}번, 직접 붙여 ${S.crowd + S.foeGang + S.joint - natural}번`); console.log('서술', JSON.stringify(S), `협공 줄 ${lines.filter(t => /협공/.test(t)).length}`);
// 세부 능력치가 경지를 따른다: 일류의 화면 완력이 삼류의 1.5배 넘게
if (ONE) assert(row[1] && row[3], '삼류와 일류의 표본이 없다');
if (ONE) assert(row[3].완력 > row[1].완력 * 1.5, '세부 능력치가 경지를 따르지 않는다');
// 한 경지 위는 대개 진다(가운데값 35% 아래), 두 경지 위는 거의 진다(10% 아래)
for (const r of Object.keys(row).filter(r => cnt[r] >= 5)) { if (!isNaN(row[r].up1)) assert(row[r].up1 < 0.35, `${I.REALMS[r]}: 한 경지 위를 너무 자주 이긴다`); if (!isNaN(row[r].up2)) assert(row[r].up2 < 0.1, `${I.REALMS[r]}: 두 경지 위를 이긴다`); }
if (TWO) assert(forms.length >= 10 && forms.filter(f => f.ok).length >= forms.length * 0.3, '초식이 거의 통하지 않는다');
if (TWO) assert(S.crowd + S.foeGang + S.joint > 0 && /* 직접 붙인 싸움까지 센다 */ S.meleeBeat > 0 && S.terrain > 0, '난전·협공·지형 서술이 없다');
console.log('check_fight_realm 통과');
