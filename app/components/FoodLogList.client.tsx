'use client'

import { useState, useEffect } from 'react'
import { Clock, Image, ChevronDown, ChevronUp, Trash2, Camera } from 'lucide-react'
import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'

interface FoodLog {
  id: string
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  imageUrl?: string
  totalCalories: number
  totalCarbohydrates: number
  totalProtein: number
  totalFat: number
  created_at: string
  mealTypeLabel: string
  aiAnalysis?: {
    items: Array<{
      foodName: string
      quantity: string
      calories: number
      confidence: number
      nutrients?: {
        carbohydrates?: { value: number }
        protein?: { value: number }
        fat?: { value: number }
      }
    }>
    summary: any
  }
}

interface FoodLogListProps {
  selectedDate?: Date
}

// 임시 데이터 - 실제로는 API에서 가져올 데이터
const MOCK_FOOD_LOGS: FoodLog[] = [
  {
    id: '1',
    mealType: 'breakfast',
    mealTypeLabel: '아침',
    totalCalories: 520,
    totalCarbohydrates: 68.5,
    totalProtein: 18.2,
    totalFat: 15.8,
    created_at: '2024-12-19T08:30:00Z',
    aiAnalysis: {
      items: [
        {
          foodName: '김치찌개',
          quantity: '1그릇',
          calories: 320,
          confidence: 0.95,
          nutrients: {
            carbohydrates: { value: 42.5 },
            protein: { value: 12.8 },
            fat: { value: 8.2 }
          }
        },
        {
          foodName: '공기밥',
          quantity: '1공기',
          calories: 200,
          confidence: 0.98,
          nutrients: {
            carbohydrates: { value: 26.0 },
            protein: { value: 5.4 },
            fat: { value: 7.6 }
          }
        }
      ],
      summary: {}
    }
  },
  {
    id: '2',
    mealType: 'lunch',
    mealTypeLabel: '점심',
    totalCalories: 680,
    totalCarbohydrates: 89.2,
    totalProtein: 32.1,
    totalFat: 18.5,
    created_at: '2024-12-19T12:15:00Z',
    aiAnalysis: {
      items: [
        {
          foodName: '비빔밥',
          quantity: '1그릇',
          calories: 450,
          confidence: 0.92,
          nutrients: {
            carbohydrates: { value: 58.5 },
            protein: { value: 18.2 },
            fat: { value: 12.8 }
          }
        },
        {
          foodName: '된장국',
          quantity: '1그릇',
          calories: 230,
          confidence: 0.88,
          nutrients: {
            carbohydrates: { value: 30.7 },
            protein: { value: 13.9 },
            fat: { value: 5.7 }
          }
        }
      ],
      summary: {}
    }
  },
  {
    id: '3',
    mealType: 'dinner',
    mealTypeLabel: '저녁',
    totalCalories: 640,
    totalCarbohydrates: 87.8,
    totalProtein: 38.9,
    totalFat: 33.5,
    created_at: '2024-12-19T18:45:00Z',
    aiAnalysis: {
      items: [
        {
          foodName: '불고기',
          quantity: '150g',
          calories: 380,
          confidence: 0.94,
          nutrients: {
            carbohydrates: { value: 25.2 },
            protein: { value: 28.5 },
            fat: { value: 22.8 }
          }
        },
        {
          foodName: '밥',
          quantity: '1공기',
          calories: 260,
          confidence: 0.96,
          nutrients: {
            carbohydrates: { value: 62.6 },
            protein: { value: 10.4 },
            fat: { value: 10.7 }
          }
        }
      ],
      summary: {}
    }
  }
]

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

function FoodLogCard({ log, onDelete }: { log: FoodLog; onDelete?: (logId: string) => void }) {
  const [showDetails, setShowDetails] = useState(false)
  const [showImage, setShowImage] = useState(false)

  const aiAnalysis = log.aiAnalysis
  const items = aiAnalysis?.items || []

  const handleDelete = () => {
    if (onDelete && confirm('이 식단 기록을 삭제하시겠습니까?')) {
      onDelete(log.id)
    }
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        {/* 헤더 */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-600">
              {formatTime(log.created_at)}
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
              {log.totalCalories}
            </p>
            <p className="text-xs text-gray-500">칼로리</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-blue-600">
              {log.totalCarbohydrates.toFixed(1)}g
            </p>
            <p className="text-xs text-gray-500">탄수화물</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-green-600">
              {log.totalProtein.toFixed(1)}g
            </p>
            <p className="text-xs text-gray-500">단백질</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-purple-600">
              {log.totalFat.toFixed(1)}g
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
              {items.map((item, index) => (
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

function MealSection({ mealType, logs, totalCalories }: { 
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  logs: FoodLog[]
  totalCalories: number
}) {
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

export default function FoodLogList({ selectedDate = new Date() }: FoodLogListProps) {
  const [loading, setLoading] = useState(true)
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([])

  useEffect(() => {
    // 임시 로딩 시뮬레이션
    const timer = setTimeout(() => {
      setFoodLogs(MOCK_FOOD_LOGS)
      setLoading(false)
    }, 800)
    
    return () => clearTimeout(timer)
  }, [selectedDate])

  const handleDelete = (logId: string) => {
    setFoodLogs(prev => prev.filter(log => log.id !== logId))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">식단 기록을 불러오는 중...</span>
      </div>
    )
  }

  if (foodLogs.length === 0) {
    return (
      <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
        <div className="text-4xl mb-4">🍽️</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          아직 기록된 식단이 없습니다
        </h3>
        <p className="text-gray-500 mb-6">
          음식 사진을 업로드하여 식단을 기록해보세요
        </p>
        <Button className="flex items-center space-x-2 mx-auto">
          <Camera className="h-4 w-4" />
          <span>사진으로 식단 기록하기</span>
        </Button>
      </div>
    )
  }

  // 끼니별로 그룹화
  const groupedByMeal = foodLogs.reduce((acc, log) => {
    if (!acc[log.mealType]) {
      acc[log.mealType] = []
    }
    acc[log.mealType].push(log)
    return acc
  }, {} as Record<string, FoodLog[]>)

  // 끼니별 칼로리 합계 계산
  const mealCalories = Object.entries(groupedByMeal).reduce((acc, [mealType, logs]) => {
    acc[mealType] = logs.reduce((sum, log) => sum + log.totalCalories, 0)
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
