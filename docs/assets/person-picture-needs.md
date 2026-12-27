# 뽑아야 할 인물 그림

맞는 그림이 없는 사람은 남의 옷을 입히지 않고 검은 실루엣(`assets/chars/SIL_<성별><0 아이·1 어른·2 노인>.png`)으로 세운다. 판정은 `src/ui/core.js`의 `misfit`과 `orSil`이다. 그림을 뽑아 `assets/chars`에 넣고 부류를 적으면 실루엣은 저절로 사라진다.

다시 세는 법:

- `node scripts/audits/face_audit/pairs.js artifacts/face-audit/n1.json 31337 45000` (씨앗을 바꿔 셋을 나란히), 이어서 `node scripts/audits/face_audit/need.js artifacts/face-audit/n*.json`
- 드문 역할까지: `node scripts/audits/face_audit/roles.js`
- 눈으로 보기: `python scripts/audits/face_audit/people.py out.jpg 1 artifacts/face-audit/n*.json`

아래는 2026-12-26에 생 45번, 사람 4,690명을 센 값이다.

2026-12-26에 스물세 장을 넣었다. 중년 평민 다섯, 촌장 셋, 늙은 평민 셋, 저잣거리 소년 둘, 산적 넷, 상인 둘, 어린 평민 소년 둘, 어린 살수 남녀 하나씩이다. 넣은 뒤 중년 평민의 `N02`는 132명 중 84명에서 92명 중 21명으로 줄었다.

## 아직 뽑을 것

| 자리 | 번호 | 장수 |
|---|---|---|
| 어린 군졸, 남 열~열다섯 | `B24_n4` | 1 |
| 동자승, 남 열 살 아래 | `C22m_n2`, `C22m_n3` | 2 |
| 어린 비구니, 열 살 아래와 열~열다섯 | `C22_n3`, `C22_n4` | 2 |
| 젊은 의원 남(지금 31명 중 30명이 `B27_s2`) | `B27_n10`, `B27_n11` | 2 |
| 객잔 할머니 | `B14_n2` | 1 |

소속을 모르는 「어린 제자」도 실루엣이 될 수 있다. 문파 무복은 소속 색이 있어야 칠하기 때문이고, 새 그림으로 풀 일은 아니다.

## 뽑는 법

1. `python scripts/assets/style_sheet.py sheet.png N02 E04_n3 B12_n2 C16_n1`처럼 우리 그림 넷을 한 장에 모은다. 옷에 때와 누더기가 많은 그림만 모으면 얼룩 질감이 덧칠되므로 깨끗한 옷을 고른다.
2. Gemini에 그 장을 올리고 「같은 작가의 다섯째 인물」을 청한다. 「옷은 단색, 때·꿰맨 자국·빗금 없음, 중국 옛 옷, 바탕은 #FF00FF」를 매번 적는다. 외투·허리띠라고만 쓰면 서양 옷이 나온다.
3. `python scripts/assets/key_magenta.py`로 바탕을 지우고, 있는 그림 옆에 놓고 견준다.

## 따로 있으면 좋은 것

손에 든 것 없는 평민 여자(열여섯~쉰넷) 3장, 마흔 줄 비구니 1장, 동영 검객(지금은 산적 그림) 남녀 2장, 외팔·외눈·복면 차림. 지금은 가까운 그림으로 서므로 급하지 않다.
