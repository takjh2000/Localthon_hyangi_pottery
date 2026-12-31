# 향기도예 웹사이트

수원 행궁동 도자기 공방 **향기도예**의 브랜딩 웹사이트와 관리자 페이지입니다.
2026 로커톤에서 팀 '궁금'이 만들었습니다.

공방을 소개하고 제품을 보여 주는 것에 더해, 방문객이 자신에게 어울리는 도자기를 찾아보는 **도자기 MBTI 테스트**와 공방에서 직접 내용을 고칠 수 있는 **관리자 페이지**를 제공합니다.

## 주요 기능

| 화면 | 경로 | 내용 |
|---|---|---|
| 홈 | `/` | 공방 소개와 제품 카테고리. 문구와 사진은 Firestore에서 실시간으로 불러옵니다. |
| 제품 상세 | `/products/:categoryId` | 컵, 캔들홀더, 화분, 접시, 리틀프렌즈, 엽서 6개 카테고리의 제품 목록 |
| 도자기 MBTI 테스트 | `/test` | 6개 문항에 답하면 점수를 합산해 유형을 판별합니다. |
| 테스트 결과 | `/result` | 컵, 접시, 화분, 인센스·캔들 홀더, 오브제, 엽서 6가지 유형과 추천 작품 사진 |
| QR | `/qr` | 사이트 화면으로 연결되는 QR 코드를 보여 주고 SVG 파일로 내려받습니다. |
| 관리자 | `/admin` | 이메일 로그인 후 제품, 홈 화면 문구, MBTI 결과 사진을 수정합니다. |

- **한국어·영어 전환**: 헤더의 버튼으로 모든 화면의 언어를 바꿉니다.
- **실시간 반영**: 관리자 페이지에서 저장한 내용은 Firestore 구독(`onSnapshot`)으로 사이트에 바로 반영됩니다.
- **이미지 관리**: 관리자가 올린 사진은 Cloudinary에 저장하고, 화면에는 자동 품질·포맷 변환을 거친 주소로 보여 줍니다.

## 기술 스택

| 영역 | 사용 기술 |
|---|---|
| 화면 | React 19, React Router 7, Tailwind CSS 4 |
| 빌드 | Vite 8 |
| 데이터·인증 | Firebase (Firestore, Authentication) |
| 이미지 | Cloudinary |
| 배포 | Vercel (SPA 라우팅용 rewrite 설정) |

## 폴더 구조

```
src/
  pages/        Home, ProductDetail, Test, Result, QR, Admin
  components/   Header, Footer
  hooks/        useCategories, useSiteContent, useMbtiImages (Firestore 구독)
  data/         mbtiData (문항·결과), productData (기본 제품 카테고리)
  utils/        cloudinary (이미지 주소 변환)
  firebase.js   Firebase 초기화
```

## 실행 방법

Node.js가 필요합니다.

```bash
npm install
npm run dev      # 개발 서버
npm run build    # 배포용 빌드
```

Firebase 설정은 환경 변수로 받습니다. 프로젝트 루트에 `.env.local` 파일을 만들고 아래 값을 채웁니다.

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_BASE_URL=
```

`VITE_BASE_URL`은 QR 코드가 가리킬 사이트 주소입니다. 비워 두면 현재 접속한 주소를 씁니다.
