// 내 수를 장면으로 적고, 한 싸움 동안 겪은 일을 기억한다(2026-12-14 사용자: 미래를 알면 안 된다. 「결이 맞는다」 같은 판정 예고 대신
// 어디를 어떤 수법으로 왜 치는지 적고, 막힌 수는 빠졌다가 몇 수 뒤 「아까는 막혔지만 이번엔 무겁게」로 다시 열린다).
// 간(5-gan)과 연의(yeon-play)가 쓴다. 판정은 하지 않는다. 판정기(BOUT)가 돌려준 사건만 읽는다.
(() => {
  const bat = s => { const t = String(s).replace(/[^가-힣0-9]+$/, ''), c = t.charCodeAt(t.length - 1) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : 0; };
  const J = (w, a, b) => w + (bat(String(w).replace(/\([^)]*\)$/, '')) ? a : b);
  const RO = w => w + (bat(w) && bat(w) !== 8 ? '으로' : '로');
  const NUM = ['', '한', '두', '세', '네', '다섯', '여섯'];

  // 초식 이름 뒷말 → 그 초식이 무엇인지(engine/cultivation/forms.js FAM.words)
  const WORD = {};
  const put = (txt, list) => list.split(' ').forEach(w => WORD[w] = txt);
  put('구슬 꿰듯 잇달아 몰아치는 수', '연주 연환 쇄쇄 폭우 만천 쌍룡 쌍장 쌍구 원앙');
  put('한 줄기로 곧게 꿰뚫는 수', '일섬 직도 직권 관일 관혈 일점 탄지 점성 비성 천침 파심 섬광');
  put('위에서 떨어지듯 내리꽂는 수', '낙화 낙엽 낙뢰 낙성 낙일 낙영');
  put('옆으로 크게 휘돌려 쓰는 수', '횡소 횡참 횡행 선풍 회선 회풍 회류 회마 회권 회수 회음 회전');
  put('무게로 쪼개 들어가는 수', '개산 벽산 벽력 벽공 분운 분석 단천 단류 단악 단목 파산 파천 파진 파갑 붕산 붕운 천붕 진산 개천 패천 열풍 열지 혈랑 봉천');
  put('그물처럼 사방을 덮는 수', '천망 천라 지망 만상 천군');
  put('감아 붙들어 꺾는 수', '금나 착골 쇄골 백사 영사 이화 난나 분근 호조 응비');
  put('날아들듯 파고드는 수', '유성 비홍 비연 비룡 섬영 표홍 무영');
  put('물 흐르듯 받아 넘기며 치는 수', '유수 추운 탁탑 번천 현천 귀원 귀일 귀종 귀소 귀영 귀령');
  put('살갗에 스며 안에서 갉아먹는 수', '산독 부식 침골 미혼 탈백 혈독 만독 절명 무형');
  put('넋을 흔들어 손발을 굳히는 수', '탈혼 섭심 탈명 쇄심');
  put('소리를 겹쳐 쏘아 보내는 수', '진음 파음 사자 천뢰 멸음 무음 천마');
  put('정면으로 곧장 꽂아 넣는 수', '복호 맹호 충천 철벽 백조 타구 제미 천각 탄퇴 비홍');
  const BYSTY = { 쾌: '빠르게 찔러 드는 수', 강: '힘으로 밀어붙이는 수', 중: '몸무게를 싣는 수', 변: '허초를 섞는 수', 환: '잔상을 남기는 수', 유: '감아 흘리며 치는 수' };
  const whatOf = form => WORD[String(form.n).slice(-2)] || BYSTY[form.sty] || '기본에 충실한 수';

  // 병기마다 무엇을 어떻게 내는가: [목적어, 빠른 수, 무거운 수]
  const ARM = {
    검: ['칼끝을', '찔러', '내리그어'], 도: ['도를', '짧게 끊어 쳐', '내리쳐'], 부: ['도끼를', '짧게 찍어', '내리찍어'],
    창: ['창끝을', '찔러', '휘둘러 쳐'], 봉: ['봉을', '찔러', '휘둘러 쳐'], 편: ['채찍을', '튕겨', '휘감아'],
    권: ['주먹을', '꽂아', '내질러'], 장: ['손바닥을', '밀어 넣어', '쳐 넣어'], 지: ['손가락을', '찍어', '꽂아'],
    조: ['손톱을', '세워 낚아채', '움켜쥐어'], 각: ['발을', '차올려', '내리찍어'], 퇴: ['발을', '차올려', '내리찍어'],
    암기: ['비수를', '날려', '힘껏 던져'], 음공: ['소리를', '쏘아', '내질러'], 독공: ['독 묻힌 손을', '뻗어', '밀어 넣어'],
  };
  const armOf = form => ARM[form.weapon] || ARM[(String(form.weapon || '').match(/검|도|창|봉|편|권|장|지|조|암기|비수|침/) || [])[0]] || (/비수|침/.test(form.weapon || '') ? ARM.암기 : ['주먹을', '날려', '내질러']);
  // 내 수의 동사(빠른 수, 무거운 수). 맨손은 권·장·지·조·각
  const VERB = {
    검: ['찌른다', '내리벤다'], 도: ['끊어 친다', '내리찍는다'], 부: ['찍는다', '내리찍는다'], 창: ['찌른다', '후려친다'], 봉: ['찌른다', '후려친다'], 편: ['튕겨 친다', '휘감는다'],
    권: ['꽂는다', '내지른다'], 장: ['밀어 친다', '쳐 넣는다'], 지: ['찍는다', '꿰뚫는다'], 조: ['낚아챈다', '움켜쥔다'], 각: ['차올린다', '내리찍는다'], 퇴: ['차올린다', '내리찍는다'],
    암기: ['비수를 날린다', '비수를 힘껏 던진다'], 음공: ['소리를 쏘아 보낸다', '소리를 내지른다'], 독공: ['독 묻은 손으로 스친다', '독 묻은 손을 밀어 넣는다'],
  };
  const THROW = new Set(['암기', '음공']);
  const wpnKey = form => { const w = String((form && form.weapon) || ''); return Object.keys(VERB).find(k => w.includes(k)) || (/비수|침/.test(w) ? '암기' : w ? '검' : '권'); };
  const ADV = { 쾌: '빠르게 ', 강: '힘껏 ', 중: '온몸을 실어 ', 유: '흘리듯 ', 변: '허초를 섞어 ', 환: '잔상을 남기며 ', 평: '' };
  // 그 수로 얻는 것과 잃는 것(bout.js MYO: pow·wait·sta와 받는 쪽의 상성)
  const TRADE = {
    평: '크게 얻지도 잃지도 않는다.',
    쾌: '얕지만 내 차례가 빨리 돌아온다.',
    강: '막혀도 상대의 숨을 깎는다. 다음 차례가 늦다.',
    중: '맞으면 상대가 굳는다. 다음 차례가 늦다.',
    유: '얕다. 치고 나면 흘려 내기 좋은 자세가 된다.',
    변: '상대가 막거나 흘려 내기 어렵다.',
    환: '얕다. 맞으면 상대의 다음 수가 빗나가기 쉽다.',
  };
  // 맞은 자리가 상대에게 남기는 것(bout.js 상처: 칼 쥔 팔은 힘·기술, 다리는 빠르기·피하기)
  const SPOTFX = { wrist: '손목에 맞으면 병기가 무뎌진다.', blade: '손에 맞으면 병기가 무뎌진다.', legs: '다리에 맞으면 발이 느려진다.' };
  const GRP = { 쾌: 'fast', 환: 'fast', 강: 'heavy', 중: 'heavy', 변: 'trick', 유: 'trick', 평: 'plain' };
  const AFF = { fast: ['wrist', 'flank', 'face', 'legs'], heavy: ['torso', 'legs', 'blade', 'flank'], trick: ['face', 'legs', 'wrist', 'flank'], plain: ['flank', 'torso', 'wrist', 'legs'] };
  const REACT = { blocked: ['막혔', '막혔다'], parried: ['흘려졌', '상대가 흘려 냈다'], evaded: ['피했', '상대가 몸을 비켰다'], countered: ['읽혔', '상대가 수를 읽고 먼저 들어왔다'], missed: ['빗나갔', '잔상만 쳤다'] };
  const outOf = k => ({ hit: 'in', break: 'in', slip: 'in', block: 'blocked', parry: 'parried', evade: 'evaded', counter: 'countered', miss: 'missed' })[k];
  const PARTSPOT = { 왼팔: 'wrist', 오른팔: 'wrist', 왼다리: 'legs', 오른다리: 'legs', 몸통: 'flank' };

  function mem(B, foeId) {
    const foe = () => B.fighters[foeId];
    const M = { turn: 0, tries: [], used: new Set(), legs: 0, thought: '' };
    const hand = () => { const f = foe(), h = (f.traits || []).includes('왼손잡이') ? '왼팔' : '오른팔'; return (f.missing || []).includes(h) ? (h === '왼팔' ? '오른팔' : '왼팔') : h; };
    // 빛 자리 → 부르는 이름과 몸의 부위(판정기 상처 자리)
    function spotOf(at, part) {
      if (part) return { name: part, part };
      const arm = hand(), side = arm === '왼팔' ? '왼' : '오른';
      if (at === 'wrist') return { name: side + ' 손목', part: arm };
      if (at === 'blade') return { name: '병기 쥔 손', part: arm };
      if (at === 'legs') { const l = M.legs % 2 ? ['오른 발목', '오른다리'] : ['왼 무릎', '왼다리']; return { name: l[0], part: (foe().missing || []).includes(l[1]) ? null : l[1] }; }
      return { name: { flank: '옆구리', torso: '명치', neck: '목', face: '얼굴' }[at], part: '몸통' };
    }
    const deadFor = (at, grp) => M.tries.some(t => t.at === at && t.grp === grp && t.fail && !t.reopened);
    // 이 수를 한 문장으로(2026-12-24 사용자: 선택지가 뭐가 뭔지 모르겠고 AI가 쓴 말투 같다).
    // 윗줄은 무엇을 하는지만 짧게(「온몸을 실어 명치를 쳐 넣는다」), 아랫줄은 그 수로 얻는 것과 잃는 것만(판정기 MYO의 실제 성질).
    // 예전에는 부위+수법+노리는 효과를 이어 붙여 길고 딱딱했고, 아랫줄이 초식 풀이·첫 사용 같은 기록 정보였다
    function line(form, myo, at, o = {}) {
      const sp = spotOf(at, o.part), grp = GRP[myo] || 'plain', w = wpnKey(form), vb = (VERB[w] || VERB.권)[grp === 'heavy' ? 1 : 0];
      const adv = ADV[myo] || '', hit = THROW.has(w) ? `${sp.name} 쪽으로 ${vb}` : w === '권' ? `${sp.name}에 주먹을 ${vb}` : w === '장' && grp === 'heavy' ? `${sp.name}에 손바닥을 ${vb}` : `${J(sp.name, '을', '를')} ${vb}`; // 「얼굴을 꽂는다」가 되지 않게
      const name = o.intent === '상처를 다시 벌린다' ? `벌어진 ${sp.name} 상처를 다시 노린다` : o.reopen ? `${o.reopen}${hit}` : `${adv}${hit}`;
      const first = !M.used.has(form.n);
      const sub = [TRADE[myo] || TRADE.평, SPOTFX[at] && !o.reopen && !o.part ? SPOTFX[at] : '', o.note || ''].filter(Boolean).join(' ');
      return { at, part: sp.part, custom: !!o.part, spotName: sp.name, name: name.replace(/\s+/g, ' ').trim() + '.', sub, grp, first };
    }
    // 이 무게의 수가 칠 자리: 막힌 자리는 빼고, 이미 쓴 빛 자리도 뺀다
    function pickAt(grp, taken, end) {
      const order = (end && grp === 'heavy' ? ['neck'] : []).concat(AFF[grp] || AFF.plain, ['torso', 'flank', 'legs', 'wrist', 'face']);
      return order.find(a => !taken.has(a) && !deadFor(a, grp)) || order.find(a => !taken.has(a));
    }
    // 내 차례가 시작될 때: 바로 앞에서 막힌 수가 있으면 한 번 생각한다
    function begin() {
      M.turn++;
      const last = M.tries[M.tries.length - 1];
      M.thought = last && last.fail && last.turn === M.turn - 1 ? `${J(last.spot, '을', '를')} 노린 「${last.form}」 — ${REACT[last.out][1]}. 이건 통하기 힘들겠다.` : '';
      return M.thought;
    }
    // 막힌 지 두 수 넘게 지난 길: 앞의 실패를 딛고 다시 연다
    function reopens(owned, light, deep, taken) {
      const out = [];
      const t = M.tries.slice().reverse().find(x => x.fail && !x.reopened && M.turn - x.turn >= 3 && !taken.has(x.at));
      if (!t) return out;
      t.reopened = true;
      const ago = Math.min(6, M.turn - t.turn), note = `${NUM[ago] || '몇'} 수 전 ${J(t.spot, '을', '를')} 노렸을 때 ${REACT[t.out][1]}`;
      const heavyK = ['강', '중'].find(owned), fastK = ['쾌', '환'].find(owned), form = ({ n: t.form, ...(t.formObj || {}) });
      if (t.grp !== 'heavy' && heavyK) out.push(Object.assign(line(deep || form, heavyK, t.at, { part: t.part0, reopen: '이번엔 무겁게 ' }), { myo: heavyK, form: deep || form, note }));
      if (t.grp === 'heavy' && fastK) out.push(Object.assign(line(light || form, fastK, t.at, { part: t.part0, reopen: '이번엔 가볍고 빠르게 ' }), { myo: fastK, form: light || form, note }));
      const same = t.myo && owned(t.myo) ? t.myo : null;
      if (same) out.push(Object.assign(line(t.formObj || form, same, t.at, { part: t.part0, reopen: `한 번 더 ${ADV[same] || ''}` }), { myo: same, form: t.formObj || form, note }));
      const trickK = ['변', '유'].find(k => owned(k) && k !== t.myo);
      if (t.grp !== 'trick' && trickK && out.length < 2) out.push(Object.assign(line(t.formObj || form, trickK, t.at, { part: t.part0, reopen: `이번엔 ${trickK === '변' ? '허초를 섞어' : '흐름을 비틀어'} ` }), { myo: trickK, form: t.formObj || form, note }));
      // 같은 자리에 빛 둘이 겹치지 않게: 두 번째 갈래는 바로 곁 자리에 맺힌다(글은 처음 노린 자리를 그대로 부른다)
      const ALT = { wrist: 'blade', blade: 'wrist', torso: 'flank', flank: 'torso', face: 'neck', neck: 'face' };
      if (out[1]) { const alt = ALT[t.at]; if (alt && !taken.has(alt)) out[1].at = alt; else out.length = 1; }
      for (const r of out) { r.sub = `${note}. ${TRADE[r.myo] || TRADE.평}`; r.home = t.at; }
      return out;
    }
    // 내가 친 뒤: 판정기가 돌려준 사건에서 상대가 어떻게 받았는지만 읽는다
    function record(choice, meta, evs) {
      if (!choice || choice.kind !== 'atk' || !choice.form) return;
      M.used.add(choice.form.n);
      for (const x of evs || []) if (x.who === 'me') x._meta = meta || null;
      const e = (evs || []).find(x => x.who === 'me' && outOf(x.k));
      if (!e || !meta) return;
      const out = outOf(e.k);
      const at = meta.home || meta.at;
      if (at === 'legs') M.legs++;
      M.tries.push({ turn: M.turn, at, spot: meta.spotName, part0: meta.custom ? meta.part : null, grp: GRP[choice.myo] || 'plain', myo: choice.myo, form: choice.form.n, formObj: choice.form, out, fail: out !== 'in' });
    }
    // 받는 법 아래 붙일 지난 일(성공·실패를 미리 말하지 않는다. 겪은 것만)
    function guardNote(myoKey, guard) {
      const f = foe(), me = B.fighters.me, a = window.BOUT && window.BOUT.adaptation ? window.BOUT.adaptation(me, f) : null, r = a && a.guards[myoKey + ':' + guard];
      if (!r) return '';
      return r.fail && r.fail >= r.ok ? `아까 이렇게 받다가 놓쳤다.` : r.ok ? `아까 이렇게 받아 냈다.` : '';
    }
    // ---------- 장면 서술(2026-12-14 사용자: 무협 소설의 전투 장면처럼) ----------
    // 판정기 사건을 그대로 읽되, 어디를 무엇으로 쳤고 상대·내 몸에 무엇이 남았는지 문장으로 적는다. 숫자·분류 글자는 쓰지 않는다
    const TIP = { 검: '칼끝', 도: '칼끝', 부: '도끼날', 창: '창끝', 봉: '봉 끝', 편: '채찍 끝', 권: '주먹', 장: '손바닥', 지: '손끝', 조: '손끝', 각: '발끝', 퇴: '발끝', 암기: '손끝', 음공: '숨결', 독공: '손끝' };
    const GUARD = { 검: '칼', 도: '칼', 부: '도끼 자루', 창: '창대', 봉: '봉', 편: '채찍 자루', 권: '팔뚝', 장: '손바닥', 지: '팔뚝', 조: '팔뚝', 각: '정강이', 퇴: '정강이', 암기: '비수', 음공: '소매', 독공: '소매' };
    const wpnOf = f => { const w = String((f.forms && f.forms[0] && f.forms[0].weapon) || f.weapon || ''); return Object.keys(TIP).find(k => w.includes(k)) || (/비수|침/.test(w) ? '암기' : w ? '검' : '권'); }; /* 병기가 없으면 맨손: armOf와 같은 기준(2026-12-16 정독: 「주먹」으로 치고 「칼로」 받았다) */
    const noun = form => armOf(form)[0].replace(/[을를]$/, '');
    const SHOWN = { 평: n => `${J(n, '이', '가')} 자세를 고쳐 잡는다.`, 쾌: (n, t) => `${n}의 ${t}${bat(t) ? '이' : '이'} 가볍게 떨린다.`, 강: n => `${n}의 어깨에 힘이 들어간다.`, 중: n => `${J(n, '이', '가')} 앞발에 몸무게를 싣는다.`, 유: n => `${J(n, '이', '가')} 힘을 빼고 기다린다.`, 변: (n, t) => `${n}의 ${J(t, '이', '가')} 흐릿하게 갈라진다.`, 환: n => `${n}의 몸이 겹쳐 보인다.` };
    SHOWN.쾌 = (n, t) => `${n}의 ${J(t, '이', '가')} 가볍게 떨린다.`;
    const SHOWN2 = { 평: n => `${J(n, '이', '가')} 숨을 고르며 거리를 좁힌다.`, 쾌: n => `${n}의 손목이 먼저 움직인다.`, 강: n => `${J(n, '이', '가')} 크게 휘두를 기세다.`, 중: n => `${n}의 발이 땅을 무겁게 디딘다.`, 유: n => `${n}의 칼이 물 흐르듯 따라붙는다.`, 변: n => `${n}의 손끝이 이쪽저쪽을 가리킨다.`, 환: n => `${n}의 그림자가 둘로 갈라진다.` };
    let leadN = 0; const ROT = {};
    const rot = (key, arr) => { ROT[key] = (ROT[key] || 0) + 1; return arr[(ROT[key] - 1) % arr.length]; };
    const TRUE = { 평: '꾸밈 없는 수다', 쾌: '빠른 수다', 강: '힘으로 밀어붙이는 수다', 중: '몸무게를 실은 수다', 유: '감아 오는 수다', 변: '허초 뒤에 진짜가 온다', 환: '잔상 뒤에 진짜가 온다' };
    const BODY = ['어깨를', '팔뚝을', '옆구리를', '허벅지를'];
    // 상대가 들어오는 찰나의 머리말
    function foeLead(plan) {
      M.foePlan = plan;
      const f = B.fighters[plan.who], st = window.BOUT.statusOf(B, plan.who).slice(0, 2).map(x => x.replace(/ · /g, ' ')), n = f.n;
      const who = st.length ? `${n}(${st.join(', ')})` : n, sh = plan.shown || plan.myo, t = TIP[wpnOf(f)];
      let out = ((leadN++ % 2 && SHOWN2[sh]) || SHOWN[sh] || SHOWN.평)(who, t) + (plan.art ? ` ${J('「' + plan.art + '」', '이', '가').replace(/」(.)$/, '」\u2060$1')} 들어온다.` : ' 들어온다.'); // 초식 이름이 없는 수(맨손 밀치기 등)에 「undefined」가 찍히던 것(2026-12-14)
      if (plan.aim) out += ` ${plan.aim} 쪽이다.`;
      if (/버릇이 보인다/.test(plan.tell || '')) out += ` 저 발놀림은 아까 보았다. ${TRUE[plan.myo] || ''}.`;
      return out.replace(/\s+/g, ' ').trim();
    }
    // 내 수가 낳은 일, 상대 수가 내게 낳은 일
    let lastMeta = null;
    const aim = meta => { lastMeta = meta || null; };
    function say(e) {
      const me = B.fighters.me, other = B.fighters[e.who === 'me' ? e.to : e.who];
      if (e.k === 'fall' && !(B.fighters[e.who] || {}).mob) {
        const f = B.fighters[e.who], g = GUARD[wpnOf(f)] || '칼', obj = /^(권|장|지|조|각|퇴)$/.test(wpnOf(f)) ? '손을' : g + (bat(g) ? '을' : '를'); /* 맨손이 거두는 것은 팔뚝이 아니라 손이다 */
        if (e.who === 'me') return B.spec.spar ? `무릎이 꺾인다. 더는 버틸 수 없어 ${obj} 거두었다.` : '눈앞이 어두워진다. 손에서 힘이 빠져나간다.';
        return B.spec.spar ? `${J(f.n, '이', '가')} ${obj} 거두며 한 걸음 물러섰다. 승부가 났다.` : `${J(f.n, '이', '가')} 무너지듯 쓰러졌다.`;
      }
      const ON = other && (other.n || '상대');
      if (!other || other.mob || !['hit', 'break', 'slip', 'block', 'parry', 'evade', 'miss', 'counter'].includes(e.k)) return '';
      if (e.k === 'counter') { const nn2 = e.who === 'me' ? noun((me.forms || []).find(x => x.n === e.art) || { n: e.art }) : ''; return e.who === 'me' ? `${J(ON, '이', '가')} 내 수를 읽고 먼저 파고들었다. ${J(nn2, '이', '가')} 닿기도 전에 내 몸이 먼저 맞았다.` : `오는 수를 읽고 먼저 들어갔다. ${J(`「${e.art}」`, '이', '가')} 닿기 전에 ${ON}의 몸이 먼저 흔들렸다.`; } /* 아래 const art보다 먼저 읽혀 ReferenceError가 나고 자동 전투가 그 자리에서 섰다(2026-12-22 사용자: 전투가 자꾸 멈춘다) */
      const art = `「${e.art}」`, deep = e.maim && e.wlv ? Math.min(2, e.wlv - 1) : e.dmg >= .22 ? 2 : e.dmg >= .1 ? 1 : 0;
      const place = x => x.who === 'me' && x._meta && x._meta.part === x.maim && x._meta.spotName ? x._meta.spotName : x.maim;
      const WL = ['', '얕은 상처가 남았다', '상처가 남았다', '깊은 상처가 남았다'];
      const wound = x => x.maim ? ` ${x.to === 'me' ? '내' : ON + '의'} ${place(x)}${x.wwas ? '의 상처가 더 벌어졌다' : '에 ' + (WL[x.wlv] || WL[1])}.` : '';
      if (e.who === 'me') {
        const form = (me.forms || []).find(x => x.n === e.art) || { n: e.art }, nn = noun(form), n = ON, spot = e._meta && e._meta.spotName, at = e._meta && (e._meta.home || e._meta.at);
        const g = GUARD[wpnOf(other)] || '칼', where = spot ? `${RO(spot)} 날아든 ` : '';
        if (e.k === 'block') return `${J(n, '이', '가')} ${g}${bat(g) ? '을' : '를'} 세워 ${where}${J(nn, '을', '를')} 쳐 냈다. 손끝이 저릿하다.`;
        if (e.k === 'parry') return `${n}의 ${g}${bat(g) ? '이' : '가'} ${J(nn, '을', '를')} 옆으로 흘렸다. 내 몸이 앞으로 쏠린다.`;
        if (e.k === 'evade') return e.note === '저절로' ? `${J(nn, '이', '가')} ${spot ? J(spot, '을', '를') + ' 비껴' : ''} 빗나갔다.`.replace(/\s+/g, ' ') : `${J(n, '이', '가')} 반 보 비켜섰다. ${J(nn, '이', '가')} 허공을 가른다.`;
        if (e.k === 'miss' && e.fumble) return rot('fum', [`「${e.art}」의 마지막 걸음이 꼬였다. ${J(nn, '이', '가')} 엉뚱한 데로 흘렀다.`, `손이 순서를 놓쳤다. 「${e.art}」${bat(e.art) ? '이' : '가'} 중간에 풀렸다.`, `「${e.art}」${bat(e.art) ? '을' : '를'} 펼치다 발이 엉켰다. 자세를 되찾느라 때를 놓쳤다.`]);
        if (e.k === 'miss') return `잔상을 쳤다. ${J(nn, '이', '가')} 빈 곳을 꿰뚫는다.`;
        const pre = e.k === 'slip' ? (e.guard === '되받아치기' ? `${J(n, '이', '가')} 맞받아치려다 한 박자 늦었다. ` : `${J(n, '이', '가')} 받으려다 놓쳤다. `) : e.k === 'break' ? `${n}의 막는 손을 밀어내고 ` : '';
        const verb = ['스치고 지나갔다', '파고들었다', '깊이 박혔다'][deep];
        const fx = deep && at ? { wrist: ` ${n}의 ${TIP[wpnOf(other)]}${bat(TIP[wpnOf(other)]) ? '이' : '가'} 처진다.`, legs: rot('legs', [` ${n}의 디딤발이 흔들린다.`, ` ${J(n, '이', '가')} 한쪽 무릎을 짚을 뻔했다.`]), flank: rot('flank', [` ${n}의 허리가 꺾인다.`, ` ${J(n, '이', '가')} 옆구리를 움켜쥔다.`]), torso: ` ${n}의 숨이 턱 막힌다.`, face: rot('face', [` ${J(n, '이', '가')} 고개를 젖혔다.`, ` ${n}의 뺨에 핏줄기가 그어졌다.`, ` ${J(n, '이', '가')} 눈을 찡그리며 물러섰다.`]), neck: ` ${J(n, '이', '가')} 목을 감싸 쥔다.`, blade: ` ${n}의 손이 흔들린다.` }[at] || '' : '';
        return `${pre}${J(nn, '이', '가')} ${spot ? spot + [bat(spot) ? '을' : '를', bat(spot) && bat(spot) !== 8 ? '으로' : '로', '에'][deep] + ' ' : ''}${verb}.${e.crit ? ' 급소였다.' : ''}${fx}${e.stag ? ` ${J(n, '이', '가')} 무게에 눌려 굳었다.` : ''}${wound(e)}`.replace(/\s+/g, ' ').trim();
      }
      if (e.to !== 'me') return '';
      const mg = GUARD[wpnOf(me)] || '칼', n = ON;
      if (e.k === 'block') return `${mg}${bat(mg) ? '을' : '를'} 세워 ${J(art, '을', '를')} 받았다.${e.myo === '강' || e.myo === '중' ? ' 팔이 울린다.' : ''}`;
      if (e.k === 'parry') return `${J(art, '을', '를')} 흘려 냈다. ${J(n, '이', '가')} 앞으로 쏠렸다.`;
      if (e.k === 'evade') return e.note === '저절로' ? `${J(art, '이', '가')} 옷자락을 스치고 빗나갔다.` : `몸을 비켜 ${J(art, '을', '를')} 흘려보냈다.`;
      if (e.k === 'miss' && e.fumble) return rot('fumF', [`${J(n, '이', '가')} ${J(art, '을', '를')} 펼치다 손이 꼬였다. 앞이 훤히 빈다.`, `${n}의 발이 엉켰다. ${J(art, '이', '가')} 중간에 풀렸다.`]);
      if (e.k === 'miss') return `${J(n, '이', '가')} 내 잔상을 쳤다. ${J(art, '이', '가')} 허공을 갈랐다.`;
      const pre = e.k === 'slip' ? (e.guard === '되받아치기' ? '맞받아치려다 늦었다. ' : '받으려다 놓쳤다. ') : e.k === 'break' ? rot('brk', [`막은 ${mg}째 밀려났다. `, `${mg}${bat(mg) && bat(mg) !== 8 ? '으로' : '로'} 받았지만 힘에 밀렸다. `, `막아 선 ${J(mg, '이', '가')} 튕겨 나갔다. `]) : '';
      const fa = M.foePlan && M.foePlan.who === e.who && M.foePlan.art === e.art ? M.foePlan.aim : null;
      const blunt = /^(권|장|지|조|각|퇴|봉)$/.test(wpnOf(other)), into = s => blunt && deep ? s.replace(/[을를]$/, '에') : s;
      const where0 = e.maim ? `${e.maim}${bat(e.maim) ? '을' : '를'}` : (e.at ? e.at + (bat(e.at) ? '을' : '를') : fa ? fa + (bat(fa) ? '을' : '를') : rot('body', BODY));
      return `${pre}${J(art, '이', '가')} ${into(where0)} ${rot('v' + deep, (blunt ? [['스쳤다', '스치고 지나갔다'], ['꽂혔다', '틀어박혔다'], ['묵직하게 꽂혔다', '뼈까지 울리도록 박혔다']] : [['스쳤다', '훑고 지나갔다'], ['파고들었다', '베어 들었다'], ['깊이 베고 지나갔다', '깊숙이 꿰뚫었다']])[deep])}.${e.crit ? ' 급소다.' : ''}${e.stag ? ' 무게에 눌려 몸이 굳었다.' : ''}${wound(e)}`.replace(/\s+/g, ' ').trim();
    }
    return Object.assign(M, { guardNoun: f => GUARD[wpnOf(f)] || '칼', tipNoun: f => TIP[wpnOf(f)] || '칼끝', bare: f => /^(권|장|지|조|각|퇴)$/.test(wpnOf(f)), line, pickAt, begin, reopens, record, guardNote, deadFor, spotOf, foeLead, aim, say });
  }
  // 초식의 움직임을 한마디로(2026-12-28 사용자: 선택지가 늘 신체 부위다). 화면에 그려지는 궤적(blade.js)과 같은 꼴에서 고른다
  const MOTION = {
    cut: { swift: '비스듬히 베어 올린다', crush: '비스듬히 내려친다', fall: '머리 위에서 곧게 내리긋는다', sweep: '가로로 길게 벤다', flow: '둥글게 이어 벤다', twist: '휘감아 돌려 벤다', wave: '물결처럼 굽이쳐 벤다', multi: '세 번 잇달아 벤다', net: '두 번 엇갈려 벤다', pierce: '한 점을 꿰뚫는다' },
    staff: { swift: '비스듬히 쳐올린다', crush: '비스듬히 내려친다', fall: '머리 위에서 곧게 내려친다', sweep: '가로로 크게 후린다', flow: '둥글게 이어 친다', twist: '휘감아 돌려 친다', wave: '굽이쳐 후린다', multi: '세 번 잇달아 친다', net: '두 번 엇갈려 친다', pierce: '한 점을 찌른다' },
    spear: { sweep: '가로로 크게 후린다', fall: '머리 위에서 내려찍는다', multi: '세 번 잇달아 찌른다', '': '한 점을 꿰뚫는다' },
    fist: { crush: '위에서 내려찍는다', fall: '위에서 내려찍는다', sweep: '크게 돌려 친다', multi: '세 번 잇달아 친다', '': '곧게 내지른다' },
    palm: { multi: '손바닥으로 세 번 밀어 친다', '': '손바닥으로 크게 밀어 친다' },
    far: { multi: '여럿을 한꺼번에 날린다', net: '여럿을 한꺼번에 날린다', '': '한 점을 보고 날린다' },
  };
  const motion = (st, myo) => { const m = MOTION[st.w === 'sword' || st.w === 'blade' ? 'cut' : st.w] || MOTION.cut; return (ADV[myo] || '') + (m[st.shape] || m[''] || m.swift) + '.'; };
  window.MOVES = { motion, mem, whatOf, armOf, GRP, PARTSPOT, J, RO, wpnKey };
})();
