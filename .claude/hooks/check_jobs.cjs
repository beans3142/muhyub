// 셸 명령을 돌리기 전에 본다: 무거운 검사가 이 기계의 한도(tools/lib/slots.js CAP)를 넘게 되면 막는다(끝값 2).
// regress.js와 스스로 여럿을 띄우는 검사는 한도를 다 쓸 수 있으므로, 다른 검사가 돌고 있으면 새로 띄우지 못한다.
const cp = require('node:child_process'), path = require('node:path'), { CAP } = require(path.join(__dirname, '../../tools/lib/slots.js'));
const HEAVY = /(?:^|[\s"'(=])(?:[^\s"']*\/)?node\s+(?!--check\b|-c\b)(?:-\S+\s+)*["']?[^\s"';|&]*tools\/(?:checks|qa|metrics|generators)\/([\w-]+)\.c?js/g;
const FAN = /^(qa|regress|check_story|v2_gate|check_coherence|check_flow|check_bonds_view|check_trait_keys|check_talk|check_fit_events|check_fight_realm|check_endarcs|check_growth|check_worldevents|check_mentor|check_economy|check_circle|check_life_order|check_main_arcs|test_v3|v3_metrics|measure_mentor|gen_trifle)$/;
const list = () => process.platform === 'win32' // 윈도우에는 ps가 없다
  ? cp.execFileSync('powershell', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ForEach-Object { \"$($_.ProcessId) $($_.ParentProcessId) $($_.CommandLine)\" }"], { encoding: 'utf8' }).replace(/"([^"]*)"/g, '$1').replace(/\\/g, '/').replace(/C:\/Program Files\//gi, 'C:/').replace(/node\.exe/gi, 'node')
  : cp.execFileSync('ps', ['-axo', 'pid=,ppid=,args='], { encoding: 'utf8' });
function running() { // 지금 도는 무거운 검사. 띄우고 기다리기만 하는 부모는 세지 않는다
  const l = list().split('\n').map(x => x.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/)).filter(m => m && /^\S*node\s+(?:-\S+\s+)*\S*tools\/(?:checks|qa|metrics|generators)\/[\w-]+\.c?js/.test(m[3]));
  const parents = new Set(l.map(m => m[2])); return l.filter(m => !parents.has(m[1])).length;
}
function asked(cmd) { // 이 명령이 한꺼번에 띄울 수. 뒤로 보낸 것(&)은 함께 돌고, 이어 쓴 것(; && |)은 차례로 돈다
  const s = cmd.replace(/^([^\n]*\b(?:cat|tee)\b[^\n]*)<<-?\s*(['"]?)(\w+)\2([^\n]*)\n[\s\S]*?\n\s*\3(?=\n|$)/gm, '$1$4') // 파일로 쓰는 글은 명령이 아니다
    .replace(/\\\n/g, ' ').replace(/\d*>&\d+|&>>?/g, ' '); let back = 0, front = 0;
  const cost = t => { let n = 0; for (const m of t.matchAll(HEAVY)) n = Math.max(n, FAN.test(m[1]) && !/--(list|unit|part)\b/.test(t) ? CAP : 1); const p = t.match(/xargs\b[^|;]*?-P\s*(\d+)/); return n && p ? n * (+p[1] || 99) : n; };
  for (const part of s.split(/(?<!&)&(?!&)/).map((t, i, a) => ({ t, bg: i < a.length - 1 }))) {
    const c = cost(part.t); if (!c) continue;
    if (part.bg && /\b(for|while|until)\b[\s\S]*\bdo\b/.test(part.t.replace(/\bdone\b[\s\S]*?(?=\b(?:for|while|until)\b|$)/g, ' '))) return 99; // 되풀이 안에서 뒤로 보내면 수를 알 수 없다
    if (part.bg) back += c; else front = Math.max(front, c);
  }
  return back + front;
}
module.exports = { asked, CAP };
if (require.main === module) {
  let raw = ''; process.stdin.on('data', d => raw += d).on('end', () => {
    let cmd = ''; try { cmd = String((JSON.parse(raw).tool_input || {}).command || ''); } catch { return; }
    const n = asked(cmd); if (!n) return; const now = running(); if (now + n <= CAP) return;
    console.error(`막음: 이 기계에서는 검사를 한꺼번에 ${CAP}개까지만 돌린다. 지금 ${now}개가 돌고 있고 이 명령이 ${n > 90 ? '여러' : n} 개를 더 띄운다. 도는 것이 끝난 뒤 돌리거나, 뒤로 보내지 말고 이어서(;) 돌리거나, node tools/checks/regress.js --only 이름 으로 돌린다.`);
    process.exit(2);
  });
}
