// 가까운 사람의 죽음(2026-12-31 손 플레이: 아버지의 죽음이 「그렇게 석 달이 지났다」 사이에 한 줄로, 그것도 두 번 지나갔다). 걷는 화면에서는 그 달에 멈춰 빈소에 앉는다.
//  LIFE.MOURN.note(P, n, uf)  적어 둔다(engine/life.js npcYear와 engine/world/worldlife.js가 부른다). 적었으면 true이고, 부르는 쪽은 부고 한 줄을 쓰지 않는다
//  LIFE.MOURN.due(P)          치를 사람. v4/scene.js가 달이 바뀔 때 본다        LIFE.MOURN.run(P, n)  빈소
// 카드 — 자리: 집이나 그 사람 집의 빈소, 멀리 있으면 소식을 받은 데 / 온 까닭: 병과 나이, 싸움(엔진이 고른 까닭 그대로) / 바라는 것: 떠난 사람을 보내는 것 / 막는 것: 멀리 있으면 이미 장례가 끝났다 / 고르면: 남은 식구와 가까워지거나, 부의를 내거나, 혼자 운다 / 뒷일: 남은 식구의 정, 무덤 이야기(n.buried9)
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return; const M = LIFE.MOURN = {}, I = () => LIFE._in, has = (n, l) => (n.rels || []).some(r => l.includes(r)), now = P => P.year * 12 + (P.month || 1);
const UP = ['아버지', '어머니', '할머니', '할아버지'], HOME = UP.concat('배우자', '형제자매', '자식');
M.note = (P, n, uf) => { if (!P.walks || P.auto || !P.alive || has(n, ['원수'])) return false; n.grief9 = { at: now(P), uf: uf || '' }; return true; };
M.due = P => P.auto || P.jail || P.captivity || P.closed || P.road || P.chain || (P.hurt || 0) >= 3 ? null : (P.bonds || []).find(b => b.grief9 && b.alive === false) || null;
const word = (P, n) => has(n, ['배우자']) ? n.sex === 'f' ? '아내' : '남편' : UP.find(r => has(n, [r])) || (has(n, ['스승']) ? `스승 ${n.name}` : n.name);
const list = (P, n) => { const J = I().J, w = word(P, n), kin = has(n, HOME), up = has(n, UP), kid = P.age < 11, home = kin ? P.home === P.place && (n.home == null || n.home === P.home) : n.home === P.place || !!(n.fid && P.member && P.member.fid === n.fid), late = now(P) - n.grief9.at > 2, here = home && !late, why = n.cause || '병을 앓다가', gone = `${J(w, '이가')} ${why} 세상을 떠났다`, bury = kin ? `이튿날 아침에 상여를 따라 뒷산에 올라가 ${J(w, '을를')} 묻었다.` : '';
  const left = (P.bonds || []).find(b => b !== n && b.alive !== false && !b.missing && has(b, up ? ['어머니', '아버지'] : ['배우자', '어머니', '아버지']) && (b.home == null || b.home === P.home)), lw = left && word(P, left), warm = (b, v) => { if (b) b.bond = Math.min(100, (b.bond || 0) + v); };
  if (kin && here && kid) return [`${gone}. 어른들이 방에 빈소를 차렸다. 집에 사람이 가득한데 나를 부르는 사람은 없었다. 어디에 가 있을까.`, [
    left && [`${lw} 곁에 붙어 있는다`, () => { warm(left, 6); return `${J(lw, '은는')} 나를 무릎에 앉히고 아무 말도 하지 않았다. 나는 그대로 잠들었다. 이튿날 어른들을 따라 뒷산에 올라가 흙을 한 줌 뿌렸다.`; }],
    [`${J(w, '이가')} 언제 일어나느냐고 묻는다`, () => '옆집 아주머니가 대답하지 못하고 나를 안아 주었다. 이튿날 뒷산에서 관이 땅에 들어가는 것을 보았다. 그제야 다시 안 일어난다는 것을 알았다.'],
    [`${w} 신을 제자리에 갖다 놓는다`, () => `댓돌 밑에 밀려나 있던 ${w} 신을 늘 놓던 자리에 갖다 놓았다. 장례가 끝나고도 그 신은 아무도 치우지 않았다.`],
    ['부엌에 가서 심부름을 거든다', () => '그릇을 나르고 물을 떠 왔다. 아주머니들이 나를 보다가 고개를 돌렸다. 이튿날 뒷산에서 흙을 한 줌 뿌리고 내려왔다.'],
    ['이불을 쓰고 눕는다', () => '이불 속에 있는데 곡소리가 다 들렸다. 아침에 이웃 아주머니가 업어서 뒷산에 데려갔다.']]];
  if (kin && here) return [`${gone}. 방에 빈소를 차렸고, 이웃들이 번갈아 와서 부엌일을 거들었다. 내일 아침이면 상여가 나간다. 오늘 밤을 어떻게 보낼까.`, [
    ['빈소에서 밤을 새운다', () => `촛불이 꺼지지 않게 심지를 자르며 밤을 새웠다. 새벽에 이웃 노인이 와서 이제 눈 좀 붙이라고 했다. ${bury}`],
    left && [`${lw} 곁에 앉아 있는다`, () => { warm(left, 8); return `${J(lw, '은는')} 한참 말이 없다가 ${J(w, '과와')} 지낸 이야기를 했다. 나는 듣기만 했다. ${bury} 내려오는 길에는 ${lw} 손을 잡고 걸었다.`; }],
    (n.age || 0) >= 30 && [`찾아온 사람들에게 ${w} 이야기를 듣는다`, () => `한 사람은 흉년에 쌀을 얻어 갔다고 했고, 한 사람은 빌린 돈을 아직 못 갚았다고 했다. 모르던 이야기가 많았다. ${bury}`],
    ['혼자 뒷마당에 나가 있는다', () => `사람 없는 데로 가서 한참 울었다. 돌아오니 누가 내 신을 가지런히 돌려 놓았다. ${bury}`],
    ['손님들 신을 정리하고 상을 나른다', () => `손을 놀리는 편이 나았다. 밤이 깊어 손님이 다 간 뒤에야 앉았다. ${bury}`]]];
  if (kin) return [`집에서 사람이 왔다. ${gone}고 했다. 장례는 벌써 치렀고, 무덤은 뒷산에 썼다고 했다. 이제 어떻게 할까.`, [
    [up || has(n, ['배우자']) ? '집 쪽을 보고 절을 올린다' : '집 쪽을 보고 한참 서 있는다', () => up || has(n, ['배우자']) ? '마당에 나가 집이 있는 쪽으로 절을 두 번 했다. 일어나는 데 오래 걸렸다.' : '마당에 나가 집이 있는 쪽을 보고 해가 질 때까지 서 있었다.'],
    ['마지막에 무슨 말을 했는지 묻는다', () => up ? '심부름 온 사람은 내가 밥은 먹고 다니느냐고 물으셨다고 했다. 더 물을 말이 없었다.' : '심부름 온 사람은 내가 언제 오느냐고 물었다고 했다. 더 물을 말이 없었다.'],
    (P.wealth || 0) >= 20 && ['제사에 쓰라고 열 냥을 보낸다', () => { P.wealth -= 10; warm(left, 5); return '열 냥을 싸서 심부름 온 사람 편에 맡겼다. 그 사람은 두 손으로 받아 품에 넣고 바로 돌아갔다.'; }],
    ['하던 일을 놓고 방에 들어가 눕는다', () => '문을 닫고 누웠다. 누가 문밖에 밥을 놓고 갔는데 이튿날까지 그대로 있었다.'],
    ['심부름 온 사람을 하룻밤 재워 보낸다', () => '그 사람은 장례에 누가 왔는지 하나하나 일러 주었다. 나는 이름을 다 들었다. 아침에 동구 밖까지 배웅했다.']]];
  if (here) return [`${gone}. ${has(n, ['스승']) ? '나는 곁에서 임종을 지켰다. 문하 사람들이 모여 빈소를 차렸다.' : '빈소를 차렸다는 말을 듣고 그 집으로 갔다.'} 여기서 무엇을 할까.`, [
    ['밤새 빈소를 지킨다', () => '식구들이 번갈아 쉬는 동안 향이 꺼지지 않게 했다. 아침에는 관을 함께 메고 산에 올랐다.'.replace('식구들이', has(n, ['스승']) ? '다른 사람들이' : '식구들이')],
    (P.wealth || 0) >= 10 && P.age >= 14 && ['닷 냥을 부의로 내놓는다', () => { P.wealth -= 5; return '닷 냥을 내놓고 절을 했다. 상을 치르던 사람이 문밖까지 나와 고맙다고 했다.'; }],
    ['함께 지낸 이야기를 들려준다', () => '모인 사람들이 처음 듣는 이야기라며 웃다가 울었다. 나도 그랬다.'],
    ['절만 하고 돌아온다', () => '절을 하고 나왔다. 더 앉아 있으면 못 일어날 것 같았다.'],
    ['부엌에 들어가 일손을 돕는다', () => '물을 긷고 불을 땠다. 울던 사람들이 밥을 먹는 것을 보고 나서 돌아왔다.']]];
  return [`소식이 왔다. ${gone}고 했다. 장례는 벌써 끝났다고 했다. 어떻게 할까.`, [
    P.age >= 15 && ['술을 한 잔 따라 맞은편에 놓는다', () => '맞은편 자리에 잔을 놓고 술을 따랐다. 그 잔은 이튿날 아침에 내가 비웠다.'],
    ['어디에 묻혔는지 묻는다', () => '볕이 잘 드는 언덕이라고 했다. 가는 길을 물어 외워 두었다.'],
    ['소식을 가져온 사람에게 밥을 차려 준다', () => '그 사람은 먼 길을 왔다며 두 그릇을 비웠다. 먹으면서 마지막 며칠의 이야기를 들려주었다.'],
    ['늘 하던 대로 일하러 나간다', () => '일하는 동안에는 괜찮았다. 저녁에 밥을 먹다가 생각이 나서 숟가락을 놓았다.'],
    ['그 사람이 준 것이 남아 있는지 짐을 뒤진다', () => '짐을 다 꺼내 보았지만 남은 것이 없었다. 함께 다닌 길은 아직 다 기억났다.']]]; };
M.list = list; M.run = function* (P, n) { const g = n.grief9, i = I(), [text, l0] = list(P, n), l = l0.filter(Boolean).slice(0, 4); n.buried9 = P.year; if (has(n, HOME)) P.flags.mourn9 = now(P); if (n.died == null) n.died = P.year; const mm = P.month, c = yield { ask: '빈소', text, month: mm, options: l.map(x => [x[0], '']) }; i.say(P, text, 'big', mm); const x = l[c] || l[0]; i.say(P, x[1](), 'bond', mm); if (g.uf) i.say(P, g.uf, 'muted', mm); n.grief9 = null; if (g.house) i.inheritHouse(P, n); };
// ---------- 상중과 겹친 이야기 ----------
// 할아버지를 묻은 다음 장면이 술자리였다(2026-12-31 손 플레이). 식구를 묻고 석 달은 잔치와 술로 여는 장면을 열지 않는다. 걷는 화면만의 일이라 v2의 생은 달라지지 않는다
// 뒤가 붙은 무공책을 산 이야기도 둘이라, 하나를 겪은 생에는 다른 하나를 열지 않는다
const JOLLY = /잔치|술판|술자리|기루|주루|노래를 부|춤을 추|한 잔|한잔|취해|취한|등불 축제|생일/, joy = {}, BOOK = ['p13_demon_book_price/page', 'p12_copy/blood'];
const jolly = k => { if (k in joy) return joy[k]; const t = LIFE.DRAW && LIFE.DRAW.index()[k]; return joy[k] = !!t && JOLLY.test((t.split(/^[ \t]*여는/m)[1] || '').split(/^[ \t]*길 /m)[0]); };
const mon0 = LIFE.monOf; if (mon0) LIFE.monOf = (P, id, h) => { if (!mon0(P, id, h)) return false; if (!P.walks) return true; const k = id + '/' + h, t = BOOK.indexOf(k); if (t >= 0) { const [a, b] = BOOK[1 - t].split('/'); if (((P.actMem || {})[a] || []).some(x => x.h === b)) return false; } return !(P.flags && P.flags.mourn9 && now(P) - P.flags.mourn9 <= 3 && jolly(k)); };
// ---------- 부모를 다 잃은 아이 ----------
// 여섯 살에 부모를 잃은 아이가 다음 달부터 혼자 집을 지키고 살았다(2026-12-31 손 플레이). 열네 살이 안 된 아이만 남으면 누군가 와서 맡는다
// 카드 — 자리: 내 집 / 온 까닭: 어른이 하나도 안 남았다 / 바라는 것: 아이를 굶기지 않는 것 / 막는 것: 없다 / 고르면: 정이 조금 다르게 시작한다 / 뒷일: 친척과 스승은 이 집에서 함께 살고, 이웃은 밥때마다 들여다본다(P.flags.ward9)
const KIN9 = ['친척', '외할머니', '외할아버지', '외삼촌', '이모', '고모', '큰아버지', '숙부', '백부', '삼촌'], fit9 = n => n.alive !== false && !n.missing && !n.apart && !n.captive && !(n.jail > 0) && !(n.gone > 0) && (n.age || 0) >= 18 && !has(n, ['원수']);
M.alone = P => P.age >= 4 && P.age < 14 && P.home === P.place && !P.member && !P.auto && !P.jail && !P.captivity && !P.closed && !P.road && !(P.origin && (P.origin.tag || []).some(t => /고아|거지|떠돌이/.test(t))) && !(P.flags.ward9 && (P.bonds || []).some(b => b.id === P.flags.ward9 && fit9(b))) && !(P.bonds || []).some(b => (b.family || has(b, HOME)) && fit9(b)) && !M.due(P);
const guard9 = P => { const by = l => (P.bonds || []).filter(b => fit9(b) && l(b)).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0], m = by(b => has(b, ['스승']) && !b.fid); if (m) return [m, '스승']; const k = by(b => has(b, KIN9) && (b.age || 0) < 70); if (k) return [k, '친척']; const e = by(b => has(b, ['이웃']) && (b.home == null || b.home === P.home) && (b.age || 0) >= 25 && (b.age || 0) < 66); return e ? [e, '이웃'] : null; };
M.ward = function* (P) { const g = guard9(P); if (!g) return; const [n, k] = g, i = I(), J = i.J, r = k === '친척' ? (KIN9.slice(1).includes(n.role) ? n.role : '친척') : '', nm = r ? `${r} ${n.name}` : n.name, mu = P.saga && P.saga.id === 'bloodfeud' ? P.saga.cast['은인'] : null, burnt = !!mu, f = n.sex === 'f', q = (a, b) => f ? b : a; P.flags.ward9 = n.id;
  if (k !== '이웃') { n.family = true; n.home = P.home; if (r && r !== '친척' && !has(n, [r])) n.rels.unshift(r); }
  const text = k === '스승' ? `${J(n.name, '이가')} ${burnt ? '타다 남은 집에 방 한 칸을 고쳐 놓았다' : '짐을 지고 우리 집으로 왔다'}. "너를 혼자 두고 다닐 수는 없다. 네가 클 때까지 나도 여기서 살겠다."`
    : k === '친척' ? `${burnt && mu !== n && mu.alive !== false ? `${J(mu.name, '이가')} 나를 고향 집에 데려다주었다. ` : ''}${J(nm, '이가')} ${burnt ? '먼저 와서 타다 남은 방을 고치고 있었다' : '소식을 듣고 짐을 지고 왔다'}. "${q('이제부터 나랑 여기서 살자. 밥은 내가 하마.', '이제부터 나랑 여기서 살자. 밥은 내가 해 줄게.')}"`
    : `집에 어른이 한 사람도 남지 않았다. 해 질 녘에 이웃 ${J(n.name, '이가')} 밥상을 들고 왔다. "${q('밥때마다 우리 집으로 오너라. 밤에는 내가 들여다보마.', '밥때마다 우리 집으로 와. 밤에는 내가 들여다볼게.')}"`;
  const l = [['고개를 끄덕이고 곁에 가서 앉는다', 6, `${J(n.name, '은는')} 아무 말도 하지 않고 내 밥그릇에 밥을 더 얹어 주었다.`], ['언제까지 그렇게 해 줄 거냐고 묻는다', 4, `"${q('네가 다 클 때까지.', '네가 다 클 때까지.')}" ${J(n.name, '은는')} 바로 대답했다.`], ['밥은 나도 할 줄 안다고 한다', 5, `${J(n.name, '은는')} 웃지 않고 쌀 씻는 바가지를 내 손에 쥐여 주었다. 그날 밥은 조금 탔는데 둘이서 다 먹었다.`], ['아무 말도 하지 않고 방에 들어간다', 2, `문밖에서 그릇 씻는 소리가 났다. ${J(n.name, '은는')} 나를 부르지 않았고, 아침에 보니 머리맡에 밥이 놓여 있었다.`]];
  const mm = P.month, c = yield { ask: '함께 살 사람', text, who: n, month: mm, options: l.map(x => [x[0], '']) }, x = l[c] || l[0]; i.say(P, text, 'big', mm); n.bond = Math.min(100, Math.max(0, n.bond || 0) + 12 + x[1]); i.say(P, x[2], 'bond', mm); };
// ---------- 먼 데로 떠난 벗 ----------
// 「한 해 뒤에 온다」며 떠난 벗이 여덟 달 만에 아무 말 없이 와 있었다. 떠난 동안에는 만날 수 없고, 돌아온 달에 소식이 들린다
M.trip = (P, n, months) => { if (P.walks && n) n.trip9 = now(P) + months; };
M.off = (P, n) => !!(P.walks && n.trip9 && n.trip9 > now(P));
M.month = P => { for (const n of P.bonds || []) if (n.trip9 && n.trip9 <= now(P)) { n.trip9 = 0; if (n.alive !== false && !P.jail && !P.captivity) I().say(P, `국경 너머로 갔던 ${J9(n.name)} 돌아왔다. 얼굴이 까맣게 탔고, 짚신은 한 켤레만 남아 있었다.`, 'bond', P.month); } };
const J9 = s => I().J(s, '이가');
})(typeof window !== 'undefined' ? window : globalThis);
