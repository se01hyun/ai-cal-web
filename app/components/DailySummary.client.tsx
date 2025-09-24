'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from './ui/card'
import { Target, Zap, Activity, Droplets } from 'lucide-react'

interface DailySummaryProps {
  selectedDate?: Date
}

// 임시 데이터 - 실제로는 API에서 가져올 데이터
const MOCK_DATA = {
  totalCalories: 1840,
  totalCarbohydrates: 245.5,
  totalProtein: 89.2,
  totalFat: 67.8,
  totalSodium: 2100
}

const DAILY_GOALS = {
  calories: 2000,
  carbohydrates: 250, // g
  protein: 150, // g
  fat: 65, // g
  sodium: 2300 // mg
}

export default function DailySummary({ selectedDate = new Date() }: DailySummaryProps) {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 임시 로딩 시뮬레이션
    const timer = setTimeout(() => {
      setLoading(false)
    }, 500)
    
    return () => clearTimeout(timer)
  }, [selectedDate])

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

  const progress = {
    calories: Math.min((MOCK_DATA.totalCalories / DAILY_GOALS.calories) * 100, 100),
    carbohydrates: Math.min((MOCK_DATA.totalCarbohydrates / DAILY_GOALS.carbohydrates) * 100, 100),
    protein: Math.min((MOCK_DATA.totalProtein / DAILY_GOALS.protein) * 100, 100),
    fat: Math.min((MOCK_DATA.totalFat / DAILY_GOALS.fat) * 100, 100)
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
                {MOCK_DATA.totalCalories.toLocaleString()}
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
                {MOCK_DATA.totalCarbohydrates.toFixed(1)}g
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
                {MOCK_DATA.totalProtein.toFixed(1)}g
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
                {MOCK_DATA.totalFat.toFixed(1)}g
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
