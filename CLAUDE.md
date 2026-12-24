# 프로젝트 안내

공통 지침은 [AGENTS.md](AGENTS.md)를 먼저 읽고 따른다. 구조를 파악할 때는 [README.md](README.md)와 [지식 베이스](docs/kb/index.md)에서 시작한다.

사건·대사·선택지·특성·전투를 만들거나 고치기 전에 반드시 [제작 규칙](docs/rules/README.md)과 해당 문서([사건](docs/rules/events.md)·[대사](docs/rules/dialogue.md)·[특성](docs/rules/traits.md)·[전투](docs/rules/combat.md))를 읽고 카드를 채운다. 끝내기 전에 `node tools/check_rules.cjs`를 통과시킨다. 지키는 방법은 AGENTS.md의 「제작 규칙 (의무)」에 있다.

작업 절차의 원본은 `skills/`에 있다. `.claude/skills/`의 각 SKILL.md는 그 원본을 읽도록 안내하는 진입점이며 규칙을 따로 복제하지 않는다. 과거 인수인계의 실행 지시보다 현재 사용자 요청을 따른다.
