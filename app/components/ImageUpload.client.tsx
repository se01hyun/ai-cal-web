'use client'

import { useState, useRef } from 'react'
import { Camera, Upload, X, Loader2 } from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'

interface ImageUploadProps {
  onUpload?: (file: File) => void
  className?: string
}

export default function ImageUpload({ onUpload, className = '' }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      
      // 임시 업로드 시뮬레이션
      if (onUpload) {
        setUploading(true)
        setTimeout(() => {
          setUploading(false)
          onUpload(file)
          // 업로드 완료 후 미리보기 제거
          setTimeout(() => {
            setPreviewUrl(null)
            URL.revokeObjectURL(url)
          }, 2000)
        }, 2000)
      }
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const file = e.dataTransfer.files[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleRemovePreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
  }

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {previewUrl ? (
        <Card className="relative">
          <CardContent className="p-4">
            <div className="relative">
              <img
                src={previewUrl}
                alt="업로드 미리보기"
                className="w-full h-48 object-cover rounded-lg"
              />
              <button
                onClick={handleRemovePreview}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            {uploading && (
              <div className="mt-4 flex items-center justify-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                <span className="text-sm text-gray-600">AI 분석 중...</span>
              </div>
            )}
            
            {!uploading && (
              <div className="mt-4 text-center">
                <p className="text-sm text-green-600 font-medium">
                  ✅ 분석이 완료되었습니다!
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  식단이 자동으로 기록되었습니다.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card 
          className={`cursor-pointer transition-all duration-200 ${
            isDragging ? 'border-blue-500 bg-blue-50' : 'border-dashed border-gray-300 hover:border-blue-400'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleClick}
        >
          <CardContent className="p-8 text-center">
            <div className="flex flex-col items-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                {isDragging ? (
                  <Upload className="h-8 w-8 text-white" />
                ) : (
                  <Camera className="h-8 w-8 text-white" />
                )}
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {isDragging ? '여기에 놓으세요' : '음식 사진을 업로드하세요'}
                </h3>
                <p className="text-gray-600 mb-4">
                  사진을 클릭하거나 드래그하여 업로드하세요
                </p>
                <Button className="flex items-center space-x-2">
                  <Camera className="h-4 w-4" />
                  <span>사진 선택</span>
                </Button>
              </div>
              
              <div className="text-xs text-gray-500">
                지원 형식: JPG, PNG, WebP (최대 10MB)
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
