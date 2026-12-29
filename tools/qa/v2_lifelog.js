// 출신마다 한 생을 끝까지 돌려 사람이 읽을 기록(.txt)을 남긴다(2026-12-15 사용자: 플레이 가능한 모든 삶을 QA).
// 기록은 게임의 「기록 내보내기」와 같은 꼴이고, 갈림길마다 [ask] 본문·[opts] 고를 수 있던 길·[trace] 사건 출처와 그때의 상태를 붙인다.
// 고르기는 자동 진행 규칙(LIFE.autoPick)이다. 사람 플레이가 아니므로 결과를 플레이 감상으로 읽지 않는다.
// 실행: node tools/qa/v2_lifelog.js [출력 폴더] [시드] [--long] [--part=0/3]   (--long은 예순 전에 죽지 않게 해 후반을 본다)
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const src = m[1]; if (!/^(data|engine|v2\/data|v2\/engine)\//.test(src)) continue; require(path.join(root, src)); }
LIFE.init();
const args = process.argv.slice(2), out = args.find(a => !/^--|^\d+$/.test(a)) || path.join(root, 'artifacts', 'qa-lives'), seed0 = +(args.find(a => /^\d+$/.test(a)) || 1215);
if (args.includes('--long')) { const o = LIFE.AF.save; LIFE.AF.save = function (P) { return P.age < 60 ? true : o.apply(this, arguments); }; }
fs.mkdirSync(out, { recursive: true });
const plain = s => String(s || '').replace(/<div class="sense">/g, ' (').replace(/<\/div>/g, ') ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const R = LIFE.REALMS;
const snap = P => { const m = P.member, f = m && LIFE.facDef(m.fid); return `${R[P.realm]}${['초입', '완숙', '극'][P.stage || 0] || ''} 내공${Math.round(P.qi || 0)} 깨달음${P.enl || 0} 명성${Math.round(P.fame || 0)} 악명${Math.round(P.infamy || 0)} ${f ? f.n + '·' + (m.kind || '') + (m.rank != null ? '·' + m.rank : '') : '무소속'}(${LIFE.sideOf ? LIFE.sideOf(P) : ''})`; };
const sum = [], [PART, OF] = (args.find(a => /^--part=/.test(a)) || '--part=0/1').slice(7).split('/').map(Number); // --part: 출신을 나눠 그 몫만 돈다
V2.START_IDS.forEach((st, i) => {
  if (i % OF !== PART) return;
  const P = V2.create({ seed: seed0 + i * 7919, start: st }); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0; const asks = {};
  while (!r.done && k++ < 200000) { const v = r.value; let a = null;
    if (v && v.ask) { if (!v.input) a = LIFE.autoPick(P, v.options || [], P.R);
      const src = (LIFE.srcOf ? LIFE.srcOf(P) : []).slice(-3).join('>');
      const cur = P.log[P.log.length - 1], at = cur && cur.year === P.year ? cur.lines.length : 0; (asks[P.year] = asks[P.year] || []).push([at, `[ask] ${P.month || 0}월 「${v.ask}」 ${plain(v.text).slice(0, 400)}\n[opts] ${(v.options || []).map((o, j) => (j === a ? '▸' : '') + plain(Array.isArray(o) ? o[0] : o && o.t)).join(' · ')}\n[trace] 사건=${v.arc || v.id || src} · ${snap(P)}`]); } // 2026-12-15: 질문을 그 해 끝이 아니라 물은 자리(그때까지 쌓인 줄 뒤)에 끼운다
    r = g.next(a); }
  const lines = [`${st} seed=${seed0 + i * 7919} · ${P.age}세에 끝남 · 특성=${(P.traits || []).map(t => t.n || t).join('·')}`];
  for (const c of P.log) { lines.push('', `== ${c.age}세 (${c.year}) ${LIFE.atText ? LIFE.atText({ place: c.place }) : c.place || ''}`);
    const aq = (asks[c.year] || []).slice();
    c.lines.forEach((l, j) => { while (aq.length && aq[0][0] <= j) lines.push(aq.shift()[1]); lines.push(`${l.m ? l.m + '월 ' : ''}${l.cls ? '[' + l.cls + '] ' : ''}${plain(l.t)}`); });
    for (const q of aq) lines.push(q[1]); }
  if (P.end) { lines.push('', '== 엔딩', `${P.end.grade || ''} 「${P.end.name || ''}」`); if (P.end.story) lines.push(`숙명 「${P.end.story.title}」 — ${P.end.story.end}. ${plain(P.end.story.text)}`); try { lines.push(plain(LIFE.summary(P))); } catch (e) { /* 일대기 실패는 무시 */ } }
  fs.writeFileSync(path.join(out, `${String(i + 1).padStart(2, '0')}_${st}.txt`), lines.join('\n'));
  sum.push(`${st}\t${P.age}\t${R[P.peak]}\t${lines.length}`);
});
console.log('출신\t끝난 나이\t최고 경지\t줄 수\n' + sum.join('\n'));
