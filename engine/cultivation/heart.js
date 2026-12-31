// 인연의 속내(2026-12-02). 사람마다 겉과 다른 속이 있고, 그 속은 몇 해에 걸쳐 드러나고 바뀐다.
// - 부모: 노름에 빠진 부모(빚 끝에 아이를 판다), 한 자식만 감싸는 부모, 술에 취하면 손이 올라가는 부모
// - 스승: 제자가 크는 것을 시기하는 스승
// - 같은 소속의 고참: 신고식과 텃세
// - 어른의 색(여색·남색): 아랫사람을 탐하는 윗사람, 기루에 빠져 무너지는 벗
// 한 사람의 이야기는 단계(st)로 나뉘어 해를 걸러 이어지고, 끝에는 관계가 바뀐 채로 남는다(벗·의형제·원수·은인, 떡밥).
// 얼마나 알아채는지는 눈치(D.sharp)와 살아온 경험(H.worldly)에 달렸다. 모르면 모르는 채로 겪는다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const H = LIFE.H = {};
const R12 = P => 1 + Math.floor(P.R() * 12);

// ---------- 경험과 눈 ----------
// 살아온 경험: 나이, 아는 사람, 떠돈 해, 겪은 큰일. 싸움 경험만이 아니다
H.worldly = function (P) {
  const c = P.cnt || {}, deeds = Object.values(P.deeds || {}).reduce((a, b) => a + (+b || 0), 0);
  const v = Math.max(0, Math.min(28, (P.age - 12) * 0.8)) + Math.min(14, (P.bonds || []).length * 0.5) + Math.min(12, (c.유람 || 0) * 1.5) + Math.min(10, deeds * 0.5) + (P.realm || 0) * 2 + (P.captivity || (P.flags && P.flags.wasSold) ? 6 : 0);
  return Math.round(v);
};
// 사람을 읽는 눈: 눈치 + 경험. 상대가 속을 감추는 솜씨(guile)만큼 깎인다
H.eye = P => (LIFE.D && LIFE.D.sharp ? LIFE.D.sharp(P) : 100);
H.read = function (P, n) {
  const e = H.eye(P) - ((n.sok && n.sok.guile) || 0);
  const lv = e >= 105 ? 2 : e >= 80 ? 1 : 0;
  if (n.sok && lv > (n.sok.seen || 0)) n.sok.seen = lv;
  return lv;
};
// 속내를 어디까지 알았는지(인물 정보 칸)
const SEEN_TXT = {
  노름: ['', '밤마다 어딘가를 다녀온다. 무언가 숨기고 있다.', '노름판에 빠져 있다. 빚이 집을 갉아먹는다.'],
  편애: ['', '자식들을 똑같이 대하지는 않는 것 같다.', '한 자식만 감싼다. 나는 늘 뒷전이다.'],
  주벽: ['', '술이 들어가면 사람이 달라진다.', '취하면 손이 먼저 올라간다. 깨면 아무 일 없었던 듯 군다.'],
  시기: ['', '내가 칭찬받을 때 얼굴이 굳는다.', '제자가 자기를 넘어설까 두려워한다.'],
  텃세: ['', '새로 온 사람을 곱게 보지 않는다.', '자기가 겪은 신고식을 아랫사람에게 그대로 되갚는다.'],
  색탐: ['', '눈길이 오래 머무는 사람이다.', '색에 눈이 멀어 아랫사람을 탐한다. 전에도 그런 일이 있었다고 한다.'],
  기루: ['', '요즘 돈 씀씀이가 헤프다.', '기루에 빠져 빚을 지고 있다.'],
};
H.info = function (P, n) {
  const s = n.sok; if (!s || !s.seen) return null;
  const end = s.end ? END_TXT[s.end] : '';
  return (SEEN_TXT[s.k] || [])[s.seen] + (end ? ' ' + end : '');
};
const END_TXT = { quit: '지금은 손을 끊었다.', sold: '나를 팔았다.', forgiven: '용서했다.', cut: '연을 끊었다.', repent: '뉘우쳤다.', exposed: '그 일이 드러나 자리를 잃었다.', friend: '이제는 내 편이다.', foe: '나를 원수로 여긴다.', ruined: '끝내 무너졌다.', saved: '내가 붙잡아 일으켰다.', faded: '세월 속에 흐려졌다.' };

// ---------- 성공의 정도 ----------
// 0 크게 그르침, 1 그르침, 2 겨우 됨, 3 잘됨
function grade(r) { if (!r) return 1; if (r.fum || r.margin <= -15) return 0; if (!r.ok) return 1; return r.margin >= 12 || r.crit ? 3 : 2; }
const keyOf = n => n.rels.includes('아버지') ? '아버지' : n.rels.includes('어머니') ? '어머니' : n.rels.includes('스승') ? '사부' : n.role || n.name;
const other = (P, n) => P.bonds.find(b => b.alive && b !== n && (b.rels.includes('아버지') || b.rels.includes('어머니')));
const sib = P => { const l = P.bonds.filter(b => b.alive && b.rels.includes('형제자매')); return l.length ? l[0] : null; };
const pick = (P, l) => l[Math.floor(P.R() * l.length)];
function ask(P, n, title, text, options, mo) { return { ask: title, text, who: n, month: mo, options }; }
function echo(P, text, opt, mo) { const { say } = I(); say(P, text, 'intro', mo); /* 기록에 남기는 장면 요약이다. 결과 창에서 본문을 한 번 더 읽히지 않게 intro로 둔다(2026-12-04 플레이 QA) */ if (opt) say(P, `▸ ${opt}`, 'pick', mo); }
// 집을 떠난 아이: 부모가 살아 있어도 곁에 없다(사건 문장의 부모 등장을 막는다. life.js parentHere)
function apart(P) { for (const b of P.bonds) if (b.rels.includes('아버지') || b.rels.includes('어머니')) b.apart = true; }
function bump(n, v) { n.bond = (n.bond || 0) + v; }
function relSet(n, add, drop = []) { n.rels = n.rels.filter(r => !drop.includes(r)); if (add && !n.rels.includes(add)) n.rels.push(add); }

// ---------- 속내 정하기 ----------
// 부모·스승은 처음 볼 때가 아니라 해마다 살피며 한 번만 정한다. 대부분은 속내랄 것 없는 보통 사람이다
H.assign = function (P) {
  for (const n of P.bonds) {
    if (!n.alive || n.sokSet) continue;
    const par = n.rels.includes('아버지') || n.rels.includes('어머니'), tea = n.rels.includes('스승');
    if (!par && !tea) continue;
    n.sokSet = true;
    const r = P.R();
    if (par) {
      if (P.age > 12) continue; // 다 큰 뒤에 새로 생기는 부모의 속내는 없다
      const s = sib(P), bio = `${n.temper || ''} ${n.backstory || ''}`;
      // 소개글에 노름·술이 적힌 부모는 그 속내가 될 확률이 높다. 소개글과 어긋나는 쪽에 붙이지 않는다
      const otherBio = P.bonds.filter(b => b !== n && (b.rels.includes('아버지') || b.rels.includes('어머니'))).map(b => `${b.temper || ''} ${b.backstory || ''}`).join(' ');
      if (/노름/.test(bio) && P.R() < 0.45) n.sok = { k: '노름', st: 0, due: P.year + 1 + Math.floor(P.R() * 3), guile: 10, debt: 0 };
      else if (/술/.test(bio) && P.R() < 0.35) n.sok = { k: '주벽', st: 0, due: P.year + 1 + Math.floor(P.R() * 3), guile: 0 };
      else if (/노름|술/.test(otherBio) && !/노름|술/.test(bio)) { if (r < 0.08 && s) n.sok = { k: '편애', st: 0, due: P.year + 1 + Math.floor(P.R() * 2), guile: 0, fav: s.id }; }
      else if (r < 0.06) n.sok = { k: '노름', st: 0, due: P.year + 1 + Math.floor(P.R() * 3), guile: 10, debt: 0 };
      else if (r < 0.12) n.sok = { k: '주벽', st: 0, due: P.year + 1 + Math.floor(P.R() * 3), guile: 0 };
      else if (r < 0.2 && s) n.sok = { k: '편애', st: 0, due: P.year + 1 + Math.floor(P.R() * 2), guile: 0, fav: s.id };
    } else if (tea) {
      if (r < 0.14 && /자존|야심|도도|고집|호승|의심/.test(n.temper || '') && !/다정|의리|인자/.test(n.temper || '')) n.sok = { k: '시기', st: 0, due: null, guile: 15, pride: P.R() };
    }
    // 한 집에 속내 있는 부모는 하나까지
    if (n.sok && par && P.bonds.some(b => b !== n && b.sok && (b.rels.includes('아버지') || b.rels.includes('어머니')))) n.sok = null;
  }
};

// ---------- 해마다: 이어질 이야기 하나를 고른다 ----------
H.plan = function (P, put) {
  H.assign(P);
  H.spawn(P);
  if (P.flags.heartY === P.year) return;
  const due = P.bonds.filter(n => n.alive && n.sok && !n.sok.end && n.sok.due != null && n.sok.due <= P.year && ok(P, n));
  // 끝난 이야기의 뒷날(다시 찾아온 부모 등)
  const late = P.bonds.filter(n => n.alive && n.sok && n.sok.after && n.sok.after <= P.year && okAfter(P, n));
  const l = due.concat(late); if (!l.length) return;
  const n = l[Math.floor(P.R() * l.length)];
  P.heartNow = n.id; P.flags.heartY = P.year; put(R12(P), 'd:heart');
};
function ok(P, n) {
  const s = n.sok;
  if (s.k === '노름' || s.k === '주벽' || s.k === '편애') return s.k === '편애' ? P.age >= 6 && (s.st === 0 ? P.age <= 14 : s.st === 1 ? P.age >= 15 : P.age >= 28) : P.age >= 5 && P.age <= 15 && !P.member && !P.flags.sectAt && (n.home == null || n.home === P.place);
  // 떠도는 해에는 스승 곁에 없다. 돌아온 뒤로 미룬다
  if (s.k === '시기') { const mf = P.member && I().facDef(P.member.fid); if (!P.member && P.flags.expelled) return false; if ((n.fid && (!P.member || P.member.fid !== n.fid)) || (!n.fid && n.org && (!mf || mf.n !== n.org))) return false; /* 파문·이적 뒤에는 옛 사문 스승과의 일이 이어지지 않는다 */ return !!(P.member || n.rels.includes('스승')) && P.plan !== '강호 유람'; }
  // 텃세·신고식은 말단으로 갓 든 사람에게. 늦게 들어 조장 위 자리를 받은 사람, 마흔 넘은 사람, 고참보다 한참 센 사람에게는 하지 못한다(2026-12-24 측정: 쉰 살 상급 무사에게 신고식)
  if (s.k === '텃세') return !!P.member && P.member.fid === s.fid && P.age < 40 && !(LIFE.SEATS && (LIFE.SEATS.postAtLeast(P, 'captain') || LIFE.SEATS.gap(P) === 'over'));
  // 아랫사람을 탐하는 윗사람: 그 사람이 지금도 내 윗사람일 때만. 소속을 떠났거나, 내가 그 자리를 넘어섰거나, 매인 일이 없는 몸이면 일감·문책으로 나를 누를 수 없다(2026-12-22 QA 09a·10c)
  // 소속 없는 윗사람은 내 생업의 윗자리일 때만(서생·무소속에게 행수·나리가 윗사람으로 붙던 것을 막는다(원장 L-A246))
  if (s.k === '색탐') return P.age >= 18 && (n.fid ? !!P.member && P.member.fid === n.fid && !(LIFE.SEATS && LIFE.SEATS.postAtLeast(P, 'officer')) : !!s.car && P.career === s.car && (P.rung || 0) <= (BOSS_OF[s.car] || [0, -1])[1]);
  if (s.k === '기루') return P.age >= 18;
  return true;
}
// 생업마다 나를 부릴 수 있는 윗사람과, 그 윗사람 아래에 있는 단계(이 단계까지만 일감·문책으로 누를 수 있다)
const BOSS_OF = { merchant: ['상단의 행수', 2], cook: ['객잔 주인', 2], doctor: ['약방 주인', 1], smith: ['대장간 주인', 1], craft: ['대목', 1], artist: ['기방 주인', 2], troupe: ['놀이패 두목', 1], military: ['상관', 3], eunuch: ['태감', 2], farm: ['지주', 0], fisher: ['선주', 0] };
function okAfter(P, n) { return P.age >= 20 && !P.captivity && n.alive; }
// 시기는 제자가 따라붙을 때 깨어난다. 텃세는 새 소속에 들 때, 색탐·기루는 어른이 된 뒤에
H.spawn = function (P) {
  const { makeNpc, meet, facDef, fleshOut } = I();
  for (const n of P.bonds) if (n.alive && n.sok && n.sok.k === '시기' && n.sok.due == null && !n.sok.end && n.rels.includes('스승') && P.realm >= 1 && P.year - (n.since ?? P.year) >= 2 && (P.realm >= (n.realm || 0) - 1 || (P.realm >= 2 && P.age <= 24))) n.sok.due = P.year + Math.floor(P.R() * 2);
  // 텃세: 새 소속에 든 첫 해, 셋에 하나
  const m = P.member;
  if (m && m.since >= P.year - 1 && !m.hazed && P.age >= 9) {
    m.hazed = true;
    const f = facDef(m.fid);
    if (f && P.R() < 0.35 && P.realm <= 3 && !(f.lad === 'sect' && P.age < 18)) { /* 산문 안 아이 시절의 텃세는 sectbook 「사형의 텃세」가 맡는다(한 해에 신고식·텃세·사형의 텃세가 겹치던 것, 2026-12-04 플레이 QA) */ // 절정 넘은 이에게 고참이 신고식을 하자고 덤비지 않는다
      const role = { sect: '사형', clan: '방계의 형님', escort: '고참 표사', beggar: '선배 거지', gang: '형님', demon: '고참 교도', league: '고참 무사', guild: '선임' }[f.lad] || '고참';
      const n = makeNpc(P, role, [0, 1], { fac: f, age: P.age + 1 + Math.floor(P.R() * 5) });
      n.org = f.n; n.fid = f.id; fleshOut(P, n); n.age = Math.max(P.age + 2, Math.min(P.age + 8, n.age));
      meet(P, n, '고참');
      n.sok = { k: '텃세', st: 0, due: P.year, guile: 0, fid: f.id, why: pick(P, ['자기도 그렇게 당했다', '윗선 눈 밖에 나 초조하다', '새 사람이 제 자리를 넘볼까 두렵다', '그저 남을 짓밟는 데서 힘을 느낀다']) };
    }
  }
  // 색: 어른이 된 뒤, 한 생에 한두 번
  if (P.age >= 18 && P.age <= 45 && (P.flags.lustN || 0) < 2 && P.year - (P.flags.lustY ?? -99) >= 8 && P.R() < 0.05) {
    P.flags.lustY = P.year; P.flags.lustN = (P.flags.lustN || 0) + 1;
    const friend = P.bonds.find(b => b.alive && !b.sok && !b.v2id && !b.folk && /* 주연과 난 마을 이웃은 이 줄기에 쓰지 않는다 */ b.rels.some(r => ['벗', '의형제'].includes(r)) && (b.age || 30) >= 18);
    if (friend && P.R() < 0.45) { friend.sok = { k: '기루', st: 0, due: P.year, guile: 5, debt: 0, love: (friend.sex || 'm') === 'm' ? (P.R() < 0.8 ? '여색' : '남색') : (P.R() < 0.8 ? '남색' : '여색') }; }
    else {
      const f = P.member ? facDef(P.member.fid) : null, boss = !f && P.career && BOSS_OF[P.career] && (P.rung || 0) <= BOSS_OF[P.career][1] ? BOSS_OF[P.career][0] : null;
      // 매인 데 없는 사람은 생업의 윗사람만 탐할 수 있다. 윗사람이 없는 몸이면 이 줄기는 없다(원장 L-A246)
      if (!f && !boss || P.flags.lustBoss) return; P.flags.lustBoss = 1; // 같은 장면이 사람만 바뀌어 다시 나오지 않게 한 생에 한 번
      const role = f ? pick(P, f.t === '관' ? ['천호', '지휘첨사의 아들', '상관', '진무'] : ['당주', '집사', '총관', '장로의 아들']) : /* 금의위에 장로는 없다(2026-12-15 관 출신 정독) */ boss;
      const sx = P.R() < 0.75 ? (P.sex === 'm' ? 'f' : 'm') : P.sex, n = makeNpc(P, role, [0, 1], { sex: sx }); /* 넷에 하나는 같은 성을 탐한다. 성별을 먼저 정해야 「장로의 아들」인 여인이 생기지 않는다 */ fleshOut(P, n); n.age = Math.max(n.age, P.age + 8); if (f) { n.org = f.n; n.fid = f.id; }
      meet(P, n, '윗사람');
      n.sok = { k: '색탐', st: 0, due: P.year, guile: 20, love: P.sex === 'f' ? '여색' : '남색', car: f ? null : P.career };
    }
  }
};

// ---------- 칸 ----------
H.slot = function* (P, mo) {
  const n = P.bonds.find(b => b.id === P.heartNow); P.heartNow = null;
  if (!n || !n.alive || !n.sok) return;
  const s = n.sok;
  if (s.after && s.after <= P.year && s.end) { s.after = null; if (s.end !== 'sold' && !(s.end === 'quit' && s.k === '주벽') && n.apart === false && n.home === P.place) return; /* 다시 한집에 사는 부모가 「몇 해 만에 찾아왔다」 하지 않는다 */ yield* (AFTER[s.k] || (function* () {}))(P, n, s, mo); return; }
  const f = ARC[s.k]; if (!f) return;
  yield* f(P, n, s, mo);
};

// 단계가 끝나면 다음 단계의 해를 정한다
// 겪은 만큼은 안다: 한 단계를 지나면 낌새를, 끝나면 속을 안다
const next = (P, s, lo = 1, hi = 2) => { s.st++; s.seen = Math.max(s.seen || 0, 1); s.due = P.year + lo + Math.floor(P.R() * (hi - lo + 1)); };
const done = (P, s, end, after) => { s.end = end; s.seen = 2; s.due = null; if (after) s.after = P.year + after; };

const ARC = {};
const AFTER = {};

// ===== 노름에 빠진 부모 =====
ARC.노름 = function* (P, n, s, mo) {
  const { check, say, hurtMe, gainTrait, money, moveTo, nearPlace, atText, J } = I();
  const k = keyOf(n), o = other(P, n), lv = H.read(P, n);
  if (s.st === 0) {
    if(P.flags.jealousMentor && P.flags.jealousMentor!==n.id){done(P,s,'faded');return;}
    P.flags.jealousMentor=n.id;
    const sense = lv >= 2 ? ` 새벽에 돌아온 ${k}의 소매에서 골패 하나가 굴러떨어졌다. 노름이다.` : lv >= 1 ? ` ${I().J(k, '은는')} 무언가 숨기고 있다. 돌아오는 발소리가 매번 무겁다.` : '';
    const opts = [['모른 척한다', ''], [o ? `${o.rels.includes('어머니') ? '어머니' : '아버지'}께 말씀드린다` : '이웃 어른께 털어놓는다', ''], ...(P.age >= 8 ? [['몰래 뒤를 밟는다', '들키면 혼난다']] : [])];
    const c = yield ask(P, n, '밤마다 비는 자리', `요즘 ${I().J(k, '이가')} 밤마다 집을 비운다. 쌀독이 전보다 빨리 빈다.${sense}`, opts, mo);
    echo(P, `${I().J(k, '이가')} 밤마다 집을 비웠다. 쌀독이 전보다 빨리 비었다.`, opts[c][0], mo);
    s.debt += 20 + Math.floor(P.R() * 30);
    if (c === 1) {
      if (o) bump(o, 5);
      if (P.R() < 0.3) { say(P, `집안이 한바탕 뒤집혔다. ${I().J(k, '은는')} 다시는 손대지 않겠다고 맹세했다.`, 'ok', mo); done(P, s, 'quit'); if (P.R() < 0.35) { s.end = null; s.due = P.year + 2 + Math.floor(P.R() * 3); s.relapse = true; } return; }
      say(P, `${I().J(k, '은는')} "애가 뭘 안다고" 하며 상을 엎었다. 그 뒤로 내게 말을 걸지 않았다.`, 'ng', mo); bump(n, -8);
    } else if (c === 2) {
      const g = grade(check(P, '순발', 45, 0, '뒤밟기'));
      if (g >= 2) { s.seen = 2; say(P, `골목 끝 노름방 문틈으로 ${I().J(k, '을를')} 보았다. 골패를 쥔 손이 떨리고 있었다. 앞에 쌓인 것은 우리 집 쌀값이었다.`, 'muted', mo); if (g === 3) gainTrait(P, '눈치 빠른 아이', '어른들의 거짓말을 일찍 알았다.'); }
      else { say(P, `들켰다. ${k}에게 끌려와 밤새 매를 맞았다.`, 'ng', mo); hurtMe(P, 1); bump(n, -10); }
    } else say(P, '모르는 척 이불을 뒤집어썼다. 문 여닫는 소리는 새벽까지 이어졌다.', 'muted', mo);
    next(P, s); return;
  }
  if (s.st === 1) {
    s.debt += 30 + Math.floor(P.R() * 40);
    const opts = [['구석에서 숨죽이고 지켜본다', ''], ...(P.age >= 9 ? [['품을 팔아 보탠다', '몸이 고되다']] : []), [`${k}에게 매달려 말린다`, '']];
    const c = yield ask(P, n, '빚쟁이', `험상궂은 사내 셋이 집에 들이닥쳐 솥과 이불을 들고 나갔다. ${k}의 노름빚이 ${money(s.debt)}이라 한다.${s.relapse ? ` 손을 끊었다던 ${k}였다.` : ''}`, opts, mo);
    const pickT = opts[c][0]; echo(P, `빚쟁이들이 들이닥쳐 솥과 이불을 들고 나갔다. ${k}의 노름빚이 ${money(s.debt)}이라 한다.`, pickT, mo);
    if (/품을 팔아/.test(pickT)) {
      const g = grade(check(P, '체력', 45, 0, '품팔이'));
      const pay = [5, 12, 22, 35][g]; s.debt = Math.max(0, s.debt - pay);
      say(P, g >= 2 ? `장터에서 짐을 지고 남의 집 물을 길어 ${money(pay)}을 보탰다. 손바닥이 갈라졌다.` : `며칠 품을 팔다 몸져누웠다. 겨우 ${money(pay)}을 보탰다.`, g >= 2 ? 'ok' : 'muted', mo);
      (s.supportHistory||(s.supportHistory=[])).push({year:P.year,amount:pay,kind:'품팔이'});LIFE.RP?.note(P,n,'helped',{t:'노름빚을 갚도록 품삯을 보탬'});
      if (g <= 1) hurtMe(P, 1);
    } else if (/매달려/.test(pickT)) {
      const g = grade(check(P, '의지', 55, lv * 5, '설득'));
      if (g >= 3) { say(P, `무릎을 꿇고 울며 매달렸다. ${I().J(k, '이가')} 오래 말이 없더니 내 머리에 손을 얹었다. 그날 밤은 집에 있었다.`, 'ok', mo); done(P, s, 'quit'); bump(n, 10); return; }
      if (g === 2) { say(P, `${I().J(k, '이가')} 눈을 피하며 "이번 판만"이라 했다. 그 말을 믿고 싶었다.`, 'muted', mo); s.debt = Math.max(0, s.debt - 15); }
      else { say(P, `${k}에게 뺨을 맞았다. "네가 나를 가르치려 드느냐."`, 'ng', mo); bump(n, -12); }
    } else say(P, o ? `${o.rels.includes('어머니') ? '어머니' : '아버지'}가 부엌 구석에서 소리 죽여 울었다.` : '빈 부엌에 혼자 앉아 소리 죽여 울었다. 달래 줄 사람이 없었다.', 'muted', mo);
    if (s.debt < 40) { say(P, `빚은 어찌어찌 메워졌다. ${I().J(k, '은는')} 한동안 노름방에 가지 않았다.`, 'muted', mo); done(P, s, 'quit'); return; }
    next(P, s, 1, 1); return;
  }
  // Earlier intervention and its cost remain visible when the debt returns.
  if(s.debt<=0){done(P,s,'quit');return;}
  const support=(s.supportHistory||[]).reduce((v,x)=>v+x.amount,0);
  if(support){say(P,`내가 품삯 ${money(support)}을 보탠 뒤에도 빚은 다시 불어 ${money(s.debt)}이 남았다. ${k}는 내가 갈라진 손바닥을 감출 때마다 눈을 피했다.`,'bond',mo);}
  if(o&&o.alive&&support>0&&n.bond>=20){const help=yield ask(P,n,'남은 빚과 나의 자리',`${k}는 나를 넘기겠다는 말을 꺼냈다가 입을 다물었다. 다른 집안 어른에게 장부와 내가 보탠 품삯을 보일 기회가 있다.`,[['장부를 들고 다른 어른에게 보호를 청한다','집안과 빚의 사정을 털어놓는다'],['밤에 떠날 준비를 한다','']],mo);if(help===1)P._fleePrep=1;if(help===0){s.debt=Math.max(0,s.debt-support-20);bump(o,10);done(P,s,'protected',4);say(P,'장부를 본 어른이 나를 자기 처소로 데려갔다. 빚은 어른들이 따로 갚기로 적었다. 당장 나를 넘기려던 약속은 파기됐다.','big',mo);return;}}
  // 2단계: 아이를 판다
  const where = pick(P, P.age >= 10 && P.sex === 'm' ? ['기루', '대갓집', '객잔', '광산'] : ['기루', '대갓집', '객잔']);
  const price = 20 + Math.floor(P.R() * 30) + (LIFE.aptAt(P.apt.풍모, '넷에하나') ? 20 : 0);
  const prep = P._fleePrep; P._fleePrep = 0; /* 「밤에 떠날 준비를 한다」를 골랐으면 그 밤에 달아나 본다(2026-12-16 정독: 떠날 준비를 골랐는데 이튿날 그냥 따라나섰다) */
  if (lv >= 1 || P.age >= 12 || prep) {
    const opts = [['모른 척 기다린다', ''], ['밤에 달아난다', '순발. 잡히면 더 험한 곳으로 간다'], [`${k}에게 따져 묻는다`, '']];
    const c = prep ? (say(P, '보따리를 싸 두고 밤이 깊기를 기다렸다.', 'muted', mo), 1) : yield ask(P, n, '낯선 사내', `며칠째 낯선 사내가 집 주위를 맴돈다. 사내는 내 얼굴과 손을 오래 살폈다. ${I().J(k, '은는')} 내 눈을 피한다.${lv >= 2 ? ' 빚 대신 나를 넘기기로 한 것이다.' : ''}`, opts, mo);
    echo(P, '낯선 사내가 집 주위를 맴돌았다.', opts[c][0], mo);
    if (c === 1) {
      const g = grade(check(P, '순발', 50, lv * 5, '도망'));
      if (g >= 2) {
        const to = nearPlace(P, 120); if (to) moveTo(P, to);
        say(P, `달 없는 밤에 담을 넘었다. 이틀을 걸어 ${atText(P)}에 닿았다. 돌아갈 집은 없다.`, 'big', mo);
        P.flags.runaway = P.year; apart(P); gainTrait(P, '도망친 아이', '집을 버리고 달아났다.');
        relSet(n, null); bump(n, -40); done(P, s, 'cut', 12); return;
      }
      say(P, '고개 하나를 넘기도 전에 붙잡혔다. 사내는 값이 떨어지지 않게 얼굴은 때리지 않았다.', 'ng', mo); hurtMe(P, 1);
    } else if (c === 2) {
      say(P, `${I().J(k, '은는')} 대답 대신 술잔을 비웠다. "너 하나면 집이 산다."`, 'ng', mo);
    }
  }
  // 어려서 눈치채지 못한 아이도 팔려 가는 날은 창으로 겪는다(2026-12-04 플레이 QA: 아홉 살이 기록 한 줄로 팔려 갔다)
  if (!(lv >= 1 || P.age >= 12)) yield ask(P, n, '팔려 가는 날', `낯선 사내가 아침 일찍 집에 왔다. ${I().J(k, '은는')} 사내와 마당 구석에서 한참 수군대더니 나를 불렀다. "⁠오늘부터 이 아저씨를 따라가거라. 거기 가면 밥은 굶지 않는다."`, [['보따리를 들고 따라나선다', '']], mo);
  const OWNER = { 기루: '기루 「' + pick(P, ['취월루', '홍향각', '연화원', '만춘루']) + '」', 대갓집: pick(P, ['왕', '조', '유', '전']) + '씨 대갓집', 객잔: pick(P, ['장터 객잔', '나루터 객잔', '역참 객잔']), 광산: '산골 광산' }[where];
  const job = { 기루: '부엌일과 심부름', 대갓집: '종살이', 객잔: '허드렛일', 광산: '돌 나르기' }[where];
  const o2 = o ? (o.rels.includes('어머니') ? '어머니' : '아버지') : null;
  say(P, `${I().J(k, '은는')} ${money(price)}을 받고 나를 ${OWNER}에 넘겼다. 엽전을 세느라 내 쪽을 보지 않았다.${o2 ? ` ${I().J(o2, '은는')} ${pick(P, ['문지방에 주저앉아 울기만 했다', '끝내 방에서 나오지 않았다', '내 손에 주먹밥 두 개를 쥐여 주었다'])}.` : ''}`, 'big', mo);
  say(P, `${I().J(job, '을를')} 하며 장부에 적힌 ${money(price * 2)}을 갚아야 풀려난다고 했다. 받은 값 ${money(price)}에 운송비와 먹고 재운 값을 그만큼 얹었다. 내가 동의한 빚이 아니라, 주인이 강요한 장부였다.`, 'muted', mo);
  apart(P);
  { const to = nearPlace(P, 120); if (to !== P.place && P.R() < 0.7) { moveTo(P, to); say(P, `${atText(P)}까지 사흘을 끌려갔다.`, 'muted', mo); } }
  P.captivity = { kind: 'sold', where, owner: OWNER, job, since: P.year, by: n.id, price,openingDebt:price*2,ledger:[{year:P.year,kind:'강요된 장부',amount:price*2}],debt: price * 2, back: P.place, backPlan: P.plan };
  P.flags.wasSold = { y: P.year, by: n.id, where };
  P.events.push(`${P.age}세에 ${OWNER}에 팔려 갔다`);
  bump(n, -50); relSet(n, '원망'); done(P, s, 'sold', 8 + Math.floor(P.R() * 8));
  if (o) bump(o, -5);
};
// 팔려 간 해들. P.captivity.kind === 'sold'일 때 life.js captivityYear가 부른다
H.soldYear = function* (P) {
  const cap = P.captivity; yield* soldBody(P);
  // 무엇을 골랐든 몸값을 다 갚았거나 다 크면 그해에 풀려난다. 도망치거나 은인에게 물은 해마다 셈이 밀려 스물둘까지 매여 있었다
  if (!P.alive || P.captivity !== cap) return;
  if (cap.debt <= 0) return free(P, '몸값을 다 갚았다. 주인은 문서를 찢어 바닥에 던졌다.', cap.mo);
  if (P.age >= 17) return free(P, '주인이 문서를 찢고 나를 내보냈다. 남은 몸값은 더 받지 않겠다고 했다.', cap.mo, false, 'released');
};
function* soldBody(P) {
  const { check, say, hurtMe, gainTrait, money, makeNpc, meet, fleshOut, giveArt } = I();
  const cap = P.captivity, mo = cap.mo = 1 + Math.floor(P.R() * 12), yrs = P.year - cap.since + 1; { const c = (P.log || []).at(-1); P._soldAt = c ? [c, c.lines.length] : null; }
  // 해마다 품삯이 몸값에서 깎인다(아이 품삯은 쥐꼬리다)
  const earn = Math.round(2 + Math.max(0, P.age - 8) * 0.6); cap.debt = Math.max(0, cap.debt - earn);(cap.ledger||(cap.ledger=[])).push({year:P.year,kind:'품삯 상환',amount:-earn,remaining:cap.debt});
  const SCENE = {
    기루: ['밤새 술상을 나르고 새벽에 그릇을 닦는다. 기녀들의 웃음소리와 울음소리를 같은 밤에 듣는다.', '취한 손님이 던진 술잔에 이마가 찢어졌다. 주인은 손님에게 고개를 숙였다.', '기녀 언니들이 남은 떡을 몰래 쥐여 준다. 이곳에서 사람을 보는 눈이 생긴다.', '새로 팔려 온 아이가 밤새 울었다. 처음 팔려 온 날의 내가 저랬다.', '술 취한 나리들의 허풍 속에 강호의 이름들이 오간다. 누가 누구를 베었는지 귀동냥으로 다 안다.',
      '비가 새는 부엌에서 그릇을 헹구는데 위층에서 거문고 줄이 끊어졌다. 노래는 끊기지 않았다. 그날 노래하던 언니의 손끝에 피가 맺혀 있었다.', '손님이 놓고 간 부채를 돌려주러 대문까지 뛰었다. 문지기가 막아섰다. 문턱 너머로 한 발이 나갔다가 돌아왔다.', '주인이 내 키를 문설주에 대어 보고 옷을 새로 내주었다. 옷값은 장부에 올랐다.', '떠나는 언니의 짐을 나루까지 들어 주었다. 배가 뜨자 언니는 손을 흔들지 않고 내 이름만 한 번 불렀다.', '새로 온 아이에게 그릇 닦는 법을 가르쳤다. 아이가 언제 집에 가느냐고 물었다. 나는 물이 식기 전에 헹구라고만 했다.'],
    대갓집: ['새벽 물 긷기부터 밤 아궁이까지. 도련님의 책 보따리를 들고 서당 문 앞에서 기다린다.', '마님의 비녀가 없어지자 제일 먼저 내가 매를 맞았다. 비녀는 사흘 뒤 마님 경대에서 나왔다.', '행랑채 늙은 하인이 밤마다 옛이야기를 해 준다.', '도련님이 회초리를 맞는 날이면 나도 같이 맞았다. 글을 못 외운 건 도련님인데.', '설날에 식구들이 모여 웃는 소리를 행랑채에서 들었다. 우리 집 아궁이가 생각났다.',
      '도련님이 글씨 연습하던 종이를 태우라고 받았다. 한 장을 품에 숨겼다가 아궁이 불빛에 비추어 보았다.', '장마에 광이 새어 쌀가마를 밤새 옮겼다. 새벽에 집사가 젖은 가마를 세고 젖은 사람은 세지 않았다.', '행랑채 늙은 하인이 앓아누웠다. 그의 몫까지 물을 길었다. 그는 미안하다는 말 대신 제 짚신을 내 앞에 밀어 놓았다.', '작은아씨가 시집가던 날 가마 뒤를 고개까지 따랐다. 돌아오는 길에 빈손으로 걷는 것이 처음이라는 걸 알았다.', '도련님이 과거를 보러 떠났다. 책 보따리를 들 일이 없어지자 집사가 나를 마구간으로 보냈다.'],
    객잔: ['장작을 패고 말을 먹인다. 묵어 가는 무인들의 칼 이야기에 귀가 커진다.', '술값을 떼먹고 달아난 손님 몫을 내 품삯에서 깎았다.', '뒤뜰에서 칼을 닦던 낭인이 내 쪽을 힐끗 보았다.', '표국 행렬이 묵어 간 밤, 표사들이 술김에 서로 초식을 자랑했다. 몰래 따라 해 보았다.', '관병이 들이닥쳐 손님 하나를 끌고 갔다. 주인은 아무것도 못 본 척했다.',
      '눈 때문에 길이 막혀 손님들이 보름을 묵었다. 땔감이 떨어지자 주인은 내 방 문짝부터 뜯었다.', '늙은 표사가 말에게 콩을 더 주라며 엽전 하나를 쥐여 주었다. 콩을 사고 남은 것을 마루 틈에 숨겼다.', '취한 두 패가 마당에서 붙었다. 부서진 상과 그릇은 내 장부에 적혔다.', '방을 치우다 손님이 두고 간 지도를 보았다. 우리 고을을 찾는 데 한참이 걸렸다. 손톱만 한 점이었다.', '주인이 셈을 맡겼다. 외상값을 받으러 장터까지 나갔다 왔다. 뒤에 사람 하나가 줄곧 따라 걸었다.'],
    광산: ['굴 안은 낮에도 밤이다. 기침하는 어른들 사이에서 돌을 나른다.', '굴이 무너져 셋이 묻혔다. 감독은 다음 날 셋을 더 사 왔다.', '돌을 지고 비탈을 오르내리다 보니 어깨가 단단해졌다.', '밤마다 손바닥 물집을 터뜨린다. 이제는 굳은살이 박여 아프지도 않다.', '함께 끌려온 아이가 열병으로 죽었다. 이름도 끝내 몰랐다.',
      '갱 깊은 데서 등잔이 저절로 꺼졌다. 어른들이 연장을 버리고 뛰었다. 나도 뛰었다. 까닭은 밖에 나와서야 들었다.', '비가 오면 굴에 물이 찬다. 허리까지 잠긴 채 두레박을 줄지어 넘겼다. 노래를 시작한 사람이 있었고, 다들 따라 불렀다.', '감독이 바뀌었다. 새 감독은 매를 덜 들고 돌을 더 달았다.', '곁에서 일하던 광부가 벽을 두드려 소리로 돌을 가르는 법을 일러 주었다. 속이 빈 소리가 나면 물러서라고 했다.', '겨울 산에서 나무를 져 내렸다. 고갯마루에 서니 마을 연기가 보였다. 감독이 줄을 당겼다.'],
  }[cap.where] || ['고된 하루가 이어진다.'];
  const opts = [['묵묵히 일한다', `몸값이 ${money(cap.debt)} 남았다`]];
  const learn = { 기루: '어깨너머로 글과 사람 다루는 법을 익힌다', 대갓집: '도련님 글공부를 몰래 엿듣는다', 객잔: '무인들의 수련을 엿본다', 광산: '돌짐으로 몸을 단련한다' }[cap.where];
  const previous=cap.learnAttempts||0;
  opts.push([learn, previous?`${I().nativeN(previous)} 번 엿보았다. 들켰던 때를 피해 다시 시도한다`:'들키면 매를 맞는다']);
  if(cap.friend)opts.push(['은인에게 경계와 배울 자리를 물어본다','도움받는 사람에게도 부담이 간다']);
  if((cap.learnProgress||0)>=2)opts.push(['몰래 익힌 동작을 밤에 되풀이한다','새것보다 이미 본 기본기를 몸에 익힌다']);
  opts.push(['달아난다', '순발·지략. 잡히면 몸값이 늘어난다']);
  if (P.wealth >= cap.debt) opts.unshift(['몸값을 치르고 나간다', `${money(cap.debt)}`]);
  // 은인: 그곳에서 마음을 주는 사람이 한 번 생긴다. 그 인연은 풀려난 뒤에도 이어진다
  if (!cap.kind2 && yrs >= 2 && P.R() < 0.5) {
    cap.kind2 = true;
    const role = { 기루: '기루의 언니', 대갓집: '늙은 하인', 객잔: '객잔에 묵는 낭인', 광산: '광부 노인' }[cap.where] || '같이 일하는 어른';
    const b = makeNpc(P, role, [0, 1], cap.where === '객잔' ? { band: [1, 3] } : { band: [0, 0] }); fleshOut(P, b); b.age = Math.max(b.age, P.age + 6);
    if (cap.where === '기루') b.sex = 'f';
    b.home=P.place;b.captiveWith=cap.owner;meet(P, b, '은인'); b.bond = 35; cap.friend = b.id;
    say(P, `${I().J(b.name, '은는')} 이곳에서 처음으로 내 이름을 불러 준 사람이다. ${pick(P, ['몰래 약을 발라 주었다', '주인 몰래 밥을 덜어 주었다', '매 맞은 밤에 곁에 있어 주었다'])}.`, 'bond', mo);
  }
  // 같은 장면이 해마다 되풀이되지 않게 차례로 꺼낸다
  if (!cap.order) cap.order = SCENE.map((_, i) => i).sort(() => P.R() - 0.5);
  const scene = yrs<=SCENE.length?SCENE[cap.order[yrs-1]]:`${cap.owner}에서 보낸 지 ${I().nativeN(yrs)} 해째다. ${cap.learnAttempts?(cap.learnAttempts>=3?'여러 차례':'몇 차례')+' 엿보며 주워 담은 것을 잊지 않으려 되뇌었다. ':''}${cap.escapeAttempts?'탈출을 시도하다 붙잡혔던 초소를 피해 움직일 때를 살폈다. ':''}지난해와 달라진 교대와 일거리를 살핀 뒤 이번에 할 일을 정했다.`;
  const c = yield { ask: `${cap.owner}, ${I().nativeN(yrs)} 해째`, text: scene, options: opts, month: mo };
  const t = (opts[c]||opts[0])[0]; say(P, scene, 'muted', mo); say(P, `▸ ${t}`, 'pick', mo);
  if (/몸값을 치르고/.test(t)) { P.wealth -= cap.debt; return free(P, `모은 돈으로 몸값을 치렀다. 문서가 불길 속에서 오그라들었다.`, mo); }
  if(/은인에게 경계/.test(t)){const f=P.bonds.find(n=>n.id===cap.friend);cap.escapeKnowledge=(cap.escapeKnowledge||0)+2;if(f){bump(f,5);LIFE.CONT?.shared(P,f,'captivity','초소의 교대와 몰래 공부할 시간을 함께 살폈다');}say(P,'교대 사이의 빈 시간과 들키기 쉬운 길을 짚어 두었다. 다음 시도에 쓸 수 있는 준비가 남았다.','ok',mo);return;}
  if(/몰래 익힌 동작/.test(t)){cap.learnProgress=(cap.learnProgress||0)+1;const a=P.arts.find(a=>!a.lock);if(a){a.sung=Math.min(I().artMax(a.def),a.sung+.25);a.prof=(a.prof||0)+.5;say(P,`밤마다 「${a.def.n}」의 같은 동작을 되짚었다. 익힌 조각이 손에 조금 더 붙었다.`,'art',mo);}else if(cap.learnProgress>=3){giveArt(P,'삼류',null,'일을 마친 뒤 어깨너머로 본 발과 손의 동작을 거듭 흉내 내며 익혔다');}return;}
  if (/달아난다/.test(t)) {
    cap.escapeAttempts=(cap.escapeAttempts||0)+1;
    const g = grade(check(P, P.R() < 0.5 ? '순발' : '지략', 55 - Math.min(15, yrs * 3), Math.min(12,(cap.escapeKnowledge||0)*2+(cap.escapeAttempts-1)*2), '도망'));
    if (g >= 2) return free(P, '빨래 바구니 밑에 숨어 문을 빠져나왔다. 뒤도 돌아보지 않고 달렸다.', mo, true);
    hurtMe(P, 1);cap.escapeKnowledge=(cap.escapeKnowledge||0)+1; cap.debt += 15;(cap.ledger||(cap.ledger=[])).push({year:P.year,kind:'탈출 실패 벌금',amount:15,remaining:cap.debt}); say(P, `붙잡혀 와 광에 갇혔다. 몸값이 ${money(cap.debt)}으로 늘었다. 붙잡힌 초소와 교대 시각은 기억해 두었다.`, 'ng', mo); return;
  }
  if (c === opts.findIndex(o => o[0] === learn)) {
    cap.learnAttempts=(cap.learnAttempts||0)+1;const g = grade(check(P, '이해', 45, Math.min(10,(cap.learnProgress||0)*2), '엿보기'));cap.learnProgress=(cap.learnProgress||0)+(g>=2?2:1);
    if (g >= 2) {
      if (cap.where === '기루') { LIFE.CONT?.study(P,20,'손님 장부를 읽고 따라 쓰기');P.st.이해 = (P.st.이해 || 0) + 6; P.st.지략 = (P.st.지략 || 0) + 6; if (g === 3) gainTrait(P, '눈치 빠른 아이', '손님 얼굴만 보고 술값을 셈하게 되었다.'); say(P, '손님들 장부를 어깨너머로 보며 몇 글자를 알아보기 시작했다. 혼자 글을 읽기까지는 더 공부해야 했다. 웃는 얼굴과 속이 다른 사람을 가려내게 되었다.', 'ok', mo); }
      else if (cap.where === '대갓집') { P.st.학식 = (P.st.학식 || 0) + 8;LIFE.CONT?.study(P,25,'행랑채에서 글공부를 엿듣고 따라 쓰기'); say(P, '서당 창밖에서 천자문의 소리와 몇 글자를 짝지어 외웠다. 외운 소리와 혼자 글을 읽는 일은 달랐다.', 'ok', mo); }
      else if (cap.where === '객잔') { if (giveArt && !P.arts.length && cap.learnProgress>=3) giveArt(P, '삼류', null, '객잔 뒤뜰에서 낭인의 수련을 엿보며 익혔다'); else { P.st.반응 = (P.st.반응 || 0) + 6; say(P, '밤마다 장작더미 뒤에서 낭인의 발놀림을 흉내 냈다.', 'ok', mo); } }
      else { P.st.체력 = (P.st.체력 || 0) + 8; P.st.근력 = (P.st.근력 || 0) + 6; say(P, '돌짐을 지고 비탈을 뛰어오르게 되었다. 감독이 혀를 찼다.', 'ok', mo); }
    } else { say(P, '들켜서 매를 맞았다. "종놈이 무슨." 그래도 본 동작과 들킨 시각은 잊지 않았다. 다음에는 그때를 피해야 한다.', 'ng', mo); hurtMe(P, 1); }
  } else if (P.R() < 0.3) { cap.debt = Math.max(0, cap.debt - 6); say(P, `부지런하다며 주인이 몸값을 조금 깎아 주었다. 이제 ${money(cap.debt)} 남았다.`, 'muted', mo); }
  else if (c === opts.findIndex(o => o[0] === '묵묵히 일한다')) say(P, `${pick(P, ['한 해를 말없이 버텼다.', '눈에 띄지 않게 한 해를 넘겼다.', '시키는 일만 하며 한 해가 갔다.'])} 품삯 ${money(earn)}이 몸값에서 깎여 ${money(cap.debt)} 남았다.`, 'muted', mo);
  // 은인이 몸값을 대신 치러 주기도 한다
  const fr = cap.friend && P.bonds.find(b => b.id === cap.friend);
  if (fr && fr.alive && fr.bond >= 40 && yrs >= 3 && P.R() < 0.3) { bump(fr, 10); return free(P, `${I().J(fr.name, '이가')} 모아 둔 돈을 털어 내 몸값을 치렀다. "너는 여기서 늙지 마라."`, mo); }
};
function free(P, line, mo, fled, how = 'paid') {
  const { say, gainTrait } = I();
  const cap = P.captivity;for(const n of P.bonds)if(n.family&&!['배우자','자식'].some(r=>n.rels.includes(r)))n.apart=true; P.captivity = null; P.plan = '생업';P.flags.leftHome=P.year;P.flags.independentSince=P.year;
  say(P, line, 'big', mo);
  /* 풀려난 해의 나머지 일(앞날 정하기·이번 달 할 일)은 정월부터 흐른다. 풀려난 일을 그 앞으로 당겨 달이 거꾸로 가지 않게(2026-12-16 정독: 시월에 풀려났는데 그 뒤에 정월 일이 나왔다) */
  if (P._soldAt) { const [c, k] = P._soldAt; for (const l of c.lines.slice(k)) if (l.m) l.m = 1; P._soldAt = null; } P.month = 1; mo = 1;
  const mode=fled?'escaped':how;(P.captivityHistory||(P.captivityHistory=[])).push({year:P.year,mode,remainingDebt:cap.debt});
  gainTrait(P, '팔려 갔던 아이', fled ? '팔려 간 곳에서 달아났다.' : how==='released'?'몸값을 면제받고 풀려났다.':'몸값을 치르고 풀려났다.');
  if (fled) P.flags.fledSold = P.year;
  // 아이 몸으로 풀려나면 어디로 가는지 적는다. 부모 곁(apart)으로는 돌아가지 않는다
  if (P.v2) for (const b of P.bonds || []) if (b.alive !== false && (b.rels || []).some(r => r === '아버지' || r === '어머니')) { b.apart = true; b.soldMe = P.year; } // 나를 판 집과는 한집 사람이 아니다. 밥상머리의 말도 이불을 걷어 주는 손도 오지 않는다(2026-12-26)
  if (P.age >= 15 && P.home != null && P.place !== P.home) { I().moveTo(P, P.home); say(P, `${I().J(I().atText({ place: P.home }), '으로')} 돌아왔다. 나를 판 집 문 앞에서 한참을 서 있다가 발길을 돌렸다.`, 'muted', mo); }
  else if (P.age < 15) say(P, fled ? '집으로는 돌아가지 않았다. 나를 판 집이다. 저잣거리 처마 밑에서 자며 혼자 살아갔다.' : '돌아갈 집은 이미 없었다. 품을 팔며 혼자 살아갔다.', 'muted', mo);
}
// 몇 해 뒤 나를 판 부모가 찾아온다
AFTER.노름 = function* (P, n, s, mo) {
  const { check, say, money, J } = I();
  const k = keyOf(n), lv = H.read(P, n); s.repent = s.repent ?? (P.R() < 0.5);
  const sense = lv >= 2 ? (s.repent ? ' 손이 떨린다. 술 냄새는 나지 않는다. 진심으로 뉘우치는 것 같다.' : ' 눈이 내 옷과 허리춤을 먼저 훑었다. 돈 때문에 온 것이다.') : lv >= 1 ? ' 무엇 때문에 왔는지는 알 수 없다.' : '';
  const opts = [['용서하고 모신다', '살림이 든다'], ['돈만 쥐여 보낸다', ''], ['외면한다', ''], ['왜 그랬는지 묻는다', '']];
  const sold = s.end === 'sold', who = sold ? '나를 팔았던' : s.end === 'cut' ? '내가 버리고 떠난' : s.end === 'protected' ? '나를 넘기려 했던' : s.k === '노름' ? '노름빚에 집을 말아먹던' : '술에 절어 살던'; /* 주벽 부모나 팔지 않은 노름 부모에게도 「너를 넘기지 않았으면」을 말하게 하던 것(2026-12-22 4차 검수) */
  const c = yield ask(P, n, `${k} · 다시 찾아온 날`, `${who} ${I().J(k, '이가')} 찾아왔다. 머리가 하얗게 셌고 옷은 해졌다.${sense}`, opts, mo);
  echo(P, `${who} ${I().J(k, '이가')} 찾아왔다.`, opts[c][0], mo);
  if (c === 0) {
    relSet(n, null, ['원망']); bump(n, 40); n.home = P.place; n.apart = false;
    if (s.repent) { say(P, `${I().J(k, '은는')} 내 앞에 무릎을 꿇었다. 그해 겨울 처음으로 한 상에서 밥을 먹었다.`, 'bond', mo); s.end = 'forgiven'; }
    else { say(P, `${I().J(k, '을를')} 들였다. 석 달 뒤 궤짝의 돈이 비었고 ${k}도 사라졌다.`, 'ng', mo); P.wealth = Math.max(0, P.wealth - Math.round(P.wealth * 0.3)); bump(n, -60); relSet(n, '원망'); s.end = 'cut'; }
  } else if (c === 1) { const g = Math.min(P.wealth, 20 + P.age); P.wealth -= g; say(P, `${money(g)}을 쥐여 보냈다. ${I().J(k, '은는')} 몇 번이나 뒤를 돌아보았다.`, 'muted', mo); s.end = s.repent ? 'faded' : 'cut'; }
  else if (c === 2) { say(P, `문을 닫았다. 한참 뒤에야 발소리가 멀어졌다.`, 'muted', mo); s.end = 'cut'; bump(n, -10); }
  else {
    const g = grade(check(P, '성품', 50, lv * 5, '대화'));
    say(P, s.repent ? `${I().J(k, '이가')} 말했다. ${sold ? '"그날 너를 넘기지 않았으면 빚쟁이들이 우리 셋을 다 죽였다. 변명이 아니다. 그래도 넘긴 건 나다."' : s.k === '노름' ? '"네가 담을 넘던 밤에도 나는 노름방에 있었다. 빈방을 보고서야 정신이 들었다. 그 뒤로 골패는 쥐지 않았다. 늦었지."' : '"술이 깨면 늘 네 멍든 팔이 먼저 보였다. 그게 싫어서 또 마셨다. 변명이 아니다. 그날 이후로 술은 입에 대지 않았다."'}` : `${I().J(k, '은는')} 끝내 제 사정만 늘어놓았다. ${s.k === '노름' ? '판이 좋았는데 운이 나빴다고.' : '사는 게 고달파 한잔했을 뿐이라고. 손이 올라간 일은 기억나지 않는다고.'}`, 'bond', mo);
    if (s.repent && g >= 2) { bump(n, 25); relSet(n, null, ['원망']); s.end = 'forgiven'; say(P, '다 용서되지는 않았다. 그래도 내 안의 무언가가 조금 풀렸다.', 'ok', mo); }
    else s.end = 'cut';
  }
};
// 술을 끊은 뒤(원장 L-I110): 몇 해 뒤 잔칫날 이웃이 잔을 권한다. 내가 어떻게 서느냐에 따라 다시 마시기도 한다. 다시 마시면 그 밤이 돌아온다
AFTER.주벽 = function* (P, n, s, mo) {
  if (s.end !== 'quit') { yield* AFTER.노름(P, n, s, mo); return; }
  const { check, say } = I(); const k = keyOf(n);
  if (!n.alive) return;
  const opts = [['내가 대신 잔을 받는다', ''], [`"${k === '어머니' ? '어머니' : k}는 이제 안 드십니다." 하고 잔을 막는다`, '어른들 앞에서 말한다'], ['지켜보기만 한다', '']];
  const c = yield ask(P, n, '잔칫날의 잔', `이웃 잔칫날이었다. 술독을 깬 지 몇 해가 지났다. 누가 ${k}에게 잔을 내밀었다. "오늘 같은 날 한 잔은 괜찮지." ${I().J(k, '이가')} 잔을 내려다보았다. 손이 조금 떨렸다.`, opts, mo);
  echo(P, `잔칫날 이웃이 ${k}에게 잔을 권했다.`, ['대신 잔을 받았다', '잔을 막았다', '지켜보았다'][c], mo);
  if (c === 0) { bump(n, 15); s.end = 'sober'; say(P, `${P.age < 16 ? '잔을 받아 들고 마시는 시늉만 하다가 상 밑에 몰래 쏟았다. 어른들은 웃었다.' : '잔을 받아 단숨에 비웠다. 목이 탔다.'} ${I().J(k, '이가')} 내 등을 한 번 두드렸다. 그날 밤 집에 오는 길에 ${I().J(k, '이가')} 처음으로 그 시절 이야기를 꺼냈다. "미안하다"는 말은 끝내 하지 않았지만 그 비슷한 말이었다.`, 'bond', mo); return; }
  if (c === 1) { const g = grade(check(P, '풍모', 45, 0, '잔')); if (g >= 2) { bump(n, 10); s.end = 'sober'; say(P, '이웃은 머쓱하게 웃으며 잔을 거두었다. 상 아래에서 누가 내 손을 꽉 쥐었다. 손이 차가웠다.', 'ok', mo); } else { s.end = 'sober'; say(P, `이웃이 "어린 것이 어른 술자리에 끼어드느냐"며 웃었다. ${I().J(k, '이가')} 잔을 받아 한 모금만 마시고 내려놓았다. 그 밤 ${I().J(k, '은는')} 마당에 나가 오래 앉아 있었다. 다시 잔을 들지는 않았다.`, 'muted', mo); } return; }
  if (P.R() < 0.5) { s.end = 'sober'; say(P, `${I().J(k, '이가')} 잔을 상 위에 도로 놓았다. "술독 깬 날 손이 떨리던 게 아직도 생각나서." 이웃은 더 권하지 않았다.`, 'ok', mo); return; }
  s.end = null; s.st = 1; s.seen = 0; s.due = P.year + 1; bump(n, -10);
  say(P, `${I().J(k, '이가')} 잔을 비웠다. 한 잔이 두 잔이 되었다. 그 밤 집에 오는 발소리가 예전 그 발소리였다.`, 'ng', mo);
};

// ===== 술에 취하면 손이 올라가는 부모 =====
ARC.주벽 = function* (P, n, s, mo) {
  const { check, say, hurtMe, gainTrait } = I();
  const k = keyOf(n), o = other(P, n), sb = sib(P), lv = H.read(P, n);
  if (s.st === 0) {
    const c = yield ask(P, n, '술 냄새', `${I().J(k, '이가')} 술에 취해 들어온 밤이면 집 안이 숨을 죽인다.${lv >= 1 ? ` 술이 깨면 ${I().J(k, '은는')} 아무 일 없던 듯 군다. 그게 더 무섭다.` : ''}`, [['구석에 숨어 피한다', ''], [sb ? `${sb.name}부터 감싼다` : (o ? `${I().J(o.rels.includes('어머니') ? '어머니' : '아버지', '을를')} 감싼다` : '이를 악문다'), '대신 맞는다'], ['맞선다', '']], mo);
    echo(P, `${I().J(k, '이가')} 술에 취해 들어왔다.`, ['구석에 숨었다', sb ? `${I().J(sb.name, '을를')} 감싸고 대신 맞았다` : o ? `${I().J(o.rels.includes('어머니') ? '어머니' : '아버지', '을를')} 감싸고 대신 맞았다` : '이를 악물고 맞았다', '맞섰다'][c], mo);
    if (c === 1) { hurtMe(P, 1); if (sb) bump(sb, 15); else if (o) bump(o, 10); gainTrait(P, '맞으며 자란 몸', '매를 대신 받아 냈다.'); }
    else if (c === 2) { const g = grade(check(P, '의지', 60, 0, '맞섬')); if (g >= 3) { say(P, `${k}의 팔목을 붙잡았다. ${I().J(k, '이가')} 처음으로 멈칫했다.`, 'ok', mo); s.cracked = true; } else { say(P, '더 크게 맞았다.', 'ng', mo); hurtMe(P, g === 0 ? 2 : 1); } bump(n, -10); }
    else say(P, '아궁이 옆에 웅크려 새벽을 기다렸다.', 'muted', mo);
    next(P, s, 1, 2); return;
  }
  if (s.st === 1) {
    const r = P.R();
    if (s.cracked && r < 0.5) { say(P, `${I().J(k, '이가')} 술을 끊겠다며 술독을 깼다. 손이 덜덜 떨렸다. 몇 해는 지켜볼 일이다.`, 'ok', mo); done(P, s, 'quit', 2 + Math.floor(P.R() * 3)); return; }
    const c = yield ask(P, n, '그 밤', `또 그 밤이다. ${k}의 눈이 풀려 있다. 이번에는 ${sb ? I().J(sb.name, '이가') : '집안 누군가가'} 크게 다칠 것 같다.`, [['이웃을 부른다', '집안 망신'], ['보따리를 싸서 집을 떠난다', '돌아오지 않는다'], ['참는다', '']], mo);
    echo(P, `${I().J(k, '이가')} 또 취해 들어왔다.`, ['이웃을 불렀다', '집을 나갔다', '참았다'][c], mo);
    if (c === 0) { say(P, `이웃 장정들이 ${I().J(k, '을를')} 붙잡았다. 다음 날 ${I().J(k, '은는')} 나와 눈을 마주치지 않았다. 대신 손을 대는 일도 줄었다.`, 'muted', mo); done(P, s, 'quit', 14); bump(n, -15); }
    else if (c === 1) { const { moveTo, nearPlace } = I(); const to = nearPlace(P, 120); if (to) moveTo(P, to); say(P, '보따리 하나 들고 집을 나왔다. 돌아보지 않았다.', 'big', mo); P.flags.runaway = P.year; apart(P); gainTrait(P, '도망친 아이', '집을 나왔다.'); done(P, s, 'cut', 12); }
    else { hurtMe(P, 1); if (P.R() < 0.4) gainTrait(P, '맞으며 자란 몸', '매를 견디며 자랐다.'); next(P, s, 2, 3); if (s.st >= 3) done(P, s, 'faded', 15); }
  }
};

// ===== 한 자식만 감싸는 부모 =====
ARC.편애 = function* (P, n, s, mo) {
  const { check, say, money, gainTrait } = I();
  const k = keyOf(n), fav = P.bonds.find(b => b.id === s.fav), lv = H.read(P, n);
  if (!fav || !fav.alive) { done(P, s, 'faded'); return; }
  if (s.st === 0) {
    /* 2026-12-14 사용자: 처음 보는 이름(당경)이 누구인지 나오지 않았고, 세가 집안에 고깃국 밥상은 어색하다. 형제 관계를 먼저 밝히고, 세가에서는 보약과 인사 자리로 갈린다 */
    const clan = LIFE.clanHome && LIFE.clanHome(P), kw = LIFE.kinWord ? LIFE.kinWord(P, fav) : '형제', fv = `${kw} ${fav.name}`;
    const open = clan ? `아버지가 구해 온 보약은 늘 ${fv}의 약사발에 먼저 담긴다. 집안 어른께 인사 올리는 자리에도, 가숙 앞줄에도 ${I().J(fav.name, '이가')} 선다.` : `고깃국은 늘 ${fv}의 그릇에 먼저 간다. 새 옷도, 서당 자리도 ${fav.name}의 몫이다.`;
    const c = yield ask(P, n, clan ? '보약' : '밥상', `${open}${lv >= 1 ? ` ${I().J(k, '은는')} ${I().J(fav.name, '을를')} 볼 때만 웃는다.` : ''}`, [['참는다', ''], ['대든다', '혼난다'], [`${I().J(fav.name, '과와')} 나눈다`, '']], mo);
    echo(P, clan ? `집안에서는 ${fv}만 챙겨졌다.` : `밥상머리에서 ${fv}만 챙겨졌다.`, ['참았다', '대들었다', `${I().J(fav.name, '과와')} 나눴다`][c], mo);
    if (c === 1) { bump(n, -10); say(P, `"너는 왜 ${fav.name}처럼 못 하느냐." 그 말이 오래 남았다.`, 'ng', mo); }
    else if (c === 2) { bump(fav, 15); say(P, clan ? `${I().J(fav.name, '이가')} 제 약사발 절반을 내 쪽으로 밀어 주었다. 둘만 아는 일이 되었다.` : `${I().J(fav.name, '이가')} 제 고기를 내 그릇에 덜어 주었다. 둘만 아는 일이 되었다.`, 'bond', mo); }
    else if (P.R() < 0.4) gainTrait(P, '인정에 목마름', '아무리 해도 눈길이 오지 않았다.');
    next(P, s, 3, 6); return;
  }
  if (s.st === 1) {
    const what = pick(P, ['집안 밑천', '문파 추천서', '혼처']);
    const c = yield ask(P, n, what, `${I().J(k, '이가')} ${I().J(what, '을를')} ${fav.name}에게 주기로 했다. 나에게는 한마디 상의도 없었다.`, [['그대로 받아들인다', ''], ['내 몫을 따진다', '성품'], [P.member ? '집에 발길을 끊는다' : '집을 떠난다', '']], mo);
    echo(P, `${I().J(k, '이가')} ${I().J(what, '을를')} ${fav.name}에게 주었다.`, ['받아들였다', '내 몫을 따졌다', P.member ? '집에 발길을 끊었다' : '집을 떠났다'][c], mo);
    if (c === 1) { const g = grade(check(P, '성품', 55, 0, '설득')); const got = [0, 0, 15, 40][g]; if (got) { P.wealth += got; say(P, `${I().J(k, '이가')} 마지못해 ${money(got)}을 내주었다.`, 'muted', mo); } else { bump(n, -15); say(P, `"키워 준 은혜도 모르고."`, 'ng', mo); } }
    else if (c === 2) { say(P, P.member ? '그 뒤로 명절에도 집에 가지 않았다. 아무도 찾지 않았다.' : '그날로 짐을 쌌다. 아무도 붙잡지 않았다.', 'big', mo); bump(n, -10); }
    else bump(fav, 5);
    next(P, s, 10, 15); return;
  }
  // 늘그막: 감싸던 자식에게 버림받은 부모가 내게 온다
  const c = yield ask(P, n, `늙은 ${k}`, `늙은 ${I().J(k, '이가')} 지팡이를 짚고 찾아왔다. ${I().J(fav.name, '은는')} 집을 팔아 처가로 가 버렸다고 한다.${lv >= 1 ? ` ${I().J(k, '은는')} 내 얼굴을 똑바로 보지 못한다.` : ''}`, [['모신다', '살림이 든다'], [`${fav.name}에게 돌려보낸다`, ''], ['외면한다', '']], mo);
  echo(P, `늙은 ${I().J(k, '이가')} 찾아왔다.`, ['모셨다', `${fav.name}에게 돌려보냈다`, '외면했다'][c], mo);
  if (c === 0) { bump(n, 40); n.home = P.place; say(P, `어느 밤 ${I().J(k, '이가')} 말했다. "너한테는 해 준 게 없구나." 대답하지 않았다. 그걸로 되었다.`, 'bond', mo); done(P, s, 'forgiven'); }
  else if (c === 1) { bump(fav, -10); say(P, `${fav.name}의 집 문 앞까지 모셔다 드렸다. 문은 한참 뒤에야 열렸다.`, 'muted', mo); done(P, s, 'faded'); }
  else { say(P, '돌아서는 굽은 등을 오래 보았다.', 'muted', mo); done(P, s, 'cut'); }
};

// ===== 제자를 시기하는 스승 =====
ARC.시기 = function* (P, n, s, mo) {
  const { check, say, hurtMe, gainTrait, makeNpc, meet, fightAsk, addFame, repAdd, giveArt, J, addHook } = I();
  const lv = H.read(P, n), k = '사부';
  if (s.st === 0) {
    const sense = lv >= 2 ? ` 내가 칭찬받을 때마다 ${k}의 얼굴이 굳는다. 내 성취가 마음에 걸리는 것은 아닐까.` : lv >= 1 ? ` ${k}의 기분이 예전 같지 않다. 무엇이 마음에 걸리는 걸까.` : '';
    const opts = [['실력을 감추고 한발 물러선다', '수련이 더뎌진다'], ['더 매달려 가르침을 청한다', ''], ['다른 어른께 묻는다', '사부가 알면 서운해한다']];
    const c = yield ask(P, n, '사부의 눈길', `요즘 ${I().J(n.name, '은는')} 내가 초식을 펼치면 고개를 돌린다. 다른 제자들 앞에서 내 실수만 짚는다.${sense}`, opts, mo);
    echo(P, `${I().J(n.name, '이가')} 내 수련에 눈길을 주지 않았다.`, opts[c][0], mo);
    if (c === 0) { s.hide = true; P.flags.trainPen = { y: P.year + 1, mul: 0.85 }; say(P, '일부러 한 박자 늦게 칼을 냈다. 사부의 얼굴이 조금 풀렸다.', 'muted', mo); s.pride = Math.max(0, s.pride - 0.2); }
    else if (c === 1) { if (lv >= 1) { const g = grade(check(P, '성품', 55, 0, '청')); if (g >= 2) { bump(n, 8); s.pride -= 0.15; say(P, '고개를 숙이고 가르침을 청했다. 사부가 마지못해 손목을 잡아 주었다.', 'ok', mo); } else { s.pride += 0.15; say(P, '"벌써 다 아는 녀석이 뭘 더 묻느냐." 차가운 대답이 돌아왔다.', 'ng', mo); } } else { s.pride += 0.2; say(P, '더 매달릴수록 사부는 더 멀어졌다. 까닭을 알 수 없었다.', 'muted', mo); } }
    else { s.pride += 0.25; bump(n, -10); say(P, '다른 어른에게 묻는 것을 사부가 보았다. 아무 말도 하지 않았다.', 'muted', mo); }
    next(P, s, 1, 2); return;
  }
  if (s.st === 1) {
    const v = pick(P, s.pride > 0.6 ? ['누명', '심부름', '틀린 구결'] : ['심부름', '틀린 구결']);
    if (v === '심부름') {
      say(P, `${I().J(n.name, '이가')} 나 혼자 산채 근처로 약초를 캐러 보냈다. 다른 제자들은 둘씩 보냈다.`, 'act', mo);
      const foe = makeNpc(P, '산적 두목', [0, 1]);
      const r = yield* fightAsk(P, foe, '홀로 보낸 심부름', { lethal: true });
      if (!P.alive) return;
      if (r && r.win) { say(P, `돌아오니 ${n.name}의 얼굴이 하얘졌다. 살아 돌아올 줄 몰랐다는 얼굴이었다.`, 'muted', mo); s.seen = Math.max(s.seen || 0, 1); }
    } else if (v === '누명') {
      const c = yield ask(P, n, '사라진 비급', `장경각의 비급 한 권이 사라졌다. ${I().J(n.name, '이가')} 장로들 앞에서 나를 지목했다.${lv >= 1 ? ' 사부의 손끝이 떨리고 있었다.' : ''}`, [['결백을 밝힌다', '지략'], ['말없이 그대로 벌을 받는다', ''], ['사부를 의심한다고 말한다', '증거가 없으면 더 험해진다']], mo);
      echo(P, `${I().J(n.name, '이가')} 비급 도난을 내게 씌웠다.`, ['결백을 밝히려 했다', '말없이 벌을 받았다', '사부를 의심한다고 말했다'][c], mo);
      if (c === 0) { const g = grade(check(P, '지략', 60, lv * 5, '누명')); if (g >= 3) { say(P, `비급은 ${n.name}의 처소에서 나왔다. 장로들의 눈이 사부에게로 옮겨 갔다.`, 'big', mo); if (P.member) repAdd(P, P.member.fid, 10); done(P, s, 'exposed'); relSet(n, '원수', ['스승']); addHook(P, { k: '앙금', n, due: P.year + 3 + Math.floor(P.R() * 4), why: '누명이 드러난 일' }); return; } if (g === 2) say(P, '의심은 걷혔지만 비급은 끝내 나오지 않았다.', 'muted', mo); else { if (P.member) repAdd(P, P.member.fid, -10); say(P, '곤장을 맞고 석 달 동안 뒷산 땔감을 했다.', 'ng', mo); hurtMe(P, 1); } }
      else if (c === 1) { hurtMe(P, 1); s.pride -= 0.2; say(P, '곤장을 맞았다. 사부는 끝내 나를 보지 않았다.', 'ng', mo); }
      else { const g = grade(check(P, '지략', 75, lv * 8, '고발')); if (g >= 2) { say(P, `장로 하나가 ${n.name}의 처소를 뒤졌다. 비급이 거기 있었다.`, 'big', mo); done(P, s, 'exposed'); relSet(n, '원수', ['스승']); return; } if (P.member) repAdd(P, P.member.fid, -20); say(P, '스승을 모함한 제자라는 말이 산문 안에 돌았다.', 'ng', mo); }
    } else {
      const g = grade(check(P, '이해', 60, lv * 5, '구결'));
      if (g >= 2) { say(P, `${I().J(n.name, '이가')} 새로 일러 준 구결 한 줄이 이상했다. 기가 거꾸로 돈다. 일부러 틀리게 가르친 것이다.`, 'ng', mo); s.seen = 2; }
      else { say(P, `${I().J(n.name, '이가')} 일러 준 구결대로 운기하다 가슴이 꽉 막혔다. 한동안 피를 토했다.`, 'ng', mo); hurtMe(P, 2); }
    }
    next(P, s, 1, 3); return;
  }
  // 3단계: 끝맺음
  const opts = [['정면으로 따져 묻는다', ''], ['비무를 청한다', '사부와 겨룬다'], ['다른 스승을 찾는다', '사부와 멀어진다'], ['숙이고 기다린다', '']];
  const c = yield ask(P, n, '사부와 나', `더는 모른 척할 수 없다. ${I().J(n.name, '과와')} 나 사이에 금이 갔다.${lv >= 2 ? ' 사부가 내 성취를 말할 때마다 오래 침묵하는 것을 보았다. 그 침묵의 까닭을 직접 묻고 싶었다.' : ''}`, opts, mo);
  echo(P, `${I().J(n.name, '과와')} 나 사이에 금이 갔다.`, opts[c][0], mo);
  if (c === 0) {
    if (s.pride < 0.5 || lv >= 2) { say(P, `${I().J(n.name, '은는')} 오래 말이 없다가 고개를 떨궜다. "네 나이에 나는 너의 반도 못 됐다. 그게 견딜 수가 없었다." 그날 사부는 아껴 두던 절초를 처음으로 다 보여 주었다.`, 'big', mo); bump(n, 25); if (giveArt) giveArt(P, '다음 등급', n, `${n.name}에게서 끝내 전수받았다`); done(P, s, 'repent'); }
    else { say(P, `"감히 스승을 추궁하느냐." ${I().J(n.name, '은는')} 나를 문하에서 내쳤다.`, 'ng', mo); relSet(n, '원수', ['스승']); bump(n, -40); done(P, s, 'foe'); }
  } else if (c === 1) {
    const r = yield* fightAsk(P, n, '사부와의 비무', { spar: true });
    if (!P.alive) return;
    if (r && r.win) { addFame(P, 60); say(P, `${n.name}의 칼이 땅에 떨어졌다. 구경하던 제자들이 숨을 죽였다. 사부는 칼을 줍지 않고 돌아섰다.`, 'big', mo); relSet(n, '맞수', ['스승']); done(P, s, 'foe'); addHook(P, { k: '설욕적', n, due: P.year + 4 + Math.floor(P.R() * 4), why: '스승을 꺾은 일' }); }
    else { say(P, `졌다. ${I().J(n.name, '이가')} 처음으로 웃었다. "아직은 멀었다." 그 뒤로 사부는 다시 가르치기 시작했다.`, 'bond', mo); bump(n, 10); done(P, s, 'repent'); }
  } else if (c === 2) {
    const t = makeNpc(P, P.member ? '장로' : '은거한 노고수', [0, 1], { band: [Math.max(2, n.realm || 2), Math.min(5, (n.realm || 2) + 1)] }); t.age = 60 + Math.floor(P.R() * 15);
    if (P.member) { t.org = n.org; t.fid = n.fid; }
    meet(P, t, '스승'); t.bond = 30; relSet(n, '옛 스승', ['스승']); bump(n, -15);
    say(P, `${t.name}의 문하로 옮겼다. ${I().J(n.name, '은는')} 그날 이후 나를 모르는 사람처럼 대했다.`, 'path', mo); done(P, s, 'faded', 15);
  } else { s.pride -= 0.3; say(P, '고개를 숙이고 몇 해를 견디기로 했다.', 'muted', mo); done(P, s, 'faded', 10 + Math.floor(P.R() * 10)); }
};
// 세월이 흐른 뒤 늙은 사부의 마지막
AFTER.시기 = function* (P, n, s, mo) {
  const { say, giveArt } = I();
  if (s.end === 'foe' || s.end === 'exposed') { say(P, `${I().J(n.name, '이가')} 세상을 떠났다는 소식이 왔다. 마지막까지 내 이름은 입에 올리지 않았다고 한다.`, 'muted', mo); n.alive = false; return; }
  say(P, `늙은 ${I().J(n.name, '이가')} 사람을 보내 나를 불렀다. 머리맡에 낡은 책 한 권이 있었다. "네게 주려고 써 둔 것이다. 그때 주지 못했다."`, 'big', mo);
  bump(n, 20); if (giveArt && P.R() < 0.6) giveArt(P, '다음 등급', n, `${I().J(n.name, '이가')} 남긴 손글씨 구결로 익혔다`);
  s.end = 'forgiven';
};

// ===== 텃세와 신고식 =====
ARC.텃세 = function* (P, n, s, mo) {
  const { check, say, hurtMe, fightAsk, addFame, repAdd, gainTrait, money, addHook, J } = I();
  const lv = H.read(P, n), kid = P.age < 14;
  if (s.st === 0) {
    const rite = kid ? pick(P, ['새벽마다 계곡물 백 동이를 길어 오라', '한겨울 밤에 연무장 눈을 혼자 다 쓸라', '고참들 빨래를 한 달 동안 도맡으라']) : pick(P, ['독주 한 동이를 쉬지 않고 비우라', '밤새 산문 앞을 지키고 아침에 그대로 수련에 나오라', '고참들 앞에서 마보를 한 시진 버티라', '첫 달 녹봉을 고참들 술값으로 내놓으라']);
    const opts = [['묵묵히 그대로 견딘다', '체력·의지'], ['웃으며 넘긴다', '성품'], ['거절하고 맞선다', '겨루자는 말이 나올 것이다']] /* 물러서는 길이 「거절한다」로 잡혀 공통 수가 고참과의 겨루기로 이어지던 것(2026-12-22 4차 검수) */;
    const c = yield ask(P, n, '신고식', `${n.org || ''} 고참 ${I().J(n.name, '이가')} 다른 고참들을 등에 업고 말했다. "${rite}. 다들 그렇게 시작했다."${lv >= 1 ? ` ${I().J(n.name, '은는')} ${s.why === '자기도 그렇게 당했다' ? '자기가 당한 걸 그대로 되갚고 싶은 얼굴이다' : '나를 시험하는 게 아니라 짓누르려는 눈빛이다'}.` : ''}`, opts, mo);
    echo(P, `고참 ${I().J(n.name, '이가')} 신고식이라며 "${rite}" 했다.`, opts[c][0], mo);
    if (c === 0) {
      const g = grade(check(P, P.R() < 0.5 ? '체력' : '의지', 50, 0, '신고식'));
      if (g === 3) { s.respect = 2; bump(n, 15); say(P, '끝까지 해냈다. 고참 하나가 말없이 내 어깨를 쳤다.', 'ok', mo); }
      else if (g === 2) { s.respect = 1; say(P, '해냈다. 다음 날 온몸이 쑤셔 숟가락을 들지 못했다.', 'muted', mo); }
      else { s.respect = 0; say(P, P.walks ? '끝까지 버티지 못하고 쓰러졌다. 넘어지면서 무릎을 크게 찧어 한동안 절뚝거렸다. 고참들은 일으켜 주지 않고 웃었다.' : '쓰러졌다. 고참들이 웃었다. 그 웃음이 오래 귀에 남았다.', 'ng', mo); hurtMe(P, 1); }
    } else if (c === 1) {
      const g = grade(check(P, '성품', 55, lv * 5, '넉살'));
      if (g >= 2) { s.respect = 1; bump(n, 10); say(P, kid ? '넉살 좋게 받아넘기며 고참들 빨래 바구니부터 냉큼 들고 나섰다. 다들 웃고 말았다. 신고식은 흐지부지되었다.' : '넉살 좋게 받아넘기며 술 한 순배를 돌렸다. 신고식은 흐지부지되었다.', 'ok', mo); if (!kid) P.wealth = Math.max(0, P.wealth - 3); }
      else { s.respect = 0; bump(n, -5); say(P, '웃어넘기려다 더 미움을 샀다. "건방진 놈."', 'ng', mo); }
    } else {
      say(P, `"그럼 실력으로 보여 봐라." ${I().J(n.name, '이가')} 목검을 던졌다.`, 'act', mo);
      const r = yield* fightAsk(P, n, '고참과의 겨루기', { spar: true });
      if (!P.alive) return;
      if (r && r.win) { s.respect = 2; s.grudge = true; addFame(P, 10); say(P, `${I().J(n.name, '이가')} 바닥에 나뒹굴었다. 아무도 다시 신고식 이야기를 꺼내지 않았다. ${n.name}의 눈빛만 달라졌다.`, 'big', mo); bump(n, -15); }
      else { s.respect = 0; s.grudge = false; say(P, '졌다. 그날 밤 신고식은 두 배가 되었다.', 'ng', mo); hurtMe(P, 1); }
    }
    next(P, s, 1, 1); return;
  }
  if (s.st === 1) {
    if (s.respect >= 2 && !s.grudge) { say(P, `${I().J(n.name, '은는')} 그 뒤로 나를 아우처럼 대했다. 텃세는 거기서 끝났다.`, 'bond', mo); relSet(n, '벗'); bump(n, 15); done(P, s, 'friend'); return; }
    const what = pick(P, ['내 몫의 녹봉을 가로챈다', '궂은 순찰을 내게만 떠넘긴다', '윗선에 내 험담을 흘린다', '내 수련 자리를 빼앗는다']);
    const weak = pick(P, ['노름빚이 있다', '기루 출입이 잦다', '윗선 몰래 공금에 손을 댄다']);
    const opts = [['이를 악물고 그대로 참는다', ''], ['윗선에 알린다', '고자질쟁이 소리를 들을 수 있다'], ['목검을 집어 들고 맞선다', '겨룬다'] /* 「정면으로 맞선다」는 싸움 방식 물음으로 읽혀 이 장면에 대응 층이 붙지 않았다(2026-12-22 4차 검수) */, ...(lv >= 1 ? [[`약점을 쥔다`, `${I().J(weak, '은는')} 것을 안다`]] : [])];
    const c = yield ask(P, n, '텃세', `${I().J(n.name, '이가')} ${what}.${lv >= 2 ? ` 들어 보니 ${I().J(n.name, '은는')} ${s.why}.` : ''}`, opts, mo);
    echo(P, `${I().J(n.name, '이가')} ${what}.`, opts[c][0], mo);
    const t = opts[c][0];
    if (t === '이를 악물고 그대로 참는다') { if (P.R() < 0.4) gainTrait(P, '굽힐 줄 아는 허리', '참는 법을 배웠다.'); s.respect = (s.respect || 0) + 1; }
    else if (t === '윗선에 알린다') { const g = grade(check(P, '지략', 55, 0, '보고')); if (g >= 2) { say(P, `${I().J(n.name, '이가')} 문책을 받았다. 다른 고참들이 나를 슬슬 피하기 시작했다.`, 'muted', mo); s.grudge = true; } else { say(P, '윗선은 "고참 말을 들어라"고만 했다. 그날 밤 더 험한 꼴을 당했다.', 'ng', mo); hurtMe(P, 1); } }
    else if (t === '목검을 집어 들고 맞선다') { const r = yield* fightAsk(P, n, '고참과의 겨루기', { spar: true }); if (!P.alive) return; if (r && r.win) { s.respect = 3; s.grudge = true; say(P, `${I().J(n.name, '이가')} 이를 갈며 물러났다.`, 'big', mo); } else { say(P, '또 졌다.', 'ng', mo); hurtMe(P, 1); } }
    else { s.lever = weak; bump(n, -10); say(P, `${I().J(n.name, '을를')} 따로 불러 ${I().J(weak, '은는')} 것을 안다고 했다. 얼굴이 하얘졌다. 그 뒤로 내게 손대지 않았다.`, 'muted', mo); s.grudge = true; }
    next(P, s, 1, 3); return;
  }
  // 고참이 곤경에 빠진다
  const trouble = pick(P, ['임무에서 크게 다쳐 쫓겨날 처지가 되었다', '공금을 축낸 것이 드러나게 생겼다', '다른 세력과 시비가 붙어 목숨이 걸렸다']);
  const opts = [['도와준다', ''], ['못 본 척한다', ''], ['윗선에 그의 일을 낱낱이 고한다', '원수가 된다']];
  const c = yield ask(P, n, '고참의 곤경', `${I().J(n.name, '이가')} ${trouble}. 나를 괴롭히던 그 사람이 처음으로 나를 쳐다보지 못한다.`, opts, mo);
  echo(P, `${I().J(n.name, '이가')} ${trouble}.`, opts[c][0], mo);
  if (c === 0) {
    const g = grade(check(P, '성품', 45, 0, '도움'));
    if (g >= 2) { say(P, `${I().J(n.name, '을를')} 감싸 주었다. 그날 밤 ${I().J(n.name, '이가')} 술을 들고 찾아왔다. "나도 처음엔 너 같았다." 둘이 새벽까지 마셨다.`, 'bond', mo); relSet(n, g === 3 ? '의형제' : '벗'); bump(n, 40); done(P, s, 'saved'); addHook(P, { k: '보은', n, due: P.year + 2 + Math.floor(P.R() * 5), why: '곤경에서 감싸 준 일' }); }
    else { say(P, `도우려 했지만 일이 커졌다. ${I().J(n.name, '은는')} 결국 쫓겨났다. 떠나며 고개만 한 번 숙였다.`, 'muted', mo); bump(n, 20); done(P, s, 'faded'); }
  } else if (c === 1) { say(P, `${I().J(n.name, '은는')} 소리 소문 없이 사라졌다.`, 'muted', mo); n.alive = P.R() < 0.7; if (!n.alive) n.missing = true; done(P, s, 'ruined'); }
  else { say(P, `${n.name}의 일을 윗선에 낱낱이 고했다. 끌려 나가던 ${I().J(n.name, '이가')} 나를 돌아보았다.`, 'ng', mo); relSet(n, '원수'); bump(n, -50); done(P, s, 'foe'); addHook(P, { k: '앙금', n, due: P.year + 3 + Math.floor(P.R() * 5), why: '고참을 밀어낸 일' }); }
};

// ===== 아랫사람을 탐하는 윗사람(어른끼리) =====
ARC.색탐 = function* (P, n, s, mo) {
  const { check, say, money, addFame, fightAsk, repAdd, addHook, J } = I();
  const lv = H.read(P, n);
  const tgt = s.target || (s.target = 'me');
  if (s.st === 0) {
    const sense = lv >= 2 ? ` ${I().J(n.name, '이가')} 전에도 아랫사람을 그렇게 곁에 두었다가 내쳤다는 소문을 들었다. ${s.love}에 미친 사람이다.` : lv >= 1 ? ` ${n.name}의 눈길이 오래 머문다. 좋은 뜻만은 아닌 것 같다.` : '';
    // 셋 다 피하는 길이었다(원장 L-A019). 맞서는 길을 하나 둔다
    const opts = [['단호히 거절한다', '앙심을 품을 수 있다'], ['웃으며 피한다', '성품'], ['호의는 받되 선을 긋는다', '얻는 것도 있다. 위태롭다'], ['좌중이 다 듣게 손을 걷어 낸다', '체면을 꺾는다. 원한이 깊어진다']];
    const c = yield ask(P, n, '술자리의 손길', `${n.role} ${I().J(n.name, '이가')} 술자리마다 나를 옆자리로 부른다. 잔을 채워 주며 손이 어깨에 머문다. "내 곁에 있으면 앞길은 걱정 마라."${sense}`, opts, mo);
    echo(P, `${I().J(n.name, '이가')} 나를 곁에 두려 했다.`, opts[c][0], mo);
    if (c === 0) { s.spite = 2; say(P, `잔을 내려놓고 일어섰다. ${n.name}의 얼굴에서 웃음이 지워졌다.`, 'muted', mo); }
    else if (c === 3) { s.spite = 2; s.shamed = true; addFame(P, 15); say(P, `어깨에 얹힌 손을 걷어 내고 좌중이 다 듣게 말했다. "잔은 받겠습니다. 손은 거두십시오." 술자리가 조용해졌다. ${n.name}의 귀가 붉게 달아올랐다. 다음 날부터 사람들이 나를 다르게 보았다. ${J(n.name, '은는')} 나를 보지 않았다.`, 'ok', mo); }
    else if (c === 1) { const g = grade(check(P, '성품', 55, lv * 5, '처신')); s.spite = g >= 2 ? 0 : 1; say(P, g >= 2 ? '농으로 받아넘기고 자리를 빠져나왔다. 한동안은 이렇게 버틸 수 있을 것 같다.' : '피하려 할수록 더 집요해졌다.', g >= 2 ? 'ok' : 'muted', mo); }
    else { const g = grade(check(P, '지략', 60, lv * 5, '처신')); if (g >= 2) { const gain = 20 + P.age; P.wealth += gain; addFame(P, 20); say(P, `${n.name}의 호의로 좋은 일감과 ${money(gain)}이 들어왔다. 선은 넘지 않았다.`, 'ok', mo); s.spite = 0; /* 선을 지켜 냈으면 앙갚음이 오지 않는다(원장 L-A285) */ } else { say(P, `호의를 받은 값을 치르라는 말이 돌아왔다. 주변에서는 벌써 수군거린다.`, 'ng', mo); addFame(P, -20); s.spite = 2; } }
    next(P, s, 1, 1); return;
  }
  if (s.st === 1) {
    if (!s.spite) { say(P, `${n.name}의 관심이 다른 사람에게로 옮겨 갔다. 안도했다가, 그 사람이 걱정되었다.`, 'muted', mo); done(P, s, 'faded'); return; }
    const what = pick(P, ['내 일감을 끊었다', '내가 몸을 팔아 자리를 얻었다는 소문을 냈다', '내 벗을 핑계 삼아 문책했다']);
    // 2026-12-21: 누구에게나 같은 세 갈래였다. 나에게서 나오는 길을 덧붙인다(engine/events/act.js S.me): 셈 밝은 사람은 외상 장부를, 사문에 기댈 곳이 있으면 스승을, 겁 많은 사람은 자리 옮기기를
    const me = LIFE.ACT && LIFE.ACT.me ? LIFE.ACT.me(P) : {}, tea = P.bonds.find(b => b.alive && b.rels.includes('스승') && b !== n);
    const opts = [['이를 악물고 그대로 참는다', ''], ['다른 피해자를 찾아 함께 고발한다', '지략'], ['따로 불러 담판을 짓는다', '싸움이 날 수 있다']], ex = [];
    if (lv >= 1 && (me.sly || me.tongue || me.sharp)) ex.push(['ledger', ['기루 외상 장부부터 손에 넣는다', '지략. 들키면 더 큰 앙갚음']]);
    if (tea && P.member && !me.timid) ex.push(['teacher', [`스승 ${tea.name}께 털어놓는다`, '사문의 일이 된다']]);
    if (me.timid || me.frail) ex.push(['move', ['다른 자리로 옮겨 달라 청한다', '피하는 것도 길이다']]);
    for (const [, o] of ex.slice(0, 1)) opts.push(o); // 선택지는 넷까지
    const c = yield ask(P, n, '앙갚음', `${I().J(n.name, '이가')} ${what}.${lv >= 1 ? ` 기루 외상값이 산더미라는 말도 들린다.` : ''}`, opts, mo);
    echo(P, `${I().J(n.name, '이가')} ${what}.`, opts[c][0], mo);
    const exk = c >= 3 ? ex[c - 3][0] : null;
    if (exk === 'ledger') {
      const g = grade(check(P, '지략', 55, lv * 6, '장부'));
      if (g >= 2) { s.ledger = true; say(P, `기루 셈을 보는 늙은 장궤에게 술을 몇 번 샀다. ${I().J(n.name, '이가')} 그은 외상 장부의 베낀 쪽이 내 품에 들어왔다. 공금에서 나간 날짜와 꼭 맞았다.`, 'ok', mo); next(P, s, 1, 1); return; }
      say(P, `장궤가 입을 다물었다. 이튿날 ${I().J(n.name, '이가')} 나를 불러 웃으며 말했다. "기루엔 왜 갔느냐." 앙갚음은 더 매서워졌다.`, 'ng', mo); addFame(P, -10); next(P, s, 1, 2); return;
    }
    if (exk === 'teacher') {
      const g = grade(check(P, '성품', 50, (tea.bond || 0) / 10, '사문'));
      if (g >= 2) { say(P, `${I().J(tea.name, '은는')} 끝까지 듣고 아무 말 없이 일어섰다. 이레 뒤 ${I().J(n.name, '이가')} 다른 곳 일을 맡아 떠났다. 사문 어른들 사이에서 무슨 말이 오갔는지는 모른다.`, 'ok', mo); relSet(n, '원수', ['윗사람']); done(P, s, 'moved'); return; }
      say(P, `${I().J(tea.name, '은는')} 한숨을 쉬었다. "그분은 장로님들과 가깝다. 조금만 더 참아라." 참으라는 말이 가장 무거웠다.`, 'muted', mo); next(P, s, 1, 2); return;
    }
    if (exk === 'move') { say(P, '다른 자리로 옮겨 달라 청했다. 일은 고되고 녹은 박해졌지만, 그 사람의 눈길은 더는 닿지 않았다.', 'muted', mo); if (P.member) repAdd(P, P.member.fid, -3); done(P, s, 'fled'); return; }
    if (c === 1) {
      const g = grade(check(P, '지략', 60, lv * 6, '고발'));
      if (g >= 2) { say(P, `같은 일을 당한 사람이 셋이나 나섰다. ${I().J(n.name, '이가')} ${s.love === '남색' ? '남풍관' : '기루'}에 쏟아부은 돈이 공금이었다는 것까지 드러났다. ${I().J(n.name, '은는')} 자리에서 쫓겨났다.`, 'big', mo); addFame(P, 50); if (P.member) repAdd(P, P.member.fid, 10); relSet(n, '원수', ['윗사람']); done(P, s, 'exposed'); addHook(P, { k: '앙금', n, due: P.year + 3 + Math.floor(P.R() * 5), why: '자리에서 쫓겨난 일' }); return; }
      say(P, '나선 사람은 아무도 없었다. 다들 고개를 돌렸다.', 'ng', mo); addFame(P, -15);
    } else if (c === 2) {
      say(P, `${I().J(n.name, '을를')} 따로 찾아갔다.`, 'act', mo);
      const r = yield* fightAsk(P, n, '담판', {});
      if (!P.alive) return;
      if (r && r.win) { say(P, `${I().J(n.name, '은는')} 다시는 나를 건드리지 않겠다고 했다. 눈에는 독기가 남아 있었다.`, 'muted', mo); relSet(n, '원수', ['윗사람']); done(P, s, 'foe'); return; }
      addFame(P, -20); say(P, '윗사람에게 손을 댄 꼴이 되었다.', 'ng', mo);
    } else say(P, '이를 악물고 참았다. 일감은 줄고 소문은 남았다.', 'muted', mo);
    next(P, s, 1, 2); return;
  }
  // 몰락: 기루 빚에 허덕이는 그가 나를 찾는다
  const me = LIFE.ACT && LIFE.ACT.me ? LIFE.ACT.me(P) : {};
  const opts = [['덮어 준다', '빚을 하나 지운다'], ['세상에 알린다', ''], ['돈을 받고 입을 다문다', '남몰래 한 일']];
  // 장부를 쥔 사람이 무엇을 하느냐는 그 사람됨을 따른다(2026-12-21): 냉정하거나 사파면 그를 부리고, 공정하면 공금만 메우게 한다
  if (me.cold || me.sapa || me.ma) opts.push(['장부를 쥐고 그를 부린다', '그가 내 사람이 된다. 원한도 함께']);
  if (me.fair || (me.jeong && !me.cold)) opts.push(['공금을 메우는 조건으로 덮는다', '언변']);
  const c = yield ask(P, n, '몰락', `${n.name}의 ${s.love === '남색' ? '남풍관' : '기루'} 빚이 터졌다. 공금에 손댄 장부를 ${s.ledger ? '나는 이미 품에 쥐고 있었다' : '내가 쥐게 되었다'}. ${I().J(n.name, '이가')} 처음으로 내게 고개를 숙였다.`, opts, mo);
  echo(P, `${n.name}의 빚이 터졌다.`, opts[c][0], mo);
  if (opts[c][0] === '장부를 쥐고 그를 부린다') { say(P, `장부를 덮고 말했다. 앞으로 내 일에 그의 자리를 빌려 쓰겠다고. ${I().J(n.name, '은는')} 고개를 숙인 채 대답했다. "…알겠다." 그 뒤로 그는 내 말을 거스르지 못했다. 웃는 얼굴로.`, 'muted', mo); P.shade = (P.shade || 0) + 1; bump(n, -20); done(P, s, 'leashed'); addHook(P, { k: '앙금', n, due: P.year + 4 + Math.floor(P.R() * 5), why: '장부로 나를 부린 일' }); return; }
  if (opts[c][0] === '공금을 메우는 조건으로 덮는다') { const g = grade(check(P, '언변', 50, 0, '담판')); if (g >= 2) { say(P, `석 달 안에 공금을 메우면 장부는 불에 넣겠다고 했다. ${I().J(n.name, '은는')} 집을 팔아 기한 안에 메웠다. 장부는 약속대로 태웠다. 그 뒤로 그는 기루에 발을 끊었다.`, 'ok', mo); bump(n, 15); relSet(n, '은혜 입은 이', ['윗사람']); done(P, s, 'mended'); return; } say(P, `${I().J(n.name, '은는')} 기한을 넘겼다. 장부는 결국 윗사람들 손으로 넘어갔고, 그는 끝까지 내가 약속을 어겼다고 믿었다.`, 'ng', mo); relSet(n, '원수', ['윗사람']); done(P, s, 'ruined'); return; }
  if (c === 0) { say(P, `장부를 돌려주었다. "이 빚은 잊지 않겠다." 그 말이 진심인지는 모르겠다.`, 'muted', mo); relSet(n, '은혜 입은 이', ['윗사람']); if (LIFE.V3 && LIFE.V3.debt) LIFE.V3.debt(P, n, 'me', '장부'); bump(n, 30); done(P, s, 'saved'); addHook(P, { k: '보은', n, due: P.year + 2 + Math.floor(P.R() * 4), why: '장부를 덮어 준 일' }); }
  else if (c === 1) { addFame(P, 40); say(P, `장부를 윗사람들 앞에 펼쳤다. 사흘 뒤 ${I().J(n.name, '은는')} 자리에서 내려왔고, 빚쟁이들이 그 집 대문을 두드렸다. 길에서 마주친 ${I().J(n.name, '은는')} 나를 보고도 고개를 들지 않았다. 눈빛만은 꺼지지 않았다.`, 'big', mo); relSet(n, '원수', ['윗사람']); done(P, s, 'ruined'); }
  else { const g = 40 + P.age; P.wealth += g; P.shade = (P.shade || 0) + 1; say(P, `${money(g)}을 받고 장부를 태웠다.`, 'muted', mo); done(P, s, 'faded'); }
};

// ===== 기루에 빠진 벗 =====
ARC.기루 = function* (P, n, s, mo) {
  const { check, say, money, gainTrait, addHook } = I();
  const lv = H.read(P, n), place = s.love === '남색' ? '남풍관' : '기루';
  if (s.st === 0) {
    const ask0 = 10 + Math.floor(P.R() * 20) + P.age;
    const opts = [[`${money(ask0)}을 빌려준다`, ''], ['거절한다', ''], ['어디에 쓰는지 캐묻는다', '']];
    const c = yield ask(P, n, '돈을 빌리러 온 벗', `${I().J(n.name, '이가')} 돈을 빌리러 왔다. 눈 밑이 검고 옷에서 짙은 분 냄새가 난다.${lv >= 1 ? ` ${place}에 드나든다는 말이 사실인 것 같다.` : ''}`, opts, mo);
    echo(P, `${I().J(n.name, '이가')} 돈을 빌리러 왔다.`, opts[c][0], mo);
    if (c === 0) { const g = Math.min(P.wealth, ask0); P.wealth -= g; s.debt += g; bump(n, 5); s.enable = true; say(P, `${money(g)}을 내주었다. ${I().J(n.name, '이가')} 고맙다며 내 손을 덥석 잡았다. 손끝이 얼음장 같았다. 어디에 쓸지는 끝내 말하지 않았다.`, 'muted', mo); }
    else if (c === 1) { bump(n, -10); say(P, `${I().J(n.name, '은는')} 서운한 얼굴로 돌아갔다.`, 'muted', mo); }
    else { const g = grade(check(P, '성품', 50, lv * 5, '속 이야기')); if (g >= 2) { s.seen = 2; s.told = true; say(P, `${I().J(n.name, '이가')} 털어놓았다. ${place}의 ${s.love === '남색' ? '한 사내' : '한 여인'}에게 마음을 빼앗겼다고. 몸값을 치러 데려오겠다고. 이미 빚이 ${money(80 + P.age)}이라 한다.`, 'bond', mo); } else { bump(n, -5); say(P, '"네가 뭘 안다고." 문을 박차고 나갔다.', 'ng', mo); } }
    next(P, s, 1, 2); return;
  }
  if (s.st === 1) {
    const knows = lv >= 1 || s.told; /* 「끌고 나온다」만으로는 어디서 끌어내는지 알 수 없었다(2026-12-15 정독) */
    const opts = [[knows ? `${place}에서 끌어낸다` : '드나드는 곳을 찾아 끌어낸다', '몸싸움이 날 수 있다'], ['빚을 대신 갚아 준다', '큰돈'], ['손을 뗀다', '']];
    const c = yield ask(P, n, '빚', `${I().J(n.name, '이가')} 빚쟁이들에게 쫓긴다. ${n.org ? `${n.org}의 공금에도 손을 댔다는 말이 돈다.` : '집문서까지 넘어갔다고 한다.'}`, opts, mo);
    echo(P, `${I().J(n.name, '이가')} ${place} 빚에 쫓겼다.`, opts[c][0], mo);
    if (c === 0) { const g = grade(check(P, '의지', 55, s.told ? 10 : 0, '설득')); if (g >= 2) { say(P, `${place} 문 앞에서 ${n.name}의 멱살을 잡아 끌고 나왔다. 길바닥에 주저앉아 울었다.`, 'bond', mo); s.saved = true; bump(n, 15); } else { say(P, `${I().J(n.name, '이가')} 내 손을 뿌리쳤다. "내 일이다."`, 'ng', mo); bump(n, -10); } }
    else if (c === 1) { const need = 60 + P.age * 2, g = Math.min(P.wealth, need); P.wealth -= g; if (g >= need) { s.saved = true; bump(n, 30); say(P, `${money(g)}으로 빚을 막아 주었다.`, 'ok', mo); } else { bump(n, 10); say(P, `가진 ${money(g)}을 다 털었지만 모자랐다.`, 'muted', mo); } }
    else { bump(n, -5); say(P, '손을 뗐다. 마음이 편하지는 않았다.', 'muted', mo); }
    next(P, s, 1, 2); return;
  }
  if (s.saved && P.R() < 0.7) {
    say(P, `${I().J(n.name, '이가')} 다시 일어섰다. 술도 끊었다. 어느 날 내 집에 와서 빌려 간 돈을 한 푼도 빠짐없이 내려놓았다. "네가 아니었으면 나는 그 골목에서 죽었다."`, 'bond', mo);
    P.wealth += s.debt || 0; relSet(n, '의형제'); bump(n, 30); done(P, s, 'saved'); addHook(P, { k: '보은', n, due: P.year + 3 + Math.floor(P.R() * 5), why: '골목에서 끌어낸 일' });
  } else if (P.R() < 0.5) {
    say(P, `${I().J(n.name, '이가')} 강물에 떠올랐다는 소식이 왔다. 빚쟁이들 짓이라고도, 스스로 뛰어들었다고도 했다.`, 'ng', mo); n.alive = false; done(P, s, 'ruined');
    if (P.R() < 0.5) gainTrait(P, '사람을 잃어 본 마음', `${I().J(n.name, '을를')} 붙잡지 못했다.`);
  } else { say(P, `${I().J(n.name, '은는')} 빚을 피해 어디론가 사라졌다. 소식이 끊겼다.`, 'muted', mo); n.alive = false; n.missing = true; done(P, s, 'ruined'); }
};

// ---------- 새 특성 ----------
const ADD = [
  { n: '팔려 갔던 아이', e: '어린 날 팔려 가 남의 집 밥을 먹었다. 사람의 속을 빨리 읽지만 쉽게 믿지 않는다.', fx: { check: { 지략: 6, 이해: 4 }, bond: { rate: 0.9 } }, good: 1 },
  { n: '도망친 아이', e: '어린 나이에 집을 버리고 달아났다. 길 위에서 살아남는 법을 안다.', fx: { check: { 순발: 5, 도주: 10 } }, good: 1 },
  { n: '맞으며 자란 몸', e: '매를 견디며 자랐다. 아픔을 잘 참지만 큰 소리에 몸이 먼저 굳는다.', fx: { check: { 체력: 5, 정신력: -4 } }, good: 0 },
  { n: '인정에 목마름', e: '아무리 해도 눈길을 받지 못했다. 칭찬 한마디에 목숨을 건다.', fx: { check: { 의지: 4, 성품: -3 } }, good: 0 },
  { n: '굽힐 줄 아는 허리', e: '참고 숙이는 법을 배웠다. 윗사람 밑에서 오래 버틴다.', fx: { check: { 성품: 5 } }, good: 1 },
];
G.TRAITS_LIFE = G.TRAITS_LIFE || [];
for (const t of ADD) if (!G.TRAITS_LIFE.some(x => x.n === t.n)) G.TRAITS_LIFE.push({ id: 'hr_' + t.n, n: t.n, e: t.e, fx: t.fx, how: '인연', lose: '-', tier: '후천', c: '후천', good: t.good });

// ---------- 상대를 아는 일: 소문과 눈 ----------
// 싸우기 전, 이름난 상대는 강호에 말이 돈다. 많이 다니고 많이 아는 사람일수록 들은 것이 많다.
// 아는 사이거나 이미 알아본 상대는 따로 묻지 않는다. 알아야 상성에 맞는 무공으로 바꿔 잡는다
H.prefight = function (P, n, opts) {
  if (n.intel || n.styleKnown || (n.rels || []).length) return true;
  if (n.preY === P.year) return !!n.styleKnown; n.preY = P.year;
  if (P.age < 12) return false;
  const { say, J } = I(), w = H.worldly(P), eye = H.eye(P);
  const named = n.epithet || n.legend || (n.fame || 0) >= 1000 || n.title;
  const pHeard = !named && !n.org ? 0 : Math.max(0, Math.min(0.85, (w - 10) / 50 + (named ? 0.25 : 0) + (n.org ? 0.1 : 0))); // 이름 없는 칼잡이의 무공을 소문으로 미리 알 수는 없다(2026-12-09 143세 생 QA: 싸움마다 「객잔에서 들은 소문」)
  const pSeen = Math.max(0, Math.min(0.7, (eye - 80) / 60));
  const heard = P.R() < pHeard, seen = !heard && P.R() < pSeen;
  if (!heard && !seen) return false;
  n.styleKnown = true;
  if (opts && opts.quiet) return true;
  const STY = LIFE.STYLE_N || {}, ns = n.sty ? STY[n.sty] : null;
  if (heard) {
    const src = pick(P, P.age < 20 ? ['어른들 사이에 도는 말을 들은 적이 있다.', '함께 지내는 이들에게서 들은 말이 있었다.'] : (P.force || P.realm >= 5) ? ['아랫사람들이 미리 알아 온 것이 있었다.', '전에 들어 둔 이름이었다.'] : ['떠돌며 주워들은 이야기가 있었다.', '전에 객잔에서 들은 소문이 떠올랐다.', '아는 표사에게서 들은 적이 있다.', '강호를 다니다 보면 이름이 귀에 들어온다.']);
    const vice = n.sok && n.sok.k === '색탐' ? ' 색을 밝힌다는 말도 있다.' : n.sok && n.sok.k === '노름' ? ' 노름빚이 많다고 한다.' : '';
    const bits = [ns ? `${ns} 무공을 쓴다` : '', n.temper ? `성미는 ${n.temper.replace(/다$/, '다고 한다')}` : ''].filter(Boolean);
    if (!bits.length && !vice) bits.push(n.org ? `${n.org} 사람이라 한다` : '만만한 사람은 아니라 한다');
    // 싸울 때마다 「○○ 무공을 쓴다. 성미는…」 같은 틀이었다(원장 L-A004). 무공과 성미를 둘 다 알 때는 말꼴을 바꿔 쓴다
    const tw = n.temper && /다$/.test(n.temper) ? n.temper.replace(/다$/, '') : '';
    const forms = ns && tw ? [`${src} ${J(n.name, '은는')} ${bits.join('. ')}.`, `${src} ${ns} 무공을 익힌 사람이다. ${J(n.name, '을를')} 아는 이들은 ${tw}다고들 했다.`, `${src} ${J(n.name, '은는')} ${tw}다는 평을 듣는 사람이다. 손에 익은 것은 ${ns} 무공이라 한다.`] : [`${src} ${J(n.name, '은는')} ${bits.join('. ')}.`];
    say(P, `${pick(P, forms)}${vice}`, 'muted');
    if (eye >= 90) (P.studied = P.studied || {})[n.id || n.name] = Math.max((P.studied || {})[n.id || n.name] || 1, 1.05);
  } else say(P, `${pick(P, ['손목과 발 디딤을 보니', '칼을 쥔 손과 서는 자세를 보니', '걸음새와 어깨를 보니'])} ${ns ? ns + ' 무공을 쓰는 사람이다' : '만만한 상대는 아니다'}.`, 'muted');
  return true;
};
})(typeof window !== 'undefined' ? window : globalThis);
