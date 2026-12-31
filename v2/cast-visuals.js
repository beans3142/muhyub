// 주연의 성장 초상과 이름표. v2에서만 불러온다. 인물 설정은 data/leads.js, 완성 초상은 data/cast-portraits.js.
(function (G) {
  const cast = G.V2_CAST_PORTRAITS;
  // 인물별 바탕색·장식색·문양. 같은 문파도 각 인물의 병기와 성격을 따라 달리한다.
  const rows = [
    ['묘청', 'lotus', '#3d2947', '#d9c3e0'], ['송명한', 'cloud', '#26304c', '#c3cde4'], ['옥소연', 'moon', '#34424f', '#dfe9f0'],
    ['저웅', 'claw', '#38302d', '#d3bfae'], ['저호', 'seal', '#2f3034', '#c9c6c4'], ['필혁', 'saber', '#472723', '#e2b49c'], ['채련', 'serpent', '#33293a', '#cdb7d3'],
    ['당천우', 'needle', '#22392f', '#d6c48a'], ['조문환', 'seal', '#46201f', '#dcb68c'], ['소옥란', 'knot', '#2f3557', '#dcc6cf'],
    ['소연비', 'flame', '#42272b', '#edc4b5'], ['하소매', 'plum', '#572f41', '#f2c0ce'],
    ['진무량', 'plum', '#302538', '#dbc3d9'], ['독고무', 'saber', '#3b3027', '#ddbd7d'],
    ['혁무진', 'flame', '#241b28', '#e08088'], ['석진', 'bamboo', '#293b31', '#b9cd99'],
    ['제갈용', 'fan', '#26363a', '#c5d5c5'], ['신도겸', 'fan', '#252a38', '#a7b8d5'],
    ['설빙화', 'ice', '#203e50', '#c1edfa'], ['위담', 'saber', '#333b36', '#b9c6ad'],
    ['서문호', 'sword', '#37303c', '#c5b4cb'], ['황보열', 'seal', '#4b2528', '#e6bd89'],
    ['공손척', 'coin', '#3c3427', '#d4c39b'], ['위소청', 'plum', '#4b2d48', '#e6bfd9'],
    ['남궁현', 'thunder', '#243950', '#a9d4ec'], ['탁발정', 'saber', '#4a302c', '#dfb09b'],
    ['당설', 'needle', '#234137', '#c6dfb2'], ['뇌천붕', 'thunder', '#273b3c', '#c6dac7'],
    ['구양척', 'claw', '#4c262c', '#e9aaa6'], ['원각', 'lotus', '#4b3b28', '#e8c88f'],
    ['혁천기', 'flame', '#38232a', '#dd9d94'], ['갈문영', 'serpent', '#343345', '#c1b9df'],
    ['단목휘', 'flame', '#46202e', '#e6a6b4'], ['연서진', 'seal', '#3c2c3b', '#d9b6cc'],
    ['매운학', 'plum', '#3c354a', '#d0bfdd'], ['혁소운', 'moon', '#233c42', '#b3d8d6'],
    ['도청하', 'sword', '#263450', '#c3d2ea'], ['연비홍', 'plum', '#572f41', '#f2c0ce'],
    ['남궁린', 'cloud', '#30415b', '#c5daef'], ['당소미', 'leaf', '#25483e', '#b6e0c5'],
    ['원지', 'lotus', '#49412f', '#dcd3a6'], ['마철구', 'wave', '#293c42', '#b0cbd0'],
    ['염소화', 'flame', '#4b2b38', '#e5b0be'], ['야율초', 'saber', '#3a3036', '#d2b4b3'],
    ['설하린', 'ice', '#304956', '#cfe9ef'], ['곽은설', 'needle', '#2d3a4b', '#bdcce2'],
    ['강소어', 'wave', '#244b50', '#b9e6de'], 
    ['남궁세아', 'cloud', '#2c4763', '#d6e7f6']
  ];
  const themes = Object.fromEntries(rows.map(([name, motif, bg, ink]) => [name, { motif, bg, ink }]));
  const marks = {
    plum: '<path d="M12 9C4 0 0 10 8 13C0 19 10 25 12 17C17 26 25 18 17 13C27 9 19 0 12 9Z"/><circle cx="12.5" cy="13" r="2"/>',
    ice: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M8 4l4 4 4-4M8 20l4-4 4 4M3 11l5-1-1-5M17 19l-1-5 5-1M3 13l5 1-1 5M17 5l-1 5 5 1"/>',
    sword: '<path d="m16 2 3 1-5 12-3-1Z M7 12l9 4M11 15l-3 6M6 19l4 2"/>',
    saber: '<path d="M19 2c2 7-1 12-9 14l-3-3C14 11 16 7 19 2Z M5 11l7 7M8 16l-4 5"/>',
    flame: '<path d="M12 2c2 6 8 8 8 13a8 8 0 0 1-16 0c0-3 2-5 4-7-1 6 3 5 4-6Z M12 13c-5 5-2 9 1 9 5-1 3-5-1-9Z"/>',
    bamboo: '<path d="M11 2v20M9 8h4M9 16h4M11 10c-5 0-7-3-8-6 5 1 7 3 8 6ZM11 15c6-1 8-4 9-7-5 1-8 3-9 7Z"/>',
    fan: '<path d="M12 21 2 8Q12-3 22 8ZM12 21 7 5M12 21V3M12 21l5-16M5 11q7-6 14 0"/>',
    seal: '<path d="M4 3h16v18H4ZM8 7h8M8 12h8M12 7v10M8 17h8M2 5V1h4M18 1h4v4M2 19v4h4M18 23h4v-4"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M9 9h6v6H9ZM3 12h3M18 12h3M12 3v3M12 18v3"/>',
    thunder: '<path d="m14 1-9 13h7l-2 9 10-14h-7Z"/>',
    claw: '<path d="M5 3 3 15l5 6M12 2l-2 13 3 6M19 4l-3 12 3 4"/>',
    lotus: '<path d="M12 3c-7 7-6 13 0 18 6-5 7-11 0-18ZM7 11 2 8c-1 8 2 12 10 13M17 11l5-3c1 8-2 12-10 13M3 21h18"/>',
    needle: '<path d="m17 2-9 19M13 3l5 2M5 5l14 14M4 8l4-4M17 18l3 3M6 16l3 2"/>',
    serpent: '<path d="M18 5c-3-5-12-3-12 2s12 4 12 9-9 9-12 4M18 5l3 1-3 3-3-2ZM17 6h1"/>',
    moon: '<path d="M17 3a10 10 0 1 0 4 15A9 9 0 0 1 17 3Z M4 21h17M6 18h8"/>',
    cloud: '<path d="M5 17a4 4 0 1 1 0-8 7 7 0 0 1 13-1 5 5 0 0 1 1 10H9M4 21h12"/>',
    leaf: '<path d="M21 3C7 1 1 9 5 17c8 4 16-2 16-14ZM3 21 18 6M9 15V9M9 15h7"/>',
    wave: '<path d="M2 9c5 0 6-7 11-5s-1 6 3 7 4-3 6-1M2 15c4-4 6 4 10 0s6 4 10 0M2 21c4-4 6 4 10 0s6 4 10 0"/>',
    knot: '<path d="m12 3 8 9-8 9-8-9ZM12 7l4 5-4 5-4-5ZM12 21v3M8 21v3M16 21v3"/>'
  };
  function name(text, me = false) {
    const t = !me && themes[text];
    if (!t) return `<span class="vn-name${me ? ' me' : ''}">${esc(text).replace(/ - (.+)$/, '<small>- $1</small>')}</span>`; // 「이름 - 사이」는 v4/page.js label만 만든다
    return `<span class="vn-name lead-name motif-${t.motif}" style="--lead-bg:${t.bg};--lead-ink:${t.ink}"><svg class="lead-mark" aria-hidden="true" viewBox="0 0 24 26">${marks[t.motif]}</svg><span class="lead-label">${esc(text)}</span><svg class="lead-end" aria-hidden="true" viewBox="0 0 36 24"><path d="M0 12h24m-7-5 7 5-7 5M28 12l4-4 4 4-4 4Z"/></svg></span>`;
  }
  const originalFace = npcFace;
  npcFace = function (n, P, q) { // q: 지금 장면(v2/data/cast-wear.js). 없으면 평소 옷
    const c = n && cast[n.name];
    if (!P || !P.v2 || !c || !c.stages.length || n.disguise || (n.v2id && n.v2id !== c.id)) return originalFace(n, P);
    // 이름만 든 대사 조각도 현재 연도와 생년으로 성장판을 고른다. 고인의 기록은 사망 당시 나이.
    const age = n.alive === false && Number.isFinite(n.age) ? n.age : Number.isFinite(P.year) ? P.year - c.born : n.age;
    if (!Number.isFinite(age) || age < 6) return originalFace(n,P);
    // 그림의 나이는 여덟·열일곱·스물여덟·마흔여덟·일흔. 지금 나이와 가장 가까운 판(열다섯이 여덟 살 그림으로 나오던 문제)
    const stage = age < 13 ? 0 : age < 23 ? 1 : age < 38 ? 2 : age < 59 ? 3 : 4;
    const wear = G.V2_CAST_WEAR && G.V2_CAST_WEAR.pick(c.id, n, P, age, stage, q);
    if (wear) return wear;
    // 미완성 단계는 직전 완성 초상. 어린 시절 그림이 없으면 첫 완성 초상을 쓴다.
    const ready = c.stages.filter(([k]) => k <= stage);
    if (!ready.length) return originalFace(n, P); // 승인된 어린 판이 없을 때 어른 얼굴을 아이에게 쓰지 않는다.
    const last = ready[ready.length - 1];
    if (!last[0] && stage) return originalFace(n, P); // 소년 그림이 없는 사람이 열세 살 넘어 여덟 살 얼굴로 나오지 않게(야율초)
    return last[1];
  };
  G.V2_CAST_UI = { themes, name };
})(window);
