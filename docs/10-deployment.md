# 10. 배포 및 운영

## 📋 개요

AI 식단 관리 서비스를 프로덕션 환경에 배포하고 운영하기 위한 설정과 가이드를 제공합니다. Vercel을 통한 배포, 환경 변수 설정, 모니터링, 그리고 지속적인 운영을 위한 체계를 구축합니다.

## 🎯 목표

- 프로덕션 환경 설정
- 환경 변수 설정
- CI/CD 파이프라인 구축
- 모니터링 설정
- 문서화 완성
- 사용자 가이드 작성

---

## 📝 상세 Task

### 10.1 프로덕션 환경 설정

#### 목표
- Vercel을 통한 프로덕션 배포 환경 구축

#### 작업 내용
1. Vercel 프로젝트 설정
2. 도메인 설정
3. SSL 인증서 설정
4. CDN 설정

#### Vercel 배포 설정
```json
// vercel.json
{
  "framework": "nextjs",
  "buildCommand": "pnpm build",
  "devCommand": "pnpm dev",
  "installCommand": "pnpm install",
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30
    }
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    }
  ],
  "rewrites": [
    {
      "source": "/api/webhook/:path*",
      "destination": "/api/webhook/:path*"
    }
  ]
}
```

#### Next.js 프로덕션 설정
```typescript
// next.config.ts
/** @type {import('next').NextConfig} */
const nextConfig = {
  // 이미지 최적화 설정
  images: {
    domains: ['your-supabase-project.supabase.co'],
    formats: ['image/webp', 'image/avif'],
  },
  
  // 압축 설정
  compress: true,
  
  // 보안 헤더
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          }
        ]
      }
    ]
  },
  
  // 리다이렉트 설정
  async redirects() {
    return [
      {
        source: '/',
        destination: '/dashboard',
        permanent: false,
        has: [
          {
            type: 'cookie',
            key: 'sb-access-token'
          }
        ]
      }
    ]
  }
}

module.exports = nextConfig
```

#### 체크리스트
- [ ] Vercel 프로젝트 생성 완료
- [ ] vercel.json 설정 완료
- [ ] Next.js 프로덕션 설정 완료
- [ ] 도메인 연결 완료
- [ ] SSL 인증서 설정 완료

#### 예상 소요 시간: 1시간

---

### 10.2 환경 변수 설정

#### 목표
- 프로덕션 환경에서 필요한 환경 변수 설정

#### 작업 내용
1. Vercel 환경 변수 설정
2. Supabase 환경 변수 설정
3. n8n 환경 변수 설정
4. 보안 설정

#### 환경 변수 목록
```bash
# .env.production
# Supabase 설정
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# n8n 설정
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/food-analysis
N8N_API_KEY=your-n8n-api-key

# 앱 설정
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_APP_NAME="AI 식단 관리"

# 보안 설정
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=https://your-domain.com

# 모니터링 설정
SENTRY_DSN=your-sentry-dsn
ANALYTICS_ID=your-analytics-id

# 이메일 설정 (선택사항)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

#### Vercel 환경 변수 설정
```bash
# Vercel CLI를 통한 환경 변수 설정
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add N8N_WEBHOOK_URL production
vercel env add NEXTAUTH_SECRET production
```

#### 환경 변수 검증
```typescript
// lib/env.ts
import { z } from 'zod'

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  N8N_WEBHOOK_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(32),
})

export const env = envSchema.parse(process.env)

// 환경 변수 검증 함수
export function validateEnvironment() {
  try {
    envSchema.parse(process.env)
    return true
  } catch (error) {
    console.error('Environment validation failed:', error)
    return false
  }
}
```

#### 체크리스트
- [ ] Vercel 환경 변수 설정 완료
- [ ] Supabase 환경 변수 설정 완료
- [ ] n8n 환경 변수 설정 완료
- [ ] 환경 변수 검증 로직 구현 완료
- [ ] 보안 설정 완료

#### 예상 소요 시간: 30분

---

### 10.3 CI/CD 파이프라인 구축

#### 목표
- 자동화된 배포 파이프라인 구축

#### 작업 내용
1. GitHub Actions 워크플로우 설정
2. 자동 테스트 실행
3. 자동 배포 설정
4. 롤백 전략 설정

#### GitHub Actions 워크플로우
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'pnpm'
          
      - name: Install pnpm
        uses: pnpm/action-setup@v2
        with:
          version: 8
          
      - name: Install dependencies
        run: pnpm install
        
      - name: Run linting
        run: pnpm lint
        
      - name: Run type checking
        run: pnpm type-check
        
      - name: Run unit tests
        run: pnpm test -- --coverage
        
      - name: Run E2E tests
        run: pnpm test:e2e
        
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          file: ./coverage/lcov.info

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
        
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

#### Vercel 통합 설정
```json
// vercel.json (CI/CD 설정 추가)
{
  "github": {
    "enabled": true,
    "autoAlias": false
  },
  "git": {
    "deploymentEnabled": {
      "main": true,
      "develop": false
    }
  },
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30
    }
  }
}
```

#### 체크리스트
- [ ] GitHub Actions 워크플로우 설정 완료
- [ ] 자동 테스트 실행 설정 완료
- [ ] 자동 배포 설정 완료
- [ ] Vercel 통합 설정 완료
- [ ] 롤백 전략 설정 완료

#### 예상 소요 시간: 1시간

---

### 10.4 모니터링 설정

#### 목표
- 애플리케이션 모니터링 및 로깅 시스템 구축

#### 작업 내용
1. Sentry 에러 모니터링 설정
2. Vercel Analytics 설정
3. 성능 모니터링 설정
4. 알림 시스템 설정

#### Sentry 설정
```typescript
// lib/sentry.ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
  integrations: [
    new Sentry.BrowserTracing(),
  ],
  beforeSend(event) {
    // 민감한 정보 필터링
    if (event.exception) {
      event.exception.values?.forEach((exception) => {
        if (exception.value?.includes('password')) {
          return null
        }
      })
    }
    return event
  }
})
```

```typescript
// sentry.client.config.ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1.0,
  debug: false,
  replaysOnErrorSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
})
```

#### 성능 모니터링
```typescript
// lib/analytics.ts
export function trackEvent(eventName: string, properties?: Record<string, any>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, {
      event_category: 'engagement',
      ...properties
    })
  }
}

export function trackPageView(url: string) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', process.env.NEXT_PUBLIC_GA_ID, {
      page_path: url
    })
  }
}

// 사용 예시
export function trackFoodUpload(success: boolean, errorType?: string) {
  trackEvent('food_upload', {
    success,
    error_type: errorType
  })
}

export function trackUserRegistration() {
  trackEvent('user_registration')
}
```

#### 알림 시스템
```typescript
// lib/notifications.ts
import { sendEmail } from './email'

export async function sendErrorAlert(error: Error, context: any) {
  const errorInfo = {
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString(),
    url: process.env.NEXT_PUBLIC_APP_URL
  }

  // Slack 웹훅으로 알림 전송
  if (process.env.SLACK_WEBHOOK_URL) {
    await fetch(process.env.SLACK_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `🚨 AI 식단 관리 서비스 에러 발생`,
        attachments: [{
          color: 'danger',
          fields: [
            { title: '에러 메시지', value: error.message, short: false },
            { title: '발생 시간', value: errorInfo.timestamp, short: true },
            { title: 'URL', value: errorInfo.url, short: true }
          ]
        }]
      })
    })
  }

  // 이메일 알림 (심각한 에러의 경우)
  if (process.env.ADMIN_EMAIL) {
    await sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: 'AI 식단 관리 서비스 에러 알림',
      html: `
        <h2>에러 발생</h2>
        <p><strong>메시지:</strong> ${error.message}</p>
        <p><strong>시간:</strong> ${errorInfo.timestamp}</p>
        <p><strong>URL:</strong> ${errorInfo.url}</p>
        <pre>${error.stack}</pre>
      `
    })
  }
}
```

#### 체크리스트
- [ ] Sentry 에러 모니터링 설정 완료
- [ ] Vercel Analytics 설정 완료
- [ ] 성능 모니터링 설정 완료
- [ ] 알림 시스템 설정 완료
- [ ] 대시보드 구축 완료

#### 예상 소요 시간: 1시간 30분

---

### 10.5 문서화 완성

#### 목표
- 프로젝트 문서화 완성

#### 작업 내용
1. API 문서 작성
2. 개발자 가이드 작성
3. 배포 가이드 작성
4. 트러블슈팅 가이드 작성

#### API 문서
```markdown
# API 문서

## 인증

모든 API 요청은 Bearer 토큰을 사용한 인증이 필요합니다.

```bash
Authorization: Bearer <access_token>
```

## 엔드포인트

### POST /api/upload-food

음식 이미지를 업로드하고 AI 분석을 요청합니다.

**요청:**
- Content-Type: multipart/form-data
- Body:
  - `image`: 이미지 파일 (필수)
  - `userId`: 사용자 ID (자동 설정)

**응답:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "foodName": "김치찌개",
        "confidence": 0.95,
        "quantity": "1인분",
        "calories": 300,
        "nutrients": {
          "carbohydrates": { "value": 15, "unit": "g" },
          "protein": { "value": 20, "unit": "g" },
          "fat": { "value": 10, "unit": "g" }
        }
      }
    ],
    "summary": {
      "totalCalories": 300,
      "totalCarbohydrates": { "value": 15, "unit": "g" },
      "totalProtein": { "value": 20, "unit": "g" },
      "totalFat": { "value": 10, "unit": "g" }
    }
  }
}
```

**에러 응답:**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_FILE_TYPE",
    "message": "이미지 파일만 업로드할 수 있습니다."
  }
}
```
```

#### 개발자 가이드
```markdown
# 개발자 가이드

## 프로젝트 구조

```
ai-cal-web/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── auth/              # 인증 페이지
│   ├── dashboard/         # 대시보드 페이지
│   └── layout.tsx         # 루트 레이아웃
├── components/            # React 컴포넌트
│   ├── ui/               # 기본 UI 컴포넌트
│   └── ...               # 기능별 컴포넌트
├── lib/                  # 유틸리티 함수
├── types/                # TypeScript 타입 정의
└── docs/                 # 프로젝트 문서
```

## 개발 환경 설정

1. Node.js 18+ 설치
2. pnpm 설치: `npm install -g pnpm`
3. 의존성 설치: `pnpm install`
4. 환경 변수 설정: `.env.local` 파일 생성
5. 개발 서버 실행: `pnpm dev`

## 코딩 컨벤션

- TypeScript 사용 필수
- ESLint + Prettier 설정 준수
- 컴포넌트는 함수형 컴포넌트 사용
- 커밋 메시지는 Conventional Commits 형식 사용

## 테스트

- 단위 테스트: `pnpm test`
- E2E 테스트: `pnpm test:e2e`
- 커버리지: `pnpm test -- --coverage`
```

#### 체크리스트
- [ ] API 문서 작성 완료
- [ ] 개발자 가이드 작성 완료
- [ ] 배포 가이드 작성 완료
- [ ] 트러블슈팅 가이드 작성 완료
- [ ] README.md 업데이트 완료

#### 예상 소요 시간: 2시간

---

### 10.6 사용자 가이드 작성

#### 목표
- 최종 사용자를 위한 가이드 작성

#### 작업 내용
1. 사용자 매뉴얼 작성
2. FAQ 작성
3. 비디오 튜토리얼 제작
4. 고객 지원 가이드 작성

#### 사용자 매뉴얼
```markdown
# AI 식단 관리 서비스 사용자 가이드

## 시작하기

### 1. 회원가입
1. 홈페이지에서 "시작하기" 버튼 클릭
2. 이름, 이메일, 비밀번호 입력
3. "회원가입" 버튼 클릭
4. 이메일 인증 완료

### 2. 로그인
1. 이메일과 비밀번호 입력
2. "로그인" 버튼 클릭
3. 대시보드로 자동 이동

## 식단 기록하기

### 1. 음식 사진 촬영/선택
1. 대시보드에서 "식단 기록하기" 버튼 클릭
2. 카메라로 촬영하거나 갤러리에서 선택
3. 사진 미리보기 확인
4. "식단 기록하기" 버튼 클릭

### 2. AI 분석 결과 확인
- 업로드 후 자동으로 AI 분석 시작
- 분석 완료까지 약 10-30초 소요
- 분석 결과는 대시보드에 자동 저장

## 대시보드 사용법

### 1. 일일 요약
- 오늘 섭취한 총 칼로리 확인
- 영양성분별 섭취량 확인
- 목표 대비 진행률 확인

### 2. 식단 기록 조회
- 날짜별 식단 기록 확인
- 끼니별 분류된 식단 확인
- 개별 음식의 상세 정보 확인

### 3. 날짜 변경
- 이전/다음 날짜 버튼으로 날짜 변경
- "오늘" 버튼으로 오늘 날짜로 이동

## 자주 묻는 질문

### Q: 어떤 이미지 형식을 지원하나요?
A: JPG, PNG, GIF, WebP 형식을 지원합니다.

### Q: 파일 크기 제한이 있나요?
A: 최대 10MB까지 업로드 가능합니다.

### Q: AI 분석이 정확하지 않을 때는?
A: 음식이 명확하게 보이는 사진을 업로드해주세요. 여러 음식이 함께 있을 때는 더 정확한 분석이 가능합니다.

### Q: 개인정보는 안전한가요?
A: 네, 모든 데이터는 암호화되어 저장되며, 개인정보보호법을 준수합니다.
```

#### 체크리스트
- [ ] 사용자 매뉴얼 작성 완료
- [ ] FAQ 작성 완료
- [ ] 비디오 튜토리얼 제작 완료
- [ ] 고객 지원 가이드 작성 완료
- [ ] 다국어 지원 가이드 작성 완료

#### 예상 소요 시간: 2시간

---

## 🚀 배포 체크리스트

### 배포 전 확인사항
- [ ] 모든 테스트 통과
- [ ] 환경 변수 설정 완료
- [ ] 도메인 연결 완료
- [ ] SSL 인증서 설정 완료
- [ ] 모니터링 설정 완료
- [ ] 백업 전략 수립 완료

### 배포 후 확인사항
- [ ] 사이트 접속 확인
- [ ] 로그인/회원가입 기능 확인
- [ ] 이미지 업로드 기능 확인
- [ ] AI 분석 기능 확인
- [ ] 대시보드 기능 확인
- [ ] 모바일 호환성 확인
- [ ] 성능 지표 확인
- [ ] 에러 모니터링 확인

## 📊 운영 지표

### 주요 KPI
- **사용자 수**: 일일/월간 활성 사용자
- **업로드 수**: 일일 이미지 업로드 수
- **성공률**: AI 분석 성공률
- **응답 시간**: 평균 API 응답 시간
- **에러율**: 시스템 에러 발생률

### 모니터링 대시보드
- Vercel Analytics
- Sentry 에러 모니터링
- Supabase 대시보드
- n8n 워크플로우 모니터링

## 🔧 유지보수

### 정기 작업
- **주간**: 성능 지표 검토, 에러 로그 확인
- **월간**: 보안 업데이트, 의존성 업데이트
- **분기**: 사용자 피드백 검토, 기능 개선

### 긴급 대응
- 시스템 장애 시 즉시 알림
- 자동 롤백 시스템 구축
- 24시간 모니터링 설정

## ✅ 완료 기준

- [ ] 프로덕션 환경 설정 완료
- [ ] 환경 변수 설정 완료
- [ ] CI/CD 파이프라인 구축 완료
- [ ] 모니터링 설정 완료
- [ ] 문서화 완성 완료
- [ ] 사용자 가이드 작성 완료
- [ ] 배포 성공 확인 완료
- [ ] 운영 체계 구축 완료

## 🚨 주의사항

- 환경 변수는 절대 공개 저장소에 커밋하지 않기
- 프로덕션 배포 전 충분한 테스트 수행
- 백업 전략 수립 및 정기 백업 실행
- 보안 업데이트 정기적으로 수행
- 사용자 데이터 보호 정책 준수

## 🔗 관련 문서

- [Vercel 배포 가이드](https://vercel.com/docs/deployments/overview)
- [Next.js 프로덕션 가이드](https://nextjs.org/docs/going-to-production)
- [Supabase 프로덕션 가이드](https://supabase.com/docs/guides/platform/going-into-prod)
- [Sentry 모니터링 가이드](https://docs.sentry.io/platforms/javascript/guides/nextjs/)

---

**마지막 업데이트**: 2024년 12월 19일
