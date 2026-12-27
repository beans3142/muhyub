// 세계 사건 — 배치물(영물·영초·병기·기연) 둘레의 사람들. 소문을 쫓는 일 자체는 생의 소문 이야기(src/engine/life.js)가 맡고,
//  여기서는 그 물건을 두고 얽히는 사람(다투는 무리, 길잡이, 거둔 사람, 잃은 쪽, 장물, 마을)을 다룬다. 작성 규칙: docs/design/world/v3-world-events.md
(function (G) {
const E = G.WORLDEVENTS = G.WORLDEVENTS || [];

const WG = () => G.WORLDGEN;
const wp = (x, id) => (id ? WG().person(x.w, id) : null);
const alive = p => !!p && !p.dead && !p.gone;
// 소문이 난 지, 거두어 간 지 몇 해 안인가
const fresh = (x, n) => x.year - (x.state === 'taken' ? (x.s.ty ?? -99) : (x.s.ry ?? -99)) <= n;
// 이 물건을 쫓는 무리(i번째): 사람, 세력, 바라는 사정
const seek = (x, i = 0) => {
  const L = (x.s.seek || []).filter(k => alive(wp(x, k.pid)) && x.w.F[k.fid] && x.w.F[k.fid].alive);
  const k = L[i]; return k ? { p: wp(x, k.pid), f: x.w.F[k.fid], want: k.want } : null;
};
const isMine = (x, f) => !!(x.myF && f && f.id === x.myF.id);
const held = x => !!(x.member && x.myF && x.holderF && x.holderF.id === x.myF.id);
// 이 물건을 두고 밀려난 사람(쟁탈 기록의 둘째 사람)과 그 기록
const lost = x => {
  const e = (x.w.wg.lore || []).filter(e => e.site === x.s.id && e.k === '쟁탈' && e.ppl && e.ppl.length > 1).pop();
  const p = e ? wp(x, e.ppl[1]) : null;
  return p ? { p, f: x.w.F[p.fid], dark: !!e.tr, e } : null;
};
const dist = (a, b) => { const p = G.PLACES2[a], q = G.PLACES2[b]; return p && q ? Math.hypot(p.x - q.x, p.y - q.y) : 999; };
// 내 둘레에서 소문이 난 배치물(사정이 맞는 것)
const nearRumor = (x, want) => (x.w.wg.sites || []).find(s => s.state === 'rumor' && dist(s.place, x.P.place) <= 70 &&
  (!want || ((WG().KINDS.find(k => k.k === s.k) || { for: [] }).for.includes(want))));
const rich = (x, n) => (x.P.wealth || 0) >= n;
const job = (x, ...ks) => !!(x.P.origin && ks.includes(x.P.origin.career));
const soft = p => p && (p.nat === '인선' || p.nat === '강직');
const hard = p => p && (p.nat === '유아' || p.nat === '반골');
// 내 사문 안에서 다쳤거나 독에 상해 누운 사람(그 물건을 쓴 사람 말고)
const sickOf = x => WG().people(x.w, x.myF.id).find(q => q !== x.byP && !q.dead && (q.body === '다침' || q.body === '중독')) || null;
// 몰이꾼을 끌어갈 만한 무리(마교·사파), 짐승에게 일을 덮어씌울 만한 사람(사납거나 비뚤어진 성정)
const darkSeek = x => { for (let i = 0; i < 3; i++) { const k = seek(x, i); if (k && (k.f.t === '마' || k.f.t === '사')) return k; } return null; };
const hardSeek = x => { for (let i = 0; i < 3; i++) { const k = seek(x, i); if (k && hard(k.p)) return k; } return null; };
// 곳간에서 빼낸 부스러기: 그 물건이 무엇인가에 따라(삼은 뿌리, 공청석유는 방울, 주과는 열매)
const part = k => /백호|여우/.test(k) ? `${k}의 내단 부스러기` : k === '흰 사슴' ? '흰 사슴의 녹혈을 말린 가루' : k === '외뿔 산양' ? '외뿔 산양의 뿔 부스러기'
  : k === '공청석유' ? '공청석유 몇 방울' : k === '주과' ? '주과 한 조각' : `${k}의 잔뿌리`;
// 앓는 사람에게 필요한 한 줌(이름+단위)과 그것을 부르는 말
const bit = k => k === '공청석유' ? { one: '공청석유 한 방울', n: '공청석유', in: '작은 병에 담은' } : k === '주과' ? { one: '주과 한 조각', n: '주과 조각', in: '종이에 싼' } : { one: `${k}의 잔뿌리 한 가닥`, n: '잔뿌리', in: '종이에 싼' };
// 장터의 가짜: 뿌리·옥병·열매
const ware = k => k === '공청석유' ? { take: '받은', thing: '손톱만 한 옥병', wrap: '옥병', fake: '마개를 열어 냄새를 맡아 보니 꿀물에 백반을 푼 것이었다', open: '열어', empty: '맹물이었다' }
  : k === '주과' ? { take: '딴', thing: '말린 붉은 열매', wrap: '열매', fake: '껍질을 벗겨 보니 대추를 붉게 물들인 것이었다', open: '갈라', empty: '속이 썩어 있었다' }
  : { take: '캔', thing: '손가락만 한 뿌리', wrap: '뿌리', fake: '잔털을 쓸어 보니 도라지를 꿀물에 재운 것이었다', open: '쪼개', empty: '속이 비어 있었다' };
// 거두어 간 것: 짐승은 내단·녹혈·뿔, 무덤은 유품
const got = k => /백호|여우/.test(k) ? `${k}의 내단` : k === '흰 사슴' ? '흰 사슴의 녹혈' : k === '외뿔 산양' ? '외뿔 산양의 뿔'
  : k === '옛 고수의 무덤' ? '옛 고수의 유품' : k === '바위에 꽂힌 옛 칼' ? '바위에 꽂혀 있던 옛 칼' : k;
// 내 소속을 부르는 말(세가는 가주·원로, 마교는 교주, 그 밖은 그 세력의 수장 칭호)
const headT = f => (G.LIFE && G.LIFE.ED && G.LIFE.ED.headTitle) ? G.LIFE.ED.headTitle(f) : (f && f.lad === 'clan' ? '가주' : '장문인');
const elderT = f => (f && f.lad === 'clan' ? '원로' : '장로');
// 이 배치물이 내 둘레인가(내 소속이 거둔 것은 멀리 있어도 문맥에 들어온다)
const near = x => dist(x.s.place, x.P.place) <= 70;
const watery = x => ((G.PLACES2 && G.PLACES2[x.s.place]) || {}).t === '물';

// ---------- 소문: 길잡이로 불려 간다 ----------
E.push({
  id: 'site.guide.hire', on: 'site', k: ['영물', '영초', '기연'], who: 'free', age: [14, 70],
  when: x => x.state === 'rumor' && !!seek(x),
  ask: '길잡이 품삯',
  text: x => { const s = seek(x); return `${x.sitePlace}에 ${x.J(x.s.k, '이가')} 있다는 말이 돈 뒤로 ${s.f.n}의 사람들이 고을에 들었다. 앞장선 ${x.J(x.short(s.p), '이가')} 그 일대 길을 아는 사람을 찾자 객잔 주인이 내 이름을 댔다. "길만 대 주면 품삯은 넉넉히 치르겠소."`; },
  opts: [
    { t: '앞장서 길을 잡는다', hint: '품삯은 받지만 그들이 산에서 무엇을 할지는 모른다',
      go: function* (x, fx) {
        const s = seek(x);
        if (!(fx.check('체력', 45) || fx.check('순발', 50))) { fx.money(1); fx.hurt(1, '길잡이를 서다 비탈에서 굴렀다'); fx.say(`이끼 낀 바위에서 발이 미끄러졌다. 일행은 나를 골짜기 어귀에 앉혀 두고 저희끼리 올라갔다. 품삯은 반도 받지 못했다.`, 'ng'); return; }
        fx.tie(s.p, '은', '산길을 대 주었다');
        if (hard(s.p)) { fx.money(1); fx.later('site.later.guideSilence', 2, { p: s.p, how: 'guide' }); fx.say(`마지막 고개에서 ${x.J(x.short(s.p), '이가')} 은자 한 닢을 던졌다. "약조한 것보다 적다고? 여기서 본 것을 잊는 값까지 쳤다." 내려오는 내내 등 뒤가 서늘했다.`, 'act'); }
        else { fx.money(3); fx.say(`사흘 동안 그들의 짐을 지고 능선을 탔다. 헤어질 때 ${x.J(x.short(s.p), '은는')} 약조한 품삯에 한 줌을 더 얹었다. "길이 정직했소."`, 'ok'); }
      } },
    { t: '짐짓 엉뚱한 골짜기로 데려간다', hint: '마을 산을 지키지만 들키면 끝이 사납다',
      go: function* (x, fx) {
        const s = seek(x);
        if (fx.check('지략', 55)) { fx.fame(10); fx.say(`안개 낀 골짜기를 사흘이나 돌았다. ${x.J(x.short(s.p), '은는')} 욕을 퍼붓고 철이 바뀌기 전에 돌아갔다. 마을 노인들이 말없이 내 잔에 술을 채웠다.`, 'ok'); return; }
        if (hard(s.p)) {
          fx.say(`같은 바위를 두 번 지나자 ${x.J(x.short(s.p), '이가')} 걸음을 멈추었다. "날 데리고 노는구나." 그의 수하가 칼을 뽑았다.`, 'ng');
          const r = yield* fx.fight(fx.npc(`${s.f.n}의 무사`, [0, 2], s.f.id), '속인 길잡이'); if (!x.P.alive) return;
          if (fx.win(r)) { fx.tie(s.p, '원', '길을 속이고 수하를 베었다'); fx.say('수하를 쓰러뜨리고 숲으로 뛰어들었다. 그 뒤로 그 무리가 내 이름을 묻고 다녔다.', 'act'); }
          else { fx.hurt(2, '길을 속였다가 붙잡혀 맞았다'); fx.tie(s.p, '원', '길을 속였다'); fx.say('갈비뼈가 부러진 채 산 아래에 버려졌다.', 'ng'); }
        } else { fx.tie(s.p, '원', '길을 속였다'); fx.say(`${x.J(x.short(s.p), '은는')} 품삯 대신 내 등을 떠밀었다. "다시는 내 눈에 띄지 마라."`, 'ng'); }
      } },
    { t: '바쁘다며 손을 젓는다', hint: '',
      go: function* (x, fx) { const s = seek(x); fx.say(`이튿날 이웃집 사냥꾼이 대신 길잡이로 따라나섰다. 그 집 마당에 새 쌀가마가 들어오는 것을 보고 조금 아까웠다. ${x.J(x.short(s.p), '은는')} 나를 다시 찾지 않았다.`, 'muted'); } },
  ],
});
E.push({
  id: 'site.later.guideSilence', on: 'later',
  when: x => alive(x.p),
  ask: '입을 막으러 온 사람',
  text: x => `해 질 녘 ${x.J(x.nm(x.p), '이가')} 보낸 사내 둘이 울타리 앞에 섰다. "${x.d.how === 'guide' ? '산길을 대 준 게 너지. 그 골짜기 이야기를' : '노인을 꼬드겨 길을 대게 한 게 너지. 그 벼랑 이야기를'} 누구에게 했느냐." 하나가 대답을 듣기도 전에 칼자루에 손을 얹었다.`,
  opts: [
    { t: '아무에게도 말하지 않았다고 맹세한다', hint: '믿을 만해 보여야 한다',
      go: function* (x, fx) {
        if (fx.check('성품', 50) || fx.check('풍모', 55)) { fx.say('사내들은 한참 내 얼굴을 보더니 침을 뱉고 돌아섰다. "그 말 무덤까지 가져가라."', 'ok'); }
        else { fx.hurt(1, '입단속을 당했다'); fx.say('"말로는 누구나 맹세하지." 주먹이 먼저 날아왔다. 그들은 내 손가락 하나를 꺾어 놓고 갔다.', 'ng'); }
      } },
    { t: '먼저 손을 쓴다', hint: '이겨도 그 집과는 끝이다',
      go: function* (x, fx) {
        const r = yield* fx.fight(fx.npc(`${x.fn(x.p.fid)}의 수하`, [0, 1], x.p.fid), '울타리 앞'); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(15); fx.tie(x.p, '원', '그가 보낸 수하를 꺾었다'); fx.say('둘을 울타리 밖으로 내던졌다. 이웃들이 문틈으로 그것을 보았다.', 'ok'); }
        else { fx.hurt(2, '입막음하러 온 자들에게 당했다'); fx.say('땅바닥에 엎어진 내 귀에 그들이 속삭였다. "다음은 없다."', 'ng'); }
      } },
    { t: '마을 사람들을 소리쳐 부른다', hint: '',
      go: function* (x, fx) { fx.tie(x.p, '원', '그가 보낸 수하를 마을 사람들 앞에서 망신 주었다'); fx.say('횃불이 하나둘 모여들자 사내들은 뒷걸음질 쳤다. 다만 떠나며 내 집 쪽을 오래 돌아보았다.', 'act'); } },
  ],
});

// ---------- 소문: 마을을 지키는 짐승 ----------
E.push({
  id: 'site.beast.village', on: 'site', k: ['영물'], who: 'free', age: [14, 80],
  when: x => x.state === 'rumor' && !!seek(x),
  ask: '산신령의 심부름꾼',
  text: x => { const s = seek(x); return `${x.sitePlace} 사람들은 ${x.J(x.s.k, '을를')} 산신령의 심부름꾼이라 여겼다. 그 짐승이 나타난 뒤로 늑대가 마을에 내려오지 않았다는 것이다. 촌장이 내 손을 잡았다. "${s.f.n}의 무사들이 그 짐승을 잡으러 온다 하오. 그 발길을 좀 돌려 줄 수 없겠소?"`; },
  opts: [
    { t: '산길 어귀에서 그들을 만나 사정을 말한다', hint: '상대의 성정과 내 말솜씨에 달렸다',
      go: function* (x, fx) {
        const s = seek(x);
        if (soft(s.p) && fx.check('풍모', 45)) { fx.fame(15); fx.tie(s.p, '빚', '그가 마을 청을 들어 발길을 돌려 주었다'); fx.say(`${x.J(x.short(s.p), '은는')} 마을 사당 쪽을 한참 바라보았다. "사람이 기대 사는 짐승을 칼로 거둘 수는 없지." 일행은 그날로 발길을 돌렸다.`, 'ok'); }
        else if (s.p.nat === '중용' && fx.check('풍모', 55)) { fx.fame(5); fx.say(`그는 셈이 빠른 사람이었다. "이 고을 인심을 잃으면 다음 일이 어렵지." 그는 한 철만 물러나겠다고 했다. 그다음은 장담하지 않았다.`, 'act'); }
        else if (hard(s.p)) { fx.hurt(1, '짐승을 지키려다 밀려 넘어졌다'); fx.say(`"짐승이 마을을 지켜? 그럼 그 짐승 없이 살아 봐라." 그가 내 어깨를 밀치고 지나갔다. 넘어진 자리에서 일어나는 데 한참 걸렸다.`, 'ng'); }
        else fx.say(`그는 끝까지 들어 주었지만 고개를 저었다. "우리 쪽에도 사정이 있소." 일행은 예정대로 짐승을 쫓아 나섰다.`, 'muted');
      } },
    { t: '짐승이 다니는 길목을 미리 흐려 놓는다', hint: '솜씨가 있어야 들키지 않는다',
      go: function* (x, fx) {
        const s = seek(x);
        if (fx.check('정교', 55) || fx.check('지략', 55) || job(x, 'hunter', 'herb')) { fx.fame(10); fx.money(1); fx.say('발자국 위에 낙엽을 덮고 바위마다 묻은 털을 걷어 냈다. 열흘 뒤 그들은 빈손으로 돌아갔다. 촌장이 쌀 한 말을 들고 찾아왔다.', 'ok'); }
        else { fx.hurt(1, '길목을 흐리다 붙잡혔다'); fx.tie(s.p, '원', '사냥길을 흐려 놓았다'); fx.say(`낙엽을 덮던 손목을 누군가 낚아챘다. ${x.fn(s.f.id)}의 사람이었다. 그들은 나를 나무에 묶어 두고 하룻밤을 보냈다.`, 'ng'); }
      } },
    { t: '짐승이 내려오는 샘을 그들에게 알려 준다', hint: '돈은 되지만 마을 인심을 잃는다',
      go: function* (x, fx) { const s = seek(x); fx.money(3); fx.infamy(10); fx.tie(s.p, '은', '짐승 자리를 일러 주었다'); fx.say(`${x.J(x.short(s.p), '은는')} 은자를 세어 내 손에 올려 주었다. 그날 밤부터 촌장은 나와 눈을 마주치지 않았다. 사당 앞에 놓던 떡도 그해에는 끊겼다.`, 'act'); } },
  ],
});

// ---------- 거두어 간 뒤: 어미 잃은 새끼 ----------
E.push({
  id: 'site.beast.cub', on: 'site', k: ['영물'], age: [12, 80],
  when: x => x.state === 'taken' && fresh(x, 2) && x.s.holder !== 'player' && near(x),
  ask: '어미 잃은 새끼',
  text: x => `${x.sitePlace}의 ${x.J(x.s.k, '이가')} 사람 손에 쓰러진 뒤 기슭에 새끼 한 마리가 내려오기 시작했다. 어미 냄새를 찾는지 밤마다 외양간을 맴돌았고 ${/사슴|산양/.test(x.s.k) ? '콩밭 하나가 이미 쑥대밭이 되었다' : '닭장 하나가 이미 쑥대밭이 되었다'}. 마을 장정들이 몽둥이를 들고 모였다.`,
  opts: [
    { t: '새끼를 깊은 산으로 데려가 놓아준다', hint: '짐승은 짐승이다. 물릴 수 있다',
      go: function* (x, fx) {
        fx.mem('cubFreed'); fx.later('site.later.cubGrown', 4, { pl: x.sitePlace, k: x.s.k });
        if (x.realm >= 2 || fx.check('성품', 50) || fx.check('체력', 55)) { fx.fame(10); fx.say('고깃점으로 꾀어 자루에 담았다. 사흘 걸어 사람 냄새가 끊긴 골짜기에 풀어 주자 새끼는 한 번 뒤돌아보고 덤불로 사라졌다.', 'ok'); }
        else { fx.hurt(1, '새끼에게 다쳤다'); fx.say('자루를 씌우다 새끼가 날뛰는 바람에 팔뚝이 찢겼다. 피를 흘리며 골짜기까지 갔다. 풀어 준 새끼는 뒤도 돌아보지 않고 덤불로 뛰어들었다.', 'act'); }
      } },
    { t: '새끼를 잡아 약재상에 넘긴다', hint: '돈이 된다',
      go: function* (x, fx) {
        if (fx.check('정교', 45) || fx.check('순발', 50)) { fx.money(2); fx.infamy(5); fx.say('약재상은 새끼를 보자 눈을 빛냈다. 뼈와 피와 가죽에 값을 따로 매기는 그의 손이 빨랐다. 마을 아이 하나가 내 등 뒤에서 울었다.', 'act'); }
        else { fx.hurt(1, '새끼를 잡으려다 덫에 발이 걸렸다'); fx.say('덫을 놓은 자리에 새끼 대신 내 발이 걸렸다. 새끼는 그 뒤로 마을에 오지 않았다.', 'ng'); }
      } },
    { t: '장정들에게 맡겨 둔다', hint: '',
      go: function* (x, fx) { fx.say('몽둥이 소리가 밤늦게까지 들렸다. 이튿날 아침 장정 하나가 팔을 싸매고 지나갔고, 새끼는 보이지 않았다.', 'muted'); } },
  ],
});
E.push({
  id: 'site.later.cubGrown', on: 'later', age: [14, 90],
  when: x => x.has('cubFreed'),
  ask: '다 자란 새끼',
  text: x => `${x.d.pl || '그 산'}에서 내려온 사냥꾼이 이상한 이야기를 했다. 몇 해 전 누가 놓아준 새끼가 다 자라 고개를 지키는데, 그 뒤로 늑대가 얼씬도 않는다는 것이다. 그런데 그 짐승을 노리는 사냥패가 또 들었다고 했다.`,
  opts: [
    { t: '고개로 가서 사냥패를 막는다', hint: '피를 볼 수 있다',
      go: function* (x, fx) {
        const r = yield* fx.fight(fx.npc('짐승을 쫓는 사냥패', [0, 1]), '고갯마루'); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(20); fx.say('사냥패가 덫과 활을 버리고 달아났다. 능선 위에서 낯익은 눈빛 하나가 오래 나를 내려다보았다.', 'ok'); }
        else { fx.hurt(1, '사냥패에게 밀렸다'); fx.say('화살이 어깨를 스쳤다. 물러나는 내 등 뒤로 짐승의 울음이 길게 울렸다.', 'ng'); }
      } },
    { t: '사냥패에게 짐승이 사람을 해치지 않는다고 일러 준다', hint: '말이 통할지는 모른다',
      go: function* (x, fx) {
        if (fx.check('풍모', 50) || (x.P.fame || 0) > 200) { fx.fame(10); fx.say('"그 새끼를 놓아준 사람이 바로 나요." 우두머리는 나를 한참 훑어보더니 덫을 거두었다. "은인이 버티고 선 짐승을 잡아 봐야 뒷말만 나지. 이 산은 건너뛰겠소."', 'ok'); }
        else fx.say('"짐승이 착한지 나쁜지는 값이 정하지." 그들은 웃으며 산에 올랐다.', 'muted');
      } },
    { t: '산의 일은 산에 맡긴다', hint: '', go: function* (x, fx) { fx.say('그해 겨울, 사냥패 하나가 고개에서 길을 잃고 내려오지 못했다는 말이 들렸다. 짐승이 어떻게 되었는지는 아무도 몰랐다.', 'muted'); } },
  ],
});

// ---------- 소문·거두어 간 뒤: 장터의 가짜 영초 ----------
E.push({
  id: 'site.herb.fake', on: 'site', k: ['영초'], age: [14, 80], plain: true,
  when: x => fresh(x, 3),
  ask: '장터의 뿌리',
  text: x => { const b = bit(x.s.k); return `장터 끝에 아이 하나가 ${b.in} ${x.J(b.n, '을를')} 앞에 놓고 앉아 있었다. 쌀 한 말이면 된다고 했다. ${x.sitePlace}에서 아버지가 캐 온 것인데 무엇인지는 모른다고 했다. 약재상 셋이 그 앞에 서 있었다. 아무도 사지 않았고 아무도 떠나지 않았다. 서로 눈짓만 했다. 아이의 바구니는 어른 것이었고 끈이 끊어져 있었다.`; },
  opts: [
    { t: '쪼그려 앉아 물건을 살핀다', hint: '보는 눈이 있어야 한다',
      go: function* (x, fx) {
        if (job(x, 'herb', 'doctor') || fx.check('학식', 55) || fx.check('이해', 55)) {
          const k = yield* fx.ask('말하지 않는 값', `냄새를 맡고 손이 멎었다. ${x.J(x.s.k, '이었')}다. 쌀 한 말이 아니라 집 한 채 값이었다. 고개를 드니 약재상 하나가 손가락을 입에 댔다. 다른 손으로는 은자를 보여 주고 있었다.`, ['"집 한 채는 받아야 한다." 하고 아이에게 들리게 말한다', '값은 말하지 않고 은자만 받아 일어선다']);
          if (k === 0) { fx.fame(15); fx.say('약재상 셋이 한꺼번에 값을 부르기 시작했다. 셋이 서로 멱살을 잡았다. 아이는 돈을 받고도 일어나지 않았다. 이 돈이면 사람을 사서 산을 뒤질 수 있느냐고 물었다. 아버지가 이레째 안 내려온다고 했다. 장터 사람 열이 그 길로 횃불을 들었다. 품삯을 받겠다는 사람은 없었다.', 'ok'); }
          else { fx.money(1); fx.infamy(5); fx.say('아이는 쌀 한 말을 바구니에 지고 비틀거리며 갔다. 끈이 또 끊어져 쌀이 길에 쏟아졌다. 약재상들은 벌써 없었다. 나는 아이가 한 톨씩 줍는 것을 보다가 다른 길로 돌아갔다.', 'ng'); }
        }
        else fx.say('흙 묻은 뿌리 같기도 하고 귀한 것 같기도 했다. 내가 고개를 갸웃거리는 사이에 약재상 하나가 쌀자루를 내려놓고 물건을 집어 갔다. 뛰듯이 걸어갔다. 그 걸음을 보고서야 아차 싶었다. 아이는 쌀을 두 번 세어 보고 웃었다.', 'muted');
      } },
    { t: '약재상들을 비켜 세우고 "이건 파는 게 아니다." 하고 바구니를 덮는다', hint: '약재상 뒤에 누가 있을지 모른다',
      go: function* (x, fx) {
        if (x.realm >= 1) { fx.fame(5); fx.say('약재상 하나가 눈을 부라리다가 내 허리를 보고 입을 다물었다. 아이가 울상을 지었다. 쌀을 꼭 사야 한다고 했다. 이레째 산에서 안 내려오는 아버지가 돌아오면 밥을 해 놓아야 한다는 것이다. 쌀은 내가 샀다. 물건은 의원에게 데려가 제값을 듣게 했다. 그다음에 산으로 갈 사람을 모았다.', 'ok'); return; }
        fx.say('약재상 하나가 휘파람을 불었다. 골목에서 왈패 둘이 나왔다. "남의 흥정을 왜 깨나."', 'act');
        const r = yield* fx.fight(fx.npc('장터 왈패', [0, 0]), '장터 뒷골목'); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(10); fx.say('왈패들이 물러나자 약재상들도 흩어졌다. 구경꾼 하나가 물었다. 대체 그게 뭐기에 그러느냐고. 그제야 장터가 술렁거렸다. 늙은 의원이 나와 냄새를 맡고는 아이 손을 잡고 제집으로 데려갔다.', 'ok'); }
        else { fx.hurt(1, '장터 왈패에게 맞았다'); fx.say('코피를 쏟으며 주저앉았다. 그래도 바구니는 내 배 밑에 있었다. 소란을 듣고 장터 사람들이 모여들자 약재상들이 먼저 가 버렸다. 아이가 소매로 내 코를 닦아 주었다. 소매에서 흙냄새가 났다.', 'ng'); }
      } },
    { t: '쌀 한 말 값을 치르고 내가 산다', hint: '돈이 든다', if: x => rich(x, 2),
      go: function* (x, fx) {
        fx.money(-2);
        if (fx.check('수읽기', 60)) { fx.money(1); fx.say('물건을 집어 들자 약재상들의 고개가 한꺼번에 따라왔다. 그것을 보고 알았다. 아이를 불러 세워 도로 쥐여 주고, 반드시 의원에게 먼저 보이라고 했다. 쌀값은 반만 돌려받았다. 아이가 반은 갖고 가겠다고 우겼다. 거지는 아니라고 했다.', 'act'); }
        else { fx.say('집에 와 풀어 보니 먹는 법을 몰랐다. 물에 담가 두었더니 이틀 만에 물러 버렸다. 뒤늦게 들른 의원이 그릇을 보고 자리에 주저앉았다. 이게 무엇인지 아느냐고, 누가 이렇게 했느냐고 물었다.', 'ng'); }
      } },
  ],
});

// ---------- 거두어 간 뒤: 아픈 아이와 남의 영초 ----------
E.push({
  id: 'site.herb.sickChild', on: 'site', k: ['영초'], age: [16, 80],
  when: x => x.state === 'taken' && fresh(x, 3) && alive(x.byP) && x.holderF && x.holderF.alive && !held(x),
  ask: '잔뿌리 한 가닥',
  text: x => `옆집 아이가 열병으로 사흘째 깨어나지 못했다. 의원은 고개를 젓다가 한마디 흘렸다. "${x.J(x.holderF.n, '이가')} 거둔 ${bit(x.s.k).one}이면 모를까." 아이 아비가 내 앞에 무릎을 꿇었다.`,
  opts: [
    { t: x => `${x.J(x.short(x.byP), '을를')} 찾아가 머리를 숙인다`, hint: '그 사람의 성정에 달렸다',
      go: function* (x, fx) {
        const p = x.byP;
        if (p.nat === '인선') { fx.tie(p, '빚', '그가 옆집 아이 목숨을 살려 주었다'); fx.fame(10); fx.say(`${x.J(x.short(p), '은는')} 말없이 안으로 들어가 ${bit(x.s.k).in} ${x.J(bit(x.s.k).n, '을를')} 들고 나왔다. "아이 목숨이 먼저지." 아이는 사흘 뒤 죽을 받아먹었다.`, 'ok'); }
        else if (p.nat === '강직') { fx.tie(p, '빚', '그가 내 품을 받고 아이 약을 내주었다'); fx.hurt(1, '대가로 궂은일을 했다'); fx.say(`"공짜는 없다. 한 달 동안 우리 물을 길어라." 손바닥이 다 터졌지만 ${x.J(bit(x.s.k).n, '은는')} 아이 입에 들어갔다.`, 'ok'); }
        else if (p.nat === '중용' && rich(x, 3)) { fx.money(-3); fx.say(`그는 값을 불렀고 나는 모은 돈을 다 털었다. 아이는 살았다. 아비는 그 돈을 갚겠다며 해마다 쌀가마를 들고 왔다.`, 'act'); }
        else { fx.say(`${x.J(x.short(p), '은는')} 웃었다. "그 값이면 아이 열이 아니라 마을 하나를 산다." 아이는 그 겨울을 넘기지 못했다.`, 'ng'); }
      } },
    { t: '밤에 몰래 들어가 그것을 가져온다', hint: '들키면 목숨이 위태롭다',
      go: function* (x, fx) {
        if (fx.check('순발', 60) && fx.check('정교', 50)) { fx.mem('stoleRoot'); fx.say('지붕을 타고 곳간에 들어 약재 꾸러미 하나를 품에 넣었다. 새벽에 아이 아비가 그것을 달여 아이 입에 흘려 넣었다. 아이는 살았고 나는 아무에게도 말하지 않았다.', 'ok'); return; }
        fx.say('담을 넘자마자 개가 짖었다.', 'act');
        const r = yield* fx.fight(fx.npc(`${x.holderF.n}의 보초`, [0, 2], x.holderF.id), '곳간 앞'); if (!x.P.alive) return;
        fx.tie(x.byP, '원', '곳간을 털려 했다'); fx.rep(x.holderF.id, -10);
        if (fx.win(r)) fx.say('보초를 쓰러뜨리고 빈손으로 담을 넘었다. 얼굴을 본 사람이 있었다.', 'ng');
        else { fx.hurt(2, '남의 곳간에 들었다가 붙잡혔다'); fx.say('붙잡혀 밤새 매를 맞았다. 아침에 풀려나 보니 아이 집에서 곡소리가 났다.', 'ng'); }
      } },
    { t: '다른 의원을 수소문한다', hint: '돈과 학식이 든다',
      go: function* (x, fx) {
        if (fx.check('학식', 55) || job(x, 'doctor', 'herb')) { fx.money(-1); fx.fame(5); fx.say('북쪽 고을 의원을 업어 오다시피 데려왔다. 그는 침 몇 대와 쓴 탕약으로 열을 내렸다. "그 귀한 것 없이도 될 병이었소."', 'ok'); }
        else fx.say('사흘을 헤맸지만 오겠다는 의원이 없었다. 돌아왔을 때 아이 집 대문에 흰 천이 걸려 있었다.', 'ng');
      } },
  ],
});

// ---------- 거두어 간 뒤: 칼을 뽑은 사람이 쫓긴다 ----------
E.push({
  id: 'site.sword.hunted', on: 'site', k: ['병기'], age: [16, 80],
  when: x => { const l = lost(x); return x.state === 'taken' && fresh(x, 4) && alive(x.byP) && !!l && !!l.f && l.f.alive && !isMine(x, x.holderF) && !isMine(x, l.f); },
  ask: '피 묻은 칼집',
  text: x => { const l = lost(x); return `해 질 녘, 피 묻은 천으로 칼집을 싼 사람이 내 문을 두드렸다. ${x.J(x.nm(x.byP), '이었')}다. ${x.sitePlace}에서 ${x.J(x.s.k, '을를')} 뽑아 간 뒤로 ${l.f.n}의 사람들이 그를 쫓고 있었다. "하룻밤만 숨겨 주시오. 새벽이면 떠나겠소."`; },
  opts: [
    { t: '헛간에 숨겨 준다', hint: '추격대를 속여 넘겨야 한다',
      go: function* (x, fx) {
        const l = lost(x), p = x.byP;
        if (fx.check('지략', 50)) {
          fx.tie(p, '은', '쫓길 때 숨겨 주었다');
          if (hard(p)) { fx.money(1); fx.say(`추격대의 횃불이 문 앞을 지나갔다. 새벽에 헛간은 비어 있었고, 기둥에 은자 한 닢이 칼끝으로 박혀 있었다. 고맙다는 말은 없었다.`, 'act'); }
          else { fx.fame(10); fx.say(`추격대에게 그 사람은 강 쪽으로 갔다고 일렀다. 새벽에 그는 내게 고개를 숙였다. "이 빚은 이 칼로 갚겠소."`, 'ok'); }
          return;
        }
        fx.say(`추격대가 헛간 짚더미를 창으로 쑤셨다. ${x.J(x.short(p), '이가')} 뛰쳐나왔고 나도 몸을 피할 수 없었다.`, 'act');
        const r = yield* fx.fight(fx.npc(`${l.f.n}의 추격대`, [0, 2], l.f.id), '헛간 앞'); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(20); fx.tie(p, '은', '추격대를 함께 막았다'); if (alive(l.p)) fx.tie(l.p, '원', '칼 주인을 감싸 추격대를 베었다'); fx.say('추격대가 물러갔다. 그는 피 묻은 손으로 내 손을 잡았다가 밤길로 사라졌다.', 'ok'); }
        else { fx.hurt(2, '추격대에게 당했다'); fx.harm(p, '다침'); fx.say('둘 다 쓰러졌다. 추격대는 그를 끌고 가며 칼만은 끝내 찾지 못했다고 투덜거렸다.', 'ng'); }
      } },
    { t: '추격대에게 그를 넘긴다', hint: '사례는 받지만 칼 주인이 이를 간다',
      go: function* (x, fx) { const l = lost(x); fx.money(3); fx.harm(x.byP, '다침'); fx.tie(x.byP, '원', '쫓길 때 넘겼다'); if (alive(l.p)) fx.tie(l.p, '은', '칼 주인을 넘겨주었다'); fx.rep(l.f.id, 5); fx.say(`추격대장이 은자 꾸러미를 던졌다. 끌려가던 ${x.J(x.short(x.byP), '이가')} 고개를 돌려 나를 보았다. 그 눈을 오래 잊지 못했다.`, 'act'); } },
    { t: '문을 닫는다', hint: '', go: function* (x, fx) { fx.say('문 너머에서 비틀거리는 발소리가 멀어졌다. 한식경 뒤 마을 끝에서 칼 부딪는 소리가 들렸다가 그쳤다.', 'muted'); } },
  ],
});

// ---------- 거두어 간 뒤: 새 칼 주인에게 도전이 몰린다 ----------
E.push({
  id: 'site.sword.challenge', on: 'site', k: ['병기'], age: [16, 70], realm: [1],
  when: x => x.state === 'taken' && fresh(x, 6) && alive(x.byP) && x.byP.body === '멀쩡' && !isMine(x, x.holderF),
  ask: '칼의 새 주인',
  text: x => `${x.sitePlace}에서 ${x.J(x.s.k, '을를')} 뽑은 ${x.J(x.nm(x.byP), '이가')} 고을 객잔에 묵는다는 말에 젊은 무인들이 몰려들었다. 저마다 그 칼과 한 번 겨뤄 보겠다고 탁자를 두드렸다. 객잔 주인은 기물 깨질 걱정에 얼굴이 하얗게 질려 있었다.`,
  opts: [
    { t: '내가 먼저 나서서 겨룬다', hint: '이기면 이름이 나고 지면 웃음거리다',
      go: function* (x, fx) {
        const p = x.byP;
        const r = yield* fx.fight(p, '칼의 새 주인과 겨룸', { rel: '맞수' }); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(40); if (hard(p)) { fx.tie(p, '원', '사람들 앞에서 그를 꺾었다'); fx.say('그는 칼을 집어 들고 말없이 객잔을 나갔다. 문턱을 넘으며 한 번 돌아보았는데 웃고 있지 않았다.', 'act'); } else fx.say(`${x.J(x.short(p), '은는')} 칼을 거두며 고개를 숙였다. "칼이 좋다고 주인이 강한 건 아니더군." 객잔이 떠나가라 환호가 일었다.`, 'ok'); }
        else { fx.fame(5); fx.hurt(1, '칼의 새 주인에게 졌다'); fx.say('세 합 만에 내 칼이 바닥을 굴렀다. 그래도 먼저 나선 사람이라며 몇몇이 내 잔을 채워 주었다.', 'ng'); }
      } },
    { t: '젊은 무인들을 말린다', hint: '말발이나 경지가 받쳐 줘야 한다',
      go: function* (x, fx) {
        if (x.realm >= 3 || fx.check('풍모', 50)) { fx.fame(10); fx.tie(x.byP, '은', '몰려든 시비를 막아 주었다'); fx.say(`"칼 한 자루 보자고 남의 잠자리를 어지럽히나." 내 말에 하나둘 자리로 돌아갔다. ${x.J(x.short(x.byP), '이가')} 위층 난간에서 내게 잔을 들어 보였다.`, 'ok'); }
        else { fx.hurt(1, '말리다 휘말렸다'); fx.say('"네가 뭔데." 누군가 던진 술병이 내 이마를 쳤다. 싸움은 새벽까지 이어졌다.', 'ng'); }
      } },
    { t: '구석에서 술잔이 오가는 것을 지켜본다', hint: '눈이 밝아야 보인다',
      go: function* (x, fx) {
        if (fx.check('수읽기', 55)) { fx.fame(15); fx.tie(x.byP, '은', '술병에 탄 것을 먼저 엎었다'); fx.say(`점소이가 칼 주인의 술병을 들고 가는 길에 웬 사내가 소매를 스쳤다. 그 병을 내가 먼저 엎었다. 바닥에 쏟아진 술에서 거품이 일었다. ${x.J(x.short(x.byP), '이가')} 나를 오래 바라보았다.`, 'ok'); }
        else { fx.harm(x.byP, '중독'); fx.say('밤이 깊도록 별일은 보이지 않았다. 이튿날 아침, 칼 주인이 피를 토하고 쓰러졌다는 말이 객잔에 돌았다.', 'muted'); }
      } },
  ],
});

// ---------- 소문: 도굴꾼의 지도 ----------
E.push({
  id: 'site.tomb.map', on: 'site', k: ['기연'], age: [15, 80], plain: true,
  when: x => x.state === 'rumor',
  ask: '도굴꾼의 양피지',
  text: x => { const s = seek(x); return `노름판에서 다 잃은 사내가 판돈 대신 양피지를 올려놓았다. ${x.sitePlace} ${x.J(x.s.k, '으로')} 드는 길이라고 했다. 물주가 웃으며 밀어냈다. 양피지 귀퉁이가 반달 모양으로 찢겨 있었다. 사내의 손톱 밑이 까맸다. "${s ? s.f.n + ' 사람들도 이걸 찾아요. ' : ''}오늘 밤만 넘깁시다. 내일은 내가 여기 없을 거라서." 그는 말하면서 자꾸 문을 보았다.`; },
  opts: [
    { t: '은자를 밀어 주고 양피지를 집는다', hint: '돈이 들고, 이것을 찾는 사람들이 있다', if: x => rich(x, 2),
      go: function* (x, fx) { fx.money(-2); fx.mem('tombMap'); fx.later('site.later.mapBlood', 1, {}); fx.say('사내는 은자를 받고도 판에 앉지 않았다. 노름꾼이 돈을 쥐고 일어서는 것을 처음 보았다. 문을 나서며 그가 말했다. "귀퉁이는 묻지 마시오. 내 동무가 쥐고 있으니." 어디 있느냐고 물으려 했을 때 그는 벌써 어둠 속이었다.', 'act'); } },
    { t: '찾는다는 무리에게 사람을 보낸다', hint: '그 무리가 어떤 사람들인지에 달렸다', if: x => !!seek(x),
      go: function* (x, fx) {
        const s = seek(x);
        if (soft(s.p)) { fx.money(2); fx.tie(s.p, '은', '도굴꾼의 지도를 일러 주었다'); fx.say(`${x.J(x.short(s.p), '이가')} 직접 왔다. 사내의 빚을 갚아 주고 양피지를 샀다. 찢긴 귀퉁이를 보더니 동무는 어디 있느냐고 물었다. 사내가 울음을 터뜨렸다. 아직 그 안에 있다고 했다. 이튿날 그들이 산에 갈 때는 삽을 들고 갔다. 내게도 사례가 왔다.`, 'ok'); }
        else if (hard(s.p)) { fx.infamy(5); fx.tie(s.p, '은', '도굴꾼을 일러 주었다'); fx.say(`그날 밤 ${s.f.n}의 무사들이 노름판을 뒤엎었다. 사내는 끌려가며 나를 보았다. 놀란 얼굴은 아니었다. 문을 보던 그 얼굴이었다. 뒤로 아무도 그를 보지 못했다. 내 손에는 아무것도 들어오지 않았다.`, 'ng'); }
        else { fx.money(1); fx.say(`${x.J(x.short(s.p), '은는')} 양피지를 헐값에 사며 내게 은자 한 닢을 밀어 주었다. 귀퉁이 값은 깎겠다고 했다. 사내는 깎인 돈을 들고 뒤도 안 보고 나갔다. 노름판에는 다시 오지 않았다. 그 판에서 돈을 들고 나간 사람은 그가 처음이라고 했다.`, 'act'); }
      } },
    { t: '양피지를 집어 화로에 던진다', hint: '노름판에 그의 패거리가 있을지 모른다',
      go: function* (x, fx) {
        if (x.realm >= 1 || fx.check('순발', 55)) { fx.fame(10); fx.say('양피지가 오그라들며 탔다. 사내는 소리를 지르려다가 그만두었다. 불이 다 꺼질 때까지 들여다보았다. "차라리 낫네." 그가 중얼거렸다. 이튿날 그는 빈손으로 고을을 떠났다. 그 뒤를 밟던 사람들도 며칠 헤매다 돌아갔다.', 'ok'); }
        else { fx.hurt(1, '도굴꾼 패거리에게 맞았다'); fx.say('양피지에 불이 붙기도 전에 옆자리 사내들이 나를 덮쳤다. 노름꾼인 줄 알았던 사람 셋이 다 한패였다. 반쯤 그을린 양피지를 들고 그들은 서로 네 탓이라고 싸우며 나갔다.', 'ng'); }
      } },
  ],
});
E.push({
  id: 'site.later.mapBlood', on: 'later', age: [14, 90], plain: true,
  when: x => x.has('tombMap'),
  ask: '개울가의 주검',
  text: x => `양피지를 판 사내가 개울가에서 발견되었다. 목이 꺾여 있었다. 품에는 내가 준 은자가 그대로 있었다. 돈을 노린 것이 아니었다. 이틀 뒤 저녁, 낯선 사내 셋이 문 앞에 섰다. 앞선 자가 손바닥을 폈다. 반달 모양의 양피지 귀퉁이가 있었다. "이걸 쥐고 있던 놈은 석 달 전에 죽었다. 나머지는 네가 갖고 있지."`,
  opts: [
    { t: '양피지를 내준다', hint: '',
      go: function* (x, fx) { fx.say('앞선 자가 귀퉁이를 맞춰 보았다. 딱 맞았다. 그는 세 사람 몫의 핏자국이 묻은 종이를 접어 넣고 말했다. "현명하군." 그들이 가고 나서야 다리가 풀렸다. 한 해 뒤 그 산에서 사내 셋의 주검이 나왔다는 말을 들었다. 종이는 없었다고 한다.', 'muted'); } },
    { t: '"내일 아침에 주겠소." 하고 밤새 베낀다', hint: '들키면 그 자리에서 칼이 나온다',
      go: function* (x, fx) {
        if (fx.check('정교', 55)) { fx.mem('tombMapCopy'); fx.say('등잔 밑에서 선 하나하나를 옮겼다. 귀퉁이는 저쪽에 있으니 그 자리만 비었다. 아침에 그들은 원본만 확인하고 돌아갔다. 베낀 종이는 마루 밑에 묻었다. 가끔 비 오는 날 마룻장이 삐걱거리면 그 빈 귀퉁이가 생각났다.', 'ok'); }
        else {
          fx.say('새벽에 문이 열렸다. 그들은 가지 않고 처마 밑에 있었던 것이다. "먹이 아직 마르지도 않았군."', 'ng');
          const r = yield* fx.fight(fx.npc('도굴꾼을 죽인 자들', [0, 2]), '지도를 두고'); if (!x.P.alive) return;
          if (!fx.win(r)) { fx.hurt(2, '지도를 베꼈다가 들켰다'); fx.say('그들은 원본과 베낀 종이를 다 챙겼다. 나가면서 내 갈비뼈를 밟았다. 셋째 사내만 밟지 않고 넘어갔다.', 'ng'); } else fx.say('그들은 셋이 왔다가 둘이 하나를 메고 갔다. 베낀 종이는 싸움 통에 찢겼고, 원본은 등잔 기름에 젖어 선이 다 번졌다. 나는 그것을 개울가에 가져가 묻었다.', 'act');
        }
      } },
    { t: '뒤창으로 나가 다른 고을로 피한다', hint: '발이 빨라야 한다',
      go: function* (x, fx) {
        if (fx.check('순발', 50)) { fx.money(-1); fx.say('새벽에 강을 건넜다. 한 달 뒤 돌아와 보니 마룻장이 다 뜯겨 있었다. 그들이 찾던 것은 줄곧 내 품에 있었다. 뜯긴 마루를 고치는 데 돈이 들었다. 목수가 무엇을 찾느라 이랬느냐고 물었다.', 'ok'); }
        else { fx.hurt(1, '달아나다 붙잡혔다'); fx.say('고개 하나를 넘기 전에 붙잡혔다. 그들은 양피지를 꺼내 귀퉁이를 맞춰 보고는, 다시는 따라오지 말라며 내 발목을 밟았다. 따라온 것은 저쪽인데 그렇게 말했다.', 'ng'); }
      } },
  ],
});

// ---------- 소문: 무덤을 지켜 온 집안 ----------
E.push({
  id: 'site.tomb.keeper', on: 'site', k: ['기연'], age: [16, 80],
  when: x => x.state === 'rumor' && !!seek(x) && !isMine(x, seek(x).f),
  ask: '무덤지기 노인',
  text: x => { const s = seek(x); return `${x.sitePlace} 아래 외딴 초막에 사는 노인이 나를 불렀다. 집안 대대로 그 무덤 둘레에 소나무를 심고 길을 덮어 왔다고 했다. "${s.f.n}의 사람들이 곡괭이를 들고 온다지. 내 손으로는 막을 수가 없소."`; },
  opts: [
    { t: '노인과 함께 무덤 길목을 지킨다', hint: '경지가 모자라면 크게 다친다', if: x => x.realm >= 1,
      go: function* (x, fx) {
        const s = seek(x);
        const r = yield* fx.fight(fx.npc(`${s.f.n}의 무사`, [0, 2], s.f.id), '무덤 길목'); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(30); fx.tie(s.p, '원', '무덤 길을 막았다'); fx.say('앞선 무사가 쓰러지자 나머지가 곡괭이를 끌며 물러났다. 노인은 무덤 쪽에 절을 올리고 나서야 내게 물을 건넸다.', 'ok'); }
        else { fx.hurt(2, '무덤 길을 지키다 쓰러졌다'); fx.say('정신을 차렸을 때 노인이 내 머리맡에서 약초를 짓이기고 있었다. 길목 소나무 몇 그루가 베여 넘어가 있었다.', 'ng'); }
      } },
    { t: '앞장선 사람을 찾아가 노인의 사정을 전한다', hint: '상대가 어떤 사람인가가 전부다',
      go: function* (x, fx) {
        const s = seek(x);
        if (soft(s.p)) { fx.fame(15); fx.tie(s.p, '빚', '그가 내 청을 듣고 무덤지기 노인을 예우해 주었다'); fx.say(`${x.J(x.short(s.p), '은는')} 초막에 와서 노인에게 향 한 묶음을 올렸다. "무덤 주인의 뼈에는 손대지 않겠소." 노인은 그 말을 끝까지 믿지 않았지만 길은 열어 주었다.`, 'ok'); }
        else if (hard(s.p)) { fx.hurt(1, '무덤 일로 따지다 맞았다'); fx.say(`"노인 하나 때문에 발길을 돌리라고?" 그는 대답 대신 내 뺨을 쳤다. 이튿날 초막에 불이 났다.`, 'ng'); }
        else fx.say('그는 노인에게 쌀 몇 섬을 보내겠다고 했다. 무덤 일은 무덤 일대로 하겠다고 했다.', 'muted');
      } },
    { t: '노인에게 산을 떠나라 권한다', hint: '',
      go: function* (x, fx) { if (fx.check('성품', 55)) { fx.say('노인은 한참 소나무를 바라보다가 짐을 꾸렸다. "내가 지킬 것은 무덤이 아니라 우리 집 아이들이었구먼."', 'act'); } else fx.say('노인은 고개를 저었다. "할아버지도 그 아버지도 여기서 죽었소." 나는 더 할 말이 없었다.', 'muted'); } },
  ],
});

// ---------- 거두어 간 뒤: 내 사문이 지키는 보물 ----------
E.push({
  id: 'site.held.guard', on: 'site', who: 'member', age: [15, 70],
  when: x => { const l = lost(x); return x.state === 'taken' && held(x) && fresh(x, 4) && !!l && !!l.f && l.f.alive && !isMine(x, l.f); },
  ask: '담장 위의 그림자',
  text: x => { const l = lost(x); return `${x.J(x.myF.n, '이가')} ${x.sitePlace}에서 ${x.J(got(x.s.k), '을를')} 거두어 온 뒤로 밤마다 담장 너머가 수상했다. 밀려난 ${l.f.n}에서 사람이 넘어온다는 말이 돌았다. 그날 밤 보초를 서던 내 앞 담장 위로 검은 그림자가 내려앉았다.`; },
  opts: [
    { t: '칼을 뽑아 막는다', hint: '공이 되지만 상대가 만만치 않다',
      go: function* (x, fx) {
        const l = lost(x);
        const r = yield* fx.fight(fx.npc(`${l.f.n}의 밤손님`, [0, 2], l.f.id), '산문 담장'); if (!x.P.alive) return;
        if (fx.win(r)) { fx.merit(20); fx.fame(15); fx.rep(x.myF.id, 5); fx.say(`그림자는 피를 흘리며 담 밖으로 굴러떨어졌다. 아침에 ${x.J(elderT(x.myF), '이가')} 담장의 핏자국을 보고 내 어깨를 두드렸다.`, 'ok'); }
        else { fx.hurt(2, '보초를 서다 밤손님에게 당했다'); fx.merit(-5); fx.say('칼등에 목덜미를 맞고 쓰러졌다. 깨어나니 보고 자물쇠 하나가 비틀려 있었다. 다행히 문은 열리지 않았다.', 'ng'); }
      } },
    { t: '종을 쳐 사람을 부른다', hint: '',
      go: function* (x, fx) { fx.merit(10); fx.say('종소리가 산을 울리자 그림자는 담 밖으로 몸을 날렸다. 안채에서 사람들이 횃불을 들고 쏟아져 나왔다. 아무것도 잃지 않았다.', 'act'); } },
    { t: '내민 은자 꾸러미를 받고 눈을 감는다', hint: '들키면 사문에서 쫓겨날 수 있다',
      go: function* (x, fx) {
        fx.money(3);
        if (fx.check('지략', 55)) fx.say('그림자는 보고 쪽으로 가다가 다른 보초의 발소리에 그냥 돌아갔다. 내 품에는 은자만 남았다. 아무도 몰랐다.', 'muted');
        else { fx.rep(x.myF.id, -10); fx.merit(-20); fx.say(`이튿날 담 밖에서 은자 꾸러미 끈이 발견되었다. 그날 보초가 누구였는지 ${x.J(elderT(x.myF), '은는')} 알고 있었다.`, 'ng'); }
      } },
  ],
});

// ---------- 거두어 간 뒤: 사문 안에서 몫을 두고 ----------
E.push({
  id: 'site.held.share', on: 'site', k: ['영물', '영초', '기연'], who: 'member', age: [15, 70],
  when: x => x.state === 'taken' && held(x) && fresh(x, 3) && alive(x.byP) && x.byP.fid === x.myF.id && !!sickOf(x),
  ask: '연판장',
  text: x => { const q = sickOf(x); return `${x.J(x.short(x.byP), '이가')} ${x.sitePlace}에서 가져온 ${x.J(got(x.s.k), '을를')} 제 몫으로 돌렸다는 말이 안에서 돌았다. ${q.body === '중독' ? '독에 상해' : '다쳐서'} 누운 ${x.short(q)} 쪽 사람들은 그것이 본래 그분 몫이었다고 수군거렸다. 그들이 나를 찾아와 연판장에 이름을 적어 달라 했다.`; },
  opts: [
    { t: '연판장에 이름을 적는다', hint: '그 사람의 눈 밖에 난다',
      go: function* (x, fx) {
        const p = x.byP; fx.tie(p, '원', '연판장에 이름을 적었다'); fx.rep(x.myF.id, -3);
        if (p.nat === '강직') fx.say(`${x.J(x.short(p), '은는')} 연판장을 받아 들고 대전에 나와 제 손으로 일을 밝혔다. 다만 그 뒤로 이름을 적은 사람들을 한 명씩 기억해 두었다.`, 'act');
        else fx.say(`연판장은 ${headT(x.myF)} 책상에 오르기 전에 사라졌다. 이름을 적은 사람들은 그해 하나같이 험한 일을 맡았다.`, 'ng');
      } },
    { t: '그 사람을 찾아가 직접 사정을 묻는다', hint: '눈치가 있어야 말뜻을 읽는다',
      go: function* (x, fx) {
        const p = x.byP;
        if (fx.check('수읽기', 50) || fx.check('풍모', 55)) { fx.tie(p, '은', '소문을 믿기 전에 먼저 물었다'); fx.say(`${x.J(x.short(p), '은는')} 한참 말이 없다가 입을 열었다. "${p.nat === '인선' ? '반은 그쪽에 보냈다. 받지 않았을 뿐이다.' : p.nat === '유아' ? '내가 목숨 걸고 가져온 것이다. 누가 내 몫을 정하나.' : `${headT(x.myF)}께서 정하신 일이다. 나도 할 말은 많다.`}" 나는 그 말을 연판장 든 이들에게 그대로 전했다.`, 'ok'); }
        else { fx.tie(p, '원', '연판장 일로 캐물었다'); fx.say('"누가 시켜서 왔느냐." 그는 대답 대신 되물었다. 나는 한마디도 듣지 못하고 쫓겨났다.', 'ng'); }
      } },
    { t: x => `${headT(x.myF)}께 공정한 처결을 청한다`, hint: '공은 남지만 양쪽 다 서운해한다',
      go: function* (x, fx) { fx.merit(10); if (hard(x.byP)) fx.tie(x.byP, '원', '윗전 앞에 일을 꺼냈다'); fx.say(`${x.J(headT(x.myF), '은는')} 두 쪽을 불러 앉혔다. 결론은 남은 것을 누운 사람 처소에 보내라는 것이었다. 양쪽 다 나를 고운 눈으로 보지 않았다.`, 'act'); } },
  ],
});

// ---------- 소문: 한 객잔에 든 두 무리 ----------
E.push({
  id: 'site.rival.inn', on: 'site', age: [16, 70],
  when: x => x.state === 'rumor' && !!seek(x, 1) && !isMine(x, seek(x, 1).f),
  ask: '술독에 탈 것',
  text: x => { const a = seek(x), b = seek(x, 1); return `${x.s.k} 소문을 따라 ${x.J(a.f.n, '과와')} ${b.f.n}의 무리가 한 객잔에 들었다. 위층과 아래층에서 술잔 내려놓는 소리만 사납게 났다. 밤이 깊자 ${x.J(x.short(a.p), '이가')} 나를 불러 종이 한 봉과 은자를 쥐여 주었다. "아래층 술독에 이것만 털어 넣어 주게."`; },
  opts: [
    { t: '시킨 대로 아래층 술독에 약을 탄다', hint: '돈은 되지만 사람이 상한다',
      go: function* (x, fx) {
        const a = seek(x), b = seek(x, 1);
        if (fx.check('정교', 50)) { fx.money(2); fx.harm(b.p, '중독'); fx.tie(a.p, '은', '술독에 약을 탔다'); fx.say(`새벽에 아래층에서 사람들이 배를 움켜쥐고 쓰러졌다. ${x.J(x.short(b.p), '이가')} 가장 심했다. 위층 무리는 해 뜨기 전에 산으로 떠났다.`, 'act'); }
        else { fx.hurt(1, '술독에 약을 타다 들켰다'); fx.tie(b.p, '원', '술독에 약을 타려 했다'); fx.say(`술독 뚜껑을 여는 순간 뒤에서 손목이 꺾였다. ${x.fn(b.f.id)}의 사람이었다. 위층 무리는 나를 모르는 사람이라 했다.`, 'ng'); }
      } },
    { t: '아래층에 술독을 조심하라고 몰래 귀띔한다', hint: '위층의 원한을 산다',
      go: function* (x, fx) { const a = seek(x), b = seek(x, 1); fx.tie(b.p, '은', '술독 일을 귀띔해 주었다'); fx.tie(a.p, '원', '술독 일을 일러바쳤다'); fx.wtie(a.p, b.p, '원', '객잔 술독 일'); fx.say(`${x.J(x.short(b.p), '은는')} 종이 봉을 받아 들고 위층을 올려다보았다. 그날 밤 객잔 계단에서 칼이 오갔고 주인은 문짝 값을 두 집에 나누어 물렸다.`, 'act'); } },
    { t: '두 쪽 우두머리를 한 탁자에 앉힌다', hint: '둘 다 말이 통하는 사람이어야 한다',
      go: function* (x, fx) {
        const a = seek(x), b = seek(x, 1);
        if (!hard(a.p) && !hard(b.p) && fx.check('풍모', 55)) { fx.fame(20); fx.say(`"산에서 피 볼 일을 객잔에서 미리 정하십시다." 둘은 산을 반으로 나누어 뒤지기로 했다. 먼저 찾는 쪽이 임자라는 데 술잔을 부딪쳤다.`, 'ok'); }
        else { fx.hurt(1, '두 무리 사이에 끼었다'); fx.say('탁자는 앉기도 전에 엎어졌다. 날아든 의자 다리가 내 어깨를 쳤다.', 'ng'); }
      } },
  ],
});

// ---------- 소문: 독을 바른 덫 ----------
E.push({
  id: 'site.poacher.trap', on: 'site', k: ['영물'], who: 'free', age: [12, 80],
  when: x => x.state === 'rumor' && !!seek(x),
  ask: '독 바른 덫',
  text: x => { const s = seek(x); return `${x.sitePlace} 기슭에 나무하러 갔다가 쇠덫에 다리가 물린 노루를 보았다. 덫 이빨에 검푸른 독이 발려 있었다. 덤불 너머에서 ${s.f.n}의 사람들이 부리는 사냥꾼이 나를 노려보았다. "${x.s.k} 잡으려고 놓은 덫이다. 손대지 마라."`; },
  opts: [
    { t: '덫을 뽑아 개울에 던진다', hint: '사냥꾼과 부딪친다',
      go: function* (x, fx) {
        const s = seek(x);
        const r = yield* fx.fight(fx.npc(`${s.f.n}의 사냥꾼`, [0, 1], s.f.id), '덫 앞'); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(15); fx.say('사냥꾼은 활을 버리고 달아났다. 나는 그날 해가 질 때까지 산을 돌며 덫을 다 걷었다. 마을 아이들이 다시 산에 오를 수 있게 되었다.', 'ok'); }
        else { fx.hurt(x.realm < 1 ? 2 : 1, '독 바른 덫에 긁혔다'); fx.say('밀쳐진 손이 덫 이빨에 긁혔다. 손등이 검게 부어올라 열흘을 앓았다.', 'ng'); }
      } },
    { t: '덫 자리를 마을에 알린다', hint: '사냥꾼 눈에 띄지 않아야 한다',
      go: function* (x, fx) {
        if (fx.check('지략', 45) || fx.check('순발', 50)) { fx.fame(5); fx.say('못 본 척 내려와 촌장에게 덫 자리를 그려 주었다. 그해 마을 아이들은 그 기슭에 가지 않았다.', 'ok'); }
        else { fx.hurt(1, '사냥꾼에게 쫓겨 맞았다'); fx.say('내려가는 길을 사냥꾼이 막아섰다. "입이 가벼울 놈이군." 그는 몽둥이로 내 정강이를 쳤다.', 'ng'); }
      } },
    { t: '품삯을 받고 덫 놓는 일을 돕는다', hint: '돈은 되지만 독을 만진다',
      go: function* (x, fx) {
        fx.money(2); fx.infamy(5);
        if (fx.check('정교', 50) || job(x, 'hunter')) fx.say('사냥꾼은 내 손이 야무지다며 품삯을 넉넉히 쳐 주었다. 덫마다 놓인 독을 볼 때마다 마을 개들 생각이 났다.', 'act');
        else { fx.hurt(1, '덫을 놓다 독에 손을 베였다'); fx.say('덫을 벌리다 손가락이 이빨에 걸렸다. 사냥꾼이 해독약을 던져 주며 웃었다. "품삯에서 뺀다."', 'ng'); }
      } },
  ],
});

// ---------- 소문: 마교·사파의 몰이꾼 ----------
E.push({
  id: 'site.cult.beaters', on: 'site', k: ['영물'], age: [14, 70],
  when: x => { const s = darkSeek(x); return x.state === 'rumor' && !!s && !isMine(x, s.f); },
  ask: '몰이꾼',
  text: x => { const s = darkSeek(x); return `${x.J(s.f.n, '이가')} ${x.J(x.s.k, '을를')} 잡겠다며 ${x.sitePlace} 둘레 마을을 돌았다. 그들은 장정들을 몰이꾼으로 끌어갔고, 지난번 몰이에서 돌아온 사람은 반도 되지 않았다. 오늘은 옆집의 아직 수염도 나지 않은 아들 차례였다.`; },
  opts: [
    { t: '그 아이 대신 몰이꾼으로 나선다', hint: '짐승 앞에 사람을 던지는 몰이다',
      go: function* (x, fx) {
        if (x.realm >= 2 || fx.check('체력', 55)) { fx.fame(20); fx.say('짐승이 덮쳐 온 비탈에서 앞사람이 쓰러졌다. 나는 그를 끌고 바위틈으로 굴렀다. 돌아온 몰이꾼 가운데 둘이 내 덕에 살았다고 마을에 말했다.', 'ok'); }
        else { fx.hurt(2, '몰이꾼으로 끌려가 짐승에게 다쳤다'); fx.fame(10); fx.say('발톱이 옆구리를 갈랐다. 몰이를 부리던 자들은 쓰러진 몰이꾼을 돌아보지 않았다. 나는 기어서 산을 내려왔다.', 'ng'); }
      } },
    { t: '밤에 장정들을 산 너머로 빼돌린다', hint: '들키면 마을이 본보기가 된다',
      go: function* (x, fx) {
        if (fx.check('지략', 55)) { fx.fame(25); fx.say('달 없는 밤에 장정들을 이끌고 옛 숯가마 길로 고개를 넘었다. 아침에 그 무리는 빈 마을을 보고 침을 뱉고 떠났다.', 'ok'); }
        else { fx.hurt(1, '장정들을 빼돌리다 붙잡혔다'); fx.say('고갯마루에서 횃불이 우리를 막았다. 그들은 본보기라며 장정 둘을 마을 어귀 나무에 매달았다. 나는 그 앞을 지날 때마다 고개를 들지 못했다.', 'ng'); }
      } },
    { t: '사문에 급히 알린다', hint: '사문이 움직일지는 모른다', if: x => x.member && x.myF && x.myF.t === '정' && !isMine(x, darkSeek(x).f),
      go: function* (x, fx) {
        fx.merit(10);
        if ((x.P.merit || 0) >= 60 || fx.check('풍모', 55)) { fx.rep(x.myF.id, 5); fx.fame(15); fx.say('장로가 사형 몇을 내주었다. 그 무리는 정파 깃발을 보자 몰이를 거두고 물러났다.', 'ok'); }
        else fx.say(`"${x.J(darkSeek(x).f.n, '과와')} 시비를 틀 때가 아니다." 장로는 고개를 저었다. 그날 옆집 아들은 몰이꾼 줄에 섰다.`, 'muted');
      } },
    { t: '고개를 숙이고 지나간다', hint: '', go: function* (x, fx) { const s = darkSeek(x); if (s) fx.later('shut.beater', 5, { f: s.f.id }); fx.say('끌려가는 아이가 나를 보았다. 나는 눈을 돌렸다. 아이는 돌아오지 않았다.', 'muted'); } },
  ],
});

// ---------- 거두어 간 뒤: 주인이 죽고 물건이 사라졌다 ----------
E.push({
  id: 'site.holder.dead', on: 'site', k: ['병기', '기연'], age: [15, 80], plain: true,
  when: x => x.state === 'taken' && !!x.byP && !!x.byP.dead && x.byP.dead >= (x.s.ty ?? 0) && x.year - x.byP.dead <= 3,
  ask: '사라진 유품',
  text: x => `${x.sitePlace}에서 ${x.s.k === '옛 고수의 무덤' ? '무덤의 유품을 거두었던' : '옛 칼을 뽑아 갔던'} ${x.J(x.nm(x.byP), '이가')} 세상을 떠났다. 나도 문상을 갔다. 절을 하고 나오는데 안채에서 고함이 났다. 관 곁에 두었던 그 물건이 없어졌다는 것이다. 문이 닫히고 문상객이 마당에 줄을 섰다. 상복 입은 제자가 한 사람씩 소매를 뒤지며 다가왔다. 그의 손이 심하게 떨렸다.`,
  opts: [
    { t: '마당에 놓인 신발을 살펴 가져간 사람을 찾는다', hint: '눈썰미가 있어야 한다',
      go: function* (x, fx) {
        if (fx.check('수읽기', 55) || fx.check('지략', 60)) {
          const k = yield* fx.ask('젖은 신발', '비는 새벽에 그쳤다. 문상객의 신발은 다 말라 있었다. 젖은 것은 하나였고, 진흙이 관 놓인 뒤꼍의 흙과 같은 빛깔이었다. 상복 입은 제자의 신발이었다. 그가 내 앞에 와서 섰다. 눈이 마주쳤다.', ['그에게만 들리게 "신발이 젖었소." 하고 말한다', '"뒤꼍을 한번 파 보시지요." 하고 어른들에게 말한다']);
          fx.fame(20); fx.rep(x.byP.fid, 8);
          fx.say(k === 0 ? '그의 얼굴이 하얘졌다. 잠시 뒤 그가 뒤꼍에서 외쳤다. 여기 있다고, 바람에 떨어진 모양이라고. 어른들은 그가 찾아냈다고 칭찬했다. 떠나는 날 그가 대문까지 따라 나왔다. 관에 넣으면 다시는 못 볼 것 같아서 그랬다고 했다. 어른들 앞에서 내가 도왔다고 말해 둔 모양이었다.' : '삽이 두 번 들어가자 보자기가 나왔다. 제자가 제 발로 무릎을 꿇었다. 스승님이 남에게 넘기지 말라고 하셨다고, 어른들은 팔 생각뿐이라고 소리쳤다. 어른들이 서로를 보았다. 아니라고 말하는 사람이 없었다. 내게는 고맙다며 가장 좋은 상을 차려 주었다.', k === 0 ? 'ok' : 'act');
        }
        else fx.say('신발이 많았다. 그것밖에 알아낸 것이 없었다. 해가 질 무렵 문이 열렸고 다들 말없이 돌아갔다. 상복 입은 제자가 맨 끝까지 마당에 서 있었다.', 'muted');
      } },
    { t: '전당포와 장물아비를 돌며 없어진 물건을 찾아 준다', hint: '발품과 돈이 든다',
      go: function* (x, fx) {
        fx.money(-1);
        if (fx.check('학식', 50) || job(x, 'merchant', 'thief')) { fx.fame(15); fx.rep(x.byP.fid, 5); fx.say('장물아비 셋째 집에서 이상한 말을 들었다. 물건을 팔러 온 사람은 없는데 살 사람은 벌써 줄을 섰다는 것이다. 그 집 어른들이 장례 전부터 값을 알아보고 다녔다고 했다. 돌아가 제자에게 그대로 말했다. 그는 한참 듣고 있다가 뒤꼍으로 가 보자기를 파 왔다. 어른들 앞에 그것을 놓고, 팔 거면 자기를 먼저 내쫓으라고 했다.', 'ok'); }
        else fx.say('찻값만 쓰고 돌아왔다. 장물아비들은 하나같이 그런 물건은 본 적이 없다고 했다. 그 말이 참말일 거라고는 생각하지 못했다. 물건은 그 집 담 안에서 한 발짝도 나간 적이 없었다고, 한 해가 지나서야 들었다.', 'muted');
      } },
    { t: '물건이 없어졌다는 소식을 노리던 사람들에게 판다', hint: '돈은 되지만 그 집의 원망을 산다',
      go: function* (x, fx) { fx.money(2); fx.rep(x.byP.fid, -8); fx.infamy(5); fx.say(`임자 없는 물건이 그 집 담 안 어딘가에 있다고만 말했다. 은자는 후했다. 사흘 뒤 밤에 그 집 담을 넘은 사람들이 있었다. 상복 입은 제자가 뒤꼍에서 칼을 맞았다고 했다. 파헤친 자리 앞을 끝까지 비키지 않았다고 한다. ${x.J(x.fn(x.byP.fid), '은는')} 누가 말을 팔았는지 묻고 다녔다. 한 철이면 충분했다.`, 'act'); } },
  ],
});

// ---------- 거두어 간 뒤: 거간꾼의 장물 ----------
E.push({
  id: 'site.broker.fence', on: 'site', k: ['영물', '영초'], age: [16, 80], plain: true,
  when: x => x.state === 'taken' && fresh(x, 4) && alive(x.byP) && x.holderF && x.holderF.alive && !held(x),
  ask: '기름종이 꾸러미',
  text: x => `거간꾼이 소매에서 기름종이 꾸러미를 꺼냈다. ${x.J(x.holderF.n, '이가')} ${x.sitePlace}에서 거둔 ${x.J(part(x.s.k), '이라')}고 했다. 그 집 곳간지기가 빼냈다는 것이다. 꾸러미를 안쪽에서 한 번 더 싼 종이에 먹 글씨가 비쳤다. 약 이름과 날짜가 적힌 처방전이었다. 나이 칸에 「여섯 살」이라고 쓰여 있었다. 거간꾼이 얼른 종이를 접었다. "제값의 반만 받지. 저쪽도 급해서."`,
  opts: [
    { t: '값을 치르고 꾸러미를 받는다', hint: '돈이 들고, 장물이다', if: x => rich(x, 3),
      go: function* (x, fx) { fx.money(-3); fx.mem('fenceBought'); fx.later('site.later.fenceCaught', 1, { p: x.byP }); fx.say('집에 와서 처방전을 펴 보았다. 같은 약이 다달이 적혀 있었고 양이 달마다 늘었다. 마지막 달에는 의원이 줄을 긋고 다른 약을 적어 놓았다. 훨씬 비싼 것이었다. 꾸러미는 상자 밑에 넣었다. 종이는 어쩐지 태우지 못했다.', 'act'); } },
    { t: x => `${x.short(x.byP)}에게 꾸러미 이야기를 전한다`, hint: '그 집 사람됨에 따라 끝이 다르다',
      go: function* (x, fx) {
        const p = x.byP; fx.tie(p, '은', '곳간에서 샌 물건을 일러 주었다');
        if (soft(p)) { fx.money(2); fx.rep(x.holderF.id, 5); fx.say(`${x.J(x.short(p), '은는')} 곳간지기를 불러 앉혔다. 처방전을 읽는 데 오래 걸렸다. "왜 말하지 않았나?" 곳간지기는 말했었다고 대답했다. 봄에, 두 번. 듣는 사람이 바빠 보였다고 했다. 그는 곳간에서는 쫓겨났고, 약은 그 집에서 다달이 보냈다. 내게도 사례가 왔다.`, 'ok'); }
        else if (hard(p)) { fx.say('이튿날 곳간지기가 우물에서 나왔다. 거간꾼도 장터에 보이지 않았다. 그 집에서는 내게 고맙다는 말만 전해 왔다. 말을 전하러 온 사람에게 여섯 살짜리는 어떻게 되었느냐고 물었다. 그는 무슨 소리인지 모르겠다는 얼굴을 했다.', 'act'); }
        else { fx.money(1); fx.say(`${x.J(x.short(p), '은는')} 은자 한 닢을 밀어 주었다. 입 다문 값도 들어 있다고 했다. 곳간지기는 그대로 그 집에 있었다. 다만 품삯이 반으로 줄었다고 들었다. 처방전의 약값은 그 반으로도 모자랄 것이었다.`, 'muted'); }
      } },
    { t: '꾸러미는 두고 처방전에 적힌 의원 이름을 묻는다', hint: '', go: function* (x, fx) { fx.say('거간꾼은 별걸 다 묻는다는 얼굴로 일러 주었다. 의원 집은 장터 뒤였다. 문 앞에 여자아이가 쪼그려 앉아 개미를 보고 있었다. 입술이 파랬다. 의원이 말했다. 약값이 두 달 밀렸는데 오늘 아침에 다 받았다고. 누가 냈는지는 나도 묻지 않았고 그도 말하지 않았다.', 'muted'); } },
  ],
});
E.push({
  id: 'site.later.fenceCaught', on: 'later', age: [14, 90], plain: true,
  when: x => alive(x.p) && x.has('fenceBought'),
  ask: '곳간에서 빠진 물건',
  text: x => `${x.J(x.nm(x.p), '이가')} 보낸 사람들이 문을 두드렸다. 그 가운데 하나는 묶여 있었다. 얼굴이 부어 눈을 제대로 뜨지 못했다. 그 집 곳간지기였다. "이자가 아무리 때려도 누구에게 넘겼는지 말을 안 해서, 거간꾼을 먼저 털었소. 당신 이름이 나왔소." 곳간지기가 고개를 들어 나를 보았다. 처음 보는 얼굴에게 미안해하는 눈이었다.`,
  opts: [
    { t: '꾸러미와 처방전을 함께 내놓는다', hint: '그 집 사람됨에 달렸다',
      go: function* (x, fx) {
        if (hard(x.p)) { fx.hurt(1, '장물을 샀다가 붙잡혀 맞았다'); fx.money(-1); fx.say('앞선 자가 처방전을 읽지도 않고 구겨 던졌다. 산 놈이나 훔친 놈이나 같다고 했다. 매는 둘이 나누어 맞았다. 내 돈주머니까지 털어 갔다. 곳간지기가 끌려가면서 땅에 떨어진 종이를 입으로 물었다.', 'ng'); }
        else { fx.tie(x.p, '은', '사 둔 장물을 순순히 돌려주었다'); fx.say('앞선 자가 처방전을 등불 밑에서 읽었다. 읽고 나서 옆 사람에게 넘겼다. 다 읽은 뒤에 누가 곳간지기의 줄을 풀었다. "돌려준 사람은 탓하지 않는다는 분부요." 그 분부가 곳간지기에게도 닿을지는 모르겠다고 했다. 말해는 보겠다고 했다.', 'ok'); }
      } },
    { t: '"거간꾼이 사람을 잘못 댔소." 하고 문을 막아선다', hint: '들키면 칼이 나온다',
      go: function* (x, fx) {
        if (fx.check('지략', 60)) { fx.say('그들은 집 안을 다 뒤졌다. 꾸러미는 아궁이 재 속에 있었다. 앞선 자가 곳간지기에게 물었다. 이 사람이냐고. 곳간지기는 나를 오래 보다가 고개를 저었다. 정말로 모르는 사람이었으니 거짓말은 아니었다.', 'ok'); return; }
        fx.say('상자 밑바닥에서 꾸러미가 나왔다. 앞선 자가 그것을 내 코앞에 들었다. "거짓말까지 했군."', 'ng');
        const r = yield* fx.fight(fx.npc(`${x.fn(x.p.fid)}의 무사`, [0, 2], x.p.fid), '장물 일'); if (!x.P.alive) return;
        fx.tie(x.p, '원', '장물을 사고 거짓말을 했다');
        if (!fx.win(r)) { fx.hurt(2, '장물 일로 맞았다'); fx.say('그들은 꾸러미를 챙겨 갔다. 마당에 엎어진 채로 곳간지기의 발이 끌려가는 것을 보았다. 신발이 한 짝뿐이었다.', 'ng'); }
        else fx.say('그들이 문밖으로 물러났다. 곳간지기는 마당에 남았다. 줄을 풀어 주자 절을 하고 담을 넘어 달아났다. 그 뒤로 장터 뒤 의원 집에도 여자아이가 보이지 않았다. 같이 떠난 것이기를 바랐다.', 'act');
      } },
    { t: '꾸러미를 돌려주고 모자란 셈을 대신 문다', hint: '돈이 든다', if: x => rich(x, 2),
      go: function* (x, fx) { fx.money(-2); fx.tie(x.p, '은', '장물 값을 물고 거간꾼을 댔다'); fx.say('꾸러미 위에 은자를 얹었다. 무슨 돈이냐고 묻기에 저 사람 매 값이라고 했다. 앞선 자가 은자와 곳간지기를 번갈아 보았다. 셈은 맞는다고 했다. 줄은 문 앞에서 풀어 주었다. 곳간지기는 어느 쪽으로 가야 할지 몰라 한참 서 있었다.', 'act'); } },
  ],
});

// ---------- 거두어 간 뒤: 내가 거둔 것을 두고 따지러 온 사람 ----------
E.push({
  id: 'site.mine.claim', on: 'site', age: [15, 80],
  when: x => x.state === 'taken' && x.s.holder === 'player' && fresh(x, 5),
  ask: '먼저 찾던 사람',
  text: x => { const s = seek(x); return `${x.sitePlace}에서 ${x.J(got(x.s.k), '을를')} 내가 거두었다는 말이 강호에 퍼졌다. 오늘 아침 ${s ? s.f.n + '의 무사가' : '낯선 무인이'} 내 거처 앞에 서서 소리쳤다. "우리가 먼저 찾던 것이다. 값을 치르든 칼로 갚든 하라."`; },
  opts: [
    { t: '칼로 받는다', hint: '이기면 말이 끝난다',
      go: function* (x, fx) {
        const s = seek(x);
        const r = yield* fx.fight(fx.npc(s ? `${s.f.n}의 무사` : '낯선 무인', [0, 2], s ? s.f.id : null), '먼저 찾던 사람'); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(30); if (s && hard(s.p)) fx.later('site.later.ownerAmbush', 2, { f: s.f.id, how: 'beaten' }); fx.say('그는 무릎을 꿇은 채 한동안 일어나지 못했다. "운이 아니었군." 구경꾼들 사이에서 내 이름이 오르내렸다.', 'ok'); }
        else { fx.hurt(2, '거둔 물건을 두고 겨루다 졌다'); fx.money(-2); fx.say('땅바닥에 쓰러진 내 품에서 그가 은자 꾸러미를 꺼내 갔다. "이걸로 셈은 반쯤 끝났다."', 'ng'); }
      } },
    { t: '값을 쳐 준다', hint: '돈으로 원한을 막는다', if: x => rich(x, 3),
      go: function* (x, fx) { const s = seek(x); fx.money(-3); if (s) fx.rep(s.f.id, 5); fx.say('은자를 세어 건네자 그는 머쓱한 얼굴로 받아 갔다. "말이 통하는 사람이군." 그 뒤로 그쪽 사람들은 내 앞에서 그 일을 꺼내지 않았다.', 'act'); } },
    { t: '구경꾼들 앞에서 비웃어 돌려보낸다', hint: '이름은 나지만 앙금이 남는다',
      go: function* (x, fx) {
        const s = seek(x);
        if (fx.check('풍모', 50) || (x.P.fame || 0) > 200) { fx.fame(15); if (s) fx.later('site.later.ownerAmbush', 2, { f: s.f.id, how: 'mocked' }); fx.say('"먼저 찾던 사람이 임자라면 이 고을 땅은 다 첫 나그네 것이겠소." 웃음이 터졌다. 그는 이를 갈며 돌아섰다.', 'act'); }
        else { fx.infamy(5); fx.say('내 말에 아무도 웃지 않았다. 그는 내 얼굴에 침을 뱉고 돌아갔다.', 'ng'); }
      } },
  ],
});
E.push({
  id: 'site.later.ownerAmbush', on: 'later', age: [15, 90],
  when: x => !!x.d.f && !!x.w.F[x.d.f] && x.w.F[x.d.f].alive,
  ask: '대숲의 화살',
  text: x => `밤길 대숲에서 화살 하나가 내 귓전을 스쳤다. 그늘에서 ${x.fn(x.d.f)}의 문양을 단 복면들이 걸어 나왔다. ${x.d.how === 'beaten' ? '거처 앞에서 무릎 꿇은 일을' : '구경꾼들 앞에서 웃음거리가 된 일을'} 그들은 잊지 않고 있었다.`,
  opts: [
    { t: '칼을 뽑는다', hint: '목숨이 걸렸다',
      go: function* (x, fx) {
        const r = yield* fx.fight(fx.npc(`${x.fn(x.d.f)}의 복면`, [0, 2], x.d.f), '대숲', { opts: { lethal: true } }); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(25); fx.rep(x.d.f, -5); fx.say('복면 하나를 벗기자 그날 내 거처 앞에 섰던 그 얼굴이었다. 나머지는 대숲 너머로 흩어졌다.', 'ok'); }
        else { fx.hurt(2, '대숲에서 복면들에게 당했다'); fx.say('화살 두 대를 등에 꽂은 채 주막까지 기어갔다. 주막 주인이 아니었으면 그 밤을 넘기지 못했을 것이다.', 'ng'); }
      } },
    { t: '대숲 깊이 몸을 던져 달아난다', hint: '발이 빨라야 한다',
      go: function* (x, fx) { if (fx.check('순발', 55)) fx.say('대나무 사이로 몸을 굴렸다. 화살이 등 뒤 대나무에 박히는 소리가 연달아 났다. 새벽에야 숨을 돌렸다.', 'ok'); else { fx.hurt(1, '달아나다 화살을 맞았다'); fx.say('허벅지에 화살이 박혔다. 절뚝이며 겨우 냇물을 건넜다.', 'ng'); } } },
    { t: '칼을 내려놓고 그날 일을 사과한다', hint: '돈과 체면이 든다',
      go: function* (x, fx) { if (fx.check('풍모', 55) && rich(x, 2)) { fx.money(-2); fx.infamy(5); fx.say('은자 꾸러미를 땅에 놓고 고개를 숙였다. 우두머리가 꾸러미를 발로 툭 차 보더니 활을 거두었다.', 'act'); } else { fx.hurt(1, '사과하다 얻어맞았다'); fx.say('"이제 와서?" 활 끝이 내 이마를 쳤다. 그들은 실컷 분풀이를 하고서야 돌아갔다.', 'ng'); } } },
  ],
});

// ---------- 소문: 산에서 버려진 사람 ----------
E.push({
  id: 'site.seeker.fallen', on: 'site', k: ['영물', '영초', '기연'], who: 'free', age: [14, 80],
  when: x => x.state === 'rumor' && !!seek(x) && seek(x).p.body === '멀쩡',
  ask: '바위틈의 사람',
  text: x => { const s = seek(x); return `${x.sitePlace} ${watery(x) ? '기슭' : '비탈'}에서 나무를 하다 바위틈에 쓰러진 사람을 보았다. ${x.J(x.nm(s.p), '이었')}다. 일행은 보이지 않았고 다리가 바깥으로 꺾여 있었다. "${x.s.k}… 한 걸음만 더 갔으면…"`; },
  opts: [
    { t: '업고 산을 내려온다', hint: '힘이 든다',
      go: function* (x, fx) {
        const s = seek(x); fx.harm(s.p, '다침');
        if (!(fx.check('체력', 50) || x.realm >= 1)) { fx.hurt(1, '사람을 업고 내려오다 굴렀다'); fx.say('비탈에서 둘이 함께 굴렀다. 그래도 끝까지 업고 마을에 닿았다.', 'act'); }
        fx.tie(s.p, '은', '산에서 업어 내려 주었다');
        if (soft(s.p)) { fx.fame(10); fx.say(`${x.J(x.short(s.p), '은는')} 사람을 보내 쌀과 은자를 들려 왔다. "목숨값으로는 모자라지만 받아 주시오."`, 'ok'); fx.money(2); }
        else fx.say(`${x.J(x.short(s.p), '은는')} 고맙다는 말 대신 일행이 어디로 갔는지만 물었다. 그래도 내 이름은 따로 적어 갔다.`, 'muted');
      } },
    { t: '마을로 달려가 그의 일행을 찾는다', hint: '늦으면 다리를 못 쓴다',
      go: function* (x, fx) {
        const s = seek(x);
        if (fx.check('순발', 45)) { fx.harm(s.p, '다침'); fx.tie(s.p, '은', '쓰러진 그를 일행에게 알렸다'); fx.say('주막에서 그의 일행을 찾아 데려갔다. 그들은 들것을 메고 산으로 뛰었다.', 'ok'); }
        else { fx.harm(s.p, '폐인'); fx.say('일행을 찾는 데 하루가 걸렸다. 들것에 실려 내려온 그의 다리는 다시 펴지지 않았다.', 'ng'); }
      } },
    { t: '돈주머니를 챙겨 자리를 뜬다', hint: '그는 내 얼굴을 보았다',
      go: function* (x, fx) { const s = seek(x); fx.money(3); fx.harm(s.p, '폐인'); fx.tie(s.p, '원', '쓰러진 그를 두고 돈주머니를 가져갔다'); fx.later('shut.purse', 2, { p: s.p }); fx.say('주머니는 묵직했다. 등 뒤에서 그가 내 얼굴을 기억하겠다고 소리쳤다. 그 목소리가 산을 내려오는 내내 따라왔다.', 'act'); } },
  ],
});

// ---------- 내 소속 안: 벽에 막힌 장로가 몰래 산에 가려 한다 ----------
E.push({
  id: 'site.person.elderSlip', on: 'person', k: ['마지막 벽'], who: 'member', age: [15, 60],
  when: x => x.p.seat === '장로' && x.p.body === '멀쩡' && !!nearRumor(x, '마지막 벽'),
  ask: '장로의 핑계',
  text: x => { const s = nearRumor(x, '마지막 벽'); return `${x.J(x.short(x.p), '이가')} 나를 뒤뜰로 불렀다. ${x.pn(s.place)}에 ${x.J(s.k, '이가')} 있다는 소문을 그도 들은 것이다. "${headT(x.myF)}께는 내가 약초 캐러 갔다고 해 다오. 위에서 사람을 꾸리면 내 몫은 없다."`; },
  opts: [
    { t: '그대로 둘러대 준다', hint: '거짓말이 들키면 나도 벌을 받는다',
      go: function* (x, fx) {
        if (fx.check('지략', 50)) { fx.tie(x.p, '은', '몰래 산에 갈 길을 터 주었다'); fx.say(`${x.J(headT(x.myF), '이가')} 두 번 물었고 두 번 같은 대답을 했다. 보름 뒤 그는 수척한 얼굴로 돌아와 내 방 문턱에 말린 약초 한 다발을 놓고 갔다.`, 'ok'); }
        else { fx.merit(-10); fx.rep(x.myF.id, -5); fx.tie(x.p, '은', '그를 위해 윗전에게 거짓말까지 해 주었다'); fx.say(`"약초를 캐러 간 사람이 병장기를 메고 갔더냐." ${headT(x.myF)}의 한마디에 말문이 막혔다. 그달 나는 뒷간 청소를 맡았다.`, 'ng'); }
      } },
    { t: x => `${headT(x.myF)}께 사실대로 아뢴다`, hint: '규율은 지키지만 그의 눈 밖에 난다',
      go: function* (x, fx) {
        fx.merit(15);
        if (x.p.nat === '강직') fx.say(`그는 ${headT(x.myF)} 앞에 불려 나와 고개를 숙였다. 나와 눈이 마주치자 짧게 말했다. "네가 옳다."`, 'act');
        else { fx.tie(x.p, '원', '몰래 가려던 일을 윗전에 아뢰었다'); fx.say(`그는 그날부터 나를 보면 길을 돌아갔다. ${x.J(headT(x.myF), '은는')} ${x.myF.n} 이름으로 사람을 꾸려 산에 보냈다.`, 'act'); }
      } },
    { t: '저도 데려가 달라 청한다', hint: '산에는 다른 무리도 있다', if: x => x.realm >= 2,
      go: function* (x, fx) {
        if (hard(x.p)) { fx.say('"짐꾼이 늘면 몫이 준다." 그는 혼자 떠났다. 돌아올 때까지 그 일을 아는 사람은 나뿐이었다.', 'muted'); return; }
        fx.say(`${x.J(x.short(x.p), '과와')} 함께 산에 들었다. 사흘째 되던 밤, 다른 무리의 그림자가 모닥불 쪽으로 다가왔다.`, 'act');
        const r = yield* fx.fight(fx.npc('산을 뒤지던 다른 무리', [0, 2]), '산중의 밤'); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(20); fx.tie(x.p, '은', '산에서 등을 지켜 주었다'); fx.say('그들을 물리쳤지만 산은 끝내 아무것도 내놓지 않았다. 내려오는 길에 그가 처음으로 내 이름을 불렀다.', 'ok'); }
        else { fx.hurt(2, '장로를 따라 산에 들었다가 다쳤다'); fx.say('그가 나를 업고 산을 내려왔다. 한마디도 탓하지 않았다.', 'ng'); }
      } },
  ],
});

// ---------- 나와 은원: 내게 빚진 사람이 그 물건을 쫓는다 ----------
const tieSite = x => (x.w.wg.sites || []).find(s => s.state === 'rumor' && dist(s.place, x.P.place) <= 70 && (s.seek || []).some(k => k.pid === x.p.id));
E.push({
  id: 'site.tie.share', on: 'tie', k: ['은', '의형제', '정'], age: [15, 75],
  when: x => x.p.body === '멀쩡' && x.realm >= 1 && !!tieSite(x),
  ask: '함께 가자는 사람',
  text: x => { const s = tieSite(x); return `${x.J(x.nm(x.p), '이가')} 반가운 얼굴로 찾아왔다. ${x.pn(s.place)}의 ${x.J(s.k, '을를')} 쫓는 길이라 했다. "산에 다른 무리도 들었다더군. 네가 등을 맡아 주면 마음이 놓이겠다."`; },
  opts: [
    { t: '함께 나선다', hint: '다른 무리와 칼을 섞게 된다',
      go: function* (x, fx) {
        const s = tieSite(x);
        const r = yield* fx.fight(fx.npc('산길을 막은 다른 무리', [0, 2]), '산길'); if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(20); WG().help(x.w, s.id, x.p.fid, 0.2); fx.tie(x.p, '은', '산길에서 등을 맡아 주었다'); fx.say(`산길을 막던 자들이 물러갔다. ${x.J(x.short(x.p), '은는')} 여기서부터는 제 몫이라며 나를 돌려보냈다. "이 은혜는 반드시 갚는다."`, 'ok'); }
        else { fx.hurt(2, '산길에서 다른 무리에게 당했다'); fx.harm(x.p, '다침'); fx.say('둘 다 피투성이가 되어 산을 내려왔다. 그는 한동안 칼을 들지 못했다.', 'ng'); }
      } },
    { t: '이번 일은 접으라고 말린다', hint: '그 사람의 성정에 달렸다',
      go: function* (x, fx) {
        const s = tieSite(x);
        if ((x.p.nat === '중용' || x.p.nat === '인선') && (fx.check('풍모', 45) || fx.check('지략', 50))) { s.seek = (s.seek || []).filter(k => k.pid !== x.p.id); fx.say(`"그 산에 든 자들이 어떤 자들인지 들었소?" 한참 말이 없던 그가 술잔을 내려놓았다. "네 말이 맞다. 목숨 걸 일은 아니다."`, 'ok'); }
        else { fx.say(`${x.J(x.short(x.p), '은는')} 웃으며 일어섰다. "네가 걱정할 일이 아니다." 그는 그날 밤 산으로 떠났다.`, 'muted'); }
      } },
    { t: '노자를 보태 준다', hint: '돈이 든다', if: x => rich(x, 2),
      go: function* (x, fx) { const s = tieSite(x); fx.money(-2); WG().help(x.w, s.id, x.p.fid, 0.1); fx.tie(x.p, '은', '노자를 보태 주었다'); fx.say('은자 꾸러미를 건네자 그는 손사래를 치다 받아 넣었다. "돌아오면 첫 술은 내가 산다."', 'act'); } },
  ],
});

// ---------- 거두어 간 뒤: 짐승 탓이라던 일 ----------
E.push({
  id: 'site.dark.witness', on: 'site', age: [15, 80],
  when: x => { const l = lost(x); return x.state === 'taken' && fresh(x, 2) && !!l && l.dark && alive(x.byP) && !isMine(x, x.holderF); },
  ask: '그날 산에 든 사람',
  text: x => { const l = lost(x); return `${x.sitePlace}에서 ${x.J(x.nm(l.p), '이가')} ${l.p.dead ? '주검으로' : '크게 다쳐'} 내려온 일을 두고 사람들은 짐승 탓을 했다. 그날 나는 산 아래 주막에 있었다. 그 집 아우가 내 앞에 앉았다. "그날 산에 든 사람이 형님 일행뿐이었소?"`; },
  opts: [
    { t: '그날 주막을 지나간 얼굴들을 떠올린다', hint: '눈썰미가 있어야 한다',
      go: function* (x, fx) {
        const l = lost(x);
        if (fx.check('수읽기', 55) || fx.check('지략', 60)) { fx.mem('sawDark'); fx.fame(10); if (alive(l.p)) fx.tie(l.p, '은', '그날 본 것을 일러 주었다'); fx.later('site.later.witnessHunt', 1, { p: x.byP }); fx.say(`"그날 해 질 무렵 ${x.J(x.short(x.byP), '이가')} 일행과 함께 산으로 올라가는 것을 보았소." 아우의 얼굴에서 핏기가 가셨다. 그는 말없이 술값을 내고 일어섰다.`, 'act'); }
        else fx.say('주막은 그날도 붐볐다. 떠오르는 얼굴이 없었다. 아우는 고개를 끄덕이고 다른 탁자로 갔다.', 'muted');
      } },
    { t: '아무것도 못 봤다고 한다', hint: '', go: function* (x, fx) { fx.say('아우는 실망한 얼굴로 일어섰다. 그 뒤로 그 일은 정말 짐승 짓으로 굳어졌다.', 'muted'); } },
    { t: x => `${x.J(x.short(x.byP), '을를')} 찾아가 넌지시 떠본다`, hint: '입막음 값이 나올 수도, 칼이 나올 수도 있다',
      go: function* (x, fx) {
        const p = x.byP;
        if (fx.check('수읽기', 50) && !hard(p)) { fx.money(4); fx.mem('hush'); fx.say(`그는 말없이 은자 꾸러미를 탁자에 올렸다. "주막에서 술을 너무 마셨던 모양이군." 나는 꾸러미를 받았다.`, 'act'); }
        else { fx.money(2); fx.mem('hush'); fx.later('site.later.witnessHunt', 1, { p }); fx.say(`그는 웃으며 은자 몇 닢을 던졌다. 웃음 끝에 눈이 웃지 않았다. 돌아오는 길에 누가 따라오는 기척이 났다.`, 'ng'); }
      } },
  ],
});
E.push({
  id: 'site.later.witnessHunt', on: 'later', age: [14, 90],
  when: x => alive(x.p),
  ask: '입을 연 값',
  text: x => `${x.J(x.nm(x.p), '이가')} 나를 찾는다는 말이 들렸다. ${x.has('hush') ? '은자 몇 닢으로는 내 입을 믿을 수 없었던 모양이다.' : '주막에서 입을 연 사람이 누구인지 알아낸 것이다.'} 사흘 뒤 내가 묵는 객잔 앞에 그의 사람들이 자리를 잡았다.`,
  opts: [
    { t: '나가서 맞선다', hint: '목숨이 걸렸다',
      go: function* (x, fx) {
        const r = yield* fx.fight(x.p, '입을 막으러 온 칼', { rel: '원수', opts: { lethal: hard(x.p) } }); if (!x.P.alive) return;
        fx.tie(x.p, '원', '그가 산에서 한 일을 알아냈다');
        if (fx.win(r)) { fx.fame(30); fx.say('그들이 물러갔다. 다만 객잔 주인은 다음 날부터 내게 방을 내주지 않았다.', 'ok'); }
        else { fx.hurt(2, '입막음하러 온 자들에게 당했다'); fx.say('뒷골목에 버려진 채 새벽을 맞았다. 그들이 목숨까지 가져가지 않은 까닭은 알 수 없었다.', 'ng'); }
      } },
    { t: '뒷문으로 빠져 고을을 뜬다', hint: '발이 빨라야 한다',
      go: function* (x, fx) { if (fx.check('순발', 55)) { fx.money(-1); fx.say('짐도 다 챙기지 못하고 새벽 배에 올랐다. 그 고을에는 한동안 발을 들이지 않았다.', 'ok'); } else { fx.hurt(1, '달아나다 붙잡혔다'); fx.say('나루에서 따라잡혔다. 그들은 내 오른손 손가락을 하나하나 밟고 갔다. "다음엔 혀다."', 'ng'); } } },
    { t: '다친 사람의 집안에 몸을 의탁한다', hint: '그 집이 나를 받아 줄지 모른다', if: x => x.has('sawDark'),
      go: function* (x, fx) { fx.fame(10); fx.say('아우가 나를 집으로 들였다. 대문 앞에 칼 찬 사람들이 밤낮으로 섰고, 객잔 앞의 그림자들은 사흘 만에 걷혔다. "형님 일을 말해 준 사람을 내주면 우리 집안 이름이 운다."', 'ok'); } },
  ],
});

// ---------- 소문: 짐승에게 덮어씌운 일 ----------
E.push({
  id: 'site.beast.framed', on: 'site', k: ['영물'], who: 'free', age: [14, 80],
  when: x => x.state === 'rumor' && !!hardSeek(x),
  ask: '외양간의 주검',
  text: x => { const s = hardSeek(x); return `${x.sitePlace} 마을 외양간에서 소들이 목이 뜯겨 죽었다. 사람들은 ${x.J(x.s.k, '이가')} 내려왔다며 들고일어났고, 마침 고을에 든 ${s.f.n}의 사람들이 짐승을 잡아 주겠다며 몰이꾼을 모았다. 품삯은 넉넉하다고 했다.`; },
  opts: [
    { t: '외양간을 살펴본다', hint: '보는 눈이 있어야 한다',
      go: function* (x, fx) {
        const s = hardSeek(x);
        if (fx.check('수읽기', 55) || job(x, 'hunter', 'farm')) { fx.fame(20); fx.tie(s.p, '원', '외양간 일을 들추었다'); fx.say('상처 가장자리가 너무 반듯했다. 짐승 이빨이 아니라 칼끝이었다. 내 말에 마을 어른들이 몰이꾼 명단을 거두었고, 그 무리는 혀를 차며 떠났다.', 'ok'); }
        else fx.say('피 냄새만 진동했다. 무엇이 소를 죽였는지 나로서는 알 수 없었다.', 'muted');
      } },
    { t: '몰이꾼으로 따라나선다', hint: '품삯은 좋지만 산은 험하다',
      go: function* (x, fx) {
        fx.money(2);
        if (fx.check('체력', 50)) fx.say('사흘 동안 징을 치며 골짜기를 훑었다. 짐승은 그림자도 보이지 않았다. 무리는 품삯을 치르고 저희끼리 더 깊은 산으로 들어갔다.', 'act');
        else { fx.hurt(1, '몰이 중에 비탈에서 굴렀다'); fx.say('앞장서라는 말에 비탈로 밀려 올라갔다가 굴렀다. 무리는 나를 두고 올라갔다.', 'ng'); }
      } },
    { t: '어른들에게 서두르지 말자고 한다', hint: '말발이 서야 한다',
      go: function* (x, fx) { if (fx.check('풍모', 50)) { fx.fame(5); fx.say('"짐승이 정말 내려왔다면 발자국이 있어야지요." 어른들이 수군거리다가 몰이를 미루었다.', 'ok'); } else fx.say('"소 잃은 집 앞에서 할 소리냐." 내 말은 고함에 묻혔다.', 'ng'); } },
  ],
});

// ---------- 소문: 영초 자리를 아는 노인 ----------
E.push({
  id: 'site.herb.oldman', on: 'site', k: ['영초'], who: 'free', age: [12, 80],
  when: x => x.state === 'rumor' && !!seek(x),
  ask: '약초꾼 노인',
  text: x => { const s = seek(x); return `이웃 약초꾼 노인은 젊어서 ${x.sitePlace} 벼랑에서 ${x.J(x.s.k, '을를')} 본 적이 있다고 술김에 떠든 일이 있었다. 그 말이 돌고 돌아 ${s.f.n}의 사람들 귀에 들어갔다. 그들이 노인의 집 앞에 진을 치고 앉았다.`; },
  opts: [
    { t: '밤중에 노인을 친척 집으로 빼돌린다', hint: '들키면 나도 붙잡힌다',
      go: function* (x, fx) {
        const s = seek(x);
        if (fx.check('지략', 50) || fx.check('순발', 50)) { fx.fame(10); fx.say('뒷담을 헐어 노인을 업고 나왔다. 아침에 그들은 빈집을 보고 마당의 장독을 깨고 떠났다. 노인은 한 철 뒤에야 돌아왔다.', 'ok'); return; }
        fx.say('뒷담을 넘던 순간 횃불이 비쳤다.', 'act');
        const r = yield* fx.fight(fx.npc(`${s.f.n}의 무사`, [0, 1], s.f.id), '노인 집 뒷담'); if (!x.P.alive) return;
        fx.tie(s.p, '원', '노인을 빼돌리려 했다');
        if (fx.win(r)) fx.say('보초를 쓰러뜨리고 노인을 산길로 보냈다. 내 얼굴은 들켰다.', 'act');
        else { fx.hurt(2, '노인을 빼돌리다 붙잡혔다'); fx.say('노인과 함께 붙잡혀 마당에 꿇려졌다. 노인은 결국 길을 말했다.', 'ng'); }
      } },
    { t: '노인에게 길을 일러 주고 사례를 받으라 권한다', hint: '그 무리가 약속을 지킬지는 모른다',
      go: function* (x, fx) {
        const s = seek(x);
        if (!hard(s.p)) { fx.money(1); fx.tie(s.p, '은', '노인을 설득해 길을 일러 주게 했다'); fx.say(`${x.J(x.short(s.p), '은는')} 노인에게 은자와 쌀을 넉넉히 내렸다. 노인은 그 돈으로 손주 장가를 보냈고, 내게도 한 몫을 떼어 주었다.`, 'ok'); }
        else { fx.later('site.later.guideSilence', 2, { p: s.p, how: 'oldman' }); fx.say('길을 들은 그들은 노인이 다른 데 또 떠들까 봐 손가락을 꺾어 놓고 갔다. 노인은 다시 약초 바구니를 들지 못했다. 떠나며 그들은 내 얼굴도 한참 들여다보았다.', 'ng'); }
      } },
    { t: '그들에게 엉뚱한 벼랑을 일러 준다', hint: '거짓이 들키면 내가 당한다',
      go: function* (x, fx) {
        const s = seek(x);
        if (fx.check('지략', 55)) { fx.fame(5); fx.say('"노인은 늘 동쪽 벼랑 이야기를 했소." 그들은 동쪽 벼랑을 한 달 동안 헤매다가 떠났다. 노인은 내 손을 잡고 오래 놓지 않았다.', 'ok'); }
        else { fx.hurt(1, '거짓 길을 일렀다가 들켰다'); fx.tie(s.p, '원', '거짓 길을 일렀다'); fx.say('사흘 만에 돌아온 그들이 내 집 문을 걷어찼다. "동쪽 벼랑엔 풀 한 포기 없더라."', 'ng'); }
      } },
  ],
});

// ---------- 거두어 간 뒤: 양보한 쪽의 앙금 ----------
E.push({
  id: 'site.yield.grudge', on: 'site', age: [16, 70],
  when: x => { const l = lost(x); return x.state === 'taken' && fresh(x, 4) && !!l && alive(l.p) && !l.dark && x.holderF && x.holderF.alive && !isMine(x, l.f) && !held(x) && ((x.P.wgTies || []).some(t => t.pid === l.p.id) || (!!l.f && dist(l.f.home, x.P.place) <= 70)); }, // 처음 보는 먼 세력 사람이 곳간 털이를 청하지 않는다. 아는 사이거나 그 세력이 내 둘레에 있을 때만(원장 L-A436)
  ask: '물러선 사람의 술',
  text: x => { const l = lost(x), yd = (l.p.past || []).some(r => r.k === '양보' && r.th === x.s.k); return `${x.sitePlace}의 ${x.J(x.s.k, '을를')} ${x.holderF.n}에 내준 ${x.J(x.nm(l.p), '이가')} 그 뒤로 술을 끊지 못했다. 그가 객잔에서 나를 붙들었다. "${yd ? '물러선 건 어른들 뜻이었지 내 뜻이 아니었소.' : '칼에 밀려 내려왔지만 그게 끝은 아니오.'} 그 집 곳간 자물쇠를 아는 사람을 하나 아오."`; },
  opts: [
    { t: '손을 보탠다', hint: '들키면 두 집 사이에 피가 돈다', if: x => !held(x),
      go: function* (x, fx) {
        const l = lost(x);
        if (fx.check('순발', 55)) { fx.money(2); fx.tie(l.p, '은', '곳간을 함께 털었다'); if (alive(x.byP)) fx.wtie(l.p, x.byP, '원', '곳간을 털었다'); fx.say('나는 담 밖에서 망을 보았다. 그가 무엇을 들고 나왔는지는 보지 못했다. 헤어질 때 그는 은자를 내 손에 쥐여 주며 처음으로 웃었다.', 'act'); return; }
        fx.say('곳간 문이 열리기도 전에 경보 종이 울렸다.', 'ng');
        const r = yield* fx.fight(fx.npc(`${x.holderF.n}의 보초`, [0, 2], x.holderF.id), '곳간 담'); if (!x.P.alive) return;
        fx.rep(x.holderF.id, -10); fx.harm(l.p, '다침');
        if (!fx.win(r)) { fx.hurt(2, '남의 곳간을 털다 붙잡혔다'); fx.say('둘 다 붙잡혀 밤새 매를 맞고 새벽에 대문 밖으로 내던져졌다.', 'ng'); } else fx.say('보초를 뚫고 빠져나왔지만 그는 다리에 칼을 맞았다.', 'act');
      } },
    { t: '술잔을 빼앗고 말린다', hint: '그 사람의 성정에 달렸다',
      go: function* (x, fx) {
        const l = lost(x);
        if (!hard(l.p) && fx.check('풍모', 50)) { fx.tie(l.p, '은', '술자리에서 말려 주었다'); fx.say('"진 것은 진 것이오. 도둑질로 되찾으면 그다음엔 이름까지 잃소." 그는 한참 울다가 잠들었다. 이튿날 아침 그는 말없이 짐을 꾸려 떠났다.', 'ok'); }
        else { fx.harm(l.p, '다침'); fx.say('그는 잔을 엎고 나갔다. 보름 뒤 그가 그 집 담을 넘다 붙잡혀 다리가 부러졌다는 말이 들렸다.', 'ng'); }
      } },
    { t: x => `${x.holderF.n}에 귀띔한다`, hint: '그는 나를 원망할 것이다',
      go: function* (x, fx) { const l = lost(x); fx.rep(x.holderF.id, 8); fx.tie(l.p, '원', '곳간 일을 일러바쳤다'); fx.say(`그 집은 곳간 둘레에 보초를 곱절로 세웠다. ${x.J(x.short(l.p), '은는')} 객잔에서 나를 보자 잔을 바닥에 내던졌다.`, 'act'); } },
  ],
});
})(typeof window !== 'undefined' ? window : globalThis);
