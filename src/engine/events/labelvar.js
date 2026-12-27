// 같은 선택지를 처지에 따라 다르게 보이기(2026-12-21 사용자). 화면에만 바꾼다. 엔진의 선택지 글과 고른 뒤의 길은 그대로다.
// 2026-12-24: 선택지의 끝말만 보고 「(상처를 안고)」 「(명이니)」 「(마지못해)」를 붙이던 표를 없앴다. 아이를 안고 자장가를 부르는 일에 「(상처를 안고)」가 붙고,
// 기꺼이 고르는 사람에게 「(마지못해)」가 붙었다. 이제 바꿔 보이는 길은 둘뿐이다.
//  1. CLEAR: 뜻이 흐린 선택지를 무엇을 하는 것인지 보이게 고친 글
//  2. 사건마다 손으로 쓴 꼴(src/data/dialogue/rp_ev_*.js의 vary) 가운데 고른 일을 바꾸지 않는 것: 바탕 글이 그대로 남고 앞에 까닭이나 태도만 붙은 것(「내기의 판이 될 생각은 없다며 사양한다」).
//     바탕에 없는 행동을 더한 꼴(「의원까지 불러 주고 나서 묻는다」)은 결과 글에 그 일이 없으므로 쓰지 않는다. 남는 사백여 개는 하나씩 읽고 두었다
// LIFE.LV.forms(P, q, label)은 지금 처지에서 열린 꼴 목록(측정용, scripts/metrics/lv_stat.js)
(function (G) {
  const LIFE = G.LIFE; if (!LIFE) return;
  const LV = LIFE.LV = {};
  const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').trim();
  const hash = s => { let h = 2166136261; for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); } return h >>> 0; };
  // 건드리지 않는 물음: 메뉴·글 적기·싸움 방식·이름 짓기
  const SKIP_ASK = /이름을 짓|태어|이번 달 할 일|앞으로 몇 해|올해 찾아갈|세력의 체제|상점|장터$|경매|^싸움$|^비무$|쓰러진 상대|대치|추격|난전|결전|방어전|약방|대장간|헌책방|가게|흑점|입문할 곳|어디로|무엇을 배울|어느 무공|성인식/;
  const SKIP_LAB = /^["“「(←◆]|…$|^다른 수|^그 밖의|^[^가-힣]| — /;
  // 바탕 글 앞에 붙어도 고른 일이 그대로인 말: 까닭(…라며, …마음에, …이라)과 태도(…듯, …처럼, …대로). 「장부를 태우고」 「문을 잠그고 나서」 같은 다른 행동은 아니다
  const REASON = /(다며|라며|자며|냐며|듯|처럼|대로|려고|으니|이라|라서|해서|마음에|생각에|말에|셈으로|뜻으로|지만|위해)$/, OTHER_ACT = /(^|\s)\S+(고|어|아)\s/, HOLLOW = /^(규율대로|교의 법대로|날이 밝는 대로|시키는 대로)$/;
  function keeps(label, v) {
    if (v.startsWith('(') || v === label || !v.endsWith(' ' + label)) return false;
    const pre = v.slice(0, -label.length).trim(); return REASON.test(pre) && !HOLLOW.test(pre) && !OTHER_ACT.test(pre.replace(/(다|라|자|냐)고 /g, ''));
  }
  LV.keeps = keeps;
  function ctx(P, q) {
    const RPT = LIFE.RPT; let c = null;
    try { c = RPT && RPT.ctxOf ? RPT.ctxOf(P, q) : null; } catch (e) { c = null; }
    c = c || { P, n: null, bond: 0, rel1: () => false, has: () => false, me: {}, kid: P.age < 15, old: P.age >= 55, hurt: P.hurt || 0, fame: 0, infamy: 0, wealth: P.wealth || 0, rank: 0, head: false };
    const n = c.n; c.diff = n && typeof n.realm === 'number' ? (P.realm || 0) - n.realm : null; // 경지 차(날것): 다섯 단계를 가르는 데
    c.junior = !!n && (c.rel1('제자', '사제', '사매', '자식', '손주', '아우') || (n.age || 30) + 12 < P.age);
    c.senior = !!n && (c.rel1('스승', '사부', '사형', '사저', '사숙', '사백', '아버지', '어머니', '장문인', '가주') || (n.age || 30) > P.age + 15);
    c.spar = /비무|대련|겨루|한 수|무관|교류|대회|도전/.test(`${plain(q.ask)} ${plain(typeof q.text === 'string' ? q.text : '').slice(0, 200)}`);
    c.dead = /죽이|죽는|죽을|죽인|목숨|피를|피투성|살수|습격|추살|원수|칼을 뽑|칼자루|칼끝|매복|자객|칼부림|해치러|목을 노|보복|뒤탈|복수|원한을 갚|쫓기|추격/.test(`${plain(q.ask)} ${plain(typeof q.text === 'string' ? q.text : '').slice(0, 400)}`);
    { const RL = LIFE.RPT && LIFE.RPT.last; if (RL && RL.q && plain(RL.q.ask) === plain(q.ask) && /^(hostile|war|crime)$/.test(RL.kind || '')) c.dead = true; } // 대응 층이 이 물음을 싸움·전장·범죄로 읽었으면 목숨이 걸린 자리
    c.mood = P.disp || (P.flags && P.flags.disp) || null;
    const tr = c.me && c.me.tr ? c.me.tr : new Set((P.traits || []).map(t => t.n || t));
    c.tr = x => tr.has(x);
    return c;
  }
  // 지금 처지에서 열린 꼴
  function forms(P, q, label, c) {
    const l = plain(label), ask = plain(q.ask), EV = (G.RP_EV || {})[ask] || (G.RP_EV || {})[ask.replace(/^.*· /, '').trim()], V = EV && EV.vary && EV.vary[l], out = [];
    if (V) for (let [w, t] of V) {
      if (!keeps(l, t)) continue;
      let ok = false; try { ok = typeof w === 'function' ? !!w(c) : !!w; } catch (e) { ok = false; }
      if (ok && /\{(n|fac)[|}]/.test(t)) { if (/\{n/.test(t) && !c.n) ok = false; else if (LIFE.RPT && LIFE.RPT.fill) t = LIFE.RPT.fill(t, c); } // {n}은 상대 이름으로 채우고, 상대가 없으면 그 꼴은 쓰지 않는다
      if (ok) out.push(t);
    }
    return out;
  }
  LV.forms = function (P, q, label) { return [plain(label)].concat(forms(P, q, label, ctx(P, q))); };
  // 한 선택지의 꼴 하나: 사건·해마다 고정(깜박이지 않게)
  function pick(P, q, label, c) { const fs = forms(P, q, label, c); return fs.length ? fs[hash(`${plain(q.ask)}|${plain(label)}|${P.year}|${P.month || 0}`) % fs.length] : label; }
  // 보여 줄 물음 전체에 입힌다. 선택지 글을 키로 쓰는 표시 자료(_rp, _lead)도 따라 바꾼다
  // 말뜻이 흐린 선택지는 무엇을 하는 것인지 보이게 바꿔 보인다(2026-12-24 사용자: 의미를 도저히 못 알아먹겠다). 엔진의 글은 그대로다
  const CLEAR = {
    '빠름을 붙든다': '남보다 먼저 베는 법만 판다', '무거움을 붙든다': '한 칼에 눌러 버리는 힘을 기른다', '변화를 붙든다': '같은 초식에서 매번 다른 끝을 낸다',
    '지킴을 붙든다': '받아 내고 버티는 법을 몸에 새긴다', '읽기를 붙든다': '상대가 칠 자리를 먼저 읽는 눈을 기른다',
    '몸을 고르게 다잡으며 천천히 민다': '서두르지 않고 조금씩 벽을 민다', '기운을 고르게 다스리며 천천히 민다': '서두르지 않고 기운을 조금씩 벽에 댄다',
    '단번에 벽을 친다': '몸이 상하더라도 오늘 단번에 뚫는다', '눈을 질끈 감고 단번에 벽을 친다': '겁이 나지만 오늘 단번에 뚫는다',
    '스승의 가르침 한 마디를 되새긴다': '스승이 싸울 때 하라던 대로 숨부터 고른다', '지난 싸움의 그 한 수를 따라 민다': '지난 싸움에서 본 상대의 한 수를 흉내 내며 벽을 민다',
  };
  LV.dressQ = function (P, q) {
    if (!P || P.auto || !q || q.input || !Array.isArray(q.options) || q.options.length < 2) return q;
    if (SKIP_ASK.test(plain(q.ask))) return q;
    const c = ctx(P, q), map = {};
    const opts = q.options.map(o => {
      const l = plain(Array.isArray(o) ? o[0] : o);
      if (!l || SKIP_LAB.test(l) || l.length > 26 || /\(/.test(l)) return o;
      const v = CLEAR[l] || pick(P, q, l, c);
      if (v === l) return o;
      map[l] = v;
      return Array.isArray(o) ? [v].concat(o.slice(1)) : v;
    });
    if (!Object.keys(map).length) return q;
    const out = Object.assign({}, q, { options: opts, _dressed: map });
    if (q._rp) { const r = {}; for (const [k, v] of Object.entries(q._rp)) r[map[k] || k] = v; out._rp = r; }
    if (q._lead && map[q._lead]) out._lead = map[q._lead];
    return out;
  };
  LV.undress = l => plain(l).replace(/^\([^)]*\)\s*/, '');
})(typeof window !== 'undefined' ? window : globalThis);
