// 그림의 성장 빈틈을 센다: ① 부류·성별마다 나이 단계별 장수 ② 같은 일에서 밟는 자리(아랫사람, 간부, 우두머리, 원로)마다 장수 ③ 아이와 젊은이 그림마다 자란 뒤의 그림이 있는지와 얼마나 닮았는지
// 실행: node tools/audits/face_audit/growth.js [--rows]
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..', '..');
global.window = {}; for (const f of ['portrait_meta', 'face_graph']) (0, eval)(fs.readFileSync(path.join(root, 'art', f + '.js'), 'utf8'));
const M = window.PORTRAIT_META, G = window.FACE_GRAPH, stage = a => a < 10 ? 0 : a < 16 ? 1 : a < 35 ? 2 : a < 55 ? 3 : 4, STG = ['아이', '소년', '청년', '중년', '노년'];
const POST = /^(K_sect_(hw|gt)[mf]|HW_|GT_|SH_)/, ids = Object.keys(M).filter(k => M[k].cls && M[k].cls !== 'story' && !POST.test(k) && fs.existsSync(path.join(root, 'art/chars', k + '.png')));
const seat = m => m.lead ? '우두머리' : m.elder ? '원로' : m.officer ? '간부' : '아랫사람', T = {}, S = {};
for (const k of ids) { const m = M[k], a = m.cls + ' ' + m.sex; (T[a] = T[a] || [0, 0, 0, 0, 0])[stage(m.age)]++; if (m.age >= 16) { const s = S[a] = S[a] || {}; s[seat(m)] = (s[seat(m)] || 0) + 1; } }
console.log('부류 성별 | ' + STG.join(' ') + ' | 아랫사람 간부 우두머리 원로'); for (const a of Object.keys(T).sort()) console.log(a.padEnd(11), T[a].map(x => String(x).padStart(3)).join(' '), ' | ', ['아랫사람', '간부', '우두머리', '원로'].map(x => String(S[a] && S[a][x] || 0).padStart(3)).join(' '));
// 자란 뒤: 바로 다음 나이 단계에서 같은 부류의 가장 닮은 그림
const row = [], cnt = {}; for (const k of ids) { const m = M[k], st = stage(m.age); if (st > 3) continue; const l = G[k] && G[k][st + 1] && G[k][st + 1][m.cls], sc = l ? l[1] : 0, kin = ids.some(x => x !== k && M[x].line === m.line && stage(M[x].age) === st + 1);
  const g = kin ? '같은 사람' : sc >= .6 ? '많이 닮음' : sc >= .4 ? '조금 닮음' : l ? '닮은 사람 없음' : '그림 없음'; (cnt[STG[st] + '에서 ' + STG[st + 1]] = cnt[STG[st] + '에서 ' + STG[st + 1]] || {})[g] = (cnt[STG[st] + '에서 ' + STG[st + 1]][g] || 0) + 1; row.push([k, m.cls + m.sex, m.age, g, l ? l[0] : '-', sc]); }
console.log(cnt); if (process.argv.includes('--rows')) for (const r of row.filter(r => r[3] === '그림 없음' || r[3] === '닮은 사람 없음')) console.log(r.join(' '));
