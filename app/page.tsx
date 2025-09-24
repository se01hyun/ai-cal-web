'use client';

import { useState } from 'react';
import { Camera, Zap, Brain, BarChart3, ArrowRight, CheckCircle, Smartphone, Clock } from "lucide-react";
import TempLogin from "./components/TempLogin.client";

export default function LandingPage() {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="px-6 py-4 bg-white/80 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">AI 식단 관리</span>
          </div>
          <button 
            onClick={() => setShowLogin(true)}
            className="px-6 py-2 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-full font-medium hover:shadow-lg transition-all duration-300 transform hover:scale-105"
          >
            지금 시작하기
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 py-20">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              음식 사진 한 장으로
              <br />
              <span className="bg-gradient-to-r from-green-500 to-blue-500 bg-clip-text text-transparent">
                식단 기록 완성
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              복잡한 입력은 이제 그만! AI가 자동으로 분석하고 끼니별로 정리해주는 
              <br className="hidden md:block" />
              혁신적인 식단 관리 서비스
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <button 
              onClick={() => setShowLogin(true)}
              className="px-8 py-4 bg-gradient-to-r from-green-500 to-blue-500 text-white text-lg font-semibold rounded-full hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
            >
              <span>무료로 시작하기</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button className="px-8 py-4 border-2 border-gray-300 text-gray-700 text-lg font-semibold rounded-full hover:border-gray-400 transition-all duration-300 flex items-center space-x-2">
              <Smartphone className="w-5 h-5" />
              <span>데모 보기</span>
            </button>
          </div>

          {/* Hero Image/Animation Placeholder */}
          <div className="relative max-w-4xl mx-auto">
            <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
              <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-2xl p-12 text-center">
                <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-blue-500 rounded-full mx-auto mb-6 flex items-center justify-center">
                  <Camera className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">사진만 찍으면 끝!</h3>
                <p className="text-gray-600 text-lg">복잡한 입력 없이 음식 사진 한 장으로 모든 것이 자동으로 처리됩니다</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              왜 AI 식단 관리일까요?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              기존 식단 관리의 복잡함을 완전히 해결한 혁신적인 접근 방식
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-full mx-auto mb-6 flex items-center justify-center">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">원클릭 기록</h3>
              <p className="text-gray-600 leading-relaxed">
                복잡한 입력 과정 없이 음식 사진만 찍으면 모든 것이 자동으로 처리됩니다. 
                끼니 선택, 칼로리 계산, 영양성분 분석까지 한 번에!
              </p>
            </div>

            {/* Feature 2 */}
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full mx-auto mb-6 flex items-center justify-center">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">AI 자동 분석</h3>
              <p className="text-gray-600 leading-relaxed">
                최첨단 AI가 음식을 정확히 인식하고 칼로리와 영양성분을 자동으로 분석합니다. 
                한국 음식에 특화된 정확한 분석 결과를 제공합니다.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="text-center p-8 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full mx-auto mb-6 flex items-center justify-center">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">시간 기반 자동 분류</h3>
              <p className="text-gray-600 leading-relaxed">
                사진을 찍은 시간을 기준으로 아침, 점심, 저녁, 간식으로 자동 분류합니다. 
                별도의 설정 없이 자연스러운 식단 관리가 가능합니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="px-6 py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              이렇게 간단합니다
            </h2>
            <p className="text-xl text-gray-600">
              3단계로 완성되는 스마트한 식단 관리
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-500 rounded-full mx-auto mb-6 flex items-center justify-center text-white text-2xl font-bold">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">사진 촬영</h3>
              <p className="text-gray-600">음식 사진을 찍거나 갤러리에서 선택하세요</p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-500 rounded-full mx-auto mb-6 flex items-center justify-center text-white text-2xl font-bold">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">AI 분석</h3>
              <p className="text-gray-600">AI가 자동으로 음식을 인식하고 영양성분을 분석합니다</p>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-500 rounded-full mx-auto mb-6 flex items-center justify-center text-white text-2xl font-bold">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">자동 정리</h3>
              <p className="text-gray-600">시간대별로 자동 분류되어 대시보드에 저장됩니다</p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="px-6 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                기존 식단 관리의 문제점을 해결했습니다
              </h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <CheckCircle className="w-6 h-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">복잡한 입력 과정 제거</h3>
                    <p className="text-gray-600">음식명, 양, 끼니 등을 일일이 입력할 필요가 없습니다</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <CheckCircle className="w-6 h-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">정확한 영양성분 분석</h3>
                    <p className="text-gray-600">AI가 한국 음식에 특화된 정확한 분석을 제공합니다</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <CheckCircle className="w-6 h-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">자동 분류 및 정리</h3>
                    <p className="text-gray-600">시간대별 자동 분류로 체계적인 식단 관리가 가능합니다</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <CheckCircle className="w-6 h-6 text-green-500 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">지속 가능한 습관 형성</h3>
                    <p className="text-gray-600">간편함으로 인해 꾸준한 식단 기록이 가능해집니다</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-100 to-blue-100 rounded-3xl p-8">
              <div className="bg-white rounded-2xl p-6 shadow-lg">
                <div className="text-center mb-6">
                  <BarChart3 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900">스마트 대시보드</h3>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">오늘의 총 칼로리</span>
                    <span className="font-bold text-green-600">1,840 kcal</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">아침</span>
                    <span className="font-bold text-blue-600">520 kcal</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">점심</span>
                    <span className="font-bold text-orange-600">680 kcal</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">저녁</span>
                    <span className="font-bold text-purple-600">640 kcal</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-20 bg-gradient-to-r from-green-500 to-blue-500">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            지금 시작해보세요
          </h2>
          <p className="text-xl text-green-100 mb-8">
            복잡한 식단 관리의 시대는 끝났습니다. 
            <br className="hidden md:block" />
            AI와 함께하는 스마트한 식단 관리의 새로운 경험을 만나보세요.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => setShowLogin(true)}
              className="px-8 py-4 bg-white text-green-600 text-lg font-semibold rounded-full hover:bg-gray-100 transition-all duration-300 transform hover:scale-105"
            >
              무료로 시작하기
            </button>
            <button className="px-8 py-4 border-2 border-white text-white text-lg font-semibold rounded-full hover:bg-white hover:text-green-600 transition-all duration-300">
              더 알아보기
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-12 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">AI 식단 관리</span>
              </div>
              <p className="text-gray-400">
                원클릭으로 완성하는 스마트한 식단 관리 서비스
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">서비스</h3>
              <ul className="space-y-2 text-gray-400">
                <li>AI 식단 분석</li>
                <li>자동 분류</li>
                <li>영양성분 추적</li>
                <li>대시보드</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">지원</h3>
              <ul className="space-y-2 text-gray-400">
                <li>도움말</li>
                <li>FAQ</li>
                <li>문의하기</li>
                <li>개인정보처리방침</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">연락처</h3>
              <ul className="space-y-2 text-gray-400">
                <li>이메일: support@aical.com</li>
                <li>전화: 02-1234-5678</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 AI 식단 관리. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Temp Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowLogin(false)} />
          <div className="relative z-10">
            <TempLogin onClose={() => setShowLogin(false)} />
          </div>
        </div>
      )}
    </div>
  );
}