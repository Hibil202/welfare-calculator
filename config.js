/**
 * 사이트 설정 파일
 * ------------------------------------------------------------------
 * 광고·제휴·통계 코드는 모두 이 파일에서만 관리합니다.
 * 값을 비워 두면 해당 영역은 '자리 표시자'로만 보이고 실제 광고는 뜨지 않습니다.
 * (자리 표시자까지 숨기려면 showPlaceholders 를 false 로 바꾸세요.
 *  AdSense 심사를 받을 때는 false 를 권장합니다.)
 */
window.SITE_CONFIG = {
  siteName: '복지계산기',
  siteUrl: '', // 배포 후 주소 입력 (예: https://welfare-calculator.pages.dev)
  contactEmail: 'skysong90@gmail.com', // 문의 받을 이메일
  dataAsOf: '2026-12',

  ads: {
    // 1) Google AdSense — 승인 후 slots 를 채우면 전 영역에 광고가 삽입됩니다.
    adsenseClient: 'ca-pub-6357760379773666', // 사이트 소유권 확인 완료용 게시자 ID
    adsenseSlots: {
      top: '', // 예: '1234567890'
      mid: '',
      result: ''
    },

    // 2) 카카오 애드핏 — 단위 ID(DAN-xxxx)를 넣으면 애드핏 스크립트가 삽입됩니다.
    adfitUnits: {
      top: '',
      mid: '',
      result: ''
    },

    // 광고가 설정되기 전에 회색 '광고 영역' 상자를 보여줄지 여부
    showPlaceholders: false
  },

  affiliate: {
    // 쿠팡파트너스 — enabled: true 로 바꾸고 상품을 채우면 결과 하단에 노출됩니다.
    // 링크에 본인 파트너스 ID를 넣은 쿠팡 링크를 그대로 붙여넣으면 됩니다.
    coupang: {
      enabled: false,
      // 공정거래위원회 추천·보증 심사지침에 따른 대가 관계 고지 문구입니다. 지우지 마세요.
      disclosure:
        '이 사이트는 쿠팡파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. 상품 가격과 배송 정보는 쿠팡에서 확인하세요.',
      items: [
        // {
        //   title: '휴대용 경사로 (문턱 5cm)',
        //   desc: '외출할 때 차량·현관 문턱을 넘는 데 쓰는 접이식 경사로',
        //   price: '가격은 쿠팡에서 확인',
        //   href: 'https://link.coupang.com/a/XXXXXXX',
        //   tag: '이동'
        // }
      ]
    }
  },

  analytics: {
    // Google Analytics 4 측정 ID (예: 'G-XXXXXXXXXX'). 비우면 삽입하지 않습니다.
    ga4: ''
  }
};
