# 복지계산기 — 장애인 복지·감면 계산기 (정적 웹앱)

장애 정도·거주지·가구 조건을 입력하면 전기·도시가스·통신·자동차 세금·교통 감면액과 신청처를 한 화면에 보여 주는 **정적 사이트**입니다.
빌드 도구·서버·데이터베이스가 없습니다. HTML/CSS/JS 파일을 그대로 올리면 동작합니다.

- 기준 시점: **2026년 12월**
- 외부 라이브러리: **없음** (폰트도 시스템 폰트)
- 개인정보: 입력값은 브라우저 localStorage에만 저장, 서버 전송 없음

---

## 1. 폴더 구조

```
welfare-calculator/
├── index.html              계산기 (메인)
├── style.css               전체 디자인 시스템
├── app.js                  계산 엔진 + 화면 렌더링 + 광고/제휴 삽입
├── config.js               ★ 광고·제휴·통계·문의 이메일 설정 (여기만 고치면 됨)
├── about.html              사이트 소개·데이터 출처·한계
├── privacy.html            개인정보처리방침 (쿠키·광고 고지 포함)
├── contact.html            문의
├── terms.html              이용약관
├── 404.html                없는 페이지
├── sitemap.xml             사이트맵 (example.com → 실제 주소로 교체)
├── robots.txt              로봇 규칙 (Sitemap 주소 교체)
├── assets/favicon.svg      파비콘
├── tools/set-domain.py     배포 주소 일괄 반영 스크립트
└── guides/
    ├── index.html              가이드 목록
    ├── electricity.html        전기요금 복지할인
    ├── gas.html                도시가스 요금 경감
    ├── telecom.html            통신비 35% 감면
    ├── car-tax.html            자동차 취득세·자동차세·개별소비세
    ├── transport.html          고속도로·지하철·주차·철도
    ├── assistive-devices.html  보조공학기기 지원
    ├── personal-budget.html    장애인 개인예산제 (2026 참여 34곳 목록)
    ├── multi-child.html        다자녀·대가족 감면
    ├── daejeon-seogu.html      대전 서구 장애인 혜택
    ├── application.html        신청 창구 총정리
    ├── checklist.html          신청 체크리스트 (인쇄용)
    └── faq.html                자주 묻는 질문 20개
```

모든 내부 링크는 **상대 경로**입니다. 하위 폴더(`/repo-name/`)에 배포해도, 파일을 직접 열어도 그대로 동작합니다.

---

## 2. 로컬에서 확인

`index.html`을 브라우저로 열면 바로 동작합니다. 로컬 서버로 보고 싶다면:

```bash
cd welfare-calculator
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

---

## 3. 배포 방법

### GitHub Pages (권장)

이 폴더의 **내용물이 저장소 루트**가 되도록 올려야 합니다(하위 폴더에 두면 Pages가 인식하지 못합니다).

```bash
cd welfare-calculator
git init
git add -A
git commit -m "복지계산기 초기 배포"
git branch -M main
git remote add origin https://github.com/<사용자>/<저장소>.git
git push -u origin main
```

그다음 저장소 → **Settings → Pages → Source: Deploy from a branch → Branch: main / (root) → Save**.
1~2분 뒤 `https://<사용자>.github.io/<저장소>/` 에서 열립니다.

### Cloudflare Pages

- 저장소 연결 후 **Root directory** 를 `welfare-calculator`(또는 이 폴더가 있는 경로)로 지정
- **Build command**: 비움 / **Build output directory**: `/` (또는 지정한 루트)
- 프레임워크 preset: None

---

## 4. 배포 직후 반드시 할 일

1. **주소 반영**
   ```bash
   python3 tools/set-domain.py https://실제주소
   ```
   `sitemap.xml`, `robots.txt`의 `https://example.com`이 바뀝니다.
2. **`config.js` 채우기**
   - `contactEmail`: 문의 이메일 (contact.html에 자동 표시. **AdSense 심사에 필요**)
   - `siteUrl`: 배포 주소
   - `ads.showPlaceholders`: 광고 ID를 넣기 전에는 `true`, **심사 신청 전에는 `false`** 권장
3. **광고 코드 넣기** (아래 5번)
4. **AdSense/애드핏 심사 신청** — 사이트맵을 Google Search Console·네이버 서치어드바이저에 제출
5. 승인 후 `ads.txt` 추가 (AdSense가 준 ID 사용)
   ```
   google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
   ```

---

## 5. 광고·제휴 넣는 법 (`config.js` 하나만 수정)

### Google AdSense
```js
ads: {
  adsenseClient: 'ca-pub-0000000000000000',
  adsenseSlots: { top: '1111111111', mid: '2222222222', result: '3333333333' },
  adfitUnits: { top: '', mid: '', result: '' },
  showPlaceholders: false
}
```
전 페이지의 `.ad-slot[data-slot="top|mid|result"]` 위치에 자동 삽입됩니다.
`adsenseSlots`가 비어 있으면 광고를 넣지 않고, `showPlaceholders`가 `true`면 회색 안내 상자가 보입니다.

### 카카오 애드핏
```js
adfitUnits: { top: 'DAN-xxxxxxxxxxxx', mid: '', result: '' }
```
애드핏 스크립트(`//t1.daumcdn.net/kas/static/ba.min.js`)가 자동 삽입됩니다.

### 쿠팡파트너스
```js
affiliate: {
  coupang: {
    enabled: true,
    disclosure: '이 사이트는 쿠팡파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. ...',
    items: [
      { title: '휴대용 경사로', desc: '문턱 5cm용 접이식', price: '가격은 쿠팡에서 확인', href: 'https://link.coupang.com/a/XXXX?subId=webapp01', tag: '이동' }
    ]
  }
}
```
결과 화면 하단에 카드가 생기고, **공정위 고지 문구**가 함께 표시됩니다.

- 쿠팡 링크에는 웹앱 유입을 구분하는 채널 아이디 `webapp01`을 붙입니다. 기존 단축 링크 뒤에는 `?subId=webapp01`을 붙이고, 새 링크는 파트너스 간편 링크 만들기에서 채널 아이디 `webapp01`을 선택해 만듭니다.

### Google Analytics 4
```js
analytics: { ga4: 'G-XXXXXXXXXX' }
```

---

## 6. 계산 로직 위치 (`app.js`)

| 무엇 | 위치 |
| --- | --- |
| 기본 입력값 | `DEFAULTS` |
| 전기요금 한도 | `ELEC` |
| 도시가스 금액 | `GAS` |
| 통신 감면율·한도 | `TELECOM` |
| 자동차 세율·한도 (전기차 정액세·취득세 감면 포함) | `CAR` |
| 교통 감면율 | `TRANSPORT` |
| 보조공학기기 한도·산식 | `ASSISTIVE` |
| 개인예산제 참여 지역 | `PERSONAL_BUDGET_2026` |
| 시·군·구 목록 | `REGIONS` |
| 계산 본체 | `calc(input)` |

금액이 바뀌면 위 상수만 고치면 계산기와 안내 문구에 함께 반영됩니다.
가이드 본문 금액은 각 `guides/*.html`을 직접 수정해야 합니다.

### 계산 규칙 요약
- 전기: 기타 계절 9개월 + 여름철(7~9월 청구분) 3개월, 실제 요금이 한도보다 적으면 요금만큼
- 도시가스: 동절기(12~3월) 4개월 + 그 외 8개월, 자격 중 최대 한 가지
- 통신: 이동전화 35%(한도 없음) / 수급자·차상위 감면과 비교해 유리한 쪽 + 인터넷 30% + 유선 50%
- 자동차: 심한 장애 + 2,000cc 이하 + 1대일 때 취득세·자동차세·개별소비세(500만 한도)
- 전기차(EV): ① 7~10인승 전기승용·15인승 이하 승합·1톤 이하 화물은 배기량 제한 없이 취득세·자동차세 전액 면제 + (승용은) 개별소비세 500만 원 한도 면제. ② 6인승 이하 일반 전기승용은 개별소비세 500만 원 한도 면제(개별소비세법 제18조, 일반 전기차 300만 원 감면과 중복 안 함)와 일반 전기차 취득세 감면(최대 140만 원 공제)만 합계에 반영하고, 취득세·자동차세 전액 면제 여부는 관할 세무과 확인 안내(자동차세 기본 세액 100,000원 × 1.3 × 차령 경감). ③ 심하지 않은 장애인·차량 없음은 기존과 같이 미해당 처리(전기차 일반 취득세 감면은 참고 안내)
- 보조공학기기: 130만 원 이하 90%, 초과분 95%, 한도 1,500만/2,000만 원 (합계에 넣지 않고 별도 표시)

---

## 7. 기준 금액 출처 (2026년 12월 확인)

| 항목 | 근거 |
| --- | --- |
| 전기 | 한국전력 복지할인 안내(심한 장애 16,000원, 여름철 20,000원) |
| 도시가스 | 산업통상부 고시(장애인 동절기 72,000원, 그 외 9,900원), 한국가스공사 안내 |
| 통신 | 전기통신사업법 시행령, 통신 3사 복지할인 안내(35%·30%·50%) |
| 자동차 | 지방세특례제한법 제17조(2027-12-31까지), 개별소비세법 제18조(500만 한도) |
| 전기차 | 지방세특례제한법 제66조제4항(취득세 140만 원 감면, 2026-12-31까지 취득분), 제17조·시행령 제8조(장애인 감면), 지방세법 제127조(전기차 자동차세 10만 원), 조세특례제한법 제109조(전기차 개별소비세 300만 원 한도), 개별소비세법 제18조(장애인 500만 원 한도) |
| 교통 | 유료도로법 시행령(50%), 보건복지부 공공요금 감면(철도·도시철도), 서구 주차 조례 제5조 |
| 보조공학기기 | 한국장애인고용공단(1,500만/2,000만, 90%·95%) |
| 개인예산제 | 보건복지부·한국장애인개발원 2026 참여 지역 공고 |

금액은 매년 고시·법령으로 바뀝니다. **1년에 한 번(12월)은 위 표를 다시 확인**하세요.

---

## 8. 알아 둘 점

- 이 사이트는 정부·공공기관 공식 사이트가 아닙니다. 각 페이지에 그 사실과 한계를 적어 두었습니다.
- `privacy.html`은 "서버로 개인정보를 보내지 않는다"는 전제로 작성했습니다. 나중에 폼 전송·회원 기능을 붙이면 방침을 고쳐야 합니다.
- AdSense 정책상 **문의 수단(이메일)과 개인정보처리방침**이 필수입니다. `config.js`의 `contactEmail`을 꼭 채우세요.
- 애드센스 승인 전에는 `ads.showPlaceholders: false`로 두는 편이 깔끔합니다.
- 저작권: 직접 작성한 글과 로직은 운영자에게 있습니다. 인용한 제도 정보는 각 기관 자료를 따릅니다.

---

## 9. 확인한 테스트 (2026-12-12)

- 계산 엔진: quickjs로 7개 시나리오 검증(기본값·심하지 않은 장애+수급·다자녀+지역난방·차상위+대가성·차량 구매·2,000cc 초과)
- 2026-12-20 전기차(EV) 시나리오 추가 검증: 일반 전기승용(6인승 이하)·7~10인승/승합/화물 × 올해 구매 체크/미체크 × 심한 장애/심하지 않은 장애/차량 없음, 배기량 숨김·계산·기존 시나리오 회귀
- 문법: 전 페이지 HTML 파싱, `app.js` JS 파싱(esprima)
- 링크: 내부 링크 전수 존재 확인
- 금액 검산: 1,600cc 자동차세 291,200원, 3,000만 원 차량 취득세 1,909,090원, 보조공학 300만 원 → 2,785,000원
