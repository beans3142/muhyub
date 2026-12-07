// 신병이기 고유 개체와 병기 종류(2026-12-07). LIFE.RL. 규칙: docs/p25-arms-trades.md 「신병이기와 병기 갈래」
// design.md: 신병이기는 이름·만든 이·이전 주인 기록이 있는 하나뿐인 물건이다. 빼앗기고 잃어버리고, 원수를 부른다.
//  1. 한 생의 강호에 신병이기가 다섯 자루 있다(P.relics). 이름, 종류, 만든 이, 만든 해, 거쳐 간 주인과 그 끝, 지금 쥔 사람.
//     P.weapon이 3(신병이기)이 되면 그 가운데 하나가 내 손에 온다(P.blade.relic). 처음 쥘 때 내력을 한 줄로 듣는다.
//  2. 쥐고 있으면: 옛 주인의 집안이 돌려 달라 하고, 도둑이 노리고, 고수가 탐내 결투를 건다. 마검은 살기를 부른다.
//     잃으면 P.weapon이 한 단계 내려가고, 어디 있는지 소문이 돌면 되찾으러 간다.
//  3. 쥐지 않았으면: 일류 이상에게 신병이기를 쥔 고수의 소문이 온다. 겨뤄 빼앗거나 값을 치른다.
//  4. 병기 종류↔병기술 갈래(p25): 주무공의 갈래(검·도·창)와 손에 쥔 병기 종류가 다르면 병기의 덕을 40%만 본다.
//     신병이기가 아닌 병기는 두 해가 지나면 맞는 종류로 바꿔 쥔다. 권·각 무공은 손에 감는 권갑으로 보고 깎지 않는다.
// 장르 관습(참고 자료 docs/p25-arms-trades.md): 명검에는 벼린 장인과 주인의 계보가 따라붙는다. 보검은 덕 있는 자를 고른다는 말,
//  주인을 해친다는 마검, 명검을 둘러싼 탈취와 결투는 무협의 흔한 줄기다. 이름은 고대 명검 이름 몇과 지어낸 이름을 섞는다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const RL = LIFE.RL = { stats: {} };
const S = (k, v = 1) => { RL.stats[k] = (RL.stats[k] || 0) + v; };
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const J = (w, p) => ['의', '에', '에게', '에서'].includes(p) ? String(w) + p : I().J(w, p);
const say = (P, t, c) => I().say(P, t, c || 'act', P.month);
if (LIFE.ACHS) for (const a of ['신병이기의 주인', '빼앗긴 칼을 되찾다']) if (!LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);

const KG = { 검: '검', 도: '도', 부: '도', 창: '창', 봉: '창', 편: '창', 권: '권', 장: '권', 조: '권', 지: '권', 각: '권', 퇴: '권' };
const TAIL = { 검: '검', 도: '도', 창: '창', 봉: '곤', 편: '편' };
const FRONT = { 검: ['태아', '용천', '청홍', '자전', '백홍', '현천', '유성', '청명', '추수', '설화'], 도: ['혈월', '파천', '단혼', '귀두', '광풍', '오호'], 창: ['용담', '파군', '뇌정', '백린'], 봉: ['여의', '금강', '혼천'], 편: ['구절', '흑룡', '비사'] };
const MAKER = ['구야자의 맥을 이은 장인', '이름 없는 산골 대장장이', '운철을 녹인 도사', '서역에서 건너온 장인', '황실 병장고의 명장', '마교의 혈로(血爐)를 지키던 장인'];
const END = ['결투에서 졌다', '늙어 칼을 내려놓았다', '잠든 밤에 독을 마셨다', '마두에게 쓰러졌다', '제자에게 물려주었다', '칼을 강에 던지고 사라졌다'];
function gen(P) {
  if (P.relics) return P.relics;
  const i = I(), legends = (G.NAMED || []).concat((P.opts && P.opts.legends) || []).filter(l => l.died < P.year - 5 && l.realm >= 4);
  const kinds = ['검', '검', '도', '창', '봉'], out = [];
  for (let k = 0; k < 5; k++) {
    const kind = kinds[k], used = new Set(out.map(r => r.n));
    let n = ''; for (let t = 0; t < 8 && (!n || used.has(n)); t++) n = pk(P, FRONT[kind]) + TAIL[kind];
    const made = P.year - 80 - Math.floor(P.R() * 400), owners = [];
    const m = Math.floor(P.R() * MAKER.length), curse = m === 5 || P.R() < 0.12;
    let y = made + 10;
    for (let o = 0, no = 1 + Math.floor(P.R() * 3); o < no; o++) {
      const lg = legends.filter(l => l.born < y && l.died > y)[0];
      const name = lg && P.R() < 0.4 ? lg.name : i.makeNpc(P, '옛 주인', [0, 0]).name;
      owners.push({ name, y, end: pk(P, END) }); y += 20 + Math.floor(P.R() * 60); if (y > P.year - 5) break;
    }
    const hn = i.makeNpc(P, '고수', [0, 0], { band: [4, 6], keep: true });
    out.push({ id: k + 1, n, kind, maker: MAKER[m], made, owners, holder: { name: hn.name, realm: Math.max(4, hn.realm), t: pk(P, ['정', '사', '중', '마']), place: i.nearPlace ? i.nearPlace(P, 400) : P.place }, curse, kin: P.R() < 0.6 });
  }
  return (P.relics = out);
}
RL.gen = gen;
const mine = P => { const b = P.blade; return b && !b.lost && b.relic ? (P.relics || []).find(r => r.id === b.relic) : null; };
RL.mine = mine;
RL.history = function (r) { return `${J(r.maker, '이가')} 벼렸다. ` + r.owners.map(x => `${x.name} — ${x.end}`).join(' · '); };

// P.weapon이 3이 되면 하나를 쥔다(얻은 사건이 무엇이든)
function bind(P, r, how) {
  const i = I(), b = P.blade;
  if (b && !b.relic && !b.lost) P.bladeOld = { kind: b.kind, name: b.name };
  r.prev = r.holder; r.holder = 'P'; r.owners.push({ name: P.name, y: P.year, end: null, me: true });
  P.blade = { kind: r.kind, name: r.n, born: P.year, broken: false, lost: false, kills: (b && b.kills) || 0, relic: r.id };
  P.weapon = 3; S('bind'); i.addAch(P, '신병이기의 주인');
  const last = r.owners[r.owners.length - 2];
  say(P, `${how || ''}손에 쥔 것은 「${r.n}」이다. ${J(r.maker, '이가')} 벼린 ${r.kind}. ${last ? `마지막 주인 ${J(last.name, '은는')} ${last.end}.` : ''} 칼집에서 반 치만 뽑았는데도 방 안이 서늘해졌다.`, 'big');
  P.events.push(`${P.age}세에 신병이기 「${r.n}」의 주인이 되었다`);
}
RL.bind = bind; // 보물 생성기(engine/treasure.js)의 신품 병기가 신병이기로 들어올 때
// 해마다 한 번(life.js 해 끝, 폐관·연계 이야기 중에도): 병기 갈래 맞추기와 신병이기 쥐기
RL.tick = function (P) {
  if (!P.alive || P.age < 10) return;
  bladeKindYear(P);
  if (P.weapon >= 3 && !mine(P)) {
    const rs = gen(P).filter(x => x.holder !== 'P' && x.holder !== 'sealed' && !x.gone), g = mainG(P), fit = rs.filter(x => KG[x.kind] === g);
    const x = (fit.length ? fit : rs)[0]; if (x) bind(P, x, '');
  }
};
RL.year = function* (P) {
  if (!P.alive || P.age < 14) return;
  const i = I(), r = mine(P);
  if (P.weapon >= 3 && !r) return; // 쥐는 것은 RL.tick이 맡는다
  if (P.captivity || P.jail || P.R() >= (r ? 0.1 : 0.05)) return;
  P.month = 2 + Math.floor(P.R() * 10);
  if (r) { const k = pk(P, r.curse ? ['claim', 'thief', 'covet', 'whisper'] : r.kin ? ['claim', 'thief', 'covet'] : ['thief', 'covet']); S('ev_' + k); yield* EV[k](P, r); return; }
  // 잃은 것의 소문
  const lost = (P.relics || []).find(x => x.lostBy === P.name && x.holder !== 'P' && !x.gone);
  if (lost && P.R() < 0.6) { S('ev_retake'); yield* retake(P, lost, true); return; }
  if (P.realm >= 4 && P.age >= 22 && P.R() < 0.45) { const c = gen(P).filter(x => x.holder !== 'P' && !x.gone); if (c.length) { S('ev_rumor'); yield* retake(P, pk(P, c), false); } }
};
const EV = {};
EV.claim = function* (P, r) {
  const i = I(), last = r.owners.filter(o => !o.me).slice(-1)[0] || { name: '옛 주인' };
  const n = i.makeNpc(P, `${last.name}의 ${pk(P, ['손자', '아들', '제자', '딸'])}`, [-1, 1]);
  const opts = [['돌려준다', `${J(`「${r.n}」`, '을를')} 잃는다. 이름이 난다`], ['겨뤄서 정하자고 한다', '생사결은 아니다. 지면 내준다'], ['값을 치르고 매듭짓는다', '은자 2,000냥']];
  const ch = yield* askI(P, '옛 주인의 집안', `${J(n.name, '이가')} 문 앞에 섰다. "${J(`「${r.n}」`, '은는')} 우리 ${J(last.name, '의')} 칼이오. ${J(last.name, '은는')} ${last.end}. 그 칼이 왜 그대 손에 있소."`, opts, P.wealth >= 2000 ? 2 : P.align >= 40 && P.R() < 0.3 ? 0 : 1, n);
  if (ch === 0) { lose(P, r, n.name, '돌려주었다'); r.lostBy = null; i.addFame(P, 1500); P.align += 3; say(P, `${J(n.name, '은는')} 칼을 받아 들고 오래 고개를 숙였다.`, 'ok'); return; }
  if (ch === 2 && P.wealth >= 2000) { P.wealth -= 2000; r.kin = false; say(P, `${J(n.name, '은는')} 은자를 받고 문서에 손도장을 찍었다. "할아버지도 그 칼이 칼집에서 썩기를 바라진 않을 거요."`, 'muted'); return; }
  const x = yield* i.fightAsk(P, n, '칼의 주인', { spar: true }); if (!P.alive) return;
  if (x.win) { r.kin = false; say(P, `${J(n.name, '은는')} 칼끝을 내리고 물러났다. "칼이 주인을 고른 모양이오."`, 'ok'); }
  else lose(P, r, n.name, '겨루기에 져서 내주었다');
};
EV.thief = function* (P, r) {
  const i = I(), ok = i.check(P, '수읽기', 55, P.realm * 3).ok;
  if (ok) { const n = i.makeNpc(P, '밤손님', [-1, 0], { band: [2, 4] }); say(P, '자정 넘어 기와 밟는 소리가 났다. 칼을 쥐고 일어났다.', 'act'); const x = yield* i.fightAsk(P, n, '도둑', { lethal: true }); if (P.alive && x.win) say(P, `복면을 벗기니 ${pk(P, ['흑점의 사람이었다', '이름난 대도였다', '어느 세가의 가노였다'])}. ${J(`「${r.n}」`, '을를')} 노리는 눈이 하나가 아니다.`, 'muted'); return; }
  const who = pk(P, ['흑점', '하오문', '이름 모를 대도']);
  lose(P, r, who, '도둑맞았다'); r.holder = { name: who, realm: 3, t: '사', place: i.nearPlace ? i.nearPlace(P, 250) : P.place };
  say(P, `아침에 눈을 뜨니 칼걸이가 비어 있었다. 창호지에 바늘구멍 하나. ${J(`「${r.n}」`, '이가')} 사라졌다.`, 'ng');
};
EV.covet = function* (P, r) {
  const i = I(), n = i.makeNpc(P, `${J(`「${r.n}」`, '을를')} 탐내는 고수`, [0, 1], { band: [Math.max(2, P.realm - 1), Math.min(7, P.realm + 1)] });
  const ch = yield* askI(P, '칼을 건 결투', `${J(n.name, '이가')} 객잔 마당에 칼을 꽂았다. "${J(`「${r.n}」`, '은는')} 그대에게 과분하오. 내 목과 그 칼을 걸고 겨룹시다."`, [['응한다', '생사결. 지면 칼을 잃는다'], ['피한다', '체면이 깎인다']], P.realm >= 3 ? 0 : 1, n);
  if (ch === 1) { P.fame = Math.round(P.fame * 0.95); say(P, `${J(n.name, '은는')} 등 뒤에서 비웃었다. "칼만 좋은 놈이군."`, 'muted'); return; }
  const x = yield* i.fightAsk(P, n, '칼을 건 결투', { lethal: true }); if (!P.alive) return;
  if (x.win) { i.addFame(P, 800); say(P, `「${r.n}」의 이름이 한 번 더 강호에 울렸다.`, 'ok'); } else lose(P, r, n.name, '결투에 져서 빼앗겼다');
};
EV.whisper = function* (P, r) {
  const i = I();
  const ch = yield* askI(P, '칼의 속삭임', `밤마다 ${J(`「${r.n}」`, '이가')} 칼집 안에서 운다. 꿈에 피 냄새가 난다. 칼을 쥐면 손이 먼저 사람의 목을 찾는다.`, [['칼을 봉인하고 다른 칼을 쓴다', '신병이기의 덕을 잃는다. 마음은 가라앉는다'], ['쥔 손에 더 힘을 준다', '광기가 쌓인다. 칼은 더 날카로워진다']], P.align >= 20 ? 0 : 1);
  if (ch === 0) { lose(P, r, P.name, '스스로 봉인했다'); r.holder = 'sealed'; r.lostBy = null; say(P, `${J(`「${r.n}」`, '을를')} 붉은 끈으로 묶어 궤짝 깊이 넣었다.`, 'muted'); return; }
  if (LIFE.MAD) LIFE.MAD.shock(P, 10, `「${r.n}」의 살기`); P.align -= 3; say(P, '칼자루를 쥔 손에 핏줄이 섰다. 칼이 웃는 것 같았다.', 'ng');
};
function lose(P, r, who, how) {
  const b = P.blade; r.holder = { name: who, realm: 4, t: '중', place: P.place }; r.lostBy = P.name; const me = r.owners.find(o => o.me && !o.end); if (me) me.end = how;
  if (b) { b.lost = true; }
  P.weapon = Math.min(P.weapon, 2); S('lost');
  if (P.bladeOld) { P.blade = { kind: P.bladeOld.kind, name: P.bladeOld.name, born: P.year, broken: false, lost: false, kills: 0 }; }
  P.events.push(`${P.age}세에 신병이기 ${J(`「${r.n}」`, '을를')} ${how}`);
}
// 되찾기·빼앗기
function* retake(P, r, mineOnce) {
  const i = I(), h = r.holder; if (!h || h === 'P' || h === 'sealed') return;
  const place = i.atText ? i.atText({ place: h.place }) : '';
  const opts = [['찾아가 겨룬다', `${h.name}. 생사결. 이기면 ${J(`「${r.n}」`, '을를')} 손에 넣는다`], ['값을 치르고 산다', '은자 15,000냥'], ['흘려듣는다', '']];
  const ch = yield* askI(P, mineOnce ? '잃은 칼의 소식' : '신병이기의 소문', mineOnce ? `${J(`「${r.n}」`, '이가')} ${place}의 ${J(h.name, '에게')} 있다는 소문이 들려왔다.` : `${place}의 ${J(h.name, '이가')} 신병이기 ${J(`「${r.n}」`, '을를')} 쥐고 있다는 말이 돈다. ${RL.history(r)}.`, opts, mineOnce ? 0 : P.wealth >= 15000 ? 1 : P.realm >= 4 && P.R() < 0.5 ? 0 : 2);
  if (ch === 2) return;
  if (ch === 1) { if (P.wealth < 15000) { say(P, '값이 모자랐다. 손만 비비고 돌아섰다.', 'muted'); return; } P.wealth -= 15000; bind(P, r, `${J(h.name, '에게')} 은자 만오천 냥을 치렀다. `); return; }
  const n = i.makeNpc(P, `「${r.n}」의 주인`, [0, 1], { band: [Math.max(2, Math.min(h.realm || 4, P.realm + 1)), Math.min(7, Math.max(h.realm || 4, P.realm + 1))], keep: true }); n.name = h.name; n.t = h.t;
  const x = yield* i.fightAsk(P, n, '신병이기', { lethal: true }); if (!P.alive) return;
  if (!x.win) { say(P, `「${r.n}」의 칼날이 내 칼을 받아 냈다. 물러설 수밖에 없었다.`, 'ng'); return; }
  if (mineOnce) i.addAch(P, '빼앗긴 칼을 되찾다');
  S(mineOnce ? 'retook' : 'seized'); if (!mineOnce) i.addFame(P, 600, P.align < 0 ? 'infamy' : 'fame');
  bind(P, r, mineOnce ? '되찾았다. ' : `${J(h.name, '을를')} 꺾고 빼앗았다. `);
}
function* askI(P, title, text, opts, auto, who) {
  let ch = auto;
  if (!P.auto) ch = yield Object.assign({ ask: title, text, month: P.month, options: opts.map(o => [o[0], o[1] || '', 'fore']) }, who ? { who } : {});
  if (!Number.isInteger(ch) || !opts[ch]) ch = 0;
  say(P, text, 'path'); say(P, `▸ ${opts[ch][0]}`, 'pick'); return ch;
}

// ---------- 병기 종류 ↔ 병기술 갈래 ----------
function mainG(P) { const m = I().mainArt && I().mainArt(P); return m ? KG[m.def.k] || null : null; }
RL.mainG = mainG;
function mismatch(P) {
  const b = P.blade; if (!b || b.lost || b.broken) return false;
  const g = mainG(P), bg = KG[b.kind]; if (!g || !bg) return false;
  if (g === '권') return !!b.relic; // 권·각은 권갑으로 본다. 신병이기는 손에 쥐어야 덕을 본다
  return g !== bg;
}
RL.mismatch = mismatch;
RL.weaponK = function (P) {
  const base = [1, 1.1, 1.25, 1.5][P.weapon] || 1;
  return mismatch(P) ? 1 + (base - 1) * 0.4 : base;
};
function bladeKindYear(P) {
  const b = P.blade; if (!b || b.lost) return;
  if (!mismatch(P)) { b.misY = null; return; }
  if (b.misY == null) { b.misY = P.year; S('mismatch'); if (b.relic) say(P, `${J(`「${b.name}」`, '은는')} ${b.kind}이고 내 손은 ${mainG(P) === '권' ? '맨손' : mainG(P)}의 무공을 쓴다. 칼이 손에 겉돈다.`, 'muted'); return; }
  if (b.relic || P.year - b.misY < 2) return;
  const g = mainG(P), kind = g === '도' ? '도' : g === '창' ? '창' : '검';
  const old = b.name || b.kind; Object.assign(b, { kind, name: null, born: P.year, misY: null }); S('switch');
  say(P, `${old ? `${J(`「${old}」`, '을를')} 벽에 걸어 두고 ` : ''}${J(kind, '을를')} 새로 쥐었다. ${kind}법을 쓰는 손에는 ${J(kind, '이가')} 맞다.`, 'muted');
}
RL.inv = function (P) {
  const r = mine(P); if (!r) return null;
  return { k: '병기', n: `「${r.n}」(신병이기 · ${r.kind})`, d: `${RL.history(r)}${mismatch(P) ? ' · 지금 무공과 갈래가 달라 덕을 덜 본다' : ''}${r.curse ? ' · 마검이라는 말이 있다' : ''}` };
};
})(typeof window !== 'undefined' ? window : globalThis);
