---
name: muhyub-deploy-qa
description: Deploy one finished phase of the Muhyub game, confirm the live site serves it, then have a QA subagent read and play the changed parts for awkwardness, fix what it finds, and redeploy. Use after finishing a phase or a batch of events, or when asked to deploy with QA for this game.
---

# 배포하고, 읽히고, 고치기

2026-12-27 사용자 지시로 만들었다. 한 단계를 끝낼 때마다 한 바퀴 돈다. 만든 사람은 제 글의 어색함을 잘 못 보므로 QA는 반드시 다른 눈(서브에이전트)이 한다. 만드는 일은 서브에이전트에 맡기지 않는다.

배포는 `main`에 올리는 일이다. 사용자가 이 작업에서 배포까지 맡겼을 때만 올린다. 강제로 덮어쓰지 않는다.

## 1. 올리기 전

0. `node tools/qa/qa.cjs`부터 돌린다. 화면 없이 고치기 전 코드와 지금 코드의 장면을 모두 글로 펴서 견주고, 바뀐 파일에 걸리는 검사만 돌린다. `artifacts/qa/index.html` 한 장에 새로 생긴 걸림, FIX(전과 뒤), NEW(전체 글)가 모인다. 배포한 뒤에 무엇이 바뀌었는지 볼 때는 `--base <앞 배포 커밋>`, 낱말로 장면을 찾아 읽을 때는 `--read <낱말>`, 글만 빨리 볼 때는 `--fast`.
1. 새 글을 [시나리오 규칙](../../docs/rules/scenario.md) 4절의 물음으로 한 번 읽는다.
2. 검사: `node tools/checks/check_rules.cjs`, `node tools/checks/check_self.cjs`, 이번에 만든 검사와 바꾼 파일에 걸리는 검사. 무거운 검사는 한 번에 둘까지만 돌린다. GitHub는 서른 초 안에 끝나는 검사만 돌린다. 오래 걸리는 검사는 GitHub이 잡아 주지 않으므로, 고친 것에 걸리는 것을 [로컬 검사 표](../../docs/kb/local-tests.md)에서 찾아 올리기 전에 돌린다. 여러 묶음을 함께 띄우지 않는다(2026-12-28 PC가 멈췄다).
3. 바뀐 화면을 컴퓨터 화면으로 띄워 본다. 콘솔 오류가 없어야 한다.
4. `node tools/maintenance/stamp.js`, 그다음 `python tools/build_knowledge_base.py`와 `--check`. main을 합치는 중이면 충돌을 풀어 `git add`한 뒤에 만든다.

## 2. 올리기

1. 작업 브랜치에 커밋하고 올린다.
2. `git fetch origin main` 뒤 `main`이 앞서 있으면 합치고 1절의 검사를 다시 돈다.
3. `git push origin HEAD:main`. GitHub가 빠른 검사를 모두 통과시킨 뒤에만 사이트가 바뀐다. 실패하면 `gh run view --log-failed`로 까닭을 보고 고친다.
4. GitHub의 `Repository quality`가 통과했는지 먼저 본다. 하나라도 실패하면 배포되지 않고 옛 판이 남는다. 그다음 라이브 확인: `https://daehoon.games/muhyub/v2/index.html`에 이번에 새로 넣은 스크립트 이름과 새 `?v=`가 있는지, 그 스크립트를 받아 새 글 한 줄이 들어 있는지 본다. 몇 분 걸린다.

## 3. QA 서브에이전트에게 줄 것

새 서브에이전트를 쓴다. 결론을 미리 말하지 않는다. 다음을 준다.

- 바뀐 파일과 그 파일이 하는 일 한 줄씩
- 읽을 규칙: `docs/rules/scenario.md`, `docs/rules/dialogue.md`, `docs/rules/choices.md`
- 먼저 읽을 것: `node tools/qa/qa.cjs --base <앞 배포 커밋> --fast`가 만든 `artifacts/qa/index.html`. 바뀐 글은 여기서 다 읽고, 화면은 그림이나 배치가 걸릴 때만 연다
- 장면을 바로 여는 법: `node tools/qa/qa_scene.cjs <장면,장면…>`. 조건이 맞는 해까지 빨리 살고 거기서 실제 화면을 연다. `--set`으로 처지를, `--pick`으로 고를 길을 정한다. 글과 화면은 `artifacts/qa-scene/index.html`에 모인다
- 생을 돌리는 법: 이번에 만든 읽기 도구(`tools/read_*.cjs`)와 명령
- 읽을 양: 처지가 다른 생 넷 이상, 새 장면은 모든 갈래
- 고치지 말고 찾기만 하라는 말

이렇게 묻는다.

```
너는 이 게임을 처음 하는 사람이자 웹소설 편집자다. 아래 장면을 처음부터 끝까지 읽고 걸리는 데를 적어라.
장면마다 먼저 한 문장으로 「누가 무엇을 해 달라고 왔나」를 적는다. 못 적겠으면 그것이 첫째 문제다.
그다음 이것을 본다.
- 선택지: 뜻이 같은 둘, 하고 싶은데 없는 것, 골라도 달라지지 않는 것, 넷보다 적은 자리
- 나: 내 나이, 단, 돈, 소속, 무공, 앞에서 한 일을 상대가 모르는 척하는 자리
- 상대: 다쳤거나 높거나 화난 사람이 그렇게 말하지 않는 자리, 누가 말해도 되는 말
- 이어짐: 앞에서 안 것을 다시 설명, 답이 끝내 안 나오는 물음, 까닭 없이 온 사람
- 글: 숫자, 시대에 없는 말, 뜻 모를 비유, 조사 틀림, 빈칸
한 건에 한 줄: [무거움 상/중/하] 파일과 장면 이름 · 짧은 원문 · 무엇이 왜 걸리는가 · 고칠 방향
짐작이 섞이면 짐작이라고 쓴다. 없는 문제를 채우지 않는다.
```

## 4. 고치기

1. 상과 중은 이번 바퀴에 고친다. 하는 고치거나 까닭을 적고 넘긴다.
2. 보고를 그대로 믿지 않는다. 원문을 열어 확인한 뒤 고친다. 틀린 지적은 틀렸다고 적는다.
3. 같은 갈래의 지적이 셋 넘게 나오면 글이 아니라 규칙이나 검사를 고친다.
4. 다시 1절부터 돌고 올린다. 두 번째 바퀴는 고친 것만 본다.
5. `docs/design/story/life-paths.md` 9절에 커밋, 나온 것, 고친 것, 남긴 것을 적는다.

## 5. 끝났다고 말할 때

배포한 커밋, 라이브에서 본 것, QA에서 나온 수와 고친 수, 못 고친 것을 그대로 적는다. 돌리지 않은 검사를 통과했다고 쓰지 않는다.
