// 직접 QA 조작기(tests/qa/qa_play_server.cjs에 붙는다). 사람이 읽기 좋은 글로 상태를 보여 준다.
// node tests/qa/qa_play.cjs new <id> <출신> <시드> [단계]     새 생(단계: 기본·하·중·상·극·흠, tests/qa/qa_tiers.cjs)
// node tests/qa/qa_play.cjs new <id> <출신> <시드> <단계> --resume   저장된 선택(artifacts/qa-direct/<날짜>/picks/<id>.json)을 다시 넣어 그 자리로
// node tests/qa/qa_play.cjs new <id> <출신> <시드> <단계> --replay=0,2,1   이 번호들을 차례로 넣어 그 자리로
// node tests/qa/qa_play.cjs state <id> [full]                지금 처지·새 기록·갈림길
// node tests/qa/qa_play.cjs pick <id> <번호>                  선택 단추를 누른다(번호는 보이는 [n])
// node tests/qa/qa_play.cjs shot <id> [이름]                  실제 화면을 찍는다(경로를 찍어 준다)
// node tests/qa/qa_play.cjs close <id> | list
// 포트: QA_PORT(기본 8766)
const port = +(process.env.QA_PORT || 8766), [cmd, id, ...rest] = process.argv.slice(2);
const body = { new: () => ({ id, start: rest[0], seed: rest[1], level: rest[2] || '기본', replay: rest.includes('--resume') ? true : (rest.find(a => /^--replay=/.test(a)) || '').replace('--replay=', '').split(',').filter(Boolean).map(Number) }), state: () => ({ id, full: rest[0] === 'full' }), pick: () => ({ id, i: +rest[0] }), shot: () => ({ id, name: rest[0] }), close: () => ({ id }), list: () => ({}) }[cmd];
if (!body) { console.log('명령: new|state|pick|shot|close|list'); process.exit(1); }
// 늦게 들어간 선택 막기(2026-12-23 직접 QA): 셸이 오래 걸린 pick을 끊으면 서버는 그 선택을 그대로 넣는다. 다시 누르면 한 갈림길을 건너뛴다.
// 그래서 마지막으로 본 갈림길(나이·달·제목)을 남겨 두고, pick 앞에 지금 갈림길과 맞는지 본다. 다르면 누르지 않고 지금 상태를 보여 준다.
const seenFile = require('node:path').join(require('node:os').tmpdir(), `qa_play_seen_${port}_${id}.txt`), fs = require('node:fs');
const keyOf = s => s && s.ask && s.me ? `${s.me.age}|${s.me.month || 0}|${s.ask.title}` : '';
const call = (c, b) => fetch(`http://localhost:${port}/${c}`, { method: 'POST', body: JSON.stringify(b) }).then(r => r.json());
function show(s) {
  if (s.error) { console.log('오류:', s.error); process.exit(2); }
  if (!s.me) { console.log(JSON.stringify(s, null, 1)); return; }
  const m = s.me;
  if (s.replayed) console.log(`(선택 ${s.replayed}개를 다시 넣었다. 아래 기록은 마지막 마흔 줄)`);
  if (s.log && s.log.length) console.log('--- 기록 ---\n' + s.log.join('\n'));
  console.log(`--- 나 --- ${m.name}(${m.sex === 'm' ? '남' : '여'}) ${m.age}세 ${m.year}년 ${m.month || 0}월 · ${m.place} · ${m.realm} · ${m.member} · 다침 ${m.hurt} · 돈 ${m.wealth} · 방침 ${m.plan || ''}`);
  console.log(`특성: ${m.traits.join('·')}\n가족: ${m.fam.join(', ') || '없음'}\n가까운 사람: ${m.close.join(', ') || '없음'}`);
  if (s.errors && s.errors.length) console.log('화면 오류: ' + s.errors.join(' | '));
  if (id && keyOf(s)) fs.writeFileSync(seenFile, keyOf(s));
  if (s.end) { console.log(`=== 생이 끝남: ${s.end.grade || ''} 「${s.end.name || ''}」 ${s.end.age}세 ${s.end.cause || ''}`); return; }
  if (s.ask) { console.log(`=== 갈림길 「${s.ask.title}」 ${s.ask.people.length ? '(화면: ' + s.ask.people.join(', ') + ')' : ''}\n${s.ask.text}`); for (const [i, t] of s.ask.opts) console.log(`  [${i}] ${t}`); }
  else console.log(`(갈림길 없음: ${s.settle || ''})`);
}
(async () => {
  if (cmd === 'pick' && fs.existsSync(seenFile)) {
    const now = await call('state', { id, full: false });
    if (!now.error && keyOf(now) && keyOf(now) !== fs.readFileSync(seenFile, 'utf8')) {
      console.log('오류: 마지막으로 본 갈림길과 지금 갈림길이 다르다. 앞의 pick이 늦게 들어갔을 수 있다. 누르지 않았다. 지금 상태를 읽고 다시 골라라.');
      show(now); process.exit(3);
    }
  }
  show(await call(cmd, body()));
})();
