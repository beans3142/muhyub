// 세계 사건 — 갈등(arc): 세계의 다툼(경계·수탈·후계·피값)이 내 생에 닿는 갈림길. 작성 규칙: docs/design/world/v3-world-events.md
(function (G) {
const E = G.WORLDEVENTS = G.WORLDEVENTS || [];

// ---------- 도움 ----------
const WG = () => G.WORLDGEN;
const per = (x, id) => (id ? WG().person(x.w, id) : null);
const up = p => !!p && !p.dead && !p.gone;
const hard = p => !!p && (p.nat === '유아' || p.nat === '반골');
const soft = p => !!p && (p.nat === '인선' || p.nat === '중용');
const rich = (x, n) => (x.P.wealth || 0) >= n;
// 피 단계에서 이긴 사람과 진 사람
const winP = x => per(x, x.a && x.a.lead);
const loseP = x => { const a = x.a; if (!a || !a.lead) return null; return per(x, a.lead === a.pa ? a.pb : a.pa); };
// 결판에서 이긴 세력과 진 세력
const winF = x => (x.a && x.a.winF ? x.w.F[x.a.winF] || null : null);
const loseF = x => { const f = winF(x); if (!f || !x.B) return null; return f.id === x.A.id ? x.B : x.A; };
const headOf = (x, f) => (f ? WG().people(x.w, f.id).find(p => p.seat === '수장') || null : null);
// 피값의 까닭이 된 일
const blood = x => { const a = x.a; if (!a) return '지난 일'; if (a.victim && a.victim === a.pa) return '제 몸에 남은 지난 일'; const v = per(x, a.victim); return v ? `${x.short(v)}의 일` : '지난 일'; };
const myIs = (x, f) => !!(x.myF && f && x.myF.id === f.id);
// 세력의 결에 맞는 낱말(사문·가문·신교·패). 정파 문파 말투를 세가·사파·마교에 그대로 쓰지 않는다
const HW = f => WG().words(f || {});
// 다투는 자리: 수장의 다음 자리, 아니면 이름난 세력의 빈 장로 자리
const seatTxt = x => (x.a && x.a.seat === '장로' ? `빈 ${HW(x.A)[1]} 자리` : x.a && x.a.seat === '후계' ? `${HW(x.A)[2]} 자리` : '다음 자리');
const kindOf = f => (!f ? 'sect' : f.cat === '세가' ? 'house' : f.t === '마' ? 'cult' : (f.t === '사' || f.t === '암') ? 'gang' : 'sect');
const LEX = {
  sect: { us: '사문', sr: '사형', jr: '사제', mate: '같은 문하 사제', peer: '같은 문하 사람', bros: '사형제들', grunt: '문도' },
  house: { us: '가문', sr: '집안 형님', jr: '어린 무사', mate: '집안의 어린 무사', peer: '집안사람', bros: '집안 무사들', grunt: '무사' },
  cult: { us: '신교', sr: '선배', jr: '어린 교도', mate: '같은 교의 어린 교도', peer: '같은 교도', bros: '교도들', grunt: '교도' },
  gang: { us: '패', sr: '형님', jr: '아우', mate: '같은 패 아우', peer: '같은 패 사람', bros: '형제들', grunt: '졸개' },
};
const lex = f => LEX[kindOf(f)];
const gateOf = f => { const k = kindOf(f), h = HW(f)[0]; if (k === 'house') return '장원'; if (k === 'cult') return '총단'; if (h === '채주') return '산채'; if ((f && f.id === 'gaibang') || h === '방주') return '총타'; return '산문'; };
const elder = f => HW(f)[1];

// =====================================================================
// 경계: 장터·나루·말뚝을 두고 두 세력이 다툰다
// =====================================================================

// ---------- 사신으로 저쪽 산문에 오른다 ----------
E.push({
  id: 'arc.border.envoy', on: 'arc', k: ['경계'], st: [0, 1], side: 'mine', who: 'member', age: [18, 70],
  when: x => up(x.me) && up(x.foe) && x.foeF && (x.P.realm >= x.foe.realm - 1 || (x.P.fame || 0) < 150),
  ask: '서신을 든 사람',
  text: x => `${x.arcPlace} 일로 ${x.J(x.foeF.n, '과와')} 말이 오가야 했다. ${x.J(x.short(x.me), '이가')} 봉한 서신을 내 손에 쥐여 주었다. "${x.P.realm >= x.foe.realm - 1 ? '저쪽이 얕보지 못할 사람이 가야 한다.' : '얼굴이 덜 알려진 사람이 가야 저쪽이 칼부터 뽑지 않는다.'}" 서신을 받을 사람은 ${x.J(x.nm(x.foe), '이었')}다.`,
  opts: [
    { t: '서신만 전하고 예를 갖춘다', hint: '받는 사람의 됨됨이에 달렸다',
      go: function* (x, fx) {
        if (hard(x.foe)) {
          fx.nudge(1); fx.hurt(1, '사신으로 갔다가 쫓겨났다'); fx.tie(x.foe, '원수', '사신으로 간 나를 그가 걷어차 내쫓았다');
          fx.say(`서신을 다 읽기도 전에 그가 그것을 등잔불에 대었다. "${x.J(x.myF.n, '은는')} 아직도 종이로 땅을 지키려 하나." 문밖으로 떠밀려 나오며 정강이를 걷어차였다.`, 'ng');
        } else if (fx.check('풍모', 50)) {
          fx.nudge(-1); fx.mem('envoyCourtesy');
          fx.say(`${x.J(x.short(x.foe), '은는')} 서신을 두 번 읽고 붓을 들었다. "돌아가 전하게. 이번 달에는 말뚝을 더 박지 않겠다고." 산 아래까지 저쪽 문지기가 등불을 들어 주었다.`, 'ok');
          fx.later('arc.later.envoyMet', 3, { foe: x.foe, ok: 1 });
        } else {
          fx.say(`그는 답장을 쓰지 않았다. "생각해 보겠다고 전하게." 산을 내려오는 내내 뒤통수가 서늘했다.`, 'muted');
        }
      } },
    { t: '서신에 없는 말로 으름장을 놓는다', hint: '말이 칼이 될 수 있다',
      go: function* (x, fx) {
        if (x.foe.nat === '반골') {
          fx.say(`"사신이 칼을 차고 와서 겁을 주는구먼." 그가 웃으며 마당으로 내려섰다.`, 'act');
          const r = yield* fx.fight(x.foe, '사신 자리에서 뽑힌 칼', { rel: '원수' });
          if (!x.P.alive) return;
          if (fx.win(r)) { fx.fame(20); fx.nudge(1); fx.tie(x.foe, '원', '사신으로 가서 그를 꺾었다'); fx.say(`그가 무릎을 짚고 일어서지 못했다. 저쪽 문도들이 칼집을 쥔 채 나를 산문 밖까지 노려보았다.`, 'ok'); }
          else { fx.hurt(1, '사신으로 가서 맞았다'); fx.rep(x.myF.id, -5); fx.say(`흙바닥에 엎어진 채 서신이 짓밟히는 것을 보았다. 돌아가 무어라 아뢸지 그것부터 막막했다.`, 'ng'); }
        } else if (x.P.realm >= x.foe.realm || fx.check('의지', 55)) {
          fx.help(0.1); fx.rep(x.myF.id, 5); fx.tie(x.foe, '원', '사신으로 와서 으름장을 놓았다');
          fx.say(`${x.J(x.short(x.foe), '은는')} 내 눈을 오래 보다가 찻잔을 내려놓았다. "전하게. 우리도 피를 보고 싶지는 않다고." 그의 손끝이 조금 떨렸다.`, 'ok');
        } else {
          fx.infamy(5); fx.rep(x.myF.id, -4);
          fx.say(`그가 소리 내어 웃었다. "${x.myF.n}에는 사람이 이리도 없나." 그 웃음은 며칠 뒤 우리 산문에까지 전해졌다.`, 'ng');
        }
      } },
    { t: '저쪽이 정말 바라는 것을 떠본다', hint: '눈치가 있어야 속이 보인다',
      go: function* (x, fx) {
        if (x.seesTruth && x.truth) { fx.merit(20); fx.rep(x.myF.id, 4); fx.say(`찻잔이 몇 번 오가는 사이 말끝마다 같은 것이 걸렸다. ${x.truth} 돌아와 그대로 아뢰자 ${x.J(x.short(x.me), '이가')} 오래 생각에 잠겼다.`, 'ok'); }
        else if (fx.check('수읽기', 55)) { fx.merit(15); fx.later('arc.later.envoyMet', 3, { foe: x.foe, ok: 1 }); fx.say(`"말뚝은 핑계로군요." 내 말에 ${x.J(x.short(x.foe), '이가')} 처음으로 웃었다. "자네 쪽 ${x.short(x.me)}에게 전하게. 이름 세울 자리가 필요한 사람이 이쪽에도 있다고."`, 'ok'); }
        else fx.say(`그는 차만 따랐다. 날씨 이야기, 길 이야기만 오가다 해가 졌다.`, 'muted');
      } },
  ],
});

// ---------- 장터를 지킨다 ----------
E.push({
  id: 'arc.border.market', on: 'arc', k: ['경계'], st: [1, 2], side: 'mine', who: 'member', age: [16, 65],
  when: x => !!x.foeF && up(x.me) && !!x.foe,
  ask: '장터 어귀',
  text: x => `${x.arcPlace} 장터에 ${x.foeF.n} 사람들이 말뚝을 박고 자릿세를 따로 걷기 시작했다. ${x.J(x.short(x.me), '은는')} 나를 포함한 몇을 장터에 세웠다. "물건 하나 빼앗기지 마라. 다만 먼저 칼을 뽑지는 마라."`,
  opts: [
    { t: '장터 어귀를 막고 선다', hint: '저쪽이 밀고 들어오면 싸움이 된다',
      go: function* (x, fx) {
        if (x.P.realm >= x.foe.realm + 1) { fx.fame(15); fx.help(0.1); fx.say(`수금꾼들이 어귀에서 걸음을 멈췄다. 앞선 자가 내 허리춤의 칼과 얼굴을 번갈아 보더니 말없이 돌아섰다. 그날 장은 해 질 때까지 조용했다.`, 'ok'); return; }
        const r = yield* fx.fight(fx.npc(`${x.foeF.n}의 수금꾼`, [0, 2], x.foeF.id), '장터 어귀');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(15); fx.help(0.1); fx.rep(x.myF.id, 6); fx.say(`수금꾼이 엎어진 좌판 사이로 굴렀다. 상인들이 숨죽이고 보다가 하나둘 다시 물건을 펼쳤다.`, 'ok'); }
        else { fx.hurt(1, '장터를 지키다 다쳤다'); fx.nudge(1); fx.say(`밀려나는 사이 좌판 몇이 뒤집혔다. 상인들은 그날로 저쪽에 자릿세를 냈다.`, 'ng'); }
      } },
    { t: '상인들을 달래 하루 장을 닫게 한다', hint: '피는 피하지만 상인들이 원망한다',
      go: function* (x, fx) {
        if (fx.check('풍모', 50)) { fx.nudge(-1); fx.say(`"하루 장사 접는 게 좌판 부서지는 것보다는 낫소." 상인들이 투덜대며 짐을 쌌다. 빈 장터에 온 수금꾼들은 걷을 데가 없어 침만 뱉고 갔다.`, 'ok'); }
        else { fx.rep(x.myF.id, -3); fx.say(`비단 장수 하나가 끝내 좌판을 폈다. 저녁에 그의 가게 앞에서 깨진 독과 핏자국을 보았다.`, 'ng'); }
      } },
    { t: '저쪽 수금꾼과 몫을 나눠 장터를 넘긴다', hint: '내 쪽에 알려지면 탈이 난다',
      go: function* (x, fx) {
        if (x.foe.nat === '강직') { fx.tie(x.foe, '원', '내 편 몫을 걸고 그쪽 수금꾼과 흥정하려 했다'); fx.say(`흥정 이야기는 그날 밤 ${x.short(x.foe)}에게까지 올라갔다. 그가 보낸 답은 짧았다. "제 편을 파는 자와는 말을 섞지 않는다."`, 'ng'); return; }
        fx.nudge(-1); fx.mem('marketDeal');
        if (fx.check('지략', 55)) { fx.money(2); fx.say(`장부 두 권에 숫자가 따로 적혔다. 장터는 조용해졌고 내 주머니는 무거워졌다. 누구도 묻지 않았다.`, 'muted'); }
        else { fx.rep(x.myF.id, -8); fx.say(`사흘 뒤 ${lex(x.myF).sr} 하나가 내 앞에 은자 꾸러미를 던졌다. "이 돈이 어디서 났는지 ${x.short(x.me)} 앞에서 말해 봐라." 꾸러미는 그 길로 ${x.short(x.me)}에게 넘어갔다.`, 'ng'); }
      } },
  ],
});

// ---------- 두 쪽의 자릿세에 끼인 장사꾼 ----------
E.push({
  id: 'arc.border.twoDues', on: 'arc', k: ['경계'], st: [0, 1, 2], side: 'near', who: 'free', age: [16, 80],
  when: x => !!x.B && x.near <= 50,
  ask: '두 번 내는 자릿세',
  text: x => `${x.arcPlace} 장터에 좌판을 낸 지 오래다. 아침에는 ${x.A.n} 사람이, 해 질 녘에는 ${x.B.n} 사람이 와서 저마다 자릿세를 내라고 했다. "저쪽에 낸 돈은 우리가 모르는 돈이다."`,
  opts: [
    { t: '두 쪽에 다 낸다', hint: '장사는 하지만 남는 게 없다', if: x => rich(x, 2),
      go: function* (x, fx) {
        fx.money(-2);
        if (hard(x.pa)) fx.say(`다음 달 ${x.A.n} 쪽 수금꾼이 값을 올려 불렀다. "두 번 낼 돈이 있으면 우리한테 더 낼 돈도 있겠지." 두 번 낸 것이 소문이 난 모양이었다.`, 'ng');
        else fx.say(`주머니는 가벼워졌지만 좌판은 무사했다. 옆자리 장수가 혀를 찼다. "그렇게 내다간 겨울 못 넘기오."`, 'muted');
      } },
    { t: x => `${x.A.n} 쪽에만 낸다`, hint: '다른 쪽 눈 밖에 난다',
      go: function* (x, fx) {
        fx.money(-1);
        if (x.pb && x.pb.nat === '인선') fx.say(`저녁에 온 ${x.B.n} 사람이 내 좌판에 붙은 표식을 보고 한숨을 쉬었다. "장사꾼이 무슨 죄겠나." 그는 그냥 지나갔다.`, 'ok');
        else if (hard(x.pb)) { fx.hurt(1, '자릿세 때문에 맞았다'); fx.money(-1); fx.say(`저녁에 온 사내들이 좌판을 발로 걷어찼다. "저쪽 개가 되었으면 개값을 치러야지." 흩어진 물건을 줍는 손등을 밟혔다.`, 'ng'); }
        else fx.say(`저녁에 온 사내가 표식을 떼어 내 앞에 구겨 던졌다. "다음엔 이걸로 안 끝난다." 그는 그렇게만 말하고 갔다.`, 'muted');
      } },
    { t: '장사꾼들과 함께 이름을 적어 관아에 호소한다', hint: '앞장선 사람이 먼저 맞는다',
      go: function* (x, fx) {
        const lit = fx.check('학식', 55);
        if (lit || fx.check('풍모', 50)) { fx.nudge(-1); fx.fame(10); fx.say(`${lit ? '글을 아는 내가 소장을 썼다.' : '내가 앞장서 장사꾼들의 도장을 받았고, 소장은 서당 훈장이 대신 썼다.'} 현령이 장터에 방을 붙였고, 두 쪽 수금꾼들이 한동안 낮에는 발길을 끊었다. 장사꾼들이 내 좌판에 떡 한 접시를 놓고 갔다.`, 'ok'); }
        else { fx.hurt(1, '소장을 냈다가 맞았다'); fx.say(`소장이 현령 책상에 닿기도 전에 ${x.A.n} 쪽에 말이 샜다. 그날 밤 골목에서 몽둥이를 든 사내들이 내 이름을 불렀다.`, 'ng'); fx.later('arc.later.reprisal', 1, { p: x.pa, why: '관아에 소장을 올린 일' }); }
      } },
    { t: '좌판을 거두고 다른 장으로 옮긴다', hint: '',
      go: function* (x, fx) { fx.money(-1); fx.say(`이틀 거리의 작은 장으로 옮겼다. 손님은 반으로 줄었지만, 아침저녁으로 문 앞에 서는 사람은 없었다.`, 'muted'); } },
  ],
});

// ---------- 누가 먼저 칼을 뽑았는가 ----------
E.push({
  id: 'arc.border.testify', on: 'arc', k: ['경계', '수탈'], st: [2], side: 'near', age: [14, 80], plain: true,
  when: x => !!x.B && x.near <= 12 /* 그 거리에 있었던 사람의 이야기다. 그 고을에 살아야 한다 */ && up(x.pa) && up(x.pb),
  ask: '증언',
  text: x => `${x.arcPlace}에서 피가 난 날 나도 그 거리에 있었다. 국수를 먹고 있었다. 이튿날 ${x.A.n} 사람이 와서 물었다. 누가 먼저 뽑았느냐고. 낮에는 ${x.B.n} 사람이 와서 같은 것을 물었다. 저녁에는 국숫집 주인이 왔다. 그는 묻지 않았다. "나는 부엌에 있었다고 했네. 자네도 뭘 먹느라 못 봤다고 하게. 우리는 여기서 계속 살아야 하니까."`,
  opts: [
    { t: '두 쪽을 한자리에 불러 본 대로 말한다', hint: '본 것이 또렷해야 한다',
      go: function* (x, fx) {
        if (!(x.seesTruth || fx.check('정신력', 50))) { fx.say('국수 그릇이 엎어진 것이 먼저였는지 칼이 먼저였는지, 말을 하다 보니 엉켰다. 두 쪽 사람이 번갈아 되물을수록 더 엉켰다. 둘이 처음으로 뜻이 맞아 나란히 고개를 저으며 돌아갔다.', 'muted'); return; }
        fx.fame(10);
        if (x.pa.nat === '강직') { fx.nudge(-1); fx.say(`${x.A.n} 쪽 어린 무사가 먼저 뽑았다. 등 뒤에서 그릇 깨지는 소리에 놀라서였다. 그 말까지 다 했다. ${x.J(x.short(x.pa), '은는')} 한참 말이 없다가 그 무사를 불렀다. 아이가 울면서 그렇다고 했다. 싸움이 그릇 하나에서 났다는 것을 그제야 다들 알았다.`, 'ok'); }
        else if (hard(x.pa)) { fx.tie(x.pa, '원', '그쪽이 먼저 칼을 뽑았다고 증언했다'); fx.say(`${x.A.n} 쪽이 먼저 뽑았다고 말했다. ${x.J(x.short(x.pa), '이가')} 내 앞에 와서 국수 그릇을 집어 들었다. 그날 먹은 것이 이 그릇이냐고 물었다. 그렇다고 하자 바닥에 떨어뜨렸다. "잘 보게. 이번에는 누가 깼는지."`, 'ng'); fx.later('arc.later.reprisal', 2, { p: x.pa, why: '먼저 칼을 뽑은 쪽을 짚은 일' }); }
        else fx.say(`${x.A.n} 쪽이 먼저 뽑았다고 말했다. 두 쪽이 그 말을 받아 적었다. 나중에 두 종이를 다 볼 일이 있었다. 한쪽에는 「먼저 뽑았다」, 다른 쪽에는 「먼저 뽑을 수밖에 없었다」고 적혀 있었다. 뒤의 말은 내가 한 적이 없었다.`, 'act');
      } },
    { t: '이긴 쪽 사람이 바라는 대로 말해 준다', hint: '돈은 생기지만 원한도 생긴다',
      go: function* (x, fx) {
        const lo = loseP(x), wi = winP(x);
        fx.money(2); fx.infamy(5);
        if (!lo || !up(lo)) { fx.say('이긴 쪽 사람이 내 손에 은자를 쥐여 주었다. 진 쪽에서는 따질 사람도 남지 않았다. 국숫집 주인이 내 그릇에 고기를 얹지 않았다. 못 봤다고 하라고 했지 지어내라고는 하지 않았다는 것이다.', 'muted'); return; }
        const paid = `${wi ? `${x.fn(wi.fid)} 사람이` : '이긴 쪽 사람이'} 내 손에 은자를 쥐여 주었다. `;
        if (lo.nat === '인선') fx.say(`${paid}${x.J(x.short(lo), '은는')} 내 말을 다 듣고 고개만 끄덕였다. 국수는 다 먹었느냐고 물었다. 무슨 뜻인지 몰라 그렇다고 했다. 그날 그 거리에서 다 먹은 그릇은 없었다. 그도 거기 있었던 것이다.`, 'muted');
        else { fx.tie(lo, '원', '거짓 증언을 했다'); if (wi) fx.tie(wi, '은', '유리한 증언을 해 주었다'); fx.say(`${paid}${x.J(x.short(lo), '이가')} 그 은자를 보여 달라고 했다. 뒤집어 보고 도로 주었다. "우리 쪽에서 죽은 녀석이 스물한 살이었네. 한 냥이 조금 안 되는군." 그러고는 내 이름을 두 번 물었다.`, 'ng'); if (hard(lo)) fx.later('arc.later.reprisal', 2, { p: lo, why: '거짓 증언을 한 일' }); }
      } },
    { t: '"국수를 먹느라 못 보았소."', hint: '',
      go: function* (x, fx) {
        if (hard(x.pb)) fx.say(`${x.B.n} 쪽 사내가 국숫집에 들어가 그날 앉았던 자리에 앉아 보았다. 거리가 훤히 보이는 자리였다. 그는 돌아와서 문을 세게 닫고 갔다. 국숫집 주인이 그 자리의 탁자를 벽 쪽으로 돌려놓았다.`, 'muted');
        else fx.say('두 쪽 다 더 묻지 않았다. 그럴 줄 알았다는 얼굴이었다. 그날 저녁 국숫집 주인이 고기를 두 점 더 얹어 주었다. 고기는 질겼다. 다 씹는 데 오래 걸렸다.', 'muted');
      } },
  ],
});

// ---------- 땅이 넘어간 뒤, 진 쪽 집안 ----------
E.push({
  id: 'arc.border.landChanged', on: 'arc', k: ['경계', '수탈'], st: [3], age: [18, 80], plain: true,
  when: x => x.done && x.how === '결판' && !!winF(x) && !!loseF(x) && (x.side === 'mine' || x.near <= 50) && !(G.LIFE.indoors && G.LIFE.indoors(x.P)), // 우리 집 문 앞의 일이라 산문 안에는 오지 않는다
  ask: '세간을 파는 집',
  text: x => `${x.arcPlace}의 일이 ${x.J(winF(x).n, '이가')} 이기는 것으로 끝나고 사흘 뒤였다. 물러난 ${loseF(x).n} 쪽에서 장터 장부를 맡던 집이 길에 세간을 내놓았다. 안주인이 궤짝을 하나 끌고 우리 집 문까지 왔다. 떠날 노잣돈이 모자란다고 했다. 어린 아들이 궤짝 위에 올라앉아 내려오지 않았다. 안주인이 아무리 달래도 이것만은 팔지 말라고 했다.`,
  opts: [
    { t: '제값을 치르고 궤짝을 산다', hint: '돈이 든다', if: x => rich(x, 2),
      go: function* (x, fx) {
        fx.money(-2); fx.fame(10);
        const k = yield* fx.ask('궤짝 밑바닥', '저녁에 닦다가 밑판이 들떠 있는 것을 보았다. 장부가 한 권 들어 있었다. 지난 열 해 동안 장터에서 누가 어느 쪽에 얼마를 냈는지 다 적혀 있었다. 이긴 쪽이 알면 두 번 걷을 이름과, 진 쪽에 몰래 외상을 준 이름들이었다. 아이가 왜 내려오지 않았는지 알 것 같았다.', ['장부를 태운다', '모자를 뒤쫓아 장부를 돌려준다']);
        fx.say(k === 0 ? '한 장씩 넣었다. 국숫집, 대장간, 우리 옆집 이름이 말려 올라갔다. 궤짝은 튼튼한 것이어서 오래 썼다. 옆집 사람이 그 궤짝을 보고 어디서 났느냐고 물었다. 샀다고 하자 그는 한참 말이 없다가, 그날 저녁 무를 한 단 가져왔다.' : '나루에서 따라잡았다. 안주인은 장부를 받지 않고 강물에 던졌다. 아이가 소리를 질렀다. 아버지가 지키라고 했다는 것이다. 안주인이 아이를 안고 말했다. "네가 여기까지 지켰으니까 됐어." 배가 떠날 때 아이가 내게 손을 흔들었다. 마지못해 흔드는 것 같았다.', 'ok');
        if (myIs(x, winF(x))) { fx.rep(x.myF.id, -3); fx.say(`${lex(x.myF).sr} 하나가 그 집 세간을 들였느냐고 물었다. 진 쪽 사람한테 인심을 쓰는 것도 재주라며 혀를 찼다.`, 'muted'); }
      } },
    { t: '부르는 값의 반을 부른다', hint: '남는 장사지만 남는 눈이 있다',
      go: function* (x, fx) {
        fx.money(1); fx.infamy(5); fx.mem('boughtCheap');
        fx.say('안주인은 입술을 깨물고 고개를 끄덕였다. 아이를 안아 내리는데 아이가 궤짝 모서리를 놓지 않았다. 손가락을 하나씩 떼어 냈다. 며칠 뒤 되팔았다. 산 사람이 밑판에서 장부가 나왔다며 좋아했다. 그달에 장터 사람 여럿이 불려 갔다. 옆집도 불려 갔다. 내가 판 궤짝이라는 것을 그 집에서 알게 되는 데는 오래 걸리지 않았다.', 'muted');
      } },
    { t: '짐을 맡아 주고 떠날 날까지 우리 집에 묵게 한다', hint: '새 주인의 눈에 띌 수 있다',
      go: function* (x, fx) {
        if (myIs(x, winF(x))) { fx.rep(x.myF.id, -6); fx.say(`${elder(x.myF)} 하나가 나를 불렀다. 그 집 바깥양반이 우리 ${lex(x.myF).bros}을 몇이나 다치게 했는지 아느냐고 물었다. 모자는 그날 밤 떠났다. 광에는 궤짝만 남았다. 밑판이 뜯겨 있었다. 무엇이 들어 있었는지는 모른다.`, 'ng'); }
        else if (fx.check('지략', 50)) { fx.fame(10); fx.say('광 앞에 장작을 쌓아 두었다. 열흘 뒤 새벽에 모자는 먼 친척이 있다는 고을로 떠났다. 떠나기 전에 아이가 궤짝에서 장부를 꺼내 아궁이에 넣었다. 다 탈 때까지 쪼그려 앉아 지켜보았다. 장터에서는 그해에 아무도 불려 가지 않았다.', 'ok'); }
        else { fx.money(-1); fx.say(`${winF(x).n} 사람들이 문 앞에 와서 그 집 식구를 내놓으라고 했다. 장부를 찾는다고 했다. 은자를 쥐여 주고서야 돌아갔다. 광에 가 보니 아이가 궤짝 속에 들어가 숨어 있었다. 모자는 그 밤으로 떠났다. 궤짝은 둘이 메고 갔다.`, 'ng'); }
      } },
  ],
});

// ---------- 주막의 불씨 ----------
E.push({
  id: 'arc.border.spark', on: 'arc', k: ['경계'], st: [0], side: 'mine', who: 'member', age: [14, 50],
  when: x => !!x.foeF && !!x.foe,
  ask: '주막의 시비',
  text: x => `${x.arcPlace} 주막에서 ${x.J(lex(x.myF).mate, '이가')} 술에 취해 ${x.foeF.n} 사람과 시비가 붙었다. 땅 일로 두 집 사이가 서늘해지던 참이었다. 그의 손이 칼자루로 갔다.`,
  opts: [
    { t: x => `${x.J(lex(x.myF).jr, '을를')} 끌고 나온다`, hint: '그의 체면은 구긴다',
      go: function* (x, fx) {
        if (fx.check('체력', 45) || fx.check('순발', 45)) {
          fx.nudge(-1);
          if (x.foe.nat === '인선') { fx.tie(x.foe, '빚', '그가 주막 술값을 대신 치러 주었다'); fx.say(`${x.J(lex(x.myF).jr, '을를')} 둘러메고 나왔다. 이튿날 ${x.J(x.nm(x.foe), '이가')} 사람을 보내 주막 술값을 대신 치렀다는 전갈을 남겼다.`, 'ok'); }
          else fx.say(`${x.J(lex(x.myF).jr, '을를')} 둘러메고 나왔다. 등 뒤에서 저쪽 사람들이 비웃었지만, 그날 밤 칼은 뽑히지 않았다.`, 'ok');
        } else { fx.rep(x.myF.id, -2); fx.say(`${x.J(lex(x.myF).jr, '이가')} 내 손을 뿌리쳤다. "${x.J(lex(x.myF).sr, '은는')} 저놈들 편이오?" 저쪽 사람들이 낄낄거리는 사이 그는 술상을 엎고 혼자 나가 버렸다.`, 'ng'); }
      } },
    { t: x => `${lex(x.myF).jr} 곁에 서서 맞선다`, hint: '불씨가 불이 된다',
      go: function* (x, fx) {
        const r = yield* fx.fight(fx.npc(`${x.foeF.n}의 젊은 무사`, [0, 1], x.foeF.id), '주막');
        if (!x.P.alive) return;
        fx.nudge(1);
        if (fx.win(r)) { fx.fame(10); fx.mem('sparkFight'); fx.say(`상대가 탁자 너머로 나가떨어졌다. ${x.J(lex(x.myF).jr, '이가')} 환호했지만, 주막 주인은 깨진 그릇을 세며 우리 둘을 원망스럽게 보았다.`, 'ok'); }
        else { fx.hurt(1, '주막 싸움에서 다쳤다'); fx.say(`${x.J(lex(x.myF).jr, '을를')} 감싸다 이마가 찢어졌다. 저쪽 사람들은 주막 문을 나서며 우리 ${lex(x.myF).us} 이름을 크게 불렀다.`, 'ng'); }
      } },
    { t: '저쪽 사람에게 먼저 술을 사며 사과한다', hint: '상대가 받아 줘야 한다',
      go: function* (x, fx) {
        if (x.foeF.t === '마') { fx.infamy(5); fx.say(`"사과는 약한 자의 말이다." 저쪽 사내가 내 잔을 바닥에 쏟았다. ${x.J(lex(x.myF).jr, '은는')} 나를 보며 이를 갈았다.`, 'ng'); }
        else if (fx.check('풍모', 45)) { fx.nudge(-1); fx.rep(x.myF.id, -1); fx.say(`저쪽 사내가 잔을 받아 들고 한참 보다가 비웠다. "어린놈 술버릇이야 우리 쪽에도 있지." ${x.J(lex(x.myF).jr, '은는')} 돌아오는 길 내내 투덜거렸다.`, 'ok'); }
        else fx.say(`잔은 받았지만 말은 받지 않았다. 저쪽 사람들은 술값도 내지 않고 일어섰다.`, 'muted');
      } },
  ],
});

// ---------- 징발: 짐꾼을 모으러 왔다 ----------
E.push({
  id: 'arc.border.conscript', on: 'arc', k: ['경계', '수탈'], st: [1, 2], side: 'near', who: 'free', age: [15, 45],
  when: x => !!x.B && x.near <= 45,
  ask: '짐꾼 징발',
  text: x => `${x.B.n} 사람들이 마을에 와서 장정들을 불러 모았다. ${x.arcPlace} 일로 짐을 지고 화살을 나를 손이 모자란다고 했다. 촌장이 명단을 보다가 내 이름을 불렀다.`,
  opts: [
    { t: '짐꾼으로 따라간다', hint: '품삯은 받지만 칼밭에 선다',
      go: function* (x, fx) {
        if (!fx.check('체력', 45)) { fx.hurt(1, '짐꾼으로 갔다가 다쳤다'); fx.say(`밤길에 화살 짐을 지고 비탈을 오르다 굴렀다. 다리를 절며 돌아왔다. 품삯은 반만 받았다.`, 'ng'); return; }
        if (hard(x.pb)) fx.say(`보름을 짐을 졌다. 끝나는 날 ${x.B.n} 사람이 말했다. "목숨 붙여 돌려보내는 게 품삯이다." 빈손으로 돌아왔다.`, 'muted');
        else { fx.money(1); fx.say(`보름을 짐을 졌다. 칼 소리가 가까워지면 짐을 내려놓고 엎드렸다. 끝나는 날 받은 은자 한 닢이 손바닥에서 무거웠다.`, 'ok'); }
      } },
    { t: '대신 갈 사람의 품삯을 낸다', hint: '돈이 든다', if: x => rich(x, 1),
      go: function* (x, fx) { fx.money(-1); fx.say(`이웃 마을 떠돌이가 은자 한 닢을 받고 내 대신 짐을 졌다. 그가 돌아왔는지는 끝내 듣지 못했다.`, 'muted'); } },
    { t: '뒷산으로 숨는다', hint: '붙잡히면 더 험하게 끌려간다',
      go: function* (x, fx) {
        if (fx.check('순발', 45)) fx.say(`사흘을 숯 굽는 움막에서 지냈다. 내려오니 장정들은 이미 떠난 뒤였다. 촌장은 나를 보고도 모른 척했다.`, 'ok');
        else { fx.hurt(1, '숨었다가 붙잡혀 맞았다'); fx.say(`이틀째 저녁 연기를 보고 찾아온 사내들에게 붙잡혔다. 매를 맞고 끌려가 남들보다 무거운 짐을 졌다.`, 'ng'); }
      } },
  ],
});

// =====================================================================
// 수탈: 곡간이 빈 사파가 남의 고을을 털고, 지키는 쪽이 맞선다
// =====================================================================

// ---------- 헛간의 쌀자루 ----------
E.push({
  id: 'arc.levy.hideGrain', on: 'arc', k: ['수탈'], st: [1, 2], side: 'near', who: 'free', age: [14, 80], plain: true,
  when: x => !!x.B && x.near <= 50,
  ask: '헛간의 쌀자루',
  text: x => `${x.A.n} ${lex(x.A).grunt}들이 마을을 돌며 곡식을 거두었다. 옆집 노인이 밤에 자루를 지고 와 우리 헛간에 넣었다. "쌀이 아니야. 볍씨야. 이걸 먹으면 내년이 없어." 이튿날 ${lex(x.A).grunt} 하나가 마당에 들어왔다. 헛간 앞에서 걸음을 멈추고 땅을 내려다보았다. 문턱까지 낟알이 한 줄로 떨어져 있었다. 그가 한 알을 주워 손바닥에 놓았다. 오래 보았다. 손이 농사짓던 손이었다.`,
  opts: [
    { t: '"쥐가 물어 간 겁니다." 하고 발로 낟알을 덮는다', hint: '들키면 매를 맞는다',
      go: function* (x, fx) {
        if (fx.check('지략', 50) || fx.check('풍모', 55)) { fx.mem('hidGrain'); fx.say('그는 낟알을 손가락으로 비벼 껍질을 보았다. 볍씨인 것을 안 얼굴이었다. "쥐가 많군." 문밖에서 다른 사내가 뭐가 있느냐고 소리쳤다. 그가 아무것도 없다고 대답했다. 나가면서 남은 낟알을 신발로 쓸어 헛간 밑으로 넣었다. 봄에 노인의 논이 그 고을에서 제일 먼저 푸르렀다.', 'ok'); return; }
        fx.hurt(1, '쌀자루를 숨기다 맞았다');
        if (hard(x.pa)) { fx.money(-1); fx.say('문밖에서 듣던 사내들이 들어왔다. 자루가 끌려 나왔다. 우리 집 곡식까지 퍼 갔다. 낟알을 주웠던 자가 뒤에 남아 자루에서 샌 볍씨를 보고 있었다. 한 줌쯤 되었다. 줍지도 밟지도 않고 갔다.', 'ng'); }
        else fx.say('뺨에서 불이 났다. 그가 자루를 끌어내다가 주둥이를 열어 보고 멈췄다. "이건 심는 건데." 문밖에서 재촉하는 소리가 났다. 그는 욕을 하며 자루를 졌다. 저녁에 담 밑에 한 되쯤 되는 볍씨가 쏟아져 있었다. 자루가 샌 모양이라고, 노인과 나는 그렇게 말하기로 했다.', 'ng');
      } },
    { t: '헛간 문을 열어 자루를 가리킨다', hint: '',
      go: function* (x, fx) { fx.mem('gaveGrain'); fx.say('그가 자루를 열어 보고 나를 보았다. 이게 뭔지 알고 주는 거냐고 물었다. 대답하지 않았다. 그는 자루를 지고 갔다. 이듬해 봄 노인의 논은 비어 있었다. 물만 찰랑거렸다. 개구리가 많이 울었다.', 'muted'); } },
    { t: '자루를 지고 뒷산으로 달아난다', hint: '발이 빨라야 한다',
      go: function* (x, fx) {
        if (fx.check('순발', 50)) { fx.fame(5); fx.say('뒷담을 넘었다. 바위틈에 자루를 넣고 숨을 죽였다. 쫓아온 발소리가 바위 앞에서 멎었다. 한참 그대로 있더니 다른 쪽으로 갔다. 자루에서 샌 낟알이 바위 앞까지 줄지어 있었다는 것은 내려올 때 보았다. 그가 못 보았을 리 없었다.', 'ok'); }
        else { fx.hurt(2, '쌀자루를 지고 달아나다 크게 맞았다'); fx.say('비탈에서 미끄러졌다. 자루가 터져 볍씨가 비탈에 쏟아졌다. 사내들은 자루 대신 나를 밟았다. 열흘을 누워 있었다. 이듬해 봄 그 비탈에 벼가 드문드문 돋았다. 물이 없어 여름을 넘기지는 못했다.', 'ng'); }
      } },
  ],
});

// ---------- 밀려드는 피란민 ----------
E.push({
  id: 'arc.levy.refugees', on: 'arc', k: ['수탈', '경계'], st: [2, 3], side: 'near', age: [16, 80],
  when: x => !!x.B && x.near <= 50 && x.near >= 5,
  ask: '처마 밑의 사람들',
  text: x => `${x.arcPlace}에서 피가 돈 뒤로 짐을 진 사람들이 내 사는 고을로 줄지어 들어왔다. 장터에서 좌판을 펴던 사람들이었다. 해가 지자 한 무리가 내 집 처마 밑에 자리를 폈다.`,
  opts: [
    { t: '솥을 걸고 밥을 짓는다', hint: '쌀이 든다', if: x => rich(x, 1),
      go: function* (x, fx) {
        fx.money(-1); fx.fame(15);
        if (x.P.realm >= 2) { fx.say(`밥을 푸는데 ${x.A.n} ${lex(x.A).grunt} 둘이 와서 빚진 놈이 섞여 있다며 사람을 내놓으라 했다. 내가 국자를 내려놓고 일어서자 그들은 서로 눈치를 보다 물러갔다.`, 'ok'); }
        else if (rich(x, 4)) { fx.money(-1); fx.say(`솥을 사흘 동안 걸었다. 떠나는 날 늙은 대장장이가 손수 벼린 부엌칼 하나를 두고 갔다.`, 'ok'); }
        else fx.say(`쌀독 바닥이 보일 때까지 밥을 지었다. 하룻밤뿐이었지만 아이들이 처마 밑에서 잠들었다.`, 'ok');
      } },
    { t: '구휼하는 곳으로 가는 길을 일러 준다', hint: '',
      go: function* (x, fx) {
        if (x.B.t === '정') fx.say(`${x.B.n}에서 성 밖에 죽을 쑤는 솥을 걸었다는 말을 전해 주었다. 사람들이 고맙다며 길을 떠났다.`, 'ok');
        else fx.say(`관아로 가는 길을 일러 주었다. 며칠 뒤 그 사람들이 구휼소 문 앞에서 쫓겨났다는 말을 들었다.`, 'muted');
      } },
    { t: '문을 걸어 잠근다', hint: '',
      go: function* (x, fx) { fx.mem('shutRefugees'); fx.say(`빗장을 질렀다. 밤새 아이 울음소리가 처마 밑에서 들렸다. 아침에 나가 보니 닭장 문이 열려 있었다.`, 'muted'); } },
  ],
});

// ---------- 수금하러 가는 사파 졸개 ----------
E.push({
  id: 'arc.levy.collector', on: 'arc', k: ['수탈'], st: [0, 1], side: 'mine', who: 'member', age: [16, 60],
  when: x => myIs(x, x.A) && up(x.me),
  ask: '장부 끝의 이름',
  text: x => `곡간이 빈 ${x.A.n}에서 ${x.J(x.short(x.me), '이가')} 나에게 장부 한 권을 넘겼다. ${x.arcPlace} 거리 가게들에서 이달 몫을 받아 오라는 것이었다. 장부 맨 끝의 국숫집 늙은이는 벌써 두 달째 몫을 못 내고 있었다.`,
  opts: [
    { t: '장부대로 다 받아 낸다', hint: '공은 남고 악명도 남는다',
      go: function* (x, fx) {
        fx.merit(10); fx.infamy(10);
        if (hard(x.me)) { fx.rep(x.myF.id, 5); fx.say(`국숫집 늙은이의 솥까지 들고 왔다. ${x.J(x.short(x.me), '이가')} 장부를 덮으며 웃었다. "그래야 우리 사람이지. 정에 무른 놈은 칼도 무르다."`, 'act'); }
        else fx.say(`국숫집 늙은이가 동전을 한 닢씩 세어 내밀었다. 손이 떨려 두 번 떨어뜨렸다. 받은 돈은 장부와 맞았다.`, 'act');
      } },
    { t: '늙은이 몫을 내 돈으로 메운다', hint: '윗선이 알면 무르다는 말을 듣는다', if: x => rich(x, 1),
      go: function* (x, fx) {
        fx.money(-1); fx.mem('noodleKindness');
        if (hard(x.me) && !fx.check('지략', 50)) { fx.rep(x.myF.id, -5); fx.say(`어찌 알았는지 ${x.J(x.short(x.me), '이가')} 나를 불렀다. "네 주머니로 남의 빚을 갚아 주면 다음 달엔 누가 내겠느냐." 그는 국숫집 몫을 곱절로 적었다.`, 'ng'); }
        else fx.say(`장부는 맞았다. 그날 저녁 국숫집 늙은이가 말없이 국수 한 그릇을 내 앞에 놓았다. 고명이 넘치게 얹혀 있었다.`, 'ok');
      } },
    { t: '걷은 돈에서 몫을 슬쩍 챙긴다', hint: '들키면 제 편의 법이 기다린다',
      go: function* (x, fx) {
        if (fx.check('지략', 55)) { fx.money(2); fx.say(`장부의 숫자 몇을 고쳐 적었다. 내 허리춤이 묵직해졌다. 이 바닥에서는 다들 그렇게 산다고 스스로 말했다.`, 'muted'); }
        else { fx.hurt(1, '몫을 챙기다 걸려 맞았다'); fx.rep(x.myF.id, -10); fx.tie(x.me, '원', '걷은 돈에 손을 댔다'); fx.say(`${x.J(x.short(x.me), '이가')} 장부를 내 얼굴에 던졌다. "${lex(x.myF).bros.replace(/들$/, '')} 몫에 손을 대?" 그날 밤 나는 ${gateOf(x.myF)} 마당에서 매를 맞았다.`, 'ng'); }
      } },
  ],
});

// ---------- 고을을 지키는 쪽 ----------
E.push({
  id: 'arc.levy.defend', on: 'arc', k: ['수탈'], st: [1, 2], side: 'mine', who: 'member', age: [16, 65],
  when: x => !!x.B && myIs(x, x.B) && up(x.me) && !!x.foe,
  ask: '객잔의 밤',
  text: x => `${x.A.n} 패거리가 ${x.arcPlace} 상인들에게 손을 뻗쳤다. ${x.J(x.short(x.me), '은는')} 나를 장터 객잔에 머물게 하며 일렀다. "저들이 오면 우리가 여기 있다는 걸 보여 줘라." 사흘째 밤, 객잔 문이 거칠게 열렸다.`,
  opts: [
    { t: '칼을 뽑고 일어선다', hint: '싸움이 된다',
      go: function* (x, fx) {
        const r = yield* fx.fight(fx.npc(`${x.A.n}의 수금꾼`, [0, 2], x.A.id), '장터 객잔');
        if (!x.P.alive) return;
        if (fx.win(r)) {
          fx.fame(20); fx.help(0.15); fx.rep(x.myF.id, 6);
          if (hard(x.foe)) { fx.say(`수금꾼들이 문밖으로 굴러 나갔다. 이튿날 객잔 문기둥에 ${x.A.n}의 표식이 박힌 비수가 꽂혀 있었다.`, 'ok'); fx.later('arc.later.reprisal', 2, { p: x.foe, why: '객잔에서 수금꾼들을 쓰러뜨린 일' }); }
          else fx.say(`수금꾼들이 문밖으로 굴러 나갔다. 객잔 주인이 그날 밤 술값을 받지 않았다.`, 'ok');
        } else { fx.hurt(2, '객잔에서 크게 다쳤다'); fx.nudge(1); fx.say(`탁자 사이에 쓰러진 채 그들이 장부를 들고 나가는 것을 보았다. 객잔 주인은 그달부터 저쪽에 값을 냈다.`, 'ng'); }
      } },
    { t: '객잔 주인과 짜고 술에 약을 탄다', hint: '이기기는 쉬워도 뒷말이 남는다',
      go: function* (x, fx) {
        if (!fx.check('지략', 55)) { fx.hurt(1, '약이 들통나 싸움이 났다'); fx.say(`첫 잔을 든 사내가 냄새를 맡고 잔을 던졌다. 객잔이 뒤집혔고 주인은 다리를 다쳤다.`, 'ng'); return; }
        fx.merit(15); fx.help(0.1);
        if (x.myF.t === '정' && x.me.nat === '강직') { fx.rep(x.myF.id, -3); fx.say(`잠든 패거리를 꽁꽁 묶어 ${gateOf(x.myF)}에 넘겼다. ${x.J(x.short(x.me), '은는')} 그들을 내려다보며 얼굴을 찌푸렸다. "이긴 건 이긴 것이나, 우리가 약을 써서야."`, 'act'); }
        else fx.say(`잠든 패거리를 꽁꽁 묶어 ${gateOf(x.myF)}에 넘겼다. 칼 한 번 뽑지 않고 끝난 밤이었다.`, 'ok');
      } },
    { t: '말로 돌려보낸다', hint: '경지나 말솜씨가 받쳐 줘야 한다',
      go: function* (x, fx) {
        if (x.P.realm >= x.foe.realm) { fx.fame(10); fx.say(`앞선 사내가 내 눈을 마주 보고 한 걸음 물러섰다. "오늘은 술이나 마시러 왔소." 그들은 정말 술만 마시고 갔다.`, 'ok'); }
        else if (fx.check('풍모', 55)) { fx.nudge(-1); fx.say(`"여기서 피를 보면 두 집 다 손해요." 사내들이 서로 눈짓하더니 장부를 접었다. 그날 밤은 그렇게 넘어갔다.`, 'ok'); }
        else { fx.rep(x.myF.id, -4); fx.say(`"말이 많은 걸 보니 칼이 짧은가 보군." 사내들이 객잔 술독을 깨고 웃으며 나갔다.`, 'ng'); }
      } },
  ],
});

// ---------- 객잔에서 들은 말 ----------
E.push({
  id: 'arc.levy.innWord', on: 'arc', k: ['수탈', '경계'], st: [1, 2], side: 'near', who: 'free', age: [14, 70], plain: true,
  when: x => !!x.B && x.near <= 45,
  ask: '뒷문의 손님',
  text: x => `${x.arcPlace} 객잔에서 일을 거들던 때였다. 밤마다 구석 자리에 ${x.A.n} 사내들이 앉아 장터 어디를 언제 칠지 떠들었다. 그릇을 나르다 보면 다 들렸다. 하루는 뒷문에 ${x.B.n} 사람이 와서 들은 것을 팔라고 했다. 은자를 보여 주었다. 돌아서는데 부엌 문틈에 객잔 집 딸이 서 있었다. 구석 자리의 막내 사내가 올 때마다 웃는 얼굴이 되는 아이였다.`,
  opts: [
    { t: '들은 날짜와 골목을 뒷문에 말해 준다', hint: '돈은 되지만 들키면 끝이다',
      go: function* (x, fx) {
        fx.money(1); fx.help(0.1, x.B.id);
        if (fx.check('지략', 50)) fx.say('골목 이름은 하나만 틀리게 말했다. 사내들이 지나갈 길이 아니라 돌아올 길이었다. 사흘 뒤 그들은 빈손으로 돌아와 술상을 엎었다. 다친 사람은 없었다. 막내가 투덜거리며 만두를 시켰고, 객잔 집 딸이 두 개를 더 얹어 주었다. 나를 한 번 보았다. 아무 말도 하지 않았다.', 'ok');
        else { fx.say(`사흘 뒤 구석 자리에 빈 의자가 하나 생겼다. 막내의 자리였다. 객잔 집 딸이 그 앞에 만두를 놓았다가 치웠다. 그날 밤 취한 ${lex(x.A).grunt} 하나가 뒷문 쪽을 오래 보고 있었다. 딸이 무슨 말을 했는지는 묻지 못했다.`, 'ng'); fx.later('arc.later.reprisal', 1, { p: x.pa, why: '객잔에서 들은 말을 저쪽에 넘긴 일' }); }
      } },
    { t: '"그릇 소리밖에 못 들었소." 하고 뒷문을 닫는다', hint: '',
      go: function* (x, fx) { fx.say('며칠 뒤 장터 한쪽이 탔다. 들은 날짜, 들은 골목이었다. 그 밤에 나는 설거지를 하고 있었다. 하늘이 붉은 것을 보고도 그릇을 마저 닦았다. 객잔 집 딸이 옆에서 마른행주질을 했다. 둘 다 창 쪽을 보지 않았다.', 'muted'); } },
    { t: '구석 자리에 술을 놓으며 "뒷문에 귀가 있소." 하고 일러 준다', hint: '이 고을 사람들 눈 밖에 난다',
      go: function* (x, fx) {
        fx.money(1); fx.help(0.1, x.A.id);
        if (x.pa && x.pa.nat !== '반골') fx.tie(x.pa, '은', '엿듣는 자가 있다고 귀띔해 주었다');
        if (fx.check('지략', 50)) fx.say('사내들은 떠들기를 그치고 자리를 옮겼다. 막내가 내 앞치마에 은자를 넣고 갔다. 장터를 치는 날이 바뀌었는지 그만두었는지는 모른다. 그 뒤로 객잔에서는 아무도 큰 소리로 말하지 않았다. 객잔 집 딸이 심심하다고 했다.', 'muted');
        else { fx.infamy(5); fx.say('뒷문에 왔던 사람이 이튿날 개천에서 나왔다. 장터 사람들이 나를 보면 말을 멈췄다. 누가 객잔 문에 개를 그려 놓았다. 주인이 말없이 물걸레로 지웠다. 다음 날 또 그려져 있었다.', 'ng'); }
      } },
  ],
});

// ---------- 새 주인의 자릿세 ----------
E.push({
  id: 'arc.levy.newMasters', on: 'arc', k: ['수탈', '경계'], st: [3], side: 'near', who: 'free', age: [16, 80],
  when: x => x.done && x.how === '결판' && !!winF(x) && x.near <= 50,
  ask: '문에 붙은 표식',
  text: x => `${x.arcPlace} 장터의 값은 이제 ${x.J(winF(x).n, '이가')} 거둔다. 새 수금꾼이 집집마다 문에 표식을 붙이고 다녔다. 내 집 문에도 붙었다.${winF(x).t === '사' ? ' 표식 아래에는 칼자국이 하나 그어져 있었다.' : ''}`,
  opts: [
    { t: '표식대로 값을 낸다', hint: '', if: x => rich(x, 1),
      go: function* (x, fx) {
        fx.money(-1);
        if (winF(x).t === '사') fx.say(`값을 냈다. 수금꾼이 은자를 깨물어 보고 웃었다. "다음 달엔 조금 더 무거울 거다." 장터 사람들은 모두 같은 말을 들었다.`, 'muted');
        else fx.say(`값을 냈다. 수금꾼이 장부에 내 이름을 적고 표식 옆에 도장을 찍었다. 적어도 이제는 한 번만 내면 되었다.`, 'muted');
      } },
    { t: '수금꾼에게 술을 대접하며 값을 깎는다', hint: '말솜씨가 있어야 한다',
      go: function* (x, fx) {
        if (fx.check('풍모', 50) || fx.check('지략', 55)) fx.say(`술이 세 순배 돌자 수금꾼이 장부를 덮었다. "자네 집은 작은 집으로 적어 두지." 이웃들이 부러워하면서도 나를 조금 멀리했다.`, 'ok');
        else { fx.money(-1); fx.say(`술만 얻어 마신 수금꾼이 값을 그대로 받아 갔다. 술값까지 내 몫이 되었다.`, 'ng'); }
      } },
    { t: '이웃과 함께 짐을 싸 고을을 떠난다', hint: '집을 잃는다',
      go: function* (x, fx) {
        fx.money(-1); fx.mem('fledLevy');
        if (loseF(x) && loseF(x).t === '정') fx.say(`물러난 ${loseF(x).n}의 땅으로 짐수레를 끌고 들어갔다. 그쪽 사람들이 빈집 한 칸을 내주었다. 낯선 고을의 겨울이 시작되었다.`, 'ok');
        else fx.say(`새벽에 짐수레를 끌고 나섰다. 고개를 넘으며 돌아보니 장터 지붕들이 아침 연기 속에 묻혀 있었다.`, 'muted');
      } },
  ],
});

// =====================================================================
// 후계: 한 세력의 다음 자리를 두고 두 후계가 갈린다(편 들기는 내 사문일 때만, 나머지는 둘레 사람으로도 닿는다)
// =====================================================================

// ---------- 누구 편에 설 것인가 ----------
E.push({
  id: 'arc.heir.pickSide', on: 'arc', k: ['후계'], st: [0, 1], side: 'mine', who: 'member', age: [16, 70],
  when: x => up(x.pa) && up(x.pb),
  ask: '두 사람의 술병',
  text: x => `${seatTxt(x)}를 두고 ${x.A.n} 사람들이 둘로 갈렸다. 그날 저녁 ${x.J(x.short(x.pa), '이가')} 술병을 들고 내 방에 왔고, 이튿날 아침에는 ${x.short(x.pb)} 쪽 ${x.J(lex(x.myF).sr, '이가')} 찾아와 같은 말을 했다. "어느 쪽에 설지 이제 정해야 하네."`,
  opts: [
    { t: x => `${x.short(x.pa)} 쪽에 선다`, hint: '이기면 자리가, 지면 앙금이 남는다',
      go: function* (x, fx) {
        x.a.backA = (x.a.backA || 0) + 0.1; fx.tie(x.pa, '은', '후계 다툼에서 편을 들었다'); fx.mem('heirSide');
        if (hard(x.pb)) fx.tie(x.pb, '원', '후계 다툼에서 저쪽 편을 들었다');
        fx.later('arc.later.heirReckoning', 3, { p: x.pa, foe: x.pb, arc: x.a, side: 1 });
        if (hard(x.pa)) fx.say(`${x.J(x.short(x.pa), '이가')} 내 잔을 채웠다. "내가 서면 오늘 밤을 잊지 않겠다. 저쪽에 붙은 자들의 얼굴도." 웃는 얼굴인데 눈은 웃지 않았다.`, 'act');
        else fx.say(`${x.J(x.short(x.pa), '은는')} 잔을 받고 잠시 말이 없었다. "편을 들어 달라 청한 적은 없네. 그래도 고맙네."`, 'ok');
      } },
    { t: x => `${x.short(x.pb)} 쪽에 선다`, hint: '이기면 자리가, 지면 앙금이 남는다',
      go: function* (x, fx) {
        x.a.backB = (x.a.backB || 0) + 0.1; fx.tie(x.pb, '은', '후계 다툼에서 편을 들었다'); fx.mem('heirSide');
        if (hard(x.pa)) fx.tie(x.pa, '원', '후계 다툼에서 저쪽 편을 들었다');
        fx.later('arc.later.heirReckoning', 3, { p: x.pb, foe: x.pa, arc: x.a, side: 1 });
        if (hard(x.pb)) fx.say(`${x.short(x.pb)} 쪽 ${x.J(lex(x.myF).sr, '이가')} 내 손을 세게 쥐었다. "잘 골랐네. 이제부터 저쪽 사람과 술잔 나누는 걸 보이면 안 되네."`, 'act');
        else fx.say(`${x.J(x.short(x.pb), '이가')} 직접 와서 고개를 숙였다. "자리가 누구에게 가든 ${x.J(lex(x.myF).us, '이가')} 먼저일세. 그걸 잊지 않게 도와주게."`, 'ok');
      } },
    { t: '어느 쪽에도 서지 않는다', hint: '양쪽 다 섭섭해한다',
      go: function* (x, fx) {
        const h = hard(x.pa) ? x.pa : hard(x.pb) ? x.pb : null;
        if (h) { fx.tie(h, '원', '후계 다툼에서 그에게 등을 돌렸다'); fx.rep(x.myF.id, -2); fx.say(`"가운데 서겠다는 자가 제일 먼저 짓밟히는 법이지." ${x.J(x.short(h), '이가')} 내 방문을 나서며 문을 세게 닫았다.`, 'ng'); }
        else fx.say(`두 사람 다 더 묻지 않았다. 다만 그 뒤로 어느 쪽 술자리에도 내 자리는 없었다.`, 'muted');
      } },
  ],
});

// ---------- 약방의 비상: 이웃 사문의 후계 다툼 ----------
E.push({
  id: 'arc.heir.poison', on: 'arc', k: ['후계'], st: [1, 2], side: 'near', age: [14, 80],
  when: x => x.near <= 50 && up(x.pa) && up(x.pb) && (hard(x.pa) || hard(x.pb)),
  ask: '약방의 비상',
  who: () => null, // 약방에 온 사람은 이름 없는 젊은이다. 후계(x.pa)를 사건 창 인물로 세워 첫 만남 줄이 그에게 붙지 않게 한다(원장 L-A283)
  text: x => `${x.A.n}에서 ${seatTxt(x)}를 두고 두 후계가 갈렸다는 말이 고을에 돌았다. 그 무렵 내가 드나드는 약방에 ${x.A.n} 옷을 입은 젊은이가 와서 비상을 달라고 했다. 약방 주인이 고개를 갸웃했다. 쥐를 잡기에는 너무 많은 양이었다.`,
  opts: [
    { t: '주인에게 팔지 말라고 귀띔한다', hint: '사러 온 사람이 눈치챌 수 있다',
      go: function* (x, fx) {
        const h = hard(x.pa) ? x.pa : x.pb;
        if (fx.check('풍모', 45) || fx.check('지략', 50)) {
          fx.mem('heirPoisonStopped');
          fx.say(`주인이 내 눈짓을 알아듣고 약이 떨어졌다며 손을 저었다. 젊은이는 약방 문을 나서다 돌아서서 나를 한참 노려보았다.`, 'ok');
          if (h.nat === '유아') fx.later('arc.later.reprisal', 2, { p: h, why: '약방에서 비상을 못 사게 한 일' });
        } else fx.say(`주인은 내 눈짓을 보지 못했다. 젊은이는 종이에 싼 비상을 품에 넣고 산 쪽으로 걸어갔다.`, 'muted');
      } },
    { t: x => `${x.A.n} ${gateOf(x.A)}에 알린다`, hint: '누구 귀에 먼저 들어가느냐에 달렸다',
      go: function* (x, fx) {
        const h = hard(x.pa) ? x.pa : x.pb, o = h === x.pa ? x.pb : x.pa;
        if (x.seesTruth || fx.check('수읽기', 50)) {
          fx.tie(o, '은', '비상 일을 알려 주었다'); fx.tie(h, '원', '약방 일을 저쪽에 알렸다');
          if (h === x.pa) x.a.backB = (x.a.backB || 0) + 0.2; else x.a.backA = (x.a.backA || 0) + 0.2;
          fx.say(`${gateOf(x.A)} 문지기에게 말하지 않고, ${x.short(o)} 쪽 사람이 장 보러 내려오는 날을 기다려 전했다. 그는 젊은이의 허리끈 빛깔까지 묻고는 얼굴이 굳었다. "이 은혜는 잊지 않겠소."`, 'ok');
        } else {
          fx.hurt(1, '약방 일에 말을 넣었다가 맞았다'); fx.tie(h, '원', '약방 일을 저쪽에 알렸다');
          fx.say(`${gateOf(x.A)} 문지기에게 그대로 말했다. 사흘 뒤 밤길에서 복면한 자들이 나를 둘러쌌다. "${gateOf(x.A)} 안의 일에 입을 대지 마라." 말은 엉뚱한 귀로 먼저 들어갔던 것이다.`, 'ng');
        }
      } },
    { t: '못 본 척한다', hint: '',
      go: function* (x, fx) {
        const h = hard(x.pa) ? x.pa : x.pb, o = h === x.pa ? x.pb : x.pa;
        if (!o.fixed && o.body === '멀쩡') { fx.harm(o, '중독'); fx.later('shut.poison', 2, { p: o, f: x.A.id }); fx.say(`몇 달 뒤 ${x.A.n}의 ${x.J(x.short(o), '이가')} 수련 중에 피를 토하고 쓰러졌다는 말이 돌았다. 약방 주인과 나는 서로 그 이야기를 꺼내지 않았다.`, 'muted'); }
        else fx.say(`젊은이는 비상을 사 들고 갔다. 그 약이 어디에 쓰였는지는 끝내 듣지 못했다.`, 'muted');
      } },
  ],
});

// ---------- 진 후계의 곪는 상처 ----------
E.push({
  id: 'arc.heir.woundedHeir', on: 'arc', k: ['후계'], st: [2], age: [14, 80],
  when: x => up(loseP(x)) && loseP(x).body !== '멀쩡' && up(winP(x)) && (x.side === 'mine' || x.near <= 50),
  ask: '곪는 상처',
  text: x => x.side === 'mine'
    ? `피를 본 뒤로 ${x.J(x.short(loseP(x)), '은는')} 처소에 틀어박혔다. 그를 따르던 ${lex(x.A).grunt}들도 하나둘 발길을 끊었다. 밤늦게 그의 시동이 내 방문을 두드렸다. "약을 구해 줄 사람이 없습니다. 상처가 곪고 있어요."`
    : `${x.A.n}의 후계 다툼에서 밀려난 ${x.J(x.short(loseP(x)), '이가')} 상처를 안고 ${x.J(gateOf(x.A), '을를')} 나와 내 사는 고을에 숨었다는 말이 돌았다. 그날 밤 그의 시동이 내 집 문을 두드렸다. "${gateOf(x.A)} 안에서는 아무도 약을 내주지 않습니다. 상처가 곪고 있어요."`,
  opts: [
    { t: '몰래 약을 구해 간다', hint: '이긴 쪽 눈에 띌 수 있다',
      go: function* (x, fx) {
        const lo = loseP(x), wi = winP(x);
        fx.tie(lo, '은', '버려졌을 때 약을 구해 주었다');
        fx.later('arc.later.heirReckoning', 3, { p: lo, foe: wi, arc: x.a });
        if (fx.check('이해', 50) || fx.check('학식', 55)) { fx.heal(lo); fx.say(`고름을 짜내고 새 약을 붙였다. 사흘째 되는 날 ${x.J(x.short(lo), '이가')} 처음으로 혼자 일어나 앉았다. "이 빚은 갚지 못할지도 모르네."`, 'ok'); }
        else fx.say(`약을 건넸지만 상처 다루는 법을 몰랐다. ${x.J(x.short(lo), '은는')} 고맙다고만 하고 돌아누웠다.`, 'muted');
        if (!fx.check('지략', 50)) { fx.tie(wi, '원', '진 쪽에 약을 대었다'); fx.say(`돌아오는 길에 ${x.short(wi)} 쪽 사람과 마주쳤다. 그는 내 손의 약 보따리를 오래 보았다.`, 'ng'); }
      } },
    { t: x => `${x.short(winP(x))} 쪽에 알린다`, hint: '이긴 쪽의 사람됨에 달렸다',
      go: function* (x, fx) {
        const lo = loseP(x), wi = winP(x);
        fx.tie(wi, '은', '진 쪽의 처지를 알려 주었다'); if (x.side === 'mine') fx.merit(10);
        if (wi.nat === '인선' || wi.nat === '강직') { fx.heal(lo); fx.say(`${x.J(x.short(wi), '이가')} 그날 밤 의원을 보냈다. "다툼은 다툼이고 사람은 사람이다." 시동이 나를 보고 고개를 숙였다.`, 'ok'); }
        else { fx.tie(lo, '원', '그의 처지를 저쪽에 알렸다'); fx.say(`이튿날 그가 머무는 곳 앞에 ${x.A.n} 문지기가 섰다. 시동은 약을 구하러 나가다 매를 맞았다. 내가 한 말이 어디로 갔는지 그제야 알았다.`, 'ng'); }
      } },
    { t: '모른 척 문을 닫는다', hint: '',
      go: function* (x, fx) {
        const lo = loseP(x);
        if (lo.body === '중독' && !lo.fixed) { fx.harm(lo, '폐인'); fx.later('shut.wound', 2, { p: lo }); fx.say(`시동은 다시 오지 않았다. 한 달 뒤 ${x.J(x.short(lo), '이가')} 다리를 쓰지 못하게 되었다는 말이 돌았다. 독이 끝내 뼈까지 들어갔다고 했다.`, 'muted'); }
        else fx.say(`문을 닫았다. 시동의 발소리가 멀어졌다. 그 상처가 어찌 아물었는지는 듣지 못했다.`, 'muted');
      } },
  ],
});

// ---------- 새 수장이 선 날 ----------
const heirWin = x => (x.pa.seat === '수장' ? x.pa : x.pb);
const heirLose = x => (heirWin(x) === x.pa ? x.pb : x.pa);
E.push({
  id: 'arc.heir.newHead', on: 'arc', k: ['후계'], st: [3], age: [14, 80],
  when: x => x.done && !x.a.seat && !!x.pa && !!x.pb && [x.pa, x.pb].some(p => up(p) && p.seat === '수장') && (x.side === 'mine' || (x.near <= 50 && !heirLose(x).dead)),
  ask: '새 수장',
  text: x => {
    const wi = heirWin(x), lo = heirLose(x);
    if (x.side === 'mine') return `${x.A.n}의 새 ${HW(x.A)[0]} 자리에 ${x.J(x.bare(wi), '이가')} 올랐다. ${lo.dead ? `${x.J(x.bare(lo), '은는')} 그 자리를 보지 못하고 먼저 갔다. 그의 장례는 조용히 치러졌다.` : `${x.J(x.bare(lo), '은는')} 날이 밝기 전에 짐을 꾸렸다. ${gateOf(x.A)} 아래까지 그를 배웅하는 사람은 드물었다.`}`;
    return `${x.A.n}의 새 ${HW(x.A)[0]} 자리에 ${x.J(x.bare(wi), '이가')} 올랐다는 말이 고을에 닿았다. 며칠 뒤 밀려난 ${x.J(x.bare(lo), '이가')} 따르는 몇과 함께 고을을 지나갔다. 해가 저물자 그들이 묵을 곳을 찾아 내 집 앞에 섰다.`;
  },
  opts: [
    { t: '새 수장 앞에 먼저 나가 절한다', hint: '', if: x => x.side === 'mine',
      go: function* (x, fx) {
        const wi = heirWin(x), lo = heirLose(x);
        if (x.tieTo(wi.id, '은')) { fx.merit(25); fx.rep(x.myF.id, 8); fx.say(`새 수장이 나를 일으켜 세웠다. "자네가 어디 서 있었는지 기억하네." 그 자리에서 내 이름이 ${lex(x.myF).bros} 앞에 불렸다.`, 'ok'); }
        else if (x.tieTo(lo.id, '은') && hard(wi)) { fx.rep(x.myF.id, -5); fx.say(`새 수장은 내 절을 받고도 한참 일으키지 않았다. "저쪽 술병도 맛있었나?" 무릎 아래 돌바닥이 차가웠다.`, 'ng'); }
        else { fx.rep(x.myF.id, 3); fx.say(`새 수장이 고개를 끄덕여 절을 받았다. ${lex(x.myF).bros}이 줄지어 내 뒤로 섰다. ${x.J(x.myF.n, '은는')} 하루 만에 한 사람의 이름으로 다시 묶였다.`, 'muted'); }
      } },
    { t: x => `떠나는 사람을 ${gateOf(x.myF)}까지 배웅한다`, hint: '새 수장이 지켜본다', if: x => x.side === 'mine' && !heirLose(x).dead,
      go: function* (x, fx) {
        const wi = heirWin(x), lo = heirLose(x);
        fx.tie(lo, '은', '떠나는 길을 배웅했다'); fx.mem('heirFarewell');
        if (hard(wi)) { fx.rep(x.myF.id, -6); fx.say(`${gateOf(x.myF)} 돌계단 아래에서 ${x.J(x.bare(lo), '이가')} 내 손을 잡았다. "자네는 돌아가게. 이미 보는 눈이 있네." 돌아서니 문루 위에 새 수장 쪽 사람이 서 있었다.`, 'act'); }
        else fx.say(`${gateOf(x.myF)} 돌계단 아래에서 ${x.J(x.bare(lo), '이가')} 오래 뒤를 돌아보았다. "다음에 만나면 술 한잔 하세. 그땐 ${x.myF.n} 사람 말고 그냥 사람으로."`, 'ok');
      } },
    { t: '조용히 제 일을 한다', hint: '', if: x => x.side === 'mine',
      go: function* (x, fx) { fx.say(`연무장에 나가 늘 하던 수련을 했다. 사람들이 오가며 새 수장 이야기를 했다. 바람이 바뀌는 날에는 가만히 있는 것도 한 가지 일이었다.`, 'muted'); } },
    { t: '하룻밤 재워 보낸다', hint: '새 수장 쪽이 알 수 있다', if: x => x.side !== 'mine',
      go: function* (x, fx) {
        const wi = heirWin(x), lo = heirLose(x);
        fx.tie(lo, '은', '밀려난 밤에 묵을 곳을 내주었다');
        fx.later('arc.later.heirReckoning', 3, { p: lo, foe: wi, arc: x.a });
        if (hard(wi) && !fx.check('지략', 50)) { fx.tie(wi, '원', '밀려난 자를 재워 주었다'); fx.say(`이튿날 ${x.A.n} 사람들이 와서 그들이 어디로 갔느냐고 물었다. 모른다고 했지만 그들은 내 집 대문을 오래 보고 갔다.`, 'ng'); }
        else fx.say(`그들은 밥 한 끼를 고맙게 먹고 새벽에 떠났다. ${x.J(x.bare(lo), '은는')} 떠나며 문간에 서서 ${x.A.n} 쪽을 한 번 돌아보았다.`, 'ok');
      } },
    { t: '새 수장 쪽에 알린다', hint: '', if: x => x.side !== 'mine',
      go: function* (x, fx) {
        const wi = heirWin(x), lo = heirLose(x);
        fx.tie(wi, '은', '밀려난 자의 행방을 알려 주었다'); fx.money(1);
        if (hard(wi) && !lo.fixed) { fx.harm(lo, '다침'); fx.tie(lo, '원', '행방을 새 수장 쪽에 알렸다'); fx.say(`한밤에 말발굽 소리가 고을을 지나갔다. 새벽에 고개 너머에서 칼 소리가 났다는 말을 들었다. 내 손에는 은자 한 닢이 남았다.`, 'act'); }
        else fx.say(`새 수장 쪽 사람은 내 말을 듣고 고개를 저었다. "떠난 사람은 떠난 사람이오. 쫓지 말라 하셨소." 은자 한 닢만 받아 왔다.`, 'muted');
      } },
    { t: '문을 닫는다', hint: '', if: x => x.side !== 'mine',
      go: function* (x, fx) { fx.say(`"방이 없소." 그들은 아무 말 없이 다음 집으로 갔다. 밤새 개 짖는 소리가 고을 끝까지 이어졌다.`, 'muted'); } },
  ],
});
// =====================================================================
// 피값: 갚을 피가 남은 사람이 원수를 찾는다
// =====================================================================

// ---------- 칼을 사겠다는 사람 ----------
E.push({
  id: 'arc.feud.hireBlade', on: 'arc', k: ['피값'], st: [1, 2], side: 'near', who: 'member', age: [18, 60], realm: [1],
  when: x => !!x.B && up(x.pa) && up(x.pb) && x.near <= 60 && ((x.myF && ['사', '암', '마'].includes(x.myF.t)) || (x.P.infamy || 0) >= 60) && x.P.realm >= x.pb.realm - 1,
  ask: '청부',
  text: x => `${x.J(x.nm(x.pa), '이가')} 은자 주머니를 탁자에 올려놓았다. 내 칼이 돈을 받고도 움직인다는 말을 들었다고 했다. "${x.B.n}의 ${x.J(x.bare(x.pb), '을를')} 치워 주게. 내 손으로 하면 ${x.J(x.A.n, '이가')} 통째로 말려드네." 그는 ${x.J(blood(x), '을를')} 길게 말하지 않았다.`,
  opts: [
    { t: '돈을 받고 칼을 든다', hint: '목숨을 건 일이다',
      go: function* (x, fx) {
        fx.money(3); fx.infamy(15);
        const r = yield* fx.fight(x.pb, '청부받은 칼', { rel: '원수', opts: { lethal: true } });
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.harm(x.pb, '죽음'); fx.clearDebt(x.pa); fx.tie(x.pa, '은', '대신 피값을 받아 주었다'); fx.lore(`${x.B.n}의 ${x.J(x.short(x.pb), '이가')} 밤길에서 쓰러졌다. 손을 쓴 자는 ${x.A.n} 사람이 아니었다는 말만 돌았다.`); fx.say(`달 없는 밤 나루 길에서 일이 끝났다. ${x.J(x.short(x.pa), '은는')} 소식을 듣고 술잔을 비운 뒤 한참을 울었다고 했다.`, 'act'); }
        else { fx.hurt(2, '청부에 나섰다가 크게 다쳤다'); fx.tie(x.pb, '원', '돈을 받고 그를 노렸다'); fx.say(`${x.J(x.short(x.pb), '은는')} 내 칼을 쳐 내고 얼굴을 기억해 두었다. "누가 보냈는지는 묻지 않겠다. 다음엔 네가 묻게 될 테니."`, 'ng'); }
      } },
    { t: '거절한다', hint: '들은 말이 짐이 된다',
      go: function* (x, fx) {
        if (x.pa.nat === '유아') {
          fx.say(`"들은 이상 입이 무거워야 할 텐데." 그가 손짓하자 문간의 사내가 칼을 뽑았다.`, 'act');
          const r = yield* fx.fight(fx.npc(`${x.A.n}의 칼잡이`, [1, 2], x.A.id), '입막음');
          if (!x.P.alive) return;
          if (fx.win(r)) { fx.fame(10); fx.tie(x.pa, '원', '청부를 거절하고 그가 보낸 칼잡이를 베었다'); fx.say(`사내가 쓰러지자 그는 주머니를 챙겨 뒷문으로 사라졌다.`, 'ok'); }
          else { fx.hurt(1, '청부를 거절했다가 칼을 맞았다'); fx.say(`팔에 칼을 맞고 바닥을 굴렀다. 그는 내 귀에 대고 속삭였다. "이걸로 입값은 치른 걸로 하지."`, 'ng'); }
        } else fx.say(`그는 주머니를 거두었다. "자네가 아니면 다른 칼이 있겠지." 그 말이 오래 귀에 남았다.`, 'muted');
      } },
    { t: '돈을 받고 저쪽에 귀띔한다', hint: '양쪽을 속이는 길이다',
      go: function* (x, fx) {
        fx.money(3); fx.tie(x.pb, '은', '노리는 칼이 있다고 귀띔했다');
        if (fx.check('지략', 55)) fx.say(`일부러 날짜를 넘기며 저쪽에 말을 흘렸다. ${x.J(x.short(x.pb), '은는')} 그달 안에 먼 곳으로 몸을 피했다. ${x.J(x.short(x.pa), '은는')} 운이 없었다며 혀를 찼다.`, 'ok');
        else { fx.tie(x.pa, '원', '돈만 받고 저쪽에 흘렸다'); fx.say(`${x.J(x.short(x.pb), '이가')} 몸을 피한 날짜가 너무 맞았다. ${x.J(x.short(x.pa), '은는')} 내 얼굴을 떠올렸다.`, 'ng'); fx.later('arc.later.reprisal', 1, { p: x.pa, why: '청부 돈만 받고 저쪽에 흘린 일' }); }
      } },
  ],
});

// ---------- 객잔의 낯선 사내 ----------
E.push({
  id: 'arc.feud.stranger', on: 'arc', k: ['피값'], st: [1, 2], side: 'near', age: [14, 80],
  when: x => !!x.B && up(x.pb) && up(x.pa) && x.near <= 45,
  ask: '국수만 시키는 사내',
  text: x => `${x.arcPlace} 객잔에 ${x.J(x.nm(x.pb), '이가')} 묵고 있었다. 사흘째 같은 자리에 앉아 국수만 시키는 낯선 사내가 있었다. 사내는 ${x.J(x.bare(x.pb), '이가')} 계단을 오르내릴 때마다 젓가락을 멈췄다.`,
  opts: [
    { t: x => `${x.short(x.pb)}에게 귀띔한다`, hint: '받는 사람의 됨됨이에 달렸다',
      go: function* (x, fx) {
        fx.tie(x.pb, '은', '노리는 자가 있다고 일러 주었다');
        if (x.pb.nat === '강직' || x.pb.nat === '인선') fx.say(`${x.J(x.short(x.pb), '은는')} 내 말을 듣고 조용히 고개를 숙였다. 그날 밤 그는 방을 바꾸었고, 아침에 국수 먹던 사내는 사라지고 없었다.`, 'ok');
        else if (hard(x.pb)) { fx.hurt(1, '귀띔하다 의심을 샀다'); fx.say(`그가 내 멱살을 잡았다. "네가 그걸 어찌 아느냐. 누가 보냈어?" 한참을 시달리다 풀려났다. 다음 날 그는 말없이 떠났다.`, 'act'); }
        else fx.say(`그는 고맙다는 말 대신 은자 한 닢을 놓고 그 밤에 객잔을 떴다.`, 'muted');
        if (!fx.check('순발', 45)) fx.later('arc.later.reprisal', 2, { p: x.pa, why: '노리던 사람에게 귀띔한 일' });
      } },
    { t: '사내에게 먼저 말을 건다', hint: '상대를 알아볼 눈이 있어야 한다', if: x => x.P.realm >= 1,
      go: function* (x, fx) {
        if (x.P.realm >= 2 && fx.check('의지', 50)) { fx.fame(10); fx.say(`맞은편에 앉아 국수를 시켰다. "이 집 국수는 사흘 연달아 먹을 맛은 아니오." 사내가 내 손을 보고 젓가락을 내려놓았다. 이튿날 그 자리는 비어 있었다.`, 'ok'); return; }
        fx.say(`말을 걸자 사내의 눈빛이 바뀌었다. 탁자 밑에서 쇳소리가 났다.`, 'act');
        const r = yield* fx.fight(fx.npc('청부 살수', [1, 3], x.A.id), '객잔 구석');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(20); fx.tie(x.pb, '은', '노리던 살수를 막아 주었다'); fx.say(`사내가 피를 흘리며 창밖으로 몸을 날렸다. 계단 위에서 ${x.J(x.short(x.pb), '이가')} 그 모습을 내려다보고 있었다.`, 'ok'); }
        else { fx.hurt(2, '살수에게 크게 다쳤다'); fx.say(`옆구리에 차가운 것이 박혔다. 사내는 내 귀에 대고 "네 일이 아니다"라고 말하고는 사라졌다.`, 'ng'); }
      } },
    { t: '모른 척한다', hint: '',
      go: function* (x, fx) {
        if (!x.pb.fixed && x.pb.body === '멀쩡') { fx.harm(x.pb, '다침'); fx.nudge(1); fx.later('shut.noodle', 3); fx.say(`이튿날 새벽 객잔 뒤뜰이 소란스러웠다. ${x.J(x.short(x.pb), '이가')} 피투성이로 업혀 나갔다. 국수 먹던 사내의 자리는 깨끗이 비어 있었다.`, 'muted'); }
        else fx.say(`며칠 뒤 사내도, ${x.short(x.pb)}도 객잔을 떠났다. 무슨 일이 있었는지는 아무도 말하지 않았다.`, 'muted');
      } },
  ],
});

// ---------- 길을 묻는 사람 ----------
E.push({
  id: 'arc.feud.askWay', on: 'arc', k: ['피값'], st: [0, 1], side: 'near', who: 'free', age: [12, 80],
  when: x => !!x.B && up(x.pa) && up(x.pb) && x.near <= 50,
  ask: '길을 묻는 무인',
  text: x => `행색이 거친 무인 하나가 길을 물었다. 칼집에 ${x.A.n}의 표식이 박혀 있었다. "${x.B.n}의 ${x.J(x.bare(x.pb), '이가')} 요즘 어느 길로 다니는지 아는가." 이 고을 길이라면 내가 모르는 데가 없었다. 그의 손에 쥔 은자가 반짝였다.`,
  opts: [
    { t: '아는 대로 일러 준다', hint: '돈은 생기지만 피가 묻는다',
      go: function* (x, fx) {
        fx.money(1); fx.mem('toldWay'); fx.nudge(1);
        if (x.pa.nat === '강직') fx.say(`그가 은자를 내 손에 쥐여 주었다. "이 일에 자네 이름은 남지 않을 걸세. ${x.J(blood(x), '을를')} 갚는 것뿐이네." 그는 그 길로 떠났다.`, 'act');
        else if (hard(x.pa)) fx.say(`그가 은자를 땅에 던졌다. 내가 허리를 굽혀 줍는 동안 그는 벌써 저만치 가 있었다.`, 'muted');
        else fx.say(`그는 고맙다고 하고 떠났다. 그날 밤 내내 그 사람이 걸어간 길이 눈에 밟혔다.`, 'muted');
      } },
    { t: '모른다고 잡아뗀다', hint: '거짓말이 서툴면 탈이 난다',
      go: function* (x, fx) {
        if (fx.check('지략', 45) || fx.check('풍모', 50)) fx.say(`"이 고을 사람이 아니라서요." 그는 나를 잠깐 훑어보더니 다른 사람에게 갔다.`, 'ok');
        else if (hard(x.pa)) { fx.hurt(1, '길을 모른다 했다가 맞았다'); fx.say(`"방금 눈이 저쪽 고개로 갔지." 그가 내 멱살을 쥐고 담에 밀어붙였다. 결국 아는 것을 다 말하고 나서야 풀려났다.`, 'ng'); }
        else fx.say(`그는 내 얼굴을 오래 보다가 은자를 거두었다. "말하기 싫은 사정이 있겠지."`, 'muted');
      } },
    { t: '몰래 저쪽 집에 알린다', hint: '알린 것이 알려지면 탈이다',
      go: function* (x, fx) {
        fx.tie(x.pb, '은', '노리는 사람이 있다고 알려 주었다');
        if (fx.check('지략', 50)) fx.say(`그를 보낸 뒤, 밤길을 돌아 ${x.B.n}의 객사 문을 두드렸다. 문지기가 내 말을 듣고 얼굴이 하얘졌다. 이튿날 그 집 대문이 닫혔다.`, 'ok');
        else { fx.say(`${x.B.n} 문지기에게 말을 전하고 돌아서는데, 길 건너 처마 밑에 그 무인이 서 있었다.`, 'ng'); fx.later('arc.later.reprisal', 1, { p: x.pa, why: '저쪽 집에 말을 넣은 일' }); }
      } },
  ],
});

// ---------- 피값 대신 은자 ----------
E.push({
  id: 'arc.feud.bloodMoney', on: 'arc', k: ['피값'], st: [0, 1], side: 'mine', who: 'member', age: [18, 70],
  when: x => !!x.B && myIs(x, x.B) && up(x.foe) && up(x.me),
  ask: '은자 보따리',
  text: x => `${x.A.n}의 ${x.J(x.bare(x.pa), '이가')} ${x.J(blood(x), '을를')} 갚겠다고 나섰다. 그 칼이 겨눈 사람은 우리 쪽 ${x.J(x.short(x.pb), '이었')}다. ${elder(x.myF)}들은 피를 보기 전에 은자를 싸서 보내기로 했고, 그 보따리를 내게 맡겼다.`,
  opts: [
    { t: '은자를 바치고 머리를 숙인다', hint: '받는 사람에 따라 다르다',
      go: function* (x, fx) {
        if (soft(x.foe) && fx.check('풍모', 50)) { fx.calm(); fx.fame(20); fx.tie(x.foe, '빚', '그가 피값을 은자로 받아 주었다'); fx.say(`${x.J(x.short(x.foe), '은는')} 보따리를 오래 내려다보았다. "돈으로 사람이 돌아오지는 않네. 그래도 내 손에 피를 묻히는 일은 여기서 멈추지." 그는 은자를 무덤 앞에 묻었다고 했다.`, 'ok'); }
        else if (x.foe.nat === '강직') { fx.say(`"피값은 은자로 받는 것이 아니오." 그는 보따리에 손도 대지 않았다. 다만 나를 문밖까지 배웅하며 덧붙였다. "자네를 탓하는 건 아닐세."`, 'muted'); }
        else { fx.nudge(1); fx.rep(x.myF.id, -4); fx.say(`그는 보따리를 받아 뒤에 선 ${lex(x.foeF).grunt}에게 던졌다. "이건 이자로 받지. 원금은 따로 받으러 가겠네." 웃음소리가 등 뒤까지 따라왔다.`, 'ng'); }
      } },
    { t: '은자보다 그날 일의 사정을 먼저 들려준다', hint: '학식이나 지략이 받쳐 줘야 한다',
      go: function* (x, fx) {
        if (fx.check('학식', 55) || fx.check('지략', 55)) { fx.nudge(-1); fx.merit(10); fx.say(`그날 누가 어디 있었는지, 어떤 말이 먼저 나왔는지 차례로 짚었다. ${x.J(x.short(x.foe), '은는')} 끝까지 들었다. "내가 들은 것과 다르군. 한 해만 더 알아보겠네."`, 'ok'); }
        else fx.say(`말이 길어질수록 그의 얼굴이 굳었다. "변명은 죽은 사람 앞에서나 하게." 나는 보따리를 든 채 쫓겨났다.`, 'ng');
      } },
    { t: '보따리를 들고 그냥 돌아온다', hint: '',
      go: function* (x, fx) { fx.rep(x.myF.id, -3); fx.say(`${x.foeF.n}의 ${gateOf(x.foeF)} 앞까지 갔다가 발길을 돌렸다. ${elder(x.myF)}들은 돌아온 보따리를 보고 아무 말도 하지 않았다. 그 침묵이 꾸중보다 길었다.`, 'muted'); } },
  ],
});

// ---------- 다리 위의 사람 바꾸기 ----------
E.push({
  id: 'arc.feud.hostage', on: 'arc', k: ['피값', '경계'], st: [1, 2], side: 'mine', who: 'member', age: [18, 65], realm: [1],
  when: x => !!x.foeF && up(x.foe) && up(x.me),
  ask: '사람 바꾸기',
  text: x => `지난 다툼에서 붙잡은 ${x.foeF.n} 젊은이와 저쪽에 잡혀 있는 우리 쪽 ${x.J(lex(x.myF).jr, '을를')} 바꾸기로 했다. ${x.J(x.short(x.me), '은는')} 포로를 데리고 갈 사람으로 나를 골랐다. 약조한 자리는 ${x.arcPlace} 외곽의 낡은 다리였다.`,
  opts: [
    { t: '약조대로 다리 한가운데서 바꾼다', hint: '저쪽이 약조를 지켜야 한다',
      go: function* (x, fx) {
        if (!hard(x.foe)) { fx.nudge(-1); fx.rep(x.myF.id, 4); fx.later('arc.later.hostageDebt', 3, { foe: x.foe }); fx.say(`다리 저편에서 ${x.J(x.short(x.foe), '이가')} 직접 우리 쪽 ${x.J(lex(x.myF).jr, '을를')} 데리고 왔다. 두 사람이 한가운데서 엇갈렸다. 그는 말없이 고개만 한 번 끄덕였다.`, 'ok'); return; }
        if (fx.check('수읽기', 50)) { fx.fame(10); fx.say(`다리 밑 물결이 이상하게 갈라졌다. 포로의 목덜미를 잡고 한 걸음 물러서자 물속에서 칼잡이들이 솟았다. 저쪽의 속셈은 처음부터 사람 바꾸기가 아니었다.`, 'act'); }
        else fx.say(`다리 한가운데서 포로를 넘기려는 순간 물속에서 칼잡이들이 솟았다. 저쪽은 처음부터 약조를 지킬 생각이 없었다.`, 'ng');
        const r = yield* fx.fight(fx.npc(`${x.foeF.n}의 매복`, [1, 2], x.foeF.id), '낡은 다리', { opts: { lethal: x.foe.nat === '유아' } });
        if (!x.P.alive) return;
        fx.nudge(1); fx.tie(x.foe, '원수', '사람 바꾸는 자리에 그가 매복을 숨겼다');
        if (fx.win(r)) { fx.fame(15); fx.say(`매복을 뚫고 우리 쪽 ${x.J(lex(x.myF).jr, '을를')} 끌어냈다. 포로는 그 틈에 물로 뛰어들어 저쪽으로 헤엄쳐 갔다.`, 'ok'); }
        else { fx.hurt(2, '다리 위 매복에 당했다'); fx.say(`다리 난간에 기대 피를 토했다. 우리 쪽 ${lex(x.myF).jr}도 포로도 저쪽으로 끌려갔다.`, 'ng'); }
      } },
    { t: '먼저 사람을 보내 다리 밑을 살핀다', hint: '저쪽이 불쾌해할 수 있다',
      go: function* (x, fx) {
        if (hard(x.foe)) { fx.fame(15); fx.tie(x.foe, '원', '그가 숨겨 둔 매복을 들춰냈다'); fx.say(`다리 밑 갈대숲에서 칼잡이 넷이 끌려 나왔다. ${x.J(x.short(x.foe), '은는')} 얼굴이 붉어진 채 우리 쪽 ${x.J(lex(x.myF).jr, '을를')} 내주었다.`, 'ok'); }
        else { fx.nudge(1); fx.say(`다리 밑에는 아무도 없었다. ${x.J(x.short(x.foe), '이가')} 차갑게 말했다. "우리를 그렇게 보았나." 사람은 바뀌었지만 두 집 사이는 더 식었다.`, 'muted'); }
      } },
    { t: '가는 길에 포로와 이야기를 나눈다', hint: '',
      go: function* (x, fx) {
        fx.mem('hostageTalk'); fx.nudge(-1);
        fx.say(`포로는 아직 수염도 덜 난 젊은이였다. 묶인 손을 조금 풀어 주고 물을 먹였다. 다리 위에서 헤어질 때 그가 돌아보며 내 이름을 물었다.`, 'ok');
        fx.later('arc.later.hostageDebt', 3, { foe: x.foe, talk: 1 });
      } },
  ],
});

// ---------- 피값이 끝난 뒤 남은 아이 ----------
E.push({
  id: 'arc.feud.orphan', on: 'arc', k: ['피값'], st: [3], age: [20, 80],
  // 정해진 인물은 결판에 져도 죽지 않는다: 정말 죽은 사람만 아이를 남긴다. 절·도관 사람에게는 맡길 자식이 없다
  when: x => { if (!(x.done && x.how === '결판' && !!x.pa && !!x.pb && (x.side === 'mine' || x.near <= 50))) return false; const dead = winF(x) && winF(x).id === x.A.id ? x.pb : x.pa, df = x.w.F[dead.fid] || {}; return !!dead.dead && df.rel !== '불' && df.rel !== '도'; },
  ask: '남겨진 아이',
  text: x => { const dead = winF(x) && winF(x).id === x.A.id ? x.pb : x.pa; return `${x.J(x.nm(dead), '이가')} 끝내 피를 쏟고 쓰러졌다는 말이 돌았다. 며칠 뒤 그 집에서 일하던 늙은 하녀가 열 살 남짓한 아이를 데리고 나를 찾아왔다. "이 고을에서 그래도 사람 구실 하는 분이라 들었습니다. 이 아이 하나만 맡아 주십시오."`; },
  opts: [
    { t: '아이를 거둔다', hint: '아이는 언젠가 아버지 일을 묻는다',
      go: function* (x, fx) {
        const dead = winF(x) && winF(x).id === x.A.id ? x.pb : x.pa, killer = dead === x.pb ? x.pa : x.pb;
        fx.money(-1); fx.fame(15); fx.mem('orphanTaken');
        fx.later('arc.later.orphanGrown', 6, { p: killer, dead: x.bare(dead), kept: 1 });
        if (myIs(x, winF(x))) { fx.rep(x.myF.id, -4); fx.say(`아이를 데려온 날 ${lex(x.myF).bros}이 수군거렸다. "원수의 씨를 기르는 셈이지." 아이는 그날 밤 내 옷자락을 쥐고 잠들었다.`, 'act'); }
        else fx.say(`아이는 사흘 동안 말을 하지 않았다. 나흘째 아침 밥상 앞에서 처음으로 내 얼굴을 보았다.`, 'ok');
      } },
    { t: '절에 맡기도록 노잣돈을 쥐여 준다', hint: '', if: x => rich(x, 1),
      go: function* (x, fx) {
        const dead = winF(x) && winF(x).id === x.A.id ? x.pb : x.pa, killer = dead === x.pb ? x.pa : x.pb;
        fx.money(-1);
        fx.later('arc.later.orphanGrown', 8, { p: killer, dead: x.bare(dead), kept: 0 });
        fx.say(`하녀가 은자를 받고 몇 번이나 절을 했다. 아이는 산사로 가는 길에 한 번도 돌아보지 않았다.`, 'muted');
      } },
    { t: '돌려보낸다', hint: '',
      go: function* (x, fx) { fx.say(`"나도 내 한 몸이 버겁소." 하녀는 아이 손을 잡고 돌아섰다. 아이의 신발 한 짝이 문턱에 걸려 벗겨졌다가 다시 신겨졌다.`, 'muted'); } },
  ],
});

// =====================================================================
// 피 난 자리: 다친 사람이 내 문을 두드린다
// =====================================================================
E.push({
  id: 'arc.blood.woundedDoor', on: 'arc', k: ['경계', '수탈', '피값'], st: [2], age: [14, 80],
  when: x => { const lo = loseP(x); return up(lo) && up(winP(x)) && (x.side === 'mine' ? !myIs(x, x.w.F[lo.fid]) : x.near <= 45); },
  ask: '문설주의 피',
  text: x => { const lo = loseP(x); return `한밤에 문 두드리는 소리가 났다. 피에 젖은 ${x.J(x.nm(lo), '이가')} 문설주에 기대어 있었다. ${x.side === 'mine' ? '며칠 전 우리 쪽과 칼을 맞댄 사람이었다.' : `${x.arcPlace}에서 칼부림이 났다는 말은 들었다.`} "날이 밝을 때까지만…"`; },
  opts: [
    { t: '들여서 상처를 싸맨다', hint: '은혜가 될지 화가 될지 모른다',
      go: function* (x, fx) {
        const lo = loseP(x);
        fx.tie(lo, '은', '피 흘리던 밤에 문을 열어 주었다');
        if (fx.check('이해', 45) || fx.check('학식', 50)) fx.heal(lo);
        fx.later('arc.later.doorGuest', 3, { p: lo });
        if (x.side === 'mine' && !fx.check('지략', 50)) { fx.rep(x.myF.id, -6); fx.say(`새벽에 그를 뒷문으로 내보내다 ${x.J(lex(x.myF).peer, '과와')} 눈이 마주쳤다. 그날 오후 ${elder(x.myF)} 하나가 나를 불렀다. "적을 재워 준 방에서 잠이 오더냐."`, 'ng'); }
        else fx.say(`상처를 씻고 동여맸다. 그는 날이 밝기 전에 일어나 문지방에 머리를 한 번 대고 나갔다. 어디로 가는지는 끝내 말하지 않았다.`, 'ok');
      } },
    { t: '쫓는 사람들에게 넘긴다', hint: '이긴 쪽에 은혜, 진 쪽에 원한',
      go: function* (x, fx) {
        const lo = loseP(x), wi = winP(x);
        fx.tie(wi, '은', '달아난 사람을 넘겨주었다'); fx.tie(lo, '원', '다친 몸을 저쪽에 넘겼다');
        if (x.side === 'mine') fx.merit(15);
        if (hard(wi) && !lo.fixed) { fx.harm(lo, '폐인'); fx.say(`쫓아온 사람들이 그를 끌고 갔다. 며칠 뒤 그가 두 다리의 힘줄이 끊긴 채 고향으로 실려 갔다는 말을 들었다.`, 'ng'); }
        else fx.say(`쫓아온 사람들이 그를 묶어 데려갔다. 끌려가며 그가 나를 한 번 돌아보았다. 원망도 부탁도 없는 눈이었다.`, 'act');
      } },
    { t: '문을 닫는다', hint: '',
      go: function* (x, fx) {
        const lo = loseP(x);
        if (hard(lo)) { fx.tie(lo, '원', '피 흘리던 밤에 문을 닫았다'); fx.say(`문 너머에서 낮은 웃음소리가 났다. "기억해 두지." 아침에 나가 보니 문설주에 피 묻은 손자국이 남아 있었다.`, 'muted'); }
        else fx.say(`빗장을 지르고 등잔을 껐다. 발소리가 한참 문 앞에 머물다 멀어졌다. 아침에 문설주의 피를 씻었다.`, 'muted');
      } },
  ],
});

// =====================================================================
// 뒷일
// =====================================================================

// ---------- 사신으로 갔던 날을 기억하는 사람 ----------
E.push({
  id: 'arc.later.envoyMet', on: 'later', age: [18, 90],
  when: x => up(x.foe),
  ask: '그날의 찻잔',
  text: x => `${x.J(x.nm(x.foe), '이가')} 내가 묵는 곳에 사람을 보내 술자리를 청했다. 사신으로 그를 찾아갔던 날을 기억한다고 했다. "그때 서신을 들고 온 사람이 어찌 사는지 궁금했소."`,
  opts: [
    { t: '자리에 나간다', hint: '',
      go: function* (x, fx) {
        if (x.foe.nat === '강직' || x.foe.nat === '인선') { fx.tie(x.foe, '빚', '술자리에서 그가 귀한 말을 일러 주었다'); fx.merit(10); fx.say(`잔이 몇 번 돌고 그가 목소리를 낮췄다. "자네 쪽 장터 길목을 노리는 사람이 우리 쪽에만 있는 게 아니네." 그 말은 이듬해 맞아떨어졌다.`, 'ok'); }
        else if (hard(x.foe) && x.member) { fx.say(`그는 술잔 너머로 넌지시 물었다. "자네 같은 사람이 왜 ${x.myF ? x.myF.n : '그런 데'}에 묶여 있나. 우리 쪽 자리는 넓네." 웃으며 사양하자 그도 웃었지만 잔을 세게 내려놓았다.`, 'act'); }
        else { fx.tie(x.foe, '은', '오랜만에 술잔을 나누었다'); fx.say(`다툼 이야기는 한 마디도 나오지 않았다. 그는 제 집 뒤뜰의 매화 이야기만 하다가, 헤어질 때 내 손을 두 번 쥐었다.`, 'ok'); }
      } },
    { t: '사양한다', hint: '',
      go: function* (x, fx) { fx.say(`심부름 온 사람에게 몸이 좋지 않다고 전했다. 이튿날 문 앞에 좋은 술 한 병이 놓여 있었다.`, 'muted'); } },
  ],
});

// ---------- 문을 열어 주었던 사람이 돌아왔다 ----------
E.push({
  id: 'arc.later.doorGuest', on: 'later', age: [14, 90],
  when: x => up(x.p),
  ask: '다시 온 손님',
  text: x => `${x.J(x.nm(x.p), '이가')} 내 집 문 앞에 서 있었다. 피 흘리며 문설주에 기대던 그 사람이었다. 이번에는 두 발로 반듯하게 서서 손에 무언가를 들고 있었다.`,
  opts: [
    { t: '맞아들인다', hint: '사람됨에 따라 다른 것을 들고 왔다',
      go: function* (x, fx) {
        const n = x.p.nat;
        if (n === '강직' || n === '인선') { fx.tie(x.p, '은', '피 흘리던 밤에 그에게 문을 열어 주었다'); fx.money(2); fx.fame(10); fx.say(`그가 비단에 싼 은자를 내밀었다. "그날 밤 문을 연 사람은 당신 하나였소. 다음에 칼이 필요하면 나를 부르시오." 거절해도 그는 끝내 두고 갔다.`, 'ok'); }
        else if (n === '유아') { fx.mem('doorGuestFavor'); fx.say(`그가 보따리를 풀었다. 남의 문양이 찍힌 금붙이가 쏟아졌다. "며칠만 맡아 주시오. 그날 밤처럼." 웃는 얼굴이었다. 그날의 빚이 이렇게 돌아왔다.`, 'act'); }
        else if (n === '반골') { fx.tie(x.p, '의형제', '피 흘리던 밤에 맺은 인연'); fx.say(`그가 술병 두 개를 내려놓았다. "${x.fn(x.p.fid)}에서 누가 뭐라 하든, 내 사람은 내가 고르겠소." 그날 밤 우리는 잔에 피를 떨구었다.`, 'ok'); }
        else { fx.money(1); fx.say(`그는 은자 한 닢과 마른 고기 한 꾸러미를 놓고 갔다. "빚은 갚아야 잠이 오오." 차 한 잔을 다 마시기도 전에 일어섰다.`, 'ok'); }
      } },
    { t: '얼굴만 보고 돌려보낸다', hint: '',
      go: function* (x, fx) { fx.say(`"살았으면 되었소." 그는 들고 온 것을 다시 품에 넣고 고개를 숙였다. 골목 끝에서 한 번 더 돌아보았다.`, 'muted'); } },
  ],
});

// ---------- 후계 다툼의 셈: 내가 도운 후계의 그 뒤 ----------
// 상태: 죽음·수장·밀려남·다툼 중. 내 사문 일이면 줄서기의 값, 남의 사문 일이면 도운 사람의 처지
const rkState = x => (x.p.dead ? 'dead' : x.p.seat === '수장' ? 'head' : x.a.done ? 'lost' : 'on');
const rkMine = x => !!(x.member && x.myF && x.myF.id === x.a.a);
E.push({
  id: 'arc.later.heirReckoning', on: 'later', age: [16, 90],
  when: x => !!x.p && !!x.a && (x.d.side ? rkMine(x) : !rkMine(x)),
  ask: '도운 사람의 그 뒤',
  text: x => {
    const s = rkState(x), A = x.fn(x.a.a);
    if (rkMine(x)) {
      if (s === 'dead') return `내가 편을 들었던 ${x.J(x.bare(x.p), '은는')} 이미 세상에 없다. ${lex(x.myF).bros}이 줄을 다시 섰다. 그때 누가 어디 서 있었는지 기억하는 사람들이 아직 남아 있었다.`;
      if (s === 'head') return `내가 편을 들었던 ${x.J(x.bare(x.p), '이가')} 수장 자리에 앉았다. 축하 인사를 받는 줄이 ${gateOf(x.myF)} 밖까지 이어졌다. 그가 줄 끝의 나를 먼저 알아보았다.`;
      if (s === 'lost') return `다툼은 ${x.J(x.bare(x.p), '이가')} 지는 것으로 끝났다. 새 수장 쪽 사람들이 지난 줄서기를 헤아리고 다녔다. 내 이름 옆에도 표시가 있었다.`;
      return `다툼은 아직 끝나지 않았다. ${x.J(x.bare(x.p), '이가')} 사람을 보내 나를 불렀다. "저쪽 처소에 누가 드나드는지 알아 오게. 자네라면 의심받지 않을 걸세."`;
    }
    if (s === 'dead') return `${x.J(x.bare(x.p), '은는')} 끝내 다시 일어서지 못하고 세상을 떠났다. 그의 시동이 낡은 검 한 자루를 들고 나를 찾아왔다. "주인님이 마지막에 당신 이름을 말했습니다."`;
    if (s === 'head') return `밀려날 줄 알았던 ${x.J(x.bare(x.p), '이가')} ${A}의 수장 자리에 올랐다. 그가 보낸 사람이 비단 보따리를 들고 내 집 문 앞에 섰다. "그 겨울 일을 갚으러 왔습니다."`;
    if (s === 'lost') return `${x.J(x.bare(x.p), '은는')} 끝내 ${A}에 돌아가지 못했다. 떠돌이가 된 그가 해 진 뒤 내 집 문을 두드렸다. "한 번 더 신세를 져도 되겠소?"`;
    return `상처를 털고 일어난 ${x.J(x.bare(x.p), '이가')} 다시 ${A}의 다툼에 나섰다. 그가 사람을 보내 나를 불렀다. "산 아래 소식을 내게 전해 줄 사람이 필요하네."`;
  },
  opts: [
    { t: x => (rkMine(x) ? { dead: '고개를 들고 지낸다', head: '찾아가 인사를 올린다', lost: '새 수장에게 머리를 숙인다', on: '부탁을 받든다' } : { dead: '남긴 것을 받는다', head: '보낸 것을 받는다', lost: '다시 문을 연다', on: '부탁을 받든다' })[rkState(x)], hint: '',
      go: function* (x, fx) {
        const s = rkState(x), mine = rkMine(x);
        if (mine) {
          if (s === 'dead') { fx.rep(x.myF.id, -3); fx.say(`새 ${HW(x.myF)[0]} 쪽 ${lex(x.myF).sr} 하나가 지나가며 내 어깨를 툭 쳤다. "죽은 사람 편이었지." 그 한 마디로 맡던 일 하나가 다른 손에 넘어갔다.`, 'ng'); return; }
          if (s === 'head') {
            fx.merit(25); fx.rep(x.myF.id, 8); fx.tie(x.p, '은', '어려울 때 곁에 섰다');
            if (hard(x.p)) fx.say(`그가 나를 내실로 불렀다. "자리를 하나 주지. 대신 저쪽에 섰던 자들의 이름을 적어 오게." 붓을 받아 든 손이 무거웠다.`, 'act');
            else fx.say(`그가 사람들 앞에서 내 손을 잡았다. "공은 공이고 사는 사일세. 자네는 앞으로 일로 보여 주게." 그 말이 상보다 오래 남았다.`, 'ok');
            return;
          }
          if (s === 'lost') { fx.rep(x.myF.id, -5); fx.say(`떠난 사람을 따르겠다 해 보았자 갈 곳이 없었다. 새 수장 앞에 나가 머리를 숙였다. 그는 받아 주었지만, 그 뒤 몇 해 동안 나는 외원 일만 맡았다.`, 'ng'); return; }
        }
        if (s === 'dead') { fx.mem('heirSword'); fx.fame(5); fx.say(`검집에는 손때가 반들반들했다. 시동은 검을 내 손에 쥐여 주고 울지 않으려 입술을 깨물었다. 그 사람이 나를 그렇게 기억했다는 것이 검보다 무거웠다.`, 'ok'); return; }
        if (s === 'head') {
          fx.money(2); fx.fame(15);
          if (hard(x.p)) { fx.tie(x.p, '은', '어려울 때 곁에 있었다'); fx.say(`보따리 안에는 은자와 함께 짧은 글이 있었다. "언제든 산에 오르게. 자네 자리는 내가 만들겠네. 대신 그때 일은 누구에게도 말하지 말게."`, 'act'); }
          else { fx.tie(x.p, '은', '어려울 때 약을 구해 주었다'); fx.say(`보따리 안에는 은자와 함께 그의 글씨가 있었다. "그 겨울 당신 집 문이 열려 있었기에 오늘이 있소." 심부름 온 사람이 세 번 절하고 돌아갔다.`, 'ok'); }
          return;
        }
        if (s === 'lost') {
          fx.money(-1); fx.tie(x.p, '은', '떠돌 때 두 번 문을 열어 주었다');
          if (x.p.nat === '유아') { fx.money(-1); fx.say(`그는 사흘을 묵었다. 나흘째 아침 그의 방은 비었고, 내 장롱 속 은자 주머니도 함께 비어 있었다. 탁자 위에 "빌려 가오" 한 줄이 남았다.`, 'ng'); }
          else fx.say(`그는 사흘을 묵으며 장작을 패고 물을 길었다. 떠나는 날 아침, 산 쪽은 한 번도 돌아보지 않았다.`, 'ok');
          return;
        }
        if (fx.check('지략', 55)) { fx.tie(x.p, '은', '다툼 중에 소식을 날라 주었다'); x.a[x.a.pa === x.p.id ? 'backA' : 'backB'] = (x.a[x.a.pa === x.p.id ? 'backA' : 'backB'] || 0) + 0.15; fx.say(mine ? `밤마다 저쪽 처소 앞 등불을 세었다. 드나드는 얼굴 가운데 바깥 세력의 사람이 섞여 있었다. 그 말을 전하자 그의 눈이 날카로워졌다.` : `장날마다 저쪽 사람들이 누구를 만나는지 적어 보냈다. 그 가운데 바깥 세력의 사람이 섞여 있었다. 그 말을 받은 그의 답장은 한 줄이었다. "알았네."`, 'ok'); }
        else { if (up(x.foe)) fx.tie(x.foe, '원', '그쪽을 엿보았다'); fx.hurt(1, '남의 다툼에 소식을 나르다 맞았다'); fx.say(mine ? `사흘째 밤 저쪽 문도에게 들켰다. 연무장 뒤에서 몇 대 맞고 나서야 풀려났다. 이튿날 내 이름이 저쪽 사람들 입에 올랐다.` : `사흘째 밤 저쪽 사람에게 들켰다. 골목에서 몇 대 맞고 나서야 풀려났다. "산 아래 사람은 산 아래 일이나 하라."`, 'ng'); }
      } },
    { t: '몸을 낮추고 거리를 둔다', hint: '',
      go: function* (x, fx) {
        const s = rkState(x);
        if (s === 'head' && !x.p.dead) { fx.say(rkMine(x) ? `줄에서 한 걸음 물러나 고개만 숙이고 처소로 돌아갔다. 그가 무언가 말하려다 다음 사람의 인사를 받았다. 어느 쪽에도 기대지 않는 사람이라는 말이 뒤에 남았다.` : `보낸 것을 돌려보내고 인사만 전했다. 심부름 온 사람이 보따리를 다시 안고 한참 머뭇거리다 돌아갔다. 어느 쪽에도 기대지 않는 사람이라는 말이 뒤에 남았다.`, 'muted'); return; }
        // 남의 사문 일: 문 앞에 선 사람에게 답을 해야 한다
        if (!rkMine(x) && s === 'lost') { fx.say(`문을 열지 않고 문틈으로 말린 떡 몇 조각만 내밀었다. 그는 한참 서 있다가 떡을 받아 들고 돌아섰다. 다시는 내 집 문을 두드리지 않았다.`, 'muted'); return; }
        if (!rkMine(x) && s === 'dead') { fx.say(`검은 받지 않았다. "주인 곁에 두어라." 시동은 검을 품에 안고 한참 서 있다가 돌아갔다.`, 'muted'); return; }
        if (!rkMine(x) && s === 'on') { fx.say(`심부름 온 사람에게 고개를 저었다. "남의 집 다툼에 끼어들 처지가 못 되오." 그 뒤로 다시 부르는 사람은 없었다.`, 'muted'); return; }
        fx.say(`말을 줄이고 내 일만 했다. 산 위의 바람이 지나가기를 기다리는 사이 계절이 두 번 바뀌었다.`, 'muted');
      } },
  ],
});
// ---------- 앙갚음 ----------
E.push({
  id: 'arc.later.reprisal', on: 'later', age: [12, 90],
  when: x => up(x.p),
  ask: '찾아온 앙갚음',
  text: x => `해 질 녘 ${x.J(x.nm(x.p), '이가')} 보낸 사내들이 집 앞을 막아섰다. 앞선 자가 손가락으로 내 가슴을 찔렀다. "${x.d.why || '지난 일'}, 그게 너라던데."`,
  opts: [
    { t: '사정을 털어놓고 용서를 빈다', hint: '보낸 사람의 됨됨이에 달렸다',
      go: function* (x, fx) {
        if (soft(x.p)) { fx.say(`사내 하나가 내 말을 그대로 전하러 갔다가 돌아왔다. "이번만이라 하신다." 그들은 내 집 대문에 금을 하나 긋고 갔다.`, 'ok'); }
        else if (x.p.nat === '강직') { fx.hurt(1, '앙갚음으로 맞았다'); fx.say(`"사정은 알겠다. 그래도 값은 치러야지." 매는 정확히 열 대였다. 그 뒤로 그들은 다시 오지 않았다.`, 'act'); }
        else { fx.hurt(2, '앙갚음으로 크게 맞았다'); fx.say(`"비는 소리는 들으라고 보낸 게 아니다." 그들은 내 무릎을 꿇린 채 매질을 했다. 한 달을 지팡이를 짚었다.`, 'ng'); }
      } },
    { t: x => (x.member ? `${x.myF.n}에 알리고 뒤에 선다` : '관아 포졸 집에 몸을 맡긴다'), hint: '빚이 하나 생긴다',
      go: function* (x, fx) {
        if (x.member && x.myF && x.myF.id !== x.p.fid) { fx.rep(x.myF.id, -2); fx.say(`${lex(x.myF).bros}이 몰려나오자 사내들이 흩어졌다. ${elder(x.myF)} 하나가 나를 보고 혀를 찼다. "네 일로 ${x.J(x.myF.n, '이가')} 칼을 들게 하지 마라."`, 'muted'); }
        else if (x.member) { fx.hurt(1, '같은 편이 보낸 사내들에게 맞았다'); fx.say(`${x.fn(x.myF.id)} 안에서 보낸 사람들이었다. ${lex(x.myF).bros}은 못 본 척 고개를 돌렸고, 나는 그 자리에서 매를 맞았다.`, 'ng'); }
        else if (!x.member && rich(x, 1)) { fx.money(-1); fx.say(`포졸 집 행랑에서 열흘을 지냈다. 은자 한 닢이 들었고, 그사이 사내들은 다른 일로 바빠졌다.`, 'muted'); }
        else { fx.hurt(1, '숨을 데가 없어 맞았다'); fx.say(`포졸 집 대문을 두드렸지만 빈손으로 온 사람에게 문은 열리지 않았다. 돌아 나오는 골목에서 사내들이 기다리고 있었다. 몽둥이가 등에 떨어지고 나서야 그들은 흩어졌다.`, 'ng'); }
      } },
    { t: '짐을 싸서 고을을 떠난다', hint: '발이 빨라야 한다',
      go: function* (x, fx) {
        if (fx.check('순발', 50)) { fx.mem('fledReprisal'); fx.say(`그날 밤 담을 넘어 산길로 빠졌다. 사흘 걸어 낯선 고을에 닿았다. 등 뒤의 일은 거기서 끊겼다.`, 'ok'); }
        else { fx.hurt(1, '달아나다 붙잡혀 맞았다'); fx.say(`고갯마루에서 그들이 먼저 기다리고 있었다. 짐 보따리가 비탈로 굴러떨어졌고, 몽둥이가 등과 다리에 떨어졌다. 나는 기다시피 고을로 되돌아왔다.`, 'ng'); }
      } },
  ],
});

// ---------- 자란 아이 ----------
E.push({
  id: 'arc.later.orphanGrown', on: 'later', age: [20, 95],
  when: x => !!x.d && !!x.d.dead,
  ask: '자란 아이',
  text: x => `${x.d.kept ? '내가 거둔 아이가' : '산사로 보냈던 아이가'} 어른이 되어 내 앞에 섰다. 키가 문설주에 닿을 만큼 컸다. "${x.d.dead}의 일을 이제는 알아야겠습니다. ${up(x.p) ? `그 사람, ${x.J(x.nm(x.p), '은는')} 아직 살아 있지요?` : '그 일을 한 사람은 어디에 묻혔습니까?'}"`,
  opts: [
    { t: '원한을 놓으라고 타이른다', hint: '아이와의 정이 깊어야 듣는다',
      go: function* (x, fx) {
        if (x.d.kept && fx.check('풍모', 45)) { fx.fame(10); fx.say(`"네 아버지 일을 갚으면 그 집 아이가 또 너를 찾아온다." 그는 한참 주먹을 쥐었다 폈다. 그날 밤 그는 아버지의 칼집을 내 앞에 내려놓았다.`, 'ok'); }
        else if (!up(x.p)) { fx.say(`"갚을 사람이 없으면 칼은 내려놓아라." 그는 한참 말이 없다가 고개를 끄덕였다. 그래도 그 눈빛은 쉽게 식지 않았다.`, 'muted'); }
        else { fx.say(`"${x.d.kept ? '키워 주신' : '살 길을 열어 주신'} 은혜는 잊지 않겠습니다. 그래도 이것만은 제 일입니다." 그는 절을 하고 떠났다. 등에 낡은 칼집이 매여 있었다.`, 'muted'); }
      } },
    { t: '아는 것을 다 말해 준다', hint: '피가 다시 돈다',
      go: function* (x, fx) {
        if (up(x.p)) { fx.say(`${x.J(x.nm(x.p), '이가')} 어디 사는지, 그날 무엇이 있었는지 아는 대로 말했다. 그는 끝까지 울지 않았다. 이튿날 새벽 그의 방은 비어 있었다.`, 'act'); if (!x.p.fixed && x.P.R() < 0.5) { fx.harm(x.p, '다침'); fx.lore(`${x.J(x.nm(x.p), '이가')} 길에서 젊은 칼에게 습격을 받았다. 그 젊은이는 ${x.d.dead}의 아들이라고 외쳤다고 한다.`); } }
        else fx.say(`그 사람은 이미 죽었다고 말해 주었다. 그는 한참 허공을 보다가 말했다. "그럼 이 칼은 어디에 두어야 합니까." 나는 대답하지 못했다.`, 'muted');
      } },
    { t: '모른다고 한다', hint: '',
      go: function* (x, fx) { fx.say(`"그때는 나도 아무것도 몰랐다." 그는 내 눈을 오래 보았다. 믿지 않는 눈이었지만 더 묻지 않았다.`, 'muted'); } },
  ],
});

// ---------- 다리 위의 포로 ----------
E.push({
  id: 'arc.later.hostageDebt', on: 'later', age: [18, 90],
  when: x => up(x.foe),
  ask: '다리 위의 젊은이',
  text: x => `${x.foe ? x.fn(x.foe.fid) : '저쪽'} 옷을 입은 사내가 나를 찾아왔다. 다리 위에서 풀려나던 그 포로였다. 이제 수염이 제법 났고, 허리에 칼을 차고 있었다. "${x.d.talk ? '물을 먹여 준 분을 잊지 않았습니다.' : '약조를 지켜 저를 돌려보내 준 분을 뵈러 왔습니다.'}"`,
  opts: [
    { t: '반갑게 맞는다', hint: '',
      go: function* (x, fx) {
        if (hard(x.foe)) { fx.mem('hostageWarn'); fx.say(`그가 목소리를 낮췄다. "${x.J(x.short(x.foe), '이가')} 당신 쪽을 다시 노립니다. 이번엔 다리 같은 데가 아닙니다." 말을 마치자 그는 뒤도 돌아보지 않고 떠났다.`, 'act'); if (x.member) fx.merit(15); }
        else { fx.tie(x.foe, '은', '포로로 잡혔던 제 사람을 돌려보내 주었다'); fx.say(`그는 ${x.J(x.short(x.foe), '이가')} 보낸 차 한 봉을 내밀었다. "그날 이야기를 들으시고 한 번 뵙고 싶다 하셨습니다."`, 'ok'); }
      } },
    { t: '저쪽 사람과는 말을 섞지 않는다', hint: '',
      go: function* (x, fx) { fx.say(`문을 반쯤 열고 고개만 저었다. 그는 잠시 서 있다가 들고 온 것을 문턱에 놓고 갔다. 마른 대추 한 봉지였다.`, 'muted'); } },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
