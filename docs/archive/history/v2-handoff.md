> 과거 기록 보관본입니다. 당시 지시·진행 상태를 현재 과제로 해석하지 않습니다. 현행 안내는 [문서 지도](../../README.md)에서 시작합니다.

> **과거 인수인계.** 2026-12-10에 작성되고 이후 일부 갱신된 상태 기록이다. “문서 단계”, 남은 작업과 푸시 지시를 현재 상태·권한으로 읽지 않는다. 현재 실행 구조는 [KB](../../kb/index.md), 실제 로드 순서는 [코드 지도](../../kb/generated/code-map.md)에서 확인한다.

# ver 2 세계 설계 인수인계 (2026-12-10)

클라우드 세션이 이 문서만 보고 끝까지 작업하고 커밋·푸시할 수 있게 쓴 인수인계다. 남은 작업은 4장 A~D 순서로 하고, 5장의 검사를 통과하면 6장대로 푸시한다.

## 1. 지금 무엇을 하고 있나

무협 인생 시뮬레이션 게임의 ver 2다. ver 2는 매 생을 무협 소설 한 편처럼 만든다. 그 바탕으로 1490~1639년의 고정 세계를 설계하고 있다. 지금은 코드가 아니라 문서 단계다.

| 문서 | 내용 |
|---|---|
| `docs/design/world/v2-world-150.md` | 세계의 큰 틀, 삼신, 오존십왕, 세력(마교 4궁 포함), 새외오궁, 연대기 1490~1639 |
| `docs/design/world/v2-cast-150.md` | 주요 인물 표(욕망, 비밀, 말투, 끝)와 인물끼리의 선 |
| `docs/design/world/v2-jeongpa-1490.md` | 정파 문파의 층과 짜임, 무림맹 직제, 1490년 정파 화경 72명 |
| `docs/design/world/v2-lives.md` | 주요 화경 인물과 군사의 일생 (1층) |
| `docs/research/v2-genre-research.md` | 장르 조사 |
| `docs/archive/history/v2-handoff.md` | 이 문서 |

## 2. 작업 규칙 (사용자가 정한 것)

- **대화.** 한국어로, 짧게(caveman 스타일) 쓴다. 답변 맨 끝에 `(adversarial review result : x, ambiguity : y)`를 적고, 두 값 모두 0.05 이하가 되게 보완한다.
- **문서.** 문서, 커밋 메시지, 메모는 평범한 문장으로 쓴다. 한 문장에 한 뜻을 담는다.
- **중간에 묻지 않는다.** 남은 일이 있으면 끝까지 하고, 검증되면 바로 `main`에 푸시한다. 푸시는 곧 배포다.
- **설계 질문만 예외.** 사용자가 숫자나 구조를 아직 정하는 중이면, 대화에서 구조만 제안한다. 스크립트를 돌리거나 문서를 고치지 않는다.
- **과설계 금지.** 사소한 기능을 크게 부풀리지 않는다. 확인하지 않은 사실을 근거로 쓰지 않는다.
- **커밋 메시지 끝줄.** `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- **줄바꿈.** 저장소 파일은 LF로 둔다. Python으로 쓸 때 `newline=''`을 준다.

## 3. 확정된 설계의 요점

자세한 결정 기록은 부록에 있다. 문서와 부록이 어긋나면 문서가 맞다. 부록 앞쪽에는 나중에 뒤집힌 결정도 남아 있다.

- **삼신.** 검신 진무량(화산, 1421), 도신 독고무(사도련주, 1424), 마신 혁무진(교주, 1428). 1490년에 현경 초입이고, 1516년 삼신단천에서 동귀어진으로 함께 죽는다. 현경은 이 셋뿐이다.
- **화경.** 초입, 완숙, 극의 세 단계뿐이다. 중은 없다. 극은 완숙보다 한 걸음 넘게 위다.
- **1490년 화경은 약 150명.** 정파 72, 마교 35, 사파 쪽 24, 새외 12, 관 7이다. 백대고수는 활발히 활동하는 이름난 고수급을 뜻하고, 실제로 100명이 아니다.
- **1차 무림대전 (1512~1517).** 1512년 봄 침공부터 1516년 가을 삼신단천까지 네 해 반, 그 뒤 여섯 달의 소탕을 거쳐 1517년 여름 낙양 휴전으로 끝난다(2026-12-13 사용자). 네 마당으로 진행한다. 새외 정복 도중 침공, 정마대전, 정사마 대전, 삼신단천, 천산 토벌과 관의 개입이다. 세계 문서 7절에 있다.
- **오존십왕.** 1538년 첫 천하제일무림대회 때 화경에 이른 채 살아 있던 중원 사람은 모두 존이나 왕이 된다. 그 대회에서 세워진다.
  - 칭호는 두 글자다(○존, ○왕).
  - 그 뒤에는 비무, 존의 인정, 사생결단으로 새 칭호를 얻는다. 빼앗지 않는다.
  - 마교와 새외는 셈에서 빠진다. 녹림과 새외의 강자는 "셈 밖의 왕"이다.
- **멸문 금지.** 큰 세력(무림맹, 사파, 마교)은 150년 동안 멸문하지 않는다. 문파 하나가 "거의 멸문"하는 것은 된다.
- **사건에는 까닭이 있어야 한다.** 이야기로 쓰고, 편의적인 전개(전지적 반전, 한 줄 결과)를 쓰지 않는다. 가벼운 피살이나 너무 강한 암살 집단은 없다.

## 4. 남은 작업

### A. 2층: 정파 밖 1490년 화경 한 줄 명단

새 문서 `docs/design/world/v2-masters-1490.md`를 만든다. 정파 문서(`v2-jeongpa-1490.md`)와 같은 꼴로 쓴다. 아래 표를 그대로 옮기고, 세력마다 머리말 두세 줄과 규모를 붙인다. 이미 다른 문서에 정해진 사실과 맞춘다.

- 마교 머리말에는 세계 문서 4절의 4궁·직제를 가리키는 줄을 넣는다.
- 사파 머리말에는 "사도련 밖의 방파는 방주 한 명만 화경"을 적는다.
- 관 머리말에는 "알려진 셋, 숨은 넷"을 적는다.
- 끝에 숫자 확인 절을 둔다. 마교 35, 사파 쪽 24, 관 7, 새외 12, 극의 수를 적는다.
- 1490년 마교에는 하후원평(1475년생)이 없다. 열다섯 살이기 때문이다. 좌사는 상관휘다.

#### 마교 · 수뇌와 직속

| 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|
| 광명좌사 | 상관휘 | 남 1432~1509 | 광명좌사 | 화경 극 | 1509년 병사, 하후원평이 잇는다 |
| 유명우사 | 반소하 | 여 1445~1516 | 유명우사 | 화경 극 | 단천협 |
| 좌대호법 | 철무경 | 남 1448~1516 | 좌대호법 | 화경 극 | 단천협 |
| 우대호법 | 공야단 | 남 1451~1516 | 우대호법 | 화경 극 | 단천협 |
| 철혈마검 | 냉무성 | 남 1450~1516 | 천마호위전주 | 화경 완숙 | 단천협 |

#### 마교 · 태상장로

| 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|
| 혈마 | 적무애 | 남 1420~1505 | 태상장로 | 화경 극 | 자연사 |
| 천수마모 | 장소옥 | 여 1425~1512 | 태상장로 | 화경 완숙 | 자연사 |
| 귀곡노마 | 음사광 | 남 1430~1518 | 태상장로 | 화경 완숙 | 자연사 |
| 흑풍노마 | 우천악 | 남 1433~1521 | 태상장로 | 화경 초입 | 자연사 |
| 백골마수 | 담운 | 남 1436~1525 | 태상장로 | 화경 초입 | 자연사 |
| 탈혼마군 | 경무 | 남 1438~1516 | 태상장로 | 화경 완숙 | 단천협 |
| 천음마녀 | 여소향 | 여 1440~1516 | 태상장로 | 화경 초입 | 단천협 |

#### 마교 · 장로원

| 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|
| 혈수마군 | 곽진 | 남 1440~1516 | 장로 | 화경 완숙 | 단천협 |
| 독안마군 | 차무 | 남 1442~1516 | 장로 | 화경 초입 | 단천협 |
| 파천마도 | 염철 | 남 1444~1516 | 장로 | 화경 완숙 | 단천협 |
| 흑영마군 | 묵소 | 남 1446~1516 | 장로 | 화경 초입 | 단천협 |
| 천면마군 | 요화 | 남 1448~1516 | 장로 | 화경 초입 | 1516년 천산 |
| 혈검마 | 도엽 | 남 1445~1516 | 장로 | 화경 완숙 | 단천협 |
| 귀수마 | 견량 | 남 1447~1516 | 장로 | 화경 초입 | 단천협 |
| 만독마 | 사구 | 남 1443~1516 | 장로 | 화경 초입 | 1516년 천산 |
| 철장마 | 굴무 | 남 1450~1516 | 장로 | 화경 초입 | 단천협 |
| 마령검 | 소휘 | 남 1449~1516 | 장로 | 화경 완숙 | 단천협 |
| 열화마군 | 적양 | 남 1451~1516 | 장로 | 화경 초입 | 단천협 |
| 음풍마녀 | 화련 | 여 1452~1516 | 장로 | 화경 초입 | 단천협 |
| 혈사마 | 권목 | 남 1446~1516 | 장로 | 화경 초입 | 단천협 |
| 천강마수 | 패무 | 남 1444~1516 | 장로 | 화경 완숙 | 단천협 |
| 혈무마모 | 수련 | 여 1448~1516 | 장로 | 화경 초입 | 1516년 천산 |
| 쇄혼마 | 감철 | 남 1450~1516 | 장로 | 화경 초입 | 단천협 |
| 귀검 | 사락 | 남 1453~1516 | 장로 | 화경 초입 | 단천협 |
| 흑혈검 | 문상 | 남 1455~1516 | 장로 | 화경 초입 | 단천협 |

#### 마교 · 궁과 각

| 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|
| 연화부인 | 고소란 | 여 1440~1516 | 천산궁주 | 화경 초입 | 1516년 천산에서 교도를 지키다 |
| 철골마군 | 혁련패 | 남 1445~1516 | 만마궁주 | 화경 초입 | 단천협 |
| 무면객 | 단 | 남 1450~1517 | 귀영궁주. 본명을 아는 사람이 없다 | 화경 초입 | 1517년 행방불명 |
| 적혈마도 | 우장 | 남 1452~1516 | 만마궁 파천각주 | 화경 초입 | 단천협 |
| 만리추종 | 궁한 | 남 1454~1516 | 귀영궁 천리각주 | 화경 초입 | 1516년 천산 |

#### 새외 · 북해빙궁

| 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|
| 빙후 | 설한영 | 여 1445~1496 | 궁주, 설빙화의 어머니 | 화경 완숙 | 1496년 병사 |
| 빙백수 | 냉월 | 여 1428~1510 | 호법 | 화경 초입 | 1510년 교의 원정에 맞서다 |
| 설무광 | 설무광 | 남 1455~1517 | 궁주의 동생 | 화경 초입 | 1510년 교의 길잡이, 1517년 빙궁에 처단 |

#### 새외 · 포달랍궁

| 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|
| 금강활불 | 금강활불 | 남 1440~1504 | 활불 | 화경 완숙 | 1504년 입적 |
| 밀종대호법 | 다르마 | 남 1445~1509 | 대호법 | 화경 완숙 | 1509년 교에 맞서다 |
| 흑교법왕 | 소남 | 남 1448~1509 | 법왕 | 화경 초입 | 1509년 교에 맞서다 |

#### 새외 · 남만 야수궁

| 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|
| 백수군 | 몽혁 | 남 1442~1525 | 궁주 | 화경 완숙 | 자연사 |
| 독사부인 | 아란 | 여 1450~1530 | 호법 | 화경 초입 | 자연사 |

#### 새외 · 대막 열사궁

| 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|
| 사막의매 | 테무르 | 남 1445~1505 | 궁주, 아르슬란의 아버지 | 화경 완숙 | 1505년 교와 싸우다 |
| 열풍도 | 카심 | 남 1450~1506 | 호법 | 화경 초입 | 1506년 교와 싸우다 |

#### 새외 · 요동 흑룡궁

| 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|
| 흑룡 | 완안극 | 남 1443~1520 | 궁주 | 화경 완숙 | 자연사 |
| 철기 | 포찰 | 남 1451~1525 | 호법 | 화경 초입 | 자연사 |

#### 사파 쪽 (24)

| 무리 | 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|---|
| 사도련 | 참마도 | 잠무 | 남 1445~1516 | 사도련 좌호법 | 화경 극 | 단천협 |
| 사도련 | 귀영쌍도 | 전삼 | 남 1448~1516 | 사도련 우호법 | 화경 완숙 | 단천협 |
| 사도련 | 독룡 | 포웅 | 남 1440~1516 | 장로 | 화경 완숙 | 단천협 |
| 사도련 | 흑사녀 | 초련 | 여 1450~1516 | 장로 | 화경 초입 | 단천협 |
| 사도련 | 사혈도 | 함도 | 남 1446~1515 | 장로 | 화경 초입 | 1515년 무림대전 |
| 사도련 | 철벽 | 표산 | 남 1449~1516 | 장로 | 화경 초입 | 단천협 |
| 사도련 | 흑요녀 | 길선 | 여 1452~1516 | 장로 | 화경 초입 | 단천협 |
| 사도련 | 만근도 | 대철 | 남 1447~1516 | 장로 | 화경 초입 | 단천협 |
| 사도련 | 칠살도 | 방진 | 남 1451~1515 | 장로 | 화경 초입 | 1515년 장강 전선 |
| 사도련 | 독수서생 | 원평 | 남 1453~1516 | 장로 | 화경 초입 | 단천협 |
| 흑수방 (장강) | 장강수룡 | 풍패 | 남 1442~1516 | 방주. 뇌천붕의 스승 | 화경 완숙 | 단천협 |
| 철혈방 | 철혈패도 | 저웅 | 남 1444~1516 | 방주. 종리패의 스승 | 화경 완숙 | 단천협 |
| 혈랑문 | 혈랑 | 필혁 | 남 1446~1516 | 문주. 구양척의 스승 | 화경 완숙 | 단천협 |
| 흑사방 | 독사 | 채련 | 여 1448~1516 | 방주 | 화경 초입 | 1516년 남궁 상단과의 싸움 |
| 귀도문 (하북) | 귀도 | 임견 | 남 1451~1516 | 문주 | 화경 초입 | 단천협 |
| 혈살방 (산서) | 혈살 | 형달 | 남 1450~1517 | 방주 | 화경 초입 | 1517년 고을을 털다 |
| 만사곡 (운남) | 만사노조 | 편상 | 남 1422~1516 | 곡주 | 화경 초입 | 자연사 |
| 철갑방 (산동 운하) | 철갑 | 두칠 | 남 1424~1515 | 방주 | 화경 초입 | 1515년 늙어 죽음 |
| 혈수방 (광동) | 혈수 | 어환 | 남 1455~1516 | 방주 | 화경 초입 | 단천협 |
| 독행 | 광마 | 호진 | 남 1438~1519 | 무소속 마두 | 화경 완숙 | 1519년 정파 추살대에게 |
| 독행 | 혈승 | 공호 | 남 1443~1516 | 소림 파문승 | 화경 초입 | 단천협 |
| 녹림 | 산군 | 곡웅 | 남 1444~1517 | 녹림 총표파자 | 화경 완숙 | 1517년 관군에게 |
| 수로채 | 장강일룡 | 용번 | 남 1437~1516 | 장강 수로채 총채주 | 화경 초입 | 1516년 조운선을 두고 싸우다 |
| 객경 | 독행창 | 나엽 | 남 1455~1516 | 사도련 객경 낭인 | 화경 초입 | 단천협 |

#### 관 (7)

| 구분 | 별호 | 이름 | 생몰 | 자리 | 경지 | 끝 |
|---|---|---|---|---|---|---|
| 알려짐 | 추풍도 | 정무겸 | 남 1440~1522 | 금의위 도지휘사 | 화경 완숙 | 1515년 물러나 1522년 죽음 |
| 알려짐 | 음수 | 황구 | 남 1442~1524 | 동창 제독(환관) | 화경 완숙 | 자연사 |
| 알려짐 | 백보천양 | 기연 | 남 1446~1525 | 금군 총교두. 악문의 스승 | 화경 초입 | 자연사 |
| 숨음 | 청의공봉 | 서원 | 남 1435~1512 | 황실 공봉 | 화경 초입 | 자연사 |
| 숨음 | 금강수 | 강무 | 남 1450~1520 | 황실 공봉 | 화경 초입 | 자연사 |
| 숨음 | 철편 | 사경 | 남 1452~1517 | 금의위 암행 | 화경 초입 | 1517년 서북 |
| 숨음 | 무영수 | 정소 | 남 1455~1515 | 동창 암행 | 화경 초입 | 1515년 동관에서 정탐 중 |

**A를 마친 뒤 할 일.**
- 세계 문서 3절의 "세력별 화경" 줄에 새 문서 링크를 단다.
- `v2-lives.md` 머리말의 링크가 새 문서와 맞는지 본다.

### B. 3층: 화경에 오를 후보의 규칙

`docs/design/world/v2-masters-1490.md` 끝에 "화경 후보 규칙" 절을 둔다. 사람을 고정하지 않고 규칙으로 정한다. 판마다 시뮬레이션(`tools/chronicle150.js`)이 이 규칙으로 누가 오르는지 정한다. 표 한 장과 설명 몇 줄이면 된다. 크게 만들지 않는다.

- **표의 칸.** 세력 / 후보 수(1490~1520년의 초절정 극) / 십 년마다 화경에 오를 확률 / 확률을 올리는 것 / 내리는 것.
- **올리는 것.** 사문의 절학, 기연, 전쟁터의 생사결, 스승의 화경.
- **내리는 것.** 부상, 마공의 살기(마교는 빨리 오르지만 수명이 줄어든다).
- **기본 흐름에서 이름을 고정하는 사람.** 1538년과 1623년의 존·왕 서른 명, 그리고 `v2-lives.md`에 일생이 있는 사람만 고정한다.
- **오존십왕의 수는 달라질 수 있다.** 1538년 첫 대회 때 살아 있는 중원 화경 수가 판마다 다르다. 그 수가 곧 1538년 존·왕의 수다. 기본 흐름이 5존 10왕이다.
- **시뮬레이션 코드는 이번 작업에 넣지 않는다.** 규칙 표만 쓴다. 코드 작업은 사용자가 따로 정한다.

### C. 이미지 생성 세션용 문구

새 파일 `art/prompts-v2-cast.md`를 만든다. 이미지는 별도의 로컬 세션이 ChatGPT로만 생성한다. 클라우드 세션은 문구만 쓴다.

**C-1. 전 생애 그림이 필요한 인물.** 플레이어가 여러 나이대에서 만나는 인물이다. 생몰과 플레이 가능한 시기(1490~1639)를 겹쳐서 단계를 정한다.

| 인물 | 단계 |
|---|---|
| 위소청, 남궁현, 구양척, 뇌천붕, 원각, 혁천기, 황보열, 공손척 | 청년(16~34), 중년(35~54), 노년(55~) |
| 갈문영, 운허자, 매운학, 연서진, 혁소운 | 소년·소녀(10~15), 청년, 중년, 노년 |
| 단목휘, 제갈연 | 청년, 중년 (노년 전에 죽는다) |
| 설빙화, 서문호, 탁발정 | 청년, 중년, 노년 |
| 삼신, 석진, 혜공, 남궁위 | 노년 (1490년에 이미 예순 안팎이다) |

나머지 존·왕과 일생 인물은 중년 한 장을 먼저 그리고, 필요하면 노년을 더한다.

**C-2. 문구에 지킬 규칙.**
- **스타일 블록.** `art/prompts-sample.md`의 "개정 4" 블록을 쓴다. 한국 무협 웹툰 그림체, 굵기가 변하는 먹선, 각진 검은 그림자, 날카로운 얼굴, 채도 낮은 옷, 전신, 투명 배경 PNG다.
- **배경은 반드시 투명.** 회색이나 흰색을 요청하지 않는다.
- **후속 문구에도 스타일 블록 전체를 반복한다.** "같은 그림체"만 쓰면 부드러운 애니 그림체로 흐른다.
- **나이 버전은 체형과 옷까지 바꾼다.** 얼굴형, 눈, 머리색 같은 정체성만 유지하고, 그 나이의 처지에 맞는 몸과 옷을 새로 적는다. 같은 채팅에서 후속으로 그린다.
- **인물마다 구체적으로 적는다.** 얼굴, 체형, 표정, 자세, 옷, 소품을 구체적으로 쓴다. 평범한 인물에는 "do not beautify"를 넣는다.
- **수장급은 존재감을 준다.** 교주, 맹주, 련주, 존급은 역동적인 자세와 저마다 다른 머리 모양을 준다.
- **미인은 느끼하지 않게.** 꽃잎, 반짝이, 홍조, 귀여운 미소를 쓰지 않는다.
- **얼굴이 겹치지 않게.** 기존 그림의 얼굴 변형이 아니라 새 인물로 그린다.
- **한 채팅에 한 인물.** 그 인물의 나이 단계를 차례로 그리고, 채팅 제목에 진행 상황을 적는다.

**C-3. 파일 꼴.** 인물마다 아래 꼴로 쓴다. 파일 첫머리에 개정 4 스타일 블록 전문을 한 번 싣고, 각 문구는 그 블록을 포함한 완성 문장으로 쓴다.

```
### 위소청 (여 1493~1575, 화산 검존)
- 정체성: (얼굴형, 눈, 머리색, 표시가 되는 특징)
- 청년 22세 (1515, 화산 삼대제자): 체형 / 옷 / 표정 / 자세 / 소품 → 문구
- 중년 45세 (1538, 맹주이자 검존): …
- 노년 75세 (1568, 물러나 화산으로): …
```

**C-4. 이미지 세션에 넘길 메모.** 파일 끝에 다음을 적는다.
- 생성은 ChatGPT로만 한다. 로컬에서는 `tools/codex_gen.py`(Codex CLI)로 돌릴 수 있다.
- 사용자에게 손으로 내려받게 하지 않는다. 가져오기는 `tools/import_art.py`로 한다.
- 그림을 넣은 뒤 키를 다시 잰다(`ART_H`). 등록 방식은 `art/INDEX.md`와 `art/roster_named.json`의 기존 꼴을 따른다.

### D. 남은 정합성 손질

- `v2-cast-150.md` 규칙 줄(단천협 생존자 설명)이 새 흐름(장강 전선 등 다른 싸움터)과 맞는지 본다.
- 세계 문서 9절 "다음에 정할 것"에서 이번에 정해진 항목을 지우고, 남은 것(암중세력을 둘지, 시뮬레이션 반영)을 남긴다.
- 날짜 모순을 찾는다. 사람마다 생몰, 자리에 오른 해, 화경에 오른 해, 죽은 해가 문서끼리 같아야 한다. 이번 세션에서 남궁현의 생몰을 1494~1591로 고쳤다(맹주를 1590년까지 했기 때문이다).

## 5. 검사

푸시 전에 아래를 확인한다.

```bash
# 옛 이름이 남아 있지 않은지 (0이어야 한다)
grep -c "오성\|1차 정마대전\|1494~1582" docs/v2-*.md
# 칭호가 두 글자인지
grep -o "[가-힣]왕(" docs/design/world/v2-world-150.md | sort -u
# 화경 수 (마교 35, 사파 쪽 24, 관 7, 새외 12)
grep -c "| 화경 " docs/design/world/v2-masters-1490.md
```

- 표의 행 수를 세서 세력별 숫자와 맞춘다.
- 새 문서의 링크가 실제 파일을 가리키는지 본다.
- 생몰 연도가 문서끼리 다른 사람이 없는지, 이름으로 grep해서 본다.

## 6. 커밋과 푸시

```bash
git fetch -q origin
git rebase -q origin/main
git add docs art/prompts-v2-cast.md
git commit -m "docs: <무엇을 했는지 한 줄>

<본문: 무엇을 왜>

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -q origin HEAD:main
```

- 작업 단위마다 커밋한다. A, B, C, D를 각각 커밋하면 된다.
- 다른 세션이 같은 저장소에 푸시한다. 푸시 직전에 다시 fetch하고 rebase한다.
- 다른 사람의 파일(`ui/`, `engine/`, `index.html` 등)은 건드리지 않는다.

## 7. 끝나면 사용자에게 보고할 것

- 만든 파일과 커밋 해시.
- A~D 각각에서 정한 것. 특히 B의 확률 숫자와 C의 인물 수.
- 확인하지 못한 것이 있으면 그대로 적는다.

## 부록. 사용자 결정 기록 (메모리 사본, 2026-12-10)

앞쪽에는 나중에 뒤집힌 결정도 있다. 뒤쪽 항목과 문서가 최신이다.

2026-12-13 사용자 결정으로 1차 무림대전을 1512~1517년으로 당겼다(새외 정벌 1504~1511). 아래 기록의 1520~1533년, 1509~1519년 같은 해는 그 전의 연표다.

On 2026-12-09, after reading a 46-year life log, the user said the game feels like a string of forced one-off events and meaningless repeated choices. They want a ver 2 overhaul. Each life should be the life of one wuxia web-novel protagonist. The surrounding cast should run from start to end, so that the choices add up to one complete story. The user stressed character (캐릭터성), a real world setting (세계관), and intrigue and strategy (모략, 지략). They want stories that are beautiful and merciless. They named 활협전 (活侠传, Legend of Mortal, Obb Studio 2024, Steam 1859910) as the feel they want.

The user has not yet decided the first slice or whether the v1 patch agents stop. I proposed a vertical slice: one origin, 15–40 years, 10–20 recurring characters, 2–3 arcs and 150–250 scenes, playtested before expanding.

**World frame (user decided, 2026-12-09):** The whole game world is one fixed 150-year span, not the old ~1000-year range. Every life is born somewhere inside that span. Because the span is fixed, the world can have a fixed cast: numbered generations of seats such as the n-th 무림맹주 and the m-th 천마신교 교주, plus named heads of houses and sects with set reigns, heirs and fates. The world's set people and big events are the same in every life; where and when I am born decides which of them I meet and at what age. This is a fixed world to be born into, not a "carry what I learned into the next run" loop. Do not frame it as 활협전-style replays. The protagonist is not tied to one faction (unlike 조활 in 당문): lives start from many places and stations — sects, houses, 사파 gangs, the cult, villages, merchants — and each reaches the same fixed world from its own door.

**The 150 years (user decided, 2026-12-09):** 1490–1639, from 무림 부흥기 to 쇠퇴기, including 새외 and 황궁. The world opens with three 현경, one each for 정·사·마 (a 삼존/삼성-style trio), and their mutual deterrence is the balance. Big factions must not be wiped out (멸문 금지); the world stays balanced, and wars move land, seats and standing. Building the history from simulation runs ("플레이 기반") is welcome. Current draft: docs/design/world/v2-world-150.md (천하삼존 = 검존 진무량, 도존 독고무, 마존 혁무진; genre research in docs/research/v2-genre-research.md).

**User corrections on the 150-year story (2026-12-10):**
- The user said my world read like I had not read any wuxia. Study genre sources (namu.wiki, DC, web novels) before designing world structure.
- Titles: use 검존·도존·마존 for the trio, not 검성·사황·천마.
- 천마신교 already existed before 1490. 현경 masters can live past 100; a 38-year-old 현경 is too young.
- Don't cram all of real history into the 150 years. The world has a past layer of legends: sect founders (개파조사), the first 천마, old 신투.
- Drop 왜구; it doesn't fit.
- A 사파 alliance splitting into 사흑련 and 사패련 is a good example of the kind of change wanted.
- A 사파 leader mediating peace is odd, and so are great factions going straight to all-out war.
- An 맹주 assassination as a war trigger was rejected as absurd.
- 황궁 and 새외 must take part in the story.

**User's world settings (2026-12-10, supersedes the earlier trio names):**
- **Trio and ages.** The age of 삼신: 검신 (정), 도신 (사), 마신 (마). All three are at the threshold of 현경 and 60–70 years old in 1490 (user changed this from 80–90); a 50-year-old 현경 is wrong. The 천마 is slightly ahead.
- **Who leads.** In 사파 and 마도 the strongest is the 련주 or 교주. The 정파 strongest is not the 맹주, and the 맹주 comes from 개방.
- **Balance.** 정파 is strongest but has no cause to start a war, and attacking the cult invites a 사파 strike from behind. There are some neutral zones and no large-scale fights early on.
- **Inside 정파.** Long peace has left entrenched elders, some of them corrupt. Infighting continues even during the all-out war.
- **Faction makeup.**
  - 정파: 구파일방 and 오대세가.
  - 마교: just 마교.
  - 사파: small gangs plus 사도련 (early), with 하오문 alongside.
- **천하 백대고수.** A loose title for famous active masters of late 초절정 and above, not a literal list of 100.
- **Court.** 관무불가침 holds, but the court has the most troops and some trained officials.
- **What starts the war.**
  - The war starts with a cult invasion.
  - The user noted that in the genre, a 마교 recruiting 정파 elders is rare; that is a hidden group's job. So no cult recruiting.
  - Whether to have a hidden group at all is undecided by the user.
  - 무림일통 is the cult's permanent goal. 사파 has it too, more weakly. Do not frame the war as an aging 천마's whim.
  - The user wants the cult creed defined. The doc now has a five-line creed.
- **삼신 lifespan and the war (user, 2026-12-10).**
  - A 현경 lives 100–110 years (user changed this from 120–130).
  - The 삼신 must be alive during the war; that keeps the balance. The user rejected having their deaths unlock the war.
  - In the doc, the war is 1520–1539 and the 삼신 die during it. The model birth year is about 1493.
- **How the war unfolds.** Feuds grow first, then turn into all-out war. That war is not one total battle but runs in phases over about 20 years.
- **Youth gatherings and the war's start (2026-12-10).**
  - 후기지수 means a young master under 30 (이립).
  - 용봉지회 is held periodically. I picked every 3 years; the user offered 1, 2 or 3 years.
  - The war should begin around the protagonist's age 27. (Superseded below: the war now starts in 1520.)
- **No relics.** Do not drive plot with relics like a 천마검.

**Why:** Patching the event-lottery layer for weeks has not removed the awkwardness.

**How to apply:**
- Measure design against 활협전's traits: a fixed main timeline with a deadline crisis; a small recurring cast, each with identity, stance, attitude and desire; personality and morality gating options; many endings and deaths.
- Do not add more disconnected events.
- Related: [[muhyub-story-not-convenience]], [[muhyub-events-need-cause]], [[muhyub-bonds-depth]].

**War aftermath and eras (user, 2026-12-10):**
- **Second war driver.** 마공 accumulates bloodlust, so the cult must turn it outward (user compared this to Toyotomi).
- **No 멸문.** No faction is destroyed by the war.
- **정파.** The war does not clear out the entrenched elders. Instead, overall 정파 strength drops.
- **사파.** The 규합 dissolves into a messy 사파 춘추전국. It later reunites as 사패련.
- **Overall shape.** The world moves from 구무림 to 신무림.
- **Naming.** The doc calls the pre-war 1510s the 전초전. The user had asked whether such a term exists.
- **삼신 die together (user, "일단은" = tentative).**
  - All three die together in the total battle of the 전면전.
  - Their level: 현경 threshold at the 1490 start; full 현경 mastery by the time of the 총력전.
  - The doc places the 총력전 around 1530.
- **After the 1st war (user, 2026-12-10):**
  - **A 2nd 정마대전 must happen.**
  - **정파.** Its old guard is cleared out too, correcting my earlier draft that kept them. 정파 also weakens.
  - **Cult losses.** The cult takes the biggest losses.
  - **Cult goes underground (genre cliché).** It works from the shadows with guerrilla raids on masters, information war, and 이간질 and 포섭. Post-war recruiting is fine.
  - **Cult grows extreme.** It uses human sacrifice and forbidden 마공 (life-burning, or blind to friend and foe) to get strong.
  - **Naming.** The doc calls the 1520 war the 1st 정마대전 and renames the founder's 1416 campaign 감숙혈전.
- **Court (user, 2026-12-10).**
  - No court intervention in the 1st war.
  - The court has ties with 정파, with a feel like Daoism as the state religion, and some exchange.
  - The court acts in the 2nd 정마대전 instead, through cult manipulation.
  - The player stays free to cross these lines.
- **Full chronicle and cast (2026-12-10).**
  - The user asked for a concrete chronicle through the end of the 2nd war and for the main characters. Both now live in docs/design/world/v2-world-150.md and docs/design/world/v2-cast-150.md.
  - Dates: 1차 정마대전 1520–1539, 2차 정마대전 1604–1619, 북망 휴전 1619.
  - 새외오궁 = 북해빙궁, 포달랍궁, 남만 야수궁, 대막 열사궁, 요동 흑룡궁. The last two are invented for this world.
  - Model birth years are 1493 and 1577.
- **1st war shape (user, 2026-12-10).**
  - **Sequence.** It starts as a 정마대전. When 정파 weakens, 사파 attacks 정파 and it becomes a 무림대전.
  - **The key-point battle.** At the war's key point, 정파 attacks first with its largest force, but the 교주 and the cult's top masters are already waiting. 정파 is swept away. 검신 comes to rescue them, and 사파 then joins for a three-way fight.
  - **The 삼신.** All three are evenly matched. The battle changes the terrain, and they all die. My name for the battle is 삼신단천 at 동관, and the place becomes 단천협.
  - **After the battle.** Most top masters on every side are dead. 정파 sweeps 천산 in rage, killing ordinary believers and civilians, and the survivors hold a grudge. The 사도련 heir asks for a truce, and 정파 accepts.
  - **Recovery and slump.** 사도련 dissolves as its strong factions go independent. Most 정파 sect heads and elders are dead. The cult is near-destroyed, and some of its masters and their heirs give up their humanity for revenge.
  - **Top hundred.** About 80 of the initial 백대고수 die or retire.
- **Court at the 1st war's end, and 오성십왕 (user, 2026-12-10).**
  - **Court.** It joins near the end of the 1st war and needs a strongest figure. The doc uses 황보열, 금의위 도지휘사.
  - **Rankings after the war.** 오성 = 정3, 사1, 관1 at 화경 극. 십왕 = 정5, 사2, 관2, 낭인1 at 화경 완숙. They are used in the 부흥기 and 쇠퇴기.
  - **Cult.** It is left out of the rankings because it was publicly near-destroyed. In hiding it has one 오성-level master whose insight is intact but whose body is ruined, plus two sound 왕-level masters raising heirs.
  - **Naming.** The user asked me to recommend names and affiliations. My picks are in docs/design/world/v2-world-150.md section 3, and the user has not confirmed them.
- **Naming corrections (user, 2026-12-10).**
  - 녹림 is not 사파.
  - Use unique 별호 instead of weapon-plus-tier titles: no 검성 / 검왕 split, no 살왕, 불수왕 or 무영왕.
  - 사파 names should feel 사파-like: 흑X, 혈X, 철혈방주 style.
  - 십왕 range from 화경 초입 to 완숙.
  - 사도련 survives its leader's death; only the strong factions go independent.
- **More corrections (user, 2026-12-10).**
  - **Names.** 십왕 should be titled ○왕 with the title fixed at exactly two characters (호왕, 맹왕, 수왕; the user suggested 궁왕 for the imperial side).
  - **화경 stages.** Only 초입, 완숙 and 극 exist; there is no 중. Widen the gap between 완숙 and 극.
  - **Casual deaths.** No casual 피살 or assassinations. Do not use an over-strong assassin group: why would killers that strong hide, and with what purpose?
  - **1st war deaths.** Most fighters over 35 die in the 1st war, which means most 일대제자. Sects leave only 삼대제자 and minimal teachers at home.
  - **새외.** The user said 새외 was missing from the rankings. I listed the 새외 lords and 녹림왕 as kings outside the 중원 count, keeping the user's 정·사·관·낭인 seat counts. This placement is unconfirmed.
- **오존십왕 (user, 2026-12-10, supersedes 오성십왕).**
  - **존 titles.** 존 not 성: 검존, 도존, 불존, 혈존, 관존.
  - **왕 titles.** Always two characters. 철왕 and 패왕 for 사파, 창왕 rather than 철왕 for the court, and 낭왕 must be the 낭인.
  - **How titles change.** It starts as 5존10왕. A title is gained by beating or drawing a holder, so the count can grow (for example 7존, 13왕 or 9왕). The protagonist can become 왕 or 존.
  - **When it is named.** The name is set after the war. After a few recovery years the 천하제일무림대회 starts.
  - **Who holds the titles.** Post-war sect heads needn't be strongest. Use 태상장로 and 태상가주 for many title holders, with only some active heads.
  - **사파 relations.** A 사파 union leader is only about 초절정 극; otherwise the union wouldn't split. Post-war 정사 relations are relatively friendly (extreme 사파 excluded), with an exchange meeting.
  - **Survivors and hermits.** The first 존 and 왕 are mostly war survivors; the titles are given to those who survived, because masters sitting out such a war makes no sense. The user later dropped hermits for now ("다 아쉽네").
- **Title rule detail (user).** Titles are not taken from the loser.
  - **비무.** Beating a 왕 in 비무 earns you a new 왕 title.
  - **사생결단.** Killing a holder in a 사생결단 removes one title and adds one.
  - **인정.** Recognition by a 존 also grants a title.
- **새외 conquest first (user).** Before invading the 무림, the cult conquers 새외 starting with the nearest. 정파 has no real exchange with 새외. Doc order is 열사궁 1509–11, then 포달랍궁 1512–14, then 빙궁 1515–17. 야수궁 and 흑룡궁 are untouched. The three conquered palaces break free in 1531 and help against the cult in 1611.
- **Golden age counts (user).**
  - **Why high.** The 삼신 era is a golden age, so pre-war realm averages stay high (the user rejected lowering them). Most die, leaving 5존10왕.
  - **화경 counts.** The doc has about 100 화경 in 1490, so 백대고수 ≈ 화경.
  - **Cult ranks.** The cult ladder follows the user: 좌우사·대호법 화경 극, 태상장로 화경 초입~완숙, 장로·궁주 초절정 극~화경 초입, 각주 초절정 극, 당/단주 초절정 초입~완숙, 대주 절정 완숙~극.
  - **Exceptions.** These levels are typical, not absolute. 화경 완숙 or 극 elders exist.
  - **Five palaces.** 천산궁, 만마궁, 암독궁, 귀영궁, 천보궁.
- **1st 무림대전 flow (user, 2026-12-10).**
  - **새외 first.** The cult subdues nearby 새외 (close to 천산, little 정파 influence) and turns east mid-conquest. 정파 watches warily. Unrelated to 용봉지회.
  - **Early war.** The cult sweeps early, and nearby big sects and 구파 hold out but are nearly destroyed. A standoff follows.
  - **사파 joins.** When 정파 pushes back, 사파 attacks under the banner of purging a corrupt, hypocritical 정파. The three-way war is hopeless.
  - **삼신단천.** The 삼신's mutual-death strike sweeps away most troops, including 후기지수 and wartime 화경.
  - **천산 and 관.** 정파 extremists immediately take 천산 (정파 holds it). The court ends the overheated pursuit with sheer numbers.
  - **Titles.** Survivors who reached 화경 (excluding 마교 and 새외) qualify as 존 and 왕, mostly people who fought and won on other fronts. 5존10왕 is the default worldline and can change.
  - **Naming and 군사.** The whole war is called 1차 무림대전. Each side has a 군사.
- **150 화경 (user).** 백대고수 = active famous tier, not literally 100.
  - **사파.** 사파 gangs outside 사도련 rarely have 2 화경. 녹림 and 수로채 side with 사파.
  - **관 and 낭인.** 관 has 7 화경: 3 public, 4 hidden at 초입. 낭인 attach to factions.
  - **정파 tiers.** 정파 has big sects outside 구파일방, plus countless mid and small sects. 표국 has no 화경. Detailed in docs/design/world/v2-jeongpa-1490.md.
  - **Cult structure.** The cult has 4궁 8각 24당 24단. 교두 is a post, not a rank.
