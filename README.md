# My Skills

개인 Codex 스킬과 다른 환경에서도 재사용할 전역 지침을 보관하는 저장소입니다.

## 구성

- `skills/`: 각 폴더의 `SKILL.md`와 필요한 지원 파일
- `skills/redhat-slide-skill/`: 프레젠테이션 제작용 Red Hat 슬라이드 엔진, 테마, 패턴, 템플릿 및 하위 스킬 번들
- `codex-home/AGENTS.md`: `~/.codex/AGENTS.md`로 설치할 전역 지침
- `codex-home/config.portable.toml.example`: 선택적으로 반영할 이식용 설정 예시
- `third_party/obsidian-skills/LICENSE`: `defuddle`, `obsidian-cli` 스킬의 원본 라이선스 고지

## 새 환경 설치

1. Codex를 설치하고 GitHub에서 이 저장소를 복제합니다.
2. 필요한 스킬 폴더를 `~/.codex/skills/`에 복사합니다.
   - `redhat-slide-skill`은 하위 엔진과 템플릿의 상대 경로를 사용하므로, 폴더 전체를 그대로 복사합니다.
   - 슬라이드 프로젝트 결과물은 설치한 폴더의 `projects/` 아래에서 새로 만들며 Git 추적 대상이 아닙니다.
3. `codex-home/AGENTS.md`를 검토한 뒤 `~/.codex/AGENTS.md`에 복사합니다.
4. `codex-home/config.portable.toml.example`에서 원하는 값만 골라 기존 `~/.codex/config.toml`에 병합합니다.
5. Codex에서 필요한 공식 플러그인을 다시 활성화하고, GitHub를 포함한 외부 서비스는 새 환경에서 다시 로그인합니다.

## 보안 및 이식 범위

다음 항목은 의도적으로 저장소에 포함하지 않습니다.

- 인증 정보와 비밀 파일
- 대화·세션·메모리·로그·SQLite 데이터
- 플러그인 캐시와 설치 바이너리
- 프로젝트별 신뢰 경로, 장치별 MCP·데스크톱 설정
- 슬라이드별 프로젝트 산출물, 녹음·영상, 갤러리 실행 로그
- OMX 관련 hooks, agents, prompts, 과거 백업

`config.portable.toml.example`은 현재 환경의 모델, 승인, 샌드박스, 기능 플래그만 담은 예시입니다. 다른 운영체제나 계정에서는 사용 가능한 모델과 권한 정책에 맞게 조정해야 합니다.
