// 새 글(src/data/scenes/draw)이 있는 장면이 실제 처지에서 새 글로 열리는지 본다. 열리지 않으면 게임은 아무 말 없이 옛 글을 띄운다.
// 상대를 대신 채워 넣지 않는다(scripts/lib/draw_lib.cjs의 scene()은 채워 넣어 이 고장을 가린다). 부모·스승처럼 그 생에 없을 수 있는 사람이 상대면 센 수만 알린다
// node tests/checks/check_new_text.cjs [k/n]
const { make, S, D, I } = require('../../scripts/lib/draw_lib.cjs'), G = globalThis; D.install();
const [K, N] = (process.argv[2] || '1/1').split('/').map(Number), lo = v => (Array.isArray(v) ? v[0] : v), bad = [], byId = {}; let seen = 0, kin = 0, skip = 0;
for (const t of LIFE.TPL) { if (LIFE.EVL.cut(t.id)) continue; (byId[t.id] = byId[t.id] || []).push(t); const e = G.EV_LEDGER && G.EV_LEDGER[t.id]; if (e && e[0] === '합침') { const k = LIFE.EVL.key(t.id); (byId[k] = byId[k] || []).push(t); } }
const KIN = /^(우리 |내 )?(아버지|어머니|엄마|아빠|스승|스승님|사부|사부님|아내|남편|배우자|정인|아들|딸|자식|형|누나|언니|오빠|동생|할머니|할아버지)$/;
Object.keys(D.index()).forEach((key, i) => {
  if (i % N !== K - 1) return; const [id, hid] = key.split('/'), A = S.def(id), h = A && A.happen.find(x => x.id === hid), ts = byId[id] || []; if (!h || h.off || !ts.length) { skip++; return; }
  let ran = 0; const why = new Set();
  for (const t0 of ts) for (let s = 1; s <= 3; s++) {
    const P = make(s * 7 + 3, s % 2 ? 'm' : 'f'), need = t0.need || {}; P.age = Math.max(22, lo(need.age) || 0); P.born = P.year - P.age;
    if (need.career) { P.career = lo(need.career); P.rung = Math.max(P.rung || 0, lo(need.rung) || 1); } if (need.realm != null) P.realm = Math.max(P.realm, lo(need.realm) || 0); if (need.fid) P.member = { rank: 3, kind: '문도', since: P.year - 5, fid: lo(need.fid) }; if (need.nomember) P.member = null;
    let c; try { c = A.ctx(P, LIFE.EVL.to(t0)); if (!c) continue; Object.assign(c, { P, mem: [], last: null, label: c.label || {}, me: c.me || S.me(P), picks: [], acc: {} }); c.lastOf = () => null; c.h = hid; if (h.prep) h.prep(c); } catch { continue; } // 이 생에 그 사람이 없다
    const sc = D.scene(key); try { const b = D.open(c, sc); if (!b || !b.length) { if (KIN.test((c.label || {})[sc.who] || '')) { kin++; continue; } why.add('상대가 없어 옛 글이 뜬다: ' + sc.who); } else { h.opts(c); if (!c._draw) why.add('고를 길이 모자라 옛 길이 뜬다'); } ran++; } catch (e) { ran++; why.add(String(e.message).slice(0, 90)); }
  }
  if (ran) seen++; else skip++; for (const w of why) bad.push(`${key}: ${w}`);
});
console.log(`새 글로 열어 본 장면 ${seen}, 이 처지로는 못 연 장면 ${skip}, 가족·스승이 없어 넘긴 것 ${kin}, 걸린 것 ${bad.length}`); for (const b of bad.slice(0, 60)) console.log(' ', b); process.exitCode = bad.length || !seen ? 1 : 0;
