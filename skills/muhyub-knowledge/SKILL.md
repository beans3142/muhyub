---
name: muhyub-knowledge
description: Maintain the Muhyub repository knowledge base, code and document maps, and shared Codex/Claude skill entrypoints. Use when project structure or documentation has changed or historical guidance needs reconciliation.
---

# Muhyub 지식 베이스 유지

현재 작업 저장소의 `AGENTS.md`, `README.md`, `docs/kb/index.md`, `docs/kb/maintenance.md`에서 시작한다. 실행 파일 이동이나 배포는 KB 갱신과 별도 범위다. 현재 사용자 요청에 포함된 경우에만 수행한다.

## 조사와 판단

- Git 상태와 작업 위치를 확인한다. 공유 main의 오래된 파일을 근거로 현재 구현을 단정하지 않는다. 작업 중인 다른 세션의 파일이나 미커밋 결과를 섞지 않는다.
- 현재 진입 HTML, 실제 코드와 데이터, 설계 문서, 과거 이력을 나눠 읽는다. 오래된 HANDOFF·설계 문서의 완료·미완료·푸시 지시는 현재 사실이나 권한의 근거가 아니다.
- 새 설명을 쓰기 전에 기존 정본과 겹치는지 찾는다. 요구 상태는 요구 점검표, QA 규칙은 `docs/qa-report-workflow.md`, 사건 조건은 `docs/v2-event-types.md`, 검사 계약은 `docs/v2-gates.md`로 연결한다.
- 주장에는 실제 파일·심볼 또는 측정한 증거를 연결한다. 정적 경로 목록을 완전한 호출 그래프로, 파일 존재를 동작 검증으로 쓰지 않는다. 관찰하지 않은 효과는 가설로 남긴다.
- 중복 파일은 해시뿐 아니라 용도·사용자·도구 참조를 확인한다. 같은 주제라도 계획·현재 규칙·과거 증거가 다르면 지우지 말고 역할을 표시한다. 오래된 지시가 현행처럼 보이는 문서는 입구에서 상태를 알리고 `docs/archive/history/`로 분류한다. 단계 설계는 `docs/phases/`에 둔다. 코드 생성기의 입력 경로도 확인한다. 기각·중복 이미지에는 [유지보수 규칙](../../docs/kb/maintenance.md)의 외부 로컬 보관 및 해시 검증을 적용한다.

## 수정 위치

| 수정 내용 | 위치 |
| --- | --- |
| 현재 구조와 개념 설명 | `docs/kb/*.md` |
| 도메인별 핵심 코드·문서·검사 연결 | `docs/kb/map.json` |
| 분류·정적 추출·검색 목록 생성 방식 | `scripts/build_knowledge_base.py` |
| 반복 작업 절차 | `skills/<name>/SKILL.md` |
| 공급자별 스킬 입구 | 생성기로 갱신하는 `.agents/skills/`, `.claude/skills/` |

새 스킬은 이 프로젝트에서 실제 반복하는 판단·절차가 있을 때만 추가한다. KB 설명을 스킬에 그대로 복제하지 않는다. 별도 검색 서버·플러그인·그래프가 필요한지는 해결하지 못한 탐색 질문과 운영 비용을 근거로 판단한다.

## 갱신과 검증

새 입력 파일을 `git add`한 뒤 `python scripts/build_knowledge_base.py`를 실행한다. `python scripts/build_knowledge_base.py --check`로 생성물, 관리 대상 링크, 실제 진입점 참조, 도메인 경로, 두 종류의 스킬 진입점을 확인한다. 생성된 문서·JSON·HTML·진입점을 직접 수정하지 않는다.

생성기를 바꿨으면 정상 출력과 `--check`의 읽기 전용 동작, 누락·오래된 출력·잘못된 경로를 실제로 검출하는지 확인한다. 로컬 파일·한글·공백 경로가 유지돼야 한다. 검사 범위를 설명하고 과거 문서 전체 링크를 감사한 것처럼 보고하지 않는다.

검색 HTML을 바꿨으면 브라우저에서 검색·분류·파일 링크와 작은 화면을 확인한다. 게임 런타임을 바꾸지 않은 문서 작업에 대규모 생애 시뮬레이션을 반복하지 않는다. 실제 바뀐 실행 경로가 있으면 그 범위의 검사를 추가한다.

완료할 때 수정된 입구, 정본·생성물 구분, 검증 결과와 미검증 범위를 알린다. 동작·원격 반영을 확인하지 않은 상태에서 코드 분리 완료나 배포 완료라고 주장하지 않는다.

[저장소 구조 규칙](../../docs/rules/repository.md)을 읽고 `python scripts/maintenance/check_repository.py`를 실행한다. 새 도구는 역할별 하위 폴더에 배치한다.
