// 사건 발생 조건 검사(2026-12-27, docs/design/systems/when.md)
//  node tools/checks/check_when.cjs            표의 빈칸과 오타, 처지마다 막혀야 할 결, 여섯 생(예순 살까지)의 어긋난 장면
//  node tools/checks/check_when.cjs 표          사건이 뜨는 길의 표를 찍는다
//  node tools/checks/check_when.cjs 생 <씨앗부터> <몇 생>
global.window = global; const fs = require('fs'), path = require('path'), bad = [], root = path.resolve(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); const D = WHEN, W = LIFE.WHEN, E = WHEN_EVENTS, K = new Set(D.K), T = {}; for (const t of LIFE.TPL) T[t.id] = t;
const COND = new Set('성함 다침 크게다침 무공 고수 무공없음 무명 이름남 알려짐 악명 별호 빈털터리 가난 부자 큰부자 자리없음 말단 가운데자리 윗자리 우두머리 문파 떠돎 문주 수하있음 정파 사파 마교 관부 표국 세가 절 내선함 내악함 나다혈 나냉정 나꾀 나의리 나오만 나겁 나뒤끝 아이 젊은이 중년 늙은이 남 여 유부 홀몸 혼기 큰고을 다투는땅 전란'.split(' '));
const mode = process.argv[2];
if (mode === '표') { console.log('갈래\t결\t급\t급한 일\t부르는 곳'); for (const r of D.SRC) console.log([r[1], r[2], r[3], r[4] ? '예' : '', String(r[0]).slice(2, -1)].join('\t')); for (const k in D.SLOT) console.log([D.SLOT[k][0], D.SLOT[k][1], '', '', '한 해의 칸 ' + k].join('\t')); for (const k in D.QUEUE) console.log([D.QUEUE[k][0], D.QUEUE[k][1], '', D.QUEUE[k][3] ? '예' : '', '달의 차례 ' + k].join('\t')); process.exit(0); }
// ---------- 표 ----------
for (const [n, t] of [['STATE', D.STATE], ['PLAN', D.PLAN]]) for (const s in t) for (const k in t[s]) if (!K.has(k)) bad.push(`${n} ${s}: 없는 결 ${k}`);
for (const r of D.SRC) if (!['옴', '벌', '뒤'].includes(r[1]) || !K.has(r[2]) || !(r[3] >= 1 && r[3] <= 4)) bad.push(`SRC ${r[0]} 칸이 틀렸다`);
for (const k in D.TPL_SRC) if (!K.has(D.TPL_SRC[k])) bad.push(`TPL_SRC ${k}`); const srcs = new Set(LIFE.TPL.map(t => t.src)); for (const s of srcs) if (!D.TPL_SRC[s]) bad.push(`결이 없는 사건 갈래 ${s}`);
for (const k in E) { const [id, h] = k.split('/'), A = ACTS[id]; if (!A && !T[id]) { bad.push(`${k} 없는 사건`); continue; } if (h && !(A && A.happen.some(x => x.id === h))) bad.push(`${k} 없는 갈래`); const e = W.tags(k); if (e.kind && !K.has(e.kind)) bad.push(`${k} 없는 결 ${e.kind}`); if (e.안 && e.밖) bad.push(`${k} 안과 밖이 함께`); for (const n of e.need) for (const x of n.replace(/^!/, '').split('/')) if (!COND.has(x.split(':')[0]) && !LIFE.SITU.known(x)) bad.push(`${k} 모르는 조건 ${x}`); }
for (const id in ACTS) if (!T[id] && !W.kindOf(id)) bad.push(`${id} 결이 없다(부르는 쪽이 따로 있는 사건은 data/when_events.js에 결을 적는다)`);
// ---------- 생 ----------
const FREE = /^(chain:|follow:|hook:|OUT\.|GO\.|RP\.visitNow|d:later)/, C = { 생: 0, 해: 0, 물음: 0, 꼬리표: 0, 벌임: 0, 찾아옴: 0, 뒷일: 0, 어긋남: 0 }, seen = {}, first = +(process.argv[3] || 300), n = +(process.argv[4] || 6);
for (let i = 0; i < n; i++) {
  const P = V2.create({ seed: first + i * 7919, start: V2.START_IDS[(i * 5) % V2.START_IDS.length] }); P.auto = false; const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 40000 && P.age <= 60) { const v = r.value; let a = null; const o = v && (v.occ || v.talk && v.talk.occ);
    if (v && (v.ask || v.talk) && !v.input && !v.notice) { C.물음++; if (o) { C.꼬리표++; C[o.lane]++; const S = LIFE.srcOf(P); if (o.lane === '찾아옴' && !o.urgent && !v.step && !S.some(x => FREE.test(x))) { const x = W.open(P, o.kind); if (x === 0 || x === 'h') { C.어긋남++; const key = `${W.state(P).join('·')} × ${o.kind} ${o.key}`; seen[key] = (seen[key] || 0) + 1; } } } }
    if (v && v.talk && v.talk.opts) a = Math.floor(P.R() * v.talk.opts.length); else if (v && v.ask && !v.input) { a = LIFE.autoPick(P, v.options || [], P.R); if (!Number.isInteger(a)) a = 0; } r = g.next(a); }
  C.생++; C.해 += Math.min(P.age, 60);
}
console.log(`사건 꼬리표 ${Object.keys(E).length} · 드나드는 길 ${D.SRC.length} · 처지 ${Object.keys(D.STATE).length} × 결 ${D.K.length}`); console.log(JSON.stringify(C)); for (const k of Object.keys(seen).slice(0, 12)) console.log('  ' + k + ' ' + seen[k]);
if (C.어긋남 > C.물음 * 0.02) bad.push(`처지와 어긋난 장면이 백에 둘을 넘는다(${C.어긋남}/${C.물음})`); if (C.꼬리표 < C.물음 * 0.9) bad.push(`결을 모르는 물음이 열에 하나를 넘는다`);
if (bad.length) { console.log('✗ ' + bad.length); for (const b of bad.slice(0, 40)) console.log('  ' + b); process.exit(1); } console.log('✓ 걸린 것 없음');
