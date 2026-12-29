# 강호 천만 분의 일

무협 세계에서 한 사람의 출생부터 죽음까지 진행하는 브라우저 인생 시뮬레이션이다. 현재 V2는 1490년 출생과 고정 세계 연표 위에 공용 생애 엔진을 얹는다.

- [지식 베이스](docs/kb/index.md): 구조, 도메인별 코드, 작성·검증 절차와 확인된 한계
- [검색형 파일 지도](docs/kb/browse.html): 코드·문서·검사 도구의 경로, 분류, 진입점별 로드 관계
- [전체 문서 목록](docs/kb/generated/documents.md): 현재 규칙·설계 자료·과거 기록 구분
- [문서 지도](docs/README.md): 현행 규칙·단계 설계·과거 기록 구분
- 구조화 검증 보고서(로컬 보관 `artifacts/qa-knowledge/report.html`): 검사 범위·실제 화면·미검증 사항

## 실행

저장소 루트에서 실행한다. 게임 자체에는 npm 설치나 빌드 과정이 없다. Python은 아래 로컬 서버와 지식 베이스 생성기에, Node.js는 엔진 검사 도구에 사용한다. 개별 이미지·브라우저 검사 도구는 별도 의존성이 있을 수 있다.

```text
python -m http.server 8886 --bind 127.0.0.1
```

게임: <http://127.0.0.1:8886/v2/index.html> (루트 `index.html`은 이 화면으로 넘긴다)

지도 위를 걸어 다니며 사는 새 화면(v4)은 <http://127.0.0.1:8886/v4/index.html>이다. 엔진과 글은 v2와 하나이고, 다 될 때까지 v2가 기본 화면이다. 설계는 [지도 위에서 사는 화면](docs/design/world/v4-map-walk.md)에 있다.

2026-12-22부터 v2가 기본 화면이다. <https://daehoon.games/muhyub/>는 <https://daehoon.games/muhyub/v2/index.html>로 넘어간다. v1 화면은 2026-12-28에 지웠다(원본은 Git 기록에 있다). 공용 엔진만 굴리는 도구는 `tools/lib/base_scripts.html`의 스크립트 목록을 읽는다. `v3.html`은 루트로 보내는 호환 진입점이다. 배포 전 캐시 버전은 `node tools/maintenance/stamp.js`가 `v2/index.html`에 새로 붙인다.

## 수정 시작점

| 작업 | 먼저 읽을 곳 |
| --- | --- |
| 전체 실행 구조·의존 순서 | [아키텍처](docs/kb/architecture.md), [생성된 코드 지도](docs/kb/generated/code-map.md) |
| 사건·관찰·전쟁·후속 이야기 | [세계와 사건](docs/kb/world-and-events.md), [사건 조건 정본](docs/v2-event-types.md) |
| 성장·전투·관계·문파·생업 | [도메인 지도](docs/kb/systems.md) |
| 초상·화면·생성 데이터 | [화면과 자산](docs/kb/assets-and-ui.md) |
| 검사·QA·배포 | [검증과 배포](docs/kb/testing-release.md) |
| 문서·스킬을 유지하거나 추가 | [유지보수 규칙](docs/kb/maintenance.md), [공통 스킬](docs/kb/skills.md) |

Codex와 Claude의 공통 프로젝트 지침은 [AGENTS.md](AGENTS.md)다. 단계 문서나 오래된 인수인계의 완료 표시는 현재 코드 검증을 대신하지 않는다.

## 지식 베이스 갱신

```text
python tools/build_knowledge_base.py
python tools/build_knowledge_base.py --check
```

생성기는 Git이 추적하는 파일을 읽는다. 새 문서·코드·스킬을 만들면 먼저 해당 파일을 `git add`하고 다시 생성한다. 런타임 코드와 게임 데이터를 실행하거나 바꾸지 않는다. 생성되는 파일과 검사 범위는 [유지보수 규칙](docs/kb/maintenance.md)에 적었다.

## 저장소 구조와 변경 기준

[저장소 구조 규칙](docs/rules/repository.md) · [도구 실행 지도](tools/README.md) · [문서 지도](docs/README.md)

`python tools/maintenance/check_repository.py`와 KB `--check`는 구조 변경 및 커밋 전에 실행한다.
