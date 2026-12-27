// 소속과 자리를 어기는 사건, 소속을 잃은 뒤에도 남는 사제 관계를 잰다.
// 실행: node tools/audits/audit_standing.cjs [생 수] [시드 바탕]
// 실제 게임 경로(v2/index.html의 스크립트를 모두 읽는다)로 자동 진행 생을 돌린다. 갈림길마다 사건 출처와 그때 처지를 적고,
// 아래 네 가지를 센다.
//   신참: 신참·입문 때의 일(첫 당직, 새로 든 자, 입문 시험)이 이미 오른 사람이나 오래 몸담은 사람에게 온 것
//   내 집을 남처럼: 내 소속의 이름을 처음 듣는 것처럼, 남의 것처럼 말하는 사건
//   떠난 사문: 소속이 없는데 사문 안의 일을 전제로 하는 사건
//   남은 사제: 소속을 잃은 뒤 그 소속 사람과 「스승」「제자」「사형」 같은 관계가 그대로 남은 것
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const s = m[1]; if (!/^(data|engine|v2\/data|v2\/engine)\//.test(s)) continue; require(path.join(root, s)); }
const LIFE = global.LIFE, V2 = global.V2; LIFE.init();
const N = +(process.argv[2] || 36), seed0 = +(process.argv[3] || 20261224);
const plain = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// 나를 갓 든 사람으로 그리는 말만 센다. 「내가 갓 들어온 아이들을 맡았다」「입문 시험관」처럼 남이 새사람인 글은 고참에게 맞다
const ROOKIE = /첫 당직|새로 든 자는|신입인 나|나는 신참|말석의 신참|첫 청부|첫 표적|신고식|나도 그 줄이었다|처음 산문에 든/;
const OUTSIDE = n => new RegExp(`${n}(?:이라면|라면) 들어 본|${n}(?:이라는|라는) 곳|${n}의 이름을 처음|남의 ${n}`);
const EXSECT = /사부님께서|사형께서|사문의 어른들이|산문 안에서|오늘 당번|사문에서 내린|장로님이 부르신다/;
const KEEP = ['스승', '제자', '사형', '사저', '사제', '사매'];
const mix = {}, seatSeen = []; // 소속 있는 해의 갈림길이 어느 사건에서 왔나: 그 세력·자리 사건인지, 아무에게나 오는 사건인지
const hits = { 신참: [], '내 집을 남처럼': [], '떠난 사문': [], '남은 사제': [], '직책에 맞지 않는 일': [], '늦게 든 말단': [] }, seenLeft = new Set();
for (let i = 0; i < N; i++) {
  const st = V2.START_IDS[i % V2.START_IDS.length], seed = seed0 + i * 7919;
  const P = V2.create({ seed, start: st }); P.auto = true; P.autoStyle = i % 5;
  const g = LIFE.run(P); let r = g.next(), k = 0, lastFid = null, lostAt = null;
  while (!r.done && k++ < 300000) {
    const v = r.value; let a = null;
    if (v && v.ask) {
      a = v.input ? null : LIFE.autoPick(P, v.options || [], P.R);
      const src = (LIFE.srcOf(P) || []).slice(-2).join('>'), text = plain(v.ask + ' ' + v.text), m = P.member, f = m && LIFE.facDef(m.fid);
      const tag = `${st} ${P.age}세 ${src} 「${plain(v.ask)}」`;
      if (m && !P.jail && ROOKIE.test(text) && (!['novice', 'rank'].includes(LIFE.SEATS.post(P)) || LIFE.SEATS.served(P) > 5)) { const at = text.search(ROOKIE); hits.신참.push(`${tag} · ${f.n} ${LIFE.rankName(P)} · 몸담은 지 ${LIFE.SEATS.served(P)}년 · …${text.slice(Math.max(0, at - 25), at + 25)}…`); }
      if (f && OUTSIDE(f.n).test(text)) hits['내 집을 남처럼'].push(`${tag} · 내 소속 ${f.n}`);
      if (m && f) { const id = ((LIFE.srcOf(P) || []).slice().reverse().find(x => /^tplb?:/.test(x)) || '').replace(/^tplb?:/, ''), t = LIFE.TPL.find(x => x.id === id), nd = (t && t.need) || {};
        const kind = !t ? '사건 밖' : nd.post || nd.rankMin != null ? '그 자리' : nd.fid ? '그 세력' : nd.lad ? '그 꼴' : nd.member ? '소속 아무나' : '아무에게나';
        const mx = mix[f.lad] || (mix[f.lad] = {}); mx[kind] = (mx[kind] || 0) + 1; if (/^seat_/.test(id)) seatSeen.push(`${st} ${P.age}세 ${f.n} ${LIFE.rankName(P)} 「${t.n}」`); }
      if (m && LIFE.SEATS) { const p = LIFE.SEATS.post(P);
        if (/벌로 .{0,8}(?:청소|당번)|장작 당번/.test(text) && !['novice', 'rank', 'core'].includes(p)) hits['직책에 맞지 않는 일'].push(`${tag} · 벌 당번`);
        if (/기초 수련을 마친 아이|첫 초식을 받는다|기초반/.test(text) && (P.realm >= 2 || (m.rank || 0) >= 2)) hits['직책에 맞지 않는 일'].push(`${tag} · 기초 단계`); }
      if (!m && lostAt != null && EXSECT.test(text)) hits['떠난 사문'].push(`${tag} · ${P.year - lostAt}년 전 소속을 잃음`);
    }
    r = g.next(a);
    const fid = P.member ? P.member.fid : null;
    if (lastFid && fid !== lastFid) {
      lostAt = P.year; const f0 = LIFE.facDef(lastFid), how = P.flags.expelled === lastFid ? '파문' : P.flags.apostate && P.flags.apostate.fid === lastFid ? '배교' : P.flags.sectFell === P.year ? '멸문' : '떠남';
      if (how !== '멸문') seenLeft.add(`${i}|${lastFid}|${how}|${P.year}|${f0.n}`);
    }
    if (fid && fid !== lastFid) { const m1 = P.member, f1 = LIFE.facDef(fid); if (P.age >= 20 && P.realm >= 3 && !m1.rank && !['sect', 'clan', 'beggar'].includes(f1.lad) && m1.kind !== '객경') hits['늦게 든 말단'].push(`${st} ${P.age}세 ${f1.n} ${LIFE.rankName(P)} · 경지 ${P.realm}`); }
    lastFid = fid;
  }
  for (const key of seenLeft) {
    const [ii, fid, how, y, fn] = key.split('|'); if (+ii !== i) continue;
    for (const b of P.bonds || []) {
      if (b.family || (b.fid !== fid && b.org !== fn)) continue;
      if (P.member && P.member.fid === fid) continue; // 다시 들어갔으면 셈하지 않는다
      const kept = (b.rels || []).filter(x => KEEP.includes(x));
      if (kept.length) hits['남은 사제'].push(`${st} ${fn}에서 ${how}(${y}) · ${b.name} ${kept.join('·')}${b.cut ? ' · ' + b.cut.m : ''}${b.mst === 'me' ? ' · 내가 맡던 제자' : ''} · 처음 ${b.since || '?'} 최근 ${b.met || '?'} 정리 ${P._seatSt ? P._seatSt.fid : '-'}`);
    }
  }
}
console.log('## 소속 있는 해의 갈림길 출처'); for (const [lad, mx] of Object.entries(mix)) { const tot = Object.values(mx).reduce((a, b) => a + b, 0); console.log(`- ${lad} ${tot}: ` + Object.entries(mx).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v * 100 / tot)}%`).join(' · ')); }
console.log(`\n## 자리 사건 ${seatSeen.length}`); for (const x of seatSeen) console.log('- ' + x);
for (const [k, l] of Object.entries(hits)) { console.log(`\n## ${k} ${l.length}`); for (const x of l.slice(0, 12)) console.log('- ' + x); }
