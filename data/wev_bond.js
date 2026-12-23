// 세계 사건 — 인연과 은원(세계 사람끼리 맺은 의형제·혼인·연모·맹우·은·원을 내가 곁에서 보거나 그 사이에 끼어든다). 작성 규칙: docs/v3-world-events.md
(function (G) {
const E = G.WORLDEVENTS = G.WORLDEVENTS || [];
const WG = () => G.WORLDGEN;
const hard = p => !!p && (p.nat === '유아' || p.nat === '반골');
// 나 읽기(engine/act.js S.me): 성정·눈·말재주·정사마. 같은 사건에 사람마다 다른 길을 연다(2026-12-21)
const meOf = x => (G.LIFE && G.LIFE.ACT && G.LIFE.ACT.me) ? G.LIFE.ACT.me(x.P) : {};
const soft = p => !!p && (p.nat === '인선' || p.nat === '중용');
const ok = p => !!p && !p.dead && !p.gone;
// 대응 층의 수가 장면의 결말이면(route own) 그 수는 바탕의 물러서는 길에 얹힌다. 그 길의 결과·값까지 몰래 치르지 않게 한다(engine/bondev.js rpOwn과 같은 뜻, 4차 검수 p14).
// 바탕 길을 골랐으면 P.curPick이 그 길의 글이고, 대응 층의 수를 골랐으면 그 수의 글이다
const rpOwn = (x, lab) => !!(x.P && !x.P.auto && x.P.curPick && x.P.curPick !== lab && G.LIFE && G.LIFE.RPT);
// 불문 사람: 술·고기·정분이 걸린 장면에서는 빼거나 다르게 쓴다
const monk = (x, p) => !!p && (x.w.F[p.fid] || {}).rel === '불';
// 다툼의 까닭(명사). 사건이 남긴 문장꼴 까닭(「~했다」)은 글에 끼울 수 없으니 뺀다
const whyOf = x => { const w = (x.arc && (x.arc.whyT || x.arc.why)) || (x.t && x.t.why) || ''; if (!w || /다$/.test(w)) return ''; return w === '자리' ? '후계 자리' : w; };
const whyIl = x => { const w = whyOf(x); return w ? `${w} 일로` : '묵은 시비로'; };
// 두 사람 사이의 인연·원한을 지운다(방향 무관)
const pairCut = (x, a, b, k) => { if (a && b) G.WORLDGEN.cutTie(x.w, a.id, b.id, k); };
const pairHas = (x, a, b, k) => !!(x.W && a && b && x.W.ties.some(t => t.k === k && ((t.a === a.id && t.b === b.id) || (t.a === b.id && t.b === a.id))));
const mineOf = x => x.myF ? [x.p1, x.p2].find(p => p && p.fid === x.myF.id) || null : null;
const otherOf = (x, p) => p === x.p1 ? x.p2 : x.p1;
// 그 세력이 다른 집과 벌이는 살아 있는 다툼(not 세력은 뺀다)
const arcsOf = (x, fid, not) => WG().liveArcs(x.w, fid).filter(a => !a.blind && a.b && a.st >= 1 && a.a !== not && a.b !== not);
const foeFid = (a, fid) => a.a === fid ? a.b : a.a;

// =====================================================================
// 의형제: 맹약한 두 집의 후계가 술잔에 피를 떨군다
// =====================================================================
E.push({
  id: 'bond.sworn.feast', on: 'wtie', k: ['의형제'], age: [15, 80],
  when: x => x.P.year - x.t.y <= 1 && (x.side === 'mine' || x.member || (x.P.fame || 0) >= 80),
  ask: '피를 떨군 잔',
  text: x => `방석이 셋 놓여 있었다. 둘은 의형제를 맺을 ${x.J(x.nm(x.p1), '과와')} ${x.nm(x.p2)}의 것이고, 하나는 증인의 것이었다. ${x.J(x.F1.n, '과와')} ${x.J(x.F2.n, '이가')} 맹약을 다진 끝에 마련한 자리였다. ${x.side === 'mine' ? '우리 쪽에서 증인을 내기로 해서 내가 왔다.' : x.member ? '사문에서 하객으로 나를 보냈는데, 와 보니 증인 자리가 비어 있었다.' : '얼굴도 모르는 내게 증인으로 와 달라는 서찰이 왔었다.'} 두 사람이 한 잔에 손끝의 피를 떨구었다. ${x.J(x.short(x.p1), '이가')} 먼저 마시고, 잔을 내 앞에도 밀어 놓았다.`,
  opts: [
    { t: '증인으로 잔을 받는다', hint: '두 사람 모두와 얼굴을 튼다',
      go: function* (x, fx) {
        fx.tie(x.p1, '은', '의형제 자리의 증인을 서 주었다'); fx.tie(x.p2, '은', '의형제 자리의 증인을 서 주었다'); fx.fame(10);
        if (x.p1.nat === '강직') fx.say(`잔을 비우자 ${x.J(x.short(x.p1), '이가')} 짧게 고개를 숙였다. "오늘을 본 사람이니 남이라 하지 않겠소." 그날 밤 두 집 사람들은 한 상에서 늦도록 술을 마셨다.`, 'ok');
        else fx.say(`${x.J(x.short(x.p2), '이가')} 내 잔을 다시 채웠다. "형님과 나 사이에 금이 가면 그대가 먼저 꾸짖어 주시오." 웃음 섞인 말이었지만 눈은 웃지 않았다.`, 'ok');
      } },
    { t: '두 사람의 눈빛을 살핀다', hint: '보는 힘이 있어야 보인다. 수상하면 아우 쪽에 귀띔한다',
      go: function* (x, fx) {
        const sees = fx.check('수읽기', 55) || fx.check('지략', 60) || x.P.realm >= x.p1.realm + 1;
        if (!sees) { fx.say('잔이 오가고 덕담이 이어졌다. 두 사람의 속까지는 보이지 않았다.', 'muted'); return; }
        if (hard(x.p1)) {
          fx.mem('swornDoubt'); fx.tie(x.p2, '은', '의형의 속셈을 귀띔해 주었다'); fx.tie(x.p1, '원', '의형제 자리에서 뒷말을 했다');
          fx.say(`${x.J(x.short(x.p1), '은는')} 잔을 들 때마다 ${x.F2.n} 장로들 쪽을 헤아렸다. 자리를 파할 무렵 ${x.short(x.p2)}에게 그 말을 건넸다. 그는 웃음을 거두고 오래 형의 등을 보았다.`, 'act');
          fx.later('bond.later.swornSplit', 2, { p1: x.p1, p2: x.p2, why: 'doubt' });
        } else fx.say(`${x.J(x.short(x.p1), '은는')} 아우의 잔이 빌 때마다 먼저 채웠다. 셈으로 맺은 자리는 아니었다. 귀띔할 것이 없었다.`, 'ok');
      } },
    { t: '자리만 채우고 일찍 나온다', hint: '',
      go: function* (x, fx) { if (rpOwn(x, '자리만 채우고 일찍 나온다')) return; fx.say('축사가 길어질 무렵 뒷문으로 나왔다. 등 뒤에서 북소리가 밤늦게까지 이어졌다.', 'muted'); } },
  ],
});

E.push({
  id: 'bond.sworn.warning', on: 'wtie', k: ['의형제'], age: [14, 80],
  when: x => { const a = arcsOf(x, x.p2.fid, x.p1.fid)[0]; x._swArc = a || null; return !!a && x.p2.body === '멀쩡'; },
  ask: '형이 보낸 경고',
  text: x => `${x.J(x.nm(x.p1), '이가')} 사람을 보내 나를 찾았다. "${x.J(x.fn(foeFid(x._swArc, x.p2.fid)), '이가')} 아우의 집을 치려고 사람을 모은다는 말을 들었소. 내 집 사람이 움직이면 눈에 띄니, 그대가 ${x.bare(x.p2)} 아우에게 이 말을 전해 주시오." 그가 쥐여 준 것은 반으로 쪼갠 옥패 한쪽이었다.`,
  opts: [
    { t: '밤길을 달려 전한다', hint: '순발과 체력이 받쳐야 제때 닿는다',
      go: function* (x, fx) {
        const a = x._swArc;
        if (fx.check('순발', 50) || fx.check('체력', 55)) {
          fx.tie(x.p1, '은', '의제에게 경고를 날라 주었다'); fx.tie(x.p2, '은', '경고를 날라 주었다');
          if (hard(x.p2)) { fx.nudge(1, a); fx.say(`옥패를 맞춰 본 ${x.J(x.short(x.p2), '은는')} 곧장 칼을 찼다. "기다릴 것 없다. 저쪽이 모이기 전에 먼저 친다." 막으려던 다툼이 오히려 앞당겨졌다.`, 'act'); }
          else { fx.nudge(-1, a); fx.help(0.1, x.p2.fid, a); fx.say(`옥패를 맞춰 본 ${x.J(x.short(x.p2), '은는')} 문단속부터 시켰다. "형님께 진 빚이 하나 늘었군." 며칠 뒤 저쪽 사람들이 빈손으로 흩어졌다는 말이 들렸다.`, 'ok'); }
        } else { fx.harm(x.p2, '다침'); fx.tie(x.p1, '은', '늦게나마 경고를 날라 주었다'); fx.say(`산길에서 길을 잃고 하루를 버렸다. 닿았을 때는 이미 칼부림이 끝난 뒤였고, ${x.J(x.short(x.p2), '은는')} 팔을 싸맨 채 옥패를 받아 들었다.`, 'ng'); }
      } },
    { t: '그 말을 저쪽에 판다', hint: '돈은 되지만 피를 부른다',
      go: function* (x, fx) {
        const a = x._swArc, ff = foeFid(a, x.p2.fid);
        fx.money(3); fx.infamy(15); fx.help(0.15, ff, a); fx.harm(x.p2, '다침');
        fx.wtie(x.p2, x.p1, '원', '형이 보낸 경고가 새어 나갔다');
        fx.say(`${x.fn(ff)} 쪽 사람은 내 말을 듣고 은자를 세어 주었다. 저쪽은 서둘러 칼을 뽑았고 ${x.J(x.short(x.p2), '은는')} 피를 흘리며 물러났다. 경고가 어디서 샜는지를 두고 ${x.bare(x.p2)}의 눈이 형에게로 향했다는 말이 돌았다.`, 'ng');
        fx.later('bond.later.swornSplit', 2, { p1: x.p1, p2: x.p2, why: 'leak' });
      } },
    { t: '남의 집 싸움에 끼지 않는다', hint: '',
      go: function* (x, fx) { if (rpOwn(x, '남의 집 싸움에 끼지 않는다')) return;
        if (x.p1.nat === '강직' || x.p1.nat === '인선') fx.say(`그는 옥패를 거두며 고개를 끄덕였다. "그럼 내가 직접 가지." 그날 밤 그의 말이 동쪽 길로 달려 나갔다.`, 'muted');
        else { fx.tie(x.p1, '원', '의제에게 갈 경고를 거절했다'); fx.say(`"그대 이름은 기억해 두겠소." 그는 옥패를 소매에 넣고 돌아섰다.`, 'muted'); }
      } },
  ],
});

E.push({
  id: 'bond.sworn.spar', on: 'wtie', k: ['의형제'], age: [14, 80],
  when: x => (hard(x.p1) || hard(x.p2)) && x.p1.body === '멀쩡' && x.p2.body === '멀쩡' && !monk(x, x.p1) && !monk(x, x.p2),
  ask: '술자리의 칼끝',
  text: x => `객잔 이층에서 술이 오른 ${x.J(x.short(x.p1), '과와')} ${x.J(x.short(x.p2), '이가')} 장난처럼 검을 뽑았다. 처음에는 둘 다 웃고 있었다. 몇 합이 지나자 ${x.bare(hard(x.p1) ? x.p1 : x.p2)}의 눈에서 웃음이 걷혔다. 칼끝이 진짜로 사람을 겨누고 있었다.`,
  opts: [
    { t: '사이에 뛰어들어 검을 떼어 놓는다', hint: '경지가 받쳐야 다치지 않는다',
      go: function* (x, fx) {
        if (x.P.realm >= Math.max(x.p1.realm, x.p2.realm) - 1 || fx.check('순발', 60)) {
          fx.fame(15); fx.tie(x.p1, '은', '칼을 섞던 술자리를 말려 주었다'); fx.tie(x.p2, '은', '칼을 섞던 술자리를 말려 주었다');
          fx.say(`두 칼등을 한꺼번에 눌러 탁자에 박았다. 객잔이 조용해졌다. ${x.J(x.short(x.p2), '이가')} 먼저 웃음을 터뜨렸고, 형제는 그 칼을 뽑지 않은 채 다시 잔을 들었다.`, 'ok');
        } else { fx.hurt(1, '의형제의 칼 사이에 끼어들었다'); fx.tie(x.p1, '은', '칼 사이에 끼어들어 대신 베였다'); fx.say('칼끝 하나가 내 어깨를 스쳤다. 피를 보자 두 사람이 동시에 검을 거두었다. 미안하다는 말을 들으며 상처를 싸맸다.', 'ng'); }
      } },
    { t: '큰 소리로 말린다', hint: '풍모가 있어야 듣는다',
      go: function* (x, fx) {
        if (fx.check('풍모', 55)) { fx.tie(x.p1, '은', '술자리를 말려 주었다'); fx.say(`"형제가 남의 집 이층을 부술 셈이오?" 구경꾼들이 웃었고, 두 사람도 머쓱하게 검을 내렸다.`, 'ok'); }
        else {
          const lo = x.p1.realm <= x.p2.realm ? x.p1 : x.p2, hi = otherOf(x, lo);
          fx.harm(lo, '다침'); fx.wtie(lo, hi, '원', '술자리 겨룸에서 베였다');
          fx.say(`내 말은 칼소리에 묻혔다. ${x.short(hi)}의 검이 ${x.short(lo)}의 옆구리를 갈랐다. 피를 본 뒤에야 둘은 멈췄고, 아무도 먼저 사과하지 않았다.`, 'ng');
          fx.later('bond.later.swornSplit', 2, { p1: hi, p2: lo, why: 'cut', rev: lo === x.p1 });
        }
      } },
    { t: '구경꾼들 틈에서 지켜본다', hint: '',
      go: function* (x, fx) { if (rpOwn(x, '구경꾼들 틈에서 지켜본다')) return;
        if (!hard(x.p1) || !hard(x.p2)) { const calm = hard(x.p1) ? x.p2 : x.p1; fx.say(`성미가 덜 급한 ${x.J(x.short(calm), '이가')} 먼저 검을 거두었다. ${calm === x.p1 ? '"아우, 그만 취하게."' : '"형님, 취하셨소."'} 남은 쪽도 혀를 차며 칼을 꽂았다.`, 'muted'); }
        else { const lo = x.p1.realm <= x.p2.realm ? x.p1 : x.p2, hi = otherOf(x, lo); fx.harm(lo, '다침'); fx.wtie(lo, hi, '원', '술자리 겨룸에서 베였다'); fx.say(`어느 쪽도 물러서지 않았다. 결국 ${x.J(x.short(lo), '이가')} 피를 흘리며 계단을 굴렀다. 형제의 잔은 그대로 탁자에 남았다.`, 'ng'); fx.later('bond.later.swornSplit', 2, { p1: hi, p2: lo, why: 'cut', rev: lo === x.p1 }); }
      } },
  ],
});

E.push({
  id: 'bond.sworn.tab', on: 'wtie', k: ['의형제'], who: 'free', age: [14, 80],
  when: x => x.P.year - x.t.y <= 2,
  ask: '잔치 외상',
  text: x => `${x.J(x.nm(x.p1), '과와')} ${x.J(x.nm(x.p2), '이가')} 의형제를 맺은 뒤 이 고을 객잔에서 사흘 밤낮 잔치를 벌였다. ${monk(x, x.p1) || monk(x, x.p2) ? '차와 소찬을' : '술과 고기를'} 댄 것은 나였는데, 셈은 고스란히 외상으로 남았다. 장부를 들고 찾아갈 곳은 둘 가운데 하나였다.`,
  opts: [
    { t: x => `${x.short(x.p1)}에게 간다`, hint: '그 사람의 성정에 달렸다',
      go: function* (x, fx) {
        if (x.p1.nat === '강직' || x.p1.nat === '인선') { fx.money(3); fx.tie(x.p1, '빚', '그가 잔치 외상을 적힌 값보다 넉넉히 갚아 주었다'); fx.say(`그는 장부를 펼쳐 보지도 않았다. "형제 맺은 날 남의 등을 치면 쓰나." 은자는 적힌 값보다 많았다.`, 'ok'); }
        else if (fx.check('풍모', 55)) { fx.money(2); fx.say(`"아우가 낸다던데." 그가 눈을 굴리다 구경하는 문하들을 보고는 주머니를 풀었다. 깎인 값이었지만 받았다.`, 'muted'); }
        else { fx.tie(x.p1, '원', '외상값을 따지러 왔다'); fx.say(`"그 셈은 아우 몫이다." 그의 문하가 장부를 빼앗아 바닥에 던졌다. 발자국이 찍힌 장부를 주워 돌아왔다.`, 'ng'); }
      } },
    { t: x => `${x.short(x.p2)}에게 간다`, hint: '그 사람의 성정에 달렸다',
      go: function* (x, fx) {
        if (soft(x.p2) || x.p2.nat === '강직') { fx.money(3); fx.tie(x.p2, '빚', '그가 형 몫까지 잔치 외상을 갚아 주었다'); fx.say(`그는 웃으며 값을 치렀다. "형님 몫까지 내가 내겠소. 대신 형님께는 말하지 마시오, 체면 상하시니."`, 'ok'); }
        else { fx.money(1); fx.wtie(x.p2, x.p1, '원', '잔치 외상을 떠넘겼다'); fx.say(`그는 혀를 차며 반만 냈다. "나머지는 형님한테 받아라. 형 노릇은 입으로만 하시는군." 그 말이 장터를 한 바퀴 돌았다.`, 'act'); }
      } },
    { t: '장부의 그 장을 찢는다', hint: '돈을 잃고 사람을 얻는다',
      go: function* (x, fx) { if (rpOwn(x, '장부의 그 장을 찢는다')) return; fx.money(-1); fx.tie(x.p1, '은', '잔치 외상을 덮어 주었다'); fx.tie(x.p2, '은', '잔치 외상을 덮어 주었다'); fx.say(`찢은 장을 아궁이에 넣었다. 며칠 뒤 ${x.fn(x.p2.fid)} 사람이 들러 무슨 일이 있으면 말하라는 말을 남기고 갔다.`, 'muted'); } },
  ],
});

E.push({
  id: 'bond.sworn.avenge', on: 'wtie', k: ['의형제'], age: [15, 80],
  when: x => {
    const L = x.W.ties;
    for (const [hurt, ven] of [[x.p2, x.p1], [x.p1, x.p2]]) {
      const t = L.find(t => t.k === '원' && t.a === hurt.id && t.b !== ven.id && x.P.year - t.y <= 3);
      const foe = t && WG().person(x.w, t.b);
      if (ok(foe) && foe.fid !== ven.fid) { x._av = { hurt, ven, foe }; return true; }
    }
    return false;
  },
  ask: '의형제의 상처',
  text: x => `${x.J(x.nm(x._av.ven), '은는')} 의형제 ${x.bare(x._av.hurt)}의 상처를 보고 온 뒤로 칼만 갈았다. 그 상처를 낸 사람은 ${x.J(x.nm(x._av.foe), '이었')}다. 그가 나를 찾아와 술잔을 밀었다. "그자가 어디서 묵고 언제 혼자 다니는지, 그것만 알아봐 주시오. 칼은 내가 들겠소."`,
  opts: [
    { t: '그자의 길을 알아봐 준다', hint: '수읽기와 지략이 필요하다. 복수에 손을 보탠다',
      go: function* (x, fx) {
        const { ven, foe, hurt } = x._av;
        if (!(fx.check('수읽기', 50) || fx.check('지략', 55))) { fx.say('보름을 따라다녔지만 그자는 늘 사람 사이에 있었다. 빈손으로 돌아가자 그는 말없이 술값만 치렀다.', 'muted'); return; }
        fx.tie(ven, '은', '그의 원수가 다니는 길목을 알아봐 주었다'); fx.mem('avengeScout');
        if (ven.realm >= foe.realm) { fx.harm(foe, '다침'); fx.wtie(foe, ven, '원', '길목에서 습격당했다'); fx.say(`내가 일러 준 나루 길목에서 ${x.J(x.short(ven), '이가')} 그자를 막아섰다. 그자는 피를 흘리며 물로 뛰어들었다. 돌아온 그가 내 잔에 술을 채웠다. "${hurt === x.p1 ? '형님' : '아우'}의 몫은 받았소."`, 'ok'); }
        else { fx.harm(ven, '다침'); fx.say(`길목은 맞았지만 칼이 모자랐다. ${x.J(x.short(ven), '은는')} 피투성이로 업혀 돌아왔다. 그는 누운 채로도 "다음에는 놓치지 않는다"며 이를 갈았다.`, 'ng'); fx.later('bond.later.ambush', 2, { p1: ven, p2: foe, by: 'me' }); }
      } },
    { t: '갚을 사람은 다친 본인이라고 말린다', hint: '성정이 너그러우면 듣는다',
      go: function* (x, fx) {
        const { ven, foe, hurt } = x._av, kin = hurt === x.p1 ? '형님' : '아우';
        if (soft(ven) || (ven.nat === '강직' && fx.check('풍모', 50))) { fx.tie(ven, '은', '복수를 말려 주었다'); fx.say(`그는 한참 칼날을 보다가 칼집에 넣었다. "${x.J(kin, '이가')} 일어나면 ${kin}에게 묻겠소. 그때까지는 참지."`, 'ok'); }
        else { fx.say(`"남의 형제 일에 훈수를 두는군." 그는 술값을 던지고 나갔다. 사흘 뒤 그가 혼자 산을 내려갔다는 말이 들렸다.`, 'ng'); fx.later('bond.later.ambush', 1, { p1: ven, p2: foe, by: 'self' }); }
      } },
    { t: '그자에게 미리 알린다', hint: '피는 막지만 은원이 뒤집힌다',
      go: function* (x, fx) { if (rpOwn(x, '그자에게 미리 알린다')) return;
        const { ven, foe } = x._av;
        fx.tie(foe, '은', '복수의 칼을 미리 알려 주었다');
        if (!fx.check('지략', 50)) { fx.tie(ven, '원', '복수를 저쪽에 흘렸다'); fx.say(`${x.J(x.short(foe), '은는')} 그날로 거처를 옮겼다. 빈집을 찾은 ${x.J(x.short(ven), '은는')} 누가 말을 흘렸는지 오래 묻고 다녔고, 끝내 내 이름에 닿았다.`, 'act'); }
        else fx.say(`${x.J(x.short(foe), '은는')} 말없이 거처를 옮겼다. 빈집 앞에서 ${x.J(x.short(ven), '은는')} 칼을 떨어뜨렸고, 누구를 탓해야 할지 모르는 얼굴이었다.`, 'muted');
      } },
  ],
});

// =====================================================================
// 혼인: 두 세가가 센 이웃을 막으려고 후계끼리 혼약한다
// =====================================================================
E.push({
  id: 'bond.wed.unwilling', on: 'wtie', k: ['혼인'], age: [15, 75],
  when: x => x.P.year - x.t.y <= 2 && (x.p1.nat === '반골' || x.p2.nat === '반골' || x.p1.nat === '유아' || x.p2.nat === '유아'),
  ask: '혼약을 버리려는 사람',
  text: x => { const u = x.p1.nat === '반골' || (x.p1.nat === '유아' && x.p2.nat !== '반골') ? x.p1 : x.p2, o = otherOf(x, u); x._unw = u; return `혼례를 앞두고 ${x.J(x.nm(u), '이가')} 사람 눈을 피해 나를 만났다. "집안이 ${x.J(x.fn(o.fid), '과와')} 손을 잡으려고 나를 내놓았소. 얼굴도 모르는 사람과 평생을 묶일 수는 없소." 그의 손에 노잣돈 주머니가 들려 있었다.`; },
  opts: [
    { t: '떠날 길을 열어 준다', hint: '두 집의 약조가 깨진다',
      go: function* (x, fx) {
        const u = x._unw, o = otherOf(x, u);
        if (fx.check('지략', 55) || fx.check('순발', 55)) {
          pairCut(x, u, o, '혼인'); u.gone = x.year; fx.wtie(o, u, '원', '혼례 앞에서 달아났다'); fx.tie(u, '은', '혼례 앞에서 달아날 길을 열어 주었다');
          fx.lore(`${x.J(x.nm(u), '이가')} 혼례를 앞두고 자취를 감추었다. ${x.J(x.fn(o.fid), '은는')} 이를 집안의 모욕으로 받았다.`, { place: x.P.place });
          fx.say(`새벽 장꾼들 틈에 그를 섞어 성문을 빠져나갔다. 그는 한 번 돌아보고 웃었다. 그날 오후 두 집 사이로 혼서 대신 파혼장이 오갔다.`, 'act');
        } else { fx.hurt(1, '혼약을 버리려는 이를 빼돌리다 붙잡혔다'); fx.say('성문 앞에서 그 집 무사들에게 붙잡혔다. 그는 끌려가며 나를 모른다고 했고, 나는 매를 맞고 풀려났다.', 'ng'); }
      } },
    { t: '먼저 상대를 한번 만나 보라고 권한다', hint: '풍모가 있어야 마음이 움직인다',
      go: function* (x, fx) {
        const u = x._unw, o = otherOf(x, u);
        if (!fx.check('풍모', 55)) { pairCut(x, u, o, '혼인'); u.gone = x.year; fx.wtie(o, u, '원', '혼례 앞에서 달아났다'); fx.say(`"만나 봐야 달라질 게 없소." 그는 그날 밤 혼자 떠났다. 두 집 사이로 파혼장이 오갔다.`, 'ng'); return; }
        if (soft(o) || o.nat === '강직') { fx.tie(u, '은', '혼례 전에 상대를 만나게 해 주었다'); fx.tie(o, '은', '혼례 전에 만남을 주선했다'); fx.say(`찻집 구석에서 두 사람이 마주 앉았다. ${x.J(x.short(o), '이가')} 먼저 말했다. "나도 원해서 온 자리는 아니오. 그래도 서로 등을 돌리지는 맙시다." 노잣돈 주머니는 그날 풀리지 않았다.`, 'ok'); }
        else { fx.mem('coldWed'); fx.say(`만남은 짧았다. 상대는 혼수 목록 이야기만 했다. ${x.J(x.short(u), '은는')} 돌아오는 길에 웃지도 울지도 않았다. 혼례는 정해진 날 치러졌다.`, 'muted'); }
      } },
    { t: '그 집 어른에게 알린다', hint: '그는 갇히고 나를 원망한다',
      go: function* (x, fx) { if (rpOwn(x, '그 집 어른에게 알린다')) return; const u = x._unw; fx.tie(u, '원', '달아날 셈을 어른들에게 알렸다'); fx.rep(u.fid, 6); fx.say(`어른은 말없이 고개를 끄덕였다. 그날로 ${x.J(x.short(u), '은는')} 혼례날까지 별채에 갇혔다. 혼례 날 그는 끝내 한 번도 고개를 들지 않았다.`, 'act'); } },
  ],
});

E.push({
  id: 'bond.wed.road', on: 'wtie', k: ['혼인'], who: 'free', age: [14, 75],
  when: x => x.P.year - x.t.y <= 2,
  ask: '혼행 길의 갈대밭',
  text: x => `${x.F1.n}에서 ${x.J(x.F2.n, '으로')} 가는 혼행이 이 고을 나루를 건너게 되었고, 짐배를 대는 일이 내게 떨어졌다. 예물 수레가 귀하다는 소문은 이미 장터에 다 퍼져 있었다. 건너편 갈대밭에서 낯선 사내 몇이 물가만 보고 앉아 있었다.`,
  opts: [
    { t: '행렬 앞장에게 알린다', hint: '그들이 내 말을 믿어야 한다',
      go: function* (x, fx) {
        if (fx.check('풍모', 45) || fx.check('성품', 50)) { fx.money(2); fx.tie(x.p1, '은', '혼행 길의 도적을 알려 주었다'); fx.tie(x.p2, '은', '혼행 길의 도적을 알려 주었다'); fx.say(`앞장선 무사가 갈대밭 쪽으로 화살 한 대를 날리자 사내들이 흩어졌다. 행렬은 무사히 강을 건넜고 혼주 쪽에서 수고비를 두둑이 보냈다.`, 'ok'); }
        else { fx.harm(x.p2, '다침'); fx.say(`"뱃사공이 겁이 많군." 무사는 웃어넘겼다. 강 한가운데서 갈대밭의 화살이 날아왔고, 혼행은 예물 절반을 잃었다.`, 'ng'); fx.later('bond.later.wedSuspect', 1, { p1: x.p1, p2: x.p2, why: 'road' }); }
      } },
    { t: '물길을 돌려 아랫나루에 댄다', hint: '정교와 지략이 받쳐야 한다',
      go: function* (x, fx) {
        if (fx.check('정교', 50) || fx.check('지략', 55)) { fx.tie(x.p1, '은', '혼행을 아랫나루로 돌려 건네주었다'); fx.tie(x.p2, '은', '혼행을 아랫나루로 돌려 건네주었다'); fx.say('물살이 센 줄 알면서 아랫나루로 배를 틀었다. 갈대밭의 사내들은 헛걸음을 했다. 혼주가 내 손을 잡고 고개를 숙였다.', 'ok'); }
        else { fx.harm(x.p2, '다침'); fx.hurt(1, '혼행 배가 모래톱에 걸렸다'); fx.say('배가 모래톱에 걸렸다. 갈대밭의 사내들이 물을 헤치고 왔고, 예물 수레 두 대가 사라졌다.', 'ng'); fx.later('bond.later.wedSuspect', 1, { p1: x.p1, p2: x.p2, why: 'road' }); }
      } },
    { t: '배만 대고 몸을 숨긴다', hint: '',
      go: function* (x, fx) { if (rpOwn(x, '배만 대고 몸을 숨긴다')) return; fx.harm(x.p2, '다침'); fx.say('뱃전 밑에 엎드려 있었다. 칼소리가 그치고 고개를 드니 예물 수레가 비어 있었다. 혼행은 이를 악물고 길을 계속 갔다.', 'muted'); fx.later('bond.later.wedSuspect', 1, { p1: x.p1, p2: x.p2, why: 'road' }); } },
  ],
});

E.push({
  id: 'bond.wed.dowry', on: 'wtie', k: ['혼인'], age: [15, 80],
  when: x => x.P.year - x.t.y <= 3 && (x.side === 'mine' || x.member),
  ask: '사라진 옥패',
  text: x => `${x.F1.n}에서 보낸 예물 가운데 대대로 내려온 옥패 하나가 사라졌다. 보낸 쪽은 받은 집이 감춘 것이라 하고, ${x.F2.n} 쪽은 애초에 상자에 없었다고 한다. ${x.side === 'mine' ? '우리 쪽 일이라 내게 그 행방을 캐라는 말이 떨어졌다.' : '두 집 모두와 얼굴을 아는 내게 누가 슬쩍 사정을 털어놓았다.'}`,
  opts: [
    { t: '예물을 나른 일꾼들을 캔다', hint: '수읽기와 지략이 필요하다',
      go: function* (x, fx) {
        if (fx.check('수읽기', 55) || fx.check('지략', 60)) { fx.fame(20); fx.tie(x.p1, '은', '사라진 옥패를 찾아 주었다'); fx.tie(x.p2, '은', '사라진 옥패를 찾아 주었다'); fx.say('짐꾼 하나가 노름빚에 쫓기고 있었다. 옥패는 이웃 고을 전당포에 있었고, 그것을 사들인 사람은 두 집 혼약을 못마땅해하던 집의 집사였다. 두 집 어른이 한 상에 앉아 그 이름을 같이 씹었다.', 'ok'); }
        else { fx.say('엉뚱한 하인을 붙들었다가 놓아주었다. 옥패는 나오지 않았고 두 집 사이의 말은 더 날카로워졌다.', 'ng'); fx.later('bond.later.wedSuspect', 1, { p1: x.p1, p2: x.p2, why: 'dowry' }); }
      } },
    { t: x => `${x.F1.n} 쪽 말에 힘을 싣는다`, hint: '혼약에 금이 간다',
      go: function* (x, fx) { if (rpOwn(x, `${x.F1.n} 쪽 말에 힘을 싣는다`)) return; fx.rep(x.p1.fid, 5); fx.wtie(x.p2, x.p1, '원', '예물 시비로 도둑 누명을 썼다'); fx.say(`내 말이 보태지자 ${x.F1.n} 쪽 목소리가 커졌다. ${x.J(x.short(x.p2), '은는')} 얼굴이 하얗게 질려 자리를 떴다.`, 'act'); fx.later('bond.later.wedSuspect', 1, { p1: x.p1, p2: x.p2, why: 'dowry' }); } },
    { t: '같은 옥을 구해 조용히 채워 넣자고 권한다', hint: '돈이 들고 성정에 따라 받아들여지지 않는다', if: x => (x.P.wealth || 0) >= 4,
      go: function* (x, fx) { if (rpOwn(x, '같은 옥을 구해 조용히 채워 넣자고 권한다')) return;
        if (x.p1.nat === '강직') { fx.say(`"거짓으로 덮을 일이 아니오." ${x.J(x.short(x.p1), '은는')} 내 은자를 밀어냈다. 시비는 그대로 남았다.`, 'muted'); fx.later('bond.later.wedSuspect', 2, { p1: x.p1, p2: x.p2, why: 'dowry' }); }
        else { fx.money(-4); fx.tie(x.p1, '은', '사라진 예물을 몰래 채워 주었다'); fx.tie(x.p2, '은', '사라진 예물을 몰래 채워 주었다'); fx.say('옥장에게 비슷한 결을 찾게 해 상자에 넣었다. 두 집은 서로 잘못 셌다며 웃고 넘어갔다. 진짜 옥패가 어디 갔는지는 아무도 더 묻지 않았다.', 'ok'); }
      } },
  ],
});

E.push({
  id: 'bond.wed.matchmaker', on: 'wtie', k: ['혼인'], who: 'free', age: [12, 70],
  when: x => x.P.year - x.t.y <= 2,
  ask: '매파의 웃돈',
  text: x => `고을 매파 밑에서 심부름을 하는 내게 ${x.F1.n}의 사주단자를 ${x.F2.n}에 전하는 일이 떨어졌다. 길에서 만난 늙은 점쟁이가 두 사주를 넘겨보더니 혀를 찼다. 그 말을 전하자 매파는 웃돈을 쥐여 주며 "그 소리는 어디 가서 하지 마라" 했다.`,
  opts: [
    { t: '입을 다물고 전한다', hint: '',
      go: function* (x, fx) { fx.money(1); fx.say('사주단자는 무사히 건너갔다. 혼례 날 잔치 국수를 얻어먹으며 점쟁이의 혀 차는 소리를 잊으려 했다.', 'muted'); } },
    { t: '두 집에 점괘를 알린다', hint: '혼사가 흔들린다. 받는 사람의 성정에 달렸다',
      go: function* (x, fx) { if (rpOwn(x, '두 집에 점괘를 알린다')) return;
        fx.money(-1);
        if (hard(x.p1) || hard(x.p2)) {
          const u = hard(x.p1) ? x.p1 : x.p2, o = otherOf(x, u);
          pairCut(x, u, o, '혼인'); fx.wtie(o, u, '원', '점괘를 핑계로 파혼당했다'); fx.tie(u, '은', '점괘를 일러 주었다');
          fx.lore(`${x.J(x.nm(u), '이가')} 사주가 맞지 않는다며 혼약을 물렀다. ${x.J(x.fn(o.fid), '은는')} 핑계일 뿐이라며 이를 갈았다.`, { place: x.P.place });
          fx.say(`${x.J(x.short(u), '은는')} 기다렸다는 듯 그 말을 붙잡았다. 혼약은 그 주에 물러졌고, 매파는 나를 쫓아냈다.`, 'act');
        } else fx.say(`"점괘 따위로 두 집 약조를 깰 수는 없다." 어른들은 내 말을 웃어넘겼다. 매파는 그날로 내 일을 다른 아이에게 넘겼다.`, 'ng');
      } },
    { t: '점쟁이에게 은자를 주고 다시 봐 달라 한다', hint: '돈으로 괘를 바꾼다', if: x => (x.P.wealth || 0) >= 1,
      go: function* (x, fx) { if (rpOwn(x, '점쟁이에게 은자를 주고 다시 봐 달라 한다')) return;
        fx.money(-1);
        if (fx.check('지략', 45)) { fx.mem('fortuneBought'); fx.say('점쟁이는 은자를 깨물어 보고 다시 산가지를 던졌다. "가만 보니 서로 모자란 것을 채우는 궁합이로군." 나는 그 말을 매파에게 그대로 전했다.', 'ok'); }
        else fx.say('점쟁이는 은자만 챙기고 같은 말을 되풀이했다. "물과 불이야. 오래 못 간다." 그 말이 귀에 남았다.', 'muted');
      } },
  ],
});

// =====================================================================
// 연모: 다투는 두 집의 젊은이가 몰래 정을 나눈다(숨은 인연)
// =====================================================================
E.push({
  id: 'bond.love.inn', on: 'wtie', k: ['연모'], age: [14, 80],
  when: x => !monk(x, x.p1) && !monk(x, x.p2) && x.t.hidden,
  ask: '객잔 뒤채',
  text: x => `${x.place} 변두리 객잔에 묵던 밤, 뒤채로 두 사람이 따로따로 들어가는 것을 보았다. 등불 아래 비친 얼굴은 ${x.J(x.nm(x.p1), '과와')} ${x.J(x.nm(x.p2), '이었')}다. 두 집은 지금 ${whyIl(x)} 서로 칼을 겨누고 있었다.`,
  opts: [
    { t: '주인에게 입단속을 부탁하고 모른 척한다', hint: '두 사람의 비밀이 지켜진다',
      go: function* (x, fx) { if (rpOwn(x, '주인에게 입단속을 부탁하고 모른 척한다')) return;
        fx.mem('loveKept'); fx.tie(x.p1, '은', '객잔의 일을 덮어 주었다'); fx.tie(x.p2, '은', '객잔의 일을 덮어 주었다');
        fx.say(`이튿날 아침 내 탁자에 수놓인 손수건 하나가 놓여 있었다. 누가 두고 갔는지는 묻지 않아도 알았다. 객잔 주인은 은자 한 닢에 그날 밤 손님이 없었다고 했다.`, 'ok');
      } },
    { t: x => `${x.F1.n} 쪽에 알린다`, hint: '값은 받지만 피를 부른다',
      go: function* (x, fx) {
        x.t.hidden = false; if (x.arc) fx.nudge(1, x.arc); fx.money(3); fx.harm(x.p1, '다침'); fx.tie(x.p1, '원', '객잔의 밀회를 집안에 알렸다');
        fx.say(`그 집 집사는 은자를 세어 주며 내 이름은 묻지 않았다. 사흘 뒤 ${x.J(x.short(x.p1), '이가')} 사당 앞에서 매를 맞았고, 두 집 사이의 칼끝은 더 가까워졌다.`, 'act');
      } },
    { t: '두 사람에게 이 객잔은 눈이 많다고 일러 준다', hint: '지략이 모자라면 말이 샌다',
      go: function* (x, fx) {
        if (fx.check('지략', 50)) {
          fx.tie(x.p1, '은', '밀회가 들킬 뻔한 것을 일러 주었다'); fx.tie(x.p2, '은', '밀회가 들킬 뻔한 것을 일러 주었다');
          if (hard(x.p1)) fx.say(`${x.J(x.short(x.p1), '은는')} 칼자루에 손을 얹고 나를 오래 보았다. "본 것을 잊는다면 그 말은 고맙게 받겠소." 둘은 다음 날 다른 곳으로 옮겼다.`, 'ok');
          else fx.say(`${x.J(x.short(x.p2), '이가')} 낮게 고맙다고 했다. "우리가 이렇게 숨는 것도 오래는 못 가겠지." 둘은 그 밤 안에 객잔을 떠났다.`, 'ok');
          fx.later('bond.later.loveFlee', 2, { p1: x.p1, p2: x.p2, arc: x.arc && x.arc.id });
        } else { x.t.hidden = false; if (x.arc) fx.nudge(1, x.arc); fx.say('문가에서 귓속말을 하는 것을 점소이가 엿들었다. 그 말은 하루 만에 두 집 모두에 닿았다.', 'ng'); }
      } },
  ],
});

E.push({
  id: 'bond.love.rival', on: 'wtie', k: ['연모'], age: [14, 80],
  when: x => {
    if (monk(x, x.p1) || monk(x, x.p2)) return false;
    if (!x.t.hidden) return false;
    for (const lov of [x.p1, x.p2]) {
      const riv = WG().people(x.w, lov.fid).find(p => p !== lov && (p.seat === '후계' || p.seat === '장로') && hard(p) && p.body === '멀쩡');
      if (riv) { x._rv = { lov, riv }; return true; }
    }
    return false;
  },
  ask: '미행 값',
  text: x => `${x.J(x.nm(x._rv.riv), '이가')} 나를 불러 은자를 내밀었다. "${x.J(x.bare(x._rv.lov), '이가')} 요즘 밤마다 몰래 문을 빠져나간다. 어디로 가서 누구를 만나는지 알아 오너라." 말투는 걱정하는 사람의 것이었지만 눈은 다른 셈을 하고 있었다.`,
  opts: [
    { t: '뒤를 밟아 본 대로 알린다', hint: '돈과 은혜를 얻고 한 사람을 무너뜨린다',
      go: function* (x, fx) {
        const { lov, riv } = x._rv;
        x.t.hidden = false; if (x.arc) fx.nudge(1, x.arc); fx.harm(lov, '다침'); fx.money(2); fx.tie(riv, '은', '밀회를 캐 주었다'); fx.tie(lov, '원', '밀회를 캐서 일러바쳤다'); fx.wtie(lov, riv, '원', '밀회를 들추었다');
        fx.say(`낡은 사당에서 두 사람이 손을 맞잡는 것을 보았고, 본 대로 전했다. ${x.J(x.short(riv), '은는')} 그 말을 들고 곧장 어른들에게 갔다. ${x.J(x.short(lov), '은는')} 그날 밤 무릎을 꿇은 채 매를 맞았다.`, 'act');
      } },
    { t: '뒤를 밟고서 아무것도 못 봤다고 한다', hint: '지략이 모자라면 거짓이 드러난다',
      go: function* (x, fx) {
        const { lov, riv } = x._rv;
        fx.money(2);
        if (fx.check('지략', 55)) { fx.mem('loveKept'); fx.say(`"술집 몇 군데를 돌더니 혼자 돌아왔습니다." ${x.J(x.short(riv), '은는')} 미심쩍은 얼굴로 은자를 거두지 않았다. 사당의 일은 내 입 안에 남았다.`, 'ok'); }
        else { x.t.hidden = false; if (x.arc) fx.nudge(1, x.arc); fx.tie(riv, '원', '미행을 두고 거짓말을 했다'); fx.say(`${x.J(x.short(riv), '은는')} 다른 사람도 붙여 두었다. 내 말과 그 사람 말이 달랐다. 그는 웃으며 은자를 도로 빼앗았고, 사당의 일은 그 입으로 어른들에게 갔다.`, 'ng'); }
      } },
    { t: '거절하고 그 사실을 당사자에게 귀띔한다', hint: '한쪽의 원한을 산다',
      go: function* (x, fx) { if (rpOwn(x, '거절하고 그 사실을 당사자에게 귀띔한다')) return;
        const { lov, riv } = x._rv;
        fx.tie(lov, '은', '미행이 붙은 것을 알려 주었다'); fx.tie(riv, '원', '미행을 거절하고 일러바쳤다');
        fx.say(`${x.J(x.short(lov), '은는')} 얼굴이 굳었다가 이내 고개를 숙였다. "그 사람이 먼저 알아챘다면, 이제 시간이 없겠군요."`, 'act');
        fx.later('bond.later.loveFlee', 1, { p1: x.p1, p2: x.p2, arc: x.arc && x.arc.id });
      } },
  ],
});

E.push({
  id: 'bond.love.truce', on: 'wtie', k: ['연모'], age: [16, 80],
  when: x => !monk(x, x.p1) && !monk(x, x.p2) && x.t.hidden && !!x.arc && !x.arc.done && x.arc.st >= 2 && (x.side === 'mine' || x.member || x.P.realm >= 2 || (x.P.fame || 0) >= 60),
  ask: '피 난 뒤의 고백',
  text: x => `${whyIl(x)} 두 집 사이에 피가 났다. 그날 밤 ${x.J(x.nm(x.p1), '이가')} ${x.side === 'mine' ? '어른들 몰래 내 앞에' : '두 집 어디에도 매이지 않은 나를 찾아와'} 무릎을 꿇었다. "${x.J(x.bare(x.p2), '과와')} 저는 오래 서로를 마음에 두었습니다. 어른들이 한자리에 앉을 곳만 마련해 주십시오. 그다음은 저희가 말하겠습니다."`,
  opts: [
    { t: '어느 쪽 땅도 아닌 곳에 자리를 마련한다', hint: '풍모나 이름이 있어야 어른들이 온다',
      go: function* (x, fx) {
        if (fx.check('풍모', 55) || (x.P.fame || 0) >= 150) {
          x.t.hidden = false; fx.calm(x.arc); pairCut(x, x.p1, x.p2, '연모'); fx.wtie(x.p1, x.p2, '혼인', '피 흘린 다툼을 끝낸 혼례'); fx.fame(40);
          fx.lore(`${x.J(x.nm(x.p1), '과와')} ${x.J(x.nm(x.p2), '이가')} 두 집 어른 앞에서 정을 밝혔다. 칼을 겨누던 두 집이 사돈이 되었다.`, { place: x.P.place });
          fx.say(`산사의 객방에 두 집 어른이 마주 앉았다. 젊은 두 사람이 나란히 무릎을 꿇자 한참 아무도 말하지 않았다. 먼저 찻잔을 든 쪽은 피를 본 집의 어른이었다.`, 'ok');
        } else {
          x.t.hidden = false; fx.nudge(1, x.arc); fx.harm(x.p1, '다침');
          fx.say(`한쪽 어른만 왔다. 오지 않은 집은 그 자리를 함정이라 했고, 두 사람의 일은 그 말과 함께 세상에 나왔다. ${x.J(x.short(x.p1), '은는')} 집으로 끌려가 매를 맞았다.`, 'ng');
        }
      } },
    { t: '차라리 함께 떠나라고 권한다', hint: '두 집은 서로를 탓할 것이다',
      go: function* (x, fx) { fx.tie(x.p1, '은', '함께 떠날 길을 일러 주었다'); fx.say(`그는 오래 말이 없었다. "어른들이 끝내 듣지 않으면 그렇게 하겠습니다." 그가 나간 뒤 문밖에서 빗소리가 굵어졌다.`, 'muted'); fx.later('bond.later.loveFlee', 1, { p1: x.p1, p2: x.p2, arc: x.arc.id }); } },
    { t: '남의 집 피에는 끼지 않는다', hint: '',
      go: function* (x, fx) { if (rpOwn(x, '남의 집 피에는 끼지 않는다')) return;
        if (x.p1.nat === '강직' || x.p1.nat === '반골') { x.t.hidden = false; fx.harm(x.p1, '다침'); fx.say(`며칠 뒤 그가 홀로 ${x.F2.n}의 문 앞에 무릎을 꿇었다가 매를 맞고 돌아왔다는 말이 들렸다. 두 사람의 일이 그렇게 세상에 나왔다.`, 'ng'); }
        else fx.say('그는 일어나 옷의 흙을 털었다. "폐를 끼쳤습니다." 그 뒤로 그를 다시 보지 못했다.', 'muted');
      } },
  ],
});

E.push({
  id: 'bond.love.elder', on: 'wtie', k: ['연모'], age: [16, 80],
  when: x => {
    if (monk(x, x.p1) || monk(x, x.p2) || !x.t.hidden) return false;
    const my = mineOf(x); if (!my && x.P.realm < 1) return false;
    for (const ml of my ? [my] : [x.p1, x.p2]) {
      const ps = WG().people(x.w, ml.fid), el = ps.find(p => p !== ml && p.seat === '장로') || ps.find(p => p !== ml && p.seat === '수장');
      if (el) { x._el = { ml, ol: otherOf(x, ml), el, my: !!my }; return true; }
    }
    return false;
  },
  ask: '어른이 본 손수건',
  text: x => `${x.J(x.short(x._el.el), '이가')} ${x._el.my ? '나를 조용히 제 방으로 불렀다.' : '사람을 보내 나를 불렀다. 제 문하를 쓰면 말이 샌다며 바깥 사람을 고른 것이었다.'} 탁자 위에 ${x.fn(x._el.ol.fid)} 문양이 수놓인 손수건이 놓여 있었다. "${x.J(x.bare(x._el.ml), '이가')} 저쪽 사람과 만난다. 다음에 그 아이가 몰래 나가거든 따라가서 ${hard(x._el.el) ? '상대를 베어라.' : '상대를 붙잡아 오너라. 칼은 쓰지 마라.'}"`,
  opts: [
    { t: '명을 따른다', hint: '그 집의 신임을 얻고 한 사람의 원한을 산다',
      go: function* (x, fx) {
        const { ml, ol, el } = x._el;
        const r = yield* fx.fight(ol, '사당 뒤뜰', { opts: { lethal: hard(el) } });
        if (!x.P.alive) return;
        x.t.hidden = false; if (x.arc) fx.nudge(1, x.arc);
        if (fx.win(r)) {
          fx.harm(ol, hard(el) ? '폐인' : '다침'); if (x._el.my) fx.merit(20); else fx.money(4); fx.tie(el, '은', '집안의 밀회를 끊어 주었다'); fx.tie(ml, '원', hard(el) ? '정인을 베었다' : '정인을 붙잡아 갔다'); fx.tie(ol, '원', '사당 뒤뜰에서 쓰러뜨렸다'); fx.wtie(ml, el, '원', hard(el) ? '정인을 베게 했다' : '정인을 붙잡아 오게 했다');
          fx.say(`${x.J(x.short(ol), '이가')} 쓰러지자 ${x.J(x.short(ml), '이가')} 그 위에 엎드렸다. 그는 나를 보지 않았다. 어른은 잘했다고 했지만, 그 말이 그날만큼 차갑게 들린 적은 없었다.`, 'act');
        } else { fx.hurt(1, '사당 뒤뜰에서 졌다'); fx.say(`저쪽의 칼이 더 빨랐다. 내가 땅에 쓰러진 사이 두 사람은 어둠 속으로 사라졌다. 어른은 내 상처를 보고도 아무 말이 없었다.`, 'ng'); }
      } },
    { t: '먼저 두 사람에게 알린다', hint: '부른 사람을 속이는 일이다',
      go: function* (x, fx) {
        const { ml, ol, el } = x._el;
        fx.tie(ml, '은', '어른의 명을 미리 알려 주었다'); fx.tie(ol, '은', '어른의 명을 미리 알려 주었다'); fx.mem('loveKept');
        if (!fx.check('지략', 50)) { if (x._el.my) fx.rep(x.myF.id, -5); fx.tie(el, '원', '명을 받고 두 사람에게 흘렸다'); }
        fx.say(`${x.J(x.short(ml), '은는')} 손수건 이야기를 듣고 입술을 깨물었다. "그럼 더는 미룰 수 없겠군." 그날 밤 그의 방에 늦게까지 불이 켜져 있었다.`, 'act');
        fx.later('bond.later.loveFlee', 1, { p1: x.p1, p2: x.p2, arc: x.arc && x.arc.id });
      } },
    { t: '두 집이 혼인으로 풀 길을 아뢴다', hint: '어른의 성정에 달렸다',
      go: function* (x, fx) { if (rpOwn(x, '두 집이 혼인으로 풀 길을 아뢴다')) return;
        const { ml, ol, el } = x._el;
        if (soft(el) && fx.check('풍모', 50)) {
          x.t.hidden = false; pairCut(x, ml, ol, '연모'); fx.wtie(ml, ol, '혼인', '어른이 매파를 보냈다'); if (x.arc && !x.arc.done) fx.calm(x.arc); fx.tie(el, '은', '피 대신 혼사를 일러 주었다');
          fx.say(`${x.J(x.short(el), '은는')} 손수건을 오래 쥐고 있었다. "피로 갚을 일을 혼사로 갚는다라." 이튿날 그 집에서 매파가 길을 나섰다.`, 'ok');
        } else { x.t.hidden = false; if (x._el.my) fx.rep(x.myF.id, -6); fx.say(`"네가 그 아이 편을 드는구나." ${x.short(el)}의 손바닥이 탁자를 내리쳤다. ${x.J(x.short(ml), '은는')} 그날로 사당에 갇혔다.`, 'ng'); }
      } },
  ],
});

// =====================================================================
// 맹우: 손잡은 두 세력의 수장
// =====================================================================
E.push({
  id: 'bond.ally.slight', on: 'wtie', k: ['맹우'], age: [15, 85],
  when: x => (hard(x.p1) || hard(x.p2)) && (x.member || (x.P.fame || 0) >= 60),
  ask: '잔치의 아랫자리',
  text: x => `${x.F1.n}에서 연 잔치에 ${x.member ? '사문 몫으로' : '이름을 듣고 청을 받아'} 자리를 얻었다. 맹우인 ${x.J(x.nm(x.p2), '이가')} 아랫자리로 안내되자 잔을 내려놓았다. "맹우라더니 손님을 이렇게 앉히시오?" 사람들이 숨을 죽였다.`,
  opts: [
    { t: '나서서 웃음으로 받는다', hint: '풍모가 받쳐야 한다',
      go: function* (x, fx) {
        if (fx.check('풍모', 55)) { fx.fame(15); fx.tie(x.p1, '은', '잔치의 시비를 웃음으로 덮었다'); fx.tie(x.p2, '은', '잔치의 시비를 웃음으로 덮었다'); fx.say(`"상석은 바람이 세서 귀한 손님은 아래에 모신다더이다." 좌중이 웃었다. ${x.J(x.short(x.p1), '이가')} 직접 내려와 잔을 따랐다.`, 'ok'); }
        else { fx.wtie(x.p2, x.p1, '원', '잔치 자리에서 모욕을 당했다'); fx.say('내 농은 허공에 떴다. 손님은 일어나 소매를 털었고, 주인은 붙잡지 않았다.', 'ng'); fx.later('bond.later.allyRift', 2, { p1: x.p1, p2: x.p2 }); }
      } },
    { t: '주인에게 실수를 인정하자고 귀띔한다', hint: '주인의 성정에 달렸다',
      go: function* (x, fx) {
        if (!hard(x.p1)) { fx.tie(x.p1, '은', '잔치의 실수를 바로잡게 했다'); fx.say(`${x.J(x.short(x.p1), '은는')} 고개를 끄덕이고 손님 앞에 직접 술을 올렸다. "내 집 아이들이 눈이 어둡소." 손님의 얼굴이 풀렸다.`, 'ok'); }
        else { fx.wtie(x.p1, x.p2, '원', '제 집 잔치에서 체면을 깎였다'); fx.wtie(x.p2, x.p1, '원', '잔치 자리에서 모욕을 당했다'); fx.say(`"내 집에서 자리는 내가 정한다." 주인의 목소리가 크게 울렸다. 손님은 술잔을 엎고 나갔다.`, 'ng'); fx.later('bond.later.allyRift', 2, { p1: x.p1, p2: x.p2 }); }
      } },
    { t: '모른 척 술잔만 비운다', hint: '',
      go: function* (x, fx) { if (rpOwn(x, '모른 척 술잔만 비운다')) return;
        if (hard(x.p2)) { fx.wtie(x.p2, x.p1, '원', '잔치 자리에서 모욕을 당했다'); fx.say('손님은 끝내 앉지 않았다. 그가 나간 뒤에도 잔치는 이어졌지만, 아무도 크게 웃지 않았다.', 'muted'); fx.later('bond.later.allyRift', 2, { p1: x.p1, p2: x.p2 }); }
        else fx.say('손님은 혀를 차며 아랫자리에 앉았다. 그날 그는 한 번도 주인 쪽을 보지 않았다.', 'muted');
      } },
  ],
});

E.push({
  id: 'bond.ally.gift', on: 'wtie', k: ['맹우'], who: 'free', age: [13, 75],
  when: x => !x.t.hidden,
  ask: '선물 짐의 봉투',
  text: x => `${x.J(x.nm(x.p1), '이가')} 맹우에게 보내는 선물 짐을 나를 짐꾼을 구했고, 그 일이 내게 왔다. 산길에서 짐을 고쳐 묶다가 비단 상자 밑에 붙은 얇은 봉투를 보았다. 겉에는 받을 사람의 이름이 없었다.`,
  opts: [
    { t: '그대로 전한다', hint: '',
      go: function* (x, fx) { if (rpOwn(x, '그대로 전한다')) return;
        if (hard(x.p2)) { fx.wtie(x.p2, x.p1, '원', '선물 속 봉투의 말'); fx.say(`${x.J(x.short(x.p2), '은는')} 봉투를 읽다가 얼굴이 어두워졌다. 선물 상자는 뚜껑도 열리지 않은 채 창고로 들어갔고, 나는 품삯만 받고 돌아왔다.`, 'muted'); fx.later('bond.later.allyRift', 2, { p1: x.p1, p2: x.p2 }); }
        else { fx.money(1); fx.say(`${x.J(x.short(x.p2), '은는')} 봉투를 읽고 크게 웃었다. "그 양반, 아직 그 일을 기억하는군." 품삯 위에 수고비가 얹혔다.`, 'ok'); }
      } },
    { t: '봉투를 열어 보고 다시 붙인다', hint: '정교가 모자라면 뜯은 자국이 남는다',
      go: function* (x, fx) {
        if (fx.check('정교', 50)) {
          fx.mem('allyLetter');
          fx.say(x.p1.nat === '유아' ? `봉투 안에는 함께 이웃 장터를 나누자는 말이 적혀 있었다. 맹우끼리 주고받는 말 치고는 셈이 많았다. 다시 붙여 전했다.` : `봉투 안에는 저쪽 땅으로 낯선 무리가 모인다는 경고가 적혀 있었다. 다시 붙여 전했다.`, 'muted');
        } else { fx.hurt(1, '뜯긴 봉투 때문에 매를 맞았다'); fx.wtie(x.p2, x.p1, '원', '뜯긴 채 온 봉투'); fx.say(`받는 쪽 집사가 봉투의 풀 자국을 먼저 보았다. 나는 매를 맞았고, ${x.J(x.short(x.p2), '은는')} 보낸 쪽이 무엇을 숨겼는지부터 의심했다.`, 'ng'); fx.later('bond.later.allyRift', 2, { p1: x.p1, p2: x.p2 }); }
      } },
    { t: '봉투만 떼어 보낸 사람에게 되묻는다', hint: '보낸 사람의 성정에 달렸다',
      go: function* (x, fx) {
        if (x.p1.nat === '강직' || x.p1.nat === '인선') { fx.money(2); fx.tie(x.p1, '은', '봉투가 떨어진 것을 되물어 주었다'); fx.say(`"꼼꼼한 사람이군." ${x.J(x.short(x.p1), '은는')} 봉투를 상자 안쪽에 다시 넣고 품삯을 더 쳐 주었다.`, 'ok'); }
        else { fx.tie(x.p1, '원', '봉투를 들고 되물으러 왔다'); fx.say(`"읽었느냐." 그의 눈이 가늘어졌다. 아니라고 했지만 그는 끝까지 믿는 얼굴이 아니었다. 짐은 다른 짐꾼이 지고 갔다.`, 'ng'); }
      } },
  ],
});

E.push({
  id: 'bond.ally.aid', on: 'wtie', k: ['맹우'], age: [15, 75],
  when: x => {
    const my = mineOf(x); if (!my && !(x.P.realm >= 2 || ((x.P.fame || 0) >= 80 && x.P.realm >= 1))) return false;
    for (const mh of my ? [my] : [x.p1, x.p2]) { const oh = otherOf(x, mh), a = arcsOf(x, oh.fid, mh.fid)[0]; if (a) { x._ad = { mh, oh, a, my: !!my }; return true; } }
    return false;
  },
  ask: '맹우의 구원 요청',
  text: x => `맹우인 ${x.J(x.nm(x._ad.oh), '이가')} ${x.J(x.fn(foeFid(x._ad.a, x._ad.oh.fid)), '과와')}의 다툼에 몰렸다는 전갈이 왔다. ${x.J(x.short(x._ad.mh), '은는')} 사람을 보내기로 했다. ${x._ad.my ? '그 가운데 내 이름이 있었다. 떠나기 전날 사형 하나가 "남의 싸움에 피 흘리지 마라" 하고 내 어깨를 쳤다.' : '제 집 사람만으로는 모자라 둘레의 이름 있는 칼을 모았는데, 그 청이 내게도 왔다.'}`,
  opts: [
    { t: '앞줄에 서서 싸운다', hint: '맹우의 신의가 깊어진다',
      go: function* (x, fx) {
        const { mh, oh, a } = x._ad, ff = foeFid(a, oh.fid);
        const r = yield* fx.fight(fx.npc(`${x.fn(ff)}의 무사`, [Math.max(0, x.P.realm - 1), x.P.realm + 1], ff), '맹우의 싸움터');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.help(0.15, oh.fid, a); fx.fame(25); fx.tie(oh, '은', '구원하러 와서 앞줄에 섰다'); fx.wtie(mh, oh, '맹우', '구원 요청에 사람을 보냈다'); fx.say(`저쪽 앞줄이 무너지자 ${x.J(x.short(oh), '이가')} 직접 나와 내 손을 잡았다. "${x.J(x.fn(mh.fid), '이가')} 사람을 제대로 보냈군."`, 'ok'); }
        else { fx.hurt(1, '맹우의 싸움터에서 다쳤다'); fx.tie(oh, '은', '구원하러 와서 피를 흘렸다'); fx.say('첫 싸움에서 칼을 맞고 물러났다. 그쪽 의원이 상처를 꿰매며, 그래도 와 준 것이 어디냐고 했다.', 'ng'); }
      } },
    { t: '길을 늦추며 형세를 본다', hint: '수읽기가 받쳐야 들키지 않는다',
      go: function* (x, fx) {
        const { mh, oh } = x._ad;
        if (fx.check('수읽기', 55)) { fx.say('하루씩 늦게 닿도록 길을 골랐다. 도착했을 때는 큰 싸움이 끝나 있었다. 맹우 쪽 사람들은 우리를 고생했다며 맞았지만, 몇몇은 웃지 않았다.', 'muted'); }
        else { fx.wtie(oh, mh, '원', '구원이 늦었다'); if (x.myF) fx.rep(x.myF.id, -4); fx.say(`일부러 늦춘 걸음이 맹우 쪽 눈에 걸렸다. "${x.fn(mh.fid)}의 구원은 싸움이 끝난 뒤에 오는군." ${x._ad.my ? '그 말이 그대로 우리 산문에 돌아왔다.' : '그 말에 내 이름도 묻어 돌았다.'}`, 'ng'); }
      } },
    { t: '두 집 사이에 화해를 권한다', hint: '풍모나 이름이 있어야 한다',
      go: function* (x, fx) { if (rpOwn(x, '두 집 사이에 화해를 권한다')) return;
        const { oh, a } = x._ad;
        if (fx.check('풍모', 60) || (x.P.fame || 0) >= 200) { fx.calm(a); fx.fame(30); fx.tie(oh, '은', '다툼을 화해로 이끌었다'); fx.say('칼을 든 채로 양쪽 어른을 한 천막에 앉혔다. 피를 본 날 밤에 화해 술이 돌았다.', 'ok'); }
        else { fx.merit(-5); fx.say(`"구원 온 사람이 왜 저쪽 말을 하나." 맹우 쪽 장로가 내 말을 끊었다. 나는 뒷줄로 밀려났다.`, 'ng'); }
      } },
  ],
});

E.push({
  id: 'bond.ally.envoy', on: 'wtie', k: ['맹우'], age: [16, 70],
  when: x => x.P.year - x.t.y <= 2 && (!!mineOf(x) || x.P.realm >= 1 || (x.P.fame || 0) >= 60),
  ask: '맹약 문서',
  text: x => { const mh = mineOf(x) || x.p1, oh = otherOf(x, mh); return `${mineOf(x) ? '' : `가는 길에 다투는 집의 땅이 끼어 있어, ${x.J(x.short(mh), '은는')} 제 집 사람 대신 나를 사자로 세웠다. `}맹약 문서를 받들고 ${x.nm(oh)}에게 갔다. 그는 문서를 받기 전에 뜰로 나와 목검 한 자루를 내 발치에 던졌다. "${x.J(x.short(mh), '이가')} 보낸 사람의 솜씨부터 보아야 내 집 사람들이 믿지."`; },
  opts: [
    { t: '목검을 들고 받는다', hint: '이기면 이름이 서고 지면 체면이 깎인다',
      go: function* (x, fx) {
        const mh = mineOf(x) || x.p1, oh = otherOf(x, mh);
        const r = yield* fx.fight(oh, '맹약 문서 앞의 겨룸');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.rep(oh.fid, 8); fx.fame(15); fx.tie(oh, '은', '맹약 문서를 가져와 겨룸에서 솜씨를 보였다'); fx.say(`목검이 그쪽 손에서 튕겨 나갔다. ${x.J(x.short(oh), '은는')} 손을 털며 웃었다. "됐다. 문서를 이리 다오."`, 'ok'); }
        else if (!hard(oh)) { fx.rep(oh.fid, 3); fx.say(`"졌어도 물러서지 않았군." 그는 문서를 받아 들고 내게 차를 내 오게 했다.`, 'muted'); }
        else { if (x.myF) fx.rep(x.myF.id, -3); fx.say(`"맹우 집이 이런 솜씨를 보냈다니." 그가 문서를 받긴 했지만, 그 말은 둘 사이에 오래 남았다.`, 'ng'); }
      } },
    { t: '예를 갖춰 겨룸을 사양한다', hint: '풍모가 받쳐야 한다',
      go: function* (x, fx) { if (rpOwn(x, '예를 갖춰 겨룸을 사양한다')) return;
        const mh = mineOf(x) || x.p1, oh = otherOf(x, mh);
        if (fx.check('풍모', 55)) { fx.tie(oh, '은', '맹약 문서를 예로 전했다'); fx.say(`"문서를 지고 온 사람이 칼을 들면 문서가 가벼워집니다." 그는 잠시 나를 보다가 목검을 주워 들었다. "말은 맞다."`, 'ok'); }
        else { if (x.myF) fx.rep(x.myF.id, -3); if (hard(oh)) fx.wtie(oh, mh, '원', '겁쟁이 사자를 보냈다'); fx.say(`그는 코웃음을 치며 문서를 받았다. 뒤에서 그쪽 제자들이 수군거렸다.`, 'ng'); }
      } },
    { t: '몇 합 받다가 일부러 져 준다', hint: '정교가 모자라면 들킨다',
      go: function* (x, fx) {
        const mh = mineOf(x) || x.p1, oh = otherOf(x, mh);
        if (fx.check('정교', 55) || oh.realm >= x.P.realm + 2) { fx.tie(oh, '은', '겨룸에서 체면을 세워 주었다'); fx.say(`몇 합 만에 목검을 놓쳤다. ${x.J(x.short(oh), '은는')} 흡족한 얼굴로 문서를 받았다. 그 집 제자들 앞에서 그는 내내 웃었다.`, 'ok'); }
        else { fx.tie(oh, '원', '겨룸에서 일부러 져 주었다'); fx.say(`"손을 늦췄군." 그가 목검을 거꾸로 쥐었다. "날 늙은이 취급하는 건가." 문서는 받았지만 차는 나오지 않았다.`, 'ng'); }
      } },
  ],
});

// =====================================================================
// 원: 다친 사람이 다치게 한 사람에게 품은 원한(p1이 p2를 미워한다)
// =====================================================================
E.push({
  id: 'bond.grudge.recruit', on: 'wtie', k: ['원'], age: [15, 80],
  when: x => x.p1.body !== '폐인' && (x.P.realm >= 1 || x.member) && x.p1.fid !== (x.myF && x.myF.id) && x.p2.fid !== (x.myF && x.myF.id),
  ask: '원한의 술값',
  // 2026-12-21: 누구에게나 같은 세 갈래였다(일곱 생 일곱 번 같은 묶음). 눈 밝은 사람은 그가 칼을 갈고 있는지 억울함을 삭이는 중인지 읽고, 나다운 길(값 흥정·직접 손봐 주기·그날 일 캐묻기)이 열린다
  text: x => `주막에서 혼자 한 병을 비우고 일어서는데 주모가 값은 벌써 받았다고 했다. 구석 자리의 ${x.J(x.nm(x.p1), '이가')} 빈 잔을 들어 보였다. ${x.ago(x.t.y)} ${whyIl(x)} ${x.nm(x.p2)}에게 수모를 당했다는 사람이었다. 그 앞의 술은 한 모금도 줄지 않았다. "그자가 요즘 어느 길로 다니고 누구와 어울리는지 알아다 주시오. 값은 넉넉히 치르겠소."${meOf(x).sharp ? (hard(x.p1) ? ' 잔을 쥔 손마디가 하얗다. 알아다 주면 피를 볼 사람이다.' : ' 말끝이 자꾸 흔들린다. 칼보다 억울함이 큰 사람이다.') : ''}`,
  opts: [
    { t: '값부터 정하자고 한다', hint: '셈이 밝으면 더 받는다', if: x => meOf(x).sly || meOf(x).sapa,
      go: function* (x, fx) {
        if (fx.check('지략', 50)) { fx.money(8); fx.say(`"넉넉히가 얼마요?" 그가 혀를 차더니 은자를 한 줌 더 얹었다. 이레 뒤 그자가 그믐마다 강 건너 기루에 혼자 든다는 것을 알려 주었다.`, 'act'); fx.tie(x.p1, '은', '그의 원수가 다니는 길을 알아다 주었다'); fx.later('bond.later.ambush', 1, { p1: x.p1, p2: x.p2, by: 'me', arc: x.arc && x.arc.id }); }
        else { fx.tie(x.p1, '원', '원한을 두고 값을 흥정했다'); fx.say(`"남의 원한으로 장사를 하겠다?" 그는 술값을 탁자에 던지고 나갔다.`, 'ng'); }
      } },
    { t: '그자를 내가 직접 손봐 주겠다고 한다', hint: '싸움이 된다', if: x => (meOf(x).hot || meOf(x).proud) && x.P.realm >= 2 && !!x.p2 && !x.p2.dead && x.p2.realm <= x.P.realm + 1, // 더 센 사람이면 fx.fight가 그 세력 무사를 대신 세워 글과 어긋난다
      go: function* (x, fx) {
        fx.say(`잔을 내려놓았다. "길을 알아다 줄 것 없소. 내가 가서 그때 일을 물어보겠소." ${x.J(x.short(x.p1), '이가')} 놀란 얼굴로 나를 보았다.`, 'act');
        const r = yield* fx.fight(x.p2, '원한의 술값', { rel: '원수' });
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.tie(x.p1, '은', '그의 원수를 대신 꺾어 주었다'); fx.tie(x.p2, '원', '남의 원한을 대신 갚으러 왔다'); fx.say(`${x.J(x.short(x.p2), '은는')} 땅을 짚고 일어나며 누가 보냈는지 물었다. 대답하지 않았다. ${x.short(x.p1)}의 술값은 그날 밤 내가 냈다.`, 'ok'); }
        else { fx.tie(x.p2, '원', '남의 원한을 대신 갚으러 왔다'); fx.say(`남의 원한에 끼어들었다가 내 몸만 상했다. ${x.J(x.short(x.p1), '은는')} 미안한 얼굴로 약값을 내밀었다.`, 'ng'); }
      } },
    { t: '그날 일이 정말 그것뿐이었는지 묻는다', hint: '눈이 밝으면 속이 보인다', if: x => meOf(x).sharp || meOf(x).fair,
      go: function* (x, fx) {
        if (hard(x.p1)) { fx.say(`그는 한참 대답하지 않다가 털어놓았다. 먼저 칼을 뽑은 것은 그였다. 졌을 뿐이다. "그래서, 안 하겠다는 거요?" 나는 술값을 내 몫만 치르고 일어섰다.`, 'muted'); fx.tie(x.p1, '원', '원한의 속을 캐물었다'); }
        else { fx.tie(x.p1, '은', '억울한 사정을 끝까지 들어 주었다'); fx.say(`그는 처음부터 다시 이야기했다. 빼앗긴 것, 남들 앞에서 무릎 꿇은 것, 그 뒤로 아무도 그 이야기를 들어 주지 않았다는 것. 다 듣고 나자 그는 길을 알아다 달라는 말을 다시 하지 않았다.`, 'ok'); if (x.arc && !x.arc.done) fx.nudge(-1, x.arc); }
      } },
    { t: '알아다 준다', hint: '복수에 손을 보탠다',
      go: function* (x, fx) {
        if (fx.check('수읽기', 50) || fx.check('지략', 55)) { fx.money(3); fx.tie(x.p1, '은', '그의 원수가 다니는 길을 알아다 주었다'); fx.say(`그자는 달마다 그믐이면 강 건너 기루에 혼자 들렀다. 그 말을 듣고 ${x.J(x.short(x.p1), '은는')} 은자를 두고 일어섰다. 잔은 반도 비우지 않았다.`, 'act'); fx.later('bond.later.ambush', 1, { p1: x.p1, p2: x.p2, by: 'me', arc: x.arc && x.arc.id }); }
        else { fx.tie(x.p2, '원', '뒤를 캐고 다녔다'); fx.say(`뒤를 밟다가 그자의 문하에게 들켰다. "누가 보냈느냐." 끝까지 말하지 않았지만 내 얼굴은 그쪽에 남았다.`, 'ng'); }
      } },
    { t: '갚는 길이 칼만은 아니라고 달랜다', hint: '성정이 너그러우면 듣는다',
      go: function* (x, fx) {
        if (soft(x.p1) && fx.check('풍모', 50)) { pairCut(x, x.p1, x.p2, '원'); fx.tie(x.p1, '은', '원한을 내려놓게 해 주었다'); if (x.arc && !x.arc.done) fx.nudge(-1, x.arc); fx.say(`그는 빈 잔을 오래 돌렸다. "몸이 나은 것만도 다행이라 여겨야겠지." 그날 그는 처음으로 그 이름을 욕 없이 불렀다.`, 'ok'); }
        else fx.say(`"상처가 없는 사람은 늘 그렇게 말하지." 그는 술값을 거두어 다른 탁자로 옮겨 갔다.`, 'muted');
      } },
    { t: '저쪽에 이 일을 알린다', hint: '한쪽의 은혜와 한쪽의 원한',
      go: function* (x, fx) { if (rpOwn(x, '저쪽에 이 일을 알린다')) return;
        fx.tie(x.p2, '은', '그의 원수가 뒤를 캔다고 알려 주었다'); fx.tie(x.p1, '원', '복수를 저쪽에 흘렸다'); if (x.arc && !x.arc.done) fx.nudge(1, x.arc);
        if (hard(x.p2)) { fx.harm(x.p1, '다침'); fx.say(`${x.J(x.short(x.p2), '은는')} 기다리지 않았다. 사흘 뒤 ${x.J(x.short(x.p1), '이가')} 길에서 다시 피를 흘렸다는 말이 들렸다.`, 'act'); }
        else fx.say(`${x.J(x.short(x.p2), '은는')} 고맙다는 말과 함께 문을 걸어 잠갔다. 저쪽의 원한은 더 깊어졌고, 그 원한에는 이제 내 몫도 있었다.`, 'act');
      } },
  ],
});

E.push({
  id: 'bond.grudge.healer', on: 'wtie', k: ['원'], who: 'free', age: [12, 80],
  when: x => x.p1.body === '다침' || x.p1.body === '중독',
  ask: '약재 창고에 숨은 사람', // 「약방」은 가게 물음으로 걸러져(engine/repertoire.js SKIP) 대응 층이 열리지 않았다
  text: x => `${x.nm(x.p2)}에게 당한 ${x.J(x.nm(x.p1), '이가')} 제 집에 돌아가지 않고 이 고을 약방에 숨어들었다. 약초를 대러 간 내게 약방 주인이 붕대를 맡겼다. 앓는 소리 사이로 그가 이를 갈며 원수의 이름을 불렀다.`,
  opts: [
    { t: '정성껏 돌본다', hint: '학식과 정교가 받쳐야 낫는다',
      go: function* (x, fx) {
        if (fx.check('학식', 50) || fx.check('정교', 50)) {
          fx.heal(x.p1); fx.tie(x.p1, '은', '숨어 있을 때 상처를 돌봐 주었다');
          if (hard(x.p1)) { fx.say(`보름 만에 그는 칼을 들 수 있게 되었다. 떠나는 날 그가 말했다. "이 은혜는 잊지 않겠소. 그자의 일도 잊지 않을 것이오."`, 'act'); fx.later('bond.later.ambush', 2, { p1: x.p1, p2: x.p2, by: 'heal' }); }
          else fx.say(`보름 만에 그는 일어나 앉았다. "목숨을 건졌으니, 남은 원한은 좀 덜어 두겠소." 그는 은자 대신 제 집 신표를 두고 갔다.`, 'ok');
        } else fx.say('고름이 잡혔다. 약방 주인이 혀를 차며 내 손에서 붕대를 거두어 갔다. 그는 며칠을 더 앓았다.', 'muted');
      } },
    { t: '그를 찾는 저쪽 사람들에게 알린다', hint: '은자를 받는다. 저쪽의 성정에 그의 목숨이 달렸다',
      go: function* (x, fx) {
        fx.money(3); fx.infamy(10);
        if (hard(x.p2)) { fx.harm(x.p1, '죽음'); fx.lore(`${x.J(x.nm(x.p1), '이가')} 숨어 있던 약방에서 ${x.nm(x.p2)}의 사람들에게 끌려 나갔다.`, { place: x.P.place }); fx.say(`그날 밤 횃불이 약방을 에워쌌다. 끌려 나가던 그가 마당에서 나를 보았다. 그 눈을 오래 잊지 못했다.`, 'ng'); }
        else { fx.harm(x.p1, '폐인'); fx.say(`${x.J(x.short(x.p2), '은는')} 목숨은 거두지 않았다. 대신 그의 오른 손목을 꺾어 두고 갔다. 다시 칼을 들지 말라는 뜻이었다.`, 'ng'); }
      } },
    { t: '그의 집에 기별해 데려가게 한다', hint: '그는 숨고 싶어 했다',
      go: function* (x, fx) { if (rpOwn(x, '그의 집에 기별해 데려가게 한다')) return;
        fx.money(2); fx.rep(x.p1.fid, 5);
        if (x.p1.nat === '강직' || x.p1.nat === '인선') { fx.tie(x.p1, '은', '집에 기별해 주었다'); fx.say(`가마가 오자 그는 한숨을 쉬었다. "진 꼴을 보이기 싫었을 뿐이오. 잘했소." 그 집 집사가 내 손에 은자를 쥐여 주었다.`, 'ok'); }
        else { fx.tie(x.p1, '원', '숨은 곳을 집에 알렸다'); fx.say(`가마에 오르며 그가 나를 노려보았다. "남의 일에 입이 가볍군." 그 집 집사만 고맙다며 은자를 쥐여 주었다.`, 'muted'); }
      } },
  ],
});

E.push({
  id: 'bond.grudge.duel', on: 'wtie', k: ['원'], side: 'near', age: [15, 85],
  when: x => x.p1.body === '멀쩡' && x.p2.body === '멀쩡' && Math.abs(x.p1.realm - x.p2.realm) <= 1 && (x.member || (x.P.fame || 0) >= 50 || x.P.realm >= 2),
  ask: '결투장의 증인',
  text: x => `몸을 추스른 ${x.J(x.nm(x.p1), '이가')} ${x.nm(x.p2)}에게 결투장을 보냈다. 받은 쪽도 피하지 않았다. 양쪽 어디에도 얽히지 않은 사람이 증인을 서야 했고, 그 일이 내게 왔다.`,
  opts: [
    { t: '증인을 서고 끝까지 지켜본다', hint: '누가 이기든 피를 본다',
      go: function* (x, fx) { if (rpOwn(x, '증인을 서고 끝까지 지켜본다')) return;
        const w1 = x.p1.realm + x.R() * 1.6 >= x.p2.realm + x.R() * 1.6, win = w1 ? x.p1 : x.p2, lose = otherOf(x, win);
        fx.harm(lose, hard(win) ? '폐인' : '다침'); fx.fame(10);
        if (w1) { pairCut(x, x.p1, x.p2, '원'); fx.wtie(x.p2, x.p1, '원', '결투에서 졌다'); }
        fx.lore(`${x.J(x.nm(x.p1), '과와')} ${x.J(x.nm(x.p2), '이가')} 증인 앞에서 결투했다. ${x.J(x.short(win), '이가')} 이겼다.`, { place: x.P.place });
        fx.say(`해가 기울 무렵 ${x.J(x.short(lose), '이가')} 무릎을 꿇었다. ${hard(win) ? '이긴 쪽은 칼을 거두기 전에 한 번 더 내리쳤다.' : '이긴 쪽은 칼을 거두고 고개를 숙였다.'} 나는 증인의 이름을 적어 두 집에 보냈다.`, 'act');
      } },
    { t: '결투 전날 두 사람을 술자리에 앉힌다', hint: '풍모가 있고 둘 중 하나라도 너그러워야 한다',
      go: function* (x, fx) {
        if (fx.check('풍모', 55) && (soft(x.p1) || soft(x.p2))) { pairCut(x, x.p1, x.p2, '원'); fx.tie(x.p1, '은', '결투를 술자리로 풀어 주었다'); fx.tie(x.p2, '은', '결투를 술자리로 풀어 주었다'); if (x.arc && !x.arc.done) fx.nudge(-1, x.arc); fx.fame(20); fx.say(`첫 잔은 아무도 들지 않았다. 셋째 잔에 ${soft(x.p2) ? `${x.J(x.short(x.p2), '이가')} 그날 일을 먼저 사과했다` : `${x.J(x.short(x.p1), '이가')} 지난 일은 칼 대신 술로 묻자고 했다`}. 이튿날 결투는 첫 피를 보면 멈추는 겨룸으로 바뀌었다.`, 'ok'); }
        else { fx.harm(x.p1, '다침'); fx.say(`술상은 엎어졌다. 이튿날 결투는 예정대로 치러졌고 ${x.J(x.short(x.p1), '이가')} 다시 피를 흘렸다. 원한은 한 겹 더 쌓였다.`, 'ng'); }
      } },
    { t: '피 보는 결투의 증인은 서지 않는다', hint: '',
      go: function* (x, fx) { const lose = x.p1.realm >= x.p2.realm ? x.p2 : x.p1; fx.harm(lose, '다침'); fx.say(`그들은 다른 증인을 찾았다. 결투 끝에 ${x.J(x.short(lose), '이가')} 피를 흘리며 실려 갔고, 증인이 한쪽 사람이었다는 뒷말이 오래 돌았다.`, 'muted'); } },
  ],
});

E.push({
  id: 'bond.grudge.poison', on: 'wtie', k: ['원'], who: 'free', age: [13, 80],
  when: x => hard(x.p1) && (x.p1.body !== '멀쩡' || x.p1.realm < x.p2.realm) && x.p2.body === '멀쩡',
  ask: '종이에 싼 가루',
  text: x => `${x.J(x.nm(x.p1), '이가')} 나를 뒷골목으로 불러 종이에 싼 가루를 내밀었다. "${x.J(x.short(x.p2), '이가')} 네가 일하는 객잔에 들르거든, 그 사람 국에 이걸 넣어라." 가루와 함께 은자 한 줌이 내 손에 놓였다.`,
  opts: [
    { t: '가루를 넣는다', hint: '돈은 되지만 손에 독이 묻는다',
      go: function* (x, fx) {
        fx.money(5); fx.infamy(10); fx.harm(x.p2, '중독'); fx.tie(x.p1, '은', '그가 시킨 대로 그의 원수 국에 독을 넣었다');
        if (fx.check('지략', 50)) fx.say(`${x.J(x.short(x.p2), '은는')} 국을 반쯤 먹고 일어섰다가 문턱에서 쓰러졌다. 그 집 사람들이 부엌을 뒤졌지만 그날 손이 바빴던 점소이가 여럿이었다.`, 'act');
        else { fx.hurt(2, '독을 넣은 일로 붙잡혀 매를 맞았다'); fx.tie(x.p2, '원', '국에 독을 넣었다'); fx.say(`${x.J(x.short(x.p2), '이가')} 쓰러진 뒤 그 집 사람들이 부엌으로 들이닥쳤다. 내 소매에서 가루 종이가 나왔다. 그날 밤 숨이 붙어 있는 것만도 운이었다.`, 'ng'); }
      } },
    { t: '받는 척하고 가루를 버린다', hint: '정교가 모자라면 그가 눈치챈다',
      go: function* (x, fx) {
        fx.money(5);
        if (fx.check('정교', 50)) fx.say(`가루는 뒷간에 털었다. ${x.J(x.short(x.p2), '은는')} 국을 다 비우고 멀쩡히 나갔다. 다음 날 골목에서 마주친 사내는 내게 아무 말도 하지 않았다.`, 'ok');
        else { fx.tie(x.p1, '원', '독을 버리고 은자만 챙겼다'); fx.say(`${x.J(x.short(x.p2), '이가')} 멀쩡히 나가는 것을 길 건너에서 그가 보고 있었다. 그날 밤 내 방 문틈에 칼이 꽂혀 있었다.`, 'ng'); }
      } },
    { t: '저쪽 사람에게 귀띔한다', hint: '저쪽의 성정에 따라 피가 돈다',
      go: function* (x, fx) { if (rpOwn(x, '저쪽 사람에게 귀띔한다')) return;
        fx.tie(x.p2, '은', '국에 들 독을 미리 알려 주었다'); fx.tie(x.p1, '원', '독 심부름을 저쪽에 알렸다'); if (x.arc && !x.arc.done) fx.nudge(1, x.arc);
        if (hard(x.p2)) { fx.harm(x.p1, '폐인'); fx.lore(`${x.J(x.nm(x.p1), '이가')} 독을 쓰려 한 일이 드러나 ${x.nm(x.p2)}의 손에 폐인이 되었다.`, { place: x.P.place }); fx.say(`${x.J(x.short(x.p2), '은는')} 가루 종이를 받아 들고 곧장 골목으로 갔다. 그날 뒤로 독을 내밀던 사내를 고을에서 본 사람은 없었다.`, 'act'); }
        else { fx.say(`${x.J(x.short(x.p2), '은는')} 가루 종이를 ${x.fn(x.p1.fid)}의 어른에게 보냈다. 독을 쓰려 한 이름이 저잣거리에 돌았고, 그 집은 문을 닫고 한동안 사람을 내보내지 않았다.`, 'ok'); }
      } },
  ],
});

E.push({
  id: 'bond.grudge.mine', on: 'wtie', k: ['원'], side: 'mine', who: 'member', age: [15, 75],
  when: x => !!x.myF && x.p1.fid === x.myF.id && x.p2.fid !== x.myF.id && x.p1.body !== '폐인' && x.p1.seat !== '수장',
  ask: '같은 편의 원한',
  text: x => `우리 쪽 ${x.J(x.short(x.p1), '은는')} ${x.nm(x.p2)}에게 당한 일을 잊지 못했다. 그가 뜻 맞는 아랫사람 몇을 모아 몰래 길을 나서려 했다. "어른들이 나서지 않으니 우리가 간다. 너도 오겠느냐."`,
  opts: [
    { t: '함께 길을 나선다', hint: '허락 없는 출동이다',
      go: function* (x, fx) {
        const r = yield* fx.fight(x.p2, '허락 없는 복수', { opts: { lethal: false } });
        if (!x.P.alive) return;
        fx.merit(-10); if (x.arc && !x.arc.done) fx.nudge(1, x.arc);
        if (fx.win(r)) { fx.harm(x.p2, '다침'); fx.tie(x.p1, '은', '허락 없이 함께 복수에 나섰다'); fx.tie(x.p2, '원', '남의 복수에 칼을 보탰다'); fx.say(`저쪽이 피를 흘리며 물러나자 ${x.J(x.short(x.p1), '이가')} 내 등을 쳤다. 돌아오니 윗분들이 둘 다 벽을 보고 앉게 했다.`, 'act'); }
        else { fx.hurt(1, '허락 없는 복수에 나섰다가 졌다'); fx.harm(x.p1, '다침'); fx.say(`저쪽은 기다리고 있었다. ${x.J(x.bare(x.p1), '과와')} 나는 서로를 부축해 돌아왔다. 윗분들은 상처보다 허락 없이 나간 일을 먼저 물었다.`, 'ng'); }
      } },
    { t: '윗분들에게 알려 막는다', hint: '그의 원망을 산다',
      go: function* (x, fx) {
        fx.merit(10); fx.tie(x.p1, '원', '복수 길을 윗분들에게 일렀다'); if (x.arc && !x.arc.done) fx.nudge(-1, x.arc);
        fx.say(`${x.J(x.bare(x.p1), '은는')} 나서던 길에 붙들려 돌아왔다. 그는 나를 지나치며 낮게 말했다. "너는 다친 적이 없어서 모른다."`, 'act');
      } },
    { t: '정식 비무장으로 돌리자고 설득한다', hint: '지략이 받쳐야 한다',
      go: function* (x, fx) { if (rpOwn(x, '정식 비무장으로 돌리자고 설득한다')) return;
        if (fx.check('지략', 55) || x.p1.nat === '강직') { fx.tie(x.p1, '은', '복수를 떳떳한 길로 돌려 주었다'); fx.mem('grudgeFormal'); fx.say(`"몰래 가서 베면 우리 쪽이 저쪽에 빚을 진다. 결투장을 보내면 윗분들이 뒤를 받친다." ${x.J(x.bare(x.p1), '은는')} 칼을 내려놓고 붓을 들었다.`, 'ok'); }
        else { fx.say(`"그사이 그자가 달아나면?" ${x.J(x.bare(x.p1), '은는')} 내 말을 끊고 혼자 나갔다. 따르던 아랫사람들은 나와 그 사이에서 눈치만 보았다.`, 'ng'); fx.later('bond.later.ambush', 1, { p1: x.p1, p2: x.p2, by: 'self', arc: x.arc && x.arc.id }); }
      } },
  ],
});

// =====================================================================
// 은: 후계 다툼에서 밀려난 사람을 다른 세력이 받아 주었다(p1이 p2에게 빚졌다)
// =====================================================================
E.push({
  id: 'bond.exile.return', on: 'wtie', k: ['은'], age: [15, 80],
  when: x => {
    if (x.p1.seat !== '장로') return false;
    const t = x.W.ties.find(t => t.k === '원' && t.a === x.p1.id && t.why === '자리'), r = t && WG().person(x.w, t.b);
    if (!ok(r)) return false; x._ex = r; return true;
  },
  ask: '객장로의 서찰',
  text: x => `옛 집 ${x.fn(x._ex.fid)}에서 밀려나 ${x.F1.n}의 객장로가 된 ${x.J(x.bare(x.p1), '이가')} 나를 찾았다. "${x.J(x.short(x._ex), '은는')} 제 자리가 아닌 곳에 앉아 있소. 옛 집에 아직 내 편이 남아 있을 것이오. 이 서찰을 그들에게 전해 주시오."`,
  opts: [
    { t: '서찰을 나른다', hint: '지략과 순발이 받쳐야 들키지 않는다',
      go: function* (x, fx) {
        if (fx.check('지략', 55) || fx.check('순발', 55)) { fx.tie(x.p1, '은', '옛 집에 서찰을 날라 주었다'); fx.say(`서찰을 받은 늙은 집사는 촛불에 그것을 태우고 고개를 끄덕였다. "그분이 오신다면 문을 여는 손이 몇은 있을 것이오."`, 'act'); fx.later('bond.later.exileReturn', 1, { p1: x.p1, foe: x._ex, p2: x.p2, backed: false }); }
        else { fx.hurt(1, '반역 서찰을 나르다 붙잡혔다'); fx.tie(x._ex, '원', '반역 서찰을 날랐다'); fx.say(`${x.fn(x._ex.fid)}의 문지기가 내 봇짐을 뒤졌다. 서찰은 ${x.short(x._ex)}에게 넘어갔고, 나는 매를 맞고 산 밖에 버려졌다.`, 'ng'); }
      } },
    { t: '받아 준 어른에게 먼저 알린다', hint: '그 어른의 성정에 달렸다',
      go: function* (x, fx) {
        if (hard(x.p2)) { fx.tie(x.p2, '은', '객장로의 셈을 먼저 알려 주었다'); fx.say(`${x.J(x.short(x.p2), '은는')} 서찰을 읽고 웃었다. "그 서찰에 내 이름도 넣어라. 남의 집 문이 열리면 들어가는 발은 많을수록 좋지."`, 'act'); fx.later('bond.later.exileReturn', 1, { p1: x.p1, foe: x._ex, p2: x.p2, backed: true }); }
        else { fx.wtie(x.p1, x.p2, '원', '옛 집으로 돌아갈 길을 막았다'); fx.tie(x.p1, '원', '서찰 일을 일러바쳤다'); fx.say(`"내가 그를 받은 것은 은혜로 받은 것이지 칼을 빌려준 것이 아니다." ${x.J(x.short(x.p2), '은는')} 서찰을 불에 넣었다. 객장로는 그날 이후 내게 눈길을 주지 않았다.`, 'muted'); }
      } },
    { t: '옛일은 묻으라고 권한다', hint: '성정이 너그러워야 듣는다',
      go: function* (x, fx) { if (rpOwn(x, '옛일은 묻으라고 권한다')) return;
        if (soft(x.p1) && fx.check('풍모', 50)) { pairCut(x, x.p1, x._ex, '원'); fx.tie(x.p1, '은', '옛 자리의 원한을 내려놓게 했다'); fx.say(`그는 서찰을 오래 쥐고 있다가 화로에 넣었다. "형제끼리 피를 보느니 남의 집 밥이 낫겠지." 처음으로 그가 웃는 것을 보았다.`, 'ok'); }
        else { fx.say(`"그대는 쫓겨나 본 적이 없겠지." 그는 서찰을 다른 사람에게 맡겼다.`, 'muted'); fx.later('bond.later.exileReturn', 2, { p1: x.p1, foe: x._ex, p2: x.p2, backed: false }); }
      } },
  ],
});

E.push({
  id: 'bond.exile.price', on: 'wtie', k: ['은'], age: [15, 80],
  when: x => { if (x.p1.seat !== '장로' || x.p1.body !== '멀쩡') return false; const a = arcsOf(x, x.p2.fid, null)[0]; if (!a) return false; x._pr = a; return true; },
  ask: '은혜의 값',
  text: x => `${x.J(x.nm(x.p2), '이가')} ${x.J(x.fn(foeFid(x._pr, x.p2.fid)), '과와')}의 다툼에서 객장로 ${x.J(x.bare(x.p1), '을를')} 앞줄에 세웠다. 받아 준 은혜를 칼로 갚으라는 뜻이었다. 출진 전날 밤, 같은 객잔에 묵던 내게 그가 술을 따랐다. "남의 집 싸움에 목숨을 거는 게 은혜 갚는 길이오?"`,
  opts: [
    { t: '은혜는 은혜라고 말한다', hint: '그는 나가 싸우고 빚을 덜어 낸다',
      go: function* (x, fx) {
        fx.help(0.15, x.p2.fid, x._pr); fx.harm(x.p1, '다침'); pairCut(x, x.p1, x.p2, '은'); fx.tie(x.p1, '은', '은혜 갚을 길을 붙잡아 주었다');
        fx.lore(`객장로 ${x.J(x.nm(x.p1), '이가')} 받아 준 집의 싸움에서 앞줄을 맡아 피를 흘렸다. 그 뒤로 그를 객이라 부르는 사람이 줄었다.`, { place: x.P.place });
        const t = x.W.ties.find(t => t.k === '원' && t.a === x.p1.id && t.why === '자리'), rv = t && WG().person(x.w, t.b);
        if (ok(rv) && !hard(x.p2)) { fx.say(`사흘 뒤 그는 팔을 싸맨 채 돌아왔다. ${x.J(x.short(x.p2), '은는')} 문 앞까지 나와 그를 맞았다. "이제 그대가 내게 진 것은 없다. 그대 옛 집 일에 내 사람을 빌려주마."`, 'ok'); fx.later('bond.later.exileReturn', 2, { p1: x.p1, foe: rv, p2: x.p2, backed: true }); }
        else fx.say(`그는 술잔을 비우고 일어섰다. 사흘 뒤 그는 팔을 싸맨 채 돌아왔고, ${x.J(x.short(x.p2), '은는')} 문 앞까지 나와 그를 맞았다.`, 'ok');
      } },
    { t: '빠질 길을 같이 찾아 준다', hint: '지략이 받쳐야 하고 들키면 그 집의 원한을 산다',
      go: function* (x, fx) { if (rpOwn(x, '빠질 길을 같이 찾아 준다')) return;
        if (fx.check('지략', 55)) { fx.tie(x.p1, '은', '싸움에서 빠질 길을 찾아 주었다'); if (hard(x.p2)) fx.wtie(x.p2, x.p1, '원', '은혜를 저버렸다'); fx.say(`이튿날 아침 그의 옛 상처가 도졌다는 말이 돌았다. 의원이 다녀갔고 앞줄은 다른 사람이 맡았다. ${x.J(x.short(x.p2), '은는')} 병문안을 오지 않았다.`, 'act'); }
        else { fx.harm(x.p1, '다침'); fx.say(`꾀병은 반나절 만에 들통났다. 그는 벌로 가장 험한 길목에 세워졌고 피투성이로 돌아왔다.`, 'ng'); }
      } },
    { t: '내가 대신 앞줄에 선다', hint: '목숨을 건다', if: x => x.P.realm >= 1,
      go: function* (x, fx) { if (rpOwn(x, '내가 대신 앞줄에 선다')) return;
        const ff = foeFid(x._pr, x.p2.fid);
        const r = yield* fx.fight(fx.npc(`${x.fn(ff)}의 무사`, [Math.max(0, x.P.realm - 1), x.P.realm + 1], ff), '남의 집 앞줄');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.help(0.2, x.p2.fid, x._pr); fx.fame(30); fx.tie(x.p1, '은', '대신 앞줄에 서 주었다'); fx.tie(x.p2, '은', '객장로 대신 앞줄에 섰다'); fx.say(`저쪽 앞줄을 무너뜨리고 돌아오니 객장로가 문 앞에서 기다리고 있었다. 그는 아무 말 없이 내 칼의 피를 제 소매로 닦았다.`, 'ok'); }
        else { fx.hurt(2, '남의 집 싸움에서 크게 다쳤다'); fx.say('앞줄은 생각보다 두꺼웠다. 들것에 실려 돌아온 나를 객장로가 밤새 지켰다.', 'ng'); fx.tie(x.p1, '은', '대신 나섰다가 다쳤다'); }
      } },
  ],
});

// =====================================================================
// 뒷일
// =====================================================================
// 술자리에서 형이 베인 경우(d.rev) p1이 아우, p2가 형이다
const hy = x => x.d.rev ? '아우' : '형', ay = x => x.d.rev ? '형' : '아우';
E.push({
  id: 'bond.later.swornSplit', on: 'later',
  when: x => ok(x.p1) && ok(x.p2) && pairHas(x, x.p1, x.p2, '의형제'),
  ask: '태우려는 맹세',
  text: x => `${x.J(x.short(x.p2), '이가')} 의형제의 맹세를 적은 종이를 들고 나를 찾았다. ${x.d.why === 'doubt' ? '"그날 그대가 일러 준 말이 맞았소. 형님은 내 집의 칼을 셌던 것이오."' : x.d.why === 'leak' ? '"경고가 저쪽에 샌 뒤로 형님 얼굴을 볼 수가 없소."' : '"술자리에서 베인 자리는 아물었는데 마음은 아물지 않소."'} 그가 종이를 화로 앞에 내려놓았다. "그날을 본 사람이니, 이것을 태우는 것도 보아 주시오."`,
  opts: [
    { t: '태우는 것을 지켜본다', hint: '형제가 원수가 된다',
      go: function* (x, fx) { if (rpOwn(x, '태우는 것을 지켜본다')) return;
        pairCut(x, x.p1, x.p2, '의형제'); fx.wtie(x.p2, x.p1, '원', '의형제의 맹세를 태웠다'); fx.wtie(x.p1, x.p2, '원', '의형제의 맹세를 태웠다');
        fx.lore(`${x.J(x.nm(x.p2), '이가')} ${x.J(x.nm(x.p1), '과와')} 맺은 의형제의 맹세를 불살랐다.`, { place: x.P.place });
        fx.say('종이는 금방 탔다. 그는 재가 식을 때까지 앉아 있다가 일어섰다. "이제 그 사람은 남이오. 남보다 못하지."', 'act');
      } },
    { t: '두 사람을 한자리에 앉힌다', hint: x => `풍모가 있거나 ${hy(x)}의 성정이 곧아야 한다`,
      go: function* (x, fx) {
        if (fx.check('풍모', 55) || x.p1.nat === '강직' || x.p1.nat === '인선') { pairCut(x, x.p1, x.p2, '원'); fx.tie(x.p1, '은', '깨질 뻔한 의형제를 이어 주었다'); fx.tie(x.p2, '은', '깨질 뻔한 의형제를 이어 주었다'); fx.say(`${x.J(x.short(x.p1), '이가')} 먼저 잔을 들었다. ${x.d.rev ? '"형님께 칼을 겨눈 것은 나였소."' : '"내가 형 노릇을 못했다."'} 종이는 다시 접혀 ${ay(x)}의 품으로 들어갔다.`, 'ok'); }
        else { pairCut(x, x.p1, x.p2, '의형제'); fx.wtie(x.p2, x.p1, '원', '화해 자리에서도 잔을 들지 않았다'); fx.say(`${x.J(x.short(x.p1), '은는')} 끝내 잔을 들지 않았다. ${x.d.why !== 'cut' ? '"나를 먼저 의심한 쪽이 누군데 화해냐."' : x.d.rev ? '"형님이 먼저 칼을 뽑아 놓고 무슨 화해요."' : '"아우가 먼저 칼을 뽑아 놓고 무슨 화해냐."'} 종이는 그 자리에서 탔다.`, 'ng'); }
      } },
    { t: x => `${hy(x)}에게 가서 따진다`, hint: '그의 성정에 따라 칼이 나올 수 있다',
      go: function* (x, fx) {
        if (!hard(x.p1)) { pairCut(x, x.p1, x.p2, '원'); fx.tie(x.p1, '은', '의형제의 마음을 대신 전했다'); fx.say(`그는 내 말을 끝까지 들었다. ${x.d.rev ? '"형님이 그렇게까지 생각하셨나."' : '"그 아이가 그렇게까지 생각했나."'} 그날 밤 그가 ${ay(x)}의 집 문을 두드렸다.`, 'ok'); return; }
        const r = yield* fx.fight(x.p1, '남의 형제 일에 끼어든 값', { opts: { lethal: false } });
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(15); fx.tie(x.p1, '원', '형제 일에 끼어들어 이겼다'); fx.say(`칼을 거둔 그는 한동안 말이 없었다. ${ay(x)}에게 사과하러 가지는 않았지만, 맹세의 종이를 태우라는 말도 하지 않았다.`, 'act'); }
        else { fx.hurt(1, '의형제 일에 끼어들었다가 졌다'); pairCut(x, x.p1, x.p2, '의형제'); fx.wtie(x.p2, x.p1, '원', '의형제의 맹세를 태웠다'); fx.say(`나는 그의 칼등에 맞고 쓰러졌다. 그 소식을 들은 ${x.J(ay(x), '이가')} 그날 밤 종이를 태웠다.`, 'ng'); }
      } },
  ],
});

E.push({
  id: 'bond.later.wedSuspect', on: 'later',
  when: x => ok(x.p1) && ok(x.p2) && pairHas(x, x.p1, x.p2, '혼인'),
  ask: '사돈 사이의 의심',
  text: x => `${x.d.why === 'road' ? `혼행을 턴 도적이 ${x.fn(x.p2.fid)}의 사주를 받았다는 말이` : `사라진 옥패가 ${x.fn(x.p2.fid)}의 창고에 있다는 말이`} ${x.fn(x.p1.fid)} 쪽에서 돌기 시작했다. 혼약은 아직 깨지지 않았지만 두 집 사람들은 장터에서 마주쳐도 길을 비키지 않았다. 그 일을 곁에서 본 내게 양쪽이 사람을 보냈다.`,
  opts: [
    { t: '본 그대로 말한다', hint: '성품과 풍모가 있어야 믿는다',
      go: function* (x, fx) { if (rpOwn(x, '본 그대로 말한다')) return;
        if (fx.check('성품', 50) || fx.check('풍모', 55)) { pairCut(x, x.p1, x.p2, '원'); fx.tie(x.p1, '은', '사돈 사이의 의심을 풀어 주었다'); fx.tie(x.p2, '은', '사돈 사이의 의심을 풀어 주었다'); fx.say(`내가 본 것을 하나씩 말하자 ${x.fn(x.p1.fid)} 쪽 장로가 먼저 헛기침을 했다. "누가 그 말을 처음 냈는지부터 찾아야겠군." 의심의 칼끝이 바깥을 향했다.`, 'ok'); }
        else fx.say('양쪽 모두 내 말에서 제 편에 맞는 것만 집어 갔다. 의심은 그대로 남았다.', 'muted');
      } },
    { t: x => `${x.fn(x.p1.fid)} 쪽 말에 맞장구친다`, hint: '혼약이 깨진다',
      go: function* (x, fx) {
        pairCut(x, x.p1, x.p2, '혼인'); fx.wtie(x.p1, x.p2, '원', '혼약이 의심 끝에 깨졌다'); fx.wtie(x.p2, x.p1, '원', '도둑 누명을 쓰고 파혼당했다'); fx.rep(x.p1.fid, 5);
        fx.lore(`${x.J(x.fn(x.p1.fid), '과와')} ${x.fn(x.p2.fid)}의 혼약이 의심 끝에 깨졌다.`, { place: x.P.place });
        fx.say('내 말이 마지막 돌이 되었다. 혼서가 되돌아갔고, 두 집 사이에 오가던 길에 풀이 자라기 시작했다.', 'act');
      } },
    { t: x => x.d.why === 'road' ? '도적의 소굴을 직접 찾는다' : '옥패를 사들인 자를 직접 찾는다', hint: '수읽기가 받쳐야 하고 칼을 쓸 수 있다',
      go: function* (x, fx) {
        if (!fx.check('수읽기', 55)) { fx.say('보름을 헤맸지만 흔적은 강물처럼 흩어졌다.', 'muted'); return; }
        const r = yield* fx.fight(fx.npc('뒷돈 받은 무뢰배', [Math.max(0, x.P.realm - 1), x.P.realm]), '소굴');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(30); pairCut(x, x.p1, x.p2, '원'); fx.tie(x.p1, '은', '혼사를 흔든 자들을 잡아 왔다'); fx.tie(x.p2, '은', '누명을 벗겨 주었다'); fx.say('무뢰배의 우두머리를 묶어 두 집 어른 앞에 세웠다. 그 입에서 나온 이름은 두 집 어느 쪽도 아니었다. 두 사돈이 처음으로 같은 쪽을 노려보았다.', 'ok'); }
        else { fx.hurt(1, '소굴에서 졌다'); fx.say('소굴은 찾았지만 칼이 모자랐다. 피를 흘리며 빠져나오는 동안 그들은 짐을 싸서 사라졌다.', 'ng'); }
      } },
  ],
});

E.push({
  id: 'bond.later.loveFlee', on: 'later',
  when: x => ok(x.p1) && ok(x.p2) && pairHas(x, x.p1, x.p2, '연모'),
  ask: '쫓는 이들의 물음', // 「추격」은 싸움 물음으로 걸러져 대응 층이 열리지 않았다
  text: x => `${x.J(x.short(x.p1), '과와')} ${x.J(x.short(x.p2), '이가')} 함께 사라진 지 여러 날이 지났다. 두 집의 추격꾼들이 고을을 뒤지다 내 문을 두드렸다. 두 사람과 마지막으로 이야기한 사람이 나라는 말을 들었다고 했다.`,
  opts: [
    { t: '모른다고 잡아뗀다', hint: '지략이 모자라면 들킨다',
      go: function* (x, fx) {
        if (fx.check('지략', 50)) { x.p1.gone = x.year; x.p2.gone = x.year; if (x.a && !x.a.done) fx.nudge(1, x.a); fx.tie(x.p1, '은', '추격꾼 앞에서 모른 척해 주었다'); fx.lore(`${x.J(x.nm(x.p1), '과와')} ${x.J(x.nm(x.p2), '이가')} 함께 사라졌다. 두 집은 서로를 탓했다.`, { place: x.P.place }); fx.say('추격꾼들은 내 방 구석구석을 보고 돌아갔다. 한 철이 지나 먼 고을에서 이름 모를 부부가 객잔을 열었다는 말이 바람결에 들렸다.', 'ok'); }
        else { if (x.a && !x.a.done) fx.nudge(1, x.a); fx.harm(x.p1, '다침'); fx.say('내 말이 앞뒤가 맞지 않았다. 추격꾼들은 산 너머 암자까지 내 짚신 자국을 따라갔다. 두 사람은 각자의 집으로 끌려갔다.', 'ng'); }
      } },
    { t: '숨은 곳으로 먼저 가 길을 연다', hint: '추격꾼과 칼을 맞댄다',
      go: function* (x, fx) {
        const r = yield* fx.fight(fx.npc(`${x.fn(x.p2.fid)}의 추격꾼`, [Math.max(0, x.P.realm - 1), x.P.realm + 1], x.p2.fid), '암자로 가는 길');
        if (!x.P.alive) return;
        if (fx.win(r)) { x.p1.gone = x.year; x.p2.gone = x.year; if (x.a && !x.a.done) fx.nudge(1, x.a); fx.tie(x.p1, '은', '추격꾼을 막아 주었다'); fx.tie(x.p2, '은', '추격꾼을 막아 주었다'); fx.say('추격꾼을 산길에 눕혀 두고 암자로 올라갔다. 두 사람은 이미 짐을 꾸려 두었다. 고개 너머로 사라지기 전, 둘이 나란히 허리를 굽혔다.', 'ok'); }
        else { fx.hurt(1, '추격꾼에게 막혔다'); fx.harm(x.p2, '다침'); fx.say('추격꾼이 나보다 먼저 암자에 닿았다. 두 사람은 끌려 내려오며 나를 보았다. 원망하는 눈은 아니었다.', 'ng'); }
      } },
    { t: '숨은 곳을 일러 준다', hint: '은자를 받고 두 사람을 잃는다',
      go: function* (x, fx) { if (rpOwn(x, '숨은 곳을 일러 준다')) return;
        fx.money(3); fx.tie(x.p1, '원', '숨은 곳을 추격꾼에게 일렀다'); fx.tie(x.p2, '원', '숨은 곳을 추격꾼에게 일렀다'); fx.harm(x.p2, '다침'); if (x.a && !x.a.done) fx.nudge(1, x.a);
        fx.say(`추격꾼은 은자를 던져 주고 산으로 올라갔다. 저녁 무렵 ${x.J(x.short(x.p2), '이가')} 묶인 채 내 집 앞을 지나갔다. 나는 문을 닫았다.`, 'act');
      } },
  ],
});

E.push({
  id: 'bond.later.ambush', on: 'later',
  when: x => ok(x.p1) && ok(x.p2) && x.p1.body !== '폐인',
  ask: '길목의 칼',
  text: x => `${x.J(x.nm(x.p1), '이가')} 사람 몇을 데리고 ${x.nm(x.p2)}의 길목에 숨었다는 말이 들려왔다. ${x.d.by === 'me' ? '그 길목을 일러 준 것은 나였다.' : x.d.by === 'heal' ? '내가 붕대를 감아 준 그 손으로 칼을 쥐었다.' : '끝내 원한이 칼이 되는 참이었다.'} 지금 달리면 해 지기 전에 닿을 수 있었다.`,
  opts: [
    { t: '가서 거든다', hint: '원한에 손을 보탠다',
      go: function* (x, fx) {
        const r = yield* fx.fight(x.p2, '길목의 습격', { opts: { lethal: false } });
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.harm(x.p2, hard(x.p1) ? '폐인' : '다침'); fx.tie(x.p1, '은', '길목의 습격을 거들었다'); fx.tie(x.p2, '원', '길목에서 습격했다'); pairCut(x, x.p1, x.p2, '원'); fx.wtie(x.p2, x.p1, '원', '길목에서 습격당했다'); if (x.a && !x.a.done) fx.nudge(1, x.a); fx.say(`${x.J(x.short(x.p2), '이가')} 쓰러지자 ${x.J(x.short(x.p1), '은는')} 한참 그 앞에 서 있었다. "이제야 숨이 쉬어지는군."`, 'act'); }
        else { fx.hurt(1, '길목의 습격을 거들다 다쳤다'); fx.harm(x.p1, '다침'); fx.say('저쪽은 혼자가 아니었다. 우리는 피를 뿌리며 산길로 흩어졌다.', 'ng'); }
      } },
    { t: '저쪽에 먼저 알린다', hint: '습격은 막지만 한쪽의 원한을 산다',
      go: function* (x, fx) { fx.tie(x.p2, '은', '길목의 습격을 미리 알려 주었다'); fx.tie(x.p1, '원', '습격을 저쪽에 흘렸다'); fx.harm(x.p1, '다침'); fx.say(`${x.J(x.short(x.p2), '은는')} 길을 바꾸는 대신 사람을 더 데리고 그 길목으로 갔다. 숨어 있던 쪽이 오히려 에워싸였다.`, 'act'); } },
    { t: '멀리서 지켜본다', hint: '',
      go: function* (x, fx) { if (rpOwn(x, '멀리서 지켜본다')) return;
        if (x.p1.realm >= x.p2.realm) { fx.harm(x.p2, '다침'); fx.wtie(x.p2, x.p1, '원', '길목에서 습격당했다'); fx.say(`언덕 위에서 칼빛이 몇 번 번쩍였다. ${x.J(x.short(x.p2), '이가')} 말 등에 엎드려 달아났다. 원한은 이제 양쪽에 있었다.`, 'muted'); }
        else { fx.harm(x.p1, '다침'); fx.say(`습격은 실패했다. ${x.J(x.short(x.p1), '은는')} 피를 흘리며 덤불로 기어들었고, 저쪽은 뒤돌아보지도 않았다.`, 'muted'); }
      } },
  ],
});

E.push({
  id: 'bond.later.exileReturn', on: 'later',
  when: x => ok(x.p1) && ok(x.foe),
  ask: '옛 집 문 앞',
  text: x => `${x.J(x.short(x.p1), '이가')} 옛 집 ${x.fn(x.foe.fid)}의 문 앞에 섰다. ${x.d.backed && ok(x.p2) ? `그 뒤를 ${x.fn(x.p2.fid)} 사람들이 받쳤다.` : '뒤에 선 것은 서찰을 받고 모인 옛 사람 몇뿐이었다.'} 문이 열리고 ${x.J(x.short(x.foe), '이가')} 걸어 나왔다.`,
  opts: [
    { t: '돌아온 쪽을 돕는다', hint: '옛 집이 둘로 갈린다',
      go: function* (x, fx) {
        const r = yield* fx.fight(fx.npc(`${x.fn(x.foe.fid)}의 문지기`, [Math.max(0, x.P.realm - 1), x.P.realm + 1], x.foe.fid), '옛 집 문 앞');
        if (!x.P.alive) return;
        const won = fx.win(r), back = x.d.backed && ok(x.p2);
        if (won || back) { if (!won) fx.hurt(1, '옛 집 문 앞에서 문지기에게 밀렸다'); fx.harm(x.foe, '다침'); fx.wtie(x.foe, x.p1, '원', '옛 집 문 앞에서 칼을 맞았다'); fx.tie(x.p1, '은', '옛 집 문 앞에서 함께 섰다'); fx.tie(x.foe, '원', '돌아온 자의 편에 섰다'); fx.fame(20); fx.lore(`밀려났던 ${x.J(x.nm(x.p1), '이가')} 옛 집 문 앞에서 ${x.J(x.short(x.foe), '을를')} 쓰러뜨렸다. 그 집 장로들이 두 사람 사이를 다시 저울질하기 시작했다.`, { place: x.P.place }); fx.say(`${won ? '' : `나는 문지기의 칼에 밀려 쓰러졌지만 ${x.fn(x.p2.fid)} 사람들이 대신 문을 밀고 들어갔다. `}${x.J(x.short(x.foe), '이가')} 무릎을 꿇자 문 안쪽에서 몇 사람이 칼을 내렸다. 돌아온 사람이 문턱을 넘었다.`, 'act'); }
        else { fx.hurt(1, '옛 집 문 앞에서 졌다'); fx.harm(x.p1, '다침'); fx.say('문 안의 칼이 더 많았다. 우리는 물러났고, 돌아온 사람은 다시 남의 집 객이 되었다.', 'ng'); }
      } },
    { t: '두 사람을 문 앞에서 마주 앉힌다', hint: '풍모가 있고 문 안쪽이 너그러워야 한다',
      go: function* (x, fx) {
        if (fx.check('풍모', 60) && (soft(x.foe) || x.foe.nat === '강직')) { pairCut(x, x.p1, x.foe, '원'); fx.tie(x.p1, '은', '옛 집과 피 없이 이야기하게 했다'); fx.tie(x.foe, '은', '문 앞의 피를 막았다'); fx.fame(25); fx.say(`문턱에 돗자리를 깔았다. 둘은 해가 질 때까지 이야기했다. 칼은 끝내 뽑히지 않았고, ${x.J(x.short(x.p1), '은는')} 옛 집의 사당에 절을 올리고 돌아갔다.`, 'ok'); }
        else { fx.harm(x.p1, '다침'); fx.say('누구도 먼저 앉지 않았다. 내가 돗자리를 펴는 사이 칼이 먼저 나왔다.', 'ng'); }
      } },
    { t: '문 안쪽을 돕는다', hint: '돌아온 사람의 원한을 산다',
      go: function* (x, fx) { if (rpOwn(x, '문 안쪽을 돕는다')) return;
        fx.harm(x.p1, '다침'); fx.tie(x.foe, '은', '문 앞을 함께 지켰다'); fx.tie(x.p1, '원', '옛 집 문 앞에서 막아섰다');
        fx.say(`나는 문 안쪽 사람들 틈에 섰다. ${x.J(x.short(x.p1), '은는')} 칼을 맞고 물러나며 나를 오래 보았다. "그대도 저쪽이었군."`, 'act');
      } },
  ],
});

E.push({
  id: 'bond.later.allyRift', on: 'later',
  when: x => ok(x.p1) && ok(x.p2) && pairHas(x, x.p1, x.p2, '맹우'),
  ask: '식어 가는 맹약',
  text: x => `${x.J(x.nm(x.p1), '과와')} ${x.nm(x.p2)} 사이가 그 일 뒤로 내내 서먹했다. 오가던 사람이 끊기고, 두 집 사이 장터에서는 저쪽이 먼저 등을 돌렸다는 말이 양쪽에서 돌았다. 그 자리에 있었던 내게 다시 일이 닿았다.`,
  opts: [
    { t: '사과의 선물을 들고 간다', hint: '받는 쪽의 성정에 달렸다',
      go: function* (x, fx) {
        if (!hard(x.p2)) { pairCut(x, x.p1, x.p2, '원'); fx.wtie(x.p1, x.p2, '맹우', '선물이 오가며 맹약을 되살렸다'); fx.tie(x.p2, '은', '맹우 사이를 다시 잇는 선물을 들고 갔다'); fx.say(`${x.J(x.short(x.p2), '은는')} 선물 상자를 직접 열었다. "그 양반도 체면이 있었겠지." 그날 저녁 답례 사자가 길을 떠났다.`, 'ok'); }
        else { fx.say('선물은 문 앞에서 돌려보내졌다. "말로 한 모욕은 물건으로 못 씻는다." 문지기가 그 말을 그대로 전했다.', 'ng'); }
      } },
    { t: '틈을 키우는 쪽이 있다고 양쪽에 알린다', hint: '수읽기와 지략이 받쳐야 한다',
      go: function* (x, fx) {
        if (fx.check('수읽기', 55) || fx.check('지략', 60)) { pairCut(x, x.p1, x.p2, '원'); fx.fame(20); fx.tie(x.p1, '은', '맹우 사이의 이간을 밝혀 주었다'); fx.tie(x.p2, '은', '맹우 사이의 이간을 밝혀 주었다'); fx.say('장터의 말을 거슬러 올라가니 같은 얼굴의 장사치가 양쪽에 다른 말을 팔고 있었다. 두 수장은 그 장사치를 함께 내쫓고 오랜만에 한 상에 앉았다.', 'ok'); }
        else fx.say('말의 처음을 찾지 못했다. 양쪽 모두 내가 저쪽 편을 든다고 여겼다.', 'muted');
      } },
    { t: '내버려 둔다', hint: '맹약이 식는다',
      go: function* (x, fx) { if (rpOwn(x, '내버려 둔다')) return;
        pairCut(x, x.p1, x.p2, '맹우'); fx.lore(`${x.J(x.nm(x.p1), '과와')} ${x.nm(x.p2)} 사이의 맹약이 소리 없이 식었다.`, { place: x.P.place });
        fx.say('한 해가 가기 전에 두 집의 맹약 문서가 각자의 서고 깊이 들어갔다. 아무도 그것을 깼다고 말하지 않았지만, 다시 꺼낸 사람도 없었다.', 'muted');
      } },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
