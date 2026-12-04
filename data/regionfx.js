// 28단계: 지역의 강호 특성(docs/p28-tide.md 2장). regions.js는 자동 생성이라 따로 둔다.
// remote 오지 정도(0~0.9, 휩쓸림에 1-remote를 곱함), traffic 교통량(먼 여파·객잔 난투), front 원래 가까운 전선(kind 이름 → 더하는 몫)
// road 교역로, hide 피란처, rogue 그 땅의 도적, inn 객잔이 서는 곳(글에 씀)
(function (G) {
G.REGION_FX = {
  하북: { remote: 0, traffic: 1.2, front: { 전란: 0.3 }, road: '북경 가는 관도', hide: '연산 골짜기', rogue: '마적', inn: '관도 객잔' },
  하남: { remote: 0, traffic: 1.3, front: { 정마대전: 0.15, '정사마 혼전': 0.2 }, road: '낙양과 개봉을 잇는 관도', hide: '숭산 골짜기', rogue: '산적', inn: '낙양 저잣거리의 객잔' },
  산동: { remote: 0, traffic: 1.1, front: {}, road: '운하 북쪽 뱃길', hide: '태산 기슭', rogue: '산적', inn: '운하 나루 객잔' },
  산서: { remote: 0.05, traffic: 1.1, front: { 전란: 0.2 }, road: '진상들의 소금길', hide: '태행산 협곡', rogue: '산적', inn: '표호 거리 객잔' },
  섬서: { remote: 0.05, traffic: 1.0, front: { 정마대전: 0.15, '정마 충돌': 0.1 }, road: '관중 관도', hide: '진령 깊은 산', rogue: '산적', inn: '장안 객잔' },
  감숙: { remote: 0.25, traffic: 0.8, front: { 정마대전: 0.3, '정마 충돌': 0.3, 전란: 0.1 }, road: '하서회랑', hide: '기련산 기슭', rogue: '마적', inn: '역참 객잔' },
  사천: { remote: 0.2, traffic: 0.9, front: { 혈겁: 0.4 }, road: '촉도 잔도', hide: '아미산 골짜기', rogue: '산적', inn: '성도 찻집 겸 객잔' },
  호북: { remote: 0, traffic: 1.2, front: { '흑도 전쟁': 0.15 }, road: '장강 뱃길', hide: '무당산 깊은 곳', rogue: '수적', inn: '한구 나루 객잔' },
  호남: { remote: 0.1, traffic: 0.9, front: {}, road: '상강 뱃길', hide: '형산 골짜기', rogue: '수적', inn: '동정호 나루 객잔' },
  강북: { remote: 0, traffic: 1.3, front: { '흑도 전쟁': 0.15 }, road: '회수 소금 뱃길', hide: '회수 갈대밭', rogue: '염적', inn: '양주 객잔' },
  강남: { remote: 0, traffic: 1.4, front: { '흑도 전쟁': 0.2, '세가 전쟁': 0.15 }, road: '대운하', hide: '태호의 섬', rogue: '수적', inn: '소주 운하가 주루' },
  안휘: { remote: 0.05, traffic: 1.0, front: { '세가 전쟁': 0.2 }, road: '휘주 상인의 산길', hide: '황산 골짜기', rogue: '산적', inn: '휘주 객잔' },
  복건: { remote: 0.2, traffic: 0.9, front: {}, road: '바닷길', hide: '무이산 골짜기', rogue: '해적', inn: '천주 항구 객잔' },
  광동: { remote: 0.2, traffic: 1.1, front: {}, road: '광주 바닷길', hide: '산골 마을', rogue: '해적', inn: '광주 항구 주루' },
  운남: { remote: 0.45, traffic: 0.6, front: { 암약: 0.2 }, road: '차마고도', hide: '밀림', rogue: '산적', inn: '대리 객잔' },
  요동: { remote: 0.35, traffic: 0.7, front: { 전란: 0.25 }, road: '산해관 너머 길', hide: '장백산 숲', rogue: '마적', inn: '요양 객잔' },
  대막: { remote: 0.7, traffic: 0.4, front: { 전란: 0.2 }, road: '초원 길', hide: '초원', rogue: '마적', inn: '천막 주막' },
  서역: { remote: 0.5, traffic: 0.5, front: { 정마대전: 0.4, '정마 충돌': 0.4 }, road: '비단길', hide: '오아시스', rogue: '마적', inn: '대상 숙소' },
  서장: { remote: 0.85, traffic: 0.3, front: {}, road: '고원 길', hide: '설산 동굴', rogue: '마적', inn: '역참' },
  남만: { remote: 0.75, traffic: 0.3, front: { 암약: 0.2 }, road: '밀림 길', hide: '밀림', rogue: '산적', inn: '나무다리 주막' },
  북해: { remote: 0.9, traffic: 0.2, front: {}, road: '얼음길', hide: '숲', rogue: '마적', inn: '움막' },
  해동: { remote: 0.8, traffic: 0.4, front: {}, road: '바닷길', hide: '산골', rogue: '해적', inn: '주막' },
  동영: { remote: 0.85, traffic: 0.4, front: {}, road: '바닷길', hide: '산골', rogue: '해적', inn: '여관' },
  천축: { remote: 0.9, traffic: 0.3, front: {}, road: '바닷길', hide: '사원', rogue: '도적', inn: '대상 숙소' },
};
// 지명 종류 배율: [큰 전쟁, 고을 다툼(흑도·세가·내분), 산적·약탈, 객잔 난투]
G.PLACE_FX = {
  성: [1.1, 1.25, 0.9, 1.3], 진: [1.0, 1.1, 1.0, 1.3], 관문: [1.4, 0.8, 1.0, 1.0], 산: [0.85, 0.7, 1.3, 0.5],
  물: [1.0, 1.0, 1.1, 0.9], 특수: [0.9, 0.8, 0.9, 0.7], 섬: [0.5, 0.6, 1.0, 0.6], 새외: [0.6, 0.5, 1.0, 0.5],
};
})(typeof window !== 'undefined' ? window : globalThis);
