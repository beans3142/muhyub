// 세계 사건(engine/worldevents.js) — 기준 사건. 다른 wev_*.js가 이 꼴을 따른다. 작성 규칙: docs/v3-world-events.md
(function (G) {
const E = G.WORLDEVENTS = G.WORLDEVENTS || [];
// 자리 낱말: [수장, 장로, 맏 후계, 둘째 후계]. 세력마다 장문인·가주·채주·교주…로 다르다
const HW = f => G.WORLDGEN.words(f || {});

// ---------- 갈등: 내 소속이 걸린 경계 다툼, 저쪽에 아는 얼굴이 있다 ----------
E.push({
  id: 'core.arc.border.knownFace', on: 'arc', k: ['경계'], st: [1, 2], side: 'mine', who: 'member', age: [16, 70],
  when: x => x.foe && (x.tieTo(x.foe.id, '은') || x.tieTo(x.foe.id, '빚') || x.tieTo(x.foe.id, '의형제')),
  ask: '맞은편의 얼굴',
  text: x => `${x.arcPlace} 일로 ${x.J(x.myF.n, '과와')} ${x.foeF.n} 사이가 험해졌다. 저쪽 앞줄에 선 사람이 ${x.J(x.nm(x.foe), '이었')}다. ${x.tieTo(x.foe.id, '빚') ? '내가 갚지 못한 은혜가 있는 사람이다.' : x.tieTo(x.foe.id, '의형제') ? '술잔에 피를 떨구어 형제를 맺은 사람이다.' : '내게 목숨 하나를 빚진 사람이다.'}`,
  opts: [
    { t: '밤에 몰래 찾아가 이야기한다', hint: '들키면 내 쪽에서 의심을 산다',
      go: function* (x, fx) {
        const ok = fx.check('풍모', 50) || fx.check('지략', 55);
        if (ok) { fx.nudge(-1); fx.tie(x.foe, '은', '다툼 중에 먼저 손을 내밀었다'); fx.say(`${x.J(x.short(x.foe), '은는')} 등불을 끄고 나를 들였다. "다툼은 다툼이고, 우리 둘까지 칼을 맞댈 까닭은 없지." 이튿날 저쪽의 기세가 눈에 띄게 누그러졌다.`, 'ok'); }
        else { fx.rep(x.myF.id, -8); fx.say(`돌아오는 길에 ${x.myF.n} 사람과 마주쳤다. 그는 아무것도 묻지 않았지만, 다음 날부터 ${HW(x.myF)[1]}들이 나를 보는 눈이 달라졌다.`, 'ng'); fx.later('core.later.suspected', 1, { me: x.me, foe: x.foe }); }
      } },
    { t: '앞줄에 서서 얼굴을 마주한다', hint: '정과 의리 사이에서 칼을 들게 된다',
      go: function* (x, fx) {
        fx.say(`눈이 마주쳤다. ${x.J(x.short(x.foe), '이가')} 먼저 시선을 피했다. 그래도 저쪽 앞줄은 물러서지 않았고, 나도 칼자루에서 손을 떼지 않았다.`, 'act');
        fx.nudge(1); fx.help(0.1);
      } },
    { t: '이번 일에서 빠지겠다고 청한다', hint: '',
      go: function* (x, fx) { fx.rep(x.myF.id, -3); fx.say(`${x.J(x.short(x.me), '은는')} 한참 나를 보다가 고개를 끄덕였다. "사사로운 정이 있으면 칼이 무뎌지지. 알겠다."`, 'muted'); } },
  ],
});
E.push({
  id: 'core.later.suspected', on: 'later', who: 'member',
  when: x => x.member && x.me && !x.me.dead,
  ask: '그 밤의 행방',
  text: x => `${x.J(x.short(x.me), '이가')} 나를 따로 불렀다. "지난번 그 밤에 어디를 다녀왔느냐." 탁자 위에 저쪽 문양이 찍힌 등불 덮개가 놓여 있었다.`,
  opts: [
    { t: '있었던 그대로 말한다', hint: '정직은 남지만 벌도 남는다',
      go: function* (x, fx) {
        if (x.me.nat === '강직' || x.me.nat === '인선') { fx.rep(x.myF.id, 4); fx.say(`그는 끝까지 들었다. "싸움을 줄이려 한 것이라면 나무랄 일은 아니다. 다만 다음엔 내게 먼저 말해라."`, 'ok'); }
        else { fx.rep(x.myF.id, -6); fx.merit(-15); fx.say(`"그래서 저쪽 편을 들었다는 말이냐." 그날로 맡던 일이 다른 사람에게 넘어갔다.`, 'ng'); }
      } },
    { t: '술 한잔 하러 나갔다고 둘러댄다', hint: '지략이 모자라면 들킨다',
      go: function* (x, fx) {
        if (fx.check('지략', 60)) fx.say(`그는 더 묻지 않았다. 등불 덮개는 그의 소매 안으로 들어갔다.`, 'muted');
        else { fx.rep(x.myF.id, -10); fx.tie(x.me, '원', '거짓말을 했다'); fx.say(`"그 객잔은 그날 문을 닫았다." 그의 목소리가 낮아졌다. 거짓말은 한 번이면 충분했다.`, 'ng'); }
      } },
  ],
});

// ---------- 갈등: 둘레의 수탈, 소속 없는 사람 ----------
E.push({
  id: 'core.arc.levy.shop', on: 'arc', k: ['수탈'], st: [0, 1, 2], side: 'near', who: 'free', age: [12, 80],
  when: x => x.near <= 40,
  ask: '장터의 몫',
  text: x => `${x.arcPlace} 장터에 ${x.A.n} 사람들이 돌기 시작했다. 내가 드나드는 가게 주인이 문 앞에서 그들에게 붙잡혔다. "이번 달 몫이 모자라는군." 주인의 손이 떨렸다.`,
  opts: [
    { t: '모자란 몫을 대신 내 준다', hint: '돈이 들지만 가게는 무사하다',
      if: x => (x.P.wealth || 0) >= 3,
      go: function* (x, fx) { fx.money(-3); fx.mem('levyPaid'); fx.say(`돈주머니를 내밀자 그들은 웃으며 받아 갔다. 주인은 그날부터 내 밥값을 받지 않았다. 다음 달에도 그들이 올 것은 둘 다 알았다.`, 'muted'); } },
    { t: '관아나 이 고을 주인 세력에 알린다', hint: '알린 사람이 누구인지 퍼질 수 있다',
      go: function* (x, fx) {
        if (x.B) { fx.help(0.1, x.B.id); fx.say(`${x.B.n} 쪽 사람이 내 말을 받아 적었다. "${x.age < 20 ? '알았다. 너는 당분간 그 장터에 가지 마라.' : '알겠소. 당분간 그 장터에는 가지 마시오.'}"`, 'act'); }
        else fx.say(`관아의 아전은 하품을 하며 들었다. 이름을 어떻게 쓰느냐고 묻더니 붓을 들다 말았다. 이튿날도 그들은 장터를 돌았다.`, 'muted');
        if (x.R() < 0.4) fx.later('core.later.informer', 1, { p: x.pa });
      } },
    { t: '못 본 척 지나간다', hint: '' , go: function* (x, fx) { fx.say(`등 뒤에서 그릇 깨지는 소리가 났다. 돌아보지 않았다. 며칠 뒤 그 가게에 들렀을 때 주인은 말없이 밥을 내왔다. 이가 빠진 그릇이었다.`, 'muted'); } },
  ],
});
E.push({
  id: 'core.later.informer', on: 'later',
  when: x => !!x.p && !x.p.dead,
  ask: '입이 가벼운 값',
  text: x => `골목 어귀에서 ${x.J(x.nm(x.p), '이가')} 보낸 사내 둘이 길을 막았다. "우리 일을 바깥에 흘린 게 너라던데."`,
  opts: [
    { t: '맞선다', hint: '맞서면 피를 본다',
      go: function* (x, fx) { const r = yield* fx.fight(fx.npc(`${x.fn(x.p.fid)}의 졸개`, [0, 1], x.p.fid), '골목'); if (!x.P.alive) return; if (fx.win(r)) { fx.fame(15); fx.say('둘 다 땅에 눕혔다. 그날 뒤로 그 골목에서는 아무도 나를 막지 않았다.', 'ok'); } else { fx.hurt(1, '골목에서 맞았다'); fx.say('주먹이 번갈아 날아왔다. "다음엔 혀를 뽑는다." 그 뒤로 며칠을 누워 지냈다.', 'ng'); } } },
    { t: '돈을 주고 넘어간다', hint: '', if: x => (x.P.wealth || 0) >= 2, go: function* (x, fx) { fx.money(-2); fx.say('은자를 받은 사내들이 침을 뱉고 돌아섰다.', 'muted'); } },
    { t: '달아난다', hint: '순발이 받쳐 줘야 한다', go: function* (x, fx) { if (fx.check('순발', 50)) fx.say('담을 넘어 시장 인파 속으로 섞였다. 골목 끝에서 돌아보니 두 사내는 더 쫓아오지 않았다. 그 뒤로 그 골목 어귀는 돌아서 다녔다.', 'ok'); else { fx.hurt(1, '달아나다 붙잡혀 맞았다'); fx.say('세 걸음도 못 가 뒷덜미를 잡혔다. 담벼락에 몇 번 머리를 찧이고서야 놓여났다.', 'ng'); } } },
  ],
});

// ---------- 나와 은원: 내게 원한을 품은 사람이 칼을 갈고 왔다 ----------
E.push({
  id: 'core.tie.grudge.duel', on: 'tie', k: ['원'], age: [16, 80], realm: [1],
  when: x => x.P.year - x.t.y >= 2 && x.p.body === '멀쩡' && Math.abs(x.p.realm - x.P.realm) <= 2,
  ask: '되찾으러 온 사람',
  text: x => `${x.ago(x.t.y)} ${x.t.why || '그 일'}. ${x.J(x.nm(x.p), '이가')} 그 일을 잊지 않고 있었다. 내가 묵는 객잔 앞에 그가 사람을 세워 두고 기다렸다. "나와라. 이번엔 다르다."`,
  opts: [
    { t: '나가서 받아 준다', hint: '목숨을 건 겨룸이 될 수 있다',
      go: function* (x, fx) {
        const r = yield* fx.fight(x.p, '되찾으러 온 칼', { rel: '원수', opts: { lethal: x.p.nat === '유아' || x.p.nat === '반골' } });
        if (!x.P.alive) return;
        if (fx.win(r) && (x.p.dead || (r.n && r.n.alive === false))) { fx.fame(30); fx.say(`${x.J(x.short(x.p), '은는')} 끝내 일어나지 못했다. 객잔 앞에 모였던 사람들이 하나둘 흩어졌다. 그가 데려온 사람들이 말없이 그를 수레에 실었다.`, 'act'); return; }
        if (fx.win(r)) { fx.fame(30); if (x.p.nat === '강직' || x.p.nat === '중용') { fx.tie(x.p, '은', '다시 겨룬 자리에서 그를 꺾되 욕보이지 않았다'); fx.say(`그는 땅에 꽂힌 칼을 뽑지 않았다. "졌다. 다시는 너를 찾지 않겠다."`, 'ok'); } else { fx.tie(x.p, '원', '다시 찾아온 그를 또 꺾었다'); fx.say(`그는 피 섞인 침을 뱉고 일어섰다. 눈빛이 더 깊어져 있었다.`, 'act'); fx.later('core.later.grudgeDeepens', 3, { p: x.p }); } }
        else { fx.say(`그가 칼을 거두었다. "이제 빚은 없다." 그는 뒤돌아보지 않고 떠났다.`, 'ng'); const t = x.t; t.n = 0; x.P.wgTies = x.P.wgTies.filter(y => y !== t); }
      } },
    { t: '사과하고 술을 낸다', hint: '성정이 너그러운 사람이면 통한다',
      go: function* (x, fx) {
        if ((x.p.nat === '인선' || x.p.nat === '중용') && fx.check('풍모', 50)) { x.P.wgTies = x.P.wgTies.filter(y => y !== x.t); fx.money(-1); fx.say(`첫 잔은 그가 엎었다. 둘째 잔은 그가 마셨다. 셋째 잔을 비우고 그는 처음으로 웃었다.`, 'ok'); }
        else { fx.say(`"술로 덮을 일이었으면 여기까지 오지 않았다." 그가 탁자를 걷어찼다.`, 'ng'); const r = yield* fx.fight(x.p, '되찾으러 온 칼', { rel: '원수' }); if (!x.P.alive) return;
          if (fx.win(r)) { fx.fame(15); fx.say('엎어진 탁자 사이에서 그가 일어서지 못했다. 그는 끝내 아무 말도 하지 않고 사람들에게 업혀 나갔다.', 'act'); }
          else fx.say('술상 대신 내가 바닥에 엎어졌다. "술은 네가 마셔라." 그가 빈 잔을 내 앞에 내려놓고 나갔다.', 'ng'); }
      } },
    { t: '뒷문으로 빠져나간다', hint: '체면이 상한다', go: function* (x, fx) { fx.infamy(10); fx.later('core.later.grudgeDeepens', 2, { p: x.p }); fx.say(`뒷문으로 나와 밤길을 걸었다. 그가 사람들 앞에서 내 이름을 비웃었다는 말이 며칠 뒤 들려왔다.`, 'muted'); } },
  ],
});
E.push({
  id: 'core.later.grudgeDeepens', on: 'later', age: [16, 90],
  when: x => !!x.p && !x.p.dead && !!x.tieTo(x.p.id, '원'),
  ask: '번진 원한',
  text: x => `${x.J(x.nm(x.p), '이가')} 이제 나를 직접 찾아오지 않는다. 내가 아는 사람들 사이에 내가 뒤에서 칼을 쓰는 자라는 말이 돌기 시작했다. 말의 처음을 따라가면 늘 그쪽 사람이 있었다.`,
  opts: [
    { t: '말을 퍼뜨린 자를 찾아 따진다', hint: '지략과 수읽기가 필요하다',
      go: function* (x, fx) { if (fx.check('수읽기', 55) || fx.check('지략', 60)) { fx.fame(10); fx.say(`말을 옮긴 장사치를 찾아냈다. 그는 은자 몇 냥을 받고 한 말이라 털어놓았다. 그 말을 그대로 저잣거리에 되돌려 놓자 소문이 방향을 바꾸었다.`, 'ok'); } else { fx.infamy(10); fx.say('말을 옮긴 자를 찾지 못한 채 이 사람 저 사람을 붙잡고 따졌다. "찔리는 게 있으니 저러지." 따질수록 소문이 커졌다.', 'ng'); } } },
    { t: '내버려 둔다', hint: '', go: function* (x, fx) { fx.infamy(5); fx.say('소문은 한 철을 돌다 사그라들었다. 그래도 몇몇 사람은 그 뒤로 나와 술자리를 피했다.', 'muted'); } },
  ],
});

// ---------- 세계 사람끼리: 다투는 두 집의 젊은이가 몰래 정을 나눈다 ----------
E.push({
  id: 'core.wtie.love.letter', on: 'wtie', k: ['연모'], age: [14, 60],
  when: x => x.t.hidden,
  ask: '맡겨진 서찰',
  text: x => `${x.J(x.nm(x.p1), '이가')} 나를 사람 없는 곳으로 불러 봉한 서찰 하나를 내밀었다. 겉봉에는 아무 이름도 없었다. "${x.F2.n} 쪽에 전해 줄 수 있겠소? 누구에게 가는지는 묻지 마시오." 두 집이 ${x.arc && x.arc.whyT ? x.arc.whyT : '땅'} 일로 칼을 겨누는 중이었다.`,
  opts: [
    { t: '말없이 전해 준다', hint: '두 사람에게 은혜가 되지만 들키면 화가 된다',
      go: function* (x, fx) {
        fx.tie(x.p1, '은', '서찰을 전해 주었다');
        if (fx.check('순발', 45) || fx.check('지략', 50)) { fx.tie(x.p2, '은', '서찰을 전해 주었다'); fx.mem('loveCourier'); fx.say(`${x.F2.n}의 문 앞에서 서찰을 받은 사람은 ${x.J(x.short(x.p2), '이었')}다. 그의 얼굴이 순식간에 붉어졌다. 그제야 무슨 서찰인지 알았다.`, 'ok'); fx.later('core.later.loveChoice', 2, { p1: x.p1, p2: x.p2, arc: x.arc && x.arc.id }); }
        else { fx.harm(x.p1, '다침'); fx.say(`${x.F2.n}의 문 앞에서 순찰에게 붙잡혔다. 서찰은 빼앗겼고 나는 매질을 당한 뒤 풀려났다. 며칠 뒤 ${x.J(x.nm(x.p1), '이가')} 집안에서 크게 맞았다는 말이 들렸다.`, 'ng'); fx.hurt(1, '서찰을 나르다 맞았다'); }
      } },
    { t: '서찰을 열어 본다', hint: '안다는 것은 쓸모도 위험도 된다',
      go: function* (x, fx) { fx.mem('loveKnown'); fx.say(`봉인을 녹여 열었다. 짧은 시구 한 줄 끝에 ${x.bare(x.p2)}의 이름이 다정하게 적혀 있었다. 다시 봉한 뒤 맡을 수 없다며 돌려주었다. ${x.J(x.short(x.p1), '은는')} 내 손끝의 밀랍 냄새를 맡았는지 말없이 서찰을 받아 갔다.`, 'muted'); fx.tie(x.p1, '원', '서찰을 열어 보았다'); } },
    { t: '어른들에게 알린다', hint: '두 집의 다툼에 불이 붙을 수 있다',
      go: function* (x, fx) { x.t.hidden = false; if (x.arc) fx.nudge(1, x.arc); fx.harm(x.p1, '다침'); fx.tie(x.p1, '원', '서찰 일을 어른들에게 알렸다'); fx.rep(x.p1.fid, 6); fx.say(`서찰을 받아 든 ${x.F1.n} 어른들의 얼굴이 하얗게 질렸다. 그날 밤 ${x.J(x.short(x.p1), '은는')} 사당에 갇혔고, 두 집 사이의 다툼은 더 사나워졌다.`, 'act'); } },
  ],
});
E.push({
  id: 'core.later.loveChoice', on: 'later',
  when: x => !!x.p1 && !!x.p2 && !x.p1.dead && !x.p2.dead,
  ask: '한밤의 보따리',
  text: x => `한밤에 ${x.J(x.short(x.p1), '이가')} 문을 두드렸다. 등에 보따리를 지고 있었다. "${x.J(x.bare(x.p2), '과와')} 오늘 밤 떠나오. 나루까지만 길을 열어 주시오. 서찰을 날라 준 당신밖에 믿을 사람이 없소."`,
  opts: [
    { t: '나루까지 길을 연다', hint: '두 집이 쫓아온다',
      go: function* (x, fx) {
        const r = yield* fx.fight(fx.npc(`${x.fn(x.p2.fid)}의 추격대`, [0, 2], x.p2.fid), '나루로 가는 밤길');
        if (!x.P.alive) return;
        if (fx.win(r)) { x.p1.gone = x.year; x.p2.gone = x.year; fx.tie(x.p1, '은', '나루까지 길을 열어 주었다'); fx.lore(`${x.J(x.nm(x.p1), '과와')} ${x.J(x.nm(x.p2), '이가')} 한밤에 함께 사라졌다. 두 집은 서로를 탓했다.`, { place: x.P.place }); if (x.a) fx.nudge(1, x.a); fx.say(`배가 물안개 속으로 들어갔다. 두 사람은 끝까지 손을 흔들었다.`, 'ok'); }
        else { fx.say(`추격대가 먼저 나루에 닿았다. 둘은 각자의 집으로 끌려갔다.`, 'ng'); fx.tie(x.p1, '은', '추격대를 함께 막아 주었다'); fx.tie(x.p2, '은', '추격대를 함께 막아 주었다'); }
      } },
    { t: '집안끼리 혼인으로 풀자고 설득한다', hint: '풍모와 명성이 있어야 어른들이 듣는다',
      go: function* (x, fx) {
        if (fx.check('풍모', 60) && (x.P.fame || 0) > 200) { if (x.a && !x.a.done) fx.calm(x.a); fx.wtie(x.p1, x.p2, '혼인', '야반도주 대신 혼례'); fx.fame(40); fx.say(`두 집 어른이 한자리에 앉았다. 오래 묵은 다툼이 혼례 잔칫상 앞에서 끝났다. 신랑 신부는 상석 옆자리를 내게 비워 두었다.`, 'ok'); }
        else fx.say(`어른들은 내 말을 끝까지 듣지 않았다. "남의 집안일에 끼지 마라." 그날 밤 두 사람은 끝내 떠나지 못했다.`, 'ng');
      } },
    { t: '문을 닫는다', hint: '', go: function* (x, fx) { fx.tie(x.p1, '원', '마지막 밤에 문을 닫았다'); fx.say(`빗장을 걸었다. 문 너머의 발소리가 오래 머물다 멀어졌다. 날이 밝고 나서야 문을 열었다. 문턱에 물 묻은 발자국 두 켤레가 말라 가고 있었다.`, 'muted'); } },
  ],
});

// ---------- 내 소속 안: 영약 값이 필요한 늙은 장로 ----------
E.push({
  id: 'core.person.elixir.errand', on: 'person', k: ['마지막 벽'], who: 'member', age: [16, 60],
  when: x => x.p.seat === '장로' && x.p.body === '멀쩡',
  ask: '장로의 심부름',
  text: x => `${x.J(x.short(x.p), '이가')} 나를 정실로 불렀다. 여러 해째 같은 자리에 막혀 있는 사람이었다. 그는 문을 닫고 봉투 하나를 내밀었다. "산 아래 약방에 가서 이걸 주고 물건을 받아 오너라. ${HW(x.myF)[0]}께는 말하지 마라."`,
  opts: [
    { t: '말없이 다녀온다', hint: '장로에게 은혜가 된다',
      go: function* (x, fx) { fx.tie(x.p, '은', '몰래 영약 심부름을 해 주었다'); fx.say(`약방 주인이 봉투를 뜯어 은자를 세었다. 은자마다 ${x.myF.n} 창고의 낙인이 찍혀 있는 것이 그제야 눈에 들어왔다. 주인은 말없이 작은 옥병을 건넸다.`, 'muted'); fx.later('core.later.elixirOutcome', 1, { p: x.p, ok: x.R() < 0.55 }); } },
    { t: x => `봉투 속을 보고 ${HW(x.myF)[0]}에게 알린다`, hint: '규율은 지키지만 심부름을 맡긴 사람의 원한을 산다',
      go: function* (x, fx) { fx.merit(20); fx.rep(x.myF.id, 5); fx.tie(x.p, '원', '그의 영약 심부름을 윗선에 알렸다'); fx.say(`봉투에는 ${x.myF.n} 창고의 낙인이 찍힌 은자가 들어 있었다. ${x.J(HW(x.myF)[0], '은는')} 말없이 봉투를 받아 들었다. 그날 밤 ${x.short(x.p)}의 정실에서 오래 불이 꺼지지 않았다.`, 'act'); } },
    { t: '몸이 좋지 않다며 사양한다', hint: '', go: function* (x, fx) { fx.say(`${x.J(x.short(x.p), '은는')} 봉투를 거두며 웃었다. "${x.age < 30 ? '그래, 너는 아직 어리지.' : '몸부터 챙기게. 이 일은 잊고.'}" 며칠 뒤 다른 사람이 그 심부름을 갔다.`, 'muted'); } },
  ],
});
E.push({
  id: 'core.later.elixirOutcome', on: 'later', who: 'member',
  when: x => !!x.p && !x.p.dead,
  ask: '옥병의 끝',
  text: x => x.d.ok ? `${x.J(x.short(x.p), '이가')} 폐관에서 나왔다. 눈빛이 달랐다. 그는 지나가며 내 어깨를 한 번 짚었다. 아무 말도 하지 않았지만 무엇을 고마워하는지는 둘 다 알았다.` : `${x.J(x.short(x.p), '이가')} 폐관 중에 피를 토했다. 영약이 맞지 않았다고 했다. ${x.J(HW(x.myF)[0], '이가')} 약방을 뒤졌고, 약방 주인은 심부름 온 사람의 얼굴을 기억하고 있었다.`,
  opts: [
    { t: '장로의 처소를 찾아간다', hint: '',
      go: function* (x, fx) { if (x.d.ok) { if (!x.p.fixed) x.p.realm = Math.min(x.p.realm + 1, 7); fx.tie(x.p, '은', '벽을 넘는 길을 대 주었다'); fx.say(`그는 손수 차를 따랐다. "언젠가 네가 막힐 때, 내가 아는 것을 다 일러 주마." 그 약속은 말뿐이 아닐 것이다.`, 'ok'); } else { fx.harm(x.p, '다침'); fx.rep(x.myF.id, -6); fx.say(`처소 앞을 지키는 사람이 나를 막았다. "${HW(x.myF)[0]}께서 너를 찾으신다." 그날 나는 해가 질 때까지 대청 바닥에 꿇어앉아 있었다.`, 'ng'); } } },
    { t: '모른 척한다', hint: '', go: function* (x, fx) {
        if (x.d.ok) fx.say(`장로도 나도 그 일을 입에 올리지 않았다. 다만 그해 겨울 내 방 앞에 이름 없는 약첩 하나가 놓여 있었다.`, 'muted');
        else { fx.rep(x.myF.id, -4); fx.say(`${x.J(HW(x.myF)[0], '이가')} 나를 불러 물었다. 아무것도 모른다고 했다. 더 묻지는 않았지만, 그 뒤로 내게 맡기는 일이 눈에 띄게 줄었다.`, 'ng'); }
      } },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
