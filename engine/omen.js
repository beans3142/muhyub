// 엔진에 박힌 사건의 암시와 회상, 제안의 뒤끝(2026-12-07, 점검표 T15·T5·T6, docs/p22-events.md 7장·docs/p23-foresight.md 2장).
//  T15 습격·추살대·현상금 사냥꾼·사문 습격·토벌·다친 틈·산적의 습격·독·포로처럼 엔진이 직접 짜는 사건에도 낌새가 먼저 온다.
//      읽는 힘(눈치·경지, LIFE.V.insight 수읽기)이 50 넘으면 짐작, 70 넘으면 눈치, 95 넘으면 확신으로 말한다. 거짓은 말하지 않는다(실제 상대·머릿수만).
//      눈치 이상이면 칼이 오기 전에 채비를 고를 수 있다: 맞을 채비(이번 싸움 ×1.15), 덫(무리를 줄인다), 알림(사문 습격·토벌). 습격 자체는 피할 수 없다.
//  T5  다시 찾아온 원수에게 「언제 무슨 일로 원수가 됐는지」 한 줄(n.feud: 원수가 된 사건 이름·고른 쪽).
//  T6  제안의 속사정(LIFE.V.under)은 받아서 잘된 때만 뒤끝이 왔다. 거절한 제안(장물·찾는 물건·영입)과 순수한 호의에도 뒤끝을 단다.
// 연결: LIFE._in.fightAsk를 감싼다(peril.js·fit.js가 I().fightAsk로 부른다). life.js 안쪽(산적의 습격·추살대·포로)과 peril.js 독은 짧은 줄로 OM을 부른다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const OM = LIFE.OM = {};
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
OM.stat = { omen: [0, 0, 0, 0], prep: 0, recall: 0, kinds: {}, under: {} };

// 읽는 힘 단계: 0 못 읽음, 1 짐작, 2 눈치, 3 확신
function lvOf(P) {
  if (P.age < 12) return 0;
  const V = LIFE.V, v = V ? V.insight(P, '수읽기') : (LIFE.D ? LIFE.D.sharp(P) + P.realm * 12 : 0);
  return v >= 95 ? 3 : v >= 70 ? 2 : v >= 50 ? 1 : 0;
}
OM.lv = lvOf;
// 사건 종류마다 세 단의 낌새. {org} 상대 세력, {name} 상대 이름, {men} 머릿수, {realm} 상대 경지
const OMEN = {
  foe: [
    ['요 며칠 묵는 곳 근처에서 같은 얼굴을 두 번 보았다.', '장터 국숫집 주인이 누가 내 행방을 묻고 갔다고 했다. 낯선 사람은 아니었던 것 같다.', '사흘 전부터 나를 밟는 발소리가 있다.'],
    ['객잔 점소이가 누가 내 방을 묻고 갔다고 귀띔했다.', '묻고 간 사람의 칼집 장식을 점소이가 그려 보였다. 아는 칼이다.', '{name}이다. 오늘 밤, 해가 지면 온다.'],
  ],
  hire: [
    ['밥상을 들고 온 점소이가 처음 보는 얼굴이다.', '골목 끝 그림자가 내가 멈추면 같이 멈춘다. 돈 받고 온 손 같다.', '살수다. 혼자이고, 길이 좁아지는 곳에서 덮칠 셈이다.'],
  ],
  fac: [
    ['{org}의 표식을 단 사람들이 고을 어귀 객잔에 묵는다는 말을 들었다.', '{org} 사람들이 관도의 객잔마다 내 얼굴을 묻고 다닌다.', '{org}의 추살대다. {men}명이 둘로 나뉘어 길 앞뒤를 막을 셈이다.'],
  ],
  bounty: [
    ['저잣거리 벽에 사람 얼굴을 그린 방이 새로 붙었다는 말이 돈다.', '방에 그린 얼굴이 나다. 현상금 사냥꾼들이 고을에 모이기 시작했다.', '사냥꾼 우두머리는 {realm}이다. 졸개를 앞세우고 저는 뒤에서 기다린다.'],
  ],
  raid: [
    ['산문 아래 마을에서 낯선 장사치가 길을 자꾸 물었다고 한다.', '밤에 산새들이 한꺼번에 날아올랐다. 외원 쪽 숲이 너무 조용하다.', '{org}다. 외원 동쪽 담을 노린다. 새벽 첫 종 전에 온다.'],
  ],
  purge: [
    ['{org}가 근방 문파들에 격문을 돌렸다는 소문이 들린다.', '관도에 깃발 단 무리가 부쩍 늘었다. 우리 쪽을 향한다.', '{org}의 토벌대가 사흘 거리에 있다. 새벽 안개를 틈탈 것이다.'],
  ],
  wounded: [
    ['누워 있는 사이 문밖에서 발소리가 멎었다 가곤 했다.', '내가 다친 것을 아는 사람이 고을에 너무 많다. 누군가 말을 퍼뜨렸다.', '{name}이다. 내가 일어나기 전에 끝내려 한다.'],
  ],
  bandit: [
    ['장꾼들이 고갯길에서 사람이 사라진다고 수군거렸다.', '산 위에서 연기가 세 줄 올랐다. 산채의 신호 같다.', '오늘 밤 마을을 친다. {men}명 남짓이다.'],
  ],
  ambush: [
    ['길이 지나치게 조용하다.', '길가 덤불의 풀이 한쪽으로 눌려 있다. 누가 오래 엎드려 있었다.', '매복이다. {men}명이 양쪽 비탈에 있다.'],
  ],
};
const KIND_OF = title => /추살대|토벌대 따라|사냥꾼들이/.test(title) ? 'fac' : /현상금 사냥꾼/.test(title) ? 'bounty' : /찾아온 칼/.test(title) ? 'foe' : /사문 습격/.test(title) ? 'raid' : /^토벌$/.test(title) ? 'purge' : /다친 틈/.test(title) ? 'wounded' : /산적의 습격/.test(title) ? 'bandit' : /매복/.test(title) ? 'ambush' : null;
function fill(P, s, n) {
  const i = I();
  return String(s).replace(/\{(org|name|men|realm)\}(이|가|은|는|을|를)?/g, (_, k, j) => {
    const v = k === 'org' ? (n.org || '저쪽') : k === 'name' ? n.name : k === 'men' ? String(Math.max(2, n.men || 1)) : (i.REALMS[n.realm] || '고수');
    return j ? i.J(v, { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를' }[j]) : v;
  });
}
// 낌새 한 줄(단계가 모자라면 빈 글)
OM.line = function (P, kind, n, lv) {
  const sets = OMEN[kind]; if (!sets || !n) return '';
  if (lv == null) lv = lvOf(P);
  if (lv < 1) return '';
  const set = pk(P, sets), s = set[Math.min(lv, 3) - 1];
  OM.stat.omen[lv]++; OM.stat.kinds[kind] = (OM.stat.kinds[kind] || 0) + 1;
  return fill(P, s, n);
};
// 원수가 된 내력(T5)
OM.recall = function (P, n) {
  const fd = n && n.feud; if (!fd || !fd.t || fd.y == null) return '';
  const i = I(), ago = i.agoText ? i.agoText(P, fd.y, null) : `${P.year - fd.y}년 전`;
  OM.stat.recall++;
  return `${ago} 「${fd.t}」${fd.pick ? ` 때 「${fd.pick}」 쪽을 고른 일로` : ' 일로'} 원수가 된 사람이다.`;
};

// 칼이 오기 전의 채비(눈치 이상). 습격 자체는 피할 수 없다
function* prep(P, kind, n, title) {
  const i = I(), sect = kind === 'raid' || kind === 'purge';
  const opts = [['맞을 채비를 한다', '칼을 갈고 자리를 고른다. 싸움이 조금 낫다', 'fore']];
  if ((n.men || 0) > 1) opts.push(['길목에 덫을 놓는다', '지략. 통하면 저쪽 머릿수가 준다', 'fore']);
  if (sect) opts.push(['장로들께 알려 외원을 지킨다', '통하면 사형제들이 함께 막는다. 공도 오른다', 'fore']);
  opts.push(['모르는 척 기다린다', '', 'fore']);
  let ch = P.auto ? Math.floor(P.R() * opts.length) : yield { ask: title, text: '칼이 오기 전이다. 무엇을 해 둘까.', month: P.month, who: n, options: opts };
  if (!Number.isInteger(ch) || !opts[ch]) ch = 0;
  const o = opts[ch][0]; i.say(P, `▸ ${o}`, 'pick');
  const sk = n.id || n.name;
  if (o === '맞을 채비를 한다') { (P.studied = P.studied || {})[sk] = Math.max((P.studied || {})[sk] || 1, 1.15); (P._prepNote = P._prepNote || {})[sk] = '미리 골라 둔 자리에서 칼을 받았다. 저쪽이 올 길을 이미 알고 있었다.'; OM.stat.prep++; }
  else if (o === '길목에 덫을 놓는다') { const r = i.check(P, '지략', 55, 0, '덫'); if (r.ok) { const cut = Math.max(1, Math.round((n.men || 2) * 0.35)); n.men = Math.max(1, (n.men || 2) - cut); i.say(P, `덫에 걸린 자들이 비명을 질렀다. 덤벼 오는 수가 ${cut}명 줄었다.`, 'ok'); OM.stat.prep++; } else i.say(P, '덫은 들켰다. 저쪽이 길을 돌아왔다.', 'muted'); }
  else if (o === '장로들께 알려 외원을 지킨다') { const r = i.check(P, '지략', 45, 0, '알림'); if (r.ok) { n.men = Math.max(1, Math.round((n.men || 4) * 0.6)); (P.studied = P.studied || {})[sk] = Math.max((P.studied || {})[sk] || 1, 1.1); (P._prepNote = P._prepNote || {})[sk] = '미리 알린 덕에 사형제들이 제자리에 서 있었다.'; P.merit = (P.merit || 0) + 5; i.say(P, '장로들이 반신반의하다 외원에 사람을 세웠다.', 'ok'); OM.stat.prep++; } else i.say(P, '"꿈자리가 사나웠느냐." 장로들은 웃어넘겼다.', 'muted'); }
}
// 엔진 사건의 앞머리: 회상 한 줄, 낌새 한 줄, (눈치 이상이면) 채비
OM.before = function* (P, n, title, kind) {
  if (!P.alive || !n || P.age < 12) return;
  const i = I(), k = kind || KIND_OF(title || ''); if (!k) return;
  const rc = k === 'foe' || k === 'wounded' ? OM.recall(P, n) : '';
  if (rc) i.say(P, rc, 'recall');
  const lv = lvOf(P), ln = OM.line(P, k, n, lv);
  if (ln) i.say(P, ln, lv >= 3 ? 'hint' : 'muted');
  if (lv >= 2 && !P.captivity && !P.jail && (P._askN ? P._askN.n : 0) < 9) yield* prep(P, k, n, title);
};
// LIFE._in.fightAsk를 감싼다: 정해진 습격 제목일 때만 앞머리를 붙인다
const OMEN_TITLE = /추살대|현상금 사냥꾼|찾아온 칼|사문 습격|^토벌$|다친 틈을 노린 자/;
OM.wrap = function () {
  const i = I(); if (!i || i._omenWrapped) return;
  const orig = i.fightAsk; i._omenWrapped = true;
  i.fightAsk = function* (P, n, title, opts = {}) { if (OMEN_TITLE.test(title || '') && !opts.noOmen) yield* OM.before(P, n, title, /찾아온 칼/.test(title) && /살수/.test((n && n.role) || '') ? 'hire' : null); return yield* orig(P, n, title, opts); };
};
OM.wrap();

// 독(peril.js): 낌새를 읽으면 알아챌 문턱이 낮아진다
OM.poisonBonus = function (P) {
  const lv = lvOf(P); if (lv < 1) return 0;
  const i = I(); OM.stat.omen[lv]++; OM.stat.kinds.poison = (OM.stat.kinds.poison || 0) + 1;
  i.say(P, pk(P, [['밥상을 들고 온 점소이의 손끝이 떨렸다.', '찻잔 가장자리에 하얀 가루 자국이 말라붙어 있다.', '국에서 쓴 아몬드 냄새가 난다. 비상(砒霜)이다.'], ['오늘따라 술 시중이 지나치게 살갑다.', '술병 마개에 바늘 자국이 있다. 누가 무언가를 넣었다.', '술에 독이 들었다. 넣은 자는 문밖에서 기다린다.']])[lv - 1], lv >= 2 ? 'hint' : 'muted');
  return lv * 8;
};
// 포로의 나날(life.js 「○○의 포로」): 감시의 틈을 읽는다
OM.captive = function (P) {
  const lv = lvOf(P); if (lv < 1) return '';
  OM.stat.omen[lv]++; OM.stat.kinds.captive = (OM.stat.kinds.captive || 0) + 1;
  return ['보초가 바뀌는 때가 있는 것 같다.', '그믐 무렵 보초가 술을 마신다. 그때 담 밑이 비는 것 같다.', '그믐밤 이경, 보초 둘이 술을 마시러 자리를 뜬다. 북쪽 담 아래 배수구가 바깥으로 이어진다.'][lv - 1];
};

// ---------- T6: 제안 뒤의 속사정, 그 뒤끝 ----------
const V = LIFE.V;
if (V && V.afterUnder && !V._omenWrapped) {
  V._omenWrapped = true;
  const after0 = V.afterUnder, hook0 = V.hook;
  V.afterUnder = function (P, t, c, stage, U) {
    after0(P, t, c, stage, U);
    if (!U || !P.alive) return;
    const i = I(), due = P.year + 1 + Math.floor(P.R() * 3), giver = U.npc;
    const took = c === U.ci, good = ['성공', '대성공'].includes(stage);
    // 거절한 제안: 장물이면 임자의 사례, 찾는 물건이면 추적자가 묻고 간다, 영입이면 정체를 밝히고 다시 온다
    // 2026-12-07: 생당 0.2~0.4번이 되도록 확률을 올리고(속셈 있는 제안 0.6), 순수한 호의를 사양한 것도 0.4로 뒤끝을 남긴다(그 사람의 그 뒤)
    if (!took && U.k === 'pure' && P.R() < 0.4 && giver && giver.alive !== false) {
      OM.stat.under['거절:pure'] = (OM.stat.under['거절:pure'] || 0) + 1;
      i.addHook(P, { k: '거절의 뒤끝', n: giver, due, why: `「${t.n}」 때 ${LIFE._in.J(giver.name, '이가')} 내민 ${LIFE._in.J(U.what, '을를')} 받지 않은 일`, u: { kind: 'pure', what: U.what, giver: giver.name, t: t.n, fid: null } });
      return;
    }
    if (!took && U.k !== 'pure' && P.R() < 0.6) {
      OM.stat.under['거절:' + U.k] = (OM.stat.under['거절:' + U.k] || 0) + 1;
      if (U.k === 'recruit') { giver.hiddenFid = U.fid; i.addHook(P, { k: '영입의 첫 수', n: giver, due, why: `「${t.n}」 때 ${giver.name}의 호의를 사양한 일`, u: { fid: U.fid, t: t.n } }); return; }
      const who = U.k === 'stolen' ? i.makeNpc(P, U.owner, [-1, 0]) : (() => { const f = i.facDef(U.fid), o = i.makeNpc(P, `${f.n}의 추적자`, [0, 1]); o.org = f.n; o.fid = f.id; return o; })();
      i.addHook(P, { k: '거절의 뒤끝', n: who, due, why: `「${t.n}」 때 ${LIFE._in.J(giver.name, '이가')} 내민 ${LIFE._in.J(U.what, '을를')} 받지 않은 일`, u: { kind: U.k, what: U.what, giver: giver.name, t: t.n, fid: U.fid || null } });
      return;
    }
    // 순수한 호의를 받았다: 몇 해 뒤 그 사람이 곤경에 빠져 찾아온다
    if (took && good && U.k === 'pure' && P.R() < 0.18 && giver.alive !== false) {
      OM.stat.under.호의 = (OM.stat.under.호의 || 0) + 1;
      i.addHook(P, { k: '호의의 뒤끝', n: giver, due, why: `「${t.n}」 때 ${giver.name}에게서 받은 ${U.what}`, u: { what: U.what, t: t.n } });
    }
  };
  V.HOOKS.push('거절의 뒤끝', '호의의 뒤끝');
  // 처지 장면에서 청을 사양했을 때(engine/standing.js runScene이 부른다)
  OM.declined = function (P, sc, c, npc) {
    if (!npc || !P.alive || P.R() >= 0.3) return;
    OM.stat.under['거절:scene'] = (OM.stat.under['거절:scene'] || 0) + 1;
    I().addHook(P, { k: '거절의 뒤끝', n: npc, due: P.year + 1 + Math.floor(P.R() * 3), why: `「${sc.n}」 때 ${I().J(npc.name, '이가')} 청한 일을 사양한 일`, u: { kind: 'scene', what: `「${sc.n}」의 청`, giver: npc.name, t: sc.n, fid: null } });
  };
  V.hook = function* (P, h, mo) {
    if (h.k !== '거절의 뒤끝' && h.k !== '호의의 뒤끝') { yield* hook0(P, h, mo); return; }
    const i = I(), n = h.n, u = h.u || {}, lead = i.recallLine(P, { y: h.y, m: null, from: u.t, pick: null });
    let text, opts;
    if (h.k === '호의의 뒤끝') {
      text = `${lead} 그때 ${u.what}${i.J(u.what, '을를').slice(-1)} 거저 내주던 ${i.J(n.name, '이가')} 오늘 밤 문을 두드렸다. 옷이 찢기고 얼굴이 질려 있다. "쫓기고 있소. 하룻밤만…"`;
      opts = [
        { t: '숨겨 준다', c: '수읽기', dc: 50, ok: ['align+4', 'bond+20', 'rel:은혜 입은 이'], bad: ['align+3', 'bond+15', 'hurt:경상'], okT: '쫓던 자들이 문 앞을 지나쳐 갔다. 새벽에 그가 몇 번이고 절하고 떠났다.', badT: '쫓던 자들이 들이닥쳤다. 몸싸움 끝에 그를 뒷문으로 빼냈다.' },
        { t: '노자를 쥐여 다른 길로 보낸다', c: '없음', ok: ['wealth-10', 'bond+5'], okT: '노자를 쥐여 주고 산길을 일러 주었다. 그가 고개를 숙이고 어둠 속으로 사라졌다.' },
        { t: '모른 척 문을 닫는다', c: '없음', ok: ['bond-25', 'align-3'], okT: '문을 닫았다. 문밖에서 한참 숨소리가 들리다 멀어졌다. 그 뒤로 그의 소식은 듣지 못했다.' },
      ];
    } else if (u.kind === 'pure' || u.kind === 'scene') {
      // 사양한 호의·청: 그 사람의 그 뒤. 잘된 쪽과 기운 쪽이 반반
      const up = P.R() < 0.5;
      text = up
        ? `${lead} ${i.J(n.name, '이가')} 다시 찾아왔다. 그때 내가 사양한 ${u.what}${i.J(u.what, '은는').slice(-1)} 다른 사람이 맡아 일이 잘 풀렸다고 한다. 옷차림이 한결 나아졌다. "그때 서운했소. 지금은 고맙게 생각하오. 그 덕에 내 발로 섰으니." 그가 술 한 병을 내려놓는다.`
        : `${lead} ${i.J(n.name, '이가')} 다시 찾아왔다. 몰라보게 야위었다. 그때 내가 사양한 ${u.what}${i.J(u.what, '은는').slice(-1)} 끝내 맡을 사람을 못 찾았고, 그 일로 많은 것을 잃었다고 한다. "탓하러 온 것은 아니오. 한 번만 더 청하러 왔소."`;
      opts = up ? [
        { t: '술잔을 나누며 그간의 이야기를 듣는다', c: '없음', ok: ['bond+15', 'rel:벗'], okT: '밤늦도록 이야기했다. 서운함은 술잔 속에 녹았다.' },
        { t: '그때 사양한 까닭을 털어놓는다', c: '성품', dc: 45, ok: ['bond+20', 'grow:성품'], bad: ['bond+5'], okT: '그가 한참 듣더니 웃었다. "그런 사정이었구려. 진작 말하지."', badT: '말이 엇나갔다. 그가 웃었지만 눈은 웃지 않았다.' },
      ] : [
        { t: '이번에는 청을 받는다', c: '없음', ok: ['wealth-15', 'bond+25', 'rel:은혜 입은 이', 'align+3'], okT: '그의 일을 맡았다. 늦었지만 그가 다시 일어설 발판은 되었다.' },
        { t: '돈으로 돕고 일은 사양한다', c: '없음', ok: ['wealth-10', 'bond+5'], okT: '은자를 쥐여 주었다. 그가 고개를 숙였다. "고맙소. 그래도 그때 그 손이 더 필요했소."' },
        { t: '다시 사양한다', c: '없음', ok: ['bond-20', 'align-2'], okT: '그가 말없이 일어섰다. 문을 나서는 등이 처음 왔을 때보다 굽어 있었다.' },
      ];
    } else if (u.kind === 'stolen') {
      text = `${lead} ${n.role} ${i.J(n.name, '이가')} 찾아왔다. 그때 ${u.giver}${i.J(u.giver, '이가').slice(-1)} 내밀던 ${u.what}${i.J(u.what, '은는').slice(-1)} 자기 집에서 도둑맞은 것이었다고 한다. "받은 사람들은 다 찾아냈소. 받지 않은 사람은 당신 하나뿐이더구려."`;
      opts = [
        { t: '그때 일을 아는 대로 말해 준다', c: '없음', ok: ['fame+40', 'rel:은혜 입은 이'], okT: `그가 고개를 끄덕이며 은자 한 꾸러미를 내려놓고 갔다. 며칠 뒤 ${u.giver}${i.J(u.giver, '이가').slice(-1)} 관아에 끌려갔다는 말이 들렸다.` },
        { t: '남의 일이라며 입을 다문다', c: '없음', ok: [], okT: '그가 한참 나를 보다 돌아갔다.' },
      ];
    } else {
      const f = u.fid && i.facDef(u.fid);
      text = `${lead} ${f ? f.n + '의 ' : ''}사람들이 찾아왔다. 그때 ${u.giver}${i.J(u.giver, '이가').slice(-1)} 내밀던 ${u.what}${i.J(u.what, '은는').slice(-1)} 그들이 잃어버린 비전의 물건이었다. "그자가 어디로 갔는지 아시오?"`;
      opts = [
        { t: '본 대로 일러 준다', c: '없음', ok: ['rep+25', 'rel:은혜 입은 이'], okT: `그들이 포권하고 떠났다. ${f ? f.n + '에 내 이름이 좋게 남았다.' : ''}` },
        { t: '모른다고 한다', c: '수읽기', dc: 45, ok: [], bad: ['rep-10'], okT: '그들은 더 묻지 않고 돌아갔다.', badT: '내 얼굴을 보던 그들의 눈빛이 식었다. "그렇다면 할 수 없지."' },
      ];
    }
    const ch0 = P.auto ? Math.floor(P.R() * opts.length) : yield { ask: h.k === '호의의 뒤끝' ? '찾아온 은인' : '그때 받지 않은 것', text, month: mo, who: n, options: opts.map(o => [o.t, '', 'fore']) };
    const o = opts[Number.isInteger(ch0) && opts[ch0] ? ch0 : 0];
    i.say(P, text, 'big', mo); i.say(P, `▸ ${o.t}`, 'pick', mo);
    const ok = !o.c || o.c === '없음' ? true : i.check(P, o.c, o.dc || 50).ok;
    const tt = ok ? o.okT : o.badT; if (tt) i.say(P, tt, ok ? 'ok' : 'ng', mo);
    P.fxWhy = `「${u.t}」의 뒤끝으로`;
    for (const e of (ok ? o.ok : o.bad) || []) { if (!P.alive) break; if (/^rep[+-]/.test(e) && u.fid) { i.repAdd(P, u.fid, +e.slice(3)); continue; } yield* i.applyFx(P, [e], n, null); }
    P.fxWhy = null;
  };
}
})(typeof window !== 'undefined' ? window : globalThis);
