# Red Hat 프레젠테이션 색상 팔레트

Red Hat 공식 브랜드 컬러를 사용한 프레젠테이션 색상 시스템입니다.

## 기본 색상

### Reds (레드 계열)

메인 브랜드 컬러로 강조, 제목, CTA 등에 사용

| 이름 | 색상 코드 | 용도 |
|------|-----------|------|
| red-10 | `#fce3e3` | 매우 연한 배경 |
| red-20 | `#fbc5c5` | 연한 배경 |
| red-30 | `#f9a8a8` | 부드러운 강조 |
| red-40 | `#f56e6e` | 중간 강조 |
| **red-50** | **`#ee0000`** | **Red Hat Red (메인)** |
| red-60 | `#a60000` | 어두운 강조 |
| red-70 | `#5f0000` | 매우 어두운 배경 |

### Neutrals (중성 색상)

텍스트, 배경, 테두리 등에 사용

| 이름 | 색상 코드 | 용도 |
|------|-----------|------|
| white | `#ffffff` | 배경, 카드 |
| gray-20 | `#e0e0e0` | 연한 테두리, 배경 |
| gray-40 | `#a3a3a3` | 보조 요소 |
| gray-60 | `#4d4d4d` | 부제목, 설명 |
| gray-80 | `#292929` | 진한 텍스트 |
| black | `#000000` | 메인 텍스트 |

### Accent Colors (악센트 색상)

차트, 아이콘, 구분 표시 등에 사용

**Purple (보라)**
- purple-70: `#21134d` (진함)
- purple-50: `#5e40be` (중간)

**Orange (오렌지)**
- orange-50: `#f5921b`
- orange-30: `#fccb8f`
- orange-10: `#ffe8cc`

**Teal (청록)**
- teal-70: `#004d4d`
- teal-50: `#37a3a3`
- teal-30: `#9ad8d8`
- teal-10: `#daf2f2`

**Yellow (노랑)**
- yellow-30: `#ffe072`
- yellow-20: `#ffe072`
- yellow-10: `#fff4cc`

## 색상 컬렉션

데이터 시각화나 다중 카테고리 표현에 사용

### Collection 1 (따뜻한 톤)
```
black → red-70 → red-50 → purple-70 → purple-50 → orange-50 → orange-30 → orange-10
```
용도: 단계별 프로세스, 워밍업 분위기

### Collection 2 (시원한 톤)
```
black → red-70 → red-50 → purple-70 → purple-50 → teal-50 → teal-30 → teal-10
```
용도: 데이터 대시보드, 기술 슬라이드

### Collection 3 (대비 강조)
```
black → red-70 → red-60 → red-50 → yellow-20 → yellow-10 → teal-70 → teal-50
```
용도: 비교 차트, 대조 표현

### Collection 4 (밝은 톤)
```
black → red-70 → red-50 → purple-70 → purple-50 → yellow-30 → yellow-20 → yellow-10
```
용도: 긍정적 메시지, 성과 표시

## HTML/CSS에서 사용하기

### CSS 변수로 사용

```html
<style>
:root {
  /* Primary */
  --red-50: #ee0000;
  --red-60: #a60000;
  --red-70: #5f0000;

  /* Neutrals */
  --gray-20: #e0e0e0;
  --gray-40: #a3a3a3;
  --gray-60: #4d4d4d;
  --black: #000000;
  --white: #ffffff;

  /* Accents */
  --purple-50: #5e40be;
  --orange-50: #f5921b;
  --teal-50: #37a3a3;
  --yellow-20: #ffe072;
}

.button-primary {
  background: var(--red-50);
  color: var(--white);
}

.card {
  background: var(--white);
  border: 1pt solid var(--gray-20);
}
</style>
```

### 직접 사용

```html
<div style="background: #ee0000; color: #ffffff;">
  Red Hat Red 배경에 흰색 텍스트
</div>

<div style="background: #5e40be; color: #ffffff;">
  Purple 악센트
</div>
```

## 색상 사용 원칙

### 1. 계층 구조

- **Primary (red-50)**: 가장 중요한 요소, CTA 버튼
- **Secondary (red-60/red-70)**: 부제목, 강조 배경
- **Accent**: 차트, 아이콘, 구분 표시
- **Neutral**: 텍스트, 배경, 테두리

### 2. 대비율 확인

텍스트와 배경은 충분한 대비를 유지:
- ✅ 흰색 텍스트 on red-50
- ✅ 검정 텍스트 on white
- ✅ 흰색 텍스트 on red-70
- ❌ 회색 텍스트 on 연한 배경 (읽기 어려움)

### 3. 색상 조합 예시

**강조 카드**
```
배경: red-50
텍스트: white
테두리: red-60
```

**정보 카드**
```
배경: white
텍스트: black
테두리: gray-20
악센트: red-50
```

**어두운 배경 슬라이드**
```
배경: red-70 또는 black
텍스트: white
강조: red-50
```

## config.json 참조

모든 색상은 `config.json`의 `colors` 섹션에 정의되어 있습니다:

```json
{
  "colors": {
    "reds": { ... },
    "neutrals": { ... },
    "accents": { ... }
  },
  "colorCollections": {
    "collection1": [...],
    "collection2": [...],
    "collection3": [...],
    "collection4": [...]
  }
}
```

## 참고 자료

- Red Hat Brand Standards: https://www.redhat.com/en/about/brand/standards
- 접근성 가이드: WCAG 2.1 AA 이상 권장
