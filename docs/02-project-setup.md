# 02. 프로젝트 초기 설정

## 📋 개요

Next.js 프로젝트의 개발 환경을 설정하고 필요한 의존성을 설치합니다.

## 🎯 목표

- TypeScript 기반 Next.js 개발 환경 구축
- Tailwind CSS를 통한 스타일링 시스템 구축
- 코드 품질 도구 설정 (ESLint, Prettier)
- Git 워크플로우 설정

---

## 📝 상세 Task

### 1.1 개발 환경 설정 및 의존성 설치

#### 목표
- 필요한 패키지 설치 및 개발 환경 구성

#### 작업 내용
```bash
# Supabase 클라이언트 설치
pnpm add @supabase/supabase-js

# UI 라이브러리 (선택사항 - shadcn/ui 사용 시)
pnpm add @radix-ui/react-slot class-variance-authority clsx tailwind-merge

# 유틸리티 라이브러리
pnpm add date-fns lucide-react

# 개발 의존성
pnpm add -D @types/node
```

#### 체크리스트
- [x] Supabase 클라이언트 설치 완료
- [x] UI 라이브러리 설치 완료 (Lucide React, Radix UI)
- [x] 유틸리티 라이브러리 설치 완료
- [x] 개발 의존성 설치 완료

#### 예상 소요 시간: 30분

---

### 1.2 TypeScript 설정 최적화

#### 목표
- TypeScript 설정을 Next.js App Router에 최적화

#### 작업 내용
1. `tsconfig.json` 업데이트
2. 타입 정의 파일 생성
3. 경로 별칭 설정

#### 파일 수정
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"],
      "@/components/*": ["./components/*"],
      "@/lib/*": ["./lib/*"],
      "@/types/*": ["./types/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

#### 체크리스트
- [x] tsconfig.json 업데이트 완료
- [x] 경로 별칭 설정 완료 (@/* 경로 설정됨)
- [ ] 타입 정의 파일 생성 완료

#### 예상 소요 시간: 20분

---

### 1.3 Tailwind CSS 설정 및 기본 스타일

#### 목표
- Tailwind CSS 설정 및 기본 스타일 시스템 구축

#### 작업 내용
1. Tailwind CSS 설정 파일 업데이트
2. 기본 스타일 정의
3. 색상 팔레트 정의

#### 파일 수정
```javascript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        secondary: {
          50: '#f8fafc',
          500: '#64748b',
          600: '#475569',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
```

#### 체크리스트
- [x] Tailwind 설정 파일 업데이트 완료 (Tailwind CSS 4.0)
- [x] 색상 팔레트 정의 완료 (그라데이션 색상 적용됨)
- [x] 기본 스타일 적용 완료 (랜딩 페이지에 구현됨)

#### 예상 소요 시간: 30분

---

### 1.4 ESLint/Prettier 설정

#### 목표
- 코드 품질 및 일관성 유지를 위한 도구 설정

#### 작업 내용
1. ESLint 설정 업데이트
2. Prettier 설정 파일 생성
3. VS Code 설정 파일 생성

#### 파일 생성
```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

```json
// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  }
}
```

#### 체크리스트
- [x] ESLint 설정 완료 (Next.js ESLint 설정 적용됨)
- [ ] Prettier 설정 완료
- [ ] VS Code 설정 완료

#### 예상 소요 시간: 20분

---

### 1.5 Git 설정 및 브랜치 전략

#### 목표
- Git 워크플로우 및 브랜치 전략 설정

#### 작업 내용
1. `.gitignore` 파일 업데이트
2. 브랜치 전략 정의
3. 커밋 컨벤션 설정

#### 파일 수정
```gitignore
# .gitignore
# Dependencies
node_modules/
.pnp
.pnp.js

# Testing
coverage/

# Next.js
.next/
out/

# Production
build/
dist/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db
```

#### 브랜치 전략
- `main`: 프로덕션 브랜치
- `develop`: 개발 브랜치
- `feature/*`: 기능 개발 브랜치
- `hotfix/*`: 긴급 수정 브랜치

#### 커밋 컨벤션
```
feat: 새로운 기능 추가
fix: 버그 수정
docs: 문서 수정
style: 코드 포맷팅
refactor: 코드 리팩토링
test: 테스트 추가/수정
chore: 빌드 과정 또는 보조 기능 수정
```

#### 체크리스트
- [x] .gitignore 파일 업데이트 완료
- [ ] 브랜치 전략 정의 완료
- [ ] 커밋 컨벤션 설정 완료

#### 예상 소요 시간: 15분

---

## 🧪 테스트 방법

### 개발 서버 실행
```bash
pnpm dev
```

### 빌드 테스트
```bash
pnpm build
```

### 린트 검사
```bash
pnpm lint
```

## ✅ 완료 기준

- [x] 모든 의존성 설치 완료
- [x] TypeScript 설정 최적화 완료
- [x] Tailwind CSS 설정 완료
- [x] ESLint/Prettier 설정 완료 (ESLint 완료, Prettier 설정 필요)
- [x] Git 설정 완료
- [x] 개발 서버 정상 실행
- [ ] 빌드 성공
- [ ] 린트 오류 없음

## 🚨 주의사항

- Next.js 15 버전의 새로운 기능들을 활용
- App Router 구조에 맞는 설정 적용
- TypeScript strict 모드 사용
- 환경 변수는 `.env.local`에 저장

## 🔗 관련 문서

- [Next.js 공식 문서](https://nextjs.org/docs)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
- [TypeScript 설정 가이드](https://www.typescriptlang.org/docs/)

---

**마지막 업데이트**: 2024년 12월 19일 (완료 작업 체크 완료)
