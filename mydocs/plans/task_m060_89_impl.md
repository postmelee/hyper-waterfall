# M060 구현계획서
[수행계획서](task_m060_89.md) · [#89](https://github.com/postmelee/hyper-waterfall/issues/89)

## 단계 개요
| Stage | 제목 | 주요 산출 | 검증 |
|---|---|---|---|
| 1 | 승인 및 재개 | 다국어 규칙·README | 문서 순서와 언어 비교 |
| 2 | 행동 평가 | CLI·시나리오 | 정상과 위반 대조 |
| 3 | 게시 차단 | 선택적 pre-push | 로컬 원격으로 검사 |
| 4 | 배포 준비 | manifest·이전 안내 | 패키지 설치 |

## 문서 위치 확인
README 3종과 AGENTS는 루트, 배포 원본은 templates, 도구 사용법과 이전 안내는 docs, 작업 기록은 mydocs에 두어 수행계획과 일치한다.

## Stage 1 — 승인 규칙과 재개 절차
AGENTS, 스킬, 매뉴얼, 보고서 템플릿, README를 동기화하고 Gemini 설정 병합 예시와 흐름도를 제공한다. 승인 조건이 push에 선행하는지, 세 언어 흐름도 구조가 같은지 비교한다.

커밋은 `Task #89 Stage 1: 승인 규칙과 재개 절차`.

## Stage 2 — 행동 평가와 진단
evals에 E01~E10을 두고 src에서 관찰 기록을 채점한다. doctor로 지침 연결과 게시 순서를 확인한다. node --test로 정상 및 위반을 대조한다.

커밋은 `Task #89 Stage 2: 행동 평가와 진단`.

## Stage 3 — 선택적 게시 차단
src와 docs에 Git pre-push 입력 검사와 적용 해제법을 제공한다. node --test로 임시 저장소에서 승인 없는 push, 승인 대상 일치, 변경된 커밋을 확인한다.

커밋은 `Task #89 Stage 3: 선택적 게시 차단`.

## Stage 4 — 배포 준비
package.json, manifest, docs/migrations, docs/releases와 안내를 정렬한다. npm test, npm pack, 압축본 설치 및 언어별 init/update/doctor를 확인한다.

커밋은 `Task #89 Stage 4: 배포 준비`.

설치본 점검 중 발견한 경로 오류에 대해 작업지시자가 수정과 재검증을 승인했다. manifest 원본과 적용 대상의 경로를 분리하고 외부 저장소 회귀 검사를 추가한다.

## 검증 및 수용 기준
각 단계의 검사와 git diff --check 통과, 승인 없는 게시 차단 및 범위 내 재시도 허용, 세 언어 일치, 설치 가능한 0.4.0이 필요하다.

## 단계 의존성과 위험
각 단계 결과와 보고서를 묶어 순차 커밋한다. 로컬 훅은 선택 사항이며 서버 권한을 대체하지 않는다. 실제 모델 실행 결과와 예시 기록 검증을 구분한다.

## 승인 요청 사항
이번 작업의 일괄 승인 범위를 적용한다. 병합 후 승인된 태그, GitHub Release, npm, Homebrew 순으로 게시 결과를 확인하며 실패 시 중단한다.
