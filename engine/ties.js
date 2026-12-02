// 인연과 처지(2026-12-02). 사람 사이는 처지가 뒤집힐 때 함께 흔들린다.
//  1. 아는 만큼 보이는 인연 정보(LIFE.npcInfo): 나이·출신·하는 일·성정·좋아하는 것·싫어하는 것·무재·경지·나를 대하는 마음·함께한 일.
//     함께 보낸 해가 쌓이면 더 알게 된다(know 1~5). 모르는 칸은 "아직 모른다"로 둔다.
//  2. 파문·배교·정사 전향·무림공적 선포가 주변 사람에게 번진다(TI.fallout). 같은 사문 사람, 정파 지인은
//     깊이·마음·성정·까닭에 따라 끝내 믿어 주거나(몰래 돕는다), 차갑게 돌아서거나(눈을 피한다), 등을 돌린다(밀고·험담·칼).
//     친하다고 다 믿어 주지는 않는다. 정파 집안의 부모는 공적이 된 자식과 의절할 수 있다.
//  3. 돌아선 사람·믿어 준 사람은 뒤에도 움직인다(TI.year): 밀고해 추격대를 부르고, 몰래 노자를 보내고, 길에서 마주친다.
//  4. 무림공적·관아 수배가 실제로 삶을 조인다: 추살령 아래 숨거나 떠나거나 맞서야 하고, 현상금 사냥꾼이 오고, 가게 손님이 끊긴다.
//     수배 중에는 포졸이 고을을 돈다. 숨거나 뇌물을 쓰거나 떠나거나 맞선다. 붙잡히면 옥에 간다.
//  5. 정사마의 경계: 정파 무인은 마두·공적과 비무하지 않는다. 비무를 청하면 생사결이 된다(TI.sideSpar).
(function () {
const I = () => LIFE._in;
const TI = LIFE.TI = {};
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const hash = s => { let x = 7; for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
const LIKES = ['독한 백주', '단 과자', '바둑', '매화', '새벽 산책', '옛 병서', '노래', '사냥', '차', '비단옷', '좋은 말', '낚시', '투전', '고향 음식', '칼 손질', '시 짓기', '아이들', '고양이'];
const HATES = ['거짓말', '비 오는 날', '아첨', '비린 것', '시끄러운 곳', '빚', '뱀', '늦잠', '허세', '관리', '배신자', '쓴 약', '마교', '돈 이야기'];
function likes(n) { if (!n.likes) { const h = hash(n.name + (n.id || '')); n.likes = LIKES[h % LIKES.length]; n.hates = HATES[(h >>> 5) % HATES.length]; if (n.hates === n.likes) n.hates = HATES[(h >>> 9) % HATES.length]; } return n; }
const ageWord = a => a < 15 ? '어린아이' : a < 20 ? '열 몇 살' : a < 30 ? '스물 남짓' : a < 40 ? '서른 남짓' : a < 50 ? '마흔 남짓' : a < 60 ? '쉰 남짓' : a < 70 ? '예순 남짓' : '일흔이 넘은 노인';
// 무재: 경지에 비해 나이가 얼마나 젊은가, 무공의 바탕(g)
function talentWord(n) {
  if (!n.martial && !(n.realm > 0)) return '무공과는 인연이 없는 사람이다';
  const r = n.realm || 0, a = n.age || 30, g = n.g || 0;
  const pace = r <= 0 ? 0 : r / Math.max(1, (a - 10) / 8);
  if (pace >= 1.6 || (r >= 4 && a < 30)) return '하늘이 낸 무재다. 남들이 십 년 걸릴 길을 몇 해에 간다';
  if (pace >= 1.1 || g >= 4) return '빼어난 무재다';
  if (pace >= 0.7) return '쓸 만한 재목이다';
  if (r >= 1) return '재주보다 땀으로 올라온 사람이다';
  return '아직 바탕을 알 수 없다';
}
const UNK = '아직 모른다';
function mindText(P, n) {
  if (n.cut) { const k = { expel: '파문', apostate: '사문을 등진 일', outlaw: '무림공적 선포', turncoat: '정사를 넘은 일', disown: '의절' }[n.cut.k] || '그 일';
    if (n.cut.m === 'trust') return `${k} 뒤에도 나를 믿는다. 겉으로는 말을 아낀다`;
    if (n.cut.m === 'cold') return `${k} 뒤로 나를 피한다. 미움보다는 서운함이다`;
    if (n.cut.m === 'disown') return `${k}. 나를 자식으로 여기지 않는다고 했다`;
    return `${k} 뒤로 등을 돌렸다. 나를 해칠 기회를 엿본다`; }
  if (n.jealous && P.year - n.jealous < 6) return '내가 자신을 앞선 것을 속으로 질투한다';
  const b = n.bond || 0;
  if (b >= 80) return '나를 위해 목숨도 내놓을 사람이다';
  if (b >= 60) return '나를 깊이 믿는다';
  if (b >= 30) return '나를 반긴다';
  if (b >= 10) return '나를 알 뿐이다. 좋지도 싫지도 않다';
  if (b > -20) return '나를 경계한다';
  return '나를 미워한다';
}
function talkLog(n) {
  const m = n.tk; if (!m) return '';
  const out = [];
  if (m.wins && (m.wins[0] + m.wins[1])) out.push(`겨룸 ${m.wins[0] + m.wins[1]}번(내가 ${m.wins[0]}번 이김)`);
  if (m.top) out.push(`요즘 짚어 주는 것: ${m.top.k}${m.top.n >= 2 ? `(${m.top.n}번째)` : ''}`);
  if (m.fixed) out.push(`고쳐 준 버릇 ${m.fixed}가지`);
  if (m.c && m.c.friend >= 2) out.push(`술잔 ${m.c.friend}번`);
  return out.join(' · ');
}
// 아는 만큼 보인다. 칸은 [이름, 값] 쌍
LIFE.npcInfo = function (P, n) {
  const i = I(); likes(n);
  const k = n.know || 1, rows = [];
  const famK = n.family || (n.rels || []).some(r => ['아버지', '어머니', '형제자매', '배우자', '자식'].includes(r));
  const kk = famK ? Math.max(k, 4) : k;
  rows.push(['사이', `${(n.rels || []).join('·') || '아는 사람'} · ${n.alive === false ? '고인' : LIFE.BOND_STAGE(n.bond || 0)}`]);
  rows.push(['나를 대하는 마음', kk >= 2 || n.cut ? mindText(P, n) : UNK]);
  rows.push(['나이', n.age == null ? UNK : kk >= 2 ? `${n.age}세` : ageWord(n.age)]);
  rows.push(['출신', kk >= 2 ? (n.from || UNK) : UNK]);
  rows.push(['하는 일', kk >= 2 ? [n.title, n.org, n.job || n.role].filter(Boolean).filter((x, j, a) => a.indexOf(x) === j).join(' · ') : (n.role || UNK)]);
  if (n.home) rows.push(['사는 곳', i.atText({ place: n.home })]);
  rows.push(['성정', kk >= 3 ? (n.temper || UNK) : UNK]);
  rows.push(['좋아하는 것', kk >= 3 ? n.likes : UNK]);
  rows.push(['싫어하는 것', kk >= 4 ? n.hates : UNK]);
  rows.push(['무재', kk >= 3 ? talentWord(n) : UNK]);
  { let rl; if (kk >= 5 || P.realm - (n.realm || 0) >= 2) rl = n.realm ? i.REALMS[n.realm] : '무공을 모른다'; else { const per = i.perceive(P, n); rl = per && per.txt ? per.txt.replace(new RegExp(`\\s*(「[^」]*」 )?${n.name},?\\s*`), ' ').trim() : UNK; } rows.push(['경지', rl]); }
  if (n.past) rows.push(['사연', kk >= 3 ? n.past : UNK]);
  if (n.secret && n.secret.shown) rows.push(['숨은 사정', n.secret.t]);
  { const sk = LIFE.H && LIFE.H.info(P, n); if (sk) rows.push(['속내', sk]); }
  { const t = talkLog(n); if (t) rows.push(['나눈 것', t]); }
  if (kk >= 2 && (n.log || []).length) rows.push(['함께한 일', n.log.slice(-3).join(' / ')]);
  return rows;
};
// 인연 목록: 깊은 사이부터(살아 있는 사람 먼저, 그다음 깊이·관계의 무게)
const HEAVY = { 배우자: 60, 정인: 50, 혼약: 40, 아버지: 45, 어머니: 45, 자식: 45, 스승: 35, 의형제: 35, 제자: 30, 형제자매: 30, 벗: 15, '마음에 둔 사람': 20, 원수: 25, 맞수: 10 };
LIFE.bondsByDepth = function (P) {
  const w = b => Math.abs(b.bond || 0) + Math.max(0, ...(b.rels || []).map(r => HEAVY[r] || 0)) + (b.cut ? 10 : 0);
  return P.bonds.filter(b => (b.rels || []).length).sort((a, b) => (b.alive !== false) - (a.alive !== false) || w(b) - w(a));
};

// ---------- 처지가 뒤집힐 때 ----------
const label = (P, n) => { const r = (n.rels || []).find(x => !['아는 사람', '제안자', '습격자'].includes(x)) || n.role || ''; return `${r ? r + ' ' : ''}${n.name}`; };
const names = (P, l) => l.slice(0, 3).map(n => label(P, n)).join(', ') + (l.length > 3 ? ` 등 ${l.length}명` : '');
const KIN = ['아버지', '어머니', '형제자매'];
TI.fallout = function (P, kind, fid) {
  const i = I(), f = fid != null ? i.facDef(fid) : null, J = i.J;
  const trust = [], cold = [], turn = [], disown = [];
  for (const n of P.bonds) {
    if (n.alive === false || n.captive || (n.cut && n.cut.k === kind)) continue;
    const same = !!f && (n.fid === f.id || n.org === f.n);
    const side = LIFE.talkSideN ? LIFE.talkSideN(n) : (n.t || '중');
    const kin = (n.rels || []).some(r => KIN.includes(r));
    let hit = false;
    if ((kind === 'expel' || kind === 'apostate' || kind === 'turncoat') && same && !kin) hit = true;
    if (kind === 'outlaw' && !kin && (side === '정' || same)) hit = true;
    if (kind === 'outlaw' && kin) {
      // 정파 집안·이름 있는 집안의 부모는 공적이 된 자식을 내친다. 어머니는 대개 몰래 옷을 보낸다
      const proud = /양반|세가|명문|무가|관/.test((P.origin && (P.origin.status + P.origin.n)) || '') || side === '정';
      if ((n.rels || []).includes('아버지') && (proud ? 0.6 : 0.25) > P.R() && (n.bond || 0) < 70) { n.cut = { k: 'disown', y: P.year, m: 'disown' }; n.bond = Math.min((n.bond || 0) - 40, -10); disown.push(n); P.flags.disowned = P.year; }
      else if ((n.rels || []).includes('어머니')) { n.cut = { k: kind, y: P.year, m: 'trust' }; trust.push(n); }
      continue;
    }
    if (!hit || (n.bond || 0) < -10 || (n.rels || []).includes('원수')) continue;
    const tone = LIFE.talkTone ? LIFE.talkTone(n) : 'plain', deep = n.bond || 0, rels = n.rels || [];
    let t = deep < 10 ? 0 : 0.05 + deep / 140 + ((n.heart ?? 0.5) - 0.5) * 0.3 + (tone === 'warm' ? 0.1 : tone === 'proud' ? -0.08 : 0)
      + (rels.includes('의형제') ? 0.25 : 0) + (rels.some(r => ['배우자', '정인'].includes(r)) ? 0.3 : 0) - (kind === 'outlaw' ? 0.15 : 0) - (P.flags.bigExposed ? 0.15 : 0) - (P.shade > 30 ? 0.1 : 0);
    t = Math.max(0, Math.min(0.85, t)); // 아무리 깊어도 다 믿어 주지는 않는다
    const r = P.R();
    if (r < t) { n.cut = { k: kind, y: P.year, m: 'trust' }; n.bond = (n.bond || 0) - 5; trust.push(n); }
    else if (r < t + 0.5 || deep >= 40) { n.cut = { k: kind, y: P.year, m: 'cold' }; n.bond = Math.min(deep - 25, 15); cold.push(n); }
    else { n.cut = { k: kind, y: P.year, m: 'hostile' }; n.bond = Math.min(deep - 45, -25); n.hostile = P.year; turn.push(n); if (n.bond <= -30 && !rels.includes('원수')) rels.push('원수'); }
    // 끊긴 스승은 더 가르치지 않는다
    if (n.cut.m !== 'trust' && rels.includes('스승')) { n.rels = rels.filter(x => x !== '스승').concat('옛 스승'); }
    if (same && n.cut.m !== 'trust' && !n.rels.includes('옛 동문') && !n.rels.includes('옛 스승')) n.rels.push('옛 동문');
  }
  const why = { expel: '파문', apostate: '사문을 등진 일', outlaw: '공적 선포', turncoat: '정사를 넘은 일' }[kind] || '그 일';
  if (disown.length) { const d = disown[0]; i.say(P, `${J(label(P, d), '이가')} 족보에서 내 이름을 파냈다는 말이 들려왔다. "그런 자식은 둔 적이 없다." 의절이었다.`, 'ng'); P.events.push(`${P.age}세에 아버지와 의절했다`); }
  if (turn.length) i.say(P, `${why} 뒤로 ${J(names(P, turn), '이가')} 등을 돌렸다. ${turn.length > 1 ? '어제까지 같은 밥을 먹던 얼굴들이' : '어제까지 같은 밥을 먹던 얼굴이'} 이제 나를 원수처럼 본다.`, 'ng');
  if (cold.length) i.say(P, `${J(names(P, cold), '은는')} 더는 내 눈을 보지 않았다. 욕하지도 감싸지도 않았다.`, 'muted');
  if (trust.length) { const t0 = trust[0]; i.say(P, `${J(names(P, trust), '은는')} 끝내 나를 믿어 주었다. ${pk(P, [`밤늦게 ${t0.name}의 전갈이 왔다. "나는 네가 어떤 사람인지 안다."`, `${J(t0.name, '이가')} 사람을 시켜 노자와 옷 한 벌을 보내왔다. 쪽지는 없었다.`, `${J(t0.name, '이가')} 몰래 찾아와 한참 앉아 있다 갔다. "몸조심해라." 그 말뿐이었다.`])}`, 'bond'); }
};

// ---------- 해마다: 알아 가기, 돌아선 사람과 믿어 준 사람, 공적·수배의 압박 ----------
function knowYear(P) {
  const hasR = s => I().baseOf(P, s);
  const eye = Math.min(0.15, Math.max(0, (hasR('수읽기') - 40) / 600));
  for (const n of P.bonds) {
    if (n.alive === false || (n.know || 1) >= 5) continue;
    const heavy = (n.rels || []).some(r => ['배우자', '정인', '스승', '제자', '의형제', '아버지', '어머니', '형제자매', '자식'].includes(r));
    const near = !n.home || n.home === P.place || (P.member && n.fid === P.member.fid);
    const p = 0.03 + Math.max(0, n.bond || 0) / 250 + (heavy ? 0.12 : 0) + (near ? 0.05 : 0) + eye;
    if (P.R() < p) n.know = Math.min(5, (n.know || 1) + 1);
  }
}
function* cutYear(P) {
  const i = I(), J = i.J;
  const alive = P.bonds.filter(n => n.alive !== false && n.cut && !n.captive);
  // 등 돌린 사람: 밀고, 험담, 직접 칼
  const foe = alive.filter(n => n.cut.m === 'hostile');
  if (foe.length && P.age >= 15 && P.R() < 0.2) {
    const n = pk(P, foe), r = P.R();
    if (r < 0.4 && (P.flags.gongjeok || P.flags.apostate || P.wanted > P.year)) {
      i.say(P, `${J(label(P, n), '이가')} 내 거처를 ${P.flags.gongjeok ? '무림맹' : P.flags.apostate ? '옛 사문' : '관아'}에 알렸다. 밤중에 문밖이 소란해졌다.`, 'ng');
      const h = i.makeNpc(P, P.flags.gongjeok ? '무림맹 추살대주' : P.flags.apostate ? '사문의 추격자' : '관군 장수', [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(7, P.realm + 1)] }); h.men = 3 + Math.floor(P.R() * 8);
      const res = yield* i.fightAsk(P, h, '밀고', { lethal: true, forced: true }); if (!P.alive) return;
      if (res && res.win) i.say(P, `달아나며 ${n.name}의 얼굴을 떠올렸다. 그 이름은 잊지 않을 것이다.`, 'muted');
    } else if (r < 0.7) {
      i.say(P, `${J(label(P, n), '이가')} 강호에 내 험담을 퍼뜨린다고 한다. ${pk(P, ['"그놈은 처음부터 그랬소. 사문 밥을 먹을 때부터."', '"같이 지내 봐서 아오. 뒤에서 칼을 꽂을 사람이오."', '"저 사람 손에 피가 얼마나 묻었는지 아시오?"'])}`, 'ng');
      i.addFame(P, -Math.round(30 + P.R() * 60));
    } else if ((n.realm || 0) >= 1) {
      i.say(P, `${J(label(P, n), '이가')} 길목에서 나를 기다리고 있었다.`, 'ng');
      const res = yield* i.fightAsk(P, n, '등 돌린 사람', { lethal: P.R() < 0.5 }); if (!P.alive) return;
      if (res && res.win && n.alive !== false && P.R() < 0.3) { n.cut.m = 'cold'; n.hostile = null; i.say(P, `${J(n.name, '은는')} 땅을 짚고 한참 말이 없었다. "…네가 그때 그 일만 아니었어도." 그 뒤로 나를 쫓지 않았다.`, 'muted'); }
    }
  }
  // 믿어 준 사람: 몰래 돕는다
  const fr = alive.filter(n => n.cut.m === 'trust');
  if (fr.length && P.R() < 0.22) {
    const n = pk(P, fr), r = P.R();
    if (r < 0.35) { const amt = 10 + Math.floor(P.R() * 40); P.wealth += amt; i.say(P, `${J(n.name, '이가')} 인편에 은자 ${i.money(amt)}을 보내왔다. 겉봉에는 아무 이름도 없었다.`, 'bond'); }
    else if (r < 0.6 && (P.hurt || 0) > 0) { i.treatWound(P, 0.3, `${J(n.name, '이가')} 몰래 금창약을 보내왔다. 상처가 한결 나았다.`); }
    else if (r < 0.8) { P.flags.warnedY = P.year; i.say(P, `${J(n.name, '이가')} 전갈을 보냈다. "올해는 ${pk(P, ['동쪽 길', '나루', '큰 고을'])}을 피해라. 사람들이 너를 찾고 있다."`, 'bond'); }
    else { n.bond = (n.bond || 0) + 5; i.say(P, `밤늦게 ${J(n.name, '이가')} 찾아왔다. ${LIFE.friendTalk ? LIFE.friendTalk(P, n) || '"몸조심해라."' : '"몸조심해라."'} 새벽이 오기 전에 돌아갔다.`, 'bond'); }
  }
  // 차갑게 돌아선 사람: 드물게 다시 마주친다
  const cl = alive.filter(n => n.cut.m === 'cold' && P.year - n.cut.y >= 2);
  if (cl.length && P.R() < 0.08) {
    const n = pk(P, cl);
    const text = `${i.atText(P)} 거리에서 ${J(label(P, n), '과와')} 마주쳤다. ${J(n.name, '이가')} 걸음을 멈췄다가, 못 본 척 지나가려 한다.`;
    const ch = P.auto ? (P.R() < 0.5 ? 0 : 1) : yield { ask: '옛사람', text, who: n, options: [['먼저 말을 건넨다', '성품. 마음이 풀릴 수도, 더 굳을 수도 있다'], ['나도 못 본 척한다', '']] };
    i.say(P, text, 'act'); i.say(P, `▸ ${ch ? '나도 못 본 척한다' : '먼저 말을 건넨다'}`, 'pick');
    if (ch === 0) { if (i.check(P, '성품', 55, (n.bond || 0) / 3).ok) { n.cut.m = 'trust'; n.bond = (n.bond || 0) + 20; i.say(P, `"…잘 지냈냐." ${J(n.name, '이가')} 먼저 웃었다. 그날 밤 오래 술을 마셨다. 그 일은 끝내 입에 올리지 않았다.`, 'bond'); }
      else { n.bond = (n.bond || 0) - 10; i.say(P, `"할 말 없다." ${J(n.name, '은는')} 끝내 돌아보지 않았다.`, 'muted'); } }
  }
}
// 무림공적: 추살령, 현상금 사냥꾼, 끊긴 생업
function* outlawYear(P) {
  const i = I(), J = i.J, yrs = P.year - P.flags.gongjeok;
  if (P.age < 16) return;
  if (P.flags.warnedY === P.year) { if (P.R() < 0.5) i.say(P, '전갈 덕에 추격대가 지나가는 길을 피했다.', 'muted'); return; }
  if (P.R() < 0.35) {
    const text = `${i.atText(P)}에도 추살령이 닿았다. 무림맹의 방이 관문과 객잔마다 붙고, 정파 무인들이 고을 어귀를 지킨다. ${yrs >= 3 ? '공적이 된 지 여러 해, 현상금은 해마다 올랐다.' : ''}`;
    const opts = [['숨어 지낸다', '지략. 한 해 동안 일도 수련도 숨죽여야 한다'], ['변방으로 떠난다', '정파의 손이 덜 닿는 곳으로'], ['정면으로 맞선다', '추살대와 싸운다. 악명이 오른다']];
    const ch = P.auto ? Math.floor(P.R() * 3) : yield { ask: '추살령', text, options: opts };
    i.say(P, text, 'ng'); i.say(P, `▸ ${opts[ch][0]}`, 'pick');
    if (ch === 0) {
      if (i.check(P, '지략', 50 + yrs * 3).ok) { P.wealth = Math.round(P.wealth * 0.8); i.say(P, pk(P, ['헛간 다락에서 한 철을 났다. 아래서 추격대가 지나가는 발소리를 몇 번이나 들었다.', '이름을 바꾸고 얼굴에 숯을 칠했다. 장꾼들 사이에 섞여 한 해를 버텼다.', '산속 숯막에 숨어 지냈다. 사람 목소리를 들은 것이 몇 달 만이었다.']), 'muted'); }
      else { i.say(P, '숨은 곳이 들켰다. 누군가 현상금에 눈이 멀었다.', 'ng'); const h = i.makeNpc(P, '무림맹 추살대주', [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(7, P.realm + 1)] }); h.t = '정'; h.men = 4 + yrs * 2; yield* i.fightAsk(P, h, '추살대', { lethal: true, forced: true }); }
    } else if (ch === 1) {
      const far = i.nearPlace(P, 260); if (far) i.moveTo(P, far); P.wealth = Math.round(P.wealth * 0.7);
      i.say(P, `${J(i.atText(P), '으로')} 흘러들었다. 정파의 이름이 잘 들리지 않는 곳이다. 대신 아는 얼굴도 없다.`, 'muted');
    } else {
      const h = i.makeNpc(P, '무림맹 추살대주', [0, 2], { band: [Math.max(1, P.realm - 1), Math.min(7, P.realm + 1 + (yrs >= 4 ? 1 : 0))] }); h.t = '정'; h.men = 6 + yrs * 3;
      const r = yield* i.fightAsk(P, h, '추살대', { lethal: true, forced: true }); if (!P.alive) return;
      if (r && r.win) { i.addFame(P, 200, 'infamy'); i.say(P, '추살대를 베고 걸어 나왔다. 그 소문이 다음 추살대를 더 크게 만들 것이다.', 'ng'); }
    }
    return;
  }
  if (P.R() < 0.25) {
    const h = i.makeNpc(P, '현상금 사냥꾼', [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(7, P.realm + (yrs >= 3 ? 1 : 0))] });
    i.say(P, `${pk(P, ['객잔 구석에서 술을 마시던 사내가 내 앞에 방을 펼쳐 놓았다. 내 얼굴이었다.', '나룻배 사공이 갑자기 노를 놓고 칼을 뽑았다.', '길을 묻던 노인의 소매에서 비수가 나왔다.'])} 현상금 사냥꾼이다.`, 'ng');
    yield* i.fightAsk(P, h, '현상금 사냥꾼', { lethal: true, forced: true });
    return;
  }
  if (P.career && P.R() < 0.35) { const lost = Math.round(P.wealth * 0.2); P.wealth -= lost; i.say(P, `단골들이 발길을 끊었다. 공적의 집에 드나드는 것을 남이 볼까 겁낸다. ${lost > 0 ? `한 해 벌이가 ${i.money(lost)}쯤 줄었다.` : ''}`, 'ng'); }
}
// 관아 수배: 포졸이 고을을 돈다
function* wantedYear(P) {
  const i = I();
  if (P.jail || P.age < 15 || P.R() >= 0.45) return;
  const bribe = 20 + P.realm * 15;
  const text = `${i.atText(P)}에 내 인상착의가 그려진 방이 붙었다. 포졸들이 객잔과 나루를 돌며 사람을 훑는다.`;
  const opts = [['몸을 숨긴다', '지략'], ['포졸에게 뇌물을 쥐여 준다', `${i.money(bribe)}`], ['고을을 떠난다', '사는 곳이 바뀐다'], ['맞선다', '관군과 싸운다. 수배가 길어진다']];
  const ch = P.auto ? Math.floor(P.R() * 4) : yield { ask: '수배', text, options: opts };
  i.say(P, text, 'ng'); i.say(P, `▸ ${opts[ch][0]}`, 'pick');
  if (ch === 0) { if (i.check(P, '지략', 50).ok) i.say(P, '뒷골목 노파 집 아궁이 뒤에서 이레를 숨었다. 방은 비바람에 찢겨 나갔다.', 'muted'); else { i.say(P, '포졸이 문을 박차고 들어왔다. 오랏줄이 손목을 감았다.', 'ng'); yield* i.applyFx(P, [`jail:${1 + Math.floor(P.R() * 2)}`]); } }
  else if (ch === 1) { if (P.wealth >= bribe) { P.wealth -= bribe; i.say(P, `포졸이 은자를 소매에 넣고 딴 데를 보았다. "이 얼굴은 못 봤소." ${P.R() < 0.4 ? '다음 달 그 포졸이 또 찾아왔다.' : ''}`, 'muted'); } else { i.say(P, '쥐여 줄 돈이 모자랐다. 포졸이 코웃음을 치며 오랏줄을 꺼냈다.', 'ng'); yield* i.applyFx(P, ['jail:1']); } }
  else if (ch === 2) { const far = i.nearPlace(P, 200); if (far) i.moveTo(P, far); i.say(P, `밤을 틈타 ${i.atText(P)}까지 내려갔다. 이곳 관아는 아직 내 얼굴을 모른다.`, 'muted'); }
  else { const g = i.makeNpc(P, '관군 장수', [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(6, P.realm + 1)] }); g.men = 8 + Math.floor(P.R() * 12); const r = yield* i.fightAsk(P, g, '관군', { lethal: true, forced: true }); if (!P.alive) return; P.wanted = Math.max(P.wanted || 0, P.year + 3); if (r && r.win) { i.addFame(P, 80, 'infamy'); i.say(P, '관군을 흩어 놓았다. 방에 적힌 현상금이 두 배가 되었다.', 'ng'); } }
}
TI.year = function* (P) {
  knowYear(P);
  yield* cutYear(P); if (!P.alive) return;
  if (P.flags.gongjeok) { yield* outlawYear(P); if (!P.alive) return; }
  else if ((P.wanted || 0) > P.year) { yield* wantedYear(P); }
};

// ---------- 정사마의 경계 ----------
// 정파 무인은 마두·공적과 비무하지 않는다. 마도 무인도 정파와 손속을 봐주지 않는다. 비무를 청하면 생사결이 된다
TI.sideSpar = function (P, n, opts) {
  if (!opts || !opts.spar || opts.sideChecked || !LIFE.talkEnemy || !LIFE.talkEnemy(P, n)) return;
  opts.sideChecked = 1;
  const i = I(), J = i.J, ns = LIFE.talkSideN(n), pf = P.flags.gongjeok;
  i.say(P, ns === '정'
    ? `${J(n.name, '은는')} 검을 거두지 않았다. ${pf ? '"무림공적과 나눌 비무는 없소."' : '"정파의 검은 마두와 비무하지 않소."'} 비무가 아니라 생사결이 되었다.`
    : `${J(n.name, '이가')} 비웃었다. "정파 놈과 비무? 피를 봐야 끝나는 거다." 손속에 살기가 실렸다.`, 'ng');
  opts.spar = false; opts.lethal = true;
};
// 정파 대 마도·공적이 서로를 비무 상대·벗으로 삼는 사건을 거른다(사건 고르기에서 쓴다)
TI.tplSideOk = function (P, t) {
  const s = (t.n || '') + ' ' + (t.s || '');
  if (!/비무|대련|겨루|한 수|손을 섞/.test(s)) return true;
  const ms = P.flags.gongjeok ? '공적' : (I().sideOf(P) || '중');
  const who = (t.who && t.who.r) || '';
  if ((ms === '마' || ms === '공적') && /정파|명문|무당|소림|화산|아미|곤륜|점창|청성|무림맹/.test(s + who)) return false;
  if (ms === '정' && /마교|혈교|마두|천마/.test(s + who)) return false;
  return true;
};
})();
