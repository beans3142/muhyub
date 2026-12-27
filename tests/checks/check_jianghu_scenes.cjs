// 강호 사건 대본(src/data/scenes/jh_*.js)을 모두 억지로 띄워 갈래마다 끝까지 가 본다: 멈춤, 채워지지 않은 자리, 숫자, 선택지 수, 괄호, 겹친 조사를 잡는다.
// node tests/checks/check_jianghu_scenes.cjs [대본 이름 앞머리] [글을 볼 이야기 id]
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global;
const html = fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^src\/(data|engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
const pre = process.argv[2] || 'j', show = process.argv[3], bad = [], plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/⁠/g, '').replace(/\s+/g, ' ').trim();
const FIDS = ['wudang', 'huashan', 'shaolin', 'namgung', 'tang', 'zhuge', 'demon', 'nokrim', 'river', 'heishui', 'bingung', 'jinyiwei', 'escortunion'];
const ids = Object.keys(ACTS).filter(k => (/^(jw_|jd|jx)/.test(k) && k.startsWith(pre)) || (pre === 'j' && ['k_herb', 'lf_child_fall', 'du_drill', 'sc_v_beast'].includes(k))), seenScene = new Set(), base = new Map();
const mk = (fid, age, seed) => { const P = V2.create({ seed, start: 'jeong' }); P.auto = false; P.age = age; P.year = P.born ? P.born + age : 1512; P.realm = age >= 20 ? 2 : 1; P.wealth = 100; const f = LIFE._in.facDef(fid); P.member = { fid, rank: 1, kind: '제자', y: P.year - 5, inst: null, st: 40 }; P.name = P.name || '한도윤'; if (!(P.arts || []).length) P.arts = [{ n: '시험', def: { n: '시험' } }]; P.actMem = {}; P.month = 3; P.hurt = 0; return P; };
let runs = 0;
for (const id of ids) for (const h of ACTS[id].happen) {
  if (h.off) continue; // 원장에서 일부러 닫은 갈래(src/data/scenes/evl/z2_*.js off)
  let hit = 0;
  for (const fid of FIDS) for (let k = 0; k < 4; k++) {
    const P = mk(fid, k % 2 ? 24 : 16, 77 + k * 131 + fid.length), i = LIFE._in, f = i.facDef(fid); let arg;
    if (id === 'jd') { const l = LIFE.ORG.insts(f); arg = null; for (const x of l.length ? l : [{ id: 'x', n: '무사대', head: '대주', kind: 'guard' }]) { const c = { f, x, h: LIFE.ORG.head ? LIFE.ORG.head(P, f, x) : i.makeNpc(P, x.head, [2, 3]) }; const cx = ACTS.jd.ctx(P, { arg: c }); cx.P = P; if (h.w(cx) > 0) { arg = c; break; } } if (!arg) continue; }
    else if (id.startsWith('jw_')) arg = { S: { id: 'war', step: id.slice(3), n: {}, at: 0, v: { hq: f.n, foe: '천마신교', foeUnit: '혈랑대', foeFid: 'demon', front: k > 1 ? '장강 무창 나루' : '감숙 난주 성 밖', ally: '옆 단주', unit: 14, unit0: 14, unitAvg: 1.5, foeMen: 12, junior: k % 2 ? 0 : 1, score: 0, mor: 60, mom: 0, sworn: 1, lead: '하현강', leadT: '장로', gave: '오삼', gaveRice: /face/.test(h.id) ? 1 : 0, txt: '저쪽이 칼을 들었다.' } } };
    else { // 엔진이 건네는 손을 흉내 낸다
      const mk1 = (r, sk) => Object.assign(i.makeNpc(P, r, [0, 0]), { sk }), l = [mk1('사형', 50), mk1('사제', 30)], fight = function* () { return { win: P.R() < 0.5 }; }, no = () => {};
      if (id === 'jx_exam') { arg = { teach: '연무장 교두', list: l, first: k === 0, step: '셋째 초식', open: k % 2 === 0, weak: l[1], hot: true, bare: k === 2, out: { me: 0 } }; P.enl = 1; }
      else if (id === 'jx_feud') arg = { low: fid.length % 2 === 0, inner: k > 1, st: k % 2 + 1, line: k > 1 ? '비무를 핑계로 맞섰다. 복면한 자들도 나왔다.' : '두 집의 땅 다툼이 커졌다.', k: '경계', myN: '장로 하현강', foeN: '장로 심겸', mine: f.n, other: '종남파', hurtN: '백도윤', nudge: no, help: no, tie: no, fight, beat: no, save: no, lose: no };
      else if (id === 'jx_bandit') { const bk = LIFE.ACT.bucket(P), dark = ['bandit', 'gang', 'cult'].includes(bk); P.realm = [1, 2, 3, 5][k]; arg = { side: dark ? '사' : '정', f, tn: '흑풍채', bt: dark ? '관주' : '채주', boss: mk1('채주', 0), tier: ['low', 'mid', 'lead', 'high'][k], seat: k > 1, water: k < 3 && fid.length % 2 === 1, raider: { n: mk1('젊은 고수', 0), fn: '화산파' }, done: k2 => { if (!['win', 'lose', 'talk', 'back', 'loot', 'tribute'].includes(k2)) throw new Error('모르는 갈래 ' + k2); }, fight }; }
      else if (id === 'jx_fort') { P.realm = [1, 2, 3, 5][k]; const boss = mk1('채주', 0); arg = { side: '정', f, tn: '흑풍채', bt: '채주', boss, tier: ['low', 'mid', 'lead', 'high'][k], seat: k > 1, water: false, done: no, fight, fo: { tn: '흑풍채', boss, step: { scout: 0, supply: 1, assault: 2 }[h.id], y: P.year - 1, men: 1 + k % 3, know: k % 2, cut: k > 1 ? 1 : 0 } }; }
      else arg = { foe: '전란을 틈탄 도적 떼', npc: mk1('우두머리', 0), here: '마을', lose: no, flee: no, fight };
    }
    const keep = ACTS[id].happen; ACTS[id].happen = [h];
    try {
      const from = id === 'sc_v_beast' ? { id: h.id === 'drill' ? 'sc_v_teach' : id } : undefined; // 옛 사건 번호로 갈래가 갈린다(src/data/scenes/evl/self.js K.is)
      const probe = ACTS[id].ctx(P, { arg, from }); probe.P = P; probe.me = {}; if (!(h.w(probe) > 0)) continue;
      const g = LIFE.ACT.run(P, { id, n: '시험', arg, from }, 3), n0 = (P.log || []).length; let r = g.next(), n = 0; hit++; runs++;
      const texts = [];
      while (!r.done && n++ < 80) {
        const v = r.value; if (v && v.ask) { const os = (v.options || []).map(o => plain(Array.isArray(o) ? o[0] : o.t || o)); if (v.stake) { texts.push(plain(v.text), ...os); if (os.length > 6) bad.push(`${h.id}: 선택지 ${os.length}`); for (const o of os) if (/[()]/.test(o)) bad.push(`${h.id}: 괄호 ${o}`); if (show === h.id) console.log('\n■', v.ask, '\n ', plain(v.text), '\n   ·', os.join('\n   · ')); } const a = Math.floor(P.R() * os.length); if (show === h.id && v.stake) console.log('   ▶', os[a]); r = g.next(a); } else r = g.next(0);
      }
      const lines = (P.log || []).concat(P.card || []).flatMap(c => (c && c.lines) || []).map(l => plain(l.t)); if (show === h.id) console.log('   = ', lines.slice(-4).join('\n     '));
      for (const t of texts.concat(lines)) { if (/\{[a-zA-Z]+(\|[^}]*)?\}|undefined|NaN|\[object/.test(t)) bad.push(`${h.id}/${fid}: ${t.slice(0, 120)}`); }
      for (const t of texts) if (/[0-9]/.test(t)) bad.push(`${h.id}: 숫자 ${t.slice(0, 80)}`);
    } catch (e) { bad.push(`${h.id}/${fid}: ${e.stack.split('\n').slice(0, 4).join(' ')}`); } finally { ACTS[id].happen = keep; }
  }
  if (!hit) bad.push(`${id}/${h.id}: 뜨는 자리가 없다`);
}
console.log(`대본 ${ids.reduce((s, k) => s + ACTS[k].happen.length, 0)}편, ${runs}번 돌림, 걸린 것 ${new Set(bad).size}`);
for (const b of new Set(bad)) console.log(' ', b);
process.exitCode = bad.length ? 1 : 0;
