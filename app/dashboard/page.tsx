'use client'

import { useState } from 'react'
import Navigation from '../components/Navigation.client'
import DateSelector from '../components/DateSelector.client'
import DailySummary from '../components/DailySummary.client'
import FoodLogList from '../components/FoodLogList.client'
import ImageUpload from '../components/ImageUpload.client'

export default function DashboardPage() {
  const [selectedDate, setSelectedDate] = useState(new Date())

  const handleDateChange = (date: Date) => {
    setSelectedDate(date)
  }

  const handleImageUpload = (file: File) => {
    console.log('업로드된 파일:', file)
    // 실제로는 여기서 n8n 웹훅으로 이미지를 전송하고 AI 분석을 요청
    alert(`이미지 업로드 완료: ${file.name}\n\n실제 서비스에서는 AI가 음식을 분석하여 자동으로 식단을 기록합니다.`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
              <DateSelector 
                selectedDate={selectedDate}
                onDateChange={handleDateChange}
              />
            </div>
          </div>

          {/* 일일 요약 */}
          <DailySummary selectedDate={selectedDate} />

          {/* 이미지 업로드 섹션 */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">새로운 식단 기록</h2>
            <ImageUpload onUpload={handleImageUpload} />
          </div>

          {/* 식단 기록 목록 */}
          <FoodLogList selectedDate={selectedDate} />
        </div>
      </main>
    </div>
  )
}
