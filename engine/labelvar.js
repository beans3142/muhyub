// 같은 선택지를 처지에 따라 다르게 보이기(2026-12-21 사용자: 같은 선택지여도 다르게 표시. 평균 다섯, 최소 두 가지 꼴.
//   「맞선다 / 한 수 일러 준다 / 지도해 준다」처럼 경지 차로 말이 바뀌고, 「(안 될 것 같지만) 맞선다 / (죽음을 각오하고) 맞선다」처럼
//   형세·각오가 앞에 붙는다. 우연·몸·특성·사이·이름·나이·살림 등 게임 안의 것을 최대한 쓴다)
// 화면에만 바꾼다. 엔진의 선택지 글과 고른 뒤의 길은 그대로다(engine/choice.js가 보여 줄 물음(sq)에만 입힌다).
// 꼴 하나를 고르는 법: 그 선택지에 맞는 줄(가족)의 꼴 가운데 지금 처지에서 열린 것 + 맨 꼴. 같은 해·같은 사건 안에서는 늘 같은 꼴(깜박이지 않게).
// 측정: LIFE.LV.forms(P, q, label)은 지금 처지에서 열린 꼴 목록. tools/lv_stat.js가 처지 표본을 돌며 선택지마다 몇 가지 꼴이 나오는지 센다
(function (G) {
  const LIFE = G.LIFE; if (!LIFE) return;
  const LV = LIFE.LV = {};
  const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').trim();
  const hash = s => { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 건드리지 않는 물음: 메뉴·글 적기·싸움 방식·이름 짓기
  const SKIP_ASK = /이름을 짓|태어|이번 달 할 일|앞으로 몇 해|올해 찾아갈|세력의 체제|상점|장터$|경매|^싸움$|쓰러진 상대|대치|추격|난전|결전|방어전|약방|대장간|헌책방|가게|흑점|입문할 곳|어디로|무엇을 배울|어느 무공|성인식/;
  const SKIP_LAB = /^["“「(←◆]|…$|^다른 수|^그 밖의|^[^가-힣]| — /;
  // 줄(가족): 선택지 끝말로 가른다. 앞줄이 먼저
  const FAM = [
    ['kill', /((?<!숨을 )죽인다|숨통을 끊는다|목을 벤다|벤다|끝장낸다|베어 버린다)$/],
    ['fight', /(맞선다|맞서 싸운다|싸운다|덤빈다|겨룬다|부딪친다|칼을 뽑는다|막아선다|받아친다|상대한다|응수한다|비무에 응한다|도전한다)$/],
    ['refuse', /(거절한다|사양한다|뿌리친다|돌려보낸다|물리친다|손사래 친다|응하지 않는다)$/],
    ['leave', /(물러난다|물러선다|지나친다|돌아선다|피한다|자리를 뜬다|떠난다|도망친다|달아난다|모른 척한다|내버려 둔다|손을 뗀다|그만둔다|발을 뺀다)$/],
    ['accept', /(받아들인다|받는다|들어준다|맡는다|응한다|따른다|승낙한다|약속한다|허락한다|간다)$/],
    ['give', /(내준다|나눠 준다|돕는다|베푼다|건넨다|도와준다|바친다|쥐여 준다|갚는다|대신 낸다)$/],
    ['talk', /(달랜다|따진다|타이른다|설득한다|묻는다|말린다|청한다|부탁한다|말을 건다|중재한다|여쭌다|캐묻는다|알린다|고한다|아뢴다|털어놓는다|사과한다)$/],
    ['watch', /(지켜본다|살핀다|엿본다|기다린다|두고 본다|알아본다|뒤를 밟는다|훔쳐본다)$/],
    ['act', /다$/],
  ];
  const famOf = l => { const f = (FAM.find(f => f[1].test(l)) || [null])[0]; return f === 'fight' && /^말로|말로 /.test(l) ? 'talk' : f; };
  // 맨 동사만인 싸움 말: 경지 차가 크면 말 자체가 바뀐다
  const PLAIN_FIGHT = /^(정면으로 )?(맞선다|맞서 싸운다|겨룬다|상대한다|응수한다|비무에 응한다|받아친다)$/;
  function ctx(P, q) {
    const RPT = LIFE.RPT; let c = null;
    try { c = RPT && RPT.ctxOf ? RPT.ctxOf(P, q) : null; } catch (e) { c = null; }
    c = c || { P, n: null, bond: 0, rel1: () => false, has: () => false, me: {}, kid: P.age < 15, old: P.age >= 55, hurt: P.hurt || 0, fame: 0, infamy: 0, wealth: P.wealth || 0, rank: 0, head: false };
    const n = c.n; c.diff = n && typeof n.realm === 'number' ? (P.realm || 0) - n.realm : null; // 경지 차(날것): 다섯 단계를 가르는 데
    c.junior = !!n && (c.rel1('제자', '사제', '사매', '자식', '손주', '아우') || (n.age || 30) + 12 < P.age);
    c.senior = !!n && (c.rel1('스승', '사부', '사형', '사저', '사숙', '사백', '아버지', '어머니', '장문인', '가주') || (n.age || 30) > P.age + 15);
    c.spar = /비무|대련|겨루|한 수|무관|교류|대회|도전/.test(`${plain(q.ask)} ${plain(typeof q.text === 'string' ? q.text : '').slice(0, 200)}`);
    c.dead = /죽이|죽는|죽을|죽인|목숨|피를|피투성|살수|습격|추살|원수|칼을 뽑|칼자루|칼끝|매복|자객|칼부림|해치러|목을 노|보복|뒤탈|복수|원한을 갚|쫓기|추격/.test(`${plain(q.ask)} ${plain(typeof q.text === 'string' ? q.text : '').slice(0, 400)}`);
    { const RL = LIFE.RPT && LIFE.RPT.last; if (RL && RL.q && plain(RL.q.ask) === plain(q.ask) && /^(hostile|war|crime)$/.test(RL.kind || '')) c.dead = true; } // 대응 층이 이 물음을 싸움·전장·범죄로 읽었으면 목숨이 걸린 자리
    c.mood = P.disp || (P.flags && P.flags.disp) || null;
    const tr = c.me && c.me.tr ? c.me.tr : new Set((P.traits || []).map(t => t.n || t));
    c.tr = x => tr.has(x);
    return c;
  }
  // 꼴들: [무게, 글]. '$'는 원래 선택지. 무게가 클수록 그 처지를 잘 드러낸다
  function forms(P, q, label, c) {
    const l = plain(label), fam = famOf(l), out = [[1, '$']];
    const add = (w, t) => out.push([w, t]);
    // 사건 하나하나에 맞춘 꼴(data/rp_ev_*.js의 vary): E['제목'].vary = { '선택지 글': [[c => 조건, '꼴'], ...] }. 그 처지면 가장 앞
    { const ask = plain(q.ask), EV = (G.RP_EV || {})[ask] || (G.RP_EV || {})[ask.replace(/^.*· /, '').trim()], V = EV && EV.vary && EV.vary[l];
      if (V) for (let [w, t] of V) { let ok = false; try { ok = typeof w === 'function' ? !!w(c) : !!w; } catch (e) { ok = false; } if (ok && /\{(n|fac)[|}]/.test(t)) { if (/\{n/.test(t) && !c.n) ok = false; else if (LIFE.RPT && LIFE.RPT.fill) t = LIFE.RPT.fill(t, c); } if (ok) add(2.8, t); } } // {n}은 상대 이름으로 채우고, 상대가 없으면 그 꼴은 쓰지 않는다
    if (!fam) return out;
    const d = c.diff, n = c.n, b = c.bond || 0;
    // 몸·나이·상처: 어느 줄에나
    if (/fight|kill|leave|act|give/.test(fam)) { if (c.hurt >= 2) add(1.6, '(상처를 안고) $'); else if (c.hurt === 1) add(1.1, '(욱신거리는 몸으로) $'); }
    const manner = /(웃으며|웃는 낯|울며|하게 |스럽게 |듯이? |헤헤|싱긋|빙긋|넙죽|슬쩍|몰래)/.test(l); // 이미 몸짓·말투가 들어 있는 선택지(「헤헤 웃으며 …」)엔 말투 꼴을 덧대지 않는다
    if (c.kid && c.dead && /fight|refuse|act/.test(fam)) add(1.2, fam === 'fight' ? '(작은 주먹을 쥐고) $' : '(겁이 나지만) $');
    if (c.kid && fam === 'talk' && !manner && (c.dead || (n && c.bond < 0))) add(1.2, '(울먹이며) $');
    if (P.age >= 65 && /fight|act|give/.test(fam)) add(1.2, '(늙은 몸을 일으켜) $');
    // 줄마다
    if (fam === 'fight' || fam === 'kill') {
      if (d != null) {
        if (d <= -3) { add(2.6, '(죽음을 각오하고) $'); add(2.2, '(이길 수 없음을 알면서도) $'); }
        else if (d === -2) { add(2.3, '(안 될 것 같지만) $'); add(1.8, '(목숨을 걸고) $'); }
        else if (d === -1) { add(1.8, '(이를 악물고) $'); add(1.3, '(한 수 밀리는 줄 알면서) $'); }
        else if (d === 0) { add(1.2, '(숨을 고르고) $'); add(1.0, '(호각이라 여기며) $'); }
        else if (d <= 2) { add(1.6, '(여유를 두고) $'); if (fam === 'fight' && PLAIN_FIGHT.test(l) && !c.dead && (c.spar || c.junior)) add(2.2, '가볍게 받아 준다'); }
        else if (fam === 'fight' && PLAIN_FIGHT.test(l) && !c.dead && (c.spar || c.junior)) { add(2.6, d >= 5 || c.junior ? '지도해 준다' : '한 수 일러 준다'); add(1.5, '(손속을 늦추고) $'); }
        else { add(2.0, fam === 'kill' ? '(단칼에) $' : '(한 손만 쓰며) $'); add(1.4, '(손을 다 쓸 것도 없이) $'); }
      } else { // 상대가 정해지지 않은 싸움: 내 경지와 위험으로
        if (c.dead) add(1.5, '(칼자루를 고쳐 쥐고) $');
        if ((c.realm || 0) >= 5) add(1.5, '(여유 있게) $'); else if ((c.realm || 0) <= 1 && c.dead) add(1.7, '(떨리는 손으로) $');
        if (c.stake >= 3) add(1.6, '(물러설 곳이 없어) $');
      }
      if (c.tr('천살성')) add(2.0, fam === 'kill' ? '(망설임 없이) $' : '(피가 끓어올라) $');
      if (fam === 'kill' && b >= 40) add(2.2, '(눈을 질끈 감고) $');
      if (fam === 'kill' && c.me && c.me.jeong) add(1.4, '(끝내 칼을 들어) $');
      if (c.lover || c.kin) add(1.2, '(물러설 수 없어) $');
      if (c.fame >= 3 && fam === 'fight') add(1.3, '(이름을 걸고) $');
    }
    if (fam === 'leave') {
      if (d != null && d >= 2) add(1.9, '(상대할 가치도 없다며) $'); else if (d != null && d <= -2) { add(1.9, '(목숨이 먼저라) $'); add(1.6, '(분하지만) $'); }
      if (c.hurt) add(1.5, '(상처를 핑계로) $');
      if (b >= 50) add(1.6, '(아쉬움을 삼키고) $');
      if (c.me && c.me.jeong && c.dead) add(1.4, '(마음에 걸리지만) $');
      if (c.kid) add(1.4, '(겁이 나서) $');
      add(0.7, '(못 본 척) $');
    }
    if (fam === 'accept') {
      if (b >= 50) add(1.7, '(기꺼이) $'); else if (n && b <= 0) add(1.6, '(마지못해) $');
      if (c.senior || (c.rank && c.rank <= 2)) add(1.3, '(명이니) $');
      if (c.fame >= 2) add(1.2, '(체면을 생각해) $');
      if (c.wealth < 3 && /돈|냥|빚|값/.test(plain(typeof q.text === 'string' ? q.text : ''))) add(1.5, '(빠듯한 살림이지만) $');
      add(0.8, '(잠시 생각하다가) $');
    }
    if (fam === 'refuse') {
      if (b >= 50) add(1.7, '(미안하지만) $'); else if (n && b <= -10) add(1.6, '(딱 잘라) $');
      if (c.senior) add(1.6, '(송구하지만) $');
      if (c.me && c.me.cold) add(1.3, '(차갑게) $');
      if (d != null && d >= 2) add(1.2, '(눈길도 주지 않고) $');
      add(0.8, '(고개를 저으며) $');
    }
    if (fam === 'give') {
      if (c.wealth >= 200) add(1.5, '(아낌없이) $'); else if (c.wealth < 5) add(1.7, '(가진 것을 털어) $');
      if (b >= 40) add(1.4, '(정을 담아) $');
      if (c.me && c.me.sapa) add(1.2, '(셈은 나중에 하기로 하고) $');
      add(0.8, '(말없이) $');
    }
    if (fam === 'talk') {
      if (c.junior) add(1.6, '(어른답게) $'); else if (c.senior) add(1.6, '(예를 갖춰) $');
      if (b >= 60) add(1.5, '(허물없이) $'); else if (n && b <= -20) add(1.5, '(속은 끓지만) $');
      if (c.tr('말재주') || c.tr('넉살')) add(1.7, '(넉살 좋게) $');
      if (c.tr('경국지색') && n && n.sex && n.sex !== P.sex) add(1.8, '(눈웃음을 머금고) $');
      if (c.fame >= 3) add(1.2, '(이름값을 믿고) $');
      if (c.me && c.me.cold && !manner) add(1.1, '(담담히) $');
      if (c.me && c.me.hot && /따진다|말린다|캐묻는다/.test(l)) add(1.2, '(목소리를 높여) $');
      if (c.hurt && !manner) add(1.0, '(숨을 고르며) $');
      if (d != null && d >= 3) add(1.2, '(기세를 거두고) $');
    }
    if (fam === 'watch') {
      if (c.tr('의심의 눈')) add(1.6, '(의심을 거두지 않고) $');
      const sneak = /(엿본다|훔쳐본다|뒤를 밟는다|숨어|몰래)/.test(l);
      if (sneak && c.realm >= 3) add(1.3, '(기척을 죽이고) $');
      if (c.kid && !c.dead) add(1.1, '(호기심에 눈을 빛내며) $');
      if (c.me && c.me.cold) add(1.0, '(표정 없이) $');
    }
    if (fam === 'act' && !manner) { // 그 밖의 행동: 장면의 급함과 손에 잡히는 일인지로만 고른다(아무 데나 붙는 「망설임 없이」는 뺐다)
      const hands = /(잡|든다|올라|버틴|밟|붙잡|메고|안고|안는다|옮긴|끌어|감싼|묶는다|막는다|던진|파낸|캔다|두드린)/.test(l);
      if (c.dead || c.stake >= 3) { add(1.3, '(서둘러) $'); if (hands) add(1.2, '(이를 악물고) $'); }
      else if (hands) add(1.0, '(조심스럽게) $');
      if (c.me && c.me.hot && c.dead) add(1.2, '(울컥해서) $');
      if (c.me && c.me.cold) add(1.0, '(담담히) $');
    }
    // 어느 처지에서나 열리는 말투 꼴(우연으로 갈림): 줄마다 그 동사에 어색하지 않은 것만
    const NEUTRAL = {
      fight: ['(자세를 낮추고) $'], kill: ['(단숨에) $'], leave: ['(못 본 척) $'], accept: ['(잠시 생각하다가) $'], refuse: ['(고개를 저으며) $'],
      give: ['(말없이) $'], watch: /기다린다$/.test(l) ? ['(잠자코) $', '(숨을 죽이고) $'] : /(엿본다|훔쳐본다|뒤를 밟는다|숨어|몰래)/.test(l) ? ['(숨을 죽이고) $'] : ['(찬찬히) $', '(꼼꼼히) $'],
      talk: manner ? ['(슬그머니) $'] : [/(청한다|부탁한다|여쭌다|아뢴다)$/.test(l) ? '(고개를 숙이고) $' : '(나직이) $', /(묻는다|캐묻는다|따진다)$/.test(l) ? '(단도직입으로) $' : '(조심스레) $'],
      act: manner ? [c.dead ? '(서둘러) $' : '(슬그머니) $'] : ['(잠시 망설이다) $', c.dead ? '(서둘러) $' : '(곧장) $'],
    }[fam] || [];
    for (const t of NEUTRAL) add(0.6, t);
    // 성향(engine/disposition): 지금 마음의 결
    if (c.mood && typeof c.mood === 'string') add(1.0, `(${c.mood}) $`);
    return out;
  }
  LV.forms = function (P, q, label) { const c = ctx(P, q); return forms(P, q, label, c).map(f => f[1].replace('$', plain(label))); };
  LV.famOf = famOf;
  // 한 선택지의 꼴 하나: 무게 큰 것일수록 잘 뽑히되, 사건·해마다 고정
  function pick(P, q, label, c) {
    const fs = forms(P, q, label, c); if (fs.length < 2) return label;
    const top = Math.max(...fs.map(f => f[0]));
    // 처지가 분명하면(무게 둘 넘는 꼴) 그것이 주로 나온다. 아니면 맨 꼴이 절반 남짓
    const pool = top >= 2 ? fs.filter(f => f[0] >= top - 0.6) : fs.concat([[1.4, '$']]);
    const tot = pool.reduce((s, f) => s + f[0], 0);
    let r = (hash(`${plain(q.ask)}|${plain(label)}|${P.year}|${P.month || 0}`) % 10000) / 10000 * tot;
    for (const f of pool) { r -= f[0]; if (r <= 0) return f[1].replace('$', plain(label)); }
    return label;
  }
  // 보여 줄 물음 전체에 입힌다. 선택지 글을 키로 쓰는 표시 자료(_rp, _lead)도 따라 바꾼다
  const WEAK = /^\((담담히|곧장|잠시 망설이다|잠시 생각하다가|서둘러|슬그머니|말없이|나직이|조심스레|조심스럽게|찬찬히|꼼꼼히|고개를 저으며|고개를 숙이고|못 본 척|잠자코|숨을 죽이고|표정 없이|단도직입으로)\)/;
  // 말뜻이 흐린 선택지는 무엇을 하는 것인지 보이게 바꿔 보인다(2026-12-24 사용자: 의미를 도저히 못 알아먹겠다). 엔진의 글은 그대로다
  const CLEAR = {
    '빠름을 붙든다': '남보다 먼저 베는 법만 판다', '무거움을 붙든다': '한 칼에 눌러 버리는 힘을 기른다', '변화를 붙든다': '같은 초식에서 매번 다른 끝을 낸다',
    '지킴을 붙든다': '받아 내고 버티는 법을 몸에 새긴다', '읽기를 붙든다': '상대가 칠 자리를 먼저 읽는 눈을 기른다',
    '몸을 고르게 다잡으며 천천히 민다': '서두르지 않고 조금씩 벽을 민다', '기운을 고르게 다스리며 천천히 민다': '서두르지 않고 기운을 조금씩 벽에 댄다',
    '단번에 벽을 친다': '몸이 상하더라도 오늘 단번에 뚫는다', '눈을 질끈 감고 단번에 벽을 친다': '겁이 나지만 오늘 단번에 뚫는다',
    '스승의 가르침 한 마디를 되새긴다': '스승이 싸울 때 하라던 대로 숨부터 고른다', '지난 싸움의 그 한 수를 따라 민다': '지난 싸움에서 본 상대의 한 수를 흉내 내며 벽을 민다',
  };
  LV.dressQ = function (P, q) {
    if (!P || P.auto || !q || q.input || !Array.isArray(q.options) || q.options.length < 2) return q;
    if (SKIP_ASK.test(plain(q.ask))) return q;
    const c = ctx(P, q), map = {};
    let decorated = 0; const used = new Set();
    const opts = q.options.map(o => {
      const l = plain(Array.isArray(o) ? o[0] : o);
      if (!l || SKIP_LAB.test(l) || l.length > 26 || /\(/.test(l)) return o;
      let v = CLEAR[l] || pick(P, q, l, c);
      // 한 화면이 괄호투성이가 되지 않게: 괄호 꼴은 선택지 셋 중 하나 남짓
      if (v !== l && /^\(/.test(v) && decorated >= Math.min(3, Math.ceil(q.options.length / 3))) v = l;
      // 처지가 비치지 않는 말투 꼴(담담히·곧장·잠시 망설이다 …)은 한 물음에 하나만. 첫 장에 셋씩 붙으면 기계가 단 꼬리표로 읽힌다
      if (v !== l && WEAK.test(v)) v = l; // 2026-12-24 사용자: 뜻을 못 알아먹겠다. 처지가 비치지 않는 꼬리표는 달지 않는다
      { const pf = /^\([^)]*\)/.exec(v); if (pf && used.has(pf[0])) v = l; else if (pf) used.add(pf[0]); } // 같은 앞머리가 한 화면에 둘이면 어색하다
      if (v === l) return o;
      if (/^\(/.test(v)) decorated++;
      map[l] = v;
      return Array.isArray(o) ? [v].concat(o.slice(1)) : v;
    });
    if (!Object.keys(map).length) return q;
    const out = Object.assign({}, q, { options: opts, _dressed: map });
    if (q._rp) { const r = {}; for (const [k, v] of Object.entries(q._rp)) r[map[k] || k] = v; out._rp = r; }
    if (q._lead && map[q._lead]) out._lead = map[q._lead];
    return out;
  };
  LV.undress = l => plain(l).replace(/^\([^)]*\)\s*/, '');
})(typeof window !== 'undefined' ? window : globalThis);
