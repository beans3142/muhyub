# BGM 매핑과 배포

2027-01-02 작업. 기준 `1ed0a896`. 사용자 지시에 따라 청취 검수를 생략하고 로컬 ACE Music v1 Flash 결과 예순다섯 곡을 매핑한다. 작업은 격리 브랜치 `codex/bgm-mapping`에서 진행한다.

## 범위

선택 정본은 `v4/music.js`, 재생·실제 화면 상태는 `v4/audio.js`다. 전투 spec에는 음악 선택에 필요한 원래 까닭·상대 정보를 추가하되 판정·난수·대사는 변경하지 않는다. 기존 효과음과 저장된 음량 설정은 유지한다. [음향 설계](../design/systems/v4-audio.md)에 우선순위·출처·내보내기 범위를 적었다.

## 규칙 이행

1. 제작 규칙 1: 사건·대사·선택지·특성의 새 글은 없다. 전투 규칙을 읽고 `spec.music`에 까닭·업·사이·처지·장소의 기존 값을 전달하는 음향 카드만 추가했다.
2. 제작 규칙 2~3: 서사 카드는 적용 대상이 아니다. 곡은 사용자가 승인한 목록과 생성 결과를 사용하며 새 복제 사건을 만들지 않았다.
3. 제작 규칙 4와 저장소/KB/배포 검사는 아래 검증 결과에 실제 명령으로 기록한다. 기준 파일을 늘리지 않는다.
4. 제작 규칙 5: 이 요약에 지킨 범위와 미검증 범위를 기록한다. 청취는 사용자 지시로 생략했다.

## 검증 상태

- 로컬 내보내기: 65개 Ogg/Opus 파일. 초기 Vorbis 144,965,165 bytes는 사이트 약 1.05GB로 커져 게임용만 재압축했다. 최종 음악 80,761,597 bytes, 전체 게임 내보내기 약 986MB다. 원본/출력 해시와 길이는 `artifacts/qa-bgm/export.json`에 보존한다.
- `node tools/checks/check_music.cjs`: 65개 곡의 선택 조건·우선순위 충돌·자산 시그니처·로드 순서 통과.
- 독립 코드 QA: 선택기 호출 누락, 전투 문맥 누락, 민가 지부 누락, 숨김 미디어 정리, 사망/회상 구분 지적을 확인하고 수정했다. 독립 검토자는 사용량 제한으로 후속 라이브 검토를 끝내지 못했으며 아래 라이브 확인은 구현 담당자가 수행한다.
- `node tools/qa/qa_audio.cjs after`: 실제 Chromium 출력 신호, 첫 입력, 음량/음소거/저장 설정, 중첩 상한, 오류 주입/복구, 숨김 정책 주입, 작은 화면을 통과했다. 날씨·실내·고을 분위기·민가 지부·혼례·사망/회상은 화면 상태 주입, 전쟁은 실제 spec 생성기와 전투 훅에 주입한 판으로 검증했다. 자연 전투 플레이와 구별한다. 원시 결과/화면은 `artifacts/qa-audio/after.json`과 PNG다.
- `node tools/qa/qa.cjs --base 1ed0a896`: FIX 0 / NEW 0 / 새 글 걸림 0, check_scene.js와 check_startup.js 통과. 서사 변경 없음.
- `node tools/checks/regress.js --quick`: 96 통과, 실패 0, 기존 중단 3. 기준 확대나 검사 끄기 없음. 마지막 원시 터미널 출력은 `artifacts/qa-bgm/regression-terminal-tail.txt`에 보존했다.
- `python tools/maintenance/build_site.py _workspace/site-bgm-final`: 8191개 게임 파일, 약 986MB, 참조 누락 없음. 문서·원본·보고서는 배포에 포함하지 않는다.
- `node tools/checks/regress.js --only check_self`: 1 통과, 실패 0. 원시 결과는 `artifacts/qa-bgm/self-terminal.txt`.
- KB `--check`와 저장소 구조 검사는 통과했다. 이 문서는 커밋 전 구현·검증 기록이며, 원격 배포의 최종 확인 결과는 로컬 `artifacts/qa-bgm/deployment.json`과 해당 커밋의 GitHub Repository quality 실행에서 확인한다.

원격 배포 전 추가 점검에서 흉흉한 고을을 실제 LIFE.AIR.of(P)의 탐관·흑도·건달 상태에 연결했다. 최초 배포 실행은 취소하고 수정 커밋의 검사를 확인한다.

## 미검증

청취·악기와 선율의 품질·루프 청감·자연 발생하는 모든 사건의 매핑을 전수 플레이하지 않았다. 코드 조건 표본/상태 주입을 자연 플레이로 표시하지 않는다. v4 전체 마감표의 다른 빈칸도 이번 작업으로 완료 처리하지 않는다.
