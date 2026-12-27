// docs/design/world/v2-leads.md를 src/data/characters/leads.js(G.V2_LEADS)에서 다시 만든다. node scripts/generators/v2_leads_doc.js
// 머리말(## 차례 앞)과 끝의 「## 어긋남」 절은 지금 문서에서 그대로 가져온다. 사람 절만 다시 쓴다.
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = path.join(__dirname, '..', '..');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['src/data/characters/people.js', 'src/data/characters/peers.js', 'src/data/characters/leads.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx);
const P = {}; ctx.V2_PEOPLE.forEach(p => { P[p.id] = p; });
ctx.V2_PEERS.forEach(p => { if (!P[p.id]) P[p.id] = Object.assign({ peer: true }, p); });
const L = ctx.V2_LEADS;
const DOC = path.join(R, 'docs/design/world/v2-leads.md');
const old = fs.readFileSync(DOC, 'utf8').replace(/\r\n/g, '\n');
const head = old.slice(0, old.indexOf('## 차례'));
const tailAt = old.indexOf('\n## 어긋남');
const tail = tailAt >= 0 ? old.slice(tailAt + 1) : '';

const nm = id => (P[id] && P[id].name) || id;
const anchor = id => nm(id).replace(/ /g, '-');
const link = id => `[${nm(id)}](#${anchor(id)})`;
const sexW = s => s === 'f' ? '여' : '남';
const TIERS = [['주연', '주인공이 엮이면 세계나 그 생의 줄기가 바뀌는 사람이다. 모든 칸을 가장 깊게 적고, 사는 모습(life)과 주인공과 될 수 있는 관계(bonds)를 더 적는다.'],
  ['조연', '이야기의 한 마디를 맡는 사람이다. 모든 칸을 적는다.'],
  ['단역', '주인공이 시작점이나 전쟁에서 마주치는 윗사람과 이름 있는 고수다. 칸은 다 있되 짧다.']];
const ids = Object.keys(L);
const tierOf = id => L[id].tier || '조연';
const byTier = t => ids.filter(id => tierOf(id) === t).sort((a, b) => (P[a] ? P[a].born : 0) - (P[b] ? P[b].born : 0));

function person(id) {
  const x = L[id], p = P[id] || {}, o = [];
  o.push(`### ${nm(id)}`, '');
  const ep = p.ep ? `**${p.ep}** · ` : '';
  const life = p.peer ? `${sexW(p.sex)} ${p.born}년생(또래)` : `${sexW(p.sex)} ${p.born}~${p.died}`;
  const seat = p.peer ? (p.role || p.seat || '') : (p.seat || '');
  o.push(`${ep}${life} · ${x.tier || '조연'}${seat ? ' · ' + seat : ''}${p.art && !p.peer ? ' · 그림 `' + p.art + '`' : ''}`, '');
  const pe = x.personality;
  if (pe) {
    o.push('**성격**');
    if (pe.axis) o.push('- 성격 축: ' + pe.axis);
    if (pe.want) o.push('- 욕망: ' + pe.want);
    if (pe.line) o.push('- 넘지 않는 선: ' + pe.line);
    if (pe.belief) o.push('- 신념: ' + pe.belief);
    if (pe.voice && pe.voice.length) o.push('- 말버릇: ' + pe.voice.map(v => `“${v}”`).join(' '));
    o.push('');
  }
  if (x.looks) {
    o.push('**외형**');
    for (const [k, w] of [['base', '공통'], ['young', '청년'], ['mid', '중년'], ['old', '노년']]) if (x.looks[k]) o.push(`- ${w}: ${x.looks[k]}`);
    o.push('');
  }
  if (x.traits) {
    o.push('**특성**', '- 타고남: ' + (x.traits.born || []).join(', '));
    if (x.traits.gain && x.traits.gain.length) { o.push('- 살면서 얻음:'); x.traits.gain.forEach(g => o.push(`  - ${g.n}: ${g.when}, ${g.how}`)); }
    o.push('');
  }
  const a = x.arts;
  if (a) {
    o.push('**무공**');
    o.push('- 주력: ' + (a.core || []).join(', ') + (a.inner ? ` · 심법 ${a.inner}` : '') + (a.step ? ` · 경공 ${a.step}` : ''));
    if (a.weapon) o.push('- 병기: ' + a.weapon);
    if (a.realms && a.realms.length) o.push('- 경지: ' + a.realms.map(r => `${r[0]} ${r[1]}`).join(' → '));
    if (a.learned) o.push('- 얻은 길: ' + a.learned);
    if (a.style) o.push('- 싸움 버릇: ' + a.style);
    if (a.weak) o.push('- 약점: ' + a.weak);
    o.push('');
  }
  if (x.life) {
    o.push('**사는 모습**');
    for (const [k, w] of [['home', '사는 곳'], ['daily', '평소의 하루'], ['likes', '좋아하는 것'], ['dislikes', '싫어하는 것'], ['fear', '두려운 것'], ['secret', '숨긴 것']]) if (x.life[k]) o.push(`- ${w}: ${x.life[k]}`);
    o.push('');
  }
  for (const [k, w] of [['fixed', '고정'], ['flow', '기본 흐름']]) if (x[k] && x[k].length) { o.push(`**${w}**`); x[k].forEach(s => o.push('- ' + s)); o.push(''); }
  if (x.branches && x.branches.length) { o.push('**갈림 조건**'); x.branches.forEach(b => o.push(`- ${b.if} → ${b.then}`)); o.push(''); }
  if (x.ties && x.ties.length) { o.push('**관계**'); x.ties.forEach(t => o.push(`- ${t.k}: ${L[t.id] ? link(t.id) : nm(t.id)}${t.note ? '. ' + t.note : ''}`)); o.push(''); }
  const w = x.withPlayer;
  if (w) {
    o.push('**주인공과 엮일 때**');
    if (w.first) o.push('- 처음: ' + w.first);
    if (w.close) o.push('- 가까워지는 길: ' + w.close);
    if (w.foe) o.push('- 원수가 되는 길: ' + w.foe);
    o.push('');
  }
  if (x.bonds && x.bonds.length) { o.push('**주인공과 될 수 있는 관계**'); x.bonds.forEach(b => o.push(`- ${b.k}: ${b.how}`)); o.push(''); }
  return o.join('\n');
}

let body = '## 차례\n\n';
TIERS.forEach(([t], i) => { const l = byTier(t); body += `- ${i + 1}. ${t} ${l.length}명: ` + l.map(id => `[${P[id] && P[id].ep ? P[id].ep + ' ' : ''}${nm(id)}](#${anchor(id)})`).join(', ') + '\n'; });
body += '\n';
TIERS.forEach(([t, d], i) => { const l = byTier(t); body += `## ${i + 1}. ${t}\n\n${d}\n\n` + l.map(person).join('\n') + '\n'; });
fs.writeFileSync(DOC, head + body + tail);
console.log('사람', ids.length, TIERS.map(([t]) => t + ' ' + byTier(t).length).join(', '));
