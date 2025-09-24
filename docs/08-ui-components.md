# 08. UI 컴포넌트 개발

## 📋 개요

AI 식단 관리 서비스에 필요한 재사용 가능한 UI 컴포넌트들을 개발합니다. shadcn/ui를 기반으로 한 컴포넌트 시스템을 구축하고, 서비스에 특화된 컴포넌트들을 추가로 개발합니다.

## 🎯 목표

- shadcn/ui 컴포넌트 설치 및 설정
- 기본 UI 컴포넌트 구현
- 서비스 특화 컴포넌트 개발
- 반응형 디자인 적용
- 접근성 고려

---

## 📝 상세 Task

### 8.1 shadcn/ui 컴포넌트 설치 및 설정

#### 목표
- shadcn/ui 컴포넌트 라이브러리 설치 및 기본 설정

#### 작업 내용
1. shadcn/ui CLI 설치
2. 필요한 컴포넌트 설치
3. 기본 설정 구성

#### 설치 명령어
```bash
# shadcn/ui 초기화
pnpm dlx shadcn-ui@latest init

# 필요한 컴포넌트 설치
pnpm dlx shadcn-ui@latest add button
pnpm dlx shadcn-ui@latest add card
pnpm dlx shadcn-ui@latest add input
pnpm dlx shadcn-ui@latest add label
pnpm dlx shadcn-ui@latest add toast
pnpm dlx shadcn-ui@latest add dialog
pnpm dlx shadcn-ui@latest add dropdown-menu
pnpm dlx shadcn-ui@latest add avatar
pnpm dlx shadcn-ui@latest add badge
pnpm dlx shadcn-ui@latest add progress
pnpm dlx shadcn-ui@latest add skeleton
```

#### 설정 파일
```typescript
// components.json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.ts",
    "css": "app/globals.css",
    "baseColor": "slate",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils"
  }
}
```

#### 유틸리티 함수
```typescript
// lib/utils.ts
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

#### 체크리스트
- [ ] shadcn/ui 초기화 완료
- [ ] 필요한 컴포넌트 설치 완료
- [ ] components.json 설정 완료
- [ ] utils.ts 파일 생성 완료

#### 예상 소요 시간: 30분

---

### 8.2 기본 UI 컴포넌트 구현

#### 목표
- 서비스에서 자주 사용되는 기본 UI 컴포넌트 구현

#### 작업 내용
1. 로딩 스피너 컴포넌트
2. 에러 메시지 컴포넌트
3. 빈 상태 컴포넌트
4. 모달 컴포넌트

#### 파일 생성
```typescript
// components/ui/loading-spinner.tsx
import { cn } from "@/lib/utils"

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg"
  className?: string
}

export function LoadingSpinner({ size = "md", className }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8"
  }

  return (
    <div
      className={cn(
        "animate-spin rounded-full border-2 border-gray-300 border-t-blue-600",
        sizeClasses[size],
        className
      )}
    />
  )
}
```

```typescript
// components/ui/error-message.tsx
import { AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface ErrorMessageProps {
  message: string
  className?: string
  showIcon?: boolean
}

export function ErrorMessage({ 
  message, 
  className,
  showIcon = true 
}: ErrorMessageProps) {
  return (
    <div className={cn(
      "flex items-center space-x-2 text-red-600",
      className
    )}>
      {showIcon && <AlertCircle className="h-4 w-4" />}
      <span className="text-sm">{message}</span>
    </div>
  )
}
```

```typescript
// components/ui/empty-state.tsx
import { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className
}: EmptyStateProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center py-12 text-center",
      className
    )}>
      {icon && (
        <div className="mb-4 text-4xl">
          {icon}
        </div>
      )}
      
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        {title}
      </h3>
      
      {description && (
        <p className="text-sm text-gray-500 mb-4 max-w-sm">
          {description}
        </p>
      )}
      
      {action && action}
    </div>
  )
}
```

```typescript
// components/ui/confirmation-modal.tsx
import { ReactNode } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface ConfirmationModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  confirmText?: string
  cancelText?: string
  onConfirm: () => void
  onCancel?: () => void
  variant?: "default" | "destructive"
}

export function ConfirmationModal({
  open,
  onOpenChange,
  title,
  description,
  confirmText = "확인",
  cancelText = "취소",
  onConfirm,
  onCancel,
  variant = "default"
}: ConfirmationModalProps) {
  const handleConfirm = () => {
    onConfirm()
    onOpenChange(false)
  }

  const handleCancel = () => {
    onCancel?.()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && (
            <DialogDescription>
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        
        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleCancel}
          >
            {cancelText}
          </Button>
          <Button
            variant={variant}
            onClick={handleConfirm}
          >
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```

#### 체크리스트
- [ ] LoadingSpinner 컴포넌트 구현 완료
- [ ] ErrorMessage 컴포넌트 구현 완료
- [ ] EmptyState 컴포넌트 구현 완료
- [ ] ConfirmationModal 컴포넌트 구현 완료

#### 예상 소요 시간: 1시간

---

### 8.3 서비스 특화 컴포넌트 개발

#### 목표
- AI 식단 관리 서비스에 특화된 컴포넌트 개발

#### 작업 내용
1. 식단 기록 카드 컴포넌트
2. 영양성분 표시 컴포넌트
3. 진행률 표시 컴포넌트
4. 이미지 업로드 컴포넌트

#### 파일 생성
```typescript
// components/nutrition-badge.tsx
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface NutritionBadgeProps {
  label: string
  value: number
  unit: string
  color?: "default" | "secondary" | "destructive" | "outline"
  className?: string
}

export function NutritionBadge({
  label,
  value,
  unit,
  color = "outline",
  className
}: NutritionBadgeProps) {
  return (
    <Badge
      variant={color}
      className={cn(
        "flex items-center space-x-1",
        className
      )}
    >
      <span className="text-xs font-medium">{label}</span>
      <span className="text-xs">
        {value.toFixed(1)}{unit}
      </span>
    </Badge>
  )
}
```

```typescript
// components/nutrition-progress.tsx
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

interface NutritionProgressProps {
  label: string
  current: number
  target: number
  unit: string
  color?: "default" | "success" | "warning" | "danger"
  className?: string
}

export function NutritionProgress({
  label,
  current,
  target,
  unit,
  color = "default",
  className
}: NutritionProgressProps) {
  const percentage = Math.min((current / target) * 100, 100)
  
  const colorClasses = {
    default: "bg-blue-600",
    success: "bg-green-600",
    warning: "bg-yellow-600",
    danger: "bg-red-600"
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700">{label}</span>
        <span className="text-gray-600">
          {current.toFixed(1)} / {target}{unit}
        </span>
      </div>
      
      <Progress 
        value={percentage} 
        className="h-2"
      />
      
      <div className="text-xs text-gray-500 text-right">
        {percentage.toFixed(1)}% 완료
      </div>
    </div>
  )
}
```

```typescript
// components/meal-type-badge.tsx
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type MealType = "breakfast" | "lunch" | "dinner" | "snack"

interface MealTypeBadgeProps {
  mealType: MealType
  className?: string
}

const MEAL_CONFIG = {
  breakfast: {
    label: "아침",
    icon: "🌅",
    className: "bg-orange-100 text-orange-800 border-orange-200"
  },
  lunch: {
    label: "점심",
    icon: "☀️",
    className: "bg-yellow-100 text-yellow-800 border-yellow-200"
  },
  dinner: {
    label: "저녁",
    icon: "🌙",
    className: "bg-blue-100 text-blue-800 border-blue-200"
  },
  snack: {
    label: "간식",
    icon: "🍪",
    className: "bg-purple-100 text-purple-800 border-purple-200"
  }
} as const

export function MealTypeBadge({ mealType, className }: MealTypeBadgeProps) {
  const config = MEAL_CONFIG[mealType]
  
  return (
    <Badge
      variant="outline"
      className={cn(
        "flex items-center space-x-1",
        config.className,
        className
      )}
    >
      <span>{config.icon}</span>
      <span className="text-xs font-medium">{config.label}</span>
    </Badge>
  )
}
```

```typescript
// components/food-item-card.tsx
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { NutritionBadge } from "./nutrition-badge"
import { cn } from "@/lib/utils"

interface FoodItem {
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

interface FoodItemCardProps {
  item: FoodItem
  className?: string
}

export function FoodItemCard({ item, className }: FoodItemCardProps) {
  const confidencePercentage = Math.round(item.confidence * 100)
  
  return (
    <Card className={cn("hover:shadow-md transition-shadow", className)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h4 className="font-medium text-gray-900 mb-1">
              {item.foodName}
            </h4>
            <p className="text-sm text-gray-600 mb-2">
              {item.quantity}
            </p>
          </div>
          
          <Badge
            variant={confidencePercentage >= 90 ? "default" : "secondary"}
            className="text-xs"
          >
            {confidencePercentage}%
          </Badge>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">칼로리</span>
            <span className="text-lg font-bold text-orange-600">
              {item.calories} kcal
            </span>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <NutritionBadge
              label="탄수화물"
              value={item.nutrients.carbohydrates.value}
              unit={item.nutrients.carbohydrates.unit}
            />
            <NutritionBadge
              label="단백질"
              value={item.nutrients.protein.value}
              unit={item.nutrients.protein.unit}
            />
            <NutritionBadge
              label="지방"
              value={item.nutrients.fat.value}
              unit={item.nutrients.fat.unit}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
```

#### 체크리스트
- [ ] NutritionBadge 컴포넌트 구현 완료
- [ ] NutritionProgress 컴포넌트 구현 완료
- [ ] MealTypeBadge 컴포넌트 구현 완료
- [ ] FoodItemCard 컴포넌트 구현 완료

#### 예상 소요 시간: 1시간 30분

---

### 8.4 반응형 디자인 적용

#### 목표
- 모든 컴포넌트에 반응형 디자인 적용

#### 작업 내용
1. 모바일 우선 디자인 적용
2. 태블릿/데스크톱 대응
3. 터치 인터페이스 최적화

#### 반응형 유틸리티
```typescript
// lib/responsive.ts
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px'
} as const

export const responsive = {
  // 그리드 컬럼
  grid: {
    mobile: 'grid-cols-1',
    tablet: 'md:grid-cols-2',
    desktop: 'lg:grid-cols-3 xl:grid-cols-4'
  },
  
  // 패딩
  padding: {
    mobile: 'p-4',
    tablet: 'md:p-6',
    desktop: 'lg:p-8'
  },
  
  // 텍스트 크기
  text: {
    mobile: 'text-sm',
    tablet: 'md:text-base',
    desktop: 'lg:text-lg'
  },
  
  // 간격
  spacing: {
    mobile: 'space-y-4',
    tablet: 'md:space-y-6',
    desktop: 'lg:space-y-8'
  }
} as const
```

#### 반응형 컴포넌트 예시
```typescript
// components/responsive-grid.tsx
import { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface ResponsiveGridProps {
  children: ReactNode
  className?: string
  cols?: {
    mobile?: number
    tablet?: number
    desktop?: number
  }
}

export function ResponsiveGrid({ 
  children, 
  className,
  cols = { mobile: 1, tablet: 2, desktop: 3 }
}: ResponsiveGridProps) {
  const gridClasses = [
    `grid-cols-${cols.mobile}`,
    `md:grid-cols-${cols.tablet}`,
    `lg:grid-cols-${cols.desktop}`
  ].join(' ')

  return (
    <div className={cn(
      "grid gap-4",
      gridClasses,
      className
    )}>
      {children}
    </div>
  )
}
```

```typescript
// components/responsive-container.tsx
import { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface ResponsiveContainerProps {
  children: ReactNode
  className?: string
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full"
}

export function ResponsiveContainer({ 
  children, 
  className,
  maxWidth = "xl"
}: ResponsiveContainerProps) {
  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    full: "max-w-full"
  }

  return (
    <div className={cn(
      "mx-auto px-4 sm:px-6 lg:px-8",
      maxWidthClasses[maxWidth],
      className
    )}>
      {children}
    </div>
  )
}
```

#### 체크리스트
- [ ] 반응형 유틸리티 함수 구현 완료
- [ ] ResponsiveGrid 컴포넌트 구현 완료
- [ ] ResponsiveContainer 컴포넌트 구현 완료
- [ ] 모든 컴포넌트에 반응형 클래스 적용 완료

#### 예상 소요 시간: 1시간

---

### 8.5 접근성 고려

#### 목표
- 모든 컴포넌트에 접근성 기능 적용

#### 작업 내용
1. ARIA 속성 추가
2. 키보드 네비게이션 지원
3. 스크린 리더 지원
4. 색상 대비 확인

#### 접근성 유틸리티
```typescript
// lib/accessibility.ts
export const ariaLabels = {
  // 버튼
  close: "닫기",
  open: "열기",
  submit: "제출",
  cancel: "취소",
  delete: "삭제",
  edit: "편집",
  save: "저장",
  
  // 네비게이션
  previous: "이전",
  next: "다음",
  menu: "메뉴",
  home: "홈",
  
  // 폼
  required: "필수 항목",
  optional: "선택 항목",
  
  // 상태
  loading: "로딩 중",
  error: "오류",
  success: "성공",
  warning: "경고"
} as const

export const keyboardShortcuts = {
  close: "Escape",
  submit: "Enter",
  cancel: "Escape",
  next: "ArrowRight",
  previous: "ArrowLeft",
  menu: "Space"
} as const
```

#### 접근성 컴포넌트 예시
```typescript
// components/accessible-button.tsx
import { forwardRef } from "react"
import { Button, ButtonProps } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface AccessibleButtonProps extends ButtonProps {
  ariaLabel?: string
  ariaDescribedBy?: string
  keyboardShortcut?: string
}

export const AccessibleButton = forwardRef<
  HTMLButtonElement,
  AccessibleButtonProps
>(({ 
  className, 
  ariaLabel, 
  ariaDescribedBy,
  keyboardShortcut,
  children,
  ...props 
}, ref) => {
  return (
    <Button
      ref={ref}
      className={cn(className)}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      {...props}
    >
      {children}
      {keyboardShortcut && (
        <span className="sr-only">
          ({keyboardShortcut})
        </span>
      )}
    </Button>
  )
})

AccessibleButton.displayName = "AccessibleButton"
```

```typescript
// components/accessible-modal.tsx
import { ReactNode, useEffect, useRef } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface AccessibleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
  ariaLabel?: string
}

export function AccessibleModal({
  open,
  onOpenChange,
  title,
  description,
  children,
  ariaLabel
}: AccessibleModalProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (open && titleRef.current) {
      titleRef.current.focus()
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-label={ariaLabel}
        role="dialog"
        aria-modal="true"
      >
        <DialogHeader>
          <DialogTitle ref={titleRef} tabIndex={-1}>
            {title}
          </DialogTitle>
          {description && (
            <DialogDescription>
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        
        {children}
      </DialogContent>
    </Dialog>
  )
}
```

#### 체크리스트
- [ ] 접근성 유틸리티 함수 구현 완료
- [ ] AccessibleButton 컴포넌트 구현 완료
- [ ] AccessibleModal 컴포넌트 구현 완료
- [ ] 모든 컴포넌트에 ARIA 속성 추가 완료
- [ ] 키보드 네비게이션 지원 완료

#### 예상 소요 시간: 1시간

---

## 🧪 테스트 방법

### 컴포넌트 테스트
1. **기본 기능 테스트**
   - 각 컴포넌트의 기본 동작 확인
   - props 전달 및 상태 변경 확인
   - 이벤트 핸들링 확인

2. **반응형 테스트**
   - 다양한 화면 크기에서 레이아웃 확인
   - 모바일/태블릿/데스크톱 대응 확인
   - 터치 인터페이스 동작 확인

3. **접근성 테스트**
   - 스크린 리더로 읽기 확인
   - 키보드만으로 네비게이션 확인
   - 색상 대비 확인

4. **성능 테스트**
   - 컴포넌트 렌더링 성능 확인
   - 메모리 누수 확인
   - 번들 크기 확인

## ✅ 완료 기준

- [ ] shadcn/ui 컴포넌트 설치 및 설정 완료
- [ ] 기본 UI 컴포넌트 구현 완료
- [ ] 서비스 특화 컴포넌트 개발 완료
- [ ] 반응형 디자인 적용 완료
- [ ] 접근성 고려 완료
- [ ] 모든 컴포넌트 테스트 성공
- [ ] 문서화 완료

## 🚨 주의사항

- 컴포넌트는 재사용 가능하도록 설계
- TypeScript 타입 정의 완벽하게 작성
- 접근성 가이드라인 준수
- 성능 최적화 고려
- 일관된 디자인 시스템 유지

## 🔗 관련 문서

- [shadcn/ui 공식 문서](https://ui.shadcn.com/)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
- [React 접근성 가이드](https://react.dev/learn/accessibility)
- [WCAG 2.1 가이드라인](https://www.w3.org/WAI/WCAG21/quickref/)

---

**마지막 업데이트**: 2024년 12월 19일
