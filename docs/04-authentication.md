# 04. 사용자 인증 시스템

## 📋 개요

Supabase Auth를 활용하여 사용자 인증 시스템을 구현합니다. 이메일 기반 회원가입/로그인, 인증 상태 관리, 보호된 라우트를 포함합니다.

## 🎯 목표

- Supabase Auth 설정 및 연동
- 로그인/회원가입 페이지 구현
- 인증 상태 관리 (Context/Provider)
- 보호된 라우트 구현
- 로그아웃 기능

---

## 📝 상세 Task

### 4.1 Supabase Auth 설정

#### 목표
- Supabase Auth 설정 및 기본 구성

#### 작업 내용
1. Supabase 대시보드에서 Auth 설정
2. 이메일 인증 활성화
3. 리다이렉트 URL 설정

#### Supabase 대시보드 설정
1. **Authentication > Settings**에서 다음 설정:
   - Enable email confirmations: `false` (개발용)
   - Enable email change confirmations: `false`
   - Enable phone confirmations: `false`

2. **Authentication > URL Configuration**에서:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: 
     - `http://localhost:3000/auth/callback`
     - `http://localhost:3000/dashboard`

#### 체크리스트
- [ ] 이메일 인증 활성화 완료
- [ ] 리다이렉트 URL 설정 완료
- [ ] Auth 설정 검증 완료

#### 예상 소요 시간: 20분

---

### 4.2 로그인 페이지 구현

#### 목표
- 사용자 로그인을 위한 페이지 구현

#### 작업 내용
1. 로그인 페이지 컴포넌트 생성
2. 폼 유효성 검사
3. 에러 처리

#### 파일 생성
```typescript
// app/auth/login/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message)
      } else {
        router.push('/dashboard')
      }
    } catch (err) {
      setError('로그인 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>로그인</CardTitle>
          <CardDescription>
            AI 식단 관리 서비스에 로그인하세요
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                이메일
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                비밀번호
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            {error && (
              <div className="text-red-600 text-sm">{error}</div>
            )}
            <Button
              type="submit"
              disabled={loading}
              className="w-full"
            >
              {loading ? '로그인 중...' : '로그인'}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <a href="/auth/signup" className="text-sm text-blue-600 hover:underline">
              계정이 없으신가요? 회원가입
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
```

#### 체크리스트
- [ ] 로그인 페이지 컴포넌트 생성 완료
- [ ] 폼 유효성 검사 구현 완료
- [ ] 에러 처리 구현 완료
- [ ] 로그인 기능 테스트 완료

#### 예상 소요 시간: 1시간

---

### 4.3 회원가입 페이지 구현

#### 목표
- 사용자 회원가입을 위한 페이지 구현

#### 작업 내용
1. 회원가입 페이지 컴포넌트 생성
2. 폼 유효성 검사
3. 프로필 생성 로직

#### 파일 생성
```typescript
// app/auth/signup/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // 비밀번호 확인
    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.')
      setLoading(false)
      return
    }

    // 비밀번호 강도 검사
    if (password.length < 6) {
      setError('비밀번호는 최소 6자 이상이어야 합니다.')
      setLoading(false)
      return
    }

    try {
      // 1. 사용자 회원가입
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          }
        }
      })

      if (authError) {
        setError(authError.message)
        return
      }

      if (authData.user) {
        // 2. 프로필 생성
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            email: authData.user.email,
            full_name: fullName,
          })

        if (profileError) {
          console.error('Profile creation error:', profileError)
        }

        router.push('/dashboard')
      }
    } catch (err) {
      setError('회원가입 중 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>회원가입</CardTitle>
          <CardDescription>
            AI 식단 관리 서비스에 가입하세요
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                이름
              </label>
              <Input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                이메일
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                비밀번호
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                비밀번호 확인
              </label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            {error && (
              <div className="text-red-600 text-sm">{error}</div>
            )}
            <Button
              type="submit"
              disabled={loading}
              className="w-full"
            >
              {loading ? '가입 중...' : '회원가입'}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <a href="/auth/login" className="text-sm text-blue-600 hover:underline">
              이미 계정이 있으신가요? 로그인
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
```

#### 체크리스트
- [ ] 회원가입 페이지 컴포넌트 생성 완료
- [ ] 폼 유효성 검사 구현 완료
- [ ] 프로필 생성 로직 구현 완료
- [ ] 회원가입 기능 테스트 완료

#### 예상 소요 시간: 1시간 30분

---

### 4.4 인증 상태 관리 (Context/Provider)

#### 목표
- 전역 인증 상태 관리 시스템 구현

#### 작업 내용
1. Auth Context 생성
2. Auth Provider 구현
3. 인증 상태 훅 생성

#### 파일 생성
```typescript
// contexts/AuthContext.tsx
'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 초기 세션 확인
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    }

    getInitialSession()

    // 인증 상태 변화 감지
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session)
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  const value = {
    user,
    session,
    loading,
    signOut,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
```

#### 루트 레이아웃에 Provider 추가
```typescript
// app/layout.tsx
import { AuthProvider } from '@/contexts/AuthContext'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
```

#### 체크리스트
- [ ] Auth Context 생성 완료
- [ ] Auth Provider 구현 완료
- [ ] useAuth 훅 생성 완료
- [ ] 루트 레이아웃에 Provider 추가 완료
- [ ] 인증 상태 관리 테스트 완료

#### 예상 소요 시간: 1시간

---

### 4.5 보호된 라우트 구현

#### 목표
- 인증이 필요한 페이지에 대한 접근 제어 구현

#### 작업 내용
1. 보호된 라우트 컴포넌트 생성
2. 인증 확인 로직 구현
3. 리다이렉트 처리

#### 파일 생성
```typescript
// components/ProtectedRoute.tsx
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

interface ProtectedRouteProps {
  children: React.ReactNode
  redirectTo?: string
}

export default function ProtectedRoute({ 
  children, 
  redirectTo = '/auth/login' 
}: ProtectedRouteProps) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push(redirectTo)
    }
  }, [user, loading, router, redirectTo])

  // 로딩 중이거나 사용자가 없으면 로딩 표시
  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return <>{children}</>
}
```

#### 보호된 페이지에 적용
```typescript
// app/dashboard/page.tsx
import ProtectedRoute from '@/components/ProtectedRoute'
import DashboardContent from '@/components/DashboardContent'

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}
```

#### 체크리스트
- [ ] ProtectedRoute 컴포넌트 생성 완료
- [ ] 인증 확인 로직 구현 완료
- [ ] 리다이렉트 처리 구현 완료
- [ ] 보호된 페이지에 적용 완료
- [ ] 접근 제어 테스트 완료

#### 예상 소요 시간: 45분

---

### 4.6 로그아웃 기능

#### 목표
- 사용자 로그아웃 기능 구현

#### 작업 내용
1. 로그아웃 버튼 컴포넌트 생성
2. 로그아웃 처리 로직
3. UI에 로그아웃 버튼 추가

#### 파일 생성
```typescript
// components/LogoutButton.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'

export default function LogoutButton() {
  const [loading, setLoading] = useState(false)
  const { signOut } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    setLoading(true)
    try {
      await signOut()
      router.push('/auth/login')
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      onClick={handleLogout}
      disabled={loading}
      variant="outline"
      size="sm"
    >
      {loading ? '로그아웃 중...' : '로그아웃'}
    </Button>
  )
}
```

#### 네비게이션에 로그아웃 버튼 추가
```typescript
// components/Navigation.tsx
'use client'

import { useAuth } from '@/contexts/AuthContext'
import LogoutButton from './LogoutButton'

export default function Navigation() {
  const { user } = useAuth()

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-gray-900">
              AI 식단 관리
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            {user && (
              <>
                <span className="text-sm text-gray-700">
                  {user.email}
                </span>
                <LogoutButton />
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
```

#### 체크리스트
- [ ] LogoutButton 컴포넌트 생성 완료
- [ ] 로그아웃 처리 로직 구현 완료
- [ ] 네비게이션에 로그아웃 버튼 추가 완료
- [ ] 로그아웃 기능 테스트 완료

#### 예상 소요 시간: 30분

---

## 🧪 테스트 방법

### 인증 플로우 테스트
1. **회원가입 테스트**
   - 새로운 이메일로 회원가입
   - 프로필 생성 확인
   - 자동 로그인 확인

2. **로그인 테스트**
   - 기존 계정으로 로그인
   - 잘못된 비밀번호 테스트
   - 존재하지 않는 이메일 테스트

3. **보호된 라우트 테스트**
   - 로그인 없이 대시보드 접근 시도
   - 로그인 후 대시보드 접근 확인

4. **로그아웃 테스트**
   - 로그아웃 후 인증 상태 확인
   - 보호된 라우트 접근 차단 확인

## ✅ 완료 기준

- [ ] Supabase Auth 설정 완료
- [ ] 로그인 페이지 구현 완료
- [ ] 회원가입 페이지 구현 완료
- [ ] 인증 상태 관리 구현 완료
- [ ] 보호된 라우트 구현 완료
- [ ] 로그아웃 기능 구현 완료
- [ ] 모든 인증 플로우 테스트 성공
- [ ] 에러 처리 검증 완료

## 🚨 주의사항

- 비밀번호는 최소 6자 이상 요구
- 이메일 중복 가입 방지
- 인증 상태는 전역적으로 관리
- 보호된 라우트는 반드시 인증 확인
- 로그아웃 시 모든 인증 상태 초기화

## 🔗 관련 문서

- [Supabase Auth 가이드](https://supabase.com/docs/guides/auth)
- [Next.js App Router 가이드](https://nextjs.org/docs/app)
- [React Context API](https://react.dev/reference/react/createContext)

---

**마지막 업데이트**: 2024년 12월 19일
