// 세력 종류마다 고유한 일(v3 설계 8.1). 행동판 「소속의 일을 본다」 칸에 들어간다.
// engine/life.js memberOffers가 이미 녹림·수채(통행세·약탈)·방회(보호비·구역)·살문(청부)·방(정보)·교(분타 습격·공물·배신자)·
// 표국(표행)·개방·관(체포·수색)·문파·세가(순찰·마두 쫓기·후배 가르치기)를 준다. 여기에는 그 표에 비어 있던 것만 둔다:
// 도문의 문파 대표 비무, 불문의 탁발과 면벽, 세가의 혼맥 자리와 가문 이름, 교의 교리 설파, 관의 장부와 뇌물, 방회의 빚 받기, 표국의 흑도 흥정.
// 고르는 값이 서로 다르게 했다: 이름을 얻으면 악명이나 원한이 따르고, 손이 깨끗하면 공이 더디다.
(function (G) {
const LIFE = G.LIFE;
const KA = LIFE.KA = {};
const I = () => LIFE._in;
KA.offers = function (P) {
  const m = P.member, V = LIFE.V3; if (!m || !V || P.age < 15 || m.kind === '객경') return [];
  const i = I(), f = i.facDef(m.fid); if (!f) return [];
  const k = V.kindOf(f), J = i.J, say = (t, c) => i.say(P, t, c || 'act', P.month), out = [];
  P.actUsed = P.actUsed || {};
  const add = (id, n, hint, go, cond = true) => { if (cond && !(P.actUsed['k_' + id] >= P.year - 1)) out.push({ n, hint, go: function* () { P.actUsed['k_' + id] = P.year; yield* go(); } }); };
  const rival = () => { const l = (G.FACTIONS || []).filter(x => x.id !== f.id && x.t === f.t && ['sect', 'clan'].includes(x.lad) && i.factionAlive && i.factionAlive(P, x.id)); return l.length ? i.pk(P, l) : null; };
  if (k === '문파') {
    const o = rival();
    add('rep_duel', '문파를 대표해 비무에 나선다', '이기면 문파의 이름, 지면 사문의 눈총', function* () {
      if (!o) return;
      const n = i.makeNpc(P, `${o.n}의 제자`, [-1, 1]); n.org = o.n; n.fid = o.id;
      say(`${J(o.n, '과와')} ${f.n}의 젊은 제자들이 해마다 겨루는 자리에 내가 나섰다. 사부와 사형들이 단 아래에서 지켜보았다. 맞은편에는 ${J(n.name, '이가')} 섰다.`);
      i.meet(P, n, '아는 사람');
      const res = yield* i.fightAsk(P, n, '문파의 이름을 건 비무', { spar: true, why: '비무' }); if (!P.alive) return;
      if (res && res.win) { P.merit += 8; i.addAch(P, '문파의 얼굴'); i.addFame(P, 50); i.repAdd(P, f.id, 4); say(`단 아래에서 ${f.n}의 사형들이 소리를 질렀다. 사부는 아무 말 없이 고개만 한 번 끄덕였다. 그것으로 충분했다.`, 'ok'); }
      else { P.merit = Math.max(0, P.merit - 3); say(`손을 거두고 예를 갖췄다. 돌아오는 길에 사형 하나가 내 어깨를 툭 쳤다. "내년엔 네가 이겨라." 사부는 저녁 수련을 한 시진 늘렸다.`, 'muted'); }
    }, P.realm >= 1 && P.realm <= 4 && !!o);
  }
  if (k === '불문') {
    add('alms', '탁발을 나선다', '마을을 돌며 시주를 받고 사람 사정을 듣는다', function* () {
      const c = i.check(P, '성품', 45);
      if (c.ok) { P.align = Math.min(100, (P.align || 0) + 2); P.merit += 3; i.addFame(P, 15); const n = i.makeNpc(P, '시주한 노파', [0, 0]); i.meet(P, n, '아는 사람'); say(`발우를 들고 아랫마을을 돌았다. ${J(n.name, '이가')} 보리밥 한 덩이를 담아 주며 아들이 군역에서 돌아오지 않는다고 했다. 염불을 한 번 해 주고 그 아들 이름을 외워 두었다.`, 'ok'); }
      else { P.merit += 1; say('발우가 반나절 내내 비었다. 흉년이라 문을 걸어 잠근 집이 많았다. 해 질 녘 개울가에서 물 한 바가지로 배를 채우고 산문으로 돌아왔다.', 'muted'); }
    });
    add('wall', '면벽으로 지난 업을 씻는다', '한 철 동굴에 든다. 악명이 옅어진다', function* () {
      const c = i.check(P, '의지', 50);
      const cut = Math.round((P.infamy || 0) * (c.ok ? 0.25 : 0.1));
      P.infamy = Math.max(0, (P.infamy || 0) - cut); if (c.ok) i.addAch(P, '면벽'); P.align = Math.min(100, (P.align || 0) + (c.ok ? 4 : 1));
      say(c.ok ? '한 철을 벽만 보고 앉았다. 처음 열흘은 베어 넘긴 얼굴들이 벽에 떠올랐다. 마지막 열흘에는 아무것도 떠오르지 않았다. 산문을 나서니 사람들이 나를 보는 눈이 조금 달라져 있었다.'
        : '벽 앞에 앉았지만 마음이 자꾸 산 아래로 내려갔다. 장로승이 지나가며 혀를 찼다. 그래도 한 철을 채우긴 했다.', c.ok ? 'ok' : 'muted');
    }, (P.infamy || 0) >= 60);
  }
  if (k === '세가') {
    const o = (G.FACTIONS || []).filter(x => x.id !== f.id && x.lad === 'clan' && x.t === f.t);
    add('match', '혼맥 자리에 나간다', '다른 세가의 자제와 얼굴을 익힌다. 집안의 기대가 따른다', function* () {
      if (!o.length) return;
      const of = i.pk(P, o), n = i.makeNpc(P, `${of.n}의 자제`, [-1, 0], { sex: P.sex === 'm' ? 'f' : 'm' }); n.org = of.n; n.fid = of.id;
      const c = i.check(P, '풍모', 45);
      i.meet(P, n, '아는 사람'); n.bond = (n.bond || 0) + (c.ok ? 12 : 2);
      say(c.ok ? `어른들끼리 차를 마시는 동안 ${of.n}의 ${J(n.name, '과와')} 정원 연못가를 걸었다. 말이 의외로 잘 통했다. 돌아오는 수레에서 집안 어른이 웃었다. "그 집에서 다시 보자는 기별이 올 게다."`
        : `${of.n}의 ${J(n.name, '은는')} 내 인사를 받고 고개만 까딱했다. 어른들의 웃음이 어색하게 길어졌다. 돌아오는 수레에서 집안 어른은 한마디도 하지 않았다.`, c.ok ? 'bond' : 'muted');
      if (c.ok) i.repAdd(P, of.id, 3);
    }, o.length > 0 && P.age <= 35 && !(P.bonds || []).some(b => b.alive !== false && (b.rels || []).some(r => ['배우자', '혼약'].includes(r))));
    add('name', '가문 이름으로 시비를 누른다', '가문 이름이 통하면 쉽다. 대신 밖에서는 오만하다는 말이 돈다', function* () {
      const c = i.check(P, '위압', 40, Math.min(20, (f.prestige || 0) / 5));
      if (c.ok) { P.merit += 4; i.addFame(P, 10); i.addFame(P, 15, 'infamy'); say(`${f.n} 땅의 장터에서 객잔 주인과 낭인들이 칼부림 직전이었다. 내가 가문 이름을 대자 낭인들이 칼을 거두었다. 등 뒤에서 누군가 "세가 ${P.age >= 40 ? '어른' : P.sex === 'f' ? '아가씨' : '도령'}께서 또 납셨군" 하고 중얼거렸다.`, 'ok'); }
      else { const n = i.makeNpc(P, '떠돌이 낭인', [0, 1]); say(`가문 이름을 댔지만 낭인 ${J(n.name, '은는')} 침을 뱉었다. "이름으로 칼을 막을 수 있으면 해 보시오."`); const r = yield* i.fightAsk(P, n, '가문의 체면', { parley: true }); if (!P.alive) return; if (r && r.talked) say(`장터 사람들이 숨을 죽이고 지켜보다가 하나둘 흩어졌다. 칼을 뽑지 않고 끝낸 일을 두고 ${f.n}답다는 말이 나왔다.`, 'ok'); else if (r && r.win) { P.merit += 2; say(`${J(n.name, '은는')} 땅에 떨어진 칼을 주워 들고 물러났다. 객잔 주인이 고개를 숙였다. 이름이 아니라 손으로 누른 시비였다.`, 'ok'); } else say(`장터 사람들이 다 보는 앞에서 밀렸다. ${f.n}의 이름이 그날 술자리마다 안주로 올랐다.`, 'ng'); }
    });
  }
  if (k === '교') {
    add('preach', '교리를 설파한다', '교도 마을과 변방 장터에서. 사람이 모이면 공, 관부 눈에 띄면 화', function* () {
      const c = i.check(P, '풍모', 45, (P.flags.cuZeal || 0) * 2);
      if (c.ok) { P.merit += 6; i.addFame(P, 20, 'infamy'); if (P.force) P.force.men = (P.force.men || 0) + 2; say('변방 장터 우물가에서 성화의 가르침을 외쳤다. 처음엔 비웃던 짐꾼들이 해 질 녘에는 말없이 귀를 기울였다. 사흘 뒤 셋이 교도 마을로 찾아왔다. 굶주린 얼굴들이었다.', 'ok'); }
      else { P.merit += 1; say('가르침을 외치자 장터 사람들이 슬금슬금 흩어졌다. 관아 포졸 둘이 멀찍이서 나를 지켜보았다. 더 머물렀다가는 일이 커질 것 같아 그날 밤 장터를 떠났다.', 'muted'); }
    });
  }
  if (k === '관') {
    add('ledger', '장부를 맞춘다', '어긋난 셈을 찾으면 공. 누구 셈인지 알면 곤란해진다', function* () {
      const c = i.check(P, '학식', 45);
      if (!c.ok) { P.merit += 1; say('밤새 장부를 넘겼지만 어긋난 곳을 찾지 못했다. 상관은 장부를 덮으며 "됐네" 하고 말았다.', 'muted'); return; }
      i.addAch(P, '장부의 구멍'); const n = i.makeNpc(P, '창고를 맡은 관원', [-1, 0]); n.fid = f.id; n.org = f.n;
      const ch = yield { ask: '비어 있는 군량', text: `군량 장부에서 쌀 수십 섬이 비었다. 창고를 맡은 ${J(n.name, '이가')} 손댄 자리다. ${J(n.name, '은는')} 상관의 처남이다.`, who: n, options: [['그대로 올린다', '공이 크다. 상관의 눈 밖에 난다'], ['조용히 메우게 한다', '빚을 하나 받아 둔다'], ['못 본 척한다', '아무 일 없다']] };
      if (ch === 0) { P.merit += 10; P.align = Math.min(100, (P.align || 0) + 3); i.meet(P, n, '원수'); say(`장부를 그대로 위에 올렸다. ${J(n.name, '은는')} 곤장을 맞고 파직되었다. 상관은 그 뒤로 내 인사를 받지 않았다.`, 'ok'); }
      else if (ch === 1) { P.merit += 3; i.meet(P, n, '아는 사람'); n.bond = (n.bond || 0) + 15; n.owes = P.year; say(`${J(n.name, '을를')} 불러 장부를 보여 주었다. 얼굴이 하얗게 질렸다. 한 달 안에 쌀이 다시 채워졌다. ${J(n.name, '은는')} 이 일을 잊지 않겠다고 했다.`, 'bond'); }
      else say('장부를 덮었다. 내 일이 아니라고 생각하기로 했다. 그날 밤 잠이 쉽게 오지 않았다.', 'muted');
    });
    add('bribe', '청탁을 받는다', '상인이 은자를 내민다. 받으면 재물, 들키면 파직', function* () {
      const amt = 3 + (P.member.rank || 0) * 2, n = i.makeNpc(P, '청탁하러 온 상인', [0, 0]);
      const ch = yield { ask: '청탁', text: `${J(n.name, '이가')} 밤에 찾아와 보자기를 풀었다. 은자가 반짝였다. 세금을 조금만 낮춰 달라는 말이었다.`, who: n, options: [['받는다', '재물. 들키면 곤장과 파직'], ['돌려보낸다', '손은 깨끗하다'], ['받고 위에 알린다', '공. 상인 쪽에 원한']] };
      if (ch === 0) { P.wealth += amt; P.align = Math.max(-100, (P.align || 0) - 3); if (P.R() < 0.2) { P.merit = Math.max(0, P.merit - 15); i.addFame(P, 20, 'infamy'); P.hurt = Math.max(P.hurt || 0, 1); say(`은자를 받았다. 석 달 뒤 감찰이 내려왔다. 곤장 스무 대를 맞았다. 그동안 쌓은 공은 장부에서 붉은 줄로 지워졌다.`, 'ng'); } else say(`은자를 받았다. ${J(n.name, '은는')} 고개를 깊이 숙이고 돌아갔다. 장부에는 아무것도 남지 않았다.`, 'muted'); }
      else if (ch === 1) { P.align = Math.min(100, (P.align || 0) + 2); say('보자기를 다시 묶어 돌려주었다. 상인은 머쓱하게 웃으며 나갔다. 문간에서 한 번 돌아보더니, 다른 집 등불이 켜진 쪽으로 걸어갔다.', 'ok'); }
      else { P.merit += 6; i.meet(P, n, '원수'); n.jail = P.year + 3; /* 끌려간 사람은 옥에 있다. 풀려나기 전에 「끝을 본다」가 뜨지 않는다(원장 L-A464) */ say(`은자를 증좌로 삼아 위에 올렸다. ${J(n.name, '은는')} 끌려가며 나를 노려보았다.`, 'ok'); }
    });
  }
  if (k === '방회') {
    add('debt', '빚을 받으러 간다', '말로 받으면 깔끔하다. 주먹을 쓰면 악명이 붙는다', function* () {
      const n = i.makeNpc(P, '빚진 객잔 주인', [-1, 0]);
      const ch = yield { ask: '빚 받기', text: `${f.n}에 빚을 진 ${J(n.name, '이가')} 석 달째 이자를 못 냈다. 객잔 뒷방에 앓는 아이가 누워 있다.`, who: n, options: [['말로 받아 낸다', '언변. 덜 받을 수 있다'], ['손가락 하나를 받아 간다', '방의 법대로. 악명'], ['이번 달은 내 돈으로 메운다', '재물이 든다. 형님들 눈총']] };
      if (ch === 0) { const c = i.check(P, '언변', 45); if (c.ok) { P.merit += 4; say(`${J(n.name, '은는')} 아내의 비녀를 팔아 이자를 냈다. 원금은 가을까지 미뤄 주었다.`, 'ok'); } else { P.merit = Math.max(0, P.merit - 2); say('반나절을 앉아 있었지만 받아 온 건 엽전 몇 닢이었다. 형님이 혀를 찼다.', 'muted'); } }
      else if (ch === 1) { P.merit += 6; i.addFame(P, 30, 'infamy'); P.align = Math.max(-100, (P.align || 0) - 4); i.meet(P, n, '원수'); say(`방의 법대로 했다. 비명이 객잔 밖까지 들렸다. 그날 이후 그 거리 사람들은 나를 보면 길을 비켰다.`, 'ng'); }
      else { const c = Math.min(P.wealth || 0, 2); P.wealth -= c; P.align = Math.min(100, (P.align || 0) + 2); i.meet(P, n, '은혜 입은 이'); say(`내 돈으로 이자를 메웠다. 형님은 "물러 터졌다"고 했다. ${J(n.name, '은는')} 그 뒤로 내 밥값을 받지 않았다.`, 'bond'); }
    });
  }
  if (k === '표국') {
    add('haggle', '흑도와 길을 흥정한다', '산채에 길세를 내고 싸움을 피한다', function* () {
      const c = i.check(P, '수읽기', 45, (P.fame > 300 ? 10 : 0));
      if (c.ok) { P.merit += 5; P.wealth += 1; say('산채 어귀에서 두령과 술잔을 나눴다. 길세를 반으로 깎는 대신 표기에 산채 이름을 함께 걸어 주기로 했다. 그 해 그 고갯길에서는 칼을 뽑을 일이 없었다.', 'ok'); }
      else { P.merit = Math.max(0, P.merit - 2); P.wealth = Math.max(0, (P.wealth || 0) - 1); say('두령은 길세를 두 배로 불렀다. 실랑이 끝에 다 내고 지나갔다. 국주가 장부를 보고 한숨을 쉬었다.', 'muted'); }
    });
  }
  return out;
};

// 수배를 내리는 길(v3 설계 8.2): 시간 말고도 자수·옛 사람의 중재·공을 세워 사면·(교는) 동문을 바친다.
// 수배가 다 풀리면 그 세력은 다시 나를 받을 수 있다(shutOut을 이 단계로 바꿈). 교는 공을 세우거나 동문을 바쳐야만 다시 받는다.
// 고정 악명(넷째 단계)은 내려가지 않는다.
KA.clearHeat = function (P, fid, admit) {
  const H = P.flags.heat; if (H) delete H[fid];
  if (!admit) return;
  if (P.flags.apostate && P.flags.apostate.fid === fid) P.flags.apostate = null;
  if (P.flags.expelled === fid) P.flags.expelled = null;
  if (P.flags.shut) P.flags.shut = P.flags.shut.filter(x => x !== fid);
  (P.flags.pardon = P.flags.pardon || []).push(fid);
};
KA.heatOffers = function (P) {
  const V = LIFE.V3, H = P.flags.heat; if (!V || !H || P.age < 15) return [];
  const i = I(), J = i.J, say = (t, c) => i.say(P, t, c || 'act', P.month), out = [];
  P.actUsed = P.actUsed || {};
  for (const fid of Object.keys(H)) {
    const h = H[fid], f = i.facDef(fid); if (!f || !h || h.lv < 1 || h.lv >= 4 || (P.member && P.member.fid === fid)) continue;
    if (P.actUsed['heat_' + fid] >= P.year - 1) continue;
    const k = V.kindOf(f), cult = k === '교', W = V.HEAT_WORD[h.lv];
    const down = (n, admit) => { h.lv = Math.max(0, h.lv - n); h.y = P.year; if (!h.lv) { KA.clearHeat(P, fid, admit); return true; } return false; };
    const mark = function* (go) { P.actUsed['heat_' + fid] = P.year; yield* go(); };
    // 자수: 벌을 받고 풀려난다. 세력마다 벌이 다르다
    const PUN = { 교: ['형당에 끌려가 사흘 밤낮 매를 맞았다. 경맥 몇 줄이 끊어지는 소리를 들었다.', 3], 녹림: ['채주 앞에 무릎을 꿇었다. 칼끝이 새끼손가락 하나를 가져갔다.', 2], 수채: ['뱃전에 묶여 밤새 물에 잠겼다 들렸다 했다.', 2], 방회: ['방주 앞에서 손가락 하나를 내놓았다.', 2], 암: ['살막은 자수를 받지 않는다고 했다. 대신 내가 받은 청부의 값을 모두 내놓게 했다.', 1], 관: ['곤장 서른 대를 맞고 옥에서 한 철을 났다.', 2], 세가: ['사당 앞에서 회초리를 맞았다. 족보에는 다시 이름이 올랐지만 붓 자국이 남았다.', 1], 문파: ['산문 앞에서 무릎을 꿇었다. 계율당이 매를 들었고, 한 철 면벽이 따랐다.', 1] };
    const pun = PUN[k] || [`${f.n}에 스스로 걸어 들어가 벌을 받았다.`, 1];
    out.push({ n: `${f.n}에 스스로 걸어 들어간다`, hint: `${J(W, '을를')} 벌로 씻는다. 몸이 상한다${cult ? '. 교는 그래도 다시 받아 주지 않는다' : ''}`, go: function* () { yield* mark(function* () {
      say(`${f.n}의 문 앞에 섰다. 칼을 풀어 문지기에게 건넸다. ${pun[0]}`, 'ng');
      i.hurtMe(P, pun[1], { kind: '외상', why: `${f.n}에 자수해 받은 벌` }); if (!P.alive) return;
      if (k === '암') P.wealth = Math.max(0, (P.wealth || 0) * 0.5);
      const clear = down(h.lv, !cult); i.addAch(P, '스스로 걸어 들어가다');
      say(clear ? (cult ? '형당 장로가 내 이름을 배교자 명부에서 지웠다. 그러나 교의 문은 열리지 않았다. "다시 들어오려면 피로 갚아라."' : `${J(f.n, '은는')} 내 이름을 쫓는 장부에서 지웠다. 문을 나서는데 문지기가 칼을 돌려주었다.`) : `벌은 받았다. 그래도 ${f.n}의 장부에는 내 이름이 아직 남았다.`, clear ? 'ok' : 'muted');
    }); } });
    // 옛 사람의 중재: 그 세력 안에 아직 나를 아끼는 사람이 있으면
    const med = (P.bonds || []).filter(n => V.alive(n) && n.fid === fid && !(n.rels || []).some(r => ['원수', '추적자'].includes(r)) && ((n.bond || 0) >= 40 || (n.rels || []).includes('은인') || n.helpY) && (n.realm || 0) >= 3);
    if (med.length) { const m = med.sort((a, b) => (b.realm || 0) - (a.realm || 0))[0];
      out.push({ n: `${m.name}에게 ${J(f.n, '과와')}의 일을 중재해 달라 청한다`, hint: `${J(W, '이가')} 한 단계 내린다. 그 사람은 나 때문에 빚을 진다`, go: function* () { yield* mark(function* () {
        const c = i.check(P, '언변', 45, Math.min(20, (m.bond || 0) / 5));
        if (c.ok) { const clear = down(1, !cult); i.addAch(P, '옛 사람의 중재'); m.bond = (m.bond || 0) - 10; say(`${J(m.name, '이가')} 윗자리 어른들 앞에서 내 일을 꺼냈다. 한 달을 오가며 말을 맞췄다. ${clear ? `${f.n}에서 나를 쫓던 이름이 지워졌다.` : `${f.n}의 눈이 한결 느슨해졌다.`} 마지막 서신에 「이것으로 우리 사이 빚은 셈하지 마시오」라고 적혀 있었다.`, 'ok'); }
        else { m.bond = (m.bond || 0) - 5; say(`${J(m.name, '이가')} 말을 꺼냈다가 윗자리 어른에게 도리어 꾸중을 들었다는 소식이 왔다. "그 이름을 다시 입에 올리면 너도 같이 내친다."`, 'muted'); }
      }); } });
    }
    // 공을 세워 사면을 청한다: 그 세력의 적을 꺾는다
    // 그 세력과 정말 칼을 맞대는 곳만 적으로 친다: 맞수·전쟁 상대가 먼저, 없으면 편이 맞서는 곳. 성향만 다른 아무 세력을 「오래 원한을 진」이라 하던 것(원장 L-A298)
    const rival = x => (G.RIVALS || []).some(p => p.includes(fid) && p.includes(x.id)) || !!(P.world && P.world.F && P.world.F[fid] && P.world.F[fid].war && P.world.F[fid].war.with === x.id);
    const foes0 = (G.FACTIONS || []).filter(x => x.id !== fid && (!i.factionAlive || i.factionAlive(P, x.id)) && ['sect', 'clan', 'demon', 'bandit', 'gang'].includes(x.lad) && (rival(x) || ({ 정: ['사', '마'], 사: ['정'], 마: ['정'] }[f.t] || []).includes(x.t)));
    const foes = foes0.some(rival) ? foes0.filter(rival) : foes0;
    if (foes.length && P.realm >= 2) { const o = i.pk(P, foes);
      out.push({ n: `${f.n}의 적을 쳐서 사면을 청한다`, hint: `목숨을 건 싸움이다. 이기면 ${J(W, '이가')} 크게 내린다${cult ? '. 교가 다시 받아 주는 길이다' : ''}`, go: function* () { yield* mark(function* () {
        const n = i.makeNpc(P, `${o.n}의 고수`, [0, 1], { fac: o }); n.org = o.n; n.fid = o.id;
        say(`${J(f.n, '과와')} ${rival(o) ? '오래 원한을 진' : '칼을 맞대는'} ${o.n}의 ${J(n.name, '을를')} 찾아갔다. 이 사람의 목이면 ${f.n}의 장부가 바뀐다.`, 'act');
        const res = yield* i.fightAsk(P, n, `${f.n}에 바칠 공`, { lethal: true, forced: true }); if (!P.alive) return;
        // 목을 가져가야 사면이다. 이기고 살려 보냈으면 약조를 채우지 못했다(원장 L-A298)
        if (res && res.win && n.alive !== false) say(`${J(n.name, '을를')} 꺾었지만 목은 가져가지 않았다. ${J(f.n, '은는')} 약조한 공이 아니라며 장부를 그대로 두었다.`, 'muted');
        else if (res && res.win) { const clear = down(2, true); if (clear) i.addAch(P, '피로 산 사면'); i.addFame(P, 30, 'infamy'); say(clear ? `그 소식이 ${f.n}에 닿았다. 얼마 뒤 사람이 와서 전했다. "${cult ? '교주께서 네 피를 받아들이셨다. 돌아와도 좋다.' : '지난 일은 묻지 않겠다고 하셨소.'}"` : `${J(f.n, '은는')} 공을 받았다. 그래도 내 이름을 다 지우지는 않았다.`, 'ok'); }
        else say(`${o.n}의 칼이 더 빨랐다. 공은커녕 목숨만 건져 돌아왔다.`, 'ng');
      }); } });
    }
    // 교: 함께 떠난 동문을 바친다
    if (cult) { const fl = (P.bonds || []).filter(n => V.alive(n) && n.followed && n.followed.fid === fid);
      if (fl.length) { const n = fl[0];
        out.push({ n: `함께 떠난 ${J(n.name, '을를')} 교에 바친다`, hint: '교가 다시 받아 주는 길이다. 그 사람은 돌아오지 못한다', go: function* () { yield* mark(function* () {
          n.alive = false; n.died = P.year; if (P.comp === n) P.comp = null; KA.clearHeat(P, fid, true); i.addAch(P, '동문을 팔다'); P.align = Math.max(-100, (P.align || 0) - 25); i.addFame(P, 40, 'infamy');
          if (i.gainTrait) i.gainTrait(P, '배신자의 이름', `${J(n.name, '을를')} 교에 넘겼다.`);
          say(`밤에 ${J(n.name, '을를')} 객잔 뒷방으로 불러냈다. 술을 따르는 사이 문밖에 형당 사람들이 섰다. ${J(n.name, '이가')} 나를 보았다. 아무 말도 하지 않았다. 교의 문이 다시 열렸다.`, 'ng');
        }); } });
      }
    }
  }
  return out;
};
})(typeof window !== 'undefined' ? window : globalThis);
