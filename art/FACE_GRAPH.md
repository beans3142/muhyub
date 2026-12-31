# 얼굴 성장 그래프

`python tools/assets/gen_face_graph.py`가 만든다. 그림마다 나이·성별·부류(직업·길)·얼굴 특징, 그리고 다음 나이 단계로 자랄 때 길마다 가장 닮은 그림.
점수 1.00 = 같은 사람으로 그린 성장판. 0.6 미만은 닮은 그림이 없다는 뜻(성장판을 그려야 할 자리).

| 그림 | 나이 | 성별 | 부류 | 특징 | 설명 | 다음 단계로 (부류: 그림 점수) |
|---|---|---|---|---|---|---|
| A01 | 6 | m | civ | bald bun thin | 유년·남·빈천 | 소년·소녀 civ: A07_n1 0.95; shadow: C16_n2 0.30 |
| A01_3 | 5 | m | civ | dark messy | 가난한 집 사내아이 | 소년·소녀 civ: C03_n1 0.95 |
| A01_n1 | 8 | m | civ | dark smile thin | 가난한 집 사내아이 | 소년·소녀 civ: Z_civ_45 0.95; black: Z_black_18 0.44; escort: C28 0.27; gov: B24_n4 0.28 |
| A02 | 6 | m | civ | smile thin | 유년·남·평민 | 소년·소녀 civ: Z_civ_41 0.95 |
| A02_2 | 6 | m | civ | fat thin | 평민 집 사내아이 | 소년·소녀 civ: Z_civ_16 0.95 |
| A02_n1 | 9 | m | civ | fat smile | 평민 집 사내아이 | 소년·소녀 civ: A08_n1 0.95 |
| A02_n2 | 6 | f | civ |  | 호기심 많은 여자아이 | 소년·소녀 civ: Z_civ_12 0.95 |
| A02_n3 | 7 | m | civ | tall | 수줍은 일곱 살 소년 | 소년·소녀 civ: Z_civ_14 0.95; shady: E04_n5 0.35 |
| A02_n4 | 9 | m | civ | dark smile tall thickbrow thin | 신난 아홉 살 소년 | 소년·소녀 civ: A08_3 0.95; black: Z_black_18 0.28 |
| A03 | 6 | m | civ | fat pale topknot | 유년·남·부귀 | 소년·소녀  |
| A03_2 | 7 | m | civ | pale | 부잣집 도련님 | 소년·소녀 civ: A09_2 0.95; sect: K_sect_km_n2 0.26 |
| A03_3 | 5 | m | civ | fat smile topknot | 부잣집 도련님 | 소년·소녀  |
| A04 | 6 | f | civ | thin | 유년·여·빈천 | 소년·소녀 civ: C03_n2 0.95 |
| A04_2 | 11 | f | civ | dark tall thin | 동생 업은 가난한 집 계집아이 | 청년 civ: A16 0.95; black: Z_black_10 0.36; clan: C06_n1 0.45 |
| A04_3 | 4 | f | civ | fat | 가난한 집 계집아이 | 소년·소녀 civ: C03_n2 0.95; sect: K_sect_g3f_n1 0.29 |
| A04_n1 | 8 | f | civ | roundface smile thin | 나물 바구니 든 가난한 집 계집아이 | 소년·소녀 civ: A10_3 0.95; sect: K_sect_kf_n3 0.35 |
| A05 | 6 | f | civ | fat smile | 유년·여·평민 | 소년·소녀 civ: A11 0.95; sect: K_sect_g3f_n1 0.37 |
| A05_2 | 6 | f | civ | braid fat smile | 평민 집 계집아이 | 소년·소녀 civ: A11_2 0.95; sect: K_sect_g3f_n1 0.34 |
| A05_3 | 9 | f | civ | braid scowl | 물통 든 평민 집 계집아이 | 소년·소녀 civ: Z_civ_11 0.95; escort: Z_escort_1 0.30 |
| A05_n1 | 5 | f | civ | fat topknot | 평민 집 어린 계집아이 | 소년·소녀 civ: A11_2 0.95; sect: K_sect_g3f_n1 0.27 |
| A06 | 6 | f | civ | fat tall | 유년·여·부귀 | 소년·소녀 civ: Z_civ_34 0.95; sect: K_sect_g3f_n1 0.40 |
| A06_2 | 7 | f | civ | fat | 부잣집 아가씨 | 소년·소녀 civ: A12_2 0.95; sect: K_sect_g3f_n1 0.35 |
| A07 | 14 | m | civ | dark messy scar thin | 소년·남·빈천 · 나뭇짐 진 소년 | 청년 civ: Z_civ_47 0.95; black: Z_black_13 0.29; mart: D01 0.35; escort: C28_3 0.43 |
| A07_3 | 18 | m | civ | longhair scar tall thin | 가난한 어부 소년, 그물 | 중년 black: C14m_o1 0.38; shady: E05_n2 0.37; shadow: C17m_n2 0.46; mart: D03_n1 0.49; escort: B31_n1 0.39 |
| A07_n1 | 13 | m | civ | bald smile | 가난한 소년, 밥그릇 | 청년 black: C13_n11 0.39 |
| A08_2 | 11 | m | inn | fat smile topknot | 객잔 점소이 소년, 만두 찜기 | 청년 civ: A15_3 0.37; shady: E04 0.25; sect: K_sect_g2m_n1 0.52; mart: D01_n1 0.40 |
| A08_2_s2 | 21 | m | inn | fat smile topknot | 객잔 점소이 청년, 만두 찜기 | 중년 civ: A23_n6 0.29 |
| A08_3 | 15 | m | civ | dark thin | 평민 집 소년, 막대기 | 청년 civ: A08_3_s2 1.00; sect: K_sect_g2m_5 0.27; mart: C07_n2 0.27; escort: C28_3 0.33; gov: Z_gov_20 0.26 |
| A08_3_s2 | 21 | m | civ | dark thin | 농가 청년, 괭이와 나물 바구니 | 중년 civ: A23_n2 0.95; gov: E06_n1 0.29 |
| A08_n1 | 14 | m | civ | tall thin topknot | 낚시하는 동네 소년 | 청년 civ: A08_n1_s2 1.00; black: C13_n10 0.34; shady: B29_n2 0.30; sect: K_sect_g2m_3 0.41; clan: C05_s2 0.36; escort: C28_3 0.28; gov: Z_gov_19 0.46 |
| A08_n1_s2 | 21 | m | civ | tall thin topknot | 낚시하는 동네 청년 | 중년 civ: A23_n2 0.95; black: C14m_n2 0.35; shady: D12 0.30; sect: K_sect_g1m 0.26; mart: C07_n5 0.34; gov: E06_n1 0.43 |
| A09 | 14 | m | civ | pale | 소년·남·부귀 | 청년 civ: A09_3 0.95; black: C13_n10 0.26; shady: B29_n2 0.28; gov: C21_s2 0.27 |
| A09_2 | 11 | m | civ | pale thin | 부잣집 도련님 | 청년 civ: Z_civ_53 0.95; black: C13_n10 0.37; shady: B29_n2 0.32; sect: K_sect_g3m_4 0.46; escort: C28_3 0.30; gov: C21_s2 0.27 |
| A09_3 | 19 | m | civ | tall topknot | 부잣집 도련님 | 중년 mart: M01 0.39; gov: A21 0.30 |
| A09_n1 | 15 | m | civ | smile | 부잣집 도령, 접부채 | 청년 civ: A15_n1 0.95; sect: K_sect_g3m 0.27; clan: C04_n5 0.29; escort: C28_3 0.25 |
| A10 | 14 | f | civ | thin | 소년·여·빈천 | 청년 civ: A16 0.95; black: C13f_n6 0.33; shady: B30 0.30; shadow: C16f_n2 0.33; clan: C04_n6 0.31 |
| A10_2 | 12 | f | civ | muscle scowl thin | 나뭇짐 진 가난한 소녀 | 청년 civ: A16_3 0.95; black: C14 0.43; shadow: Z_shadow_3 0.27 |
| A10_3 | 15 | f | civ | longhair ponytail tall thin | 빨래 바구니 든 가난한 소녀 | 청년 civ: A16_3 0.28; black: C13f_n2 0.26; shadow: C16f_n2 0.37; clan: C04_n6 0.31; mart: C07_n6 0.44 |
| A11 | 14 | f | civ | braid narroweyes roundface smile | 소년·여·평민 · 채소 바구니 든 소녀 | 청년 civ: A11_n2 0.95; sect: K_sect_g3f_6 0.32 |
| A11_2 | 11 | f | civ | fat | 평민 집 소녀 | 청년 civ: A23_n1 0.95 |
| A11_3 | 15 | f | civ | braid dark smile | 농가 소녀, 괭이 | 청년 civ: A23_n1 0.95; black: C13f_n4 0.31; sect: K_sect_g3f 0.28; mart: C07f 0.31; escort: C28_n6 0.41 |
| A11_n1 | 15 | f | civ | braid tall | 가난한 집 맏딸, 빨래 바구니 | 청년 civ: A16 0.95; black: C13f_n2 0.48; sect: K_sect_gtf1 0.29; mart: C07f 0.39; escort: C28_n6 0.28 |
| A11_n2 | 19 | f | civ | braid smile | 손이 야문 마을 처녀 | 중년 civ: A23 0.95; shadow: C16f_n3 0.29; sect: K_sect_g1f_n4 0.25; clan: M24 0.27 |
| A12 | 14 | f | civ | pale | 소년·여·부귀 | 청년 civ: A18 0.95; sect: K_sect_g3f_3 0.29 |
| A12_2 | 11 | f | civ | smile | 부잣집 아가씨 | 청년 civ: A18_2 0.95; shady: B30 0.35; sect: K_sect_g3f_5 0.36; mart: B32 0.30 |
| A12_3 | 19 | f | artist | pale tall | 부잣집 아가씨 | 중년 black: G10 0.31; shadow: C17_o2 0.28; sect: K_sect_hdf_n1 0.33; clan: M24 0.35; escort: C29f_n1 0.36 |
| A13 | 22 | m | civ | tall thin | 청년·남·빈천 · 낡은 칼 멘 청년 | 중년 black: C14m_n2 0.45; shadow: C17m_n2 0.25; mart: D03_n1 0.27; escort: C29_n5 0.25; gov: E06_n1 0.44 |
| A13_2 | 22 | m | civ | smile thin | 청년·남·빈천 변형2 | 중년 civ: A23_n5 0.28; black: C14m_n2 0.36; shady: D12 0.31; sect: K_sect_hdm_n1 0.27; gov: E06_n1 0.30 |
| A13_3 | 22 | m | civ | roundface thin | 청년·남·빈천 변형3 | 중년 civ: A23_n5 0.33 |
| A13_n1 | 23 | m | civ | messy smile | 젊은 어부 | 중년 mart: M16 0.40 |
| A14 | 22 | m | civ | muscle smile thickbrow topknot | 청년·남·평민 · 짐 지고 길 가는 청년 | 중년 civ: A23_n3 0.95; black: C14m_o3 0.34; shady: D12 0.27; sect: K_sect_dgm 0.34; clan: C05_s3 0.42; mart: M04 0.53; escort: B31 0.28 |
| A14_2 | 22 | m | civ | longhair muscle thin topknot | 청년·남·평민 변형2 | 중년 civ: A23_n5 0.95; black: Z_dongying_2 0.27; shady: E05_n2 0.38; sect: K_sect_dgm 0.35; clan: C05_s3 0.29; mart: M04 0.35 |
| A14_3 | 22 | m | civ | muscle roundface scowl tall | 청년·남·평민 변형3 | 중년 civ: A23_n6 0.95; black: Z_dongying_2 0.27; sect: K_sect_hwm2 0.28; escort: B31 0.30 |
| A14_n1 | 24 | m | civ | smile square | 짐자루 멘 젊은 장정 | 중년 civ: A23_n2 0.95 |
| A15 | 22 | m | civ | longhair scowl tall | 청년·남·부귀 | 중년 civ: A27_n1 0.27; clan: M14 0.30; gov: A21 0.31 |
| A15_2 | 22 | m | civ | narroweyes scowl square | 청년·남·부귀 변형2 | 중년 gov: B24 0.29 |
| A15_3 | 22 | m | civ | fat topknot | 청년·남·부귀 변형3 | 중년  |
| A15_n1 | 24 | m | civ | pale smile topknot | 부잣집 도령 | 중년 civ: A27_n1 0.29; clan: C05_s3 0.30 |
| A16 | 22 | f | civ | thin | 청년·여·빈천 · 물지게 진 처녀 | 중년 civ: A22 0.95; shady: G08 0.29 |
| A16_2 | 22 | f | civ | braid longface smile thin | 청년·여·빈천 변형2 | 중년 civ: A22 0.95 |
| A16_3 | 22 | f | civ | fat ponytail roundface thin | 청년·여·빈천 변형3 | 중년 civ: A22 0.95; black: G09 0.27; shady: Z_shady_3 0.37; sect: K_sect_dgf_n1 0.28; mart: C08f_n1 0.29 |
| A17 | 22 | f | civ | bun roundface | 청년·여·평민 | 중년 civ: A23 0.95; shadow: C16f_n3 0.27 |
| A17_2 | 22 | f | civ | narroweyes roundface smile thin | 청년·여·평민 변형2 | 중년 gov: C20f 0.40 |
| A17_3 | 22 | f | civ | braid fat roundface | 청년·여·평민 변형3 | 중년 civ: A23 0.95; black: G09 0.40; shady: Z_shady_3 0.27; sect: K_sect_dgf_n1 0.32; clan: C04f_n2 0.35 |
| A18 | 22 | f | civ | scowl tall | 청년·여·부귀 | 중년 civ: G03 0.95; black: G10 0.36; shadow: C17_o2 0.28; sect: K_sect_hdf_n1 0.30; clan: C06 0.37; escort: C29f_n1 0.34 |
| A18_2 | 22 | f | civ | fat | 청년·여·부귀 변형2 | 중년 civ: A18_3 0.95; black: G09 0.52; shady: Z_shady_3 0.32; sect: K_sect_g1f 0.32; clan: C04f_n2 0.40 |
| A18_3 | 38 | f | civ | fat narroweyes roundface smile | 청년·여·부귀 변형3 | 노년 civ: A30_n1 0.95; shady: D12_n4 0.27; gov: C21f 0.37 |
| A19 | 62 | m | civ | buckteeth stubble thin | 장년·남·빈천 · 괭이 짚은 늙은 농부 |   |
| A20 | 42 | m | civ | beard smile topknot | 장년·남·평민 · 주판 든 장사꾼 | 노년 civ: A27_n2 0.32; sect: K_sect_gtm2 0.36 |
| A21 | 42 | m | gov | beard scowl tall | 장년·남·부귀 | 노년 shady: D12_n2 0.27; shadow: C17m_n4 0.27; sect: K_sect_elm_n1 0.32; clan: C05_n1 0.26; escort: C29_n7 0.45 |
| A22 | 42 | f | civ | dark scar thin | 장년·여·빈천 · 빨래 바구니 든 아낙 | 노년 civ: A28_n2 0.95; black: C13f_s4 0.34 |
| A22_n1 | 26 | f | civ | braid dark tall | 빨래하는 아낙 | 중년 civ: A22 0.95; sect: K_sect_g1f_n4 0.39; clan: C06 0.29 |
| A23 | 42 | f | civ | bun fat | 장년·여·평민 · 국자 든 부엌 아낙 | 노년 civ: A29_n2 0.95; gov: C21f 0.50 |
| A23_n1 | 28 | f | civ | bun smile | 장터 아낙 | 중년 civ: A23 0.95; black: G10 0.26; shadow: C16f_n3 0.54; sect: K_sect_hdf_n1 0.36; clan: M24 0.36 |
| A23_n2 | 44 | m | civ | dark longface smile stubble thin topknot | 볕에 그은 마을 사내 | 노년 civ: A26_n3 0.95; black: C13_n13 0.35; sect: K_sect_dgm_4 0.32; clan: C05_n2 0.27 |
| A23_n3 | 38 | m | civ | muscle mustache square thin topknot | 점잖은 서른여덟 사내 | 노년 sect: K_sect_dgm_4 0.39 |
| A23_n4 | 50 | m | civ | mustache smile topknot | 너털웃음 치는 이웃 | 노년 civ: A26_n4 0.95; sect: K_sect_g1m_3 0.27; gov: B24_n2 0.32 |
| A23_n5 | 41 | m | civ | longhair thin topknot | 근심 많은 읍내 사내 | 노년 black: C13_n13 0.32; shadow: C17m_n3 0.25; sect: K_sect_elm_5 0.27; clan: C05 0.29 |
| A23_n6 | 52 | m | civ | beard dark fat scowl topknot | 무뚝뚝한 쉰 줄 사내 | 노년 civ: A26_n4 0.28; black: Z_dongying_4 0.40; sect: K_sect_elm 0.40; clan: C05_n3 0.29; mart: D05_n1 0.29; escort: C29_n7 0.42 |
| A24 | 42 | f | civ | fat scowl thin | 장년·여·부귀 | 노년 civ: A30_n1 0.95; shady: D12_n4 0.42; gov: C21f 0.42 |
| A24_n1 | 30 | f | civ | bun pale smile | 포목점 안주인 | 중년 civ: Z_civ_40 0.95; shadow: C16f_n3 0.29; sect: K_sect_dgf_n1 0.32; clan: C04f_n2 0.35 |
| A25 | 68 | m | civ | beard thin | 노년·남·빈천 · 동냥 그릇 든 노인 |   |
| A25_n1 | 72 | m | civ | bald beard dark narroweyes stubble thin | 가난한 늙은 뱃사공 |   |
| A25_n2 | 70 | m | civ | bald beard mustache tall thin | 마을 노인 |   |
| A25_n3 | 64 | m | civ | bald beard narroweyes short | 가난한 노인 |   |
| A26 | 68 | m | civ | bald smile thin topknot | 노년·남·평민 · 새장 든 노인 |   |
| A26_n1 | 66 | m | civ | beard fat roundface smile | 마을 할아버지 |   |
| A26_n2 | 66 | m | civ | thin | 바둑 두는 노인 |   |
| A26_n3 | 61 | m | civ | beard longface mustache thin topknot | 의심 많은 노인 |   |
| A26_n4 | 71 | m | civ | beard fat roundface smile | 손 흔드는 통통한 할아버지 |   |
| A26_n5 | 57 | m | civ | stubble | 머리띠 두른 다부진 아버지 |   |
| A27 | 68 | m | civ | beard fat | 노년·남·부귀 |   |
| A27_n1 | 54 | m | civ | mustache pale tall thin | 부유한 늙은 지주 | 노년 civ: A27_n2 0.95; shady: D12_n2 0.47; escort: C29_n4 0.26; gov: B24_n2 0.25 |
| A27_n2 | 70 | m | civ | beard fat | 부잣집 노인 |   |
| A28 | 68 | f | civ | narroweyes thin | 노년·여·빈천 · 약초 바구니 진 노파 |   |
| A28_n1 | 70 | f | civ | dark muscle scar scowl | 멜대 멘 가난한 노파 |   |
| A28_n2 | 70 | f | civ | scar thin | 나물 캐는 노파, 낫 |   |
| A29 | 68 | f | civ | bun smile | 노년·여·평민 · 반짇고리 든 할머니 |   |
| A29_n1 | 64 | f | civ | short smile | 국숫집 할머니 |   |
| A29_n2 | 66 | f | civ | bun smile | 달걀 바구니 든 할머니 |   |
| A30 | 68 | f | civ | longface thin | 노년·여·부귀 |   |
| A30_n1 | 66 | f | civ | bun fat smile | 부잣집 노마님 |   |
| B01 | 40 | m | farm | muscle square stubble | 농부·남 | 노년 clan: C05_n1 0.27 |
| B01_s2 | 22 | m | farm | dark | 농부·남 청년 | 중년  |
| B01_s4 | 66 | m | farm | beard dark thin | 농부 남 노년 |   |
| B02 | 24 | f | farm | dark scar | 농부·여 | 중년 civ: A22 0.59; black: M05 0.31; mart: M22 0.49 |
| B02_n1 | 19 | f | farm | braid smile | 농가 처녀 | 중년  |
| B02_n2 | 44 | f | farm | bun dark thin | 농부 아낙 | 노년 sect: K_sect_tsf_3 0.32; clan: C05f 0.32 |
| B02_n3 | 50 | f | farm | fat smile | 농가 아주머니 | 노년 civ: A29_n1 0.95; shady: D12_n4 0.39; gov: C21f 0.34 |
| B02_n4 | 66 | f | farm | braid scar tall thin | 농가 할머니 |   |
| B02_s2 | 22 | f | farm | braid mole | 농부 여 청년 | 중년 sect: K_sect_hwf2 0.28 |
| B02_s4 | 66 | f | farm | dark scar | 농부·여 노년 |   |
| B03 | 45 | m | fish | beard narroweyes thin | 어부·남 | 노년 civ: A25 0.33; black: C14m_o5 0.25; mart: M13 0.28 |
| B03_n1 | 45 | m | fish | beard dark longface stubble thin | 어부 | 노년 mart: M13 0.36 |
| B03_s2 | 24 | m | fish | messy muscle scar | 사공·어부 남 청년 | 중년 black: C14m_o1 0.35 |
| B04 | 30 | f | fish | thin | 어부·여 | 중년 civ: A22 0.31; shadow: M15 0.36; sect: K_sect_zaf1 0.27; mart: M22 0.32 |
| B05 | 35 | m | hunt | scar tall | 사냥꾼·남 | 노년  |
| B05_s2 | 23 | m | hunt | thin | 사냥꾼·남 청년 | 중년 black: C14m_o1 0.32; sect: K_sect_hdm_n1 0.29; gov: E06_n1 0.38 |
| B05_s4 | 64 | m | hunt | beard dark thin | 사냥꾼 남 노년 |   |
| B06 | 26 | f | hunt | braid | 사냥꾼·여 | 중년 sect: K_sect_hwf2 0.25 |
| B07 | 42 | m | herb | beard thin | 약초꾼·남 | 노년 civ: A26_n2 0.41; black: C13_s4 0.27; shady: D12_n5 0.26; shadow: C17m_n3 0.25; sect: K_sect_elm_n1 0.39; clan: C05 0.29; mart: M13 0.49; escort: C29_n4 0.31 |
| B07_n1 | 68 | m | herb | beard fat roundface smile | 약방 할아버지 |   |
| B07_n2 | 74 | m | herb | beard tall thin | 약방 할아버지 |   |
| B07_n3 | 66 | m | herb | mustache smile thin | 산속 약초꾼 |   |
| B07_n4 | 70 | m | herb | smile tall thin | 늙은 약초 의원 |   |
| B07_n5 | 66 | m | herb | beard bun thin | 약방 할아버지 |   |
| B07_n6 | 46 | m | herb | beard longface thin | 약방 주인 | 노년 civ: A26_n3 0.37; black: C13_s4 0.27; shady: D12_n2 0.28; sect: K_sect_dgm_4 0.32; clan: C05_n2 0.53; mart: M13 0.55; escort: C29_n4 0.50; gov: Z_gov_8 0.35 |
| B07_s2 | 22 | m | herb | dark smile thin | 약초꾼 남 청년 | 중년 civ: A23_n2 0.41; black: C14m_n2 0.36; shady: D12 0.28; sect: K_sect_g1m 0.28; mart: C07_n5 0.29; escort: C29_o1 0.26; gov: E06_n1 0.29 |
| B07_s3 | 24 | m | herb | beard thin | 약초꾼·약방 남 중년 | 중년 shady: D12 0.32; sect: K_sect_hdm_n1 0.49; clan: M14 0.28; mart: M04 0.26; gov: C20_n1 0.37 |
| B08 | 18 | f | herb | braid | 약초꾼·여 | 중년 sect: K_sect_hwf2 0.28 |
| B09 | 38 | m | smith | bald beard fat muscle scar | 대장장이·남 | 노년 black: C15_s4 0.27; sect: K_sect_dgm_3 0.29; mart: D07_n1 0.27; escort: C29_n1 0.29 |
| B09_n1 | 61 | m | smith | beard dark fat muscle scar smile | 대장간 영감 |   |
| B09_n2 | 70 | m | smith | bald eyepatch narroweyes scowl thin topknot | 대장간 영감 |   |
| B09_n3 | 66 | m | smith | beard braid fat smile | 늙은 대장장이 |   |
| B09_n4 | 58 | m | smith | mustache scar tall thin | 늙은 대장장이 |   |
| B09_n5 | 57 | m | smith | bald muscle mustache scowl | 늙은 대장장이, 달군 편자 |   |
| B09_s2 | 22 | m | smith | fat messy muscle smile | 대장장이·남 청년 | 중년 civ: A23_n3 0.30; sect: K_sect_g1m 0.32; mart: C08_o1 0.30; escort: C29_n5 0.27 |
| B09_s4 | 66 | m | smith | bald beard muscle narroweyes scar | 대장장이 남 노년 |   |
| B10 | 24 | f | smith | muscle smile | 대장장이·여 | 중년 black: Z_black_16 0.49; sect: K_sect_g1f_2 0.29 |
| B11 | 38 | m | merchant | mustache smile thin | 상인·남 | 노년  |
| B11_n1 | 25 | m | merchant | smile | 젊은 상인 미남 | 중년  |
| B11_n2 | 42 | m | merchant | longface smile tall thin | 늙은 거상 | 노년 civ: A26_n2 0.41; black: C15_n2 0.38; shady: D12_n5 0.40; shadow: C17m_n3 0.28; sect: K_sect_elm_2 0.36; clan: C05 0.31; mart: M13 0.43; escort: C29_n4 0.33 |
| B11_n3 | 66 | m | merchant | beard longface smile thin | 늙은 거상 |   |
| B11_n4 | 62 | m | merchant | bald fat mustache smile thin | 늙은 행수 |   |
| B11_n5 | 39 | m | merchant | longface mustache narroweyes smile thin | 옷감 파는 상인 | 노년 civ: A26_n2 0.29; shady: D12_n5 0.34; clan: C05_n2 0.28; mart: M13 0.33 |
| B11_s3 | 46 | m | merchant | fat mustache thin | 상인·남 중년 | 노년 civ: A27_n2 0.40; black: C15_n1 0.26; sect: K_sect_hdm_n2 0.31; clan: C06m_n1 0.26; gov: B24_s4 0.25 |
| B11_s4 | 66 | m | merchant | fat muscle mustache thin | 늙은 상인·거상 남 노년 |   |
| B12 | 45 | f | merchant | bun fat | 상인·여 | 노년 civ: A30_n1 0.44; gov: C21f 0.52 |
| B12_n1 | 38 | f | merchant | bun fat smile | 상인 아낙 중년 | 노년 civ: A30_n1 0.52; gov: C21f 0.36 |
| B12_n2 | 45 | m | merchant | fat smile | 저잣거리 좌판 주인, 대저울 | 노년 civ: A27_n2 0.41; sect: K_sect_hdm 0.28 |
| B12_n3 | 60 | m | merchant | fat scowl | 대상단 주인 |   |
| B12_n4 | 49 | m | merchant | beard dark muscle | 장부 든 곡물 상인 | 노년 black: Z_dongying_4 0.26; sect: K_sect_elm 0.53; clan: C05_n3 0.46; mart: C09 0.46; escort: C29_s4 0.46 |
| B12_s2 | 26 | f | merchant | bun smile | 상인 여 청년 | 중년 shadow: C16f_n3 0.43; sect: K_sect_g1f_2 0.29; clan: C04f_n2 0.40 |
| B13 | 50 | m | inn | fat smile | 객잔·남 | 노년 civ: A27_n2 0.47; sect: K_sect_hdm_n2 0.34 |
| B13_n1 | 23 | f | inn | bun smile | 주막 딸·주모 처녀 | 중년 black: G10 0.28; shadow: C16f_n3 0.53; sect: K_sect_hdf_n1 0.27; clan: M24 0.33; gov: Z_gov_17 0.25 |
| B13_n2 | 42 | m | inn | beard smile tall | 객잔 주인 | 노년 civ: A25_n2 0.26; shadow: C17m_n4 0.32; sect: K_sect_elm_n1 0.38; clan: C05_n1 0.28; mart: D05_n1 0.32; escort: C29_n7 0.48 |
| B13_n3 | 50 | m | inn | bald longface mustache smile tall thin | 객잔 주인 | 노년 civ: A25_n2 0.47; black: C14m_o4 0.36; shady: D12_n2 0.34; shadow: C17m_n1 0.26; sect: K_sect_dgm_4 0.28; clan: C05_n2 0.39; mart: M28 0.26; escort: C29_n4 0.47 |
| B13_n4 | 62 | m | inn | bald mustache smile thin topknot | 늙은 객잔 주인 |   |
| B13_n5 | 68 | m | inn | fat stubble | 객잔 영감 |   |
| B13_n6 | 58 | m | inn | longface tall thin | 객잔 주인 |   |
| B13_n7 | 56 | m | inn | beard muscle smile square topknot | 객잔 주인 |   |
| B13_n8 | 70 | m | inn | bald smile | 객잔 주인 |   |
| B13_n9 | 45 | m | inn | fat mustache roundface thin topknot | 객잔 주인 | 노년 civ: A27_n2 0.34; sect: K_sect_hdm 0.29 |
| B13_s2 | 24 | m | inn | fat roundface | 숙수·객잔 남 청년 | 중년 black: C13_n5 0.27; sect: K_sect_dgm 0.35; gov: B24_n3 0.39 |
| B14 | 35 | f | inn |  | 객잔·여 | 노년  |
| B14_n1 | 45 | f | inn | bun tall | 객잔 안주인 | 노년  |
| B14_s2 | 27 | f | inn | bun smile | 객잔 주인·여 청년 | 중년 shadow: C16f_n3 0.47; sect: K_sect_hdf_n1 0.28; clan: M24 0.33 |
| B15 | 45 | m | craft | narroweyes | 장인·남 | 노년 civ: A25_n3 0.26 |
| B15_s2 | 23 | m | craft | dark narroweyes thin | 장인·남 청년 | 중년 black: C14m_n2 0.33; sect: K_sect_hdm_n1 0.25; mart: D03_n1 0.31 |
| B16 | 28 | f | craft | bun pale thin | 장인·여 | 중년 civ: A22 0.31; shadow: M15 0.42; sect: K_sect_dgf_n1 0.30; clan: M24 0.26; mart: C08f_n1 0.28 |
| B17 | 25 | m | artist | thin | 예인·남 | 중년 black: M06 0.28 |
| B17_tmp1 | 52 | m | artist |  | 떠돌이 악사·중년·남 (임시) | 노년  |
| B18 | 19 | f | artist | smile | 예인·여 | 중년  |
| B18_n1 | 24 | f | artist | bun tall | 기루 기녀 | 중년 shadow: C17_o2 0.40; sect: K_sect_hdf_n1 0.52; escort: C29f_n1 0.26 |
| B18_n2 | 30 | f | artist | bun roundface smile | 기루 기녀 | 중년 civ: A18_3 0.25 |
| B18_tmp1 | 56 | f | artist | smile | 떠돌이 악사·중년·여 (임시) |   |
| B19 | 20 | m | troupe | muscle smile | 광대·남 | 중년  |
| B20 | 17 | f | troupe |  | 광대·여 | 중년  |
| B21 | 50 | m | geo | mustache narroweyes thin | 풍수가·남 | 노년 civ: A26_n2 0.39; shady: D12_n5 0.43; mart: M28 0.26 |
| B21f | 50 | f | geo | bun longface thin | 풍수가·여 | 노년 civ: A30 0.37; shady: Z_shady_5 0.27; sect: K_sect_elf 0.26; clan: C05f 0.26; mart: D04 0.34 |
| B22 | 30 | m | scholar | beard pale thin | 선비·남 | 중년 civ: A27_n1 0.38; black: Z_dongying_2 0.26; sect: K_sect_hdm_n1 0.44; gov: A21 0.28 |
| B22_n1 | 38 | m | scholar | beard tall | 서당 훈장 | 노년 shadow: C17m_n4 0.26; sect: K_sect_elm_n1 0.30; mart: M13 0.29; escort: C29_n7 0.40 |
| B22_n2 | 72 | m | scholar | beard smile thin | 서원의 늙은 선비 |   |
| B22_n3 | 23 | m | scholar | pale smile topknot | 젊은 선비 | 중년  |
| B22_n4 | 48 | m | scholar | beard fat roundface short thin topknot | 서당 훈장 | 노년 civ: A26_n1 0.40; sect: K_sect_hdm 0.34; gov: B24_n2 0.25 |
| B22_n5 | 44 | m | scholar | longface tall thin topknot | 서당 훈장 | 노년 civ: A26_n2 0.39; black: C13_n13 0.33; shady: D12_n5 0.40; shadow: C17m_n3 0.29; sect: K_sect_elm_2 0.49; clan: C05_n2 0.31; mart: M13 0.47; escort: C29_n4 0.39; gov: B24_n2 0.33 |
| B22_s3 | 46 | m | scholar | beard scowl thin | 선비·훈장 남 중년 | 노년 black: C13_s4 0.31; clan: C05_n2 0.31; mart: M28 0.26; escort: C29_n4 0.26; gov: Z_gov_8 0.27 |
| B22_s4 | 68 | m | scholar | beard thin | 늙은 선비·훈장 남 노년 |   |
| B23 | 28 | f | scholar | bun | 선비·여 | 중년 black: G10 0.28; shadow: M15 0.47; sect: K_sect_hdf_n1 0.39; clan: M24 0.27 |
| B24 | 38 | m | gov | beard scowl square | 군관·남 | 노년 gov: B24_s4 1.00 |
| B24_n2 | 64 | m | gov | beard mustache tall thin topknot | 늙은 관군 장수 |   |
| B24_n3 | 52 | m | gov | fat mustache roundface thin | 늙은 지현 | 노년 civ: A27_n2 0.29; shady: D12_n2 0.26 |
| B24_n4 | 13 | m | gov | messy smile thin topknot | 어린 군졸 | 청년 civ: Z_civ_51 0.36; black: Z_dongying_1 0.39; sect: K_sect_g3m_6 0.32; escort: C28_2 0.28; gov: Z_gov_20 0.34 |
| B24_s2 | 26 | m | gov | dark longface narroweyes scar tall | 군관·관군 백호 남 청년 | 중년 mart: M01 0.37; gov: B24 1.00 |
| B24_s4 | 60 | m | gov | beard fat muscle mustache scar scowl square | 늙은 무관·천호 남 노년 |   |
| B25 | 26 | f | gov | muscle scar tall | 군관·여 | 중년 civ: A22 0.32; black: M05 0.43; sect: K_sect_hdf_n3 0.31; mart: M22 0.33; gov: Z_gov_17 0.95 |
| B26 | 28 | m | gov | pale smile thin | 환관·남 | 중년 civ: A27_n1 0.34; black: C14m_n2 0.27; shady: E05_n2 0.29; gov: Z_gov_5 0.95 |
| B27 | 56 | m | med | beard smile | 의원·남 |   |
| B27_n1 | 20 | f | med | braid longhair smile thin | 약방 딸 | 중년 clan: M24 0.26 |
| B27_n10 | 29 | m | med | fat muscle mustache smile topknot | 의원 | 중년 sect: K_sect_hwm2 0.37; gov: Z_gov_7 0.63 |
| B27_n11 | 23 | m | med | smile | 의원 | 중년  |
| B27_n2 | 28 | m | med | beard muscle square tall | 젊은 떠돌이 의원 | 중년 black: C13_n17 0.34; sect: K_sect_hwm2 0.36; clan: C05_s3 0.43; mart: M04 0.39; escort: B31 0.39; gov: N12 0.40 |
| B27_n3 | 50 | m | med | bald beard fat smile | 마을 의원 | 노년 civ: A25_n3 0.35; sect: K_sect_hdm_n2 0.44; mart: D03 0.30; gov: C29_n3 0.34 |
| B27_n4 | 62 | f | med | bun fat short smile | 늙은 여의원 |   |
| B27_n5 | 66 | m | med | longface mustache tall thin | 늙은 의원 |   |
| B27_n6 | 22 | m | med | pale topknot | 의원 제자 | 중년 civ: A23_n5 0.30; sect: K_sect_g1m 0.33; mart: C08_o1 0.40 |
| B27_n7 | 25 | m | med | roundface | 의원 제자 | 중년  |
| B27_n8 | 26 | m | med | pale smile | 젊은 유의, 약상자를 멘 의원 | 중년  |
| B27_s2 | 26 | m | med | thin topknot | 의원·약문 제자 남 청년 | 중년 civ: A23_n5 0.44; black: C14m_n2 0.31; shady: D12 0.30; sect: K_sect_hdm_n1 0.39; mart: C07_n5 0.34 |
| B27_s3 | 44 | m | med | beard thin | 의원·남 중년 | 노년 civ: A26_n2 0.47; black: C14m_o4 0.25; shady: D12_n5 0.33; sect: K_sect_elm_n1 0.40; clan: C05 0.31; mart: M13 0.55; escort: C29_n4 0.30; gov: B24_n2 0.33 |
| B27_s4 | 68 | m | med | beard smile | 늙은 의원 남 노년 |   |
| B28 | 32 | f | med | thin | 의원·여 | 중년 shadow: M15 0.38; sect: K_sect_dgf 0.34 |
| B28_s3 | 46 | f | med | thin | 의원 여 중년 | 노년 civ: E08 0.31; sect: K_sect_elf_n1 0.39; clan: C05f_n1 0.38 |
| B29 | 24 | m | shady | messy thin | 도둑·남 | 중년 escort: C29_o1 0.27 |
| B29_n1 | 40 | m | shady | bald fat | 도박장 왈패 | 노년 shadow: C17m_n1 0.26; sect: K_sect_tsm_3 0.36 |
| B29_n2 | 19 | m | shady | pale smile thin topknot | 젊은 사기꾼 | 중년 civ: A23_n5 0.33; shady: D12 0.30; sect: K_sect_hdm_n1 0.26 |
| B30 | 20 | f | shady | smile | 도둑·여 | 중년 black: Z_black_16 0.26; shadow: C16f_n3 0.37; clan: M24 0.37 |
| B30_n1 | 27 | f | shady | bun roundface smile | 하오문 정보원 | 중년 shadow: C16f_n3 0.40; clan: M24 0.25 |
| B31 | 40 | m | escort | beard muscle | 표사·남 | 노년 black: C15_n1 0.26; sect: K_sect_tsm_n1 0.37; clan: C05_n3 0.32; mart: C09 0.59 |
| B31_2 | 40 | m | escort | thickbrow topknot | 표사·남 변형2 | 노년 escort: C29_n2 0.95 |
| B31_3 | 40 | m | escort | bald muscle roundface scar scowl tall thin | 표사·남 변형3 | 노년 civ: A26 0.32; black: C15_s4 0.25; sect: K_sect_g1m_3 0.31; mart: D07_n1 0.32; escort: C29_n6 0.95 |
| B31_n1 | 44 | m | escort | longface mustache scar tall | 표두 | 노년 mart: D02_n1 0.31; escort: C29_n4 0.95 |
| B31_n2 | 24 | m | escort | square stubble topknot | 젊은 표사 | 중년 clan: C05_s3 0.36; escort: C29_n5 0.95 |
| B31_n3 | 22 | m | escort | longface smile | 젊은 표사 | 중년 escort: B31_n1 0.95 |
| B31_s2 | 24 | m | escort | beard dark muscle narroweyes thin | 표사 남 청년 | 중년 sect: K_sect_g1m 0.33; clan: C05_s3 0.28; mart: C07_n5 0.36; escort: B31 1.00; gov: C20_n1 0.27 |
| B32 | 23 | f | mart | scowl | 무관·여 | 중년 black: G10 0.28; mart: C08f_n1 0.95 |
| B32_2 | 18 | f | mart | roundface smile thin | 무관·여 변형2 | 중년  |
| B32_3 | 22 | f | mart | narroweyes thin | 무관·여 변형3 | 중년 sect: K_sect_dgf 0.25 |
| B32_n1 | 26 | f | mart | scar square | 여무사 | 중년 mart: Z_mart_4 0.95 |
| C01 | 17 | m | tao | topknot | 구파일방·제자 | 중년 civ: A23_n5 0.35; sect: K_sect_g1m 0.29; mart: C08_o1 0.28 |
| C01_n1 | 22 | m | tao | tall topknot | 젊은 도사 | 중년 shady: D12_n1 0.39; sect: K_sect_hdm_n3 0.26; clan: M14 0.34; mart: M01 0.31; gov: C20_o1 0.29 |
| C01_n2 | 28 | m | geo | beard roundface | 퇴마 술사, 부적과 방울 | 중년 civ: A20 0.32; sect: K_sect_g1m_2 0.36; mart: M04 0.26; escort: C29 0.41; gov: E06_s3 0.33 |
| C01f | 17 | f | tao | topknot | 구파일방·제자·여 | 중년  |
| C02 | 55 | m | tao | beard thin | 구파일방·고수 |   |
| C02f | 38 | f | tao | longface thin | 구파일방·고수·여 | 노년 civ: A30 0.30; sect: K_sect_elf 0.38; clan: C05f_n1 0.28 |
| C03 | 60 | m | beggar | messy smile | 구파일방·수장 |   |
| C03_n1 | 11 | m | civ | dark eyepatch scowl tall thin | 거지 사내아이 | 청년 civ: A13 0.95 |
| C03_n2 | 10 | f | civ | thin | 거지 계집아이 | 청년 civ: G20 0.95; black: C13f_n6 0.42; shadow: C16f_n2 0.31; sect: K_sect_g2f_2 0.26; clan: C06_n1 0.30; mart: B32_2 0.26 |
| C03f | 60 | f | beggar | buckteeth fat messy muscle roundface smile | 구파일방·수장·여 |   |
| C04 | 18 | m | clan | narroweyes ponytail scowl | 세가·제자 | 중년 clan: M14 0.95 |
| C04_n1 | 20 | m | clan | longface topknot | 세가 방계 자제 남 청년 | 중년 civ: A23_n2 0.32; sect: K_sect_g1m 0.29; clan: C05_s3 0.95; mart: M01 0.30 |
| C04_n2 | 34 | m | clan | beard muscle scowl topknot | 세가 호위무사 남 청년 | 중년 civ: A23_n6 0.35; black: C14m_o3 0.37; sect: K_sect_g1m 0.27; clan: C05_o1 0.95; mart: M04 0.48; escort: C29_n5 0.39; gov: C20_n1 0.33 |
| C04_n3 | 22 | f | clan | bun mole tall thin | 세가 여식 무사 청년 | 중년 shadow: M11 0.41; clan: C06 0.95 |
| C04_n4 | 46 | m | clan | beard fat muscle scar scowl tall topknot | 세가 중년 무사 남 | 노년 black: C15_n1 0.40; sect: K_sect_hdm 0.45; clan: C05 0.95; mart: C09 0.31; escort: C29_n1 0.26; gov: B24_s4 0.38 |
| C04_n5 | 17 | m | clan | topknot | 세가 도련님 소년 | 중년 clan: C05_s3 0.95 |
| C04_n6 | 16 | f | clan | longhair pale smile thin | 세가 아가씨 소녀 | 중년 civ: Z_civ_40 0.30; clan: C04f_n2 0.95; mart: C08f_n1 0.30 |
| C04_n7 | 23 | m | clan | tall topknot | 세가 공자 | 중년 civ: A23_n3 0.31; sect: K_sect_g1m 0.29; clan: M14 0.95; mart: C08_o1 0.35 |
| C04f | 18 | f | clan | narroweyes ponytail scowl smile thin | 세가·제자·여 | 중년 clan: M24 0.95; mart: C08f_n1 0.27; gov: C20f 0.25 |
| C04f_n1 | 28 | f | clan | bun tall thin | 세가의 안주인 | 중년 shadow: M15 0.51; sect: K_sect_hdf_n1 0.42; clan: C04f_n2 0.95; mart: C08f_n1 0.27 |
| C04f_n2 | 46 | f | clan | bun fat smile | 세가의 부인 | 노년 civ: A30_n1 0.51; clan: C05f_n1 0.95; gov: C21f 0.37 |
| C04f_n3 | 25 | f | clan | braid bun thin | 세가의 여무인 | 중년 shadow: M15 0.32; clan: C04f_n2 0.95 |
| C05 | 60 | m | clan | thin | 세가·고수 |   |
| C05_n1 | 67 | m | clan | beard muscle square tall topknot | 세가의 원로 |   |
| C05_n2 | 72 | m | clan | beard longface mustache scowl thin | 세가의 원로 |   |
| C05_n3 | 70 | m | clan | beard muscle tall topknot | 세가의 가주 |   |
| C05_o1 | 42 | m | clan | beard square topknot | 세가 무사대주 | 노년 clan: C05_n2 0.95; mart: D07_s4 0.27 |
| C05_s2 | 30 | m | clan | mustache thin topknot | 세가 총관 남 청년 | 중년 civ: A23_n3 0.51; black: C13_n18 0.27; shady: D12 0.45; sect: K_sect_g1m 0.46; clan: C05_s3 1.00; mart: C07_n5 0.32; gov: E06_n1 0.26 |
| C05_s3 | 46 | m | clan | beard muscle square topknot | 세가 총관 남 중년 | 노년 sect: K_sect_elm 0.39; clan: C05 1.00; mart: C09 0.38; escort: C29_n7 0.33; gov: B24_n2 0.26 |
| C05f | 60 | f | clan | bun thin | 세가·고수·여 |   |
| C05f_n1 | 66 | f | clan | bun thin | 세가의 노부인 |   |
| C06 | 50 | f | clan | tall | 세가·수장 | 노년 civ: E08 0.30; clan: C05f 0.95 |
| C06_n1 | 32 | f | clan | bun tall thin | 세가 여가주 | 중년 shadow: M15 0.40; sect: K_sect_hdf_n3 0.34; clan: M24 0.95; mart: C08f_n1 0.29 |
| C06m | 50 | m | clan | beard tall | 세가·수장·남 | 노년 black: C15_n2 0.26; shady: D12_n5 0.26; shadow: C17m_n4 0.28; sect: K_sect_hdm 0.34; clan: C05 0.95; mart: M13 0.35; escort: C29_n7 0.44; gov: B24_n2 0.45 |
| C06m_n1 | 56 | m | clan | beard fat muscle scowl square thickbrow | 세가 가주 |   |
| C07 | 25 | m | mart | beard | 연합·제자 | 중년 sect: K_sect_hdm_n1 0.35; clan: M14 0.30; mart: M01 0.95; escort: C29_n5 0.34; gov: A21 0.40 |
| C07_n1 | 22 | m | mart | dark muscle topknot | 무가·무관 제자 남 청년 | 중년 civ: A23_n2 0.28; sect: K_sect_g1m 0.38; clan: C05_s3 0.34; mart: C07_n3 0.95 |
| C07_n2 | 30 | m | mart | beard longhair scar thin | 낭인 무사 남 청년 | 중년 civ: A23_n5 0.25; black: C14m_o1 0.34; sect: K_sect_hdm_n1 0.30; mart: Z_mart_3 0.95; escort: C29_n5 0.27 |
| C07_n3 | 43 | m | mart | bald beard fat muscle square | 중년 무인 남 | 노년 mart: D07_n1 0.95; gov: C29_n3 0.34 |
| C07_n4 | 24 | f | mart | bun muscle scar thickbrow | 여무인 청년 | 중년 sect: K_sect_dgf 0.28; mart: M22 0.95 |
| C07_n5 | 48 | m | mart | dark muscle mustache scowl tall thin topknot | 무가 사범 남 중년 | 노년 civ: A26_n2 0.38; black: C13_n13 0.32; shady: D12_n2 0.34; shadow: C17m_n3 0.28; sect: K_sect_elm_2 0.47; clan: C05_n1 0.34; mart: D02_n1 0.95; escort: C29_n7 0.32; gov: B24_n2 0.31 |
| C07_n6 | 21 | f | mart | longhair ponytail tall thin | 여무인 청년 | 중년 mart: C08f_n1 0.95 |
| C07_n7 | 27 | m | mart | longhair muscle smile stubble tall | 낭인 미남 | 중년 clan: C05_s3 0.26; mart: D03_n1 0.95; escort: B31_n1 0.26 |
| C07_n8 | 24 | m | mart | messy muscle tall | 젊은 무사 | 중년 mart: M16 0.95 |
| C07f | 25 | f | mart | braid | 연합·제자·여 | 중년 shadow: C16f_n3 0.28; mart: M22 0.95 |
| C08 | 40 | m | mart | eyepatch fat scar | 연합·고수 | 노년  |
| C08_n1 | 25 | m | mart |  | 무림맹 순찰무사 | 중년 mart: Z_mart_3 0.95 |
| C08_o1 | 42 | m | mart | beard muscle pale tall topknot | 무림맹 대주 | 노년 sect: K_sect_dgm_4 0.49; clan: C05_n1 0.41; escort: C29_n7 0.38 |
| C08f | 30 | f | mart | eyepatch fat muscle scar | 연합·고수·여 | 중년 civ: G03 0.26; black: M05 0.31; sect: K_sect_dgf_n1 0.38; clan: C04f_n2 0.31 |
| C08f_n1 | 36 | f | mart | ponytail tall thin | 문파 여사부 | 노년 civ: E08 0.41; mart: D04_n1 0.95 |
| C09 | 58 | m | mart | beard muscle | 연합·수장 |   |
| C09f | 58 | f | mart | bun muscle square | 연합·수장·여 |   |
| C10 | 22 | m | demon | bald thin | 사교·제자 | 중년 black: C14m_n2 0.27; shady: B29_n1 0.25; sect: K_sect_hdm_n1 0.28; gov: E06_n2 0.36 |
| C10_n1 | 22 | m | demon | thin | 마교 교도 | 중년 black: C14m_n2 0.33; shady: D12 0.30; sect: K_sect_hdm_n1 0.26; gov: E06_n1 0.31 |
| C10_n10 | 25 | m | demon | eyepatch longhair messy scar scowl smile thin | 마교 교도, 광신도 (Gemini) | 중년 black: C14m_o1 0.29; shady: E05_n2 0.31; sect: K_sect_hdm_n3 0.30; mart: C08 0.33; gov: E06_n2 0.38 |
| C10_n11 | 63 | m | demon | bald beard scar scowl smile tall thin | 늙은 마교 교도, 마른 대머리 (Gemini) |   |
| C10_n12 | 60 | m | demon | bald fat ponytail scar scowl smile | 늙은 마교 교도, 뚱뚱 (Gemini) |   |
| C10_n13 | 67 | m | demon | narroweyes scar scowl smile thin | 늙은 마교 교도, 작은 노인 (Gemini) |   |
| C10_n14 | 58 | m | demon | muscle scar scowl smile square | 늙은 마교 교도, 근육 흉터 (Gemini) |   |
| C10_n15 | 72 | m | demon | beard scar scowl smile thin | 늙은 마교 교도, 긴 백발 (Gemini) |   |
| C10_n16 | 56 | m | demon | eyepatch scar scowl smile stubble | 늙은 마교 교도, 외눈 안대 (Gemini) |   |
| C10_n17 | 8 | m | demon | bald scowl thin | 마교 아이, 교도 자식 (Gemini) | 소년·소녀 shadow: C16_n2 0.29 |
| C10_n18 | 11 | m | demon | fat scowl topknot | 마교 소년, 통통 (Gemini) | 청년 civ: A15_3 0.38; sect: K_sect_g3m_2 0.42; mart: D01_n1 0.41 |
| C10_n19 | 14 | m | demon | scowl tall thin | 마교 소년 수련생 (Gemini) | 청년 civ: A13 0.47; sect: K_sect_dgm_2 0.33; escort: C28_3 0.31 |
| C10_n2 | 19 | m | demon | scar scowl smile thin | 마교 교도 수련생, 마른 몸 (Gemini) | 중년 civ: A23_n2 0.30; black: C14m_n2 0.33; sect: K_sect_g1m 0.27 |
| C10_n20 | 13 | m | demon | messy | 마교 소년, 작은 (Gemini) | 청년 black: Z_dongying_1 0.28 |
| C10_n3 | 27 | m | demon | longface scowl tall thin | 마교 추살대, 키 큰 냉혈 | 중년 black: C14m_n2 0.41; gov: E06_n1 0.38 |
| C10_n4 | 33 | m | demon | bald fat roundface | 마교 교도, 뚱뚱한 장사 | 중년 black: C13_n3 0.42; shady: B29_n1 0.47; shadow: C17m_o1 0.41 |
| C10_n5 | 43 | m | demon | mustache scar scowl smile thin topknot | 마교 집사 | 노년 civ: A26_n3 0.25; black: C13_n13 0.27; shady: D12_n2 0.25; shadow: C17m_n3 0.29; sect: K_sect_dgm_5 0.32; clan: C05_n2 0.28; escort: HW_m2 0.33 |
| C10_n6 | 47 | m | demon | muscle scar scowl smile square | 마교 사자 | 노년 black: C15_n1 0.27; clan: C06m_n1 0.29; mart: C09 0.27; gov: B24_s4 0.40 |
| C10_n7 | 11 | m | demon | braid thin | 마교 소년, 교도 자식 | 청년 civ: A13 0.30; black: Z_black_6 0.29; shadow: C17m 0.44; mart: D05 0.25 |
| C10_n8 | 14 | m | demon | bald fat roundface smile | 마교 소년 수련생, 통통 | 청년 black: C13_n11 0.45 |
| C10_n9 | 7 | m | demon | messy smile | 마교 어린 남자아이 | 소년·소녀 civ: Z_civ_13 0.35; shady: E04_n5 0.49; sect: K_sect_km_n3 0.29 |
| C10_o1 | 38 | m | demon | beard fat muscle | 마교 호법, 거구 | 노년 civ: A27_n2 0.47; black: C15_n1 0.42; clan: C06m_n1 0.52; gov: B24_s4 0.30 |
| C10_o2 | 51 | m | demon | beard muscle scar scowl smile | 마교 당주급 간부, 외팔 | 노년 black: C15_n1 0.48; clan: C06m_n1 0.39; mart: C09 0.34; gov: B24_s4 0.42 |
| C10_o3 | 45 | m | demon | pale scowl tall | 마교 고위 간부, 흰 머리 한 가닥 | 노년 black: C15_n2 0.28 |
| C10f | 22 | f | demon | bald thin | 사교·제자·여 | 중년  |
| C10f_n1 | 21 | f | demon |  | 마교 여교도 | 중년  |
| C10f_n10 | 58 | f | demon | fat muscle scar scowl smile | 늙은 마교 여교도, 건장 (Gemini) |   |
| C10f_n11 | 69 | f | demon | scar scowl smile | 늙은 마교 노파 (Gemini) |   |
| C10f_n12 | 7 | f | demon | braid roundface | 마교 여자아이 (Gemini) | 소년·소녀 civ: A11 0.40; sect: K_sect_kf 0.41 |
| C10f_n13 | 10 | f | demon | narroweyes scowl thin | 마교 소녀, 마른 (Gemini) | 청년 civ: A17_2 0.40; black: C13f_n6 0.38; clan: C04f 0.30; mart: B32_3 0.32 |
| C10f_n14 | 15 | f | demon | eyepatch pale ponytail scowl smile | 마교 소녀 수련생 (Gemini) | 청년 clan: C04f 0.30 |
| C10f_n15 | 12 | f | demon | braid | 마교 소녀, 땋은 머리 (Gemini) | 청년 civ: A11_n2 0.45; black: C13f_n2 0.28; shady: B30 0.30; sect: K_sect_g3f 0.42; mart: C07f 0.41; escort: C28_n6 0.38 |
| C10f_n2 | 20 | f | demon | scar scowl smile | 마교 여교도 (Gemini) | 중년 black: C14_o1 0.26 |
| C10f_n3 | 31 | f | demon | braid scar tall thin | 마교 여추살대 | 중년 black: C14_o1 0.30; mart: M22 0.27 |
| C10f_n4 | 44 | f | demon | bun fat roundface scar scowl smile thin | 마교 여집사, 통통 | 노년 shady: D12_n4 0.46 |
| C10f_n5 | 12 | f | demon | braid longhair scowl thin | 마교 소녀 | 청년 civ: A16_2 0.37; black: C13f_n6 0.31; shadow: C17 0.60; sect: K_sect_g3f 0.30; clan: C04f 0.27; mart: D06 0.29; escort: C28_n6 0.28 |
| C10f_n6 | 8 | f | demon |  | 마교 어린 여자아이 | 소년·소녀 civ: A12_2 0.38; sect: K_sect_kf_n1 0.51 |
| C10f_n7 | 15 | f | demon | ponytail scowl tall | 마교 소녀 수련생, 키 큰 | 청년 civ: A18 0.34; sect: K_sect_g2f_n1 0.43 |
| C10f_n8 | 28 | f | demon | fat muscle scar scowl smile | 마교 여전사, 단발 근육 | 중년 black: C14_o1 0.55 |
| C10f_n9 | 62 | f | demon | bun scar scowl smile thin | 늙은 마교 여교도 (Gemini) |   |
| C10f_o1 | 36 | f | demon | pale scar scowl smile | 마교 여호법 | 노년  |
| C10f_o2 | 46 | f | demon | scar scowl smile tall thin | 마교 여간부 | 노년 civ: A28_n2 0.36; shady: D12_n4 0.32 |
| C11 | 34 | f | demon | pale scowl smile tall | 사교·고수 | 중년  |
| C11_o1 | 38 | f | demon | scowl tall thin | 마교 여호법 | 노년 black: C13f_n1 0.39 |
| C11_o2 | 38 | f | demon |  | 마교 여호법 | 노년  |
| C11f_n1 | 62 | f | demon | bun scowl tall thin | 마교 여장로 |   |
| C11f_n2 | 55 | f | demon | braid fat muscle scowl square | 마교 여장로, 건장 |   |
| C11m | 45 | m | demon | longface mustache pale scowl smile tall thin | 사교·고수·남 | 노년  |
| C11m_n1 | 66 | m | demon | bald beard fat muscle scar | 마교 장로 |   |
| C11m_n2 | 45 | m | demon | pale tall thin | 마교 장로 | 노년 civ: A26_n2 0.30; black: C15_n2 0.33; shady: D12_n2 0.38; shadow: C17m_n3 0.33; sect: K_sect_elm_n1 0.30; clan: C05 0.33; mart: M28 0.32; escort: C29_n4 0.25 |
| C11m_n3 | 63 | m | demon | bald fat muscle topknot | 마교 형당 당주 |   |
| C11m_n4 | 58 | m | demon | thin | 마교 장로, 마른 고행자 |   |
| C11m_o1 | 44 | m | demon | bald fat muscle scar square topknot | 마교 호법 | 노년 black: C15_n1 0.36; sect: K_sect_hdm 0.30; clan: C06m_n1 0.33; gov: B24_s4 0.42 |
| C11m_o2 | 36 | m | demon | beard muscle narroweyes | 마교 외전 사자 | 노년 mart: C09 0.34 |
| C11m_s4 | 64 | m | demon | beard pale scowl smile tall thin | 마교 늙은 마두 남 노년 |   |
| C12 | 35 | m | demon | pale | 사교·수장 | 노년  |
| C12f | 35 | f | demon | pale | 사교·수장·여 | 노년  |
| C13 | 28 | m | black | buckteeth messy muscle | 흑도·제자 | 중년 black: M02 0.47; gov: N11 0.26 |
| C13_2 | 28 | m | black | mole narroweyes topknot | 흑도·제자 변형2 | 중년 black: C14m_o1 0.95 |
| C13_3 | 28 | m | black | fat longface longhair thin topknot | 흑도·제자 변형3 | 중년 civ: A23_n5 0.49; black: C13_n17 0.95; sect: K_sect_g1m 0.31 |
| C13_n1 | 21 | m | black | bald scowl thin | 흑도 방파 졸개 남 청년 | 중년 black: C14m_n2 0.27; sect: K_sect_g1m 0.29 |
| C13_n10 | 23 | m | black | longface pale thin | 흑도 졸개 | 중년 civ: A27_n1 0.29; black: C14m_n2 0.95; sect: K_sect_hdm_n1 0.28; mart: M01 0.30; gov: E06_n1 0.28 |
| C13_n11 | 26 | m | black | bald fat | 왈패 | 중년 black: C13_n3 0.95; shady: B29_n1 0.57; shadow: C17m_o1 0.33 |
| C13_n12 | 34 | m | black | dark fat mustache thin | 수적, 뚱뚱 | 중년 black: C13_n5 0.41; shady: E05 0.30; sect: K_sect_dgm 0.31; gov: B24_n3 0.42 |
| C13_n13 | 58 | m | black | stubble thin topknot | 녹림 고참, 늙은 산적 |   |
| C13_n17 | 43 | m | black | beard muscle scar smile | 칼 멘 산적 | 노년 black: C13_n13 0.95; sect: K_sect_hdm 0.25; clan: C06m_n1 0.28; mart: C09 0.42; gov: B24_s4 0.30 |
| C13_n18 | 50 | m | black | eyepatch thin | 외눈 칼잡이 | 노년 civ: A26_n2 0.26; clan: C05 0.34; mart: M28 0.30; escort: C29_n4 0.28 |
| C13_n19 | 21 | m | black | messy thickbrow | 붉은 머리띠의 젊은 산적 | 중년 black: C14m 0.95 |
| C13_n2 | 29 | m | black | longhair mustache narroweyes scar scowl thin | 흑도 칼잡이 남 청년 | 중년 black: C14m_o1 0.95; sect: K_sect_g1m 0.25 |
| C13_n20 | 29 | m | black | fat muscle scowl | 몽둥이 든 거구 산적 | 중년 black: C14m_n1 0.95; shadow: C17m_o1 0.40; sect: K_sect_dgm_n1 0.51; gov: N11 0.29 |
| C13_n3 | 44 | m | black | bald beard fat muscle scowl smile | 흑도 행동대장 남 중년 | 노년 civ: A26_n1 0.35; black: C14m_o2 0.95; sect: K_sect_hdm_n2 0.46; clan: C06m_n1 0.46; gov: C29_n3 0.45 |
| C13_n4 | 25 | f | black | eyepatch longface messy ponytail scar thin | 흑도 여 조직원 청년 | 중년 black: Z_black_2 0.95 |
| C13_n5 | 54 | m | black | fat muscle mustache smile thin | 흑도 중간 간부 남 중년 | 노년 civ: A26_n1 0.41; black: C15_s4 0.41; sect: K_sect_hdm 0.38; clan: C06m_n1 0.33; gov: B24_s4 0.46 |
| C13_n6 | 23 | f | black | longhair narroweyes | 흑도 여인 | 중년 civ: Z_civ_40 0.26 |
| C13_n8 | 50 | m | black | eyepatch longface mustache tall thin | 늙은 산적 | 노년 shady: D12_n2 0.37; clan: C05_n2 0.30; mart: M28 0.29; escort: C29_n4 0.43 |
| C13_n9 | 50 | m | black | bald fat roundface scowl short | 늙은 흑도 두목 | 노년 civ: E07 0.34; sect: K_sect_hdm_n2 0.31 |
| C13_s4 | 63 | m | black | beard buckteeth narroweyes scar thin | 늙은 흑도 졸개 남 노년 |   |
| C13_tmp1 | 76 | m | black | smile | 흑도·노년·남 (임시) |   |
| C13f | 28 | f | black | buckteeth fat messy muscle | 흑도·제자·여 | 중년 civ: A24 0.27; black: C13f_n3 0.95 |
| C13f_n1 | 58 | f | black | braid scowl smile tall thin | 산채의 늙은 여두목 |   |
| C13f_n2 | 26 | f | black | braid muscle smile tall | 녹림 여도적, 장신 근육 | 중년 black: C14_o1 0.95; sect: K_sect_g1f_n4 0.62 |
| C13f_n3 | 41 | f | black | bun fat messy muscle narroweyes roundface scar | 흑도 여무리, 통통 | 노년 black: C13f_s4 0.95; shady: D12_n4 0.26 |
| C13f_n4 | 22 | f | black | dark messy | 젊은 여수적 | 중년 black: C14_o1 0.95 |
| C13f_n6 | 22 | f | black | smile thin | 독을 쓰는 흑도 여인 | 중년 black: G10 0.95 |
| C13f_s4 | 62 | f | black | buckteeth dark scar scowl short square | 늙은 산적·흑도 여 노년 |   |
| C13f_tmp1 | 72 | f | black | scowl | 흑도·노년·여 (임시) |   |
| C14 | 28 | f | black | dark messy muscle scar thin | 흑도·고수 | 중년 civ: A22 0.36; black: C14_o1 0.95; mart: M22 0.42; escort: C29f 0.31 |
| C14_3 | 25 | f | black | bun roundface scowl thin | 흑도·고수 변형3 | 중년 black: C13f_n3 0.95; shadow: M15 0.46; sect: K_sect_zaf1 0.30; clan: C04f_n2 0.26; mart: M22 0.28 |
| C14_o1 | 36 | f | black | braid fat muscle scar tall | 녹림 여두목 | 노년 black: C13f_n1 0.95 |
| C14m | 38 | m | black | dark messy muscle scar stubble thin | 흑도·고수·남 | 노년 black: C13_n13 0.95 |
| C14m_n1 | 45 | m | black | bald beard fat muscle | 산적 두목 | 노년 civ: A27_n2 0.28; black: C15_s4 0.95; sect: K_sect_hdm 0.26; clan: C06m_n1 0.38; gov: C29_n3 0.36 |
| C14m_n2 | 45 | m | black | scowl smile tall thin | 흑도 무사, 마른 사내 | 노년 civ: A26_n2 0.31; black: C15_n2 0.26; shady: D12_n5 0.38; shadow: C17m_n4 0.27; sect: K_sect_elm_5 0.29; clan: C05 0.36; mart: M28 0.32; escort: C29_n4 0.34 |
| C14m_o1 | 40 | m | black | messy mustache scar thin | 녹림 부채주 | 노년 civ: A19 0.29; black: C13_s4 0.30; mart: M28 0.30 |
| C14m_o2 | 62 | m | black | bald beard dark | 수로채 두목 |   |
| C14m_o3 | 40 | m | black | beard muscle smile topknot | 녹림 부채주 | 노년 civ: A25_n3 0.25; black: C15_n1 0.26; sect: K_sect_tsm 0.30; clan: C05_n3 0.35; mart: C09 0.47 |
| C14m_o4 | 60 | m | black | bald braid mustache thin | 늙은 부두목 |   |
| C14m_o5 | 57 | m | black | beard dark scar short stubble | 수로채 부두목 |   |
| C15 | 45 | m | black | beard muscle thickbrow | 흑도·수장 | 노년 black: C15_s4 1.00 |
| C15_n1 | 62 | m | black | beard fat muscle scar | 늙은 채주 |   |
| C15_n2 | 66 | m | black | tall thin | 늙은 산채 주인 |   |
| C15_s4 | 63 | m | black | bald beard fat muscle scar thickbrow thin | 녹림 채주 남 노년 |   |
| C15f | 45 | f | black | fat muscle thickbrow | 흑도·수장·여 | 노년  |
| C16 | 20 | m | shadow | scar thin | 암중·제자 | 중년  |
| C16_n1 | 14 | f | shadow | pale scowl thin | 어린 살수 소녀 | 청년 civ: A16_2 0.26; black: C13f_n6 0.29; shadow: N13 0.32; sect: K_sect_g3f_3 0.37; clan: C04f 0.31; mart: B32_3 0.32 |
| C16_n2 | 14 | m | shadow | bald scar thin | 어린 살수 | 청년 black: C13_n1 0.43 |
| C16_n3 | 14 | m | shadow | braid scar thin | 어린 살수 | 청년 civ: A07_3 0.34; black: Z_black_6 0.30; mart: D01 0.29; escort: C28_3 0.30 |
| C16_n4 | 17 | m | shadow | pale | 살수 소년 | 중년 mart: C08_o1 0.27 |
| C16_n5 | 8 | f | shadow | pale | 말 없는 살수 여자아이 | 소년·소녀 civ: A12 0.34; shadow: C16_n1 0.25 |
| C16_o1 | 28 | m | shadow | longface ponytail scowl thin | 습격대장 | 중년 gov: E06_n1 0.33 |
| C16_s1 | 14 | m | shadow | pale scar scowl thin | 어린 살수 소년 | 청년 black: C13_n10 0.26; shadow: C16 1.00; sect: K_sect_g3m_5 0.38; mart: D05 0.34; escort: C28_3 0.51 |
| C16f | 20 | f | shadow | scar thin | 암중·제자·여 | 중년 civ: A22 0.43; sect: K_sect_hdf_n3 0.27; mart: M22 0.49 |
| C16f_n1 | 30 | f | shadow | bun scar thin | 여살수 | 중년 shadow: M15 0.30; sect: K_sect_dgf 0.33; mart: M22 0.31 |
| C16f_n2 | 24 | f | shadow | longhair thin | 여살수 | 중년 civ: Z_civ_40 0.34 |
| C16f_n3 | 38 | f | shadow | bun smile | 정보 조직 여인 | 노년 civ: Z_civ_1 0.37 |
| C16f_n4 | 22 | f | shadow | scowl | 쌍비수를 쓰는 여자 살수 | 중년  |
| C16f_tmp1 | 46 | f | shadow | scowl | 살수·중년·여 (임시) | 노년 civ: Z_civ_1 0.30 |
| C16f_tmp2 | 72 | f | shadow |  | 살수·노년·여 (임시) |   |
| C16m_n1 | 9 | m | shadow | scowl tall thin | 망토 두른 살수 남자아이 | 소년·소녀 civ: A08_n1 0.40 |
| C17 | 30 | f | shadow | braid longhair scowl thin | 암중·고수 | 중년  |
| C17_o1 | 34 | f | shadow | narroweyes scar tall thin | 여살수 조장 | 중년  |
| C17_o2 | 35 | f | shadow | bun tall | 암중 당주 | 노년  |
| C17m | 30 | m | shadow | braid longhair scowl thin | 암중·고수·남 | 중년 civ: A23_n5 0.34; black: C14m_n2 0.28 |
| C17m_n1 | 62 | m | shadow | bald thin | 늙은 살수 |   |
| C17m_n2 | 45 | m | shadow | scar tall | 살수 | 노년 shadow: C17m_n4 0.34; mart: D02_n1 0.28 |
| C17m_n3 | 64 | m | shadow | short thin topknot | 복면 노인 |   |
| C17m_n4 | 58 | m | shadow | tall | 복면 노고수 |   |
| C17m_o1 | 42 | m | shadow | bald fat muscle scowl | 살수 단주 | 노년 civ: A25_n3 0.27; black: C15_s4 0.36; sect: K_sect_hdm_n2 0.34; clan: C06m_n1 0.34; escort: C29_n6 0.25; gov: B24_s4 0.28 |
| C17m_tmp1 | 76 | m | shadow | scowl | 살수·노년·남 (임시) |   |
| C18 | 48 | m | merchant | smile | 암중·수장 · 주판 든 장사꾼 | 노년 civ: A26_n2 0.34; sect: K_sect_g1m_n2 0.28; mart: D05_n1 0.26 |
| C18f | 55 | f | merchant | bun smile | 암중·수장·여 · 주판과 장부 든 여상인 |   |
| C19 | 30 | m | gov | mustache square | 관부·제자 | 중년 civ: A23_n3 0.30; gov: C20_o1 0.95 |
| C19f | 38 | f | gov | square thickbrow | 관부·제자·여 | 노년  |
| C19f_n1 | 60 | f | gov | scowl | 늙은 여관원 |   |
| C20 | 28 | m | gov | scowl smile thin | 관부·고수 | 중년 black: C14m_n2 0.44; shady: D12 0.39; mart: C07_n5 0.27; gov: C20_n1 0.95 |
| C20_n1 | 44 | m | gov | beard scowl tall | 비단 관복을 입은 무관 | 노년 escort: C29_n7 0.38 |
| C20_o1 | 44 | m | gov | mustache scowl tall | 금의위 천호 | 노년 gov: B24_n2 0.95 |
| C20f | 35 | f | gov | narroweyes scowl smile thin | 관부·고수·여 | 노년 gov: C19f_n1 0.28 |
| C20f_o1 | 34 | f | gov | bun scowl | 동창 여무관 | 중년 shadow: C16f_n3 0.32; sect: K_sect_hdf_n1 0.40; gov: C20f 0.95 |
| C21 | 48 | m | gov | beard fat | 관부·수장 | 노년 civ: A27_n2 0.71; black: C15_n1 0.36; clan: C06m_n1 0.40 |
| C21_s2 | 30 | m | gov | longface mustache pale thin | 지현 남 청년 | 중년 civ: A27_n1 0.38; black: C13_n8 0.27; shady: D12 0.27; sect: K_sect_zam1 0.30; gov: C21 1.00 |
| C21f | 55 | f | gov | bun fat | 관부·수장·여 |   |
| C22 | 18 | f | monk | bald roundface | 도불·제자 | 중년  |
| C22_n1 | 24 | f | monk | bald tall | 비구니 사저 | 중년  |
| C22_n2 | 66 | f | monk | bald smile | 늙은 비구니 |   |
| C22_n4 | 14 | f | monk | bald narroweyes thin | 어린 비구니 | 청년  |
| C22m | 18 | m | monk | bald roundface | 도불·제자·남 | 중년  |
| C22m_2 | 26 | m | monk | bald dark stubble thin | 탁발승 남 청년 | 중년 shady: B29_n1 0.27; mart: C07_n5 0.26; gov: E06_n2 0.42 |
| C22m_3 | 22 | m | monk | bald muscle | 무승 수련승 남 청년 | 중년 shady: B29_n1 0.38; gov: E06_n2 0.27 |
| C22m_n1 | 22 | m | monk | bald smile tall | 젊은 승려 | 중년  |
| C23 | 40 | m | monk | bald muscle scowl thickbrow | 도불·고수 | 노년 civ: E07 0.32; mart: D03_n2 0.28 |
| C23_2 | 40 | m | monk | bald fat smile thickbrow | 도불·고수 변형2 | 노년 civ: A26_n4 0.33; black: C14m_o4 0.36; shadow: C17m_n1 0.33; sect: K_sect_hdm_n2 0.38 |
| C23_3 | 36 | m | monk | bald muscle narroweyes scar smile thin | 도불·고수 변형3 | 노년 sect: K_sect_dgm_4 0.32 |
| C23_n1 | 64 | m | monk | bald beard fat muscle scowl | 늙은 무승 |   |
| C23f | 40 | f | monk | bald muscle scowl thickbrow | 도불·고수·여 | 노년  |
| C24 | 65 | f | tao | smile thin | 도불·수장 |   |
| C24m | 65 | m | tao | beard smile thin | 도불·수장·남 |   |
| C25 | 20 | m | foreign | braid | 새외·제자 | 중년  |
| C25_n1 | 24 | m | foreign | bald braid thin | 초원의 젊은 사냥꾼 | 중년 sect: K_sect_hdm_n1 0.27; gov: E06_n2 0.31 |
| C25f | 20 | f | foreign | braid muscle | 새외·제자·여 | 중년 black: M05 0.26; sect: K_sect_g1f_n4 0.29; escort: C29f 0.34 |
| C25f_n1 | 62 | f | foreign | braid dark tall thin | 새외 문파의 노파 |   |
| C25f_n2 | 28 | f | foreign | pale tall | 빙궁의 여고수 | 중년 clan: C06 0.32 |
| C26 | 28 | f | foreign | scowl | 새외·고수 | 중년  |
| C26m | 28 | m | foreign | beard scowl | 새외·고수·남 | 중년 sect: K_sect_zam2 0.28; clan: M14 0.33; escort: C29 0.32; gov: A21 0.38 |
| C26m_n1 | 70 | m | foreign | bald beard dark muscle scowl short | 서역의 늙은 고수 |   |
| C26m_n2 | 26 | m | foreign | beard scowl tall | 서역의 젊은 무사 | 중년 sect: K_sect_zam2 0.26; clan: M14 0.54; mart: D03_n1 0.28; escort: C29 0.33; gov: A21 0.47 |
| C26m_n3 | 66 | m | foreign | bald dark fat scowl short thin | 서역의 늙은 술사 |   |
| C26m_n4 | 46 | m | foreign | beard dark | 남만 문파의 사내 | 노년  |
| C26m_s4 | 64 | m | foreign | beard dark fat scowl tall thin | 새외 노고수 남 노년 |   |
| C27 | 50 | m | foreign | fat | 새외·수장 | 노년 civ: A27_n2 0.42; sect: K_sect_hdm_n2 0.25; clan: C06m_n1 0.30 |
| C27f | 50 | f | foreign | dark fat thin | 새외·수장·여 | 노년  |
| C28 | 14 | m | escort | thin | 생업·제자 | 청년 civ: A13_2 0.33 |
| C28_2 | 17 | m | escort | messy muscle smile thin | 생업·제자 변형2 | 중년 escort: C29_n5 0.95 |
| C28_3 | 17 | m | escort | messy scar scowl thin | 생업·제자 변형3 | 중년 black: C14m_o1 0.40; escort: B31_n1 0.95; gov: E06_n1 0.28 |
| C28_n1 | 14 | m | escort | bald smile | 표국 견습 | 청년 black: C13_n11 0.41 |
| C28_n2 | 22 | m | escort | longhair ponytail smile tall | 젊은 표사 | 중년 escort: C29_n5 0.95 |
| C28_n3 | 26 | m | escort | beard fat muscle roundface topknot | 표사 | 중년 civ: A20 0.33; black: C14m_n1 0.36; shady: D12_n1 0.30; shadow: C17m_o1 0.28; sect: K_sect_elm_3 0.51; clan: C04_n4 0.41; mart: M04 0.37; escort: B31_3 0.95; gov: C21 0.39 |
| C28_n4 | 13 | m | escort | messy ponytail tall thin | 표국 심부름꾼 소년 | 청년 black: Z_black_6 0.30; gov: Z_gov_19 0.29 |
| C28_n5 | 24 | f | escort | dark smile tall | 여표사 | 중년 escort: C29f 0.95 |
| C28_n6 | 22 | f | escort | braid smile | 여표사 | 중년 escort: C29f_n1 0.95 |
| C28_n7 | 27 | f | escort | tall | 여표사 | 중년 escort: C29f_n1 0.95 |
| C28_n8 | 26 | m | escort | dark fat muscle | 표사 | 중년 civ: A23_n6 0.26; sect: K_sect_hwm2 0.30; escort: C29_o1 0.95; gov: Z_gov_7 0.33 |
| C29 | 45 | m | escort | beard | 생업·고수 | 노년 civ: A27_n2 0.35; sect: K_sect_elm_6 0.33; clan: C06m_n1 0.25; mart: C09 0.40; escort: C29_s4 1.00; gov: B24_n2 0.27 |
| C29_n1 | 66 | m | escort | beard fat longface muscle tall topknot | 늙은 표두 |   |
| C29_n2 | 59 | m | escort | dark mustache roundface scar | 늙은 표두 |   |
| C29_n3 | 64 | m | gov | bald beard fat short smile | 늙은 표두 |   |
| C29_n4 | 62 | m | escort | beard longface mustache tall thin | 늙은 표두 |   |
| C29_n5 | 46 | m | escort | beard muscle roundface | 표국 사람 | 노년 mart: C09 0.29; escort: C29_n1 0.95 |
| C29_n6 | 66 | m | escort | bald mustache short | 늙은 표두 |   |
| C29_n7 | 60 | m | escort | beard tall topknot | 늙은 국주 |   |
| C29_o1 | 46 | m | escort | dark stubble thin | 표두 | 노년 escort: C29_n4 0.95 |
| C29_s4 | 63 | m | escort | beard dark eyepatch muscle scar square | 표두 남 노년 |   |
| C29f | 45 | f | escort | dark muscle | 생업·고수·여 | 노년 civ: A28_n1 0.48; mart: C09f 0.34; escort: C29f_tmp1 0.95 |
| C29f_n1 | 42 | f | escort | tall | 여표두 | 노년 escort: C29f_tmp1 0.95 |
| C29f_tmp1 | 66 | f | escort |  | 표국·노년·여 (임시) |   |
| C30 | 36 | f | merchant | smile thin | 생업·수장 · 큰 상단의 여주인 | 노년 civ: A30 0.39; shady: Z_shady_5 0.28 |
| C30m | 50 | m | merchant | mustache smile thin topknot | 생업·수장·남 · 큰 상단의 주인 | 노년 civ: A26 0.33; shady: D12_s4 0.33; shadow: C17m_n3 0.25; gov: B24_n2 0.42 |
| D01 | 32 | m | mart | dark longhair scar stubble thin | 낭인 검객·남 | 중년 black: C14m_o1 0.45; shady: E05_n2 0.32; shadow: C17m_n2 0.39; mart: M29 0.95; escort: B31_n1 0.28 |
| D01_n1 | 22 | m | mart | dark fat roundface topknot | 떠돌이 무인 | 중년 civ: A23_n6 0.39; sect: K_sect_hwm2 0.26; clan: C04_n4 0.30; mart: C07_n3 0.95; gov: E06_s3 0.27 |
| D02 | 26 | f | mart | longhair scar tall | 여협·여 | 중년 civ: Z_civ_40 0.26; mart: M22 0.95 |
| D02_n1 | 64 | m | mart | beard dark ponytail scar tall | 늙은 낭인 |   |
| D03 | 74 | m | mart | bald beard thin | 은거 고수·남 |   |
| D03_n1 | 40 | m | mart | dark ponytail scar tall thin | 떠돌이 늙은 무인 | 노년 civ: A26_n2 0.30; black: C14m_o5 0.25; shady: D12_n5 0.27; mart: D05_n1 0.95 |
| D03_n2 | 70 | m | mart | bald beard muscle mustache | 늙은 창술가 |   |
| D03_n3 | 60 | m | mart | beard scowl short square | 늙은 무술 사범 |   |
| D04 | 70 | f | mart | bun thin | 은거 고수·여 |   |
| D04_n1 | 64 | f | mart | braid tall thin | 늙은 여고수 |   |
| D04_n2 | 68 | f | mart | scar short | 늙은 여무인 |   |
| D05 | 19 | m | mart | ponytail scar smile thin | 후기지수·남 | 중년 mart: D03_n1 0.95 |
| D05_n1 | 70 | m | mart | beard bun smile | 은퇴한 고수 |   |
| D06 | 19 | f | mart | braid mole roundface | 후기지수·여 | 중년 mart: Z_mart_4 0.95 |
| D07 | 54 | m | mart | beard square topknot | 무관 관주·남 | 노년 sect: K_sect_elz2 0.29; clan: C05_n1 0.37; mart: D07_s4 1.00; escort: C29_n7 0.37 |
| D07_n1 | 60 | m | mart | bald beard muscle | 무관 관주 |   |
| D07_s4 | 66 | m | mart | beard square topknot | 무관 관주 남 노년 |   |
| D12 | 45 | m | shady | mustache smile thin topknot | 흑점 거간·남 | 노년 civ: A26_n2 0.32; black: C13_n13 0.28; shady: D12_s4 1.00; shadow: C17m_n3 0.37 |
| D12_n1 | 50 | m | shady | smile tall topknot | 도박장 주인 | 노년 sect: K_sect_gtm2 0.28 |
| D12_n2 | 57 | m | shady | fat mustache pale tall thin | 장물아비 |   |
| D12_n3 | 62 | m | shady | bun messy narroweyes pale | 늙은 전당포 주인 |   |
| D12_n4 | 64 | f | shady | fat scar smile thin | 늙은 장물아비 |   |
| D12_n5 | 60 | m | shady | narroweyes tall thin | 빚 장부를 든 전주 |   |
| D12_s4 | 64 | m | shady | smile thin | 늙은 장물아비·흑점 남 노년 |   |
| D14 | 38 | m | steward | beard longface | 집사·남 | 노년 mart: M13 0.32 |
| D14_n1 | 17 | f | steward | braid smile tall thin | 심부름꾼 계집아이 | 중년 sect: K_sect_g1f_n4 0.27 |
| D14_n2 | 22 | m | steward | thin topknot | 세가 집사 | 중년 civ: A23_n3 0.38; black: C14m_n2 0.30; shady: D12 0.35; sect: K_sect_hdm_n1 0.42; mart: C07_n5 0.31 |
| D14_n3 | 31 | m | steward | beard muscle | 사자 | 중년 black: C14m_o3 0.33; sect: K_sect_hwm2 0.28; clan: C05_s3 0.47; mart: M04 0.43; escort: C29_n5 0.48; gov: N12 0.29 |
| D14_n4 | 46 | m | steward | mustache tall thin topknot | 집사 | 노년 civ: A26_n2 0.37; black: C13_n13 0.38; shady: D12_n2 0.42; shadow: C17m_n3 0.36; sect: K_sect_elm_n1 0.34; clan: C05 0.35; mart: M28 0.31; escort: C29_n7 0.38; gov: B24_n2 0.38 |
| D14_n5 | 52 | m | steward | bun fat narroweyes short thin | 늙은 총관 | 노년 civ: A27_n2 0.30; sect: K_sect_hdm 0.25; gov: C29_n3 0.25 |
| D14_n6 | 41 | m | steward | beard muscle scar square | 호위 집사 | 노년 clan: C05_n1 0.25 |
| D14_n7 | 24 | m | steward | bun fat pale smile thin | 젊은 하인 | 중년 civ: A27_n1 0.32; sect: K_sect_dgm 0.28; gov: B24_n3 0.27 |
| D14_s1 | 12 | m | steward | bald fat short | 심부름꾼 꼬마 소년 | 청년 black: C13_n11 0.56 |
| D14_s2 | 26 | m | steward | thin topknot | 사자·하인·청지기 남 청년 | 중년 civ: A23_n5 0.40; black: C13_n18 0.31; shady: D12 0.41; sect: K_sect_hdm_n1 0.38; mart: D07 0.27 |
| E01 | 58 | m | village | longface thin topknot | 마을 촌장·이장 남 |   |
| E01_n1 | 52 | m | village | beard smile tall | 마을 촌장 | 노년 escort: C29_n7 0.27 |
| E01_n2 | 66 | m | village | bald beard fat short smile | 마을 촌장 |   |
| E01_n3 | 46 | m | village | beard | 마을 이장 | 노년 sect: K_sect_elm_6 0.32; mart: C09 0.26 |
| E01_n4 | 64 | m | village | beard tall thin topknot | 긴 수염의 촌장 |   |
| E01_n5 | 58 | m | village | beard muscle square topknot | 어깨 넓은 촌장 |   |
| E01_n6 | 74 | m | village | smile thin | 지팡이 짚은 마을 할아버지 |   |
| E01_s3 | 45 | m | village | beard muscle topknot | 마을 촌장·이장 남 중년 | 노년 clan: C05_n3 0.35; mart: C09 0.34 |
| E02 | 70 | m | porter | beard buckteeth dark thin | 늙은 나무꾼·짐꾼 남 |   |
| E02_n1 | 64 | m | porter | beard dark thin | 소작인 늙은이 |   |
| E02_n2 | 46 | m | porter | beard dark muscle square stubble tall | 늙은 짐꾼 | 노년 sect: K_sect_tsm 0.28; clan: C05_n1 0.35; mart: C09 0.31; escort: C29_s4 0.27 |
| E02_n3 | 66 | m | porter | beard dark muscle short | 늙은 나무꾼 |   |
| E02_s2 | 24 | m | porter | fat | 짐꾼·나무꾼·묘지기 남 청년 | 중년 black: C13_n5 0.28; shadow: C17m_o1 0.25; sect: K_sect_zam4 0.39; gov: C21 0.36 |
| E03 | 48 | f | village | bun fat mole smile thin | 동네 중매인 여 | 노년 civ: A30_n1 0.32; shady: D12_n4 0.36; gov: C21f 0.47 |
| E03_n1 | 40 | m | village | fat mustache roundface short smile thin | 마을 이장 | 노년 civ: A26_n1 0.95; black: C14m_o4 0.27; shady: D12_n2 0.44; shadow: C17m_n3 0.30; clan: C05 0.32; mart: M28 0.32; escort: C29_n4 0.28 |
| E03_n2 | 28 | f | village | braid smile tall thin | 마을 중매쟁이 | 중년 sect: K_sect_g1f_n4 0.34; mart: C08f_n1 0.30 |
| E03_n3 | 42 | f | village | fat smile | 웃음 많은 중매쟁이 | 노년 civ: A30_n1 0.45; gov: C21f 0.35 |
| E04 | 22 | m | shady | smile topknot | 동네 골목대장 남 청년 | 중년 civ: A20 0.40; black: C14m_o3 0.33; shady: D12_n1 0.37; sect: K_sect_zam2 0.30; mart: M04 0.31; escort: B31_2 0.30 |
| E04_n1 | 13 | f | shady | messy ponytail smile thin | 골목 계집아이·소매치기 소녀 | 청년 civ: Z_gov_16 0.28; black: C13_n4 0.28 |
| E04_n3 | 14 | m | shady | eyepatch smile | 소매치기 아이 | 청년  |
| E04_n4 | 13 | m | shady | messy smile thin | 소매치기 아이 | 청년 black: Z_black_6 0.34; gov: Z_gov_19 0.26 |
| E04_n5 | 11 | m | shady | messy smile tall | 장난꾸러기 저잣거리 소년 | 청년 gov: Z_gov_6 0.32 |
| E04_n6 | 14 | m | shady | longface narroweyes thin topknot | 심드렁한 장터 소년 | 청년 civ: A13_3 0.28; black: C13_3 0.34; sect: K_sect_g3m_6 0.35; clan: C04_n1 0.29 |
| E04_s1 | 13 | m | shady | longface messy smile thin | 골목대장·소매치기 소년 | 청년 civ: A13_2 0.33; black: Z_black_13 0.36; shady: E04 1.00; shadow: C16_o1 0.27; gov: Z_gov_19 0.34 |
| E05 | 48 | m | shady | mustache thin | 하오문 장로 남 | 노년 civ: A26_n2 0.32; black: C15_n2 0.33; shady: D12_s4 0.36; shadow: Z_shadow_2 0.28; mart: M28 0.28 |
| E05_n1 | 53 | m | shady | bald short smile | 하오문 장로 | 노년 civ: A25_n3 0.39; black: C15_s4 0.32; sect: K_sect_hdm_n2 0.45; escort: C29_n6 0.46; gov: C29_n3 0.36 |
| E05_n2 | 36 | m | shady | longhair mustache smile thin | 하오문 정보상 | 노년 black: C15_n2 0.29; shady: D12_s4 0.39 |
| E05_n3 | 30 | f | inn | bun fat smile | 하오문 찻집 주인 | 중년 civ: A23 0.62; black: G09 0.47; shady: Z_shady_3 0.28; sect: K_sect_g1f 0.29; clan: C04f_n2 0.56 |
| E05_o1 | 50 | m | shady | mole short | 하오문 분타주 | 노년  |
| E06 | 31 | m | gov | dark muscle mustache | 포두 남 청년 | 중년 sect: K_sect_g1m 0.28; clan: C05_s3 0.28; mart: C07_n5 0.40; escort: B31_n1 0.32; gov: E06_s3 1.00 |
| E06_n1 | 45 | m | gov | mustache scowl tall thin | 포쾌 반두 | 노년 shady: D12_n2 0.34; clan: C05_n2 0.26; escort: C29_n4 0.36; gov: B24_n2 0.95 |
| E06_n2 | 48 | m | gov | bald eyepatch scar stubble thin | 고참 군졸 | 노년 civ: A25_n2 0.30; black: C14m_o4 0.41; shady: D12_n5 0.27; shadow: C17m_n1 0.33; mart: M13 0.26; escort: C29_s4 0.30 |
| E06_n3 | 42 | m | gov | beard scowl | 고참 창병 | 노년 mart: D03_n2 0.27; gov: Z_gov_12 0.95 |
| E06_n4 | 26 | m | gov | muscle tall | 군영 궁수 | 중년 shadow: C17m_n2 0.30; clan: C05_s3 0.29; mart: C07_n5 0.28; escort: C29_n5 0.29; gov: Z_gov_9 0.95 |
| E06_s3 | 46 | m | gov | beard dark fat | 포두 남 중년 | 노년 civ: A27_n2 0.56; black: C15_n1 0.29; sect: K_sect_hdm 0.25; clan: C06m_n1 0.34; gov: B24_s4 0.26 |
| E07 | 80 | m | civ | bald beard fat mustache short | 마을 노인 남 노년 |   |
| E08 | 58 | f | civ | tall thin | 마을 노파 여 노년 |   |
| F_gaibang_0f | 17 | f | beggar | longface messy muscle narroweyes | 개방·삼대제자·여 | 중년  |
| F_gaibang_0m | 16 | m | beggar | messy roundface scar | 개방·삼대제자·남 | 중년 black: C14m 0.30; sect: K_sect_g1m_2 0.33; mart: M29 0.28; escort: B31_3 0.27; gov: B24_n3 0.27 |
| F_gaibang_1f | 27 | f | beggar | messy smile thickbrow | 개방·일대·이대제자·여 | 중년  |
| F_gaibang_1f_tmp1 | 47 | f | beggar | smile | 개방·중년 제자·여 (임시) | 노년  |
| F_gaibang_1m | 32 | m | beggar | fat messy smile | 개방·일대·이대제자·남 | 중년 black: M02 0.28; sect: K_sect_zam4 0.26; gov: C21 0.39 |
| F_gaibang_1m_tmp1 | 46 | m | beggar | smile | 개방·중년 제자·남 (임시) | 노년  |
| F_gaibang_1m_tmp2 | 58 | m | beggar |  | 개방·늙어 가는 제자·남 (임시) |   |
| F_gaibang_2f | 70 | f | beggar | messy smile | 개방·장로·여 |   |
| F_gaibang_2m | 69 | m | beggar | messy muscle smile | 개방·장로·남 |   |
| F_gaibang_2m_tmp1 | 78 | m | beggar | smile | 개방·늙은 장로·남 (임시) |   |
| F_gaibang_3f | 60 | f | beggar | messy roundface smile tall | 개방·수장·여 |   |
| F_gaibang_3m | 61 | m | beggar | fat longface messy scowl thin | 개방·수장·남 |   |
| F_shaolin_0m | 15 | m | monk | bald scar square thickbrow thin | 소림사·삼대제자·남 | 청년  |
| F_shaolin_0m_n1 | 12 | m | monk | bald fat | 동자승 | 청년 black: C13_n11 0.36 |
| F_shaolin_0m_n2 | 11 | m | monk | bald thin | 어린 행자승 | 청년 black: C13_n1 0.54 |
| F_shaolin_1m | 26 | m | monk | bald scar thickbrow thin | 소림사·일대·이대제자·남 | 중년  |
| F_shaolin_2m | 61 | m | monk | bald beard scar square stubble thin | 소림사·장로·남 |   |
| F_shaolin_2m_n1 | 68 | m | monk | bald beard short smile | 늙은 노승 |   |
| F_shaolin_2m_n2 | 70 | m | monk | bald scar stubble tall thin | 늙은 경승 |   |
| F_shaolin_3m | 61 | m | monk | bald beard fat scar square stubble thickbrow thin | 소림사·수장·남 |   |
| F_shaolin_3m_n1 | 75 | m | monk | beard tall thin | 소림의 노방장 |   |
| G01 | 50 | f | geo | fat | 저잣거리 점집 주인 여 중년 | 노년 civ: A30_n1 0.40; sect: K_sect_hdf 0.25; gov: C21f 0.37 |
| G02 | 40 | f | geo |  | 떠돌이 풍수가·관상쟁이 여 중년 | 노년 sect: K_sect_g1f_n2 0.39; gov: C19f_n1 0.32 |
| G03 | 50 | f | civ | fat | 부잣집 안방마님 여 중년 | 노년 civ: A30 0.95; gov: C21f 0.39 |
| G04 | 40 | f | merchant |  | 상단·전장 안주인 여 중년 | 노년 sect: K_sect_g1f_n2 0.35; gov: C19f_n1 0.33 |
| G05 | 50 | f | artist | fat smile | 기루 행수(주인) 여 중년 | 노년 civ: Z_civ_6 0.39 |
| G06 | 40 | f | artist | smile | 퇴기·기방 노기 여 중년 | 노년 civ: A29_n1 0.25; gov: C19f_n1 0.31 |
| G07 | 42 | f | demon | scowl | 마교 형당 여당주·여호법 여 중년 | 노년 gov: C19f_n1 0.28 |
| G08 | 36 | f | shady |  | 흑도 요녀 여 중년 | 노년  |
| G09 | 50 | f | black | fat scowl | 녹림 산채 여채주 여 중년 | 노년 civ: A30_n1 0.32; gov: C21f 0.37 |
| G10 | 40 | f | black | scowl | 흑도 방파 여두목 여 중년 | 노년 gov: C19f_n1 0.35 |
| G11 | 36 | f | merchant | fat scar smile | 장터 채소장수 아낙 여 중년 | 노년 civ: Z_civ_3 0.95; shady: D12_n4 0.34; mart: D04_n2 0.30 |
| G12 | 30 | f | farm | scar smile | 농가 아낙 여 중년 | 중년 civ: A22 0.30; shadow: C16f_n3 0.29; clan: M24 0.30; mart: M22 0.31 |
| G13 | 33 | f | court | fat scowl | 궁중 상궁·관아 여관 여 중년 | 중년 civ: G03 0.51; black: G09 0.49; sect: K_sect_g1f 0.29; clan: C04f_n2 0.43 |
| G14 | 26 | f | artist | bun smile tall | 기루 기녀 여 청년 | 중년 shadow: C16f_n3 0.41; sect: K_sect_zaf1 0.30; gov: Z_gov_17 0.42 |
| G14_s3 | 26 | f | artist | bun tall | 기루 행수 여 중년 | 중년 shadow: C17_o2 0.37; sect: K_sect_zaf1 0.41; clan: C06 0.39; escort: C29f_n1 0.25 |
| G15 | 22 | f | artist | thin | 기루 기녀 여 청년 | 중년 shadow: M15 0.31; gov: C20f 0.29 |
| G15_s3 | 26 | f | artist |  | 기루 기녀 여 중년 | 중년 civ: Z_civ_40 0.30; black: G10 0.32; shadow: C16f_n3 0.26; clan: C06 0.28 |
| G16 | 24 | f | artist | bun smile | 기루 기녀 여 청년 | 중년 shadow: C16f_n3 0.33; clan: C04f_n2 0.34 |
| G17 | 24 | f | demon | bun scowl | 마교 여살수 여 청년 | 중년 shadow: C16f_tmp1 0.29; gov: Z_gov_2 0.36 |
| G18 | 50 | f | demon | fat scowl | 마교 노장로 여 중년 | 노년 civ: A30_n1 0.35; gov: C21f 0.38 |
| G19 | 28 | f | tao | fat topknot | 도관 관주 여도사 여 중년 | 중년 civ: G03 0.43; black: G09 0.44; sect: K_sect_g1f 0.33; clan: C04f_n2 0.36 |
| G20 | 17 | f | civ |  | 빨래하는 하녀 여 청년 | 중년 civ: A22 0.95 |
| G21 | 24 | f | inn | longhair smile | 술도가 아낙 여 청년 | 중년  |
| G22 | 30 | f | merchant | bun | 상단 여주인 여 중년 | 중년 shadow: C16f_n3 0.29; sect: K_sect_dgf 0.31 |
| G23 | 19 | f | artist | smile | 청루 새내기 기녀 여 청년 | 중년  |
| G24 | 22 | f | artist |  | 비파 타는 악기 여 청년 | 중년  |
| G25 | 26 | f | artist | bun | 피리 부는 기녀 여 청년 | 중년 shadow: C16f_n3 0.33 |
| G26 | 30 | f | artist | tall | 교방 악사장 여 중년 | 중년 sect: K_sect_hwf2 0.26; clan: C06 0.49; escort: C29f_n1 0.28 |
| G27 | 28 | f | artist |  | 퇴기 기방 주인 여 중년 | 중년 civ: G03 0.28; black: G09 0.27; shady: G08 0.40; clan: C06 0.37; gov: C19f 0.27 |
| GT_m1 | 57 | m | steward | fat mustache roundface short thin | 부잣집 문지기·노년·남 |   |
| GT_m2 | 23 | m | steward | thin topknot | 부잣집 문지기·청년·남 | 중년 shady: D12 0.29; sect: K_sect_zam1 0.26 |
| GT_m3 | 34 | m | black | beard fat muscle topknot | 기루·노름방 문지기·남 | 중년 black: M02 0.27; sect: K_sect_hwm2 0.36; gov: C21 0.41 |
| GT_m4 | 38 | m | steward | mustache | 관아·성문 문지기·남 | 노년  |
| HW_f1 | 30 | f | escort | narroweyes | 상단 호위·여 | 중년  |
| HW_m1 | 35 | m | escort | dark scar smile stubble | 상단 호위·남 | 노년  |
| HW_m2 | 63 | m | escort | beard scar smile thin topknot | 늙은 호위·남 |   |
| HW_m3 | 28 | m | escort | longhair pale scar thin | 상단 호위·청년·남 | 중년 shadow: SH_m2 0.42 |
| HW_m4 | 44 | m | escort | beard dark scowl thin | 상단 호위·중년·남 | 노년  |
| K_sect_dgf | 52 | f | sect | bun muscle thin | 정파 문파 당주·각주 여 · 키 색 무복(문파 색으로  | 노년 sect: K_sect_dgf_3 0.95; clan: C05f 0.40; gov: Z_gov_3 0.27 |
| K_sect_dgf_2 | 28 | f | sect | bun muscle tall | 정파 문파 당주·각주 여 얼굴2 · 키 색 무복(문파  | 중년 shadow: C17_o2 0.32; sect: K_sect_dgf 0.95 |
| K_sect_dgf_3 | 57 | f | sect | bun mole muscle scowl thin | 정파 문파 당주·각주 여 얼굴3 · 키 색 무복(문파  |   |
| K_sect_dgf_n1 | 38 | f | sect | bun fat muscle thin | 정파 문파 당주·각주 여, 장부와 붓 · 키 색 무복( | 노년 civ: E08 0.30; sect: K_sect_hdf 0.44 |
| K_sect_dgm | 50 | m | sect | fat muscle mustache thin topknot | 정파 문파 당주·각주 남 · 키 색 무복(문파 색으로  | 노년 civ: A26_n2 0.26; black: Z_dongying_4 0.29; shady: D12_n2 0.28; sect: K_sect_dgm_3 0.95; mart: C09 0.30; gov: B24_n2 0.32 |
| K_sect_dgm_2 | 28 | m | sect | muscle tall thin topknot | 정파 문파 당주·각주 남 얼굴2 · 키 색 무복(문파  | 중년 civ: A23_n3 0.56; black: C14m_n2 0.28; sect: K_sect_dgm 0.95; mart: C08_o1 0.52 |
| K_sect_dgm_3 | 56 | m | sect | bald dark muscle mustache short | 정파 문파 당주·각주 남 얼굴3 · 키 색 무복(문파  |   |
| K_sect_dgm_4 | 63 | m | sect | beard longface muscle tall thin topknot | 정파 문파 당주·각주 남 얼굴4 · 키 색 무복(문파  |   |
| K_sect_dgm_5 | 68 | m | sect | beard longface muscle mustache scar thin topknot | 정파 문파 당주·각주 남 얼굴5 · 키 색 무복(문파  |   |
| K_sect_dgm_n1 | 44 | m | sect | fat muscle mustache smile | 정파 당주, 뚱뚱 | 노년 civ: A27_n2 0.36; black: C15_n1 0.35; sect: K_sect_dgm_3 0.95; clan: C06m_n1 0.36; mart: C09 0.26; gov: B24_s4 0.42 |
| K_sect_elf | 67 | f | sect | bun longface muscle thin topknot | 정파 문파 장로 여 · 키 색 무복(문파 색으로 칠함) |   |
| K_sect_elf_2 | 50 | f | sect | bun muscle scowl tall topknot | 정파 문파 장로 여 얼굴2 · 키 색 무복(문파 색으로 | 노년 sect: K_sect_elf 0.95; mart: C09f 0.28 |
| K_sect_elf_3 | 78 | f | sect | bun muscle thin topknot | 정파 문파 장로 여 얼굴3 · 키 색 무복(문파 색으로 |   |
| K_sect_elf_n1 | 60 | f | sect | bun muscle thin | 정파 문파 장로 여, 은발 쪽머리와 세워 든 칼 · 키 |   |
| K_sect_elm | 66 | m | sect | beard dark muscle scowl topknot | 정파 문파 장로 남 · 키 색 무복(문파 색으로 칠함) |   |
| K_sect_elm_2 | 63 | m | sect | longface muscle scowl tall thin topknot | 정파 문파 장로 남 얼굴2 · 키 색 무복(문파 색으로 |   |
| K_sect_elm_3 | 52 | m | sect | beard fat muscle scar thickbrow topknot | 정파 문파 장로 남 얼굴3 · 키 색 무복(문파 색으로 | 노년 civ: A27_n2 0.31; black: C15_n1 0.48; sect: K_sect_elm 0.95; clan: C06m_n1 0.42; mart: C09 0.37; gov: B24_s4 0.47 |
| K_sect_elm_4 | 80 | m | sect | beard muscle scowl tall thin topknot | 정파 문파 장로 남 얼굴4 · 키 색 무복(문파 색으로 |   |
| K_sect_elm_5 | 68 | m | sect | scowl thin | 정파 문파 장로 남 얼굴5 |   |
| K_sect_elm_6 | 56 | m | sect | beard scowl | 정파 도문 장로 남 얼굴6 |   |
| K_sect_elm_n1 | 71 | m | sect | beard tall thin | 정파 장로, 장신 백염 |   |
| K_sect_elz1 | 62 | m | sect | beard smile thin topknot | 문파 사람 |   |
| K_sect_elz2 | 71 | m | sect | beard smile thin topknot | 문파 사람 |   |
| K_sect_g1f | 50 | f | sect | bun fat muscle | 정파 문파 일대제자·교두 여 · 키 색 무복(문파 색으 | 노년 civ: A30_n1 0.38; sect: K_sect_g1f_n3 0.95; mart: C09f 0.39; gov: C21f 0.32 |
| K_sect_g1f_2 | 44 | f | sect | bun muscle roundface | 정파 문파 일대제자·교두 여 얼굴2 · 키 색 무복(문 | 노년 sect: K_sect_elf_n1 0.95 |
| K_sect_g1f_4 | 34 | f | sect | ponytail scowl | 정파 문파 일대제자 여 얼굴4 | 중년 sect: K_sect_zaf1 0.95 |
| K_sect_g1f_n2 | 61 | f | sect |  | 정파 늙은 일대 여제자 (Gemini) |   |
| K_sect_g1f_n3 | 57 | f | sect |  | 정파 늙은 여제자, 건장 (Gemini) |   |
| K_sect_g1f_n4 | 36 | f | sect | braid muscle smile tall | 정파 문파 일대제자·교두 여, 긴 땋은 머리 · 키 색 | 노년 sect: K_sect_dgf_3 0.95 |
| K_sect_g1m | 44 | m | sect | dark muscle mustache scowl thin topknot | 정파 문파 일대제자·교두 남 · 키 색 무복(문파 색으 | 노년 sect: K_sect_elz1 0.95; clan: C05_n2 0.27; escort: C29_n4 0.25 |
| K_sect_g1m_2 | 39 | m | sect | beard muscle roundface scar smile | 정파 문파 일대제자·교두 남 얼굴2 · 키 색 무복(문 | 노년 civ: A27_n2 0.26; black: C15_n1 0.40; sect: K_sect_g1m_n3 0.95; clan: C06m_n1 0.30; mart: C09 0.34; gov: B24_s4 0.37 |
| K_sect_g1m_3 | 60 | m | sect | bald muscle mustache roundface short | 정파 문파 일대제자·교두 남 얼굴3 · 키 색 무복(문 |   |
| K_sect_g1m_4 | 34 | m | sect | muscle smile | 정파 문파 일대제자 남 얼굴4 | 중년 sect: K_sect_g1m_2 0.95; gov: Z_gov_7 0.44 |
| K_sect_g1m_n2 | 61 | m | sect |  | 정파 늙은 일대제자, 마른 (Gemini) |   |
| K_sect_g1m_n3 | 67 | m | sect |  | 정파 늙은 일대제자, 통통 (Gemini) |   |
| K_sect_g2f | 28 | f | sect | bun eyepatch longface scar square tall thin | 정파 문파 이대제자 여 · 키 색 무복(문파 색으로 칠 | 중년 sect: K_sect_dgf 0.95 |
| K_sect_g2f_2 | 25 | f | sect |  | 정파 문파 이대제자 여 얼굴2 · 키 색 무복(문파 색 | 중년 shadow: C16f_n3 0.33; sect: K_sect_g1f 0.95; clan: M24 0.30 |
| K_sect_g2f_3 | 31 | f | sect | bun eyepatch mole tall thin | 정파 문파 이대제자 여 얼굴3 · 키 색 무복(문파 색 | 중년 shadow: M11 0.27; sect: K_sect_g1f_n4 0.95 |
| K_sect_g2f_4 | 24 | f | sect | tall | 정파 문파 이대제자 여 얼굴4 · 키 색 무복(문파 색 | 중년 shadow: M11 0.28; sect: K_sect_zaf1 0.95 |
| K_sect_g2f_5 | 26 | f | sect | ponytail scowl | 정파 문파 이대제자 여 얼굴5, 검은 옷 | 중년 sect: K_sect_zaf1 0.95 |
| K_sect_g2f_6 | 28 | f | sect | bun dark scowl | 정파 문파 이대제자 여 얼굴6, 가죽 갑옷 | 중년 shadow: C16f_tmp1 0.40; gov: Z_gov_2 0.37 |
| K_sect_g2f_n1 | 22 | f | sect | ponytail smile tall | 정파 이대 여제자, 키 큰 말괄량이 | 중년 sect: K_sect_g1f_2 0.95; mart: C08f_n1 0.32 |
| K_sect_g2m | 27 | m | sect | fat muscle square stubble topknot | 정파 문파 이대제자 남 · 키 색 무복(문파 색으로 칠 | 중년 civ: A23_n6 0.36; sect: K_sect_zam4 0.95; clan: C05_s3 0.53; mart: C07_n5 0.37 |
| K_sect_g2m_2 | 25 | m | sect | buckteeth mustache narroweyes pale topknot | 정파 문파 이대제자 남 얼굴2 · 키 색 무복(문파 색 | 중년 shady: D12 0.27; sect: K_sect_g1m 0.95; mart: C08_o1 0.26 |
| K_sect_g2m_3 | 31 | m | sect | beard longface thin topknot | 정파 문파 이대제자 남 얼굴3 · 키 색 무복(문파 색 | 중년 civ: A23_n2 0.43; black: C14m_n2 0.29; sect: K_sect_zam3 0.95; clan: C05_s3 0.29; mart: D07 0.35; escort: C29_n5 0.28; gov: C20_n1 0.26 |
| K_sect_g2m_4 | 26 | m | sect | beard muscle roundface smile stubble topknot | 정파 문파 이대제자 남 얼굴4 · 키 색 무복(문파 색 | 중년 civ: A23_n6 0.25; black: C14m_o3 0.29; sect: K_sect_g1m_2 0.95; clan: C05_s3 0.46; mart: M04 0.43; escort: C29_n5 0.52 |
| K_sect_g2m_5 | 29 | m | sect | mole thin topknot | 정파 문파 이대제자 남 얼굴5 · 키 색 무복(문파 색 | 중년 civ: A23_n5 0.44; black: C13_n18 0.26; sect: K_sect_zam3 0.95; mart: C08_o1 0.30 |
| K_sect_g2m_6 | 27 | m | sect | muscle square thickbrow topknot | 정파 문파 이대제자 남 얼굴6 · 키 색 무복(문파 색 | 중년 civ: A23_n3 0.52; sect: K_sect_zam2 0.95; clan: C05_s3 0.31; mart: C08_o1 0.39 |
| K_sect_g2m_7 | 26 | m | sect |  | 정파 문파 이대제자 남 얼굴7 | 중년 sect: K_sect_g1m 0.95 |
| K_sect_g2m_n1 | 23 | m | sect | fat messy smile topknot | 정파 이대제자, 덩치 | 중년 civ: A20 0.26; sect: K_sect_g1m_2 0.95; mart: C08 0.26; gov: Z_gov_9 0.35 |
| K_sect_g3f | 17 | f | sect | braid short | 정파 문파 삼대제자 여 · 키 색 무복(문파 색으로 칠 | 중년 sect: K_sect_dgf_n1 0.95 |
| K_sect_g3f_2 | 19 | f | sect | ponytail scar smile tall thickbrow | 정파 문파 삼대제자 여 얼굴2 · 키 색 무복(문파 색 | 중년 sect: K_sect_g1f_2 0.95 |
| K_sect_g3f_3 | 18 | f | sect | longface pale thin | 정파 문파 삼대제자 여 얼굴3 · 키 색 무복(문파 색 | 중년 sect: K_sect_zaf1 0.95 |
| K_sect_g3f_4 | 18 | f | sect | longhair ponytail roundface smile | 정파 문파 삼대제자 여 얼굴4 · 키 색 무복(문파 색 | 중년 sect: K_sect_g1f_2 0.95 |
| K_sect_g3f_5 | 17 | f | sect | smile | 정파 문파 삼대제자 여 얼굴5 | 중년 civ: Z_civ_40 0.33; sect: K_sect_zaf1 0.95 |
| K_sect_g3f_6 | 18 | f | sect | braid smile | 정파 문파 삼대제자 여 얼굴6 | 중년 civ: Z_civ_40 0.28; sect: K_sect_g1f_n4 0.95; gov: Z_gov_17 0.26 |
| K_sect_g3f_n1 | 15 | f | sect | fat roundface | 정파 삼대 여제자, 통통한 아이 | 청년 civ: A17_3 0.39; sect: K_sect_g3f_5 0.95 |
| K_sect_g3m | 18 | m | sect | topknot | 정파 문파 삼대제자 남 · 키 색 무복(문파 색으로 칠 | 중년 civ: A23_n3 0.33; sect: K_sect_zam2 0.95; mart: C08_o1 0.28 |
| K_sect_g3m_2 | 19 | m | sect | fat messy smile topknot | 정파 문파 삼대제자 남 얼굴2 · 키 색 무복(문파 색 | 중년 sect: K_sect_dgm_n1 0.95 |
| K_sect_g3m_3 | 20 | m | sect | dark muscle scar topknot | 정파 문파 삼대제자 남 얼굴3 · 키 색 무복(문파 색 | 중년 civ: A23_n6 0.33; sect: K_sect_zam2 0.95; clan: C04_n4 0.32; mart: C07_n5 0.46 |
| K_sect_g3m_4 | 17 | m | sect | pale short thin topknot | 정파 문파 삼대제자 남 얼굴4 · 키 색 무복(문파 색 | 중년 civ: A23_n5 0.37 |
| K_sect_g3m_5 | 21 | m | sect | longface scar scowl tall thin topknot | 정파 문파 삼대제자 남 얼굴5 · 키 색 무복(문파 색 | 중년 civ: A23_n2 0.25; sect: K_sect_g1m 0.95; mart: M01 0.38 |
| K_sect_g3m_6 | 20 | m | sect | smile tall thin topknot | 정파 문파 삼대제자 남 얼굴6 · 키 색 무복(문파 색 | 중년 civ: A23_n5 0.34; black: C14m_n2 0.32; sect: K_sect_zam2 0.95; mart: C08_o1 0.26 |
| K_sect_g3m_7 | 18 | m | sect | ponytail scowl | 정파 문파 삼대제자 남 얼굴7 | 중년 sect: K_sect_zam2 0.95 |
| K_sect_g3m_8 | 19 | m | sect | narroweyes scowl | 정파 문파 삼대제자 남 얼굴8 | 중년 sect: K_sect_zam1 0.95 |
| K_sect_g3m_9 | 21 | m | sect | ponytail smile | 정파 문파 삼대제자 남 얼굴9, 흰 옷 | 중년 sect: K_sect_zam1 0.95 |
| K_sect_gtf1 | 28 | f | sect | braid | 산문 문지기·청년·여 | 중년 civ: Z_civ_40 0.26; sect: K_sect_hwf2 0.34 |
| K_sect_gtm1 | 29 | m | sect | tall thickbrow topknot | 산문 문지기·청년·남 | 중년 mart: M01 0.30 |
| K_sect_gtm2 | 61 | m | sect | beard smile tall thin topknot | 산문 문지기·노년·남 |   |
| K_sect_hdf | 57 | f | sect | bun fat muscle scowl tall thickbrow thin | 정파 문파 장문인 여 · 키 색 무복(문파 색으로 칠함 |   |
| K_sect_hdf_n1 | 40 | f | sect | bun scowl tall | 정파 여장문인 | 노년 civ: E08 0.27; sect: K_sect_hdf 0.95; gov: C19f_n1 0.32 |
| K_sect_hdf_n2 | 64 | f | sect | bun smile thin | 정파 여장문인, 작은 노파 |   |
| K_sect_hdf_n3 | 45 | f | sect | muscle tall thin | 정파 문파 장문인 여, 흰머리 한 가닥 · 키 색 무복 | 노년 civ: E08 0.37; sect: K_sect_hdf_n2 0.95 |
| K_sect_hdm | 58 | m | sect | beard fat mole muscle tall thin | 정파 문파 장문인 남 · 키 색 무복(문파 색으로 칠함 |   |
| K_sect_hdm_n1 | 52 | m | sect | beard thin | 정파 장문인, 선비형 | 노년 civ: A26_n2 0.32; sect: K_sect_elm_n1 0.95; clan: C05 0.43; mart: M13 0.47; escort: C29_n4 0.41 |
| K_sect_hdm_n2 | 66 | m | sect | bald fat scowl smile | 정파 장문인, 통통한 노인 |   |
| K_sect_hdm_n3 | 45 | m | sect | beard eyepatch fat muscle scar tall | 정파 장문인, 무골 | 노년 black: C15_n1 0.26; sect: K_sect_hdm 0.95; clan: C05_n3 0.29; mart: D02_n1 0.26; escort: C29_s4 0.41 |
| K_sect_hwf1 | 26 | f | sect | bun mole | 호위무사·청년·여 | 중년 shadow: M11 0.29; gov: Z_gov_2 0.42 |
| K_sect_hwf2 | 45 | f | sect | braid tall | 호위무사·중년·여 | 노년  |
| K_sect_hwf3 | 21 | f | sect | braid | 호위무사·청년·여 2 | 중년 sect: K_sect_hwf2 0.35 |
| K_sect_hwf4 | 33 | f | sect | muscle ponytail smile tall | 호위무사·청년·여 3 | 중년  |
| K_sect_hwf5 | 56 | f | sect | bun thin | 호위무사·노년·여 |   |
| K_sect_hwm1 | 27 | m | sect | eyepatch ponytail scar tall thin | 호위무사·청년·남 | 중년 black: Z_black_15 0.27; shadow: SH_m2 0.31 |
| K_sect_hwm2 | 46 | m | sect | beard fat muscle topknot | 호위대장·중년·남 | 노년 civ: A27_n2 0.34; black: Z_dongying_4 0.31; sect: K_sect_hdm 0.28; clan: C06m_n1 0.32; mart: C09 0.30; escort: C29_n1 0.31 |
| K_sect_hwm3 | 22 | m | sect | messy | 호위무사·청년·남 2 | 중년  |
| K_sect_hwm4 | 31 | m | sect | beard fat muscle smile topknot | 호위무사·청년·남 3 | 중년 black: M02 0.38; shadow: Z_shadow_1 0.28; sect: K_sect_hwm2 0.47; gov: C21 0.33 |
| K_sect_hwm5 | 33 | m | sect | longface smile stubble thin | 호위무사·청년·남 4 | 중년  |
| K_sect_hwm7 | 54 | m | sect | stubble | 호위무사·중년·남 3 | 노년 civ: A26_n5 0.33; black: Z_black_9 0.26 |
| K_sect_kf | 12 | f | sect | roundface | 문파 NPC 아이 제자 여 · 키 색 무복(세력 색으로 | 청년 civ: A17_3 0.28; shady: B30_n1 0.29; sect: K_sect_g3f 0.95; mart: B32 0.29 |
| K_sect_kf_2 | 13 | f | sect | eyepatch mole smile | 정파 문파 어린 제자 여 얼굴2 · 키 색 무복(문파  | 청년 black: C13_n4 0.25; sect: K_sect_g3f_5 0.95 |
| K_sect_kf_n1 | 11 | f | sect |  | 정파 꼬마 여제자 (Gemini) | 청년 sect: K_sect_g3f_4 0.95 |
| K_sect_kf_n2 | 14 | f | sect |  | 정파 소녀 제자, 키 큰 (Gemini) | 청년 civ: G20 0.42; sect: K_sect_g3f_6 0.95; mart: B32_3 0.30; escort: C28_n6 0.29 |
| K_sect_kf_n3 | 11 | f | sect | longface ponytail smile tall thin | 정파 문파 어린 제자 여, 말총머리 · 키 색 무복(문 | 청년 civ: A16_2 0.35; black: C13f_n6 0.31; shadow: C17_o1 0.25; sect: K_sect_g3f_2 0.95; clan: C04f 0.38; mart: C07_n6 0.49 |
| K_sect_km_3 | 14 | m | sect | ponytail tall | 정파 문파 어린 제자 남 얼굴3 · 키 색 무복(문파  | 청년 sect: K_sect_km_3_s2 1.00; escort: C28_n2 0.38 |
| K_sect_km_3_s2 | 18 | m | sect | ponytail tall | 정파 문파 어린 제자 남 얼굴3 · 키 색 무복(문파  | 중년 sect: K_sect_zam1 0.95 |
| K_sect_km_4 | 10 | m | sect | messy roundface smile | 정파 문파 어린 제자 남 얼굴4 · 키 색 무복(문파  | 청년 sect: K_sect_km_s2 0.95 |
| K_sect_km_n1 | 12 | m | sect |  | 정파 꼬마 제자, 통통 (Gemini) | 청년 sect: K_sect_g2m_n1 0.95 |
| K_sect_km_n2 | 10 | m | sect |  | 정파 꼬마 제자, 마른 (Gemini) | 청년 sect: K_sect_g3m_7 0.95; mart: C08_n1 0.35; gov: Z_gov_6 0.27 |
| K_sect_km_n3 | 10 | m | sect |  | 정파 문파 어린 제자 남, 양쪽 머리 뭉치 · 키 색  | 청년 sect: K_sect_g3m_7 0.95; mart: C08_n1 0.37 |
| K_sect_km_s2 | 20 | m | sect | roundface smile thin topknot | 문파 NPC 아이 제자 남 · 키 색 무복(세력 색으로 | 중년 civ: A23_n2 0.46; black: C14m_n2 0.29; shady: D12 0.31; sect: K_sect_g1m 0.37; mart: C07_n5 0.28 |
| K_sect_tsf | 80 | f | sect | bun muscle scowl smile tall thin | 정파 문파 태상장로 여 · 키 색 무복(문파 색으로 칠 |   |
| K_sect_tsf_2 | 80 | f | sect | bun muscle scowl smile tall thin | 정파 문파 태상장로 여 얼굴2 · 키 색 무복(문파 색 |   |
| K_sect_tsf_3 | 76 | f | sect | bun scowl thin | 정파 문파 태상장로 여 얼굴3 |   |
| K_sect_tsf_n1 | 80 | f | sect | muscle narroweyes tall | 정파 문파 태상장로 여, 소매에 두 손 · 키 색 무복 |   |
| K_sect_tsm | 84 | m | sect | beard muscle smile tall topknot | 정파 문파 태상장로 남 · 키 색 무복(문파 색으로 칠 |   |
| K_sect_tsm_2 | 84 | m | sect | beard muscle smile tall topknot | 정파 문파 태상장로 남 얼굴2 · 키 색 무복(문파 색 |   |
| K_sect_tsm_3 | 80 | m | sect | bald beard | 정파 문파 태상장로 남 얼굴3 |   |
| K_sect_tsm_n1 | 80 | m | sect | beard muscle smile | 정파 문파 태상장로 남, 큰 체구에 짧은 흰 수염 ·  |   |
| K_sect_zaf1 | 41 | f | sect | bun smile tall thin | 문파 사람 | 노년 civ: E08 0.28; sect: K_sect_elf 0.95 |
| K_sect_zam1 | 37 | m | sect | longface mustache smile thin | 문파 사람 | 노년 shady: D12_s4 0.36; sect: K_sect_elz1 0.95 |
| K_sect_zam2 | 42 | m | sect | beard smile topknot | 문파 사람 | 노년 black: C14m_o5 0.31; sect: K_sect_elm_6 0.25 |
| K_sect_zam3 | 48 | m | sect | scowl smile tall thin topknot | 문파 사람 | 노년 black: C15_n2 0.28; shady: D12_s4 0.29; sect: K_sect_g1m_n2 0.95 |
| K_sect_zam4 | 52 | m | sect | beard fat smile | 문파 사람 | 노년 civ: A26_n1 0.61; black: C15_n1 0.35; sect: K_sect_g1m_n3 0.95; clan: C06m_n1 0.33; gov: C29_n3 0.36 |
| M01 | 50 | m | mart | longface scar tall topknot | 눈썹에 흉터가 난 늙은 검객 | 노년 escort: C29_n7 0.31 |
| M02 | 40 | m | black | beard messy muscle smile | 쇠사슬 채찍을 멘 산적 두령 | 노년 black: C15_s4 0.95; clan: C06m_n1 0.36; mart: C09 0.26 |
| M03 | 24 | f | shadow | bun scowl | 쌍비수를 든 복면 여자 살수 | 중년 shadow: C16f_n3 0.28; sect: K_sect_hdf_n1 0.26 |
| M04 | 45 | m | mart | beard muscle smile topknot | 술잔을 든 호탕한 협객 | 노년 sect: K_sect_tsm 0.38; clan: C05_n3 0.42; mart: D07_s4 0.95 |
| M05 | 35 | f | black | dark fat muscle scar tall | 도끼를 멘 여자 산적 두령 | 노년 civ: A28_n1 0.38; black: C13f_s4 0.95 |
| M06 | 50 | m | black | beard mustache smile thin | 불붙은 부적을 든 사파 방사 | 노년 civ: A25 0.29 |
| M07 | 55 | m | monk | bald scar thickbrow | 손가락 하나를 내민 무승 |   |
| M08 | 60 | f | tao | pale thin | 거울과 먼지떨이를 든 여도사 |   |
| M09 | 40 | m | foreign | bald scar scowl | 쇠고리를 낀 서역 무승 | 노년 civ: A25_n3 0.26; black: C14m_o2 0.32 |
| M10 | 65 | m | beggar | beard fat messy smile thin | 술 취한 개방 간부 |   |
| M11 | 40 | f | shadow | bun mole pale tall thin | 삿갓에 베일을 쓴 여자 살수 간부 | 노년 black: Z_dongying_5 0.25; sect: K_sect_tsf_3 0.29 |
| M12 | 50 | m | foreign | beard | 불그릇을 든 파사 사제 | 노년 civ: A25 0.31; mart: C09 0.35 |
| M13 | 60 | m | mart | beard longface thin | 흰 도포를 입은 은거 검객 |   |
| M14 | 45 | m | clan | beard tall | 부유한 세가 가주 | 노년 shady: D12_n5 0.30; shadow: C17m_n4 0.32; sect: K_sect_elm_n1 0.33; clan: C05_n3 0.95; mart: M13 0.34; escort: C29_n7 0.45; gov: B24_n2 0.37 |
| M15 | 45 | f | shadow | bun thin | 바늘 부채를 든 여자 살수 간부 | 노년 civ: E08 0.30; sect: K_sect_elf 0.29; clan: C05f_n1 0.44 |
| M16 | 35 | m | mart | messy stubble | 낡은 옷의 떠돌이 검객 | 노년 mart: D03_n3 0.95 |
| M17 | 60 | f | monk | bald scowl | 검을 세운 늙은 비구니 |   |
| M18 | 50 | m | demon | scowl smile tall thin | 핏빛 옷의 마교 간부 | 노년 civ: A26_n2 0.27; black: C15_n2 0.41; shady: D12_n5 0.33; shadow: C17m_n3 0.26 |
| M19 | 30 | f | mart | bun | 푸른 도포의 여자 검객 | 중년 black: G10 0.25; shadow: M15 0.48; sect: K_sect_hdf_n1 0.45; clan: C04f_n2 0.27; mart: C08f_n1 0.95 |
| M20 | 45 | m | demon | beard thin | 손에 불을 올린 마교 간부 | 노년 civ: A25 0.34; black: C15_n2 0.26; shady: D12_s4 0.29; mart: M13 0.36; gov: B24_n2 0.30 |
| M21 | 55 | m | foreign | bald fat muscle roundface scowl | 금강저를 든 라마승 |   |
| M22 | 45 | f | mart | dark scar thin | 찢긴 갑옷의 여자 노병 | 노년 civ: A28_n2 0.48; black: C13f_s4 0.33; mart: D04_n1 0.95 |
| M23 | 50 | m | demon | beard braid fat muscle | 털옷을 두른 마교 간부 | 노년 civ: A27 0.27; black: C15_n1 0.36; clan: C06m_n1 0.40 |
| M24 | 40 | f | clan | pale smile | 쇠부채를 든 세가의 여주인 | 노년 clan: C05f_n1 0.95 |
| M25 | 45 | m | demon | pale scowl smile tall thin | 혁무진 「천마」 (1452~1521) | 노년 civ: A19 0.25; black: C15_n2 0.32; shadow: C17m_n3 0.25 |
| M26 | 50 | m | geo | beard | 깃부채를 든 책사 | 노년 civ: A27_n2 0.25; sect: K_sect_elm_6 0.29; mart: C09 0.30 |
| M28 | 58 | m | mart | thin | 바닷가의 늙은 검객 |   |
| M29 | 35 | m | mart | messy scar scowl thin topknot | 왜도를 찬 낭인 | 노년 mart: D02_n1 0.95 |
| N02 | 35 | m | steward | scowl stubble tall thin topknot | 지도 두루마리를 든 마른 집사 | 노년 civ: A26_n2 0.32; black: C13_n13 0.46; shady: D12_n2 0.30; shadow: C17m_n3 0.38; sect: K_sect_elm_2 0.31; clan: C05 0.31; mart: M28 0.27; escort: C29_n7 0.31; gov: B24_n2 0.26 |
| N03 | 55 | m | geo | fat tall | 호리병과 죽간을 든 연단 방사 |   |
| N04 | 70 | m | tao | beard tall thin topknot | 부적과 목검을 든 노도사 |   |
| N05 | 60 | m | monk | bald beard fat thin | 석장을 짚은 천축 노승 |   |
| N06 | 60 | m | monk | bald beard dark fat muscle | 짚신을 막대에 건 떠돌이 고승 |   |
| N07 | 45 | m | monk | bald roundface smile stubble | 흰 연꽃을 든 승려 | 노년 civ: A26 0.35; black: C14m_o4 0.35; shadow: C17m_n1 0.46; sect: K_sect_tsm_3 0.36; mart: D03 0.27 |
| N08 | 35 | m | gov | beard scowl square | 긴 창을 세운 장수 | 노년  |
| N09 | 55 | m | tao | beard dark thin topknot | 먼지떨이를 든 도사 |   |
| N10 | 100 | m | beggar | beard smile tall thin | 장법을 펴는 누더기 노고수 |   |
| N11 | 40 | m | gov | beard fat muscle scar thickbrow | 붉은 두건을 쓴 험상궂은 군관 | 노년 civ: A27_n2 0.39; black: C15_n1 0.62; sect: K_sect_hdm 0.27; clan: C06m_n1 0.55; gov: B24_s4 0.95 |
| N12 | 35 | m | gov | beard muscle tall | 해도를 든 관리 | 노년 black: C15_n1 0.36; sect: K_sect_hdm 0.35; clan: C06m_n1 0.35; mart: C09 0.44; gov: B24_s4 0.29 |
| N13 | 25 | f | shadow | braid bun narroweyes pale thin | 밤옷을 입은 여자 살수 | 중년 shadow: M11 0.30; sect: K_sect_dgf 0.30 |
| SH_f1 | 24 | f | shadow | braid scar thin | 그림자 호위·청년·여 | 중년  |
| SH_f2 | 45 | f | shadow | narroweyes thin | 그림자 호위·중년·여 | 노년  |
| SH_m1 | 26 | m | shadow | pale ponytail scowl | 그림자 호위·청년·남 | 중년  |
| SH_m2 | 47 | m | shadow | scar tall thin | 그림자 호위 우두머리·중년·남 | 노년  |
| Z_artist_1 | 21 | f | artist | smile | 춤추는 무희 | 중년  |
| Z_artist_2 | 23 | f | artist | smile | 소매춤을 추는 기녀 | 중년  |
| Z_artist_3 | 25 | f | artist |  | 모란 부채를 든 기녀 | 중년  |
| Z_artist_4 | 24 | f | artist |  | 긴 머리의 기녀 | 중년 shady: G08 0.26 |
| Z_artist_5 | 20 | f | artist |  | 얇은 겉옷의 기녀 | 중년 civ: Z_civ_40 0.26 |
| Z_artist_6 | 28 | f | artist | bun smile | 모란을 꽂은 기녀 | 중년  |
| Z_artist_7 | 29 | f | artist | bun smile | 비파를 든 예인 | 중년  |
| Z_artist_8 | 17 | f | artist | smile | 어린 기녀 | 중년  |
| Z_artist_9 | 36 | f | artist |  | 넓은 옷자락의 기녀 | 노년  |
| Z_beggar_1 | 24 | m | beggar | smile thin | 개방 | 중년  |
| Z_beggar_2 | 46 | m | beggar | beard thin topknot | 개방 | 노년  |
| Z_beggar_3 | 67 | m | beggar | beard thin | 개방 |   |
| Z_beggar_4 | 22 | f | beggar | messy | 개방 | 중년  |
| Z_beggar_5 | 44 | f | beggar |  | 개방 | 노년  |
| Z_beggar_6 | 64 | f | beggar | bun eyepatch narroweyes | 개방 |   |
| Z_beggar_7 | 32 | f | beggar | scar | 도끼를 멘 개방 여걸 | 중년  |
| Z_beggar_8 | 74 | m | beggar | beard | 장법을 펴는 개방 노고수 |   |
| Z_black_1 | 13 | f | black | dark smile | 흑도 | 청년 civ: Z_civ_22 0.33; black: C13f_n4 0.95 |
| Z_black_10 | 27 | f | black | braid dark smile tall thin | 마적 여인 | 중년 black: Z_black_11 0.95; gov: Z_gov_17 0.27 |
| Z_black_11 | 47 | f | black | dark fat smile | 마적 여인 | 노년 civ: Z_civ_6 0.28; black: Z_black_17 0.95; shady: D12_n4 0.35; gov: C21f 0.41 |
| Z_black_12 | 14 | m | black | dark longface smile thin | 마적 말구종 아이 | 청년 civ: A08_3_s2 0.35; black: Z_black_6 0.95; gov: Z_gov_20 0.46 |
| Z_black_13 | 20 | m | black | dark longface messy smile | 젊은 수적 | 중년 black: Z_black_15 0.95; mart: Z_mart_3 0.27 |
| Z_black_14 | 44 | m | black | beard dark smile | 수적 키잡이 | 노년 civ: A25 0.33; black: C14m_o5 0.95; sect: K_sect_gtm2 0.27 |
| Z_black_15 | 35 | m | black | smile tall thin | 수적 | 노년 black: C15_n2 0.30; shady: D12_s4 0.30; sect: K_sect_gtm2 0.27 |
| Z_black_16 | 41 | f | black | dark muscle smile | 수적 여인 | 노년 black: Z_black_17 0.95 |
| Z_black_17 | 61 | f | black | smile thin topknot | 수채의 늙은 여인 |   |
| Z_black_18 | 13 | m | black | dark smile thin | 수채 아이 | 청년 civ: A08_3_s2 0.30; black: Z_black_13 0.95; shadow: Z_shadow_5 0.35; gov: Z_gov_20 0.42 |
| Z_black_19 | 38 | m | black | fat muscle scowl | 큰 칼을 멘 사파 무인 | 노년 black: C14m_o2 0.95 |
| Z_black_2 | 45 | f | black | braid dark scar | 흑도 | 노년 black: C13f_n1 0.95 |
| Z_black_20 | 30 | m | black | muscle smile | 대도를 멘 산적 | 중년 black: C14m_o3 0.95 |
| Z_black_21 | 48 | m | black |  | 불붙은 부적을 든 사파 방사 | 노년  |
| Z_black_22 | 26 | m | black | longhair messy scowl | 몸을 낮춘 사파 검수 | 중년 black: C14m 0.95 |
| Z_black_23 | 42 | m | black | beard | 쇠사슬을 멘 산적 두령 | 노년 black: C15_s4 0.95 |
| Z_black_3 | 65 | m | black | bald eyepatch muscle mustache thin | 흑도 |   |
| Z_black_4 | 29 | m | black | dark messy muscle smile | 흑도 | 중년  |
| Z_black_5 | 43 | m | black | mustache scowl smile | 흑도 | 노년 black: Z_black_9 0.95 |
| Z_black_6 | 22 | m | black | braid smile thin | 마적 척후 | 중년 black: Z_black_8 0.95; shady: E05 0.29; sect: K_sect_zam1 0.38 |
| Z_black_7 | 31 | m | black | beard muscle smile | 마적 궁수 | 중년 black: Z_black_5 0.95; escort: B31 0.31; gov: N12 0.33 |
| Z_black_8 | 37 | m | black | mustache smile thin | 마적 | 노년 civ: A25 0.28; black: C14m_o4 0.95; shady: D12_s4 0.39 |
| Z_black_9 | 59 | m | black | braid dark smile stubble thin | 늙은 마적 |   |
| Z_civ_1 | 63 | f | civ | bun smile | 마을 사람 |   |
| Z_civ_10 | 12 | f | civ | braid smile | 마을 사람 | 청년 civ: Z_civ_7 0.95; black: Z_black_10 0.37; shady: Z_shady_9 0.27; shadow: Z_shadow_3 0.35; sect: K_sect_g3f_6 0.55 |
| Z_civ_11 | 14 | f | civ | braid pale smile thin | 마을 사람 | 청년 civ: Z_civ_9 0.95; black: C13f_n6 0.36; shadow: Z_shadow_3 0.40; sect: K_sect_g3f_6 0.38; gov: Z_gov_24 0.27 |
| Z_civ_12 | 10 | f | civ | ponytail smile | 마을 사람 | 청년 civ: Z_civ_7 0.95; shady: Z_shady_9 0.32; sect: K_sect_g1f_4 0.49; gov: Z_gov_23 0.26 |
| Z_civ_13 | 11 | m | civ | messy smile thickbrow | 마을 사람 | 청년 civ: A14 0.95; black: Z_dongying_1 0.30; sect: K_sect_g3m_7 0.32; gov: Z_gov_6 0.33 |
| Z_civ_14 | 13 | m | civ | bun fat smile topknot | 마을 사람 | 청년 civ: Z_civ_51 0.26 |
| Z_civ_15 | 15 | m | civ | smile thin | 마을 사람 | 청년 civ: Z_civ_8 0.95; black: Z_dongying_1 0.37; mart: D05 0.28; gov: Z_gov_20 0.51 |
| Z_civ_16 | 10 | m | civ | smile thin | 마을 사람 | 청년 civ: Z_civ_8 0.95; black: Z_dongying_1 0.43; shadow: Z_shadow_5 0.29; gov: Z_gov_20 0.58 |
| Z_civ_17 | 7 | f | civ | fat smile | 마을 사람 | 소년·소녀 civ: Z_civ_12 0.95 |
| Z_civ_18 | 6 | m | civ | smile | 마을 사람 | 소년·소녀 civ: Z_civ_13 0.95 |
| Z_civ_19 | 25 | f | civ |  | 명문가의 규수 | 중년 civ: G03 0.95 |
| Z_civ_20 | 22 | f | civ | bun | 대감집의 규수 | 중년 civ: G03 0.95; shadow: C16f_tmp1 0.30; gov: Z_gov_2 0.41 |
| Z_civ_21 | 20 | f | civ | braid smile | 머릿수건을 쓴 고운 처녀 | 중년 sect: K_sect_hwf2 0.27 |
| Z_civ_22 | 26 | f | civ | smile | 낟알을 고르는 고운 여인 | 중년  |
| Z_civ_23 | 82 | m | civ | bald beard | 지팡이 짚은 늙은이 |   |
| Z_civ_24 | 76 | f | civ | bun scowl | 지팡이 짚은 노파 |   |
| Z_civ_25 | 7 | f | civ |  | 뾰로통한 부잣집 아이 | 소년·소녀 civ: A12 0.95 |
| Z_civ_26 | 7 | f | civ | smile | 으스대는 부잣집 아이 | 소년·소녀 civ: A12_2 0.95 |
| Z_civ_27 | 8 | m | civ | scowl | 나뭇단을 끄는 어린 거지 | 소년·소녀  |
| Z_civ_28 | 8 | m | civ | messy smile | 손 흔드는 마을 사내아이 | 소년·소녀 civ: Z_civ_39 0.95 |
| Z_civ_29 | 8 | m | civ | fat topknot | 뾰로통한 부잣집 사내아이 | 소년·소녀  |
| Z_civ_3 | 72 | f | civ | bun smile thin | 마을 사람 |   |
| Z_civ_30 | 8 | f | civ | braid smile thin | 손 흔드는 마을 계집아이 | 소년·소녀 civ: Z_civ_46 0.95 |
| Z_civ_31 | 13 | m | civ | dark smile thin | 도끼를 멘 산골 아이 | 청년 civ: Z_civ_51 0.95 |
| Z_civ_32 | 8 | m | civ | smile topknot | 뒷짐 진 부잣집 아이 | 소년·소녀 civ: A09_n1 0.95 |
| Z_civ_33 | 14 | f | civ | braid | 고운 얼굴의 거지 소녀 | 청년 civ: G20 0.95; shadow: Z_shadow_3 0.34; sect: K_sect_gtf1 0.38 |
| Z_civ_34 | 10 | f | civ |  | 부채를 든 부잣집 계집아이 | 청년 civ: Z_civ_44 0.95 |
| Z_civ_35 | 7 | f | civ | thin | 팔짱 낀 가난한 계집아이 | 소년·소녀 civ: A10_2 0.95 |
| Z_civ_36 | 8 | m | civ | fat | 통통한 가난한 집 아이 | 소년·소녀  |
| Z_civ_37 | 18 | f | civ | braid smile | 땋은 머리의 마을 처녀 | 중년  |
| Z_civ_38 | 6 | f | civ |  | 한쪽 신을 잃은 계집아이 | 소년·소녀 civ: A10_2 0.95 |
| Z_civ_39 | 10 | m | civ | smile tall topknot | 짓궂게 웃는 마을 아이 | 청년 civ: A14_2 0.95; shady: Z_shady_1 0.34; gov: Z_gov_15 0.28 |
| Z_civ_4 | 66 | f | civ | longface scowl smile tall thin | 마을 사람 |   |
| Z_civ_40 | 36 | f | civ | longhair | 넉넉한 집의 부인 | 노년 civ: A30_n1 0.95 |
| Z_civ_41 | 10 | m | civ |  | 새총을 든 개구쟁이 | 청년  |
| Z_civ_42 | 11 | m | civ | messy | 움츠린 가난한 아이 | 청년 civ: A13_2 0.95 |
| Z_civ_43 | 15 | f | civ | braid smile | 바구니를 든 가난한 집 딸 | 청년 civ: A16_2 0.95; black: Z_black_10 0.26; shady: Z_shady_2 0.34; shadow: Z_shadow_3 0.33; sect: K_sect_g3f_6 0.52 |
| Z_civ_44 | 20 | f | civ | pale | 선비 집안의 고운 딸 | 중년 civ: Z_civ_40 0.95 |
| Z_civ_45 | 13 | m | civ | smile | 나뭇짐을 진 소년 | 청년 civ: A13_n1 0.95; gov: Z_gov_15 0.27 |
| Z_civ_46 | 14 | f | civ | braid smile thin | 돌아보는 마을 소녀 | 청년 civ: A17_2 0.95; black: Z_black_10 0.37; shady: Z_shady_9 0.27; shadow: Z_shadow_3 0.50; sect: K_sect_g3f_6 0.39 |
| Z_civ_47 | 16 | m | civ | messy | 손을 든 가난한 소년 | 중년  |
| Z_civ_48 | 80 | f | civ | bun smile | 지팡이 짚은 웃는 할머니 |   |
| Z_civ_49 | 14 | m | civ | ponytail | 걱정 많은 마을 소년 | 청년 civ: A14_2 0.95 |
| Z_civ_5 | 77 | f | civ | smile thin | 마을 사람 |   |
| Z_civ_50 | 14 | m | civ | messy smile thin | 빈손의 가난한 소년 | 청년 civ: A07_3 0.95; black: Z_black_6 0.27; shady: Z_shady_1 0.30; gov: Z_gov_15 0.33 |
| Z_civ_51 | 16 | m | civ | smile thin topknot | 삐딱하게 웃는 가난한 소년 | 중년 shady: D12 0.26 |
| Z_civ_52 | 24 | m | civ | messy scowl | 봇짐을 진 가난한 길손 | 중년 gov: Z_gov_22 0.28 |
| Z_civ_53 | 19 | m | civ |  | 부채를 문 부잣집 도령 | 중년  |
| Z_civ_54 | 21 | m | civ | smile | 뒷짐 진 가난한 청년 | 중년 gov: Z_gov_22 0.25 |
| Z_civ_55 | 34 | m | civ | beard muscle smile | 큰 짐을 진 길손 | 중년 civ: A20 0.95 |
| Z_civ_6 | 57 | f | civ | fat mole smile | 마을 사람 |   |
| Z_civ_7 | 30 | f | civ | smile | 마을 사람 | 중년 shadow: C16f_tmp1 0.34 |
| Z_civ_8 | 28 | m | civ | smile | 마을 사람 | 중년 civ: A23_n3 0.95; gov: Z_gov_22 0.32 |
| Z_civ_9 | 25 | f | civ | roundface smile | 마을 사람 | 중년 shadow: C16f_tmp1 0.28; gov: Z_gov_2 0.32 |
| Z_court_1 | 24 | f | court | braid | 궁중의 여인 | 중년 shadow: C16f_tmp1 0.32 |
| Z_craft_1 | 34 | f | craft | bun longface smile thin | 장인 | 중년 shadow: M11 0.35; gov: Z_gov_2 0.31 |
| Z_craft_2 | 45 | m | craft | smile | 장인 | 노년  |
| Z_craft_3 | 34 | m | craft | muscle smile | 장인 | 중년 black: M02 0.34 |
| Z_craft_4 | 58 | m | craft | narroweyes smile thin | 장인 |   |
| Z_craft_5 | 24 | m | craft | buckteeth smile thin | 찻주전자를 든 젊은 도공 | 중년 black: Z_black_15 0.28 |
| Z_demon_1 | 46 | m | demon | beard tall thin | 마교 | 노년  |
| Z_demon_2 | 27 | m | demon | smile | 염주를 건 교도 | 중년 black: Z_black_15 0.31; shadow: Z_shadow_1 0.29 |
| Z_demon_3 | 23 | m | demon | smile | 문신한 젊은 교도 | 중년  |
| Z_demon_4 | 23 | f | demon | messy scowl smile | 갈고리 칼을 든 여교도 | 중년 shadow: C16f_tmp1 0.29 |
| Z_dongying_1 | 27 | m | black | messy scowl thin | 동영 무사 | 중년 black: Z_dongying_2 0.95 |
| Z_dongying_2 | 45 | m | black | beard muscle scowl thickbrow thin | 동영 무사 | 노년 black: Z_dongying_4 0.95; mart: C09 0.32 |
| Z_dongying_3 | 28 | f | black | narroweyes pale scowl | 동영 무사 | 중년 shadow: C16f_tmp1 0.26 |
| Z_dongying_4 | 66 | m | black | dark fat muscle scowl smile stubble topknot | 동영 노인 |   |
| Z_dongying_5 | 58 | f | black | longface scowl smile thin | 동영 노부인 |   |
| Z_escort_1 | 13 | f | escort | braid | 표국 | 청년 civ: A11_n2 0.42; sect: K_sect_g3f 0.37; mart: C07f 0.40; escort: C28_n6 0.28 |
| Z_escort_2 | 30 | m | escort | beard | 상단의 호위 | 중년 sect: K_sect_zam2 0.33; clan: M14 0.28; mart: Z_mart_3 0.29; escort: C29_n5 0.95; gov: Z_gov_5 0.35 |
| Z_farm_1 | 42 | f | farm |  | 농사짓는 사람 | 노년 civ: Z_civ_5 0.95 |
| Z_farm_2 | 28 | m | farm | messy smile topknot | 농사짓는 사람 | 중년  |
| Z_farm_3 | 40 | m | farm | beard smile thin | 농사짓는 사람 | 노년 sect: K_sect_elz2 0.31; gov: Z_gov_8 0.60 |
| Z_farm_4 | 22 | f | farm | braid pale roundface smile | 농사짓는 사람 | 중년 gov: Z_gov_17 0.26 |
| Z_farm_5 | 53 | f | farm | bun fat smile | 농사짓는 사람 | 노년 civ: Z_civ_1 0.95; gov: C21f 0.34 |
| Z_farm_6 | 40 | f | farm | bun longface smile tall thin | 마을 아낙 | 노년 civ: Z_civ_4 0.95; black: Z_dongying_5 0.44; sect: K_sect_tsf_3 0.31; clan: C05f 0.26; gov: Z_gov_3 0.30 |
| Z_farm_7 | 50 | f | farm | braid smile thickbrow | 마을 아낙 | 노년 civ: Z_civ_3 0.95 |
| Z_farm_8 | 38 | f | farm | bun fat roundface short smile | 마을 아낙 | 노년 civ: Z_civ_6 0.95 |
| Z_fish_1 | 60 | m | fish | dark narroweyes stubble | 뱃사람 |   |
| Z_fish_3 | 33 | f | fish | dark smile | 뱃사람 | 중년 black: Z_black_16 0.26 |
| Z_fish_4 | 27 | f | fish | braid | 바다를 내다보는 어촌 여인 | 중년  |
| Z_fish_5 | 44 | m | fish | dark smile | 그물을 멘 어부 | 노년  |
| Z_foreign_1 | 45 | f | foreign | pale scowl | 북해빙궁 궁주 | 노년  |
| Z_geo_1 | 29 | f | geo | scowl | 부채를 든 무녀 | 중년  |
| Z_gov_1 | 27 | f | gov | topknot | 관부 | 중년 gov: C20f 0.95 |
| Z_gov_10 | 24 | m | gov | dark smile | 창병 | 중년 gov: E06_n3 0.95 |
| Z_gov_11 | 32 | m | gov | beard dark muscle smile | 수군 병사 | 중년 black: C14m_o3 0.35; sect: K_sect_hwm2 0.38; mart: Z_mart_3 0.39; escort: B31 0.32; gov: E06_n3 0.95 |
| Z_gov_12 | 56 | m | gov | eyepatch mustache smile | 늙은 군졸 |   |
| Z_gov_13 | 27 | m | scholar | mustache pale smile thin | 관아 서리 | 중년 gov: Z_gov_18 0.40 |
| Z_gov_14 | 49 | m | scholar | mustache roundface smile thin | 세리 | 노년 gov: Z_gov_8 0.35 |
| Z_gov_15 | 30 | m | gov | smile stubble tall thin | 역졸 | 중년 black: Z_black_15 0.62; shadow: SH_m2 0.36; sect: K_sect_zam3 0.43; gov: Z_gov_9 0.95 |
| Z_gov_16 | 23 | f | civ | roundface smile thin | 관아 여속 | 중년  |
| Z_gov_17 | 36 | f | gov | bun smile square tall | 여옥졸 | 노년 civ: Z_civ_1 0.40; gov: Z_gov_3 0.95 |
| Z_gov_18 | 40 | m | gov | beard smile thin | 청빈한 지현 | 노년 gov: Z_gov_8 0.58 |
| Z_gov_19 | 34 | m | gov | smile tall thin topknot | 군관 | 중년 black: Z_black_15 0.41; shady: D12 0.46; sect: K_sect_zam3 0.46; mart: D03_n1 0.28; gov: Z_gov_9 0.95 |
| Z_gov_2 | 42 | f | gov | bun | 관부 | 노년 civ: Z_civ_1 0.34; gov: C19f_n1 0.95 |
| Z_gov_20 | 26 | m | gov | smile thin | 금의위 교위 | 중년 sect: K_sect_zam1 0.28; gov: Z_gov_18 0.41 |
| Z_gov_21 | 44 | m | gov | scar scowl | 비늘갑옷의 군관 | 노년 gov: B24_s4 0.95 |
| Z_gov_22 | 40 | m | gov | scowl | 두루마리를 안은 고관 | 노년 sect: K_sect_elm_6 0.34 |
| Z_gov_23 | 33 | f | gov | scowl | 쇠사슬을 든 여포두 | 중년 gov: C19f 0.95 |
| Z_gov_24 | 30 | f | gov | smile tall | 비어복의 금의위 여위사 | 중년 shadow: C16f_tmp1 0.28; gov: C20f 0.95 |
| Z_gov_25 | 40 | m | gov | scowl | 창을 짚은 장수 | 노년  |
| Z_gov_3 | 62 | f | gov | bun scowl thin | 관부 |   |
| Z_gov_4 | 29 | m | gov | beard pale scowl smile tall thin | 관부 | 중년 gov: Z_gov_5 0.95 |
| Z_gov_5 | 52 | m | gov | beard scowl tall | 관부 | 노년 sect: K_sect_elm_6 0.35; gov: Z_gov_8 0.95 |
| Z_gov_6 | 22 | m | gov | smile | 포졸 | 중년 sect: K_sect_zam2 0.29; mart: Z_mart_3 0.28; gov: Z_gov_7 0.95 |
| Z_gov_7 | 35 | m | gov | fat muscle mustache smile | 포졸 | 노년 gov: Z_gov_8 0.95 |
| Z_gov_8 | 58 | m | gov | beard longface smile thin | 늙은 포졸 |   |
| Z_gov_9 | 40 | m | gov | beard fat pale smile thin topknot | 옥졸 | 노년 civ: A27_n2 0.37; sect: K_sect_gtm2 0.29; gov: Z_gov_8 0.95 |
| Z_herb_2 | 57 | f | herb | braid | 약초꾼 |   |
| Z_hunt_2 | 25 | f | hunt | tall | 사냥꾼 | 중년  |
| Z_inn_1 | 33 | m | inn | smile thin | 객잔 사람 | 중년 black: Z_black_15 0.30; shady: D12 0.30; sect: K_sect_zam1 0.38; gov: Z_gov_18 0.25 |
| Z_inn_2 | 61 | f | inn | bun smile square | 객잔 사람 |   |
| Z_inn_3 | 66 | f | inn | bun smile | 계산대를 보는 할머니 |   |
| Z_inn_4 | 35 | f | inn | bun | 술동이를 든 주모 | 노년  |
| Z_mart_1 | 26 | m | mart | scar smile | 떠돌이 무인 | 중년 mart: M29 0.95 |
| Z_mart_2 | 32 | m | mart | beard longhair muscle smile thickbrow | 떠돌이 무인 | 중년 black: M02 0.34; shadow: Z_shadow_1 0.27; sect: K_sect_g1m_2 0.28; mart: Z_mart_3 0.95; escort: B31 0.26 |
| Z_mart_3 | 44 | m | mart | beard dark scar smile | 떠돌이 무인 | 노년 black: C14m_o5 0.45; mart: D02_n1 0.95 |
| Z_mart_4 | 40 | f | mart | dark longhair scar smile thin | 떠돌이 무인 | 노년 mart: D04_n2 0.95 |
| Z_mart_5 | 16 | f | mart | bun smile | 목검을 든 무관 소녀 | 중년 shadow: C16f_n3 0.27; mart: Z_mart_4 0.95; gov: Z_gov_17 0.32 |
| Z_med_1 | 38 | f | med | pale scar smile | 의원 | 노년  |
| Z_med_2 | 50 | f | med | bun smile | 의원 | 노년 civ: A29 0.32; shady: Z_shady_5 0.36 |
| Z_med_3 | 28 | m | med |  | 두루마리를 쥔 젊은 의원 | 중년 gov: Z_gov_5 0.25 |
| Z_merchant_1 | 23 | m | merchant | smile thin topknot | 상인 | 중년 civ: A23_n5 0.29; shady: D12 0.31; gov: Z_gov_18 0.27 |
| Z_merchant_2 | 30 | m | merchant | mustache smile | 상인 | 중년  |
| Z_merchant_3 | 58 | f | merchant | bun fat smile | 상인 |   |
| Z_merchant_4 | 54 | f | merchant | smile | 지도를 든 상단 주인 | 노년 civ: A29_n1 0.38; black: C13f_tmp1 0.30; shady: Z_shady_5 0.26; shadow: C16f_tmp2 0.29 |
| Z_merchant_5 | 47 | m | merchant |  | 우산과 돈자루를 든 전주 | 노년  |
| Z_merchant_6 | 48 | m | merchant | fat smile topknot | 장부 적는 살찐 상인 | 노년  |
| Z_merchant_7 | 45 | m | merchant | fat | 저울을 든 좌판 주인 | 노년 civ: A27_n2 0.32 |
| Z_merchant_8 | 56 | f | merchant | bun smile | 주판을 든 상단 총관 |   |
| Z_monk_1 | 27 | m | monk | bald smile | 승려 | 중년 shady: E05_n1 0.38 |
| Z_monk_10 | 55 | m | monk | bald beard dark scowl | 짚신을 막대에 건 떠돌이 고승 |   |
| Z_monk_11 | 36 | m | monk | bald scowl | 막대를 짚은 무승 | 노년 civ: Z_civ_23 0.29 |
| Z_monk_12 | 13 | f | monk | bald | 비질하는 어린 비구니 | 청년  |
| Z_monk_2 | 45 | m | monk | bald smile tall | 승려 | 노년 civ: A26 0.30; black: C14m_o2 0.30; shadow: C17m_n1 0.28 |
| Z_monk_3 | 68 | m | monk | bald beard smile thin | 승려 |   |
| Z_monk_4 | 26 | f | monk | bald mole smile thin | 승려 | 중년  |
| Z_monk_5 | 44 | f | monk | bald smile | 승려 | 노년  |
| Z_monk_6 | 66 | f | monk | bald scowl smile | 승려 |   |
| Z_monk_7 | 8 | m | monk | bald smile | 승려 | 소년·소녀 civ: A07_n1 0.54; escort: C28_n1 0.50 |
| Z_monk_8 | 9 | f | monk | bald smile | 승려 | 소년·소녀  |
| Z_monk_9 | 26 | f | monk | pale thin | 아미파 무사 | 중년  |
| Z_porter_1 | 32 | m | porter | smile stubble thin | 짐꾼 | 중년 black: C14m_n2 0.30; shady: D12 0.27; sect: K_sect_zam1 0.33 |
| Z_porter_2 | 56 | m | porter | beard smile | 짐꾼 |   |
| Z_shadow_1 | 46 | m | shadow | beard thin | 살수 | 노년 civ: A25 0.28; sect: K_sect_elm_6 0.38 |
| Z_shadow_2 | 66 | m | shadow | mustache scowl thin | 살수 |   |
| Z_shadow_3 | 26 | f | shadow | braid bun scowl thin | 단검을 쥔 여살수 | 중년 sect: K_sect_zaf1 0.31 |
| Z_shadow_4 | 32 | m | shadow | braid scowl | 비수를 두른 살수 | 중년  |
| Z_shadow_5 | 18 | m | shadow |  | 비수를 쥔 어린 살수 | 중년 gov: Z_gov_18 0.28 |
| Z_shady_1 | 26 | m | shady | smile thin topknot | 하오문 | 중년 black: Z_black_15 0.28; sect: K_sect_zam3 0.26 |
| Z_shady_2 | 25 | f | shady | bun smile | 하오문 | 중년 civ: A23 0.26; sect: K_sect_zaf1 0.25; gov: Z_gov_17 0.33 |
| Z_shady_3 | 43 | f | shady | fat thin | 하오문 | 노년 shady: D12_n4 0.26 |
| Z_shady_4 | 50 | f | shady | fat scar smile | 하오문 | 노년 shady: D12_n4 0.30 |
| Z_shady_5 | 66 | f | shady | bun smile thin | 하오문 |   |
| Z_shady_6 | 12 | m | shady | bun messy smile thin | 하오문 | 청년 civ: Z_civ_47 0.32 |
| Z_shady_7 | 14 | m | shady | smile | 몽둥이를 멘 골목대장 | 청년  |
| Z_shady_8 | 31 | f | shady | smile | 잔을 든 루주 | 중년  |
| Z_shady_9 | 21 | f | shady | messy smile | 단도를 돌리는 소매치기 | 중년  |
| Z_smith_1 | 27 | m | smith | muscle smile square | 대장장이 | 중년  |
| Z_smith_2 | 44 | m | smith | bald beard fat scar | 대장장이 | 노년 civ: A27 0.38; black: C15_s4 0.46; sect: K_sect_hdm_n2 0.34; gov: C29_n3 0.42 |
| Z_smith_3 | 32 | f | smith |  | 대장장이 | 중년  |
| Z_steward_1 | 27 | m | steward | smile topknot | 집안일 보는 사람 | 중년  |
| Z_steward_2 | 47 | m | steward | smile | 집안일 보는 사람 | 노년 gov: Z_gov_8 0.27 |
| Z_tang_1 | 7 | f | sect | braid smile thin | 당가의 어린 계집아이 | 소년·소녀  |
| Z_village_1 | 57 | m | village | beard muscle mustache smile topknot | 마을 어른 |   |
| Z_village_2 | 66 | m | village | beard longface pale tall thin | 마을 어른 |   |
| Z_village_3 | 72 | m | village | bald mustache short smile | 마을 어른 |   |
| Z_village_4 | 58 | m | village | beard fat muscle square topknot | 마을 어른 |   |
| Z_village_5b | 68 | m | village | beard smile stubble | 마을 어른 |   |
| Z_village_6 | 72 | m | village | bald muscle mustache topknot | 고을의 원로 |   |
