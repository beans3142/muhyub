// 내 뜻이 먼저인 인연(2026-12-24 사용자: 인연이 자꾸 억지로 맺어지려 하고, 싫다고 해도 계속 찾아온다). LIFE.CN
// 1) 사귐은 내가 고른 때에만 시작된다: 어느 길로 오든 「마음에 둔 사람·정인·혼약」은 meet 한 곳을 지난다. 내가 그 마음을 고른 것이 아니면
//    그 사람 쪽에서 나를 눈여겨본 것(n.spark)으로만 남고, 뒤에 한 번 그 사람이 말을 꺼낸다. 받을지는 그때 내가 정한다.
// 2) 거절은 지켜진다: 마음을 물리면 그 사람과의 연정은 닫힌다(n.loveShut). 거절이 쌓이면 새 혼담·새 사람도 뜸해지다가 끊긴다. 내가 누군가를 받아들이면 풀린다.
// 3) 발길을 끊은 사람(n.shun)은 스스로 찾아오지 않는다. 두 번 물리치면 저절로, 인물 창에서 「이제 서로 발길을 끊자고 말한다」로는 바로.
// 자동 진행(P.auto)은 고르는 사람이 없으니 예전대로 흐른다.
(function (G) {
  const LIFE = G.LIFE; if (!LIFE) return;
  const CN = LIFE.CN = {};
  const I = () => LIFE._in, J = (w, p) => I().J(w, p);
  const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').trim();
  const has = (n, l) => (n.rels || []).some(r => l.includes(r));
  const LOVE_R = ['마음에 둔 사람', '정인', '혼약'], KIN = ['아버지', '어머니', '조부모', '할아버지', '할머니', '자식', '손주', '형제자매', '사촌', '친척', '배우자', '스승', '사부'];
  const YES = /마음을 (받|인정|고백|전한|전하|털|그대로|드러)|고백한다|사랑|좋아한다고|연모|연심|청혼|혼인하|혼인을 청|혼담을 받아|혼약을 맺|선을 본다|만나 보고 정|같이 살자|평생|입을 맞춘|시를 받아 답/;
  const LOVE_ASK = /혼담|고백|청혼|눈에 들어온|다시 만난 사람|기우는 마음|정혼|비무가 맺은|얼굴이 부른|시를 보낸|꽃가마|중매|선 자리|혼처|구혼|사모|연정|향낭|정략혼|사윗감|며느릿감|찾아온 속마음/;
  const ACCEPT = /^(\([^)]*\)\s*)?(혼담을 |그 마음을 |기꺼이 )?(받아들인다|받는다|만나 본다|응한다|승낙한다|만나러 간다|찾아간다)/;
  const NO = /(지금의 사이를 지킨|마음을 식힌|혼인할 뜻이 없|집을 나간다|거절|사양|물리친|물린다|돌려보|마음이 없|생각이 없|접는다|헤어지|예만 갖추고|지나친다|모른 척|돌아서|벗으로 (지내|남)|인사만|거역|그런 사이가 아니|싫다|내 짝은 내가|혼인은 하지 않)/;
  CN.isNo = l => NO.test(plain(l)); CN.isLoveAsk = a => LOVE_ASK.test(plain(a));

  // meet가 관계를 맺기 전에 묻는다(src/engine/life.js meet). 돌려주는 값이 실제로 맺을 관계
  CN.rel = function (P, n, rel) {
    if (!(LOVE_R.includes(rel) || rel === '배우자') || P.auto || !n) return rel;
    if (n.loveShut) return '아는 사람';
    if (has(n, [rel])) return rel;
    if (CN.scene) { P.flags.loveNoN = 0; n.spark = null; return rel; } // 새 대화 장면에서 내가 고른 길이 이어 준 사이(src/engine/events/act.js)
    const said = P._loveYes === n; if (rel === '배우자') P._loveYes = null;
    const p = P._pickAt, now = p && p.y === P.year && Math.abs((p.m || 0) - (P.month || 0)) <= 1;
    const yes = now && (YES.test(p.l) || (LOVE_ASK.test(p.ask) && (ACCEPT.test(p.l) || YES.test(p.l))));
    // 만나 보겠다고 한 것은 혼약도 혼례도 아니다
    const onlyMeet = now && /혼약|배우자/.test(rel) && /만나|이야기를 듣|속내|사정/.test(p.l) && !/혼인|혼례|청혼|받아들/.test(p.l);
    if (rel === '배우자' && !onlyMeet && (has(n, ['혼약', '정인']) || (now && /함께 (달아|떠)난|혼사를 받/.test(p.l)))) return rel;
    if ((yes && !onlyMeet) || said) { P.flags.loveNoN = 0; n.spark = null; return rel; }
    if (rel !== '마음에 둔 사람' && has(n, ['마음에 둔 사람'])) return rel; // 이미 내가 마음에 둔 사람과 한 걸음 더
    if (!n.spark) { n.spark = P.year; n.sparkFrom = now ? p.ask : ''; }
    n.heart = Math.max(n.heart || 0, 0.4);
    return '아는 사람';
  };
  // 「혼사」 실마리의 마지막 걸음. 내 사람이 아니면 그 집안끼리의 일로 끝나고, 내 사람이면 혼례를 올릴지 묻는다
  CN.wedThread = function* (P, th) {
    const i = I(), n = th.npc;
    if (!n || n.alive === false || !has(n, LOVE_R) || n.loveShut || (P.spouse && P.spouse.alive !== false)) {
      i.say(P, n && n.alive !== false && !has(n, ['배우자']) && th.step > 0 ? '두 집안이 마침내 날을 잡았다는 기별이 왔다. 그 혼사에 내 이름은 말을 보탠 사람으로만 남았다.' : '그 혼사 이야기는 그 집안 사람들이 저희끼리 매듭지었다.', 'thread', P.month); return 'end';
    }
    if (th.step < 1) return 'go';
    if ((th.askY || -9) > P.year - 3) return 'wait';
    th.askY = P.year;
    const text = `두 집안 어른이 더는 반대하지 않겠다고 했다. ${J(n.name, '이가')} 마루 끝에 앉아 내 얼굴만 보았다. 이제 날을 잡을지는 우리 둘에게 달렸다.`;
    const a = yield { ask: '혼례를 앞두고', text, month: P.month, who: n, npc: n, major: true, noVar: true, options: [['혼례 날을 잡는다', '배우자가 된다'], ['아직은 이르다며 몇 해 미룬다', '지금 사이로 지낸다'], ['혼인은 하지 않겠다고 털어놓는다', '연정은 여기서 끝난다']] };
    i.say(P, text, 'love', P.month);
    if (a === 1) { i.say(P, `${J(n.name, '은는')} 고개를 끄덕였다. 서운한 얼굴이었지만 재촉하지는 않았다.`, 'love', P.month); return 'wait'; }
    if (a === 2) { CN.refuse(P, n); i.say(P, `${J(n.name, '은는')} 한참 마당을 보다가 일어섰다. 어른들께는 제 입으로 말하겠다고 했다.`, 'muted', P.month); return 'end'; }
    P._loveYes = n; return 'go';
  };
  // 새 혼담·낯선 사람의 마음이 올 수 있는가: 거절할수록 뜸해지고 세 번이면 그친다
  CN.open = function (P) { const f = P.flags || {}, k = f.loveNoN || 0; return !k || P.auto || (k < 3 && P.year - (f.loveNoY || 0) >= [0, 4, 9][k]); };
  CN.refuse = function (P, n) {
    const f = P.flags; if (f.loveNoY !== P.year) f.loveNoN = (f.loveNoN || 0) + 1; f.loveNoY = P.year;
    if (f.loveNoN === 3 && !f.loveNoSaid) { f.loveNoSaid = 1; I().say(P, '짝을 찾아 주겠다고 나서던 사람들이 하나둘 말을 거두었다. 저 사람은 혼인에 뜻이 없다는 말이 돌았다.', 'muted', P.month); }
    if (n && typeof n === 'object') CN.shut(P, n);
  };
  CN.shut = function (P, n) {
    if (has(n, ['배우자'])) return;
    n.loveShut = P.year; n.drawn = false; n.spark = null; n.gazeSpurn = null; n.sparLove = null; if (P._bdGazeN === n) P._bdGazeN = null;
    if (has(n, LOVE_R)) { n.rels = n.rels.filter(r => !LOVE_R.includes(r)); if (!n.rels.length) n.rels.push('아는 사람'); }
    P.hooks = (P.hooks || []).filter(h => !((h.n === n || h.npc === n) && /^(연|설욕|혼담)$/.test(h.k || '')));
  };
  CN.shunned = n => !!(n && typeof n === 'object' && n.shun && n.alive !== false);
  CN.cut = function (P, n) { n.shun = P.year; CN.shut(P, n); };

  // 고른 뒤 한곳에서(src/engine/events/record.js가 부른다): 무엇을 골랐는지 적고, 물리쳤으면 장부에 올린다
  const HOSTILE = /습격|싸움|결투|생사|추격|복수|전장|전선|난전|비무|대련|도전|추살|매복/;
  CN.picked = function (P, q, label) {
    const l = plain(label), ask = plain(q.ask); P._pickAt = { l, ask, y: P.year, m: P.month || 0 };
    const n = q.who && typeof q.who === 'object' && q.who.name ? q.who : null; const ki = q._k ? (q.options || []).findIndex(o => plain(Array.isArray(o) ? o[0] : o) === l) : -1, no = ki >= 0 && q._k[ki] ? q._k[ki] === '거절' : NO.test(l); // 새 대화 장면은 글귀가 아니라 길의 뜻으로 가린다
    if (P.auto || !no) { if (n && !P.auto && n.noN2 && !/^(물러난|피한)/.test(l)) n.noN2 = 0; return; }
    if (LOVE_ASK.test(ask) || (n && has(n, LOVE_R) && /마음|혼인|헤어|접는다/.test(l))) { CN.after = () => CN.refuse(P, n); return; }
    if (n && !has(n, KIN) && !HOSTILE.test(ask) && P.bonds && P.bonds.includes(n) && !(P.member && n.fid === P.member.fid)) {
      n.noN2 = (n.noN2 || 0) + 1;
      if (n.noN2 >= 2 && !n.shun) CN.after = () => { if (n.alive === false) return; CN.cut(P, n); I().say(P, `${J(n.name, '은는')} 그 뒤로 먼저 찾아오지 않았다.`, 'muted', P.month); };
    }
  };
  CN.settle = function () { const f = CN.after; CN.after = null; if (f) f(); };
  // 발길을 끊은 사람이 다시 찾아온 물음은 묻지 않고 물러난다(src/engine/events/choice.js). 싸움·전장·사문의 명은 그대로 묻는다
  CN.skip = function (P, q) {
    if (P.auto || !q || q.input || q.notice || q._menu) return null;
    const ask = plain(q.ask), n = q.who && typeof q.who === 'object' ? q.who : null;
    const love = LOVE_ASK.test(ask), i = () => { const kd = q._k ? q._k.indexOf('거절') : -1; if (kd >= 0) return kd; const k = q.options.map(o => plain(Array.isArray(o) ? o[0] : o)).findIndex(l => NO.test(l)); return k < 0 ? null : k; };
    if (n && has(n, ['배우자'])) return null;
    if (P._visiting) return null; // 내가 먼저 찾아간 자리
    if (n && CN.shunned(n) && !HOSTILE.test(ask)) return i();
    if (love && n && n.loveShut && n.loveShut < P.year) return i();
    if (love && !CN.open(P) && !(n && has(n, LOVE_R)) && !/정략|가문|명/.test(ask)) return i();
    return null;
  };

  // 그 사람이 말을 꺼내는 날: 나를 눈여겨본 사람이 한 번 찾아온다. 말을 주고받고, 받을지는 내가 정한다
  const say3 = (P, n, l) => (LIFE.RP && LIFE.RP.quote ? LIFE.RP.quote(P, n, l) : `"${l[1]}"`);
  const okAge = (P, n) => P.age >= 17 && (n.age || 0) >= 17 && Math.abs((n.age || P.age) - P.age) <= 14;
  CN.sparkAsk = function* (P) {
    if (P.auto || P.spouse && P.spouse.alive !== false || !CN.open(P) || (P.flags.sparkY || 0) > P.year - 3) return false;
    const c = (P.bonds || []).filter(n => n.alive !== false && !n.missing && !n.captive && n.spark && n.spark < P.year && !n.loveShut && !n.shun && n.sex && okAge(P, n) && !has(n, KIN) && !has(n, ['원수', '제자']) && !has(n, LOVE_R));
    if (!c.length) return false;
    const i = I(), n = i.pk(P, c), nm = n.name; P.flags.sparkY = P.year;
    const seen = P.year - n.spark, since = seen <= 1 ? '지난해' : '몇 해 전';
    const open = i.pk(P, [
      [`해 질 녘 문 앞에 ${J(nm, '이가')} 서 있었다. 손에 든 술병이 땀에 젖어 있었다.`, [`${since} 처음 본 뒤로 할 말이 있었소. 하도 오래 연습해서 이제는 외울 지경이오.`, `${since} 처음 본 뒤로 할 말이 있었어. 하도 연습해서 이제 외울 지경이야.`, `${since} 처음 뵌 뒤로 드릴 말씀이 있었어요. 하도 연습해서 이제는 외울 지경이에요.`]],
      [`${J(nm, '이가')} 길을 돌아서까지 나를 찾아왔다. 볼일이 있다더니 볼일 이야기는 하지 않았다.`, ['볼일은 핑계였소. 얼굴이 보고 싶어서 왔소.', '볼일은 핑계였어. 얼굴 보러 왔어.', '볼일은 핑계였어요. 얼굴이 보고 싶어서 왔어요.']],
      [`비를 긋던 처마 밑에 ${J(nm, '이가')} 뛰어들어 왔다. 숨을 고르다 말고 나를 보았다.`, ['이렇게 마주칠 줄 알았으면 말이라도 골라 두는 건데. …그대 생각을 자주 하오.', '이렇게 마주칠 줄 알았으면 말이라도 골라 둘걸. …네 생각 자주 해.', '이렇게 마주칠 줄 알았으면 말이라도 골라 둘 걸 그랬어요. …자주 생각했어요.']],
    ]);
    const text = `${open[0]} ${say3(P, n, open[1])}`;
    const a = yield { ask: '찾아온 속마음', text, month: P.month, who: n, npc: n, major: true, noVar: true, options: [
      ['"나도 그날 뒤로 자주 떠올렸다"고 한다', '마음에 둔 사람이 된다'],
      ['"왜 하필 나냐"고 되묻는다', '대답을 듣고 정한다'],
      ['"벗으로는 언제든 환영"이라고 선을 긋는다', '벗으로 남는다. 다시 이 이야기를 꺼내지 않는다'],
      ['"그런 마음은 없다"고 잘라 말한다', '연정은 여기서 끝난다'],
    ] };
    i.say(P, text, 'love', P.month);
    const yes = function* () { P._loveYes = n; try { i.meet(P, n, '마음에 둔 사람'); } finally { P._loveYes = null; } n.bond = Math.max(n.bond || 0, 25); n.heart = Math.max(n.heart || 0, 0.55); if (LIFE.LOVE) LIFE.LOVE.mark(P, n, '속마음을 듣던 저녁'); i.say(P, `${J(nm, '은는')} 준비한 말을 다 잊었다는 얼굴로 한참 서 있었다. ${say3(P, n, ['…그 대답은 연습하지 않았는데.', '…그 대답은 연습 안 했는데.', '…그 대답은 연습하지 않았는데요.'])} 둘이 같이 웃었다.`, 'love', P.month); };
    const friend = () => { CN.shut(P, n); i.meet(P, n, '벗'); n.bond = Math.max(10, n.bond || 0); i.say(P, `${J(nm, '이가')} 잠깐 눈을 감았다 떴다. ${say3(P, n, ['벗이라. 나쁘지 않소. 술은 마시고 가도 되겠소?', '벗이라. 나쁘지 않네. 술은 마시고 가도 되지?', '벗이요. 나쁘지 않아요. 차는 마시고 가도 되죠?'])} 그 뒤로 그 이야기는 다시 나오지 않았다.`, 'bond', P.month); };
    const no = () => { CN.refuse(P, n); n.bond = (n.bond || 0) - 6; i.say(P, `${J(nm, '은는')} 고개를 한 번 끄덕였다. ${say3(P, n, ['돌려 말하지 않아 주어 고맙소.', '돌려 말하지 않아서 고마워.', '돌려 말하지 않아 주셔서 고마워요.'])} 돌아가는 걸음이 빨랐다. 다시 그 일로 찾아오지 않았다.`, 'muted', P.month); };
    if (a === 0) yield* yes();
    else if (a === 2) friend();
    else if (a === 3) no();
    else {
      const why = n.sparkFrom && /비무|대련|겨루/.test(n.sparkFrom) || n.sparLove ? ['칼을 거둘 때 나를 다치지 않게 하려고 손목을 비틀었소. 그걸 알아본 사람이 나 하나였을 거요.', '칼 거둘 때 나 안 다치게 손목 비틀었잖아. 그거 본 사람 나밖에 없을걸.', '칼을 거둘 때 저 다치지 않게 손목을 비트셨잖아요. 그걸 본 사람은 저뿐일 거예요.']
        : i.pk(P, [['남들 앞에서와 아무도 없을 때가 같은 사람이었소. 그런 사람은 드무오.', '남들 앞에서랑 아무도 없을 때가 똑같더라. 그런 사람 드물어.', '남들 앞에서와 아무도 없을 때가 같으시더라고요. 그런 사람은 드물어요.'], ['내 말을 끝까지 듣고 나서 대답했소. 다들 중간에 끊는데.', '내 말 끝까지 듣고 나서 대답했잖아. 다들 중간에 끊는데.', '제 말을 끝까지 듣고 나서 대답하셨어요. 다들 중간에 끊는데.']]);
      const t2 = `${J(nm, '이가')} 웃지 않고 대답했다. ${say3(P, n, why)}`;
      const b = yield { ask: '찾아온 속마음', text: t2, month: P.month, who: n, npc: n, noVar: true, options: [['"그렇게 봐 준 사람은 처음이다"라며 곁자리를 내준다', '마음에 둔 사람이 된다'], ['"생각할 시간을 달라"고 한다', '한두 해 뒤에 다시 이야기한다'], ['"고맙지만 벗으로 지내자"고 한다', '벗으로 남는다'], ['"사람을 잘못 봤다"며 돌려보낸다', '연정은 여기서 끝난다']] };
      i.say(P, t2, 'love', P.month);
      if (b === 0) yield* yes(); else if (b === 2) friend(); else if (b === 3) no();
      else { n.spark = P.year; if ((n.sparkWait = (n.sparkWait || 0) + 1) >= 2) n.spark = null; i.say(P, `${say3(P, n, ['재촉하지 않겠소.', '재촉 안 할게.', '재촉하지 않을게요.'])} ${J(nm, '은는')} 술병을 문간에 두고 갔다.`, 'love', P.month); }
    }
    return true;
  };
  // 인물 창에서 내가 먼저: 마음을 전한다 / 이제 서로 발길을 끊자고 말한다
  CN.canWoo = (P, n) => P.age >= 17 && !(P.spouse && P.spouse.alive !== false) && !!n.sex && okAge(P, n) && (n.bond || 0) >= 15 && !has(n, KIN) && !has(n, LOVE_R) && !has(n, ['원수', '제자']) && !(P.bonds || []).some(b => b !== n && b.alive !== false && has(b, LOVE_R)) && !(n.wooY > P.year - 3);
  CN.woo = function* (P, n) {
    const i = I(); n.wooY = P.year; n.loveShut = null; n.shun = null;
    const ok = i.check(P, '풍모', 52 - Math.min(20, (n.heart || 0) * 40), (n.bond || 0) / 4, `${n.name}에게 마음을 전한다 · 연정`).ok;
    if (ok) { P._loveYes = n; try { i.meet(P, n, '마음에 둔 사람'); } finally { P._loveYes = null; } n.bond = (n.bond || 0) + 8; n.heart = Math.max(n.heart || 0, 0.55); if (LIFE.LOVE) LIFE.LOVE.mark(P, n, '내가 먼저 마음을 전하던 날'); i.say(P, `돌려 말하지 않았다. "그대를 마음에 두고 있다." ${J(n.name, '이가')} 들고 있던 것을 내려놓았다. ${say3(P, n, ['…조금만 더 이야기해 주시오.', '…조금만 더 얘기해 줘.', '…조금만 더 이야기해 주세요.'])}`, 'love', P.month); }
    else { n.bond = (n.bond || 0) - 3; i.say(P, `돌려 말하지 않았다. "그대를 마음에 두고 있다." ${J(n.name, '은는')} 난처하게 웃었다. ${say3(P, n, ['고마운 말이오. 하지만 나는 그런 쪽으로 생각해 본 적이 없소.', '고마운데, 그런 쪽으로는 생각해 본 적이 없어.', '고마운 말씀이에요. 그런데 그런 쪽으로는 생각해 본 적이 없어요.'])}`, 'muted', P.month); }
  };
  CN.canCut = (P, n) => P.age >= 12 && !n.shun && !has(n, KIN) && !has(n, ['원수', '수하']);
  CN.cutVisit = function* (P, n) { const i = I(), warm = (n.bond || 0) >= 30; CN.cut(P, n); n.bond = Math.min(n.bond || 0, 5); i.say(P, `${n.name}에게 이제 서로 발길을 끊자고 했다. ${warm ? `${J(n.name, '은는')} 까닭을 물으려다 말았다. ${say3(P, n, ['…알겠소. 몸 성히 지내시오.', '…알았어. 잘 지내.', '…알겠습니다. 몸 성히 지내십시오.'])}` : `${J(n.name, '은는')} 어깨를 으쓱하고 돌아섰다.`} 그것으로 끝이었다.`, 'muted', P.month); };
})(typeof window !== 'undefined' ? window : globalThis);
