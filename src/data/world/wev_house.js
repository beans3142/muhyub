// 세계 사건 — 내 소속 안의 사람과 자리(house). 장로의 벽, 후계의 이름, 피값, 다친 몸, 후계 다툼. 작성 규칙: docs/design/world/v3-world-events.md
(function (G) {
const E = G.WORLDEVENTS = G.WORLDEVENTS || [];
const WG = () => G.WORLDGEN;

// ---------- 도우미 ----------
// 자리 낱말: [수장, 장로, 맏 후계, 둘째 후계] (세력마다 장문인·가주·방주·교주·채주…)
const HW = x => WG().words(x.myF || x.pf || {});
// 다투는 자리 낱말: 수장 자리, 아니면 이름난 세력의 빈 장로 자리
const SW = x => (x.a && x.a.seat === '장로' ? HW(x)[1] : x.a && x.a.seat === '후계' ? HW(x)[2] : HW(x)[0]);
const folk = x => (x.myF ? WG().people(x.w, x.myF.id) : []);
const headOf = x => folk(x).find(q => q.seat === '수장') || null;
const headName = x => { const h = headOf(x); return h ? x.short(h) : HW(x)[0]; };
const others = (x, seat, p) => folk(x).filter(q => q !== (p || x.p) && q.seat === seat);
const heirs = x => folk(x).filter(q => q.seat === '후계').sort((a, b) => (b.crown || 0) - (a.crown || 0) || a.born - b.born || (a.id < b.id ? -1 : 1));
const rank = x => (x.P.member && x.P.member.rank) || 0;
const monk = x => !!x.myF && x.myF.rel === '불';
const base = x => !!x.myF && !(x.P.flags && x.P.flags.leader === x.myF.id);
const gate = x => { const f = x.myF || {}, h = HW(x)[0]; if (f.cat === '세가') return '장원'; if (h === '채주') return '산채'; if (h === '교주') return '총단'; if (f.id === 'gaibang' || h === '방주') return '총타'; return '산문'; };
const kid = x => { const f = x.myF || {}; return f.cat === '세가' ? '어린 무사' : f.id === 'gaibang' ? '어린 거지' : HW(x)[0] === '채주' ? '어린 졸개' : '어린 제자'; };
const vault = x => ((x.myF || {}).cat === '세가' ? '장서루' : '금서각');
// 절·도관은 술자리 대신 찻자리
const cloister = x => !!x.myF && (x.myF.rel === '불' || x.myF.rel === '도');
const drink = x => (cloister(x) ? '차' : '술');
const feast = x => (cloister(x) ? '찻자리' : '술자리');
const table = x => (cloister(x) ? '찻상' : '술상');
// 피값의 주인: 그 사람 자신이 다친 것이면 제 몸의 값이다
const selfDebt = x => { const v = victimOf(x); return !v || v === x.p; };
const F = (x, p) => x.facts(p || x.p) || {};
const alive = p => !!p && !p.dead && !p.gone;
const hard = p => p.nat === '강직' || p.nat === '유아' || p.nat === '반골';
const proud = p => p.nat === '유아' || p.nat === '반골';
// 나 읽기(src/engine/events/act.js S.me): 같은 자리에서도 성정·눈·말재주로 길이 갈린다(2026-12-21: 「밤의 연무장」「폐관의 문」「가로챈 공」「돌아간 자리」가 누구에게나 같은 세 갈래였다)
const meOf = x => (G.LIFE && G.LIFE.ACT && G.LIFE.ACT.me) ? G.LIFE.ACT.me(x.P) : {};
// 내 소속이 바깥과 벌이는 살아 있는 다툼(후계 다툼은 뺀다)
const outArc = x => x.myF ? WG().liveArcs(x.w, x.myF.id).find(a => !a.blind && a.b && a.k !== '후계') || null : null;
const otherF = (x, a) => a ? x.w.F[a.a === x.myF.id ? a.b : a.a] || null : null;
const facByName = (x, n) => n ? Object.values(x.w.F).find(f => f.n === n) || null : null;
// 내가 곁에 선 후계(지난 사건의 기억, 아니면 은원)
const patron = x => {
  const id = x.memY('house.heirOf');
  const q = id && typeof id === 'string' ? WG().person(x.w, id) : null;
  if (alive(q) && x.myF && q.fid === x.myF.id && q.seat === '후계') return q;
  return heirs(x).find(h => h !== x.p && (x.tieTo(h.id, '은') || x.tieTo(h.id, '빚'))) || null;
};
// 사람들 입에 오르는 지난 일: 다툼터에서 물러섰거나, 바깥 세력에 지고 업혀 왔다
const shame = x => { const f = F(x), y = f.yielded, h = f.hurt; if (y && y.to) return { ago: y.ago, to: y.to, line: `${y.th} 앞에서 ${y.to}에 등을 보인`, why: '물러선' }; if (h && h.F && x.myF && h.F !== x.myF.n) return { ago: h.ago, to: h.F, line: `${h.F}에 지고 업혀 온`, why: '지고 돌아온' }; return null; };
// 약초가 나는 남의 땅: 다투는 세력이 있으면 그쪽, 없으면 가장 가까운 이웃
const herbF = x => { const of = otherF(x, outArc(x)); if (of) return of; const P2 = G.PLACES2 || {}, me = x.myF, a = me && P2[me.home]; if (!a) return null; let best = null, bd = 1e9; for (const f of Object.values(x.w.F)) { if (f === me || !f.alive || !f.home || !P2[f.home]) continue; const d = Math.hypot(P2[f.home].x - a.x, P2[f.home].y - a.y); if (d < bd) { bd = d; best = f; } } return best; };
const victimOf = x => x.p.debt && x.p.debt.victim ? WG().person(x.w, x.p.debt.victim) : null;

// ========== 마지막 벽: 늙은 장로가 같은 자리에 막혀 있다 ==========
E.push({
  id: 'house.person.wall.spar', on: 'person', k: ['마지막 벽'], who: 'member', age: [18, 70],
  when: x => base(x) && x.p.seat === '장로' && x.p.body === '멀쩡' && x.P.realm >= 2 && x.P.realm >= x.p.realm - 2,
  ask: '밤의 연무장', act: 'w_wall',
  arg: x => { const fx = x.fx, teach = (y, k) => fx.later('house.later.wallTeach', y, { p: x.p, ok: x.R() < k }); return { seat: true, go: {
    fight: function* () { return fx.win(yield* fx.fight(x.p, '밤의 비무', { up: 2 })); },
    won: function* () { if (proud(x.p)) fx.tie(x.p, '원', '빈 연무장에서 장로를 꺾었다'); else { fx.tie(x.p, '은', '막힌 곳을 칼끝으로 보여 주었다'); teach(2, 0.6); } },
    feed: function* (c, P, ok) { if (ok) { fx.tie(x.p, '은', '밤마다 칼끝을 받아 주었다'); teach(3, 0.45); } else fx.tie(x.p, '원', '비무에서 손속을 두었다'); },
    ask: function* () { fx.tie(x.p, '은', '막힌 곳을 말로 짚어 주었다'); teach(2, 0.5); },
    draw: function* (c, P, ok) { if (ok) { fx.tie(x.p, '은', '체면을 세우며 칼끝을 보여 주었다'); teach(2, 0.5); } else fx.tie(x.p, '원', '비무를 비기게 끌었다'); },
    no: function* () { fx.tie(x.p, '원', '비무 청을 물리쳤다'); },
  } }; },
});

E.push({
  id: 'house.person.wall.forbidden', on: 'person', k: ['마지막 벽'], who: 'member', age: [15, 60],
  when: x => base(x) && ['sect', 'clan', 'demon'].includes((x.myF || {}).lad) /* 서각을 둔 세력만. 서책이 없는 방회·산채에 금서각이 나왔다(원장 L-A114) */ && x.p.seat === '장로' && x.p.body === '멀쩡' && x.p.nat !== '인선' && x.p.nat !== '강직',
  ask: x => `${vault(x)}의 불빛`,
  text: x => `밤 순찰을 돌다 ${vault(x)} 창에 등불이 어른거리는 것을 보았다. 안에는 ${x.J(x.short(x.p), '이가')} 있었다. 아무도 열지 말라던 서가 앞에서, 오래 막혀 있던 사람이 낡은 책장을 넘기고 있었다.`,
  opts: [
    { t: '모른 척 등불을 가려 준다', hint: '장로와 비밀을 나누게 된다',
      go: function* (x, fx) { fx.tie(x.p, '은', `${vault(x)}의 밤을 덮어 주었다`); fx.mem('house.vaultKept'); fx.later('house.later.wallTeach', 2, { p: x.p, ok: x.R() < 0.35, vault: true }); fx.say(`창 아래 등롱을 내 몸으로 가리고 순찰 길을 돌렸다. 새벽녘 그가 내 곁을 지나며 낮게 말했다. "보았으면 잊어라. 잊으면 갚으마."`, 'muted'); } },
    { t: '들어가 그만두시라 청한다', hint: '그의 성정과 내 말솜씨에 달렸다',
      go: function* (x, fx) {
        if ((x.p.nat === '중용' && fx.check('성품', 50)) || fx.check('풍모', 62)) { fx.tie(x.p, '은', '금서 앞에서 붙잡아 주었다'); fx.say(`"그 책에 손댄 사람 가운데 멀쩡히 나간 이가 없다고 들었습니다." 그는 한참 책장을 쥐고 있다가 내려놓았다. "늙으면 겁이 없어지는 게 아니다. 조급해지는 거다."`, 'ok'); }
        else { fx.tie(x.p, '원', '금서 앞을 막아섰다'); fx.hurt(1, '장로의 손에 밀려났다'); fx.say(`그의 소매가 한 번 흔들렸을 뿐인데 나는 문밖 돌계단에 처박혀 있었다. "오늘 밤 너는 여기 오지 않았다." 문이 안에서 닫혔다.`, 'ng'); fx.later('house.later.wallTeach', 2, { p: x.p, ok: false, vault: true }); }
      } },
    { t: x => `${HW(x)[0]}께 알린다`, hint: '규율은 서지만 장로의 앞날이 막힌다',
      go: function* (x, fx) { fx.merit(20); fx.rep(x.myF.id, 5); fx.tie(x.p, '원', `${vault(x)} 일을 ${HW(x)[0]}에게 알렸다`); x.p.stuck = 0; fx.say(`${x.J(headName(x), '은는')} 말없이 열쇠를 거두었다. ${x.J(x.short(x.p), '은는')} 그 길로 뒷산 거처에 들어앉았다. 오가는 길에 마주치면 그는 나를 보지 않았다.`, 'act'); } },
  ],
});

E.push({
  id: 'house.person.wall.closedDoor', on: 'person', k: ['마지막 벽'], who: 'member', age: [16, 70],
  when: x => base(x) && x.p.seat === '장로' && x.p.body === '멀쩡' && (x.tieTo(x.p.id, '은') || x.tieTo(x.p.id, '빚') || rank(x) >= 2 || x.P.realm >= 3),
  ask: '폐관의 문',
  text: x => `${x.J(x.short(x.p), '이가')} 이번이 마지막이라며 폐관에 든다고 했다. 문 앞을 지킬 호법으로 그는 나를 골랐다. "기가 뒤틀리는 소리가 나면 문을 부수고 들어와 등에 손을 대라. 그 밖에는 누구도 들이지 마라."`,
  opts: [
    { t: '석 달 밤낮을 문 앞에서 지킨다', hint: '몸이 고되고, 찾아오는 사람이 있을 수 있다',
      go: function* (x, fx) {
        const rv = others(x, '장로').find(proud) || others(x, '후계').find(q => q.nat === '유아');
        if (rv) {
          if (fx.check('의지', 55) || x.P.realm >= rv.realm) { fx.tie(rv, '원', '폐관 문 앞에서 길을 막았다'); fx.tie(x.p, '은', '폐관 문을 지켜 주었다'); fx.later('house.later.wallTeach', 1, { p: x.p, ok: x.R() < 0.6 }); fx.say(`보름째 되던 밤 ${x.J(x.short(rv), '이가')} 문 앞에 섰다. "안에 급히 전할 말이 있다." 나는 비켜서지 않았다. 그는 한참 나를 내려다보다가 소매를 떨치고 돌아갔다.`, 'ok'); }
          else { fx.hurt(1, '폐관 문 앞에서 밀려났다'); fx.harm(x.p, '다침'); fx.tie(rv, '은', '폐관 문을 열어 주었다'); fx.say(`보름째 되던 밤 ${x.J(x.short(rv), '이가')} 내 어깨를 짚자 다리가 풀렸다. 그가 문틈에 대고 무어라 말한 뒤 안에서 거친 숨이 새어 나왔다. 폐관은 그날로 끝났다.`, 'ng'); }
        } else { fx.tie(x.p, '은', '폐관 문을 지켜 주었다'); fx.later('house.later.wallTeach', 1, { p: x.p, ok: x.R() < 0.5 }); fx.say(`문 앞에서 계절이 바뀌었다. 안에서는 이따금 낮은 신음만 새어 나왔다. 아무도 그 문을 두드리지 않았다.`, 'muted'); }
      } },
    { t: '문 앞을 지키며 내 운기도 함께 한다', hint: '정신이 흩어지면 안의 소리를 놓친다',
      go: function* (x, fx) {
        if (fx.check('정신력', 58)) { fx.tie(x.p, '은', '폐관 문을 지켜 주었다'); fx.merit(5); fx.later('house.later.wallTeach', 1, { p: x.p, ok: x.R() < 0.45 }); fx.say(`문 앞에 가부좌를 틀고 숨을 고르며 귀는 안쪽에 열어 두었다. 어느 밤 안에서 기가 엉키는 소리가 나자 나는 곧바로 문을 밀고 들어가 그의 등에 손을 댔다.`, 'ok'); }
        else { fx.harm(x.p, '다침'); fx.tie(x.p, '원', '호법을 서다 딴 데 정신을 팔았다'); fx.say(`내 운기에 빠져 있다가 안에서 그릇 깨지는 소리를 늦게 들었다. 문을 열었을 때 그는 피를 토한 채 엎드려 있었다. "호법이 제 수련을 하다니." 그는 그 말만 했다.`, 'ng'); }
      } },
    { t: '문을 닫기 전에 맥부터 짚어 보시라 청한다', hint: '눈이 밝으면 뒤틀림이 먼저 보인다', if: x => meOf(x).sharp || x.P.realm >= x.p.realm,
      go: function* (x, fx) {
        if (fx.check('이해', 55)) { fx.tie(x.p, '은', '폐관 전에 뒤틀린 맥을 짚어 주었다'); fx.later('house.later.wallTeach', 3, { p: x.p, ok: x.R() < 0.55 }); fx.say(`손목을 짚자 기가 한쪽으로 쏠려 있었다. 이대로 문을 닫으면 석 달 안에 뒤틀린다. 그는 한참 말이 없다가 폐관을 한 철 미루었다. "서두르다 죽을 뻔했구나."`, 'ok'); }
        else if (proud(x.p)) { fx.tie(x.p, '원', '폐관 앞에서 맥을 의심했다'); fx.say(`"네가 내 몸을 나보다 더 아느냐." 그는 다른 호법을 불러 문을 닫았다.`, 'ng'); }
        else fx.say(`맥이 고르다는 것밖에 알 수 없었다. 그는 내 어깨를 두드리고 문을 닫았다. 호법은 다른 사람이 섰다.`, 'muted');
      } },
    { t: '저보다 나은 호법을 고르시라 사양한다', hint: '',
      go: function* (x, fx) {
        if (proud(x.p)) { fx.tie(x.p, '원', '폐관 호법을 사양했다'); fx.say(`"그래, 늙은이 문지기 노릇은 싫겠지." 그는 다른 아랫사람을 불렀다. 그 뒤로 그는 나를 이름으로 부르지 않았다.`, 'ng'); }
        else fx.say(`그는 고개를 끄덕이고 다른 사람을 불렀다. "네 앞길도 바쁘겠지." 서운한 기색은 감추지 못했다.`, 'muted');
      } },
  ],
});

// ========== 이름: 젊은 후계가 이름을 얻으려 한다 ==========
E.push({
  id: 'house.person.name.recruit', on: 'person', k: ['이름'], who: 'member', age: [14, 40],
  when: x => base(x) && x.p.seat === '후계' && rank(x) <= 3 && !patron(x),
  ask: '내 사람이 되어라',
  text: x => `${x.J(x.short(x.p), '이가')} 아랫사람 몇을 따로 불러 ${table(x)}을 차렸다. 그 자리에 내 몫의 잔도 놓여 있었다. "${x.J(HW(x)[0], '은는')} 언젠가 바뀐다. 그때 내 곁에 설 사람을 지금 알아 두려는 것이다."`,
  opts: [
    { t: '잔을 받는다', hint: '그의 사람으로 묶인다',
      go: function* (x, fx) { fx.mem('house.heirOf', x.p.id); fx.tie(x.p, '은', `${feast(x)}에서 잔을 받고 곁에 섰다`); fx.later('house.later.heirFaction', 3, { p: x.p }); fx.say(`잔을 비우자 그가 내 어깨를 두드렸다. "오늘 이 자리에 앉은 사람은 내가 잊지 않는다." 그는 오지 않은 사람들의 이름도 하나하나 짚었다.`, 'act'); } },
    { t: '잔에 입술만 적시고 대답은 미룬다', hint: '말솜씨가 모자라면 미적거린다는 소리를 듣는다',
      go: function* (x, fx) {
        if (fx.check('지략', 55) || fx.check('풍모', 58)) fx.say(`"사람 보는 눈이 있으시니 제가 무엇을 보태겠습니까." 그는 웃었다. 끝내 내 대답을 듣지 못했다는 것은 그도 알았다.`, 'muted');
        else if (x.p.nat === '유아') { fx.tie(x.p, '원', `${feast(x)}에서 미적거렸다`); fx.say(`그가 내 잔을 빼앗아 바닥에 쏟았다. "어중간한 사람은 필요 없다." 다른 사람들이 고개를 숙이고 제 잔만 보았다.`, 'ng'); }
        else fx.say(`그는 껄껄 웃었다. "그래, 오래 재 보아라. 나도 너를 재 보마." ${feast(x)}는 늦게까지 이어졌다.`, 'muted');
      } },
    { t: '자리를 뜨고 어른에게 알린다', hint: '규율 편에 서지만 그의 눈 밖에 난다',
      go: function* (x, fx) {
        const el = others(x, '장로')[0];
        fx.rep(x.myF.id, 4); fx.merit(10); fx.tie(x.p, '원', `${feast(x)} 일을 어른들에게 알렸다`);
        fx.say(`${x.J(el ? x.short(el) : headName(x), '은는')} 내 말을 듣고 한숨만 쉬었다. "젊은 혈기다. 너는 이 일에서 손을 떼라." 이튿날 ${x.J(x.short(x.p), '이가')} 연무장에서 나를 보고 웃었다. 웃는 눈이 아니었다.`, 'act');
      } },
  ],
});

E.push({
  id: 'house.person.name.challenge', on: 'person', k: ['이름'], who: 'member', age: [16, 45], realm: [1],
  when: x => { if (!base(x) || x.p.seat !== '후계' || x.p.body !== '멀쩡') return false; const a = outArc(x), of = otherF(x, a); return !!of && WG().people(x.w, of.id).some(q => q.seat === '후계' || q.seat === '장로'); },
  ask: '공개 비무',
  text: x => { const of = otherF(x, outArc(x)), th = WG().people(x.w, of.id).find(q => q.seat === '후계') || WG().people(x.w, of.id).find(q => q.seat === '장로'); return `${x.J(x.short(x.p), '이가')} 검집을 매만지며 나를 불렀다. "${x.J(of.n, '과와')} 시비가 붙은 지금이 때다. 저쪽 ${x.J(x.short(th), '을를')} 사람들 앞에서 꺾으면 강호가 내 이름을 안다." ${headName(x)}께는 알리지 않겠다고 했다. 나더러 증인으로 따라오라는 것이었다.`; },
  opts: [
    { t: '증인으로 따라간다', hint: '이기면 이름이 나고, 지면 시비가 커진다',
      go: function* (x, fx) {
        const a = outArc(x), of = otherF(x, a), th = WG().people(x.w, of.id).find(q => q.seat === '후계') || WG().people(x.w, of.id).find(q => q.seat === '장로');
        fx.nudge(1, a);
        if (x.p.realm + x.R() * 2 >= th.realm + x.R() * 2) { fx.harm(th, '다침'); fx.tie(x.p, '은', '공개 비무의 증인이 되어 주었다'); fx.fame(10); fx.rep(of.id, -6); fx.say(`해 질 녘 장터 한복판에서 ${x.J(x.short(th), '이가')} 무릎을 꿇었다. 구경꾼들이 ${x.bare(x.p)}의 이름을 외쳤다. 돌아오는 길 내내 그는 한 번도 뒤를 보지 않았다.`, 'ok'); }
        else {
          fx.harm(x.p, '다침'); fx.rep(x.myF.id, -5);
          fx.say(`그의 칼이 먼저 부러졌다. 쓰러진 그를 업고 나오는 길을 ${of.n} 사람들이 막아섰다.`, 'ng');
          const r = yield* fx.fight(fx.npc(`${of.n}의 무사`, [0, 1], of.id), '쓰러진 사람을 업고 나오는 길');
          if (!x.P.alive) return;
          if (fx.win(r)) { fx.tie(x.p, '은', '쓰러진 그를 업고 빠져나왔다'); fx.say('피를 흘리며 길을 뚫었다. 등에 업힌 그가 내 귀에 대고 고맙다는 말을 처음 했다.', 'act'); }
          else { fx.hurt(1, '공개 비무 뒤 길에서 맞았다'); fx.say(`둘 다 흙바닥에 굴렀다. 이튿날 ${x.J(headName(x), '이가')} 우리 둘을 나란히 꿇어앉혔다.`, 'ng'); }
        }
      } },
    { t: x => `${HW(x)[0]}께 알린다`, hint: '그의 이름길을 막는 셈이다',
      go: function* (x, fx) {
        fx.rep(x.myF.id, 5); fx.merit(10);
        if (proud(x.p)) { fx.tie(x.p, '원', `비무 일을 ${HW(x)[0]}께 알렸다`); fx.say(`${x.J(headName(x), '이가')} 그를 불러 검을 거두게 했다. 나오는 길에 그가 내 앞에 멈추었다. "네 이름은 기억해 두마."`, 'ng'); }
        else { fx.tie(x.p, '은', '무모한 비무를 막아 주었다'); fx.say(`${x.J(headName(x), '이가')} 그를 불러 크게 꾸짖었다. 며칠 뒤 그가 내게 와서 멋쩍게 웃었다. "그날 그대로 갔으면 지금쯤 누워 있겠지."`, 'muted'); }
      } },
    { t: '때를 늦추자고 설득한다', hint: '지략과 그의 성정에 달렸다',
      go: function* (x, fx) {
        if ((x.p.nat === '반골' && fx.check('지략', 50)) || fx.check('지략', 65)) { fx.tie(x.p, '은', '때를 일러 주었다'); fx.say(`"이기면 시비가 커지고, 지면 ${x.J(x.myF.n, '이가')} 웃음거리가 됩니다. 다툼이 끝난 뒤 정식으로 비무첩을 보내시지요." 그는 한참 칼자루를 쥐었다 놓았다. "네 말이 맞다. 이름은 깨끗해야 오래간다."`, 'ok'); }
        else { fx.harm(x.p, '다침'); fx.nudge(1, outArc(x)); fx.say(`"겁 많은 놈은 빠져라." 그는 혼자 산을 내려갔다. 사흘 뒤 그가 피투성이로 업혀 돌아왔고, 바깥과의 시비는 한층 험해졌다.`, 'ng'); }
      } },
  ],
});

E.push({
  id: 'house.person.name.rival', on: 'person', who: 'member', age: [16, 50],
  when: x => base(x) && x.p.seat === '후계' && x.p.body === '멀쩡' && !!patron(x) && patron(x) !== x.p,
  ask: '건너오라는 말',
  text: x => `${x.J(x.short(x.p), '이가')} 길에서 나를 붙잡고 나란히 걸었다. "${x.short(patron(x))} 곁에 있으면 너는 평생 심부름꾼이다. 내 쪽으로 오면 사람을 부리는 자리를 주마." 그는 대답을 재촉하지 않고 먼저 걸어갔다.`,
  opts: [
    { t: '그의 쪽으로 건너간다', hint: '먼저 섬기던 사람이 등을 돌린다',
      go: function* (x, fx) {
        const pt = patron(x);
        fx.mem('house.heirOf', x.p.id); fx.tie(pt, '원', '등을 돌려 다른 후계에게 갔다'); fx.tie(x.p, '은', '건너와 곁에 섰다'); fx.merit(15);
        fx.say(`그는 약속대로 순찰 한 갈래를 내게 맡겼다. 그날 저녁 ${x.J(x.short(pt), '이가')} 식당에서 내 앞을 지나갔다. 그는 나를 보지 않았다.`, 'act');
      } },
    { t: '거절한다', hint: '',
      go: function* (x, fx) {
        const pt = patron(x);
        fx.tie(pt, '은', '회유를 뿌리쳤다');
        if (x.p.nat === '유아') { fx.tie(x.p, '원', '내민 손을 뿌리쳤다'); fx.say(`"그래, 끝까지 심부름이나 해라." 그가 돌아섰다. 그 말은 저녁이 되기 전에 ${x.short(pt)}의 귀에도 들어갔다.`, 'muted'); }
        else fx.say(`그는 어깨를 으쓱했다. "충심이 깊구나. 그런 사람이 내 쪽에 없는 게 아쉽다." 며칠 뒤 ${x.J(x.short(pt), '이가')} 내 잔에 먼저 ${x.J(drink(x), '을를')} 따랐다.`, 'ok');
      } },
    { t: '둘 사이에서 말을 전하며 내 몸값을 올린다', hint: '수읽기가 모자라면 양쪽을 다 잃는다',
      go: function* (x, fx) {
        const pt = patron(x);
        if (fx.check('수읽기', 60) && fx.check('지략', 55)) { fx.money(3); fx.merit(10); fx.mem('house.doubleDealt'); fx.say(`한쪽에는 저쪽의 제안을, 저쪽에는 이쪽의 걱정을 흘렸다. 두 사람 다 나를 붙잡으려 은자와 자리를 얹었다. 아직은 누구도 내 속을 모른다.`, 'act'); }
        else { fx.tie(pt, '원', '말을 옮겼다'); fx.tie(x.p, '원', '말을 옮겼다'); fx.rep(x.myF.id, -6); fx.say(`두 사람이 같은 날 같은 말을 들었다는 것을 알아차리는 데 사흘이 걸리지 않았다. 그 뒤로 어느 쪽 ${feast(x)}에도 내 잔은 없었다.`, 'ng'); }
      } },
  ],
});

E.push({
  id: 'house.person.name.credit', on: 'person', who: 'member', age: [16, 55],
  when: x => base(x) && x.p.seat === '후계' && (x.p.want && x.p.want.k === '이름' || proud(x.p)) && ((x.P.fame || 0) >= 40 || (x.P.merit || 0) >= 25),
  ask: '공적부', act: 'w_ledger',
  arg: x => { const fx = x.fx; return { famed: (x.P.fame || 0) >= 150, stronger: x.P.realm >= x.p.realm, go: {
    give: function* () { fx.merit(-10); fx.tie(x.p, '은', '공을 넘겨주었다'); fx.mem('house.creditGiven'); },
    council: function* (c, P, ok) { fx.tie(x.p, '원', '회의 자리에서 공을 따졌다'); if (ok) { fx.merit(15); fx.rep(x.myF.id, 4); } else fx.rep(x.myF.id, -5); },
    gather: function* (c, P, ok) { fx.tie(x.p, '원', '공을 두고 증인을 모았다'); if (ok) { fx.merit(15); fx.rep(x.myF.id, 3); } else fx.rep(x.myF.id, -3); },
    share: function* () { if (x.p.nat === '중용' || x.p.nat === '인선') { fx.money(2); fx.tie(x.p, '은', '공을 따지는 대신 몫을 나누었다'); } else if (x.P.realm >= x.p.realm) fx.tie(x.p, '원', '몫을 따지며 물러서지 않았다'); else { fx.hurt(1, '후계에게 손찌검을 당했다'); fx.tie(x.p, '원', '몫을 따졌다'); } },
    fight: function* () { fx.tie(x.p, '원', '공을 두고 멱살을 잡았다'); fx.rep(x.myF.id, -6); return fx.win(yield* fx.fight(x.p, '가로챈 공', {})); },
    won: function* () {},
    lost: function* () { fx.hurt(1, '후계와 주먹다짐을 했다'); },
  } }; },
});

// ========== 피값: 갚지 못한 피의 빚을 진 사람 ==========
E.push({
  id: 'house.person.debt.raid', on: 'person', k: ['피값'], who: 'member', age: [16, 60], realm: [1],
  when: x => base(x) && alive(x.debtTo) && x.debtTo.fid !== x.p.fid && x.p.body === '멀쩡' && x.p.seat !== '수장',
  ask: '허락 없는 길',
  text: x => { const v = victimOf(x); return `${x.J(x.short(x.p), '이가')} 밤중에 내 방 문을 두드렸다. 등에 칼을 메고 있었다. "${selfDebt(x) ? '내 몸에 남은 칼자국 값' : `${x.short(v)}의 피값`}을 ${x.nm(x.debtTo)}에게 받으러 간다. ${headName(x)}께서는 때를 기다리라 하시지만 나는 더 못 기다린다. 따라오겠느냐."`; },
  opts: [
    { t: '따라나선다', hint: '허락 없는 칼이다. 목숨을 걸어야 한다',
      go: function* (x, fx) {
        const foe = x.debtTo, ff = x.w.F[foe.fid];
        const r = yield* fx.fight(fx.npc(`${ff ? ff.n : '저쪽'}의 무사`, [0, 1], foe.fid), '허락 없는 칼', { opts: { lethal: true } });
        if (!x.P.alive) return;
        if (fx.win(r)) {
          const kill = !monk(x) && x.p.realm >= foe.realm && !foe.fixed;
          fx.harm(foe, kill ? '죽음' : '다침'); if (kill) fx.clearDebt(x.p);
          fx.tie(x.p, '은', '피값 길에 함께 섰다'); fx.tie(foe, '원', '밤길에 칼을 들고 찾아갔다'); if (ff) fx.rep(ff.id, -10);
          fx.later('house.later.revengeReturn', 1, { p: x.p, foe, killed: kill });
          fx.say(kill ? `내가 문지기를 막는 사이 그가 안채로 들어갔다. 돌아 나온 그의 칼끝에서 피가 떨어졌다. "끝났다." 그 목소리는 기쁘지 않았다.` : `내가 문지기를 막는 사이 그가 안채로 들어갔다. ${x.J(x.short(foe), '은는')} 살아남았지만 다시 칼을 쥐려면 오래 걸릴 것이다. 그는 이를 갈며 돌아섰다.`, 'act');
        } else {
          fx.harm(x.p, '다침'); fx.hurt(1, '허락 없는 칼을 따라갔다가 다쳤다'); fx.tie(x.p, '빚', '그가 쓰러진 나를 끌고 나왔다');
          fx.later('house.later.revengeReturn', 1, { p: x.p, foe, killed: false });
          fx.say(`담장 안으로 들어서기도 전에 횃불이 켜졌다. 그가 쓰러진 나를 끌고 어둠 속으로 빠져나왔다. 둘 다 피투성이였다.`, 'ng');
        }
      } },
    { t: x => `물러서시라 말리고 ${HW(x)[0]}께 알리겠다 한다`, hint: '그의 성정에 따라 원망이 남는다',
      go: function* (x, fx) {
        fx.rep(x.myF.id, 5);
        if (x.p.nat === '강직' || x.p.nat === '중용') { fx.tie(x.p, '은', '피값 길을 붙잡아 주었다'); fx.say(`그는 칼을 내려놓고 한참 앉아 있었다. "알리지 마라. 오늘은 가지 않으마." 그는 그날 밤 ${cloister(x) ? '등잔 아래 말없이 앉아만 있었다' : '술만 마셨다'}.`, 'muted'); }
        else { fx.tie(x.p, '원', `피값 길을 막고 ${HW(x)[0]}께 알렸다`); fx.say(`${x.J(headName(x), '이가')} 사람을 보내 그를 거처에 가두었다. 문틈으로 그가 나를 보았다. "${selfDebt(x) ? '내가 칼을 맞던 날' : x.p.debt.how === '죽음' ? '그 사람이 죽던 날' : '그 사람이 쓰러지던 날'} 너는 어디 있었느냐."`, 'ng'); }
      } },
    { t: '오늘 밤 일은 못 본 것으로 한다', hint: '그는 혼자 간다',
      go: function* (x, fx) {
        fx.mem('house.letAvengerGo');
        if (x.p.realm >= x.debtTo.realm && x.R() < 0.6) { const kill = !monk(x) && !x.debtTo.fixed; fx.harm(x.debtTo, kill ? '죽음' : '다침'); if (kill) { fx.clearDebt(x.p); fx.later('house.later.revengeReturn', 1, { p: x.p, foe: x.debtTo, killed: true, alone: true }); } fx.say(`새벽에 그가 피 냄새를 풍기며 돌아왔다. 내 방 앞을 지나며 걸음을 늦추었지만 아무 말도 하지 않았다.`, 'muted'); }
        else { const hb = x.R() < 0.5 ? '중독' : '다침'; fx.harm(x.p, hb); fx.say(`새벽에 그가 업혀 돌아왔다. 혼자 담을 넘었다가 둘러싸여 ${hb === '중독' ? '독 묻은 칼에 베였다고' : '칼을 여러 군데 맞았다고'} 했다. 그는 누운 채 나를 보지 않았다.`, 'ng'); }
      } },
  ],
});

E.push({
  id: 'house.person.debt.scout', on: 'person', k: ['피값'], who: 'member', age: [15, 60],
  when: x => base(x) && alive(x.debtTo) && x.debtTo.fid !== x.p.fid && x.P.realm <= x.p.realm,
  ask: '눈이 되어 다오',
  text: x => `${x.J(x.short(x.p), '이가')} 은자 주머니와 함께 부탁을 내밀었다. "${x.J(x.short(x.debtTo), '이가')} 언제 어느 길로 다니는지 알아 오너라. 내 얼굴은 저쪽이 안다. 네 얼굴은 모른다." 그의 눈은 여러 해째 같은 곳을 보고 있었다.`,
  opts: [
    { t: '길목을 지키며 알아 온다', hint: '들키지 않으려면 눈이 밝아야 한다',
      go: function* (x, fx) {
        const ff = x.w.F[x.debtTo.fid];
        if (fx.check('수읽기', 55) || fx.check('순발', 60)) {
          const a = WG().liveArcs(x.w, x.p.fid).find(q => q.k === '피값' && q.pa === x.p.id);
          if (a) { fx.help(0.15, x.p.fid, a); fx.nudge(1, a); }
          fx.tie(x.p, '은', '원수의 길을 알아 왔다'); fx.money(1); fx.mem('house.scouted');
          fx.say(`닷새를 찻집 창가에 앉아 지냈다. ${x.J(x.short(x.debtTo), '은는')} 달마다 보름이면 강가 사당에 혼자 갔다. 그 말을 들은 그의 손이 떨렸다.`, 'ok');
        } else {
          fx.say(`사흘째 되던 날 ${ff ? ff.n : '저쪽'} 사내들이 내 앞뒤를 막았다. "누가 보냈느냐."`, 'ng');
          const r = yield* fx.fight(fx.npc(`${ff ? ff.n : '저쪽'}의 무사`, [0, 1], x.debtTo.fid), '들킨 정탐');
          if (!x.P.alive) return;
          if (fx.win(r)) fx.say('간신히 길을 뚫고 빠져나왔다. 저쪽은 이제 누가 자기를 노리는지 안다.', 'act');
          else { fx.hurt(1, '정탐하다 들켜 맞았다'); fx.say('입을 다문 채 실컷 맞고 풀려났다. 은자 주머니는 돌려줄 수 없게 되었다.', 'ng'); }
          if (ff) fx.rep(ff.id, -5);
        }
      } },
    { t: '엉뚱한 길을 알려 준다', hint: '피를 막지만, 들키면 끝이다',
      go: function* (x, fx) {
        if (fx.check('지략', 55) && x.p.nat !== '유아') { fx.mem('house.falseRoad'); const a = WG().liveArcs(x.w, x.p.fid).find(q => q.k === '피값' && q.pa === x.p.id); if (a) fx.nudge(-1, a); fx.say(`그는 내가 알려 준 고개에서 사흘을 헛기다렸다. 돌아와서는 화를 내는 대신 오래 앓았다. 그 사이 한 철이 그냥 지나갔다.`, 'muted'); }
        else { fx.tie(x.p, '원', '거짓 길을 알려 주었다'); fx.hurt(1, '거짓말이 들켜 맞았다'); fx.say(`그는 내가 말한 길을 직접 걸어 보고 왔다. 아무도 다니지 않는 길이었다. 그의 손바닥이 내 얼굴에 떨어졌다. "누구 편이냐."`, 'ng'); }
      } },
    { t: '주머니를 돌려주고 사양한다', hint: '',
      go: function* (x, fx) {
        if (proud(x.p)) { fx.tie(x.p, '원', '피값 일을 거들지 않았다'); fx.say(`그는 주머니를 낚아채며 웃었다. "${selfDebt(x) ? '너희 젊은 것들은 내가 그날 무엇을 잃었는지 모르지.' : '너희 젊은 것들은 그 사람이 누구였는지도 모르지.'}"`, 'ng'); }
        else fx.say(`그는 주머니를 받아 들고 고개를 끄덕였다. "그래, 네 일이 아니다. 내 일이지." 그는 그 뒤로 그 얘기를 꺼내지 않았다.`, 'muted');
      } },
  ],
});

// ========== 다친 몸 ==========
E.push({
  id: 'house.person.hurt.duties', on: 'person', k: ['다침'], who: 'member', age: [15, 60],
  when: x => base(x) && x.p.seat !== '수장' && (rank(x) >= 1 || x.P.realm >= 2),
  ask: '비어 버린 자리',
  text: x => { const h = F(x).hurt, el = x.p.seat === '장로', by = h && h.F && h.F !== x.myF.n ? `${h.ago} ${h.F}에 당한 상처가 도졌다고` : '다친 데가 덧났다고'; return `${el ? '새벽 연무장에 아랫사람들이 줄을 맞춰 섰는데 앞에 설 사람이 오지 않았다. 해가 담을 넘을 때쯤' : '저녁 순찰을 나갈 사람들이 문 앞에 모였는데 등롱을 들고 앞장설 사람이 오지 않았다. 부르러 가니'} ${x.short(x.p)}의 방에서 의원이 나왔다. ${by} 했다. 한 철은 누워 있어야 한단다. 어른 한 분이 그가 쓰던 ${el ? '명부를' : '등롱을'} 내 손에 놓았다. ${x.P.age >= 30 ? '"그때까지는 자네가 맡아 주게."' : '"그때까지는 네가 맡아라."'}`; },
  opts: [
    { t: '맡은 일을 빈틈없이 해낸다', hint: '머리와 사람 다루는 솜씨가 필요하다',
      go: function* (x, fx) {
        if (fx.check('지략', 50) || fx.check('풍모', 55)) { fx.merit(20); fx.rep(x.myF.id, 5); fx.tie(x.p, '은', '누운 사이 자리를 지켜 주었다'); fx.say(`한 철 동안 그의 일을 그의 방식대로 했다. 그가 일어나 장부를 넘겨 보더니 한 장도 고치지 않았다. "내 일을 나보다 잘했구나."`, 'ok'); }
        else { fx.merit(-5); fx.say(`일이 손에 익기도 전에 아랫사람 둘이 다투다 다쳤다. 어른들이 혀를 차며 다른 사람을 붙였다.`, 'ng'); }
      } },
    { t: '이참에 내 사람을 그 자리에 심는다', hint: '그가 일어나면 눈치챈다',
      go: function* (x, fx) {
        fx.merit(10); fx.mem('house.seatTaken');
        if (proud(x.p) || x.p.nat === '강직') { fx.tie(x.p, '원', '자리를 비운 사이 사람을 바꾸었다'); fx.say(`그가 털고 일어난 날, 자기 밑에 있던 얼굴들이 바뀐 것을 단번에 알아보았다. "누운 사람 밥그릇을 치우는 손이 빠르구나."`, 'ng'); }
        else fx.say(`그는 일어나서 바뀐 얼굴들을 보고도 아무 말 하지 않았다. 다만 그 뒤로 일이 생기면 나를 먼저 찾지 않았다.`, 'muted');
      } },
    { t: '병상을 지키며 일을 그에게 묻는다', hint: '약을 다룰 줄 알면 회복을 도울 수 있다',
      go: function* (x, fx) {
        fx.tie(x.p, '은', '병상 곁에서 일을 물었다');
        if (fx.check('학식', 55)) { fx.heal(x.p); fx.say(`아침저녁으로 그의 말을 받아 적고 약을 달였다. 고약을 바꾸어 붙이자 상처가 눈에 띄게 아물었다. 그는 예정보다 일찍 일어났다.`, 'ok'); }
        else fx.say(`그는 누운 채로 일을 하나하나 일러 주었다. 내가 한 일은 그의 손발이 된 것뿐이었지만, 그는 그것을 기억했다.`, 'muted');
      } },
  ],
});

E.push({
  id: 'house.person.hurt.grudge', on: 'person', k: ['다침', '폐인'], who: 'member', age: [15, 60],
  when: x => { if (!base(x)) return false; const h = F(x).hurt; return !!(h && h.by && h.F && h.F !== x.myF.n && facByName(x, h.F)); },
  ask: '전할 말',
  text: x => { const h = F(x).hurt; return `누운 ${x.J(x.short(x.p), '이가')} 나를 가까이 불렀다. "${h.F}의 ${h.by}. ${h.ago} 그놈에게 진 빚을 갚으러 간다고 전해라." 그는 이를 갈았지만 이불 아래 다리는 아직 움직이지 않았다.`; },
  opts: [
    { t: '들은 말을 한 자도 빼지 않고 전하러 간다', hint: '저쪽이 전령을 곱게 보내지 않을 수 있다',
      go: function* (x, fx) {
        const h = F(x).hurt, of = facByName(x, h.F);
        fx.rep(of.id, -5); fx.tie(x.p, '은', '원수에게 말을 전해 주었다');
        if (fx.check('풍모', 55)) { fx.fame(10); fx.say(`${h.F} 사람들 앞에서 그 말을 한 자도 빼지 않고 전했다. 웃음소리가 났지만 아무도 내게 손대지 않았다. "기다리겠다고 전해라."`, 'act'); }
        else {
          fx.say(`말이 끝나기도 전에 ${h.F} 사내들이 둘러섰다. "전령이면 혀만 돌려보내도 되겠지."`, 'ng');
          const r = yield* fx.fight(fx.npc(`${h.F}의 무사`, [0, 1], of.id), '전령의 길');
          if (!x.P.alive) return;
          if (fx.win(r)) { fx.fame(15); fx.say('둘을 눕히고 걸어 나왔다. 그 일은 그쪽 안에서도 한동안 말이 되었다.', 'ok'); }
          else { fx.hurt(1, '원수 집 앞에서 맞았다'); fx.say('흙바닥에서 일어나 기어 돌아왔다. 누운 사람이 하나 더 늘었다.', 'ng'); }
        }
      } },
    { t: '말을 누그러뜨려 전한다', hint: '말솜씨가 필요하다',
      go: function* (x, fx) {
        const h = F(x).hurt, of = facByName(x, h.F), a = x.myF ? WG().liveArcs(x.w, x.myF.id).find(q => q.a === of.id || q.b === of.id) : null;
        if (fx.check('풍모', 50) || fx.check('지략', 55)) { if (a) fx.nudge(-1, a); fx.mem('house.softWord'); fx.say(`"몸이 나으면 다시 겨루고 싶다 하더이다." 그 말을 들은 ${h.by}의 얼굴이 조금 풀렸다. 칼 대신 비무첩이 오갈 길이 열렸다.`, 'ok'); }
        else { fx.tie(x.p, '원', '말을 바꾸어 전했다'); fx.say(`저쪽이 웃으며 답장을 써 주었다. 그것을 읽은 ${x.J(x.short(x.p), '이가')} 내가 무슨 말을 했는지 단번에 알아차렸다. "누가 너더러 화해를 청하랬느냐."`, 'ng'); }
      } },
    { t: '전하지 않고 몸부터 추스르시라 한다', hint: '',
      go: function* (x, fx) {
        if (proud(x.p)) { fx.tie(x.p, '원', '말을 전해 주지 않았다'); fx.say(`그는 얼굴을 벽 쪽으로 돌렸다. "다른 놈을 보내마." 그 말을 들고 간 사람은 끝내 돌아오지 않았다.`, 'ng'); }
        else { fx.tie(x.p, '은', '분을 삭이게 해 주었다'); fx.say(`그는 한참 천장을 보다가 웃었다. "그래, 다리도 못 쓰면서 무슨 빚이냐." 그날 처음으로 그가 밥을 다 먹었다.`, 'muted'); }
      } },
  ],
});

// ========== 독에 상한 몸 ==========
E.push({
  id: 'house.person.poison.nurse', on: 'person', k: ['중독', '다침'], who: 'member', age: [14, 70],
  when: x => base(x) && (x.p.body === '중독' || x.p.seat !== '수장'),
  ask: '약 곁에서',
  text: x => x.p.body === '중독' ? `${x.J(x.short(x.p), '이가')} 독에 상해 누웠다. 밤마다 탕약을 데우는 일이 내게 돌아왔다. 사흘째 밤, 약사발 바닥에 처음 보는 빛깔의 앙금이 가라앉아 있었다.` : `${x.J(x.short(x.p), '은는')} 상처가 아물 만하면 다시 덧났다. 고약을 갈아 붙이는 일이 내게 돌아왔다. 어느 밤 고약 단지 밑바닥에서 처음 보는 빛깔의 가루가 묻어났다.`,
  opts: [
    { t: '약재를 하나하나 다시 살핀다', hint: '약을 아는 눈이 있어야 무엇인지 안다',
      go: function* (x, fx) {
        fx.tie(x.p, '은', '약을 다시 살펴 주었다');
        if (fx.check('학식', 55) || fx.check('지략', 62)) { fx.mem('house.poisonInside'); fx.later('house.later.poisonCulprit', 1, { p: x.p }); fx.say(`${x.p.body === '중독' ? '앙금은' : '가루는'} 약방 장부에 없는 약재였다. ${x.p.body === '중독' ? '독을 늦추는 척하며 조금씩 더하는' : '상처가 아물지 못하게 살을 삭이는'} 것이었다. 그 약재 창고 열쇠는 ${x.myF.n} 안에서도 몇 사람만 쥐고 있다.`, 'act'); }
        else fx.say(`그것이 무엇인지 끝내 알 수 없었다. 그릇을 씻고 약을 새로 지었다. 그날 밤 그의 숨소리가 조금 거칠었다.`, 'muted');
      } },
    { t: x => `${x.p.body === '중독' ? '약사발' : '고약 단지'}째 들고 ${HW(x)[0]}께 간다`, hint: '안이 술렁인다',
      go: function* (x, fx) {
        fx.rep(x.myF.id, 3); fx.merit(10); fx.later('house.later.poisonCulprit', 1, { p: x.p, told: true });
        fx.say(`${x.J(headName(x), '이가')} ${x.p.body === '중독' ? '사발' : '단지'} 밑바닥을 들여다보고 의원을 불렀다. 그날로 약방 사람들이 하나씩 불려 갔다. 누구 손에서 나왔는지는 아무도 말하지 않았다.`, 'act');
      } },
    { t: '아무 말 없이 약을 새로 짓는다', hint: '',
      go: function* (x, fx) {
        fx.tie(x.p, '은', '밤마다 약을 새로 지었다');
        if (fx.check('정신력', 50) && x.R() < 0.5) { fx.heal(x.p); fx.say(`약재를 내 손으로 사다 내 손으로 지었다. 한 달이 지나자 그가 혼자 일어나 앉았다. 그 빛깔은 그 뒤로 다시 보이지 않았다.`, 'ok'); }
        else fx.say(`내 손으로 지었지만 다른 사람이 손대는 날도 있었다. 그는 좀처럼 일어나지 못했다.`, 'muted');
      } },
  ],
});

E.push({
  id: 'house.person.poison.cure', on: 'person', k: ['중독'], who: 'member', age: [16, 60], realm: [1],
  when: x => base(x) && !!herbF(x),
  ask: '벼랑의 약초',
  text: x => { const of = herbF(x), war = !!otherF(x, outArc(x)); return `의원이 고개를 저었다. "${x.short(x.p)}의 독을 풀 약초는 ${x.pn(of.home)} 벼랑에만 납니다." ${war ? `그곳은 지금 ${x.J(x.myF.n, '과와')} 다투는 ${of.n}의 땅이었다. 사람을 내어 줄 여유는 없다고 했다.` : `그곳은 ${of.n}의 땅이었다. 남의 땅에서 약초를 캐는 것은 도둑질이었다.`}`; },
  opts: [
    { t: '몰래 들어가 캐 온다', hint: '들키면 칼부림이 난다',
      go: function* (x, fx) {
        const of = herbF(x);
        if (fx.check('순발', 55)) { fx.heal(x.p); fx.tie(x.p, '은', '남의 땅 벼랑에서 약초를 캐 왔다'); fx.fame(10); fx.say(`밤에 벼랑을 타고 내려가 약초를 뿌리째 뽑았다. 돌아오는 길에 개 짖는 소리가 났지만 아무도 쫓아오지 않았다. 사흘 뒤 그의 입술에 핏기가 돌았다.`, 'ok'); return; }
        fx.say(`벼랑 위에서 ${of.n}의 순찰과 마주쳤다.`, 'ng');
        const r = yield* fx.fight(fx.npc(`${of.n}의 순찰`, [0, 1], of.id), '벼랑의 약초');
        if (!x.P.alive) return;
        fx.rep(of.id, -6); if (outArc(x)) fx.nudge(1, outArc(x));
        if (fx.win(r)) { fx.heal(x.p); fx.tie(x.p, '은', '피를 보며 약초를 가져왔다'); fx.say('피 묻은 약초를 품에 안고 돌아왔다. 그는 살았지만, 두 집 사이는 한층 험해졌다.', 'act'); }
        else { fx.hurt(1, '약초를 캐러 갔다가 다쳤다'); fx.say('빈손으로 기어 돌아왔다. 누운 사람이 하나 더 늘었다.', 'ng'); }
      } },
    { t: '저쪽에 값을 치르고 청한다', hint: '돈이 들고 고개를 숙여야 한다', if: x => (x.P.wealth || 0) >= 3,
      go: function* (x, fx) {
        const of = herbF(x);
        fx.money(-3); fx.heal(x.p); fx.tie(x.p, '은', '제 돈으로 약초를 사 왔다'); fx.rep(of.id, 3);
        fx.say(`${of.n}의 문지기에게 은자를 내밀고 머리를 숙였다. 그쪽 사람이 웃으며 약초 한 줌을 던져 주었다. ${outArc(x) ? '"다투는 건 어른들 일이지."' : '"값을 치르니 손님이지."'} 흙에 떨어진 것까지 주워 품에 넣었다. 그는 살았고, 약초 값은 묻지 않았다.`, 'muted');
      } },
    { t: '의원과 다른 처방을 찾는다', hint: '약을 아는 머리가 필요하다',
      go: function* (x, fx) {
        if (fx.check('학식', 60)) { fx.heal(x.p); fx.tie(x.p, '은', '다른 처방을 찾아 주었다'); fx.say(`옛 의서를 밤새 뒤져 독을 밀어내는 다른 길을 찾았다. 의원이 처방을 보고 무릎을 쳤다. 더디지만 그는 일어났다.`, 'ok'); }
        else if (x.R() < 0.3) { fx.harm(x.p, '죽음'); fx.say(`처방은 독을 늦추었을 뿐이었다. 그의 손끝이 날마다 조금씩 검어지더니, 한 달을 넘기지 못했다. 마지막 날 그는 내가 달인 약사발을 끝까지 비웠다.`, 'ng'); }
        else fx.say(`처방은 독을 늦추었을 뿐이었다. 그의 손끝이 날마다 조금씩 검어졌다. 그래도 아직 숨은 붙어 있었다.`, 'ng');
      } },
  ],
});

// ========== 무너진 몸 ==========
E.push({
  id: 'house.person.cripple.bitter', on: 'person', k: ['폐인'], who: 'member', age: [14, 70],
  when: x => base(x),
  ask: '무너진 사람',
  text: x => `단전이 무너진 ${x.J(x.short(x.p), '은는')} 뒤채에서 나오지 않았다. 밥상을 들고 간 아랫사람에게 찻잔을 던진다는 말이 돌았다. 오늘은 그 상을 들고 갈 차례가 나였다.`,
  opts: [
    { t: '날아오는 잔을 받아 내고 상을 놓는다', hint: '몸이 빨라야 한다',
      go: function* (x, fx) {
        if (!fx.check('순발', 50)) { fx.hurt(1, '날아온 찻잔에 이마가 찢어졌다'); fx.say(`찻잔이 이마를 스쳤다. 피를 닦고 상을 내려놓았다. 그는 돌아누운 채 아무 말도 하지 않았다.`, 'muted'); return; }
        if (proud(x.p)) { fx.say(`잔을 받아 상 위에 내려놓았다. 그가 코웃음을 쳤다. "그 손이 언제까지 빠를지 두고 보마."`, 'muted'); return; }
        fx.tie(x.p, '은', '무너진 날에도 상을 들고 왔다'); fx.mem('house.crippleFriend'); fx.merit(5);
        fx.say(`잔을 받아 상 위에 내려놓았다. 그가 한참 나를 보다가 상 앞에 앉았다. "내가 쓰던 검결이 아직 머리에 있다. 몸은 못 써도 입은 쓸 수 있지. 내일부터 붓을 가져와라."`, 'ok');
      } },
    { t: '그의 옛 검결을 묻는다', hint: '상처를 건드리는 일이다',
      go: function* (x, fx) {
        if (x.p.nat === '인선' || x.p.nat === '중용' || fx.check('풍모', 60)) { fx.tie(x.p, '빚', '그가 무너진 몸으로 검결을 일러 주었다'); fx.merit(10); fx.say(`그는 한참 말이 없다가, 손가락으로 상 위에 선을 그었다. "여기서 손목을 꺾는다. 나는 이걸 알아내는 데 반평생을 썼다." 그 밤 나는 등잔을 세 번 갈았다.`, 'ok'); }
        else { fx.tie(x.p, '원', '무너진 사람에게 검결을 물었다'); fx.say(`"나가라." 그의 목소리가 갈라졌다. 문을 닫고 나오자 안에서 무언가 깨지는 소리가 났다.`, 'ng'); }
      } },
    { t: '상만 놓고 나온다', hint: '',
      go: function* (x, fx) { fx.say(`상을 내려놓고 고개를 숙인 뒤 나왔다. 등 뒤에서 젓가락 소리가 들렸다. 나중에 보니 빈 그릇이 문밖에 나와 있었다.`, 'muted'); } },
  ],
});

E.push({
  id: 'house.person.cripple.plot', on: 'person', k: ['폐인'], who: 'member', age: [16, 60],
  when: x => base(x) && proud(x.p) && heirs(x).some(h => h !== x.p && h.body === '멀쩡'),
  ask: '꿰매 둔 서찰',
  text: x => { const h = heirs(x).find(q => q !== x.p && q.body === '멀쩡'); return `${x.J(x.short(x.p), '이가')} 소매에서 실로 꿰매 봉한 서찰을 꺼냈다. "바깥에 내 사람이 있다. ${x.place} 어귀 객잔에 맡기기만 하면 된다." 그가 무너진 뒤로 ${x.myF.n} 안에서 가장 크게 웃는 사람은 ${x.J(x.short(h), '이었')}다.`; },
  opts: [
    { t: '말없이 서찰을 맡긴다', hint: '무엇이 적혔는지 모른 채 손을 보탠다',
      go: function* (x, fx) {
        const h = heirs(x).find(q => q !== x.p && q.body === '멀쩡');
        fx.tie(x.p, '은', '꿰맨 서찰을 바깥에 전해 주었다'); fx.mem('house.plotCarried');
        if (x.R() < 0.5) { fx.harm(h, '중독'); fx.say(`객잔 주인은 서찰을 받고 아무것도 묻지 않았다. 한 달 뒤 ${x.J(x.short(h), '이가')} 바깥 길에서 독 묻은 암기를 맞고 업혀 왔다. 뒤채에서 그 소식을 들은 사람이 처음으로 웃었다고 했다.`, 'act'); }
        else fx.say(`객잔 주인은 서찰을 받고 아무것도 묻지 않았다. 그 뒤로 한동안 아무 일도 없었다. 나는 밤마다 문고리에 젓가락을 꽂아 두고 잤다.`, 'muted');
      } },
    { t: x => `서찰을 ${x.short(heirs(x).find(q => q !== x.p && q.body === '멀쩡'))}에게 가져간다`, hint: '뒤채 사람의 마지막 끈을 끊는다',
      go: function* (x, fx) {
        const h = heirs(x).find(q => q !== x.p && q.body === '멀쩡');
        fx.tie(h, '은', '꿰맨 서찰을 가져다주었다'); fx.tie(x.p, '원', '서찰을 넘겼다'); fx.rep(x.myF.id, 4); fx.merit(10);
        if ((h.nat === '유아' || h.nat === '반골') && !x.p.fixed && !monk(x)) { fx.harm(x.p, '죽음'); fx.say(`${x.J(x.short(h), '은는')} 서찰을 읽고 아무 말 없이 불에 넣었다. 그 겨울 뒤채의 불이 꺼졌다. 앓다 갔다고들 했다.`, 'ng'); }
        else fx.say(`${x.J(x.short(h), '은는')} 서찰을 읽고 오래 앉아 있었다. "그도 한때는 나와 같은 상에서 밥을 먹었다." 뒤채 문에 자물쇠가 하나 더 달렸을 뿐이었다.`, 'act');
      } },
    { t: '불에 태우고 잃어버렸다 한다', hint: '거짓말이 통해야 한다',
      go: function* (x, fx) {
        if (fx.check('지략', 55)) { fx.mem('house.plotBurned'); fx.say(`"객잔 앞에서 소매치기를 당했습니다." 그는 한참 나를 보다가 고개를 돌렸다. "그것도 하늘 뜻이겠지." 그의 목소리에는 힘이 없었다.`, 'muted'); }
        else { fx.tie(x.p, '원', '서찰을 태우고 거짓말을 했다'); fx.say(`"그 객잔에서 서찰이 안 왔다고 기별이 왔다. 소매치기가 서찰을 훔쳐서 뭘 하겠느냐." 무너진 몸에서 나오는 눈빛이 아니었다.`, 'ng'); }
      } },
  ],
});

// ========== 지난 일: 물러섰던 사람, 늦게 벽을 넘은 사람 ==========
E.push({
  id: 'house.person.yield.mocked', on: 'person', who: 'member', age: [14, 60],
  when: x => base(x) && x.p.body === '멀쩡' && x.p.seat !== '수장' && !!shame(x),
  ask: '뒷말',
  text: x => { const y = shame(x); return `연무장 뒤에서 아랫사람들이 ${x.J(x.short(x.p), '을를')} 두고 수군거렸다. "${y.ago} ${y.line} 분이시잖아." 웃음소리가 담 너머 그의 거처까지 넘어갔다.`; },
  opts: [
    { t: '수군대는 자들을 꾸짖는다', hint: '내 말에 무게가 있어야 듣는다',
      go: function* (x, fx) {
        if (rank(x) >= 2 || fx.check('풍모', 55)) { fx.tie(x.p, '은', '뒷말을 막아 주었다'); fx.rep(x.myF.id, 2); fx.say(`"그날 그 자리에 있었던 사람이 너희 가운데 누가 있느냐." 웃음이 그쳤다. 저녁에 그가 지나가며 내 등을 가볍게 쳤다.`, 'ok'); }
        else fx.say(`"누가 누구를 꾸짖어." 웃음소리가 더 커졌다. 담 너머에서 창문 닫히는 소리가 났다.`, 'ng');
      } },
    { t: '그를 찾아가 그날 일을 묻는다', hint: '그의 성정에 달렸다',
      go: function* (x, fx) {
        const y = shame(x);
        if (!proud(x.p)) { fx.tie(x.p, '은', `${y.why} 까닭을 들어 주었다`); fx.mem('house.yieldTold'); fx.say(y.why === '물러선' ? `"${y.to} 쪽은 우리보다 머릿수가 많았다. 칼을 뽑았으면 데려간 아랫사람들 가운데 절반은 거기 묻혔을 거다." 그는 찻잔을 비웠다. "물러서는 것도 칼이다. 너도 언젠가 그걸 쓸 날이 온다."` : `"졌다. 그놈 칼이 나보다 반 걸음 빨랐다." 그는 옷섶을 열어 흉터를 보여 주었다. "지고 살아 돌아온 사람만 다음 판을 안다. 웃는 놈들은 아직 져 본 적이 없는 거다."`, 'ok'); }
        else { fx.tie(x.p, '원', '지난 일을 캐물었다'); fx.say(`"너도 비웃으러 왔느냐." 그가 문을 닫았다. 그 뒤로 그가 맡은 일에서 내 이름은 빠졌다.`, 'ng'); }
      } },
    { t: '같이 웃으며 맞장구친다', hint: '',
      go: function* (x, fx) {
        if (x.p.nat === '유아' || x.R() < 0.5) { fx.tie(x.p, '원', '뒷말에 끼어 웃었다'); fx.say(`웃음이 채 끝나기 전에 담 위로 그의 얼굴이 보였다. 그는 나 한 사람만 오래 보고 갔다.`, 'ng'); }
        else fx.say(`한바탕 웃고 흩어졌다. 그날 밤 잠이 잘 오지 않았다.`, 'muted');
      } },
  ],
});

E.push({
  id: 'house.person.wall.late', on: 'person', who: 'member', age: [14, 45],
  when: x => base(x) && x.p.seat === '장로' && x.p.body === '멀쩡' && F(x).walls >= 1 && x.P.realm < x.p.realm,
  ask: '늦게 넘은 벽',
  text: x => `${x.J(x.short(x.p), '은는')} 다들 끝났다고 할 나이에 벽을 넘은 사람이었다. 연무장 구석에서 혼자 막혀 있는 나를 한참 지켜보던 그가 다가왔다. "숨이 너무 급하다. 나도 그 숨으로 여러 해를 버렸다."`,
  opts: [
    { t: '그 자리에서 가르침을 청한다', hint: '알아듣는 머리가 따라 줘야 한다',
      go: function* (x, fx) {
        fx.tie(x.p, '빚', '그가 벽 앞에서 숨 고르는 법을 일러 주었다');
        if (fx.check('이해', 55)) { fx.merit(10); fx.mem('house.wallLesson'); fx.say(`그는 내 등에 손을 얹고 숨을 반 박자 늦추게 했다. 막혀 있던 곳이 처음으로 다르게 느껴졌다. "그거다. 서두르지 않는 것도 공부다."`, 'ok'); }
        else fx.say(`그는 같은 말을 세 번 하고 혀를 찼다. "지금은 몰라도 된다. 막히면 그때 오너라."`, 'muted');
      } },
    { t: '벽을 넘던 날의 일을 묻는다', hint: '그의 성정에 달렸다',
      go: function* (x, fx) {
        if (!proud(x.p)) { fx.tie(x.p, '빚', '그가 벽을 넘던 날을 들려주었다'); fx.mem('house.wallStory'); fx.say(`"다 내려놓은 날이었다. 자리도, 이름도. 그날 아침 우물가에서 물을 긷다가 넘었다." 그는 웃었다. "그러니 너는 아직 멀었다. 내려놓을 게 너무 많으니까."`, 'ok'); }
        else fx.say(`"그건 내 밑천이다. 공짜로 줄 수는 없지." 그는 웃으며 돌아섰다. 다음에 ${cloister(x) ? '좋은 차 한 봉' : '술 한 병'}을 들고 오라는 뜻 같았다.`, 'muted');
      } },
    { t: '제 길은 제가 찾겠다고 한다', hint: '',
      go: function* (x, fx) {
        if (x.p.nat === '유아') { fx.tie(x.p, '원', '가르침을 물리쳤다'); fx.say(`"그래, 너도 여러 해를 버려 봐라." 그는 침을 뱉고 돌아섰다.`, 'ng'); }
        else fx.say(`그는 고개를 끄덕였다. "그 말을 한 사람치고 빨리 넘은 사람을 못 봤다. 그래도 그 고집은 쓸 만하다."`, 'muted');
      } },
  ],
});

// ========== 안의 정치: 회의, 아랫사람, 수장의 물음, 자리 ==========
E.push({
  id: 'house.person.council.split', on: 'person', who: 'member', age: [16, 80],
  when: x => base(x) && x.p.seat === '장로' && x.p.body === '멀쩡' && (rank(x) >= 2 || x.P.realm >= 3) && !!otherF(x, outArc(x)),
  ask: '갈라진 회의', act: 'w_council',
  arg: x => { const fx = x.fx, a = outArc(x), op = others(x, '장로').find(q => hard(q) !== hard(x.p)), h = headOf(x); return { seat: true, war: hard(x.p), label: { foe: otherF(x, a).n, head: HW(x)[0], say: hard(x.p) ? `지금 물러서면 다음에는 ${gate(x)} 앞까지 밀린다며 사람을 내자고 했다.` : '싸움이 길어지면 아이들만 죽는다며 사자를 보내자고 했다.' }, go: {
    // 사자 길에 나를 붙이는지(풍모·이름) 먼저 가린다. 글이 이 답을 따른다
    add0: c => (c.a.won = fx.check('풍모', 60) && (x.P.fame || 0) >= 150),
    add: function* (c) { fx.tie(x.p, '은', '회의에서 편을 들어 주었다'); if (op) fx.tie(op, '원', '회의에서 반대편에 섰다'); if (hard(x.p)) { fx.nudge(1, a); fx.help(0.1, x.myF.id, a); } else if (c.a.won) { fx.calm(a); fx.fame(20); } else fx.nudge(-1, a); },
    against: function* () { fx.tie(x.p, '원', '회의에서 반대편에 섰다'); fx.nudge(hard(x.p) ? -1 : 1, a); },
    mute: function* () { fx.rep(x.myF.id, 2); fx.nudge(h && hard(h) ? 1 : -1, a); if (proud(x.p)) fx.tie(x.p, '원', '회의에서 입을 다물었다'); },
  } }; },
});

E.push({
  id: 'house.person.junior.mistake', on: 'person', who: 'member', age: [17, 60],
  when: x => base(x) && x.p.seat !== '수장' && x.p.body === '멀쩡' && (rank(x) >= 1 || x.P.age >= 22),
  ask: '아랫사람의 실수',
  text: x => `장작더미 뒤에서 훌쩍이는 소리가 났다. 돌아가 보니 ${x.J(kid(x), '이가')} 빈 돈 꾸러미를 뒤집어 털고 있었다. ${x.J(x.short(x.p), '이가')} 약재를 사 오라고 맡긴 돈이었다. 장터 노름판을 구경만 하려고 했다고 한다. 아이가 내 소매를 잡았다. "${x.short(x.p)}께서 아시면 저는 쫓겨납니다."`,
  opts: [
    { t: '내 돈으로 메워 준다', hint: '아이는 무사하다. 버릇은 남는다', if: x => (x.P.wealth || 0) >= 2,
      go: function* (x, fx) { fx.money(-2); fx.mem('house.coveredJunior'); fx.later('house.later.juniorDebt', 3, { p: x.p, ok: x.R() < 0.6 }); fx.say(`주머니를 털어 꾸러미를 채워 주었다. 아이는 돈을 세 번 세고 끈을 꼭 묶더니 도로 풀어 한 닢을 내게 내밀었다. "한 닢 많습니다." 넣어 두라고 했다. 그날 밤 내 방 앞에 장작이 한 아름 쌓여 있었다.`, 'muted'); } },
    { t: '아이를 데리고 가서 함께 고한다', hint: '그의 성정에 달렸다',
      go: function* (x, fx) {
        if (x.p.nat === '인선' || x.p.nat === '중용') { fx.tie(x.p, '은', '아랫사람의 잘못을 데리고 와서 고했다'); fx.rep(x.myF.id, 3); fx.say(`${x.J(x.short(x.p), '은는')} 한숨을 쉬었다. "숨기지 않고 왔으니 됐다. 값은 너희 둘이 한 철 동안 잡일로 갚아라." 아이가 내 뒤에서 소리 죽여 울었다.`, 'ok'); }
        else if (x.p.nat === '강직') { fx.say(`${x.J(x.short(x.p), '은는')} 끝까지 듣고 회초리를 들었다. 아이는 종아리가 터지도록 맞았고 나는 그 곁에 꿇어앉아 있었다. "데려온 것은 잘했다. 맞는 것은 저 아이 몫이다."`, 'act'); }
        else { fx.merit(-5); fx.hurt(1, '아랫사람 일로 함께 벌을 받았다'); fx.tie(x.p, '원', '아랫사람 일을 감싸려 했다'); fx.say(`"감싸러 왔느냐, 고하러 왔느냐." 그는 아이와 나를 나란히 마당에 꿇렸다. 밤이슬이 다 내리도록 일어나라는 말이 없었다.`, 'ng'); }
      } },
    { t: '노름판을 찾아가 돈을 빼앗아 온다', hint: '노름판 주인이 순순히 내줄 리 없다',
      go: function* (x, fx) {
        const r = yield* fx.fight(fx.npc('노름판 왈패', [0, 1]), '털린 꾸러미');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(10); fx.mem('house.coveredJunior'); fx.later('house.later.juniorDebt', 3, { p: x.p, ok: x.R() < 0.7 }); fx.say(`판을 엎고 꾸러미를 되찾았다. 왈패들이 판돈을 주워 담는 사이 아이 손을 잡고 나왔다. "다시는 그 문턱을 넘지 마라."`, 'ok'); }
        else { fx.hurt(1, '노름판에서 맞았다'); fx.say(`왈패 셋이 한꺼번에 덤볐다. 꾸러미는커녕 내 주머니까지 털렸다. 아이가 나를 부축해 산길을 올랐다.`, 'ng'); }
      } },
    { t: '있는 그대로 아뢴다', hint: '',
      go: function* (x, fx) { fx.merit(10); fx.tie(x.p, '은', '숨기지 않고 보고했다'); fx.say(`${x.J(x.short(x.p), '은는')} 고개를 끄덕이고 아이를 불렀다. 이튿날 아이가 보따리를 메고 ${x.J(gate(x), '을를')} 나갔다. 돌아보는 눈이 나를 찾았다.`, 'muted'); } },
  ],
});

// 창고의 낙인 은자(원장 L-I070): 「장로의 심부름」에서 약방에 건넨 은자에는 창고 낙인이 있었다. 몇 해 뒤 수장이 그 은자를 쥐고 후계 일과 함께 묻는다.
// 그 장로는 지금 한 후계를 민다. 내 입에서 나오는 말 하나가 장로와 후계와 내 자리를 함께 움직인다
const silverElder = x => { const id = x.memY('core.errandSilver'); const p = id && typeof id === 'string' ? WG().person(x.w, id) : null; return alive(p) && x.myF && p.fid === x.myF.id && p.seat === '장로' ? p : null; };
E.push({
  id: 'house.person.head.silver', on: 'person', who: 'member', age: [18, 80],
  when: x => base(x) && x.p.seat === '수장' && heirs(x).length >= 1 && !x.has('house.silverAsked') && !!silverElder(x),
  ask: x => `${HW(x)[0]}의 은자`,
  text: x => { const el = silverElder(x), h = heirs(x)[0]; x.sEl = el; x.sH = h;
    return `${x.J(x.short(x.p), '이가')} 나를 불러 상 위에 은자 한 닢을 놓았다. 창고의 낙인이 찍혀 있었다. "산 아래 약방에서 나온 것이다. 이런 것이 몇 해 동안 여러 닢 나갔다."\n${x.short(x.p)}의 목소리는 낮았다. "${x.J(x.short(el), '이가')} 요즘 ${x.short(h)}의 처소에 자주 드나든다. 다음 자리를 정할 때가 되었는데, 누가 창고에 손을 댄 사람과 손을 잡았는지는 알아야겠다. 그 약방에 다녀온 아이가 있다고 들었다."`; },
  opts: [
    { t: '심부름을 한 것이 나라고 말하고, 시킨 사람을 댄다', hint: '장로와 그가 민 후계가 함께 흔들린다',
      go: function* (x, fx) { const el = x.sEl || silverElder(x), h = x.sH || heirs(x)[0];
        fx.mem('house.silverAsked'); fx.merit(15); fx.tie(x.p, '은', '창고 은자의 일을 숨기지 않았다'); fx.tie(el, '원', '창고 은자의 심부름을 수장 앞에서 댔다'); if (proud(h)) fx.tie(h, '원', '그를 민 장로를 수장 앞에서 댔다');
        const a = WG().liveArcs(x.w, x.myF.id).find(q => q.k === '후계'); if (a) { if (a.pa === h.id) a.backA = (a.backA || 0) - 0.15; else if (a.pb === h.id) a.backB = (a.backB || 0) - 0.15; }
        fx.say(`"제가 다녀왔습니다. ${x.short(el)}께서 시키셨습니다." ${x.J(x.short(x.p), '은는')} 은자를 거두었다. 한 달 뒤 ${x.J(x.short(el), '이가')} 창고 열쇠를 내놓았다. 그 뒤로 ${x.short(h)}의 처소 앞이 한산해졌다.`, 'act'); } },
    { t: '내가 혼자 한 일이라고 한다', hint: '장로를 감싸고 벌을 받는다',
      go: function* (x, fx) { const el = x.sEl || silverElder(x);
        fx.mem('house.silverAsked'); fx.merit(-15); fx.hurt(1, '창고 은자의 일로 벌을 받았다'); fx.tie(el, '빚', '창고 은자의 일을 혼자 짊어졌다');
        fx.say(`"약방 일은 제가 혼자 꾸민 것입니다. 시킨 분은 없습니다." ${x.J(x.short(x.p), '은는')} 한참 나를 보았다. 믿지 않는 눈이었다. 그래도 벌은 내게 떨어졌다. 그날 밤 ${x.J(x.short(el), '이가')} 사람을 시켜 상처약을 보내왔다. 쪽지는 없었다.`, 'ng'); } },
    { t: '"약방에는 다녀왔지만 봉투 속은 보지 못했습니다."', hint: '말을 아낀다',
      go: function* (x, fx) { const el = x.sEl || silverElder(x);
        fx.mem('house.silverAsked');
        if (fx.check('언변', 55) || fx.check('수읽기', 60)) { fx.say(`${x.J(x.short(x.p), '은는')} 더 묻지 않았다. "그래. 보지 못한 것은 보지 못한 것이지." 그 뒤로 ${x.short(x.p)}의 상에는 은자가 다시 오르지 않았다. ${x.J(x.short(el), '이가')} 나를 보는 눈이 조금 달라졌다.`, 'muted'); }
        else { fx.merit(-5); fx.tie(x.p, '원', '창고 은자의 일을 얼버무렸다'); fx.say(`${x.J(x.short(x.p), '은는')} 은자를 손끝으로 튕겼다. "봉투 속을 안 본 아이가 약방 주인 말은 다 들었더구나." 그날 이후 내 앞으로 오던 일이 줄었다.`, 'ng'); } } },
  ],
});

E.push({
  id: 'house.person.head.askHeirs', on: 'person', who: 'member', age: [18, 80],
  when: x => base(x) && x.p.seat === '수장' && heirs(x).length >= 2 && (rank(x) >= 2 || x.P.realm >= 3 || x.tieTo(x.p.id, '은') || x.tieTo(x.p.id, '빚')), // 나이만 찼다고 하급 무사에게 후계를 묻지 않는다. 자리가 있거나 강하거나 수장과 은원이 있을 때만(원장 L-I136)
  ask: x => `${HW(x)[0]}의 물음`,
  text: x => { const [a, b] = heirs(x); return `${x.J(x.short(x.p), '이가')} 차를 따르다 불쑥 물었다. "${x.J(x.short(a), '과와')} ${x.short(b)}. 네 눈에는 누가 더 낫더냐." 닫힌 문 밖에 누가 서 있는지는 알 수 없었다.`; },
  opts: [0, 1].map(i => ({
    t: x => `${x.J(x.short(heirs(x)[i]), '을를')} 꼽는다`, hint: '꼽은 사람에게 힘이 실리고, 말이 새면 다른 쪽이 안다',
    go: function* (x, fx) {
      const hs = heirs(x), me = hs[i], ot = hs[1 - i];
      fx.tie(me, '은', `${HW(x)[0]} 앞에서 그를 꼽았다`); fx.mem('house.heirOf', me.id);
      const a = WG().liveArcs(x.w, x.myF.id).find(q => q.k === '후계');
      fx.later('house.later.heirSeat', 3, { p: me, foe: ot, arc: a ? a.id : null, named: true });
      if (a) { if (a.pa === me.id) a.backA = (a.backA || 0) + 0.1; else if (a.pb === me.id) a.backB = (a.backB || 0) + 0.1; }
      if (proud(ot) && x.R() < 0.6) { fx.tie(ot, '원', `${HW(x)[0]} 앞에서 다른 후계를 꼽았다`); fx.say(`${x.J(x.short(x.p), '은는')} 고개만 끄덕였다. 사흘 뒤 ${x.J(x.short(ot), '이가')} 복도에서 나를 막아섰다. "차 맛은 좋더냐."`, 'ng'); }
      else fx.say(`${x.J(x.short(x.p), '은는')} 고개만 끄덕였다. "${x.p.nat === '강직' ? '칼은 곧은데 마음이 어떤지 보자' : '사람들이 따르긴 하더구나'}." 그 물음이 나 한 사람에게만 간 것은 아니었을 것이다.`, 'act');
    } })).concat([
    { t: '두 분 다 아직 멀었다고 답한다', hint: '말솜씨가 없으면 무례가 된다',
      go: function* (x, fx) {
        if (fx.check('풍모', 55) || x.p.nat === '강직') { fx.tie(x.p, '은', `${HW(x)[0]} 앞에서 바른말을 했다`); fx.merit(10); fx.say(`그가 처음으로 소리 내어 웃었다. "그래, 나도 그렇게 본다. 그래서 아직 내가 이 자리에 있는 거다." 찻잔이 하나 더 채워졌다.`, 'ok'); }
        else { fx.rep(x.myF.id, -4); fx.say(`그의 얼굴이 굳었다. "아랫사람이 후계를 저울질하느냐." 그날로 나는 바깥 일로 돌려졌다.`, 'ng'); }
      } },
    { t: '제가 가릴 일이 아니라며 물러난다', hint: '',
      go: function* (x, fx) { fx.say(`그는 찻잔을 내려놓았다. "그래, 그게 네 자리다." 그 말이 칭찬인지 아닌지는 나도 몰랐다.`, 'muted'); } },
  ]),
});

E.push({
  id: 'house.person.elder.post', on: 'person', who: 'member', age: [16, 50],
  when: x => base(x) && x.p.seat === '장로' && (x.p.nat === '유아' || x.p.nat === '중용' || x.p.nat === '반골') && rank(x) >= 1 && (x.P.merit || 0) >= 15,
  ask: '돌아간 자리', act: 'w_post',
  arg: x => { const fx = x.fx; return { seat: true, merit: (x.P.merit || 0) >= 60, label: { head: HW(x)[0], gate: gate(x) }, go: {
    yield: function* () { fx.tie(x.p, '은', '자리를 다투지 않았다'); fx.merit(5); if (x.p.nat === '중용') fx.money(2); },
    why: function* () { if (x.p.nat === '중용') { fx.tie(x.p, '은', '자리 뒤의 사정을 듣고 물러섰다'); fx.merit(5); } else fx.mem('house.elderBloc', x.p.id); },
    claim: function* (c, P, ok) { fx.tie(x.p, '원', `자리 일을 ${HW(x)[0]}께 따져 올렸다`); if (ok) { fx.merit(15); fx.rep(x.myF.id, 3); } else fx.rep(x.myF.id, -5); },
    dirt: function* (c, P, ok) { fx.tie(x.p, '원', '제자의 흠을 캐어 자리를 빼앗으려 했다'); if (ok) fx.merit(10); else fx.rep(x.myF.id, -6); },
    fight: function* () { return fx.win(yield* fx.fight(fx.npc(`${x.short(x.p)}의 제자`, [0, 1], x.myF.id), '순찰대장 자리')); },
    won: function* () { fx.fame(15); fx.merit(10); if (proud(x.p)) fx.tie(x.p, '원', '제자를 사람들 앞에서 꺾었다'); },
    lost: function* () { fx.hurt(1, '순찰대장 자리를 두고 겨루다 졌다'); },
  } }; },
});

// ========== 후계 다툼: 내 소속의 다음 자리 ==========
E.push({
  id: 'house.arc.heir.pick', on: 'arc', k: ['후계'], st: [1], side: 'mine', who: 'member', age: [15, 70],
  when: x => base(x) && alive(x.pa) && alive(x.pb) && x.pa.fid === x.myF.id && x.pb.fid === x.myF.id,
  ask: '두 갈래 문안길',
  text: x => `다음 ${SW(x)} 자리를 두고 ${x.J(x.short(x.pa), '과와')} ${x.J(x.short(x.pb), '이가')} 저마다 사람을 모았다. 아침 문안길이 둘로 갈렸다. 내가 어느 쪽 길로 가는지 다들 보고 있었다.`,
  opts: [['pa', 'backA', 'pb'], ['pb', 'backB', 'pa']].map(([me, bk, ot]) => ({
    t: x => `${x.short(x[me])} 쪽 길로 간다`, hint: '한쪽에 힘을 보태고, 다른 쪽은 기억한다',
    go: function* (x, fx) {
      const m = x[me], o = x[ot];
      x.a[bk] = (x.a[bk] || 0) + 0.1 + (rank(x) >= 2 ? 0.1 : 0) + (x.P.realm >= 4 ? 0.1 : 0);
      fx.tie(m, '은', '후계 다툼에서 곁에 섰다'); fx.mem('house.heirOf', m.id);
      if (proud(o)) fx.tie(o, '원', '후계 다툼에서 반대편에 섰다');
      fx.later('house.later.heirSeat', 2, { p: m, foe: o, arc: x.a.id });
      fx.say(proud(o) ? `${x.J(x.short(m), '이가')} 문간까지 나와 나를 맞았다. 맞은편 마당에서 ${x.J(x.short(o), '이가')} 내 얼굴을 오래 보았다. 그 눈은 무엇을 적어 두는 눈이었다.` : `${x.J(x.short(m), '이가')} 문간까지 나와 나를 맞았다. ${x.J(x.short(o), '은는')} 맞은편 마당에서 가볍게 고개를 끄덕였다. 원망보다는 아쉬움이 담긴 얼굴이었다.`, 'act');
    } })).concat([
    { t: '어느 쪽에도 서지 않는다', hint: '양쪽 모두에게 미덥지 못한 사람이 될 수 있다',
      go: function* (x, fx) {
        if (fx.check('풍모', 55) || fx.check('지략', 60)) { fx.rep(x.myF.id, 3); fx.mem('house.heirNeutral'); fx.say(`아침마다 ${SW(x)}의 처소로 곧장 문안을 갔다. 두 사람 모두 나를 붙잡지 못했고 탓하지도 않았다. 대신 명절 떡이 양쪽 어디에서도 오지 않았다.`, 'ok'); }
        else { if (proud(x.pa)) fx.tie(x.pa, '원', '후계 다툼에서 등을 돌렸다'); if (proud(x.pb)) fx.tie(x.pb, '원', '후계 다툼에서 등을 돌렸다'); fx.say(`양쪽 ${feast(x)} 어디에도 내 잔은 없었다. 양쪽에서 같은 말이 동시에 나왔다. "줏대 없는 놈."`, 'ng'); }
      } },
  ]),
});

// 후계 다툼에 돌아오는 원로(원장 L-I129): 「문이 열린 날」(house.later.wallTeach)에서 은·빚·원이 남은 장로가 한쪽 후계의 뒤에 서서 나를 부른다.
// 빚(가르침·앞길을 받음)이면 갚으라 하고, 은(곁을 지켜 줌)이면 내 편에 서 주겠다 하고, 원(쉬게 하라 아룀·책을 알림)이면 그날 일을 꺼낸다
const WALL_WHY = /벽을 넘은 뒤|쓰러진 날 곁을|쓰러진 까닭|연무장에서 물러나게/;
const wallElder = x => { const L = (x.P.wgTies || []).filter(t => WALL_WHY.test(t.why || '')); for (const t of L) { const p = WG().person(x.w, t.pid); if (alive(p) && x.myF && p.fid === x.myF.id && p !== x.pa && p !== x.pb && p.seat !== '후계') return { p, t }; } return null; };
const EL = x => { if (!x.el) { const r = wallElder(x); if (r) { x.el = r.p; x.elT = r.t; x.elSide = x.a.lead === x.pb.id ? x.pb : x.pa; } } return x; };
E.push({
  id: 'house.arc.heir.elder', on: 'arc', k: ['후계'], st: [1, 2], side: 'mine', who: 'member', age: [15, 70],
  when: x => base(x) && alive(x.pa) && alive(x.pb) && x.pa.fid === x.myF.id && x.pb.fid === x.myF.id && !x.has('house.heirElder') && !!wallElder(x),
  ask: '원로의 부름',
  text: x => { EL(x); const p = x.el, t = x.elT, side = x.elSide;
    const past = t.k === '빚' ? `${x.ago(t.y0 || t.y)} 벽을 넘고 나와 맨 먼저 나를 찾았던 사람이다.` : t.k === '은' ? `${x.ago(t.y0 || t.y)} 쓰러졌을 때 내가 곁을 지켰던 사람이다.` : `${x.ago(t.y0 || t.y)} 쓰러진 일을 내가 위에 아뢰어 물러나게 했던 사람이다.`;
    return `${x.J(x.short(p), '이가')} 밤에 사람을 보내 나를 불렀다. ${past} 그의 방에는 ${x.J(x.short(side), '이가')} 먼저 와 앉아 있었다.\n${x.short(p)}의 말은 짧았다. ${t.k === '원' ? `"그날 일을 나는 잊지 않았다. 그래도 오늘은 그 얘기를 하려는 게 아니다. 이 아이 편에 서라. 그러면 그날 일은 묻어 두마."` : t.k === '빚' ? `"그때 내가 너에게 준 것이 있다. 이번에 이 아이 뒤에 서 다오. 그것으로 셈은 끝이다."` : `"그때 네가 내 곁에 있었다. 이번엔 내가 네 곁에 서고 싶다. 다만 나는 이 아이를 민다. 너도 같이 가자."`}`; },
  opts: [
    { t: x => `${x.short(EL(x).el)}의 뜻대로 ${x.short(x.elSide)} 뒤에 선다`, hint: '셈을 끝낸다',
      go: function* (x, fx) {
        const s = x.elSide, o = s === x.pa ? x.pb : x.pa, bk = s === x.pa ? 'backA' : 'backB';
        x.a[bk] = (x.a[bk] || 0) + 0.2; fx.tie(s, '은', '원로의 부름에 응해 후계 다툼에서 곁에 섰다'); fx.mem('house.heirElder'); fx.mem('house.heirOf', s.id);
        if (x.elT.k === '빚') fx.tie(x.el, '은', '가르침의 셈을 후계 다툼에서 갚았다'); else fx.tie(x.el, '은', '원로의 부름에 응했다');
        if (proud(o)) fx.tie(o, '원', '원로와 손잡고 반대편에 섰다');
        fx.later('house.later.heirSeat', 2, { p: s, foe: o, arc: x.a.id });
        fx.say(`이튿날 아침 ${x.J(x.short(x.el), '과와')} 나란히 ${x.short(s)}의 처소로 문안을 갔다. 맞은편 마당이 조용해졌다. 늙은 장로 하나가 어느 쪽에 서는지가 그만큼 무거웠다.`, 'act');
      } },
    { t: x => EL(x).elT.k === '원' ? '"그날 일은 묻어 주지 않으셔도 됩니다."' : '"셈은 셈이고, 이 일은 제가 정하겠습니다."', hint: '원로의 뜻을 거스른다',
      go: function* (x, fx) {
        fx.mem('house.heirElder');
        if (fx.check('풍모', 55) || fx.check('의지', 60)) { fx.rep(x.myF.id, 3); fx.say(`${x.J(x.short(x.el), '은는')} 한참 나를 보다가 웃었다. "그 말을 하려고 왔구나. 됐다, 가거라." 그 뒤로 그는 나를 다시 부르지 않았지만, 연무장에서 마주치면 먼저 고개를 끄덕였다.`, 'ok'); }
        else { fx.tie(x.el, '원', '후계 다툼에서 원로의 부름을 거절했다'); fx.merit(-10); fx.say(`${x.short(x.el)}의 얼굴이 굳었다. ${x.J(x.short(x.elSide), '이가')} 먼저 일어나 방을 나갔다. 그해 내 앞으로 오던 일이 반으로 줄었다.`, 'ng'); }
      } },
    { t: x => `다른 쪽 후계에게 이 밤의 일을 알린다`, hint: '원로와는 끝이다',
      go: function* (x, fx) {
        const s = x.elSide, o = s === x.pa ? x.pb : x.pa, bk = o === x.pa ? 'backA' : 'backB';
        fx.mem('house.heirElder'); fx.tie(x.el, '원', '부른 밤의 일을 반대편에 알렸다'); fx.tie(o, '은', '원로가 저쪽에 섰다고 알려 주었다');
        x.a[bk] = (x.a[bk] || 0) + 0.1; fx.infamy(5);
        fx.say(`${x.J(x.short(o), '은는')} 내 말을 듣고 오래 말이 없었다. "늙은이가 거기까지 나섰구나." 이튿날부터 저쪽 마당에 사람이 늘었다. ${x.J(x.short(x.el), '은는')} 나를 보면 길을 돌아갔다.`, 'act');
      } },
  ],
});

E.push({
  id: 'house.arc.heir.blood', on: 'arc', k: ['후계'], st: [2], side: 'mine', who: 'member', age: [15, 70],
  when: x => { if (!base(x) || !alive(x.pa) || !alive(x.pb)) return false; const lo = x.a.lead === x.pa.id ? x.pb : x.pa; return lo.body !== '멀쩡' && lo.fid === x.myF.id; },
  ask: '새벽에 본 것',
  text: x => { const wi = x.a.lead === x.pa.id ? x.pa : x.pb, lo = wi === x.pa ? x.pb : x.pa; return `${x.J(x.short(lo), '이가')} ${lo.body === '중독' ? '독에 상해' : '크게 다쳐'} 누웠다. 그 일이 있기 전날 새벽, 순찰을 돌던 나는 ${x.short(wi)} 쪽 사람들이 ${gate(x)} 밖에서 돌아오는 것을 보았다. 아직 아무에게도 그 말을 하지 않았다.`; },
  opts: [
    { t: '본 것을 어른들 앞에서 말한다', hint: '쓰러진 쪽에 힘이 실리지만 저쪽의 원한을 산다',
      go: function* (x, fx) {
        const wi = x.a.lead === x.pa.id ? x.pa : x.pb, lo = wi === x.pa ? x.pb : x.pa, bk = lo === x.pa ? 'backA' : 'backB';
        fx.tie(wi, '원', '새벽에 본 것을 어른들 앞에서 말했다'); fx.tie(lo, '은', '새벽에 본 것을 말해 주었다');
        if (fx.check('풍모', 50) || rank(x) >= 2) { x.a[bk] = (x.a[bk] || 0) + 0.2; fx.rep(x.myF.id, 3); fx.say(`어른들의 눈이 ${x.short(wi)}에게 쏠렸다. 그는 끝까지 아니라고 했다. 그래도 그날부터 그의 문안길이 눈에 띄게 한산해졌다.`, 'ok'); }
        else { fx.hurt(1, '후계 쪽 사람들에게 둘러싸여 맞았다'); fx.say(`"새벽에 누가 어디서 돌아왔는지 네가 어찌 아느냐." 증인이 나 하나였다. 그날 밤 뒷간 가는 길에 복면한 자들이 나를 둘러쌌다.`, 'ng'); }
      } },
    { t: '쓰러진 쪽의 처소를 밤마다 지킨다', hint: '또 올지 모른다',
      go: function* (x, fx) {
        const wi = x.a.lead === x.pa.id ? x.pa : x.pb, lo = wi === x.pa ? x.pb : x.pa, bk = lo === x.pa ? 'backA' : 'backB';
        if (x.R() < 0.55) {
          fx.say('사흘째 밤, 담을 넘는 그림자가 있었다.', 'act');
          const r = yield* fx.fight(fx.npc('복면한 자', [0, 1], x.myF.id), '쓰러진 후계의 처소');
          if (!x.P.alive) return;
          if (fx.win(r)) { fx.tie(lo, '은', '누운 밤에 처소를 지켜 주었다'); fx.fame(10); x.a[bk] = (x.a[bk] || 0) + 0.1; fx.say(`복면은 달아났지만 칼 한 자루를 떨구고 갔다. ${x.J(x.short(lo), '은는')} 그 칼을 베개 밑에 넣고 잤다.`, 'ok'); }
          else { fx.hurt(1, '누운 후계의 처소를 지키다 베였다'); fx.harm(lo, '다침'); fx.say('복면의 칼이 내 팔을 긋고 지나갔다. 방 안에서 짧은 비명이 들렸다.', 'ng'); }
        } else { fx.tie(lo, '은', '누운 밤에 처소를 지켜 주었다'); fx.say(`한 달 내내 처소 앞에서 밤을 새웠다. 아무도 오지 않았다. 아무도 오지 않았다는 것이 무엇을 말하는지는 ${x.short(wi)} 쪽도 알았을 것이다.`, 'muted'); }
      } },
    { t: '본 것을 가슴에 묻는다', hint: '',
      go: function* (x, fx) { fx.mem('house.sawDawn'); fx.say('그 새벽 일은 입 밖에 내지 않았다. 아무도 묻지 않았다. 그해 겨울부터 나는 물 뜨러 가는 길을 바꾸었다.', 'muted'); } },
    { t: '본 것을 앞선 쪽에 넌지시 팔아 값을 받는다', hint: '자리는 얻지만 이름이 더러워진다',
      go: function* (x, fx) {
        const wi = x.a.lead === x.pa.id ? x.pa : x.pb, lo = wi === x.pa ? x.pb : x.pa;
        fx.tie(wi, '은', '새벽 일을 묻어 주었다'); fx.merit(15); fx.infamy(10); fx.mem('house.soldSilence');
        fx.later('house.later.heirSeat', 2, { p: wi, foe: lo, arc: x.a.id, sold: true });
        fx.say(`"새벽 공기가 차더이다." 그 한마디에 ${x.J(x.short(wi), '은는')} 모든 것을 알아들었다. 이튿날 내 앞으로 좋은 자리가 하나 났다. 앞서 앉던 사람의 찻잔이 서랍에 그대로 들어 있었다.`, 'act');
      } },
  ],
});

E.push({
  id: 'house.arc.heir.exodus', on: 'arc', k: ['후계'], st: [3], side: 'mine', who: 'member', age: [15, 70],
  when: x => { if (!base(x) || !x.done || !x.pa || !x.pb) return false; const lo = [x.pa, x.pb].find(q => q.gone || q.fid !== x.myF.id); return !!lo && !lo.dead; },
  ask: '떠나는 사람',
  text: x => { const lo = [x.pa, x.pb].find(q => q.gone || q.fid !== x.myF.id), wi = lo === x.pa ? x.pb : x.pa; const away = lo.fid !== x.myF.id; return `${x.J(x.short(wi), '이가')} 새 ${SW(x)} 자리에 올랐다. 그날 밤 ${x.J(x.bare(lo), '이가')} 짐을 꾸려 ${away ? `${x.J(x.fn(lo.fid), '으로')} 간다고 했다` : '떠난다고 했다'}. 그를 따르던 사람 몇이 ${gate(x)} 앞에서 서성였다. 그가 나를 보고 걸음을 멈추었다.`; },
  opts: [
    { t: x => `배웅하러 ${gate(x)} 밖까지 따라나간다`, hint: x => `새 ${SW(x)}의 눈에 띈다`,
      go: function* (x, fx) {
        const lo = [x.pa, x.pb].find(q => q.gone || q.fid !== x.myF.id), wi = lo === x.pa ? x.pb : x.pa;
        fx.tie(lo, '은', '떠나는 날 배웅해 주었다');
        if (proud(wi)) { fx.tie(wi, '원', '떠나는 사람을 배웅했다'); fx.rep(x.myF.id, -4); fx.say(`마지막 고개까지 함께 걸었다. 그는 내 손을 잡고 오래 놓지 않았다. 돌아와 보니 내 이름이 새 ${SW(x)}의 명단에서 한 칸 내려가 있었다.`, 'ng'); }
        else fx.say(`마지막 고개까지 함께 걸었다. "언젠가 강호에서 만나면 ${drink(x)} 한잔 하자." 돌아오는 길에 새 ${SW(x)}의 사람과 마주쳤지만 그는 아무것도 묻지 않았다.`, 'muted');
      } },
    { t: x => `새 ${SW(x)}에게 먼저 절하러 간다`, hint: '떠나는 사람이 본다',
      go: function* (x, fx) {
        const lo = [x.pa, x.pb].find(q => q.gone || q.fid !== x.myF.id), wi = lo === x.pa ? x.pb : x.pa;
        fx.tie(wi, '은', '오르던 날 먼저 절을 올렸다'); fx.merit(15);
        if (proud(lo)) fx.tie(lo, '원', '떠나는 날 등을 돌렸다');
        fx.say(`떠나는 사람의 짐 소리를 뒤로 하고 새 ${SW(x)}의 처소로 갔다. 그는 내 절을 받고 웃었다. 창밖으로 ${x.bare(lo)}의 등이 멀어지는 것이 보였다.`, 'act');
      } },
    { t: '길에 매복이 있을지 모른다고 귀띔한다', hint: '앞선 쪽이 끝을 보려 할 수도 있다',
      go: function* (x, fx) {
        const lo = [x.pa, x.pb].find(q => q.gone || q.fid !== x.myF.id), wi = lo === x.pa ? x.pb : x.pa;
        fx.tie(lo, '은', '떠나는 길의 매복을 귀띔했다');
        if (proud(wi) && !monk(x)) {
          fx.say('나도 그 길을 함께 나섰다. 골짜기 어귀에서 칼을 든 자들이 기다리고 있었다.', 'act');
          const r = yield* fx.fight(fx.npc('골짜기의 복면', [0, 1], x.myF.id), '떠나는 사람의 길');
          if (!x.P.alive) return;
          if (fx.win(r)) { fx.fame(15); fx.tie(wi, '원', '떠나는 길의 매복을 깨뜨렸다'); fx.say(`복면들이 흩어졌다. 그가 골짜기를 빠져나가며 손을 들었다. 돌아온 나를 새 ${SW(x)}의 사람들이 말없이 지켜보았다.`, 'ok'); }
          else { fx.hurt(2, '떠나는 사람의 길을 지키다 크게 다쳤다'); fx.harm(lo, '다침'); fx.say('복면의 칼에 둘 다 쓰러졌다. 그는 업혀서 산을 넘었고, 나는 나뭇꾼 손에 실려 돌아왔다.', 'ng'); }
        } else fx.say(`그는 큰길 대신 산길로 넘어갔다. 기우였는지도 모른다. 그래도 그는 고개 위에서 한 번 뒤돌아보았다.`, 'muted');
      } },
  ],
});

// ========== 뒷일 ==========
E.push({
  id: 'house.later.heirFaction', on: 'later', who: 'member',
  when: x => alive(x.p) && !!x.myF && x.p.fid === x.myF.id,
  ask: '곁에 선 값',
  text: x => x.p.seat === '수장'
    ? `${x.J(x.short(x.p), '이가')} 자리에 오른 뒤 처음으로 나를 불렀다. "그 ${feast(x)}를 기억한다. 약속대로 네게 맡길 일이 있다." 그는 탁자 위에 다른 사람들의 이름이 적힌 종이를 펼쳤다.`
    : `${x.J(x.short(x.p), '이가')} 나를 불렀다. "맞은편 놈 하나가 내 일을 엿보고 다닌다. 손을 좀 봐 줘라. 크게 다치게 할 것까진 없다." 그 ${feast(x)}에서 받은 잔이 이제야 값을 청했다.`,
  opts: [
    { t: '맡긴 일을 받는다', hint: x => x.p.seat === '수장' ? '자리를 얻는다' : '손에 피를 묻힌다',
      go: function* (x, fx) {
        if (x.p.seat === '수장') { fx.merit(30); fx.rep(x.myF.id, 8); fx.tie(x.p, '은', '자리에 오른 뒤에도 곁에 섰다'); fx.say(`종이에는 그를 반대했던 사람들의 이름이 있었다. 그들의 자리를 내가 정리하는 일이었다. 일은 깔끔했고, 그 뒤로 사람들이 내게 먼저 고개를 숙였다.`, 'act'); return; }
        const r = yield* fx.fight(fx.npc('맞은편 쪽 제자', [0, 1], x.myF.id), '뒷골목의 손봐 주기');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.tie(x.p, '은', '뒷일을 맡아 주었다'); fx.infamy(5); fx.merit(10); fx.say(`그자는 한 달을 누워 지냈다. 누가 그랬는지 다들 짐작했지만 아무도 말하지 않았다. 그가 내 잔에 처음으로 ${x.J(drink(x), '을를')} 가득 채웠다.`, 'act'); }
        else { fx.hurt(1, '뒷일을 맡았다가 되레 맞았다'); fx.say('되레 얻어맞고 돌아왔다. 그가 혀를 찼다. "다음엔 사람을 붙여 주마."', 'ng'); }
      } },
    { t: '말로만 경고하고 끝낸다', hint: '말솜씨에 달렸다',
      go: function* (x, fx) {
        if (fx.check('풍모', 55)) { fx.tie(x.p, '은', '피 없이 일을 끝냈다'); fx.say(`상대를 찾아가 낮게 몇 마디 했다. 그 뒤로 그자는 엿보러 오지 않았다. "피를 안 보고 끝냈구나. 그것도 재주다."`, 'ok'); }
        else { fx.tie(x.p, '원', '맡긴 일을 물렁하게 했다'); fx.say(`내 말은 그자의 웃음거리가 되었다. "물러서 못 쓰겠다." 그의 ${feast(x)}에서 내 자리가 끝 쪽으로 밀렸다.`, 'ng'); }
      } },
    { t: '이 일에서는 손을 떼겠다고 한다', hint: '그의 사람에서 빠진다',
      go: function* (x, fx) {
        fx.mem('house.heirOf', 'none'); fx.tie(x.p, '원', '곁에 서겠다던 약속을 물렀다');
        fx.say(x.p.seat === '수장' ? `그는 종이를 접었다. "그래, 너는 깨끗한 손으로 남고 싶구나." 그 일은 다른 사람에게 갔고, 나는 그날로 그의 방에 불려 가지 않았다.` : `"잔은 받고 값은 못 치르겠다는 거냐." 그는 등을 돌렸다. 그날 이후 그의 사람들이 나를 보면 길을 비키지 않았다.`, 'ng');
      } },
  ],
});

E.push({
  id: 'house.later.poisonCulprit', on: 'later', who: 'member',
  when: x => !!x.p && !!x.myF,
  ask: '약재 창고의 일꾼',
  text: x => `약재 창고 일꾼이 한밤에 짐을 싸다 붙잡혔다. ${x.p.dead ? `${x.J(x.short(x.p), '이가')} 끝내 일어나지 못하고 간 뒤였다.` : `${x.J(x.short(x.p), '은는')} 아직 자리에서 일어나지 못했다.`} 일꾼은 누구 심부름이었는지 끝내 입을 열지 않았다. 다만 나를 보더니 "그 그릇 밑바닥을 들여다본 사람"이라고 중얼거렸다.`,
  opts: [
    { t: '일꾼을 따로 만나 캐묻는다', hint: '사람 속을 읽는 눈이 있어야 한다',
      go: function* (x, fx) {
        const rv = others(x, '장로', x.p).find(proud) || others(x, '후계', x.p).find(proud);
        if (rv && (fx.check('수읽기', 58) || fx.check('지략', 65))) { fx.tie(rv, '원수', '독 심부름의 끝에 그가 있었다'); fx.mem('house.poisonerKnown', rv.id); fx.say(`일꾼은 이름을 대지 않았다. 대신 그가 받은 은자 꾸러미의 매듭을 보여 주었다. 그 매듭은 ${x.short(rv)}의 처소 사람들이 쓰는 것이었다. 일꾼은 그날 밤 산을 내려갔고, 나는 그 매듭을 품에 넣었다.`, 'act'); }
        else fx.say(`일꾼은 울기만 했다. 이튿날 그는 창고 뒤에서 목을 맨 채 발견되었다. 줄은 혼자 맨 매듭이 아니었다.`, 'ng');
      } },
    { t: x => `${HW(x)[0]} 앞에 끌고 간다`, hint: '규율은 서지만 뒤의 사람은 남는다',
      go: function* (x, fx) { fx.merit(15); fx.rep(x.myF.id, 4); fx.say(`${x.J(headName(x), '은는')} 일꾼을 내쫓으라 명했다. 창고 자물쇠가 새것으로 바뀌었다. 열쇠를 누가 맡았는지 물었더니 다들 다른 이름을 댔다.`, 'act'); } },
    { t: '놓아준다', hint: '',
      go: function* (x, fx) { fx.mem('house.poisonerFreed'); if (!x.p.dead) fx.tie(x.p, '원', '독 심부름꾼을 놓아주었다'); fx.say(`일꾼의 포승을 끊어 주었다. 그는 뒤도 돌아보지 않고 산을 내려갔다. 끊어진 포승을 주웠다. 매듭이 우리 창고에서 약재를 묶을 때 쓰는 매듭이었다.`, 'muted'); } },
  ],
});

E.push({
  id: 'house.later.revengeReturn', on: 'later', who: 'member',
  when: x => !!x.p && !!x.foe && !!x.myF && !(x.d.alone && !alive(x.p)),
  ask: '돌아온 피값',
  text: x => x.d.killed
    ? x.d.alone ? `${x.fn(x.foe.fid)}에서 사람들이 ${gate(x)} 앞에 왔다. ${x.short(x.foe)}의 피값을 받으러 왔다고 했다. 그날 밤 그를 보내 준 사람이 나라는 것은 아무도 모른다. 그들은 ${x.J(x.short(x.p), '을를')} 내놓으라 했다.` : `${x.fn(x.foe.fid)}에서 사람이 왔다. ${x.short(x.foe)}의 피값을 받으러 왔다고 했다. 그들이 내민 이름은 둘이었다. ${x.short(x.p)}, 그리고 그날 밤 함께 담을 넘은 나.`
    : `${x.J(headName(x), '이가')} 그날 밤의 일을 알았다. ${x.J(x.short(x.p), '과와')} 함께 허락 없이 ${x.fn(x.foe.fid)}의 담을 넘은 일이었다. 나를 정당으로 불러 세웠다.`,
  opts: [
    { t: x => x.d.killed ? '내가 나선다' : '혼자 짊어진다', hint: x => x.d.killed ? '목숨을 건 겨룸이 된다' : '벌은 무겁지만 그가 빚을 진다',
      go: function* (x, fx) {
        if (!x.d.killed) { fx.merit(-20); fx.hurt(1, '허락 없는 칼의 벌을 받았다'); if (!x.p.dead) fx.tie(x.p, '은', '벌을 혼자 짊어졌다'); fx.say(`"제가 꾀었습니다." 곤장이 내 등에서 부러졌다. 그날 밤 ${x.J(x.short(x.p), '이가')} 약을 들고 찾아와 말없이 내 등에 발랐다.`, 'act'); return; }
        const r = yield* fx.fight(fx.npc(`${x.fn(x.foe.fid)}의 무사`, [1, 2], x.foe.fid), '피값을 받으러 온 사람들', { opts: { lethal: true } });
        if (!x.P.alive) return;
        if (x.d.alone && alive(x.p)) fx.tie(x.p, '은', '피값을 받으러 온 자들 앞에 대신 나섰다');
        if (fx.win(r)) { fx.fame(25); fx.rep(x.foe.fid, -8); fx.say(`${gate(x)} 앞에서 그들의 앞장을 꺾었다. 그들은 쓰러진 앞장을 업고 돌아갔다. 업은 사람이 가다 말고 돌아서서 내 얼굴을 한참 보았다.`, 'act'); }
        else { fx.hurt(2, '피값을 받으러 온 자들에게 당했다'); fx.say('칼끝이 내 옆구리를 뚫고 나갔다. 그들은 피를 보고 나서야 물러갔다. "이것으로 반은 받았다."', 'ng'); }
      } },
    { t: x => !x.d.killed ? `${x.short(x.p)}께서 데려가셨다고 말한다` : x.d.alone ? '그가 나서게 둔다' : `${x.short(x.p)} 뒤에 선다`, hint: x => x.d.killed ? '그가 앞에 선다' : '내 몸은 가볍고 그는 무겁다',
      go: function* (x, fx) {
        if (!x.d.killed) { if (!x.p.dead) fx.tie(x.p, '원', '정당에서 그의 이름을 댔다'); fx.say(`"${x.short(x.p)}께서 데려가셨습니다." 그는 나를 한 번 보고, 아무 변명 없이 무릎을 꿇었다. 나는 가벼운 벌로 끝났다.`, 'muted'); return; }
        if (x.d.alone) { if (alive(x.p)) fx.harm(x.p, '다침'); fx.say(`${x.J(x.short(x.p), '이가')} 홀로 ${x.J(gate(x), '을를')} 나섰다. 피를 흘리고 돌아온 그는 아무에게도 그날 밤 이야기를 하지 않았다. 나도 하지 않았다.`, 'muted'); return; }
        if (alive(x.p) && x.p.body === '멀쩡') { fx.harm(x.p, '다침'); fx.tie(x.p, '빚', '그가 피값을 받으러 온 자들 앞에 대신 섰다'); fx.say(`${x.J(x.short(x.p), '이가')} 나를 뒤로 밀고 앞에 섰다. "칼을 든 건 나다." 그는 그 자리에서 크게 다쳤지만 그들도 그 이상은 요구하지 못했다.`, 'act'); }
        else { fx.hurt(1, '피값 때문에 끌려 나갔다'); fx.say(alive(x.p) ? '그는 이미 나설 몸이 아니었다. 결국 내가 그들 앞에 끌려 나갔다.' : '그는 이미 세상에 없었다. 그들이 내민 이름 가운데 남은 것은 내 이름뿐이었다. 결국 내가 그들 앞에 끌려 나갔다.', 'ng'); }
      } },
    { t: x => x.d.killed ? `${HW(x)[0]}께 맡긴다` : '말없이 처분을 기다린다', hint: '공과 평판이 깎인다',
      go: function* (x, fx) { if (!x.d.alone) fx.merit(-10); fx.rep(x.myF.id, -5); fx.say(`${x.J(headName(x), '이가')} ${x.d.killed ? '직접 나섰다' : `직접 ${x.fn(x.foe.fid)}에 사람을 보냈다`}. 은자 상자와 사과문이 오갔고 일은 덮였다. 그 값이 누구 때문에 나갔는지 다들 알았다.`, 'muted'); } },
  ],
});

E.push({
  id: 'house.later.wallTeach', on: 'later', who: 'member',
  when: x => !!x.p && !x.p.dead && !!x.myF,
  ask: '문이 열린 날',
  text: x => x.d.ok
    ? `${x.J(x.short(x.p), '이가')} 거처에서 나왔다. 눈빛이 전과 달랐다. 여러 해 막혀 있던 벽을 넘었다는 말이 ${x.myF.n} 안을 한 바퀴 돌았다. 그가 맨 먼저 찾은 사람은 나였다.`
    : `${x.J(x.short(x.p), '이가')} 운기 중에 기가 엉켜 쓰러졌다. ${x.d.vault ? `손대지 말라던 책의 길을 따라간 끝이었다.` : '조급함이 끝내 몸을 덮쳤다.'} 의원이 다녀간 뒤 그가 나를 불렀다.`,
  opts: [
    { t: x => x.d.ok ? '그의 가르침을 받는다' : '곁을 지킨다', hint: '',
      go: function* (x, fx) {
        if (x.d.ok) { if (!x.p.fixed) { G.WORLDGEN.wall(x.p, x.year); x.p.stuck = 0; (x.p.past = x.p.past || []).push({ k: '벽', y: x.year }); } fx.tie(x.p, '빚', '그가 벽을 넘은 뒤 가르침을 주었다'); fx.mem('house.wallTaught'); fx.merit(10); fx.say(`그는 넘던 날의 숨을 내 손바닥에 그려 주었다. "네가 그 밤에 없었으면 나는 아직 그 자리다. 이건 빚 갚는 거다."`, 'ok'); return; }
        fx.harm(x.p, x.d.vault ? '폐인' : '다침'); fx.tie(x.p, '은', '쓰러진 날 곁을 지켰다');
        fx.say(x.d.vault ? `단전이 무너졌다고 했다. 그는 천장을 보며 웃었다. "끝까지 너만 알았구나. 이제 아무도 모르게 해 다오."` : `그는 이불을 걷어 내려다가 그만두었다. "한 번 더 해 보마. 다음엔 네가 문 앞에 있어 다오."`, 'muted');
      } },
    { t: x => x.d.ok ? '가르침 대신 내 앞길을 부탁한다' : x.d.vault ? `${HW(x)[0]}께 사실대로 알린다` : `${HW(x)[0]}께 그를 쉬게 해 달라 아뢴다`, hint: x => x.d.ok ? '자리를 얻는다' : x.d.vault ? '규율은 서지만 그는 무너진다' : '몸은 지키지만 그의 자존심이 상한다',
      go: function* (x, fx) {
        if (x.d.ok) { if (!x.p.fixed) { G.WORLDGEN.wall(x.p, x.year); x.p.stuck = 0; (x.p.past = x.p.past || []).push({ k: '벽', y: x.year }); } fx.merit(20); fx.rep(x.myF.id, 4); fx.tie(x.p, '빚', '그가 벽을 넘은 뒤 앞길을 열어 주었다'); fx.say(`그는 웃었다. "실리를 아는구나." 다음 회의에서 그가 내 이름을 먼저 꺼냈다. 그의 말은 이제 무게가 달랐다.`, 'ok'); return; }
        if (!x.d.vault) { fx.harm(x.p, '다침'); fx.merit(5); fx.tie(x.p, '원', `${HW(x)[0]}께 아뢰어 연무장에서 물러나게 했다`); fx.say(`${x.J(headName(x), '은는')} 그에게 한 해 동안 연무장에 나오지 말라 일렀다. "쉬는 것도 수련이다." 그 말을 전해 들은 그가 나를 오래 쳐다보았다.`, 'muted'); return; }
        fx.harm(x.p, '폐인'); fx.merit(15); fx.tie(x.p, '원', `쓰러진 까닭을 ${HW(x)[0]}께 알렸다`);
        fx.say(`${x.J(headName(x), '은는')} 그의 거처를 뒤져 책을 찾아냈다. 그는 자리를 내놓고 뒤채로 옮겨졌다. 옮겨 가는 날 그는 나를 보지 않았다.`, 'ng');
      } },
    { t: '조용히 물러난다', hint: '',
      go: function* (x, fx) {
        if (x.d.ok && !x.p.fixed) { G.WORLDGEN.wall(x.p, x.year); x.p.stuck = 0; (x.p.past = x.p.past || []).push({ k: '벽', y: x.year }); }
        if (!x.d.ok) fx.harm(x.p, x.d.vault ? '폐인' : '다침');
        fx.say(x.d.ok ? `인사만 하고 나왔다. 그는 서운한 눈치였지만 붙잡지 않았다. 다음 날 연무장에서 그의 검을 보고 그 벽이 얼마나 높았는지 알았다.` : x.d.vault ? `문 앞에서 고개만 숙이고 돌아섰다. 며칠 뒤 그의 단전이 무너졌다는 말이 돌았다. 그는 끝내 나를 부르지 않았다.` : `문 앞에서 고개만 숙이고 돌아섰다. 그는 다시 일어났지만 예전처럼 나를 부르지 않았다.`, 'muted');
      } },
  ],
});

E.push({
  id: 'house.later.juniorDebt', on: 'later', who: 'member',
  when: x => !!x.myF,
  ask: '그 아이',
  text: x => x.d.ok
    ? `그때 노름판에서 털렸던 아이가 어느새 제 몫을 하는 사람이 되어 있었다. 그가 밤중에 나를 찾아왔다. "${x.p && !x.p.dead ? x.short(x.p) : '어른들'} 쪽에서 이름이 오르내리십니다. 좋은 말이 아닙니다."`
    : `그때 노름판에서 털렸던 아이가 또 일을 냈다. 이번에는 빚쟁이들이 ${gate(x)} 아래까지 찾아왔다. 그 아이가 빚 보증인으로 내 이름을 댔다고 했다.`,
  opts: [
    { t: x => x.d.ok ? '무슨 말인지 자세히 듣는다' : '빚을 갚아 주고 마지막이라 이른다', hint: '', if: x => x.d.ok || (x.P.wealth || 0) >= 2,
      go: function* (x, fx) {
        if (x.d.ok) { fx.mem('house.juniorWarned'); fx.merit(10); fx.say(`누가 어느 자리에서 무슨 말을 했는지, 그는 하나도 빼놓지 않고 기억하고 있었다. 나는 다음 회의에 미리 답을 들고 갔다. 그 말을 꺼냈던 사람이 머쓱하게 입을 다물었다.`, 'ok'); return; }
        fx.money(-2); fx.say(`빚쟁이들에게 은자를 건네고 아이의 멱살을 잡았다. "다음엔 네 손목을 내가 꺾는다." 아이는 울면서 고개를 끄덕였다. 끄덕이면서도 눈은 빚쟁이들이 간 골목을 보고 있었다.`, 'muted');
      } },
    { t: x => x.d.ok ? '고맙다며 은자를 쥐여 준다' : '빚쟁이들을 쫓아 버린다', hint: x => x.d.ok ? '' : '피를 볼 수 있다',
      go: function* (x, fx) {
        if (x.d.ok) { fx.money(-1); fx.mem('house.juniorFriend'); fx.say(`그는 은자를 밀어냈다. "그때 받은 걸로 충분합니다." 그 뒤로 ${x.myF.n} 안의 소문은 늘 나에게 먼저 닿았다.`, 'ok'); return; }
        const r = yield* fx.fight(fx.npc('빚쟁이 패거리', [0, 1]), '보증 빚');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(5); fx.infamy(5); fx.say('빚쟁이들이 흩어졌다. 그러나 빚은 남았고, 그 소문은 어른들 귀에도 들어갔다.', 'act'); fx.rep(x.myF.id, -3); }
        else { fx.hurt(1, '빚쟁이 패거리에게 맞았다'); fx.say('셋에게 둘러싸여 실컷 맞았다. 아이는 그날 밤 산을 내려가 돌아오지 않았다.', 'ng'); }
      } },
    { t: x => x.d.ok ? '흘려듣는다' : '아이를 어른들에게 넘긴다', hint: '',
      go: function* (x, fx) {
        if (x.d.ok) { fx.say(`"어른들 말이 늘 그렇지." 그는 서운한 얼굴로 돌아갔다. 그 말은 다음 회의에서 그대로 나를 찔렀다.`, 'muted'); fx.merit(-5); return; }
        fx.merit(5); fx.say(`아이를 묶어 어른들 앞에 세웠다. 그는 쫓겨났다. ${x.J(gate(x), '을를')} 나서며 그가 나를 보았다. 한때 내 소매를 잡고 울던 그 눈이었다.`, 'act');
      } },
  ],
});

// 내가 곁에 선 후계의 처지: 올랐다(won) · 밀려났다(lost) · 다툼 중(fight) · 아직 기다린다(wait)
const seatSt = x => {
  const p = x.p, el = x.a && x.a.seat;
  if (el && x.a.done) return x.a.lead === p.id && (el === '장로' ? p.seat === '장로' : !!p.crown) && p.fid === x.myF.id && !p.dead && !p.gone ? 'won' : 'lost';
  if (p.seat === '수장' && p.fid === x.myF.id && !p.dead && !p.gone) return 'won';
  if (p.dead || p.gone || p.fid !== x.myF.id || p.seat !== '후계') return 'lost';
  return x.a && !x.a.done ? 'fight' : 'wait'; };
E.push({
  id: 'house.later.heirSeat', on: 'later', who: 'member',
  when: x => !!x.p && !!x.myF && !(x.P.flags && x.P.flags.leader === x.myF.id),
  ask: '자리의 끝',
  text: x => {
    const s = seatSt(x);
    if (s === 'won') return `${x.J(x.short(x.p), '이가')} 새 ${SW(x)} 자리에 올랐다. 잔치가 끝난 밤 그가 나를 불렀다. ${x.d.sold ? '"그 새벽 일은 이제 아무도 모른다. 너와 나만 빼고."' : x.d.named ? '"그때 어른 앞에서 내 이름을 꼽았다지. 다 들었다."' : '"그 문안길을 기억한다."'}`;
    if (s === 'lost') return `내가 곁에 섰던 ${x.J(x.bare(x.p), '은는')} ${x.p.dead ? '이제 세상에 없다' : x.p.gone || x.p.fid !== x.myF.id ? `이제 ${x.myF.n}에 없다` : '다음 자리에서 밀려났다'}. 맞은편 사람들이 나를 보는 눈이 달라졌다. 저녁 식당에서 내 앞의 자리가 비었다.`;
    if (s === 'fight') return `다툼은 아직 끝나지 않았다. ${x.J(x.short(x.p), '이가')} 나를 불렀다. "${x.foe && alive(x.foe) ? x.short(x.foe) : '저쪽'} 사람들이 ${HW(x)[1]}들에게 선물을 돌린다. 우리도 손을 써야 한다. 네가 움직여 다오."`;
    return `${x.J(x.short(x.p), '이가')} 나를 불렀다. "${x.d.named ? '어른 앞에서 네가 내 이름을 꼽았다더구나. ' : ''}아직 자리는 멀다. 그사이 ${HW(x)[1]}들 마음을 얻어 두어야 한다. 네가 좀 도와 다오."`;
  },
  opts: [
    { t: x => ({ won: '그가 내리는 자리를 받는다', lost: '고개를 숙이고 새 편에 선다', fight: `${HW(x)[1]}들을 찾아다닌다`, wait: `${HW(x)[1]}들을 찾아다닌다` })[seatSt(x)], hint: x => seatSt(x) === 'lost' ? '처음부터 다시 쌓는다' : '',
      go: function* (x, fx) {
        const s = seatSt(x);
        if (s === 'won') { fx.merit(30); fx.rep(x.myF.id, 8); fx.tie(x.p, '은', '자리에 오르기 전부터 곁에 섰다'); fx.say(x.d.sold ? '좋은 자리가 내게 왔다. 그와 눈이 마주치면 그가 늘 먼저 딴 데를 보았다.' : '그는 내게 아랫사람들을 맡겼다. 오래전 그 한마디가 이렇게 돌아왔다.', 'ok'); return; }
        if (s === 'lost') { fx.merit(-10); if (x.foe && alive(x.foe)) fx.tie(x.foe, '은', '다툼이 끝난 뒤 고개를 숙였다'); fx.say('새 편의 사람들은 내 절을 받았지만 웃지 않았다. 나는 처음부터 다시 쌓아야 했다.', 'muted'); return; }
        if (fx.check('풍모', 55) || fx.check('지략', 60)) { if (s === 'fight') { if (x.a.pa === x.p.id) x.a.backA = (x.a.backA || 0) + 0.15; else x.a.backB = (x.a.backB || 0) + 0.15; } fx.tie(x.p, '은', `${HW(x)[1]}들을 설득해 주었다`); fx.merit(5); fx.say(`${HW(x)[1]}들의 처소를 차례로 돌았다. 둘이 그의 편에 서겠다고 했다. 그는 내 손을 잡고 흔들었다.`, 'ok'); }
        else { fx.say(`${HW(x)[1]}들은 차만 내주고 말을 아꼈다. 돌아오는 길에 맞은편 사람이 내 뒤를 밟고 있었다.`, 'ng'); if (x.foe && alive(x.foe)) fx.tie(x.foe, '원', `${HW(x)[1]}들을 돌며 맞은편을 깎았다`); }
      } },
    { t: x => seatSt(x) === 'won' ? '진 쪽 사람들을 너그러이 대해 달라 청한다' : '한 발 물러나 내 수련으로 돌아간다', hint: x => seatSt(x) === 'won' ? '말솜씨와 그의 성정에 달렸다' : '',
      go: function* (x, fx) {
        if (seatSt(x) === 'won') {
          if (!proud(x.p) || fx.check('풍모', 60)) { if (x.foe && !x.foe.dead) fx.tie(x.foe, '은', '진 뒤에 감싸 주었다'); fx.rep(x.myF.id, 5); fx.say(`그는 한참 생각하다 고개를 끄덕였다. 맞은편에 섰던 사람들이 하나둘 제자리로 돌아왔다. 안이 다시 한 덩어리가 되었다.`, 'ok'); }
          else { fx.tie(x.p, '원', '오르던 날 진 쪽을 감쌌다'); fx.say(`"너는 아직 내 편이 맞느냐." 그날 밤 맞은편 사람 둘이 짐을 쌌다.`, 'ng'); }
          return;
        }
        if (seatSt(x) !== 'lost' && proud(x.p)) fx.tie(x.p, '원', '도와 달라는 말에 물러섰다');
        fx.say('다툼에서 한 발 물러나 연무장으로 돌아갔다. 내가 왼쪽 끝에서 칼을 휘두르면 사람들은 왼쪽 사람인 줄 알았다. 이튿날은 가운데에서 휘둘렀다.', 'muted');
      } },
    { t: x => `${drink(x)} 한잔 하고 아무것도 청하지 않는다`, hint: '', if: x => alive(x.p) && seatSt(x) !== 'lost',
      go: function* (x, fx) { if (!x.p.dead) fx.tie(x.p, '은', '아무것도 청하지 않았다'); fx.say('잔만 비우고 나왔다. 그가 문간까지 따라 나와 정말 없느냐고 한 번 더 물었다.', 'muted'); } },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
