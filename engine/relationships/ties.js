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
  if (m.wins && (m.wins[0] + m.wins[1])) out.push(`겨룸 ${LIFE.timesWord(m.wins[0] + m.wins[1])}(${m.wins[0] ? `내가 ${LIFE.timesWord(m.wins[0])} 이김` : '내가 이긴 적은 없음'})`);
  if (m.top) out.push(`요즘 짚어 주는 것: ${m.top.k}${m.top.n >= 2 ? `(${m.top.n}번째)` : ''}`);
  if (m.fixed) out.push(`고쳐 준 버릇 ${LIFE.nativeN(m.fixed)} 가지`);
  if (m.c && m.c.friend >= 2) out.push(`술자리 ${LIFE.timesWord(m.c.friend)}`);
  return out.join(' · ');
}
// 집안 사람은 함께 자라며 알아 간다(2026-12-04 사용자 지적: 갓난아이가 부모의 성정·좋아하는 것까지 안다).
// 집안 사람은 내 나이에 따라 아는 정도가 오른다(세 살 2, 일곱 살 3, 열두 살 4). 생사를 모르는 집안 사람은 오르지 않는다
const famKnow = (P, n) => n.missing ? 1 : (P.age >= 12 ? 4 : P.age >= 7 ? 3 : P.age >= 3 ? 2 : 1);
// 아이는 아무리 함께 지내도 어른 속을 다 알지 못한다: 열두 살 전에는 집안 어른을 아는 정도에 끝이 있다(세 살 전 1, 일곱 살 전 3, 열두 살 전 4)
const famCap = P => P.age < 3 ? 1 : P.age < 7 ? 3 : P.age < 12 ? 4 : 5;
const famKOf = (P, n) => Math.min(famCap(P), Math.max(n.know || 1, famKnow(P, n)));
// 집안 사람의 role은 '아버지'·'형제자매' 같은 관계말이라 하는 일 칸에 그대로 쓰면 안 된다. 생업이 있으면 그 이름을 쓴다
const jobOf = (n, P) => { const c = n.career && window.CAREERS && window.CAREERS.find(x => x.id === n.career); if (c) return c.n; if (['아버지', '어머니'].includes(n.role) && P && P.origin && P.origin.n) return P.origin.n.replace(/(의 집|의 자식|의 후손|의 딸|의 아들)$/, ''); if (n.role !== '형제자매') return ''; if (n.age != null && n.age < 15) return '아이'; const pa = P && P.bonds.find(b => (b.rels || []).includes('아버지') && b.career); const pc = pa && window.CAREERS && window.CAREERS.find(x => x.id === pa.career); return pc ? `${pc.n} 일을 거든다` : ''; };
LIFE.knowOf = (P, n) => (n.family || (n.rels || []).some(r => ['아버지', '어머니', '형제자매', '배우자', '자식'].includes(r))) ? famKOf(P, n) : (n.know || 1);
// 아는 만큼 보인다. 칸은 [이름, 값] 쌍
LIFE.npcInfo = function (P, n) {
  const i = I(); likes(n);
  const k = n.know || 1, rows = [];
  const famK = n.family || (n.rels || []).some(r => ['아버지', '어머니', '형제자매', '배우자', '자식'].includes(r));
  const kk = famK ? famKOf(P, n) : k;
  rows.push(['사이', `${(LIFE.relLabel ? LIFE.relLabel(P, n) : (n.rels || []).join('·')) || '아는 사람'} · ${n.alive === false ? '고인' : LIFE.BOND_STAGE(n.bond || 0)}`]);
  rows.push(['나를 대하는 마음', kk >= 2 || n.cut ? mindText(P, n) : UNK]);
  rows.push(['나이', n.age == null ? UNK : kk >= 2 ? LIFE.ageWord(n.age) : ageWord(n.age)]);
  rows.push(['출신', kk >= 2 ? (n.from || UNK) : UNK]);
  rows.push(['하는 일', kk >= 2 ? [n.title, n.org, n.job || jobOf(n, P) || (famK ? '' : n.role)].filter(Boolean).filter((x, j, a) => a.indexOf(x) === j).join(' · ') : (famK ? (jobOf(n, P) || UNK) : (n.role || UNK))]);
  if (n.home) rows.push(['사는 곳', i.atText({ place: n.home })]);
  rows.push(['성정', kk >= 3 ? (n.temper || UNK) : UNK]);
  rows.push(['좋아하는 것', kk >= 3 ? n.likes : UNK]);
  rows.push(['싫어하는 것', kk >= 4 ? n.hates : UNK]);
  rows.push(['무재', kk >= 3 ? talentWord(n) : UNK]);
  if ((n.realm || 0) > 0 && LIFE.W && LIFE.W.npc) rows.push(['병기술', kk >= 3 ? LIFE.W.npc(n).name : UNK]);
  { let rl; if (kk >= 5 || P.realm - (n.realm || 0) >= 2) rl = n.realm ? i.REALMS[n.realm] : '무공을 모른다'; else { const per = i.perceive(P, n); rl = per && per.txt ? per.txt.replace(new RegExp(`\\s*(「[^」]*」 )?${n.name},?\\s*`), ' ').trim() : UNK; if (n.role && rl !== UNK && rl.endsWith(n.role) && rl !== n.role) rl = rl.slice(0, -n.role.length) + '사람'; } rows.push(['경지', rl]); }
  if (n.past) rows.push(['사연', kk >= 3 ? n.past : UNK]);
  if (n.secret && n.secret.shown) rows.push(['숨은 사정', n.secret.t]);
  { const sk = LIFE.H && LIFE.H.info(P, n); if (sk) rows.push(['속내', sk]); }
  { const t = talkLog(n); if (t) rows.push(['나눈 것', t]); }
  if (kk >= 2 && (n.log || []).length) rows.push(['함께한 일', n.log.slice(-3).join(' / ')]);
  { const h = LIFE.SOC && LIFE.SOC.howText(P, n); if (h) rows.push(['처음 만남', h]); const d = LIFE.SOC && LIFE.SOC.discText(n); if (d) rows.push(['제자의 길', d]); }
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
const names = (P, l) => l.slice(0, 3).map(n => label(P, n)).join(', ') + (l.length > 3 ? ` 등 ${LIFE.menWord(l.length)}` : '');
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
    // 함께 겪은 일을 읽는다: 나를 감싸 주고 가르치고 함께 싸운 사람은 쉽게 등 돌리지 않는다(원장 L-A324: 감싸 준 사부까지 「원수처럼」)
    { const MW = { helpMe: 0.15, helped: 0.1, together: 0.08, teach: 0.06, secret: 0.08, confide: 0.05, reconcile: 0.05, betray: -0.2, quarrel: -0.06, refused: -0.04 }; let mb = 0; for (const e of (n.mem || [])) mb += MW[e.k] || 0; t += Math.max(-0.3, Math.min(0.35, mb)) + (rels.includes('스승') ? 0.15 : 0); if (deep >= 0 && mb >= 0.15) t = Math.max(t, 0.25); }
    t = Math.max(0, Math.min(0.85, t)); // 아무리 깊어도 다 믿어 주지는 않는다
    const r = P.R();
    if (r < t) { n.cut = { k: kind, y: P.year, m: 'trust' }; n.bond = (n.bond || 0) - 5; trust.push(n); }
    else if (r < t + 0.5 || deep >= 40) { n.cut = { k: kind, y: P.year, m: 'cold' }; n.bond = Math.min(deep - 25, 15); cold.push(n); }
    else if ((n.mem || []).some(e => ['helpMe', 'teach', 'secret'].includes(e.k)) || P.walks && (deep >= 5 || (n.age != null && n.age < 16)) /* 밤새 간호해 준 어린 사매가 하루아침에 원수가 되었다(2026-12-31 손 플레이). 정이 있던 사람은 눈을 피할 뿐이다 */ || rels.includes('스승')) { n.cut = { k: kind, y: P.year, m: 'cold' }; n.bond = Math.min(deep - 25, 15); cold.push(n); } // 나를 감싸고 가르친 사람은 원수까지 되지는 않는다(원장 L-A324)
    else { n.cut = { k: kind, y: P.year, m: 'hostile' }; n.bond = Math.min(deep - 45, -25); n.hostile = P.year; turn.push(n); } /* 원수 딱지는 등 돌린 이름을 다 부른 뒤에 붙인다(사형이 '원수 아무개'로 불리던 것, 2026-12-04 QA) */
    // 끊긴 스승은 더 가르치지 않는다
    if (n.cut.m !== 'trust' && rels.includes('스승')) { n.rels = rels.filter(x => x !== '스승').concat('옛 스승'); }
    if (same && n.cut.m !== 'trust' && !n.rels.includes('옛 동문') && !n.rels.includes('옛 스승')) n.rels.push('옛 동문');
  }
  const why = { expel: '파문', apostate: '사문을 등진 일', outlaw: '공적 선포', turncoat: '정사를 넘은 일' }[kind] || '그 일';
  if (disown.length) { const d = disown[0]; i.say(P, `${J(label(P, d), '이가')} 족보에서 내 이름을 파냈다는 말이 들려왔다. "그런 자식은 둔 적이 없다." 의절이었다.`, 'ng'); P.events.push(`${P.age}세에 아버지와 의절했다`); i.gainTrait(P, '의절당한 자식', ''); }
  if (turn.length) i.say(P, `${why} 뒤로 ${J(names(P, turn), '이가')} 등을 돌렸다. ${turn.length > 1 ? '어제까지 같은 밥을 먹던 얼굴들이' : '어제까지 같은 밥을 먹던 얼굴이'} 이제 나를 원수처럼 본다.`, 'ng');
  for (const n of turn) if (n.bond <= -30 && !(n.rels || []).includes('원수')) n.rels.push('원수');
  if (cold.length) i.say(P, `${J(names(P, cold), '은는')} 더는 내 눈을 보지 않았다. 욕하지도 감싸지도 않았다.`, 'muted');
  if (trust.length) { const t0 = trust[0]; i.say(P, `${J(names(P, trust), '은는')} 끝내 나를 믿어 주었다. ${pk(P, [`밤늦게 ${t0.name}의 전갈이 왔다. "나는 네가 어떤 사람인지 안다."`, `${J(t0.name, '이가')} 사람을 시켜 노자와 옷 한 벌을 보내왔다. 쪽지는 없었다.`, `${J(t0.name, '이가')} 몰래 찾아와 한참 앉아 있다 갔다. "몸조심해라." 그 말뿐이었다.`])}`, 'bond'); if (trust.length >= 3) i.gainTrait(P, '사람을 얻은 자', '모든 것을 잃었을 때 믿어 준 사람이 셋 넘게 있었다.'); }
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
      i.say(P, `${J(label(P, n), '이가')} 내 거처를 ${P.flags.gongjeok ? '무림맹' : P.flags.apostate ? '옛 사문' : '관아'}에 알렸다. 밤중에 문밖이 소란해졌다.`, 'ng'); i.addAch(P, '배신당하다');
      const h = i.makeNpc(P, P.flags.gongjeok ? '무림맹 추살대주' : P.flags.apostate ? '사문의 추격자' : '관군 장수', [0, 1], P.flags.apostate && !P.flags.gongjeok && i.facDef(P.flags.apostate.fid) ? { fac: i.facDef(P.flags.apostate.fid) } : {}); h.men = 3 + Math.floor(P.R() * 8);
      const res = yield* i.fightAsk(P, h, '밀고', { lethal: true, forced: true }); if (!P.alive) return;
      if (res && res.win) i.say(P, `달아나며 ${n.name}의 얼굴을 떠올렸다. 그 이름은 잊지 않을 것이다.`, 'muted');
    } else if (r < 0.7) {
      i.say(P, `${J(label(P, n), '이가')} 강호에 내 험담을 퍼뜨린다고 한다. ${pk(P, ['"그놈은 처음부터 그랬소. 사문 밥을 먹을 때부터."', '"같이 지내 봐서 아오. 뒤에서 칼을 꽂을 사람이오."', '"저 사람 손에 피가 얼마나 묻었는지 아시오?"'])}`, 'ng');
      i.addFame(P, -Math.round(30 + P.R() * 60));
    } else if ((n.realm || 0) >= 1) {
      const wn = n.waitN = (n.waitN || 0) + 1; // 같은 사람이 해마다 같은 말로 길목에 서 있지 않게
      i.say(P, [`고갯마루 주막에서 신들메를 고쳐 매는데 그림자가 발등을 덮었다. ${J(label(P, n), '이가')} 서 있었다. 내가 이 길로 올 것을 알고 먼저 와 있던 사람이었다. "다 맸으면 일어나."`, `나루에 배가 없었다. 건너편에 매인 배에서 ${J(label(P, n), '이가')} 밧줄을 감아쥐고 있었다. 노를 저어 이쪽으로 건너왔다. 도망칠 틈을 주려는 듯 아주 천천히 저었다.`, `비를 피해 들어간 사당에 불이 피워져 있었다. ${J(label(P, n), '이가')} 불 앞에 앉아 있다가 옆자리를 비켜 주었다. 옷이 마를 때까지 둘 다 말이 없었다. 비가 그치자 저쪽이 먼저 칼을 집었다.`, `${J(label(P, n), '이가')} 또 길을 막았다. 전에 내게 맞은 자리를 감싸고 서 있었다. 이번에는 말도 하지 않았다.`][Math.min(wn, 4) - 1], 'ng');
      const res = yield* i.fightAsk(P, n, '등 돌린 사람', { parley: true, lethal: P.R() < 0.5 }); if (!P.alive) return;
      if (res && res.win && n.alive !== false && P.R() < 0.3) { n.cut.m = 'cold'; n.hostile = null; i.say(P, `${J(n.name, '은는')} 땅을 짚고 한참 말이 없었다. "…네가 그때 그 일만 아니었어도." 그 뒤로 나를 쫓지 않았다.`, 'muted'); }
    }
  }
  // 믿어 준 사람: 몰래 돕는다
  const fr = alive.filter(n => n.cut.m === 'trust');
  if (fr.length && P.R() < 0.22) {
    const n = pk(P, fr), r = P.R();
    if (r < 0.35) { const amt = 10 + Math.floor(P.R() * 40); P.wealth += amt; i.say(P, `${J(n.name, '이가')} 인편에 은자 ${i.money(amt)}을 보내왔다. 겉봉에는 아무 이름도 없었다.`, 'bond'); }
    else if (r < 0.6 && (P.hurt || 0) > 0) { i.treatWound(P, 0.3, `${J(n.name, '이가')} 몰래 금창약을 보내왔다. 상처가 한결 나았다.`); }
    else if (r < 0.8) { P.flags.warnedY = P.year; i.say(P, `${J(n.name, '이가')} 전갈을 보냈다. "올해는 ${pk(P, ['동쪽 길을', '나루를', '큰 고을을'])} 피해라. 사람들이 너를 찾고 있다."`, 'bond'); }
    else { n.bond = (n.bond || 0) + 5; i.say(P, `밤늦게 ${J(n.name, '이가')} 찾아왔다. ${LIFE.friendTalk ? LIFE.friendTalk(P, n) || '"몸조심해라."' : '"몸조심해라."'} 새벽이 오기 전에 돌아갔다.`, 'bond'); }
  }
  // 차갑게 돌아선 사람: 드물게 다시 마주친다
  const cl = alive.filter(n => n.cut.m === 'cold' && P.year - n.cut.y >= 2);
  if (cl.length && P.R() < 0.08) {
    const n = pk(P, cl);
    yield* LIFE.BE.act(P, 'old_face', '옛사람', n, { label: { n: label(P, n) }, go: { thaw: function* () { n.cut.m = 'trust'; n.bond = (n.bond || 0) + 20; }, cold: function* () { n.bond = (n.bond || 0) - 10; } } });
  }
}
// 무림공적: 추살령, 현상금 사냥꾼, 끊긴 생업
function* outlawYear(P) {
  const i = I(), J = i.J, yrs = P.year - P.flags.gongjeok;
  if (P.age < 16) return;
  // 현경 이상을 쫓을 추살대는 없다. 방은 붙어 있어도 찾아오는 이가 없다(2026-12-03 QA: 생사경이 추살령을 피해 변방으로 달아났다)
  if (P.realm >= 7) { if (P.R() < 0.15) i.say(P, `${i.atText(P)}에도 무림맹의 방은 붙어 있다. 그러나 방을 들고 나를 찾아오는 이는 이제 없다.`, 'muted'); return; }
  if (P.flags.warnedY === P.year) { if (P.R() < 0.5) i.say(P, '전갈 덕에 추격대가 지나가는 길을 피했다.', 'muted'); return; }
  if (!(P.flags.chuY > P.year - 2) && P.R() < 0.35) {
    const cn = P.flags.chuN = (P.flags.chuN || 0) + 1; P.flags.chuY = P.year; // 같은 방을 해마다 다시 읽게 하지 않는다: 두 해 쉬고, 두 번째부터는 다른 말로
    // 귀띔(T15): 숨는 판정은 해가 갈수록 어렵고(50+3×햇수), 맞서면 오는 추살대도 해마다 커진다(아래 셈)
    const eo = (o, old) => (i.engOpt ? i.engOpt(P, '', o, old)[1] : old), dc = 50 + yrs * 3, bounty = LIFE.PR ? i.money(LIFE.PR.bountyOf(P)) : '';
    // 장면은 data/act_circle.js의 run_order
    yield* LIFE.ACT.run(P, { id: 'run_order', n: '추살령이 닿은 고을', arg: { first: cn === 1, dc, label: { at: i.atText(P),
      more: yrs >= 3 ? `공적이 된 지 여러 해였다. ${bounty ? `방에 적힌 현상금은 이제 ${J(bounty, '이다')}.` : '방에 적힌 현상금은 해마다 올랐다.'}` : '',
      ha: eo({ st: '지략', dc, lose: '숨은 곳이 들켜 추살대와 칼을 섞게 될', note: '한 해 동안 일도 수련도 숨죽여야 한다' }, '지략. 한 해 동안 일도 수련도 숨죽여야 한다'),
      hb: eo({ note: '정파의 손이 덜 닿는 곳으로 간다. 대신 아는 얼굴도 없다' }, '정파의 손이 덜 닿는 곳으로'),
      hc: eo({ note: '추살대와 싸운다. 이기면 악명이 오른다', worst: '목숨을 잃을' }, '추살대와 싸운다. 악명이 오른다') }, go: {
      hid: function* () { P.wealth = Math.round(P.wealth * 0.8); },
      found: function* () { const h = i.makeNpc(P, '무림맹 추살대주', [0, 1], {}); h.t = '정'; h.men = 4 + yrs * 2; yield* i.fightAsk(P, h, '추살대', { lethal: true, forced: true }); },
      far: function* () { const far = i.nearPlace(P, 260); if (far) i.moveTo(P, far); P.wealth = Math.round(P.wealth * 0.7); },
      face: function* () {
        const h = i.makeNpc(P, yrs >= 4 ? '무림맹 집법장로' : '무림맹 추살대주', [0, 2], {}); /* 오래 숨을수록 맹이 더 윗사람을 보낸다 */ h.t = '정'; h.men = 6 + yrs * 3;
        const r = yield* i.fightAsk(P, h, '추살대', { lethal: true, forced: true }), w = P.alive && !!(r && r.win); if (w) i.addFame(P, 200, 'infamy'); return w;
      } } } }, P.month);
    return;
  }
  if (P.R() < 0.25) {
    const amt = LIFE.PR ? LIFE.PR.bountyOf(P) : 0, h = i.makeNpc(P, '현상금 사냥꾼', [0, 1], { band: LIFE.PR ? LIFE.PR.hunterBand(amt) : [Math.max(1, P.realm - 1), Math.min(7, P.realm + (yrs >= 3 ? 1 : 0))] }); // 2026-12-09 QA: 사냥꾼은 내 경지가 아니라 내 목값을 보고 온다
    if (h.realm <= P.realm - 3) { i.say(P, `현상금 ${i.money(amt)}에 눈이 먼 사냥꾼 몇이 따라붙었다가 내 기척을 읽고 물러갔다.`, 'muted'); return; }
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
  // 방에 적힌 죄목: 관아에 걸린 실제 일을 읽는다. 관원을 치거나 옥을 깬 죄는 포졸 손에서 풀 수 없다(원장 L-I072)
  const cr = (P.crimes || []).filter(x => x.y >= P.year - 6).slice(-1)[0], heavy = !!(cr && /탈옥|옥을|관원|포졸|관군|포두|지현|관아를|사면/.test(cr.n)) || !!P.flags.jailBreak;
  if (cr) i.say(P, `방에 적힌 죄목은 「${cr.n}」 때의 일이었다.${heavy ? ' 관아를 건드린 죄라 포졸 선에서 덮을 수 있는 일이 아니었다.' : ''}`, 'muted', P.month);
  // 장면은 data/act_circle.js의 run_wanted
  yield* LIFE.ACT.run(P, { id: 'run_wanted', n: '수배', arg: { can: P.wealth >= bribe && !heavy, term: 1 + Math.floor(P.R() * 2), label: { at: i.atText(P), fare: i.money(bribe) }, go: {
    bribe: function* () { P.wealth -= bribe; },
    leave: function* () { const far = i.nearPlace(P, 200); if (far) i.moveTo(P, far); },
    fight: function* () {
      const g = i.makeNpc(P, '관군 장수', [0, 1], {}); g.men = 8 + Math.floor(P.R() * 12); const r = yield* i.fightAsk(P, g, '관군', { lethal: true, forced: true }); if (!P.alive) return false;
      P.wanted = Math.max(P.wanted || 0, P.year + 3); if (r && r.win) { i.addFame(P, 80, 'infamy'); return true; } return false;
    } } } }, P.month);
}

// ---------- 나보다 약한 스승·사형이 나를 지적할 때 ----------
// 고개를 숙이고 듣거나, 비무로 보여 주거나(이기면 다시는 지적하지 않는다), 역으로 한 수 일러 준다.
// 다정한 사람은 기뻐하고, 도도한 사람은 이겨도 앙금이 남는다. 지면 내가 아직 모자랐던 것이다
const WEAKER = (P, n) => (n.realm || 0) < P.realm || ((n.realm || 0) === P.realm && (n.stage || 0) < (P.stage || 0));
TI.seniorAsk = function* (P, n, who) {
  const i = I(), J = i.J, m = n.tk || (n.tk = { c: {}, top: null }), tone = LIFE.talkTone ? LIFE.talkTone(n) : 'plain';
  if (m.yielded) return false;
  // 같은 사람이 해마다 같은 지적을 되풀이하지 않게: 세 해에 한 번
  if (m.askY > P.year - 3) return false; m.askY = P.year;
  const T = ['손목이 뜬다', '왼발이 반 박자 늦다', '허리가 높다', '초식 중간에 숨이 끊긴다', '눈이 칼끝만 쫓는다'][Math.floor(P.R() * 5)];
  const knows = (n.realm || 0) >= P.realm - 1 && who === '스승', title = who === '스승' ? '스승의 지적' : '손윗사람의 지적';
  // 장면은 data/act_bond.js의 bd_senior. 이기고 진 값과 앙금은 여기서 매긴다
  yield* LIFE.BE.act(P, 'bd_senior', title, n, { who, knows, tone, fault: T,
    fight: function* () {
      const r = yield* i.fightAsk(P, n, who === '스승' ? '스승과의 비무' : '사형과의 비무', { spar: true, noAfter: true }); /* 싸움 뒤 한마디와 이 사건의 끝맺음이 둘 다 붙지 않게(2026-12-15 정독) */
      if (!P.alive) return false;
      if (!(r && r.win)) { n.bond = (n.bond || 0) + 2; return false; }
      m.yielded = 'won';
      if (tone === 'proud') { n.jealous = P.year; n.bond = (n.bond || 0) - 12; } else n.bond = (n.bond || 0) + 6;
      if (who === '스승') i.gainTrait(P, '스승을 넘어선 제자', '비무로 스승을 넘었다.'); else i.addFame(P, 20);
      return true;
    },
    taught: ok => {
      if (ok && tone !== 'proud') { m.yielded = 'taught'; n.bond = (n.bond || 0) + 10; n.stage = Math.min(2, (n.stage || 0) + 1); }
      else if (ok) { m.yielded = 'taught'; n.jealous = P.year; n.bond = (n.bond || 0) - 8; }
      else n.bond = (n.bond || 0) - 5;
    } });
  return true;
};
function* seniorYear(P) {
  if (!P.member || P.age < 15 || P.R() >= 0.25) return;
  const l = P.bonds.filter(n => n.alive !== false && !n.cut && n.fid === P.member.fid && (n.rels || []).some(r => ['사형', '사저'].includes(r)) && WEAKER(P, n) && !(n.tk && n.tk.yielded));
  if (!l.length) return;
  const n = pk(P, l); yield* TI.seniorAsk(P, n, (n.rels || []).includes('사저') ? '사저' : '사형');
}
TI.weaker = WEAKER;

// ---------- 인연 정보를 산문으로 ----------
// 목록은 이름·나이·하는 일·사는 곳·아는 정도만. 나머지는 아는 만큼 문장으로 풀어 쓴다
const kk = (P, n) => LIFE.knowOf(P, n);
LIFE.npcProse = function (P, n) {
  const i = I(), J = i.J, rows = LIFE.npcInfo(P, n), g = k => (rows.find(r => r[0] === k) || [])[1];
  const known = v => v && v !== UNK;
  const list = [['나이', g('나이')], ['하는 일', g('하는 일')], ['사는 곳', g('사는 곳')], ['병기술', g('병기술')], ['처음 만남', g('처음 만남')], ['제자의 길', g('제자의 길')]].filter(r => known(r[1]));
  const nm = n.name, out = [];
  if (known(g('출신'))) out.push(`${J(nm, '은는')} ${g('출신')} 출신이다.`);
  if (known(g('성정'))) out.push(`${J(nm, '은는')} ${g('성정').replace(/\.?$/, '.')} ${known(g('좋아하는 것')) ? `${J(g('좋아하는 것'), '을를')} 좋아한다` : '무엇을 좋아하는지는 아직 모른다'}${known(g('싫어하는 것')) ? `. ${J(g('싫어하는 것'), '이라')}면 질색한다` : ''}.`);
  if (known(g('무재'))) out.push(`무공으로 보면 ${g('무재').replace(/다\. /, '다. ')}${/\.$/.test(g('무재')) ? '' : '.'}`);
  if (known(g('경지'))) out.push(/다$/.test(g('경지')) ? `${g('경지')}.` : /사람$/.test(g('경지')) ? `겉으로 보기에는 ${g('경지')}이다.` : `경지는 ${J(g('경지'), '으로')} 보인다.`);
  if (known(g('사연'))) out.push(g('사연'));
  if (g('숨은 사정')) out.push(`남모르는 사정이 있다. ${g('숨은 사정')}`);
  if (g('속내')) out.push(`속으로는 ${g('속내')}`.replace(/\.?$/, '.'));
  if (known(g('나를 대하는 마음'))) out.push(`${g('나를 대하는 마음')}.`);
  { const m = n.tk; if (m) { const t = [];
    if (m.wins && m.wins[0] + m.wins[1]) t.push(`칼을 맞댄 것이 ${LIFE.timesWord(m.wins[0] + m.wins[1])}, 그 가운데 ${m.wins[0] ? `내가 ${LIFE.timesWord(m.wins[0])} 이겼다` : '내가 이긴 적은 없다'}`);
    if (m.yielded === 'won') t.push('비무로 내 실력을 보인 뒤로는 나를 지적하지 않는다');
    else if (m.yielded === 'taught') t.push('내가 한 수 일러 준 뒤로 나를 대하는 눈이 달라졌다');
    else if (m.top) t.push(`요즘은 내 ${m.top.k}을 짚어 준다${m.top.n >= 2 ? `. 벌써 ${LIFE.nativeN(m.top.n)} 번째다` : ''}`.replace(/(손목|발|숨|눈|허리|마음|수)을/, (a, w) => J(w, '을를')));
    if (m.fixed) t.push(`지금까지 고쳐 준 버릇이 ${LIFE.nativeN(m.fixed)} 가지다`);
    if (m.c && m.c.friend >= 2) t.push(`함께 기울인 술자리가 ${LIFE.timesWord(m.c.friend)}이다`);
    if (t.length) out.push(t.join('. ') + '.'); } }
  { const lg = (n.log || []).slice(-3).map(x => { const mm = String(x).match(/^(\d+)세 · (.+)$/); if (!mm) return null; const [ev, res] = mm[2].split(' — '); return `${LIFE.ageWord(+mm[1])} 때의 「${ev}」${res ? `(${res})` : ''}`; }).filter(Boolean); if (kk(P, n) >= 2 && lg.length) out.push(`함께 겪은 일로는 ${lg.join(', ')}이 있다.`); }
  if (LIFE.BE && LIFE.BE.prose) { const x = LIFE.BE.prose(P, n); if (x) out.push(x); }
  const unknown = ['출신', '성정', '좋아하는 것', '무재'].filter(k => !known(g(k))).length;
  if (unknown >= 3) out.push('그 밖의 것은 아직 잘 모른다. 더 가까워지거나 함께 지내다 보면 보일 것이다.');
  else if (unknown) out.push('아직 모르는 것도 있다.');
  return { list, prose: out.join(' ').replace(/\.\./g, '.') };
};

// ---------- 싸움의 까닭(H6) ----------
// 원한·의절·정사의 적·추살령처럼 이 사람과 싸우는 까닭이 따로 있으면 싸움 앞에 한 줄로 세운다. 한 사람에게 한 해 한 번
TI.why = function (P, n, opts) {
  if (!n || !n.name || (opts && (opts.spar || opts.quiet))) return null;
  const m = n.tk || (n.tk = { c: {}, top: null }); if (m.whyY === P.year) return null;
  const i = I(), J = i.J; let t = null;
  if (opts && opts.why) { const ws = P._whySaid || (P._whySaid = {}); if (ws[opts.why] > P.year - 5) return null; ws[opts.why] = P.year; t = `싸울 까닭은 ${J(opts.why, '이다')}.`; } /* 같은 까닭(「강자존」)을 싸울 때마다 되뇌지 않는다(2026-12-16 정독: 한 생에 열 번) */ // 받침 따라 '이다/다'(2026-12-09 QA: '마을 아이이다')
  else if (n.rels && n.rels.includes('원수') && n.feud && n.feud.y != null) t = P.year > n.feud.y + 1 ? `${J(n.name, '과와')}는 ${P.year - n.feud.y}년 만에 다시 칼을 사이에 두고 섰다. 그해에 못다 한 셈이 남아 있었다.` : `${J(n.name, '과와')}는 갈라선 지 얼마 되지 않았다. 그날의 분이 아직 식지 않은 얼굴이었다.`;
  else if (n.cut && n.cut.m === 'hostile') t = `${J(n.name, '과와')}는 ${({ expel: '내가 파문당한', apostate: '내가 옛 사문을 버린', turncoat: '내가 등을 돌린', outlaw: '내가 공적이 된' })[n.cut.k] || '그'} 일 뒤로 ${(n.cut.met = (n.cut.met || 0) + 1) > 1 ? '또 마주쳤다. 이번에도 눈에 옛정은 없었다. "아직도 낯을 들고 다니는군."' : `처음 마주쳤다. ${P.year - n.cut.y > 1 ? `${P.year - n.cut.y}년 만에 ` : ''}마주한 눈에 옛정은 없었다. "이제 와서 무슨 낯으로."`}` /* 「처음 마주쳤다」는 한 번만(2026-12-20 출신별 정독: 같은 사람과 열 번 넘게 처음) */;
  else if (n.rels && n.rels.includes('원수')) t = `${J(n.name, '은는')} ${['내 원수다. 마주친 이상 그냥 지나칠 수 없다.', '내 원수다. 피할 길이 없다면 끝을 볼 뿐이다.', '오랜 원수다. 눈이 마주친 순간 둘 다 칼자루를 쥐었다.'][Math.floor(P.R() * 3)]}`;
  else if (P.flags.gongjeok && LIFE.talkSideN && LIFE.talkSideN(n) === '정') t = ['내 목에 걸린 추살령 때문이다. 정파의 칼은 공적을 보면 묻지 않는다.', '무림공적에게 까닭은 따로 없다. 내 목에 현상금이 걸려 있다.', '추살령이 붙은 몸이다. 저쪽은 나를 베는 것을 협의라 부른다.'][Math.floor(P.R() * 3)];
  else if (LIFE.talkEnemy && LIFE.talkEnemy(P, n)) t = LIFE.talkSideN(n) === '마' ? '정사가 다르다. 마도의 무리와는 말보다 칼이 먼저다.' : '정사가 다르다. 저쪽은 나를 마도의 무리로 본다.';
  if (t) m.whyY = P.year;
  return t;
};

// ---------- 인연이 여는 선택지 ----------
// 사건의 상대가 이미 아는 사람이면, 그 사이에 맞는 길이 하나 더 열린다(옛정으로 칼을 거두게 하기, 원한부터 따지기, 속을 털어놓기)
const CH = (t, c, dc, ok, bad, r) => ({ t, c, dc, ok, bad, crit: [], fum: [], r, bondCh: 1 });
const SPARE = { warm: ['"…너라서 물러선다. 다음엔 없다."', '"그래, 네 얼굴을 봐서다."'], cold: ['"이번 한 번이다."', '"정은 여기까지다."'], proud: ['"흥, 오늘은 내가 접어 주마."', '"네 체면을 세워 주는 거다."'], shy: ['"…알았어. 그만할게."', '"네가 그렇게 말하면…"'], tease: ['"에이, 김샜다. 술이나 사."', '"너 때문에 일 망쳤다."'], plain: ['"알았다. 물러서마."', '"그래, 오늘은 그냥 가자."'] };
const NOSPARE = { warm: '"미안하다. 이건 정으로 될 일이 아니다."', cold: '"정은 정이고 일은 일이다."', proud: '"옛정 따위로 내 길을 막지 마라."', shy: '"…미안. 나도 어쩔 수 없어."', tease: '"이럴 때만 친한 척이냐?"', plain: '"그건 그거고, 이건 이거다."' };
const HEART = { warm: '"혼자 끙끙대지 말고 진작 말하지."', cold: '"…말해 봐라. 듣고는 있다."', proud: '"내가 있는데 뭘 걱정해."', shy: '"나, 나도 같이 생각해 볼게."', tease: '"얼굴에 다 쓰여 있어. 털어놔."', plain: '"그래, 같이 생각해 보자."' };
TI.bondChoices = function (P, t, chs, n) {
  if (!n || !n.name || !P.bonds.includes(n) || !(n.rels || []).length || P.age < 10 || n.alive === false) return [];
  if (chs.some(c => c.bondCh)) return [];
  const i = I(), J = i.J, tone = LIFE.talkTone ? LIFE.talkTone(n) : 'plain', rels = n.rels, b = n.bond || 0;
  const foe = rels.includes('원수') || (n.cut && n.cut.m === 'hostile'), fightIn = chs.some(c => c.c === '싸움');
  const pk = a => a[Math.floor(P.R() * a.length)];
  if (fightIn && !foe && b >= 30) {
    const why = rels.includes('벗') ? '벗' : rels.find(r => ['사형', '사제', '사저', '사매', '스승', '옛 동문', '동문'].includes(r)) ? '같은 문하' : rels.includes('은혜 입은 이') ? '은혜' : '옛정';
    return [CH(`${J(why, '을를')} 들어 칼을 거두자 한다`, '언변', Math.max(25, 60 - Math.round(b / 3)), ['bond+5'], ['bond-8'], { ok: `"${why === '벗' ? '우리가 칼을 맞댈 사이냐' : why === '같은 문하' ? '한 스승 밑에서 밥 먹은 사이다' : why === '은혜' ? '그날 일을 잊었느냐' : '우리 사이에 이럴 것까지 있나'}." ${J(n.name, '이가')} 한참 나를 보다 칼끝을 내렸다. ${pk(SPARE[tone] || SPARE.plain)}`, bad: `옛정을 꺼냈지만 ${J(n.name, '은는')} 고개를 저었다. ${NOSPARE[tone] || NOSPARE.plain} 사이가 한층 서먹해졌다.` })];
  }
  if (foe && !fightIn && P.realm >= 1 && P.age >= 15) {
    const why = n.feud && n.feud.y != null ? (P.year > n.feud.y + 1 ? `${LIFE.nativeN ? LIFE.nativeN(P.year - n.feud.y) : '몇'} 해 전의 일` : '지난번 일') : n.cut ? '등을 돌린 일' : '지난 원한';
    return [CH(`${why}부터 따진다`, '싸움', 0, ['fame+10', 'merit+3', 'chance:50:trait:원한을 잊지 않는 자'], ['hurt:경상', 'fame-5'], { ok: `"${why}, 잊은 줄 알았나." ${J(n.name, '이가')} 낯빛이 굳었다. 몇 합 만에 그가 물러섰다. 셈은 아직 다 끝나지 않았다.`, bad: `${J(why, '을를')} 따지며 덤볐지만 ${J(n.name, '이가')} 먼저 칼을 들었다. 원한만 하나 더 늘었다.` })];
  }
  if (!fightIn && !foe && b >= 45 && rels.some(r => ['벗', '연인', '배우자', '의형제', '의자매', '사형', '사저', '사매', '사제'].includes(r)) && !rels.includes('맞수') && P.R() < 0.6) {
    return [CH(`${J(n.name, '과와')} 속을 터놓고 이야기한다`, '성품', 40, ['bond+8', 'grow:정신력'], ['bond+3'], { ok: `${J(n.name, '과와')} 머리를 맞댔다. ${HEART[tone] || HEART.plain} 혼자일 때 안 보이던 것이 보였다.`, bad: `${n.name}에게 속을 털어놓았다. 뾰족한 수는 없었지만, 들어 준 것만으로 마음이 가벼웠다.` })];
  }
  return [];
};

// ---------- 떠난 세력의 눈(설계 8.2 수배 단계) ----------
// 엄한 세력(교·수채·녹림·살문)은 등진 사람을 끝까지 쫓는다. 해가 지나면 한 단계씩 식는다. 속죄금이나 맞서 이기는 것으로 끊을 수 있다
const HUNTER = { 교: '배교자를 쫓는 추격대', 수채: '수채가 보낸 칼잡이', 녹림: '산채가 보낸 칼잡이', 암: '살막의 자객', 방회: '방이 보낸 칼잡이', 연합: '연합이 보낸 칼잡이', 세가: '가문이 보낸 무사', 관: '포쾌', 문파: '사문의 추격자', 표국: '표국의 표사', 방: '방의 추적자' };
function* heatYear(P) {
  const V = LIFE.V3; if (!V) return;
  V.watchMember(P);
  const H = P.flags.heat; if (!H) return;
  const i = I(), J = i.J;
  for (const fid of Object.keys(H)) {
    const h = H[fid], f = i.facDef(fid);
    if (!f || (i.factionAlive && !i.factionAlive(P, f.id)) || (P.member && P.member.fid === f.id)) { delete H[fid]; continue; }
    const kind = V.kindOf(f), st = V.STRICT[kind] ?? 1;
    // 식는다
    if (h.lv < 4 && P.year - h.y >= 3 + st * 2) {
      h.lv--; h.y = P.year;
      if (!h.lv) { delete H[fid]; i.say(P, `${J(f.n, '이가')} 더는 나를 찾지 않는다는 말을 들었다. 등 뒤가 처음으로 가벼웠다.`, 'muted'); continue; }
      i.say(P, `${f.n}에서 나를 찾는 눈이 조금 느슨해졌다. 아직 ${V.HEAT_WORD[h.lv]}은 남아 있다.`, 'muted'); continue;
    }
    if (h.lv < 2 || P.age < 15 || P.jail || P.captivity) continue;
    const home = P.world && P.world.F && P.world.F[f.id], near = !!home && (home.home === P.place || (home.places || []).includes(P.place));
    if (P.R() >= [0, 0, 0.12, 0.28, 0.28][h.lv] * (near ? 1.6 : 1)) continue;
    yield* huntScene(P, f, h, kind); return; // 한 해에 추격은 한 번
  }
}
function* huntScene(P, f, h, kind) {
  { const m = LIFE.masterHunter && LIFE.masterHunter(P, f); if (m) { (P.flags.masterHunted = P.flags.masterHunted || {})[f.id] = P.year; yield* LIFE.ACT.run(P, { id: 'px_master_hunt', n: '옛 스승', arg: { m, f } }, P.month); return; } } // 등진 뒤 처음 쫓아오는 사람은 옛 스승이다(원장 L-A326)
  const i = I(), J = i.J, cost = Math.round(40 * h.lv * (1 + (f.prestige || 1)));
  const role = HUNTER[kind] || `${f.n}이 보낸 사람`;
  const n = i.makeNpc(P, `${f.n}의 ${role.replace(/^[^ ]+(가|이) 보낸 /, '')}`, [0, 1], { fac: f }); n.org = f.n; n.fid = f.id; n.hostile = P.year;
  h.n = (h.n || 0) + 1; /* 같은 추격 글이 네 번, 이겨도 끝이 없었다(2026-12-16 정독) */
  // 장면은 data/act_circle.js의 run_hunt. 세 번 이기면 쫓기를 그친다
  const a = { lethal: h.lv >= 3, dc: 50 + (h.lv - 2) * 10, can: h.lv < 4 && P.wealth >= cost, after: 'one', label: { org: f.n, fare: i.money(cost) }, go: {
    fight: function* () {
      const res = yield* i.fightAsk(P, n, `${f.n}의 추격`, { lethal: h.lv >= 3, forced: true, noAfter: true }); if (!P.alive || !(res && res.win)) return false;
      a.dead = n.alive === false; h.y = P.year; h.win = (h.win || 0) + 1;
      if (h.win >= 3) { delete P.flags.heat[f.id]; a.after = 'end'; } else { h.lv = Math.max(1, h.lv - 1); a.after = h.win === 1 ? 'one' : 'two'; }
      return true;
    },
    pay: function* () { P.wealth -= cost; h.lv--; h.y = P.year; if (!h.lv) delete P.flags.heat[f.id]; },
  } };
  yield* LIFE.BE.act(P, 'run_hunt', '나를 쫓는 사람', n, a);
}
TI.heatYear = heatYear;
// 등진 사문에서 처음 쫓아올 사람: 내 이름을 지운 옛 스승이 살아 있고, 그 사문의 무공이 아직 내 몸에 있으면 스승이 직접 온다
LIFE.masterHunter = function (P, f) {
  if (!f || (P.flags.masterHunted && P.flags.masterHunted[f.id]) || !LIFE.ACT || !LIFE.ACT.def('px_master_hunt') || P.age < 15) return null;
  if (!(P.arts || []).some(x => x.def && x.def.f === f.id)) return null;
  return (P.bonds || []).find(b => b.alive !== false && (b.rels || []).includes('옛 스승') && (b.fid === f.id || b.org === f.n)) || null;
};
// 나를 놓아 보낸 옛 스승의 뒷소식(data/act_after.js px_master_hunt)
function masterNews(P) {
  const x = P.flags.masterNews; if (!x || P.year < x.y) return;
  delete P.flags.masterNews;
  const i = I(), m = (P.bonds || []).find(b => b.id === x.id), f = i.facDef(x.fid); if (!m || !f || m.alive === false) return;
  const J = i.J; i.say(P, `${J(m.name, '이가')} 나를 놓친 일로 ${f.n}에서 벌을 받았다는 말이 들렸다. 맡던 자리를 내놓고 뒷산 석굴에서 면벽에 들었다고 한다. ${x.k === 'lie' ? '그날 객잔 마당에서 한 말을 그대로 지킨 것이다.' : '그날 졌다는 말은 끝내 하지 않았다고 한다.'}`, 'bond', P.month);
}
function inkYear(P) {
  const x = P.flags.inkTithe; if (!x || P.year <= x.y) return;
  const i = I(), f = i.facDef(x.fid); if (!f || !i.factionAlive(P, f.id)) { delete P.flags.inkTithe; return; }
  const c = Math.max(1, Math.round((P.wealth || 0) * 0.1)); x.y = P.year;
  if ((P.wealth || 0) >= c) { P.wealth -= c; i.say(P, `올해도 ${f.n}에서 사람이 와서 몫을 받아 갔다. ${i.money(c)}이었다.`, 'muted', P.month); }
  else { delete P.flags.inkTithe; P.flags.heat = P.flags.heat || {}; P.flags.heat[f.id] = { lv: 2, y: P.year, how: 'ink' }; i.say(P, `${f.n}에 낼 몫을 마련하지 못했다. 몫을 받으러 온 사람이 빈손으로 돌아가며 어깨의 물결을 손가락으로 툭 쳤다.`, 'ng', P.month); }
}
// 방에 귀를 판 일은 언젠가 드러난다
function inkSpyYear(P) {
  const x = P.flags.inkSpy; if (!x || P.year <= x.y || !P.member || P.R() >= 0.12) return;
  const i = I(), f = i.facDef(x.fid), mine = i.facDef(P.member.fid); delete P.flags.inkSpy; if (!f || !mine) return;
  P.merit = (P.merit || 0) - 12; i.repAdd(P, mine.id, -20);
  i.say(P, `${mine.n}의 일이 ${f.n}으로 새어 나간 것이 드러났다. 흘린 사람이 나라는 것까지 밝혀졌다. 어른들 앞에 불려 가 어깨의 물결을 내보여야 했다. 그날부터 ${mine.n}에서는 아무도 내 앞에서 사문의 일을 말하지 않았다.`, 'ng', P.month);
}
function* inkOath(P) {
  if (P.flags.inkWave === true) P.flags.inkWave = { fid: 'heishui' }; // 어릴 적 흑수방에서 새긴 물결(data/evl/road.js hk_sa_tattoo)
  const ink = P.flags.inkWave; if (!ink || ink.done || !P.member || P.member.fid === ink.fid || P.age < 16) return;
  if (!ink.join || ink.join.fid !== P.member.fid) { ink.join = { fid: P.member.fid, y: P.year }; return; }
  if (P.year - ink.join.y < 1 || !LIFE.ACT || !LIFE.ACT.def('px_ink_oath')) return;
  const i = I(), f = i.facDef(ink.fid), mine = i.facDef(P.member.fid); if (!f || !mine || !i.factionAlive(P, f.id)) { ink.done = 1; return; }
  ink.done = 1;
  const hm = (P.bonds || []).find(b => b.id === ink.hm && b.alive !== false) || i.makeNpc(P, `${f.n}의 형님`, [0, 1], { fac: f, sex: 'm' }); hm.org = f.n; hm.fid = f.id;
  yield* LIFE.ACT.run(P, { id: 'px_ink_oath', n: '먹물 맹세', arg: { hm, f, mine } }, P.month);
}
TI.year = function* (P) {
  knowYear(P); masterNews(P); inkYear(P); inkSpyYear(P);
  yield* inkOath(P); if (!P.alive) return;
  { const GL = (typeof window !== 'undefined' ? window : globalThis).ACT_LINES; if (GL) { yield* GL.year(P); if (!P.alive) return; } } // 출신·소속에서 자라는 여러 해의 줄기(data/act_lines.js)
  yield* cutYear(P); if (!P.alive) return;
  yield* heatYear(P); if (!P.alive) return;
  yield* seniorYear(P); if (!P.alive) return;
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
