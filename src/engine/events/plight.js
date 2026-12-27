// 처지 선택지(v3 설계 6장): 장면 종류 × 내 처지 → 선택지.
// 1. 장면 종류(6.2): 사건마다 열두 종류 가운데 하나 이상. 데이터가 먼저다 — 사건 틀의 kind, 그다음 src/data/scenes/scenekinds.js(scripts/generators/scene_kinds.js가 전 사건을 분류해 둔 표).
//    표에 없는 새 사건만 같은 분류기로 그 자리에서 읽는다. 템플릿이 아닌 장면도 PL.kindsOf에 {n, s, ch}를 넘기면 같은 길을 탄다.
// 2. 처지 묶음(6.3): 이 파일은 지금까지 없던 묶음을 맡는다 — 원한(상대가 원수), 곁(스승·배우자·의형제가 곁에 있음), 정보(상대의 약점을 쥠),
//    경지 차(싸움이 아닌 장면에서 두 단계 위), 명성(이름이 난 사람이 이름을 댐). 진영은 src/engine/events/stance.js, 재물·의술·학식·수하·관패는 src/engine/relationships/bondev.js BE.ctx,
//    특성은 src/engine/cultivation/traitfx.js, 빚은 src/engine/relationships/rapport.js가 낸다. 모두 _src를 달고 src/engine/events/choice.js CHX.pick이 묶음 우선순위(PL.TIER)로 셋을 고른다.
(function (G) {
  const L = G.LIFE; if (!L || L.PL) return;
  const PL = L.PL = {};
  const I = () => L._in;
  const has = (n, rs) => !!n && (n.rels || []).some(r => rs.includes(r));

  // ---------- 장면 종류 ----------
  PL.KINDS = ['요구', '위협', '부탁', '싸움', '거래', '모욕', '구조', '유혹', '명령', '고발·심문', '손님 맞기', '축하·장례'];
  const RE = {
    요구: /내놓|바쳐|바치라|보호비|보호세|자릿세|자릿값|통행세|상납|넘겨라|내놔|값을 내|몫을 내|뜯어|뜯으|빼앗|강탈|헌금|세금|소작료|빚을 갚으라/,
    위협: /위협|으름장|목숨이 아깝|가만두지 않|협박|겁박|에워쌌|칼끝을 들이|칼을 뽑아 들|노려보|죽여 버리|살려 두지|어느 쪽 사람이냐|입을 막|피 묻은 칼/,
    부탁: /부탁|도와 달|도와주|청을 넣|청했다|청한다|청하러|사정했|간청|매달렸|애원|빌었다|손을 빌려|힘을 빌려|해 달라|봐 달라|달라고 한|달라 한다|자고 한다|무릎을 꿇|엎드렸|이름만 빌려/,
    싸움: /싸움|덤벼|덤볐|칼을 섞|겨루|결투|비무|습격|칼부림|주먹다짐|난투|패싸움/,
    거래: /흥정|거래|팔겠|사겠|사 가|팔아 달|값을 쳐|값을 부르|장사|물건을|선금|품삯|주문했|사례가|사례는|몫을 나눠|섬을 드리|값을 반|값이 [^.]{0,10}(맞먹|세 배|두 배)/,
    모욕: /비웃|모욕|조롱|업신|깔보|침을 뱉|욕을 퍼|망신|무시하|얕잡|비꼬|키득거|사술쟁이라|손가락질|놀려/,
    구조: /살려 달|살려 주|구해 달|구해 내|물에 빠|불이 났|쓰러져|쓰러졌|피투성이|갇혀|끌려가|끌고 갔|납치|다친 사람|숨이 넘어|앓아누|역병|열이 내리지|묶여 있|독이 박|한독|물이 차오|굶는|굶주/,
    유혹: /유혹|추파|웃음을 흘|눈웃음|술을 권|기루|노름판|미혹|홀리|넘어오|몸을 기대|반은 내 몫|보는 것은 자유|아무도 모른다|탐이 나|눈이 멀/,
    명령: /명을 내|명령|분부|하명|지시를 내|시키셨|맡기셨|불러 세우더니|불러 세웠|소집|차출|나를 불렀|나를 불러|맡게 되었|벌로 |받으라 한다|하라 한다|하라고 했/,
    '고발·심문': /고발|심문|문초|누명|범인|죄를 묻|캐묻|추궁|관아에 끌|형당|집법당|계율원|자백/,
    '손님 맞기': /손님|객이 찾아|찾아왔다|찾아와|문을 두드|방문객|문간에 섰|대문 앞에/,
    '축하·장례': /혼례|잔치|생일|축하|장례|상여|조문|빈소|제사|돌잔치|환갑|칠순|문상/,
  };
  PL.classify = function (t) {
    const s = [t.n, t.s].filter(Boolean).join(' ').replace(/<[^>]+>/g, ''), cs = (t.ch || []).map(c => c.t || '').join(' ');
    const out = PL.KINDS.filter(k => RE[k].test(s) || (k === '싸움' && (t.ch || []).some(c => c.c === '싸움')) || (k === '거래' && /사 둔다|사 간다|값을 치른다/.test(cs)));
    return out;
  };
  const cache = new Map();
  PL.kindsOf = function (t) {
    if (!t) return [];
    if (t.kind) return [].concat(t.kind);
    const tab = G.SCENE_KINDS; if (t.id && tab && tab[t.id]) return tab[t.id];
    const k = t.id || (t.n + '|' + (t.s || '').slice(0, 40));
    if (!cache.has(k)) { cache.set(k, PL.classify(t)); if (cache.size > 4000) cache.clear(); }
    return cache.get(k);
  };

  // ---------- 묶음 우선순위(설계 6.1) ----------
  // 1 진영, 2 원한·곁, 3 경지 차·자리, 4 그 밖(재물·관직·정보·기술·명성·성품·특성)
  PL.TIER = { fac: 1, grudge: 2, side: 2, tie: 2, debt: 2, gap: 3, rank: 3, ab: 4, ctx: 4, intel: 4, fame: 4, trait: 4, tmp: 4, bent: 4, looks: 4 };
  PL.tierOf = c => { if (c._src === 'ab' && (c.ab === '기세' || c.ab === '이름')) return 3; if (c._src === 'ctx' && /수하들을 불러/.test(c.t || '')) return 3; return PL.TIER[c._src] || 4; };

  // ---------- 처지 묶음 ----------
  const CC = (t, c, dc, ok, bad, r) => ({ t, c, dc, ok, bad, crit: [], fum: [], r, plCh: 1 });
  const hit = (ks, l) => l.some(k => ks.includes(k));
  // 곁에 있는 사람: 같은 고을의 배우자, 같은 소속에 있는 스승, 같은 고을이나 동행 중인 의형제
  function sideOf(P, npc) {
    const near = n => n && n !== npc && n.alive !== false && !n.far && !n.gone && (!n.home || n.home === P.place || (P.comp === n));
    const V = L.V3, ok = n => near(n) && (!V || !V.castWhy(P, n));
    const sp = P.spouse && P.spouse.alive !== false && has(P.spouse, ['배우자']) ? P.spouse : null;
    if (ok(sp)) return [sp, '배우자'];
    const ms = (P.bonds || []).find(b => has(b, ['스승', '사부']) && P.member && b.fid === P.member.fid && ok(b));
    if (ms) return [ms, '스승'];
    const sw = (P.bonds || []).find(b => has(b, ['의형제']) && ok(b));
    if (sw) return [sw, '의형제'];
    return null;
  }
  const foeOf = (P, n) => n && (has(n, ['원수', '숙적']) || (n.cut && n.cut.m === 'hostile')) ? n : null;

  PL.choices = function (P, t, chs, npc) {
    if (!P.alive || P.captivity || P.age < 15) return [];
    const ks = PL.kindsOf(t); if (!ks.length) return [];
    const i = I(), J = i.J, cur = chs.map(c => c.t).join(' / '), fight = chs.some(c => c.c === '싸움'), out = [];
    const who = npc ? npc.name : '상대', gap = npc ? P.realm - (npc.realm || 0) : 0;
    const inside = P.member && npc && npc.fid === P.member.fid; // 같은 소속 사람끼리의 일
    // 원한: 장면의 그 사람이 내 원수다
    const foe = foeOf(P, npc);
    if (foe) {
      if (hit(ks, ['싸움', '위협', '모욕', '요구']) && !/원한|원수/.test(cur))
        out.push(Object.assign(CC(`묵은 원한까지 이 자리에서 갚는다`, '위압', Math.max(25, 50 - gap * 8), ['fame+10', 'infamy+5', 'bond-10'], ['hurt:경상', 'bond-10'],
          { ok: `${J(who, '을를')} 똑바로 보았다. "그날 일을 잊은 줄 알았나." ${J(who, '이가')} 한 걸음 물러섰다. 묵은 빚을 받아 낸 자리에 구경꾼들의 수군거림이 남았다.`, bad: `원한을 앞세워 몰아붙였지만 ${J(who, '이가')} 이번에는 대비하고 있었다. 몸에 상처만 하나 더 늘었다.` }), { _src: 'grudge' }));
      if (hit(ks, ['부탁', '거래', '유혹', '손님 맞기']) && !/덫/.test(cur))
        out.push(Object.assign(CC(`받아 주는 척하고 뒤에서 덫을 놓는다`, '지략', 50, ['bond-15', 'fame+5'], ['bond-10', 'infamy+5'],
          { ok: `웃으며 받아 주었다. ${J(who, '은는')} 내가 다 잊은 줄 알았다. 그 밤 ${J(who, '이가')} 돌아가는 길목에 사람을 세워 두었다. 원한은 이렇게 갚는 것이다.`, bad: `덫을 놓았지만 ${J(who, '이가')} 낌새를 챘다. 원한만 한 겹 더 깊어졌다.` }), { _src: 'grudge' }));
    }
    // 곁: 스승·배우자·의형제가 곁에 있다
    const sd = sideOf(P, npc);
    if (sd) {
      const [b, rel] = sd;
      // 곁 사람 얼굴만 보고 상대가 물러서려면 그 사람이 상대보다 위여야 한다. 스승은 내가 이미 넘어선 뒤엔 나서지 않는다(원장 L-A393)
      const outr = (b.realm || 0) > (npc ? npc.realm || 0 : 0) && (rel !== '스승' || (b.realm || 0) > (P.realm || 0));
      if (outr && hit(ks, ['싸움', '위협', '구조']) && rel !== '배우자' && !cur.includes(b.name))
        out.push(Object.assign(CC(`${rel} ${J(b.name, '과와')} 함께 나선다`, '없음', 0, ['fame+8', 'bond+3'], [],
          { ok: rel === '스승' ? `${J(b.name, '이가')} 말없이 내 곁에 섰다. 상대가 그 얼굴을 알아보고 낯빛이 변했다. 칼을 뽑기도 전에 일이 끝났다.` : `${J(b.name, '이가')} 내 등 뒤를 맡았다. 둘이 함께 서자 상대가 먼저 물러섰다. "형제끼리는 말이 필요 없지." ${J(b.name, '이가')} 웃었다.` }), { _src: 'side', _who: b }));
      if (hit(ks, ['부탁', '거래', '고발·심문', '명령']) && !cur.includes(b.name))
        out.push(Object.assign(CC(`${rel} ${b.name}에게 먼저 묻는다`, '이해', 30, ['grow:이해:0.01', 'bond+2'], [],
          { ok: rel === '배우자' ? `밤에 ${J(b.name, '과와')} 마주 앉아 일을 털어놓았다. ${J(b.name, '이가')} 내가 못 본 데를 짚었다. 이튿날 그 말대로 했더니 일이 풀렸다.` : rel === '스승' ? `${b.name}에게 여쭈었다. ${J(b.name, '이가')} 짧게 답했다. "네가 무엇을 지키고 싶은지부터 정해라." 그 말이 길을 정해 주었다.` : `${J(b.name, '과와')} 술 한 잔을 놓고 의논했다. ${J(b.name, '이가')} 제 일처럼 따져 주었다. 혼자였으면 놓쳤을 것을 둘이서 찾았다.`, bad: '' }), { _src: 'side', _who: b }));
      if (hit(ks, ['축하·장례', '손님 맞기']) && rel === '배우자' && !cur.includes(b.name))
        out.push(Object.assign(CC(`${J(b.name, '과와')} 함께 맞는다`, '풍모', 30, ['fame+5', 'bond+4'], ['bond+1'],
          { ok: `${J(b.name, '이가')} 곁에서 손님을 챙겼다. 둘이 나란히 서 있는 것만으로 자리가 따뜻해졌다는 말을 들었다.`, bad: `둘이 함께 맞았지만 서로 손발이 맞지 않았다. 손님이 돌아간 뒤에 웃고 말았다.` }), { _src: 'side', _who: b }));
    }
    // 정보: 그 사람의 약점을 캐 두었다(src/engine/relationships/rapport.js 「뒤를 캔다」)
    if (npc && npc.weakKnown && hit(ks, ['요구', '위협', '거래', '고발·심문', '모욕']) && !/약점/.test(cur))
      out.push(Object.assign(CC(`캐 둔 약점을 넌지시 들이민다`, '지략', 30, ['bond-5', 'fame+3'], ['bond-10'],
        { ok: `${who}에게만 들리게 한마디 했다. 그 사람이 감추어 온 일이었다. ${J(who, '이가')} 입을 다물고 한참 나를 보다가 물러섰다.`, bad: `약점을 꺼냈지만 ${J(who, '은는')} 오히려 이를 갈았다. "누구한테 들었소." 일이 더 꼬였다.` }), { _src: 'intel' }));
    // 경지 차: 싸움이 아닌 장면에서 두 단계 위(싸움에서는 기세가 이미 길로 선다)
    if (npc && !fight && !inside && gap >= 2 && (npc.age == null || npc.age >= 15) && hit(ks, ['요구', '위협', '모욕']) && !/기세|눈빛/.test(cur))
      out.push(Object.assign(CC(`기세만으로 입을 다물게 한다`, '위압', Math.max(15, 40 - gap * 6), ['fame+5'], ['infamy+3'],
        { ok: `말없이 ${J(who, '을를')} 내려다보았다. 공기가 무거워졌다. ${J(who, '은는')} 무엇에 눌렸는지도 모른 채 고개를 숙였다.`, bad: `기세를 실었지만 ${J(who, '은는')} 눈치가 없었다. 결국 말로 풀어야 했다.` }), { _src: 'gap' }));
    // 명성: 이름이 난 사람은 이름을 댄다(사문 이름은 BE.ctx가 이름이 덜 났을 때 낸다)
    if (npc && !inside && i.stageOf && i.stageOf(P.fame) >= 2 && hit(ks, ['요구', '위협', '모욕', '거래']) && !/이름/.test(cur)) {
      const ep = P.epithet ? `${J("「" + P.epithet + "」", "이라")}는 별호` : '내 이름';
      out.push(Object.assign(CC(P.epithet ? '별호를 댄다' : '내 이름을 댄다', '없음', 0, ['fame+3'], [],
        { ok: `${ep}를 대자 ${J(who, '이가')} 눈을 크게 떴다. 소문으로만 듣던 사람이 앞에 있었다. 더 말이 필요 없었다.` }), { _src: 'fame' }));
    }
    for (const c of out) c._kinds = ks;
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
