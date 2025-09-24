# 03. Supabase 설정 및 스키마

## 📋 개요

Supabase 프로젝트를 생성하고 데이터베이스 스키마를 설계하여 AI 식단 관리 서비스의 백엔드 인프라를 구축합니다.

## 🎯 목표

- Supabase 프로젝트 생성 및 기본 설정
- 데이터베이스 스키마 설계 및 테이블 생성
- Row Level Security (RLS) 정책 설정
- Storage 버킷 설정
- Supabase 클라이언트 설정

---

## 📝 상세 Task

### 2.1 Supabase 프로젝트 생성 및 설정

#### 목표
- Supabase 프로젝트 생성 및 기본 설정

#### 작업 내용
1. [Supabase 대시보드](https://supabase.com/dashboard)에서 새 프로젝트 생성
2. 프로젝트 설정 확인
3. API 키 및 URL 확인

#### 설정 정보
- **프로젝트명**: `ai-cal-web`
- **데이터베이스 비밀번호**: 안전한 비밀번호 설정
- **리전**: `ap-northeast-1` (서울)

#### 체크리스트
- [ ] Supabase 프로젝트 생성 완료
- [ ] 프로젝트 URL 확인
- [ ] API 키 (anon, service_role) 확인
- [ ] 데이터베이스 연결 테스트 완료

#### 예상 소요 시간: 30분

---

### 2.2 데이터베이스 스키마 설계

#### 목표
- AI 식단 관리 서비스에 필요한 데이터베이스 스키마 설계

#### 스키마 설계

##### 1. users 테이블 (Supabase Auth 확장)
```sql
-- users 테이블은 Supabase Auth에서 자동 생성됨
-- 추가 필드가 필요한 경우 profiles 테이블 생성

CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

##### 2. food_logs 테이블
```sql
CREATE TABLE public.food_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  image_url TEXT,
  ai_analysis JSONB NOT NULL,
  total_calories INTEGER NOT NULL DEFAULT 0,
  total_carbohydrates DECIMAL(10,2) DEFAULT 0,
  total_protein DECIMAL(10,2) DEFAULT 0,
  total_fat DECIMAL(10,2) DEFAULT 0,
  total_sodium DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성
CREATE INDEX idx_food_logs_user_id ON public.food_logs(user_id);
CREATE INDEX idx_food_logs_created_at ON public.food_logs(created_at);
CREATE INDEX idx_food_logs_meal_type ON public.food_logs(meal_type);
```

##### 3. food_items 테이블 (선택사항 - 정규화)
```sql
CREATE TABLE public.food_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  food_log_id UUID REFERENCES public.food_logs(id) ON DELETE CASCADE NOT NULL,
  food_name TEXT NOT NULL,
  confidence DECIMAL(3,2) NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  quantity TEXT NOT NULL,
  calories INTEGER NOT NULL,
  nutrients JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성
CREATE INDEX idx_food_items_food_log_id ON public.food_items(food_log_id);
```

#### 체크리스트
- [ ] 데이터베이스 스키마 설계 완료
- [ ] 테이블 관계도 작성 완료
- [ ] 인덱스 설계 완료

#### 예상 소요 시간: 1시간

---

### 2.3 테이블 생성

#### 목표
- 설계된 스키마를 바탕으로 실제 테이블 생성

#### 작업 내용
1. Supabase SQL Editor에서 테이블 생성
2. 인덱스 생성
3. 트리거 함수 생성

#### SQL 실행 순서
```sql
-- 1. profiles 테이블 생성
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. food_logs 테이블 생성
CREATE TABLE public.food_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  image_url TEXT,
  ai_analysis JSONB NOT NULL,
  total_calories INTEGER NOT NULL DEFAULT 0,
  total_carbohydrates DECIMAL(10,2) DEFAULT 0,
  total_protein DECIMAL(10,2) DEFAULT 0,
  total_fat DECIMAL(10,2) DEFAULT 0,
  total_sodium DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 인덱스 생성
CREATE INDEX idx_food_logs_user_id ON public.food_logs(user_id);
CREATE INDEX idx_food_logs_created_at ON public.food_logs(created_at);
CREATE INDEX idx_food_logs_meal_type ON public.food_logs(meal_type);

-- 4. updated_at 자동 업데이트 트리거 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 5. 트리거 생성
CREATE TRIGGER update_profiles_updated_at 
  BEFORE UPDATE ON public.profiles 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_food_logs_updated_at 
  BEFORE UPDATE ON public.food_logs 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

#### 체크리스트
- [ ] profiles 테이블 생성 완료
- [ ] food_logs 테이블 생성 완료
- [ ] 인덱스 생성 완료
- [ ] 트리거 함수 생성 완료
- [ ] 테이블 구조 검증 완료

#### 예상 소요 시간: 45분

---

### 2.4 RLS (Row Level Security) 정책 설정

#### 목표
- 사용자별 데이터 접근 권한을 제어하는 RLS 정책 설정

#### 작업 내용
1. RLS 활성화
2. 정책 생성
3. 정책 테스트

#### RLS 정책 설정
```sql
-- 1. RLS 활성화
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_logs ENABLE ROW LEVEL SECURITY;

-- 2. profiles 테이블 정책
-- 사용자는 자신의 프로필만 조회/수정 가능
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- 3. food_logs 테이블 정책
-- 사용자는 자신의 식단 기록만 조회/삽입/수정/삭제 가능
CREATE POLICY "Users can view own food logs" ON public.food_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own food logs" ON public.food_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own food logs" ON public.food_logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own food logs" ON public.food_logs
  FOR DELETE USING (auth.uid() = user_id);
```

#### 체크리스트
- [ ] RLS 활성화 완료
- [ ] profiles 테이블 정책 생성 완료
- [ ] food_logs 테이블 정책 생성 완료
- [ ] 정책 테스트 완료

#### 예상 소요 시간: 30분

---

### 2.5 Storage 버킷 설정

#### 목표
- 음식 이미지 저장을 위한 Storage 버킷 설정

#### 작업 내용
1. Storage 버킷 생성
2. 버킷 정책 설정
3. 파일 업로드 테스트

#### 버킷 설정
```sql
-- 1. food-images 버킷 생성
INSERT INTO storage.buckets (id, name, public)
VALUES ('food-images', 'food-images', true);

-- 2. 버킷 정책 설정
-- 사용자는 자신의 이미지만 업로드 가능
CREATE POLICY "Users can upload own food images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'food-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- 사용자는 자신의 이미지만 조회 가능
CREATE POLICY "Users can view own food images" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'food-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- 사용자는 자신의 이미지만 삭제 가능
CREATE POLICY "Users can delete own food images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'food-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );
```

#### 체크리스트
- [ ] food-images 버킷 생성 완료
- [ ] 버킷 정책 설정 완료
- [ ] 파일 업로드 테스트 완료
- [ ] 파일 조회 테스트 완료

#### 예상 소요 시간: 30분

---

### 2.6 Supabase 클라이언트 설정

#### 목표
- Next.js 프로젝트에서 Supabase 클라이언트 설정

#### 작업 내용
1. 환경 변수 설정
2. Supabase 클라이언트 생성
3. 타입 정의 생성

#### 파일 생성
```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 서버 사이드용 클라이언트 (RLS 우회)
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)
```

```typescript
// types/database.ts
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      food_logs: {
        Row: {
          id: string
          user_id: string
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          image_url: string | null
          ai_analysis: any
          total_calories: number
          total_carbohydrates: number
          total_protein: number
          total_fat: number
          total_sodium: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          image_url?: string | null
          ai_analysis: any
          total_calories?: number
          total_carbohydrates?: number
          total_protein?: number
          total_fat?: number
          total_sodium?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          meal_type?: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          image_url?: string | null
          ai_analysis?: any
          total_calories?: number
          total_carbohydrates?: number
          total_protein?: number
          total_fat?: number
          total_sodium?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
```

#### 환경 변수 설정
```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

#### 체크리스트
- [ ] 환경 변수 설정 완료
- [ ] Supabase 클라이언트 생성 완료
- [ ] 타입 정의 생성 완료
- [ ] 클라이언트 연결 테스트 완료

#### 예상 소요 시간: 30분

---

## 🧪 테스트 방법

### 데이터베이스 연결 테스트
```typescript
// test-db-connection.ts
import { supabase } from './lib/supabase'

async function testConnection() {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .limit(1)
    
    if (error) {
      console.error('Database connection failed:', error)
    } else {
      console.log('Database connection successful')
    }
  } catch (err) {
    console.error('Connection test failed:', err)
  }
}

testConnection()
```

### Storage 테스트
```typescript
// test-storage.ts
import { supabase } from './lib/supabase'

async function testStorage() {
  try {
    const { data, error } = await supabase.storage
      .from('food-images')
      .list('', { limit: 1 })
    
    if (error) {
      console.error('Storage connection failed:', error)
    } else {
      console.log('Storage connection successful')
    }
  } catch (err) {
    console.error('Storage test failed:', err)
  }
}

testStorage()
```

## ✅ 완료 기준

- [ ] Supabase 프로젝트 생성 완료
- [ ] 데이터베이스 스키마 설계 완료
- [ ] 모든 테이블 생성 완료
- [ ] RLS 정책 설정 완료
- [ ] Storage 버킷 설정 완료
- [ ] Supabase 클라이언트 설정 완료
- [ ] 데이터베이스 연결 테스트 성공
- [ ] Storage 연결 테스트 성공

## 🚨 주의사항

- RLS 정책은 보안에 중요하므로 신중하게 설정
- 환경 변수는 절대 공개 저장소에 커밋하지 않기
- 데이터베이스 스키마 변경 시 마이그레이션 고려
- Storage 버킷 정책은 파일 경로 구조와 일치해야 함

## 🔗 관련 문서

- [Supabase 공식 문서](https://supabase.com/docs)
- [Supabase Auth 가이드](https://supabase.com/docs/guides/auth)
- [Supabase Storage 가이드](https://supabase.com/docs/guides/storage)
- [RLS 정책 가이드](https://supabase.com/docs/guides/auth/row-level-security)

---

**마지막 업데이트**: 2024년 12월 19일
