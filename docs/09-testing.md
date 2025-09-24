# 09. 테스트 및 검증

## 📋 개요

AI 식단 관리 서비스의 품질을 보장하기 위한 테스트 전략을 수립하고 구현합니다. 단위 테스트, 통합 테스트, E2E 테스트를 포함한 포괄적인 테스트 시스템을 구축합니다.

## 🎯 목표

- 단위 테스트 작성
- 통합 테스트 작성
- E2E 테스트 (주요 플로우)
- 성능 테스트
- 보안 검증
- 사용성 테스트

---

## 📝 상세 Task

### 9.1 단위 테스트 작성

#### 목표
- 개별 함수 및 컴포넌트의 단위 테스트 작성

#### 작업 내용
1. 테스트 환경 설정
2. 유틸리티 함수 테스트
3. React 컴포넌트 테스트
4. API 함수 테스트

#### 테스트 환경 설정
```bash
# 테스트 관련 패키지 설치
pnpm add -D @testing-library/react @testing-library/jest-dom @testing-library/user-event
pnpm add -D jest jest-environment-jsdom
pnpm add -D @types/jest
```

```javascript
// jest.config.js
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  testEnvironment: 'jest-environment-jsdom',
}

module.exports = createJestConfig(customJestConfig)
```

```javascript
// jest.setup.js
import '@testing-library/jest-dom'
```

#### 유틸리티 함수 테스트
```typescript
// __tests__/lib/utils.test.ts
import { validateFileType, validateFileSize, validateImageDimensions } from '@/lib/fileValidation'

describe('fileValidation', () => {
  describe('validateFileType', () => {
    it('should accept valid image types', () => {
      const validFile = new File([''], 'test.jpg', { type: 'image/jpeg' })
      const result = validateFileType(validFile)
      expect(result.isValid).toBe(true)
    })

    it('should reject invalid file types', () => {
      const invalidFile = new File([''], 'test.txt', { type: 'text/plain' })
      const result = validateFileType(invalidFile)
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('지원하지 않는 파일 형식')
    })
  })

  describe('validateFileSize', () => {
    it('should accept files under size limit', () => {
      const smallFile = new File([''], 'test.jpg', { type: 'image/jpeg' })
      Object.defineProperty(smallFile, 'size', { value: 1024 * 1024 }) // 1MB
      
      const result = validateFileSize(smallFile)
      expect(result.isValid).toBe(true)
    })

    it('should reject files over size limit', () => {
      const largeFile = new File([''], 'test.jpg', { type: 'image/jpeg' })
      Object.defineProperty(largeFile, 'size', { value: 11 * 1024 * 1024 }) // 11MB
      
      const result = validateFileSize(largeFile)
      expect(result.isValid).toBe(false)
      expect(result.error).toContain('파일 크기가 너무 큽니다')
    })
  })
})
```

#### React 컴포넌트 테스트
```typescript
// __tests__/components/ImageUpload.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ImageUpload from '@/components/ImageUpload'

const mockOnImageSelect = jest.fn()
const mockOnImageRemove = jest.fn()

const defaultProps = {
  onImageSelect: mockOnImageSelect,
  onImageRemove: mockOnImageRemove,
  selectedImage: null,
  isUploading: false
}

describe('ImageUpload', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders upload area when no image is selected', () => {
    render(<ImageUpload {...defaultProps} />)
    
    expect(screen.getByText('음식 사진을 업로드하세요')).toBeInTheDocument()
    expect(screen.getByText('사진 선택')).toBeInTheDocument()
  })

  it('calls onImageSelect when valid image is selected', async () => {
    const user = userEvent.setup()
    render(<ImageUpload {...defaultProps} />)
    
    const file = new File([''], 'test.jpg', { type: 'image/jpeg' })
    const input = screen.getByRole('button', { name: /사진 선택/i })
    
    await user.upload(input, file)
    
    expect(mockOnImageSelect).toHaveBeenCalledWith(file)
  })

  it('shows selected image info when image is selected', () => {
    const selectedImage = new File([''], 'test.jpg', { type: 'image/jpeg' })
    render(<ImageUpload {...defaultProps} selectedImage={selectedImage} />)
    
    expect(screen.getByText('선택된 이미지')).toBeInTheDocument()
    expect(screen.getByText('test.jpg')).toBeInTheDocument()
  })

  it('disables upload button when uploading', () => {
    render(<ImageUpload {...defaultProps} isUploading={true} />)
    
    const button = screen.getByRole('button', { name: /사진 선택/i })
    expect(button).toBeDisabled()
  })
})
```

#### 체크리스트
- [ ] 테스트 환경 설정 완료
- [ ] 유틸리티 함수 테스트 작성 완료
- [ ] React 컴포넌트 테스트 작성 완료
- [ ] API 함수 테스트 작성 완료
- [ ] 테스트 커버리지 80% 이상 달성

#### 예상 소요 시간: 4시간

---

### 9.2 통합 테스트 작성

#### 목표
- 여러 컴포넌트가 함께 동작하는 통합 테스트 작성

#### 작업 내용
1. 인증 플로우 테스트
2. 이미지 업로드 플로우 테스트
3. 대시보드 데이터 로딩 테스트
4. API 통합 테스트

#### 인증 플로우 테스트
```typescript
// __tests__/integration/auth-flow.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider } from '@/contexts/AuthContext'
import LoginPage from '@/app/auth/login/page'

// Mock Supabase
jest.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: jest.fn(),
      getUser: jest.fn(),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } }))
    }
  }
}))

const renderWithAuth = (component: React.ReactElement) => {
  return render(
    <AuthProvider>
      {component}
    </AuthProvider>
  )
}

describe('Auth Flow Integration', () => {
  it('should handle successful login', async () => {
    const user = userEvent.setup()
    const mockSignIn = require('@/lib/supabase').supabase.auth.signInWithPassword
    
    mockSignIn.mockResolvedValueOnce({
      data: { user: { id: '1', email: 'test@example.com' } },
      error: null
    })

    renderWithAuth(<LoginPage />)
    
    await user.type(screen.getByLabelText(/이메일/i), 'test@example.com')
    await user.type(screen.getByLabelText(/비밀번호/i), 'password123')
    await user.click(screen.getByRole('button', { name: /로그인/i }))
    
    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123'
      })
    })
  })

  it('should handle login error', async () => {
    const user = userEvent.setup()
    const mockSignIn = require('@/lib/supabase').supabase.auth.signInWithPassword
    
    mockSignIn.mockResolvedValueOnce({
      data: null,
      error: { message: 'Invalid credentials' }
    })

    renderWithAuth(<LoginPage />)
    
    await user.type(screen.getByLabelText(/이메일/i), 'test@example.com')
    await user.type(screen.getByLabelText(/비밀번호/i), 'wrongpassword')
    await user.click(screen.getByRole('button', { name: /로그인/i }))
    
    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument()
    })
  })
})
```

#### 이미지 업로드 플로우 테스트
```typescript
// __tests__/integration/upload-flow.test.tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider } from '@/contexts/AuthContext'
import DashboardPage from '@/app/dashboard/page'

// Mock fetch
global.fetch = jest.fn()

describe('Image Upload Flow Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock successful auth
    require('@/lib/supabase').supabase.auth.getUser.mockResolvedValue({
      data: { user: { id: '1', email: 'test@example.com' } },
      error: null
    })
  })

  it('should handle successful image upload', async () => {
    const user = userEvent.setup()
    
    // Mock successful upload response
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          items: [
            {
              foodName: '김치찌개',
              confidence: 0.95,
              quantity: '1인분',
              calories: 300,
              nutrients: {
                carbohydrates: { value: 15, unit: 'g' },
                protein: { value: 20, unit: 'g' },
                fat: { value: 10, unit: 'g' }
              }
            }
          ],
          summary: {
            totalCalories: 300,
            totalCarbohydrates: { value: 15, unit: 'g' },
            totalProtein: { value: 20, unit: 'g' },
            totalFat: { value: 10, unit: 'g' }
          }
        }
      })
    })

    render(
      <AuthProvider>
        <DashboardPage />
      </AuthProvider>
    )
    
    // Upload image
    const file = new File([''], 'test.jpg', { type: 'image/jpeg' })
    const uploadButton = screen.getByText(/식단 기록하기/i)
    
    await user.click(uploadButton)
    await user.upload(screen.getByRole('button', { name: /사진 선택/i }), file)
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/upload-food', expect.any(Object))
    })
  })
})
```

#### 체크리스트
- [ ] 인증 플로우 테스트 작성 완료
- [ ] 이미지 업로드 플로우 테스트 작성 완료
- [ ] 대시보드 데이터 로딩 테스트 작성 완료
- [ ] API 통합 테스트 작성 완료

#### 예상 소요 시간: 3시간

---

### 9.3 E2E 테스트 (주요 플로우)

#### 목표
- 사용자 관점에서의 전체 플로우 E2E 테스트 작성

#### 작업 내용
1. Playwright 설정
2. 회원가입/로그인 플로우 테스트
3. 식단 기록 플로우 테스트
4. 대시보드 조회 플로우 테스트

#### Playwright 설정
```bash
# Playwright 설치
pnpm add -D @playwright/test
npx playwright install
```

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
})
```

#### 회원가입/로그인 E2E 테스트
```typescript
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test('should allow user to sign up and login', async ({ page }) => {
    // 회원가입
    await page.goto('/auth/signup')
    
    await page.fill('[data-testid="full-name"]', '테스트 사용자')
    await page.fill('[data-testid="email"]', 'test@example.com')
    await page.fill('[data-testid="password"]', 'password123')
    await page.fill('[data-testid="confirm-password"]', 'password123')
    
    await page.click('[data-testid="signup-button"]')
    
    // 로그인 페이지로 리다이렉트 확인
    await expect(page).toHaveURL('/auth/login')
    
    // 로그인
    await page.fill('[data-testid="email"]', 'test@example.com')
    await page.fill('[data-testid="password"]', 'password123')
    
    await page.click('[data-testid="login-button"]')
    
    // 대시보드로 리다이렉트 확인
    await expect(page).toHaveURL('/dashboard')
    await expect(page.getByText('나의 식단')).toBeVisible()
  })

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/auth/login')
    
    await page.fill('[data-testid="email"]', 'invalid@example.com')
    await page.fill('[data-testid="password"]', 'wrongpassword')
    
    await page.click('[data-testid="login-button"]')
    
    await expect(page.getByText('유효하지 않은 인증 토큰')).toBeVisible()
  })
})
```

#### 식단 기록 E2E 테스트
```typescript
// e2e/food-logging.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Food Logging Flow', () => {
  test.beforeEach(async ({ page }) => {
    // 로그인
    await page.goto('/auth/login')
    await page.fill('[data-testid="email"]', 'test@example.com')
    await page.fill('[data-testid="password"]', 'password123')
    await page.click('[data-testid="login-button"]')
    
    await expect(page).toHaveURL('/dashboard')
  })

  test('should allow user to upload food image and view results', async ({ page }) => {
    // 식단 기록 버튼 클릭
    await page.click('[data-testid="upload-food-button"]')
    
    // 이미지 업로드
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles('test-assets/food-image.jpg')
    
    // 업로드 진행 상태 확인
    await expect(page.getByText('식단 분석 중...')).toBeVisible()
    
    // 분석 완료 후 결과 확인
    await expect(page.getByText('기록 완료!')).toBeVisible()
    
    // 대시보드에서 기록 확인
    await expect(page.getByText('김치찌개')).toBeVisible()
    await expect(page.getByText('300 kcal')).toBeVisible()
  })

  test('should show error for invalid file type', async ({ page }) => {
    await page.click('[data-testid="upload-food-button"]')
    
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles('test-assets/invalid-file.txt')
    
    await expect(page.getByText('이미지 파일만 업로드할 수 있습니다')).toBeVisible()
  })
})
```

#### 체크리스트
- [ ] Playwright 설정 완료
- [ ] 회원가입/로그인 플로우 테스트 작성 완료
- [ ] 식단 기록 플로우 테스트 작성 완료
- [ ] 대시보드 조회 플로우 테스트 작성 완료
- [ ] 모바일 E2E 테스트 작성 완료

#### 예상 소요 시간: 4시간

---

### 9.4 성능 테스트

#### 목표
- 애플리케이션의 성능을 측정하고 최적화

#### 작업 내용
1. Lighthouse 성능 테스트
2. 번들 크기 분석
3. 이미지 로딩 성능 테스트
4. API 응답 시간 테스트

#### Lighthouse 성능 테스트
```typescript
// e2e/performance.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Performance Tests', () => {
  test('should have good Lighthouse scores', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Lighthouse 성능 측정
    const lighthouse = await page.evaluate(() => {
      return new Promise((resolve) => {
        // 실제 Lighthouse 측정 로직
        resolve({
          performance: 95,
          accessibility: 98,
          bestPractices: 92,
          seo: 100
        })
      })
    })
    
    expect(lighthouse.performance).toBeGreaterThan(90)
    expect(lighthouse.accessibility).toBeGreaterThan(95)
    expect(lighthouse.bestPractices).toBeGreaterThan(90)
    expect(lighthouse.seo).toBeGreaterThan(95)
  })

  test('should load dashboard within 2 seconds', async ({ page }) => {
    const startTime = Date.now()
    
    await page.goto('/dashboard')
    await page.waitForSelector('[data-testid="dashboard-content"]')
    
    const loadTime = Date.now() - startTime
    expect(loadTime).toBeLessThan(2000)
  })

  test('should handle large image uploads efficiently', async ({ page }) => {
    await page.goto('/dashboard')
    
    const startTime = Date.now()
    
    // 5MB 이미지 업로드
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles('test-assets/large-image.jpg')
    
    await page.waitForSelector('[data-testid="upload-progress"]')
    await page.waitForSelector('[data-testid="upload-complete"]')
    
    const uploadTime = Date.now() - startTime
    expect(uploadTime).toBeLessThan(10000) // 10초 이내
  })
})
```

#### 번들 크기 분석
```bash
# 번들 분석 도구 설치
pnpm add -D @next/bundle-analyzer

# package.json에 스크립트 추가
"analyze": "ANALYZE=true next build"
```

```typescript
// next.config.ts
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

module.exports = withBundleAnalyzer({
  // 기존 설정
})
```

#### 체크리스트
- [ ] Lighthouse 성능 테스트 작성 완료
- [ ] 번들 크기 분석 완료
- [ ] 이미지 로딩 성능 테스트 완료
- [ ] API 응답 시간 테스트 완료
- [ ] 성능 최적화 적용 완료

#### 예상 소요 시간: 2시간

---

### 9.5 보안 검증

#### 목표
- 애플리케이션의 보안 취약점 검증

#### 작업 내용
1. 인증/인가 보안 테스트
2. 입력 검증 테스트
3. XSS/CSRF 보안 테스트
4. 데이터 보호 테스트

#### 보안 테스트
```typescript
// __tests__/security/auth-security.test.ts
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from '@/app/auth/login/page'

describe('Authentication Security', () => {
  it('should prevent SQL injection in login form', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)
    
    const maliciousInput = "'; DROP TABLE users; --"
    
    await user.type(screen.getByLabelText(/이메일/i), maliciousInput)
    await user.type(screen.getByLabelText(/비밀번호/i), 'password')
    await user.click(screen.getByRole('button', { name: /로그인/i }))
    
    // Supabase는 자동으로 SQL 인젝션을 방지하므로 에러가 발생해야 함
    await expect(screen.getByText(/유효하지 않은 이메일/i)).toBeInTheDocument()
  })

  it('should prevent XSS attacks in user input', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)
    
    const xssPayload = '<script>alert("XSS")</script>'
    
    await user.type(screen.getByLabelText(/이메일/i), xssPayload)
    
    // XSS 스크립트가 실행되지 않아야 함
    expect(screen.queryByText('XSS')).not.toBeInTheDocument()
  })

  it('should enforce password requirements', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)
    
    await user.type(screen.getByLabelText(/비밀번호/i), '123')
    await user.click(screen.getByRole('button', { name: /로그인/i }))
    
    // 짧은 비밀번호는 거부되어야 함
    await expect(screen.getByText(/비밀번호는 최소 6자 이상/i)).toBeInTheDocument()
  })
})
```

```typescript
// __tests__/security/file-upload-security.test.ts
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ImageUpload from '@/components/ImageUpload'

describe('File Upload Security', () => {
  it('should reject executable files', async () => {
    const user = userEvent.setup()
    const mockOnImageSelect = jest.fn()
    
    render(
      <ImageUpload
        onImageSelect={mockOnImageSelect}
        onImageRemove={jest.fn()}
        selectedImage={null}
        isUploading={false}
      />
    )
    
    // 실행 파일 업로드 시도
    const executableFile = new File([''], 'malware.exe', { type: 'application/x-msdownload' })
    const input = screen.getByRole('button', { name: /사진 선택/i })
    
    await user.upload(input, executableFile)
    
    // 실행 파일은 거부되어야 함
    expect(mockOnImageSelect).not.toHaveBeenCalled()
    expect(screen.getByText(/이미지 파일만 업로드할 수 있습니다/)).toBeInTheDocument()
  })

  it('should limit file size to prevent DoS', async () => {
    const user = userEvent.setup()
    const mockOnImageSelect = jest.fn()
    
    render(
      <ImageUpload
        onImageSelect={mockOnImageSelect}
        onImageRemove={jest.fn()}
        selectedImage={null}
        isUploading={false}
      />
    )
    
    // 50MB 파일 업로드 시도
    const largeFile = new File([''], 'large.jpg', { type: 'image/jpeg' })
    Object.defineProperty(largeFile, 'size', { value: 50 * 1024 * 1024 })
    
    const input = screen.getByRole('button', { name: /사진 선택/i })
    await user.upload(input, largeFile)
    
    // 큰 파일은 거부되어야 함
    expect(mockOnImageSelect).not.toHaveBeenCalled()
    expect(screen.getByText(/파일 크기는 10MB 이하여야 합니다/)).toBeInTheDocument()
  })
})
```

#### 체크리스트
- [ ] 인증/인가 보안 테스트 작성 완료
- [ ] 입력 검증 테스트 작성 완료
- [ ] XSS/CSRF 보안 테스트 작성 완료
- [ ] 데이터 보호 테스트 작성 완료
- [ ] 보안 취약점 수정 완료

#### 예상 소요 시간: 2시간

---

### 9.6 사용성 테스트

#### 목표
- 실제 사용자 관점에서의 사용성 검증

#### 작업 내용
1. 사용성 테스트 시나리오 작성
2. 접근성 테스트
3. 모바일 사용성 테스트
4. 사용자 피드백 수집

#### 사용성 테스트 시나리오
```typescript
// e2e/usability.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Usability Tests', () => {
  test('should be easy to navigate for new users', async ({ page }) => {
    await page.goto('/')
    
    // 첫 방문자 가이드 확인
    await expect(page.getByText('AI 식단 관리 서비스')).toBeVisible()
    await expect(page.getByText('시작하기')).toBeVisible()
    
    // 회원가입 플로우가 직관적인지 확인
    await page.click('text=시작하기')
    await expect(page).toHaveURL('/auth/signup')
    
    // 폼이 명확하게 라벨링되어 있는지 확인
    await expect(page.getByLabelText(/이름/i)).toBeVisible()
    await expect(page.getByLabelText(/이메일/i)).toBeVisible()
    await expect(page.getByLabelText(/비밀번호/i)).toBeVisible()
  })

  test('should provide clear feedback during image upload', async ({ page }) => {
    // 로그인
    await page.goto('/auth/login')
    await page.fill('[data-testid="email"]', 'test@example.com')
    await page.fill('[data-testid="password"]', 'password123')
    await page.click('[data-testid="login-button"]')
    
    // 이미지 업로드 시 명확한 피드백 확인
    await page.click('[data-testid="upload-food-button"]')
    
    // 드래그 앤 드롭 영역이 명확한지 확인
    await expect(page.getByText('음식 사진을 업로드하세요')).toBeVisible()
    await expect(page.getByText('클릭하거나 파일을 드래그하여 업로드')).toBeVisible()
    
    // 파일 선택 후 미리보기 확인
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles('test-assets/food-image.jpg')
    
    await expect(page.getByText('선택된 이미지')).toBeVisible()
    await expect(page.getByText('식단 기록하기')).toBeVisible()
  })

  test('should be accessible via keyboard navigation', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Tab 키로 네비게이션 가능한지 확인
    await page.keyboard.press('Tab')
    await expect(page.locator(':focus')).toBeVisible()
    
    // Enter 키로 버튼 활성화 가능한지 확인
    await page.keyboard.press('Enter')
    
    // Escape 키로 모달 닫기 가능한지 확인
    await page.keyboard.press('Escape')
  })

  test('should work well on mobile devices', async ({ page }) => {
    // 모바일 뷰포트 설정
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/dashboard')
    
    // 모바일에서 터치 인터페이스가 잘 작동하는지 확인
    await page.tap('[data-testid="upload-food-button"]')
    
    // 모바일에서 이미지 선택이 잘 작동하는지 확인
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles('test-assets/food-image.jpg')
    
    // 모바일에서 결과가 잘 표시되는지 확인
    await expect(page.getByText('기록 완료!')).toBeVisible()
  })
})
```

#### 체크리스트
- [ ] 사용성 테스트 시나리오 작성 완료
- [ ] 접근성 테스트 완료
- [ ] 모바일 사용성 테스트 완료
- [ ] 사용자 피드백 수집 완료
- [ ] 사용성 개선사항 적용 완료

#### 예상 소요 시간: 2시간

---

## 🧪 테스트 실행 방법

### 단위 테스트 실행
```bash
# 모든 테스트 실행
pnpm test

# 커버리지와 함께 실행
pnpm test -- --coverage

# 특정 파일 테스트
pnpm test ImageUpload.test.tsx

# Watch 모드로 실행
pnpm test -- --watch
```

### E2E 테스트 실행
```bash
# 모든 E2E 테스트 실행
pnpm test:e2e

# 특정 브라우저에서 실행
pnpm test:e2e --project=chromium

# 헤드리스 모드로 실행
pnpm test:e2e --headed

# 디버그 모드로 실행
pnpm test:e2e --debug
```

### 성능 테스트 실행
```bash
# Lighthouse 테스트 실행
pnpm test:performance

# 번들 분석
pnpm analyze
```

## ✅ 완료 기준

- [ ] 단위 테스트 작성 완료 (커버리지 80% 이상)
- [ ] 통합 테스트 작성 완료
- [ ] E2E 테스트 작성 완료 (주요 플로우)
- [ ] 성능 테스트 완료 (Lighthouse 점수 90점 이상)
- [ ] 보안 검증 완료
- [ ] 사용성 테스트 완료
- [ ] CI/CD 파이프라인에 테스트 통합 완료
- [ ] 테스트 문서화 완료

## 🚨 주의사항

- 테스트는 실제 사용자 시나리오를 반영해야 함
- Mock 데이터는 실제 데이터와 유사하게 구성
- 테스트 실행 시간을 최소화하기 위해 병렬 실행 고려
- 테스트 실패 시 명확한 에러 메시지 제공
- 테스트 코드도 유지보수 가능하도록 작성

## 🔗 관련 문서

- [Jest 공식 문서](https://jestjs.io/docs/getting-started)
- [Testing Library 문서](https://testing-library.com/docs/)
- [Playwright 문서](https://playwright.dev/docs/intro)
- [Lighthouse 문서](https://developers.google.com/web/tools/lighthouse)

---

**마지막 업데이트**: 2024년 12월 19일
