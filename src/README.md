# SiriAI — Creator Intelligence (INTERCHARM 2025)

인터참 오프라인 행사용 **개인화 세일즈 전환 페이지**.
이메일로 발송한 고유 코드를 입력하면 → 회사 타입에 맞춘 페이지를 보여주고 →
`비주얼 ⟷ 리스트(데이터)` 전환으로 UX/비주얼 실력을 증명하며 → 자연스럽게 **문의**로 전환합니다.

```
이메일(코드) → 코드 입력 게이트 → 개인화 전환형 페이지(Visual ⟷ Data) → 문의 CTA
        개인화      →        비주얼 임팩트       →      데이터 관리능력(리스트)
```

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
```

## 세그먼트 (고정 템플릿 3종)

| 코드 타입 | 세그먼트 | 성격 | 액센트 |
|---|---|---|---|
| `*-A*` | 뷰티 · 프레스티지 | 대형 브랜드 / 메가·매크로 도달 | oxblood `#8a2f3c` |
| `*-B*` | 뷰티 · 그로스 | 성장 브랜드 / 마이크로·인게이지먼트 | coral `#cf5a3c` |
| `*-S*` | 스킨케어 · 더마 | 효능·신뢰 / 전문 크리에이터 | jade `#2f6f62` |

## 데모 코드 (부스 시연 / QA)

| 코드 | 브랜드(목업) | 세그먼트 |
|---|---|---|
| `ECLAT-A07` | ÉCLAT SEOUL | 뷰티 · 프레스티지 |
| `NOON-B04` | NOON ATELIER | 뷰티 · 그로스 |
| `VERITE-S02` | VÉRITÉ DERMA | 스킨케어 · 더마 |

전체 코드 목록은 [`lib/codes.ts`](lib/codes.ts). 게이트 화면의 **“+ 데모 코드”** 토글로도 확인 가능.
코드는 대소문자 구분 없음. 잘못된 코드는 브랜드 404 화면으로 안내.

## 실데이터 교체 가이드

UI를 건드리지 않고 데이터만 교체하도록 분리해 두었습니다.

- **회사 ↔ 코드 매핑**: [`lib/codes.ts`](lib/codes.ts) 의 `COMPANIES` 배열. CSV에서 생성 가능.
- **세그먼트별 콘텐츠**(지표·차트·크리에이터 로스터·갤러리): [`lib/segments.ts`](lib/segments.ts).
- **비주얼 이미지**: 현재는 의도적으로 디자인된 듀오톤 플레이스홀더([`components/DuotoneCard.tsx`](components/DuotoneCard.tsx)).
  실사진 준비 시 `/public`에 넣고 `DuotoneCard`를 `next/image`로 교체하면 됩니다.

## 문의(리드) 수집

- 서버 액션 [`lib/actions.ts`](lib/actions.ts) `submitInquiry` 가 처리.
- 현재는 로컬 `./.leads/inquiries.jsonl` 에 적재(목업). **Vercel 서버리스에서는 휘발성**이므로
  운영 시 Supabase insert 또는 메일 발송으로 교체하세요 (해당 위치에 TODO 표시).

## 스택

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind v4 · Motion(Framer)
폰트: Fraunces(디스플레이, self-host via `next/font`) · Pretendard(본문) · IBM Plex Mono(데이터)

## 배포

Vercel 권장. 리포 연결 후 기본 설정으로 배포되며, 문의 수집을 영구 저장하려면
배포 전 Supabase 연동을 권장합니다.
