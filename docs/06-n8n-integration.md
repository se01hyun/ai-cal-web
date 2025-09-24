# 06. n8n 웹훅 연동

## 📋 개요

n8n을 통한 AI 식단 분석 워크플로우와의 연동을 구현합니다. 이미지 업로드부터 AI 분석, 데이터베이스 저장까지의 전체 프로세스를 자동화합니다.

## 🎯 목표

- n8n 워크플로우 설계 및 구현
- 웹훅 엔드포인트 구현
- 이미지 전송 API 구현
- 응답 처리 로직
- 에러 핸들링 및 재시도 로직

---

## 📝 상세 Task

### 6.1 n8n 워크플로우 설계

#### 목표
- AI 식단 분석을 위한 n8n 워크플로우 설계

#### 워크플로우 구조
```
1. Webhook Trigger (multipart/form-data 수신)
   ↓
2. 시간 기반 끼니 분류 (현재 시각 기준)
   ↓
3. AI 이미지 분석 (외부 AI 서비스 호출)
   ↓
4. Supabase Storage에 이미지 업로드
   ↓
5. Supabase Database에 분석 결과 저장
   ↓
6. 성공/실패 응답 반환
```

#### n8n 노드 구성
1. **Webhook Node**
   - HTTP Method: POST
   - Content Type: multipart/form-data
   - 응답 모드: 응답 즉시 반환

2. **Function Node (끼니 분류)**
   - 현재 시각을 기준으로 끼니 타입 결정
   - 아침: 04:00-10:59, 점심: 11:00-16:59, 저녁: 17:00-21:59, 간식: 22:00-03:59

3. **HTTP Request Node (AI 분석)**
   - 외부 AI 서비스 API 호출
   - 이미지 파일 전송
   - 분석 결과 수신

4. **Supabase Node (Storage)**
   - 이미지 파일을 Supabase Storage에 업로드
   - 파일 경로: `{userId}/{timestamp}/{filename}`

5. **Supabase Node (Database)**
   - food_logs 테이블에 분석 결과 저장
   - AI 분석 결과, 이미지 URL, 끼니 타입 포함

#### 체크리스트
- [ ] 워크플로우 구조 설계 완료
- [ ] 각 노드별 기능 정의 완료
- [ ] 데이터 흐름 설계 완료
- [ ] 에러 처리 경로 설계 완료

#### 예상 소요 시간: 2시간

---

### 6.2 웹훅 엔드포인트 구현

#### 목표
- n8n 웹훅을 호출하는 API 엔드포인트 구현

#### 작업 내용
1. Next.js API Route 생성
2. multipart/form-data 처리
3. n8n 웹훅 호출

#### 파일 생성
```typescript
// app/api/upload-food/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { createUploadError, handleUploadError } from '@/lib/errorHandler'

export async function POST(request: NextRequest) {
  try {
    // 1. 인증 확인
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { error: '인증이 필요합니다.' },
        { status: 401 }
      )
    }

    // 2. 사용자 인증
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      return NextResponse.json(
        { error: '유효하지 않은 인증 토큰입니다.' },
        { status: 401 }
      )
    }

    // 3. multipart/form-data 파싱
    const formData = await request.formData()
    const imageFile = formData.get('image') as File
    
    if (!imageFile) {
      return NextResponse.json(
        { error: '이미지 파일이 필요합니다.' },
        { status: 400 }
      )
    }

    // 4. 파일 유효성 검사
    if (!imageFile.type.startsWith('image/')) {
      return NextResponse.json(
        { error: '이미지 파일만 업로드할 수 있습니다.' },
        { status: 400 }
      )
    }

    if (imageFile.size > 10 * 1024 * 1024) { // 10MB
      return NextResponse.json(
        { error: '파일 크기는 10MB 이하여야 합니다.' },
        { status: 400 }
      )
    }

    // 5. n8n 웹훅 호출
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL
    if (!n8nWebhookUrl) {
      throw new Error('N8N_WEBHOOK_URL이 설정되지 않았습니다.')
    }

    // n8n에 전송할 데이터 준비
    const n8nFormData = new FormData()
    n8nFormData.append('image', imageFile)
    n8nFormData.append('userId', user.id)

    // n8n 웹훅 호출
    const n8nResponse = await fetch(n8nWebhookUrl, {
      method: 'POST',
      body: n8nFormData,
      headers: {
        'X-User-ID': user.id, // 추가 헤더로 사용자 ID 전송
      }
    })

    if (!n8nResponse.ok) {
      const errorData = await n8nResponse.json().catch(() => ({}))
      throw new Error(errorData.message || `n8n 웹훅 호출 실패: ${n8nResponse.status}`)
    }

    const result = await n8nResponse.json()

    // 6. 성공 응답 반환
    return NextResponse.json({
      success: true,
      data: result.data
    })

  } catch (error) {
    console.error('Upload error:', error)
    
    const uploadError = handleUploadError(error)
    
    return NextResponse.json(
      { 
        success: false,
        error: {
          code: uploadError.code,
          message: uploadError.message
        }
      },
      { status: 500 }
    )
  }
}
```

#### 환경 변수 설정
```bash
# .env.local
N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/food-analysis
```

#### 체크리스트
- [ ] API Route 생성 완료
- [ ] 인증 확인 로직 구현 완료
- [ ] multipart/form-data 처리 구현 완료
- [ ] 파일 유효성 검사 구현 완료
- [ ] n8n 웹훅 호출 구현 완료
- [ ] 에러 처리 구현 완료

#### 예상 소요 시간: 2시간

---

### 6.3 이미지 전송 API 구현

#### 목표
- 클라이언트에서 이미지 업로드 API를 호출하는 함수 구현

#### 작업 내용
1. 이미지 업로드 함수 생성
2. 진행률 추적 기능
3. 재시도 로직 구현

#### 파일 생성
```typescript
// lib/uploadApi.ts
import { supabase } from './supabase'
import { createUploadError, handleUploadError } from './errorHandler'

export interface UploadProgressCallback {
  (progress: number): void
}

export interface UploadResult {
  success: boolean
  data?: any
  error?: {
    code: string
    message: string
  }
}

export async function uploadFoodImage(
  file: File,
  onProgress?: UploadProgressCallback
): Promise<UploadResult> {
  try {
    // 1. 인증 토큰 가져오기
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      throw createUploadError('AUTH_REQUIRED', '로그인이 필요합니다.')
    }

    // 2. FormData 준비
    const formData = new FormData()
    formData.append('image', file)

    // 3. 업로드 시작
    onProgress?.(10)

    const response = await fetch('/api/upload-food', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: formData,
    })

    onProgress?.(50)

    const result = await response.json()

    if (!response.ok) {
      throw createUploadError(
        result.error?.code || 'UPLOAD_FAILED',
        result.error?.message || '업로드에 실패했습니다.'
      )
    }

    onProgress?.(100)

    return {
      success: true,
      data: result.data
    }

  } catch (error) {
    console.error('Upload error:', error)
    
    const uploadError = handleUploadError(error)
    
    return {
      success: false,
      error: {
        code: uploadError.code,
        message: uploadError.message
      }
    }
  }
}

export async function uploadFoodImageWithRetry(
  file: File,
  maxRetries: number = 3,
  onProgress?: UploadProgressCallback
): Promise<UploadResult> {
  let lastError: any = null

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await uploadFoodImage(file, onProgress)
      
      if (result.success) {
        return result
      }

      // 재시도 가능한 에러인지 확인
      if (result.error && isRetryableError(result.error.code)) {
        lastError = result.error
        
        if (attempt < maxRetries) {
          // 지수 백오프: 1초, 2초, 4초
          const delay = Math.pow(2, attempt - 1) * 1000
          await new Promise(resolve => setTimeout(resolve, delay))
          continue
        }
      }

      return result

    } catch (error) {
      lastError = error
      
      if (attempt < maxRetries && isRetryableError(error)) {
        const delay = Math.pow(2, attempt - 1) * 1000
        await new Promise(resolve => setTimeout(resolve, delay))
        continue
      }
    }
  }

  return {
    success: false,
    error: {
      code: lastError?.code || 'UPLOAD_FAILED',
      message: lastError?.message || '업로드에 실패했습니다.'
    }
  }
}

function isRetryableError(error: any): boolean {
  const retryableCodes = [
    'NETWORK_ERROR',
    'SERVER_ERROR',
    'TIMEOUT'
  ]
  
  return retryableCodes.includes(error?.code) || 
         error?.name === 'NetworkError' ||
         error?.status >= 500
}
```

#### 체크리스트
- [ ] uploadFoodImage 함수 구현 완료
- [ ] 진행률 추적 기능 구현 완료
- [ ] uploadFoodImageWithRetry 함수 구현 완료
- [ ] 재시도 로직 구현 완료
- [ ] 에러 처리 구현 완료

#### 예상 소요 시간: 1시간 30분

---

### 6.4 응답 처리 로직

#### 목표
- n8n에서 반환되는 응답을 처리하는 로직 구현

#### 작업 내용
1. 응답 타입 정의
2. 응답 파싱 로직
3. 데이터 변환 로직

#### 파일 생성
```typescript
// types/n8nResponse.ts
export interface N8nFoodItem {
  foodName: string
  confidence: number
  quantity: string
  calories: number
  nutrients: {
    carbohydrates: { value: number; unit: string }
    protein: { value: number; unit: string }
    fat: { value: number; unit: string }
    sugars: { value: number; unit: string }
    sodium: { value: number; unit: string }
  }
}

export interface N8nSummary {
  totalCalories: number
  totalCarbohydrates: { value: number; unit: string }
  totalProtein: { value: number; unit: string }
  totalFat: { value: number; unit: string }
}

export interface N8nSuccessResponse {
  success: true
  data: {
    items: N8nFoodItem[]
    summary: N8nSummary
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
    imageUrl: string
    timestamp: string
  }
}

export interface N8nErrorResponse {
  success: false
  error: {
    code: string
    message: string
  }
}

export type N8nResponse = N8nSuccessResponse | N8nErrorResponse
```

```typescript
// lib/responseProcessor.ts
import { N8nResponse, N8nSuccessResponse, N8nErrorResponse } from '@/types/n8nResponse'

export function processN8nResponse(response: any): N8nResponse {
  try {
    // 응답 구조 검증
    if (!response || typeof response !== 'object') {
      throw new Error('유효하지 않은 응답 형식입니다.')
    }

    if (response.success === false) {
      return {
        success: false,
        error: {
          code: response.error?.code || 'UNKNOWN_ERROR',
          message: response.error?.message || '알 수 없는 오류가 발생했습니다.'
        }
      } as N8nErrorResponse
    }

    if (response.success === true && response.data) {
      // 데이터 구조 검증
      const { data } = response
      
      if (!data.items || !Array.isArray(data.items)) {
        throw new Error('음식 목록 데이터가 없습니다.')
      }

      if (!data.summary || typeof data.summary !== 'object') {
        throw new Error('요약 데이터가 없습니다.')
      }

      // 각 음식 아이템 검증
      const validatedItems = data.items.map((item: any) => {
        if (!item.foodName || typeof item.foodName !== 'string') {
          throw new Error('음식명이 올바르지 않습니다.')
        }

        if (typeof item.calories !== 'number' || item.calories < 0) {
          throw new Error('칼로리 정보가 올바르지 않습니다.')
        }

        if (typeof item.confidence !== 'number' || item.confidence < 0 || item.confidence > 1) {
          throw new Error('신뢰도 정보가 올바르지 않습니다.')
        }

        return {
          foodName: item.foodName,
          confidence: Math.round(item.confidence * 100) / 100, // 소수점 2자리
          quantity: item.quantity || '1인분',
          calories: Math.round(item.calories),
          nutrients: {
            carbohydrates: {
              value: Math.round((item.nutrients?.carbohydrates?.value || 0) * 100) / 100,
              unit: item.nutrients?.carbohydrates?.unit || 'g'
            },
            protein: {
              value: Math.round((item.nutrients?.protein?.value || 0) * 100) / 100,
              unit: item.nutrients?.protein?.unit || 'g'
            },
            fat: {
              value: Math.round((item.nutrients?.fat?.value || 0) * 100) / 100,
              unit: item.nutrients?.fat?.unit || 'g'
            },
            sugars: {
              value: Math.round((item.nutrients?.sugars?.value || 0) * 100) / 100,
              unit: item.nutrients?.sugars?.unit || 'g'
            },
            sodium: {
              value: Math.round((item.nutrients?.sodium?.value || 0) * 100) / 100,
              unit: item.nutrients?.sodium?.unit || 'mg'
            }
          }
        }
      })

      // 요약 데이터 검증 및 정규화
      const validatedSummary = {
        totalCalories: Math.round(data.summary.totalCalories || 0),
        totalCarbohydrates: {
          value: Math.round((data.summary.totalCarbohydrates?.value || 0) * 100) / 100,
          unit: data.summary.totalCarbohydrates?.unit || 'g'
        },
        totalProtein: {
          value: Math.round((data.summary.totalProtein?.value || 0) * 100) / 100,
          unit: data.summary.totalProtein?.unit || 'g'
        },
        totalFat: {
          value: Math.round((data.summary.totalFat?.value || 0) * 100) / 100,
          unit: data.summary.totalFat?.unit || 'g'
        }
      }

      return {
        success: true,
        data: {
          items: validatedItems,
          summary: validatedSummary,
          mealType: data.mealType || 'lunch',
          imageUrl: data.imageUrl || '',
          timestamp: data.timestamp || new Date().toISOString()
        }
      } as N8nSuccessResponse
    }

    throw new Error('응답 형식이 올바르지 않습니다.')

  } catch (error) {
    console.error('Response processing error:', error)
    
    return {
      success: false,
      error: {
        code: 'RESPONSE_PROCESSING_ERROR',
        message: error instanceof Error ? error.message : '응답 처리 중 오류가 발생했습니다.'
      }
    } as N8nErrorResponse
  }
}

export function validateN8nResponse(response: any): boolean {
  try {
    const processed = processN8nResponse(response)
    return processed.success
  } catch {
    return false
  }
}
```

#### 체크리스트
- [ ] 응답 타입 정의 완료
- [ ] 응답 파싱 로직 구현 완료
- [ ] 데이터 검증 로직 구현 완료
- [ ] 데이터 정규화 로직 구현 완료
- [ ] 에러 처리 구현 완료

#### 예상 소요 시간: 1시간

---

### 6.5 에러 핸들링 및 재시도 로직

#### 목표
- n8n 연동 과정에서 발생하는 에러를 처리하고 재시도하는 로직 구현

#### 작업 내용
1. 에러 타입 정의
2. 재시도 전략 구현
3. 에러 로깅 시스템

#### 파일 생성
```typescript
// lib/retryStrategy.ts
export interface RetryConfig {
  maxRetries: number
  baseDelay: number
  maxDelay: number
  backoffMultiplier: number
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  baseDelay: 1000, // 1초
  maxDelay: 10000, // 10초
  backoffMultiplier: 2
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  config: RetryConfig = DEFAULT_RETRY_CONFIG,
  onRetry?: (attempt: number, error: any) => void
): Promise<T> {
  let lastError: any = null

  for (let attempt = 1; attempt <= config.maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error
      
      if (attempt < config.maxRetries && isRetryableError(error)) {
        const delay = calculateDelay(attempt, config)
        onRetry?.(attempt, error)
        
        await new Promise(resolve => setTimeout(resolve, delay))
        continue
      }
      
      throw error
    }
  }

  throw lastError
}

function calculateDelay(attempt: number, config: RetryConfig): number {
  const delay = config.baseDelay * Math.pow(config.backoffMultiplier, attempt - 1)
  return Math.min(delay, config.maxDelay)
}

function isRetryableError(error: any): boolean {
  // 네트워크 에러
  if (error.name === 'NetworkError' || error.name === 'TypeError') {
    return true
  }

  // HTTP 상태 코드
  if (error.status) {
    return error.status >= 500 || error.status === 429 // 서버 에러 또는 Rate Limit
  }

  // n8n 특정 에러 코드
  const retryableCodes = [
    'NETWORK_ERROR',
    'SERVER_ERROR',
    'TIMEOUT',
    'RATE_LIMIT_EXCEEDED'
  ]
  
  return retryableCodes.includes(error.code)
}
```

```typescript
// lib/errorLogger.ts
export interface ErrorLog {
  timestamp: string
  userId?: string
  operation: string
  error: {
    code: string
    message: string
    stack?: string
  }
  context?: any
}

export class ErrorLogger {
  private static instance: ErrorLogger
  private logs: ErrorLog[] = []

  static getInstance(): ErrorLogger {
    if (!ErrorLogger.instance) {
      ErrorLogger.instance = new ErrorLogger()
    }
    return ErrorLogger.instance
  }

  log(error: any, operation: string, userId?: string, context?: any): void {
    const errorLog: ErrorLog = {
      timestamp: new Date().toISOString(),
      userId,
      operation,
      error: {
        code: error.code || 'UNKNOWN_ERROR',
        message: error.message || '알 수 없는 오류',
        stack: error.stack
      },
      context
    }

    this.logs.push(errorLog)
    
    // 개발 환경에서는 콘솔에 출력
    if (process.env.NODE_ENV === 'development') {
      console.error('Error logged:', errorLog)
    }

    // 프로덕션에서는 외부 로깅 서비스로 전송
    if (process.env.NODE_ENV === 'production') {
      this.sendToExternalLogger(errorLog)
    }
  }

  private async sendToExternalLogger(log: ErrorLog): Promise<void> {
    try {
      // 예: Sentry, LogRocket 등으로 전송
      // await externalLogger.captureException(log.error, {
      //   tags: { operation: log.operation },
      //   user: { id: log.userId },
      //   extra: log.context
      // })
    } catch (err) {
      console.error('Failed to send error to external logger:', err)
    }
  }

  getLogs(): ErrorLog[] {
    return [...this.logs]
  }

  clearLogs(): void {
    this.logs = []
  }
}

export const errorLogger = ErrorLogger.getInstance()
```

#### 체크리스트
- [ ] RetryConfig 인터페이스 정의 완료
- [ ] withRetry 함수 구현 완료
- [ ] 지수 백오프 로직 구현 완료
- [ ] ErrorLogger 클래스 구현 완료
- [ ] 에러 로깅 시스템 구현 완료

#### 예상 소요 시간: 1시간

---

### 6.6 로딩 상태 관리

#### 목표
- n8n 연동 과정의 로딩 상태를 관리하는 시스템 구현

#### 작업 내용
1. 로딩 상태 훅 개선
2. 단계별 진행 상태 업데이트
3. 실시간 상태 표시

#### 파일 생성
```typescript
// hooks/useN8nUpload.ts
import { useState, useCallback } from 'react'
import { uploadFoodImageWithRetry } from '@/lib/uploadApi'
import { processN8nResponse } from '@/lib/responseProcessor'
import { useUploadProgress } from './useUploadProgress'
import { errorLogger } from '@/lib/errorLogger'
import { useAuth } from '@/contexts/AuthContext'

export function useN8nUpload() {
  const { user } = useAuth()
  const {
    steps,
    currentStep,
    progress,
    error,
    startStep,
    completeStep,
    errorStep,
    setProgress,
    reset
  } = useUploadProgress()

  const [isUploading, setIsUploading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const uploadImage = useCallback(async (file: File) => {
    if (!user) {
      throw new Error('로그인이 필요합니다.')
    }

    setIsUploading(true)
    setResult(null)
    reset()

    try {
      // 1. 이미지 업로드 시작
      startStep('upload', '이미지를 서버로 전송 중...')
      setProgress(20)

      const uploadResult = await uploadFoodImageWithRetry(
        file,
        3,
        (uploadProgress) => {
          setProgress(20 + (uploadProgress * 0.3)) // 20-50%
        }
      )

      if (!uploadResult.success) {
        throw new Error(uploadResult.error?.message || '업로드에 실패했습니다.')
      }

      completeStep('upload', '이미지 업로드 완료')
      setProgress(50)

      // 2. AI 분석 시작
      startStep('analysis', 'AI가 음식을 분석 중...')
      setProgress(60)

      // n8n 응답 처리
      const processedResponse = processN8nResponse(uploadResult.data)

      if (!processedResponse.success) {
        throw new Error(processedResponse.error.message)
      }

      completeStep('analysis', 'AI 분석 완료')
      setProgress(80)

      // 3. 데이터 저장 시작
      startStep('save', '분석 결과를 저장 중...')
      setProgress(90)

      // 실제로는 n8n에서 이미 저장되지만, 클라이언트에서 확인
      await new Promise(resolve => setTimeout(resolve, 1000)) // 시뮬레이션

      completeStep('save', '저장 완료')
      setProgress(100)

      setResult(processedResponse.data)
      return processedResponse.data

    } catch (error) {
      console.error('Upload error:', error)
      
      errorLogger.log(error, 'n8n_upload', user.id, { fileName: file.name })
      
      const errorMessage = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
      errorStep(currentStep, errorMessage)
      
      throw error
    } finally {
      setIsUploading(false)
    }
  }, [user, startStep, completeStep, errorStep, setProgress, reset, currentStep])

  return {
    uploadImage,
    isUploading,
    result,
    steps,
    currentStep,
    progress,
    error,
    reset
  }
}
```

#### 체크리스트
- [ ] useN8nUpload 훅 구현 완료
- [ ] 단계별 진행 상태 업데이트 구현 완료
- [ ] 에러 로깅 통합 완료
- [ ] 로딩 상태 관리 완료
- [ ] 결과 상태 관리 완료

#### 예상 소요 시간: 1시간

---

## 🧪 테스트 방법

### n8n 연동 테스트
1. **정상 플로우 테스트**
   - 이미지 업로드 → AI 분석 → 데이터 저장
   - 각 단계별 진행 상태 확인
   - 최종 결과 확인

2. **에러 케이스 테스트**
   - 네트워크 연결 끊김
   - n8n 서버 오류
   - AI 분석 실패
   - 데이터베이스 저장 실패

3. **재시도 로직 테스트**
   - 일시적 네트워크 오류
   - 서버 과부하 상황
   - Rate Limit 상황

## ✅ 완료 기준

- [ ] n8n 워크플로우 설계 완료
- [ ] 웹훅 엔드포인트 구현 완료
- [ ] 이미지 전송 API 구현 완료
- [ ] 응답 처리 로직 구현 완료
- [ ] 에러 핸들링 및 재시도 로직 구현 완료
- [ ] 로딩 상태 관리 구현 완료
- [ ] 모든 n8n 연동 기능 테스트 성공
- [ ] 에러 처리 검증 완료

## 🚨 주의사항

- n8n 웹훅 URL은 환경 변수로 관리
- 재시도 로직은 지수 백오프 사용
- 모든 에러는 로깅 시스템에 기록
- 사용자에게는 친화적인 에러 메시지 표시
- n8n 응답 구조 변경 시 타입 정의 업데이트 필요

## 🔗 관련 문서

- [n8n 공식 문서](https://docs.n8n.io/)
- [n8n Webhook 노드](https://docs.n8n.io/integrations/builtin/cluster-nodes/n8n-nodes-base.webhook/)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)

---

**마지막 업데이트**: 2024년 12월 19일
