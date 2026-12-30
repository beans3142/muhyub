// 사문의 명 없이 먼 길을 나서는 일(2026-12-30). 사용자 규칙: 강제된 것도 어길 수 있다. 막지 않고 대가를 치르게 한다.
// v4에서만 고를 수 있다(v4/flow.js가 LIFE.AWOL.go를 부른다). v2의 생은 이 파일을 지나가도 달라지지 않는다.
// P.flags.awol = { y, m, fid }  나선 해와 달, 떠난 문파. 이 동안에는 산문에 매이지 않는다(engine/life.js boundWhy·gateIn, v2/engine/world/village.js scale)
//
// 카드
//  자리: 말없이 떠났다 돌아온 날, 사문의 문 앞. 나는 봇짐을 멘 채다. 문지기가 스승(없으면 사문 어른)을 불러 왔다.
//  용건: 스승은 왜 말없이 갔는지 듣고 벌을 정하려 한다. 나는 문 안으로 들어가고 싶다.
//  아는 것: 스승은 내가 언제 없어졌는지 안다. 어디에 왜 갔는지는 모른다.
//  결과: 정직하면 벌은 받지만 사이가 남고, 둘러대다 들키면 사이까지 깎인다.
(function (G) {
'use strict';
const LIFE = G.LIFE, GO = LIFE && LIFE.GO; if (!GO) return;
const I = () => LIFE._in, J = (w, j) => I().J(w, j), say = (P, t, c, m) => I().say(P, t, c, m), A = LIFE.AWOL = {};
const fac = P => P.member && LIFE.facDef(P.member.fid), months = P => (P.year - P.flags.awol.y) * 12 + (P.month || 1) - P.flags.awol.m;
// 산문에 매여서 못 가는 것뿐인가. 나이가 어리거나 갇혔거나 다친 것은 어겨서 될 일이 아니다
A.can = P => {
  if (!P || !P.alive || !P.member || P.flags.awol || P.age < 15 || P.road || P.chain && !P.chain.paused || I().isHead(P)) return false;
  const f = fac(P); if (!f || f.lad !== 'sect' || P.place !== f.at) return false; const shut = () => !!GO.hold(P) || !!(LIFE.VIL && LIFE.VIL.scale(P).k < 3); if (!shut()) return false;
  P.flags.awol = { y: P.year, m: P.month || 1, fid: f.id }; try { return !shut(); } finally { delete P.flags.awol; }
};
A.go = P => { if (!A.can(P)) return false; P.flags.awol = { y: P.year, m: P.month || 1, fid: P.member.fid }; say(P, `새벽 종이 울리기 전에 봇짐을 메고 ${fac(P).n}의 뒷문을 나섰다. 누구에게도 말하지 않았다.`, 'act'); return true; };
const head = P => (P.bonds || []).find(b => b.alive !== false && !b.missing && !b.captive && (b.rels || []).includes('스승') && b.fid === P.member.fid) || (P.bonds || []).find(b => b.alive !== false && !b.missing && (b.rels || []).includes('사문 어른') && b.fid === P.member.fid) || null;
const pay = (P, merit, rep) => { P.merit = Math.max(0, (P.merit || 0) - merit); I().repAdd(P, P.member.fid, -rep, true); };
const GATE = `
문지기가 나를 보고 안으로 뛰어갔다. 조금 뒤 {who:이가} 나왔다. 나는 봇짐을 멘 채 문 앞에 서 있었다.
[오래비움] {who}: 네 자리는 치웠다. 돌아오지 않는 줄 알았다. 어디 있었느냐?
[!오래비움] {who}: 말없이 어디를 다녀왔느냐? 새벽마다 네 자리가 비어 있었다.
* 가 보고 싶은 데가 있어서 몰래 나갔다고 한다 -> 바른말
* 묻지 말고 벌부터 내려 달라고 한다 -> 벌
* 집에 급한 일이 있었다고 둘러댄다 (지략 55) -> 속음 / 들킴
* 바깥에서 산 떡 한 봉지를 내민다 -> 떡
# 바른말
나: 가 보고 싶은 데가 있었습니다. 허락을 안 해 주실 것 같아서 몰래 나갔습니다.
{who}: 물어보기는 했느냐? 안 물어봤으면 내가 뭐라고 할지 너는 모른다.
[오래비움] {who}: 겨울이 올 때까지 마당은 네가 쓸어라. 밥은 다 쓸고 먹고.
[!오래비움] {who}: 한 달 동안 마당은 네가 쓸어라. 다음에는 나한테 먼저 말해라.
나는 봇짐을 내려놓고 빗자루부터 찾았다.
~ bond-2 out:바른말
-> 끝
# 벌
나: 잘못했습니다. 벌부터 주십시오.
{who}: 벌은 준다. 그래도 어디 있었는지는 말해라. 찾으러 간 애들이 있다.
나는 다녀온 고을 이름을 댔다. {who:이가} 문지기를 불러 찾으러 나간 사람들을 도로 부르라고 했다.
{who}: 걔들이 돌아오면 밥상은 네가 차려라. 그게 벌이다.
~ bond-3 out:벌
-> 끝
# 속음
나: 집에서 급히 오라는 기별이 왔습니다. 여쭐 틈이 없었습니다.
{who}: 식구들은 괜찮으냐? 그럴 때는 문지기한테라도 말하고 가라.
{who:이가} 더 묻지 않고 길을 비켜 주었다. 저녁상에 내 몫이 따로 남아 있었다.
~ out:속음
-> 끝
# 들킴
나: 집에서 급히 오라는 기별이 왔습니다. 여쭐 틈이 없었습니다.
{who}: 네 집에는 내가 사람을 보냈다. 거기도 네가 안 왔다더라.
나는 할 말이 없었다. {who:이가} 문 안쪽의 빈 방을 가리켰다.
{who}: 저기서 자라. 네 말을 다시 믿을 때까지 심부름은 다른 애가 간다.
~ bond-10 out:들킴
-> 끝
# 떡
봇짐에서 떡을 꺼내 두 손으로 내밀었다.
{who}: 이걸 사려고 그 먼 데를 갔느냐?
나: 아닙니다. 오는 길에 샀습니다. 드리면 덜 혼날 것 같아서요.
{who:이가} 떡을 하나 집어 문지기에게 주었다.
{who}: 떡은 떡이고 벌은 벌이다. 내일부터 물은 네가 길어라.
~ bond-1 out:떡
-> 끝`;
A.month = function* (P) {
  const w = P.flags.awol; if (!w) return; if (P.road || P.member && P.place !== (fac(P) || {}).at) w.left = 1; if (!P.member || P.member.fid !== w.fid || I().isHead(P)) { delete P.flags.awol; return; } if (P.road || P.jail || P.captivity) return; const f = fac(P), n = months(P);
  if (P.place === f.at) {
    if (n < 1) return; delete P.flags.awol; if (!w.left) { say(P, '봇짐을 도로 풀어 이불 밑에 넣었다. 아무도 모르는 일이 되었다.', 'muted'); return; } const h = head(P); if (!h) { pay(P, n > 4 ? 40 : 15, n > 4 ? 16 : 6); say(P, `문지기가 장부에서 내 이름을 찾아 붉은 점을 찍었다. ${n > 4 ? '겨울이 올 때까지' : '한 달 동안'} 마당을 혼자 쓸었다.`, 'ng'); return; }
    const o = yield* LIFE.LEV.script(P, { id: 'awol:back', t: '비어 있던 자리', bg: 'sect', play: GATE }, { n: h, vars: { who: h.name }, tags: n > 4 ? ['오래비움'] : [], full: true }); if (!P.member) return; if (o !== '속음') pay(P, (n > 4 ? 40 : 15) * (o === '들킴' ? 2 : 1), (n > 4 ? 16 : 6) + (o === '들킴' ? 8 : 0)); return;
  }
  if (n >= 10 && !w.warn) { w.warn = 1; say(P, `${f.n}의 심부름꾼이 나를 찾아왔다. "반년 안에 안 돌아오시면 명부에서 이름을 지운답니다." 그는 그 말만 전하고 물 한 그릇을 마시고 돌아갔다.`, 'big'); }
  else if (n >= 16) { delete P.flags.awol; LIFE.expel(P, `명 없이 산문을 나온 지 한 해가 넘었다. 돌아오라는 말에도 가지 않았다.`); }
};
})(typeof window !== 'undefined' ? window : globalThis);
