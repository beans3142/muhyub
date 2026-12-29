// 칸 지도의 가게와 자리, 마을의 일터(2026-12-29). 글자의 뜻은 tilesect.js와 같고 ! 는 떨어지는 물이다. 같은 갈래도 고을마다 다른 꼴을 고른다
// [지붕빛 곁지붕빛 벽빛 담, 배치…]. 배치는 한 줄에 하나이고 빗금이 줄을 가른다. near: 어디에 붙어 서나(장 한복판, 길, 뒷골목, 물가, 담 곁, 성 밖, 산)
(function (G) {
'use strict';
const S = G.TILESITE = {}, D = (near, names, look, ...maps) => { const [c1, c2, wall, fence] = look.split(' '); for (const n of names.split(',')) S[n] = { near, c1, c2, wall, fence: fence || '', maps: maps.map(m => m.split('/')) }; };
// 먹고 자고 노는 곳
D('길', '객잔', '갈 회 나', 'LLh/qCu', 'LL/kQ', 'hLL/h.q', 'kkL/C.L');
D('길', '찻집', '녹 초 나', 'LO', 'Hc/.b', 'U./.w');
D('장', '주루', '적 갈 붉', 'LLq/LL.', 'LL/LL/q.');
D('뒷', '기루', '자 적 붉', 'LLLq/c~~k/q~~k', 'kLL/cLL/q.q', 'LL.LL/q~+~q');
D('뒷', '도박장', '흑 회 검', 'HHj/q.k', 'kHH/.q.', 'RH/.H');
D('뒷', '귀시', '흑 자 검', 'XqX/Z.Z', 'nZq/X.Z');
D('뒷', '빈민굴', '초 초 흙', 'XxX/.eX/x.u', 'xX.x/X.y./.xXx', 'XX/xe/jX');
D('길', '극단 마당', '적 금 붉', 'OOF/aaa/aaa', 'FHH/.aa');
D('길', '고개 주막', '초 갈 흙', 'xHF/j.C', 'HH/je');
// 사고파는 곳
D('장', '전장', '금 회 흰 돌', 'HH/HH/s.', 'RHH/.HH');
D('장', '전당포', '회 갈 나', 'HB', 'BH/j.');
D('장', '경매장', '금 적 붉 돌', 'MMM/MMM/Z.Z');
D('길', '약방', '녹 갈 흰', 'Hf/vj', 'fH/.j', 'HH/fv');
D('길', '의원', '흰 녹 흰', 'HHf/vuf', 'fHH/fj.');
D('길', '책방', '남 회 나', 'LL/.p', 'Lb');
D('뒷', '거간집', '회 갈 나', 'HC', 'kH/j.');
D('뒷', '관 짜는 집', '흑 갈 흙', 'Hy/ny', 'yH/.n');
D('뒷', '대장간', '흑 흙 돌', 'HA/yS', 'AHH/y.S', 'HH/Ay');
D('길', '술도가', '갈 초 흙', 'HHj/jjj', 'BHv/jjj');
D('길', '비단 공방', '옥 자 흰', 'HHH/FFF', 'HH.F/kk.F');
D('밖', '도자기 가마', '흙 갈 흙', 'AAH/jjy/jj.', 'HAA/yjj');
D('물', '배 짓는 터', '갈 초 나', 'BBy/zyy/~z~');
D('물', '창고', '갈 회 나', 'BBj/BBC', 'BB.BB/j.C.j');
// 다스리고 가르치는 곳
D('관', '옥', '흑 회 돌 돌', 'RRR/s.J', 'RR/RR');
D('담', '군영', '회 갈 나 나무', 'J.HHH/Y.HHH/aaadd/aaadd/YYgQQ', 'YYYJ/HHd./HHdd/F.gF');
D('담', '성문 망루', '청 회 돌', 'J');
D('길', '종루', '적 청 붉 돌', 'UU/UU', 'E');
D('길', '무관', '갈 회 나 돌', 'HHD/aaD/aa.', 'kHH/aaa/aaa', 'HHk/D.k/dd.');
D('길', '서원', '회 녹 흰 대', 'b.HHH/kk..b/..=.k/t.g.k', 'HHH/b~c/k.g');
D('장', '표국', '적 갈 나 돌', 'HHB/C.B/FgQ', 'BHH/aa./CgF', 'HHQ/aaQ/gF.');
D('길', '마방', '갈 초 흙 나무', 'QQ/hC', 'hQQ/..Q', 'QQ./yHC');
D('길', '역참', '청 갈 나 돌', 'HHQ/FgQ', 'QHH/QgC');
D('뒷', '송사꾼 여관', '회 갈 나', 'LL/j.', 'Lk');
D('절', '큰 절', '금 갈 붉 돌', 'T.HHH/..HHH/hh.o./p.gE.', 'pMMM1/.MMM./k.o.k/k.=.k/_.gg_', 'HHH.T/HHH../c~~+k/c.g.k');
D('절', '높은 탑', '갈 적 돌 돌', 'pTp/io.', 'cT/sp');
D('길', '연못 정원', '녹 회 흰 돌', 'O~~w/~~+c/kk.r', 'w~~~c/k~O~r/k.+..', 'rcO/~~+/~~w');
D('담', '무너진 옛 성벽', '회 회 돌', 'r.r/.tr', 'rJ/t.');
// 물가
D('물', '부두', '갈 회 나', 'BBC/j.+/z~+', 'hBB/+j./+~z');
D('물', '큰 항구', '청 갈 나', 'BBBJ/j.C./+~~+/z~z+/~z~z', 'JBBB/.Zj./++++/~z~z/z~~~');
D('물', '나루터', '초 갈 흙', 'xF/+z', 'Ox/z+');
D('물', '바다 등대', '흰 적 흰', 'Tr/r.');
D('물', '돌다리', '회 회 돌', '+w', 'w+');
// 산과 들
D('산', '비석 숲', '회 회 돌', 'nnn/n.n', 'npn/.n./n.n');
D('산', '암자', '갈 초 흙 대', 'HHp/o.b', 'pH/uH/.i');
D('산', '석굴', '갈 회 돌', 'RR/si', 'rR/oR');
D('산', '폭포', '회 회 돌', 'r!r/r~r/.~~', '!!p/~~r/~~.', 'p!!/r~~/.~r');
D('산', '벼랑 길', '갈 회 나', 'r+/+p');
D('산', '외줄 다리', '갈 회 나', 'r~/++/~r');
D('산', '온천', '갈 초 흙 대', 'r~~/~~h/bih', 'b~~/~~r/xx.');
D('산', '정자', '녹 갈 나', 'Op', 'cO', 'O');
D('산', '얼음 창고', '흰 회 돌', 'RR/yW', 'WR/.R');
D('산', '봉수대', '회 갈 돌', 'Jy/e.', 'yJ');
D('밖', '대상 숙소', '흙 갈 흙 흙', 'RRR/QuR/Y.g', 'YYu/QRR/QRR');
// 고을이면 있을 법한 것. 이름을 적지 않고 짜임만 채운다
G.TILETOWN = {
  시장: [['적 청 나', 'ZZZZ/ZZZZ/Z.ZZ'], ['금 청 나', 'ZZZ/ZuZ/ZZZ'], ['적 갈 나', 'ZZZZZ/ZZ.ZZ']],
  절: [['금 갈 붉 돌', 'HHp/oi.'], ['갈 회 나 돌', 'pHH/.o1']],
  부자: [['청 회 흰 돌', 'k.HHH/k.HHH/c~~../k.=.w/_gg.t'], ['회 녹 흰 돌', 'HHH.k/HHH.k/.O~~k/c.=~w/t.gg_'], ['적 회 흰 돌', 'hh.HH/..cHH/~~=.k/~~=.k/w.gg.'], ['흑 회 나 돌', 'HHkk/HH.t/k.=./k.gg'], ['남 갈 흰 돌', 'LLHH/LLHH/c.=t/kkgg']],
};
// 마을마다 하는 일. 집 사이에 서는 것과 마을 곁의 땅
// 우리 동네의 외딴집(v2/engine/world/local.js 외딴집). 지도에서 누르면 바로 갈 수 있다
G.TILELONE = {
  '의원 집': ['녹 갈 흰 나무', 'xj', 'fv'], 숯가마: ['갈 초 흙 나무', 'xA', 'yy'], 방앗간: ['초 갈 흙 나무', 'BC', '.j'], 나루집: ['초 갈 흙 나무', 'xy', 'Fj'], '사냥꾼 막': ['갈 초 흙 나무', 'Xe', 'yD'],
  암자: ['회 갈 흰 대', 'lb', 'o1'], 대장간: ['회 갈 흙 나무', 'xA', 'yC'], 주막: ['초 갈 흙 나무', 'xF', 'jZ'], '무당 집': ['적 갈 붉 나무', 'lq', 'Io'],
};
G.TILEWORK = {
  논밭: ['Bf/ff', 'ffy/ffC'], 약초: ['ff/vj', 'fBf/fjf'], 길목: ['LQ/C.', 'xF/QC'], 고기잡이: ['jF/z~', 'yj/~z'], 갯마을: ['jjy/z~z', 'BF/~z'], 차밭: ['fff/fff/vB.', 'ffB/ffj'], 산촌: ['yyB/rp.', 'By/yt'], 목장: ['QQQ/QQQ/B.y', 'QQB/QQy'],
  오아시스: ['t~~/Y~t', '~tY/~~Q'], 광산: ['rRr/C.y', 'RrC/jyr'], 나무: ['yyy/yBp', 'pyy/Cyy'], 소금: ['~~~/jjB', '~~j/~~B'], 누에: ['ffB/ffw', 'cfc/Bfj'], 둔전: ['Jff/Yff', 'ddJ/Bff'],
};
})(typeof window !== 'undefined' ? window : globalThis);
