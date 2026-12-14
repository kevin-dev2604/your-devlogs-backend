# Your devlog

> **Log. Share. Grow.**

개발자만을 위한 블로그가 아닙니다.
**누구나 텍스트로 배움과 생각을 기록하고(Log), 나누고(Share), 성장(Grow)** 할 수 있도록 돕는 기록 서비스, **Your devlog**의 백엔드 API 서버입니다.

<br />

## ✨ 주요 기능

<!-- > TODO: 실제 구현된 기능에 맞게 수정하세요. 없는 항목은 과감히 삭제! -->

- 🔐 회원가입 / 로그인 (JWT Access + Refresh Token)
- 📝 Devlog 작성 · 수정 · 삭제
- 🏷️ 태그 / 카테고리로 기록 분류
- 🔎 내 기록 검색 및 목록 조회
- 🌐 Devlog Public 공개 및 Comments

<br />

## 🛠 기술 스택

| 구분 | 사용 기술 |
|---|---|
| Framework | NestJS, TypeScript |
| ORM | TypeORM |
| Database | PostgreSQL(Supabase) |
| Cache / Store | Redis (용도 - refresh token 저장, 키워드 집계 및 각종 캐시 등) |
| API 문서 | Swagger (`@nestjs/swagger`) |
| 테스트 | Jest |
| 인프라 | Docker, Supabase, Upstash, Render |

<br />

## 🚀 시작하기

### 요구사항

- Node.js 24+ <!-- (TODO: 사용 중인 버전으로 수정) -->
- npm
- Docker (로컬 DB / Redis 실행용)

### 설치 및 실행

```bash
# 1. 저장소 클론
git clone https://github.com/kevin-dev2604/your-devlog-backend.git
cd your-devlog-backend

# 2. 의존성 설치
npm install

# 3. 환경 변수 설정
cp .env.example .env

# 4. DB / Redis 실행 (docker-compose.yml 필요)
docker compose up -d

# 5. 개발 서버 실행
npm run start:dev
```

<!-- 
# 5. 마이그레이션 실행
npm run migration:run
 -->

서버가 실행되면 아래 주소에서 확인할 수 있습니다.

- API: `http://localhost:4000`
- Swagger 문서: `http://localhost:4000/api-docs#`

### 환경 변수

`.env.example`을 복사해 사용하세요. **실제 `.env`는 절대 커밋하지 않습니다.**

| 이름 | 설명 | 예시 |
|---|---|---|
| `APP_BACKEND_DOMAIN` | 백엔드 서버 도메인 | (접근 가능한 도메인의 URL 붙여넣기) |
| `APP_FRONTEND_DOMAIN` | 프론트엔드 서버 도메인 | (외부 노출되는 도메인의 URL 붙여넣기) |
| `DOCKER_DB_HOST` | 개발 docker DB 호스트 | (도커 컨테이너 이름으로 직접 설정) |
| `DOCKER_DB_PORT` | 개발 docker DB 포트 | `5432` |
| `DOCKER_DB_USERNAME` | 개발 docker DB 사용자 | `yourdevlog` |
| `DOCKER_DB_PASSWORD` | 개발 docker DB 비밀번호 | (직접 설정) |
| `DOCKER_DB_NAME` | 개발 docker DB 이름 | `yourdevlog` |
| `DOCKER_REDIS_HOST` | 개발 docker Redis 호스트 | (도커 컨테이너 이름으로 직접 설정) |
| `DOCKER_REDIS_PORT` | 개발 docker Redis 포트 | `6379` |
| `SUPABASE_DB_HOST` | 운영 Supabase DB 호스트 | (Supabase 정보 등록) |
| `SUPABASE_DB_PORT` | 운영 Supabase DB 포트 | `5432` |
| `SUPABASE_DB_USERNAME` | 운영 Supabase DB 사용자 | (Supabase 정보 등록) |
| `SUPABASE_DB_PASSWORD` | 운영 Supabase DB 비밀번호 | (Supabase 정보 등록) |
| `SUPABASE_DB_NAME` | 운영 Supabase DB 이름 | (Supabase 정보 등록) |
| `UPSTASH_REDIS_URL` | 운영 Upstash Redis URL | (Upstash TCP Redis_URL 붙여넣기) |
| `SUPABASE_URL` | 운영 Supabase 도메인 | (Supabase 정보 등록) |
| `SUPABASE_SECRET_KEY` | 운영 Supabase Secret Key | (Supabase 정보 등록) |
| `GOOGLE_CLIENT_ID` | Google OAuth2 연동을 위한 Client Id | (Google 정보 등록) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth2 연동을 위한 Secret Key | (Google 정보 등록) |
| `GITHUB_CLIENT_ID` | Github OAuth2 연동을 위한 Client Id | (Github 정보 등록) |
| `GITHUB_CLIENT_SECRET` | Github OAuth2 연동을 위한 Secret Key | (Github 정보 등록) |

### 주요 스크립트

<!-- > TODO: `package.json`의 실제 스크립트와 맞춰 주세요. -->

| 명령어 | 설명 |
|---|---|
| `npm run build` | 프로덕션 빌드 |
| `npm run start:dev` | 개발 서버 (watch 모드) |
| `npm run start:prod` | 빌드 결과물 실행 |
| `npm run test` | 단위 테스트 |
| `npm run test:e2e` | E2E 테스트 |

<br />

## 📖 API 문서

Swagger에서 전체 API를 확인하고 직접 호출해 볼 수 있습니다. 주요 엔드포인트는 다음과 같습니다.

<!-- > TODO: 실제 엔드포인트에 맞게 수정하세요. -->

| Method | Endpoint | 설명 | 인증 |
|---|---|---|---|
| POST | `/auth/signup` | 회원가입 | X |
| POST | `/auth/signin` | 로그인 | X |
| POST | `/auth/refresh` | 토큰 재발급 | O |
| POST | `/auth/logout` | 로그아웃 | O |
| DELETE | `/auth/delete` | 회원탈퇴 | O |
| GET | `/auth/signin/google` | Google 로그인 | X |
| GET | `/auth/signin/google/callback` | Google 로그인 (콜백) | X |
| GET | `/auth/signin/github` | Github 로그인 | X |
| GET | `/auth/signin/github/callback` | Github 로그인 (콜백) | X |
| GET | `/user/profile` | 내 프로필 조회 | O |
| POST | `/user/profile` | 내 프로필 수정 | O |
| POST | `/user/password` | 내 패스워드 수정 | O |
| POST | `/storage/file/uploadUrl` | 파일 업로드 경로 요청 | O |
| GET | `/storage/file/:fileId/downloadUrl` | 파일 다운로드 경로 요청 | O |
| POST | `/storage/media` | 이미지 및 public 미디어 업로드 | O |
| GET | `/category/trees` | 카테고리 트리 조회 | O |
| GET | `/category/:id` | 카테고리 단건 정보 조회 | O |
| POST | `/category/create` | 카테고리 생성 | O |
| POST | `/category/modify` | 카테고리 수정 | O |
| DELETE | `/category/:id` | 카테고리 삭제 | O |
| GET | `/devlog/dashboard` | Devlog 대시보드 데이터 조회 | O |
| GET | `/devlog/search/mine` | 내 Devlog 검색 | O |
| GET | `/devlog/:id` | 내 Devlog 조회 | O |
| POST | `/devlog/create` | Devlog 생성 | O |
| DELETE | `/devlog/:devlogId/delete` | Devlog 삭제 | O |
| POST | `/devlog/:devlogId/update` | Devlog 수정 | O |
| POST | `/devlog/:devlogId/publish` | Devlog 발행 | O |
| POST | `/devlog/:devlogId/calcel` | Devlog 발행 취소 | O |
| GET | `/devlog/public/search` | 발행된 Devlog 검색 | X |
| GET | `/devlog/public/:id` | 발행된 Devlog 조회 | X |
| GET | `/devlog/public/:id/rss.xml` | 발행된 Devlog의 RSS 피드 조회 | X |
| GET | `/devlog/public/keywords/top10` | 발행된 Devlog 태그 키워드 Top 10 조회 | X |
| POST | `/comment/create` | 댓글 생성 | O |
| POST | `/comment/update` | 댓글 수정 | O |
| DELETE | `/comment/:id` | 댓글 삭제 | O |
| GET | `/comment/:id` | 댓글 단건 조회 | X |
| GET | `/comment/devlog/:id` | Devlog의 댓글 전체 조회 | X |
| GET | `/health/live` | Health Check (Process) | X |
| GET | `/health/ready` | Health Check (DB & Cache 등) | X |

<br />

## 🗂 프로젝트 구조

<!-- > TODO: 실제 구조에 맞게 수정하세요. -->

```
.env                        # 환경변수
Dockerfile                  # 운영용 Docker 스크립트
Dockerfile.dev              # 개발(테스트) 전용 Docker 스크립트
config                      # 설정 프로파일
├── config.local.yml        # 로컬
├── config.development.yml  # 개발(테스트)
└── config.production.yml   # 운영
src
├── main.ts
├── app.module.ts
├── common                # 공통
│   ├── config            # 실행시 설정 적용 실행부
│   ├── decorators        # 공통 데코레이터
│   ├── health            # Health Check 모듈
│   ├── infrastructure    # 인프라 접근 공통 모듈
│   └── strategies        # 각종 Strategy 관련
├── storage               # 첨부파일 및 public media 모듈
├── auth                  # 인증 / 인가 모듈
├── user                  # 사용자 정보 모듈
├── category              # 카테고리 관리 모듈
├── devlog                # Devlog 모듈
└── comment               # 댓글 모듈 
```

<br />

## 🧱 설계 메모

<!-- > 혼자 운영하는 서비스일수록 "왜 이렇게 했는지"를 남겨 두면 나중에 큰 도움이 됩니다. 아래는 예시이니 실제 결정 사항으로 채워 주세요. -->

- **Redis 활용**: Refresh Token 저장 및 로그아웃 시 무효화 처리, 키워드 집계 및 각종 캐시
- **인증 구조**: Access Token 15분 / Refresh Token 14일
- **로그인 방식**: ID/PW 입력, OAuth2 연동 (Google, Github)
- **TypeORM 운영 방침**: 운영 환경에서는 `synchronize: false`, 모든 스키마 변경은 마이그레이션으로 관리
- **헥사고날 아키텍쳐**: 주요 모듈(auth, user, devlog)은 유즈케이스 구분을 위해 헥사고날 적용, 그 외에는 기본 레이어드 구조 적용함
<!-- - **공개 범위 처리**: TODO (예: 조회 시 작성자 · 공개 범위 검증 로직 위치) -->
- **ERD**: 

![alt text](erd.png)

<br />

## 🌍 배포

<!-- > TODO: 배포 환경이 정해지면 채워 주세요. -->

- 배포 환경: render.com 클라우드에 Web Service로 배포
- 배포 방식: render.com 에서 GitHub 레포지토리 로드 -> Dockerfile 실행 -> Docker 컨테이너 빌드
- 운영 시 체크리스트
  - [x] 환경 변수 / 시크릿 주입 확인
  - [x] 마이그레이션 실행 확인
  - [x] Health check 엔드포인트 확인
  - [x] DB 백업 설정

<br />

## 🧭 로드맵

- [x] 인증 / 로그 CRUD
- [x] 회원 탈퇴
- [ ] 비공개 및 전체 공개 외 공개 범위 설정
- [ ] 공유 링크 / 공개 프로필
- [ ] 태그 및 검색 고도화

<br />

## 📄 라이선스

Copyright 2026. 케빈의 스튜디오 all rights reserved.

## 📬 문의

- Maintainer: 케빈의 스튜디오 / `kevin.j.dev.2604@gmail.com` / `your-devlogs.app`
