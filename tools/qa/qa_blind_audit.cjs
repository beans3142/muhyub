// 사용: node tools/qa/qa_blind_audit.cjs <하위 에이전트 기록 폴더(.jsonl)> [생 id: 그 생의 전체 목록]
// 직접 QA 담당 기록에서, 한 명령 안에 pick을 여러 번 묶어 보낸 곳을 찾는다.
// 묶음의 둘째 이후 pick이 누른 갈림길(바로 앞 pick의 출력 끝에 보인 갈림길)이 「이번 달 할 일」이 아니면 「화면 보기 전 누름」으로 센다.
const fs = require('fs'), path = require('path'), dir = process.argv[2];
const out = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.jsonl'))) {
  const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(Boolean);
  const cmds = {}; let life = null;
  for (const l of lines) {
    let j; try { j = JSON.parse(l); } catch { continue; }
    const c = j.message && j.message.content; if (!Array.isArray(c)) continue;
    for (const b of c) {
      if (b.type === 'tool_use' && b.input && typeof b.input.command === 'string') {
        const m = b.input.command.match(/qa_play\.cjs new (d\w+)/); if (m && !life) life = m[1];
        if (/(for \w+ in|while)[^]*qa_play\.cjs pick/.test(b.input.command)) cmds[b.id] = b.input.command;
      }
      if (b.type === 'tool_result' && cmds[b.tool_use_id]) {
        const text = (Array.isArray(b.content) ? b.content.map(x => x.text || '').join('\n') : String(b.content || ''));
        const forks = []; let age = '?'; for (const ln of text.split('\n')) { const a = ln.match(/^--- 나 --- \S+ (\d+)세/); if (a) age = a[1]; const m = ln.match(/=== 갈림길 「([^」]*)」/); if (m) forks.push(age + '세 ' + m[1]); }
        // 묶음 안 첫 pick 앞의 갈림길은 이미 본 것. 출력에 찍힌 갈림길들 가운데 마지막을 빼면 모두 다음 pick이 누른 곳이다
        const pressed = forks.slice(0, -1).filter(t => !/^\S+ 이번 달 할 일/.test(t));
        if (pressed.length) (out[life || f] = out[life || f] || []).push(...pressed);
      }
    }
  }
}
for (const [k, v] of Object.entries(out).sort()) { const ages = v.map(x => +x.split('세')[0]).filter(Boolean); console.log(k, v.length, '나이', ages.length ? Math.min(...ages)+'~'+Math.max(...ages) : '모름', '|', v.slice(0, 6).join(' / ')); if (process.argv[3] === k) console.log(v.join('\n')); }
