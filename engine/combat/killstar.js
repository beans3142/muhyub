// 천살성(天殺星): 천무지체와 같은 격(신품)의 타고난 운명. 2026-12-15 사용자: 「천살성 특성도 추가하려 함. 천무지체랑 동급임」.
// 여러 무협에 공통으로 쓰이는 결만 쓴다: 하늘이 죽이라고 낸 별이라 피를 볼수록 강해지고, 살기가 몸을 밀어 올리지만
// 그 살기를 다스리지 못하면 광기로 넘어간다. 곁의 사람이 먼저 쓰러지고, 정파는 자라기 전에 꺾으려 하며 마도는 칼로 쓰려 탐낸다.
// 천무지체의 대가가 사람(쟁탈·견제)에서 오듯, 천살성의 대가는 살기와 곁사람에게서 온다. 수치는 data/traits_tune.js, 이 파일은 그 이야기의 층이다.
//  · onKill: 목숨을 건 싸움에서 사람을 벨 때마다 살기가 한 겹 쌓이고(P.flags.ks.sal), 그 해에 깨달음의 계기가 열리며 실전이 크게 쌓인다
//  · 드러남: 첫 살인 또는 열 살 무렵의 살기 사건을 본 사람이 이름을 붙인다(까닭 없이 드러나지 않는다)
//  · 살기의 갈림(해마다, 살기가 쌓였을 때): 누른다(광기가 물러나고 자람이 더뎌진다) / 따른다(무위와 살기가 오르고 성향이 기운다)
//  · 견제와 포섭(드러난 뒤): 정파의 어른이 살성을 꺾으러 오고, 마도는 사람을 보내 끌어들이려 한다
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const KS = LIFE.KS = {};
const side0 = P => { const X = I(); return X.sideOf ? X.sideOf(P) : null; };
const has = P => (P.traits || []).some(t => t.n === '천살성');
KS.has = has;
// 대응 층(data/rp_ev_p26.js)의 수가 결말이면, 또는 그 자리에서 상대가 죽었으면 바탕 길은 걷지 않는다(4차 재검수 p26: 호법을 죽인 뒤에 표국 길을 트던 것)
const settled = (P, opts, ch, n) => (n && n.alive === false) || !!(LIFE.BE && LIFE.BE.rpOwn && LIFE.BE.rpOwn(P, opts.map(o => o[0]), ch));
const st = P => P.flags.ks || (P.flags.ks = { sal: 0, kills: 0, pub: null, y: null, held: 0, fed: 0 });
// 살기의 크기를 말로(숫자를 보이지 않는다)
const SAL_WORD = ['', '옅은 살기', '서늘한 살기', '짙은 살기', '피비린내 나는 살기', '하늘을 찌르는 살기'];
KS.word = P => SAL_WORD[Math.min(5, Math.ceil((st(P).sal || 0) / 3))] || '';
// 싸움의 무위 배율: 살기가 쌓일수록 칼이 무거워진다(다스린 살기는 덜 오르지만 흔들리지 않는다)
KS.fightMul = P => has(P) ? 1 + Math.min(0.6, (st(P).sal || 0) * (st(P).held > st(P).fed ? 0.03 : 0.045)) : 1;

KS.onKill = function (P, n) {
  if (!has(P) || !P.alive) return;
  const X = I(), s = st(P);
  s.kills++; s.sal = Math.min(20, s.sal + (n && (n.realm || 0) >= P.realm ? 2 : 1));
  P.trigger = Math.max(P.trigger || 0, 2);
  P.real = (P.real || 0) + 120 + 60 * Math.max(0, (n && n.realm || 0) - P.realm + 1);
  if (s.kills === 1 && (P.kills || 0) <= 1) { // 앞서 비무 등에서 이미 사람을 죽였으면 「첫 피」가 아니다(2026-12-24 방소 기록)
    X.say(P, '첫 피를 보았다. 손이 떨리지 않았다. 오히려 몸속 어딘가가 오래 기다린 것처럼 깨어났다.', 'big');
    reveal(P, '그날 내 눈을 본 사람이 낮게 중얼거렸다:');
  } else if (s.kills % 4 === 0) X.say(P, X.pk(P, ['칼을 거두고도 한참 살기가 가라앉지 않았다. 몸이 한 겹 더 단단해졌다.', '베고 나니 머리가 맑았다. 다음 수가 먼저 보였다.', '피 냄새가 가시지 않는 밤이었다. 그래도 기운은 어제보다 깊었다.']), 'muted');
};
function reveal(P, lead) {
  const t = (P.traits || []).find(t => t.n === '천살성'); if (!t) return;
  const s = st(P); if (s.pub != null) return;
  s.pub = P.year;
  if (LIFE.T && LIFE.T.reveal && !LIFE.T.reveal(P, t, lead)) I().say(P, `${lead} 「천살성」. 하늘이 죽이라고 낸 별이라 했다.`, 'big');
}

// 해마다(engine/cultivation/talent.js T.events에서 부른다)
KS.year = function* (P) {
  if (!has(P) || !P.alive || P.captivity || P.jail) return;
  const X = I(), s = st(P);
  // 열 살 무렵의 살기 사건: 첫 살인이 없어도 까닭 있는 일로 드러난다
  if (s.pub == null && P.age >= 9 && P.age <= 14 && P.R() < 0.3) {
    const by = (X.relPeople ? X.relPeople(P, ['스승', '아버지', '어머니']).find(n => n.alive !== false) : null);
    X.say(P, X.pk(P, [
      '동네 개들이 나만 보면 꼬리를 말고 짖지 않았다. 싸움이 붙은 날, 덩치 큰 아이가 내 눈을 보고 먼저 주저앉아 울었다.',
      '닭을 잡던 날 칼을 받아 든 손이 너무 차분했다. 어른들이 서로 눈짓을 주고받았다.',
      '꿈에서 붉은 별이 떨어졌다. 깨어 보니 베갯머리에 코피가 흥건했다. 그날부터 내 눈빛을 피하는 사람이 생겼다.']), 'big');
    reveal(P, by ? `${X.J(by.name, '이가')} 나를 오래 바라보다 말했다:` : '마을의 늙은 무당이 나를 보고 말했다:');
    return;
  }
  if (s.y === P.year || P.age < 14) return;
  // 살기의 갈림: 살기가 쌓였을 때 한 해에 한 번쯤
  if (s.sal >= 4 && P.R() < 0.35) {
    s.y = P.year;
    const mad = LIFE.MAD && LIFE.MAD.st ? LIFE.MAD.st(P).lv || 0 : 0;
    const text = `${KS.word(P)}가 몸에 고였다. 밤마다 손끝이 근질거리고, 사람의 목덜미가 먼저 눈에 들어온다.${mad >= 2 ? ' 요즘은 누구를 베는 꿈에서 깨면 웃고 있었다.' : ''}`;
    const opts = [['살기를 누른다', '좌선과 독경으로 살기를 가라앉힌다. 광기가 물러나지만 칼이 무뎌진다'], ['살기를 따른다', '살기를 칼에 싣는다. 더 강해지지만 마음이 기운다']];
    const ch = LIFE.AUTO.delegated(P) ? (P.align <= -30 || P.R() < 0.4 ? 1 : 0) : yield { ask: '천살성의 살기', text, options: opts };
    if (settled(P, opts, ch)) return;
    X.say(P, text, 'muted');
    if (ch === 1) {
      s.fed++; s.sal = Math.min(20, s.sal + 1); P.align = (P.align || 0) - 4; P.real = (P.real || 0) + 200;
      if (LIFE.MAD && LIFE.MAD.st) { const m = LIFE.MAD.st(P); m.pts = Math.min(120, (m.pts || 0) + 12); } // 광기가 쌓인다(engine/cultivation/madness.js가 해마다 단계를 정한다)
      X.say(P, s.sal >= 12 ? '살기를 억누르지 않았다. 연무장에 서면 새들이 먼저 자리를 떴다. 칼은 생각보다 앞서 나갔고, 거둘 때가 되어서야 내가 휘둘렀다는 것을 알았다. 장터에서는 아이들이 나를 보고 울었다.' : s.fed >= 3 ? '이번에도 막지 않았다. 처음에는 두려웠던 것이 이제는 익숙했다. 칼은 또 한 겹 가벼워졌고, 나를 보고 인사하던 사람이 하나 줄었다.' : '살기를 억누르지 않았다. 칼이 가벼워졌다. 달포쯤 지나자 사람들이 나를 피해 길을 돌아갔다. 누구도 까닭을 말해 주지 않았다.', 'muted');
      // 곁의 사람이 붙잡는다(여러 작품의 공통: 살성을 멈추는 것은 정 깊은 사람이다). 살기는 그대로지만 광기는 한 걸음 물러난다
      const near = X.relPeople ? X.relPeople(P, ['배우자', '정인', '의형제', '벗']).filter(n => n.alive !== false && !n.missing && (n.bond || 0) >= 60) : [];
      if (near.length && P.R() < 0.4) {
        const n = X.pk(P, near);
        if (LIFE.MAD && LIFE.MAD.st) { const m = LIFE.MAD.st(P); m.pts = Math.max(0, (m.pts || 0) - 10); }
        n.bond = Math.min(Math.max(100, n.bond || 0), (n.bond || 0) + 5);
        X.say(P, `그날 밤 ${X.J(n.name, '이가')} 말없이 칼을 쥔 내 손목을 잡았다. 뿌리칠 수 있었다. 뿌리치지 않았다.`, 'bond');
      }
    } else {
      s.held++;
      // 스승이 곁에 있으면 함께 누른다(살성을 거둔 스승의 구조는 여러 작품에 있다). 혼자 좌선하는 것보다 깊이 가라앉는다
      const tch = X.relPeople ? X.relPeople(P, ['스승']).find(n => n.alive !== false && !n.missing && (n.bond || 0) >= 50) : null;
      s.sal = Math.max(0, s.sal - (tch ? 5 : 3));
      if (LIFE.MAD && LIFE.MAD.st) { const m = LIFE.MAD.st(P); if (!(m.rage > 0)) m.pts = Math.max(0, (m.pts || 0) - (tch ? 30 : 20)); }
      X.say(P, tch ? `${X.J(tch.name, '이가')} 석 달 동안 내 곁에서 함께 좌선했다. 살기가 치밀 때마다 스승의 숨소리가 먼저 들렸다. 칼끝은 둔해졌지만, 눈빛은 다시 사람의 것이 되었다.` : mad >= 2 ? '석 달을 문을 걸고 앉아 보냈다. 처음 보름은 문살을 손톱으로 긁었다. 달이 두 번 차고서야 누구를 베는 꿈이 뜸해졌다. 문을 열었을 때 햇빛이 눈을 찔렀다. 칼끝은 둔해졌지만 웃으며 깨는 아침은 없어졌다.' : s.held >= 3 ? '석 달을 좌선으로 보냈다. 이제는 살기가 어느 길로 올라오는지 안다. 올라오는 길목마다 숨을 하나씩 놓아두었다. 칼끝은 둔해졌지만 손은 떨리지 않았다.' : '석 달을 좌선으로 보냈다. 살기가 가라앉자 칼끝이 둔해졌지만, 눈빛은 다시 사람의 것이 되었다. 밥상을 가져온 아이가 처음으로 내 앞에 앉았다가 갔다.', 'muted');
    }
    return;
  }
  // 영패를 받은 뒤: 두세 해 안에 그쪽이 값을 받으러 온다(영패를 받고 아무 일도 없던 길을 메운다)
  if (s.pub != null && P.flags.ksCourt && !P.flags.ksCourt.done && P.year - P.flags.ksCourt.y >= 2 && P.R() < 0.5) {
    const kc = P.flags.ksCourt, f = X.facDef ? X.facDef(kc.fid) : null; kc.done = P.year;
    if (f && (!X.factionAlive || X.factionAlive(P, f.id))) {
      const n = X.makeNpc(P, '호법', [1, 1], { martial: true }); n.org = f.n; n.fid = f.id; n.t = f.t;
      const text = `품에 넣어 두었던 붉은 영패가 뜨거워진 밤, ${f.n}의 ${X.J(n.name, '이가')} 찾아왔다. "영패를 받았으면 값을 치러야지. 정파 표국 하나가 우리 길을 막고 있다. 살성의 칼로 길을 터라."`;
      const opts = [['길을 튼다', '그쪽의 사람이 된다. 이름에 피가 묻는다'], ['영패를 돌려준다', '그쪽의 원한을 산다. 칼부림이 날 수 있다']];
      const ch = LIFE.AUTO.delegated(P) ? (P.align <= -30 ? 0 : 1) : yield { ask: '붉은 영패의 값', text, who: n, options: opts };
      if (settled(P, opts, ch, n)) return;
      X.say(P, text, 'muted');
      if (ch === 0) {
        if (X.repAdd) X.repAdd(P, f.id, 30); P.infamy = (P.infamy || 0) + 150; P.align = (P.align || 0) - 8; P.real = (P.real || 0) + 120; P.kills = (P.kills || 0) + 3; s.sal = Math.min(20, s.sal + 2);
        X.say(P, `그 밤 표국의 깃발이 불탔다. ${X.J(n.name, '이가')} 재 위에 서서 고개를 끄덕였다. "이제 길이 났다." 날이 밝자 사람들은 「살성이 마도에 섰다」고 수군거렸다.${side0(P) === '정' ? ' 사문 사람들도 그 소문을 들었을 것이다.' : ''}`, 'big');
        P.events.push(`${P.age}세에 붉은 영패의 값으로 ${f.n}의 길을 텄다`);
      } else {
        if (X.repAdd) X.repAdd(P, f.id, -40);
        X.say(P, `영패를 탁자에 내려놓았다. ${n.name}의 눈이 가늘어졌다. "받을 때는 가볍더니, 돌려줄 때는 무거운 물건이다." 그가 영패 대신 병기를 집었다.`, 'muted');
        const r = yield* X.fightAsk(P, n, '영패를 돌려준 값', { lethal: true });
        if (P.alive && r && r.win) X.say(P, '영패는 피 묻은 채 그쪽으로 돌아갔다. 그 뒤로 그쪽은 나를 이름으로 부르지 않았다.', 'muted');
      }
      return;
    }
  }
  // 드러난 뒤: 정파의 견제 또는 마도의 포섭
  if (s.pub == null || P.age < 18 || P.year - s.pub < 1 || (s.cY && s.cY > P.year - 3) || P.R() >= 0.18) return; // 아이를 베러 오지는 않는다. 자라는 것이 보일 때 온다
  s.cY = P.year;
  const side = X.sideOf ? X.sideOf(P) : '정';
  const pool = (G.FACTIONS || []).filter(f => !(P.member && P.member.fid === f.id) /* 내 사문이 나를 베러 사람을 보내거나 처음 보듯 영패를 내밀지 않는다 */ && (!X.factionAlive || X.factionAlive(P, f.id)) && (f.prestige || 1) >= 2 && (side === '마' ? f.t === '정' : P.R() < 0.5 ? f.t === '정' : f.t === '마'));
  const f = pool.length ? X.pk(P, pool) : null; if (!f) return;
  if (f.t === '정') {
    const n = X.makeNpc(P, s.sal >= 8 ? '호법' : '장로', [0, 0], { fac: f, keep: true }); n.fid = f.id; n.org = f.n; if (X.fleshOut) X.fleshOut(P, n); // 살기가 짙을수록 더 센 사람이 온다(전에는 뒤의 일이 주석에 먹혀 온 사람에게 소속이 없었다)
    const text = `${X.J(f.n, '이가')} ${X.J(n.name, '을를')} 보냈다. 천살성이 자라면 강호에 피바람이 분다는 것이다. ${X.J(n.name, '은는')} 칼을 뽑기 전에 말했다. "네 죄가 아니다. 하늘의 탓이다. 그래도 베어야 한다."`;
    const opts = [['맞선다', '목숨을 건 싸움이 된다'], ['살기를 누르겠다고 맹세한다', '살기를 크게 덜어 내고 감시를 받는다. 받아들여지지 않을 수도 있다']];
    if (P.member && X.facDef(P.member.fid) && X.facDef(P.member.fid).t === '정') opts.push(['사문의 이름을 건다', '사문이 나를 맡겠다고 하면 물러간다. 사문에는 빚이 된다']);
    const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.5 ? 0 : 1) : yield { ask: '살성을 꺾으러 온 사람', text, who: n, options: opts };
    if (settled(P, opts, ch, n)) return;
    X.say(P, text, 'muted');
    if (ch === 2) { X.say(P, `소식을 듣고 온 사문의 어른이 나와 그 사이에 섰다. "이 사람의 일은 우리가 맡겠소. 탈이 나면 우리 손으로 거두리다." ${X.J(n.name, '은는')} 오래 나를 노려보다 칼을 거두었다. 그날부터 사문은 나를 산문 밖으로 잘 내보내지 않았다.`, 'muted'); s.sal = Math.max(0, s.sal - 2); if (X.repAdd) X.repAdd(P, P.member.fid, -10); return; }
    if (ch === 1) {
      const ok = X.check(P, '의지', 60 + s.sal * 2, 0, '맹세').ok;
      if (ok) { s.sal = Math.max(0, s.sal - 4); s.held++; X.say(P, `${X.J(n.name, '은는')} 내 눈을 한참 들여다보았다. "${s.held > s.fed ? '참아 온 눈이구나. ' : ''}그 맹세를 어기면 다시 온다." 칼이 칼집으로 돌아가는 소리가 났다. 그 뒤로 철이 바뀔 때마다 고을 어귀에 낯선 사람이 하나씩 묵고 갔다.`, 'muted'); return; }
      X.say(P, `"눈이 거짓말을 못 하는구나." ${X.J(n.name, '이가')} 칼을 뽑았다.`, 'ng');
    }
    yield* X.fightAsk(P, n, '살성을 꺾으러 온 사람', { lethal: true, forced: true, why: '천살성을 자라기 전에 꺾겠다는 뜻' }); // 「싸울 까닭은 …이다」에 이름씨로 들어간다(원장 L-A185)
    return;
  }
  // 마도의 포섭
  const n = X.makeNpc(P, '호법', [0, 0], { fac: f, keep: true }); n.fid = f.id; n.org = f.n; if (X.fleshOut) X.fleshOut(P, n);
  const text = `${f.n}의 ${X.J(n.name, '이가')} 밤길에 나타났다. "정파는 너를 베려 한다. 우리는 너를 쓴다. 살성은 살성답게 살아야 하지 않겠나." 그가 내민 것은 붉은 영패였다.`;
  const opts = [['물리친다', '그쪽의 원한을 산다'], ['영패를 받는다', '그쪽과 줄이 닿는다. 정파의 눈이 더 매서워진다']];
  const ch = LIFE.AUTO.delegated(P) ? (P.align <= -30 ? 1 : 0) : yield { ask: '살성을 탐내는 사람', text, who: n, options: opts };
  if (settled(P, opts, ch, n)) return;
  X.say(P, text, 'muted');
  if (ch === 1) { P.flags.ksCourt = { fid: f.id, y: P.year }; if (X.repAdd) X.repAdd(P, f.id, 20); P.infamy = (P.infamy || 0) + 80; P.align = (P.align || 0) - 6; X.say(P, `영패를 품에 넣었다. ${X.J(n.name, '이가')} 작은 약병을 함께 쥐여 주었다. "살성의 몸은 배가 고프지. 값은 때가 되면 받으러 오마." 그날 밤 꿈에 붉은 별이 다시 떨어졌다.`, 'muted'); if (X.givePill) X.givePill(P, '중품', null, null, { fid: f.id }); }
  else { if (X.repAdd) X.repAdd(P, f.id, -15); X.say(P, `${X.J(n.name, '은는')} 영패를 소매에 넣고 웃으며 물러갔다. "${(s.sal || 0) >= 8 ? '그 살기를 언제까지 혼자 안고 있을 테냐. ' : ''}언젠가 네 발로 오게 된다." 발소리는 처음부터 끝까지 들리지 않았다.`, 'muted'); }
};
})(typeof window !== 'undefined' ? window : globalThis);
