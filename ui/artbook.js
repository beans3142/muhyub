// 무공 쪽(2026-12-31 사용자: 「기본적으로 너무 다 대놓고 알려주고싶은 생각이 없음. 스승에게 깨달음이 부족하다라던가 스스로 부족한것같다 생각하거나 이런거면 모를까」).
//  ARTBOOK.html(P, 그림)  내 무공을 글로만 적는다. 무위·기량·내공·외공·혈맥 같은 칸과 수치는 없다. 모자란 것은 스승의 말과 스스로의 느낌으로만 안다
//  ARTBOOK.kit(P)         독과 약재. 독공은 무공의 하나로 이 쪽에 있고, 손에 쥔 것(약재·봉해 둔 독·해약)은 소지품에 놓인다(ui/bagui.js)
/* global LIFE, imgTag, npcFace */
(G => { 'use strict';
  const A = G.ARTBOOK = {}, L = () => G.LIFE, esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), J = (w, p) => L()._in.J(w, p);
  // 사람들이 나를 두고 하는 말. 경지는 남이 붙여 주는 이름이라 여기서만 말한다
  const FAME = ['', '무인이라 하기에는 아직 이르다고들 한다.', '이류는 된다는 말을 듣는다.', '일류 소리를 듣는다.', '사람들은 나를 절정 고수라 부른다.', '초절정이라는 말이 이름 앞에 붙는다.', '화경에 든 사람이라 하면 다들 자리를 비켜 준다.', '현경에 닿았다는 소문이 나보다 먼저 다닌다.', '산 사람의 무공이 아니라고들 한다.'];
  // 모자란 것. [스스로 느끼는 말, 스승의 말(높임 없이), 스승의 말(높임)]
  const LACK = { 내공: ['힘을 쓰고 나면 숨이 먼저 바닥난다. 쌓아 둔 것이 얕은 모양이다.', '초식은 됐다. 그런데 뱃속이 비었어. 앉아 있는 시간을 늘려라.', '초식은 되셨습니다. 앉아서 숨을 쌓는 시간이 모자랍니다.'],
    깨달음: ['같은 초식을 천 번을 해도 어제와 똑같다. 무언가 하나를 모르고 있는 것 같다.', '손은 외웠는데 왜 그렇게 하는지를 모르는구나. 그건 내가 말해 준다고 아는 게 아니다.', '손은 익으셨습니다. 이제 까닭을 찾으실 차례입니다.'],
    몸: ['마음은 앞서는데 다리가 따라오지 않는다.', '몸부터 만들어라. 그릇이 약하면 무엇을 담아도 샌다.', '몸이 먼저입니다. 서두르시면 상합니다.'],
    운용: ['기운이 어깨에서 한 번, 손목에서 또 한 번 걸린다.', '힘이 끊긴다. 발끝에서 손끝까지 한 줄로 이어 보아라.', '기운이 중간에서 끊깁니다. 한 줄로 이어 보십시오.'],
    '경지 숙련': ['새로 얻은 것이 아직 내 것 같지 않다. 더 써 보아야 한다.', '이제 막 얻은 것을 다 안다고 여기지 마라. 부딪쳐 봐야 네 것이 된다.', '얻으신 것을 더 써 보셔야 합니다.'],
    '생사 통찰': ['끝이라 여긴 자리에 길이 셋 더 있었다. 엮거나, 죽음을 되짚거나, 오래 앉아 있거나.', '여기서부터는 나도 가 보지 못했다.', '여기서부터는 아무도 모릅니다.'], 관문: ['벽이 하나 앞을 막고 있다. 손을 대면 만져질 것 같다.', '문 앞에 섰구나. 이제는 억지로 밀지 마라.', '문 앞에 서셨습니다.'] };
  const NEAR = ['무언가 열릴 것 같은데 열리지 않는 날이 이어진다.', '때가 되었다. 서두르지만 마라.', '때가 되셨습니다.'];
  const MOVE = { 강: '무겁게 누르는', 유: '부드럽게 흘리는', 쾌: '빠르게 끝내는', 변: '변화가 많은', 중: '무겁게 누르는', 환: '눈을 속이는', 독: '독하게 파고드는' };
  const DEPTH = [[.5, '이제 막 첫 구결을 외웠다.'], [2.5, '흉내는 낸다. 급하면 순서를 잊는다.'], [4.5, '손에 익어 간다.'], [6.5, '제법 몸에 붙었다.'], [8.5, '생각보다 손이 먼저 나간다.'], [11.9, '남은 것이 얼마 없다.'], [99, '끝까지 깨쳤다. 이제 이 무공에서 더 배울 것은 없다.']];
  const teacher = P => (P.bonds || []).filter(n => n.alive !== false && (n.rels || []).includes('스승') && n.name).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
  const wall = P => { const x = L().nextAxes(P); if (!x || !P.realm) return null; const l = x.rows.filter((r, i) => !x.ok[i]).sort((a, b) => a[2] - b[2])[0]; return l ? LACK[l[0]] || LACK.깨달음 : NEAR; };
  // 몸이 느끼는 것 몇 마디. 다친 것과 막힌 것은 숨기지 않는다
  const feel = P => { const o = [], w = wall(P), h = L().heartArt(P); if (!(P.arts || []).length) return [P.age < 8 ? '막대기를 휘두르면 바람 소리가 난다. 그게 좋다.' : '배운 무공이 없다. 주먹을 쥐면 그냥 주먹이다.'];
    if (P.flags.crippled) o.push('아랫배가 텅 비었다. 모아도 새어 나간다.'); else if (!h) o.push('숨을 모으는 법은 아직 배우지 못했다. 힘은 팔에서만 나온다.'); if ((P.rawQi || 0) >= 1 && !P.flags.crippled) o.push('녹이지 못한 약 기운이 뱃속에서 따로 논다. 앉아서 다스려야 한다.'); if (w) o.push(w[0]); const r = P.real || 0; if (P.realm >= 1) o.push(r < 30 ? '진짜로 칼을 섞어 본 적은 거의 없다.' : r < 350 ? '싸움이 아주 낯설지는 않다.' : r < 850 ? '사람을 앞에 두고도 숨이 흐트러지지 않는다.' : '싸움터에서 늙은 몸이다.'); return o; };
  const row = (P, a, m) => { const I = L(), d = a.def, n = (I.s12 ? I.s12(a) : a.sung) || 0, st = d.role !== '심법' && I.styleOf && MOVE[I.styleOf(d)], fam = I.FM ? I.FM.famOf(d).fam : d.k, wd = DEPTH.find(x => n <= x[0])[1], fs = I.FM ? I.FM.forms(d).filter(f => a.sung + 1e-9 >= f.at).map(f => f.n) : [];
    const more = a.lock ? ' 몸이 이 무공을 밀어낸다.' : a.cmo ? ' 가르쳐 주는 사람 없이 구결만 붙들고 있어 더디다.' : a.dim ? ' 요즘은 손에서 겉돈다.' : '';
    return `<section class="ab-a${a === m ? ' on' : ''}"><h4>${esc(d.n)}</h4><p>${st ? st + ' ' : ''}${esc(fam)}${esc(J(fam, '이다').slice(fam.length))}. ${wd}${more}${a === m && (P.arts || []).length > 1 ? ' 지금 가장 믿는 무공이다.' : ''}</p>${fs.length ? `<p class="ab-f">쓸 줄 아는 초식은 ${esc(fs.join(', '))}.</p>` : ''}</section>`; };
  const btn = (k, t) => `<button type="button" class="wy-b" data-toxic="${esc(k)}">${esc(t)}</button>`;
  // 독공: 무공의 하나. 무엇을 아는지만 적는다
  const venom = P => { const O = L().POISON; if (!O || !O.knows(P)) return ''; const r = O.rows(P), k = r.known, cook = k.filter(x => x.cook).map(x => x.n), see = k.filter(x => !x.cook).map(x => x.n), t = P.toxicology || {};
    return `<section class="ab-a"><h4>독공</h4><p>${r.why ? esc(r.why) + '. ' : ''}${k.length ? '' : '아직 이름을 아는 독이 없다. 약초를 거두어 살피는 데서 시작한다.'}${cook.length ? `손수 빚을 줄 아는 것은 ${esc(cook.join(', '))}. ` : ''}${see.length ? `보면 알아보는 것은 ${esc(see.join(', '))}.` : ''}</p><div class="ab-b">${btn('collect', '산과 들에서 거둔다')}${(t.materials || {}).herb >= 1 ? btn('research', '거둔 것을 살펴본다') : ''}${cook.length ? btn('', '빚거나 처치할 것을 고른다') : ''}</div><p role="status" class="ab-f" data-toxic-pending></p></section>`; };
  A.html = (P, fig) => { const I = L(), m = I.mainArt(P), t = teacher(P), w = wall(P), l = (P.arts || []).slice().sort((a, b) => (b === m) - (a === m) || (b.sung || 0) - (a.sung || 0)), ill = I.STA && I.STA.symptomsHTML ? I.STA.symptomsHTML(P) : '', bk = I.books ? I.books(P) : [], pic = String(fig || '').replace(/<i class="bvhot"[^>]*><\/i>/g, '').replace(/<div class="kv bvk">[\s\S]*$/, '</div>'), old = t && t.age != null && t.age < P.age ? 2 : 1;
    const face = t && typeof npcFace === 'function' ? npcFace(t, P) : '';
    return `<div class="ab">${pic}<div class="ab-t">${P.realm ? `<p>${FAME[P.realm] || ''}</p>` : ''}${feel(P).map(x => `<p>${x}</p>`).join('')}</div>${t && w && l.length ? `<div class="ab-m">${face ? `<span>${imgTag(face, '', true)}</span>` : ''}<p><b>${esc(t.name)}</b>“${w[old]}”</p></div>` : ''}${ill}
    <div class="ab-l">${l.map(a => row(P, a, m)).join('') || '<p class="ab-n">아직 익힌 무공이 없다.</p>'}${venom(P)}${bk.length ? `<section class="ab-a"><h4>품고 있는 비급</h4><p>${bk.map(b => `「${esc(b.def.n)}」 ${b.tries ? '몇 번 펼쳐 보았지만 아직 다 알지 못한다.' : '아직 펼치지 않았다.'}`).join(' ')}</p></section>` : ''}</div></div>`; };
  // 손에 쥔 독과 약재. 짐의 다른 물건과 같은 줄이다
  A.kit = P => { const O = L().POISON; if (!O || !O.rows) return ''; const r = O.rows(P), it = (ch, n, d, b) => `<div class="bg"><div class="bg-m"><span class="bg-i"><i aria-hidden="true">${ch}</i></span><span class="bg-t"><b>${esc(n)}</b><small>${esc(d)}</small></span></div>${b || ''}</div>`, USE = { 약초: '달이거나 살펴볼 수 있다', '독초와 독충': '맨손으로 만지지 않는다', 광물: '갈아서 쓴다' };
    const l = r.mats.map(x => { const k = Object.keys(USE).find(q => x.startsWith(q)) || x; return it(k === '약초' ? '草' : k === '광물' ? '石' : '蟲', k, `${x.slice(k.length).trim().replace(/다$/, '게 있다').replace(/줌$/, '줌 있다')}. ${USE[k] || ''}`); }).concat(r.held.map(x => it(x.cure ? '解' : '毒', x.known ? x.n : '이름 모를 봉한 것', `${x.cure ? '몸에 든 것을 푼다' : x.known ? '봉해 두었다' : '무엇인지 아직 모른다'}. ${L().nativeN(x.count)} 번 쓸 만큼 있다`, x.cure ? btn('antidote:' + x.id, '먹는다') : '')));
    return l.length ? `<section class="bs"><h4>약재와 독</h4>${l.join('')}</section>` : ''; };
  if (!G.document) return;
  const st = document.createElement('style'), F = 'var(--serif,"Gowun Batang",serif)'; st.textContent = `.ab .bodyview{break-inside:avoid}.ab-t{margin:10px 0 0}.ab-t p{margin:0 0 6px;font:17px/1.75 ${F};color:#3a2d1e;word-break:keep-all}.ab-m{display:flex;gap:14px;align-items:center;margin:14px 0 4px;padding:12px 16px 12px 12px;background:#f2e8d2;break-inside:avoid}.ab-m span{flex:none;width:54px;height:60px;overflow:hidden;border-radius:3px;background:#e4d5b4}.ab-m span img{width:100%;height:auto;display:block}.ab-m p{margin:0;font:16.5px/1.7 ${F};color:#2b2218;word-break:keep-all}.ab-m b{display:block;font:700 14px/1.5 ${F};color:#8f2a1d}
.ab-l{margin-top:14px}.ab-a{break-inside:avoid;padding:11px 0;border-bottom:1px solid #e3d8c0}.ab-a h4{margin:0 0 3px;font:700 19px/1.4 ${F};color:#2b2218}.ab-a.on h4{color:#8f2a1d}.ab-a p{margin:0;font:16px/1.7 ${F};color:#4a3d2c;word-break:keep-all}.ab-a p.ab-f{font-size:15px;color:#75654c}.ab-b{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 2px}.ab-n{font:16px/1.7 ${F};color:#75654c}`; document.head.append(st);
})(typeof window !== 'undefined' ? window : globalThis);
