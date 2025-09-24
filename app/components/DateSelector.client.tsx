'use client'

import { useState } from 'react'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './ui/button'
import { format, addDays, subDays, isToday, isSameDay } from 'date-fns'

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

  const formatDate = (date: Date) => {
    const days = ['일', '월', '화', '수', '목', '금', '토']
    const day = days[date.getDay()]
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${day})`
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
          {formatDate(currentDate)}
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
