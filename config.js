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
  contactEmail: 'skyapps.help@gmail.com', // 문의 받을 이메일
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
    // 유입 출처 구분: 쿠팡파트너스 채널 아이디 `webapp01`을 붙입니다.
    //  - 기존 단축 링크 뒤에 `?subId=webapp01` 추가
    //  - 새 링크는 partners.coupang.com 간편 링크 만들기에서 채널 아이디 `webapp01` 선택 후 생성
    coupang: {
      enabled: true,
      // 공정거래위원회 추천·보증 심사지침에 따른 대가 관계 고지 문구입니다. 지우지 마세요.
      disclosure:
        '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.',
      items: [
        {
          title: '휴대용 경사로 (차량·계단용 접이식)',
          desc: '차에 실어 두고 계단이나 높은 문턱을 넘을 때 쓰는 접이식 경사판. 접으면 부피가 작아집니다.',
          price: '159,000원 (정가 198,750원, 20% 할인)',
          href: 'https://link.coupang.com/a/jpYqRIMteS?subId=webapp01',
          tag: '이동'
        },
        {
          title: '문턱 경사대 (1~7cm, 2개입)',
          desc: '집 안 문턱·화장실 턱처럼 낮은 높이를 없애는 고경도 경사대. 휠체어와 로봇청소기가 함께 지나갈 수 있습니다.',
          price: '22,800원 (정가 33,000원, 30% 할인)',
          href: 'https://link.coupang.com/a/jpYsZFIPU4?subId=webapp01',
          tag: '이동'
        },
        {
          title: '충전식 LED 센서등 (모션감지, 부착형)',
          desc: '밤에 복도나 화장실로 갈 때 손대지 않아도 켜지는 충전식 센서등. 콘센트 없이 붙여 씁니다.',
          price: '6,630원 (정가 13,000원, 49% 할인)',
          href: 'https://link.coupang.com/a/jpYuCngvsW?subId=webapp01',
          tag: '생활'
        }
      ]
    }
  },

  analytics: {
    // Google Analytics 4 측정 ID (예: 'G-XXXXXXXXXX'). 비우면 삽입하지 않습니다.
    // 실제 태그는 각 페이지 <head>에 고정 삽입되어 있고, 여기 값은 참고용입니다.
    ga4: 'G-KHGJPR4GH3'
  }
};
