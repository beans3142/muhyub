# Codex·Claude 공통 스킬

| 스킬 | 원본 | 쓰는 경우 |
| --- | --- | --- |
| `muhyub-event-release` | [SKILL.md](../../skills/muhyub-event-release/SKILL.md) | 사건 작성·복원, 단서·조건·후속 검증, 요청받은 배포 |
| `muhyub-life-qa` | [SKILL.md](../../skills/muhyub-life-qa/SKILL.md) | 장기 생애 자동 표본·직접 플레이 정독, 발견 원장 |
| `muhyub-knowledge` | [SKILL.md](../../skills/muhyub-knowledge/SKILL.md) | 구조·문서·코드 지도를 갱신하거나 오래된 지식과 중복을 정리 |

세 스킬 모두 특정 에이전트의 전용 실행 도구를 강제하지 않는다. 실제 환경에 제공된 파일·Git·브라우저 도구를 사용한다. 스킬의 존재가 추가 배포·이미지 생성·다른 세션 변경 포함의 권한을 만들지는 않는다.

## 디렉터리

```text
skills/<이름>/SKILL.md                 절차 원본
.agents/skills/<이름>/SKILL.md         Codex 진입점
.claude/skills/<이름>/SKILL.md         Claude 진입점
```

두 종류의 진입점은 `python scripts/build_knowledge_base.py`로 생성한다. 공통 원본을 먼저 읽도록 지시하며 내용을 다시 복제하지 않는다. Git 체크아웃을 옮겨도 상대 경로로 같은 원본을 참조한다. 전역에 설치한 스킬과 같은 이름이 있다면 저장소 안의 원본을 우선하도록 해당 전역 안내도 확인한다.

Codex는 `$muhyub-knowledge`, Claude는 `/muhyub-knowledge`로 명시해 사용할 수 있다. 프로젝트 스킬 위치·호출 설명은 [OpenAI 스킬 문서](https://learn.chatgpt.com/docs/build-skills)와 [Claude Code 스킬 문서](https://code.claude.com/docs/en/skills)를 2026-12-14에 확인했다. 설치 경로의 파일 검사는 실제 제품에서 새 스킬이 자동 선택되는 행동 평가와 다르다.

## 선별 결과

2026-12-14에는 기존 `muhyub-event-release`를 저장소 정본으로 가져오고 유지보수용 `muhyub-knowledge`만 추가했다. 범용 스킬을 대량 설치하지 않았다. `skill-creator`는 작성·형식 검증에 사용하고, 전문 그래프 스킬은 [결정 기록](decisions.md)의 이유로 기본 경로에서 제외했다.

생애 QA 스킬은 이후 추가됐다. 별도의 성장·전투·초상 스킬은 반복 사용 사례가 확인될 때 분리한다. 코드 문서의 설명을 그대로 스킬에 복사하면 같은 규칙을 여러 곳에서 고쳐야 한다. 스킬은 작업 순서와 검증 판단, KB는 사실과 근거를 맡는다.
