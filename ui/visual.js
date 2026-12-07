// 화면 꾸밈(p10 9-11·9-15, design.md 6장 인연도). DOM을 만들지 않고 HTML·SVG 글과 class 이름만 돌려준다 — node로 불러 시험할 수 있다.
//  1) 인연도 VIS.web(P, L, esc): 나를 가운데, 안쪽 고리에 사람, 바깥 고리에 세력. 선 색은 태도(연모·호감·아는 사이·서먹함·적대),
//     굵기는 함께 겪은 일(engine/rapport.js n.mem 수), 인물끼리의 사이(n.links, G5)는 가는 곡선. 원형 배치(힘 계산 없음) — 같은 갈래(집안·마음·사문…)끼리 이웃한다.
//     사람을 누르면 아래 인연 카드가 열린다(index.html pane()의 [data-web]), 세력을 누르면 세력 탭으로.
//  2) 장면 배경의 경지 톤 VIS.realmTier(P): 0 범인(종이) · 1 삼류~이류(먹 산수) · 2 일류~절정(짙은 먹) · 3 초절정(금빛) · 4 화경 이상(금빛 서운)
//  3) 소속 성향 띠 VIS.band(P): 정 청록 · 사 검붉음 · 마 검보라 · 관 남색 · 중립(중·암·무소속) 먹빛
//  4) 기물 인장 VIS.seals(P, L, esc): 병기 劍/刀/槍, 영약 丹, 비급 書, 보물 寶를 머리 영역에 붉은 인장으로
(function (W) {
const TAU = Math.PI * 2;
// 태도 → 선 색·이름. 색은 9-15 표의 관계 색을 태도 다섯으로 묶었다(연모 붉은 분홍, 호감 초록, 아는 사이 옅은 초록, 서먹함 회색, 적대 빨강)
const ATT = {
  love: { c: '#c0507a', n: '연모' },
  warm: { c: '#2f7d55', n: '호감' },
  kind: { c: '#8fb39c', n: '아는 사이' },
  cold: { c: '#a39b8e', n: '서먹함' },
  hostile: { c: '#b8392c', n: '적대' },
};
const LOVE_R = ['배우자', '정인', '혼약', '마음에 둔 사람'], FOE_R = ['원수', '맞수', '습격자'];
function attitude(b) {
  const r = b.rels || [];
  if ((b.cut && (b.cut.m === 'hostile' || b.cut.m === 'disown')) || r.includes('원수') || (b.bond || 0) <= -20) return 'hostile';
  if (r.includes('맞수') && (b.bond || 0) < 30) return 'hostile';
  if (r.some(x => LOVE_R.includes(x)) && (b.bond || 0) >= 0) return 'love';
  if ((b.bond || 0) >= 30) return 'warm';
  if ((b.bond || 0) >= 10 || (b.family && (b.bond || 0) >= 0)) return 'kind';
  return 'cold';
}
// 인물끼리의 사이(engine/bondev.js·rapport.js links)
const LINK = { friend: ['#2f7d55', '벗'], learn: ['#5f8f6f', '서로 배움'], rival: ['#c27a2c', '맞수'], cold: ['#a39b8e', '서먹함'], jealous: ['#b8392c', '꺼림'], feud: ['#8f1d14', '앙숙'] };
// 세력 성향 띠
const SIDE = { 정: ['#2f7f7a', '정파'], 사: ['#7a2a2a', '사파'], 마: ['#4b2a5e', '마도'], 관: ['#2a3f6e', '관부'], 중: ['#6b5f4b', '중립'], 암: ['#3b3631', '중립'] };
const sideOf = (L, fid) => { const f = fid && L.facDef ? L.facDef(fid) : null; return f ? (SIDE[f.t] ? f.t : '중') : null; };
const memN = b => (b.mem || []).length;
const width = b => +(1.2 + Math.min(14, memN(b)) * 0.38).toFixed(2); // 함께 겪은 일 0 → 1.2, 14 이상 → 6.5

// 그림에 올릴 사람: 관계가 있고(아는 사람만인 사람은 겪은 일이 있을 때), 산 사람 먼저, 깊이 순, 많아야 18(죽은 이는 넷까지 흐리게)
function people(P, L) {
  const all = (L.bondsByDepth ? L.bondsByDepth(P) : P.bonds.filter(b => (b.rels || []).length));
  const keep = b => (b.rels || []).some(r => r !== '아는 사람' && r !== '제안자') || memN(b) >= 2 || Math.abs(b.bond || 0) >= 20;
  const live = all.filter(b => b.alive !== false && !b.missing && keep(b)).slice(0, 14);
  const dead = all.filter(b => (b.alive === false || b.missing) && keep(b) && (b.rels || []).some(r => r !== '아는 사람')).slice(0, Math.max(0, 18 - live.length)).slice(0, 4);
  const G = L.ORG ? L.ORG.groupOf : () => '강호', ORDER = ['집안', '마음', '사문·소속', '내 사람', '강호'];
  return live.concat(dead).map(b => ({ b, g: G(b) })).sort((x, y) => ORDER.indexOf(x.g) - ORDER.indexOf(y.g));
}
// 그림에 올릴 세력: 내 소속·겸직, 평판이 ±10 넘는 곳(평판 큰 순), 인물의 소속. 많아야 8
function factions(P, L, ppl) {
  const ids = [], push = id => { if (id && !ids.includes(id) && L.facDef && L.facDef(id)) ids.push(id); };
  if (P.member) push(P.member.fid);
  for (const p of P.posts || []) push(p.fid);
  Object.entries(P.rep || {}).filter(([, v]) => Math.abs(v) >= 10).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).forEach(([id]) => push(id));
  for (const { b } of ppl) if (b.fid && ids.length < 8) push(b.fid);
  return ids.slice(0, 8);
}
const repWord = v => v >= 60 ? '두터운 우호' : v >= 30 ? '우호' : v > -30 ? '중립' : v > -60 ? '적대' : '깊은 적대';
const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const polar = (cx, cy, r, a) => [+(cx + r * Math.cos(a)).toFixed(1), +(cy + r * Math.sin(a)).toFixed(1)];

function web(P, L, esc) {
  esc = esc || (s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])));
  const ppl = people(P, L);
  if (!ppl.length) return '';
  const fids = factions(P, L, ppl);
  const Wd = 360, Ht = fids.length ? 330 : 270, cx = Wd / 2, cy = Ht / 2;
  const n = ppl.length, rIn = fids.length ? 92 : 98, stagger = n > 11 ? 16 : 0, rOut = 146;
  const pos = {}, out = [];
  // 사람 자리: 위(−90°)에서 시계 방향. 갈래가 바뀌는 곳에 반 칸을 띄워 무리가 보이게
  const gaps = ppl.reduce((a, p, i) => a + (i && p.g !== ppl[i - 1].g ? 1 : 0), 0), step = TAU / (n + gaps * 0.5);
  let ang = -Math.PI / 2;
  ppl.forEach((p, i) => { if (i && p.g !== ppl[i - 1].g) ang += step * 0.5; const r = rIn + (i % 2 ? stagger : -stagger * 0.4); pos[p.b.id] = { a: ang, r, xy: polar(cx, cy, r, ang) }; ang += step; });
  // 세력 자리: 바깥 고리에 고르게
  const fpos = {}; fids.forEach((id, k) => { const a = -Math.PI / 2 + TAU * (k + 0.5) / fids.length; fpos[id] = { a, xy: polar(cx, Ht / 2, rOut, a) }; });
  if (fids.length) out.push(`<circle cx="${cx}" cy="${cy}" r="${rOut}" class="w-ring"/>`);
  // 세력과 나: 평판 선(점선). 사람과 그 사람의 세력: 아주 옅은 선
  for (const id of fids) { const v = (P.rep || {})[id] || 0, [x, y] = fpos[id].xy, mine = (P.member && P.member.fid === id) || (P.posts || []).some(p => p.fid === id); out.push(`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="w-fl" stroke="${mine ? '#a07a1c' : v >= 30 ? ATT.warm.c : v <= -30 ? ATT.hostile.c : '#b9b1a3'}" stroke-width="${mine ? 2 : Math.abs(v) >= 30 ? 1.6 : 1}"/>`); }
  for (const { b } of ppl) if (b.fid && fpos[b.fid]) { const [x1, y1] = pos[b.id].xy, [x2, y2] = fpos[b.fid].xy; out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="w-of"/>`); }
  // 인물끼리의 사이: 가운데 쪽으로 휜 곡선
  const drawn = new Set();
  for (const { b } of ppl) for (const [id, k] of Object.entries(b.links || {})) {
    const o = pos[id]; if (!o || drawn.has(id + '-' + b.id)) continue; drawn.add(b.id + '-' + id);
    const [x1, y1] = pos[b.id].xy, [x2, y2] = o.xy, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, qx = +(mx + (cx - mx) * 0.45).toFixed(1), qy = +(my + (cy - my) * 0.45).toFixed(1), L2 = LINK[k] || ['#a39b8e', '아는 사이'];
    const nb = ppl.find(p => String(p.b.id) === String(id)).b;
    out.push(`<path d="M${x1},${y1} Q${qx},${qy} ${x2},${y2}" class="w-lk" stroke="${L2[0]}"><title>${esc(b.name)} — ${esc(nb.name)}: ${esc(L2[1])}</title></path>`);
  }
  // 나와 사람: 태도 색, 겪은 일 굵기
  for (const { b } of ppl) {
    const [x, y] = pos[b.id].xy, at = attitude(b), dead = b.alive === false || b.missing;
    out.push(`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${ATT[at].c}" stroke-width="${width(b)}" class="w-e${dead ? ' dead' : ''}"/>`);
  }
  // 세력 네모
  for (const id of fids) {
    const f = L.facDef(id), v = (P.rep || {})[id] || 0, [x, y] = fpos[id].xy, sd = SIDE[sideOf(L, id)] || SIDE.중, mine = (P.member && P.member.fid === id);
    const lx = +(x + Math.cos(fpos[id].a) * 4).toFixed(1), ly = +(y + (Math.sin(fpos[id].a) >= 0 ? 17 : -10)).toFixed(1);
    out.push(`<g class="w-f" data-webf="${esc(id)}" tabindex="0" role="button"><title>${esc(f.n)} · ${esc(sd[1])} · ${esc(mine ? '내 소속' : repWord(v))}</title><rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="2" fill="${sd[0]}" stroke="${mine ? '#a07a1c' : '#fff'}" stroke-width="${mine ? 2.2 : 1.2}"/><text x="${lx}" y="${ly}" class="w-ft">${esc(short(f.n, 6))}</text></g>`);
  }
  // 사람 점과 이름
  for (const { b } of ppl) {
    const { a, xy: [x, y] } = pos[b.id], at = attitude(b), dead = b.alive === false || b.missing, rel = (b.rels || []).filter(r => r !== '가족' && r !== '아는 사람')[0] || (b.rels || [])[0] || '';
    const rr = 5 + Math.min(4, Math.abs(b.bond || 0) / 20);
    // 이름표는 바깥쪽에. 바깥 고리의 세력 네모와 겹치면 안쪽으로 접는다
    const outX = x + Math.cos(a) * 30, outY = y + Math.sin(a) * 30, flip = fids.some(id => Math.hypot(fpos[id].xy[0] - outX, fpos[id].xy[1] - outY) < 30);
    const da = flip ? a + Math.PI : a, cos = Math.cos(da), anchor = cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle';
    const tx = +(x + cos * (rr + 4)).toFixed(1), ty = +(y + Math.sin(da) * (rr + 4) + (Math.abs(cos) <= 0.35 ? (Math.sin(da) > 0 ? 9 : -2) : 4)).toFixed(1);
    const why = `${b.name} · ${rel}${dead ? (b.missing ? ' · 소식이 끊김' : ' · 고인') : ''} · ${ATT[at].n}${memN(b) ? ` · 함께 겪은 일 ${memN(b) >= 10 ? '많음' : memN(b) >= 4 ? '여럿' : '조금'}` : ''}`;
    out.push(`<g class="w-n${dead ? ' dead' : ''}" data-web="${esc(b.id)}" tabindex="0" role="button"><title>${esc(why)}</title><circle cx="${x}" cy="${y}" r="${rr.toFixed(1)}" fill="${ATT[at].c}"/><text x="${tx}" y="${ty}" text-anchor="${anchor}" class="w-t">${esc(short(b.name, 5))}</text></g>`);
  }
  // 나
  const myS = band(P, L), me = P.dharma || P.name || '나';
  out.push(`<g class="w-me"><circle cx="${cx}" cy="${cy}" r="15" fill="#fbf8f1" stroke="${myS.c}" stroke-width="3"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" class="w-mt">${esc(short(me, 3))}</text></g>`);
  const legend = ['love', 'warm', 'kind', 'cold', 'hostile'].filter(k => ppl.some(p => attitude(p.b) === k)).map(k => `<span><i style="background:${ATT[k].c}"></i>${ATT[k].n}</span>`).join('');
  const hasLk = out.some(s => s.startsWith('<path'));
  return `<details class="webd"${W.VIS && VIS.closed ? '' : ' open'}><summary class="h5">인연도 <small>사람 ${ppl.length}${fids.length ? ` · 세력 ${fids.length}` : ''}</small></summary>`
    + `<svg class="bweb" viewBox="0 0 ${Wd} ${Ht}" role="img" aria-label="인연도: 나를 가운데 둔 사람과 세력의 그림">${out.join('')}</svg>`
    + `<div class="wleg">${legend}<span class="wl-w">선이 굵을수록 함께 겪은 일이 많다</span>${hasLk ? '<span class="wl-k">휜 선은 그 사람들끼리의 사이</span>' : ''}${fids.length ? '<span class="wl-f">네모는 세력(띠 색은 성향)</span>' : ''}<span class="wl-c">사람을 누르면 아래 카드가 열린다</span></div></details>`;
}

// 경지 톤(9-11): 범인 종이 → 삼류~이류 먹 산수 → 일류~절정 짙은 먹 → 초절정 금빛 → 화경 이상 금빛 서운(瑞雲)
function realmTier(P) { const r = P.realm || 0; return r <= 0 ? 0 : r <= 2 ? 1 : r <= 4 ? 2 : r === 5 ? 3 : 4; }
const TIER_N = ['범인의 종이', '먹 산수', '짙은 먹', '금빛', '금빛 서운'];
// 소속 성향 띠(9-11): 소속이 없으면 내 세력, 그것도 없으면 중립
function band(P, L) {
  L = L || W.LIFE;
  let fid = P.member && P.member.fid, s = fid ? sideOf(L, fid) : null;
  if (!s && P.force) s = (P.align || 0) <= -40 ? '사' : (P.align || 0) >= 40 ? '정' : '중';
  if (!s) s = '중';
  const d = SIDE[s] || SIDE.중;
  return { k: s === '암' ? '중' : s, c: d[0], n: d[1] };
}
// 기물 인장(9-11): 가진 것 가운데 가장 귀한 병기 하나와 영약·비급·보물이 있으면 하나씩
const SEAL_ORDER = { 병기: 0, 약기: 1, 비급: 2, 보물: 3 };
function seals(P, L, esc) {
  L = L || W.LIFE; esc = esc || (s => String(s));
  let inv = []; try { inv = L.inventory(P) || []; } catch (e) { inv = []; }
  const seen = {}, out = [];
  for (const x of inv) {
    if (!(x.k in SEAL_ORDER) || seen[x.k]) continue; seen[x.k] = 1;
    const ch = x.k === '병기' ? (/도(?!끼)|刀/.test(x.n) && !/검/.test(x.n) ? '刀' : /창|槍/.test(x.n) ? '槍' : '劍') : x.k === '약기' ? '丹' : x.k === '비급' ? '書' : '寶';
    out.push({ o: SEAL_ORDER[x.k], h: `<i class="seal s-${SEAL_ORDER[x.k]}" data-tip="${esc(x.k + ' · ' + x.n)}">${ch}</i>` });
  }
  return out.length ? `<span class="seals">${out.sort((a, b) => a.o - b.o).map(x => x.h).join('')}</span>` : '';
}
// 장면 무대에 경지 톤·성향 띠를 단다(index.html story()에서 부름)
function stageMark(P, stage, root) {
  if (!stage) return;
  const t = realmTier(P), b = band(P);
  for (let k = 0; k <= 4; k++) stage.classList.toggle('rk' + k, k === t);
  stage.dataset.tier = TIER_N[t];
  (root || stage).style.setProperty('--band', b.c);
  for (const s of ['정', '사', '마', '관', '중']) (root || stage).classList.toggle('side-' + s, s === b.k);
}
W.VIS = Object.assign(W.VIS || {}, { web, attitude, ATT, LINK, SIDE, realmTier, TIER_N, band, seals, stageMark, width, people, factions });
})(typeof window !== 'undefined' ? window : globalThis);
