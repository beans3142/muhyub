// 칸 지도의 문파 배치도(2026-12-29 사용자: 「칸 베이스가 좋아보이는데」, 「복제하지말라고」). 문파마다 손으로 하나씩 짠다. 짓는 곳은 ui/tilecity.js, 그림은 ui/tilekit.js다.
// F(아이디, '지붕빛 곁지붕빛 벽빛 담', '줄마다 높이', 배치). 배치의 윗줄이 안쪽이고 맨 아랫줄이 산문이다. 같은 글자가 네모로 이어지면 건물 한 채다
//  집: V 각(넓을수록 층이 많은 큰 누각) · N 세 층 본전 · M 두 층 본전 · H K 큰 전각 · h k 곁채 · L 누각 · l 작은 집 · T 높은 탑 · U 여덟모 다락 · G 큰 문 · g 작은 문 · O 정자 · B 곳간 · x 초가 · X 움막 · Y 천막 · R 돌집 · J 망루
//  바닥: _ 터 밖 · . 마당 · : 길 · = 가운데 길(높이가 다르면 돌계단) · ~ 물 · + 다리 · a 연무장 · d 과녁 세운 연무장 · f 밭 · * 진을 친 돌
//  나무: t 넓은잎 · p 솔 · b 대 · c 꽃나무 · m 단풍 · w 버들. 놓인 것: F 깃발 · i 돌등 · o 향로 · s 돌상 · S 꽂힌 칼 · u 우물 · j 항아리 · q 붉은 등 · e 모닥불 · y 장작 · n 비석 · v 솥 · z 배 · r 바위 · D 목인 · A 화덕 · E 종 · C 수레 · Q 우리 · W 얼음 · P 돌기둥 · I 제단 · Z 좌판 · 1 작은 돌탑
// 높이는 한 층이 계단 한 벌이다. 건물 한 채가 서는 칸은 높이가 모두 같아야 한다(tools/checks/check_tilecity.cjs)
//  # 성벽. 문파 안에 두른 성이다. 성벽 줄에 놓은 G는 성문루가 된다. 배치 뒤에 높이판을 한 장 더 주면 칸마다 높이를 따로 정한다(열부터는 a b c로 적는다)
(function (G) {
'use strict';
const D = G.TILESECT = { AT: {}, FORT: {}, YAMEN: {}, MINE: [] }, cut = t => t.trim().split('\n').map(s => s.trim()), put = (o, k) => (id, look, z, map, zz, hl) => { const [c1, c2, wall, fence] = look.split(' '); o[id] = { id, k, c1, c2, wall, fence: fence || '돌', z: z === '0' ? '' : z, rows: cut(map), zz: zz ? cut(zz) : null, halls: hl ? hl.split(';').map(s => { const [n, x, y, w, d] = s.split('|'); return { n, x: +x, y: +y, w: +w, d: +d }; }) : null }; };
const F = put(D.AT, '문파'), T = put(D.FORT, '관문'), Y = put(D.YAMEN, '관아');

// ── 구파일방 ──
F('shaolin', '금 갈 붉 돌', '4433221000000', `
pp.LLLL.pp_
p.hh==..kkp
.T.MMMMM.hh
.o.MMMMM.hh
1.1..=.k...
.1.HHHHHk.E
1.1..=....o
aaaa.=.DDDD
aaaa.=.DDDD
aaaa.=.DDDD
hh.i.=.i.kk
t..GGGGG..t
_t...=...t_`);
F('gaibang', '초 갈 흙 나무', '0', `
_x.HHH.X_
X..HHH..x
.je...j.X
X..eee..m
x.......X
_X..g..u_`);
F('qingcheng', '녹 갈 나 대', '55443221110', `
bbUb__bb_
b.==.bbbb
bbMMM.hhb
b.MMM...b
bb.=..bbb
hh.=.dddb
...=.dddb
_bb=bkk.b
bb.=.kk.b
bbbgggbb_
_bb.=.bb_`);
F('zhongnan', '흑 회 나 돌', '443332211000', `
_p.HHHHH.p
pp..=....p
hh.MMMM.kk
hh.MMMM.kk
...*=*....
p.**=**.LL
p.*.=.*.LL
aaaa=aaaa.
aaaa=aaaa.
.lll=.lll.
p.i.=.i..p
_p.GGG..p_`);
F('huashan', '자 갈 나 돌', '6655443222110', `
_L=L_c___
c.=..cc__
_MMMMc.O_
_MMMM.cc_
c.=...__c
_c=hhhh.c
cc=.....c
_aaaa=kkc
caaaa=kk_
c...l=.c_
_cc.l=cc_
__c.gg.c_
___c.=c__`);
F('kunlun', '흰 회 돌 돌', '554332222100', `
_T.HHHHH__
W..HHHHH.T
p..=.....W
_KKK=.R.__
.KKK=.R.p_
...=..aaaa
_l.=..aaaa
_l.=..aaaa
p..=hhh.p_
W..=......
_p.GG.p.W_
___.=.____`);
F('kongtong', '갈 흙 흙 돌', '4432221100', `
_RR.HHH.RR
_RR.HHH.RR
r...=.....
DDD.=.aaaa
DDD.=.aaaa
DDD.=.aaaa
.kkk=.r.hh
r...=...hh
_r.s=s.rr_
___.gg.___`);
F('emei', '적 갈 붉 돌', '65444332110', `
__cHHHc___
_c..=..bb_
hh.MMM.bbb
hh.MMM..T.
...o=....b
_~~.=.kkkb
~~~+=.kkk.
~~c.=...c_
_c.dddd.ll
b..dddd.ll
_bb.gg.bb_`);
F('diancang', '남 회 나 돌', '4433211110', `
_LL..____p
_LL.=..p__
hh..HHHH_p
hh..HHHH..
.S...=...S
aaaaa=.kk.
aaaaa=.kk.
aaaaa=....
S.ll.=.S.p
_p...gg.p_`);
F('wudang', '청 흑 붉 돌', '8876655433222100', `
___MMMM____
_i.MMMM.i__
_...==..._p
hh..==..kk_
hh..==..kk_
_P.HHHH.P__
_..HHHH....
p...==..~~_
_LL.==.~~~~
_LL.==..~~_
aaaa==..E.p
aaaa==.kkk_
aaaa==.kkk_
_p..==...p_
_s.GGGG.s__
p...==..._p`);

// ── 정·사·마의 큰 집 ──
F('league', '금 초 흰 돌', '0', `
_______________________###############################################################______________
_______________________#..hhh.ukkkk.kkkk..kkkk...kkkk..hhh...kkkk..kkkk.hhhF.uF..hhh.#______________
_________________#######..hhh..kkkk.kkkk..kkkkF.Fkkkk.FhhhF..kkkk..kkkk.hhh.kkkk.hhh.#####__________
_________________#uhhh.#####################################################kkkk..uF.uD..#__________
______________####.hhh.#UUU............c...........j..j..u.......u.........#....F.hh.kkkk####_______
______________#hh.######UUUc############################################hhh#####..hh.kkkk...#_______
___________####hhu#...j.UUU.#.....c....................q....q..cqcc.KKK#hhh....#..........F.###_____
___________#kkF####hhh.######kk###################################..KKK####....####kkkk.kkkk..#_____
_________###kk.#.C.hhh.#KKK..kk#VVV.....p.........tt.t........KK.#.......c#..ukkk.#kkkk.kkkk..###___
_________#F.####...j####KKK#####VVV##########################.KKt####KKKq.####kkk.###..u.FF..kkF#___
_______###.F#BBB....#......#UUU.VVV#.&&&&&&&&&&&&&&&&&&&&&..#.....i.#KKK.KKK.#u.....#....u...kku##__
_______#.hh##BBB..###..kk###UUU.####.&&&&&&&&&&&&&&&&&&&&&..####KKK.###.cKKK.###...u##.hhh.......#__
_____###.hh#......#UUU.kk#..UUU.#hh..&&&&&&&&&&&&&&&&&&&&&..kkk#KKK..p#........#.kkk.#.hhh...hhh.##_
_____#kk.###....###UUU.###...i###hh..&&&&&&&&&&&&&&&&&&&&&..kkk###....##c.KKKK.##kkk.##F.u..Fhhh..#_
____##kk.#..BBB.#.cUUUc#KKKi.t#......&&&&&&&&&&&&&&&&&&&&&.......#.KKK.#..KKKK..#.....#...DuD.Fu..#_
____#.u.##..BBB##...q.##KKK..##......&&&&&&&&&&&&&&&&&&&&&...F...##KKK.##..q....##..u.##..F...kkkk#_
___##hh.#......#cqKKKc#......#.kkk...&&&&&&&&&&&&&&&&&&&&&....S...#.....#.KKK....#.....#Dkkkk.kkkk##
___#.hh##.BBB.##q.KKK##.UUU.##.kkk...&&&&&&&&&&&&&&&&&&&&&....LLLL##t...##KKK.KKK#.kkkk#.kkkk..F.u.#
__##u..#.jBBB.#...q..#..UUU.#........&&&&&&&&&&&&&&&&&&&&&..iSLLLL.#.VVV.#c...KKK#.kkkk#u..D.u.kkkk#
__#hhh##..jC.##...LL##..UUU##..i.....&&&&&&&&&&&&&&&&&&&&&..M..i...#.VVV.#.c.....##....##......kkkk#
__#hhh#...C..#KKK.LL#.i...t#....LLFMMMMM.SS..=====....FMMMMMM.kkk..#.VVVt#........#.tj.u#.....D...F#
__#..##.BBBC.#KKK..##...UUU#kkk.LLFMMMMM.....=====.....MMMMMM.kkk..#.....#HHHHH.LL#.uhhh#kkkk.FF...#
_##..#..BBB..#.c...#VVV.UUU#kkk....MMMMM..F..=====..F.........FS...#p.KKK#HHHHH.LL#.jhhh#kkkk.kkkkF#
_#.kk#j.j.jC##KKKK.#VVV.UUU#.................=====....S.......F...S#ppKKK#.c......#.....#...u.kkkk.#
_#.kk#BBB...#cKKKK.#VVV....#.VVVi.....S...F..=====.....VVV..VVVVV..#.....#c~~~.UUU#j....#...F......#
_#..##BBB.BB#......#.t.....#.VVV.VVVV.hhS....=====.....VVV..VVVVV..#p.i..#~~O~.UUU#hhh..#.......u..#
##..#.....BB#.c.KKK#..VVVop#.VVVSVVVV.hh.i...=====...i.VVV..VVVVVF.#.i.i.#~~~..UUU#hhht.#hhh.kkkk..#
#kkF#.......#LLcKKK#piVVV..#.F...VVVV....F...=====.........iVVVVVS.#.UUU.#.q.q..c.#..ju.#hhhDkkkku.#
#kk.#BB.BBB.#LL....#..t.t..#ii...VVVV.iS.....=====..S.S.i...VVVVVF.#.UUU.#......n.#....t#......D...#
#...#BB.BBBC#.....P#cc.KKKp#LLLL.......Si....=====..F...........i.##.UUU.#s.MMMMMs#.ukkk#..D...hhh.#
#hhh#.......#..RR..#cciKKKp#LLLLi....SLLLL...=====...kkk.VVV.i....#..i.p.#..MMMMM.#j.kkk#.kkkk.hhh.#
#hhh#.....j.#..RR..#.......##.S...F...LLLL.s.=====.s.kkkSVVV.kkk.##KK.KKK#..sn....#t...u#.kkkk....F#
#...#hhh.C..#..nP..#pVVVV...#..SVVV....F.....=====.......Fi.ikkk.#.KK.KKK#RR.LLL..#..t.u#FD.D.....u#
#hh.#hhhChhh#.PLLL.#.VVVVob.##..VVVi..LLLL...=====...aaaa.hh...###.......#RR.LLL..#.....#kkkkF.kkkk#
#hhD#jjjjhhh#.sLLL.#...o.pb..###VVV...LLLL...=====...aaaa.hh...#.....LLLL#P.sP....#kkk.u#kkkk.Fkkkk#
#u..#j...j..#n.....#bb.LLLL....############GGGGGGGGG############..b..LLLL#....n...#kkku.#...u......#
#hhh#hhhjj..#.RR.n.#bb.LLLLo............b....=====...p....VVV.oLL.LL.....#......RR#t....#hhDkkkk.hh#
#hhh#hhhjhhh#nRR...#...op...LLLLpLLLLp..p....=====...LL.o.VVV.pLL.LL...b.#LLL...RR#.kkk.#hhukkkk.hh#
#...#j...hhh#......#.p......LLLL.LLLL..bLL...=====...LL.p.VVV........LL..#LLL.....#.kkkj#.D........#
#...#BB...jj#RR..RR#...b.b.....p.p.b.p..LL.i.=====.i...p........b..o.LL..#.......s#u....#hhh...u...#
#hhh#BB.BBB.#RR.nRR#LL..VVVVV..p...b.........=====.....~~~~~~~~~~.kkb....#...RR...#.....#hhh...DF..#
#hhh#...BBB.#ii....#LL.pVVVV2222222..3333....=====..o.~~~~~~~~~~~.kk....##RRnRR.RR#.....#...D.kkkk.#
#.u.#hhj....#..VVV.#p...VVVV2222222..3333..o.=====.o..~~~~~~~O~~~...p...#.RR.i..RR#.kkkk#kkkk.kkkk.#
#..D#hh.hhh.#..VVV.#LL.pVVVV2222222.b3333..i.=====.i.b~~O~~~~~~~~+.VVV..#...F.....#tkkkk#kkkk......#
#hhh#...hhh.#..VVVF#LL..VVVV2222222..3333....=====....~~~~~~~~~~~.bVVV..#..VVV.Fi.#t....#....u.....#
#hhh#.......#.i....##......b2222222.p...b....=====...o~~~~~~~~~~~.bVVVb##..VVV..555.hhhu#kkkk.kkkk.#
#F..#.BBB...#.S..SiF#b..LL..2222222.....LL...=====..b.~~~~~~~~~~..p....#hh.VVV..555.hhh.#kkkk.kkkk.#
#kkF#.BBBjhh#.......##o.LL..2222222.....LL.i.=====.ib...o......b.LLLL###hh......555...t.#D.......u.#
#kk.#.....hh#.LLLL...#.........o....VVV......=====....KKKKK..LL..LLLL#.......i....#..kkk#kkkk..kkkk#
#...#j......#.LLLL.i.####.kk.LLbLL..VVVpLL...=====....KKKKK..LL...####F.VVV.VVV.S.#..kkk#kkkk..kkkk#
#..D#.BBBB..#FS.S...kkki#pkk.LL.LL..VVV.LL...=====................#LLLL.VVV.VVV...#..t..#.F........#
#F..#.BBBB..#..i....kkki###################GGGGGGGGG###############LLLL.VVViVVV...#hhh..#kk..kkkk.D#
#hh.#.......#.................F.......LLLL...=====.....kkk...kkk......F..i.....SF.#hhh..#kk..kkkkF.#
#hh.#.hhh.BB#..LLLL.ikkk........F.....LLLL...=====.....kkk...kkk..i.iF..hh.aaaaaai#..j.t#.....F.D..#
#...#Chhh.BB#.FLLLL.Fkkk.LLLLLLLLLLLi........=====...........F..Si...F..hh.aaaaaa.#..jtu#kkkk.u..D.#
#...#......j#...S...S....F......i...ii..S....=====.......UUUUFi.VVVVV.S....aaaaaa##..hhh#kkkk...D..#
#.kk#...hhhj#i..F....iVV.aaaaaaaaaaa.F.kkk.i.=====.i.VVV.UUUU.S.VVVVV.LLLL.aaaaaa#...hhh#....FkkkkD#
#.kk#BB.hhh.#.LLLL....VV.aaaaaaaaaaa.i.kkk...=====...VVV.UUUUi..VVVVV.LLLL..F...##hh..t.#hhh..kkkk.#
#...#BB.....#.LLLLFLLSVV.aaaaaaaaaaa..S......=====...VVVFUUUUS..VVVVV......F.hh.#.hh....#hhh..F...D#
#...#j...C..##..i..LL....aaaaaaaaaaa.........=====......S.FS....VVVVVFhh.....hh##...j...#.....u....#
#Dkk#777777..#.iiF....VV.aaaaaaaaaaa.......i.=====.i........i..i......hh.VVV.S.#.kkk.hhh#......kkkk#
#.kk#777777..##hh.VVViVV.aaaaaaaaaaa...VVV...=====....66666..LLLL.i......VVV.###.kkkjhhh#......kkkk#
#...#777777...#hh.VVV.VViaaaaaaaaaaa...VVV...=====....66666..LLLL...kkk..VVV.#.....j...j#kkkk......#
#hhh#.........##SSVVV....aaaaaaaaaaa.FFVVV...=====....66666i........kkk.i..###..kkktkkkk#kkkk......#
#hhh#BBBB.CBBB.#....F...FS......F..F.......i.=====.i.i66666.kkk.kkk...S....#...ukkkjkkkk#......hhh.#
#...#BBBB..BBB.####hhikkk.SLLLL.hh.LLLLi.i...=====....66666.kkk.kkk..hh#####..j.u.......#......hhh.#
#..u#.............#hhikkk..LLLL.hhFLLLL......=====..F.....SS.S..i.F..hh#...jt.hhh.......#..........#
#.FF#.j.jKKKKKKKK.########################GGGGGGGGGGG###################....tuhhh...hhh##.hhh.kkkk.#
#hhh#BB..KKKKKKKK...j..ckk.c....kk.KKKK......=====.....hh.kkk.hh.kkk....kkkk.u......hhh#.uhhh.kkkk.#
#hhh#BB..KKKKKKKK.....c.kk.KKKK.kk.KKKK......=====.....hh.kkk.hh.kkk.kk.kkkk...hhh.....#D.DDu......#
#...#.j.j.......j...KKK..c.KKKK..............=====....j......j.......kk..j.....hhh.kkk.#.hhh.....F.#
#.hh#.jBBBChhh.BBB.cKKK....c......444444.....=====...kkk...KKKKKKKu..u....kkkk....jkkk##.hhh..kkkk.#
#.hh#C.BBBChhh.BBB.............q..444444...P.=====.P.kkk...KKKKKKK..t.....kkkk.....tj.#..D....kkkku#
#...##......CC..jj.HHHHHH.KKKK.LL.444444c....=====.........j....j..j..hhh........hhh.##..F.........#
#hhh.#.BBB.hhhCBBB.HHHHHH.KKKK.LL.444444.....=====...kkkk.hhhtkkk.hhh.hhh...hhh..hhh.#.....hhh..F..#
#hhh.##BBB.hhh.BBB.HHHHHH..cc.c...444444.....=====...kkkk.hhhtkkk.hhh......jhhh....###hhhu.hhhuhhh.#
#.....#........j....c..cccc.c.....444444...P.=====.P.....t.........................#..hhh......hhh.#
#..D.u##BB.....hhh.UUU.LL....c..c.......cq...=====...kkkk.hhhtkkk..kkkk.......kkk###..D..u........##
#.kkkk.#BBj..j.hhh.UUUcLLc.~~~~~~.UUU........=====...kkkk.hhh.kkk..kkkk...kkkjkkk#hh.hhh.hh.hhh.kk#_
#.kkkk.###.hhh..c..UUU..qq~~~~~~~.UUU.....c..=====......j.....u..j.......ukkk.####hh.hhh.hh.hhh.kk#_
#...u....#.hhh.KKK..q..LL.~~~O~~~cUUUcKKKK.P.=====.P.kkkk.hhh.kkk..kkkk.t.....#kk...F.........D.uD#_
#........####..KKK.KKKcLL.~~~~~~~.....KKKK...=====..ukkkk.hhhtkkk..kkkk.kk#####kkFkkkk.hhFhhh..hh##_
#hhh.ukkkk..#c.c.c.KKKqq..~~~~~~.c...q.......=====.........t.....t......kk#..u....kkkk.hh.hhhD.hh#__
#hhh..kkkk..##############################GGGGGGGGGGG######################.DuF........D.......D##__
#u...........kkkk...F......D...........u.....=====.....ukkkk..MMMMMMMu.kkkkDFMMMMMM...kkkku.....#___
#..u.....Du..kkkk..hhh.MMMMMM.hhh...uFu......=====...F..kkkk..MMMMMMMF.kkkk..MMMMMM...kkkkDkkkk##___
#...uD.hhh....D....hhh.MMMMMM.hhh.9999999999.=====............MMMMMMMF...DF..MMMMMM..u....ukkkk#____
##kkkk.hhh..kkkk..F....MMMMMM..D..9999999999.=====..555.hhh.D............................uD...##____
_#kkkk.....Dkkkk...hhhD.F.......uF9999999999.=====.P555.hhh...dddddddd.......uFukkkk.F.kkkk...#_____
_##......F........uhhh...........D9999999999.=====..555.......dddddddd.dddddddd.kkkk...kkkk.###_____
__#.kkkk..kkkk.kk...u...FddddddddF9999999999.=====....D.kkkk..dddddddd.dddddddd...F.........#_______
__##kkkkF.kkkk.kk..hhhD.Fdddddddd.9999999999.=====...D..kkkk..dddddddd.dddddddd.hhhD.....hh##_______
___#.......u.u.....hhh...dddddddd..........P.=====.P.kk.......dddddddd.dddddddd.hhh....u.hh#________
___###.hhh.......F.u.D...ddddddddF..F..u.....=====...kk.kkkk..dddddddd.dddddddd....D.hhh####________
_____#.hhh.kkkkFkk.kkkk.Ddddddddd..hhhF......=====.....ukkkk.u..D......dddddddd...D.uhhh#___________
_____###...kkkk.kk.kkkk..dddddddd..hhh.hhh...=====............DF.......F........kkkkD####___________
_______#u....D..........u...D..........hhh.P.=====.P.hhh....F.F.kk.kkkk......kk.kkkk.#______________
_______#####.hhh.hhh.hhh..kkkk..Dkkkk........=====..Dhhh...hhh..kk.kkkk.kkkk.kk.######______________
___________#.hhh.hhh.hhh..kkkk...kkkk.....F..=====..u...u..hhh.......D..kkkk....#___________________
___________##############################GGGGGGGGGGGGG###########################___________________`, `
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000044444444444444444444444444444444444444444444444444444000000000000000000000000
0000000000000000000000044444444444444444444444444444444444444444444444444444000000000000000000000000
0000000000000000004444444444888888888888888888888888888888888888888888884444444400000000000000000000
0000000000000000004444444444888888888888888888888888888888888888888888884444444400000000000000000000
0000000000000004444444488888888ccccccccccccccccccccccccccccccccccc8888888884444444400000000000000000
0000000000000004444444488888888ccccccccccccccccccccccccccccccccccc8888888884444444400000000000000000
000000000000444444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhcccccccc8888888884444444000000000000000
000000000000444444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhcccccccc8888888884444444000000000000000
0000000000044444448888888ccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhccccccc88888888844444400000000000000
0000000000044444448888888ccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhccccccc88888888844444400000000000000
00000000044444448888888ccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc8888888884444440000000000000
00000000044444448888888ccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc8888888884444440000000000000
0000000044444448888888ccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc888888888444444000000000000
0000000044444448888888ccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc888888888444444000000000000
000000044444448888888ccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888444444000000000000
000000044444448888888ccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888444444000000000000
00000044444448888888ccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
00000044444448888888ccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
0000044444444888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
0000044444444888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
0000044444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
0000044444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
0000444444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
0000444444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
0000444444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
0000444444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
0000444444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccc88888888844444400000000000
0000444444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhccccccc88888888844444400000000000
0000444444448888888cccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhccccccc88888888844444400000000000
0000444444448888888ccccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccccc88888888844444400000000000
0000444444448888888ccccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccccc88888888844444400000000000
0000444444448888888cccccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccccccc88888888844444400000000000
0000444444448888888cccccccccccchhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhcccccccccc88888888844444400000000000
0000444444448888888ccccccccccccccccccccccccccgggggcccccccccccccccccccccccc88888888844444400000000000
0000444444448888888ccccccccccccccccccccccccccfffffcccccccccccccccccccccccc88888888844444400000000000
0000444444448888888cccccccccccccccccccccccccceeeeecccccccccccccccccccccccc88888888844444400000000000
0000444444448888888ccccccccccccccccccccccccccdddddcccccccccccccccccccccccc88888888844444400000000000
0000444444448888888ccccccccccccccccccccccccccccccccccccccccccccccccccccccc88888888844444400000000000
0000444444448888888ccccccccccccccccccccccccccccccccccccccccccccccccccccccc88888888844444400000000000
0000444444448888888cccccccccccccccccccccccccccccccccccccccccccccccccccccc888888888844444400000000000
0000444444448888888cccccccccccccccccccccccccccccccccccccccccccccccccccccc888888888844444400000000000
0000444444448888888cccccccccccccccccccccccccccccccccccccccccccccccccccccc888888888844444400000000000
0000444444448888888cccccccccccccccccccccccccccccccccccccccccccccccccccccc888888888844444400000000000
00004444444488888888cccccccccccccccccccccccccccccccccccccccccccccccccccc8888888888844444400000000000
00004444444488888888cccccccccccccccccccccccccccccccccccccccccccccccccccc8888888888844444400000000000
000044444444888888888ccccccccccccccccccccccccccccccccccccccccccccccccc888888888888844444400000000000
000044444444888888888ccccccccccccccccccccccccccccccccccccccccccccccccc888888888888844444400000000000
000044444444888888888888ccccccccccccccccccccccccccccccccccccccccccc888888888888888844444400000000000
000044444444888888888888ccccccccccccccccccccccccccccccccccccccccccc888888888888888844444400000000000
000044444444888888888888888888888888888888888bbbbb88888888888888888888888888888888844444400000000000
000044444444888888888888888888888888888888888aaaaa88888888888888888888888888888888844444400000000000
0000444444448888888888888888888888888888888889999988888888888888888888888888888888844444400000000000
0000444444448888888888888888888888888888888888888888888888888888888888888888888888844444400000000000
0000444444448888888888888888888888888888888888888888888888888888888888888888888888444444400000000000
0000444444448888888888888888888888888888888888888888888888888888888888888888888888444444400000000000
0000444444448888888888888888888888888888888888888888888888888888888888888888888884444444400000000000
0000444444448888888888888888888888888888888888888888888888888888888888888888888884444444400000000000
0000444444444888888888888888888888888888888888888888888888888888888888888888888844444444400000000000
0000444444444888888888888888888888888888888888888888888888888888888888888888888844444444400000000000
0000444444444488888888888888888888888888888888888888888888888888888888888888884444444444400000000000
0000444444444488888888888888888888888888888888888888888888888888888888888888884444444444400000000000
0000444444444448888888888888888888888888888888888888888888888888888888888888444444444444400000000000
0000444444444448888888888888888888888888888888888888888888888888888888888888444444444444400000000000
0000444444444444448888888888888888888888888888888888888888888888888888884444444444444444400000000000
0000444444444444448888888888888888888888888888888888888888888888888888884444444444444444400000000000
0000444444444444444444444444444444444444444447777744444444444444444444444444444444444444000000000000
0000444444444444444444444444444444444444444446666644444444444444444444444444444444444444000000000000
0000444444444444444444444444444444444444444445555544444444444444444444444444444444444444000000000000
0000444444444444444444444444444444444444444444444444444444444444444444444444444444444444000000000000
0000444444444444444444444444444444444444444444444444444444444444444444444444444444444440000000000000
0000444444444444444444444444444444444444444444444444444444444444444444444444444444444440000000000000
0000044444444444444444444444444444444444444444444444444444444444444444444444444444444400000000000000
0000044444444444444444444444444444444444444444444444444444444444444444444444444444444400000000000000
0000004444444444444444444444444444444444444444444444444444444444444444444444444444440000000000000000
0000004444444444444444444444444444444444444444444444444444444444444444444444444444440000000000000000
0000000444444444444444444444444444444444444444444444444444444444444444444444444444000000000000000000
0000000444444444444444444444444444444444444444444444444444444444444444444444444444000000000000000000
0000000004444444444444444444444444444444444444444444444444444444444444444444444000000000000000000000
0000000004444444444444444444444444444444444444444444444444444444444444444444444000000000000000000000
0000000000004444444444444444444444444444444444444444444444444444444444444440000000000000000000000000
0000000000004444444444444444444444444444444444444444444444444444444444444440000000000000000000000000
0000000000000000000000000000000000000000000003333300000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000002222200000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000001111100000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000`, '맹주 친위대|53|30|7|5;장로원|20|26|7|5;군사부|20|32|7|5;추살대|72|49|9|8;집법당|74|29|8|7;외무당|74|21|8|7;객경 거처|53|71|14|11;순찰당|19|73|14|10;전곡당|7|67|11|10;의천단|19|85|14|13;정천단|56|84|14|11;협천단|71|84|13|11');
F('demon', '흑 흑 검 돌', '9998877655544332110', `
___P.NNNNN.P____
__P..NNNNN..P___
_PP..NNNNN..PP__
_T....===....T__
_....e===e......
LL.HHH===KKK.LL_
LL.HHH===KKK.LL_
..P...===...P...
I..aaa===aaa..I_
I..aaa===aaa..I_
_e.aaa===aaa..e.
hh.P..===..P.kk.
hh....===....kk.
_QQ.LL===LL.ddd_
_QQ.LL===LL.ddd_
_..F..===..F....
__hhh.===.kkk___
_J.s..===..s.J__
___._GGGGG_.____`);
F('sado', '자 흑 나 나무', '1111000000', `
_BB.NNNN.LL
_BB.NNNN.LL
j...NNNN..q
Zq..===..qZ
aaa.....hhh
aaa.KKK.hhh
.F..KKK..F.
~~w.....w~~
~~~++++~~~~
z~~gg~~~~z_`);
F('escortunion', '적 갈 나 돌', '0', `
BB.MMM.BB
BB.MMM.BB
CC.....CC
aaaa..hh.
aaaa.Fhh.
Q.C..C.QQ
kkk.GG.kk`);
F('canal', '갈 회 나 나무', '0', `
BBB.hhh.`);

// ── 세가 ──
F('namgung', '청 흑 흰 돌', '1111000000', `
_t.HHHH.t.LL
kk.HHHH...LL
kk...=.....t
S....=..O~~.
aaaa.=.~~~~~
aaaa.=..~~~~
aaaa.=.c.~~.
hhh..=..hhhh
t.i..=..i..t
_...GGG...__`);
F('murong', '남 청 흰 돌', '0', `
w.~~~~~~.w
HH~~MMM~~.
HH++MMM~~l
.~~~MMM~~l
w~O~~+~~~.
.~~~.+.~w.
aaa..=..kk
aaa.c=c.kk
_...gg...w`);
F('zhuge', '회 갈 나 대', '0', `
bbHHHHbbb_
b.*..*.*bb
hh.*.*.LLb
b*..=.*LLb
b.*.=*..*b
bk.*=..ddd
bk*.=.*ddd
b..*.*..bb
_bb..gg.b_`);
F('peng', '흑 갈 흙 돌', '0', `
BBB.MMMM.hh
BBB.MMMM.hh
y..e....y..
aaaaaaaa.QQ
aaaaaaaa.QQ
aaaaaaaa...
F.KKK..KKKF
_....GG....`);
F('tang', '녹 흑 나 돌', '2221110000', `
_bb.hhhh.fff
bvv.hhhh.fff
b.......jjj.
UU.MMMM..LL.
UU.MMMM..LL.
...*=.*.....
kkk.=..ddddd
kkk.=v.ddddd
b..j=j..llb_
_bb.gg.bbb__`);
F('huangfu', '갈 적 나 돌', '11110000', `
hh.MMMM.t
hh.MMMM..
D..=...DD
D.F=F..DD
aaaa.kkk.
aaaa.kkk.
r....=..r
_t..GG.t_`);
F('yan', '흙 회 흰 흙', '0', `
RR.KKKK.R
RR.KKKK.R
.d.....d.
ddd.i.ddd
ddd.=.ddd
..hh=hh..
_t..gg.t_`);
F('yue', '적 회 흰 돌', '0', `
n.HHHHH.n
p.HHHHH.p
F...=...F
dddd=aaaa
dddd=aaaa
F.s.=.s.F
Q.hh=kk.Q
__..gg.._`);
F('yang', '회 적 나 돌', '0', `
LL.HHH.kk
LL.HHH.kk
F..F.F..F
ddddddd.Q
ddddddd.Q
F..F.F..F
hhh.g.BBB`);
F('zhao', '흰 회 흰 돌', '0', `
_c.MMM.QQ
c..MMM.QQ
hh..=..QQ
hh.d=dd..
c..d=dd.k
_c.s=s..k
__..gg.c_`);
F('sima', '적 회 붉 돌', '0', `
HH.~~~~.t
HH~~~~~~.
HH~~OO~~l
.~~~+~~.l
t.~~+~c..
aaa.=..kk
aaa.=.*kk
*.hh=*..*
_t..gg.t_`);
F('yuchi', '흑 회 돌 돌', '0', `
RR.HHH.RR
S.......S
S.aaaa..S
hhaaaakkk
hhaaaakkk
_J..gg..J`);
F('ximen', '적 흑 나 돌', '0', `
hhh.MM.kkk
hhh.MM.kkk
m..S==S..m
aaaa==dddd
aaaa==dddd
m.LL==ll.m
_...GG..._`);
F('ouyang', '금 녹 흰 돌', '0', `
_LL.HHHH.jv
.LL.HHHH.jv
r.c......BB
~~~.O.f.fBB
~~~~+.f.f..
r~~c..hhh.c
_...gg..c._`);
F('helian', '갈 흙 흙 나무', '0', `
YY.HHH.YY
YY.HHH.YY
..F.e.F..
QQQQ.aaaa
QQQQ.aaaa
C.x.g.x.J`);
F('baili', '옥 회 흰 돌', '0', `
cc.HHH.c~~
cc...c..~~
O~~.LL.ccc
~~~+LL.k.c
c~~..=.kc_
_c.hh=...c
__c..gg.c_`);
F('dugu', '흑 회 검 돌', '0', `
p.HHHH.UUp
pp.....UUp
kk.aaaa..p
kk.aaaaS.p
kk.aaaa.pp
p..S.=..pp
_pp.gg.pp_`);
F('shangguan', '청 갈 흰 돌', '0', `
BB.LLL.BB
BB.LLL.BB
j..q.q..j
HHHH.O.kk
HHHH...kk
~~~w.=.~~
z~~~++~~z
__~~gg~~_`);
F('shijia', '흙 회 흰 돌', '0', `
BBB.HHH.BB
BBB.HHH.BB
j..C...C.j
kkkk.D.aaa
...=.D.aaa
hhh=.r.aaa
_..gg.r...`);
F('lujia', '회 청 흰 돌', '0', `
ww.hhhh.w
~~~.....c
~~~+HHHH.
~~~.HHHH.
w~..=..dd
kk..=..dd
_w..gg.w_`);
F('duan', '금 청 흰 돌', '1111000', `
_T.HHHH.T.
c..HHHH..c
hh..==..kk
hh.o==o.kk
c.~~++~~.c
aa~~++~~.c
_c..GG..c_`);
F('gongsun', '녹 흑 나 돌', '0', `
p.hhh.LL.p
KK.*..LL..
KK*.*..*kk
...*HHH.kk
p*..HHH..*
.ddd.=.*.p
_p..gg.p__`);
F('xiahou', '적 흑 돌 돌', '0', `
J.HHHHH.J
F.HHHHH.F
...F.F...
aaaaadddd
aaaaadddd
hh.F.F.kk
BB..g..QQ`);
F('dongfang', '청 회 흰 돌', '0', `
_c.HH.kkk
hh.HH...c
hh.S=S.LL
...aaa.LL
_c.aaa...
__c..gg.c`);
F('beigong', '흰 흑 돌 돌', '0', `
RR.MMM.W
RR.MMM.p
W..=..RR
p.DD=.RR
W.DD=...
hhh.g.p_`);
F('yijia', '녹 갈 흰 대', '0', `
fff.HHH.b
fff.HHH.b
v.j.=.jj.
hh.f=f.kk
hhf.=.fkk
_b..gg..b`);

// ── 오악과 도관과 절 ──
F('jianke', '초 갈 흙 대', '0', `
_b.xx.b
b.....b
S.aaa.p
_l.g.b_`);
F('taishanp', '갈 회 돌 돌', '554332210', `
_P.MMM.P_
...MMM...
rr.==.nn_
hh.==..kk
hh.==..kk
.aaaaa..r
_aaaaa.r_
..s==s...
__.gg.___`);
F('hengshanS', '청 회 나 대', '43332210', `
_O=.b____
b.=LLL.b_
hh.HHH.bb
hh.HHH...
..~=.ddd_
b~~=.ddd_
_~~=kk.b_
__bgg.b__`);
F('hengshanN', '회 갈 나 돌', '4443110', `
_kk.___p
_kk.=.HH
p...=.HH
hhh.=.c.
.aaa=.1p
_aaa=.E_
__..g.__`);
F('songshanp', '적 회 나 돌', '3322100', `
_LL.HHH.p
_LL.HHH..
dd..=..kk
dd.F=F.kk
.aaaaaa._
p..h=h..p
__.gg.___`);
F('hainan', '옥 갈 나 나무', '2211100', `
t.HHH.J_
..HHH..t
S.=..kk.
aaaa.kk.
aaaa=..t
~~.w=~~_
z~~gg~z_`);
F('jiange', '회 흑 돌 돌', '6554332100', `
__T=____
_HH=.S__
_HH=.S__
__.=kkk_
_aa=.___
_aa=.r__
__.=hh__
_S.=.___
__S=.S__
__gg____`);
F('quanzhen', '흑 청 나 돌', '433210000', `
_pHHHHp_
kk.==.hh
kk.==.hh
.****.E.
.*==*...
.****.LL
aaa==.LL
aaa==..p
_p.gg.p_`);
F('maoshan', '자 흑 나 대', '3322100', `
n.UU.n.b
.nUU..nb
I..=.hhh
I.o=o...
n.kk=..n
.n..=n.b
_b.gg.b_`);
F('putuo', '금 적 나 돌', '3321110', `
_b.HHHH._
s..HHHH.T
..i.=.i..
ll.~+~.kk
c.~~+~~kk
~~z~+~~~.
_~~.gg~~_`);
F('jiuhua', '갈 적 붉 돌', '332221100', `
_1.HHH.1_
1..HHH..1
_n.=.kkk_
hh.=.kkk.
hh.=...n.
.o.LLL.p_
p..LLL..p
_E..=.i__
__p.gg.__`);
F('wutaip', '금 회 붉 돌', '3322100', `
R.HHHH.T_
..HHHH..s
hh.==..kk
hh.==.okk
s.1111..E
aaa==...p
_p.gg.p__`);
F('wuyi', '녹 갈 나 대', '3221110', `
_O=.f.f_
_.=HHH.f
b..HHH.f
ff.=..kk
f.aa=.kk
~~aa+~~b
_z~gg~~_`);
F('luofu', '적 녹 나 대', '2221000', `
c.vHHv.c
hh.HH.ff
hh.==.ff
O..==..c
~~.LL.dd
~~.LL.dd
_c.gg.c_`);
F('qilian', '회 갈 돌 돌', '2211100', `
_RR.HH.W
_RR.HH.S
r..=..R_
.aaaa=R_
.aaaa=.p
QQ.l=.r_
__.gg.__`);
F('xueshan', '흰 청 돌 돌', '443310', `
W.HHH.W_
_.HHH.WW
~~.=.RR_
~~.=.RR.
W.aaa=.p
_p.gg.W_`);
F('penglai', '옥 금 흰 돌', '3322110', `
_c.UU.O_
c..UU..c
~~.==.LL
~~.==.LL
_hh+~~~c
c..+~z~~
_~~gg~~_`);
F('taibai', '흰 회 나 돌', '4432210', `
_S.HHH_p
S..HHH._
_kk.=.S_
p.S.=aaa
_S..=aaa
p.hh=.S_
_p.gg.p_`);
F('changbaip', '회 흰 나 나무', '4432110', `
p.HHHH.p
W.HHHH.W
..=..ll.
yy=.~~W.
hh=.~~~p
hhaaa=.p
_p..gg__`);
F('baji', '회 갈 나 돌', '0', `
hh.HHH.D
D..HHH.D
DDaaaaa.
..aaaaa.
kk.gg.l_`);
F('wuling', '갈 녹 나 나무', '0', `
yyy.HHH.
yyy.HHH.
w.dd.=.l
~~dd.=.l
~z~~.gg_`);
F('guangling', '회 녹 흰 돌', '0', `
hh.LLL.w
c..LLL..
aaa.i.kk
aaa.~~kk
_w.g.~~w`);
F('qingyuan', '적 회 나 돌', '0', `
t.KKK.zz
I.KKK.~~
.DDD.=~~
hDDD.=.t
h.t.gg.t`);
F('tengpai', '초 갈 흙 나무', '0', `
x.HHH.xx
bbHHH..b
.aaaaa.f
JaaaaaQQ
b..g..b_`);
F('dansha', '적 흑 나 나무', '1110000', `
rR.HHH.v
rR.HHH.v
C..=..jj
j.==..kk
d.d=..kk
d.d.=.CC
r..gg..r`);
F('yaowang', '녹 초 흙 대', '2221100', `
ffff.vv.b
ffff.HHHb
.j.j.HHHb
f~~f.=.xx
f~~f.=.xx
ff.O.=.f.
_b..gg.b_`);
F('shenyi', '흰 녹 흰 돌', '0', `
hhh.LL.f
f.v.LL.f
kkk.=.kk
u...=.kk
t.hhgg.t`);

// ── 새외 ──
F('potala', '금 적 붉 돌', '7776654322210', `
_RR.NNNN.RR_
_RR.NNNN.RR_
_1..NNNN..1_
HHHH.===KKK_
HHHH.===KKK_
I....===...1
_RRR.===RRR_
.....===....
F.aaa===hhhF
..aaa===hhh.
1.F.F===F.F1
__..s===s.._
____GGGGG___`);
F('bingung', '흰 청 돌 돌', '555544332210', `
_W.NNNN.W_
W..NNNN..W
_~.NNNN.~_
~~..==..~~
LL.W==W.LL
LL..==..LL
_W~~++~~W_
~~~~++~~~~
RR.aaaa.KK
RR.aaaa.KK
W...==...W
_W..GG..W_`);
F('beast', '초 갈 흙 나무', '3322110', `
tt.MMMM.tt
Q..MMMM..Q
QQ.I==I.QQ
QQ..==..QQ
s.X.==.X.s
tXX.==.XXt
_t.JggJ.t_`);
F('dongying', '흑 회 흰 대', '0', `
c.HHHH.c
hhHHHH.O
hh.i.~~c
aaa.i~~.
aaa.=..b
_c.ggi.c`);
F('dongyingro', '흑 초 흙 나무', '0', `
_xx.J.X
x..HH..
.F.HHe.
Sdd...X
~~zg~z_`);
F('haidongp', '회 초 흰 돌', '2211100', `
p.HHHH.p
p.HHHH.j
hh....jj
hh.aaa.k
~~.aaa.k
~O~.=..p
_~.gg.p_`);
F('v2_yeolsa', '흙 금 흙 흙', '2221100', `
_T.MMM.T_
RR.MMM.RR
RR.F=F.RR
Q.~~=~t..
Q.~~+~~..
.aaaa=.YY
_J..gg..J`);
F('v2_heukryong', '흑 남 돌 돌', '11111100', `
_P.NNNN.P
W..NNNN..
hh.NNNN.B
hh..==..B
~~~.==~~~
z~~~++~~~
aaaa==.kk
_F..GG..F`);
F('mazei', '갈 초 흙 나무', '0', `
_YY.QQQ
.YY.QQQ
Y.eF..C
.aaa.YY
_J.g.YY`);

// ── 흑도와 관부 ──
F('nokrim', '갈 초 흙 목책', '44332211000', `
_J.MMMM.J_
...MMMM..p
BB..==..hh
BB.F==F.hh
p.I.==.e.p
x...==...x
aaaa==dddd
aaaa==dddd
X.X.==.X.X
p.yy==CC.p
_J.JggJ.J_`);
F('river', '갈 청 나 목책', '1110000', `
_J.MMMM.BB
hh.MMMM.BB
hh..=...j.
F~~.+..~~F
~z~~+~~~z~
aaa~+~~kk~
_~J~gg~J~_`);
F('haomun', '회 자 나 돌', '0', `
hhLLL.k
..LLLqk
Zq.u..B
x.kkkqB
_q.g.l_`);
F('heidian', '흑 자 검 나무', '0', `
_BB.LL.n
qBB.LL.q
Z.ZqZ.Z.
kk....hh
_r.g.r._`);
F('haisha', '청 갈 나 목책', '0', `
BB.HHH.J
BB.HHH..
jjj...hh
~~~z~.hh
~z~~+~~_
_J~~g~~_`);
F('qingbang', '남 갈 나 나무', '0', `
BBB.HHH.
BBB.HHH.
C.jj.I.k
~~~~~+~k
z~z~~+~z
_kk..g..`);
F('tiandihui', '갈 회 나 돌', '0', `
hh.II.h
...==.h
F.HHHF.
b.HHH.b
_bb.g.b`);
F('jinyiwei', '흑 적 붉 돌', '0', `
RR.HHHH.k
RR.HHHH.k
S..=.=..S
aaaa.dddd
aaaa.dddd
kkk.GG.hh`);
F('dongchang', '자 흑 붉 돌', '0', `
UU.MMM.R
UU.MMM.R
...q.q..
hhh.=.kk
i.s.=.s.
_..GGG..`);
F('jinjun', '금 적 붉 돌', '0', `
J.HHHHH.J
F.HHHHH.F
hh.dddd.k
hh.dddd.k
hh.aaaa.k
QQ.aaaa.k
F..GGGG.F`);
F('liushan', '회 흑 나 돌', '0', `
RRR.HHH.
j...HHH.
ddd.=.kk
ddd.=.kk
_s.GG.s_`);
F('v2_court', '금 청 붉 돌', '0', `
p.UU.HH
i....HH
~~.*.=i
~~*.*=.
_p..gg_`);
F('merchants', '금 청 흰 돌', '0', `
BB.HHHH.BB
BB.HHHH.BB
C.j.=.j.C.
LLL.=.Z.kk
LLL.=.Z.kk
q...GG...q`);
F('smithunion', '흑 흙 돌 돌', '0', `
AA.HHH.A
yy.HHH.y
AA..=.BB
S.SS=.BB
AAy.=.C.
_y..gg.S`);

// ── 방파와 지방 문파 ──
F('tiexue', '흑 적 검 돌', '0', `
hh.HHH.J
...HHHF.
DDD.A.kk
DDD.y.kk
_F.gg.F_`);
F('heishui', '흑 남 나 나무', '0', `
BBBB.HHH
~~z~.HHH
z~~+.F.j
kk.+dddd
_J.g..j_`);
F('heisha', '갈 흑 흙 나무', '0', `
j.HHH.C
jjHHH.C
BB.F.ll
BB.aaa~
__g.~z~`);
F('tiejia', '회 흑 돌 돌', '0', `
RR.HH.A
RR.HH.A
.aaaa.j
F~~~~+F
_z~~~g_`);
F('v2_xuelang', '적 흑 검 돌', '1100000', `
rQ.HHH.J
rQ.HHH..
e..==.kk
r.d==dkk
..d==d.r
~~~++~z~
_J.gg.J_`);
F('v2_guidao', '자 흑 검 나무', '0', `
n.MM.n.
.nMM.k.
S...S.k
SdddS.k
_q.g.q_`);
F('v2_xuesha', '적 갈 흙 흙', '0', `
QQQ.HH.
QQQ.HHe
Y.aaa.C
YYaaaBB
_J..gBB`);
F('v2_wansha', '녹 흑 흙 대', '1110000', `
bv.UUU.b
jv.UUUfb
bj.=..ff
~~r=r.jb
~~.=kk.b
b.r=kkb_
_bb.g.b_`);
F('v2_xueshou', '적 청 나 나무', '0', `
J.HHHH.
j.HHHHF
~z~..kk
~~~z.BB
_F.g.BB`);
F('v2_qingyun', '옥 청 흰 돌', '0', `
hh.HHHH.w
hh.HHHH..
~~O.i.c~~
~~~+LL.~~
aaa.LL.kk
_w..gg..w`);
F('v2_nanhai', '남 적 흰 돌', '0', `
LL.HHH.t
LL.HHH.S
aaaa..kk
aaaa=.kk
~~~z+~~~
_t.gg.t_`);
F('v2_jincheng', '금 흙 흙 흙', '0', `
J.RR.HHH.
..RR.HHHF
aaaaaS.ll
aaaaa..kk
_F.gg..J_`);
F('v2_jishi', '적 흙 돌 돌', '1100000', `
R.HHHH.R
r.HHHH.r
.r..=.kk
P.dd=.kk
P.dd=r..
QQ..=.l.
_r.gg.r_`);
F('v2_shenquan', '갈 흙 나 돌', '0', `
DDD.hh.k
D.D.hh.k
...=....
aaaa.HHH
aaaa.HHH
D..gg..D`);
F('v2_tiejian', '흑 갈 나 돌', '0', `
hh.HHHA
S..HHHy
aaaaS.k
aaaa..k
_t.gg.t`);
F('v2_shuanglong', '청 적 나 돌', '0', `
HHH.KKK
HHH.KKK
s..~..s
aaa+ddd
aaa~ddd
_t.gg.t`);
F('v2_hongjia', '적 갈 나 돌', '0', `
ll.HHHD
I..HHHD
.DDDD.k
cDDDD.k
_s.g.s_`);
F('v2_yinjian', '회 녹 흰 대', '1111000', `
bb.HH.b
bS.HH.S
~..=.kk
~~.=.kk
~.aaa.b
b.aaabb
_b.g.b_`);

// ── 작은 방. 한 골목을 쥔 패마다 밥벌이가 다르다 ──
F('heilong', '흑 자 나 나무', '0', `
BB.HH
BBqHH
~z+.l
~~+gl`);
F('xuesha', '적 회 나 돌', '0', `
HHH.j
HHH.x
Z.ZRR
_g..x`);
F('bishou', '자 적 나 돌', '0', `
LL.kk
LLq..
j.ZBB
_qg.w`);
F('badao', '흑 갈 흙 나무', '0', `
_HHH.
FHHHF
aaaa.
aaaaS
_g.l_`);
F('xuelang', '갈 초 흙 나무', '0', `
xx.HH
j..HH
jjCe.
~~z.g`);
F('heiyan', '회 초 흙 나무', '0', `
HH.jj
HH.jj
~~~~x
~~~~g`);
F('tiezhang', '흑 금 나 돌', '0', `
RRHHH
..HHH
ZZ.Dl
_g.Dl`);
F('heihu', '흑 갈 나 나무', '0', `
LL.BB
LL.BB
C.C.k
Q.g.k`);
F('qisha', '흑 적 검 돌', '0', `
kLL.n
kLLq.
..S.R
qg..R`);
F('xuefeng', '적 흙 흙 흙', '0', `
RR.ZZ
HH.jj
HHq.C
.g..Y`);
F('dulong', '녹 갈 나 대', '0', `
v.HHb
j.HHb
fvj.b
f.g.l`);
F('jialing', '갈 청 나 나무', '0', `
hh.HH
C..HH
~~z~+
z~~~g`);
F('chisha', '적 자 흙 돌', '0', `
HH.LL
HHqLL
A.jZ.
y.g.k`);
F('guiying', '회 흑 나 돌', '0', `
BB.kk
BB..j
HHH.j
HHHgZ`);
F('heizhao', '흑 남 나 나무', '0', `
JBB.k
.BB.k
~z~HH
z~~HH
_~g._`);
F('hongqi', '적 초 나 나무', '0', `
FHHF
.HH.
ZZxZ
Fg.F`);
F('tiejianbang', '갈 회 흙 나무', '0', `
hhC.A
..jjy
BB..k
~~z+g`);
F('jinfen', '금 자 붉 돌', '0', `
LLLq
LLLc
~~O.
~~+g`);
F('qinhuai', '녹 적 나 나무', '0', `
HH.wq
HH.~~
q~z~z
~~g~~`);
F('shitou', '회 갈 돌 돌', '0', `
rRRr
.RRZ
ZeZr
_g.r`);
F('wulinbang', '청 갈 흰 나무', '0', `
BBkk
C.jj
~~+~
HHgz`);
F('qiantang', '남 회 흰 돌', '0', `
UU.w
UU.Z
Z.Z~
_g~~`);
F('sizhou', '자 옥 흰 돌', '0', `
hhBB
..BB
HH.f
HHgf`);
F('laohua', '초 갈 흙 나무', '0', `
xc.xx
.u.cl
c.lx.
_x.g_`);
F('mangshan', '초 흑 흙 나무', '0', `
n.nXn
nr.n.
X.e.n
y.gCn`);
F('zhengyang', '회 갈 나 돌', '0', `
CCHH
C.HH
Q.CC
kkg.`);
F('shuimen', '갈 남 나 나무', '0', `
BBBj
~~zj
HH+.
HHg.`);
F('baqiao', '갈 초 흙 나무', '0', `
QQ.HH
QQ.HH
w.Q.C
~~+gw`);
F('yanbang', '흙 갈 흙 나무', '0', `
J.HHj
uuHHj
v.vCC
_yg.C`);
F('chaguan', '녹 초 나 대', '0', `
bLLb
.LLZ
ZOZb
b.g_`);
F('xiguan', '옥 적 흰 돌', '0', `
RRLL
T.LL
C.jj
kkg.`);
F('huating', '적 옥 나 나무', '0', `
q~z~q
z~z~z
HH+~~
HHg.q`);

// ── 관문 열두 곳. 양쪽 벼랑 사이의 성 안을 채운다 ──
T('shanhai', '적 회 돌 돌', '0', `
FNNNNNF
.NNNNN.
hh.=.kk
aaa=ddd
aaa=ddd
BB.=.QQ`);
T('jiayu', '금 흙 흙 흙', '0', `
J.MMMM.J
Y.MMMM.Y
CC.==.QQ
RRR==ddd
Y.l==ddd`);
T('yumen', '흙 갈 흙 흙', '0', `
RRR.HHH
.J..HHH
Z.C.=.Y
CC.R=YY
u..R=.Z`);
T('yanmen', '흑 회 돌 돌', '1111000', `
J.LLL.n.
F.LLL.nn
hh.=.RR.
hh.=.RR.
aaa=.DDD
aaa=.DDD
e.F=F.BB`);
T('juyong', '회 녹 돌 돌', '2221100', `
_T.HHHH.
R..HHHH.
R.F.=.F.
kk.i=ddd
kk..=ddd
BBB.=.QQ
p..F=F.p`);
T('tongguan', '녹 회 돌 돌', '2221100', `
J.NNNNNN.J
..NNNNNN..
F.F.==.F.F
hhh.==.kkk
hhh.==.kkk
aaaa==dddd
aaaa==BBBB`);
T('hangu', '갈 흙 흙 흙', '11110000', `
_LL.MMMM.
_LL.MMMM.
J...==..n
r.F.==F..
RRR.==.hh
..C.==.hh
dddd==QQ.
r..Z==..r`);
T('jianmen', '청 회 나 돌', '2211000', `
r.LLLL.r
..LLLL.r
hh.=.O..
hh.=..kk
S.d=dddS
r.d=ddd.
BB.=.C.r`);
T('niangzi', '적 갈 나 돌', '1110000', `
c.MMM.LL
..MMM.LL
s..=...c
kk.=.dd.
kk.=.dd~
c..=.~~~
BB.=.+~~`);
T('meiling', '청 갈 흰 돌', '0', `
ccHHH.c
c.HHHO.
.n.=.cc
hh.=.Zk
c.c=C.k`);
T('xianxia', '녹 초 나 나무', '0', `
b.HHHb
Jb.=.b
kk.=dd
b.B=dd
bbB=.J`);
T('zijing', '자 회 돌 돌', '1110000', `
JHHHHm
.HHHH.
m.==.m
RR==aa
RR==aa
m.==.F
BB==Qm`);

// ── 관아. 북경의 황궁만 따로 짓는다 ──
Y('beijing', '금 적 붉 돌', '2222211110000000', `
hh.t.NNNNN.t.kk
hh...NNNNN...kk
hh.i.NNNNN.i.kk
.....=====.....
t.LL.=====.LL.t
hh.KKKKKKKKK.kk
hh.KKKKKKKKK.kk
hh...=====...kk
.T.~~+++++~~.T.
.....=====.....
aaaa.=====.dddd
aaaa.=====.dddd
hhh.i=====i.kkk
LL.F.=====.F.LL
LL...GGGGG...LL
t....=====....t`);
// 나머지 고을의 관아는 관청의 짜임 하나로 짓는다(2026-12-29 사용자: 「관아가 왜 이렇게 장원이 생기고」)
//   갖출 것: 바깥담 한가운데의 대문 → 앞마당(마구간, 곳간) → 담으로 가른 중문 → 넓은 뜰과 양옆 행랑(아전들이 일한다) → 본청 → 맨 뒤 안채와 작은 뜰. 대문부터 안채까지 돌길이 한 줄로 이어지고 좌우가 맞는다
//   고을마다 다른 것: 지붕빛, 크기, 뜰에 세운 것, 안채 곁의 나무. 못과 정자는 두지 않는다
const LOOK = { changan: '녹 회 붉 돌', kaifeng: '청 회 붉 돌', luoyang: '녹 회 붉 돌', nanjing: '금 흑 붉 돌', chengdu: '녹 갈 나 돌', hangzhou: '회 청 흰 돌', suzhou: '회 옥 흰 돌', guangzhou: '적 녹 나 돌', wuchang: '흑 적 나 돌', yangzhou: '회 금 흰 돌' }, REST = ['회 갈 나 돌', '녹 회 나 돌', '흑 회 붉 돌', '갈 회 흰 돌', '청 갈 흰 돌'], HALL = {
  '큰 도시': ['1..hhhhhhh..2', '3..hhhhhhh..3', '......=......', 'kk.MMMMMMM.kk', 'kk.MMMMMMM.kk', 'kk.MMMMMMM.kk', 'kk....=....kk', 'kk.4..=..4.kk', 'kk....=....kk', '......=......', 'BB..j.=....QQ,g', 'BB....=....QQ', '5.....=.....5', '....GGGGG....'],
  도시: ['1..hhhhh..2', '3..hhhhh..3', '.....=.....', 'kk.MMMMM.kk', 'kk.MMMMM.kk', 'kk...=...kk', 'kk.4.=.4.kk', '.....=.....', 'BB...=...QQ,g', '5....=....5', '....GGG....'],
  '작은 도시': ['1.hhhhh.2', '....=....', 'k.HHHHH.k', 'k.HHHHH.k', 'k...=...k', 'k.4.=.4.k', '3...=...3', '5..GGG..5'],
}, OFFICE = new Map();
D.office = (id, size) => { if (D.YAMEN[id]) return D.YAMEN[id]; const key = id + '|' + size; if (OFFICE.has(key)) return OFFICE.get(key); let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const p = (s, n) => s[(h >>> n) % s.length], T = { 1: p('tcmp', 1), 2: p('ctpm', 3), 3: p('c.b.', 5), 4: p('isni', 7), 5: p('tFsp', 9) }, src = HALL[size] || HALL['작은 도시'], iw = [], w = src[0].length;
  const rows = src.map((r, b) => { const [q, g] = r.split(','); if (g) /* 중문 양옆으로 담을 친다. 가운데 세 칸은 문이다 */ for (let a = 0; a < w; a++) if (a !== w >> 1) iw.push([a, b, 'n']); return q.slice(0, w).replace(/[1-5]/g, c => T[c]); });
  const o = { id, k: '관아', office: true, iw, iwk: '돌', z: '', zz: null, halls: null, rows }; [o.c1, o.c2, o.wall, o.fence] = (LOOK[id] || p(REST, 11)).split(' '); OFFICE.set(key, o); return o; };

// ── 내가 세운 곳. 커질수록 다음 것으로 바뀐다 ──
D.MINE = [['초 갈 흙 나무', `
_xx.t
u.aa.
_g.f_`], ['회 갈 나 나무', `
hh.HH
..tHH
aaa.k
aaa.k
_g.Bt`], ['청 회 나 돌', `
kk.HHH.t
k..HHH.B
S.i=..BB
aaaa=.hh
aaaa=.hh
_t.gg.t_`], ['청 흑 붉 돌', `
hh.MMMM.LL
hh.MMMM.LL
t.i.==.i.t
aaaa==dddd
aaaa==dddd
F...==...F
BB.k==k.OO
BB.k==k.~~
_t..GG..t_`]].map(([look, map], i) => { const [c1, c2, wall, fence] = look.split(' '); return { id: 'mine' + i, k: '내 터', c1, c2, wall, fence, z: '', rows: cut(map) }; });
delete D.AT.canal;
})(typeof window !== 'undefined' ? window : globalThis);
