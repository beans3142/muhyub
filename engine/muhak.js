// 무학의 성장(2026-12-07, docs/p2-traits-realms.md 1-4·3-15, docs/p3-arts.md 3장·9장, docs/p17-depth2.md 2-11)
//  T24 깨달음과 돌파를 장면으로: 돌파 판정(engine/life.js trainYear)이 장면이 붙는 해에는 판정을 미루고(MH.defer) 여기서 부른다.
//      벽 앞의 정체, 폐관, 호법, 심마, 깨달음의 계기(자연·싸움·스승의 말·죽음의 문턱)와 선택지, 대성공·한 뼘 모자람·실패의 갈래
//  T25 수련의 결(정·기·신)과 붙들 묘리(쾌·강·유·변)를 고른다. 결은 engine/edge.js focusOf가, 묘리는 싸움 상성(fight sMul)과
//      싸움 중 깨달음(engine/scene.js insightBeat)이 읽는다. 묘리 쪽 스탯은 G.ART_RULES.MURI의 stat이 해마다 조금씩 자란다
//  T26 삼류·이류 비급과 심법도 실전으로 다듬어진다(a.tq 누적 → a.tm 1~3단). 아무 무공 없이 싸워 온 손속이 무공이 된다
//  T27 스스로 세우는 무학: 여러 해의 일 「평생의 무공을 짓는다」(PROJECTS.create)에 해마다 장면을 얹고, 이름을 짓고, 제자에게 물려준다.
//      물려준 무공은 지난 생 기록(legendOf.taught)에 남아 다음 생에서 그 계보를 만난다
//  p2 3-15 특성 고유 규칙: 천무지체 한 시대 한 사람, 정체의 벽(한 경지), 꾸준함, 이중 단전, 위기에 강함, 임독 자연타통(관문 면제)
//  p17 2-11 「N성에 이르렀다」 줄에 20%로 붙는 한 구절
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const MH = LIFE.MH = {};
MH.stats = {}; MH.cfg = {}; // 측정용 끄개: noDefer·noDrift·noStyle·noTemper
const tally = k => { MH.stats[k] = (MH.stats[k] || 0) + 1; };
if (LIFE.ACHS) for (const a of ['벽 앞의 십 년', '호법의 은혜', '심마를 베다', '손속이 무공이 되다', '계보를 남기다']) if (!LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);
const pj = (w, p) => I().J(String(w), p).slice(String(w).length);
const has = (P, t) => I().hasTrait(P, t);

// ---------- 경지의 벽 ----------
const WALL = {
  2: { n: '초식에 내력을 싣는 일', t: '초식은 몸에 붙었는데 힘이 손목에서 끊긴다. 단전의 기운이 팔까지 오지 않는다.' },
  3: { n: '병기에 기를 두르는 일', t: '기운은 손끝까지 오는데 쇠붙이 앞에서 멎는다. 병기가 아직 내 몸이 아니다.' },
  4: { n: '기를 몸 밖으로 내는 일', t: '사람들이 「벽」이라 부르는 문이다. 기운이 끝에서 뻗어 나가야 하는데, 늘 끝에서 흩어진다.' },
  5: { n: '기운을 굳히는 일', t: '뻗어 나간 기운이 한 자를 못 가 풀어진다. 흐르는 물을 손으로 쥐려는 것 같다.' },
  6: { n: '세 단전을 하나로 꿰는 일', t: '정·기·신이 저마다 따로 논다. 몸은 늙어 가는데 기운은 아직 젊다. 둘이 어긋난다.' },
  7: { n: '천지와 숨을 맞추는 일', t: '내 기운과 바깥 기운 사이에 얇은 막이 있다. 그 막만 걷히면 된다는 것을 안다.' },
  8: { n: '삶과 죽음의 경계를 넘는 일', t: '여기서부터는 앞서 간 사람의 말이 없다. 길이 있는지조차 모른다.' },
};
const NATURE = [
  ['폭포', '폭포 아래 바위에 앉았다. 물은 바위를 깨지 않는데, 바위에는 물이 판 홈이 깊다.', '떨어지는 물소리가 어느 순간 멎은 듯했다. 물방울 하나하나가 따로 보였다.'],
  ['소나무', '벼랑 끝에 소나무 한 그루가 비스듬히 서 있었다. 바람이 칠 때마다 휘었다가 제자리로 돌아왔다.', '바람이 불자 몸이 소나무처럼 휘었다가 돌아왔다. 힘을 쓰지 않았는데 기운이 돌았다.'],
  ['눈', '밤새 눈이 내렸다. 소리 없이 쌓인 눈에 대나무 가지가 휘다가, 어느 순간 툭 털어 냈다.', '가지가 눈을 털어 내는 소리에 막혀 있던 기운이 한꺼번에 흘렀다.'],
  ['대장간', '산 아래 대장간에서 밤늦게까지 망치 소리가 났다. 달군 쇠가 물에 들어갈 때마다 쉭 하고 김이 올랐다.', '쇠가 물을 만나 단단해지듯, 흩어지던 기운이 한순간 식으며 굳었다.'],
  ['강', '강가에 앉아 떠내려가는 낙엽을 보았다. 바위에 걸린 잎은 맴돌고, 물길을 탄 잎은 멀리 갔다.', '기운을 밀지 않고 물길에 얹듯 흘려보냈다. 막혀 있던 자리를 기운이 돌아서 지나갔다.'],
  ['달', '보름달이 연못에 비쳤다. 바람이 불면 달이 깨지고, 바람이 자면 다시 둥글어졌다.', '마음이 잔잔해지자 연못의 달처럼 기운이 둥글게 모였다.'],
];
const MASTER_WORD = ['"막히거든 버려라. 버린 자리에 길이 난다."', '"너는 칼을 너무 꽉 쥔다. 새를 쥐듯 쥐어라. 세게 쥐면 죽고, 느슨하면 날아간다."', '"기운을 끌고 가지 마라. 앞에 길만 내 주면 기운이 알아서 간다."', '"벽은 넘는 것이 아니다. 벽이 너를 받아들일 때까지 기다리는 것이다."', '"초식을 외우지 마라. 초식이 너를 외우게 해라."'];

// 호법을 서 줄 만한 사람: 정이 깊은 산 사람(원수·적 말고)
function guardOf(P) {
  const l = (P.bonds || []).filter(b => b.alive && !b.gone && !b.captive && (b.bond || 0) >= 45 && !(b.rels || []).some(r => /원수|맞수|적/.test(r)) && (b.age == null || b.age >= 15));
  return l.sort((a, b) => (b.realm || 0) * 10 + (b.bond || 0) - ((a.realm || 0) * 10 + (a.bond || 0)))[0] || null;
}
// 심마로 나타날 것: 죽은 사람, 원수, 벤 사람들, 마기, 아니면 나 자신
function demonOf(P) {
  const i = I(), dead = (P.bonds || []).filter(b => !b.alive && (b.rels || []).some(r => /가족|스승|부모|아버지|어머니|배우자|정인|형|누이|벗/.test(r)));
  const foe = i.relPeople(P, ['원수'])[0];
  const l = [];
  if (dead.length) { const d = dead[dead.length - 1]; l.push({ k: 'dead', w: d.name, t: `어둠 속에서 ${d.name}${pj(d.name, '이가')} 걸어 나왔다. 마지막으로 본 그 얼굴 그대로였다. "왜 그때 오지 않았느냐."` }); }
  if (foe) l.push({ k: 'foe', w: foe.name, t: `${foe.name}의 웃음소리가 귓가에서 울렸다. "너는 평생 나를 못 넘는다." 눈을 감아도 그 얼굴이 보였다.` });
  if ((P.kills || 0) >= 5) l.push({ k: 'kill', w: '벤 사람들', t: `내 칼에 쓰러진 사람들이 줄지어 섰다. 얼굴이 기억나지 않는 사람도 있었다. 그게 더 무서웠다.` });
  if (i.qn && (i.qn(P).ma || 0) >= 30) l.push({ k: 'ma', w: '마기', t: '단전 깊은 곳에서 검붉은 기운이 속삭였다. "참지 마라. 다 베어 버리면 편해진다."' });
  l.push({ k: 'self', w: '나 자신', t: '내 얼굴을 한 사람이 맞은편에 앉아 있었다. "너는 여기까지다. 재능이 없는 걸 알지 않느냐."' });
  return i.pk(P, l.slice(0, 3));
}
// 이번 해의 계기
function ctxOf(P, b) {
  const i = I(), t = P.teacher;
  if (P.closed || P.plan === '폐관') return '폐관';
  if ((P.hurt || 0) >= 2) return '죽음';
  const lethal = ((P.cnt || {}).생사결 || 0) > 0 || (P.myoriWhy && Object.values(P.myoriWhy).some(v => v.y === P.year));
  if (lethal && P.R() < 0.7) return '싸움';
  if (t && t.alive && !t.gone && (t.bond || 0) >= 20 && P.R() < 0.55) return '스승';
  return '자연';
}
function foeName(P) { const w = P.myoriWhy && Object.values(P.myoriWhy).sort((a, b) => b.y - a.y)[0]; return w && w.y >= P.year - 1 ? w.who : null; }

// ---------- 돌파를 미루기 ----------
const st = P => P.flags.mhBrk || (P.flags.mhBrk = {});
MH.defer = function (P, fn, info) {
  if (!P.alive || info.to < 2 || !P._mhOn || MH.cfg.noDefer) return false; // trainYear를 따로 부르는 곳(검사 도구 등)에서는 미루지 않는다
  const s = st(P), k = 'n' + info.to, tries = s[k] = (s[k] || 0) + 1;
  let kind = null;
  if (tries === 1) kind = 'gate';
  else if ([4, 8, 13].includes(tries)) kind = 'stall';
  else if (info.to >= 5 && info.cue && !(s.lastY > P.year - 3) && P.R() < 0.5) kind = 'gate';
  if (!kind) return false;
  s.lastY = P.year;
  P._brk = { fn, info, kind, tries };
  return true;
};
// 돌파 보정: 정체의 벽(한 경지에서만 −25), 한 뼘 모자랐던 이듬해, 정체 장면이 정한 이듬해 보정
MH.breakAdj = function (P, to) {
  let v = 0;
  if (has(P, '정체의 벽')) { if (P.flags.wallR == null) P.flags.wallR = 2 + Math.floor(P.R() * 4); if (to !== P.flags.wallR) v += 25; }
  if (P.flags.mhNear === P.year) v += 3; // 2026-12-07 검산: 장면 보정이 쌓여 경지가 위로 쏠렸다(이류+ 36→42%). 장면 보정을 반쯤으로 줄였다(docs/검산-기록-2026-12-07.md 12장)
  const nb = P.flags.mhNext; if (nb && nb.y === P.year) v += nb.v;
  return v;
};
MH.gateFree = function (P, gate) {
  if (!/삼화취정/.test(gate || '') || !has(P, '임독 자연타통')) return false;
  I().say(P, `<b>삼화취정</b>의 관문 — 남들은 이 앞에서 임맥과 독맥을 뚫느라 몇 해를 보낸다. 내 몸은 태어날 때부터 그 길이 열려 있었다. 세 단전의 기운이 막힘없이 한 줄로 모였다.`, 'big');
  tally('gateFree'); return true;
};
MH.steady = (P, mul) => has(P, '꾸준함') ? 1 + (mul - 1) / 2 : mul;

// ---------- 해마다(trainYear 바로 뒤, 생성기) ----------
MH.after = function* (P, cnt) {
  if (!P.alive) return;
  if (P._brk) { const b = P._brk; P._brk = null; yield* (b.kind === 'stall' ? stallScene(P, b) : gateScene(P, b)); if (!P.alive) return; }
  yearDrift(P);
  if (wantDir(P)) { yield* dirScene(P); if (!P.alive) return; }
  temperYear(P);
  if (P._mhTemper) { const a = P._mhTemper; P._mhTemper = null; yield* temperScene(P, a); if (!P.alive) return; }
  if (wantStreet(P)) { yield* streetScene(P); if (!P.alive) return; }
  if (P.project && P.project.k === 'create') { yield* createYear(P); if (!P.alive) return; }
  if (wantTeach(P)) { yield* teachScene(P); if (!P.alive) return; }
  if (wantLineage(P)) { yield* lineageScene(P); if (!P.alive) return; }
  if (P.flags.cheonmuTaken && P.age === 16 && !P.flags.cheonmuSaid) { P.flags.cheonmuSaid = 1; I().say(P, `어릴 적 내 손목을 짚어 본 노인이 혀를 찼다고 한다. "몸이 아깝구나. 백 년만 늦게 났어도…" 그때는 무슨 말인지 몰랐다. 하늘은 같은 몸을 한 시대에 두 번 내리지 않는다고 한다. 이 시대의 그 몸은 ${P.flags.cheonmuTaken}의 것이었다.`, 'muted'); }
};

// 장면 하나: 계기 → 다가가는 법 → (절정 이상) 심마 → 판정 → 갈래
function* gateScene(P, b) {
  const i = I(), to = b.info.to, W = WALL[to], c = ctxOf(P, b), guard = guardOf(P), R = i.REALMS[to];
  tally('gate:' + c); tally('gateTo' + to);
  let intro;
  const nat = i.pk(P, NATURE);
  if (c === '폐관') intro = `문을 걸어 잠근 지 ${Math.max(1, P.closedYears || 1)}년째다. 밥은 하루 한 번 문 아래 구멍으로 들어온다. ${W.t} 오늘 밤, 그 막힌 자리가 손에 잡힐 듯했다.`;
  else if (c === '죽음') intro = `상처가 깊어 몇 날을 누워 있었다. 숨이 가늘어질 때마다 단전의 기운이 저절로 돌았다. 죽음의 문턱에서 보니, ${LIFE._in.J(W.n, '이가')} 이상하게 쉬워 보였다.`;
  else if (c === '싸움') { const f = foeName(P); intro = `${f ? `올해 ${f}${pj(f, '과와')} 목숨을 걸고 싸웠다.` : '올해 목숨을 걸고 싸운 일이 있었다.'} 그날 칼끝에서 무언가가 열릴 뻔했다. ${W.t} 그런데 그 감각이 아직 손바닥에 남아 있다.`; }
  else if (c === '스승') intro = `${P.teacher.name}${pj(P.teacher.name, '이가')} 내 수련을 한참 보다가 한마디 했다. ${i.pk(P, MASTER_WORD)} ${W.t} 그 말이 며칠째 머리를 떠나지 않았다.`;
  else intro = `${nat[1]} ${W.t} 그런데 오늘은 그 문이 조금 열려 있는 것 같았다.`;
  const opts = [['기운을 고르게 돌리며 때를 기다린다', '서두르지 않는다. 실패해도 크게 다치지 않는다', 'fore'], ['단숨에 벽을 민다', '넘기는 쉬워지지만, 실패하면 내상을 입는다', 'fore']];
  if (guard && c !== '죽음') opts.push([`${guard.name}에게 호법을 청한다`, '기운이 엇나가면 등에 손을 대 잡아 줄 사람이 있다', 'fore']);
  opts.push(['올해는 물러선다', '판정하지 않는다. 이듬해 조금 쉬워진다', 'fore']);
  const ch = yield { ask: `${R}의 문`, text: `<b>${W.n}</b>. ${intro}`, options: opts };
  const pick = opts[ch] ? opts[ch][0] : opts[0][0];
  i.say(P, intro, 'path');
  if (pick === '올해는 물러선다') { P.flags.mhNext = { y: P.year + 1, v: 3 }; i.say(P, '문 앞에서 숨을 고르고 물러났다. 벽은 도망가지 않는다.', 'muted'); tally('gate:wait'); return; }
  let extra = 0, rough = false, hob = null, cueX = false;
  if (pick.startsWith('기운을')) extra += 0;
  else if (pick.startsWith('단숨에')) { extra += 6; rough = true; }
  else if (guard) { hob = guard; extra += 3; }
  if (c === '자연' || c === '스승') extra += 1;
  if (c === '죽음') { extra += 3; cueX = to < 7; } // 화경·현경의 계기는 장면이 만들지 않는다(죽음의 문턱은 화경까지)
  // 심마: 절정 이상에서, 화경 이상이면 늘
  if (to >= 4 && (to >= 6 || P.R() < 0.5)) {
    const d = demonOf(P); tally('demon:' + d.k);
    const dch = yield { ask: '심마(心魔)', text: `기운이 막힌 자리를 두드리는 순간, 눈앞이 어두워졌다. ${d.t}`, options: [['마주 본다', '정신력이 버텨 주면 마음의 매듭이 풀린다', 'fore'], ['베어 버린다', '의지로 끊는다. 끊기지 않으면 더 깊이 박힌다', 'fore'], ['외면하고 기운만 돌린다', '덜 위험하지만 얻는 것도 적다', 'fore']].concat(hob ? [[`${hob.name}의 목소리를 붙든다`, '호법이 밖에서 부른다', 'fore']] : []) };
    i.say(P, d.t, 'ng');
    if (dch === 0) { const r = i.check(P, '정신력', 50 + to * 5, (P.apt.오성 - 50) / 4, '심마'); if (r.ok) { extra += 4; cueX = to < 6; i.say(P, d.k === 'self' ? '그 얼굴을 끝까지 보았다. 재능이 없다는 말은 틀리지 않았다. 그래도 여기까지 왔다. 그걸 인정하자 그 얼굴이 웃으며 흩어졌다.' : d.k === 'dead' ? `${d.w}에게 고개를 숙였다. "늦어서 미안합니다." 그 얼굴이 처음으로 웃었다. 그리고 흩어졌다.` : `${d.w}${pj(d.w, '을를')} 똑바로 보았다. 눈을 피하지 않자 그것은 생각보다 작았다.`, 'big'); tally('demon:win'); } else { extra -= 10; i.say(P, '끝내 그 눈을 마주 보지 못했다. 기운이 흔들렸다.', 'ng'); if (r.fum && !has(P, '심마')) i.gainTrait(P, '심마', '그날 본 것이 마음에 박혔다.'); tally('demon:lose'); } }
    else if (dch === 1) { const r = i.check(P, '의지', 48 + to * 4, 0, '심마'); if (r.ok) { extra += 3; i.say(P, '마음속에서 칼을 뽑아 그것을 베었다. 베인 자리에서 맑은 바람이 불었다.', 'big'); if (to >= 5) i.addAch(P, '심마를 베다'); tally('demon:cut'); } else { extra -= 6; i.say(P, '베었다고 생각했는데, 그것은 두 갈래로 갈라져 다시 웃었다.', 'ng'); tally('demon:cutFail'); } }
    else if (dch === 3 && hob) { extra += 2; i.say(P, `문밖에서 ${hob.name}${pj(hob.name, '이가')} 내 이름을 불렀다. 그 목소리를 밧줄처럼 붙잡고 어둠 밖으로 기어 나왔다.`, 'ok'); tally('demon:guard'); }
    else { extra -= 3; i.say(P, '눈을 감고 기운만 셌다. 그것은 사라지지 않았지만 다가오지도 않았다.', 'muted'); }
  }
  // 호법: 기운이 엇나가면 한 번 잡아 준다(판정을 한 번 다시 굴린다)
  const rr0 = P.flags.reroll || 0; if (hob) P.flags.reroll = rr0 + 1;
  const realm0 = P.realm;
  const r = b.fn(extra, cueX);
  if (hob && (P.flags.reroll || 0) > rr0) P.flags.reroll = rr0; // 쓰지 않은 호법의 손은 거둔다
  if (!P.alive) { tally('gate:dead'); return; }
  const up = P.realm > realm0;
  if (hob) { hob.bond = Math.min(100, (hob.bond || 0) + (up ? 10 : 6)); P.flags.hobeop = { id: hob.id, n: hob.name, y: P.year }; P.events.push(`${P.age}세에 ${hob.name}${pj(hob.name, '이가')} 돌파의 호법을 서 주었다`); i.addAch(P, '호법의 은혜'); }
  if (up) {
    tally('gate:up');
    const crit = r && (r.crit || r.margin >= 35);
    const after = { 폐관: '문을 열고 나오니 계절이 바뀌어 있었다. 문 앞에 쌓인 빈 그릇이 그동안의 날을 세고 있었다.', 죽음: '눈을 뜨니 상처의 통증이 멀게 느껴졌다. 죽음의 문턱에서 돌아오며 무언가를 하나 가지고 왔다.', 싸움: '그날 칼끝에서 열릴 뻔한 것이 이제 언제든 열린다.', 스승: `${P.teacher ? P.teacher.name : '스승'}${pj(P.teacher ? P.teacher.name : '스승', '은는')} 말없이 고개를 끄덕였다.`, 자연: nat[2] }[c];
    i.say(P, after, 'big');
    if (hob) i.say(P, `${hob.name}${pj(hob.name, '이가')} 밤새 등 뒤를 지켰다. 이 빚은 오래 남을 것이다.`, 'bond');
    if (crit) { tally('gate:crit'); i.aptUp(P, i.pk(P, ['오성', '근골', '심성']), 2); P.pur = Math.min(100, (P.pur || 80) + 5); i.say(P, `벽을 넘는 순간 몸이 한 번 더 바뀌었다. 탁한 기운이 땀구멍으로 빠져나가고, 머리가 맑아졌다. 남들이 넘은 벽과는 넘은 꼴이 달랐다.`, 'big'); }
    return;
  }
  if (!r) return;
  if (r.margin > -10 && !r.fum) { P.flags.mhNear = P.year + 1; tally('gate:near'); i.say(P, i.pk(P, ['한 뼘이 모자랐다. 문틈으로 그 너머가 보였다. 다음에는 열린다.', '거의 넘었다. 손끝이 벽 너머에 닿았다가 미끄러졌다.']), 'muted'); }
  else { tally('gate:fail'); i.say(P, { 폐관: '기운이 막힌 자리에서 맴돌다 흩어졌다. 문을 열고 나오는 걸음이 무거웠다.', 죽음: '기운이 막힌 자리를 지나지 못했다. 상처만 더 아팠다.', 싸움: '그날의 감각을 쫓았지만 손에 잡히지 않았다. 싸움 속에서 열린 문은 싸움 속에서만 열리는 것 같다.', 스승: '스승의 말을 몸으로 옮기지 못했다. 아는 것과 되는 것은 달랐다.', 자연: '보이는 것을 몸에 들이지 못했다. 기운은 다시 제자리를 맴돌았다.' }[c], 'muted'); }
  if (rough && r.margin < -15 && !r.fum) { i.hurtMe(P, 1, { kind: '내상', why: '벽을 억지로 밀다' }); i.say(P, '억지로 민 기운이 되돌아와 가슴을 쳤다.', 'ng'); }
}
// 벽 앞의 정체: 몇 해째 같은 벽에서 막혔을 때
function* stallScene(P, b) {
  const i = I(), to = b.info.to, W = WALL[to], t = P.teacher && P.teacher.alive && !P.teacher.gone ? P.teacher : null;
  tally('stall');
  const yrs = b.tries;
  const text = `${i.REALMS[to]}의 문 앞에서 ${yrs}년째다. ${W.t} ${yrs >= 8 ? '같이 수련하던 사람들 가운데 몇은 벌써 넘었다. 몇은 포기하고 산을 내려갔다.' : '해마다 같은 자리에서 같은 꼴로 막힌다.'} 이대로는 안 된다.`;
  const opts = [['문을 걸고 폐관한다', '이듬해 폐관한다. 바깥일은 오지 않는다', 'fore'], ['강호로 나가 계기를 찾는다', '이듬해 싸움과 사람 속에서 계기를 찾는다', 'fore']];
  if (t) opts.push([`${t.name}${pj(t.name, '을를')} 찾아가 묻는다`, '스승의 한마디가 벽을 허물지도 모른다', 'fore']);
  opts.push(['기초로 돌아가 처음부터 다시 닦는다', '올해는 넘기 어렵지만 이듬해 크게 쉬워진다', 'fore']);
  const ch = yield { ask: '벽 앞의 정체', text, options: opts };
  const pick = (opts[ch] || opts[0])[0];
  i.say(P, text, 'muted');
  let extra = 0;
  if (pick.startsWith('문을')) { P.flags.mhNext = { y: P.year + 1, v: 4 }; P.plan = '폐관'; i.say(P, '이듬해 봄에 문을 걸기로 했다. 쌀과 약재를 들여놓고, 문 아래 구멍을 뚫었다.', 'act'); tally('stall:closed'); }
  else if (pick.startsWith('강호로')) { P.trigger = Math.max(P.trigger || 0, 2); P.flags.mhNext = { y: P.year + 1, v: 2 }; i.say(P, '짐을 쌌다. 벽 앞에 앉아 있어서는 벽이 열리지 않는다. 칼을 맞대 봐야 안다.', 'act'); tally('stall:out'); }
  else if (t && pick.includes(t.name)) { extra += 5; t.bond = Math.min(100, (t.bond || 0) + 4); i.say(P, `${t.name}${pj(t.name, '은는')} 내 이야기를 다 듣고 한참 웃었다. ${i.pk(P, MASTER_WORD)} 그날 밤 그 말을 곱씹으며 기운을 돌렸다.`, 'path'); tally('stall:master'); }
  else { extra -= 10; P.flags.mhNext = { y: P.year + 1, v: 8 }; const m = i.mainArt(P); i.say(P, `${m ? `「${m.def.n}」의 첫 초식부터` : '마보부터'} 다시 시작했다. 아이 때 하던 것을 다시 하자니 낯이 뜨거웠다. 그런데 처음 배울 때는 보이지 않던 것이 보였다.`, 'path'); tally('stall:basic'); }
  if (yrs >= 10) i.addAch(P, '벽 앞의 십 년');
  b.fn(extra, false);
  if (P.alive && P.realm >= to) tally('stall:up');
}

// ---------- T25 수련의 결과 붙들 묘리 ----------
const DIR = { 정: ['정(精) — 몸을 닦는다', '살과 뼈를 쇠처럼. 맞아도 버티는 몸'], 기: ['기(氣) — 내공을 닦는다', '깊은 단전. 오래 싸워도 숨이 흐트러지지 않는다'], 신: ['신(神) — 뜻을 닦는다', '초식 너머의 뜻. 생각보다 칼이 먼저 간다'] };
const MY = { 쾌: ['쾌(快)', '먼저 닿는 칼. 부드러운 칼(유)을 이긴다'], 강: ['강(剛)', '무거운 힘. 변화가 많은 칼(변)을 부순다'], 유: ['유(柔)', '흘려보내는 손. 무거운 힘(강)을 꺾는다'], 변: ['변(變)', '끝을 정하지 않는 초식. 빠른 칼(쾌)을 헛치게 한다'] };
const BEAT = { 유: '강', 강: '변', 변: '쾌', 쾌: '유' };
const MURI_KEY = { 쾌: '쾌', 강: '강·중', 유: '유·원', 변: '변·환' };
const MYORI_OF = { 쾌: '쾌', 강: '중', 유: '수', 변: '변' };
function wantDir(P) {
  if (P.age < 14 || !P.arts.length || P.realm < 2) return false;
  if (!P.flags.trainDir) return true;
  return P.realm >= 4 && (P.flags.trainDirR || 0) < 4 && P.R() < 0.5;
}
function* dirScene(P) {
  const i = I(), m = i.mainArt(P), again = !!P.flags.trainDir, f = P.member && i.facDef(P.member.fid);
  const sAx = f && LIFE.EG && LIFE.EG.sectAxis ? LIFE.EG.sectAxis(f) : null;
  tally(again ? 'dir:again' : 'dir:first');
  const lead = again ? `${i.REALMS[P.realm]}에 이르고 보니, 지금까지 닦아 온 결이 이 위에서도 맞는지 다시 묻게 된다.` : `${i.REALMS[P.realm]}에 오르자 같은 초식을 하루 천 번 긋는 것만으로는 모자랐다. 무엇을 먼저 닦을지 정해야 한다.`;
  const sect = sAx ? ` ${f.n}에서는 ${DIR[sAx][0].split(' — ')[0]}부터 닦으라 가르친다.` : '';
  const ax = LIFE.EG && LIFE.EG.axes ? LIFE.EG.axes(P) : null;
  const opts = ['정', '기', '신'].map(k => [DIR[k][0], DIR[k][1] + (ax ? ` (지금 ${ax[k]})` : '') + (k === sAx ? ' · 사문의 결' : '') + (again && k === P.flags.trainDir ? ' · 지금 닦는 결' : ''), 'fore']);
  const ch = yield { ask: '수련의 결', text: lead + sect, options: opts };
  const k = ['정', '기', '신'][ch] || '신';
  const changed = again && k !== P.flags.trainDir;
  P.flags.trainDir = k; P.flags.trainDirR = P.realm;
  i.say(P, `${lead} ${DIR[k][0].split(' — ')[0]}부터 닦기로 했다. ${changed ? '닦던 결을 바꾸었다. 처음 몇 해는 손에 익지 않을 것이다.' : { 정: '새벽마다 젖은 모래 자루를 쳤다.', 기: '해 뜨기 전 두 시진을 가부좌로 보냈다.', 신: '같은 초식을 긋되, 칼끝이 아니라 그 뜻을 보았다.' }[k]}`, 'path');
  // 묘리
  const cur = m ? LIFE.styleOf(m.def) : null;
  const mopts = ['쾌', '강', '유', '변'].map(x => [MY[x][0], MY[x][1] + (x === cur ? ` · 「${m.def.n}」의 결` : ''), 'fore']);
  const mc = yield { ask: '붙들 묘리', text: `${m ? `「${m.def.n}」${pj(m.def.n, '은는')} ${LIFE.STYLE_N[cur]} 무공이다. ` : ''}초식이 백 가지라도 붙드는 이치는 하나여야 한다고 했다. 무엇을 붙들까.`, options: mopts };
  const y = ['쾌', '강', '유', '변'][mc] || cur || '쾌';
  P.flags.myPick = y; tally('my:' + y);
  i.say(P, `${MY[y][0]}의 이치를 붙들기로 했다. ${y === cur ? `「${m.def.n}」의 결과 같은 길이다. 초식과 이치가 서로를 받칠 것이다.` : m ? `「${m.def.n}」의 결과는 다르다. 초식 안에서 다른 이치를 찾는 길이라 더디지만, 그만큼 상대가 읽기 어렵다.` : ''}`, 'path');
  P.events.push(`${P.age}세에 ${DIR[k][0].split(' — ')[0]}의 결과 ${MY[y][0]}의 묘리를 붙들었다`);
}
MH.myoriPick = P => P.flags.myPick ? MYORI_OF[P.flags.myPick] : null;
MH.styleMul = function (P, used, ns) {
  const y = P.flags.myPick; if (!y || !used || MH.cfg.noStyle) return 1;
  let v = 1;
  if (LIFE.styleOf(used.def) === y) v *= 1.04;
  if (BEAT[y] === ns) v *= 1.04; else if (BEAT[ns] === y) v *= 0.98;
  if (v !== 1) tally('styleMul');
  return v;
};
// 고른 결과 묘리가 해마다 몸에 남는 것(engine/edge.js가 없을 때도 돈다)
function yearDrift(P) {
  if (MH.cfg.noDrift) return;
  if (P.realm < 1 || !P.arts.length || P.age < 14) return;
  const i = I(), sl = i.planSlots ? i.planSlots(P) : [], drill = sl.includes('수련') || sl.includes('폐관') || sl.includes('사문') || sl.includes('운기');
  if (!drill) return;
  const k = P.flags.trainDir;
  // 2026-12-07 검산: 결·묘리가 해마다 얹는 양을 반으로(끄개로 재 보니 이것만으로 이류+ 7%p가 올랐다)
  if (k === '정') { i.grow(P, '강골', 0.02); i.grow(P, '근력', 0.015); }
  else if (k === '기') { if (P.capa) P.qi = Math.min(P.capa, (P.qi || 0) + (i.REQQI[P.realm] || 1) * 0.02); }
  else if (k === '신') { P.real = Math.min(1000, (P.real || 0) + 2); i.grow(P, '수읽기', 0.015); }
  const y = P.flags.myPick, mr = y && G.ART_RULES && G.ART_RULES.MURI && G.ART_RULES.MURI[MURI_KEY[y]];
  if (mr) for (const s of mr.stat || []) i.grow(P, s, 0.015);
}

// ---------- T26 실전으로 다듬어지는 무공 ----------
const TQ = [120, 330, 900]; // 2026-12-07 검산: 80·220·600이면 일류 무인 대부분이 2~3단까지 다듬었다. 1.5배로 늦춤
function temperYear(P) {
  if (MH.cfg.noTemper) return;
  const i = I(), real = P.real || 0, last = P.flags.mhReal ?? real; P.flags.mhReal = real;
  const gain = Math.max(0, real - last) + ((P.cnt || {}).생사결 || 0) * 6;
  if (gain <= 0) return;
  const m = i.mainArt(P), h = i.heartArt(P);
  for (const a of [m, h]) {
    if (!a || a.lock || a.def.f === 'own' || i.gIdx(a.def.g) > 2 || i.s12(a) < 4) continue;
    a.tq = (a.tq || 0) + gain * (a === m ? 1 : 0.4) * (i.gIdx(a.def.g) === 0 ? 1.3 : 1);
    const lv = TQ.filter(x => a.tq >= x).length;
    if (lv > (a.tm || 0)) {
      a.tm = lv; tally('temper' + lv);
      if (lv === 3 && a === m && i.gIdx(a.def.g) <= 1) { P._mhTemper = a; continue; } // 이름을 새로 붙일지 묻는 것은 삼류·이류만
      const nm = a.def.n;
      i.say(P, (a.def.k === '심법' ? [null, `싸움 속에서 「${nm}」의 운기가 바뀌었다. 책에 적힌 대로가 아니라, 숨이 가쁠 때도 끊기지 않는 길로 기운이 돌았다.`, `「${nm}」${pj(nm, '은는')} 흔한 심법이다. 그런데 칼부림 속에서 몇 해를 돌리다 보니 내 몸에 맞는 길이 따로 생겼다.`, `「${nm}」의 구결 가운데 셋을 버리고 둘을 고쳤다. 이제 이 심법은 책보다 내 몸을 따른다.`][lv] : [null, `「${nm}」의 초식 하나를 고쳤다. 책에는 크게 휘두르라 했지만, 실전에서는 반만 휘둘러야 산다.`, `「${nm}」${pj(nm, '은는')} 이제 책과 다르다. 쓸데없는 겉멋이 빠지고, 사람을 쓰러뜨리는 수만 남았다.`, `「${nm}」의 초식은 이제 모양만 남았다. 같은 이름을 쓰는 다른 사람과 겨루면 서로 다른 무공처럼 보일 것이다. 칼부림 속에서 내 몸이 고쳐 쓴 무공이다.`][lv]) || `「${nm}」${pj(nm, '을를')} 실전으로 한 번 더 다듬었다.`, 'art'); // 단계를 건너뛰어도 빈 줄이 남지 않게
      P.events.push(`${P.age}세에 「${nm}」${pj(nm, '을를')} 실전으로 다듬었다(${lv}단)`);
    }
  }
}
function* temperScene(P, a) {
  const i = I(), nm = a.def.n, gi = i.gIdx(a.def.g), ng = Math.min(3, gi + 1), f = P.member && i.facDef(P.member.fid);
  tally('temperScene');
  const text = `「${nm}」${pj(nm, '은는')} ${i.GRADES[gi]} 무공이다. 저잣거리 책방에서도 구하는 흔한 것이다. 그런데 몇 해를 칼부림 속에서 쓰다 보니, 남은 초식은 책의 절반이고 그 절반도 모양이 다 바뀌었다. 이걸 아직도 ${LIFE._in.J('「' + nm + '」', '이라')} 불러야 할까.`;
  const opts = [['새 이름을 붙인다', `내 무공이 된다. ${i.GRADES[ng]}의 격을 갖추지만 다시 손에 익혀야 한다`, 'fore'], ['원래 이름을 그대로 둔다', '다듬은 손속은 그대로 남는다', 'fore']];
  if (f) opts.push([`${f.n}의 어른께 보인다`, '사문의 이름으로 남는다. 공을 인정받는다', 'fore']);
  const ch = yield { ask: '다듬어진 무공', text, options: opts };
  const pick = (opts[ch] || opts[1])[0];
  i.say(P, text, 'art');
  if (pick === '원래 이름을 그대로 둔다') { i.say(P, '이름이 무슨 상관이랴. 사람을 이기는 데는 이름이 필요 없다.', 'muted'); return; }
  const k = a.def.k, suf = /검/.test(k) ? '검' : /도/.test(k) ? '도' : k === '심법' ? '공' : /권/.test(k) ? '권' : /장/.test(k) ? '장' : /창/.test(k) ? '창' : /봉/.test(k) ? '봉' : /각/.test(k) ? '각' : k;
  const head = nm.replace(/(검법|도법|권법|장법|창법|봉법|각법|지법|조법|신법|보법|심법|공|법)$/, '').slice(0, 2);
  const names = [`실전${head}${suf}`, `백전${suf}법`, `${i.pk(P, ['야', '혈', '노', '광', '철', '단'])}${head.slice(0, 1)}${suf}`];
  let nn;
  if (pick.endsWith('보인다') && f) { nn = `${f.n.slice(0, 2)}${head.slice(0, 1)}${suf}`; i.say(P, `${f.n}의 장로가 내 초식을 끝까지 보았다. "흔한 「${nm}」에서 이걸 뽑아냈단 말이냐." 장로는 그 자리에서 이름을 지어 주었다 — 「${nn}」.`, 'path'); P.merit = (P.merit || 0) + 40; if (i.repAdd) i.repAdd(P, f.id, 5); }
  else { const ni = yield { ask: '무공의 이름', input: true, text: `「${nm}」에서 나온 내 손속에 이름을 붙인다.`, options: names.map(x => [x, '']) }; nn = typeof ni === 'string' && ni.trim() ? ni.trim().slice(0, 10) : names[ni | 0] || names[0]; }
  const s0 = i.s12(a);
  a.def = Object.assign({}, a.def, { n: nn, g: i.GRADES[ng], f: 'own', o: 'own', nx: null, pre: null, uq: null, tech: (G.ART_RULES.TECH || [])[ng] || a.def.tech, from: nm });
  a.sung = Math.max(0, s0 * 0.7) / 12 * i.artMax(a.def); a.tm = 1; a.tq = TQ[0];
  (P.flags.mhTempered = P.flags.mhTempered || []).push(nn); i.addAch(P, '손속이 무공이 되다'); // 「무공을 지은 자」(P.created)는 처음부터 지은 무공만 센다
  i.say(P, `「${nm}」에서 「${nn}」${pj(nn, '이가')} 나왔다. 이제 ${i.GRADES[ng]}의 무공이다. 겉멋을 버린 초식이라 손에 다시 붙이는 데 몇 해가 걸리겠지만, 그 끝은 책보다 멀다.`, 'big');
  P.events.push(`${P.age}세에 「${nm}」${pj(nm, '을를')} 실전으로 다듬어 「${nn}」${pj(nn, '으로')} 고쳐 세웠다`);
}
// 무공 없이 싸워 온 손속: 골목·싸움판에서 익힌 주먹이 무공이 된다
function wantStreet(P) {
  if (P.flags.mhStreet || P.age < 14 || P.age > 35 || (P.real || 0) < 60) return false;
  if (P.arts.some(a => !a.lock && (a.def.roles || [a.def.role]).includes('공격'))) return false;
  return P.R() < 0.25;
}
function* streetScene(P) {
  const i = I(); P.flags.mhStreet = P.year; tally('street');
  const kick = (P.st.순발 || 0) > (P.st.근력 || 0), k = kick ? '각' : '권';
  const text = `무공을 배운 적은 없다. 그래도 ${P.age < 18 ? '골목에서' : '장터와 부둣가에서'} 주먹다짐을 수없이 했다. 맞으면서 배운 것이 있다. ${kick ? '다리가 길면 먼저 차야 한다.' : '먼저 치는 놈이 이긴다. 맞을 때는 턱을 당긴다.'} 그 버릇들이 어느새 몸에 순서처럼 붙어 있었다.`;
  const ch = yield { ask: '몸에 붙은 손속', text, options: [['손속에 이름을 붙이고 다듬는다', '삼류지만 내 무공이 된다', 'fore'], ['그냥 주먹질일 뿐이다', '', 'fore'], ['제대로 된 무공을 찾아 나선다', '이듬해 배울 길을 찾는다', 'fore']] };
  i.say(P, text, 'muted');
  if (ch === 1) return;
  if (ch === 2) { P.trigger = Math.max(P.trigger || 0, 1); i.say(P, '주먹질로는 한계가 있다. 제대로 배워야 한다. 문파의 문을 두드리든 비급을 사든, 길을 찾기로 했다.', 'act'); return; }
  const tpl = (G.ARTS || []).find(d => d.f === 'free' && d.k === k && d.g === '삼류' && (d.roles || [d.role]).includes('공격'));
  if (!tpl) return;
  const nm = kick ? i.pk(P, ['막발차기', '골목각', '부둣가 발길질']) : i.pk(P, ['막손권', '골목권', '저잣거리 주먹', '개싸움권']);
  const def = Object.assign({}, tpl, { n: nm, f: 'own', o: 'own', nx: null, pre: null, uq: null, tg: [], from: '손속' });
  const a = i.learn(P, def, '몸에 붙은 손속을 초식으로 정리했다');
  if (a) { a.sung = Math.min(8, 2 + (P.real || 0) / 40) / 12 * i.artMax(def); a.tq = 30; (P.flags.mhTempered = P.flags.mhTempered || []).push(nm); i.addAch(P, '손속이 무공이 되다'); P.events.push(`${P.age}세에 싸움판에서 익힌 손속을 「${nm}」${pj(nm, '으로')} 정리했다`); }
}

// ---------- T27 스스로 세우는 무학 ----------
function* createYear(P) {
  const i = I(), pj0 = P.project, c = P.mhC && P.mhC.y0 === pj0.y ? P.mhC : (P.mhC = { y0: pj0.y, q: 0, root: null, done: {} });
  const m = i.mainArt(P); if (!m) return;
  const stage = pj0.prog;
  if (stage === 0 && !c.done.root) {
    c.done.root = 1; tally('create:root');
    const opts = [[`「${m.def.n}」에서 출발한다`, '익숙한 길. 단단하지만 크게 벗어나지 못한다', 'fore'], ['평생 맞선 상대들의 초식을 녹인다', (P.real || 0) >= 400 ? '싸워 온 만큼 재료가 많다' : '아직 싸운 경험이 모자라다', 'fore'], ['자연에서 본 것을 옮긴다', '이해가 깊어야 한다', 'fore']];
    const ch = yield { ask: '무공의 뿌리', text: `평생의 무공을 짓기로 했다. 종이를 펴 놓고 한참을 앉아 있었다. 무엇을 뿌리로 삼을 것인가.`, options: opts };
    if (ch === 1) { c.root = 'foe'; c.q += (P.real || 0) >= 400 ? 2 : 0; i.say(P, '나를 쓰러뜨릴 뻔했던 칼들을 하나씩 떠올려 종이에 그렸다. 그 칼들이 어디로 왔는지, 나는 어떻게 살았는지.', 'thread'); }
    else if (ch === 2) { c.root = 'nature'; const r = i.check(P, '이해', 60, P.enl * 5); c.q += r.ok ? 2 : 0; i.say(P, r.ok ? '물이 바위를 돌아가는 길, 바람이 대숲을 지나는 길을 그렸다. 그 길이 초식의 길과 겹쳤다.' : '산과 물을 오래 보았지만 종이 위에 옮겨지지 않았다.', 'thread'); }
    else { c.root = 'art'; c.q += 1; i.say(P, `「${m.def.n}」의 초식을 하나씩 뜯어 다시 맞췄다. 군더더기를 덜고, 이어지지 않던 곳을 이었다.`, 'thread'); }
    return;
  }
  if (stage >= 2 && !c.done.clash) {
    c.done.clash = 1; tally('create:clash');
    const h = i.heartArt(P), friend = guardOf(P);
    const opts = [['처음부터 다시 짠다', '한 해가 더 걸린다. 대신 단단해진다', 'fore'], ['어긋난 채로 밀어붙인다', '빨리 끝나지만 흠이 남는다', 'fore']];
    if (friend) opts.push([`${friend.name}에게 보여 준다`, '남의 눈이 내가 못 보는 것을 본다', 'fore']);
    const ch = yield { ask: '어긋남', text: `초식의 뼈대가 섰다. 그런데 ${h ? `「${h.def.n}」의 기운이` : '기운이'} 새 초식의 길을 따라 돌지 않는다. 셋째 초식에서 늘 기운이 끊긴다.`, options: opts };
    const pick = (opts[ch] || opts[1])[0];
    if (pick.startsWith('처음')) { c.q += 2; pj0.prog = Math.max(0, pj0.prog - 1); i.say(P, '그린 종이를 다 태웠다. 기운이 먼저 가는 길을 그리고, 그 위에 초식을 다시 얹었다.', 'thread'); }
    else if (friend && pick.includes(friend.name)) { c.q += 1; friend.bond = Math.min(100, (friend.bond || 0) + 5); i.say(P, `${friend.name}${pj(friend.name, '이가')} 셋째 초식을 보더니 고개를 갸웃했다. "왜 여기서 숨을 들이쉬어? 내쉬어야지." 그 한마디에 막힌 곳이 뚫렸다.`, 'bond'); }
    else { c.q -= 1; i.say(P, '셋째 초식은 억지로 이었다. 쓸 때마다 조금씩 기운이 샐 것이다.', 'muted'); }
    return;
  }
  if (stage >= 4 && !c.done.test) {
    c.done.test = 1; tally('create:test');
    const ch = yield { ask: '시험', text: '거의 다 되었다. 하지만 종이 위의 무공이 사람 앞에서도 무공일지는 아직 모른다.', options: [['실전에서 시험한다', '진짜 칼 앞에서 본다. 다칠 수 있다', 'fore'], ['대련으로 시험한다', '안전하지만 얻는 것이 적다', 'fore'], ['홀로 다듬는다', '이해가 받쳐야 한다', 'fore']] };
    if (ch === 0) {
      const n = i.makeNpc(P, i.pk(P, ['길목을 막은 산적 두목', '이름을 사겠다는 흑도의 고수', '도전장을 내민 낭인']), [0, 1]);
      i.say(P, `${n.name}${pj(n.name, '과와')} 칼을 맞댔다. 아직 이름도 없는 초식을 처음 사람 앞에서 냈다.`, 'act');
      const x = yield* i.fightAsk(P, n, '시험', { lethal: false }); if (!P.alive) return;
      if (x && x.win) { c.q += 2; i.say(P, '셋째 초식에서 상대의 칼이 허공을 갈랐다. 종이 위의 것이 사람 앞에서도 살아 있었다.', 'big'); }
      else { c.q -= 1; i.say(P, '종이 위에서는 빈틈이 없었는데, 사람 앞에서는 빈틈투성이였다. 고칠 곳이 열 군데 생겼다.', 'ng'); }
    } else if (ch === 1) { c.q += 1; i.say(P, '아는 이들과 대련하며 초식을 하나씩 내 보였다. 그들이 막는 자리마다 표시를 했다.', 'thread'); }
    else { const r = i.check(P, '이해', 65, P.enl * 5); c.q += r.ok ? 2 : 0; i.say(P, r.ok ? '홀로 천 번을 그었다. 천 번째에 초식들이 한 줄로 이어졌다.' : '홀로 다듬다 보니 같은 자리를 맴돌았다.', 'thread'); }
  }
}
const ROOT_FX = { foe: ['연환'], nature: ['선수'], art: [] };
const ROOT_NAME = { foe: ['백전', '파천', '혈로', '사투'], nature: ['청풍', '운해', '유수', '낙엽', '송운'], art: [] };
MH.createDone = function* (P) {
  const i = I(), m = i.mainArt(P); if (!m) return;
  const c = P.mhC || { q: 1, root: 'art' };
  const gi = Math.min(5, i.gIdx(m.def.g) + 1 + (c.q >= 5 ? 1 : 0), Math.max(1, P.realm - 1));
  const k = m.def.k, suf = /검/.test(k) ? '검법' : /도/.test(k) ? '도법' : k === '심법' ? '신공' : /권/.test(k) ? '권' : /장/.test(k) ? '장' : /창/.test(k) ? '창법' : /봉/.test(k) ? '봉법' : k + '법';
  const ep = P.epithet ? P.epithet.replace(/[「」]/g, '').slice(0, 2) : null;
  const roots = (ROOT_NAME[c.root] || []).concat(m.def.n.slice(0, 2));
  const names = [...new Set([ep && ep + suf, i.pk(P, roots) + suf, (P.surname || '') + '가' + suf, i.pk(P, ['무명', '일심', '귀원', '태허']) + suf].filter(Boolean))].slice(0, 4);
  tally('create:done'); tally('create:q' + Math.max(0, Math.min(6, c.q)));
  const ni = yield { ask: '무공의 이름', input: true, text: `여섯 해가 걸렸다. ${c.q >= 5 ? '처음 그린 것과는 전혀 다른, 그러나 훨씬 단단한 무공이 되었다.' : c.q <= 0 ? '흠이 남았다. 그래도 내 손으로 지은 무공이다.' : '종이 위의 초식들이 마침내 한 줄로 이어졌다.'} 이름을 지어야 한다.`, options: names.map(x => [x, '']) };
  const nm = typeof ni === 'string' && ni.trim() ? ni.trim().slice(0, 12) : names[ni | 0] || names[0];
  if (typeof ni === 'string' && ni.trim()) i.addAch(P, '이름을 짓다');
  const fx = [...new Set((m.def.fx || []).concat(c.q >= 3 ? ROOT_FX[c.root] || [] : []))];
  const def = Object.assign({}, m.def, { n: nm, g: i.GRADES[gi], f: 'own', o: 'own', nx: null, pre: null, uq: null, tech: (G.ART_RULES.TECH || [])[gi], fx, from: c.root, by: P.name });
  const a = i.learn(P, def, '여섯 해를 바쳐 지은 무공으로 익히기 시작했다');
  if (a && c.q >= 3) a.sung = Math.min(i.artMax(def) * 0.5, i.s12(m) * 0.3 / 12 * i.artMax(def)); // 지은 사람은 처음부터 조금은 안다
  P.created = (P.created || []).concat(nm); P.flags.mhOwn = nm;
  i.addAch(P, '무공 창안'); i.addFame(P, 2000 + 1000 * gi);
  i.say(P, `「${nm}」 — ${i.GRADES[gi]}의 무공이다. ${c.root === 'foe' ? '평생 맞선 칼들이 그 안에 있다.' : c.root === 'nature' ? '산과 물이 본 것이 그 안에 있다.' : `「${m.def.n}」의 뼈 위에 내 살을 붙였다.`} 강호에 내 이름이 붙은 무공이 하나 생겼다.`, 'big');
  P.events.push(`${P.age}세에 「${nm}」${pj(nm, '을를')} 지었다`);
  P.mhC = null;
};
// 후대 전수: 지은 무공을 제자·자식에게 물려준다
function ownDef(P) { const a = P.arts.find(x => x.def.f === 'own' && (P.created || []).includes(x.def.n) && !x.lock); return a ? a.def : null; }
function heirs(P) { const i = I(); return i.relPeople(P, ['제자', '자식', '양자', '진전제자']).filter(n => (n.age == null || n.age >= 14) && !(n.mhGot)); }
function wantTeach(P) {
  if (P.age < 38 || !ownDef(P) || P.R() > 0.15 || (P.flags.mhTeachY > P.year - 6) || (P.flags.mhTeachN || 0) >= 2) return false;
  return heirs(P).length > 0 || (P.age >= 60 && !P.flags.mhManual);
}
function* teachScene(P) {
  const i = I(), d = ownDef(P), l = heirs(P).slice(0, 3); P.flags.mhTeachY = P.year; P.flags.mhTeachN = (P.flags.mhTeachN || 0) + 1; tally('teach');
  const text = `「${d.n}」${pj(d.n, '을를')} 지은 지 여러 해. ${P.age >= 60 ? '머리가 희었다.' : '아직 힘은 남았지만,'} 내가 죽으면 이 무공도 함께 묻힌다. 누구에게 물려줄까.`;
  const opts = l.map(n => [`${n.name}에게 전한다`, `${(n.rels || [])[0] || '인연'}. 정 ${Math.round(n.bond || 0)}`, 'fore']).concat([['비급으로 적어 남긴다', '누군가 언젠가 찾을 것이다', 'fore'], ['아직은 아무에게도 주지 않는다', '', 'fore']]);
  const ch = yield { ask: '물려줄 사람', text, options: opts };
  i.say(P, text, 'path');
  if (ch < l.length) {
    const n = l[ch]; n.mhGot = d.n; n.arts = [d.n].concat(n.arts || []); n.g = Math.max(n.g || 0, i.gIdx(d.g) - 1); n.bond = Math.min(100, (n.bond || 0) + 12); n.afArt = undefined;
    (P.flags.mhTaught = P.flags.mhTaught || []).push({ art: d.n, to: n.name, y: P.year, def: d });
    i.say(P, `${n.name}${pj(n.name, '을를')} 연무장으로 불렀다. 첫 초식부터 마지막 초식까지, 그리고 셋째 초식에서 왜 숨을 내쉬는지까지 일러 주었다. ${n.name}${pj(n.name, '이가')} 무릎을 꿇고 받았다.`, 'bond');
    P.events.push(`${P.age}세에 「${d.n}」${pj(d.n, '을를')} ${n.name}에게 물려주었다`); i.addAch(P, '계보를 남기다'); i.addFame(P, 800);
  } else if (ch === l.length) { P.flags.mhManual = 1; (P.flags.mhTaught = P.flags.mhTaught || []).push({ art: d.n, to: null, y: P.year, def: d }); i.say(P, `밤마다 등불 아래서 「${d.n}」의 구결과 초식을 적었다. 다 적은 책을 기름종이에 싸 두었다.`, 'path'); }
  else i.say(P, '아직은 아니다. 물려받을 그릇이 보이지 않는다.', 'muted');
}
// 다음 생: 지난 생에 물려준 무공의 계보를 만난다
function wantLineage(P) {
  if (P.flags.mhLin || P.age < 16 || P.age > 50 || P.R() > 0.04) return false;
  return !!linOf(P);
}
function linOf(P) {
  const l = ((P.opts || {}).legends || []).filter(x => x.taught && x.taught.length && x.died < P.year && x.died > P.year - 300 && x.taught.some(t => t.def));
  return l.length ? l[Math.floor(P.R() * l.length)] : null;
}
function* lineageScene(P) {
  const i = I(), L = linOf(P); if (!L) return; P.flags.mhLin = 1; tally('lineage');
  const t = L.taught.find(x => x.def), d = t.def, gen = Math.max(1, Math.round((P.year - t.y) / 25));
  const who = i.makeNpc(P, `「${d.n}」의 ${gen}대 전인`, [0, 1]); who.arts = [d.n];
  const text = t.to ? `${who.name}${pj(who.name, '이가')} 연무장에서 낯선 초식을 펼치고 있었다. 셋째 초식에서 숨을 내쉬는 버릇이 묘하게 눈에 익었다. 물어보니 「${d.n}」, ${L.name}${pj(L.name, '이가')} 지어 ${t.to}에게 물려준 무공이라 했다. ${gen}대째 이어 온다고.` : `헌책방 구석에서 기름종이에 싼 책 한 권이 나왔다. 「${d.n}」 — ${L.name}${pj(L.name, '이가')} 지었다고 적혀 있었다. 첫 장을 넘기자 가슴 한쪽이 이상하게 저렸다.`;
  const ch = yield { ask: '이어진 계보', text, options: [['배움을 청한다', '왠지 처음 보는 무공 같지 않다', 'fore'], ['지나친다', '', 'fore']] };
  i.say(P, text, 'muted');
  if (ch !== 0) return;
  if (t.to) i.meet(P, who, '스승');
  const a = i.learn(P, d, `${t.to ? who.name + '에게서' : '그 책으로'} 익히기 시작했다`);
  if (a) { a.sung = Math.min(i.artMax(d) * 0.25, a.sung + i.artMax(d) / 12 * 2); i.say(P, '처음 배우는 초식인데 손이 먼저 길을 알았다.', 'big'); i.addAch(P, '전생과 마주치다'); }
}

// ---------- p17 2-11 「N성에 이르렀다」에 붙는 한 구절 ----------
const SUNG_LINE = {
  검: ['처마 낙숫물이 같은 자리를 파는 소리를 들으며 찌르기를 백 번 더 했다.', '바람에 날리는 버들잎을 칼끝으로 쫓다 보니 손목이 저절로 풀렸다.', '새벽 이슬에 젖은 칼날이 흔들리지 않을 때까지 버텼다.'],
  도: ['대장간 망치 소리의 박자에 맞춰 내리찍자 칼이 가벼워졌다.', '장작을 패다가 도끼날이 결을 타는 자리를 보았다.', '칼등의 무게로 베는 법을 알았다.'],
  손: ['파도가 바위를 치고 물러나는 것을 보고 주먹을 거두는 법을 배웠다.', '모래 자루가 터질 때까지 쳤다. 터진 자리에서 손이 힘을 빼는 법을 알았다.', '맞잡은 손바닥 사이로 기운이 지나가는 길이 보였다.'],
  각: ['개울의 징검돌을 건너뛰다 디딤발의 무게를 알았다.', '말뚝 위에서 하루를 버티고 내려오니 발끝이 가벼웠다.'],
  창: ['창대가 휘었다 돌아오는 힘을 허리로 받는 법을 알았다.', '물동이 위의 낙엽만 찌르는 수련을 마쳤다.'],
  암기: ['스무 걸음 밖 촛불 심지만 끄는 데 한 해가 걸렸다.', '던지기 전에 손끝이 먼저 거리를 재기 시작했다.'],
  경: ['제비가 처마를 스치는 각도를 따라 몸을 틀어 보았다.', '모래밭에 발자국이 얕아졌다.', '지붕 기와 한 장도 울리지 않고 건넜다.'],
  심: ['아궁이 불이 꺼지지 않게 바람을 조절하는 아낙을 보다가 숨을 고르는 법을 알았다.', '운기를 마치고 눈을 뜨니 촛농이 한 방울도 흐르지 않았다.', '숨 한 번에 기운이 단전을 두 바퀴 돌았다.'],
  지: ['콩알을 손가락으로 쪼개는 수련을 마쳤다.', '나뭇잎 한가운데만 꿰뚫는 데 석 달이 걸렸다.'],
  독: ['독초 일곱 가지의 냄새를 눈을 감고도 가려냈다.', '손끝에 독을 묻히고도 손이 떨리지 않았다.'],
  외: ['쇠막대가 등에 맞고 튕겨 나갔다.', '찬물에 몸을 담그고 한 시진을 버텼다.'],
};
const sungKey = k => /검/.test(k) ? '검' : /도|부/.test(k) ? '도' : /각/.test(k) ? '각' : /창|봉|편/.test(k) ? '창' : /암기/.test(k) ? '암기' : /경공|신법|보법/.test(k) ? '경' : /심법/.test(k) ? '심' : /지/.test(k) ? '지' : /독/.test(k) ? '독' : /외공/.test(k) ? '외' : '손';
MH.sungLine = function (P, a, mk) {
  if (!a || P.R() >= 0.2) return '';
  const l = SUNG_LINE[sungKey(a.def.k)] || SUNG_LINE.손, last = P.flags.mhSungL;
  let j = Math.floor(P.R() * l.length); if (l.length > 1 && last === l[j]) j = (j + 1) % l.length;
  P.flags.mhSungL = l[j]; tally('sungLine');
  return ' ' + l[j];
};

// ---------- p2 3-15 특성 고유 규칙 ----------
// 천무지체는 한 시대에 한 사람: 지난 생의 천무지체가 아직 살아 있는 해에 태어나면 그 몸을 받지 못한다
MH.birth = function (P) {
  if (!P.traits.some(t => t.n === '천무지체')) return;
  const L = ((P.opts || {}).legends || []).find(l => l.cheonmu && l.born <= P.start.y && l.died > P.start.y);
  if (!L) return;
  const t = P.traits.find(x => x.n === '천무지체');
  P.traits = P.traits.filter(x => x !== t); P.hidden = (P.hidden || []).filter(x => x !== t.id);
  P.flags.cheonmuTaken = L.name; tally('cheonmuTaken');
};
// 이중 단전: 둘째 심법이 따로 기운을 쌓는다(상극 충돌 없음). 단전 용량도 조금 넉넉하다
MH.secondDantian = function (P, h, base) {
  if (!has(P, '이중 단전') || !h || P.flags.crippled) return;
  const i = I(), h2 = P.arts.filter(a => a !== h && !a.lock && (a.def.roles || [a.def.role]).includes('심법')).sort((x, y) => i.gIdx(y.def.g) - i.gIdx(x.def.g) || y.sung - x.sung)[0];
  if (!h2) return;
  const NG = (G.ART_RULES && G.ART_RULES.NG) || [0.5, 0.8, 1, 1.5, 2, 2.5];
  const add = base * NG[i.gIdx(h2.def.g)] * 0.5, cap = (P.capa || 0) * 1.3;
  if (add <= 0 || P.qi >= cap) return;
  P.qi = Math.min(cap, P.qi + add); tally('dual');
  if (!P.flags.dualSaid) { P.flags.dualSaid = P.year; i.say(P, `「${h.def.n}」의 기운이 단전에 차는 동안, 그 아래 깊은 곳에서 「${h2.def.n}」의 기운이 따로 돌았다. 두 기운은 서로를 밀어내지 않았다. 단전이 둘인 몸이다.`, 'big'); }
};
// 위기에 강함: 크게 다쳤거나 한 수 위와 목숨을 걸 때 결단배율 ×1.1
MH.fightMul = function (P, n, opts, res) {
  if (!has(P, '위기에 강함')) return 1;
  if (!((P.hurt || 0) >= 2 || ((n && n.realm) || 0) > P.realm) || !(opts.lethal || res === '사생결단' || res === '동귀어진')) return 1;
  tally('crisis'); return 1.1;
};
})(typeof window !== 'undefined' ? window : globalThis);
