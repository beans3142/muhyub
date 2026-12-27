# 화면과 자산

## 화면의 위치

[공용 UI](../../src/ui/core.js)는 `Game` 진행기, 기록·해금, 초상 선택 등의 공용 함수를 제공한다. 실제 화면 렌더링과 hooks의 상당 부분은 [V2 HTML](../../v2/index.html) 안에 남아 있다. `src/ui/`만 찾아서는 화면 전체가 나오지 않는다.

V2에는 `src/ui/ui-pre.js`, `src/ui/ui.js`, `src/ui/cast-visuals.js`, `src/ui/cast-visuals.css`가 더해진다. 관계·상태·장면 전환은 `src/ui/relationships.js`, `src/ui/statuses.js`, `src/ui/cutscenes.js`도 확인한다. 생애에서 전투 화면을 여는 코드는 HTML의 `openBout`·`hooks.onCombat`과 `src/combat/engine/bout.js`에 걸쳐 있다.

## 기록과 저장 키

`src/ui/core.js`는 기본 키 `gangho_v3`와 옛 `gangho_v2` 기록을 사용한다. `src/ui/ui-pre.js`는 Storage 메서드를 감싸 이를 각각 `gangho_ver2`, `gangho_ver2_old`로 매핑한다. V2 시작점은 `sessionStorage`의 `v2_start`도 사용한다. 이 코드는 공용 UI보다 먼저 실행된다.

지난 생·업적·해금 기록과 실행 중인 한 생 전체의 저장은 같은 기능이 아니다. 저장 문제를 조사할 때 현재 생성기를 복원할 수 있다고 가정하거나 사용자 기록을 임의로 지우지 않는다.

## 초상과 생성 파일

| 자료 | 역할·변경 경로 |
| --- | --- |
| `assets/chars/`, `assets/thumbs/`, `assets/bg/` | 초상·얼굴 썸네일·배경의 실제 자산 |
| `assets/roster*.json` | 자산 목록과 생성·설명 메타데이터. 생성 도구가 실제로 읽는 파일을 확인 |
| `assets/fac_art.js`, `assets/INDEX.md` | `scripts/assets/gen_art_index.js`가 쓰는 출력. 손으로만 수정하면 재생성 시 덮일 수 있음 |
| `assets/portrait_meta.js` | `scripts/assets/gen_portrait_meta.js`의 출력. 원본 자료와 정규식에 따라 분류가 달라짐 |
| `assets/face_graph.js` | 얼굴 연결 자료. 파일명만으로 원본·출력을 단정하지 말고 호출·생성 도구를 확인 |
| `src/data/characters/cast-portraits.js` | V2 주요 인물·또래의 나이별 초상 매핑과 부분 세트 처리 |
| `assets/source/tang/`, `artifacts/` | 생성·검토 자료와 QA 증거. 여기 있다는 것만으로 본편 사용 중인 자산은 아님. 채택 원본·재현 도구 및 QA 증거는 보존 |

현재 사용자의 프로젝트 지침은 새 이미지 생성 금지다. 기존 실제 자산의 연결·검증과 QA 화면 캡처를 구별한다. 메타데이터 도구에서 `\bshy`를 `shy`로 바꾸면 `bushy`가 잘못 분류되는 사례가 있었다. 생성 도구를 바꾸면 출력의 의미 차이를 검사한다.

자산 선택에는 나이·성별·성장 세트·변장·대역이 얽힌다. 파일 HTTP 200, 매핑 존재, 실제 게임 화면에 올바른 그림이 나온다는 사실은 각각 따로 확인한다. 관련 검사는 `tests/checks/check_cast_visuals.cjs`, `check_portraits.js`, `check_tang_visuals.cjs` 등에서 찾는다.

## 경로를 유지하는 이유

HTML의 상대 경로, `<base>`, 초상 ID, 생성 도구, 과거 QA가 기존 폴더를 참조한다. 이번에는 탐색 문서와 메타데이터를 구조화했으며 자산·엔진을 일괄 이동하지 않았다. 실제 이동이 필요하면 먼저 참조 목록과 재현 검사를 만든 뒤 별도 변경으로 진행한다.
