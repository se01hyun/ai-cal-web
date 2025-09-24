# AI 식단 관리 서비스 MVP 개발 Task 문서

## 📋 개요

이 문서는 **원클릭 AI 식단 기록 서비스 프로토타입**의 MVP 개발을 위한 Task 관리 문서입니다.

### 🎯 핵심 목표
- **마찰 없는 기록(Frictionless Logging)**: 사용자는 단 하나의 버튼으로 음식 사진을 업로드하는 것만으로 모든 식단 기록을 완료
- **자동화된 백엔드 처리**: n8n을 통한 AI 분석, 시간 기반 끼니 분류, 데이터베이스 저장

### 🏗️ 기술 스택
- **프론트엔드**: Next.js (App Router) + TypeScript
- **백엔드/인증**: Supabase (Auth, Database, Storage)
- **자동화**: n8n (AI 분석, 워크플로우 처리)

## 📁 문서 구조

```
docs/
├── README.md                    # 이 파일 - 전체 개요
├── 01-master-task-list.md      # 마스터 Task 리스트 (진행 상황 추적)
├── 02-project-setup.md         # 프로젝트 초기 설정
├── 03-supabase-setup.md        # Supabase 설정 및 스키마
├── 04-authentication.md        # 사용자 인증 시스템
├── 05-image-upload.md          # 이미지 업로드 기능
├── 06-n8n-integration.md       # n8n 웹훅 연동
├── 07-dashboard.md             # 식단 대시보드
├── 08-ui-components.md         # UI 컴포넌트 개발
├── 09-testing.md               # 테스트 및 검증
└── 10-deployment.md            # 배포 및 운영
```

## 🚀 개발 순서 및 의존성

### Phase 1: 기반 설정 (1-2일)
1. **프로젝트 초기 설정** → 2. **Supabase 설정** → 3. **기본 UI 컴포넌트**

### Phase 2: 핵심 기능 (3-4일)
4. **사용자 인증** → 5. **이미지 업로드** → 6. **n8n 연동**

### Phase 3: 완성 (2-3일)
7. **대시보드** → 8. **테스트** → 9. **배포**

## 📊 진행 상황 추적

각 Task 문서에서 체크박스(`- [ ]`)를 사용하여 진행 상황을 추적합니다.

- `- [ ]` : 미완료
- `- [x]` : 완료
- `- [~]` : 진행 중

## 🔗 관련 문서

- [PRD.md](../PRD.md) - 프로젝트 요구사항 정의서
- [package.json](../package.json) - 프로젝트 의존성

---

**마지막 업데이트**: 2024년 12월 19일 (Phase 1-2 완료, 대시보드 완료)
