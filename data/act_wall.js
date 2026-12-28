// 「…의 벽」 돌파 장면(engine/events/act.js 형식, 2026-12-20).
// 전에는 누가 앉아도 「고르게 민다 · 단번에 친다 · (스승·부모가 위면) 호법을 청한다」 두세 개가 늘 같았다(24생 측정에서 묶음 열여섯이 전부 이 둘·셋).
// 여기서는 벽 앞에 앉은 사람에 따라 선택지가 달라진다.
//  - 성미 급한 사람은 오늘 끝을 보려 하고, 겁 많은 사람은 앉기만 해도 손에 땀이 찬다(시작 글)
//  - 지난 싸움에서 본 한 수가 남아 있으면 그 수를 따라 민다 · 수읽기 밝은 사람은 오늘은 밀지 않고 막힌 자리만 짚어 둔다
//  - 마교 사람이나 마공을 익힌 사람은 피를 끓여 질러간다(잘 넘지만 기혈이 잘 뒤집힌다)
//  - 호법은 스승·부모가 위일 때만. 그 사람이 한마디 거든다
// 판정은 엔진(engine/life.js breakYear)이 그대로 한다. 이 장면은 고른 길(way)과 보탤 값(mod·dev)만 arg에 적어 돌려준다.
// px_wall_dev: 기혈이 뒤집히기 직전 한 번 더 고른다(멈춘다 · 끝까지 민다 · 사람을 부른다). 결과(out)는 엔진이 받아 처리한다.
(function (G) {
'use strict';
const A = () => G.LIFE.ACT;
// 호법 서는 사람의 호칭과 말씨: 사부·부모는 제자·자식에게 해라. 나는 사부·아버지께 합쇼, 어머니께 해요
const gName = g => g.rels.includes('스승') ? '사부' : g.rels.includes('아버지') ? '아버지' : '어머니';
const toG = (g, hap, hae) => (g.rels.includes('어머니') && !g.rels.includes('스승') ? hae : hap);

G.ACTS = G.ACTS || {};
G.ACTS.px_wall = {
  gap: 0, max: null,
  ctx: (P, t) => {
    const a = t.arg; if (!a) return null;
    const c = { a, cast: {}, label: {} };
    if (a.gd) { c.cast.g = a.gd; c.label.g = gName(a.gd); }
    c.maArt = !!(a.h && /마/.test((a.h.def && a.h.def.yy) || ''));
    return c;
  },
  happen: [{ id: 'wall', again: true, title: '벽 앞에서', main: 'g', w: () => 1,
    open: c => {
      const a = c.a, me = c.me, b = [];
      if (a.lead) b.push(['nar', a.lead]);
      b.push(['nar', a.wall + (a.bodyW ? ' 오늘 밤 그 벽 앞에 섰다.' : ' 오늘 밤 그 벽 앞에 앉았다.')]);
      // 앉은 사람의 마음: 성미·몸·지난번
      b.push(['nar', me.hot || me.zeal ? '가슴이 먼저 달아올랐다. 오늘 밤 끝을 보고 싶었다.'
        : me.timid ? '벽 앞에 앉기만 했는데 손바닥에 땀이 찼다. 기혈이 뒤집혔다는 사람 이야기가 자꾸 떠올랐다.'
        : me.frail ? '몸이 먼저 버텨 줄지가 걱정이었다. 지난번 다친 자리가 아직 욱신거렸다.'
        : me.proud ? '이 벽에서 몇 해를 묵는 사람도 있다고 했다. 나는 그런 사람이 아니다.'
        : me.cold || me.sharp ? '숨을 고르며 막힌 자리가 어디인지부터 짚어 보았다.'
        : '숨을 고르고 눈을 감았다.']);
      if (a.gd) b.push(['g', '{g|이가} 문간에 서서 나를 보았다.', a.gd.rels.includes('스승') ? (a.bodyW ? '오늘 해 볼 테냐. 몸이 먼저 알 거다.' : '오늘 앉을 테냐. 서두르면 기운이 먼저 안다.') : '오늘이냐. 무리는 하지 마라.']);
      return b;
    },
    opts: c => {
      const a = c.a, me = c.me, P = c.P, out = [];
      const set = (way, mod, dev, extra) => () => { Object.assign(a, { way, mod: mod || 0, dev: dev || 0 }, extra || {}); return { beats: [] }; };
      out.push({ id: 'even', t: a.bodyW ? '몸을 고르게 다잡으며 천천히 민다' : '기운을 고르게 다스리며 천천히 민다', hint: a.bodyW ? '오늘 넘지 못해도 다치지는 않을 것 같다' : '오늘 넘지 못해도 몸은 상하지 않을 것 같다', res: set('고르게') });
      out.push({ id: 'once', t: me.timid ? '눈을 질끈 감고 단번에 벽을 친다' : '단번에 벽을 친다', hint: a.bodyW ? (me.frail ? '넘을 수 있을 것 같다. 이 몸이 버틸지는 모르겠다' : '넘을 수 있을 것 같다. 몸이 상할 수도 있다') : '넘을 수 있을 것 같다. 기혈이 뒤집힐 수도 있다', res: set('단번', me.hot || me.zeal ? 3 : 0, me.frail ? 0.02 : 0) });
      if (a.gd) out.push({ id: 'guard', t: a.bodyW ? `${gName(a.gd)}께 봐 달라고 청한다` : `${gName(a.gd)}께 호법을 청한다`, hint: a.bodyW ? '곁에서 보아 주면 자세가 엇나가도 바로잡아 줄 것 같다' : '곁에서 지켜 주면 기운이 엇나가도 붙잡아 줄 것 같다', res: () => { Object.assign(a, { way: '호법', mod: 0, dev: 0 }); return { beats: [['me', '', toG(a.gd, '곁에 계셔 주십시오.', '곁에 있어 주세요.')], ['g', '{g|은는} 말없이 내 등 뒤에 앉았다.', '']] }; } });
      // 지난 싸움에서 본 것이 손끝에 남아 있다: 그 한 수를 따라 민다
      if (a.trig) out.push({ id: 'fight', t: '지난 싸움의 그 한 수를 따라 민다', hint: '그때 본 것이 아직 손끝에 남아 있다', res: set('고르게', 10, 0, { okText: '눈을 감자 그날 상대의 칼끝이 다시 보였다. 그 칼끝이 지나간 길을 따라 기운을 밀었다. 막혔던 자리가 그 길 위에 있었다.' }) });
      // 대기만성: 오래 고쳐 온 것을 처음부터 되짚으며 민다. 지난 싸움의 수가 있으면 그쪽이 먼저다(선택지는 넷까지)
      else if (a.late) out.push({ id: 'late', t: '첫 동작부터 되짚으며 천천히 민다', hint: '남보다 오래 걸린 만큼 빈 데가 없다', res: set('고르게', 10, 0, { okText: '처음 배운 동작부터 하나씩 짚어 올라갔다. 어려서 수백 번 고친 자리마다 기운이 걸리지 않고 지나갔다. 마지막 동작이 끝났을 때 벽은 이미 등 뒤에 있었다.' }) });
      // 수읽기 밝은 사람: 오늘은 밀지 않는다. 막힌 자리만 짚어 둔다
      if (me.sharp || me.cold || G.LIFE.ACT.top(P, '이해')) out.push({ id: 'map', t: '오늘은 밀지 않고 막힌 자리만 짚어 둔다', hint: '올해는 넘지 못한다. 다음번엔 어디를 밀지 안다', res: () => { Object.assign(a, { skip: true }); return { beats: [['nar', '밤새 기운을 벽 앞까지만 보냈다가 거두기를 되풀이했다. 새벽녘에 막힌 자리가 손에 잡히듯 그려졌다.'], ['nar', '오늘은 여기까지다. 다음번엔 어디를 밀어야 하는지 안다.']] }; } });
      // 마교 사람·마공: 피를 끓여 질러간다
      if (!a.bodyW && (me.ma || c.maArt)) out.push({ id: 'blood', t: '피를 끓여 벽을 깨부순다', hint: '잘 넘는다. 기혈이 뒤집히면 크게 다친다', res: set('단번', 14, 0.08, { okText: '혀끝을 깨물었다. 입안에 퍼진 피 맛에 기운이 끓어올랐다. 끓는 기운이 벽을 녹이듯 뚫고 들어갔다. 온몸의 핏줄이 한참 동안 붉게 비쳤다.' }) });
      return out.length > 4 ? out.filter(o => o.id !== 'map').slice(0, 4) : out;
    } }],
};

// 기혈이 뒤집히기 직전
G.ACTS.px_wall_dev = {
  gap: 0, max: null,
  ctx: (P, t) => {
    const a = t.arg; if (!a) return null;
    const c = { a, cast: {}, label: {} };
    if (a.help) { c.cast.hp = a.help; c.label.hp = a.helpN; }
    return c;
  },
  happen: [{ id: 'dev', again: true, title: '거꾸로 도는 기운', main: 'hp', w: () => 1,
    open: c => [['nar', '벽에 닿은 기운이 튕겨 나왔다. 튕긴 기운이 거꾸로 혈맥을 타고 올라왔다. 가슴이 터질 듯 부풀고 눈앞이 붉어졌다.'],
      ['nar', c.me.sharp || c.me.cold ? '지금 거두면 아직 늦지 않다. 한 호흡만 더 가면 돌이킬 수 없다.' : '이대로 두면 기혈이 뒤집힌다.']],
    opts: c => {
      const a = c.a, me = c.me, P = c.P, out = [];
      out.push({ id: 'stop', t: '기운을 거두고 멈춘다', hint: '쌓은 것을 조금 잃는다', c: '정신력', dc: 45 + (P.realm || 0) * 4, mod: () => (me.cold ? 8 : 0) - (me.hot ? 6 : 0), res: (c, ok) => { a.out = ok ? 'stop' : 'dev'; return { beats: ok ? [['nar', '이를 악물고 기운을 단전으로 끌어내렸다. 한 줄기씩, 거꾸로 오던 길을 되짚어 갔다. 새벽녘에야 숨이 고르게 돌아왔다.']] : [['nar', '거두려 했지만 기운이 말을 듣지 않았다.']] }; } });
      if (me.hot || me.proud || me.zeal || me.ma || G.LIFE.ACT.top(P, '의지')) out.push({ id: 'push', t: '여기서 물러서지 않는다. 끝까지 민다', hint: '벽에 금이라도 낼 수 있을 것 같다. 잘못되면 더 크게 다친다', c: '의지', dc: 65, mod: () => (me.zeal ? 6 : 0), res: (c, ok) => { a.out = ok ? 'crack' : 'dev2'; return { beats: ok ? [['nar', '거꾸로 오는 기운을 그대로 끌어안고 다시 벽으로 밀었다. 벽에서 쩍 하는 소리가 났다. 문은 열리지 않았지만 금이 간 자리가 똑똑히 남았다.']] : [['nar', '끝까지 밀었다. 벽보다 내 혈맥이 먼저 버티지 못했다.']] }; } });
      if (a.help) out.push({ id: 'call', t: `소리쳐 ${a.helpO} 부른다`, hint: '혼자서는 거둘 수 없을 것 같다', res: () => { a.out = 'saved'; return { beats: [['nar', '목이 터져라 불렀다. 문이 벌컥 열렸다.'], ['hp', '{hp|이가} 내 등에 손바닥을 붙였다. 들어온 내력이 거꾸로 오던 기운을 한 줄기씩 제자리로 돌려보냈다.', a.helpSay]] }; } });
      return out;
    } }],
};
})(typeof window !== 'undefined' ? window : globalThis);
