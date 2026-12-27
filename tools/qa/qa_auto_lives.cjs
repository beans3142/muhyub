// 자동 QA 표본: 열두 출신 × 특성 단계 다섯(기본·하·중·상·극) = 예순 생을 끝까지 돌려 사람이 읽을 기록을 남긴다.
// 절차: skills/muhyub-life-qa/SKILL.md. 자동 진행(LIFE.autoPick)이므로 사람 플레이 감상이 아니다. 기록은 정독용 원문이다.
// 실행: node tools/qa/qa_auto_lives.cjs [출력 폴더] [시드 바탕]   (기본 출력 artifacts/qa-auto/<오늘>/lives, 시드 바탕 20261222)
// 기록 꼴은 tools/qa/v2_lifelog.js와 같고, 머리에 단계·더한 특성·성향·시드·소스 해시를 붙인다. 질문 본문은 자르지 않는다.
global.window = global;
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8'), hash = crypto.createHash('sha256');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const src = m[1]; if (!/^(data|engine|v2\/data|v2\/engine)\//.test(src)) continue; hash.update(fs.readFileSync(path.join(root, src))); require(path.join(root, src)); }
LIFE.init();
const { AUTO_LEVELS, TIERS, startTraits } = require('./qa_tiers.cjs');
const args = process.argv.slice(2), today = new Date().toLocaleDateString('sv-SE');
const out = args.find(a => !/^\d+$/.test(a)) || path.join(root, 'artifacts', 'qa-auto', today, 'lives'), seed0 = +(args.find(a => /^\d+$/.test(a)) || 20261222);
fs.mkdirSync(out, { recursive: true });
const plain = s => String(s || '').replace(/<div class="sense">/g, ' (').replace(/<\/div>/g, ') ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const R = LIFE.REALMS, STYLES = (LIFE.AUTO_STYLES || []).map(s => s.k || s);
const snap = P => { const m = P.member, f = m && LIFE.facDef(m.fid); return `${R[P.realm]}${['초입', '완숙', '극'][P.stage || 0] || ''} 내공${Math.round(P.qi || 0)} 깨달음${P.enl || 0} 명성${Math.round(P.fame || 0)} 악명${Math.round(P.infamy || 0)} ${f ? f.n + '·' + (m.kind || m.disc || '') + (m.rank != null ? '·' + m.rank : '') : '무소속'} 다침${P.hurt || 0} 돈${Math.round(P.wealth || 0)}`; };
const famLine = P => (P.bonds || []).filter(n => n.family).map(n => `${n.rels[0]} ${n.name}${n.alive === false ? '(죽음)' : ''}${n.apart ? '(떨어져)' : ''}`).join(', ');
// 그해 끝의 거처·식구 상태(검사용 [trace] 줄, 플레이어 글 아님). 감사 도구가 문구와 실제 상태를 맞대 본다(K04·K09·K17)
const KIN = ['아버지', '어머니', '형제자매', '배우자', '자식'];
const abodeSnap = P => ({ place: P.place, home: P.home, birth: P.birthHome, member: !!P.member, jail: !!P.jail, cap: !!P.captivity, war: !!(P.flags && (P.flags.atWar || P.flags.front)),
  kin: (P.bonds || []).filter(n => n.family || (n.rels || []).some(r => KIN.includes(r))).map(n => ({ r: (n.rels || []).find(r => KIN.includes(r)) || n.rels[0], name: n.name, alive: n.alive !== false, died: n.died, apart: !!(n.apart || n.far), home: n.home, cap: !!(n.captive || n.missing || n.gone), st: LIFE.AB ? LIFE.AB.kinState(P, n) : null })) });
const srcHash = hash.digest('hex').slice(0, 16), sum = [];
V2.START_IDS.forEach((st, i) => AUTO_LEVELS.forEach((lv, j) => {
  const seed = seed0 + i * 7919 + j * 104729, style = (i + j) % 5, add = startTraits(global, V2, st, seed, lv);
  const P = V2.create(add ? { seed, start: st, custom: { traits: add } } : { seed, start: st }); P.auto = true; P.autoStyle = style;
  const g = LIFE.run(P); let r = g.next(), k = 0, nAsk = 0; const asks = {}, snaps = {};
  while (!r.done && k++ < 300000) { const v = r.value; let a = null; snaps[P.year] = abodeSnap(P);
    if (v && v.ask) { nAsk++; if (!v.input) a = LIFE.autoPick(P, v.options || [], P.R);
      const src = (LIFE.srcOf ? LIFE.srcOf(P) : []).slice(-3).join('>');
      const cur = P.log[P.log.length - 1], at = cur && cur.year === P.year ? cur.lines.length : 0;
      (asks[P.year] = asks[P.year] || []).push([at, `[trace] 상태@=${JSON.stringify(abodeSnap(P))}\n[ask] ${P.month || 0}월 「${v.ask}」 ${plain(v.text)}\n[opts] ${(v.options || []).map((o, x) => (x === a ? '▸' : '') + plain(Array.isArray(o) ? o[0] : o && o.t)).join(' · ')}\n[trace] 사건=${v.arc || v.id || src} · ${snap(P)}`]); }
    r = g.next(a); }
  const added = ((TIERS[st] || {})[lv] || []).join('·') || '없음';
  const lines = [`# ${st} · 단계 ${lv} · 더한 특성 ${added} · 성향 ${STYLES[style] || style} · seed=${seed} · 소스 ${srcHash}`,
    `${P.name}(${P.sex === 'm' ? '남' : '여'}) · ${P.age}세에 끝남(${P.cause || ''}) · 최고 ${R[P.peak]} · 갈림길 ${nAsk}`,
    `특성=${(P.traits || []).map(t => t.n || t).join('·')}`, `가족=${famLine(P)}`];
  for (const c of P.log) { lines.push('', `== ${c.age}세 (${c.year}) ${LIFE.atText ? LIFE.atText({ place: c.place }) : c.place || ''}`);
    if (snaps[c.year]) lines.push(`[trace] 상태=${JSON.stringify(snaps[c.year])}`);
    const aq = (asks[c.year] || []).slice();
    c.lines.forEach((l, x) => { while (aq.length && aq[0][0] <= x) lines.push(aq.shift()[1]); lines.push(`${l.m ? l.m + '월 ' : ''}${l.cls ? '[' + l.cls + '] ' : ''}${plain(l.t)}`); });
    for (const q of aq) lines.push(q[1]); }
  if (P.end) { lines.push('', '== 엔딩', `${P.end.grade || ''} 「${P.end.name || ''}」`); if (P.end.story) lines.push(`숙명 「${P.end.story.title}」 — ${P.end.story.end}. ${plain(P.end.story.text)}`); try { lines.push(plain(LIFE.summary(P))); } catch (e) { /* 일대기 실패는 무시 */ } }
  const file = `${String(i + 1).padStart(2, '0')}${'abcde'[j]}_${st}_${lv}.txt`;
  fs.writeFileSync(path.join(out, file), lines.join('\n'));
  sum.push({ file, start: st, level: lv, added, style: STYLES[style] || style, seed, age: P.age, cause: P.cause || '', peak: R[P.peak], asks: nAsk, lines: lines.length, done: r.done });
  console.log(`${file}\t${P.age}세\t${R[P.peak]}\t갈림길 ${nAsk}`);
}));
fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({ made: new Date().toISOString(), source: srcHash, seed0, method: '엔진 자동 진행(LIFE.autoPick, P.auto=true). 시작 뒤 상태 강제 없음. 특성 단계는 tools/qa/qa_tiers.cjs', lives: sum }, null, 1));
