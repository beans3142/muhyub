// 누가 누구에게 어떤 말투를 쓰는가(2026-12-31 사용자: 「아이뿐만 아니라 처지든 뭐 이것저것 고려해야지. 평민이 부잣집이나 무인, 노인이나 성격 그런 것도」).
// 지도 위에서 내게 하는 말은 모두 v4/town.js put(…, 'say')를 지나므로 여기 한 곳에서 정한다. 규칙은 docs/rules/dialogue.md D11.
//  보는 것: 나이 차, 신분(평민·부잣집·무가·관원), 말하는 이의 성미, 한집안의 항렬(문파 안은 v4/sect.js가 정하므로 그대로 둔다)
//  V4.tone.of(P, m) → '귀' 귀한 집 아이에게 높인다 · '애' 아이에게 놓는다 · '낮' 하게체 · '평' 하오체 · '높' 합쇼체
//  V4.tone.fit(P, m, 글) → 하오체·해요체로 적힌 말을 그 말투로 바꾼다. 아이 말과 문파 안의 말, 이미 놓은 말은 건드리지 않는다
(G => { 'use strict'; const V4 = G.V4 = G.V4 || {}, T = V4.tone = {};
const meta = m => (G.PORTRAIT_META || {})[String(m.id || '').split('~')[0]] || {}, AGE = { kid: 9, teen: 15, man: 38, woman: 38, old: 68, mart: 32, monk: 40 };
const H = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 997) / 997; };
T.age = m => m.kind === 'kid' ? 9 : m.age || (m.sect && m.sect.age) || meta(m).age || AGE[m.kind] || 38;
// 내 집안이나 이름이 남보다 위에 있는가. 겉으로 드러나는 것만 본다: 이름난 집의 자식, 큰살림, 벼슬, 허리에 찬 칼과 무위
T.high = P => { const s = LIFE.SOC && LIFE.SOC.status(P) || ''; if (/관원|황족/.test(s)) return 2; if (LIFE.clanHome && LIFE.clanHome(P) || P.age < 20 && P.house && !P.house.split && P.house.w >= 3000 || (P.wealth || 0) >= 5000 || /사\(士\)/.test(s)) return 1; return P.age >= 16 && (P.realm || 0) >= 2 ? 1 : 0; };
// 말하는 이가 아랫자리인가. 부잣집 사람, 무인, 관의 사람, 절과 도관의 사람은 남의 집 자식이라고 굽히지 않는다
T.plain = m => !(m.monk || m.guard || m.sect || m.rank === 'rich' || /^(mart|monk)$/.test(m.kind) || /^(mart|escort|gov|scholar|noble|monk|nun|tao)$/.test(meta(m).cls || ''));
T.mood = m => { const u = H((m.key || m.name9 || m.id || '') + '성미'); return u < .22 ? '점잖' : u > .8 ? '괄괄' : ''; };
T.of = (P, m) => { const a = T.age(m), low = T.high(P) > 0 && T.plain(m), mood = T.mood(m); if (P.age < 13) return low && !(a > 57 && mood === '괄괄') ? '귀' : '애'; if (low && !(a > 57 && mood !== '점잖')) return '높'; if (T.high(P) > 1) return '높'; if (P.age < 19 && a >= P.age + 10) return mood === '점잖' ? '평' : '낮'; if (P.age >= a + 25) return '높'; return '평'; };
// ── 말끝 바꾸기 ── 하오체와 해요체의 말끝은 정해져 있어 그 말끝만 갈아 끼운다. 모르는 말끝은 그대로 둔다. 바뀐 글 전부를 tools/checks/check_tone.cjs가 읽어 본다
const J = c => { const n = c.charCodeAt(0) - 0xAC00; return n >= 0 && n < 11172 ? n % 28 : -1; }, put = (c, f) => String.fromCharCode(c.charCodeAt(0) - J(c) + f);
const LOW = [[/드시겠소\?/, '들겠나?'], [/시겠소\?/, '겠나?'], [/계시오\?/, '있나?'], [/계시오/, '있게'], [/드시오/, '들게'], [/주무시오/, '자게'], [/말씀하시오/, '말하게'], [/([가-힣])셨소\?/, (a, b) => ({ 보: '봤나?', 오: '왔나?', 드: '들었나?', 하: '했나?', 으: '었나?', 가: '갔나?', 다치: '다쳤나?' }[b] || a)], [/아시오\?/, '아나?'], [/찾으시오\?/, '찾나?'], [/([가-힣])으시오\?/, '$1나?'], [/([가-힣])시오\?/, '$1나?'], [/([가-힣])으시오/, '$1게'], [/마시오/, '말게'], [/([가-힣])시오/, '$1게'], [/([가-힣])소\?/, '$1나?'], [/([가-힣])소/, '$1네']];
const OPEN = c => J(c) === 0;
const lowS = s => { const e = /[.!?…~]*$/.exec(s)[0], b = s.slice(0, s.length - e.length), q = e.includes('?'); if (!/(오|소|요)$/.test(b) || /십시오$|다오$|소이까|(?<!못 )(?:어|아|여|해|려) 주오$/.test(b)) return s; for (const [r, w] of LOW) { const t = (b + (q ? '?' : '')), m = new RegExp('(?:' + r.source + ')$').exec(t); if (m) { const o = t.replace(new RegExp(r.source + '$'), w); if (o !== t) return q ? o.replace(/\?$/, '') + e : o + e; } }
  if (/누구요$/.test(b)) return b.replace(/누구요$/, '누군가') + e; let m = /^(.*[가-힣])이오$/.exec(b); if (m && J(m[1].slice(-1)) > 0 && !/(보|쓰|들|놓|쌓|모|섞|먹|속|붙|줄|높|죽|벌|움직|숨|녹|꺾|깎|쏟|기울)$/.test(m[1])) return m[1] + (q ? '인가' : '일세') + e; m = /^(.*(?:거|데|때|자리|바|터|차|채|째|위|뒤|여기|저기|거기))요$/.exec(b); if (m) return m[1] + (q ? '인가' : '일세') + e; m = /^(.*([가-힣]))오$/.exec(b); if (m && OPEN(m[2]) && m[2] !== '시') return m[1] + (q ? '나' : '네') + e; return s; };
const highS = s => { const e = /[.!?…~]*$/.exec(s)[0], b = s.slice(0, s.length - e.length), q = e.includes('?'), D = q ? '니까' : '니다'; if (!/(오|소|요)$/.test(b) || /십시오$|다오$|소이까|(?<!못 )(?:어|아|여|해|려) 주오$/.test(b)) return s; let m; if (/누구요$/.test(b)) return b.replace(/누구요$/, '누구십니까') + e; if (q && (m = /^(.*)시오$/.exec(b)) && !/십$/.test(m[1])) return m[1] + '십니까' + e; if ((m = /^(.*[가-힣])시오$/.exec(b))) return m[1] + '십시오' + e; if ((m = /^(.*[가-힣])소$/.exec(b))) return m[1] + '습' + D + e; if ((m = /^(.*[가-힣])이오$/.exec(b))) return m[1] + '입' + D + e; if ((m = /^(.*(?:거|데|때|자리|바|터|차|채|째|위|뒤|여기|저기|거기))요$/.exec(b)) && !/는데요$/.test(b)) return m[1] + '입' + D + e; if ((m = /^(.*)([가-힣])오$/.exec(b)) && OPEN(m[2]) && m[2] !== '시') return m[1] + put(m[2], 17) + D + e; return s; };
const POL = [[/말씀하세요/, '말해'], [/하세요/, '해'], [/주세요/, '줘'], [/보세요/, '봐'], [/가세요/, '가'], [/오세요/, '와'], [/드세요/, '먹어'], [/앉으세요/, '앉아'], [/계세요\?/, '있어?'], [/계세요/, '있어'], [/마세요/, '마'], [/보셨어요/, '봤어'], [/오셨어요/, '왔어'], [/드셨어요/, '먹었어'], [/하셨어요/, '했어'], [/오셨네요/, '왔네'], [/돌아오세요/, '돌아와'], [/꿰매세요/, '꿰매'], [/아세요/, '알아'], [/아니에요/, '아니야'], [/이에요/, '이야'], [/예요/, '야'], [/을까요/, '을까'], [/([가-힣])요/, '$1']];
const polS = s => { const e = /[.!?…~]*$/.exec(s)[0], b = s.slice(0, s.length - e.length); if (!/요$/.test(b) || /(거|데|게)요$/.test(b) && !/(는데|할게|을게|갈게|줄게|볼게)요$/.test(b)) return s; const q = e.includes('?'); for (const [r, w] of POL) { const t = b + (q && /\\\?/.test(r.source) ? '?' : ''), o = t.replace(new RegExp(r.source.replace('\\?', '\\?') + '$'), w); if (o !== t) return o.replace(/\?$/, '') + e; } return s; };
const cut = t => t.match(/[^.!?…]+[.!?…~]*["”’]?\s*/g) || [t], run = (t, f) => cut(t).map(s => { const w = /\s*$/.exec(s)[0]; return f(s.slice(0, s.length - w.length)) + w; }).join('');
const ME = t => t.replace(/(^|[\s,“])나는 /g, '$1저는 ').replace(/(^|[\s,“])내가 /g, '$1제가 ').replace(/(^|[\s,“])나도 /g, '$1저도 ').replace(/(^|[\s,“])나한테/g, '$1저한테').replace(/(^|[\s,“])내 /g, '$1제 ').replace(/(^|[\s,“])우리 집/g, '$1저희 집');
const DOWN = t => t.replace(/(^|[\s,“])저는 /g, '$1나는 ').replace(/(^|[\s,“])제가 /g, '$1내가 ').replace(/(^|[\s,“])저도 /g, '$1나도 ').replace(/(^|[\s,“])저한테/g, '$1나한테').replace(/(^|[\s,“])저희 /g, '$1우리 ');
T.turn = (k, t, f) => {
  if (k === '낮' || k === '애') { const o = run(t, lowS).replace(/거일세/g, '걸세').replace(/으시면/g, '으면').replace(/당신/g, '자네').replace(/합시다/g, '하세').replace(/드리겠네/g, '주겠네'); if (o !== t || !f) return o; const b = DOWN(run(t, polS)); /* 한마디라도 높임이 남으면 섞어 쓰지 않고 그대로 둔다 */ return /셔|셨|시면|시겠|시는|시고|드릴|드려|계시|계셔|세[.!?…]|요[.!?…]|말씀|죄송|저희|주무/.test(b) ? t : b; }
  if (k === '높' || k === '귀') { const o = run(t, highS).replace(/거입/g, '겁'); return o === t ? t : ME(o); } return t; };
T.fit = (P, m, t) => { if (!t || !P || !m || m.me || m.who || m.kind === 'kid' || m.beast || m.sect || /^[“"「(]/.test(t)) return t; const k = T.of(P, m); return T.turn(k, t, (m.sex || meta(m).sex) === 'f'); };
// 귀한 집 아이를 부르는 말
T.call = P => P.sex === 'f' ? '아가씨' : '도련님';
})(typeof window !== 'undefined' ? window : globalThis);
