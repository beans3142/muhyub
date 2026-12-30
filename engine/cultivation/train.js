// 수련의 나날(2026-12-14 사용자: 사건이 너무 자주 뜨는데 영양가가 없다. 무공을 배우는 동안은 수련이 저절로 흐르고,
// 전수·대성·신분·독물 같은 고비는 화면에 보여야 한다. 기록 탭에만 있으면 사용자는 알 수 없다)
// LIFE.TR.on(P)     무공을 배우는 처지인가(스승·독학·세가·문파)
// LIFE.TR.scene(P)  지금 수련 장면: { key, line, art }. key는 그림 이름(art/train/<key>.webp)
// LIFE.TR.note(...) say()가 부른다. 성장의 고비를 P.miles에 쌓는다
(function () {
  const TR = LIFE.TR = {};
  const I = () => LIFE._in;
  const plain = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const KIND = { 검: 'sword', 도: 'blade', 권: 'fist', 장: 'fist', 지: 'fist', 조: 'fist', 금나: 'fist', 퇴: 'fist', 각: 'fist', 암기: 'hidden', 신법: 'foot', 보법: 'foot', 경공: 'foot', 심법: 'mind', 내공: 'mind', 창: 'staff', 봉: 'staff', 곤: 'staff', 편: 'staff', 독공: 'poison' };
  const kindOf = a => { const k = a && a.def && a.def.k || ''; if (/독/.test(a && a.def && a.def.n || '') && !/^(신법|보법|경공|심법)$/.test(k)) return KIND[k] === 'hidden' ? 'hidden' : 'poison'; return KIND[k] || 'fist'; };
  const teacher = P => (P.bonds || []).find(n => n.alive !== false && (n.rels || []).some(r => r === '스승' || r === '사부'));
  TR.on = P => !!P && P.alive !== false && P.age >= 8 && (P.arts || []).length > 0 && !P.captivity && !P.jail && !(P.chain && !P.chain.paused) && (P.plan === '폐관' || !!P.member || !!teacher(P) || /수련|무학|정진|무공/.test(P.plan || ''));

  // 지금 붙들고 있는 무공: 대성에 이르지 않은 것 가운데 달마다 돌아가며
  const focus = P => { const l = (P.arts || []).filter(a => a.def); if (!l.length) return null; const open = l.filter(a => !(a.sung >= (I().artMax ? I().artMax(a.def) : 12))); const pool = open.length ? open : l; return pool[((P.year || 0) * 12 + (P.month || 1)) % pool.length]; };
  const where = P => {
    const f = P.member && I().facDef(P.member.fid);
    if (P.plan === '폐관') return '석실';
    if (f) return f.lad === 'clan' ? `${f.n}의 연무장` : f.lad === 'sect' ? '산문 연무장' : `${f.n}의 뒷마당`;
    return teacher(P) ? '스승의 뜰' : '뒷산 공터';
  };
  const lastLines = (P, back) => { const c = (P.log || [])[P.log.length - 1]; if (!c) return []; if (c.year !== P.year) return []; return (c.lines || []).filter(l => l.m && l.m <= (P.month || 1) && l.m >= (P.month || 1) - back); };
  const SPAR = /비무|대련|겨뤘|겨루|짝 대련/;
  // 소속의 결(2026-12-14 사용자: 정·사·마 바탕으로 다양하게, 어릴 때 단체 훈련도): 그림은 <장면>_<결>을 먼저 찾고 없으면 정파 그림
  TR.al = function (P) {
    const f = P.member && I().facDef(P.member.fid); if (!f) return 'solo';
    return f.t === '마' || f.lad === 'demon' ? 'ma' : f.t === '사' ? 'sa' : (f.lad === 'clan' || /세가/.test(f.cat || '') || f.id === 'tang') ? 'clan' : 'jeong';
  };
  const keys = (base, al) => al === 'jeong' || al === 'solo' ? [`${base}_jeong`] : [`${base}_${al}`, `${base}_jeong`];
  const MATE = { jeong: '동문들과', clan: '집안 형제들과', sa: '패거리 틈에서', ma: '교도들 틈에서' };
  // 같이 수련하는 사람(2026-12-15 사용자: 수련하는 해에 사형제·사숙이 너무 안 보인다). 이름 없는 「동문들」 대신 실제 인연을 부른다.
  // 또래: 사문의 고정 동기(SY mates)를 먼저, 다음은 같은 소속의 나이 가까운 사형제. 어른: 사부·교두·사숙·사백·장로
  const ELDER_ROLE = /사숙|사백|사고|교두|사범|사부|스승|장로|원주|일대제자|이대제자|수련을 맡은/;
  const people = P => {
    const f = P.member && I().facDef(P.member.fid); if (!f) return { mates: [], elders: [] };
    const ok = b => b && b.alive !== false && !b.gone && !b.captive && !b.storyOnly && (b.fid === f.id || b.org === f.n) && b.name;
    const al = (P.bonds || []).filter(ok);
    const fixed = ((P.member.mates || []).filter(ok));
    const peers = al.filter(b => !fixed.includes(b) && !ELDER_ROLE.test(b.role || '') && !/장문|태상|속가|가족|아버지|어머니|형제자매/.test(b.role || '') && Math.abs((b.age || P.age) - P.age) <= 6);
    const elders = al.filter(b => (ELDER_ROLE.test(b.role || '') || (b.rels || []).some(r => r === '스승' || r === '사부')) && (b.age || 0) >= P.age + 8);
    return { mates: fixed.concat(peers), elders };
  };
  const rot = (P, l, k) => l.length ? l[((P.year || 0) * 12 + (P.month || 1) + k) % l.length] : null;
  const two = (P, l) => { const a = rot(P, l, 0), b = l.length > 1 ? rot(P, l, 1) : null; return a && b && b !== a ? [a, b] : a ? [a] : []; };
  const withMates = (P, l, fb) => { const J = I().J; if (!l.length) return fb; return l.length > 1 ? `${l[0].name}·${J(l[1].name, '과와')}` : J(l[0].name, '과와'); };
  TR.scene = function (P) {
    if (!TR.on(P)) return null;
    if ((P.hurt || 0) >= 2) return { key: 'mind', art: null, label: '몸조리', line: P.hurt >= 3 ? '자리에 누워 숨만 고른다. 뒤척일 때마다 상처가 당긴다.' : '무리한 동작은 접어 두고 앉아서 숨을 고른다. 상처가 아물기를 기다린다.' }; // 크게 다친 몸으로 보법을 밟지 않는다
    const a = focus(P), n = a ? `「${a.def.n}」` : '배운 수';
    const J = I().J, at = where(P);
    if (P.plan === '폐관') return { key: 'seclude', keys: TR.al(P) === 'ma' ? ['seclude_ma', 'seclude'] : ['seclude'], art: a, label: '폐관 중', line: `석실 문을 걸었다. ${J(n, '을를')} 처음 구결부터 다시 짚는다.` };
    const al = TR.al(P);
    if (lastLines(P, 2).some(l => SPAR.test(plain(l.t)) && l.cls !== 'world')) return { key: 'spar', keys: al === 'solo' ? ['spar_jeong'] : keys('spar', al), art: a, label: '비무 뒤', line: `지난 겨룸에서 막힌 자리를 ${at}에서 되풀이한다.` };
    const k = kindOf(a), m = P.month || 1;
    if (k === 'poison' || (P.member && P.member.fid === 'tang' && m % 3 === 0)) return { key: 'poison', art: a, label: '독 공부', line: `약방 구석에서 독초를 달인다. ${n}의 기운을 손끝에 익힌다.` };
    const pp = P.member ? people(P) : { mates: [], elders: [] }, el = rot(P, pp.elders, 0);
    if (P.member && P.age <= 13 && m % 4 !== 0) {
      if (el && m % 4 === 2) return { key: 'kid', keys: keys('kid', al), art: a, label: '어린 수련', line: `${J(el.name, '이가')} 줄 사이를 돌며 어깨를 눌러 준다. ${withMates(P, two(P, pp.mates), '또래들과')} 나란히 서서 ${n}의 기본을 다시 편다.` };
      return { key: 'kid', keys: keys('kid', al), art: a, label: '어린 수련', line: `${withMates(P, two(P, pp.mates), '또래들과')} 줄지어 서서 ${n}의 기본을 몇 번이고 되풀이한다.` };
    }
    if (P.member && P.age > 13 && m % 4 === 0) return { key: 'mates', keys: keys('mates', al), art: a, label: '동료들과', line: `수련을 마치고 ${withMates(P, two(P, pp.mates), MATE[al])} 숨을 돌린다. ${J(n, '을를')} 두고 서로 막힌 데를 묻는다.` };
    if (P.member && P.age > 13 && el && m % 4 === 1) return { key: 'practice', keys: keys('practice', al), art: a, label: '어른 곁에서', line: `${J(el.name, '이가')} 지나가다 걸음을 멈췄다. ${J(n, '을를')} 한 번 펴 보라더니 손목 각도를 고쳐 준다.` };
    if (!P.member && teacher(P) && m % 3 === 0) return { key: 'master', keys: ['master'], art: a, label: '스승 곁에서', line: `스승이 팔꿈치를 받쳐 자세를 고쳐 준다. ${J(n, '을를')} 처음부터 다시 편다.` };
    if (P.member && m % 4 === 2) { const ms = two(P, pp.mates); return { key: 'practice', keys: keys('practice', al), art: a, label: '함께 수련', line: ms.length ? `${J(ms[0].name, '과와')} 마주 서서 ${J(n, '을를')} 맞춰 본다. 한쪽이 틀리면 다른 쪽이 먼저 안다.` : `${MATE[al]} 줄지어 서서 ${J(n, '을를')} 맞춰 본다.` }; }
    const L = { sword: `${at}에서 ${J(n, '을를')} 천천히 펼친다. 칼끝이 한 자리에 멈춘다.`, blade: `${at}에서 ${J(n, '을를')} 내리친다. 숨과 칼이 함께 떨어진다.`, fist: `${at}에서 ${J(n, '을를')} 되풀이한다. 주먹보다 발이 먼저 자리를 잡는다.`, hidden: `${at} 끝 볏짚 표적에 ${J(n, '을를')} 던진다. 손목보다 숨을 먼저 고른다.`, foot: `${J(at, '을를')} 돌며 ${J(n, '을를')} 밟는다. 발자국이 점점 얕아진다.`, mind: `가부좌를 틀고 ${J(n, '을를')} 돌린다. 기운이 한 바퀴씩 길을 낸다.`, staff: `${at}에서 ${J(n, '을를')} 휘두른다. 자루 끝이 바람을 가른다.`, poison: '' };
    return { key: k, art: a, label: '수련 중', line: L[k] || `${at}에서 ${J(n, '을를')} 익힌다.` };
  };

  // 성장의 고비: 기록 줄 하나를 보고 고비면 P.miles에 쌓는다. 숫자가 든 줄(몇 성)은 고비로 세지 않는다
  const RX = [
    ['learn', /^「([^」]+)」\(([^)]+)\)[을를] .*(전수받았다|익히기 시작했다|배우기 시작했다|받아 익히기 시작했다)\.?$/],
    ['peak', /^「([^」]+)」[을를]? ?대성(에 이르렀다|하고)/],
    ['wall', /^「([^」]+)」[이가] .*멈췄다.*대성의 벽/],
    ['poison', /(독초|독충|독물|독낭|독사)[^.]*(얻었다|넣었다|모았다|구했다|잡았다|챙겼다)/],
  ];
  const TRAIT = /「([^」]+)」[이가] (몸에 배었다|몸에 붙었다|내 것이 되었다)/;
  const REALM_LINE = { 4: '기운이 몸 밖으로 뻗어 나간다. 이제 강호가 절정고수라 부른다.', 5: '뻗어 나간 기운이 굳어 날이 된다.', 6: '세 단전의 기운이 하나로 모였다. 손짓 하나가 경지가 된다.', 7: '천지의 기운과 숨이 하나가 되었다.', 8: '삶과 죽음의 경계를 넘었다.' };
  const TRAIT_LINE = { 삼화취정: '정수리 위로 세 송이 기운의 꽃이 피어 하나로 모였다.', 오기조원: '오장의 다섯 기운이 가슴에서 하나로 돌았다.', 환골탈태: '뼈가 부서지듯 아프더니 묵은 몸이 허물처럼 벗겨졌다.', '두 번째 환골탈태': '다시 한 번 낡은 몸이 벗겨져 나갔다.', '임독양맥 타통': '막혀 있던 두 맥이 뚫려 기운이 몸을 한 바퀴 돌았다.', '생사현관 타통': '삶과 죽음의 문이 몸 안에서 열렸다.', 천인합일: '하늘과 사람의 경계가 흐려졌다.', 반로환동: '흰머리가 검게 돌아오고 주름이 펴졌다.', 반박귀진: '넘치던 기운이 안으로 숨어 평범한 사람처럼 보인다.', '한서불침': '추위도 더위도 몸에 닿지 않는다.', '입마 / 탈마': '마기가 핏줄을 타고 돌았다.', 만독불침: '어떤 독도 더는 몸을 해치지 못한다.', 금강불괴: '살갗이 쇠처럼 굳어 칼날이 미끄러진다.', 도검불침: '칼과 검이 몸을 뚫지 못한다.', 심마: '마음속에 마가 자리를 잡았다.', 마두화: '마두의 기운이 몸에 스며들었다.' };
  const BIG_TIER = /천품|극품|상품/;
  const bigTrait = n => { const G = typeof window !== "undefined" ? window : globalThis; if (TRAIT_LINE[n]) return true; const t = (G.TRAITS || []).find(x => x.n === n); return !!(t && BIG_TIER.test(t.tier || '')); };
  TR.note = function (P, t, cls) {
    if (!P || typeof t !== 'string' || /^(pick|opts|qtext|world|rumor|intro)$/.test(cls || '')) return;
    const s = plain(t); if (!s) return;
    const miles = P.miles = P.miles || [], push = (kind, title, text, art) => { const last = miles[miles.length - 1]; if (last && last.kind === kind && last.title === title && last.y === P.year) return; miles.push({ y: P.year, m: P.month || 1, age: P.age, kind, title, text, art: art || null, key: art ? kindOf((P.arts || []).find(a => a.def && a.def.n === art)) : null }); };
    // 경지: 줄의 글이 아니라 몸의 경지가 오른 것을 본다
    // 삼류·이류·일류는 강호에서 흔한 문턱이라 고비 연출(대화창·이펙트)을 띄우지 않는다. 기록에만 남는다(2026-12-22 사용자). 절정부터 띄운다
    if ((P.realm || 0) > (P._trRealm ?? P.realm ?? 0) && (P.realm || 0) >= 4) { push('realm', `${I().REALMS ? I().REALMS[P.realm] : LIFE.REALMS[P.realm]}에 올랐다`, REALM_LINE[P.realm] || ''); miles[miles.length - 1].lv = P.realm; }
    P._trRealm = P.realm || 0;
    // 관문(기 발출·강기·삼화취정·천인합일·생사현관): 경지의 문턱을 넘는 순간
    const gateSeen = n => miles.some(x => x.kind === 'gate' && x.gate === n);
    { const g = /관문을 넘었다: (.+?)\. (.*)$/.exec(s); if (g && !gateSeen(g[1])) { push('gate', `「${g[1]}」`, g[2]); miles[miles.length - 1].gate = g[1]; } }
    // 처음으로 기를 몸 밖으로 내보낸 순간(검기·도기·권기…). 관문 「기 발출」과 같은 고비로 연출한다(2026-12-22 사용자: 발기는 연출이 필요하다). 같은 해에 관문을 넘었으면 한 번만 뜬다
    if (P._qiBurst) { P._qiBurst = null; if (!gateSeen('기 발출')) push('gate', '「기 발출」', s.replace(/\s*—.*$/, '')), miles[miles.length - 1].gate = '기 발출'; }
    // 몸에 새로 생긴 큰 특성(경지의 특성·후천의 큰 몸·지체와 맥). 태어날 때부터 있던 것은 세지 않는다
    { const now = (P.traits || []).map(t => t.n);
      if (P._trTr && (P.age || 0) >= 1) for (const n of now) if (!P._trTr.includes(n) && bigTrait(n) && !(P.hidden || []).includes(((P.traits || []).find(t => t.n === n) || {}).id)) { push('trait', `「${n}」`, TRAIT_LINE[n] || '몸 깊은 곳에서 무언가가 깨어났다.'); miles[miles.length - 1].big = n; }
      P._trTr = now; }
    // 소속 안의 자리
    const f = P.member && I().facDef(P.member.fid);
    if (f && s.startsWith(f.n) && /(에 올랐다|이 되었다|가 되었다|로 들었다|에 임명)/.test(s) && !/\d/.test(s)) return push('rank', s.replace(/^.*에서 /, '').replace(/\.$/, ''), `${f.n}에서 맡는 자리가 바뀌었다.`);
    if (/\d/.test(s.split('.')[0])) return;
    for (const [kind, rx] of RX) { const m = rx.exec(s); if (!m) continue;
      if (kind === 'peak') { const tr = TRAIT.exec(s); const last = miles[miles.length - 1]; if (last && last.kind === 'peak' && last.art === m[1] && last.y === P.year) { if (tr && !last.trait) last.trait = tr[1]; return; } return push('peak', `「${m[1]}」 대성`, tr ? `「${tr[1]}」${I().J(tr[1], '이가').slice(tr[1].length)} 몸에 배었다.` : '더 다듬을 데가 없을 만큼 손에 익었다.', m[1]); }
      if (kind === 'learn') return push('learn', `「${m[1]}」`, `${m[2]} · ${/비급/.test(s) ? '비급을 풀어 익히기 시작했다' : /독학|혼자/.test(s) ? '혼자 익히기 시작했다' : '전수받았다'}`, m[1]);
      if (kind === 'wall') return push('wall', `「${m[1]}」 대성의 벽`, '손에는 다 익었는데 그 너머가 보이지 않는다.', m[1]);
      return push(kind, s.split('.')[0], s);
    }
    const tr = TRAIT.exec(s); if (tr && /(art|big|ok|)/.test(cls || '')) { const last = miles[miles.length - 1]; if (last && last.kind === 'peak' && last.y === P.year && !last.trait) { last.trait = tr[1]; last.text = `「${tr[1]}」${I().J(tr[1], '이가').slice(tr[1].length)} 몸에 배었다.`; return; } push('trait', `「${tr[1]}」`, '몸에 배었다.'); }
  };
  // 한 해를 돌아볼 거리: 그해의 고비와, 해 동안 손에 익은 무공(얼마나 늘었는지는 말로)
  TR.year = function (P, snap) {
    const y = P.year, got = (P.miles || []).filter(x => x.y === y - 1 || (x.y === y && (x.m || 1) <= 1));
    const grown = []; for (const a of P.arts || []) { if (!a.def) continue; const was = snap && snap[a.def.n], d = (a.sung || 0) - (was ?? 0); if (was == null && !(a.sung > 0)) continue; if (was == null) continue; const ga = I().J(a.def.n, '이가').slice(a.def.n.length); if (d >= 2) grown.push(`「${a.def.n}」${ga} 크게 늘었다`); else if (d >= 0.6) grown.push(`「${a.def.n}」${ga} 한결 손에 익었다`); }
    return { miles: got, grown: grown.slice(0, 3) };
  };
  TR.snap = P => { const o = {}; for (const a of P.arts || []) if (a.def) o[a.def.n] = a.sung || 0; return o; };
})();
