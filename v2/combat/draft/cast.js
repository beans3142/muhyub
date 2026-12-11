// 다섯 시안이 함께 쓰는 상황 대본. 한쪽(우리·상대)은 이름 있는 대표 셋까지 + 무리 하나.
// 무리는 그림 다섯 장을 뭉쳐 세운 한 덩어리이며 한 상대로 다룬다. 판정 없음, 장면 대본만.
window.CAST = (() => {
  const P = { me: { id: 'me', n: '연호', img: 'P_m2_2_huashan', rk: '일류 극' }, sh: { id: 'sh', n: '설향', img: 'P_f2_2_sect', rk: '일류 초입' } };
  const mob = (id, n, imgs, rk) => ({ id, n, mob: imgs, rk });
  const SANJEOK = ['C13', 'C13_2', 'C13_3', 'C13f', 'C13'];
  const HYEOL = ['C10', 'C10f', 'C10', 'C10f', 'C10'];
  const MAENG = ['C07', 'C07f', 'C01', 'C01f', 'C07'];
  const GWAN = ['C19', 'C19f', 'C19', 'C19f', 'C19'];
  // beats: 장면 중에 일어나는 일. kind: hit(내가 침) · hurt(내가 맞음) · join(합류) · cut(난입) · swap(맞상대가 바뀜) · fall(쓰러짐) · flee(달아남) · war(전황) · grow(깨달음) · maim(중상)
  const S = {
    duel: { t: '일대일', place: '비무대', bg: 'mountain2', line: '남궁휘가 검을 뽑았다. 같은 일류다.',
      ally: [P.me], foe: [{ id: 'f1', n: '남궁휘', img: 'C04', rk: '일류 완숙' }],
      beats: [
        { k: 'hit', who: 'me', to: 'f1', art: '매화직도', s: '매화직도가 어깨를 스쳤다.' },
        { k: 'hurt', who: 'f1', to: 'me', art: '창궁검법', s: '창궁검법. 왼팔이 저리다.' },
        { k: 'grow', who: 'me', s: '세 번 보았다. 남궁휘의 검은 오른쪽으로 돌 때 늦다. 간파했다.' },
        { k: 'fall', who: 'me', to: 'f1', art: '매화단천', fx: 'marks', s: '매화단천. 남궁휘가 검을 떨어뜨린다.' },
      ] },
    strong: { t: '강적 하나 대 우리', place: '산길', bg: 'pass', line: '녹림왕 곽패가 도끼를 끌며 나온다. 두 경지 위다.',
      ally: [P.me, P.sh], foe: [{ id: 'f1', n: '곽패', img: 'C15', rk: '절정 극' }],
      beats: [
        { k: 'hurt', who: 'f1', to: 'me', art: '개산부', s: '개산부. 받은 칼이 부러질 뻔했다.' },
        { k: 'hit', who: 'sh', to: 'f1', art: '매화낙화', s: '설향이 등 뒤를 친다. 곽패가 처음으로 돌아본다.' },
        { k: 'maim', who: 'f1', to: 'sh', fx: 'fist', s: '곽패의 주먹이 설향의 왼팔을 꺾었다. 팔을 쓰지 못한다.' },
        { k: 'hit', who: 'me', to: 'f1', art: '매화천망', fx: 'marks', s: '목숨을 건 매화천망. 곽패의 눈썹이 갈라졌다. 물러선다.' },
      ] },
    horde: { t: '나 대 무리', place: '객잔 앞', bg: 'town', line: '산적 두목 흑풍도와 그 무리가 객잔을 에워쌌다.',
      ally: [P.me], foe: [{ id: 'f1', n: '흑풍도', img: 'C14m', rk: '이류 극' }, mob('fm', '산적 무리', SANJEOK, '삼류')],
      beats: [
        { k: 'hit', who: 'me', to: 'fm', art: '매화횡소', fx: 'split', deg: -4, s: '매화횡소. 앞줄 셋이 한꺼번에 나뒹군다. 무리가 얇아졌다.' },
        { k: 'hurt', who: 'fm', to: 'me', s: '뒤에서 날아든 몽둥이. 등이 뜨겁다.' },
        { k: 'hit', who: 'me', to: 'fm', art: '매화분광', fx: 'marks', s: '매화분광. 무리가 흩어진다.' },
        { k: 'flee', who: 'f1', s: '흑풍도가 무리를 버리고 달아난다.' },
      ] },
    melee: { t: '난전', place: '나루', bg: 'river', line: '혈교 무리와 무림맹 무리가 나루에서 뒤엉켰다.',
      ally: [P.me, P.sh, mob('am', '무림맹 무리', MAENG, '이류')], foe: [{ id: 'f1', n: '혈교 행동대장', img: 'C10', rk: '이류 극' }, { id: 'f2', n: '혈마', img: 'C11m', rk: '절정 완숙' }, mob('fm', '혈교 무리', HYEOL, '삼류')],
      beats: [
        { k: 'hit', who: 'me', to: 'f1', art: '매화직도', fx: 'split', s: '행동대장이 비스듬히 갈라져 쓰러진다.' },
        { k: 'swap', who: 'f2', to: 'me', s: '혈마가 무리를 헤치고 내 앞에 섰다. 맞상대가 바뀌었다.' },
        { k: 'swap', who: 'am', to: 'fm', s: '무림맹 무리가 혈교 무리를 밀어붙인다. 설향은 혈마 쪽으로 붙는다.' },
        { k: 'hurt', who: 'f2', to: 'am', art: '혈영장', fx: 'hole', kill: 1, s: '혈영장. 무림맹 무사 하나의 가슴이 뚫렸다. 장력이 등 뒤 나무까지 꺾는다.' },
      ] },
    join: { t: '합류·난입', place: '숲길', bg: 'forest', line: '흑도 고수 하나가 숲길을 막았다.',
      ally: [P.me], foe: [{ id: 'f1', n: '수적 두령', img: 'C14m', rk: '일류 완숙' }],
      beats: [
        { k: 'hit', who: 'me', to: 'f1', art: '매화직도', s: '두령이 한 걸음 물러난다.' },
        { k: 'cut', who: 'f2', foe: { id: 'f2', n: '그림자 자객', img: 'C17m', rk: '일류 극' }, s: '나무 위에서 자객이 떨어진다. 둘이 되었다.' },
        { k: 'join', who: 'sh', ally: P.sh, s: '설향이 뒤에서 달려와 자객을 막아선다.' },
        { k: 'cut', who: 'fm', foe: mob('fm', '수적 무리', SANJEOK, '삼류'), s: '두령의 무리가 숲에서 쏟아져 나온다.' },
      ] },
    chase: { t: '추격·도주', place: '관도', bg: 'forest2', line: '동창 번자가 뒤를 쫓는다. 포쾌 무리가 따른다.',
      ally: [P.me, P.sh], foe: [{ id: 'f1', n: '동창 번자', img: 'C20', rk: '절정 초입' }, mob('fm', '포쾌 무리', GWAN, '삼류')],
      beats: [
        { k: 'flee', who: 'me', s: '갈림길. 숲으로 꺾는다.' },
        { k: 'hurt', who: 'f1', to: 'sh', s: '암기가 설향의 종아리에 박혔다. 걸음이 늦어진다.' },
        { k: 'hit', who: 'me', to: 'fm', art: '진천뢰', fx: 'fist', s: '진천뢰를 터뜨렸다. 포쾌 무리가 흩어진다.' },
        { k: 'flee', who: 'me', s: '나루가 보인다. 배에 오르면 벗어난다.' },
      ] },
    war: { t: '세력전', place: '관문', bg: 'pass_war', line: '혈교 오천이 관문을 친다. 나는 왼쪽 성벽 백인대를 맡았다.',
      ally: [P.me, P.sh, { id: 'a3', n: '무당 장로', img: 'C02', rk: '화경 초입' }, mob('am', '백인대', MAENG, '이류')],
      foe: [{ id: 'f1', n: '혈교 백부장', img: 'C10', rk: '일류 초입' }, { id: 'f2', n: '혈마', img: 'C11m', rk: '화경 초입' }, mob('fm', '혈교 무리', HYEOL, '삼류')],
      beats: [
        { k: 'war', s: '방침: 성벽을 지킨다. 백인대가 방진을 짠다.' },
        { k: 'hit', who: 'me', to: 'f1', art: '매화직도', fx: 'split', s: '백부장을 베었다. 왼쪽 성벽의 혈교 무리가 머뭇거린다.' },
        { k: 'war', who: 'a3', to: 'f2', s: '무당 장로와 혈마가 성문 위에서 맞붙었다. 양군이 숨을 죽인다.' },
        { k: 'war', who: 'a3', s: '혈마가 물러섰다. 혈교의 북소리가 끊긴다. 전황이 우리 쪽으로 기운다.' },
      ] },
  };
  const ORDER = ['duel', 'strong', 'horde', 'melee', 'join', 'chase', 'war'];
  const q = new URLSearchParams(location.search).get('sc');
  return { S, ORDER, key: S[q] ? q : null, cur: S[q] || null, img: n => `../img/${n}.webp`, bg: n => `../../../../art/bg/${n}.webp` };
})();
