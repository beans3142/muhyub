// 세계 사건 — 나와 세계 사람 사이의 은원(on: 'tie'). 은·빚·원·원수·의형제·정, 그리고 그 뒷일(tie.later.*).
// 작성 규칙: docs/v3-world-events.md. 기준 사건: data/wev_core.js
(function (G) {
const E = G.WORLDEVENTS = G.WORLDEVENTS || [];

// ---------- 거드는 것 ----------
const gap = x => x.P.year - x.t.y;                                   // 은원이 생기거나 새로 덧난 뒤 지난 해
const ageOf = (x, p) => x.P.year - (p || x.p).born;                  // 그 사람의 나이
const sameF = x => !!x.P.member && x.p.fid === x.P.member.fid;       // 나와 같은 소속
const soft = p => p.nat === '인선' || p.nat === '중용';
const hot = p => p.nat === '유아' || p.nat === '반골';
const opp = (x, a) => a.a === x.p.fid ? a.b : a.a;                   // 그 세력이 걸린 갈등의 맞은편
const myArc = x => x.P.member ? (x.pArcs || []).find(a => a.a === x.P.member.fid || a.b === x.P.member.fid) || null : null;
const hotArc = x => (x.pArcs || []).slice().sort((a, b) => b.st - a.st)[0] || null;
const foeN = (x, a) => { const f = a && opp(x, a); return f ? x.fn(f) : '저쪽'; };
// 은원의 까닭을 다시 꺼낸다. 까닭 글은 여러 파일에서 주어 없이 「~했다」로 들어오므로, 「~했던 일」로 묶고 은원의 방향(누가 누구에게)을 뒤에 붙여 읽히게 한다
const GENERIC = ['원수가 되었다', '마음을 나눈 사이가 되었다', '의형제를 맺었다', '그 일이 있었다'];
const why = (x, who = '그는') => {
  const t = x.t || {}, d = x.P.year - (t.y || x.P.year), ago = d < 1 ? '얼마 전' : x.ago(t.y);
  const ago0 = (x.P.year - (t.y0 || t.y || x.P.year)) < 1 ? '얼마 전' : x.ago(t.y0 || t.y);
  if (t.k === '정') return `그와는 ${ago0}부터 마음을 나눈 사이였다.`;
  if (t.k === '의형제') return `그와는 ${ago0} 형제의 연을 맺었다.`;
  const w = String(t.why || '').trim().replace(/[.。]+$/, '');
  const de = w && !GENERIC.includes(w) && /다$/.test(w) ? `${ago} ${w.slice(0, -1)}던 일` : '';
  if (t.k === '은') return de ? `${de}을 ${who} 은혜로 여겼다.` : `${ago} ${who} 내게 은혜를 입었다.`;
  if (t.k === '빚') return de ? `${de}로 나는 그에게 빚을 졌다.` : `${ago} 나는 그에게 빚을 졌다.`;
  if (t.k === '원') return de ? `${de}로 ${who} 내게 원한을 품었다.` : `${ago}부터 ${who} 내게 원한을 품었다.`;
  if (t.k === '원수') return de ? `${de}을 나는 잊지 않았다.` : `${ago} 그와 원수가 되었다.`;
  return de ? `${de}이 있었다.` : `${ago} 그 일이 있었다.`;
};
const drop = (x, p, k) => { x.P.wgTies = (x.P.wgTies || []).filter(t => !(t.pid === p.id && t.k === k)); };
const myRep = (x, fx, v) => { if (x.myF) fx.rep(x.myF.id, v); };
const heirOf = x => { try { return (G.WORLDGEN.people(x.w, x.p.fid) || []).filter(q => q.id !== x.p.id && q.seat === '후계' && !q.dead && !q.gone).sort((a, b) => a.born - b.born)[0] || null; } catch (e) { return null; } };
const kin = x => lay(x) ? '제자' : ageOf(x) >= 55 ? '손주' : '아들';
const sib = x => ageOf(x) > x.P.age; // 그가 나보다 손위인가
// 이름 없는 상대. 높은 경지에서 makeNpc가 자리 사람(fid)을 붙이면 fx.fight가 세계 사람으로 잘못 알고 face()가 null을 내므로 fid를 뗀다
const npc = (fx, label, band, fid) => { const n = fx.npc(label, band, fid); if (n && n.fid != null && !n.wp) delete n.fid; return n; };
// 세계 사람과 직접 붙는다. 경지 차가 크면 fx.fight가 그 세력 무사를 대신 세우므로, 그때는 그렇다고 먼저 보여 주고 r.self로 알린다
function* duel(x, fx, p, why, o) {
  const self = p.realm <= x.P.realm + 1;
  if (!self) fx.say(`${x.J(x.short(p), '은는')} 칼을 뽑지 않았다. 곁에 선 ${x.fn(p.fid)} 무사가 대신 나섰다.`, 'act');
  const r = yield* fx.fight(p, why, o);
  r.self = self && !!(r.n && r.n.wp === p.id);
  return r;
}
const lay = x => x.pf && (x.pf.rel === '불' || x.pf.rel === '도'); // 출가한 사람
// 맞은편이 있는 갈등(내 소속이 걸린 것 먼저, 없으면 가장 뜨거운 것). 맞은편 없는 갈등으로 「저쪽과 맞선다」가 되지 않게
const feudArc = x => { const m = myArc(x); if (m && opp(x, m)) return m; return (x.pArcs || []).filter(a => opp(x, a)).sort((a, b) => b.st - a.st)[0] || null; };

// ================= 은: 그가 내게 진 은혜 =================

// 은혜를 갚겠다는 함이 하필 두 집이 다툴 때 왔다
E.push({
  id: 'tie.owe.gift', on: 'tie', k: ['은'], who: 'member', age: [15, 80],
  when: x => !sameF(x) && !!myArc(x) && gap(x) >= 1 && x.p.body === '멀쩡',
  ask: '문 앞의 함',
  text: x => `${x.J(x.nm(x.p), '이가')} 사람을 시켜 ${x.myF.n} 문 앞에 옻칠한 함 하나를 두고 갔다. ${why(x)} 함 위에는 그때 은혜를 이제 갚는다는 글이 붙어 있었다. 하필 두 집 사이에 ${myArc(x).st >= 2 ? '칼이 오가는' : '말이 험해진'} 때였다.`,
  opts: [
    { t: '함을 들고 어른께 간다', hint: '숨길 것이 없으면 의심도 없다',
      go: function* (x, fx) {
        const a = myArc(x);
        if (x.p.nat === '강직' || x.p.nat === '인선') { drop(x, x.p, '은'); myRep(x, fx, 4); fx.say(`어른이 함을 열었다. 은자 몇 덩이와 반듯한 글씨의 편지뿐이었다. "저쪽에도 셈이 바른 사람이 있구나." 어른은 함을 내게 도로 밀어 주었다.`, 'ok'); }
        else { fx.help(0.15, x.myF.id, a); myRep(x, fx, 6); fx.merit(15); fx.mem('tieGiftMap'); fx.say(`은자 밑에 접힌 종이가 깔려 있었다. ${x.pf.n} 사람들이 밤에 도는 길이 그려져 있었다. 어른은 한참 말이 없다가 종이를 품에 넣었다. "이 함은 본 적 없는 것으로 하자."`, 'act'); }
      } },
    { t: '함을 사양하고 돌려보낸다', hint: '받지 않는 것도 말이 된다',
      go: function* (x, fx) {
        if (hot(x.p)) { fx.tie(x.p, '원', '갚으러 보낸 함을 문전에서 돌려보냈다'); fx.say(`함을 지고 간 사람이 빈손으로 다시 왔다. "주인께서 웃으시더니 함을 마당에 내던지셨습니다. 갚을 기회도 안 주는 은인은 처음 본다고요."`, 'ng'); }
        else fx.say(`며칠 뒤 짧은 답이 왔다. "알겠소. 갚을 날은 따로 오겠지요." 글씨가 처음 편지보다 한결 부드러웠다.`, 'muted');
      } },
    { t: '밤에 몰래 열어 본다', hint: '지략이 모자라면 들킨다',
      go: function* (x, fx) {
        if (fx.check('지략', 55)) { fx.money(6); drop(x, x.p, '은'); fx.say(`은자 꾸러미를 꺼내 내 짐 속에 묻었다. 빈 함은 장작더미에 넣었다. 다음 날 아침 아무도 함 이야기를 꺼내지 않았다.`, 'muted'); }
        else { myRep(x, fx, -8); fx.merit(-10); fx.say(`함 뚜껑을 여는 순간 등 뒤에서 기침 소리가 났다. 야경을 돌던 사형이었다. "다투는 집에서 온 물건을 밤에 혼자 연다라." 이튿날 내 이름이 장로들 입에 올랐다.`, 'ng'); }
      } },
  ],
});

// 은혜를 원하지 않던 방식으로 갚는다
E.push({
  id: 'tie.owe.unwanted', on: 'tie', k: ['은'], age: [14, 80],
  when: x => gap(x) >= 1 && x.p.body === '멀쩡' && (hot(x.p) || ['사', '마', '암'].includes(x.pf.t)),
  ask: '갚는 방식',
  text: x => `${x.J(x.nm(x.p), '은는')} 내 일을 제 일처럼 여긴다고 했다. ${why(x)} 오늘 아침, 지난달 장터에서 내게 시비를 걸던 왈짜가 다리가 꺾인 채 개울가에서 발견되었다. 곁에 ${x.pf.n}의 표식을 새긴 비수가 꽂혀 있었다.`,
  opts: [
    { t: '찾아가 고맙다고 한다', hint: '갚음을 받으면 셈이 끝난다',
      go: function* (x, fx) {
        drop(x, x.p, '은'); fx.infamy(10);
        if (x.p.nat === '유아') fx.say(`그는 비수를 닦으며 웃었다. "다리로 끝난 건 그놈 운이오. 다음엔 목을 가져다드리지." 돌아오는 길에 장터 사람들이 내 앞에서 길을 비켰다.`, 'act');
        else fx.say(`${x.J(x.short(x.p), '은는')} 술잔을 내밀었다. "그럼 이걸로 셈은 끝난 거요." 그날부터 장터 사람들이 나를 보면 목소리를 낮췄다.`, 'muted');
      } },
    { t: '이런 식으로 갚지 말라고 따진다', hint: '성정에 따라 받아들이는 말이 다르다',
      go: function* (x, fx) {
        if (x.p.nat === '유아') { drop(x, x.p, '은'); fx.tie(x.p, '원', '갚은 은혜를 두고 그를 나무랐다'); fx.say(`그의 얼굴에서 웃음이 지워졌다. "빚을 갚았더니 훈계가 돌아오는군." 그는 비수를 거두어 갔고, 다시는 내 일을 묻지 않았다.`, 'ng'); }
        else if (x.p.nat === '강직') { fx.tie(x.p, '은', '갚는 법을 바로잡아 주었다'); fx.say(`그는 한참 바닥을 보았다. "내가 짧았소." 이튿날 그가 왈짜의 집에 약값을 두고 갔다는 말이 들렸다.`, 'ok'); }
        else fx.say(`그는 어깨를 으쓱했다. "까다로운 은인이로군. 그럼 다음엔 당신 방식대로 하리다." 그가 내게 진 빚은 그대로인 듯했다.`, 'muted');
      } },
    { t: '다친 왈짜에게 의원을 붙여 준다', hint: '돈이 든다', if: x => (x.P.wealth || 0) >= 2,
      go: function* (x, fx) {
        fx.money(-2);
        if (fx.check('성품', 50)) { fx.fame(10); fx.say(`왈짜의 늙은 어미가 문밖까지 따라 나와 절을 했다. 왈짜는 끝내 고개를 들지 않았지만, 그 뒤로 장터에서 나를 피해 다녔다.`, 'ok'); }
        else fx.say(`왈짜는 약 사발을 엎었다. "네가 시킨 일 아니냐." 의원은 약값만 받고 돌아갔다.`, 'ng');
      } },
  ],
});

// 은혜 입은 사람이 쫓기다 나를 찾아왔다
E.push({
  id: 'tie.owe.shelter', on: 'tie', k: ['은'], age: [15, 85],
  when: x => gap(x) >= 1 && (x.p.body !== '멀쩡' || (x.pArcs || []).some(a => a.st >= 2)),
  ask: '피 묻은 손님',
  text: x => { const a = hotArc(x); return `개가 짖다가 뚝 그쳤다. 등잔을 들고 나가 보니 ${x.J(x.nm(x.p), '이가')} 문설주에 기대서 개의 입을 손으로 감싸 쥐고 있었다. ${x.p.body !== '멀쩡' ? '옷이 피에 젖어 있었다.' : '머리가 풀어지고 신이 한 짝뿐이었다.'} ${why(x)} "${a ? `${foeN(x, a)} 사람들이 나를 쫓고 있소.` : '나를 쫓는 자들이 있소.'} 기댈 데가 여기밖에 없었소."`; },
  opts: [
    { t: '들여서 숨긴다', hint: '들키면 쫓는 자들과 칼을 섞는다',
      go: function* (x, fx) {
        const a = hotArc(x), f = a ? opp(x, a) : null;
        if (f && x.P.member && f === x.P.member.fid) myRep(x, fx, -10);
        if (fx.check('지략', 50) || fx.check('순발', 50)) {
          if (x.p.body === '다침') fx.heal(x.p);
          if (x.p.nat === '강직' || x.p.nat === '인선') { drop(x, x.p, '은'); fx.tie(x.p, '의형제', '쫓기던 그를 숨겨 주었다'); fx.say(`쫓는 자들은 마당만 둘러보고 갔다. 새벽에 ${x.J(x.short(x.p), '은는')} 내 손을 잡았다. "은혜를 두 번 입었으면 은인이 아니라 형제요."`, 'ok'); }
          else { fx.tie(x.p, '은', '쫓기던 그를 숨겨 주었다'); fx.say(`쫓는 자들은 마당만 둘러보고 갔다. ${x.J(x.short(x.p), '은는')} 날이 밝기 전에 떠나며 한마디만 남겼다. "이건 꼭 갚겠소."`, 'ok'); }
          fx.later('tie.later.repaid', 2, { p: x.p });
        } else {
          fx.say('횃불이 담장을 넘어왔다. 숨긴 자리가 들킨 것이다.', 'act');
          const r = yield* fx.fight(npc(fx, `${f ? x.fn(f) + '의 ' : ''}추격대`, [0, 1], f), '숨긴 사람을 지키는 밤', { opts: { lethal: true } });
          if (!x.P.alive) return;
          if (fx.win(r)) { fx.fame(15); fx.tie(x.p, '은', '쫓는 자들을 막아 주었다'); fx.later('tie.later.repaid', 2, { p: x.p }); fx.say(`추격대가 물러났다. ${x.J(x.short(x.p), '은는')} 부서진 문짝 너머로 고개를 숙이고 어둠 속으로 사라졌다.`, 'ok'); }
          else { fx.harm(x.p, '다침'); fx.hurt(1, '숨긴 사람을 지키다 다쳤다'); fx.say(`추격대가 그를 끌고 나갔다. 끌려가면서도 그는 나를 돌아보며 고개를 저었다. 나를 탓하지 말라는 뜻 같았다.`, 'ng'); }
        }
      } },
    { t: '약과 노잣돈만 쥐여 보낸다', hint: '',
      go: function* (x, fx) {
        fx.money(-1);
        if (x.p.nat === '반골' || x.p.nat === '유아') fx.say(`그는 돈주머니를 받아 쥐고 피식 웃었다. "은인이 이 정도면 됐지." 문을 나서는 걸음이 빨랐다.`, 'muted');
        else fx.say(`그는 고맙다는 말만 되풀이하고 떠났다. 새벽 안개 속으로 ${x.p.body !== '멀쩡' ? '절뚝이는' : '서두르는'} 발소리가 오래 들렸다.`, 'muted');
      } },
    { t: '쫓는 자들에게 넘긴다', hint: '그쪽 세력엔 면이 서지만 원한이 남는다',
      go: function* (x, fx) {
        const a = hotArc(x), f = a ? opp(x, a) : null;
        drop(x, x.p, '은'); fx.tie(x.p, '원', '쫓기던 그를 쫓는 자들에게 넘겼다');
        if (f) fx.rep(f, 8);
        const cult = f && (x.w.F[f] || {}).t === '마';
        fx.harm(x.p, cult ? '폐인' : '다침');
        fx.say(`${f ? x.fn(f) + ' 사람들' : '쫓는 자들'}이 그를 묶어 데려갔다. ${cult ? '그들은 그 자리에서 그의 단전을 쳤다. 약한 자는 살 자격이 없다고 했다.' : '그는 끌려가면서 한 번도 나를 보지 않았다.'}`, 'ng');
      } },
  ],
});

// 은인에게 마음이 간다
E.push({
  id: 'tie.owe.heart', on: 'tie', k: ['은'], age: [17, 45],
  when: x => gap(x) >= 1 && ageOf(x) <= 42 && x.p.nat !== '유아' && x.p.seat !== '수장' && !lay(x) && !x.tieTo(x.p.id, '정'),
  ask: '은인이라서',
  text: x => `${x.J(x.nm(x.p), '이가')} 이런저런 핑계로 자주 찾아왔다. ${why(x)} 그 뒤로 내 앞에서 말끝을 흐리는 일이 잦았다. 오늘은 손수 빚었다는 술 한 병을 탁자에 놓고 아무 말 없이 창밖만 보았다.`,
  opts: [
    { t: '마음을 받는다', hint: '두 집 사이가 험하면 짐이 된다',
      go: function* (x, fx) {
        drop(x, x.p, '은'); fx.tie(x.p, '정', '은혜가 마음이 되었다'); fx.face(x.p, '마음에 둔 사람');
        if (myArc(x)) fx.say(`그가 술잔을 채우다 손을 멈췄다. "${x.pf.n} 사람과 ${x.myF.n} 사람이라니, 어른들이 알면 둘 다 무사하지 못할 거요." 그래도 그는 잔을 거두지 않았다.`, 'act');
        else if (x.p.nat === '강직') fx.say(`그의 얼굴이 귀까지 붉어졌다. "그럼 정식으로 어른들께 말씀드리겠소. 숨어서 만나는 건 내 성미에 맞지 않소."`, 'ok');
        else if (x.p.nat === '반골') fx.say(`그는 술병을 들어 그대로 들이켰다. "남들 눈은 신경 쓰지 맙시다. 처음부터 남 눈 보며 살지 않았잖소."`, 'ok');
        else fx.say(`그는 처음으로 소리 내어 웃었다. 술병이 비는 동안 창밖으로 달이 한 뼘쯤 기울었다.`, 'ok');
      } },
    { t: '은혜는 은혜로 두자고 한다', hint: '',
      go: function* (x, fx) {
        if (x.p.nat === '반골') { drop(x, x.p, '은'); fx.tie(x.p, '원', '건넨 마음을 은혜로 덮었다'); fx.say(`그는 술병을 도로 집어 들었다. "은혜라. 그 말 참 편리하군." 문이 거칠게 닫혔다.`, 'ng'); }
        else fx.say(`그는 오래 잔을 내려다보다 고개를 끄덕였다. "그래야겠지요." 술병은 두고 갔다. 그 뒤로 찾아오는 발길이 뜸해졌다.`, 'muted');
      } },
    { t: '농담으로 넘긴다', hint: '수읽기가 있어야 속을 안다',
      go: function* (x, fx) {
        if (fx.check('수읽기', 50)) { fx.mem('tieHeartSeen'); fx.say(`웃으며 잔을 받았지만 그의 손끝이 떨리는 것을 보았다. 오늘은 모른 척하기로 했다. 그도 내가 안다는 것을 아는 눈치였다.`, 'muted'); }
        else fx.say(`내가 웃자 그도 따라 웃었다. 그날 그는 술병을 들고 돌아갔다. 무슨 말을 하러 왔었는지는 끝내 듣지 못했다.`, 'muted');
      } },
  ],
});

// 은혜를 갚을 길이 없으니 형제를 맺자 한다
E.push({
  id: 'tie.owe.oath', on: 'tie', k: ['은'], age: [16, 75],
  when: x => gap(x) >= 2 && x.p.body === '멀쩡' && Math.abs(x.p.realm - x.P.realm) <= 2 && !x.tieTo(x.p.id, '의형제'),
  ask: '향 세 대',
  text: x => `마당을 쓸고 있는데 담 너머로 술동이가 먼저 넘어왔다. 그다음에 ${x.J(x.nm(x.p), '이가')} 삶은 닭을 들고 문으로 들어왔다. 소매에서 향 세 대가 나왔다. ${why(x)} "갚을 길이 보이지 않으니 차라리 형제가 됩시다. 형제끼리는 갚고 말고가 없지 않소."${myArc(x) ? ` 두 집이 서로 칼끝을 겨누는 때였다.` : ''}`,
  opts: [
    { t: '향을 피우고 절을 올린다', hint: '',
      go: function* (x, fx) {
        drop(x, x.p, '은'); fx.tie(x.p, '의형제', '향을 피우고 형제를 맺었다'); fx.face(x.p, '의형제');
        if (myArc(x)) myRep(x, fx, -6);
        if (x.p.nat === '유아') fx.say(`그는 칼끝으로 손바닥을 긋고 피를 술에 떨궜다. "이제 배신하면 서로의 칼에 죽는 거요." 그가 먼저 잔을 비웠다.`, 'act');
        else fx.say(`향 연기가 처마 밑으로 올라갔다. ${x.J(x.short(x.p), '이가')} ${sib(x) ? '"아우"' : '"형님"'} 하고 불렀다. 낯선 말인데 이상하게 귀에 붙었다.${myArc(x) ? ' 며칠 뒤 장로가 그 일을 물었다.' : ''}`, 'ok');
      } },
    { t: '형제는 사양하고 술만 받는다', hint: '',
      go: function* (x, fx) {
        if (x.p.nat === '유아') { drop(x, x.p, '은'); fx.tie(x.p, '원', '내민 형제의 손을 물렸다'); fx.say(`그는 닭다리를 뜯다 말고 상을 밀었다. "사람 손을 이렇게 무안하게 하는군." 술동이는 그가 도로 들고 갔다.`, 'ng'); }
        else fx.say(`그는 잠깐 서운한 얼굴을 했다가 이내 웃었다. "그럼 은인으로 모시지요. 그것도 나쁘지 않소." 술동이가 바닥날 때까지 둘이 마셨다.`, 'muted');
      } },
    { t: '조건을 건다: 내 사문에는 칼을 들지 말 것', hint: '성정에 따라 받기도 하고 성내기도 한다',
      if: x => !!x.P.member && !sameF(x),
      go: function* (x, fx) {
        if (hot(x.p)) fx.say(`"형제에게 조건이라니." 그는 향을 꺾어 버렸다. 은혜는 그대로 남았지만 그 자리의 술맛은 다 사라졌다.`, 'ng');
        else { drop(x, x.p, '은'); fx.tie(x.p, '의형제', '사문에 칼을 들지 않기로 하고 형제를 맺었다'); fx.mem('tieOathNoBlade'); fx.face(x.p, '의형제'); fx.say(`${x.J(x.short(x.p), '은는')} 망설이지 않았다. "${x.myF.n} 사람에게 내가 칼을 뽑는 날은 없을 거요." 그 말을 하고 나서야 그는 향에 불을 붙였다.`, 'ok'); }
      } },
  ],
});

// ================= 빚: 내가 그에게 진 은혜 =================

// 빚을 받으러 왔다: 그 집 싸움에 함께 서 달라
E.push({
  id: 'tie.debt.feud', on: 'tie', k: ['빚'], age: [15, 70],
  when: x => gap(x) >= 1 && !!feudArc(x),
  ask: '받으러 온 빚',
  text: x => { const a = feudArc(x), mine = x.P.member && opp(x, a) === x.P.member.fid; return `${x.J(x.nm(x.p), '이가')} 묵은 빚을 받으러 왔다. ${why(x)} ${x.J(x.pf.n, '이가')} ${x.J(foeN(x, a), '과와')} ${a.whyT || '땅'} 일로 맞서는 중이었다.${mine ? ' 맞은편이 바로 내가 몸담은 곳이었다.' : ''} "이번 결판에 내 곁에 서 주시오."`; },
  opts: [
    { t: '그의 곁에 선다', hint: '빚은 갚지만 피를 본다',
      go: function* (x, fx) {
        const a = feudArc(x), f = opp(x, a);
        if (x.P.member && f === x.P.member.fid) { myRep(x, fx, -15); fx.merit(-10); }
        const r = yield* fx.fight(npc(fx, `${f ? x.fn(f) + '의 ' : ''}무사`, [0, 1], f), a.whyT || '빚을 갚는 싸움', { opts: { lethal: a.st >= 2 } });
        if (!x.P.alive) return;
        drop(x, x.p, '빚');
        if (fx.win(r)) { fx.help(0.2, x.p.fid, a); fx.fame(20); fx.tie(x.p, '은', '결판에 함께 섰다'); fx.say(`맞은편 줄이 무너졌다. ${x.J(x.short(x.p), '이가')} 피 묻은 손으로 내 손을 잡았다. "이제 내가 갚을 차례가 되었군."`, 'ok'); }
        else { fx.hurt(1, '빚을 갚으러 나섰다가 다쳤다'); fx.say(`밀려났다. 그래도 ${x.J(x.short(x.p), '은는')} 나를 업어 나오며 말했다. "섰으면 된 거요. 빚은 이걸로 끝이오."`, 'ng'); }
      } },
    { t: '이번 싸움만은 사양한다', hint: '빚은 남는다',
      go: function* (x, fx) {
        if (soft(x.p)) fx.say(`그는 한숨을 쉬었다. "당신 처지도 있겠지. 빚은 다음에 받겠소." 돌아가는 등이 조금 굽어 보였다.`, 'muted');
        else if (x.p.nat === '강직') { fx.tie(x.p, '원', '빚을 받으러 갔을 때 외면했다'); fx.say(`"빚진 사람이 말이 많군." 그는 그 말만 남기고 돌아섰다. 다시는 내 이름을 부르지 않았다.`, 'ng'); }
        else { fx.tie(x.p, '원', '빚을 받으러 갔을 때 외면했다'); fx.infamy(8); fx.say(`그는 웃으며 돌아갔다. 한 달이 못 가 내가 은혜를 모르는 자라는 말이 그쪽 장터에 퍼졌다.`, 'ng'); }
      } },
    { t: '돈으로 대신 갚겠다고 한다', hint: '셈을 돈으로 받는 사람만 받는다', if: x => (x.P.wealth || 0) >= 5,
      go: function* (x, fx) {
        if (soft(x.p)) { fx.money(-5); drop(x, x.p, '빚'); fx.say(`그는 은자를 세어 보지도 않고 허리에 찼다. "싸움엔 사람 손보다 쌀이 더 필요할 때도 있지. 셈은 끝났소."`, 'ok'); }
        else if (x.p.nat === '강직') fx.say(`그는 돈주머니를 밀어냈다. "은혜를 은자로 셈하자는 거요?" 그는 혼자 돌아갔다. 빚은 그대로 남았다.`, 'ng');
        else { fx.tie(x.p, '원', '진 은혜를 은자로 셈하려 했다'); fx.say(`그는 돈주머니를 받아 내 발치에 쏟았다. 은자가 흙바닥에 굴렀다. "주워 담으시오. 그게 당신 값이오."`, 'ng'); }
      } },
  ],
});

// 쫓기는 그의 제자(아들)를 숨겨 달라
E.push({
  id: 'tie.debt.hide', on: 'tie', k: ['빚'], age: [16, 80],
  when: x => gap(x) >= 1 && (x.pArcs || []).some(a => (a.st >= 1 || a.k === '피값') && opp(x, a)),
  ask: '광 속의 아이',
  text: x => { const a = (x.pArcs || []).find(a => (a.st >= 1 || a.k === '피값') && opp(x, a)); return `한밤에 ${x.J(x.nm(x.p), '이가')} 앳된 사내 하나를 데리고 왔다. ${why(x)} "${x.pf.cat === '세가' ? '내 막내아들이오' : '내 막내 제자요'}. 싸움 통에 ${foeN(x, a)} 사람을 베었소. 저쪽이 고을을 뒤지고 있으니, 당신 집이라면 아무도 들추지 않을 거요."`; },
  opts: [
    { t: '숨겨 준다', hint: '들키면 추격대와 칼을 섞는다',
      go: function* (x, fx) {
        const a = (x.pArcs || []).find(a => (a.st >= 1 || a.k === '피값') && opp(x, a)), f = opp(x, a);
        let ok = fx.check('지략', 50) || fx.check('순발', 50);
        if (!ok) {
          fx.say('사흘째 되던 날 추격대가 광 문을 걷어찼다.', 'act');
          const r = yield* fx.fight(npc(fx, `${x.fn(f)}의 추격대`, [0, 1], f), '광 앞에서', { opts: { lethal: true } });
          if (!x.P.alive) return;
          if (fx.win(r)) { ok = true; fx.fame(10); fx.rep(f, -8); }
          else { fx.hurt(1, '숨긴 아이를 지키다 다쳤다'); fx.say(`추격대가 아이를 끌고 갔다. ${x.J(x.short(x.p), '은는')} 소식을 듣고도 나를 탓하지 않았다. 다만 그 뒤로 웃는 얼굴을 보지 못했다.`, 'ng'); return; }
        }
        drop(x, x.p, '빚'); fx.tie(x.p, '은', '쫓기던 아이를 숨겨 주었다');
        fx.later('tie.later.hiddenSon', 3, { p: x.p, of: f, wild: hot(x.p) });
        fx.say(`보름 뒤 아이는 소금 수레 밑에 숨어 고을을 빠져나갔다. ${x.J(x.short(x.p), '은는')} 고개를 깊이 숙였다. "이제 빚은 내 쪽이오."`, 'ok');
      } },
    { t: '사정부터 묻는다', hint: '수읽기가 있어야 말 뒤를 본다',
      go: function* (x, fx) {
        if (!fx.check('수읽기', 55)) { fx.say(`"지금 그걸 따질 때요?" 그는 아이를 데리고 다른 집 문을 두드리러 갔다. 빚은 그대로 남았다.`, 'muted'); return; }
        if (hot(x.p)) {
          fx.say(`아이의 말이 자꾸 엇갈렸다. 술에 취해 먼저 칼을 뽑은 것은 이 아이였다. 숨겨 줄 수 없다고 하자 ${x.J(x.short(x.p), '이가')} 이를 갈았다.`, 'act');
          if (x.p.nat === '유아') { drop(x, x.p, '빚'); fx.tie(x.p, '원', '쫓기는 아이를 내치고 훈계했다'); }
        } else {
          drop(x, x.p, '빚'); fx.tie(x.p, '은', '쫓기던 아이를 숨겨 주었다'); const a0 = (x.pArcs || []).find(a => (a.st >= 1 || a.k === '피값') && opp(x, a)); fx.later('tie.later.hiddenSon', 3, { p: x.p, of: a0 ? opp(x, a0) : null, wild: false });
          fx.say(`아이는 떨면서 다 털어놓았다. 저쪽이 먼저 함께 있던 동무의 목을 졸랐고, 아이는 그 손을 떼어 내려다 칼을 썼다. 그날 밤 광 문을 열어 주었다.`, 'ok');
        }
      } },
    { t: '돌려보낸다', hint: '',
      go: function* (x, fx) {
        fx.tie(x.p, '원', '쫓기는 아이를 문밖에 세워 두었다');
        fx.say(`문을 닫았다. 사흘 뒤 강가에서 아이가 붙잡혔다는 말이 들렸다. ${x.J(x.short(x.p), '은는')} 그 뒤로 내 이름이 나오면 자리를 떴다.`, 'ng');
      } },
  ],
});

// 이름이 난 내게 보증을 서 달라
E.push({
  id: 'tie.debt.vouch', on: 'tie', k: ['빚'], age: [18, 80],
  when: x => gap(x) >= 1 && x.p.body === '멀쩡' && ((x.P.fame || 0) >= 60 || (x.pArcs || []).some(a => a.pa === x.p.id || a.pb === x.p.id)),
  ask: '보증',
  text: x => `${x.J(x.nm(x.p), '이가')} 사람을 보내 나를 불렀다. ${why(x)} 그가 맡아 지키던 ${x.pf.n} 곳간에서 은자가 사라졌고, 의심이 그에게 쏠렸다. ${(x.P.fame || 0) >= 60 ? '이름이 알려진 내가' : '그를 오래 보아 온 내가'} 그의 됨됨이를 보증해 주기를 바랐다.`,
  opts: [
    { t: '그의 됨됨이를 보증한다', hint: '보증한 말은 내 이름에 남는다',
      go: function* (x, fx) {
        drop(x, x.p, '빚');
        if (x.p.nat === '강직' || x.p.nat === '인선') { fx.fame(10); fx.tie(x.p, '은', '누명을 썼을 때 보증을 서 주었다'); fx.say(`내 말이 끝나자 그쪽 어른들의 눈빛이 풀렸다. 한 달 뒤 곳간지기 하나가 은자를 들고 도망치다 잡혔다. ${x.J(x.short(x.p), '은는')} 내 손을 오래 놓지 않았다.`, 'ok'); }
        else if (x.p.nat === '중용') fx.say(`어른들은 내 말을 받아들였다. 몇 달 뒤 그가 사라진 은자를 슬그머니 채워 넣었다는 말이 들렸다. 잠시 빌린 것이었다고 했다. 빚은 갚았지만 뒷맛이 썼다.`, 'muted');
        else { fx.infamy(15); fx.rep(x.p.fid, -5); fx.say(`석 달 뒤 그의 처소 마루 밑에서 은자가 나왔다. 사람들은 그보다 나를 더 오래 입에 올렸다. 보증 선 자가 눈이 없었다고.`, 'ng'); }
      } },
    { t: '먼저 장부를 살핀다', hint: '지략이나 학식이 있어야 한다',
      go: function* (x, fx) {
        if (!(fx.check('지략', 55) || fx.check('학식', 55))) { fx.say(`장부는 일부러 흐트러 놓은 것처럼 어지러웠다. 사흘을 붙들고도 아무것도 가려내지 못했다. ${x.J(x.short(x.p), '은는')} 그동안 말없이 기다렸다.`, 'muted'); return; }
        drop(x, x.p, '빚');
        if (!hot(x.p)) { fx.fame(20); fx.tie(x.p, '은', '장부를 뒤져 누명을 벗겨 주었다'); fx.say(`장부 끝에 같은 손으로 고친 숫자 자리가 여럿 있었다. 고친 사람은 곳간 서기였다. 어른들 앞에서 장부를 펼치자 의심이 한순간에 방향을 틀었다.`, 'ok'); }
        else if (x.p.nat === '반골') { fx.mem('tieKnowsTheft'); fx.say(`고친 자리를 따라가니 끝에 그의 도장이 있었다. 그는 장부를 덮으며 웃었다. "알았으면 입만 다물어 주시오. 빚은 그걸로 쳐 드리리다."`, 'act'); }
        else { fx.tie(x.p, '원', '감춘 일을 장부로 들추었다'); fx.say(`고친 자리를 따라가니 끝에 그의 도장이 있었다. 장부를 내밀자 그의 눈이 차갑게 식었다. "은혜를 이렇게 갚는군."`, 'ng'); }
      } },
    { t: '이 일에는 끼지 않는다', hint: '',
      go: function* (x, fx) {
        if (x.p.nat === '강직') { fx.tie(x.p, '원', '누명을 썼을 때 외면했다'); fx.say(`그는 끝내 혼자 어른들 앞에 섰다. 누명은 벗었지만, 그 뒤로 길에서 마주쳐도 나를 보지 않았다.`, 'ng'); }
        else fx.say(`그는 다른 보증인을 구했다. 일이 어떻게 끝났는지는 바람결에 들었다. 빚은 그대로 남았다.`, 'muted');
      } },
  ],
});

// 늙고 병든 은인의 마지막 부탁
E.push({
  id: 'tie.debt.deathbed', on: 'tie', k: ['빚'], age: [14, 90],
  when: x => gap(x) >= 1 && (ageOf(x) >= 60 || x.p.body === '폐인' || x.p.body === '중독'),
  ask: '마른 손',
  text: x => `${x.J(x.nm(x.p), '이가')} ${x.p.body === '폐인' ? '단전이 무너진 뒤로' : x.p.body === '중독' ? '독이 든 뒤로' : '나이가 들어'} 자리에서 일어나지 못한다는 말이 들렸다. ${why(x)} 찾아가니 그는 마른 손으로 내 소매를 잡았다. "갚을 생각은 말게. 다만 내 뒤에 남는 아이들을 가끔 들여다봐 주게."`,
  opts: [
    { t: '그러겠다고 약속한다', hint: '약속은 그 뒤 사람에게 이어진다',
      go: function* (x, fx) {
        drop(x, x.p, '빚'); const h = heirOf(x);
        if (h) fx.later('tie.later.heir', 2, { p: x.p, p1: h, k: '빚' });
        if (!x.p.fixed && (ageOf(x) >= 70 || x.p.body === '폐인')) { fx.harm(x.p, '죽음'); fx.say(`그는 그 말을 듣고서야 손을 놓았다. 사흘 뒤 그는 잠든 채 숨을 거두었다. 장례 자리에서 ${h ? x.J(x.short(h), '이가') : '그 집 사람들이'} 내게 따로 절을 했다.`, 'act'); }
        else fx.say(`그는 고개를 끄덕이고 눈을 감았다. 그 겨울을 넘길 수 있을지 아무도 몰랐지만, 그의 숨소리는 처음보다 고르게 들렸다.`, 'muted');
      } },
    { t: '이름난 의원을 데려온다', hint: '돈이 든다. 늙음은 의원도 못 고친다', if: x => (x.P.wealth || 0) >= 4,
      go: function* (x, fx) {
        fx.money(-4); drop(x, x.p, '빚'); fx.tie(x.p, '은', '앓을 때 의원과 약값을 댔다');
        if (x.p.body === '중독' && fx.check('학식', 45)) { fx.heal(x.p); fx.say(`의원이 사흘 밤을 새워 독을 뽑았다. 나흘째 아침 그는 죽 한 그릇을 다 비우고 나를 불렀다. "이러면 빚이 거꾸로 되지 않나."`, 'ok'); }
        else fx.say(`의원은 맥을 짚고 오래 말이 없었다. "편히 해 드리는 것까지입니다." 그래도 그는 그 약을 먹은 날부터 밤에 덜 앓았다.`, 'muted');
      } },
    { t: '대답을 피하고 약값만 보낸다', hint: '',
      go: function* (x, fx) {
        fx.mem('tieMissedDeathbed'); const h = heirOf(x);
        if (h) fx.later('tie.later.heir', 3, { p: x.p, p1: h, k: '원' });
        fx.say(`대답을 하지 못하고 물러 나왔다. 그 뒤로 인편에 약값만 보냈다. 돌아온 심부름꾼 말로는 그 집 젊은이가 돈주머니를 한참 들여다보다 받았다고 했다.`, 'muted');
      } },
  ],
});

// ================= 원: 그가 내게 품은 원한 =================

// 가는 곳마다 내 험담을 한다
E.push({
  id: 'tie.grudge.slander', on: 'tie', k: ['원'], age: [15, 80],
  when: x => gap(x) >= 1 && x.p.body === '멀쩡' && (!!x.P.member || (x.P.fame || 0) >= 30),
  ask: '돌아오는 말',
  text: x => `${x.J(x.nm(x.p), '이가')} 가는 곳마다 내 이야기를 한다고 했다. ${why(x)} ${x.p.nat === '강직' ? '그는 숨기지도 않았다. 그 일을 사람들 앞에서 대놓고 들추며 내 됨됨이를 깎았다.' : x.myF && ['사', '마', '암'].includes(x.myF.t) ? '내가 뒤로 관아와 정파에 줄을 댄다는, 출처를 알 수 없는 말이었다.' : '내가 뒤에서 사파와 은자를 주고받는다는, 출처를 알 수 없는 말이었다.'} ${x.P.member ? `${x.myF.n} 어른들 귀에도 그 말이 들어갔다.` : '내가 드나드는 객잔에서도 사람들이 수군거렸다.'}`,
  opts: [
    { t: '찾아가 사람들 앞에서 따진다', hint: '말로 안 되면 칼이 나온다',
      go: function* (x, fx) {
        if (x.p.nat === '강직') {
          fx.say(`그는 피하지 않았다. "좋다. 말로 안 되면 사람들 앞에서 칼로 가리자."`, 'act');
          const r = yield* duel(x, fx, x.p, '말의 값', { rel: '원수' });
          if (!x.P.alive) return;
          if (fx.win(r)) { fx.fame(20); drop(x, x.p, '원'); fx.tie(x.p, '은', '사람들 앞에서 떳떳하게 겨루어 주었다'); fx.say(r.self ? `그는 칼을 내려놓고 둘러선 사람들에게 말했다. "내 말이 지나쳤소. 이 사람은 떳떳하게 싸웠소."` : `무사가 물러나자 그가 둘러선 사람들에게 말했다. "내 말이 지나쳤소. 이 사람은 떳떳하게 싸웠소."`, 'ok'); }
          else { fx.infamy(10); fx.say(`그가 칼끝으로 내 목을 짚고 물러섰다. 구경꾼들은 그의 말이 맞았다고 여기며 흩어졌다.`, 'ng'); }
        } else if (fx.check('풍모', 55)) { fx.fame(10); fx.tie(x.p, '원', '사람들 앞에서 그에게 망신을 주었다'); fx.say(`말이 어디서 났는지 하나하나 되물었다. 그는 대답을 못 하고 얼굴만 붉혔다. 구경꾼들 사이에서 웃음이 터졌다. 그가 나가며 나를 노려보았다.`, 'act'); }
        else { fx.infamy(10); fx.say(`그는 웃으며 어깨를 으쓱했다. "내가 언제 그런 말을 했소?" 사람들은 그 자리에서 성을 낸 쪽이 나라고 기억했다.`, 'ng'); }
      } },
    { t: x => x.P.member ? '어른께 먼저 사실대로 아뢴다' : '아는 사람들을 찾아 일일이 해명한다', hint: '성품이 받쳐 줘야 믿는다',
      go: function* (x, fx) {
        if (fx.check('성품', 50)) { myRep(x, fx, 5); fx.fame(5); fx.say(x.P.member ? `어른은 끝까지 듣고 찻잔을 내려놓았다. "말이 너무 매끄럽다 싶었다. 너는 하던 일이나 해라."` : `몇 집을 돌았다. 대부분은 처음부터 믿지 않았다고 했다. 그래도 술값은 내가 냈다.`, 'ok'); }
        else { fx.later('tie.later.slanderRoot', 1, { p: x.p }); fx.say(`말할수록 변명처럼 들렸다. 듣는 얼굴들이 고개는 끄덕였지만 눈은 다른 데를 보았다.`, 'ng'); }
      } },
    { t: '내버려 둔다', hint: '말은 저절로 자라기도 한다',
      go: function* (x, fx) { fx.infamy(5); fx.later('tie.later.slanderRoot', 1, { p: x.p }); fx.say(`대꾸하지 않기로 했다. 소문은 내가 대꾸하지 않는 것까지 이야깃거리로 삼았다.`, 'muted'); } },
  ],
});

// 늙거나 다친 원수가 제자를 보냈다
E.push({
  id: 'tie.grudge.student', on: 'tie', k: ['원'], age: [16, 80],
  when: x => gap(x) >= 2 && (ageOf(x) >= 50 || x.p.body !== '멀쩡' || x.p.seat !== '후계'),
  ask: '대신 온 칼',
  text: x => `젊은 무인 하나가 길을 막고 포권했다. ${x.J(x.nm(x.p), '이가')} 키운 제자라 했다. ${why(x, '그 사부는')} "${x.p.body !== '멀쩡' ? '사부께서는 이제 칼을 쥐실 수 없습니다.' : '사부께서는 직접 나서실 자리가 아니라 하셨습니다.'} 대신 제가 왔습니다."`,
  opts: [
    { t: '제대로 상대해 준다', hint: '',
      go: function* (x, fx) {
        const r = yield* fx.fight(npc(fx, `${x.fn(x.p.fid)}의 젊은 제자`, [0, 1], x.p.fid), '사부 대신 온 칼');
        if (!x.P.alive) return;
        if (fx.win(r)) {
          if (x.p.nat === '강직' || x.p.nat === '중용') { drop(x, x.p, '원'); fx.tie(x.p, '은', '보낸 제자를 상하지 않게 돌려보냈다'); fx.say(`제자는 무릎을 털고 일어나 다시 포권했다. 보름 뒤 그의 사부에게서 짧은 서신이 왔다. "아이를 성히 돌려보내 주어 고맙네. 이 일은 여기까지 하세."`, 'ok'); }
          else { fx.tie(x.p, '원', '보낸 제자까지 꺾었다'); fx.say(`제자는 입술을 깨물며 물러갔다. 얼마 뒤 그 사부가 제자에게 매를 들고, 다음엔 둘을 보내겠다고 했다는 말이 들렸다.`, 'act'); }
        } else { fx.hurt(1, '대신 온 제자에게 졌다'); drop(x, x.p, '원'); fx.say(`제자의 칼등이 내 어깨를 쳤다. 그는 칼을 거두고 고개를 숙였다. "사부께 이것으로 됐다고 전하겠습니다."`, 'ng'); }
      } },
    { t: '져 주고 보낸다', hint: '정교하지 못하면 들킨다',
      go: function* (x, fx) {
        if (fx.check('정교', 55)) { drop(x, x.p, '원'); fx.infamy(5); fx.say(`세 합째에 일부러 발을 헛디뎠다. 제자는 상기된 얼굴로 돌아갔다. 그 사부가 그날 오래 웃었다는 말이 들려왔다.`, 'muted'); }
        else { fx.tie(x.p, '원', '보낸 제자를 봐주며 업신여겼다'); fx.say(`제자가 칼을 멈췄다. "지금 봐주시는 겁니까?" 그의 얼굴이 붉게 달아올랐다. 그는 인사도 없이 돌아갔다.`, 'ng'); }
      } },
    { t: '사부께 직접 전할 말을 들려 보낸다', hint: '말이 통하는 사람이라야 한다',
      go: function* (x, fx) {
        if (soft(x.p) && fx.check('풍모', 50)) { drop(x, x.p, '원'); fx.say(`"그때 일은 나도 마음에 걸린다고 전해 주시오." 제자는 고개를 갸웃하며 돌아갔다. 한 달 뒤 술 한 병이 아무 글도 없이 내 앞으로 왔다.`, 'ok'); }
        else {
          fx.say(`제자는 말을 끝까지 듣지 않았다. "사부께서는 말을 받아 오라 하지 않으셨습니다." 그가 칼을 뽑았다.`, 'act');
          const r = yield* fx.fight(npc(fx, `${x.fn(x.p.fid)}의 젊은 제자`, [0, 1], x.p.fid), '사부 대신 온 칼');
          if (!x.P.alive) return;
          if (fx.win(r)) fx.say('제자를 돌려보냈다. 말은 끝내 전해지지 않았다.', 'muted');
          else { fx.hurt(1, '대신 온 제자에게 졌다'); fx.say(`제자의 칼끝이 내 소매를 갈랐다. 그는 칼을 거두고 말없이 돌아섰다. 전하려던 말은 끝내 입 밖에 내지 못했다.`, 'ng'); }
        }
      } },
  ],
});

// 비무 자리에서 내 이름을 부른다
E.push({
  id: 'tie.grudge.stage', on: 'tie', k: ['원'], age: [16, 50],
  when: x => gap(x) >= 1 && x.p.body === '멀쩡' && Math.abs(x.p.realm - x.P.realm) <= 1,
  ask: '비무대',
  text: x => `${x.place}에서 비무 자리가 열렸다. ${x.J(x.nm(x.p), '이가')} 대 위에 올라 내 이름을 불렀다. ${why(x)} 구경꾼들의 고개가 일제히 내 쪽으로 돌았다.`,
  opts: [
    { t: '대에 오른다', hint: '',
      go: function* (x, fx) {
        const r = yield* duel(x, fx, x.p, '비무대', { rel: '원수' });
        if (!x.P.alive) return;
        if (fx.win(r)) {
          fx.fame(30);
          if (x.p.nat === '강직' || soft(x.p)) { drop(x, x.p, '원'); fx.tie(x.p, '은', '비무대에서 정정당당히 겨루어 주었다'); fx.say(`그는 대 아래로 내려가기 전에 내게 포권했다. "이제야 졌다는 걸 알겠소." 구경꾼들이 그 인사에도 박수를 보냈다.`, 'ok'); }
          else { fx.tie(x.p, '원', '비무대에서 사람들 앞에 또 졌다'); fx.say(`그는 내민 손을 쳐 냈다. 대에서 뛰어내려 사람들 사이로 사라지는 등이 떨리고 있었다.`, 'act'); }
        } else if (x.p.nat === '유아') { fx.infamy(10); fx.tie(x.p, '원수', '비무대에서 쓰러진 나를 조롱했다'); fx.say(`그는 쓰러진 내 옆에 서서 구경꾼들에게 팔을 벌렸다. "보았소? 이게 그 이름의 값이오."`, 'ng'); }
        else { drop(x, x.p, '원'); fx.fame(5); fx.say(`그가 칼을 거두고 숨을 골랐다. "이걸로 갚은 셈 치겠소." 대를 내려가는 그의 걸음이 처음보다 가벼워 보였다.`, 'muted'); }
      } },
    { t: '날을 따로 잡자고 한다', hint: '구경꾼 없는 자리',
      go: function* (x, fx) { fx.later('tie.later.duelDay', 1, { p: x.p }); fx.say(`"사람 구경거리로 할 일은 아니오. 날을 잡읍시다." ${x.J(x.short(x.p), '은는')} 잠깐 나를 노려보다 고개를 끄덕였다. "내년 이맘때, 강 건너 소나무 아래서."`, 'act'); } },
    { t: '대에 오르지 않는다', hint: '체면이 상한다',
      go: function* (x, fx) { fx.infamy(15); fx.tie(x.p, '원', '비무대에서 이름을 불러도 나서지 않았다'); fx.say(`그는 대 위에서 한참 나를 기다리다 웃었다. 그 웃음소리가 구경꾼들 사이로 번졌다. 그날 밤 객잔마다 내 이름이 안주가 되었다.`, 'ng'); } },
  ],
});

// 원한을 품은 사람이 자객을 샀다
E.push({
  id: 'tie.grudge.hired', on: 'tie', k: ['원'], age: [16, 80],
  when: x => gap(x) >= 1 && (hot(x.p) || ['사', '마', '암'].includes(x.pf.t)) && (x.p.realm <= x.P.realm || x.p.body !== '멀쩡'),
  ask: '방을 묻는 손님',
  text: x => `객잔 주인이 그릇을 치우며 낮게 말했다. "낯선 손님 둘이 어제부터 손님 방을 묻고 다닙니다." 요즘 ${x.J(x.nm(x.p), '이가')} 은자를 풀어 사람을 산다는 말이 돌던 참이었다. ${why(x)}`,
  opts: [
    { t: '불을 끄고 기다린다', hint: '목숨을 건 밤이 된다',
      go: function* (x, fx) {
        const r = yield* fx.fight(npc(fx, '청부 자객', [0, 1]), '불 꺼진 방', { opts: { lethal: true } });
        if (!x.P.alive) return;
        if (!fx.win(r)) { fx.hurt(2, '청부 자객에게 당했다'); fx.say(`창문으로 뛰어내려 겨우 목숨을 건졌다. 방에 남겨 둔 짐은 다 찢겨 있었다.`, 'ng'); return; }
        fx.fame(15);
        if (fx.check('수읽기', 50)) { fx.tie(x.p, '원수', '자객을 사서 나를 죽이려 했다'); fx.say(`붙잡은 자객이 날이 밝을 무렵 입을 열었다. 은자를 건넨 사람의 생김새가 ${x.J(x.short(x.p), '과와')} 꼭 같았다.`, 'act'); }
        else fx.say(`붙잡은 자객은 혀 밑에 숨긴 독을 깨물었다. 누가 보냈는지는 짐작만 남았다.`, 'muted');
      } },
    { t: '밤에 다른 객잔으로 옮겨 피한다', hint: '순발이 받쳐 줘야 한다',
      go: function* (x, fx) {
        if (fx.check('순발', 45)) { fx.mem('tieDodgedKillers'); fx.say(`해가 지자마자 뒷문으로 짐을 옮겼다. 이튿날 들으니 그 방 문짝이 부서져 있었다고 했다.`, 'ok'); }
        else { fx.hurt(1, '달아나다 자객에게 베였다'); fx.say(`골목 모퉁이에서 그들이 먼저 기다리고 있었다. 팔뚝을 베이고 겨우 장터 인파 속으로 섞였다.`, 'ng'); }
      } },
    { t: '곧장 그를 찾아간다', hint: '돈 낸 사람을 먼저 친다',
      go: function* (x, fx) {
        if (x.p.nat === '반골') { fx.tie(x.p, '원', '자객 일을 들고 찾아가 따졌다'); fx.say(`그는 눈 하나 깜짝하지 않았다. "자객이라니, 무슨 소리요." 다만 그날 밤 객잔의 낯선 손님들은 짐을 싸서 떠났다.`, 'muted'); return; }
        fx.say(`문을 걷어차고 들어가자 ${x.J(x.short(x.p), '이가')} 술잔을 내려놓았다. "직접 올 줄은 몰랐군."`, 'act');
        const r = yield* duel(x, fx, x.p, '돈 낸 사람', { rel: '원수' });
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(20); fx.tie(x.p, '원수', '자객을 사서 나를 죽이려 했다'); if (r.self) fx.harm(x.p, '다침'); fx.say(`${r.self ? '그가 바닥에 엎어진 채' : '무사가 쓰러지자 그가'} 손을 들었다. "자객은 물리겠다." ${r.self ? '나는 그의 손목을 밟고 돌아섰다.' : '나는 대꾸 없이 돌아섰다.'}`, 'ok'); }
        else { fx.hurt(1, '청부한 자를 치러 갔다가 다쳤다'); fx.say(`그의 수하들이 문간을 막았다. 피를 흘리며 물러났다. 자객 이야기는 그 뒤로 더 오래 이어졌다.`, 'ng'); }
      } },
  ],
});

// 원한을 품은 사람이 늙거나 다쳤다
E.push({
  id: 'tie.grudge.aging', on: 'tie', k: ['원'], age: [16, 90],
  when: x => gap(x) >= 3 && (ageOf(x) >= 60 || x.p.body !== '멀쩡'),
  ask: '늙은 원한',
  text: x => `약방에서 차례를 기다리다 앞사람의 약 꾸러미에 적힌 이름을 보았다. ${x.nm(x.p)}. 심부름꾼에게 물으니 ${x.p.body === '폐인' ? '단전이 깨져 지팡이 없이는 걷지 못한다고 했다' : x.p.body === '다침' ? '크게 다쳐 몸져누웠다고 했다' : x.p.body === '중독' ? '독이 든 뒤로 얼굴빛이 검어졌다고 했다' : '머리가 하얗게 세어 이제는 이름을 불러야 돌아본다고 했다'}. ${why(x)} 심부름꾼은 꾸러미를 옆구리에 끼며, 묻지도 않은 그 집 길을 일러 주었다.`,
  opts: [
    { t: '약을 들고 찾아간다', hint: '받는 사람의 성정에 달렸다', if: x => (x.P.wealth || 0) >= 2,
      go: function* (x, fx) {
        fx.money(-2);
        if (soft(x.p)) { drop(x, x.p, '원'); fx.tie(x.p, '은', '앓을 때 약을 들고 찾아왔다'); fx.say(`그는 약 꾸러미를 한참 만지작거렸다. "자네가 올 줄은 몰랐네." 차 한 잔을 다 마실 때까지 지난 일은 둘 다 꺼내지 않았다.`, 'ok'); }
        else if (x.p.nat === '강직') { fx.tie(x.p, '은', '앓을 때 약을 들고 찾아왔다'); fx.say(`"받기는 하겠네. 그렇다고 그 일을 잊은 건 아니네." 그래도 그는 문간까지 나와 나를 배웅했다.`, 'muted'); }
        else { fx.say(`약 꾸러미가 마당으로 날아갔다. "불쌍해서 왔나? 내가 아직 숨이 붙어 있는 걸 보러 왔겠지."`, 'ng'); }
      } },
    { t: '이 틈에 끝을 낸다', hint: '약해진 사람을 치면 이름이 남는다',
      go: function* (x, fx) {
        const r = yield* duel(x, fx, x.p, '늙은 원한의 끝', { rel: '원수', opts: { lethal: true } });
        if (!x.P.alive) return;
        if (fx.win(r) && !r.self) { fx.infamy(15); fx.tie(x.p, '원', '앓는 틈을 노려 쳐들어왔다'); fx.say(`무사를 쓰러뜨렸지만 그사이 그 집 사람들이 그를 안채 깊이 옮겼다. 앓는 이를 치러 왔던 자라는 말만 내 뒤에 남았다.`, 'ng'); }
        else if (fx.win(r)) {
          fx.harm(x.p, '죽음'); drop(x, x.p, '원'); fx.infamy(30);
          const h = heirOf(x); if (h) fx.later('tie.later.heir', 2, { p: x.p, p1: h, k: '원' });
          fx.say(x.p.dead ? `그는 마지막까지 나를 노려보았다. 문밖에서 그 집 사람들의 울음소리가 터졌다. 사람들은 앓는 이를 친 자의 이름을 오래 기억할 것이다.` : `그는 피를 토하며 쓰러졌지만 숨은 끊기지 않았다. 그 집 사람들이 몰려나와 그를 둘러쌌다. 앓는 이를 친 자라는 말이 내 뒤를 따랐다.`, 'act');
        } else { fx.hurt(2, '늙은 원수에게 당했다'); fx.tie(x.p, '원', '앓는 틈을 노려 쳐들어왔다'); fx.say(`늙어도 그의 손은 녹슬지 않았다. 갈비뼈가 나가는 소리를 들으며 물러났다.`, 'ng'); }
      } },
    { t: '그냥 둔다', hint: '',
      go: function* (x, fx) { fx.mem('tieLetOldGrudge'); fx.say(`찾아가지도, 잊지도 않았다. 가끔 그 집 쪽 하늘에 연기가 오르는 것을 보면 그가 아직 살아 있다는 걸 알았다.`, 'muted'); } },
  ],
});

// 자리에 오른 원한이 내 사문을 조인다
E.push({
  id: 'tie.grudge.seat', on: 'tie', k: ['원'], who: 'member', age: [16, 80],
  when: x => !sameF(x) && (x.p.seat === '수장' || x.p.seat === '장로') && gap(x) >= 1 && x.p.body === '멀쩡',
  ask: '막힌 길',
  text: x => `${x.myF.n} 사람들이 ${x.pf.n} 땅을 지날 때마다 트집을 잡혀 돌아왔다. ${x.pf.n}에서 말이 서는 자리에 오른 ${x.J(x.short(x.p), '이가')} 길을 막는다고 했다. ${why(x)} 장로가 나를 불러 길게 한숨을 쉬었다.`,
  opts: [
    { t: '그를 찾아가 머리를 숙인다', hint: '풍모가 있어야 문이 열린다',
      go: function* (x, fx) {
        if (!fx.check('풍모', 50)) { myRep(x, fx, -3); fx.say(`문지기가 사흘 내내 같은 말을 했다. "어른께서 지금 바쁘십니다." 나는 빈손으로 돌아왔다.`, 'ng'); return; }
        if (hot(x.p)) { myRep(x, fx, 5); fx.infamy(10); fx.say(`그는 대청에 사람을 다 모아 놓고 나를 들였다. "무릎을 꿇으면 길을 열어 주지." 무릎을 꿇었다. 길은 열렸고, 그 이야기는 두 집에 다 퍼졌다.`, 'act'); }
        else { myRep(x, fx, 6); fx.tie(x.p, '은', '스스로 찾아와 고개를 숙였다'); fx.say(`그는 내 인사를 받고 한참 말이 없었다. "자네 사문 사람들은 무슨 죄인가. 오늘부터 길은 열어 두지." 돌아서는 내게 그가 덧붙였다. "자네를 봐서가 아니네."`, 'ok'); }
      } },
    { t: '사문이 감당하게 둔다', hint: '',
      go: function* (x, fx) { myRep(x, fx, -8); fx.merit(-10); fx.say(`장로는 더 묻지 않았다. 그 철에 ${x.myF.n}의 짐수레는 먼 길로 돌았고, 사람들은 그 까닭이 누구인지 알았다.`, 'muted'); } },
    { t: '그쪽 약점을 캐서 맞선다', hint: '지략과 수읽기가 필요하다',
      go: function* (x, fx) {
        if (fx.check('지략', 55) || fx.check('수읽기', 60)) { fx.fame(10); myRep(x, fx, 5); fx.tie(x.p, '원', '자리의 약점을 쥐고 흔들었다'); fx.say(`그쪽 곳간지기가 몰래 소금을 빼돌린다는 걸 알아냈다. 그 장부 한 장을 보내자 이튿날부터 길이 열렸다. 그의 원한은 더 깊어졌겠지만, 이제 드러내 놓고 막지는 못했다.`, 'act'); }
        else { myRep(x, fx, -5); fx.tie(x.p, '원', '자리의 약점을 캐다 들켰다'); fx.say(`내가 그쪽 사람을 붙들고 묻는다는 말이 그의 귀에 먼저 들어갔다. "이제 몰래 뒤까지 캐는군." 길은 더 좁아졌다.`, 'ng'); }
      } },
  ],
});

// ================= 정: 마음을 준 사이 =================

// 마음을 준 사람이 다른 집안과 혼약을 맺는다
E.push({
  id: 'tie.love.promised', on: 'tie', k: ['정'], age: [16, 55],
  when: x => gap(x) >= 1 && ageOf(x) <= 45 && !lay(x) && x.p.seat !== '수장',
  ask: '혼약',
  text: x => `${x.J(x.nm(x.p), '이가')} ${x.pf.n} 어른들 뜻에 따라 다른 집안과 혼약을 맺게 되었다는 소식이 왔다. ${why(x)} 소식 끝에 그의 글씨로 짧은 한 줄이 붙어 있었다. "한 번만 와 주오."`,
  opts: [
    { t: '그 집 어른을 찾아가 혼인을 청한다', hint: '풍모와 이름이 있어야 듣는다',
      go: function* (x, fx) {
        const ok = fx.check('풍모', 55) && ((x.P.fame || 0) >= 80 || !!x.P.member);
        if (ok) { fx.tie(x.p, '정', '그 집 어른 앞에 나서서 혼인을 청했다'); fx.later('tie.later.wedding', 1, { p: x.p, ok: true }); fx.say(`어른은 내 이름을 두 번 되묻고 오래 생각했다. "혼약은 물리지. 대신 조건이 있네. 해를 넘겨 다시 오게."`, 'ok'); }
        else { fx.rep(x.p.fid, -5); fx.later('tie.later.wedding', 1, { p: x.p, ok: false }); fx.say(`어른은 끝까지 듣지도 않았다. "어디서 굴러온 자가 남의 혼사에 끼는가." 문 뒤에서 그가 숨죽여 우는 소리가 들렸다.`, 'ng'); }
      } },
    { t: '혼례 전날 밤 그를 찾아간다', hint: '그의 마음에 달렸다',
      go: function* (x, fx) {
        if (x.p.nat === '강직') { fx.mem('tieLoveFarewell'); fx.say(`그는 담 너머에서 고개를 저었다. "이 혼약이 우리 집을 살리오. 나를 원망해도 좋소." 그 밤 담장 아래서 둘 다 오래 서 있었다.`, 'muted'); return; }
        if (hot(x.p) || fx.check('풍모', 50)) { fx.tie(x.p, '정', '혼례 전날 밤 함께 떠났다'); fx.later('tie.later.wedding', 1, { p: x.p, run: true }); fx.say(`그는 이미 보따리를 싸 두고 있었다. "늦었잖소." 닭이 울기 전에 둘이 고개를 넘었다.`, 'act'); }
        else fx.say(`그는 문을 열고 나를 보더니 울음을 삼켰다. "오지 말았어야 했소. 이러면 내일 내가 웃을 수가 없잖소."`, 'ng');
      } },
    { t: '가지 않는다', hint: '',
      go: function* (x, fx) { drop(x, x.p, '정'); fx.mem('tieLoveLetGo'); fx.say(`답을 쓰지 않았다. 혼례 날 멀리서 풍악 소리가 들렸다. 그 소리가 그칠 때까지 방에서 나가지 않았다.`, 'muted'); } },
  ],
});

// 마음을 준 사람이 싸움 앞줄에 선다. 맞은편이 내 사문이면 몰래 말을 전한다
const loveArc = x => myArc(x) && !sameF(x) ? myArc(x) : (x.pArcs || []).filter(a => opp(x, a)).sort((a, b) => b.st - a.st)[0] || null;
const loveMine = x => !!x.P.member && !sameF(x) && !!myArc(x);
E.push({
  id: 'tie.love.front', on: 'tie', k: ['정'], age: [15, 60],
  when: x => !!loveArc(x) && x.p.body === '멀쩡',
  ask: x => loveMine(x) ? '몰래 온 쪽지' : '앞줄에 서는 사람',
  text: x => { const a = loveArc(x); return loveMine(x)
    ? `${x.J(x.pf.n, '과와')} ${x.myF.n} 사이가 ${a.st >= 2 ? '피를 보는 데까지' : '칼을 꺼내기 직전까지'} 갔다. 그 와중에 ${x.J(x.nm(x.p), '이가')} 아이 하나를 시켜 쪽지를 보내왔다. ${why(x)} "내일 새벽 고개 너머에 우리 쪽 사람들이 숨어 기다리오. 당신은 오지 마시오."`
    : `${x.J(x.pf.n, '이가')} ${x.J(foeN(x, a), '과와')} ${a.whyT || '땅'} 일로 ${a.st >= 2 ? '피를 보는' : a.st >= 1 ? '칼을 꺼내기 직전인' : '날이 선'} 사이가 되었다. ${x.J(x.nm(x.p), '이가')} 앞줄에 서게 되었다며 밤에 찾아왔다. ${why(x)} "돌아오지 못할 수도 있어서, 얼굴이나 보러 왔소."`; },
  opts: [
    { t: '사문에 알린다', hint: '사문은 살지만 그가 위험해진다', if: loveMine,
      go: function* (x, fx) {
        const a = myArc(x); fx.help(0.2, x.myF.id, a); fx.merit(15);
        if (x.pf.t === '마') fx.harm(x.p, '폐인'); else fx.harm(x.p, '다침');
        if (x.p.nat === '강직' || x.p.nat === '유아') { drop(x, x.p, '정'); fx.tie(x.p, '원', '몰래 일러 준 말을 사문에 옮겼다'); fx.say(`매복은 거꾸로 당했다. 얼마 뒤 그가 ${x.pf.t === '마' ? '교의 형당에서 단전을 잃었다' : '말을 흘린 죄로 매를 맞았다'}는 소식이 왔다. 그는 내게 한 줄을 보냈다. "당신을 살리려던 말이었소."`, 'ng'); }
        else fx.say(`매복은 거꾸로 당했다. 그가 ${x.pf.t === '마' ? '교의 형당에 끌려갔다' : '말을 흘린 죄로 매를 맞았다'}는 소식이 왔다. 그래도 그는 원망하는 말 한 줄 보내지 않았다. 그게 더 아팠다.`, 'act');
      } },
    { t: '나만 몸을 피한다', hint: '사문 사람들은 모른다', if: loveMine,
      go: function* (x, fx) {
        const a = myArc(x); myRep(x, fx, -5); fx.help(0.15, x.p.fid, a);
        fx.tie(x.p, '정', '매복을 일러 준 말을 혼자만 지켰다');
        fx.say(`새벽에 배가 아프다며 뒤로 빠졌다. 고개 너머에서 함성이 들렸고, 다친 사형들이 실려 왔다. 아무도 나를 의심하지 않았다. 그래서 더 잠들 수 없었다.`, 'act');
      } },
    { t: '그를 만나 둘 다 빠지자고 한다', hint: '풍모가 있어야 마음을 움직인다', if: loveMine,
      go: function* (x, fx) {
        if ((x.p.nat === '반골' || x.p.nat === '인선') && fx.check('풍모', 50)) { fx.nudge(-1, myArc(x)); fx.tie(x.p, '정', '싸움 대신 둘이 빠지기로 했다'); fx.say(`그는 내 손을 잡았다. "그래요. 우리 없이도 저들은 싸우겠지만, 우리 손에 서로의 피는 안 묻히겠지." 그날 새벽 매복은 반쯤 빈 채로 끝났다.`, 'ok'); }
        else fx.say(`그는 고개를 저었다. "나는 내 사문을 버릴 수 없소. 당신에게 알린 것만으로도 이미 넘치게 버렸소." 그가 먼저 등을 돌렸다.`, 'muted');
      } },
    { t: '함께 앞줄에 선다', hint: '남의 싸움에 피를 본다', if: x => !loveMine(x),
      go: function* (x, fx) {
        const a = loveArc(x), f = opp(x, a);
        if (x.P.member && !sameF(x)) myRep(x, fx, -4);
        const r = yield* fx.fight(npc(fx, `${x.fn(f)}의 무사`, [0, 1], f), a.whyT || '앞줄', { opts: { lethal: a.st >= 2 } });
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.help(0.15, x.p.fid, a); fx.fame(15); fx.tie(x.p, '정', '앞줄에 함께 섰다'); fx.say(`싸움이 끝나고 그가 피 묻은 얼굴로 나를 찾았다. 다친 데가 없는 걸 확인하고서야 그는 화를 냈다. "누가 따라오라 했소." 목소리가 떨렸다.`, 'ok'); }
        else { fx.hurt(1, '남의 싸움 앞줄에서 다쳤다'); fx.harm(x.p, '다침'); fx.say(`둘 다 밀려났다. 그는 자기 상처보다 내 상처를 먼저 싸맸다.`, 'ng'); }
      } },
    { t: '가지 말라고 붙잡는다', hint: '그의 성정과 내 풍모에 달렸다', if: x => !loveMine(x),
      go: function* (x, fx) {
        if (x.p.nat === '강직' || x.p.nat === '유아') { fx.say(`"내 사람들이 피를 흘리는데 나만 숨으라는 거요?" 그는 내 손을 떼어 내고 나갔다. 그래도 문간에서 한 번 돌아보았다.`, 'muted'); return; }
        if (!fx.check('풍모', 50)) { fx.say(`그는 내 말을 끝까지 듣고 웃기만 했다. 새벽에 그의 자리는 비어 있었다. 앞줄로 간 것이다.`, 'muted'); return; }
        fx.tie(x.p, '정', '싸움 앞에서 붙잡혀 남았다');
        if (x.pf.t === '마') { fx.harm(x.p, '다침'); fx.say(`그는 남았다. 열흘 뒤 교에서 사람이 와 그를 끌고 갔다. 앞줄을 버린 자는 살 자격이 없다고 했다. 돌아온 그의 등에 채찍 자국이 가득했다.`, 'ng'); }
        else fx.say(`그는 남았다. 그 싸움에서 그의 자리에 선 사람이 다쳐 돌아왔다는 말을 듣고 그는 오래 말이 없었다. 나도 그 곁에서 위로할 말을 찾지 못했다.`, 'act');
      } },
    { t: '몸조심하라며 보낸다', hint: '', if: x => !loveMine(x),
      go: function* (x, fx) {
        const a = loveArc(x);
        if (a.st >= 2) { fx.harm(x.p, '다침'); fx.say(`그는 보름 만에 돌아왔다. 어깨에 붕대를 감고도 웃었다. "살아서 왔으니 약속은 지킨 셈이오."`, 'act'); }
        else fx.say(`그는 칼을 차고 나갔다. 다행히 그 싸움은 칼이 오가기 전에 어른들 말로 멈췄다. 돌아온 그가 문을 두드리며 멋쩍게 웃었다.`, 'ok');
      } },
  ],
});

// ================= 원수: 내가 그에게 품은 원한 =================

// 원수가 홀로 다친 몸으로 길을 간다
E.push({
  id: 'tie.venge.alone', on: 'tie', k: ['원수'], age: [15, 85],
  when: x => gap(x) >= 1 && (x.p.body !== '멀쩡' || (x.pArcs || []).some(a => a.st >= 2) || gap(x) >= 4),
  ask: '홀로 가는 길',
  text: x => `${x.J(x.nm(x.p), '이가')} ${x.p.body !== '멀쩡' ? '다친 몸으로' : (x.pArcs || []).some(a => a.st >= 2) ? '싸움에서 밀려' : '성묘를 가느라'} 호위 하나 없이 ${x.place} 근처 산길을 지난다는 말을 들었다. ${why(x)} 그날부터 기다려 온 자리였다.`,
  opts: [
    { t: '길목에서 기다렸다 친다', hint: '목숨을 건다. 다친 사람을 치면 말이 남는다',
      go: function* (x, fx) {
        const weak = x.p.body !== '멀쩡';
        const r = yield* duel(x, fx, x.p, '길목의 원수', { rel: '원수', opts: { lethal: true } });
        if (!x.P.alive) return;
        if (fx.win(r) && !r.self) { fx.fame(10); fx.say(`무사를 베어 넘겼지만 그는 이미 말을 달려 고개를 넘었다. 혼자인 줄 알았던 길에 그림자가 하나 더 있었던 것이다.`, 'muted'); }
        else if (fx.win(r)) {
          fx.harm(x.p, '죽음'); drop(x, x.p, '원수');
          if (weak) fx.infamy(20); else fx.fame(20);
          const h = heirOf(x); if (h) fx.later('tie.later.heir', 3, { p: x.p, p1: h, k: '원' });
          fx.say(x.p.dead ? `그가 쓰러지며 내 얼굴을 알아보았다. "너였구나." 산길에 바람이 불었다. 오래 기다린 것치고는 가슴이 허전했다.` : `그는 피를 쏟으며 벼랑 아래로 굴렀다. 내려가 보니 핏자국만 남아 있었다. 살았는지 죽었는지 알 수 없었다.`, 'act');
        } else { fx.hurt(2, '길목에서 원수에게 졌다'); fx.tie(x.p, '원', '길목에 숨어 그를 노렸다'); fx.say(r.self ? `그는 ${weak ? '다친 몸으로도 ' : ''}내 칼을 흘려 냈다. "이런 날을 기다렸나." 그가 침을 뱉고 갔다.` : `혼자인 줄 알았던 길에 무사가 따르고 있었다. 그 칼에 밀려 쓰러진 사이, 그는 침을 뱉고 고개를 넘었다.`, 'ng'); }
      } },
    { t: '앞에 나서서 정식으로 겨루자고 한다', hint: '',
      go: function* (x, fx) {
        if (x.p.body !== '멀쩡' && (x.p.nat === '강직' || x.p.nat === '중용')) { fx.fame(10); fx.mem('tieVengeWait'); fx.say(`그는 내 얼굴을 알아보았다. "이 몸으로 받으면 자네가 부끄러울 걸세. 나으면 내가 찾아가지." 그 말에 칼을 거두었다.`, 'muted'); return; }
        const r = yield* duel(x, fx, x.p, '오래 기다린 겨룸', { rel: '원수' });
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(30); drop(x, x.p, '원수'); if (r.self) fx.harm(x.p, '다침'); fx.say(r.self ? `그의 칼이 손을 떠났다. 목을 겨누었다가 거두었다. "이걸로 됐다." 그렇게 말하고 나니 정말 된 것 같았다.` : `그의 무사가 쓰러지자 그가 처음으로 고개를 숙였다. "내 몫까지 진 걸로 치겠다." 그 한마디로 충분했다.`, 'ok'); }
        else { fx.hurt(1, '원수와 겨루다 졌다'); fx.say(`무릎이 꺾였다. 그는 나를 내려다보고 말없이 지나갔다. 원한은 한 겹 더 쌓였다.`, 'ng'); }
      } },
    { t: '보내 준다', hint: '의지가 있어야 내려놓는다',
      go: function* (x, fx) {
        if (fx.check('의지', 50)) { drop(x, x.p, '원수'); fx.mem('tieVengeReleased'); fx.say(`바위 뒤에서 그가 지나가는 것을 보았다. 칼자루를 쥔 손을 하나씩 폈다. 그가 모퉁이를 돌아 사라지고 나서야 숨을 쉬었다.`, 'ok'); }
        else fx.say(`그를 보내 주었다. 그날 밤 잠을 설쳤다. 놓아준 것이 아니라 놓친 것만 같았다.`, 'muted');
      } },
  ],
});

// 원수의 집 마당에 어린것이 있다
E.push({
  id: 'tie.venge.family', on: 'tie', k: ['원수'], age: [16, 85],
  when: x => gap(x) >= 1 && ageOf(x) >= 38,
  ask: '마당의 아이',
  text: x => `수소문 끝에 ${x.J(x.nm(x.p), '이가')} 머무는 집을 찾았다. ${why(x)} 담 너머로 보니 그는 마당에서 어린 ${kin(x)}에게 목검 쥐는 법을 가르치고 있었다. 아이가 넘어지자 그가 웃으며 일으켜 세웠다.`,
  opts: [
    { t: '들어가서 끝을 본다', hint: '아이가 다 본다',
      go: function* (x, fx) {
        const r = yield* duel(x, fx, x.p, '원수의 마당', { rel: '원수', opts: { lethal: true } });
        if (!x.P.alive) return;
        if (fx.win(r) && !r.self) { fx.infamy(10); fx.tie(x.p, '원', '아이 보는 앞에서 칼을 들이댔다'); fx.say(`무사를 쓰러뜨렸을 때 그는 이미 아이를 안고 안채 문을 걸어 잠갔다. 문 너머에서 아이 우는 소리가 났다.`, 'ng'); }
        else if (fx.win(r)) {
          fx.harm(x.p, '죽음'); drop(x, x.p, '원수'); fx.infamy(25);
          const h = heirOf(x); if (h) fx.later('tie.later.heir', 3, { p: x.p, p1: h, k: '원' });
          fx.say(`아이는 울지 않았다. 목검을 쥔 채 내 얼굴을 끝까지 올려다보았다. 담을 넘어 나오는데 그 눈이 등에 박혔다.`, 'act');
        } else { fx.hurt(2, '원수의 마당에서 졌다'); fx.tie(x.p, '원', '아이 보는 앞에서 칼을 들이댔다'); fx.say(`그는 아이를 등 뒤로 숨기고 싸웠다. 그런 사람을 당해 낼 수 없었다. 담을 넘어 달아났다.`, 'ng'); }
      } },
    { t: '불러내어 그 일을 묻는다', hint: '그의 성정이 대답을 정한다',
      go: function* (x, fx) {
        if (soft(x.p)) { drop(x, x.p, '원수'); fx.tie(x.p, '은', '아이 앞에서 칼을 거두어 주었다'); fx.say(`그는 아이를 안으로 들여보내고 마당에 무릎을 꿇었다. "그때 내가 틀렸네. 목이 필요하면 아이가 잠든 뒤에 가져가게." 칼을 뽑지 않고 돌아섰다.`, 'ok'); return; }
        if (x.p.nat === '강직') {
          fx.say(`"그 일은 내가 했다. 변명은 않겠다. 다만 아이 앞은 안 된다." 그가 나를 뒷산으로 이끌었다.`, 'act');
          const r = yield* duel(x, fx, x.p, '뒷산', { rel: '원수' });
          if (!x.P.alive) return;
          if (fx.win(r)) { fx.fame(20); drop(x, x.p, '원수'); fx.say('그가 칼을 떨어뜨렸다. 목을 겨누었다가 거두었다. 아이가 기다리는 집으로 그를 돌려보냈다.', 'ok'); }
          else { fx.hurt(1, '원수와 뒷산에서 겨루다 졌다'); fx.say(`그의 칼등이 내 손목을 쳤다. "아이 앞에서 너를 벨 생각은 없다. 돌아가라." 그는 칼을 거두고 산을 내려갔다.`, 'ng'); }
          return;
        }
        fx.say(`그는 웃었다. "그래서 어쩔 테냐." 집 안에서 칼을 든 사내들이 쏟아져 나왔다.`, 'act');
        const r = yield* fx.fight(npc(fx, `${x.fn(x.p.fid)}의 식솔`, [0, 1], x.p.fid), '원수의 식솔');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.tie(x.p, '원', '식솔을 꺾고 담을 넘었다'); fx.say('사내들을 쓰러뜨리고 담을 넘었다. 그는 마루에서 끝내 내려오지 않았다.', 'muted'); }
        else { fx.hurt(1, '원수의 식솔에게 맞았다'); fx.say('몽둥이 세례에 밀려 담 밖으로 내던져졌다. 그는 마루에서 끝내 내려오지도 않았다.', 'ng'); }
      } },
    { t: '돌아선다', hint: '',
      go: function* (x, fx) { fx.mem('tieSpareFamily'); fx.say(`담에서 손을 뗐다. 아이 웃음소리가 골목 끝까지 따라왔다. 원한은 그대로인데 칼이 무거워졌다.`, 'muted'); } },
  ],
});

// 원수가 손님으로 와서 내가 시중을 든다
E.push({
  id: 'tie.venge.guest', on: 'tie', k: ['원수'], who: 'member', age: [15, 80],
  when: x => gap(x) >= 1 && x.p.body === '멀쩡' && (sameF(x) || !myArc(x)),
  ask: '시중',
  text: x => `${sameF(x) ? `${x.J(x.nm(x.p), '이가')} 나와 같은 문 안에 있다는 것이 늘 목에 걸렸다. 이번에 장로가 하필 나를 그의 일행에 붙였다.` : `${x.J(x.nm(x.p), '이가')} ${x.myF.n}에 손님으로 왔다. 두 집이 손을 잡는 자리라 했다. 장로는 하필 나에게 그의 시중을 맡겼다.`} ${why(x)}`,
  opts: [
    { t: '이를 악물고 맡은 일을 그대로 한다', hint: '의지가 받쳐 줘야 한다',
      go: function* (x, fx) {
        if (!fx.check('의지', 50)) { myRep(x, fx, -5); fx.say(`찻잔을 내려놓는 손에 힘이 들어갔다. 찻물이 그의 소매에 튀었다. 장로가 나를 내보내고 다른 사람을 불렀다.`, 'ng'); return; }
        fx.merit(20); myRep(x, fx, 5);
        if (x.p.nat === '인선' || x.p.nat === '강직') { drop(x, x.p, '원수'); fx.tie(x.p, '은', '원한을 누르고 시중을 들었다'); fx.say(`${sameF(x) ? '일이 끝나는 날' : '떠나는 날'} 그가 나를 따로 불렀다. "자네 눈빛을 보고 알았네. 그때 일은 미안하게 됐네." 그 한마디에 열흘 동안 삼킨 것이 조금 내려갔다.`, 'ok'); }
        else fx.say(`열흘 동안 그의 찻잔을 채웠다. 그는 한 번도 내 얼굴을 기억하는 기색을 보이지 않았다. 그게 더 견디기 어려웠다.`, 'muted');
      } },
    { t: '사람들 앞에서 그 일을 꺼낸다', hint: '사문에 누가 된다',
      go: function* (x, fx) {
        myRep(x, fx, -10);
        if (x.p.nat === '강직') {
          fx.say(`그는 술잔을 내려놓았다. "그 일은 내가 했소. 따로 자리를 만들어 겨룹시다."`, 'act');
          const r = yield* duel(x, fx, x.p, '연회 뒤의 겨룸', { rel: '원수' });
          if (!x.P.alive) return;
          if (fx.win(r)) { fx.fame(20); drop(x, x.p, '원수'); fx.say('그가 졌다고 말했다. 그 말을 듣자 원한 한 자락이 풀렸다.', 'ok'); } else fx.hurt(1, '원수와 겨루다 졌다');
        } else { fx.merit(-20); fx.say(`그는 눈썹 하나 움직이지 않았다. "${sameF(x) ? '같은 문 사람을 이렇게 망신 주는 것이 이 문의 법도요?' : `${x.myF.n}에서는 손님에게 이렇게 하오?`}" 장로가 그 자리에서 내게 벌을 내렸다. 그는 입꼬리만 올렸다.`, 'ng'); }
      } },
    { t: '그의 찻잔에 손을 쓴다', hint: '들키면 끝이다',
      go: function* (x, fx) {
        if (fx.check('정교', 55) && fx.check('지략', 50)) { fx.harm(x.p, '중독'); fx.mem('tiePoisonedGuest'); fx.say(`그는 돌아가는 길에 피를 토했다고 했다. 의원들은 상한 음식을 탓했다. 아무도 내 쪽을 보지 않았다. 나만 알았다.`, 'act'); }
        else { myRep(x, fx, -25); fx.infamy(20); fx.merit(-30); fx.tie(x.p, '원', '찻잔에 독을 탔다'); fx.say(`찻잔을 든 그가 냄새를 맡고 멈췄다. 은침이 검게 변했다. 장로의 얼굴이 하얗게 질렸다. 그날로 나는 사문 뒷방에 갇혔다.`, 'ng'); }
      } },
  ],
});

// 원수 집에서 일하던 늙은이가 그 일의 뒷사정을 들고 왔다
E.push({
  id: 'tie.venge.witness', on: 'tie', k: ['원수'], age: [16, 90],
  when: x => gap(x) >= 1,
  ask: '늙은 하인',
  text: x => `낯선 노인이 나를 찾아왔다. 예전에 ${x.nm(x.p)} 밑에서 일했다는 사람이었다. ${why(x)} "그 일에 대해 아는 것이 있어서 왔소. 들어 보시겠소?"`,
  opts: [
    { t: '끝까지 듣는다', hint: '말의 참거짓은 수읽기가 가린다',
      go: function* (x, fx) {
        if (hot(x.p)) { fx.tie(x.p, '원수', '그 일을 하고 돌아와 웃었다'); fx.say(`노인은 목소리를 낮췄다. "그분은 그날 돌아와서 술을 마시며 웃었소. 오래 마음에 걸려 이제야 말하오." 주먹을 쥔 손바닥에 손톱이 박혔다.`, 'act'); return; }
        if (fx.check('수읽기', 50)) { drop(x, x.p, '원수'); fx.mem('tieVengeShifted'); fx.say(`노인의 말로는 ${x.J(x.short(x.p), '은는')} ${x.p.nat === '인선' ? '그 일을 말리다 끝내 따랐다' : '윗사람의 명을 받아 그 일을 했다'}고 했다. 말끝이 흔들리지 않았다. 원한이 그 사람에게서 그 위의 누군가로 옮겨 가는 것을 느꼈다.`, 'ok'); }
        else fx.say(`노인은 그가 시켜서 한 일일 뿐이라고 했다. 믿어야 할지 알 수 없었다. 노인을 보낸 것이 누구인지도 알 수 없었다.`, 'muted');
      } },
    { t: '돈을 주고 증좌를 산다', hint: '세상에 드러내면 그가 이름을 잃는다', if: x => (x.P.wealth || 0) >= 3,
      go: function* (x, fx) {
        fx.money(-3);
        if (hot(x.p) || x.p.nat === '중용') { fx.fame(15); fx.rep(x.p.fid, -5); fx.tie(x.p, '원', '지난 일을 세상에 드러냈다'); fx.lore(`${x.J(x.nm(x.p), '이가')} 오래전에 저지른 일이 증좌와 함께 드러났다.`); fx.say(`노인이 내놓은 것은 그의 손으로 쓴 서찰이었다. 서찰을 장터 방문에 붙였다. 사흘 만에 그의 이름 앞에 붙는 말이 바뀌었다.`, 'act'); }
        else fx.say(`노인이 내놓은 서찰에는 그의 이름이 아니라 그 윗사람의 도장이 찍혀 있었다. 돈은 아깝지 않았다. 다만 누구를 미워해야 할지 다시 따져야 했다.`, 'muted');
      } },
    { t: '들을 것 없다고 돌려보낸다', hint: '',
      go: function* (x, fx) { fx.say(`노인은 한숨을 쉬고 돌아갔다. 무슨 말을 들고 왔는지 끝내 모른 채, 원한은 그 모양 그대로 남았다.`, 'muted'); } },
  ],
});

// ================= 의형제 =================

// 의형제가 싸움에 곁을 청한다. 맞은편이 내 사문일 수도 있다
E.push({
  id: 'tie.bro.side', on: 'tie', k: ['의형제'], age: [15, 75],
  when: x => (x.pArcs || []).some(a => opp(x, a)),
  ask: '형제의 부름',
  text: x => { const a = myArc(x) || (x.pArcs || []).find(a => opp(x, a)), mine = x.P.member && opp(x, a) === x.P.member.fid; return `의형제 ${x.J(x.nm(x.p), '이가')} 급히 사람을 보냈다. ${x.J(x.pf.n, '이가')} ${x.J(foeN(x, a), '과와')} ${a.whyT || '땅'} 일로 맞붙게 되었다고 했다.${mine ? ' 맞은편이 바로 내가 몸담은 곳이었다.' : ''} ${sib(x) ? '"아우, 이번엔 내 곁에 서 주게."' : '"형님, 이번엔 제 곁에 서 주십시오."'}`; },
  opts: [
    { t: '그의 곁에 선다', hint: '맞은편이 내 사문이면 배신이 된다',
      go: function* (x, fx) {
        const a = myArc(x) || (x.pArcs || []).find(a => opp(x, a)), f = opp(x, a);
        if (x.P.member && f === x.P.member.fid) { myRep(x, fx, -20); fx.merit(-20); fx.mem('tieBroOverSect'); }
        const r = yield* fx.fight(npc(fx, `${x.fn(f)}의 무사`, [0, 1], f), a.whyT || '형제의 싸움', { opts: { lethal: a.st >= 2 } });
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.help(0.25, x.p.fid, a); fx.fame(20); fx.tie(x.p, '은', '결판에 곁을 지켰다'); fx.later('tie.later.repaid', 3, { p: x.p }); fx.say(`싸움이 끝나고 ${x.J(x.short(x.p), '이가')} 내 어깨를 끌어안았다. "형제라는 말이 빈말이 아니었군."`, 'ok'); }
        else { fx.hurt(1, '형제의 싸움에서 다쳤다'); fx.say(`둘 다 밀려났다. 그는 피 묻은 손으로 내 상처를 싸매며 말했다. "와 준 것만으로 됐네."`, 'ng'); }
      } },
    { t: '두 집 사이를 말로 풀어 본다', hint: '풍모나 지략이 필요하다',
      go: function* (x, fx) {
        const a = myArc(x) || (x.pArcs || []).find(a => opp(x, a));
        if (fx.check('풍모', 55) || fx.check('지략', 60)) { if (a.st <= 1) fx.calm(a); else fx.nudge(-1, a); fx.fame(20); fx.say(`두 집 사람을 같은 술상에 앉혔다. 칼자루에 올라가 있던 손들이 하나씩 술잔으로 옮겨 갔다. ${x.J(x.short(x.p), '은는')} 고개를 저으며 웃었다. "자네가 칼보다 무섭군."`, 'ok'); }
        else if (x.p.nat === '강직' || x.p.nat === '유아') { drop(x, x.p, '의형제'); fx.tie(x.p, '원', '형제가 부를 때 말만 앞세웠다'); fx.say(`말이 먹히지 않았다. ${x.J(x.short(x.p), '은는')} 내 앞에서 맺은 술잔을 깨뜨렸다. "칼 앞에서 입만 놀리는 형제는 필요 없네."`, 'ng'); }
        else fx.say(`말은 먹히지 않았다. 그래도 그는 내 어깨를 두드렸다. "애썼네. 이건 우리끼리 치르겠네."`, 'muted');
      } },
    { t: '이번엔 못 간다고 한다', hint: '',
      go: function* (x, fx) {
        if (soft(x.p)) fx.say(`"자네 처지도 있지." 답장은 짧았다. 그래도 끝에 몸조심하라는 말이 붙어 있었다.`, 'muted');
        else { drop(x, x.p, '의형제'); fx.tie(x.p, '원', '형제가 부를 때 오지 않았다'); fx.say(`답장 대신 그가 보낸 사람이 반으로 쪼개진 술잔을 내려놓고 갔다. 향을 피우던 날의 그 잔이었다.`, 'ng'); }
      } },
  ],
});

// 의형제가 다쳐 누웠고 저쪽이 마무리하러 온다
E.push({
  id: 'tie.bro.wounded', on: 'tie', k: ['의형제'], age: [15, 85],
  when: x => x.p.body !== '멀쩡' || (x.pArcs || []).some(a => a.st >= 2),
  ask: '형제의 병상',
  text: x => { const hunt = (x.pArcs || []).some(a => a.st >= 2); return x.p.body !== '멀쩡'
    ? `의형제 ${x.J(x.nm(x.p), '이가')} ${x.p.body === '중독' ? '독을 맞고' : x.p.body === '폐인' ? '단전을 잃고' : '크게 다쳐'} 누웠다는 소식이 왔다. ${hunt ? '저쪽이 그 목을 마저 노린다는 말이 함께 들렸다.' : '그의 집안은 의원 값도 대기 어렵다고 했다.'} 그는 나를 찾지 않았다. 찾지 않을 사람이었다.`
    : `의형제 ${x.J(x.nm(x.p), '이가')} 선 싸움이 피를 보는 데까지 갔다. 저쪽이 그의 목에 값을 걸었다는 말이 들렸다. 그는 나를 찾지 않았다. 찾지 않을 사람이었다.`; },
  opts: [
    { t: '그의 곁에서 밤을 지킨다', hint: '자객이 올 수 있다',
      go: function* (x, fx) {
        const a = (x.pArcs || []).find(a => a.st >= 2), f = a ? opp(x, a) : null;
        if (!a) { fx.tie(x.p, '은', '앓을 때 곁을 지켰다'); fx.say(`열흘 동안 약을 달이고 땀을 닦았다. 그는 일어나 앉은 첫날부터 내게 농을 걸었다.`, 'ok'); return; }
        fx.say('나흘째 밤 지붕 위에서 기와가 울었다.', 'act');
        const r = yield* fx.fight(npc(fx, `${f ? x.fn(f) + '의 ' : ''}자객`, [0, 1], f), '형제의 병상', { opts: { lethal: true } });
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(15); fx.tie(x.p, '은', '다친 밤에 곁을 지켰다'); fx.say(`자객을 마당에 눕혔다. 그가 누운 채로 웃었다. "형제를 잘 둔 덕에 오래 살겠군."`, 'ok'); }
        else { fx.hurt(2, '형제의 병상을 지키다 다쳤다'); const was = x.p.body; fx.harm(x.p, was === '다침' ? '폐인' : '다침'); fx.say(was === '다침' ? `자객의 칼이 나를 지나 그에게 닿았다. 목숨은 건졌지만 그는 다시는 예전처럼 칼을 쥐지 못했다.` : `자객의 칼이 나를 지나 그의 옆구리를 그었다. 자객은 달아났고, 그는 피를 흘리며 내 이름을 불렀다.`, 'ng'); }
      } },
    { t: '이름난 의원을 모셔 온다', hint: '돈이 든다', if: x => (x.P.wealth || 0) >= 4 && x.p.body !== '멀쩡' && x.p.body !== '폐인',
      go: function* (x, fx) {
        fx.money(-4);
        if (fx.check('학식', 45) || x.p.body === '다침') { fx.heal(x.p); fx.tie(x.p, '은', '의원을 모셔 와 살렸다'); fx.say(`의원이 침을 놓고 약을 바꾸었다. 보름 만에 그가 마당을 걸었다. "이 빚은 어떻게 갚나." "형제끼리 무슨 빚이오."`, 'ok'); }
        else fx.say(`의원은 독의 갈래를 가려내지 못했다. 돈만 들고 돌아갔다. 그는 괜찮다고, 오래 앓던 것이 조금 더 갈 뿐이라고 했다.`, 'muted');
      } },
    { t: '내 거처로 몰래 옮긴다', hint: '순발이 받쳐 줘야 한다',
      go: function* (x, fx) {
        const a = myArc(x); if (a) myRep(x, fx, -10);
        if (fx.check('순발', 45)) { fx.tie(x.p, '은', '몸을 옮겨 숨겨 주었다'); fx.say(`수레에 볏짚을 덮고 밤길을 달렸다. 내 방 다락에 그를 눕히고서야 등에 땀이 식었다.${a ? ' 장로들은 모르는 일이었다. 알면 그냥 두지 않을 일이었다.' : ''}`, 'ok'); }
        else { fx.hurt(1, '형제를 옮기다 다쳤다'); fx.harm(x.p, x.p.body === '멀쩡' ? '다침' : x.p.body); fx.say(`고갯마루에서 수레바퀴가 빠졌다. 그를 업고 산길을 걷다 발목을 접질렸다. 둘 다 진흙투성이가 되어서야 닿았다.`, 'ng'); }
      } },
  ],
});

// 내 사문의 길목이 새었다. 아는 바깥사람은 의형제뿐이다
E.push({
  id: 'tie.bro.leak', on: 'tie', k: ['의형제'], who: 'member', age: [15, 80],
  when: x => !sameF(x) && gap(x) >= 1,
  ask: '새어 나간 길',
  text: x => `${x.myF.n}의 짐수레가 다니는 길이 ${myArc(x) ? `${x.pf.n} 쪽에` : '산적들에게'} 새어 나갔다. 장로들은 안에서 말을 흘린 자를 찾고 있었다. 그 길을 아는 바깥사람은 하나, 지난 술자리에서 내가 무심코 길 이야기를 꺼낸 의형제 ${x.J(x.short(x.p), '이었')}다.`,
  opts: [
    { t: '그를 찾아가 묻는다', hint: '형제의 성정이 답을 정한다',
      go: function* (x, fx) {
        if (x.p.nat === '강직' || x.p.nat === '인선') { fx.mem('tieBroCleared'); fx.say(`그는 내 눈을 똑바로 보았다. "내가 아니네. 다만 그날 ${myArc(x) ? '우리 쪽 장로가 옆방에 있었지' : '옆자리에 낯선 술손님이 있었지'}." 그가 먼저 술잔을 채웠다. "미안하네. 내가 자리를 잘못 골랐어."`, 'ok'); }
        else if (x.p.nat === '중용') { fx.tie(x.p, '은', '형제의 말을 옮긴 것을 용서했다'); fx.say(`그는 오래 머뭇거리다 털어놓았다. ${myArc(x) ? '"윗사람이 다그쳤네. 말하지 않으면 내 자리가 없다고."' : '"객잔에서 취해 떠든 게 화근이었네. 누가 듣고 있을 줄은 몰랐지."'} 나는 잔을 들었다. 그는 그 잔을 받지 못하고 고개를 숙였다.`, 'muted'); }
        else { drop(x, x.p, '의형제'); fx.tie(x.p, '원수', '형제의 술자리 말을 팔았다'); fx.say(myArc(x) ? `그는 어깨를 으쓱했다. "형제는 형제고 사문은 사문이지. 자네도 내 처지였으면 그랬을 걸세." 그 자리에서 향을 피우던 날의 잔을 엎었다.` : `그는 눈을 피했다. "노름빚에 몰려 아는 놈에게 한마디 했을 뿐이네. 그게 산채로 갈 줄은 몰랐지." 그 자리에서 향을 피우던 날의 잔을 엎었다.`, 'ng'); }
      } },
    { t: '장로께 내가 흘렸다고 털어놓는다', hint: '벌은 받지만 거짓은 남지 않는다',
      go: function* (x, fx) {
        fx.merit(-25); myRep(x, fx, -6); fx.mem('tieLeakConfessed');
        if (x.p.nat === '강직' || x.p.nat === '인선') { fx.tie(x.p, '은', '말이 샌 일을 혼자 짊어졌다'); fx.say(`석 달 동안 문밖 출입이 막혔다. 그 사이 그가 서신을 보냈다. "자네 혼자 진 짐, 언젠가 내가 반을 지겠네."`, 'act'); }
        else fx.say(`장로는 매를 들지 않았다. "술자리에서 사문 일을 꺼내지 마라. 다음엔 매로 끝나지 않는다." 석 달 동안 문밖 출입이 막혔다.`, 'act');
      } },
    { t: '모른 척한다', hint: '지략이 모자라면 들킨다',
      go: function* (x, fx) {
        if (fx.check('지략', 50)) fx.say(`장로들은 끝내 바깥사람의 이름을 찾지 못했다. 그 일은 그렇게 묻혔다. 다음 술자리에서 그와 나는 길 이야기를 하지 않았다.`, 'muted');
        else { myRep(x, fx, -15); fx.merit(-15); fx.say(`사형 하나가 그날 술자리에서 나를 보았다고 했다. "그 사람이 누군지 너도 알지?" 대답하지 못했다. 그날부터 나는 짐수레 일에서 빠졌다.`, 'ng'); }
      } },
  ],
});

// ================= 뒷일 =================

// 숨겨 주었던 아이가 자라 돌아왔다
E.push({
  id: 'tie.later.hiddenSon', on: 'later', age: [16, 95],
  when: x => !!x.p,
  ask: '광에 숨었던 아이',
  text: x => `낯선 젊은 검객이 문 앞에서 절을 올렸다. ${x.d.of ? x.fn(x.d.of) + ' 사람들에게 쫓기던 밤' : '쫓기던 그 밤'} 내 광에 숨어 있던 아이였다. ${x.d.wild ? '허리에 찬 칼집이 낡았고, 칼자루에 감은 천이 검붉었다.' : `${x.p.dead ? '그분이 세상을 떠난 뒤로' : '그분 곁을 떠나'} 혼자 길을 다닌다고 했다.`}`,
  opts: [
    { t: '술을 내고 그동안의 일을 묻는다', hint: '',
      go: function* (x, fx) {
        if (x.d.wild) {
          if (fx.check('성품', 55)) { fx.fame(10); fx.say(`그는 사람을 몇이나 베었는지 자랑처럼 꺼냈다. 나는 술잔을 내려놓고 그날 광에서 떨던 아이 이야기를 했다. 그는 한참 말이 없다가 칼집을 탁자 밑으로 내렸다.`, 'ok'); }
          else { fx.infamy(10); if (x.d.of) fx.rep(x.d.of, -8); fx.say(`그는 내 말을 웃어넘겼다. 한 달 뒤 그가 ${x.d.of ? x.fn(x.d.of) + ' 사람 둘을' : '사람 둘을'} 더 베었다는 말이 들렸다. 그 아이를 숨겨 준 사람이 나라는 것도 함께 퍼졌다.`, 'ng'); }
        } else { fx.fame(10); fx.say(`그는 그 뒤로 남의 칼을 막아 주는 일만 했다고 했다. "광 안에서 배운 게 그거였습니다. 누가 막아 주면 사람이 산다는 거." 술이 달았다.`, 'ok'); }
      } },
    { t: '쫓던 쪽에 아직 원한이 남았는지 일러 준다', hint: '', if: x => !!x.d.of,
      go: function* (x, fx) {
        if (x.d.wild) fx.say(`"알고 있습니다. 그러니 제가 먼저 찾아가야지요." 그가 웃으며 일어섰다. 붙잡을 틈이 없었다.`, 'act');
        else { fx.rep(x.d.of, 3); fx.say(`그는 고개를 끄덕였다. "${x.fn(x.d.of)} 땅은 밟지 않겠습니다. 빚진 분 얼굴에 또 흙을 묻힐 수는 없으니까요."`, 'muted'); }
      } },
    { t: '문을 열지 않는다', hint: '',
      go: function* (x, fx) { fx.say(`문 너머에서 그가 한 번 더 절하는 소리가 났다. 발소리가 멀어진 뒤 문을 열어 보니 문턱에 은자 몇 덩이가 놓여 있었다.`, 'muted'); fx.money(2); } },
  ],
});

// 퍼진 험담이 사문 어른 앞까지 갔다
E.push({
  id: 'tie.later.slanderRoot', on: 'later', age: [15, 95],
  when: x => !!x.p && !x.p.dead && !!x.tieTo(x.p.id, '원'),
  ask: '어른의 물음',
  text: x => x.P.member ? `${x.myF.n}의 장로가 나를 불렀다. 탁자 위에 바깥에서 들어온 서찰 몇 통이 놓여 있었다. 모두 내 이름이 들어간 이야기였고, 처음을 따라가면 ${x.nm(x.p)} 쪽 사람이 있었다.` : `단골 객잔 주인이 미안한 얼굴로 다른 데서 묵어 달라고 했다. 손님들이 내가 묵는 걸 꺼린다고 했다. 그 말의 처음을 따라가면 ${x.nm(x.p)} 쪽 사람이 있었다.`,
  opts: [
    { t: '말의 처음을 찾아 들이민다', hint: '수읽기나 지략이 필요하다',
      go: function* (x, fx) {
        if (fx.check('수읽기', 55) || fx.check('지략', 60)) { fx.fame(10); myRep(x, fx, 5); fx.tie(x.p, '원', '퍼뜨린 말을 되짚어 들춰냈다'); fx.say(`말을 옮긴 떠돌이 약장수를 찾아냈다. 그는 은자 몇 냥을 받았다고 털어놓았다. 그 자리에 증인을 세우자 소문이 방향을 틀었다. ${x.J(x.short(x.p), '은는')} 그 뒤로 한동안 바깥출입을 삼갔다.`, 'ok'); }
        else { fx.infamy(10); myRep(x, fx, -5); fx.say(`찾아다닐수록 내가 뭔가 숨기는 사람처럼 보였다. 말은 내 발보다 빨랐다.`, 'ng'); }
      } },
    { t: '머리를 숙이고 몸가짐으로 답한다', hint: '오래 걸린다',
      go: function* (x, fx) {
        if (fx.check('성품', 50)) { myRep(x, fx, 3); fx.say(x.P.member ? `장로는 서찰을 화로에 넣었다. "한 해 동안 네가 어떻게 지내는지 보겠다." 한 해가 지나고 그 서찰 이야기는 다시 나오지 않았다.` : `다른 객잔으로 옮겨 조용히 지냈다. 한 철이 지나자 옛 객잔 주인이 먼저 찾아와 다시 오라고 했다.`, 'ok'); }
        else { myRep(x, fx, -6); fx.merit(-10); fx.tie(x.p, '원수', '없는 말로 내 이름에 먹칠을 했다'); fx.say(x.P.member ? `장로는 고개를 저었다. "말이 이만큼 돌면 아니 땐 굴뚝은 아니겠지." 맡던 일이 다른 사람에게 넘어갔다.` : `조용히 지낼수록 사람들은 찔리는 데가 있어서라고 여겼다.`, 'ng'); }
      } },
  ],
});

// 그 사람의 뒤를 이은 자가 빚이나 원한을 물려받았다
E.push({
  id: 'tie.later.heir', on: 'later', age: [15, 95],
  when: x => !!x.p1 && !x.p1.dead && !x.p1.gone,
  ask: '물려받은 것',
  text: x => x.d.k === '원'
    ? `${x.J(x.nm(x.p1), '이가')} 나를 찾아왔다. ${x.p && x.p.dead ? `세상을 떠난 ${x.bare(x.p)}의 뒤를 이은 사람이었다.` : `${x.bare(x.p)}의 뒤를 잇는 사람이었다.`} 그는 앉지도 않고 말했다. "그분이 끝내 풀지 못한 것을 내가 물려받았소."`
    : `${x.J(x.nm(x.p1), '이가')} 서신을 보내왔다. ${x.p && x.p.dead ? `세상을 떠난 ${x.bare(x.p)}께서` : `${x.bare(x.p)}께서`} 어려울 때 나를 찾으라 했다는 것이다. ${x.fn(x.p1.fid)}의 사정이 좋지 않다고 했다.`,
  opts: [
    { t: '칼로 받는다', hint: '물려받은 원한은 칼끝이 날카롭다', if: x => x.d.k === '원',
      go: function* (x, fx) {
        const r = yield* duel(x, fx, x.p1, '물려받은 원한', { rel: '원수', opts: { lethal: x.p1.nat === '유아' } });
        if (!x.P.alive) return;
        if (fx.win(r)) {
          fx.fame(20);
          if (x.p1.nat === '강직' || soft(x.p1)) { fx.tie(x.p1, '은', '물려받은 원한을 칼로 받고 목숨은 남겨 주었다'); fx.say(`${r.self ? '그는 무릎을 꿇은 채 오래 숨을 골랐다.' : '무사가 쓰러지자 그가 칼을 내려놓았다.'} "그분 몫까지 졌소. 이제 이 집안에서 당신 이름은 꺼내지 않겠소."`, 'ok'); }
          else { fx.tie(x.p1, '원', '아비 대의 원한에 패배까지 얹었다'); fx.say(`${r.self ? '그는 피 묻은 이를 드러내고 웃었다.' : '무사가 쓰러지자 그가 이를 드러내고 웃었다.'} "다음엔 내 아들이 오겠지." 원한은 또 한 대를 넘어갈 모양이었다.`, 'act'); }
        } else { fx.hurt(1, '물려받은 원한에 졌다'); fx.say(`그가 칼을 거두었다. "이것으로 그분께 고하겠소." 그는 돌아보지 않고 떠났다.`, 'ng'); }
      } },
    { t: '그 윗대의 일을 사죄한다', hint: '사람에 따라 받기도 하고 침을 뱉기도 한다', if: x => x.d.k === '원',
      go: function* (x, fx) {
        if (soft(x.p1) && fx.check('풍모', 50)) { fx.tie(x.p1, '은', '윗대의 일을 사죄했다'); fx.say(`그는 오래 말이 없다가 칼자루에서 손을 뗐다. "그분도 마지막엔 지쳐 계셨소. 나까지 이걸 지고 살고 싶지는 않소."`, 'ok'); }
        else { fx.tie(x.p1, '원', '윗대의 일을 말로 덮으려 했다'); fx.say(`"사죄로 끝날 일이었으면 그분이 그렇게 가시지 않았소." 그는 탁자에 칼자국 하나를 남기고 나갔다.`, 'ng'); }
      } },
    { t: '약속대로 돕는다', hint: '돈과 시간이 든다', if: x => x.d.k !== '원',
      go: function* (x, fx) {
        fx.money(-2); fx.tie(x.p1, '은', '선대와의 약속을 지켜 도왔다'); fx.fame(10);
        if (x.P.member && x.p1.fid !== x.P.member.fid) myRep(x, fx, -3);
        fx.say(`석 달을 그 집에 머물며 어린 제자들의 손을 잡아 주고 곳간을 함께 셈했다. 떠나는 날 ${x.J(x.short(x.p1), '이가')} 문 앞까지 나와 섰다. "그분이 사람을 잘 보셨소."`, 'ok');
      } },
    { t: '형편이 안 된다고 답한다', hint: '', if: x => x.d.k !== '원',
      go: function* (x, fx) {
        if (x.p1.nat === '강직' || hot(x.p1)) { fx.tie(x.p1, '원', '선대와의 약속을 저버렸다'); fx.say(`답장은 오지 않았다. 대신 그 집 사람들이 내 이름을 약속을 저버린 자로 기억한다는 말이 돌아왔다.`, 'ng'); }
        else fx.say(`짧은 답이 왔다. "알겠소. 그분도 억지로 받으라 하시진 않았을 거요." 그 글을 오래 접지 못했다.`, 'muted');
      } },
  ],
});

// 약속한 겨룸의 날
E.push({
  id: 'tie.later.duelDay', on: 'later', age: [16, 95],
  when: x => !!x.p && !x.p.dead && !x.p.gone,
  ask: '소나무 아래',
  text: x => `약속한 날이 되었다. 강 건너 소나무 아래 ${x.J(x.nm(x.p), '이가')} 먼저 와 있었다. ${x.p.body !== '멀쩡' ? '한 해 사이 어디서 다쳤는지 그는 한쪽 다리를 끌고 있었다.' : '그는 칼을 무릎에 얹고 눈을 감고 있었다.'}`,
  opts: [
    { t: '겨룬다', hint: '',
      go: function* (x, fx) {
        if (x.p.body !== '멀쩡' && fx.check('성품', 45)) { fx.fame(15); drop(x, x.p, '원'); fx.tie(x.p, '은', '다친 몸을 보고 겨룸을 미루어 주었다'); fx.say(`"그 다리로는 안 되겠소. 다 나으면 다시 오시오." 그는 한참 나를 보다 칼을 내렸다. "이번엔 내가 졌다고 치지."`, 'ok'); return; }
        const r = yield* duel(x, fx, x.p, '약속한 겨룸', { rel: '원수' });
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.fame(25); if (x.p.nat === '유아') { fx.tie(x.p, '원', '약속한 겨룸에서도 졌다'); fx.say('그는 칼을 땅에 꽂고 돌아섰다. 소나무 껍질에 그의 손톱자국이 남았다.', 'act'); } else { drop(x, x.p, '원'); fx.say(`그는 칼을 칼집에 넣었다. "한 해를 기다린 값은 했소." 강을 건너는 그의 뒷모습이 가벼웠다.`, 'ok'); } }
        else { drop(x, x.p, '원'); fx.hurt(1, '약속한 겨룸에서 졌다'); fx.say(`내 칼이 강물로 떨어졌다. 그가 손을 내밀어 나를 일으켰다. "이제 우리 사이엔 셈할 게 없소."`, 'ng'); }
      } },
    { t: '나가지 않는다', hint: '약속을 어기면 이름에 남는다',
      go: function* (x, fx) { fx.infamy(20); fx.tie(x.p, '원', '약속한 날 나오지 않았다'); fx.say(`해가 질 때까지 그는 소나무 아래 앉아 있었다고 했다. 다음 날 그 소나무 껍질에 내 이름과 겁쟁이라는 말이 칼로 새겨져 있었다.`, 'ng'); } },
  ],
});

// 숨겨 주거나 곁을 지켜 준 사람이 갚으러 왔다. 내게 원한을 품은 다른 사람이 있으면 그 일을 맡겠다 한다
const repFoe = x => { for (const t of x.P.wgTies || []) { if (t.k !== '원' || t.pid === x.p.id) continue; const q = G.WORLDGEN.person(x.w, t.pid); if (q && !q.dead && !q.gone) return { foe: t, q }; } return { foe: null, q: null }; };
E.push({
  id: 'tie.later.repaid', on: 'later', age: [15, 95],
  when: x => !!x.p && !x.p.dead && !x.p.gone,
  ask: '갚으러 온 사람',
  text: x => { const q = repFoe(x).q; return `${x.J(x.nm(x.p), '이가')} 찾아왔다. 그날 일을 잊지 않았다고 했다. ${q ? `"${x.J(x.nm(q), '이가')} 당신을 노린다는 말을 들었소. 그 일은 내가 맡겠소."` : '"갚을 것을 가지고 왔소. 받아 주시오."'}`; },
  opts: [
    { t: x => repFoe(x).q ? '맡긴다' : '받는다', hint: x => repFoe(x).q ? '내 손 대신 남의 손을 빌린다' : '',
      go: function* (x, fx) {
        const { foe, q } = repFoe(x);
        drop(x, x.p, '은');
        if (q) {
          if (hot(x.p)) { fx.harm(q, '다침'); fx.infamy(5); fx.say(`한 달 뒤 ${x.J(x.short(q), '이가')} 밤길에서 습격을 당해 누웠다는 말이 들렸다. ${x.J(x.short(x.p), '은는')} 내게 아무 말도 전하지 않았다. 할 필요가 없었다.`, 'act'); }
          else { x.P.wgTies = x.P.wgTies.filter(t => t !== foe); fx.say(`그는 ${x.J(x.short(q), '을를')} 찾아가 사흘 밤을 술로 지새웠다고 했다. 무슨 말이 오갔는지는 모른다. 그 뒤로 그쪽에서 내 이름이 들리지 않았다.`, 'ok'); }
        } else { fx.money(6); fx.say(`그는 묵직한 돈주머니를 내려놓았다. "이걸로 다 갚았다고는 안 하겠소. 다만 마음이 조금 가벼워지는군."`, 'ok'); }
      } },
    { t: '갚을 것 없다고 돌려보낸다', hint: '',
      go: function* (x, fx) {
        if (x.p.nat === '반골' || x.p.nat === '유아') fx.say(`그는 혀를 찼다. "갚을 기회도 안 주는군. 좋소, 그럼 평생 빚진 채로 살지." 그 말이 싫지 않게 들렸다.`, 'muted');
        else if (x.tieTo(x.p.id, '의형제')) { drop(x, x.p, '은'); fx.say(`그는 한참 나를 보다 웃었다. "그렇지. 형제끼리 갚고 말고가 어디 있겠나." 그는 가져온 것을 도로 싸서 술 한 동이와 바꾸어 왔다.`, 'ok'); }
        else { fx.tie(x.p, '의형제', '갚으러 왔다가 형제가 되었다'); drop(x, x.p, '은'); fx.say(`그는 한참 나를 보다 웃었다. "그럼 갚지 않아도 되는 사이가 됩시다." 그날 밤 우리는 향을 피웠다.`, 'ok'); }
      } },
  ],
});

// 혼약 그 뒤
// 혼약은 그 사람의 집안 일이다. 세가 사람이면 그 세가가 곧 집안이고, 문파·방파 사람이면 그의 본가다
const kinOf = x => { const f = x.w.F[x.p.fid]; return f && f.cat === '세가' ? { n: x.fn(x.p.fid), of: `${x.fn(x.p.fid)}의 `, w: '문중' } : { n: '그의 집안', of: '그의 집안 ', w: '집안' }; };
E.push({
  id: 'tie.later.wedding', on: 'later', age: [16, 95],
  when: x => !!x.p && !x.p.dead,
  ask: x => x.d.run ? '쫓는 사람들' : x.d.ok ? '조건' : '혼례 뒤',
  text: x => x.d.run
    ? `고개를 넘어 숨어 산 지 한 해, ${kinOf(x).n} 사람들이 마을 어귀에 나타났다. 앞장선 사람이 ${x.J(x.bare(x.p), '을를')} 불렀다. "집으로 돌아가자. 혼약한 집안에서 우리 ${kinOf(x).w}을 들쑤시고 있다."`
    : x.d.ok
      ? `${kinOf(x).of}어른이 약속대로 나를 불렀다. "혼인은 허락하지. 다만 자네가 우리 집 사람이 되어야 하네. ${x.P.member ? '지금 몸담은 곳을 떠나' : '떠돌던 걸음을 접고'} 우리 ${kinOf(x).w}에 들어와 살게."`
      : `${x.J(x.nm(x.p), '이가')} 혼례를 치른 지 한 해가 지났다. 그가 볼일을 핑계로 나를 찾아왔다. 얼굴이 수척했다.`,
  opts: [
    { t: '그를 지킨다', hint: '쫓는 자들과 칼을 섞는다', if: x => !!x.d.run,
      go: function* (x, fx) {
        const r = yield* fx.fight(npc(fx, `${kinOf(x).of}사람들`, [0, 1], x.p.fid), '마을 어귀');
        if (!x.P.alive) return;
        if (fx.win(r)) { fx.tie(x.p, '정', '쫓아온 집안 사람들을 막았다'); fx.rep(x.p.fid, -15); fx.say(`그들은 물러났다. 그는 내 소매를 붙잡고 떨었다. "이제 정말 돌아갈 데가 없소." 그 말 끝에 그가 웃었다.`, 'ok'); }
        else { fx.hurt(1, '쫓아온 집안 사람들에게 졌다'); fx.harm(x.p, '다침'); drop(x, x.p, '정'); fx.say(`그들은 그를 끌고 갔다. 마차 창으로 그의 손이 한 번 나왔다 들어갔다.`, 'ng'); }
      } },
    { t: '함께 돌아가 머리를 숙인다', hint: '', if: x => !!x.d.run,
      go: function* (x, fx) {
        if (fx.check('풍모', 55)) { fx.rep(x.p.fid, 5); fx.tie(x.p, '정', '함께 돌아가 머리를 숙였다'); fx.say(`어른들 앞에 둘이 나란히 무릎을 꿇었다. 혼약한 집안에 물어 줄 것은 물어 주고, 남은 매는 내가 맞았다. 그 매가 끝나자 어른이 혀를 차며 우리를 일으켰다.`, 'ok'); }
        else { drop(x, x.p, '정'); fx.say(`어른은 그를 안채로 들여보내고 나를 문밖에 세웠다. 그 문은 다시 열리지 않았다.`, 'ng'); }
      } },
    { t: '조건을 받아들인다', hint: '내 지금 자리를 내려놓는다', if: x => !x.d.run && !!x.d.ok,
      go: function* (x, fx) { fx.tie(x.p, '정', '그 집 사람이 되기로 했다'); fx.mem('tieMarriedIn'); myRep(x, fx, -10); fx.say(`어른이 처음으로 웃었다. 그날 밤 그는 내 손바닥에 자기 집안의 글자를 손가락으로 썼다. "이제 이게 당신 이름 앞에 붙소."`, 'ok'); } },
    { t: '조건만은 거절한다', hint: '', if: x => !x.d.run && !!x.d.ok,
      go: function* (x, fx) {
        if (hot(x.p)) { fx.tie(x.p, '정', '집안 조건을 거절했어도 곁에 남았다'); fx.rep(x.p.fid, -8); fx.say(`어른이 상을 내리쳤다. 그런데 그가 내 옆으로 와서 섰다. "그럼 나도 이 집 사람 안 하겠소." 어른의 얼굴이 하얗게 질렸다.`, 'act'); }
        else { drop(x, x.p, '정'); fx.say(`어른은 고개를 저었다. 그는 어른과 나 사이에서 오래 울다가 어른 쪽에 섰다.`, 'ng'); }
      } },
    { t: '조용히 이야기를 들어 준다', hint: '', if: x => !x.d.run && !x.d.ok,
      go: function* (x, fx) {
        if (fx.check('성품', 45)) { fx.tie(x.p, '정', '혼례 뒤에도 이야기를 들어 주었다'); fx.say(`그는 새로 들어간 집안 이야기를 하다 웃기도 하고 울기도 했다. 해가 기울자 그는 일어나 옷매무새를 고쳤다. "와 줘서 다행이오. 이제 좀 살아 보겠소."`, 'muted'); }
        else fx.say(`무슨 말을 해야 할지 몰랐다. 우리는 식은 차를 앞에 두고 앉아만 있었다. 그가 떠난 뒤에야 할 말이 떠올랐다.`, 'muted');
      } },
    { t: '다시는 찾아오지 말라고 한다', hint: '', if: x => !x.d.run && !x.d.ok,
      go: function* (x, fx) { drop(x, x.p, '정'); fx.mem('tieLoveClosed'); fx.say(`그는 고개를 끄덕였다. 문을 나서기 전에 한 번 돌아보았다. 나는 끝내 일어서지 않았다.`, 'muted'); } },
  ],
});

})(typeof window !== 'undefined' ? window : globalThis);
