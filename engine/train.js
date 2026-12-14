// 수련의 나날(2026-12-14 사용자: 사건이 너무 자주 뜨는데 영양가가 없다. 무공을 배우는 동안은 수련이 저절로 흐르고,
// 전수·대성·신분·독물 같은 고비는 화면에 보여야 한다. 기록 탭에만 있으면 사용자는 알 수 없다)
// LIFE.TR.on(P)     무공을 배우는 처지인가(스승·독학·세가·문파)
// LIFE.TR.scene(P)  지금 수련 장면: { key, line, art }. key는 그림 이름(art/train/<key>.webp)
// LIFE.TR.note(...) say()가 부른다. 성장의 고비를 P.miles에 쌓는다
// LIFE.TR.cap(P)    한 해에 곁가지 갈림길을 몇 번까지 받는가
(function () {
  const TR = LIFE.TR = {};
  const I = () => LIFE._in;
  const plain = t => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const KIND = { 검: 'sword', 도: 'blade', 권: 'fist', 장: 'fist', 지: 'fist', 조: 'fist', 금나: 'fist', 퇴: 'fist', 각: 'fist', 암기: 'hidden', 신법: 'foot', 보법: 'foot', 경공: 'foot', 심법: 'mind', 내공: 'mind', 창: 'staff', 봉: 'staff', 곤: 'staff', 편: 'staff', 독공: 'poison' };
  const kindOf = a => { const k = a && a.def && a.def.k || ''; if (/독/.test(a && a.def && a.def.n || '') && !/^(신법|보법|경공|심법)$/.test(k)) return KIND[k] === 'hidden' ? 'hidden' : 'poison'; return KIND[k] || 'fist'; };
  const teacher = P => (P.bonds || []).find(n => n.alive !== false && (n.rels || []).some(r => r === '스승' || r === '사부'));
  TR.on = P => !!P && P.alive !== false && P.age >= 8 && (P.arts || []).length > 0 && !P.captivity && !P.jail && !(P.chain && !P.chain.paused) && (P.plan === '폐관' || !!P.member || !!teacher(P) || /수련|무학|정진|무공/.test(P.plan || ''));
  TR.cap = P => TR.on(P) ? 3 : null;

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
  TR.scene = function (P) {
    if (!TR.on(P)) return null;
    const a = focus(P), n = a ? `「${a.def.n}」` : '배운 수';
    const J = I().J, at = where(P);
    if (P.plan === '폐관') return { key: 'seclude', keys: TR.al(P) === 'ma' ? ['seclude_ma', 'seclude'] : ['seclude'], art: a, label: '폐관 중', line: `석실 문을 걸었다. ${J(n, '을를')} 처음 구결부터 다시 짚는다.` };
    const al = TR.al(P);
    if (lastLines(P, 2).some(l => SPAR.test(plain(l.t)) && l.cls !== 'world')) return { key: 'spar', keys: al === 'solo' ? ['spar_jeong'] : keys('spar', al), art: a, label: '비무 뒤', line: `지난 겨룸에서 막힌 자리를 ${at}에서 되풀이한다.` };
    const k = kindOf(a), m = P.month || 1;
    if (k === 'poison' || (P.member && P.member.fid === 'tang' && m % 3 === 0)) return { key: 'poison', art: a, label: '독 공부', line: `약방 구석에서 독초를 달인다. ${n}의 기운을 손끝에 익힌다.` };
    if (P.member && P.age <= 13 && m % 4 !== 0) return { key: 'kid', keys: keys('kid', al), art: a, label: '어린 수련', line: `또래들과 줄지어 서서 ${n}의 기본을 몇 번이고 되풀이한다.` };
    if (P.member && P.age > 13 && m % 4 === 0) return { key: 'mates', keys: keys('mates', al), art: a, label: '동료들과', line: `수련을 마치고 ${MATE[al]} 숨을 돌린다. ${J(n, '을를')} 두고 서로 막힌 데를 묻는다.` };
    if (!P.member && teacher(P) && m % 3 === 0) return { key: 'master', keys: ['master'], art: a, label: '스승 곁에서', line: `스승이 팔꿈치를 받쳐 자세를 고쳐 준다. ${J(n, '을를')} 처음부터 다시 편다.` };
    if (P.member && m % 4 === 2) return { key: 'practice', keys: keys('practice', al), art: a, label: '함께 수련', line: `${MATE[al]} 줄지어 서서 ${J(n, '을를')} 맞춰 본다.` };
    const L = { sword: `${at}에서 ${J(n, '을를')} 천천히 펼친다. 칼끝이 한 자리에 멈춘다.`, blade: `${at}에서 ${J(n, '을를')} 내리친다. 숨과 칼이 함께 떨어진다.`, fist: `${at}에서 ${J(n, '을를')} 되풀이한다. 주먹보다 발이 먼저 자리를 잡는다.`, hidden: `${at} 끝 볏짚 표적에 ${J(n, '을를')} 던진다. 손목보다 숨을 먼저 고른다.`, foot: `${at}을 돌며 ${J(n, '을를')} 밟는다. 발자국이 점점 얕아진다.`, mind: `가부좌를 틀고 ${J(n, '을를')} 돌린다. 기운이 한 바퀴씩 길을 낸다.`, staff: `${at}에서 ${J(n, '을를')} 휘두른다. 자루 끝이 바람을 가른다.`, poison: '' };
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
  TR.note = function (P, t, cls) {
    if (!P || typeof t !== 'string' || /^(pick|opts|qtext|world|rumor|intro)$/.test(cls || '')) return;
    const s = plain(t); if (!s) return;
    const miles = P.miles = P.miles || [], push = (kind, title, text, art) => { const last = miles[miles.length - 1]; if (last && last.kind === kind && last.title === title && last.y === P.year) return; miles.push({ y: P.year, m: P.month || 1, age: P.age, kind, title, text, art: art || null, key: art ? kindOf((P.arts || []).find(a => a.def && a.def.n === art)) : null }); };
    // 경지: 줄의 글이 아니라 몸의 경지가 오른 것을 본다
    if ((P.realm || 0) > (P._trRealm ?? P.realm ?? 0)) push('realm', `${I().REALMS ? I().REALMS[P.realm] : LIFE.REALMS[P.realm]}에 올랐다`, '');
    P._trRealm = P.realm || 0;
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
