# 05. 이미지 업로드 기능

## 📋 개요

사용자가 음식 사진을 선택하고 업로드할 수 있는 기능을 구현합니다. 이는 AI 식단 기록 서비스의 핵심 기능으로, "원클릭" 경험을 제공해야 합니다.

## 🎯 목표

- 파일 선택 컴포넌트 구현
- 이미지 미리보기 기능
- 파일 유효성 검사
- 업로드 진행 상태 표시
- 에러 처리 및 사용자 피드백

---

## 📝 상세 Task

### 5.1 파일 선택 컴포넌트

#### 목표
- 사용자가 음식 사진을 선택할 수 있는 직관적인 컴포넌트 구현

#### 작업 내용
1. 파일 선택 버튼 컴포넌트 생성
2. 드래그 앤 드롭 기능 추가
3. 모바일 친화적 디자인

#### 파일 생성
```typescript
// components/ImageUpload.tsx
'use client'

import { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Camera, Upload, X } from 'lucide-react'

interface ImageUploadProps {
  onImageSelect: (file: File) => void
  onImageRemove: () => void
  selectedImage: File | null
  isUploading: boolean
}

export default function ImageUpload({
  onImageSelect,
  onImageRemove,
  selectedImage,
  isUploading
}: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback((file: File) => {
    // 파일 유효성 검사
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드할 수 있습니다.')
      return
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB 제한
      alert('파일 크기는 10MB 이하여야 합니다.')
      return
    }

    onImageSelect(file)
  }, [onImageSelect])

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const file = e.dataTransfer.files[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleButtonClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />
      
      {!selectedImage ? (
        <Card 
          className={`border-2 border-dashed transition-colors cursor-pointer ${
            isDragOver 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={handleButtonClick}
        >
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="flex flex-col items-center space-y-4">
              <div className="p-4 bg-blue-100 rounded-full">
                <Camera className="h-8 w-8 text-blue-600" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900">
                  음식 사진을 업로드하세요
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  클릭하거나 파일을 드래그하여 업로드
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  JPG, PNG, GIF (최대 10MB)
                </p>
              </div>
              <Button 
                type="button"
                className="mt-4"
                disabled={isUploading}
              >
                <Upload className="h-4 w-4 mr-2" />
                사진 선택
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="relative">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium">선택된 이미지</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onImageRemove}
                  disabled={isUploading}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="text-sm text-gray-600">
                <p>파일명: {selectedImage.name}</p>
                <p>크기: {(selectedImage.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
```

#### 체크리스트
- [ ] 파일 선택 컴포넌트 생성 완료
- [ ] 드래그 앤 드롭 기능 구현 완료
- [ ] 모바일 친화적 디자인 적용 완료
- [ ] 파일 선택 기능 테스트 완료

#### 예상 소요 시간: 1시간 30분

---

### 5.2 이미지 미리보기 기능

#### 목표
- 선택된 이미지를 미리보기로 표시하는 기능 구현

#### 작업 내용
1. 이미지 미리보기 컴포넌트 생성
2. 이미지 최적화 및 리사이징
3. 미리보기 UI 개선

#### 파일 생성
```typescript
// components/ImagePreview.tsx
'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { X, RotateCw, ZoomIn, ZoomOut } from 'lucide-react'

interface ImagePreviewProps {
  file: File
  onRemove: () => void
  onConfirm: () => void
  isUploading: boolean
}

export default function ImagePreview({
  file,
  onRemove,
  onConfirm,
  isUploading
}: ImagePreviewProps) {
  const [imageUrl, setImageUrl] = useState<string>('')
  const [rotation, setRotation] = useState(0)
  const [scale, setScale] = useState(1)
  const imageRef = useRef<HTMLImageElement>(null)

  // 파일을 URL로 변환
  useState(() => {
    const url = URL.createObjectURL(file)
    setImageUrl(url)
    
    return () => {
      URL.revokeObjectURL(url)
    }
  })

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360)
  }

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.1, 3))
  }

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.1, 0.5))
  }

  const handleReset = () => {
    setRotation(0)
    setScale(1)
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium">이미지 미리보기</h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRemove}
              disabled={isUploading}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* 이미지 컨테이너 */}
          <div className="relative overflow-hidden rounded-lg bg-gray-100 mb-4">
            <div className="flex items-center justify-center min-h-[200px]">
              {imageUrl && (
                <img
                  ref={imageRef}
                  src={imageUrl}
                  alt="미리보기"
                  className="max-w-full max-h-[300px] object-contain transition-transform duration-200"
                  style={{
                    transform: `rotate(${rotation}deg) scale(${scale})`
                  }}
                />
              )}
            </div>
          </div>

          {/* 이미지 정보 */}
          <div className="text-sm text-gray-600 mb-4">
            <p>파일명: {file.name}</p>
            <p>크기: {(file.size / 1024 / 1024).toFixed(2)} MB</p>
            <p>타입: {file.type}</p>
          </div>

          {/* 이미지 조작 버튼 */}
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleZoomOut}
              disabled={isUploading}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              disabled={isUploading}
            >
              리셋
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleZoomIn}
              disabled={isUploading}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRotate}
              disabled={isUploading}
            >
              <RotateCw className="h-4 w-4" />
            </Button>
          </div>

          {/* 확인 버튼 */}
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isUploading}
            className="w-full"
          >
            {isUploading ? '업로드 중...' : '식단 기록하기'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
```

#### 체크리스트
- [ ] 이미지 미리보기 컴포넌트 생성 완료
- [ ] 이미지 회전 기능 구현 완료
- [ ] 이미지 확대/축소 기능 구현 완료
- [ ] 이미지 정보 표시 완료
- [ ] 미리보기 기능 테스트 완료

#### 예상 소요 시간: 1시간

---

### 5.3 파일 유효성 검사

#### 목표
- 업로드되는 파일의 유효성을 검사하는 로직 구현

#### 작업 내용
1. 파일 타입 검사
2. 파일 크기 검사
3. 이미지 해상도 검사
4. 에러 메시지 표시

#### 파일 생성
```typescript
// lib/fileValidation.ts
export interface ValidationResult {
  isValid: boolean
  error?: string
}

export interface ImageMetadata {
  width: number
  height: number
  size: number
  type: string
}

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/gif',
  'image/webp'
] as const

export const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
export const MIN_IMAGE_DIMENSION = 100 // 최소 100x100 픽셀
export const MAX_IMAGE_DIMENSION = 4096 // 최대 4096x4096 픽셀

export function validateFileType(file: File): ValidationResult {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as any)) {
    return {
      isValid: false,
      error: '지원하지 않는 파일 형식입니다. JPG, PNG, GIF, WebP 파일만 업로드할 수 있습니다.'
    }
  }
  return { isValid: true }
}

export function validateFileSize(file: File): ValidationResult {
  if (file.size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: `파일 크기가 너무 큽니다. 최대 ${MAX_FILE_SIZE / 1024 / 1024}MB까지 업로드할 수 있습니다.`
    }
  }
  return { isValid: true }
}

export function validateImageDimensions(
  width: number, 
  height: number
): ValidationResult {
  if (width < MIN_IMAGE_DIMENSION || height < MIN_IMAGE_DIMENSION) {
    return {
      isValid: false,
      error: `이미지 해상도가 너무 낮습니다. 최소 ${MIN_IMAGE_DIMENSION}x${MIN_IMAGE_DIMENSION} 픽셀 이상이어야 합니다.`
    }
  }
  
  if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
    return {
      isValid: false,
      error: `이미지 해상도가 너무 높습니다. 최대 ${MAX_IMAGE_DIMENSION}x${MAX_IMAGE_DIMENSION} 픽셀까지 지원합니다.`
    }
  }
  
  return { isValid: true }
}

export async function getImageMetadata(file: File): Promise<ImageMetadata> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        size: file.size,
        type: file.type
      })
    }
    
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('이미지를 로드할 수 없습니다.'))
    }
    
    img.src = url
  })
}

export async function validateImageFile(file: File): Promise<ValidationResult> {
  // 1. 파일 타입 검사
  const typeValidation = validateFileType(file)
  if (!typeValidation.isValid) {
    return typeValidation
  }
  
  // 2. 파일 크기 검사
  const sizeValidation = validateFileSize(file)
  if (!sizeValidation.isValid) {
    return sizeValidation
  }
  
  // 3. 이미지 메타데이터 가져오기
  try {
    const metadata = await getImageMetadata(file)
    
    // 4. 이미지 해상도 검사
    const dimensionValidation = validateImageDimensions(
      metadata.width, 
      metadata.height
    )
    if (!dimensionValidation.isValid) {
      return dimensionValidation
    }
    
    return { isValid: true }
  } catch (error) {
    return {
      isValid: false,
      error: '이미지 파일을 읽을 수 없습니다. 올바른 이미지 파일인지 확인해주세요.'
    }
  }
}
```

#### 체크리스트
- [ ] 파일 타입 검사 로직 구현 완료
- [ ] 파일 크기 검사 로직 구현 완료
- [ ] 이미지 해상도 검사 로직 구현 완료
- [ ] 이미지 메타데이터 추출 기능 구현 완료
- [ ] 종합 유효성 검사 함수 구현 완료
- [ ] 유효성 검사 테스트 완료

#### 예상 소요 시간: 1시간

---

### 5.4 업로드 진행 상태 표시

#### 목표
- 파일 업로드 진행 상황을 시각적으로 표시하는 기능 구현

#### 작업 내용
1. 진행률 표시 컴포넌트 생성
2. 단계별 진행 상태 표시
3. 로딩 애니메이션 구현

#### 파일 생성
```typescript
// components/UploadProgress.tsx
'use client'

import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle, Clock, AlertCircle } from 'lucide-react'

interface UploadStep {
  id: string
  label: string
  status: 'pending' | 'in-progress' | 'completed' | 'error'
  message?: string
}

interface UploadProgressProps {
  steps: UploadStep[]
  currentStep: string
  progress: number
  error?: string
}

export default function UploadProgress({
  steps,
  currentStep,
  progress,
  error
}: UploadProgressProps) {
  const getStepIcon = (step: UploadStep) => {
    switch (step.status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'in-progress':
        return <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-400" />
    }
  }

  const getStepTextColor = (step: UploadStep) => {
    switch (step.status) {
      case 'completed':
        return 'text-green-600'
      case 'in-progress':
        return 'text-blue-600'
      case 'error':
        return 'text-red-600'
      default:
        return 'text-gray-500'
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900">
              식단 분석 중...
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              잠시만 기다려주세요
            </p>
          </div>

          {/* 전체 진행률 */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">진행률</span>
              <span className="text-gray-900">{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>

          {/* 단계별 진행 상태 */}
          <div className="space-y-3">
            {steps.map((step) => (
              <div key={step.id} className="flex items-center space-x-3">
                {getStepIcon(step)}
                <div className="flex-1">
                  <p className={`text-sm font-medium ${getStepTextColor(step)}`}>
                    {step.label}
                  </p>
                  {step.message && (
                    <p className="text-xs text-gray-500 mt-1">
                      {step.message}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* 에러 메시지 */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
```

#### 업로드 상태 관리 훅
```typescript
// hooks/useUploadProgress.ts
import { useState, useCallback } from 'react'

export interface UploadStep {
  id: string
  label: string
  status: 'pending' | 'in-progress' | 'completed' | 'error'
  message?: string
}

export function useUploadProgress() {
  const [steps, setSteps] = useState<UploadStep[]>([
    { id: 'upload', label: '이미지 업로드', status: 'pending' },
    { id: 'analysis', label: 'AI 분석', status: 'pending' },
    { id: 'save', label: '데이터 저장', status: 'pending' }
  ])
  
  const [currentStep, setCurrentStep] = useState<string>('')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string>('')

  const updateStep = useCallback((stepId: string, updates: Partial<UploadStep>) => {
    setSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, ...updates } : step
    ))
  }, [])

  const startStep = useCallback((stepId: string, message?: string) => {
    setCurrentStep(stepId)
    updateStep(stepId, { 
      status: 'in-progress', 
      message 
    })
  }, [updateStep])

  const completeStep = useCallback((stepId: string, message?: string) => {
    updateStep(stepId, { 
      status: 'completed', 
      message 
    })
  }, [updateStep])

  const errorStep = useCallback((stepId: string, message: string) => {
    updateStep(stepId, { 
      status: 'error', 
      message 
    })
    setError(message)
  }, [updateStep])

  const reset = useCallback(() => {
    setSteps([
      { id: 'upload', label: '이미지 업로드', status: 'pending' },
      { id: 'analysis', label: 'AI 분석', status: 'pending' },
      { id: 'save', label: '데이터 저장', status: 'pending' }
    ])
    setCurrentStep('')
    setProgress(0)
    setError('')
  }, [])

  return {
    steps,
    currentStep,
    progress,
    error,
    startStep,
    completeStep,
    errorStep,
    setProgress,
    reset
  }
}
```

#### 체크리스트
- [ ] UploadProgress 컴포넌트 생성 완료
- [ ] 단계별 진행 상태 표시 구현 완료
- [ ] 진행률 바 구현 완료
- [ ] useUploadProgress 훅 구현 완료
- [ ] 업로드 진행 상태 표시 테스트 완료

#### 예상 소요 시간: 1시간

---

### 5.5 에러 처리 및 사용자 피드백

#### 목표
- 업로드 과정에서 발생하는 에러를 처리하고 사용자에게 적절한 피드백 제공

#### 작업 내용
1. 에러 타입 정의
2. 에러 처리 로직 구현
3. 사용자 친화적 에러 메시지 표시

#### 파일 생성
```typescript
// types/upload.ts
export interface UploadError {
  code: string
  message: string
  details?: any
}

export const UPLOAD_ERROR_CODES = {
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
  NETWORK_ERROR: 'NETWORK_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  AI_ANALYSIS_FAILED: 'AI_ANALYSIS_FAILED',
  STORAGE_ERROR: 'STORAGE_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR'
} as const

export const ERROR_MESSAGES = {
  [UPLOAD_ERROR_CODES.FILE_TOO_LARGE]: '파일 크기가 너무 큽니다. 10MB 이하의 파일을 선택해주세요.',
  [UPLOAD_ERROR_CODES.INVALID_FILE_TYPE]: '지원하지 않는 파일 형식입니다. 이미지 파일만 업로드할 수 있습니다.',
  [UPLOAD_ERROR_CODES.NETWORK_ERROR]: '네트워크 연결을 확인해주세요. 잠시 후 다시 시도해주세요.',
  [UPLOAD_ERROR_CODES.SERVER_ERROR]: '서버에 일시적인 문제가 발생했습니다. 잠시 후 다시 시도해주세요.',
  [UPLOAD_ERROR_CODES.AI_ANALYSIS_FAILED]: '이미지 분석에 실패했습니다. 다른 사진으로 시도해주세요.',
  [UPLOAD_ERROR_CODES.STORAGE_ERROR]: '파일 저장에 실패했습니다. 다시 시도해주세요.',
  [UPLOAD_ERROR_CODES.DATABASE_ERROR]: '데이터 저장에 실패했습니다. 다시 시도해주세요.'
} as const
```

```typescript
// components/ErrorDisplay.tsx
'use client'

import { AlertCircle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { UploadError, ERROR_MESSAGES } from '@/types/upload'

interface ErrorDisplayProps {
  error: UploadError
  onRetry?: () => void
  onDismiss?: () => void
}

export default function ErrorDisplay({
  error,
  onRetry,
  onDismiss
}: ErrorDisplayProps) {
  const getErrorMessage = (error: UploadError): string => {
    return ERROR_MESSAGES[error.code as keyof typeof ERROR_MESSAGES] || error.message
  }

  const getErrorTitle = (error: UploadError): string => {
    switch (error.code) {
      case 'FILE_TOO_LARGE':
      case 'INVALID_FILE_TYPE':
        return '파일 업로드 오류'
      case 'NETWORK_ERROR':
        return '네트워크 오류'
      case 'SERVER_ERROR':
        return '서버 오류'
      case 'AI_ANALYSIS_FAILED':
        return '이미지 분석 오류'
      case 'STORAGE_ERROR':
        return '파일 저장 오류'
      case 'DATABASE_ERROR':
        return '데이터 저장 오류'
      default:
        return '오류 발생'
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto border-red-200">
      <CardContent className="p-6">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="p-3 bg-red-100 rounded-full">
              <AlertCircle className="h-8 w-8 text-red-600" />
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-red-900">
              {getErrorTitle(error)}
            </h3>
            <p className="text-sm text-red-700 mt-2">
              {getErrorMessage(error)}
            </p>
          </div>

          <div className="flex space-x-3">
            {onRetry && (
              <Button
                onClick={onRetry}
                variant="outline"
                className="flex-1"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                다시 시도
              </Button>
            )}
            {onDismiss && (
              <Button
                onClick={onDismiss}
                variant="outline"
                className="flex-1"
              >
                확인
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
```

#### 에러 처리 유틸리티
```typescript
// lib/errorHandler.ts
import { UploadError, UPLOAD_ERROR_CODES } from '@/types/upload'

export function createUploadError(
  code: string,
  message?: string,
  details?: any
): UploadError {
  return {
    code,
    message: message || '알 수 없는 오류가 발생했습니다.',
    details
  }
}

export function handleUploadError(error: any): UploadError {
  // 네트워크 에러
  if (error.name === 'NetworkError' || !navigator.onLine) {
    return createUploadError(UPLOAD_ERROR_CODES.NETWORK_ERROR)
  }

  // HTTP 에러
  if (error.status) {
    switch (error.status) {
      case 413:
        return createUploadError(UPLOAD_ERROR_CODES.FILE_TOO_LARGE)
      case 415:
        return createUploadError(UPLOAD_ERROR_CODES.INVALID_FILE_TYPE)
      case 500:
      case 502:
      case 503:
        return createUploadError(UPLOAD_ERROR_CODES.SERVER_ERROR)
      default:
        return createUploadError(UPLOAD_ERROR_CODES.SERVER_ERROR)
    }
  }

  // n8n 응답 에러
  if (error.response?.data?.error) {
    const { code, message } = error.response.data.error
    return createUploadError(code, message)
  }

  // 기본 에러
  return createUploadError(
    UPLOAD_ERROR_CODES.SERVER_ERROR,
    error.message || '알 수 없는 오류가 발생했습니다.'
  )
}
```

#### 체크리스트
- [ ] 에러 타입 정의 완료
- [ ] ErrorDisplay 컴포넌트 생성 완료
- [ ] 에러 처리 유틸리티 구현 완료
- [ ] 사용자 친화적 에러 메시지 구현 완료
- [ ] 에러 처리 테스트 완료

#### 예상 소요 시간: 1시간

---

## 🧪 테스트 방법

### 파일 업로드 테스트
1. **정상 파일 업로드**
   - 지원되는 이미지 형식 (JPG, PNG, GIF, WebP)
   - 적절한 크기 (10MB 이하)
   - 적절한 해상도 (100x100 ~ 4096x4096)

2. **에러 케이스 테스트**
   - 지원되지 않는 파일 형식
   - 너무 큰 파일 (10MB 초과)
   - 너무 작은 해상도
   - 네트워크 연결 끊김

3. **UI/UX 테스트**
   - 드래그 앤 드롭 기능
   - 모바일에서의 파일 선택
   - 진행 상태 표시
   - 에러 메시지 표시

## ✅ 완료 기준

- [ ] 파일 선택 컴포넌트 구현 완료
- [ ] 이미지 미리보기 기능 구현 완료
- [ ] 파일 유효성 검사 구현 완료
- [ ] 업로드 진행 상태 표시 구현 완료
- [ ] 에러 처리 및 사용자 피드백 구현 완료
- [ ] 모든 업로드 기능 테스트 성공
- [ ] 모바일 호환성 검증 완료
- [ ] 접근성 검증 완료

## 🚨 주의사항

- 파일 크기 제한: 10MB
- 지원 형식: JPG, PNG, GIF, WebP
- 해상도 제한: 100x100 ~ 4096x4096 픽셀
- 메모리 누수 방지를 위한 URL.revokeObjectURL() 사용
- 모바일 환경에서의 터치 인터페이스 고려

## 🔗 관련 문서

- [File API 문서](https://developer.mozilla.org/en-US/docs/Web/API/File)
- [Drag and Drop API](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API)
- [Next.js 파일 업로드 가이드](https://nextjs.org/docs/app/building-your-application/routing/loading-ui-and-streaming)

---

**마지막 업데이트**: 2024년 12월 19일
