// 내 수를 장면으로 적고, 한 싸움 동안 겪은 일을 기억한다(2026-12-14 사용자: 미래를 알면 안 된다. 「결이 맞는다」 같은 판정 예고 대신
// 어디를 어떤 수법으로 왜 치는지 적고, 막힌 수는 빠졌다가 몇 수 뒤 「아까는 막혔지만 이번엔 무겁게」로 다시 열린다).
// 간(5-gan)과 연의(yeon-play)가 쓴다. 판정은 하지 않는다. 판정기(BOUT)가 돌려준 사건만 읽는다.
(() => {
  const bat = s => { const c = String(s).charCodeAt(String(s).length - 1) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : 0; };
  const J = (w, a, b) => w + (bat(w) ? a : b);
  const RO = w => w + (bat(w) && bat(w) !== 8 ? '으로' : '로');
  const NUM = ['', '한', '두', '세', '네', '다섯', '여섯'];

  // 초식 이름 뒷말 → 그 초식이 무엇인지(engine/forms.js FAM.words)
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
  const GRP = { 쾌: 'fast', 환: 'fast', 강: 'heavy', 중: 'heavy', 변: 'trick', 유: 'trick', 평: 'plain' };
  // 묘리가 문장에 들어가는 자리: 앞(허초와 함께 …) 또는 안(… 빠르게 비수를)
  const HOW = { 쾌: ['', '빠르게 '], 강: ['', '힘을 실어 '], 중: ['온몸을 실어 ', ''], 유: ['', '흘리듯 '], 변: ['허초와 함께 ', ''], 환: ['잔상을 남기며 ', ''], 평: ['', ''] };
  const AFF = { fast: ['wrist', 'flank', 'face', 'legs'], heavy: ['torso', 'legs', 'blade', 'flank'], trick: ['face', 'legs', 'wrist', 'flank'], plain: ['flank', 'torso', 'wrist', 'legs'] };
  const INTENT = {
    wrist: ['움직임을 묶는다', '병기 쥔 손을 늦춘다'], legs: ['발을 묶어 거리를 못 좁히게 한다', '디딤발을 무너뜨린다'],
    flank: ['숨통을 조여 둔다', '허리를 비틀게 만든다'], torso: ['가슴을 울려 숨을 흩는다', '자세를 밀어 무너뜨린다'],
    neck: ['단번에 끝을 낸다'], face: ['눈을 가려 다음 수를 흐린다', '고개를 젖히게 해 틈을 만든다'], blade: ['병기를 쳐 내 길을 연다'],
  };
  const REACT = { blocked: ['막혔', '칼에 막혔다'], parried: ['흘려졌', '상대가 흘려 냈다'], evaded: ['피했', '상대가 몸을 비켰다'], countered: ['읽혔', '상대가 수를 읽고 먼저 들어왔다'], missed: ['빗나갔', '잔상만 쳤다'] };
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
    // 이 수를 한 문장으로. first: 처음 꺼내는 초식이면 무엇인지 덧붙인다
    function line(form, myo, at, o = {}) {
      const sp = spotOf(at, o.part), [obj, fast, heavy] = armOf(form), grp = GRP[myo] || 'plain', [pre, mid] = HOW[myo] || HOW.평;
      const conn = grp === 'heavy' ? heavy : fast, it = o.intent || (INTENT[at] || INTENT.flank)[(M.turn + form.n.length) % (INTENT[at] || INTENT.flank).length];
      const name = o.reopen
        ? `${o.reopen}${RO(sp.name)} ${obj} ${conn} 본다`
        : `${pre}상대의 ${RO(sp.name)} ${mid}${obj} ${conn} ${it}`;
      const first = !M.used.has(form.n);
      const sub = `「${form.n}」${first ? ` — 처음 꺼낸다. ${whatOf(form)}.` : ''}${o.note ? ' ' + o.note : ''}`;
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
      if (t.grp !== 'heavy' && heavyK) out.push(Object.assign(line(deep || form, heavyK, t.at, { part: t.part0, reopen: `아까는 ${REACT[t.out][0]}지만 이번엔 무겁게 ` }), { myo: heavyK, form: deep || form, note }));
      if (t.grp === 'heavy' && fastK) out.push(Object.assign(line(light || form, fastK, t.at, { part: t.part0, reopen: `아까는 ${REACT[t.out][0]}지만 이번엔 가볍고 빠르게 ` }), { myo: fastK, form: light || form, note }));
      const same = t.myo && owned(t.myo) ? t.myo : null;
      if (same) out.push(Object.assign(line(t.formObj || form, same, t.at, { part: t.part0, reopen: `그대로 ${((HOW[same] || HOW.평).join('').trim() + ' ').trimStart()}한 번 더 ` }), { myo: same, form: t.formObj || form, note }));
      const trickK = ['변', '유'].find(k => owned(k) && k !== t.myo);
      if (t.grp !== 'trick' && trickK && out.length < 2) out.push(Object.assign(line(t.formObj || form, trickK, t.at, { part: t.part0, reopen: `아까는 ${REACT[t.out][0]}지만 이번엔 ${trickK === '변' ? '허초를 섞어' : '흐름을 비틀어'} ` }), { myo: trickK, form: t.formObj || form, note }));
      // 같은 자리에 빛 둘이 겹치지 않게: 두 번째 갈래는 바로 곁 자리에 맺힌다(글은 처음 노린 자리를 그대로 부른다)
      const ALT = { wrist: 'blade', blade: 'wrist', torso: 'flank', flank: 'torso', face: 'neck', neck: 'face' };
      if (out[1]) { const alt = ALT[t.at]; if (alt && !taken.has(alt)) out[1].at = alt; else out.length = 1; }
      for (const r of out) { r.sub = `「${r.form.n}」 · ${note}`; r.home = t.at; }
      return out;
    }
    // 내가 친 뒤: 판정기가 돌려준 사건에서 상대가 어떻게 받았는지만 읽는다
    function record(choice, meta, evs) {
      if (!choice || choice.kind !== 'atk' || !choice.form) return;
      M.used.add(choice.form.n);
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
    return Object.assign(M, { line, pickAt, begin, reopens, record, guardNote, deadFor, spotOf });
  }
  window.MOVES = { mem, whatOf, armOf, GRP, PARTSPOT, J };
})();
