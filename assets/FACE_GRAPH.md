# 얼굴 성장 그래프

`python scripts/assets/gen_face_graph.py`가 만든다. 그림마다 나이·성별·부류(직업·길)·얼굴 특징, 그리고 다음 나이 단계로 자랄 때 길마다 가장 닮은 그림.
점수 1.00 = 같은 사람으로 그린 성장판. 0.6 미만은 닮은 그림이 없다는 뜻(성장판을 그려야 할 자리).

| 그림 | 나이 | 성별 | 부류 | 특징 | 설명 | 다음 단계로 (부류: 그림 점수) |
|---|---|---|---|---|---|---|
| A01 | 6 | m | civ | bald bun thin | 유년·남·빈천 | 소년·소녀 civ: A08_3 0.21; shadow: C16_n2 0.30; escort: C28 0.20 |
| A01_3 | 5 | m | civ | dark messy | 가난한 집 사내아이 | 소년·소녀  |
| A01_n1 | 8 | m | civ | dark smile thin | 가난한 집 사내아이 | 소년·소녀 civ: A08_3 0.43; escort: C28 0.27 |
| A02 | 6 | m | civ | smile thin | 유년·남·평민 | 소년·소녀 civ: A09_2 0.15 |
| A02_2 | 6 | m | civ | fat thin | 평민 집 사내아이 | 소년·소녀 civ: A08_2 0.27; shady: E04_s1 0.18; shadow: C16_n3 0.21; escort: C28_n4 0.18 |
| A02_n1 | 9 | m | civ | fat smile | 평민 집 사내아이 | 소년·소녀 civ: A08_2 0.42 |
| A03 | 6 | m | civ | fat pale topknot | 유년·남·부귀 | 소년·소녀 civ: A08_2 0.35 |
| A03_2 | 7 | m | civ | pale | 부잣집 도련님 | 소년·소녀 civ: A09 0.28; sect: K_sect_km_n2 0.26; escort: C28_n4 0.17 |
| A03_3 | 5 | m | civ | fat smile topknot | 부잣집 도련님 | 소년·소녀 civ: A08_2 0.52 |
| A04 | 6 | f | civ | thin | 유년·여·빈천 | 소년·소녀 civ: C03_n2 0.56; shady: E04_n1 0.22; shadow: C16_n1 0.22 |
| A04_2 | 7 | f | civ | dark tall thin | 가난한 집 계집아이 | 소년·소녀 civ: C03_n2 0.29; shady: E04_n1 0.20 |
| A04_3 | 4 | f | civ | fat | 가난한 집 계집아이 | 소년·소녀 civ: C03_n2 0.21; sect: K_sect_g3f_n1 0.29 |
| A04_n1 | 8 | f | civ | roundface smile thin | 가난한 집 계집아이 | 소년·소녀 civ: C03_n2 0.32; shady: E04_n1 0.20; shadow: C16_n1 0.24; sect: K_sect_kf 0.21 |
| A05 | 6 | f | civ | fat smile | 유년·여·평민 | 소년·소녀 civ: A11_2 0.45; sect: K_sect_g3f_n1 0.37 |
| A05_2 | 6 | f | civ | braid fat smile | 평민 집 계집아이 | 소년·소녀 civ: A11_3 0.27; sect: K_sect_g3f_n1 0.34 |
| A05_3 | 9 | f | civ | braid scowl | 평민 집 계집아이 | 소년·소녀 civ: A11_3 0.32; shadow: C16_n1 0.20; sect: K_sect_kf_n2 0.18 |
| A05_n1 | 5 | f | civ | fat topknot | 평민 집 어린 계집아이 | 소년·소녀 civ: C03_n2 0.23; sect: K_sect_g3f_n1 0.27 |
| A06 | 6 | f | civ | fat tall | 유년·여·부귀 | 소년·소녀 civ: A11_2 0.21; sect: K_sect_g3f_n1 0.40 |
| A06_2 | 7 | f | civ | fat | 부잣집 아가씨 | 소년·소녀 civ: A11_2 0.52; sect: K_sect_g3f_n1 0.35 |
| A07 | 14 | m | civ | dark messy scar thin | 소년·남·빈천 | 청년 civ: A08_3_s2 0.34; black: C13_n2 0.24; shady: B29 0.18; shadow: C16 0.22; sect: K_sect_g3m_3 0.18; mart: D01 0.35; escort: C28_3 0.43 |
| A07_3 | 18 | m | civ | longhair scar tall thin | 가난한 집 소년 | 중년 civ: A27_n1 0.22; black: C14m_o1 0.38; shady: E05_n2 0.37; shadow: C17m_n2 0.46; sect: K_sect_hdm_n3 0.19; clan: C04_n4 0.16; mart: D03_n1 0.49; escort: B31_n1 0.39; gov: E06_n2 0.25 |
| A07_n1 | 13 | m | civ | bald smile | 가난한 소년 | 청년 black: C13_n11 0.39 |
| A08 | 14 | m | civ |  | 소년·남·평민 | 청년 civ: A08_s2 1.00; clan: C04_n5 0.19; mart: C07 0.16 |
| A08_2 | 11 | m | civ | fat smile topknot | 평민 집 소년 | 청년 civ: A08_2_s2 1.00; shady: E04 0.25; sect: K_sect_g2m_n1 0.52; clan: C04_n5 0.16; mart: D01_n1 0.40; escort: B31_n2 0.23 |
| A08_2_s2 | 21 | m | civ | fat smile topknot | 평민 집 소년 — 21세로 자란 같은 사람 | 중년 black: C13_n8 0.15; shady: D12_n2 0.31; shadow: C18 0.15; sect: K_sect_dgm 0.20; mart: C08 0.18; gov: E06_n1 0.15 |
| A08_3 | 15 | m | civ | dark thin | 평민 집 소년 | 청년 civ: A08_3_s2 1.00; black: C13_n1 0.25; shady: B29 0.17; shadow: C16_o1 0.22; sect: K_sect_g2m_5 0.27; clan: C05_s2 0.23; mart: C07_n2 0.27; escort: C28_3 0.33; gov: C21_s2 0.19 |
| A08_3_s2 | 21 | m | civ | dark thin | 평민 집 소년 — 21세로 자란 같은 사람 | 중년 black: C14m_o1 0.23; shady: E05 0.20; sect: K_sect_g1m 0.17; mart: D03_n1 0.24; escort: C29_o1 0.16; gov: E06_n1 0.29 |
| A08_n1 | 14 | m | civ | tall thin topknot | 동네 소년 | 청년 civ: A08_n1_s2 1.00; black: C13_n10 0.34; shadow: C16_o1 0.25; sect: K_sect_g2m_3 0.41; clan: C05_s2 0.36; mart: C07_n2 0.22; escort: C28_3 0.28; gov: C21_s2 0.23 |
| A08_n1_s2 | 21 | m | civ | tall thin topknot | 동네 소년 — 21세로 자란 같은 사람 | 중년 civ: A27_n1 0.32; black: C14m_n2 0.35; shady: D12_n2 0.34; shadow: C17m_n2 0.17; sect: K_sect_g1m 0.26; mart: C07_n5 0.34; gov: E06_n1 0.43 |
| A08_s2 | 21 | m | civ |  | 소년·남·평민 — 21세로 자란 같은 사람 | 중년 shadow: C18 0.30; gov: A21 0.22 |
| A09 | 14 | m | civ | pale | 소년·남·부귀 | 청년 civ: A15_n1 0.37; black: C13_n10 0.26; shadow: C16_n4 0.20; sect: K_sect_g3m_2 0.19; clan: C04_n5 0.23; mart: C07 0.23; escort: B31_n3 0.17; gov: C21_s2 0.27 |
| A09_2 | 11 | m | civ | pale thin | 부잣집 도련님 | 청년 civ: A13_3 0.39; black: C13_n10 0.37; shadow: C16_n4 0.22; sect: K_sect_g3m_4 0.46; clan: C05_s2 0.19; mart: D05 0.16; escort: C28_3 0.30; gov: C21_s2 0.27 |
| A09_3 | 19 | m | civ | tall topknot | 부잣집 도련님 | 중년 civ: A27_n1 0.24; black: C13_n8 0.17; shady: D12_n2 0.28; shadow: C18 0.22; sect: K_sect_hdm_n3 0.15; clan: C05_s3 0.23; mart: C07_n5 0.26; escort: B31_n1 0.18; gov: A21 0.30 |
| A10 | 14 | f | civ | thin | 소년·여·빈천 | 청년 civ: A17_2 0.25; black: C14_3 0.23; shady: B30 0.30; shadow: C16f_n2 0.33; sect: K_sect_g2f_2 0.17; clan: C04_n6 0.31; mart: B32 0.18; gov: C19f 0.15 |
| A10_2 | 12 | f | civ | muscle scowl thin | 가난한 집 소녀 | 청년 civ: A16 0.20; black: C14 0.43; gov: B25 0.25 |
| A10_3 | 15 | f | civ | longhair ponytail tall thin | 가난한 집 소녀 | 청년 civ: A16_3 0.28; black: C14_3 0.25; shadow: C16f_n2 0.37; sect: K_sect_elf_2 0.20; clan: C04_n6 0.31; mart: C07_n6 0.44; gov: B25 0.20 |
| A11 | 14 | f | civ | braid narroweyes roundface smile | 소년·여·평민 | 청년 civ: A17_3 0.43; black: C14 0.18; shady: B30_n1 0.18; mart: D06 0.24 |
| A11_2 | 11 | f | civ | fat | 평민 집 소녀 | 청년 civ: A17_3 0.32; shady: E05_n3 0.40; sect: K_sect_g1f 0.18 |
| A11_3 | 15 | f | civ | braid dark smile | 평민 집 소녀 | 청년 civ: A22_n1 0.36; black: C13f_n4 0.31; shady: B30 0.19; shadow: C17 0.18; sect: K_sect_g3f 0.28; mart: C07f 0.31; escort: C28_n6 0.41 |
| A12 | 14 | f | civ | pale | 소년·여·부귀 | 청년 shady: B30 0.21; sect: K_sect_g3f_3 0.29; escort: C28_n7 0.16 |
| A12_2 | 11 | f | civ | smile | 부잣집 아가씨 | 청년 civ: A24_n1 0.21; shady: B30 0.35; sect: K_sect_g2f_2 0.17; clan: C04_n6 0.18; mart: B32 0.30; gov: C19f 0.17 |
| A12_3 | 19 | f | artist | pale tall | 부잣집 아가씨 | 중년 black: G10 0.31; shadow: C17_o2 0.28; sect: K_sect_hdf_n1 0.33; clan: C06 0.34; mart: C08f_n1 0.24; gov: C20f 0.18 |
| A13 | 22 | m | civ | tall thin | 청년·남·빈천 | 중년 civ: A27_n1 0.25; black: C14m_n2 0.45; shady: D12_n2 0.25; shadow: C17m_n2 0.25; sect: K_sect_hdm_n1 0.23; mart: D03_n1 0.27; escort: C29_n5 0.25; gov: E06_n1 0.44 |
| A13_2 | 22 | m | civ | smile thin | 청년·남·빈천 변형2 | 중년 civ: A27_n1 0.21; black: C14m_n2 0.36; shady: D12 0.31; shadow: C18 0.18; sect: K_sect_hdm_n1 0.27; escort: C29_n5 0.20; gov: E06_n1 0.30 |
| A13_3 | 22 | m | civ | roundface thin | 청년·남·빈천 변형3 | 중년 civ: A27_n1 0.18; shady: D12_n2 0.18; sect: K_sect_g1m 0.23; escort: C29_n5 0.17; gov: E06_n1 0.16 |
| A13_n1 | 23 | m | civ | messy smile | 젊은 어부 | 중년 black: C14m_n2 0.22; shady: D12 0.18; shadow: C18 0.39; mart: C07_n5 0.20; escort: B31_n1 0.18 |
| A14 | 22 | m | civ | muscle smile thickbrow topknot | 청년·남·평민 | 중년 black: C14m_o3 0.34; shady: D12 0.27; shadow: C18 0.28; sect: K_sect_dgm 0.34; clan: C05_s3 0.42; mart: C07_n5 0.34; escort: B31 0.28; gov: C20_o1 0.17 |
| A14_2 | 22 | m | civ | longhair muscle thin topknot | 청년·남·평민 변형2 | 중년 civ: A27_n1 0.15; black: C14m_o3 0.26; shady: E05_n2 0.38; sect: K_sect_dgm 0.35; clan: C05_s3 0.29; mart: C07_n5 0.29; escort: B31 0.21; gov: C20_o1 0.17 |
| A14_3 | 22 | m | civ | muscle roundface scowl tall | 청년·남·평민 변형3 | 중년 black: C14m 0.24; shady: E05 0.20; sect: K_sect_g1m_2 0.25; clan: C04_n4 0.25; mart: C08 0.21; escort: B31 0.30; gov: C20_o1 0.23 |
| A14_n1 | 24 | m | civ | smile square | 젊은 장정 | 중년 black: C14m_n2 0.19; shadow: C18 0.22; mart: D07 0.25; escort: C29_n5 0.18 |
| A15 | 22 | m | civ | longhair scowl tall | 청년·남·부귀 | 중년 civ: A27_n1 0.27; black: C14m_n2 0.20; shady: E05_n2 0.23; shadow: C18 0.21; sect: K_sect_hdm_n3 0.22; clan: C05_s3 0.23; mart: D03_n1 0.23; escort: B31_n1 0.23; gov: A21 0.31 |
| A15_2 | 22 | m | civ | narroweyes scowl square | 청년·남·부귀 변형2 | 중년 civ: A20 0.21; shady: E05_o1 0.18; sect: K_sect_g1m_2 0.20; escort: B31 0.16; gov: B24 0.29 |
| A15_3 | 22 | m | civ | fat topknot | 청년·남·부귀 변형3 | 중년 shady: D12_n2 0.22; sect: K_sect_g1m 0.20; mart: D07 0.18 |
| A15_n1 | 24 | m | civ | pale smile topknot | 부잣집 도령 | 중년 civ: A27_n1 0.29; shady: D12 0.23; shadow: C18 0.33; sect: K_sect_hdm_n3 0.21; clan: C05_s3 0.30; mart: C07_n5 0.21 |
| A16 | 22 | f | civ | thin | 청년·여·빈천 | 중년 civ: A24 0.36; black: G08 0.29; gov: C20f 0.17 |
| A16_2 | 22 | f | civ | braid longface smile thin | 청년·여·빈천 변형2 | 중년 black: C14_o1 0.20; shadow: C16f_n3 0.15; sect: K_sect_dgf_3 0.24 |
| A16_3 | 22 | f | civ | fat ponytail roundface thin | 청년·여·빈천 변형3 | 중년 civ: G03 0.34; black: G09 0.27; clan: C04f_n2 0.23; mart: C08f_n1 0.29 |
| A17 | 22 | f | civ | bun roundface | 청년·여·평민 | 중년 shadow: C16f_n3 0.27; sect: K_sect_dgf_3 0.22 |
| A17_2 | 22 | f | civ | narroweyes roundface smile thin | 청년·여·평민 변형2 | 중년 civ: A18_3 0.17; shadow: C16f_n3 0.20; sect: K_sect_dgf 0.18; mart: C08f_n1 0.19; gov: C20f 0.40 |
| A17_3 | 22 | f | civ | braid fat roundface | 청년·여·평민 변형3 | 중년 civ: A18_3 0.40; black: G09 0.40; clan: C04f_n2 0.35 |
| A18 | 22 | f | civ | scowl tall | 청년·여·부귀 | 중년 civ: G03 0.16; black: G10 0.36; shadow: C17_o2 0.28; sect: K_sect_hdf_n1 0.30; clan: C06 0.37; mart: C08f_n1 0.21; gov: C20f 0.20 |
| A18_2 | 22 | f | civ | fat | 청년·여·부귀 변형2 | 중년 civ: G03 0.60; black: G09 0.52; clan: C04f_n2 0.40; mart: C08f_n1 0.17; gov: C20f 0.17 |
| A18_3 | 38 | f | civ | fat narroweyes roundface smile | 청년·여·부귀 변형3 | 노년 civ: A30_n1 0.34; shady: D12_n4 0.27; shadow: C18f 0.21; gov: C21f 0.37 |
| A19 | 62 | m | civ | buckteeth stubble thin | 장년·남·빈천 |   |
| A20 | 42 | m | civ | beard smile topknot | 장년·남·평민 | 노년 civ: A27_n2 0.32; black: C15_n1 0.21; sect: K_sect_hdm 0.20; clan: C06m_n1 0.22; mart: C09 0.23; escort: C29_n7 0.20; gov: B24_n2 0.24 |
| A21 | 42 | m | gov | beard scowl tall | 장년·남·부귀 | 노년 civ: A25_n2 0.20; black: C13_s4 0.19; shadow: C17m_n4 0.27; sect: K_sect_elm_n1 0.32; clan: C05_n1 0.26; mart: D02_n1 0.24; escort: C29_n7 0.45; gov: B24_n2 0.17 |
| A22 | 42 | f | civ | dark scar thin | 장년·여·빈천 | 노년 civ: A28_n2 0.57; black: C13f_s4 0.34; shady: D12_n4 0.22; mart: D04_n2 0.23 |
| A22_n1 | 26 | f | civ | braid dark tall | 빨래하는 아낙 | 중년 civ: G03 0.18; shadow: C17_o2 0.21; sect: K_sect_hdf_n1 0.24; clan: C06 0.29; mart: C08f_n1 0.18; escort: C29f 0.18 |
| A23 | 42 | f | civ | bun fat | 장년·여·평민 | 노년 civ: A30_n1 0.53; shady: D12_n4 0.21; shadow: C18f 0.30; mart: C09f 0.18; gov: C21f 0.50 |
| A23_n1 | 28 | f | civ | bun smile | 장터 아낙 | 중년 black: G10 0.26; shadow: C16f_n3 0.54; sect: K_sect_hdf_n1 0.36; clan: C04f_n2 0.28; gov: C20f 0.18 |
| A24 | 42 | f | civ | fat scowl thin | 장년·여·부귀 | 노년 civ: A30_n1 0.21; shady: D12_n4 0.42; gov: C21f 0.42 |
| A24_n1 | 30 | f | civ | bun pale smile | 포목점 안주인 | 중년 shadow: C16f_n3 0.29; sect: K_sect_hdf_n1 0.29; clan: C04f_n2 0.35 |
| A25 | 68 | m | civ | beard thin | 노년·남·빈천 |   |
| A25_n1 | 72 | m | civ | bald beard dark narroweyes stubble thin | 가난한 늙은 뱃사공 |   |
| A25_n2 | 70 | m | civ | bald beard mustache tall thin | 마을 노인 |   |
| A25_n3 | 64 | m | civ | bald beard narroweyes short | 가난한 노인 |   |
| A26 | 68 | m | civ | bald smile thin topknot | 노년·남·평민 |   |
| A26_n1 | 66 | m | civ | beard fat roundface smile | 마을 할아버지 |   |
| A26_n2 | 66 | m | civ | thin | 바둑 두는 노인 |   |
| A27 | 68 | m | civ | beard fat | 노년·남·부귀 |   |
| A27_n1 | 46 | m | civ | mustache pale tall thin | 부유한 늙은 지주 | 노년 civ: A26_n2 0.30; black: C15_n2 0.23; shadow: C17m_n3 0.21; sect: K_sect_elm_2 0.21; clan: C05 0.23; escort: C29_n4 0.26; gov: B24_n2 0.25 |
| A27_n2 | 70 | m | civ | beard fat | 부잣집 노인 |   |
| A28 | 68 | f | civ | narroweyes thin | 노년·여·빈천 |   |
| A28_n1 | 70 | f | civ | dark muscle scar scowl | 가난한 노파 |   |
| A28_n2 | 70 | f | civ | scar thin | 가난한 노파 |   |
| A29 | 68 | f | civ | bun smile | 노년·여·평민 |   |
| A29_n1 | 64 | f | civ | short smile | 국숫집 할머니 |   |
| A29_n2 | 66 | f | civ | bun smile | 할머니 |   |
| A30 | 68 | f | civ | longface thin | 노년·여·부귀 |   |
| A30_n1 | 66 | f | civ | bun fat smile | 부잣집 노마님 |   |
| B01 | 40 | m | farm | muscle square stubble | 농부·남 | 노년 civ: A19 0.24; sect: K_sect_elm 0.18; clan: C05_n1 0.27; mart: C09 0.16 |
| B01_s2 | 22 | m | farm | dark | 농부·남 청년 | 중년 sect: K_sect_g1m 0.17; mart: D07 0.17; escort: C29_n5 0.15 |
| B01_s4 | 66 | m | farm | beard dark thin | 농부 남 노년 |   |
| B02 | 24 | f | farm | dark scar | 농부·여 | 중년 civ: A22 0.59; clan: C04f_n2 0.17; escort: C29f 0.19 |
| B02_n1 | 19 | f | farm | braid smile | 농가 처녀 | 중년 black: C14_o1 0.18; shadow: C16f_n3 0.18; sect: K_sect_dgf_3 0.19 |
| B02_n2 | 44 | f | farm | bun dark thin | 농부 아낙 | 노년 sect: K_sect_hdf_n2 0.16; clan: C05f 0.32 |
| B02_n3 | 50 | f | farm | fat smile | 농가 아주머니 | 노년 civ: A30_n1 0.30; shady: D12_n4 0.39; gov: C21f 0.34 |
| B02_n4 | 50 | f | farm | braid scar tall thin | 농가 할머니 | 노년 civ: A28_n2 0.43; black: C13f_n1 0.30; sect: K_sect_elf 0.25; clan: C05f 0.30; mart: D04_n1 0.38 |
| B02_s2 | 22 | f | farm | braid mole | 농부 여 청년 | 중년 civ: A22 0.15; clan: C04f_n2 0.21 |
| B02_s4 | 66 | f | farm | dark scar | 농부·여 노년 |   |
| B03 | 45 | m | fish | beard narroweyes thin | 어부·남 | 노년 civ: A25 0.33; black: C14m_o5 0.25; shady: D12_s4 0.20 |
| B03_n1 | 30 | m | fish | beard dark longface stubble thin | 어부 | 중년 black: C14m_o1 0.21; shady: E05 0.18; sect: K_sect_hdm_n1 0.16; mart: D03_n1 0.23; escort: C29_o1 0.22; gov: E06_n1 0.20 |
| B03_s2 | 24 | m | fish | messy muscle scar | 사공·어부 남 청년 | 중년 black: C14m_o1 0.35; shadow: C17m_n2 0.23; mart: D03_n1 0.17; escort: C29_n5 0.18 |
| B04 | 30 | f | fish | thin | 어부·여 | 중년 civ: A22 0.31; black: G10 0.17; clan: C06 0.24; mart: C08f_n1 0.29; gov: C20f 0.24 |
| B05 | 35 | m | hunt | scar tall | 사냥꾼·남 | 노년 black: C13_s4 0.23; shadow: C17m_n4 0.18; mart: D02_n1 0.25 |
| B05_s2 | 23 | m | hunt | thin | 사냥꾼·남 청년 | 중년 civ: A27_n1 0.18; black: C14m_o1 0.32; shady: D12_n2 0.24; sect: K_sect_hdm_n1 0.29; mart: D03_n1 0.20; escort: C29_n5 0.17; gov: E06_n1 0.38 |
| B05_s4 | 64 | m | hunt | beard dark thin | 사냥꾼 남 노년 |   |
| B06 | 26 | f | hunt | braid | 사냥꾼·여 | 중년 black: G10 0.24 |
| B07 | 42 | m | herb | beard thin | 약초꾼·남 | 노년 civ: A26_n2 0.41; black: C13_s4 0.27; shady: D12_s4 0.22; shadow: C17m_n3 0.25; sect: K_sect_elm_n1 0.39; clan: C05 0.29; mart: D02_n1 0.24; escort: C29_n4 0.31; gov: B24_n2 0.24 |
| B07_n1 | 68 | m | herb | beard fat roundface smile | 약방 할아버지 |   |
| B07_n2 | 74 | m | herb | beard tall thin | 약방 할아버지 |   |
| B07_n3 | 66 | m | herb | mustache smile thin | 산속 약초꾼 |   |
| B07_n4 | 70 | m | herb | smile tall thin | 늙은 약초 의원 |   |
| B07_n5 | 66 | m | herb | beard bun thin | 약방 할아버지 |   |
| B07_n6 | 46 | m | herb | beard longface thin | 약방 주인 | 노년 civ: A26_n2 0.26; black: C13_s4 0.27; shadow: C17m_n3 0.19; sect: K_sect_dgm_4 0.32; clan: C05_n2 0.53; mart: D07_s4 0.19; escort: C29_n4 0.50 |
| B07_s2 | 22 | m | herb | dark smile thin | 약초꾼 남 청년 | 중년 civ: A27_n1 0.18; black: C14m_n2 0.36; shady: D12 0.28; shadow: C18 0.23; sect: K_sect_g1m 0.28; mart: C07_n5 0.29; escort: C29_o1 0.26; gov: E06_n1 0.29 |
| B07_s3 | 24 | m | herb | beard thin | 약초꾼·약방 남 중년 | 중년 civ: A27_n1 0.18; black: C14m_n2 0.25; shady: D12 0.32; shadow: C18 0.18; sect: K_sect_hdm_n1 0.49; clan: C05_s3 0.21; mart: D07 0.25; escort: C29_n5 0.25; gov: A21 0.32 |
| B08 | 18 | f | herb | braid | 약초꾼·여 | 중년 civ: A22 0.21; black: G10 0.20; shadow: C16f_n3 0.17; clan: C06 0.18; mart: C08f_n1 0.15 |
| B09 | 38 | m | smith | bald beard fat muscle scar | 대장장이·남 | 노년 black: C15_s4 0.27; sect: K_sect_dgm_3 0.29; mart: D07_n1 0.27; escort: C29_n1 0.29 |
| B09_n1 | 61 | m | smith | beard dark fat muscle scar smile | 대장간 영감 |   |
| B09_n2 | 70 | m | smith | bald eyepatch narroweyes scowl thin topknot | 대장간 영감 |   |
| B09_n3 | 66 | m | smith | beard braid fat smile | 늙은 대장장이 |   |
| B09_n4 | 50 | m | smith | mustache scar tall thin | 늙은 대장장이 | 노년 civ: A25_n2 0.16; black: C13_s4 0.24; shadow: C17m_n4 0.20; sect: K_sect_dgm_5 0.25; clan: C05 0.23; mart: D02_n1 0.21; escort: C29_n4 0.38 |
| B09_s2 | 22 | m | smith | fat messy muscle smile | 대장장이·남 청년 | 중년 black: C14m_n2 0.16; shady: D12_n2 0.29; shadow: C18 0.17; sect: K_sect_g1m 0.32; clan: C05_s3 0.21; mart: C08_o1 0.30; escort: C29_n5 0.27 |
| B09_s4 | 66 | m | smith | bald beard muscle narroweyes scar | 대장장이 남 노년 |   |
| B10 | 24 | f | smith | muscle smile | 대장장이·여 | 중년 civ: A22 0.15; black: C14_o1 0.19; shadow: C16f_n3 0.25; sect: K_sect_dgf_3 0.22; escort: C29f 0.21 |
| B11 | 30 | m | merchant | mustache smile thin | 상인·남 | 중년  |
| B11_n1 | 25 | m | merchant | smile | 젊은 상인 미남 | 중년 black: C14m_n2 0.24; shady: D12_n2 0.16; shadow: C18 0.41; sect: K_sect_hdm_n1 0.16; mart: C07_n5 0.19; escort: B31_n1 0.18; gov: A21 0.15 |
| B11_n2 | 42 | m | merchant | longface smile tall thin | 늙은 거상 | 노년 civ: A26_n2 0.41; black: C15_n2 0.38; shady: D12_s4 0.28; shadow: C17m_n3 0.28; sect: K_sect_elm_2 0.36; clan: C05 0.31; mart: D02_n1 0.21; escort: C29_n4 0.33; gov: B24_n2 0.25 |
| B11_n3 | 66 | m | merchant | beard longface smile thin | 늙은 거상 |   |
| B11_n4 | 62 | m | merchant | bald fat mustache smile thin | 늙은 행수 |   |
| B11_s3 | 46 | m | merchant | fat mustache thin | 상인·남 중년 | 노년 civ: A27_n2 0.40; black: C15_n1 0.26; sect: K_sect_hdm_n2 0.31; clan: C06m_n1 0.26; escort: C29_n3 0.15; gov: B24_n3 0.55 |
| B11_s4 | 66 | m | merchant | fat muscle mustache thin | 늙은 상인·거상 남 노년 |   |
| B12 | 45 | f | merchant | bun fat | 상인·여 | 노년 civ: A30_n1 0.44; shady: D12_n4 0.20; shadow: C18f 0.20; gov: C21f 0.52 |
| B12_n1 | 38 | f | merchant | bun fat smile | 상인 아낙 중년 | 노년 civ: A30_n1 0.52; shadow: C18f 0.28; sect: K_sect_hdf 0.21; gov: C21f 0.36 |
| B12_s2 | 26 | f | merchant | bun smile | 상인 여 청년 | 중년 civ: A23 0.21; black: G10 0.19; shadow: C16f_n3 0.43; sect: K_sect_hdf_n1 0.28; clan: C04f_n2 0.40 |
| B13 | 50 | m | inn | fat smile | 객잔·남 | 노년 civ: A27_n2 0.47; black: C15_n1 0.23; sect: K_sect_hdm_n2 0.34; clan: C06m_n1 0.22; escort: C29_n3 0.16; gov: B24_n3 0.37 |
| B13_n1 | 23 | f | inn | bun smile | 주막 딸·주모 처녀 | 중년 black: G10 0.28; shadow: C16f_n3 0.53; sect: K_sect_hdf_n1 0.27; clan: C04f_n2 0.24; gov: C20f 0.20 |
| B13_n2 | 42 | m | inn | beard smile tall | 객잔 주인 | 노년 civ: A25_n2 0.26; shadow: C17m_n4 0.32; sect: K_sect_elm_n1 0.38; clan: C05_n1 0.28; mart: D05_n1 0.32; escort: C29_n7 0.48; gov: B24_n2 0.17 |
| B13_n3 | 50 | m | inn | bald longface mustache smile tall thin | 객잔 주인 | 노년 civ: A25_n2 0.47; black: C14m_o4 0.36; shadow: C17m_n1 0.26; sect: K_sect_dgm_4 0.28; clan: C05_n2 0.39; escort: C29_n4 0.47 |
| B13_n4 | 62 | m | inn | bald mustache smile thin topknot | 늙은 객잔 주인 |   |
| B13_n5 | 68 | m | inn | fat stubble | 객잔 영감 |   |
| B13_n6 | 46 | m | inn | longface tall thin | 객잔 주인 | 노년 civ: A26_n2 0.41; black: C13_n13 0.34; shadow: C17m_n3 0.27; sect: K_sect_elm_2 0.33; clan: C05 0.40; escort: C29_n4 0.45; gov: B24_n2 0.19 |
| B13_n7 | 48 | m | inn | beard muscle smile square topknot | 객잔 주인 | 노년 civ: A26_n2 0.22; black: C14m_o4 0.21; shadow: C17m_n3 0.18; sect: K_sect_elm 0.45; clan: C05_n1 0.53; mart: C09 0.43; escort: C29_s4 0.37; gov: B24_n2 0.29 |
| B13_n8 | 70 | m | inn | bald smile | 객잔 주인 |   |
| B13_n9 | 45 | m | inn | fat mustache roundface thin topknot | 객잔 주인 | 노년 civ: A27_n2 0.34; black: C15_n1 0.21; sect: K_sect_hdm 0.29; clan: C06m_n1 0.17; gov: B24_n3 0.60 |
| B13_s2 | 24 | m | inn | fat roundface | 숙수·객잔 남 청년 | 중년 black: C13_n5 0.27; shady: E05 0.18; sect: K_sect_dgm 0.35; clan: C04_n4 0.23; mart: C08 0.21; escort: B31_3 0.17; gov: E06_s3 0.27 |
| B14 | 35 | f | inn |  | 객잔·여 | 노년 civ: A29_n1 0.15; shadow: C18f 0.25; gov: C19f_n1 0.16 |
| B14_n1 | 45 | f | inn | bun tall | 객잔 안주인 | 노년 civ: E08 0.18; shadow: C18f 0.30 |
| B14_s2 | 27 | f | inn | bun smile | 객잔 주인·여 청년 | 중년 black: G10 0.20; shadow: C16f_n3 0.47; sect: K_sect_hdf_n1 0.28; clan: C04f_n2 0.29; mart: C08f_n1 0.15 |
| B15 | 45 | m | craft | narroweyes | 장인·남 | 노년 civ: A25_n3 0.26; gov: B24_n3 0.17 |
| B15_s2 | 23 | m | craft | dark narroweyes thin | 장인·남 청년 | 중년 civ: A27_n1 0.17; black: C14m_n2 0.33; shady: D12 0.24; sect: K_sect_hdm_n1 0.25; mart: D03_n1 0.31; escort: C29_n5 0.19; gov: E06_n1 0.21 |
| B16 | 28 | f | craft | bun pale thin | 장인·여 | 중년 civ: A22 0.31; shadow: C16f_n3 0.21; sect: K_sect_dgf 0.21; clan: C04f_n2 0.23; mart: C08f_n1 0.28 |
| B17 | 25 | m | artist | thin | 예인·남 | 중년 shady: E05 0.18 |
| B18 | 19 | f | artist | smile | 예인·여 | 중년  |
| B18_n1 | 24 | f | artist | bun tall | 기루 기녀 | 중년 black: G10 0.22; shadow: C17_o2 0.40; sect: K_sect_hdf_n1 0.52; clan: C06 0.21; mart: C08f_n1 0.17 |
| B18_n2 | 30 | f | artist | bun roundface smile | 기루 기녀 | 중년 civ: A18_3 0.25; black: C13f_n3 0.19; clan: C04f_n2 0.22; escort: C29f 0.21 |
| B19 | 20 | m | troupe | muscle smile | 광대·남 | 중년  |
| B20 | 17 | f | troupe |  | 광대·여 | 중년 shadow: C17_o2 0.16 |
| B21 | 60 | m | geo | mustache narroweyes thin | 풍수가·남 |   |
| B21f | 50 | f | geo | bun longface thin | 풍수가·여 | 노년 civ: A30 0.37; shadow: C18f 0.19; sect: K_sect_elf 0.26; clan: C05f 0.26; mart: D04 0.34 |
| B22 | 30 | m | scholar | beard pale thin | 선비·남 | 중년 civ: A27_n1 0.38; black: C14m_o1 0.20; shady: D12_n2 0.28; sect: K_sect_hdm_n1 0.44; clan: C05_s3 0.20; mart: D03_n1 0.24; escort: C29 0.21; gov: A21 0.28 |
| B22_n1 | 38 | m | scholar | beard tall | 서당 훈장 | 노년 civ: A25_n2 0.22; shadow: C17m_n4 0.26; sect: K_sect_elm_n1 0.30; clan: C05_n3 0.25; mart: D05_n1 0.23; escort: C29_n7 0.40; gov: B24_n2 0.16 |
| B22_n2 | 72 | m | scholar | beard smile thin | 서원의 늙은 선비 |   |
| B22_n3 | 23 | m | scholar | pale smile topknot | 젊은 선비 | 중년 shady: D12 0.21; shadow: C18 0.25; gov: E06_n1 0.17 |
| B22_n4 | 48 | m | scholar | beard fat roundface short thin topknot | 서당 훈장 | 노년 civ: A26_n1 0.40; black: C15_s4 0.20; shady: D12_s4 0.16; shadow: C17m_n3 0.20; sect: K_sect_hdm 0.34; clan: C06m_n1 0.19; mart: C09 0.17; escort: C29_n3 0.15; gov: B24_n3 0.46 |
| B22_n5 | 44 | m | scholar | longface tall thin topknot | 서당 훈장 | 노년 civ: A26_n2 0.39; black: C13_n13 0.33; shadow: C17m_n3 0.29; sect: K_sect_elm_2 0.49; clan: C05_n2 0.31; mart: D02_n1 0.18; escort: C29_n4 0.39; gov: B24_n2 0.33 |
| B22_s3 | 46 | m | scholar | beard scowl thin | 선비·훈장 남 중년 | 노년 civ: A19 0.22; black: C13_s4 0.31; sect: K_sect_elm_n1 0.20; clan: C05_n2 0.31; mart: D07_s4 0.16; escort: C29_n4 0.26 |
| B22_s4 | 68 | m | scholar | beard thin | 늙은 선비·훈장 남 노년 |   |
| B23 | 28 | f | scholar | bun | 선비·여 | 중년 black: G10 0.28; shadow: C16f_n3 0.45; sect: K_sect_hdf_n1 0.39; clan: C04f_n2 0.26 |
| B24 | 38 | m | gov | beard scowl square | 군관·남 | 노년 gov: B24_s4 1.00 |
| B24_n2 | 64 | m | gov | beard mustache tall thin topknot | 늙은 관군 장수 |   |
| B24_n3 | 62 | m | gov | fat mustache roundface thin | 늙은 지현 |   |
| B24_s2 | 26 | m | gov | dark longface narroweyes scar tall | 군관·관군 백호 남 청년 | 중년 shadow: C17m_n2 0.19; escort: B31_n1 0.24; gov: B24 1.00 |
| B24_s4 | 60 | m | gov | beard fat muscle mustache scar scowl square | 늙은 무관·천호 남 노년 |   |
| B25 | 26 | f | gov | muscle scar tall | 군관·여 | 중년 civ: A22 0.32; black: C14_o1 0.27; clan: C06 0.23; mart: C08f_n1 0.20; escort: C29f 0.22 |
| B26 | 28 | m | gov | pale smile thin | 환관·남 | 중년 civ: A27_n1 0.34; black: C14m_n2 0.27; shady: E05_n2 0.29; shadow: C18 0.30; sect: K_sect_hdm_n1 0.19; mart: D03_n1 0.20; gov: E06_n2 0.22 |
| B27 | 44 | m | med | beard smile | 의원·남 | 노년 civ: A27_n2 0.22; black: C14m_o5 0.25; shady: D12_s4 0.20; sect: K_sect_hdm 0.17; clan: C05_n3 0.23; mart: D05_n1 0.33; escort: C29_n7 0.21; gov: B24_n2 0.17 |
| B27_n1 | 20 | f | med | braid longhair smile thin | 약방 딸 | 중년 shadow: C16f_n3 0.22; clan: C04f_n2 0.18; mart: C08f_n1 0.17 |
| B27_n2 | 28 | m | med | beard muscle square tall | 젊은 떠돌이 의원 | 중년 black: C14m_o3 0.32; shady: E05_n2 0.24; shadow: C17m_n2 0.15; sect: K_sect_g1m_2 0.25; clan: C05_s3 0.43; mart: C07_n3 0.24; escort: B31 0.39; gov: A21 0.17 |
| B27_n3 | 50 | m | med | bald beard fat smile | 마을 의원 | 노년 civ: A25_n3 0.35; black: C15_s4 0.20; shadow: C17m_n1 0.15; sect: K_sect_hdm_n2 0.44; mart: D03 0.30; escort: C29_n3 0.34; gov: B24_n3 0.22 |
| B27_n4 | 62 | f | med | bun fat short smile | 늙은 여의원 |   |
| B27_n5 | 66 | m | med | longface mustache tall thin | 늙은 의원 |   |
| B27_n6 | 22 | m | med | pale topknot | 의원 제자 | 중년 shady: D12_n2 0.17; shadow: C18 0.16; sect: K_sect_g1m 0.33; mart: C08_o1 0.40 |
| B27_n7 | 25 | m | med | roundface | 의원 제자 | 중년 shady: E05_n2 0.22; shadow: C18 0.24; sect: K_sect_g1m_2 0.16; mart: D03_n1 0.16; escort: C29 0.21 |
| B27_s2 | 26 | m | med | thin topknot | 의원·약문 제자 남 청년 | 중년 black: C14m_n2 0.31; shady: D12 0.30; shadow: C18 0.20; sect: K_sect_hdm_n1 0.39; mart: C07_n5 0.34; gov: E06_n1 0.20 |
| B27_s3 | 44 | m | med | beard thin | 의원·남 중년 | 노년 civ: A26_n2 0.47; black: C14m_o4 0.25; shady: D12_s4 0.24; shadow: C17m_n3 0.24; sect: K_sect_elm_n1 0.40; clan: C05 0.31; mart: D05_n1 0.25; escort: C29_n4 0.30; gov: B24_n2 0.33 |
| B27_s4 | 68 | m | med | beard smile | 늙은 의원 남 노년 |   |
| B28 | 32 | f | med | thin | 의원·여 | 중년 black: G10 0.17; shadow: C16f_n3 0.21; sect: K_sect_dgf 0.34; mart: C08f_n1 0.25; gov: C20f 0.23 |
| B28_s3 | 46 | f | med | thin | 의원 여 중년 | 노년 civ: E08 0.31; black: C13f_n1 0.19; sect: K_sect_hdf_n2 0.28; clan: C05f_n1 0.38; mart: D04_n1 0.25; gov: C19f_n1 0.17 |
| B29 | 24 | m | shady | messy thin | 도둑·남 | 중년 civ: A27_n1 0.21; black: C14m_o1 0.24; shady: D12_n2 0.20; escort: C29_o1 0.27 |
| B29_n1 | 40 | m | shady | bald fat | 도박장 왈패 | 노년 civ: A25_n2 0.25; black: C14m_o4 0.23; shadow: C17m_n1 0.26; sect: K_sect_hdm_n2 0.25; clan: C05_n1 0.19; mart: D07_s4 0.18 |
| B29_n2 | 19 | m | scholar | pale smile thin topknot | 젊은 사기꾼 | 중년 shady: D12 0.22 |
| B30 | 20 | f | shady | smile | 도둑·여 | 중년 black: G10 0.20; shadow: C16f_n3 0.37; clan: C06 0.18 |
| B30_n1 | 27 | f | shady | bun roundface smile | 하오문 정보원 | 중년 civ: G03 0.17; black: G10 0.21; shadow: C16f_n3 0.40; sect: K_sect_hdf_n1 0.17; clan: C04f_n2 0.24; gov: C20f 0.17 |
| B31 | 40 | m | escort | beard muscle | 표사·남 | 노년 civ: A25_n3 0.22; black: C15_n1 0.26; sect: K_sect_hdm 0.32; clan: C05_n3 0.32; mart: C09 0.59; gov: B24_n2 0.23 |
| B31_2 | 40 | m | escort | thickbrow topknot | 표사·남 변형2 | 노년 gov: B24_n2 0.16 |
| B31_3 | 40 | m | escort | bald muscle roundface scar scowl tall thin | 표사·남 변형3 | 노년 civ: A26 0.32; black: C15_s4 0.25; shadow: C17m_n1 0.21; sect: K_sect_hdm 0.28; clan: C05_n3 0.17; mart: D07_n1 0.32; gov: B24_n2 0.23 |
| B31_n1 | 44 | m | escort | longface mustache scar tall | 표두 | 노년 civ: A26_n2 0.23; black: C14m_o4 0.18; shadow: C17m_n4 0.23; sect: K_sect_elm_2 0.16; clan: C05_n3 0.16; mart: D02_n1 0.31; escort: C29_n4 0.27 |
| B31_n2 | 24 | m | escort | square stubble topknot | 젊은 표사 | 중년 shady: D12 0.20; shadow: C18 0.29; sect: K_sect_hdm_n3 0.23; clan: C05_s3 0.36; mart: C07_n5 0.19; escort: B31_n1 0.15 |
| B31_n3 | 22 | m | escort | longface smile | 젊은 표사 | 중년 shadow: C18 0.18 |
| B31_s2 | 24 | m | escort | beard dark muscle narroweyes thin | 표사 남 청년 | 중년 black: C13_n8 0.22; shady: D12_n2 0.21; sect: K_sect_g1m 0.33; clan: C05_s3 0.28; mart: C07_n5 0.36; escort: B31 1.00; gov: E06_n1 0.21 |
| B32 | 23 | f | mart | scowl | 무관·여 | 중년 civ: A22 0.16; black: G10 0.28; sect: K_sect_hdf_n1 0.18; clan: C06 0.21 |
| B32_2 | 18 | f | mart | roundface smile thin | 무관·여 변형2 | 중년 shadow: C16f_n3 0.15; sect: K_sect_dgf 0.20 |
| B32_3 | 22 | f | mart | narroweyes thin | 무관·여 변형3 | 중년 sect: K_sect_dgf_3 0.28; gov: C20f 0.21 |
| B32_n1 | 26 | f | mart | scar square | 여무사 | 중년 black: C14_o1 0.20 |
| C01 | 17 | m | tao | topknot | 구파일방·제자 | 중년 shadow: C18 0.20; sect: K_sect_g1m 0.29; mart: C08_o1 0.28 |
| C01_n1 | 22 | m | tao | tall topknot | 젊은 도사 | 중년 civ: A27_n1 0.22; shady: D12_n1 0.39; shadow: C18 0.30; sect: K_sect_hdm_n3 0.26; clan: C06m 0.32; mart: C07_n5 0.28; escort: B31_n1 0.23; gov: C20_o1 0.29 |
| C01_n2 | 28 | m | tao | beard roundface | 도사 | 중년 civ: A20 0.32; black: C14m_o3 0.23; shady: E05_o1 0.16; sect: K_sect_g1m_2 0.36; clan: C06m 0.20; escort: C29 0.41; gov: E06_s3 0.33 |
| C01f | 17 | f | tao | topknot | 구파일방·제자·여 | 중년  |
| C02 | 55 | m | tao | beard thin | 구파일방·고수 |   |
| C02f | 38 | f | tao | longface thin | 구파일방·고수·여 | 노년 civ: A30 0.30; sect: K_sect_elf 0.38; clan: C05f_n1 0.28; gov: C19f_n1 0.21 |
| C03 | 60 | m | beggar | messy smile | 구파일방·수장 |   |
| C03_n1 | 11 | m | civ | dark eyepatch scowl tall thin | 거지 사내아이 | 청년 civ: A13 0.22; black: C13_n2 0.18; sect: K_sect_g3m_5 0.19 |
| C03_n2 | 10 | f | civ | thin | 거지 계집아이 | 청년 civ: A17_2 0.40; black: C14_3 0.20; shady: B30 0.23; shadow: C16f_n2 0.31; sect: K_sect_g2f_2 0.26; clan: C06_n1 0.30; mart: B32_2 0.26 |
| C03f | 60 | f | beggar | buckteeth fat messy muscle roundface smile | 구파일방·수장·여 |   |
| C04 | 18 | m | clan | narroweyes ponytail scowl | 세가·제자 | 중년 mart: D03_n1 0.21 |
| C04_n1 | 20 | m | clan | longface topknot | 세가 방계 자제 남 청년 | 중년 sect: K_sect_g1m 0.29; mart: C08_o1 0.27 |
| C04_n2 | 34 | m | clan | beard muscle scowl topknot | 세가 호위무사 남 청년 | 중년 black: C14m_o3 0.37; shady: D12 0.19; shadow: C17m_n2 0.18; sect: K_sect_g1m 0.27; clan: C05_s3 0.55; mart: C08_o1 0.40; escort: C29_n5 0.39; gov: A21 0.28 |
| C04_n3 | 22 | f | clan | bun mole tall thin | 세가 여식 무사 청년 | 중년 shadow: C17_o2 0.24; sect: K_sect_dgf_3 0.41 |
| C04_n4 | 46 | m | clan | beard fat muscle scar scowl tall topknot | 세가 중년 무사 남 | 노년 civ: A27_n2 0.20; black: C15_n1 0.40; sect: K_sect_hdm 0.45; clan: C05_n3 0.40; mart: C09 0.31; escort: C29_n1 0.26; gov: B24_s4 0.38 |
| C04_n5 | 17 | m | clan | topknot | 세가 도련님 소년 | 중년 shady: D12_n2 0.16; shadow: C18 0.16; mart: D07 0.19 |
| C04_n6 | 16 | f | clan | longhair pale smile thin | 세가 아가씨 소녀 | 중년 civ: A22 0.20; black: G10 0.16; mart: C08f_n1 0.30; gov: C20f 0.23 |
| C04_n7 | 23 | m | clan | tall topknot | 세가 공자 | 중년 sect: K_sect_g1m 0.29; mart: C08_o1 0.35 |
| C04f | 18 | f | clan | narroweyes ponytail scowl smile thin | 세가·제자·여 | 중년 sect: K_sect_dgf_3 0.17; mart: C08f_n1 0.27; gov: C20f 0.25 |
| C04f_n1 | 28 | f | clan | bun tall thin | 세가의 안주인 | 중년 shadow: C16f_n3 0.29; sect: K_sect_hdf_n1 0.42; mart: C08f_n1 0.27; gov: C20f 0.20 |
| C04f_n2 | 46 | f | clan | bun fat smile | 세가의 부인 | 노년 civ: A30_n1 0.51; shadow: C18f 0.21; sect: K_sect_hdf 0.19; gov: C21f 0.37 |
| C04f_n3 | 25 | f | clan | braid bun thin | 세가의 여무인 | 중년 shadow: C16f_n3 0.17; sect: K_sect_dgf 0.24 |
| C05 | 60 | m | clan | thin | 세가·고수 |   |
| C05_n1 | 67 | m | clan | beard muscle square tall topknot | 세가의 원로 |   |
| C05_n2 | 72 | m | clan | beard longface mustache scowl thin | 세가의 원로 |   |
| C05_n3 | 70 | m | clan | beard muscle tall topknot | 세가의 가주 |   |
| C05_o1 | 42 | m | clan | beard square topknot | 세가 무사대주 | 노년 clan: C05_n3 0.18; mart: D07_s4 0.27; escort: C29_n7 0.19 |
| C05_s2 | 30 | m | clan | mustache thin topknot | 세가 총관 남 청년 | 중년 civ: A27_n1 0.21; black: C13_n8 0.24; shady: D12 0.45; sect: K_sect_g1m 0.46; clan: C05_s3 1.00; mart: C07_n5 0.32; gov: E06_n1 0.26 |
| C05_s3 | 46 | m | clan | beard muscle square topknot | 세가 총관 남 중년 | 노년 civ: A26_n2 0.20; black: C13_n13 0.16; shadow: C17m_n3 0.22; sect: K_sect_elm 0.39; clan: C05 1.00; mart: C09 0.38; escort: C29_n7 0.33; gov: B24_n2 0.26 |
| C05f | 60 | f | clan | bun thin | 세가·고수·여 |   |
| C05f_n1 | 66 | f | clan | bun thin | 세가의 노부인 |   |
| C06 | 50 | f | clan | tall | 세가·수장 | 노년 civ: E08 0.30; shadow: C18f 0.23; gov: C19f_n1 0.25 |
| C06_n1 | 32 | f | clan | bun tall thin | 세가 여가주 | 중년 shadow: C17_o2 0.37; sect: K_sect_dgf_3 0.35; mart: C08f_n1 0.29 |
| C06m | 50 | m | clan | beard tall | 세가·수장·남 | 노년 civ: A25_n2 0.21; black: C15_n2 0.26; shadow: C17m_n4 0.28; sect: K_sect_hdm 0.34; clan: C05_n3 0.37; mart: C09 0.34; escort: C29_n7 0.44; gov: B24_n2 0.45 |
| C06m_n1 | 56 | m | clan | beard fat muscle scowl square thickbrow | 세가 가주 |   |
| C07 | 25 | m | mart | beard | 연합·제자 | 중년 civ: A20 0.15; black: C13_n8 0.16; shady: D12_n2 0.21; shadow: C18 0.21; sect: K_sect_hdm_n1 0.35; clan: C05_s3 0.24; mart: D07 0.30; escort: C29_n5 0.34; gov: A21 0.40 |
| C07_n1 | 22 | m | mart | dark muscle topknot | 무가·무관 제자 남 청년 | 중년 black: C14m_o3 0.16; shady: D12 0.18; shadow: C18 0.20; sect: K_sect_g1m 0.38; clan: C05_s3 0.34; mart: C07_n5 0.46; escort: C29_n5 0.20 |
| C07_n2 | 30 | m | mart | beard longhair scar thin | 낭인 무사 남 청년 | 중년 black: C14m_o1 0.34; shadow: C17m_n2 0.22; sect: K_sect_hdm_n1 0.30; mart: D07 0.27; escort: C29_n5 0.27; gov: E06_n1 0.17 |
| C07_n3 | 43 | m | mart | bald beard fat muscle square | 중년 무인 남 | 노년 civ: A25_n3 0.18; black: C15_s4 0.23; sect: K_sect_hdm 0.19; clan: C06m_n1 0.22; mart: D07_n1 0.29; escort: C29_n3 0.34 |
| C07_n4 | 24 | f | mart | bun muscle scar thickbrow | 여무인 청년 | 중년 black: C14_o1 0.18; sect: K_sect_dgf 0.28 |
| C07_n5 | 48 | m | mart | dark muscle mustache scowl tall thin topknot | 무가 사범 남 중년 | 노년 civ: A26_n2 0.38; black: C13_n13 0.32; shadow: C17m_n3 0.28; sect: K_sect_elm_2 0.47; clan: C05_n1 0.34; mart: D02_n1 0.21; escort: C29_n7 0.32; gov: B24_n2 0.31 |
| C07_n6 | 21 | f | mart | longhair ponytail tall thin | 여무인 청년 | 중년 mart: C08f_n1 0.34 |
| C07_n7 | 27 | m | mart | longhair muscle smile stubble tall | 낭인 미남 | 중년 civ: A27_n1 0.16; black: C14m_o3 0.20; shady: E05_n2 0.22; shadow: C17m_n2 0.24; sect: K_sect_hdm_n3 0.24; clan: C05_s3 0.26; mart: C07_n5 0.31; escort: B31_n1 0.26; gov: A21 0.19 |
| C07_n8 | 24 | m | mart | messy muscle tall | 젊은 무사 | 중년  |
| C07f | 25 | f | mart | braid | 연합·제자·여 | 중년 black: G10 0.22; shadow: C16f_n3 0.28 |
| C08 | 40 | m | mart | eyepatch fat scar | 연합·고수 | 노년 black: C14m_o5 0.19; gov: B24_n3 0.19 |
| C08_o1 | 42 | m | mart | beard muscle pale tall topknot | 무림맹 대주 | 노년 sect: K_sect_dgm_4 0.49; clan: C05_n1 0.41; mart: D07_s4 0.21; escort: C29_n7 0.38 |
| C08f | 30 | f | mart | eyepatch fat muscle scar | 연합·고수·여 | 중년 civ: G03 0.26; black: C14_o1 0.28; shadow: C17_o2 0.15; clan: C04f_n2 0.31; escort: C29f 0.21 |
| C08f_n1 | 36 | f | mart | ponytail tall thin | 문파 여사부 | 노년 civ: E08 0.41; clan: C05f 0.23 |
| C09 | 58 | m | mart | beard muscle | 연합·수장 |   |
| C09f | 58 | f | mart | bun muscle square | 연합·수장·여 |   |
| C10 | 22 | m | demon | bald thin | 사교·제자 | 중년 black: C14m_n2 0.27; shady: B29_n1 0.25; sect: K_sect_hdm_n1 0.28; mart: C07_n5 0.19; gov: E06_n2 0.36 |
| C10_n1 | 22 | m | demon | thin | 마교 교도 | 중년 civ: A27_n1 0.18; black: C14m_n2 0.33; shady: D12 0.30; shadow: C17m_n2 0.23; sect: K_sect_hdm_n1 0.26; mart: D03_n1 0.21; escort: C29_n5 0.19; gov: E06_n1 0.31 |
| C10_n10 | 25 | m | demon | eyepatch longhair messy scar scowl smile thin | 마교 교도, 광신도 (Gemini) | 중년 black: C14m_o1 0.29; shady: E05_n2 0.31; shadow: C17m_n2 0.23; sect: K_sect_hdm_n3 0.30; clan: C04_n4 0.20; mart: C08 0.33; escort: B31_n1 0.22; gov: E06_n2 0.38 |
| C10_n11 | 63 | m | demon | bald beard scar scowl smile tall thin | 늙은 마교 교도, 마른 대머리 (Gemini) |   |
| C10_n12 | 60 | m | demon | bald fat ponytail scar scowl smile | 늙은 마교 교도, 뚱뚱 (Gemini) |   |
| C10_n13 | 67 | m | demon | narroweyes scar scowl smile thin | 늙은 마교 교도, 작은 노인 (Gemini) |   |
| C10_n14 | 58 | m | demon | muscle scar scowl smile square | 늙은 마교 교도, 근육 흉터 (Gemini) |   |
| C10_n15 | 72 | m | demon | beard scar scowl smile thin | 늙은 마교 교도, 긴 백발 (Gemini) |   |
| C10_n16 | 56 | m | demon | eyepatch scar scowl smile stubble | 늙은 마교 교도, 외눈 안대 (Gemini) |   |
| C10_n17 | 8 | m | demon | bald scowl thin | 마교 아이, 교도 자식 (Gemini) | 소년·소녀 civ: A08_3 0.19; shadow: C16_n2 0.29; escort: C28 0.18 |
| C10_n18 | 11 | m | demon | fat scowl topknot | 마교 소년, 통통 (Gemini) | 청년 civ: A08_2_s2 0.49; sect: K_sect_g3m_2 0.42; mart: D01_n1 0.41; escort: B31_n2 0.23; gov: B26 0.16 |
| C10_n19 | 14 | m | demon | scowl tall thin | 마교 소년 수련생 (Gemini) | 청년 civ: A13 0.47; black: C13_n1 0.24; shadow: C17m 0.23; sect: K_sect_dgm_2 0.33; clan: C05_s2 0.18; mart: C07_n2 0.18; escort: C28_3 0.31; gov: C20 0.22 |
| C10_n2 | 19 | m | demon | scar scowl smile thin | 마교 교도 수련생, 마른 몸 (Gemini) | 중년 black: C14m_n2 0.33; shady: D12 0.18; shadow: C17m_n2 0.17; sect: K_sect_g1m 0.27; mart: D03_n1 0.19; gov: E06_n1 0.18 |
| C10_n20 | 13 | m | demon | messy | 마교 소년, 작은 (Gemini) | 청년 civ: A13_n1 0.19; sect: K_sect_g3m_2 0.20; escort: C28_3 0.17 |
| C10_n3 | 27 | m | demon | longface scowl tall thin | 마교 추살대, 키 큰 냉혈 | 중년 civ: A27_n1 0.17; black: C14m_n2 0.41; shady: D12_n2 0.20; shadow: C17m_n2 0.16; sect: K_sect_g1m 0.22; mart: C08_o1 0.19; escort: C29_n5 0.19; gov: E06_n1 0.38 |
| C10_n4 | 33 | m | demon | bald fat roundface | 마교 교도, 뚱뚱한 장사 | 중년 black: C13_n3 0.42; shady: B29_n1 0.47; shadow: C17m_o1 0.41; sect: K_sect_g1m_3 0.32; gov: E06_s3 0.16 |
| C10_n5 | 43 | m | demon | mustache scar scowl smile thin topknot | 마교 집사 | 노년 civ: A26_n2 0.22; black: C13_n13 0.27; shadow: C17m_n3 0.29; sect: K_sect_dgm_5 0.32; clan: C05_n2 0.28; escort: C29_n4 0.23; gov: B24_n2 0.16 |
| C10_n6 | 47 | m | demon | muscle scar scowl smile square | 마교 사자 | 노년 black: C15_n1 0.27; shady: D12_s4 0.15; sect: K_sect_hdm 0.23; clan: C06m_n1 0.29; mart: C09 0.27; escort: C29_s4 0.16; gov: B24_s4 0.40 |
| C10_n7 | 11 | m | demon | braid thin | 마교 소년, 교도 자식 | 청년 civ: A13 0.30; black: C13_n1 0.17; shadow: C17m 0.44; sect: K_sect_g2m_5 0.24; clan: C05_s2 0.22; mart: D05 0.25; escort: C28_3 0.22; gov: C20 0.18 |
| C10_n8 | 14 | m | demon | bald fat roundface smile | 마교 소년 수련생, 통통 | 청년 civ: A08_2_s2 0.17; black: C13_n11 0.45; sect: K_sect_g2m_n1 0.25; mart: D01_n1 0.24; escort: C28_n3 0.17 |
| C10_n9 | 7 | m | demon | messy smile | 마교 어린 남자아이 | 소년·소녀 civ: A08 0.16; shady: E04_s1 0.32; shadow: C16_n3 0.17; sect: K_sect_km_n2 0.25; escort: C28_n4 0.20 |
| C10_o1 | 38 | m | demon | beard fat muscle | 마교 호법, 거구 | 노년 civ: A27_n2 0.47; black: C15_n1 0.42; sect: K_sect_hdm 0.24; clan: C06m_n1 0.52; mart: C09 0.23; escort: C29_n3 0.17; gov: B24_s4 0.30 |
| C10_o2 | 51 | m | demon | beard muscle scar scowl smile | 마교 당주급 간부, 외팔 | 노년 civ: A25_n3 0.23; black: C15_n1 0.48; sect: K_sect_hdm 0.23; clan: C06m_n1 0.39; mart: C09 0.34; escort: C29_s4 0.16; gov: B24_s4 0.42 |
| C10f | 22 | f | demon | bald thin | 사교·제자·여 | 중년 sect: K_sect_dgf 0.21; mart: C08f_n1 0.15 |
| C10f_n1 | 21 | f | demon |  | 마교 여교도 | 중년 shadow: C16f_n3 0.18 |
| C10f_n10 | 58 | f | demon | fat muscle scar scowl smile | 늙은 마교 여교도, 건장 (Gemini) |   |
| C10f_n11 | 69 | f | demon | scar scowl smile | 늙은 마교 노파 (Gemini) |   |
| C10f_n12 | 7 | f | demon | braid roundface | 마교 여자아이 (Gemini) | 소년·소녀 civ: A11 0.40; sect: K_sect_kf 0.41 |
| C10f_n13 | 10 | f | demon | narroweyes scowl thin | 마교 소녀, 마른 (Gemini) | 청년 civ: A17_2 0.40; black: C13_n6 0.22; shady: B30 0.17; shadow: C16f 0.23; clan: C04f 0.30; mart: B32_3 0.32 |
| C10f_n14 | 15 | f | demon | eyepatch pale ponytail scowl smile | 마교 소녀 수련생 (Gemini) | 청년 civ: A17_2 0.19; black: C13_n4 0.24; sect: K_sect_g3f_4 0.22; clan: C04f 0.30; mart: C07_n6 0.19 |
| C10f_n15 | 12 | f | demon | braid | 마교 소녀, 땋은 머리 (Gemini) | 청년 civ: A16_2 0.32; black: C13f_n2 0.23; shady: B30 0.30; shadow: C17 0.19; sect: K_sect_g3f 0.42; clan: C06_n1 0.18; mart: C07f 0.41; escort: C28_n6 0.38 |
| C10f_n2 | 20 | f | demon | scar scowl smile | 마교 여교도 (Gemini) | 중년 civ: A22 0.20; black: C14_o1 0.26; shadow: C16f_n3 0.23; sect: K_sect_dgf_3 0.17 |
| C10f_n3 | 31 | f | demon | braid scar tall thin | 마교 여추살대 | 중년 civ: A22 0.15; black: C14_o1 0.30; shadow: C17_o2 0.16; sect: K_sect_dgf 0.18; mart: C08f_n1 0.18 |
| C10f_n4 | 44 | f | demon | bun fat roundface scar scowl smile thin | 마교 여집사, 통통 | 노년 civ: A30_n1 0.21; shady: D12_n4 0.46; gov: C21f 0.24 |
| C10f_n5 | 12 | f | demon | braid longhair scowl thin | 마교 소녀 | 청년 civ: A16_2 0.37; black: C13_n6 0.28; shadow: C17 0.60; sect: K_sect_g3f 0.30; clan: C04f 0.27; mart: D06 0.29; escort: C28_n6 0.28; gov: C20f_o1 0.16 |
| C10f_n6 | 8 | f | demon |  | 마교 어린 여자아이 | 소년·소녀 civ: A12_2 0.38; sect: K_sect_kf_n1 0.51 |
| C10f_n7 | 15 | f | demon | ponytail scowl tall | 마교 소녀 수련생, 키 큰 | 청년 civ: A18 0.34; sect: K_sect_g2f_n1 0.43; clan: C06_n1 0.19; mart: C07_n6 0.19; escort: C28_n7 0.20 |
| C10f_n8 | 28 | f | demon | fat muscle scar scowl smile | 마교 여전사, 단발 근육 | 중년 black: C14_o1 0.55; sect: K_sect_dgf_3 0.26; clan: C04f_n2 0.17 |
| C10f_n9 | 62 | f | demon | bun scar scowl smile thin | 늙은 마교 여교도 (Gemini) |   |
| C10f_o1 | 36 | f | demon | pale scar scowl smile | 마교 여호법 | 노년 black: C13f_s4 0.16 |
| C10f_o2 | 46 | f | demon | scar scowl smile tall thin | 마교 여간부 | 노년 civ: A28_n2 0.36; black: C13f_s4 0.22; shady: D12_n4 0.32; shadow: C18f 0.16 |
| C11 | 34 | f | demon | pale scowl smile tall | 사교·고수 | 중년  |
| C11_o1 | 38 | f | demon | scowl tall thin | 마교 여호법 | 노년 civ: E08 0.22; black: C13f_n1 0.39; mart: D04_n1 0.22 |
| C11_o2 | 38 | f | demon |  | 마교 여호법 | 노년 sect: K_sect_g1f_n2 0.17; gov: C19f_n1 0.17 |
| C11f_n1 | 62 | f | demon | bun scowl tall thin | 마교 여장로 |   |
| C11f_n2 | 55 | f | demon | braid fat muscle scowl square | 마교 여장로, 건장 |   |
| C11m | 45 | m | demon | longface mustache pale scowl smile tall thin | 사교·고수·남 | 노년 black: C15_n2 0.16 |
| C11m_n1 | 66 | m | demon | bald beard fat muscle scar | 마교 장로 |   |
| C11m_n2 | 45 | m | demon | pale tall thin | 마교 장로 | 노년 civ: A26_n2 0.30; black: C15_n2 0.33; shadow: C17m_n3 0.33; sect: K_sect_elm_n1 0.30; clan: C05 0.33; escort: C29_n4 0.25 |
| C11m_n3 | 63 | m | demon | bald fat muscle topknot | 마교 형당 당주 |   |
| C11m_n4 | 58 | m | demon | thin | 마교 장로, 마른 고행자 |   |
| C11m_o1 | 44 | m | demon | bald fat muscle scar square topknot | 마교 호법 | 노년 civ: A25_n3 0.22; black: C15_n1 0.36; sect: K_sect_hdm 0.30; clan: C06m_n1 0.33; mart: C09 0.19; escort: C29_n3 0.21; gov: B24_s4 0.42 |
| C11m_o2 | 36 | m | demon | beard muscle narroweyes | 마교 외전 사자 | 노년 black: C14m_o5 0.23; clan: C05_n3 0.25; mart: C09 0.34 |
| C11m_s4 | 64 | m | demon | beard pale scowl smile tall thin | 마교 늙은 마두 남 노년 |   |
| C12 | 35 | m | demon | pale | 사교·수장 | 노년 black: C14m_o4 0.15; shadow: C17m_n4 0.17; sect: K_sect_g1m_n3 0.18 |
| C12f | 35 | f | demon | pale | 사교·수장·여 | 노년 civ: A29_n2 0.21 |
| C13 | 28 | m | black | buckteeth messy muscle | 흑도·제자 | 중년 black: C14m 0.26; shadow: C17m_o1 0.19; sect: K_sect_g1m_2 0.21; escort: B31 0.18; gov: C21 0.15 |
| C13_2 | 28 | m | black | mole narroweyes topknot | 흑도·제자 변형2 | 중년 sect: K_sect_g1m 0.17 |
| C13_3 | 28 | m | black | fat longface longhair thin topknot | 흑도·제자 변형3 | 중년 black: C13_n8 0.19; shady: D12_n2 0.29; sect: K_sect_g1m 0.31; mart: C08_o1 0.18 |
| C13_n1 | 21 | m | black | bald scowl thin | 흑도 방파 졸개 남 청년 | 중년 black: C14m_n2 0.27; shady: B29_n1 0.21; sect: K_sect_g1m 0.29; mart: D07 0.23; gov: E06_n2 0.25 |
| C13_n10 | 23 | m | black | longface pale thin | 흑도 졸개 | 중년 civ: A27_n1 0.29; black: C13_n8 0.29; shady: D12_n2 0.35; sect: K_sect_hdm_n1 0.28; mart: C07_n5 0.21; escort: B31_n1 0.19; gov: E06_n1 0.28 |
| C13_n11 | 26 | m | black | bald fat | 왈패 | 중년 black: C13_n3 0.29; shady: B29_n1 0.57; shadow: C17m_o1 0.33; sect: K_sect_dgm 0.17; clan: C04_n4 0.17; mart: D03_n3 0.18; gov: E06_n2 0.21 |
| C13_n12 | 34 | m | black | dark fat mustache thin | 수적, 뚱뚱 | 중년 black: C13_n5 0.41; shady: E05 0.30; shadow: C17m_o1 0.17; sect: K_sect_dgm 0.31; gov: E06_s3 0.29 |
| C13_n13 | 58 | m | black | stubble thin topknot | 녹림 고참, 늙은 산적 |   |
| C13_n2 | 29 | m | black | longhair mustache narroweyes scar scowl thin | 흑도 칼잡이 남 청년 | 중년 black: C14m_o1 0.27; shady: D12 0.17; sect: K_sect_g1m 0.25; gov: E06_n1 0.20 |
| C13_n3 | 44 | m | black | bald beard fat muscle scowl smile | 흑도 행동대장 남 중년 | 노년 civ: A26_n1 0.35; black: C15_s4 0.56; sect: K_sect_hdm_n2 0.46; clan: C06m_n1 0.46; mart: C09 0.24; escort: C29_n3 0.45; gov: B24_s4 0.41 |
| C13_n4 | 25 | f | black | eyepatch longface messy ponytail scar thin | 흑도 여 조직원 청년 | 중년 black: C14_o1 0.16 |
| C13_n5 | 54 | m | black | fat muscle mustache smile thin | 흑도 중간 간부 남 중년 | 노년 civ: A26_n1 0.41; black: C15_s4 0.41; shady: D12_s4 0.21; sect: K_sect_hdm 0.38; clan: C06m_n1 0.33; mart: C09 0.24; escort: C29_n3 0.21; gov: B24_s4 0.46 |
| C13_n6 | 23 | f | black | longhair narroweyes | 흑도 여인 | 중년  |
| C13_n8 | 50 | m | black | eyepatch longface mustache tall thin | 늙은 산적 | 노년 civ: A19 0.22; black: C13_s4 0.20; shadow: C17m_n3 0.24; sect: K_sect_elm_n1 0.16; clan: C05_n2 0.30; escort: C29_n4 0.43 |
| C13_n9 | 50 | m | black | bald fat roundface scowl short | 늙은 흑도 두목 | 노년 civ: E07 0.34; sect: K_sect_hdm_n2 0.31; escort: C29_n3 0.24 |
| C13_s4 | 63 | m | black | beard buckteeth narroweyes scar thin | 늙은 흑도 졸개 남 노년 |   |
| C13f | 28 | f | black | buckteeth fat messy muscle | 흑도·제자·여 | 중년 civ: A24 0.27; black: C13f_n3 0.20 |
| C13f_n1 | 58 | f | black | braid scowl smile tall thin | 산채의 늙은 여두목 |   |
| C13f_n2 | 26 | f | black | braid muscle scar smile tall | 녹림 여도적, 장신 근육 | 중년 civ: A22 0.21; black: C14_o1 0.42; shadow: C17_o2 0.21; clan: C04f_n2 0.18; mart: C08f_n1 0.21; escort: C29f 0.16 |
| C13f_n3 | 41 | f | black | bun fat messy muscle narroweyes roundface scar | 흑도 여무리, 통통 | 노년 civ: A28_n1 0.17; shady: D12_n4 0.26; gov: C21f 0.20 |
| C13f_n4 | 22 | f | black | dark messy | 젊은 여수적 | 중년 civ: A22 0.17; black: C14_o1 0.19; shadow: C16f_n3 0.19 |
| C13f_s4 | 62 | f | black | buckteeth dark scar scowl short square | 늙은 산적·흑도 여 노년 |   |
| C14 | 28 | f | black | dark messy muscle scar thin | 흑도·고수 | 중년 civ: A22 0.36; black: C13f_n3 0.21; clan: C06 0.18; escort: C29f 0.31 |
| C14_3 | 25 | f | black | bun roundface scowl thin | 흑도·고수 변형3 | 중년 civ: A22 0.20; black: G10 0.21; shadow: C16f_n3 0.21; sect: K_sect_hdf_n1 0.22; clan: C04f_n2 0.26; mart: C08f_n1 0.22; gov: C20f 0.25 |
| C14_o1 | 36 | f | black | braid fat muscle scar tall | 녹림 여두목 | 노년  |
| C14m | 38 | m | black | dark messy muscle scar stubble thin | 흑도·고수·남 | 노년 black: C14m_o5 0.38; shady: D12_s4 0.23 |
| C14m_n1 | 45 | m | black | bald beard fat muscle | 산적 두목 | 노년 civ: A27_n2 0.28; black: C15_s4 0.38; sect: K_sect_hdm 0.26; clan: C06m_n1 0.38; mart: C09 0.23; escort: C29_n3 0.36; gov: B24_s4 0.30 |
| C14m_n2 | 45 | m | black | scowl smile tall thin | 흑도 무사, 마른 사내 | 노년 civ: A26_n2 0.31; black: C15_n2 0.26; shady: D12_s4 0.18; shadow: C17m_n4 0.27; sect: K_sect_elm_n1 0.26; clan: C05 0.36; escort: C29_n4 0.34 |
| C14m_o1 | 40 | m | black | messy mustache scar thin | 녹림 부채주 | 노년 civ: A19 0.29; black: C13_s4 0.30; shadow: C17m_n3 0.23; clan: C05 0.17; mart: D02_n1 0.18; escort: C29_n4 0.20 |
| C14m_o2 | 52 | m | black | bald beard dark | 수로채 두목 | 노년 civ: A25_n3 0.30; black: C14m_o4 0.17; mart: D03_n2 0.37; escort: C29_n3 0.18 |
| C14m_o3 | 40 | m | black | beard muscle smile topknot | 녹림 부채주 | 노년 civ: A25_n3 0.25; black: C15_n1 0.26; shady: D12_s4 0.20; sect: K_sect_tsm 0.30; clan: C05_n3 0.35; mart: C09 0.47; gov: B24_s4 0.22 |
| C14m_o4 | 60 | m | black | bald braid mustache thin | 늙은 부두목 |   |
| C14m_o5 | 57 | m | black | beard dark scar short stubble | 수로채 부두목 |   |
| C15 | 45 | m | black | beard muscle thickbrow | 흑도·수장 | 노년 black: C15_s4 1.00 |
| C15_n1 | 62 | m | black | beard fat muscle scar | 늙은 채주 |   |
| C15_n2 | 66 | m | black | tall thin | 늙은 산채 주인 |   |
| C15_s4 | 63 | m | black | bald beard fat muscle scar thickbrow thin | 녹림 채주 남 노년 |   |
| C15f | 45 | f | black | fat muscle thickbrow | 흑도·수장·여 | 노년  |
| C16 | 20 | m | shadow | scar thin | 암중·제자 | 중년 black: C14m_o1 0.25; shadow: C17m_n2 0.24; sect: K_sect_hdm_n1 0.25 |
| C16_n1 | 14 | f | shadow | pale scowl thin | 어린 살수 소녀 | 청년 civ: A16_2 0.26; shadow: C17 0.29; sect: K_sect_g3f_3 0.37; clan: C04f 0.31; mart: B32_3 0.32 |
| C16_n2 | 14 | m | shadow | bald scar thin | 어린 살수 | 청년 black: C13_n1 0.43; shadow: C16 0.21; sect: K_sect_g3m_3 0.15; mart: C07_n2 0.22 |
| C16_n3 | 14 | m | shadow | braid scar thin | 어린 살수 | 청년 civ: A07_3 0.34; black: C13_n2 0.17; shadow: C16 0.23; sect: K_sect_g3m_5 0.17; mart: D01 0.29; escort: C28_3 0.30; gov: C21_s2 0.18 |
| C16_n4 | 17 | m | shadow | pale | 살수 소년 | 중년 black: C14m_n2 0.17; sect: K_sect_hdm_n1 0.17; mart: C08_o1 0.27 |
| C16_o1 | 28 | m | shadow | longface ponytail scowl thin | 습격대장 | 중년 black: C13_n8 0.23; sect: K_sect_hdm_n1 0.18; mart: D03_n1 0.19; gov: E06_n1 0.33 |
| C16_s1 | 14 | m | shadow | pale scar scowl thin | 어린 살수 소년 | 청년 civ: A13_3 0.23; black: C13_n10 0.26; shadow: C16 1.00; sect: K_sect_g3m_5 0.38; mart: D05 0.34; escort: C28_3 0.51; gov: C21_s2 0.23 |
| C16f | 20 | f | shadow | scar thin | 암중·제자·여 | 중년 civ: A22 0.43; black: C14_o1 0.18; shadow: C16f_n3 0.20; sect: K_sect_dgf 0.16; mart: C08f_n1 0.25 |
| C16f_n1 | 30 | f | shadow | bun scar thin | 여살수 | 중년 civ: A22 0.23; black: C14_o1 0.19; shadow: C16f_n3 0.23; sect: K_sect_dgf 0.33 |
| C16f_n2 | 24 | f | shadow | longhair thin | 여살수 | 중년 civ: A22 0.20; shadow: C16f_n3 0.16; mart: C08f_n1 0.24 |
| C16f_n3 | 38 | f | shadow | bun smile | 정보 조직 여인 | 노년 shadow: C18f 0.30; clan: C05f 0.22; gov: C19f_n1 0.18 |
| C17 | 30 | f | shadow | braid longhair scowl thin | 암중·고수 | 중년 sect: K_sect_dgf_3 0.19 |
| C17_o1 | 34 | f | shadow | narroweyes scar tall thin | 여살수 조장 | 중년 black: C14_o1 0.24; sect: K_sect_dgf 0.18 |
| C17_o2 | 35 | f | shadow | bun tall | 암중 당주 | 노년 civ: E08 0.24; shadow: C18f 0.19; gov: C19f_n1 0.18 |
| C17m | 30 | m | shadow | braid longhair scowl thin | 암중·고수·남 | 중년 black: C14m_n2 0.28; sect: K_sect_g1m 0.22 |
| C17m_n1 | 62 | m | shadow | bald thin | 늙은 살수 |   |
| C17m_n2 | 45 | m | shadow | scar tall | 살수 | 노년 civ: A19 0.18; black: C14m_o5 0.19; shadow: C17m_n4 0.34; mart: D02_n1 0.28; escort: C29_n7 0.18 |
| C17m_n3 | 64 | m | shadow | short thin topknot | 복면 노인 |   |
| C17m_n4 | 58 | m | shadow | tall | 복면 노고수 |   |
| C17m_o1 | 42 | m | shadow | bald fat muscle scowl | 살수 단주 | 노년 civ: A25_n3 0.27; black: C15_s4 0.36; sect: K_sect_hdm_n2 0.34; clan: C06m_n1 0.34; mart: C09 0.17; escort: C29_n3 0.26; gov: B24_s4 0.28 |
| C18 | 48 | m | shadow | smile | 암중·수장 | 노년 civ: A26_n2 0.34; shadow: C17m_n4 0.22; sect: K_sect_g1m_n2 0.28; clan: C05 0.19; mart: D05_n1 0.26; escort: C29_n7 0.17 |
| C18f | 55 | f | shadow | bun smile | 암중·수장·여 |   |
| C19 | 30 | m | gov | mustache square | 관부·제자 | 중년 black: C13_n8 0.21; shady: D12_n2 0.19; shadow: C18 0.22; sect: K_sect_hdm_n1 0.20; clan: C05_s3 0.18; mart: C07_n5 0.18; escort: B31_n1 0.19; gov: E06_n1 0.20 |
| C19f | 30 | f | gov | square thickbrow | 관부·제자·여 | 중년 civ: G03 0.22; black: G10 0.16; clan: C06 0.21 |
| C19f_n1 | 60 | f | gov | scowl | 늙은 여관원 |   |
| C20 | 28 | m | gov | scowl smile thin | 관부·고수 | 중년 civ: A27_n1 0.22; black: C14m_n2 0.44; shady: D12 0.39; shadow: C18 0.36; sect: K_sect_hdm_n1 0.24; clan: C05_s3 0.17; mart: C07_n5 0.27; escort: B31_n1 0.21; gov: E06_n1 0.23 |
| C20_o1 | 44 | m | gov | mustache scowl tall | 금의위 천호 | 노년 shadow: C17m_n4 0.19 |
| C20f | 35 | f | gov | narroweyes scowl smile thin | 관부·고수·여 | 노년 civ: A28 0.21; shadow: C18f 0.20; sect: K_sect_elf 0.15; clan: C05f_n1 0.18; gov: C19f_n1 0.28 |
| C20f_o1 | 34 | f | gov | bun scowl | 동창 여무관 | 중년 black: G10 0.20; shadow: C16f_n3 0.32; sect: K_sect_hdf_n1 0.40 |
| C21 | 48 | m | gov | beard fat | 관부·수장 | 노년 civ: A27_n2 0.71; black: C15_n1 0.36; sect: K_sect_hdm 0.24; clan: C06m_n1 0.40; escort: C29_n3 0.20; gov: B24_n3 0.32 |
| C21_s2 | 30 | m | gov | longface mustache pale thin | 지현 남 청년 | 중년 civ: A27_n1 0.38; black: C13_n8 0.27; shady: D12_n2 0.38; shadow: C18 0.15; sect: K_sect_g1m 0.18; mart: C07_n5 0.25; escort: B31_n1 0.24; gov: C21 1.00 |
| C21f | 55 | f | gov | bun fat | 관부·수장·여 |   |
| C22 | 18 | f | monk | bald roundface | 도불·제자 | 중년  |
| C22_n1 | 24 | f | monk | bald tall | 비구니 사저 | 중년  |
| C22_n2 | 66 | f | monk | bald smile | 늙은 비구니 |   |
| C22m | 18 | m | monk | bald roundface | 도불·제자·남 | 중년 shady: B29_n1 0.20 |
| C22m_2 | 26 | m | monk | bald dark stubble thin | 탁발승 남 청년 | 중년 black: C14m_o2 0.23; shady: B29_n1 0.27; mart: C07_n5 0.26; escort: B31_3 0.18; gov: E06_n2 0.42 |
| C22m_3 | 22 | m | monk | bald muscle | 무승 수련승 남 청년 | 중년 shady: B29_n1 0.38; sect: K_sect_g1m_3 0.22; clan: C05_s3 0.17; mart: C07_n5 0.21; escort: B31_3 0.21; gov: E06_n2 0.27 |
| C22m_n1 | 22 | m | monk | bald smile tall | 젊은 승려 | 중년 shady: B29_n1 0.20 |
| C23 | 40 | m | monk | bald muscle scowl thickbrow | 도불·고수 | 노년 civ: E07 0.32; mart: D03_n2 0.28; escort: C29_n6 0.15 |
| C23_2 | 40 | m | monk | bald fat smile thickbrow | 도불·고수 변형2 | 노년 civ: A25_n2 0.32; black: C14m_o4 0.36; shadow: C17m_n1 0.33; sect: K_sect_hdm_n2 0.38; clan: C05_n3 0.20; mart: D05_n1 0.23; escort: C29_n3 0.24; gov: B24_s4 0.16 |
| C23_3 | 25 | m | monk | bald muscle narroweyes scar smile thin | 도불·고수 변형3 | 중년 sect: K_sect_g1m 0.26; mart: C08_o1 0.22; escort: B31_3 0.17; gov: E06_n2 0.22 |
| C23_n1 | 64 | m | monk | bald beard fat muscle scowl | 늙은 무승 |   |
| C23f | 40 | f | monk | bald muscle scowl thickbrow | 도불·고수·여 | 노년  |
| C24 | 65 | f | tao | smile thin | 도불·수장 |   |
| C24m | 65 | m | tao | beard smile thin | 도불·수장·남 |   |
| C25 | 20 | m | foreign | braid | 새외·제자 | 중년 escort: C29 0.21 |
| C25_n1 | 24 | m | foreign | bald braid thin | 초원의 젊은 사냥꾼 | 중년 black: C13_n8 0.23; shady: B29_n1 0.25; sect: K_sect_hdm_n1 0.27; mart: D07 0.19; gov: E06_n2 0.31 |
| C25f | 20 | f | foreign | braid muscle | 새외·제자·여 | 중년 clan: C06 0.16; escort: C29f 0.34 |
| C25f_n1 | 62 | f | foreign | braid dark tall thin | 새외 문파의 노파 |   |
| C25f_n2 | 28 | f | foreign | pale tall | 빙궁의 여고수 | 중년 clan: C06 0.32 |
| C26 | 28 | f | foreign | scowl | 새외·고수 | 중년 civ: A24 0.18; black: G08 0.22 |
| C26m | 28 | m | foreign | beard scowl | 새외·고수·남 | 중년 black: C14m_o1 0.16; shadow: C18 0.17; sect: K_sect_hdm_n1 0.22; clan: C06m 0.25; mart: D03_n3 0.33; escort: C29 0.32; gov: A21 0.38 |
| C26m_n1 | 70 | m | foreign | bald beard dark muscle scowl short | 서역의 늙은 고수 |   |
| C26m_n2 | 26 | m | foreign | beard scowl tall | 서역의 젊은 무사 | 중년 civ: A27_n1 0.18; black: C14m_n2 0.18; shadow: C17m_n2 0.22; sect: K_sect_hdm_n3 0.21; clan: C06m 0.41; mart: D03_n1 0.28; escort: C29 0.33; gov: A21 0.47 |
| C26m_n3 | 66 | m | foreign | bald dark fat scowl short thin | 서역의 늙은 술사 |   |
| C26m_n4 | 46 | m | foreign | beard dark | 남만 문파의 사내 | 노년 civ: A25 0.24; black: C14m_o5 0.22; sect: K_sect_hdm 0.19; clan: C06m_n1 0.21; mart: C09 0.20; gov: B24_n2 0.16 |
| C26m_s4 | 64 | m | foreign | beard dark fat scowl tall thin | 새외 노고수 남 노년 |   |
| C27 | 50 | m | foreign | fat | 새외·수장 | 노년 civ: A27_n2 0.42; black: C15_n1 0.24; sect: K_sect_hdm_n2 0.25; clan: C06m_n1 0.30; gov: B24_n3 0.20 |
| C27f | 50 | f | foreign | dark fat thin | 새외·수장·여 | 노년 shady: D12_n4 0.21; gov: C21f 0.17 |
| C28 | 14 | m | escort | thin | 생업·제자 | 청년 civ: A13_2 0.33; black: C13_n1 0.18; shady: B29 0.23; sect: K_sect_km_s2 0.19; mart: C07_n2 0.20 |
| C28_2 | 17 | m | escort | messy muscle smile thin | 생업·제자 변형2 | 중년 sect: K_sect_g1m 0.17 |
| C28_3 | 17 | m | escort | messy scar scowl thin | 생업·제자 변형3 | 중년 black: C14m_o1 0.40; shadow: C17m_n2 0.17; sect: K_sect_g1m 0.20; mart: D03_n1 0.20; gov: E06_n1 0.28 |
| C28_n1 | 14 | m | escort | bald smile | 표국 견습 | 청년 black: C13_n11 0.41 |
| C28_n2 | 22 | m | escort | longhair ponytail smile tall | 젊은 표사 | 중년  |
| C28_n3 | 26 | m | escort | beard fat muscle roundface topknot | 표사 | 중년 civ: A20 0.33; black: C14m_n1 0.36; shady: D12_n1 0.30; shadow: C17m_o1 0.28; sect: K_sect_elm_3 0.51; clan: C04_n4 0.41; mart: C07_n3 0.16; escort: B31 0.35; gov: C21 0.39 |
| C28_n4 | 13 | m | escort | messy ponytail tall thin | 표국 심부름꾼 소년 | 청년 civ: A14_3 0.22; shadow: C16_o1 0.25; clan: C04 0.25; mart: D05 0.19 |
| C28_n5 | 24 | f | escort | dark smile tall | 여표사 | 중년  |
| C28_n6 | 22 | f | escort | braid smile | 여표사 | 중년 black: C14_o1 0.22; shadow: C16f_n3 0.20 |
| C28_n7 | 27 | f | escort | tall | 여표사 | 중년  |
| C28_n8 | 26 | m | escort | dark fat muscle | 표사 | 중년 black: C14m 0.16; shady: D12_n2 0.20; sect: K_sect_dgm_n1 0.23; clan: C04_n4 0.22; mart: C07_n5 0.23; escort: C29_n5 0.22; gov: E06_s3 0.16 |
| C29 | 45 | m | escort | beard | 생업·고수 | 노년 civ: A27_n2 0.35; black: C14m_o5 0.21; shady: D12_s4 0.17; sect: K_sect_hdm 0.29; clan: C06m_n1 0.25; mart: C09 0.40; escort: C29_s4 1.00; gov: B24_n2 0.27 |
| C29_n1 | 66 | m | escort | beard fat longface muscle tall topknot | 늙은 표두 |   |
| C29_n2 | 59 | m | escort | dark mustache roundface scar | 늙은 표두 |   |
| C29_n3 | 64 | m | escort | bald beard fat short smile | 늙은 표두 |   |
| C29_n4 | 62 | m | escort | beard longface mustache tall thin | 늙은 표두 |   |
| C29_n5 | 46 | m | escort | beard muscle roundface | 표국 사람 | 노년 black: C13_s4 0.19; sect: K_sect_elm 0.21; clan: C05_n1 0.22; mart: C09 0.29; escort: C29_n4 0.26 |
| C29_n6 | 66 | m | escort | bald mustache short | 늙은 표두 |   |
| C29_n7 | 60 | m | escort | beard tall topknot | 늙은 국주 |   |
| C29_o1 | 46 | m | escort | dark stubble thin | 표두 | 노년 civ: A26_n2 0.18; black: C13_n13 0.21 |
| C29_s4 | 63 | m | escort | beard dark eyepatch muscle scar square | 표두 남 노년 |   |
| C29f | 45 | f | escort | dark muscle | 생업·고수·여 | 노년 civ: A28_n1 0.48; mart: C09f 0.34 |
| C29f_n1 | 30 | f | escort | tall | 여표두 | 중년 black: G10 0.24; shadow: C17_o2 0.28; sect: K_sect_hdf_n1 0.30; clan: C06 0.31; mart: C08f_n1 0.17; gov: C20f 0.20 |
| C30 | 36 | f | merchant | smile thin | 생업·수장 | 노년 civ: A30 0.39; shadow: C18f 0.35; clan: C05f 0.15; mart: D04 0.19; gov: C19f_n1 0.22 |
| C30m | 50 | m | merchant | mustache smile thin topknot | 생업·수장·남 | 노년 civ: A26 0.33; black: C13_n13 0.24; shady: D12_s4 0.33; shadow: C17m_n3 0.25; sect: K_sect_hdm 0.23; clan: C05 0.16; gov: B24_n2 0.42 |
| D01 | 32 | m | mart | dark longhair scar stubble thin | 낭인 검객·남 | 중년 black: C14m_o1 0.45; shady: E05_n2 0.32; shadow: C17m_n2 0.39; mart: D03_n1 0.47; escort: B31_n1 0.28; gov: E06_n2 0.23 |
| D01_n1 | 22 | m | mart | dark fat roundface topknot | 떠돌이 무인 | 중년 black: C14m_o1 0.17; shady: D12_n2 0.17; shadow: C18 0.17; sect: K_sect_dgm 0.25; clan: C04_n4 0.30; mart: C08 0.27; escort: B31_n1 0.22; gov: E06_s3 0.27 |
| D02 | 26 | f | mart | longhair scar tall | 여협·여 | 중년 civ: A22 0.24; black: C14_o1 0.20; shadow: C17_o2 0.17; clan: C06 0.19; mart: C08f_n1 0.20 |
| D02_n1 | 64 | m | mart | beard dark ponytail scar tall | 늙은 낭인 |   |
| D03 | 74 | m | mart | bald beard thin | 은거 고수·남 |   |
| D03_n1 | 40 | m | mart | dark ponytail scar tall thin | 떠돌이 늙은 무인 | 노년 civ: A26_n2 0.30; black: C14m_o5 0.25; shadow: C17m_n4 0.20; sect: K_sect_elm_n1 0.15; mart: D02_n1 0.47; escort: C29_n4 0.19 |
| D03_n2 | 70 | m | mart | bald beard muscle mustache | 늙은 창술가 |   |
| D03_n3 | 45 | m | mart | beard scowl short square | 늙은 무술 사범 | 노년 civ: A25_n2 0.28; black: C14m_o4 0.24; shadow: C17m_n1 0.21; sect: K_sect_elm 0.32; clan: C05_n3 0.33; mart: D07_s4 0.37; escort: C29_s4 0.34; gov: B24_n2 0.20 |
| D04 | 70 | f | mart | bun thin | 은거 고수·여 |   |
| D04_n1 | 64 | f | mart | braid tall thin | 늙은 여고수 |   |
| D04_n2 | 68 | f | mart | scar short | 늙은 여무인 |   |
| D05 | 19 | m | mart | ponytail scar smile thin | 후기지수·남 | 중년 black: C14m_o1 0.19; mart: D03_n1 0.30 |
| D05_n1 | 70 | m | mart | beard bun smile | 은퇴한 고수 |   |
| D06 | 19 | f | mart | braid mole roundface | 후기지수·여 | 중년 shadow: C16f_n3 0.18 |
| D07 | 52 | m | mart | beard square topknot | 무관 관주·남 | 노년 black: C13_n13 0.23; shadow: C17m_n3 0.17; sect: K_sect_dgm_4 0.27; clan: C05_n1 0.37; mart: D07_s4 1.00; escort: C29_n7 0.37 |
| D07_n1 | 60 | m | mart | bald beard muscle | 무관 관주 |   |
| D07_s4 | 66 | m | mart | beard square topknot | 무관 관주 남 노년 |   |
| D12 | 45 | m | shady | mustache smile thin topknot | 흑점 거간·남 | 노년 civ: A26_n2 0.32; black: C13_n13 0.28; shady: D12_s4 1.00; shadow: C17m_n3 0.37; clan: C05 0.21; escort: C29_n4 0.20; gov: B24_n2 0.22 |
| D12_n1 | 50 | m | shady | smile tall topknot | 도박장 주인 | 노년 civ: A27_n2 0.18; sect: K_sect_hdm 0.20; clan: C06m_n1 0.17; gov: B24_n2 0.22 |
| D12_n2 | 46 | m | shady | fat mustache pale tall thin | 장물아비 | 노년 civ: A26_n2 0.27; black: C13_n13 0.27; shadow: C17m_n3 0.22; sect: K_sect_hdm 0.19; clan: C05_n2 0.32; escort: C29_n4 0.34; gov: B24_n3 0.26 |
| D12_n3 | 62 | m | shady | bun messy narroweyes pale | 늙은 전당포 주인 |   |
| D12_n4 | 64 | f | shady | fat scar smile thin | 늙은 장물아비 |   |
| D12_s4 | 64 | m | shady | smile thin | 늙은 장물아비·흑점 남 노년 |   |
| D14 | 38 | m | steward | beard longface | 집사·남 | 노년 clan: C05_n2 0.16; mart: D05_n1 0.17; escort: C29_n7 0.21 |
| D14_n1 | 17 | f | steward | braid smile tall thin | 심부름꾼 계집아이 | 중년 black: C14_o1 0.19; sect: K_sect_dgf 0.23; mart: C08f_n1 0.18 |
| D14_n2 | 22 | m | steward | thin topknot | 세가 집사 | 중년 civ: A27_n1 0.18; black: C14m_n2 0.30; shady: D12 0.35; shadow: C18 0.19; sect: K_sect_hdm_n1 0.42; clan: C05_s3 0.21; mart: C07_n5 0.31; gov: E06_n1 0.21 |
| D14_n3 | 31 | m | steward | beard muscle | 사자 | 중년 black: C14m_o3 0.33; shady: D12 0.16; shadow: C18 0.21; sect: K_sect_hdm_n3 0.25; clan: C05_s3 0.47; mart: C07_n5 0.34; escort: C29_n5 0.48; gov: A21 0.23 |
| D14_n4 | 46 | m | steward | mustache tall thin topknot | 집사 | 노년 civ: A26_n2 0.37; black: C13_n13 0.38; shadow: C17m_n3 0.36; sect: K_sect_elm_n1 0.34; clan: C05 0.35; escort: C29_n7 0.38; gov: B24_n2 0.38 |
| D14_n5 | 52 | m | steward | bun fat narroweyes short thin | 늙은 총관 | 노년 civ: A27_n2 0.30; black: C15_s4 0.24; shady: D12_s4 0.17; sect: K_sect_hdm 0.25; clan: C06m_n1 0.22; escort: C29_n3 0.25; gov: B24_n3 0.29 |
| D14_n6 | 41 | m | steward | beard muscle scar square | 호위 집사 | 노년 black: C13_s4 0.15; sect: K_sect_dgm_5 0.22; clan: C05_n1 0.25; mart: C09 0.16; escort: C29_s4 0.20 |
| D14_n7 | 24 | m | steward | bun fat pale smile thin | 젊은 하인 | 중년 civ: A27_n1 0.32; black: C14m_o1 0.20; shady: D12_n2 0.45; shadow: C18 0.18; sect: K_sect_dgm 0.28; mart: C08 0.22; gov: A21 0.19 |
| D14_s1 | 12 | m | steward | bald fat short | 심부름꾼 꼬마 소년 | 청년 black: C13_n11 0.56; sect: K_sect_g2m_n1 0.17 |
| D14_s2 | 26 | m | steward | thin topknot | 사자·하인·청지기 남 청년 | 중년 civ: A27_n1 0.15; black: C14m_n2 0.30; shady: D12 0.41; shadow: C18 0.16; sect: K_sect_hdm_n1 0.38; mart: D07 0.27; escort: C29_n5 0.17; gov: E06_n1 0.20 |
| E01 | 46 | m | village | longface thin topknot | 마을 촌장·이장 남 | 노년 civ: A26_n2 0.34; black: C13_n13 0.31; shady: D12_s4 0.16; shadow: C17m_n3 0.32; sect: K_sect_elm_2 0.26; clan: C05 0.18; escort: C29_n4 0.16 |
| E01_n1 | 52 | m | village | beard smile tall | 마을 촌장 | 노년 black: C14m_o5 0.15; shadow: C17m_n4 0.16; clan: C05_n3 0.20; mart: D05_n1 0.25; escort: C29_n7 0.27 |
| E01_n2 | 66 | m | village | bald beard fat short smile | 마을 촌장 |   |
| E01_n3 | 46 | m | village | beard | 마을 이장 | 노년 civ: A27_n2 0.24; black: C14m_o5 0.18; mart: C09 0.26; gov: B24_n3 0.20 |
| E01_s3 | 45 | m | village | beard muscle topknot | 마을 촌장·이장 남 중년 | 노년 black: C14m_o5 0.18; sect: K_sect_elm 0.24; clan: C05_n3 0.35; mart: C09 0.34 |
| E02 | 70 | m | porter | beard buckteeth dark thin | 늙은 나무꾼·짐꾼 남 |   |
| E02_n1 | 64 | m | porter | beard dark thin | 소작인 늙은이 |   |
| E02_n2 | 46 | m | porter | beard dark muscle square stubble tall | 늙은 짐꾼 | 노년 civ: A25 0.16; black: C14m_o5 0.19; sect: K_sect_tsm 0.28; clan: C05_n1 0.35; mart: C09 0.31; escort: C29_s4 0.27; gov: B24_s4 0.17 |
| E02_n3 | 66 | m | porter | beard dark muscle short | 늙은 나무꾼 |   |
| E02_s2 | 24 | m | porter | fat | 짐꾼·나무꾼·묘지기 남 청년 | 중년 black: C13_n5 0.28; shady: E05 0.19; shadow: C17m_o1 0.25; sect: K_sect_dgm_n1 0.31; clan: C04_n4 0.20; mart: C08 0.22; escort: C29 0.20; gov: C21 0.36 |
| E03 | 48 | f | village | bun fat mole smile thin | 동네 중매인 여 | 노년 civ: A30_n1 0.32; shady: D12_n4 0.36; shadow: C18f 0.17; gov: C21f 0.47 |
| E03_n1 | 40 | m | village | fat mustache roundface short smile thin | 마을 이장 | 노년 civ: A26_n2 0.35; black: C14m_o4 0.27; shadow: C17m_n3 0.30; sect: K_sect_elm_n1 0.24; clan: C05 0.32; mart: D05_n1 0.19; escort: C29_n4 0.28; gov: B24_n3 0.30 |
| E03_n2 | 28 | f | village | braid smile tall thin | 마을 중매쟁이 | 중년 civ: A22 0.16; black: C14_o1 0.19; shadow: C16f_n3 0.22; sect: K_sect_dgf_3 0.26; clan: C04f_n2 0.16; mart: C08f_n1 0.30 |
| E04 | 22 | m | shady | smile topknot | 동네 골목대장 남 청년 | 중년 civ: A20 0.40; black: C14m_o3 0.33; shady: D12_n1 0.37; shadow: C18 0.22; sect: K_sect_g1m_2 0.24; clan: C04_n4 0.20; escort: B31_2 0.30; gov: E06_s3 0.17 |
| E04_n1 | 13 | f | shady | messy ponytail smile thin | 골목 계집아이·소매치기 소녀 | 청년 civ: A17_2 0.22; black: C13_n4 0.28; shady: B30 0.23; shadow: C16f_n2 0.18; sect: K_sect_g2f_n1 0.21; clan: C04f 0.23 |
| E04_n3 | 14 | m | shady | eyepatch smile | 소매치기 아이 | 청년 civ: A08_2_s2 0.19; sect: K_sect_g3m_2 0.18 |
| E04_n4 | 13 | m | shady | messy smile thin | 소매치기 아이 | 청년 civ: A13_n1 0.21; shady: B29 0.25; gov: B26 0.24 |
| E04_s1 | 13 | m | shady | longface messy smile thin | 골목대장·소매치기 소년 | 청년 civ: A13_2 0.33; black: C13_n10 0.28; shady: E04 1.00; shadow: C16_o1 0.27; sect: K_sect_g2m_3 0.18; mart: D01 0.19; escort: C28_3 0.24; gov: C21_s2 0.30 |
| E05 | 48 | m | shady | mustache thin | 하오문 장로 남 | 노년 civ: A26_n2 0.32; black: C15_n2 0.33; shady: D12_s4 0.36; shadow: C17m_n3 0.21; clan: C05 0.20; escort: C29_n4 0.16; gov: B24_n3 0.35 |
| E05_n1 | 53 | m | shady | bald short smile | 하오문 장로 | 노년 civ: A25_n3 0.39; black: C15_s4 0.32; shadow: C17m_n1 0.15; sect: K_sect_hdm_n2 0.45; mart: D03 0.19; escort: C29_n6 0.46; gov: B24_s4 0.16 |
| E05_n2 | 36 | m | shady | longhair mustache smile thin | 하오문 정보상 | 노년 civ: A26_n2 0.23; black: C15_n2 0.29; shady: D12_s4 0.39; gov: B24_n3 0.22 |
| E05_n3 | 30 | f | shady | bun fat smile | 하오문 찻집 주인 | 중년 civ: A23 0.62; black: G09 0.47; clan: C04f_n2 0.56 |
| E05_o1 | 50 | m | shady | mole short | 하오문 분타주 | 노년 civ: A27_n2 0.23; gov: B24_n3 0.18 |
| E06 | 31 | m | gov | dark muscle mustache | 포두 남 청년 | 중년 black: C14m 0.22; shady: D12 0.21; shadow: C18 0.18; sect: K_sect_g1m 0.28; clan: C05_s3 0.28; mart: C07_n5 0.40; escort: B31_n1 0.32; gov: E06_s3 1.00 |
| E06_n1 | 45 | m | gov | mustache scowl tall thin | 포쾌 반두 | 노년 civ: A19 0.21; black: C13_s4 0.22; clan: C05_n2 0.26; escort: C29_n4 0.36 |
| E06_n2 | 48 | m | gov | bald eyepatch scar stubble thin | 고참 군졸 | 노년 civ: A25_n2 0.30; black: C14m_o4 0.41; shadow: C17m_n1 0.33; sect: K_sect_dgm_3 0.20; clan: C05_n3 0.21; mart: D02_n1 0.24; escort: C29_s4 0.30; gov: B24_n2 0.18 |
| E06_s3 | 46 | m | gov | beard dark fat | 포두 남 중년 | 노년 civ: A27_n2 0.56; black: C15_n1 0.29; sect: K_sect_hdm 0.25; clan: C06m_n1 0.34; escort: C29_n3 0.21; gov: B24_n3 0.26 |
| E07 | 80 | m | civ | bald beard fat mustache short | 마을 노인 남 노년 |   |
| E08 | 58 | f | civ | tall thin | 마을 노파 여 노년 |   |
| G01 | 50 | f | geo | fat | 저잣거리 점집 주인 여 중년 | 노년 civ: A30_n1 0.40; sect: K_sect_hdf 0.25; mart: C09f 0.20; gov: C21f 0.37 |
| G02 | 40 | f | geo |  | 떠돌이 풍수가·관상쟁이 여 중년 | 노년 sect: K_sect_g1f_n2 0.39; clan: C05f_n1 0.22; gov: C19f_n1 0.32 |
| G03 | 50 | f | civ | fat | 부잣집 안방마님 여 중년 | 노년 civ: A30_n1 0.31; shadow: C18f 0.17; gov: C21f 0.39 |
| G04 | 40 | f | merchant |  | 상단·전장 안주인 여 중년 | 노년 shadow: C18f 0.16; sect: K_sect_g1f_n2 0.35; clan: C05f_n1 0.19; gov: C19f_n1 0.33 |
| G05 | 50 | f | artist | fat smile | 기루 행수(주인) 여 중년 | 노년 civ: A30_n1 0.26; gov: C21f 0.15 |
| G06 | 40 | f | artist | smile | 퇴기·기방 노기 여 중년 | 노년 civ: A29_n1 0.25; shadow: C18f 0.31; gov: C19f_n1 0.31 |
| G07 | 42 | f | demon | scowl | 마교 형당 여당주·여호법 여 중년 | 노년 gov: C19f_n1 0.28 |
| G08 | 36 | f | black |  | 흑도 요녀 여 중년 | 노년 shadow: C18f 0.20; gov: C19f_n1 0.16 |
| G09 | 50 | f | black | fat scowl | 녹림 산채 여채주 여 중년 | 노년 civ: A30_n1 0.32; shady: D12_n4 0.16; shadow: C18f 0.16; sect: K_sect_hdf 0.17; gov: C21f 0.37 |
| G10 | 40 | f | black | scowl | 흑도 방파 여두목 여 중년 | 노년 gov: C19f_n1 0.35 |
| G11 | 50 | f | merchant | fat scar smile | 장터 채소장수 아낙 여 중년 | 노년 civ: A30_n1 0.35; black: C13f_s4 0.22; shady: D12_n4 0.34; shadow: C18f 0.18; sect: K_sect_hdf 0.22; mart: D04_n2 0.30; gov: C21f 0.22 |
| G12 | 30 | f | farm | scar smile | 농가 아낙 여 중년 | 중년 civ: A22 0.30; black: G10 0.17; shadow: C16f_n3 0.29; sect: K_sect_hdf_n1 0.18; clan: C04f_n2 0.17; mart: C08f_n1 0.15 |
| G13 | 33 | f | court | fat scowl | 궁중 상궁·관아 여관 여 중년 | 중년 civ: G03 0.51; black: G09 0.49; sect: K_sect_hdf_n1 0.19; clan: C04f_n2 0.43; gov: C20f 0.16 |
| G14 | 26 | f | artist | bun smile tall | 기루 기녀 여 청년 | 중년 shadow: C16f_n3 0.41; sect: K_sect_hdf_n1 0.29; clan: C06 0.22 |
| G14_s3 | 26 | f | artist | bun tall | 기루 행수 여 중년 | 중년 civ: A23 0.18; black: G10 0.18; shadow: C17_o2 0.37; sect: K_sect_hdf_n1 0.31; clan: C06 0.39 |
| G15 | 22 | f | artist | thin | 기루 기녀 여 청년 | 중년 black: G10 0.19; shadow: C16f_n3 0.18; sect: K_sect_dgf 0.21; mart: C08f_n1 0.24; gov: C20f 0.29 |
| G15_s3 | 26 | f | artist |  | 기루 기녀 여 중년 | 중년 civ: G03 0.21; black: G10 0.32; shadow: C16f_n3 0.26; clan: C06 0.28; gov: C20f 0.16 |
| G16 | 24 | f | artist | bun smile | 기루 기녀 여 청년 | 중년 black: G10 0.18; shadow: C16f_n3 0.33; sect: K_sect_hdf_n1 0.23; clan: C04f_n2 0.34 |
| G17 | 24 | f | demon | bun scowl | 마교 여살수 여 청년 | 중년 shadow: C16f_n3 0.22 |
| G18 | 50 | f | demon | fat scowl | 마교 노장로 여 중년 | 노년 civ: A30_n1 0.35; shady: D12_n4 0.20; gov: C21f 0.38 |
| G19 | 28 | f | tao | fat topknot | 도관 관주 여도사 여 중년 | 중년 civ: G03 0.43; black: G09 0.44; sect: K_sect_hdf_n1 0.19; clan: C04f_n2 0.36 |
| G20 | 17 | f | civ |  | 빨래하는 하녀 여 청년 | 중년  |
| G21 | 24 | f | inn | longhair smile | 술도가 아낙 여 청년 | 중년  |
| G22 | 30 | f | merchant | bun | 상단 여주인 여 중년 | 중년 shadow: C16f_n3 0.29; sect: K_sect_dgf 0.31 |
| G23 | 19 | f | artist | smile | 청루 새내기 기녀 여 청년 | 중년  |
| G24 | 22 | f | artist |  | 비파 타는 악기 여 청년 | 중년  |
| G25 | 26 | f | artist | bun | 피리 부는 기녀 여 청년 | 중년 shadow: C16f_n3 0.33 |
| G26 | 30 | f | artist | tall | 교방 악사장 여 중년 | 중년 civ: G03 0.18; black: G10 0.19; shadow: C17_o2 0.24; sect: K_sect_hdf_n1 0.24; clan: C06 0.49; mart: C08f_n1 0.23 |
| G27 | 50 | f | artist |  | 퇴기 기방 주인 여 중년 | 노년 civ: A29_n1 0.24; shadow: C18f 0.27; gov: C19f_n1 0.23 |
| K_sect_dgf | 49 | f | sect | bun muscle thin | 정파 문파 당주·각주 여 · 키 색 무복(문파 색으로  | 노년 civ: E08 0.20; black: C13f_n1 0.18; sect: K_sect_elf 0.40; clan: C05f 0.40; mart: C09f 0.22 |
| K_sect_dgf_2 | 28 | f | sect | bun muscle tall | 정파 문파 당주·각주 여 얼굴2 · 키 색 무복(문파  | 중년 shadow: C17_o2 0.32; sect: K_sect_dgf 0.45; clan: C04f_n2 0.18 |
| K_sect_dgf_3 | 54 | f | sect | bun mole muscle scowl thin | 정파 문파 당주·각주 여 얼굴3 · 키 색 무복(문파  | 노년 civ: E08 0.18; black: C13f_n1 0.27; sect: K_sect_elf 0.27; clan: C05f 0.27; mart: D04_n1 0.17 |
| K_sect_dgm | 50 | m | sect | fat muscle mustache thin topknot | 정파 문파 당주·각주 남 · 키 색 무복(문파 색으로  | 노년 civ: A26_n2 0.26; black: C14m_o4 0.22; shady: D12_s4 0.20; shadow: C17m_n3 0.17; sect: K_sect_hdm 0.48; clan: C05_n3 0.23; mart: C09 0.30; escort: C29_n7 0.18; gov: B24_n3 0.34 |
| K_sect_dgm_2 | 28 | m | sect | muscle tall thin topknot | 정파 문파 당주·각주 남 얼굴2 · 키 색 무복(문파  | 중년 black: C14m_n2 0.28; shady: D12_n2 0.22; sect: K_sect_g1m 0.49; clan: C05_s3 0.21; mart: C08_o1 0.52; escort: C29_n5 0.17; gov: E06_n1 0.15 |
| K_sect_dgm_3 | 56 | m | sect | bald dark muscle mustache short | 정파 문파 당주·각주 남 얼굴3 · 키 색 무복(문파  |   |
| K_sect_dgm_4 | 63 | m | sect | beard longface muscle tall thin topknot | 정파 문파 당주·각주 남 얼굴4 · 키 색 무복(문파  |   |
| K_sect_dgm_5 | 68 | m | sect | beard longface muscle mustache scar thin topknot | 정파 문파 당주·각주 남 얼굴5 · 키 색 무복(문파  |   |
| K_sect_dgm_n1 | 44 | m | sect | fat muscle mustache smile | 정파 당주, 뚱뚱 | 노년 civ: A27_n2 0.36; black: C15_n1 0.35; sect: K_sect_hdm 0.37; clan: C06m_n1 0.36; mart: C09 0.26; gov: B24_s4 0.42 |
| K_sect_elf | 67 | f | sect | bun longface muscle thin topknot | 정파 문파 장로 여 · 키 색 무복(문파 색으로 칠함) |   |
| K_sect_elf_2 | 28 | f | sect | bun muscle scowl tall topknot | 정파 문파 장로 여 얼굴2 · 키 색 무복(문파 색으로 | 중년 black: G10 0.16; shadow: C17_o2 0.36; sect: K_sect_hdf_n1 0.50; clan: C04f_n2 0.18; mart: C08f_n1 0.18 |
| K_sect_elf_3 | 78 | f | sect | bun muscle thin topknot | 정파 문파 장로 여 얼굴3 · 키 색 무복(문파 색으로 |   |
| K_sect_elm | 66 | m | sect | beard dark muscle scowl topknot | 정파 문파 장로 남 · 키 색 무복(문파 색으로 칠함) |   |
| K_sect_elm_2 | 63 | m | sect | longface muscle scowl tall thin topknot | 정파 문파 장로 남 얼굴2 · 키 색 무복(문파 색으로 |   |
| K_sect_elm_3 | 52 | m | sect | beard fat muscle scar thickbrow topknot | 정파 문파 장로 남 얼굴3 · 키 색 무복(문파 색으로 | 노년 civ: A27_n2 0.31; black: C15_n1 0.48; sect: K_sect_hdm 0.51; clan: C06m_n1 0.42; mart: C09 0.37; escort: C29_n1 0.16; gov: B24_s4 0.47 |
| K_sect_elm_4 | 80 | m | sect | beard muscle scowl tall thin topknot | 정파 문파 장로 남 얼굴4 · 키 색 무복(문파 색으로 |   |
| K_sect_elm_n1 | 71 | m | sect | beard tall thin | 정파 장로, 장신 백염 |   |
| K_sect_g1f | 32 | f | sect | bun fat muscle | 정파 문파 일대제자·교두 여 · 키 색 무복(문파 색으 | 중년 civ: A23 0.39; black: G09 0.29; shadow: C17_o2 0.16; sect: K_sect_dgf 0.24; clan: C04f_n2 0.45; escort: C29f 0.33 |
| K_sect_g1f_2 | 27 | f | sect | bun muscle roundface | 정파 문파 일대제자·교두 여 얼굴2 · 키 색 무복(문 | 중년 black: C13f_n3 0.20; shadow: C17_o2 0.25; sect: K_sect_dgf_3 0.29; clan: C04f_n2 0.17; escort: C29f 0.22 |
| K_sect_g1f_n2 | 61 | f | sect |  | 정파 늙은 일대 여제자 (Gemini) |   |
| K_sect_g1f_n3 | 57 | f | sect |  | 정파 늙은 여제자, 건장 (Gemini) |   |
| K_sect_g1m | 44 | m | sect | dark muscle mustache scowl thin topknot | 정파 문파 일대제자·교두 남 · 키 색 무복(문파 색으 | 노년 civ: A26_n2 0.20; black: C13_n13 0.22; shadow: C17m_n3 0.18; sect: K_sect_dgm_4 0.38; clan: C05_n2 0.27; escort: C29_n4 0.25 |
| K_sect_g1m_2 | 39 | m | sect | beard muscle roundface scar smile | 정파 문파 일대제자·교두 남 얼굴2 · 키 색 무복(문 | 노년 civ: A27_n2 0.26; black: C15_n1 0.40; sect: K_sect_hdm 0.29; clan: C06m_n1 0.30; mart: C09 0.34; gov: B24_s4 0.37 |
| K_sect_g1m_3 | 47 | m | sect | bald muscle mustache roundface short | 정파 문파 일대제자·교두 남 얼굴3 · 키 색 무복(문 | 노년 civ: A25_n3 0.37; black: C15_s4 0.34; sect: K_sect_dgm_3 0.45; clan: C06m_n1 0.20; mart: C09 0.23; escort: C29_n6 0.44; gov: B24_s4 0.31 |
| K_sect_g1m_n2 | 61 | m | sect |  | 정파 늙은 일대제자, 마른 (Gemini) |   |
| K_sect_g1m_n3 | 67 | m | sect |  | 정파 늙은 일대제자, 통통 (Gemini) |   |
| K_sect_g2f | 28 | f | sect | bun eyepatch longface scar square tall thin | 정파 문파 이대제자 여 · 키 색 무복(문파 색으로 칠 | 중년 sect: K_sect_dgf 0.33 |
| K_sect_g2f_2 | 25 | f | sect |  | 정파 문파 이대제자 여 얼굴2 · 키 색 무복(문파 색 | 중년 black: G10 0.22; shadow: C16f_n3 0.33; sect: K_sect_dgf 0.15 |
| K_sect_g2f_3 | 31 | f | sect | bun eyepatch mole tall thin | 정파 문파 이대제자 여 얼굴3 · 키 색 무복(문파 색 | 중년 sect: K_sect_dgf_3 0.34 |
| K_sect_g2f_4 | 24 | f | sect | tall | 정파 문파 이대제자 여 얼굴4 · 키 색 무복(문파 색 | 중년 black: C14_o1 0.17; shadow: C17_o2 0.17; clan: C06 0.20; mart: C08f_n1 0.18 |
| K_sect_g2f_n1 | 22 | f | sect | ponytail smile tall | 정파 이대 여제자, 키 큰 말괄량이 | 중년 mart: C08f_n1 0.32 |
| K_sect_g2m | 27 | m | sect | fat muscle square stubble topknot | 정파 문파 이대제자 남 · 키 색 무복(문파 색으로 칠 | 중년 civ: A27_n1 0.19; black: C13_n5 0.16; shady: D12_n2 0.26; shadow: C18 0.28; sect: K_sect_dgm 0.47; clan: C05_s3 0.53; mart: C07_n5 0.37; escort: B31_n1 0.24; gov: E06_n2 0.19 |
| K_sect_g2m_2 | 25 | m | sect | buckteeth mustache narroweyes pale topknot | 정파 문파 이대제자 남 얼굴2 · 키 색 무복(문파 색 | 중년 shady: D12 0.27; sect: K_sect_g1m 0.21; mart: C08_o1 0.26; escort: C29_n5 0.16; gov: E06_n1 0.16 |
| K_sect_g2m_3 | 31 | m | sect | beard longface thin topknot | 정파 문파 이대제자 남 얼굴3 · 키 색 무복(문파 색 | 중년 black: C14m_n2 0.29; shady: D12_n2 0.26; shadow: C18 0.20; sect: K_sect_hdm_n1 0.52; clan: C05_s3 0.29; mart: D07 0.35; escort: C29_n5 0.28; gov: E06_n1 0.23 |
| K_sect_g2m_4 | 26 | m | sect | beard muscle roundface smile stubble topknot | 정파 문파 이대제자 남 얼굴4 · 키 색 무복(문파 색 | 중년 civ: A20 0.17; black: C14m_o3 0.29; shady: D12_n2 0.21; shadow: C18 0.23; sect: K_sect_g1m_2 0.32; clan: C05_s3 0.46; mart: C08_o1 0.39; escort: C29_n5 0.52; gov: A21 0.24 |
| K_sect_g2m_5 | 29 | m | sect | mole thin topknot | 정파 문파 이대제자 남 얼굴5 · 키 색 무복(문파 색 | 중년 black: C14m_n2 0.20; shady: D12 0.23; sect: K_sect_g1m 0.40; clan: C05_s3 0.15; mart: C08_o1 0.30; gov: E06_n1 0.17 |
| K_sect_g2m_6 | 27 | m | sect | muscle square thickbrow topknot | 정파 문파 이대제자 남 얼굴6 · 키 색 무복(문파 색 | 중년 sect: K_sect_g1m 0.41; clan: C05_s3 0.31; mart: C08_o1 0.39; escort: C29_n5 0.17 |
| K_sect_g2m_n1 | 23 | m | sect | fat messy smile topknot | 정파 이대제자, 덩치 | 중년 civ: A20 0.26; black: C13_n5 0.21; shady: D12_n1 0.20; sect: K_sect_dgm 0.37; clan: C04_n4 0.22; mart: C08 0.26; escort: C29 0.20; gov: E06_s3 0.28 |
| K_sect_g3f | 17 | f | sect | braid short | 정파 문파 삼대제자 여 · 키 색 무복(문파 색으로 칠 | 중년 black: C14_o1 0.18 |
| K_sect_g3f_2 | 19 | f | sect | ponytail scar smile tall thickbrow | 정파 문파 삼대제자 여 얼굴2 · 키 색 무복(문파 색 | 중년 black: C14_o1 0.21; mart: C08f_n1 0.21 |
| K_sect_g3f_3 | 18 | f | sect | longface pale thin | 정파 문파 삼대제자 여 얼굴3 · 키 색 무복(문파 색 | 중년  |
| K_sect_g3f_4 | 18 | f | sect | longhair ponytail roundface smile | 정파 문파 삼대제자 여 얼굴4 · 키 색 무복(문파 색 | 중년  |
| K_sect_g3f_n1 | 15 | f | sect | fat roundface | 정파 삼대 여제자, 통통한 아이 | 청년 civ: A17_3 0.39; shady: B30_n1 0.23; mart: D06 0.22 |
| K_sect_g3m | 18 | m | sect | topknot | 정파 문파 삼대제자 남 · 키 색 무복(문파 색으로 칠 | 중년 shadow: C18 0.16; sect: K_sect_g1m 0.29; mart: C08_o1 0.28 |
| K_sect_g3m_2 | 19 | m | sect | fat messy smile topknot | 정파 문파 삼대제자 남 얼굴2 · 키 색 무복(문파 색 | 중년 black: C14m_o1 0.17; shady: D12_n2 0.28; sect: K_sect_dgm 0.19; mart: C08 0.21; gov: A21 0.16 |
| K_sect_g3m_3 | 20 | m | sect | dark muscle scar topknot | 정파 문파 삼대제자 남 얼굴3 · 키 색 무복(문파 색 | 중년 black: C14m_o1 0.21; shadow: C17m_n2 0.23; sect: K_sect_g1m 0.31; clan: C04_n4 0.32; mart: C07_n5 0.46; escort: B31_n1 0.23; gov: E06_n2 0.20 |
| K_sect_g3m_4 | 17 | m | sect | pale short thin topknot | 정파 문파 삼대제자 남 얼굴4 · 키 색 무복(문파 색 | 중년 sect: K_sect_g1m 0.23; mart: C08_o1 0.17 |
| K_sect_g3m_5 | 21 | m | sect | longface scar scowl tall thin topknot | 정파 문파 삼대제자 남 얼굴5 · 키 색 무복(문파 색 | 중년 black: C14m_n2 0.21; shady: D12 0.17; shadow: C17m_n2 0.20; sect: K_sect_g1m 0.24; mart: C08_o1 0.19; escort: B31_n1 0.20; gov: E06_n1 0.16 |
| K_sect_g3m_6 | 20 | m | sect | smile tall thin topknot | 정파 문파 삼대제자 남 얼굴6 · 키 색 무복(문파 색 | 중년 black: C14m_n2 0.32; shady: D12 0.23; sect: K_sect_g1m 0.28; mart: C08_o1 0.26 |
| K_sect_hdf | 57 | f | sect | bun fat muscle scowl tall thickbrow thin | 정파 문파 장문인 여 · 키 색 무복(문파 색으로 칠함 |   |
| K_sect_hdf_n1 | 48 | f | sect | bun scowl tall | 정파 여장문인 | 노년 civ: E08 0.27; shadow: C18f 0.21; sect: K_sect_hdf 0.29; clan: C05f_n1 0.23; mart: C09f 0.16; gov: C19f_n1 0.32 |
| K_sect_hdf_n2 | 64 | f | sect | bun smile thin | 정파 여장문인, 작은 노파 |   |
| K_sect_hdm | 58 | m | sect | beard fat mole muscle tall thin | 정파 문파 장문인 남 · 키 색 무복(문파 색으로 칠함 |   |
| K_sect_hdm_n1 | 52 | m | sect | beard thin | 정파 장문인, 선비형 | 노년 civ: A26_n2 0.32; black: C13_n13 0.22; shadow: C17m_n3 0.23; sect: K_sect_elm_n1 0.43; clan: C05 0.43; mart: D07_s4 0.22; escort: C29_n4 0.41; gov: B24_n2 0.19 |
| K_sect_hdm_n2 | 66 | m | sect | bald fat scowl smile | 정파 장문인, 통통한 노인 |   |
| K_sect_hdm_n3 | 45 | m | sect | beard eyepatch fat muscle scar tall | 정파 장문인, 무골 | 노년 civ: A26_n2 0.17; black: C15_n1 0.26; sect: K_sect_hdm 0.40; clan: C05_n3 0.29; mart: D02_n1 0.26; escort: C29_s4 0.41; gov: B24_s4 0.23 |
| K_sect_kf | 12 | f | sect | roundface | 문파 NPC 아이 제자 여 · 키 색 무복(세력 색으로 | 청년 civ: A17_3 0.28; black: C14_3 0.21; shady: B30_n1 0.29; sect: K_sect_g1f_2 0.21; mart: B32 0.29; gov: C19f 0.21 |
| K_sect_kf_2 | 13 | f | sect | eyepatch mole smile | 정파 문파 어린 제자 여 얼굴2 · 키 색 무복(문파  | 청년 black: C13_n4 0.25; sect: K_sect_g2f_3 0.19; mart: D06 0.17 |
| K_sect_kf_n1 | 11 | f | sect |  | 정파 꼬마 여제자 (Gemini) | 청년 shady: B30 0.20; sect: K_sect_g2f_2 0.17; mart: B32 0.24 |
| K_sect_kf_n2 | 14 | f | sect |  | 정파 소녀 제자, 키 큰 (Gemini) | 청년 civ: G20 0.42; black: C13f_n4 0.18; shady: B30 0.15; shadow: C17 0.18; sect: K_sect_g2f_2 0.45; mart: B32_3 0.30; escort: C28_n6 0.29; gov: C20f_o1 0.25 |
| K_sect_km_2_s2 | 19 | m | sect | bun fat narroweyes | 정파 문파 어린 제자 남 얼굴2 · 키 색 무복(문파  | 중년 shady: D12_n2 0.21 |
| K_sect_km_3 | 14 | m | sect | ponytail tall | 정파 문파 어린 제자 남 얼굴3 · 키 색 무복(문파  | 청년 sect: K_sect_km_3_s2 1.00; escort: C28_n2 0.38 |
| K_sect_km_3_s2 | 18 | m | sect | ponytail tall | 정파 문파 어린 제자 남 얼굴3 · 키 색 무복(문파  | 중년  |
| K_sect_km_4 | 10 | m | sect | messy roundface smile | 정파 문파 어린 제자 남 얼굴4 · 키 색 무복(문파  | 청년  |
| K_sect_km_n1 | 12 | m | sect |  | 정파 꼬마 제자, 통통 (Gemini) | 청년 civ: A08_s2 0.32; escort: B31_n2 0.19 |
| K_sect_km_n2 | 10 | m | sect |  | 정파 꼬마 제자, 마른 (Gemini) | 청년 civ: A08_s2 0.43 |
| K_sect_km_s2 | 20 | m | sect | roundface smile thin topknot | 문파 NPC 아이 제자 남 · 키 색 무복(세력 색으로 | 중년 black: C14m_n2 0.29; shady: D12 0.31; shadow: C18 0.19; sect: K_sect_g1m 0.37; mart: C07_n5 0.28; escort: C29_n5 0.16; gov: E06_n1 0.17 |
| K_sect_tsf | 80 | f | sect | bun muscle scowl smile tall thin | 정파 문파 태상장로 여 · 키 색 무복(문파 색으로 칠 |   |
| K_sect_tsf_2 | 80 | f | sect | bun muscle scowl smile tall thin | 정파 문파 태상장로 여 얼굴2 · 키 색 무복(문파 색 |   |
| K_sect_tsm | 84 | m | sect | beard muscle smile tall topknot | 정파 문파 태상장로 남 · 키 색 무복(문파 색으로 칠 |   |
| K_sect_tsm_2 | 84 | m | sect | beard muscle smile tall topknot | 정파 문파 태상장로 남 얼굴2 · 키 색 무복(문파 색 |   |
