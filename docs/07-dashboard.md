# 07. 식단 대시보드

## 📋 개요

사용자가 기록한 식단을 조회하고 관리할 수 있는 대시보드를 구현합니다. 날짜별, 끼니별로 분류된 식단 기록과 칼로리/영양성분 요약 정보를 제공합니다.

## 🎯 목표

- 대시보드 레이아웃 설계
- 날짜별 식단 조회 기능
- 끼니별 분류 표시
- 칼로리 및 영양성분 요약
- 식단 기록 카드 컴포넌트
- 무한 스크롤 또는 페이지네이션

---

## 📝 상세 Task

### 7.1 대시보드 레이아웃 설계

#### 목표
- 사용자 친화적인 대시보드 레이아웃 설계 및 구현

#### 작업 내용
1. 대시보드 메인 레이아웃 구성
2. 반응형 디자인 적용
3. 네비게이션 및 헤더 구성

#### 파일 생성
```typescript
// app/dashboard/page.tsx
import ProtectedRoute from '@/components/ProtectedRoute'
import DashboardLayout from '@/components/DashboardLayout'
import FoodLogList from '@/components/FoodLogList'
import DailySummary from '@/components/DailySummary'
import DateSelector from '@/components/DateSelector'

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* 헤더 섹션 */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">나의 식단</h1>
              <p className="text-sm text-gray-600 mt-1">
                AI가 분석한 식단 기록을 확인하세요
              </p>
            </div>
            <div className="mt-4 sm:mt-0">
              <DateSelector />
            </div>
          </div>

          {/* 일일 요약 */}
          <DailySummary />

          {/* 식단 기록 목록 */}
          <FoodLogList />
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
```

```typescript
// components/DashboardLayout.tsx
'use client'

import { ReactNode } from 'react'
import Navigation from './Navigation'
import { useAuth } from '@/contexts/AuthContext'

interface DashboardLayoutProps {
  children: ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}
```

```typescript
// components/Navigation.tsx
'use client'

import { useAuth } from '@/contexts/AuthContext'
import LogoutButton from './LogoutButton'
import { Calendar, User } from 'lucide-react'

export default function Navigation() {
  const { user } = useAuth()

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-xl font-semibold text-gray-900">
              AI 식단 관리
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            {user && (
              <>
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-700">
                    {user.email}
                  </span>
                </div>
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
- [ ] 대시보드 메인 레이아웃 구성 완료
- [ ] DashboardLayout 컴포넌트 생성 완료
- [ ] Navigation 컴포넌트 개선 완료
- [ ] 반응형 디자인 적용 완료

#### 예상 소요 시간: 1시간

---

### 7.2 날짜별 식단 조회 기능

#### 목표
- 특정 날짜의 식단 기록을 조회하는 기능 구현

#### 작업 내용
1. 날짜 선택 컴포넌트 구현
2. 식단 데이터 조회 API 구현
3. 날짜별 필터링 로직 구현

#### 파일 생성
```typescript
// components/DateSelector.tsx
'use client'

import { useState } from 'react'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { format, addDays, subDays, isToday, isSameDay } from 'date-fns'
import { ko } from 'date-fns/locale'

interface DateSelectorProps {
  selectedDate?: Date
  onDateChange?: (date: Date) => void
}

export default function DateSelector({ 
  selectedDate = new Date(),
  onDateChange 
}: DateSelectorProps) {
  const [currentDate, setCurrentDate] = useState(selectedDate)

  const handleDateChange = (date: Date) => {
    setCurrentDate(date)
    onDateChange?.(date)
  }

  const goToPreviousDay = () => {
    const newDate = subDays(currentDate, 1)
    handleDateChange(newDate)
  }

  const goToNextDay = () => {
    const newDate = addDays(currentDate, 1)
    handleDateChange(newDate)
  }

  const goToToday = () => {
    handleDateChange(new Date())
  }

  return (
    <div className="flex items-center space-x-4">
      <Button
        variant="outline"
        size="sm"
        onClick={goToPreviousDay}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <div className="flex items-center space-x-2">
        <Calendar className="h-4 w-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-900">
          {format(currentDate, 'yyyy년 M월 d일 (E)', { locale: ko })}
        </span>
        {isToday(currentDate) && (
          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
            오늘
          </span>
        )}
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={goToNextDay}
        disabled={isSameDay(currentDate, new Date())}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      {!isToday(currentDate) && (
        <Button
          variant="outline"
          size="sm"
          onClick={goToToday}
        >
          오늘
        </Button>
      )}
    </div>
  )
}
```

```typescript
// lib/foodLogApi.ts
import { supabase } from './supabase'
import { Database } from '@/types/database'

type FoodLog = Database['public']['Tables']['food_logs']['Row']

export interface FoodLogWithMeal {
  id: string
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  imageUrl: string | null
  aiAnalysis: any
  totalCalories: number
  totalCarbohydrates: number
  totalProtein: number
  totalFat: number
  totalSodium: number
  created_at: string
  mealTypeLabel: string
}

export interface DailyFoodLogs {
  date: string
  logs: FoodLogWithMeal[]
  totalCalories: number
  totalCarbohydrates: number
  totalProtein: number
  totalFat: number
  totalSodium: number
}

const MEAL_TYPE_LABELS = {
  breakfast: '아침',
  lunch: '점심',
  dinner: '저녁',
  snack: '간식'
} as const

export async function getFoodLogsByDate(date: Date): Promise<DailyFoodLogs> {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('로그인이 필요합니다.')
  }

  // 날짜 범위 설정 (00:00:00 ~ 23:59:59)
  const startOfDay = new Date(date)
  startOfDay.setHours(0, 0, 0, 0)
  
  const endOfDay = new Date(date)
  endOfDay.setHours(23, 59, 59, 999)

  const { data, error } = await supabase
    .from('food_logs')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', startOfDay.toISOString())
    .lte('created_at', endOfDay.toISOString())
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(`식단 기록 조회 실패: ${error.message}`)
  }

  // 데이터 변환 및 요약 계산
  const logs: FoodLogWithMeal[] = (data || []).map(log => ({
    ...log,
    mealTypeLabel: MEAL_TYPE_LABELS[log.meal_type]
  }))

  const summary = logs.reduce(
    (acc, log) => ({
      totalCalories: acc.totalCalories + log.total_calories,
      totalCarbohydrates: acc.totalCarbohydrates + log.total_carbohydrates,
      totalProtein: acc.totalProtein + log.total_protein,
      totalFat: acc.totalFat + log.total_fat,
      totalSodium: acc.totalSodium + log.total_sodium
    }),
    {
      totalCalories: 0,
      totalCarbohydrates: 0,
      totalProtein: 0,
      totalFat: 0,
      totalSodium: 0
    }
  )

  return {
    date: date.toISOString().split('T')[0],
    logs,
    ...summary
  }
}

export async function getFoodLogsByDateRange(
  startDate: Date,
  endDate: Date
): Promise<DailyFoodLogs[]> {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    throw new Error('로그인이 필요합니다.')
  }

  const { data, error } = await supabase
    .from('food_logs')
    .select('*')
    .eq('user_id', user.id)
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString())
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`식단 기록 조회 실패: ${error.message}`)
  }

  // 날짜별로 그룹화
  const groupedByDate = (data || []).reduce((acc, log) => {
    const date = new Date(log.created_at).toISOString().split('T')[0]
    
    if (!acc[date]) {
      acc[date] = []
    }
    acc[date].push({
      ...log,
      mealTypeLabel: MEAL_TYPE_LABELS[log.meal_type]
    })
    
    return acc
  }, {} as Record<string, FoodLogWithMeal[]>)

  // 각 날짜별 요약 계산
  return Object.entries(groupedByDate).map(([date, logs]) => {
    const summary = logs.reduce(
      (acc, log) => ({
        totalCalories: acc.totalCalories + log.total_calories,
        totalCarbohydrates: acc.totalCarbohydrates + log.total_carbohydrates,
        totalProtein: acc.totalProtein + log.total_protein,
        totalFat: acc.totalFat + log.total_fat,
        totalSodium: acc.totalSodium + log.total_sodium
      }),
      {
        totalCalories: 0,
        totalCarbohydrates: 0,
        totalProtein: 0,
        totalFat: 0,
        totalSodium: 0
      }
    )

    return {
      date,
      logs,
      ...summary
    }
  })
}
```

#### 체크리스트
- [ ] DateSelector 컴포넌트 구현 완료
- [ ] getFoodLogsByDate 함수 구현 완료
- [ ] getFoodLogsByDateRange 함수 구현 완료
- [ ] 날짜별 필터링 로직 구현 완료
- [ ] 데이터 변환 로직 구현 완료

#### 예상 소요 시간: 1시간 30분

---

### 7.3 끼니별 분류 표시

#### 목표
- 식단 기록을 끼니별로 분류하여 표시하는 기능 구현

#### 작업 내용
1. 끼니별 그룹화 컴포넌트 구현
2. 끼니별 요약 정보 표시
3. 끼니별 식단 카드 구현

#### 파일 생성
```typescript
// components/MealSection.tsx
'use client'

import { FoodLogWithMeal } from '@/lib/foodLogApi'
import FoodLogCard from './FoodLogCard'
import { Clock, TrendingUp } from 'lucide-react'

interface MealSectionProps {
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  logs: FoodLogWithMeal[]
  totalCalories: number
}

const MEAL_CONFIG = {
  breakfast: {
    label: '아침',
    icon: '🌅',
    color: 'bg-orange-50 border-orange-200',
    textColor: 'text-orange-800',
    iconColor: 'text-orange-600'
  },
  lunch: {
    label: '점심',
    icon: '☀️',
    color: 'bg-yellow-50 border-yellow-200',
    textColor: 'text-yellow-800',
    iconColor: 'text-yellow-600'
  },
  dinner: {
    label: '저녁',
    icon: '🌙',
    color: 'bg-blue-50 border-blue-200',
    textColor: 'text-blue-800',
    iconColor: 'text-blue-600'
  },
  snack: {
    label: '간식',
    icon: '🍪',
    color: 'bg-purple-50 border-purple-200',
    textColor: 'text-purple-800',
    iconColor: 'text-purple-600'
  }
} as const

export default function MealSection({ mealType, logs, totalCalories }: MealSectionProps) {
  const config = MEAL_CONFIG[mealType]

  if (logs.length === 0) {
    return (
      <div className={`rounded-lg border-2 border-dashed ${config.color} p-6`}>
        <div className="text-center">
          <div className="text-2xl mb-2">{config.icon}</div>
          <h3 className={`text-lg font-medium ${config.textColor} mb-1`}>
            {config.label}
          </h3>
          <p className="text-sm text-gray-500">
            아직 기록된 식단이 없습니다
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={`rounded-lg border ${config.color} p-4`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className="text-xl">{config.icon}</span>
          <h3 className={`text-lg font-semibold ${config.textColor}`}>
            {config.label}
          </h3>
          <span className="text-sm text-gray-500">
            ({logs.length}개 기록)
          </span>
        </div>
        
        <div className="flex items-center space-x-1">
          <TrendingUp className={`h-4 w-4 ${config.iconColor}`} />
          <span className={`text-sm font-medium ${config.textColor}`}>
            {totalCalories} kcal
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {logs.map((log) => (
          <FoodLogCard key={log.id} log={log} />
        ))}
      </div>
    </div>
  )
}
```

```typescript
// components/FoodLogList.tsx
'use client'

import { useState, useEffect } from 'react'
import { getFoodLogsByDate, DailyFoodLogs } from '@/lib/foodLogApi'
import MealSection from './MealSection'
import { Loader2 } from 'lucide-react'

interface FoodLogListProps {
  selectedDate?: Date
}

export default function FoodLogList({ selectedDate = new Date() }: FoodLogListProps) {
  const [data, setData] = useState<DailyFoodLogs | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    loadFoodLogs()
  }, [selectedDate])

  const loadFoodLogs = async () => {
    try {
      setLoading(true)
      setError('')
      
      const result = await getFoodLogsByDate(selectedDate)
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : '식단 기록을 불러올 수 없습니다.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">식단 기록을 불러오는 중...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <p className="text-red-600">{error}</p>
        <button 
          onClick={loadFoodLogs}
          className="mt-2 text-sm text-red-600 hover:underline"
        >
          다시 시도
        </button>
      </div>
    )
  }

  if (!data || data.logs.length === 0) {
    return (
      <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
        <div className="text-4xl mb-4">🍽️</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          아직 기록된 식단이 없습니다
        </h3>
        <p className="text-gray-500">
          음식 사진을 업로드하여 식단을 기록해보세요
        </p>
      </div>
    )
  }

  // 끼니별로 그룹화
  const groupedByMeal = data.logs.reduce((acc, log) => {
    if (!acc[log.mealType]) {
      acc[log.mealType] = []
    }
    acc[log.mealType].push(log)
    return acc
  }, {} as Record<string, typeof data.logs>)

  // 끼니별 칼로리 합계 계산
  const mealCalories = Object.entries(groupedByMeal).reduce((acc, [mealType, logs]) => {
    acc[mealType] = logs.reduce((sum, log) => sum + log.total_calories, 0)
    return acc
  }, {} as Record<string, number>)

  const mealOrder: Array<'breakfast' | 'lunch' | 'dinner' | 'snack'> = 
    ['breakfast', 'lunch', 'dinner', 'snack']

  return (
    <div className="space-y-6">
      {mealOrder.map((mealType) => (
        <MealSection
          key={mealType}
          mealType={mealType}
          logs={groupedByMeal[mealType] || []}
          totalCalories={mealCalories[mealType] || 0}
        />
      ))}
    </div>
  )
}
```

#### 체크리스트
- [ ] MealSection 컴포넌트 구현 완료
- [ ] FoodLogList 컴포넌트 구현 완료
- [ ] 끼니별 그룹화 로직 구현 완료
- [ ] 끼니별 요약 정보 표시 완료
- [ ] 빈 상태 처리 구현 완료

#### 예상 소요 시간: 1시간 30분

---

### 7.4 칼로리 및 영양성분 요약

#### 목표
- 일일 총 칼로리 및 영양성분 요약 정보를 표시하는 컴포넌트 구현

#### 작업 내용
1. 일일 요약 컴포넌트 구현
2. 영양성분 차트 구현
3. 목표 대비 진행률 표시

#### 파일 생성
```typescript
// components/DailySummary.tsx
'use client'

import { useState, useEffect } from 'react'
import { getFoodLogsByDate, DailyFoodLogs } from '@/lib/foodLogApi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Target, Zap, Activity, Droplets } from 'lucide-react'

interface DailySummaryProps {
  selectedDate?: Date
}

const DAILY_GOALS = {
  calories: 2000,
  carbohydrates: 250, // g
  protein: 150, // g
  fat: 65, // g
  sodium: 2300 // mg
}

export default function DailySummary({ selectedDate = new Date() }: DailySummaryProps) {
  const [data, setData] = useState<DailyFoodLogs | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSummary()
  }, [selectedDate])

  const loadSummary = async () => {
    try {
      setLoading(true)
      const result = await getFoodLogsByDate(selectedDate)
      setData(result)
    } catch (err) {
      console.error('Summary load error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-8 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!data) {
    return null
  }

  const progress = {
    calories: Math.min((data.totalCalories / DAILY_GOALS.calories) * 100, 100),
    carbohydrates: Math.min((data.totalCarbohydrates / DAILY_GOALS.carbohydrates) * 100, 100),
    protein: Math.min((data.totalProtein / DAILY_GOALS.protein) * 100, 100),
    fat: Math.min((data.totalFat / DAILY_GOALS.fat) * 100, 100)
  }

  const getProgressColor = (value: number) => {
    if (value >= 100) return 'bg-red-500'
    if (value >= 80) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 칼로리 */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">칼로리</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.totalCalories.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">
                / {DAILY_GOALS.calories.toLocaleString()} kcal
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Zap className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${getProgressColor(progress.calories)}`}
                style={{ width: `${progress.calories}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {progress.calories.toFixed(1)}% 완료
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 탄수화물 */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">탄수화물</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.totalCarbohydrates.toFixed(1)}g
              </p>
              <p className="text-xs text-gray-500">
                / {DAILY_GOALS.carbohydrates}g
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Target className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${getProgressColor(progress.carbohydrates)}`}
                style={{ width: `${progress.carbohydrates}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {progress.carbohydrates.toFixed(1)}% 완료
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 단백질 */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">단백질</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.totalProtein.toFixed(1)}g
              </p>
              <p className="text-xs text-gray-500">
                / {DAILY_GOALS.protein}g
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Activity className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${getProgressColor(progress.protein)}`}
                style={{ width: `${progress.protein}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {progress.protein.toFixed(1)}% 완료
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 지방 */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">지방</p>
              <p className="text-2xl font-bold text-gray-900">
                {data.totalFat.toFixed(1)}g
              </p>
              <p className="text-xs text-gray-500">
                / {DAILY_GOALS.fat}g
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Droplets className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${getProgressColor(progress.fat)}`}
                style={{ width: `${progress.fat}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {progress.fat.toFixed(1)}% 완료
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
```

#### 체크리스트
- [ ] DailySummary 컴포넌트 구현 완료
- [ ] 일일 목표 설정 완료
- [ ] 진행률 계산 로직 구현 완료
- [ ] 진행률 바 구현 완료
- [ ] 영양성분별 카드 구현 완료

#### 예상 소요 시간: 1시간 30분

---

### 7.5 식단 기록 카드 컴포넌트

#### 목표
- 개별 식단 기록을 표시하는 카드 컴포넌트 구현

#### 작업 내용
1. 식단 기록 카드 컴포넌트 구현
2. AI 분석 결과 표시
3. 이미지 미리보기 기능

#### 파일 생성
```typescript
// components/FoodLogCard.tsx
'use client'

import { useState } from 'react'
import { FoodLogWithMeal } from '@/lib/foodLogApi'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, Image, ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

interface FoodLogCardProps {
  log: FoodLogWithMeal
  onDelete?: (logId: string) => void
}

export default function FoodLogCard({ log, onDelete }: FoodLogCardProps) {
  const [showDetails, setShowDetails] = useState(false)
  const [showImage, setShowImage] = useState(false)

  const aiAnalysis = log.ai_analysis
  const items = aiAnalysis?.items || []
  const summary = aiAnalysis?.summary || {}

  const handleDelete = () => {
    if (onDelete && confirm('이 식단 기록을 삭제하시겠습니까?')) {
      onDelete(log.id)
    }
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">
              {format(new Date(log.created_at), 'HH:mm', { locale: ko })}
            </span>
            <span className="text-sm font-medium text-gray-900">
              {log.mealTypeLabel}
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            {log.imageUrl && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowImage(!showImage)}
              >
                <Image className="h-4 w-4" />
              </Button>
            )}
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>

            {onDelete && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* 요약 정보 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
          <div className="text-center">
            <p className="text-lg font-bold text-orange-600">
              {log.total_calories}
            </p>
            <p className="text-xs text-gray-500">칼로리</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-blue-600">
              {log.total_carbohydrates.toFixed(1)}g
            </p>
            <p className="text-xs text-gray-500">탄수화물</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-green-600">
              {log.total_protein.toFixed(1)}g
            </p>
            <p className="text-xs text-gray-500">단백질</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-purple-600">
              {log.total_fat.toFixed(1)}g
            </p>
            <p className="text-xs text-gray-500">지방</p>
          </div>
        </div>

        {/* 이미지 미리보기 */}
        {showImage && log.imageUrl && (
          <div className="mb-3">
            <img
              src={log.imageUrl}
              alt="식단 이미지"
              className="w-full h-48 object-cover rounded-lg"
            />
          </div>
        )}

        {/* 상세 정보 */}
        {showDetails && (
          <div className="border-t pt-3">
            <h4 className="text-sm font-medium text-gray-900 mb-2">
              분석된 음식 ({items.length}개)
            </h4>
            
            <div className="space-y-2">
              {items.map((item: any, index: number) => (
                <div key={index} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <h5 className="font-medium text-gray-900">
                      {item.foodName}
                    </h5>
                    <span className="text-sm text-gray-500">
                      신뢰도: {Math.round(item.confidence * 100)}%
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-2">
                    {item.quantity}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-500">칼로리: </span>
                      <span className="font-medium">{item.calories} kcal</span>
                    </div>
                    <div>
                      <span className="text-gray-500">탄수화물: </span>
                      <span className="font-medium">
                        {item.nutrients?.carbohydrates?.value?.toFixed(1)}g
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">단백질: </span>
                      <span className="font-medium">
                        {item.nutrients?.protein?.value?.toFixed(1)}g
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">지방: </span>
                      <span className="font-medium">
                        {item.nutrients?.fat?.value?.toFixed(1)}g
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
```

#### 체크리스트
- [ ] FoodLogCard 컴포넌트 구현 완료
- [ ] AI 분석 결과 표시 구현 완료
- [ ] 이미지 미리보기 기능 구현 완료
- [ ] 상세 정보 토글 기능 구현 완료
- [ ] 삭제 기능 구현 완료

#### 예상 소요 시간: 1시간 30분

---

### 7.6 무한 스크롤 또는 페이지네이션

#### 목표
- 대량의 식단 기록을 효율적으로 표시하기 위한 페이지네이션 구현

#### 작업 내용
1. 페이지네이션 컴포넌트 구현
2. 무한 스크롤 옵션 구현
3. 성능 최적화

#### 파일 생성
```typescript
// components/Pagination.tsx
'use client'

import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  showPageNumbers?: boolean
  maxVisiblePages?: number
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  showPageNumbers = true,
  maxVisiblePages = 5
}: PaginationProps) {
  if (totalPages <= 1) {
    return null
  }

  const getVisiblePages = () => {
    const pages: (number | string)[] = []
    
    if (totalPages <= maxVisiblePages) {
      // 모든 페이지 표시
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // 현재 페이지를 중심으로 페이지 표시
      const half = Math.floor(maxVisiblePages / 2)
      let start = Math.max(1, currentPage - half)
      let end = Math.min(totalPages, start + maxVisiblePages - 1)
      
      if (end - start + 1 < maxVisiblePages) {
        start = Math.max(1, end - maxVisiblePages + 1)
      }
      
      if (start > 1) {
        pages.push(1)
        if (start > 2) {
          pages.push('...')
        }
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      
      if (end < totalPages) {
        if (end < totalPages - 1) {
          pages.push('...')
        }
        pages.push(totalPages)
      }
    }
    
    return pages
  }

  const visiblePages = getVisiblePages()

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
          이전
        </Button>
        
        {showPageNumbers && (
          <div className="flex items-center space-x-1">
            {visiblePages.map((page, index) => (
              <div key={index}>
                {page === '...' ? (
                  <span className="px-3 py-2 text-sm text-gray-500">...</span>
                ) : (
                  <Button
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => onPageChange(page as number)}
                    className="min-w-[40px]"
                  >
                    {page}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          다음
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="text-sm text-gray-500">
        {currentPage} / {totalPages} 페이지
      </div>
    </div>
  )
}
```

```typescript
// hooks/usePagination.ts
import { useState, useMemo } from 'react'

interface UsePaginationProps<T> {
  data: T[]
  itemsPerPage: number
  initialPage?: number
}

export function usePagination<T>({
  data,
  itemsPerPage,
  initialPage = 1
}: UsePaginationProps<T>) {
  const [currentPage, setCurrentPage] = useState(initialPage)

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return data.slice(startIndex, endIndex)
  }, [data, currentPage, itemsPerPage])

  const totalPages = Math.ceil(data.length / itemsPerPage)

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1)
    }
  }

  return {
    currentPage,
    totalPages,
    paginatedData,
    goToPage,
    goToNextPage,
    goToPreviousPage,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1
  }
}
```

#### 체크리스트
- [ ] Pagination 컴포넌트 구현 완료
- [ ] usePagination 훅 구현 완료
- [ ] 페이지 번호 표시 로직 구현 완료
- [ ] 페이지네이션 통합 완료
- [ ] 성능 최적화 완료

#### 예상 소요 시간: 1시간

---

## 🧪 테스트 방법

### 대시보드 기능 테스트
1. **날짜 선택 테스트**
   - 날짜 변경 시 데이터 업데이트 확인
   - 이전/다음 날짜 이동 확인
   - 오늘 버튼 동작 확인

2. **식단 표시 테스트**
   - 끼니별 분류 표시 확인
   - 빈 상태 처리 확인
   - 로딩 상태 표시 확인

3. **요약 정보 테스트**
   - 일일 칼로리 합계 확인
   - 영양성분 합계 확인
   - 진행률 계산 확인

4. **카드 기능 테스트**
   - 상세 정보 토글 확인
   - 이미지 미리보기 확인
   - 삭제 기능 확인

## ✅ 완료 기준

- [ ] 대시보드 레이아웃 설계 완료
- [ ] 날짜별 식단 조회 기능 구현 완료
- [ ] 끼니별 분류 표시 구현 완료
- [ ] 칼로리 및 영양성분 요약 구현 완료
- [ ] 식단 기록 카드 컴포넌트 구현 완료
- [ ] 무한 스크롤 또는 페이지네이션 구현 완료
- [ ] 모든 대시보드 기능 테스트 성공
- [ ] 반응형 디자인 검증 완료

## 🚨 주의사항

- 대량의 데이터 처리 시 성능 고려
- 이미지 로딩 최적화 필요
- 모바일 환경에서의 터치 인터페이스 고려
- 접근성 가이드라인 준수
- 데이터 캐싱 전략 고려

## 🔗 관련 문서

- [date-fns 문서](https://date-fns.org/)
- [Tailwind CSS 그리드](https://tailwindcss.com/docs/grid-template-columns)
- [React 성능 최적화](https://react.dev/learn/render-and-commit)

---

**마지막 업데이트**: 2024년 12월 19일
