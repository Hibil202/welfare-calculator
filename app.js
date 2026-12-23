/**
 * 복지계산기 — 계산 엔진 + 화면
 * ------------------------------------------------------------------
 * 1) DATA : 지역·제도 기준값 (2026년 12월 확인)
 * 2) calc() : 입력값 → 항목별 감면액 계산 (화면과 분리되어 테스트 가능)
 * 3) init() : 폼 연결, 저장, 결과 렌더링, 광고·제휴 삽입
 */
(function (global) {
  'use strict';

  /* ================================================================
     1. 기준 데이터
     ================================================================ */

  // 전국 시·도 및 시·군·구 (2026년 기준)
  var REGIONS = {
    서울특별시: ['종로구', '중구', '용산구', '성동구', '광진구', '동대문구', '중랑구', '성북구', '강북구', '도봉구', '노원구', '은평구', '서대문구', '마포구', '양천구', '강서구', '구로구', '금천구', '영등포구', '동작구', '관악구', '서초구', '강남구', '송파구', '강동구'],
    부산광역시: ['중구', '서구', '동구', '영도구', '부산진구', '동래구', '남구', '북구', '해운대구', '사하구', '금정구', '강서구', '연제구', '수영구', '사상구', '기장군'],
    대구광역시: ['중구', '동구', '서구', '남구', '북구', '수성구', '달서구', '달성군', '군위군'],
    인천광역시: ['제물포구', '영종구', '미추홀구', '연수구', '남동구', '부평구', '계양구', '서해구', '검단구', '강화군', '옹진군'],
    대전광역시: ['동구', '중구', '서구', '유성구', '대덕구'],
    울산광역시: ['중구', '남구', '동구', '북구', '울주군'],
    세종특별자치시: ['세종시'],
    경기도: ['수원시', '고양시', '용인시', '성남시', '부천시', '화성시', '안산시', '남양주시', '안양시', '평택시', '시흥시', '파주시', '의정부시', '김포시', '광주시', '광명시', '군포시', '하남시', '오산시', '이천시', '안성시', '구리시', '포천시', '양주시', '동두천시', '과천시', '여주시', '양평군', '가평군', '연천군'],
    강원특별자치도: ['춘천시', '원주시', '강릉시', '동해시', '태백시', '속초시', '삼척시', '홍천군', '횡성군', '영월군', '평창군', '정선군', '철원군', '화천군', '양구군', '인제군', '고성군', '양양군'],
    충청북도: ['청주시', '충주시', '제천시', '보은군', '옥천군', '영동군', '증평군', '진천군', '괴산군', '음성군', '단양군'],
    충청남도: ['천안시', '공주시', '보령시', '아산시', '서산시', '논산시', '계룡시', '당진시', '금산군', '부여군', '서천군', '청양군', '홍성군', '예산군', '태안군'],
    전북특별자치도: ['전주시', '군산시', '익산시', '정읍시', '남원시', '김제시', '완주군', '진안군', '무주군', '장수군', '임실군', '순창군', '고창군', '부안군'],
    전남광주통합특별시: ['동구', '서구', '남구', '북구', '광산구', '목포시', '여수시', '순천시', '나주시', '광양시', '담양군', '곡성군', '구례군', '고흥군', '보성군', '화순군', '장흥군', '강진군', '해남군', '영암군', '무안군', '함평군', '영광군', '장성군', '완도군', '진도군', '신안군'], // 2026-07-01 광주광역시+전라남도 통합
    경상북도: ['포항시', '경주시', '김천시', '안동시', '구미시', '영주시', '영천시', '상주시', '문경시', '경산시', '의성군', '청송군', '영양군', '영덕군', '청도군', '고령군', '성주군', '칠곡군', '예천군', '봉화군', '울진군', '울릉군'],
    경상남도: ['창원시 의창구', '창원시 성산구', '창원시 마산합포구', '창원시 마산회원구', '창원시 진해구', '진주시', '통영시', '사천시', '김해시', '밀양시', '거제시', '양산시', '의령군', '함안군', '창녕군', '고성군', '남해군', '하동군', '산청군', '함양군', '거창군', '합천군'],
    제주특별자치도: ['제주시', '서귀포시']
  };

  // 2026-07-01 행정구역 개편 전에 저장해 둔 지역을 새 이름으로 옮긴다
  var OLD_SIDO = { 광주광역시: '전남광주통합특별시', 전라남도: '전남광주통합특별시' };
  var OLD_INCHEON = { 중구: '제물포구', 동구: '제물포구', 서구: '서해구' };
  function migrateRegion(data) {
    if (OLD_SIDO[data.sido]) data.sido = OLD_SIDO[data.sido];
    if (data.sido === '인천광역시' && OLD_INCHEON[data.sigungu]) data.sigungu = OLD_INCHEON[data.sigungu];
    return data;
  }

  // 2026년 장애인 개인예산제 시범사업(3차년도) 참여 지역 — 한국장애인개발원 2026년 참여자 모집 공고
  var PERSONAL_BUDGET_2026 = [
    '서울특별시 강북구', '서울특별시 관악구', '서울특별시 도봉구', '서울특별시 은평구', '서울특별시 중랑구',
    '부산광역시 금정구', '대구광역시 달성군', '인천광역시 계양구', '전남광주통합특별시 남구', '전남광주통합특별시 서구',
    '대전광역시 동구', '대전광역시 대덕구', '대전광역시 서구', '대전광역시 중구',
    '울산광역시 울주군', '세종특별자치시 세종시',
    '경기도 남양주시', '경기도 시흥시', '경기도 연천군',
    '강원특별자치도 강릉시', '강원특별자치도 춘천시', '충청북도 청주시', '충청남도 예산군',
    '전북특별자치도 고창군', '전북특별자치도 익산시',
    '전남광주통합특별시 광양시', '전남광주통합특별시 나주시', '전남광주통합특별시 담양군', '전남광주통합특별시 영암군', '전남광주통합특별시 해남군',
    '경상북도 구미시', '경상남도 창원시 마산회원구', '경상남도 창원시 마산합포구',
    '제주특별자치도 제주시'
  ];

  // 장애 유형
  var DISABILITY_TYPES = ['지체장애', '뇌병변장애', '시각장애', '청각장애', '언어장애', '지적장애', '자폐성장애', '정신장애', '신장장애', '심장장애', '호흡기장애', '간장애', '안면장애', '장루·요루장애', '뇌전증장애', '기타'];

  // 가구 유형
  var HOUSEHOLDS = [
    { value: 'general', label: '일반 가구' },
    { value: 'basic', label: '기초생활수급 (생계·의료급여)' },
    { value: 'housing', label: '기초생활수급 (주거급여)' },
    { value: 'education', label: '기초생활수급 (교육급여)' },
    { value: 'near_poor', label: '차상위계층' },
    { value: 'multi', label: '다자녀 (자녀 3명 이상)' }
  ];

  // 전기요금 복지할인 (한전, 2026년 기준 / 여름철 = 7~9월 청구분)
  var ELEC = {
    severe: { capO: 16000, capS: 20000, label: '장애의 정도가 심한 장애인' },
    basic: { capO: 16000, capS: 20000, label: '생계·의료급여 수급자' },
    housing: { capO: 10000, capS: 12000, label: '주거급여 수급자' },
    education: { capO: 10000, capS: 12000, label: '교육급여 수급자' },
    near_poor: { capO: 8000, capS: 10000, label: '차상위계층' },
    multi: { pct: 0.3, capO: 16000, capS: 16000, label: '다자녀·대가족 30%' }
  };

  // 도시가스 요금 경감 (산업통상부 고시 기준, 원/월)
  var GAS = {
    severe: { winter: 72000, other: 9900, cook: 1680, label: '장애의 정도가 심한 장애인' },
    basic: { winter: 148000, winterVoucher: 86000, other: 9900, cook: 1680, label: '생계·의료급여 수급자' },
    housing: { winter: 148000, winterVoucher: 86000, other: 4950, cook: 840, label: '주거급여 수급자' },
    education: { winter: 148000, winterVoucher: 86000, other: 2470, cook: 420, label: '교육급여 수급자' },
    near_poor: { winter: 148000, winterVoucher: 86000, other: 4950, cook: 840, label: '차상위계층' },
    multi: { winter: 18000, winterVoucher: 18000, other: 2470, cook: 420, label: '다자녀가구' }
  };

  // 통신요금 감면 (전기통신사업법 시행령 / 통신 3사 안내)
  var TELECOM = {
    disabledRate: 0.35, // 이동전화 35%, 한도 없음
    internetRate: 0.3, // 초고속인터넷 30%
    landlineRate: 0.5, // 시내전화 통화료 50%
    basicBase: 28600, // 생계·의료급여: 기본감면 28,600원
    basicRestRate: 0.5,
    basicCap: 36850,
    housingBase: 12100, // 주거·교육급여·차상위: 기본감면 12,100원
    housingRestRate: 0.35,
    housingCap: 23650
  };

  // 자동차 관련 (2026년)
  var YEAR = new Date().getFullYear();
  var CAR = {
    acqRate: 0.07, // 취득세 7% (과세표준 = 차량가격 ÷ 1.1)
    acqRateVan: 0.05, // 비영업용 승합·화물 취득세 5%
    istexRate: 0.05, // 개별소비세 5%
    istexCap: 5000000,
    eduRate: 0.3, // 교육세 = 개별소비세의 30%
    eduCap: 1500000,
    evTaxBase: 100000, // 전기차 비영업용 승용 자동차세 (지방세법 제127조)
    // 일반 전기차 취득세 감면 한도 (지방세특례제한법 제66조④). 2026년 취득분 140만 원.
    // 2027년 90만 원·2028~2029년 70만 원은 2026-12-21 국회 행안위를 통과한 개정안 기준 — 확정되면 evAcqNote 문구를 고칠 것
    evAcqCap: YEAR <= 2026 ? 1400000 : YEAR === 2027 ? 900000 : 700000,
    evAcqNote: YEAR <= 2026 ? '2026년 12월 31일까지 취득분. 2027년 취득분은 90만 원으로 줄이는 개정안이 국회 심의 중' : '2026년 12월 국회 개정안 기준. 등록 전 관할 세무과에 확인 필요',
    taxRates: [
      { max: 1000, rate: 80 },
      { max: 1600, rate: 140 },
      { max: Infinity, rate: 200 }
    ],
    localEduRate: 0.3
  };
  var EV_CAP = CAR.evAcqCap / 10000 + '만 원';

  // 교통 감면
  var TRANSPORT = {
    tollRate: 0.5, // 고속도로 통행료 50%
    parkingRate: 0.5, // 공영주차장 50% (지자체 조례, 대전 서구 50%)
    subwayRate: 1, // 도시철도 전액
    railSevere: 0.5, // KTX·새마을·무궁화·통근 50%
    railMild: 0.3 // KTX·새마을 주중 30%(무궁화·통근은 50%)
  };

  // 보조공학기기 (한국장애인고용공단)
  var ASSISTIVE = {
    capNormal: 15000000,
    capSevere: 20000000,
    baseLimit: 1300000,
    baseRate: 0.9,
    excessRate: 0.95
  };

  var DEFAULTS = {
    severity: 'severe',
    dtype: '지체장애',
    sido: '대전광역시',
    sigungu: '서구',
    household: 'general',
    family5: false,
    energyVoucher: false,
    heating: 'citygas',
    tenure: 'own',
    elecOther: 40000,
    elecSummer: 65000,
    gasWinter: 90000,
    gasOther: 30000,
    mobile: 55000,
    internet: 25000,
    landline: 0,
    car: 'none',
    evType: 'general', // 'general' = 일반 전기승용(6인승 이하), 'multi' = 7~10인승 전기승용·15인승 이하 승합·1톤 이하 화물
    carCc: 1600,
    carAge: 1,
    carPrice: 30000000,
    buyingCar: false,
    tollMonthly: 0,
    parkingMonthly: 0,
    subwayMonthly: 0,
    railYearly: 0,
    assistivePlan: false,
    assistivePrice: 3000000
  };

  /* ================================================================
     2. 계산
     ================================================================ */

  function won(n) {
    if (!isFinite(n) || n <= 0) return 0;
    return Math.round(n / 10) * 10; // 10원 단위 반올림
  }

  function num(v) {
    var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.-]/g, ''));
    return isFinite(n) && n > 0 ? n : 0;
  }

  function pickMax(list) {
    var best = null;
    for (var i = 0; i < list.length; i++) {
      if (!best || list[i].value > best.value) best = list[i];
    }
    return best;
  }

  function carTaxRate(cc) {
    for (var i = 0; i < CAR.taxRates.length; i++) {
      if (cc <= CAR.taxRates[i].max) return CAR.taxRates[i].rate;
    }
    return 200;
  }

  function ageReduction(age) {
    if (!(age > 2)) return 0;
    return Math.min(0.5, (age - 2) * 0.05);
  }

  // 전기차 비영업용 승용 자동차세 = 100,000원 × 1.3(지방교육세 30%). 차령 경감은 배기량 과세 승용차만(지방세법 제127조 1항 2호)
  function evCarTax() {
    return won(CAR.evTaxBase * (1 + CAR.localEduRate));
  }

  function assistiveSupport(price, severe) {
    price = num(price);
    if (price <= 0) return 0;
    var support = price <= ASSISTIVE.baseLimit
      ? price * ASSISTIVE.baseRate
      : ASSISTIVE.baseLimit * ASSISTIVE.baseRate + (price - ASSISTIVE.baseLimit) * ASSISTIVE.excessRate;
    var cap = severe ? ASSISTIVE.capSevere : ASSISTIVE.capNormal;
    return won(Math.min(support, cap));
  }

  function isPersonalBudgetRegion(sido, sigungu) {
    return PERSONAL_BUDGET_2026.indexOf(sido + ' ' + sigungu) !== -1;
  }

  function calc(input) {
    var i = Object.assign({}, DEFAULTS, input || {});
    var severe = i.severity === 'severe';
    var household = i.household;
    var items = [];
    var offs = [];

    /* ---------- 2-1. 전기요금 ---------- */
    (function electricity() {
      var billO = num(i.elecOther), billS = num(i.elecSummer);
      var cands = [];
      if (severe) cands.push({ key: 'severe', tier: ELEC.severe, value: ELEC.severe.capO + ELEC.severe.capS });
      if (household !== 'multi' && ELEC[household]) cands.push({ key: household, tier: ELEC[household], value: ELEC[household].capO + ELEC[household].capS });
      if (household === 'multi') cands.push({ key: 'multi', tier: ELEC.multi, value: 32000 });
      if (i.family5 && household !== 'multi') cands.push({ key: 'family5', tier: ELEC.multi, value: 31000 });

      var best = pickMax(cands);
      if (!best) {
        offs.push({ id: 'elec', title: '전기요금 복지할인', reason: '장애의 정도가 심한 장애인, 기초생활수급, 차상위, 다자녀(3자녀 이상)·5인 이상 가구 중 하나에 해당할 때 받을 수 있습니다.' });
      } else {
        var t = best.tier;
        var dO = t.pct ? Math.min(t.capO, billO * t.pct) : Math.min(t.capO, billO);
        var dS = t.pct ? Math.min(t.capS, billS * t.pct) : Math.min(t.capS, billS);
        var annual = won(dO * 9 + dS * 3);
        var capped = (t.pct ? billO * t.pct < t.capO : billO < t.capO) || (t.pct ? billS * t.pct < t.capS : billS < t.capS);
        items.push({
          id: 'elec',
          group: 'monthly',
          title: '전기요금 복지할인',
          amount: won((dO * 9 + dS * 3) / 12),
          annual: annual,
          status: 'on',
          meta: t.label + ' · 주택용',
          detail: (t.pct
            ? '기타 계절 요금의 30%(월 최대 16,000원) + 여름철 요금의 30%(월 최대 16,000원)'
            : '기타 계절 월 ' + fmt(t.capO) + '원 + 여름철(7~9월 청구분) 월 ' + fmt(t.capS) + '원 한도') +
            (capped ? ' · 입력한 요금이 한도보다 적어 요금만큼만 할인' : ''),
          apply: [
            { name: '한전 사이버지점', url: 'https://cyber.kepco.co.kr' },
            { name: '고객센터 123', url: '' }
          ],
          where: '신청: 한전 고객센터 123 또는 사이버지점 · 복지로',
          guide: 'guides/electricity.html'
        });

        // 기초·차상위 + 다자녀·대가족 중복 적용(한전 안내 기준)
        if (i.family5 && ['basic', 'housing', 'education', 'near_poor'].indexOf(household) !== -1) {
          var aO = Math.min(16000, billO * 0.3), aS = Math.min(16000, billS * 0.3);
          if (aO + aS > 0) {
            items.push({
              id: 'elec_multi',
              group: 'monthly',
              title: '전기요금 다자녀·대가족 추가 할인',
              amount: won((aO * 9 + aS * 3) / 12),
              annual: won(aO * 9 + aS * 3),
              status: 'partial',
              meta: '5인 이상 가구 · 기초·차상위와 중복',
              detail: '요금의 30%, 월 최대 16,000원 (기초·차상위에 한해 중복 적용)',
              apply: [{ name: '한전 123', url: '' }],
              where: '중복 적용 여부는 한전 상담으로 확인',
              guide: 'guides/electricity.html'
            });
          }
        }
      }
    })();

    /* ---------- 2-2. 도시가스·지역난방 ---------- */
    (function gas() {
      if (i.heating === 'none') {
        offs.push({ id: 'gas', title: '도시가스 요금 경감', reason: '도시가스를 사용하지 않는 가구(LPG·전기 난방 등)는 대상이 아닙니다.' });
        return;
      }
      var cands = [];
      if (severe) cands.push({ key: 'severe', tier: GAS.severe, value: GAS.severe.winter + GAS.severe.other });
      if (GAS[household]) cands.push({ key: household, tier: GAS[household], value: GAS[household].winter + GAS[household].other });
      var best = pickMax(cands);
      if (!best) {
        offs.push({ id: 'gas', title: '도시가스 요금 경감', reason: '심한 장애인, 기초생활수급, 차상위, 다자녀가구 중 하나에 해당할 때 받을 수 있습니다. 심하지 않은 장애인은 이 항목 대상이 아닙니다.' });
        return;
      }
      var t = best.tier;

      if (i.heating === 'district') {
        var cook = t.cook;
        items.push({
          id: 'gas',
          group: 'monthly',
          title: '지역난방 취사용 가스 할인',
          amount: won(cook),
          annual: won(cook * 12),
          status: 'partial',
          meta: t.label + ' · 지역난방 세대',
          detail: '지역난방은 난방 요금 경감 대상이 아니고, 취사용(가스레인지) 사용요금만 월 최대 ' + fmt(cook) + '원 할인',
          apply: [{ name: '지역난방공사', url: 'https://www.kdhc.co.kr' }],
          where: '신청: 주민센터 또는 정부24',
          guide: 'guides/gas.html'
        });
        return;
      }

      var winterCap = (i.energyVoucher && t.winterVoucher) ? t.winterVoucher : t.winter;
      var billW = num(i.gasWinter), billO = num(i.gasOther);
      var dW = Math.min(winterCap, billW), dO = Math.min(t.other, billO);
      var annual = won(dW * 4 + dO * 8);
      items.push({
        id: 'gas',
        group: 'monthly',
        title: '도시가스 요금 경감',
        amount: won((dW * 4 + dO * 8) / 12),
        annual: annual,
        status: 'on',
        meta: t.label + (i.energyVoucher && t.winterVoucher ? ' · 에너지바우처 수급' : ''),
        detail: '동절기(12~3월) 월 최대 ' + fmt(winterCap) + '원 + 그 외 달 월 최대 ' + fmt(t.other) + '원 (기본요금 제외 사용요금에 적용)',
        note: '입력한 월 요금이 한도보다 적으면 요금만큼만 할인됩니다.',
        apply: [
          { name: '정부24', url: 'https://www.gov.kr' },
          { name: '복지로', url: 'https://www.bokjiro.go.kr' }
        ],
        where: '신청: 주민센터·정부24·도시가스사',
        guide: 'guides/gas.html'
      });
    })();

    /* ---------- 2-3. 통신요금 ---------- */
    (function telecom() {
      var mobile = num(i.mobile), internet = num(i.internet), landline = num(i.landline);
      var cands = [];
      var disabledAny = true; // 등록 장애인이면 정도와 무관하게 이동전화 35%
      if (disabledAny) cands.push({ key: 'disabled', label: '장애인 35%', value: mobile * TELECOM.disabledRate });
      if (household === 'basic') {
        var b = Math.min(mobile, Math.min(TELECOM.basicBase + Math.max(0, mobile - TELECOM.basicBase) * TELECOM.basicRestRate, TELECOM.basicCap));
        cands.push({ key: 'basic', label: '생계·의료급여 감면', value: b });
      }
      if (['housing', 'education', 'near_poor'].indexOf(household) !== -1) {
        var h = Math.min(mobile, Math.min(TELECOM.housingBase + Math.max(0, mobile - TELECOM.housingBase) * TELECOM.housingRestRate, TELECOM.housingCap));
        cands.push({ key: 'housing', label: '주거·교육급여·차상위 감면', value: h });
      }
      var best = pickMax(cands);
      var mobileDiscount = best ? best.value : 0;

      var internetDiscount = 0, landlineDiscount = 0;
      if ((disabledAny || household === 'basic') && internet > 0) internetDiscount = internet * TELECOM.internetRate;
      if (disabledAny && landline > 0) landlineDiscount = landline * TELECOM.landlineRate;

      var monthly = mobileDiscount + internetDiscount + landlineDiscount;
      if (mobile + internet + landline <= 0) {
        offs.push({ id: 'telecom', title: '통신요금 감면', reason: '월 통신요금을 입력하면 감면액을 계산합니다.' });
        return;
      }
      var parts = [];
      if (mobileDiscount > 0) parts.push('휴대폰 ' + fmt(Math.round(mobile)) + '원의 ' + (best.key === 'disabled' ? '35%' : '감면 기준') + ' → ' + fmt(won(mobileDiscount)) + '원');
      if (internetDiscount > 0) parts.push('인터넷 30% → ' + fmt(won(internetDiscount)) + '원');
      if (landlineDiscount > 0) parts.push('유선 통화료 50% → ' + fmt(won(landlineDiscount)) + '원');

      items.push({
        id: 'telecom',
        group: 'monthly',
        title: '통신요금 감면',
        amount: won(monthly),
        annual: won(monthly * 12),
        status: 'on',
        meta: (best ? best.label : '장애인 감면') + ' · 이동전화 1회선 기준',
        detail: parts.join(' + '),
        note: '복지할인은 자격이 여러 개여도 한 가지만 적용됩니다. 인터넷·TV는 다른 할인과 중복되지 않습니다.',
        apply: [
          { name: 'ARS 1523', url: '' },
          { name: '복지로', url: 'https://www.bokjiro.go.kr' }
        ],
        where: '신청: 통신사 114·대리점·주민센터·복지로',
        guide: 'guides/telecom.html'
      });
      if (['청각장애', '언어장애'].indexOf(i.dtype) !== -1) {
        items.push({
          id: 'telecom_text',
          group: 'monthly',
          title: '청각·언어장애 문자이용료 70%',
          amount: 0,
          annual: 0,
          status: 'partial',
          meta: '청각·언어장애 선택 특례',
          detail: '국내통화료 감면 대신 문자이용료를 70% 감면받을 수 있습니다(한 가지 선택).',
          apply: [{ name: '통신사 114', url: '' }],
          where: '신청: 통신사 고객센터'
        });
      }
    })();

    /* ---------- 2-4. 자동차 세금 ---------- */
    (function vehicle() {
      var isEv = i.car === 'ev';
      var isEvMulti = isEv && i.evType === 'multi'; // 7~10인승 전기승용·15인승 이하 승합·1톤 이하 화물
      var cc = num(i.carCc) || 1600;
      var age = num(i.carAge) || 1;
      var baseTax = cc * carTaxRate(cc);
      var iceTaxYear = won(baseTax * (1 - ageReduction(num(i.carAge))) * (1 + CAR.localEduRate)); // 자동차세 + 지방교육세
      var evTaxYear = evCarTax(); // 전기차 정액 100,000원 + 지방교육세 30%
      var taxYear = isEv ? evTaxYear : iceTaxYear;
      var price = num(i.carPrice);
      var acqStd = price / 1.1; // 과세표준(부가세 제외)
      var acqTax = won(acqStd * CAR.acqRate);
      var acqTaxVanTruck = won(acqStd * CAR.acqRateVan); // 비영업용 승합·화물 5%
      var evAcqDiscount = won(Math.min(acqTax, CAR.evAcqCap)); // 일반 전기차 취득세 감면(최대 140만 원 공제)
      var istexRaw = acqStd * CAR.istexRate;
      var istex = won(Math.min(istexRaw, CAR.istexCap));
      var istexEdu = won(Math.min(istexRaw * CAR.eduRate, CAR.eduCap));
      var agePct = Math.round(ageReduction(num(i.carAge)) * 100);

      if (i.car === 'none') {
        offs.push({ id: 'car', title: '자동차 취득세·자동차세·개별소비세 면제', reason: '차량이 없으면 해당 없음. 2,000cc 이하 승용차나 7~10인승 승용·15인승 이하 승합·1톤 이하 화물(전기차 포함)을 마련하면 1대에 한해 면제됩니다.' });
        offs.push({ id: 'car_age', title: '차량 구입 시 세금', reason: '차량 미보유' });
        return;
      }

      if (!severe) {
        offs.push({
          id: 'car',
          title: '자동차 취득세·자동차세·개별소비세 면제',
          reason: '장애의 정도가 심한 장애인만 대상입니다. 심하지 않은 장애는 이 세 가지 감면을 받을 수 없습니다.' +
            (isEv ? ' 다만 전기차라면 장애 정도와 관계없이 일반 전기차 취득세 감면(최대 ' + EV_CAP + ' 공제, ' + CAR.evAcqNote + ')을 받을 수 있습니다.' : ''),
          amountText: '연 ' + fmt(taxYear) + '원 납부 예상'
        });
        return;
      }

      if (i.car === 'over') {
        offs.push({
          id: 'car',
          title: '자동차 취득세·자동차세 면제',
          reason: '배기량 2,000cc 초과 승용차는 대상이 아닙니다(7~10인승 승용·15인승 이하 승합·1톤 이하 화물은 배기량 제한 없음). 전기차는 차량 선택에서 "전기차 (EV)"를 골라 주세요.',
          amountText: '연 ' + fmt(taxYear) + '원 납부 예상'
        });
        return;
      }

      if (isEvMulti) {
        // 7~10인승 전기승용·15인승 이하 승합·1톤 이하 화물 — 정원·적재량 기준이라 배기량과 무관하게 전액 면제
        items.push({
          id: 'car_tax',
          group: 'yearly',
          title: '자동차세 면제',
          amount: 0,
          annual: evTaxYear,
          status: 'on',
          meta: '심한 장애인 명의 또는 가족 공동명의 1대 · 전기차',
          detail: '전기차 비영업용 자동차세 100,000원 × 1.3(지방교육세 30%) = 연 ' + fmt(evTaxYear) + '원',
          note: '7~10인승 승용·15인승 이하 승합·1톤 이하 화물은 정원·적재량 기준이라 배기량이 없는 전기차도 전액 면제 대상입니다. 면제 기한은 2027년 12월 31일 등록분까지입니다.',
          apply: [
            { name: '위택스', url: 'https://www.wetax.go.kr' },
            { name: '차량등록사업소', url: '' }
          ],
          where: '신청: 시·군·구 차량등록사업소(세무과)',
          guide: 'guides/car-tax.html'
        });

        items.push({
          id: 'car_acq',
          group: 'once',
          title: '취득세 면제',
          amount: i.buyingCar ? acqTax : 0,
          annual: 0,
          once: acqTax,
          status: i.buyingCar ? 'on' : 'partial',
          meta: '차량 구입가 ' + fmt(price) + '원 기준 · 전기차',
          detail: '과세표준(차량가격 ÷ 1.1)의 7% = ' + fmt(acqTax) + '원 (7~10인승 승용 기준)',
          note: (i.buyingCar ? '등록일부터 1년 안에 팔면 면제받은 취득세를 토해낼 수 있습니다. ' : '올해 차를 살 계획이면 체크하면 연간 합계에 넣어 계산합니다. ') +
            '15인승 이하 승합·1톤 이하 화물은 비영업용 취득세율 5%(' + fmt(acqTaxVanTruck) + '원)가 적용됩니다.',
          apply: [{ name: '차량등록사업소', url: '' }],
          where: '신청: 등록할 때 함께 신청',
          guide: 'guides/car-tax.html'
        });

        items.push({
          id: 'car_istex',
          group: 'once',
          title: '개별소비세·교육세 면제',
          amount: i.buyingCar ? istex + istexEdu : 0,
          annual: 0,
          once: istex + istexEdu,
          status: i.buyingCar ? 'on' : 'partial',
          meta: '장애인 1명당 1대, 개별소비세 500만 원 한도',
          detail: '개별소비세 ' + fmt(istex) + '원 + 교육세 ' + fmt(istexEdu) + '원(개별소비세의 30%)',
          note: '7~10인승 승용 전기차 기준입니다. 15인승 이하 승합·1톤 이하 화물은 원래 개별소비세 과세 대상이 아니어서 개별소비세 면제가 없습니다. ' +
            (i.buyingCar ? '5년 안에 용도를 바꾸거나 팔면 면제세액을 내야 합니다.' : '구입 예정일 때만 합계에 반영됩니다.'),
          apply: [{ name: '관할 세무서', url: '' }]
        });
        return;
      }

      if (isEv) {
        // 일반 전기승용(6인승 이하) — 배기량이 없어 지자체 해석이 갈리는 부분은 확정된 혜택만 합계에 반영
        items.push({
          id: 'car_tax',
          group: 'yearly',
          title: '자동차세 면제 (지자체 확인 필요)',
          amount: 0,
          annual: 0,
          status: 'partial',
          meta: '일반 전기승용(6인승 이하) · 전액 면제 시 연 ' + fmt(evTaxYear) + '원',
          detail: '전기차 자동차세는 연 100,000원 × 1.3(지방교육세 30%) = ' + fmt(evTaxYear) + '원입니다. 지방세특례제한법 제17조는 "배기량 2,000cc 이하" 승용차를 대상으로 해 배기량이 없는 6인승 이하 전기승용차는 지자체에 따라 해석이 다릅니다.',
          note: '심한 장애인이라도 6인승 이하 전기승용차의 자동차세 전액 면제 여부는 관할 시·군·구 세무과에 먼저 확인하세요. 확정되지 않아 합계에는 넣지 않았습니다.',
          apply: [
            { name: '위택스', url: 'https://www.wetax.go.kr' },
            { name: '차량등록사업소', url: '' }
          ],
          where: '신청: 시·군·구 차량등록사업소(세무과)',
          guide: 'guides/car-tax.html'
        });

        items.push({
          id: 'car_acq',
          group: 'once',
          title: '취득세 감면 (일반 전기차)',
          amount: i.buyingCar ? evAcqDiscount : 0,
          annual: 0,
          once: evAcqDiscount,
          status: i.buyingCar ? 'on' : 'partial',
          meta: '차량 구입가 ' + fmt(price) + '원 기준 · 최대 ' + EV_CAP + ' 공제',
          detail: acqTax <= CAR.evAcqCap
            ? '취득세 ' + fmt(acqTax) + '원(과세표준의 7%) — ' + EV_CAP + ' 이하라 일반 전기차 취득세 전액 감면'
            : '취득세 ' + fmt(acqTax) + '원(과세표준의 7%) − ' + EV_CAP + ' 공제 = ' + fmt(evAcqDiscount) + '원 절감',
          note: '배기량 없는 6인승 이하 전기승용차는 장애인 전액 면제 적용 여부를 관할 시·군·구 세무과에 확인하세요. 전액 면제되면 ' + fmt(acqTax) + '원이 됩니다. 위 금액은 일반 전기차 취득세 감면(지방세특례제한법 제66조④, ' + CAR.evAcqNote + ')만 반영한 것입니다.',
          apply: [{ name: '차량등록사업소', url: '' }],
          where: '신청: 등록할 때 함께 신청',
          guide: 'guides/car-tax.html'
        });

        items.push({
          id: 'car_istex',
          group: 'once',
          title: '개별소비세·교육세 면제',
          amount: i.buyingCar ? istex + istexEdu : 0,
          annual: 0,
          once: istex + istexEdu,
          status: i.buyingCar ? 'on' : 'partial',
          meta: '장애인 1명당 1대, 개별소비세 500만 원 한도 · 승용 전기차',
          detail: '개별소비세 ' + fmt(istex) + '원 + 교육세 ' + fmt(istexEdu) + '원(개별소비세의 30%)',
          note: '개별소비세법 제18조에는 배기량·승차정원 제한이 없어 6인승 이하 전기승용차도 500만 원 한도 면제 대상입니다. 일반 전기차 개별소비세 감면(2026년 300만 원 한도)과 중복되지 않아 한도가 더 큰 장애인 면제로 계산했습니다. ' +
            (i.buyingCar ? '5년 안에 용도를 바꾸거나 팔면 면제세액을 내야 합니다.' : '구입 예정일 때만 합계에 반영됩니다.'),
          apply: [{ name: '관할 세무서', url: '' }]
        });
        return;
      }

      items.push({
        id: 'car_tax',
        group: 'yearly',
        title: '자동차세 면제',
        amount: 0,
        annual: taxYear,
        status: 'on',
        meta: '심한 장애인 명의 또는 가족 공동명의 1대',
        detail: cc + 'cc · 차령 ' + (num(i.carAge) || 1) + '년 기준 연 ' + fmt(taxYear) + '원(지방교육세 포함)',
        note: '면제 기한은 2027년 12월 31일 등록분까지입니다. 기한 연장 여부는 그때 확인해야 합니다.',
        apply: [
          { name: '위택스', url: 'https://www.wetax.go.kr' },
          { name: '차량등록사업소', url: '' }
        ],
        where: '신청: 시·군·구 차량등록사업소(세무과)',
        guide: 'guides/car-tax.html'
      });

      items.push({
        id: 'car_acq',
        group: 'once',
        title: '취득세 면제',
        amount: i.buyingCar ? acqTax : 0,
        annual: 0,
        once: acqTax,
        status: i.buyingCar ? 'on' : 'partial',
        meta: '차량 구입가 ' + fmt(price) + '원 기준',
        detail: '과세표준(차량가격 ÷ 1.1)의 7% = ' + fmt(acqTax) + '원',
        note: i.buyingCar ? '등록일부터 1년 안에 팔면 면제받은 취득세를 토해낼 수 있습니다.' : '올해 차를 살 계획이면 체크하면 연간 합계에 넣어 계산합니다.',
        apply: [{ name: '차량등록사업소', url: '' }],
        where: '신청: 등록할 때 함께 신청'
      });

      items.push({
        id: 'car_istex',
        group: 'once',
        title: '개별소비세·교육세 면제',
        amount: i.buyingCar ? istex + istexEdu : 0,
        annual: 0,
        once: istex + istexEdu,
        status: i.buyingCar ? 'on' : 'partial',
        meta: '장애인 1명당 1대, 개별소비세 500만 원 한도',
        detail: '개별소비세 ' + fmt(istex) + '원 + 교육세 ' + fmt(istexEdu) + '원(개별소비세의 30%)',
        note: i.buyingCar ? '5년 안에 용도를 바꾸거나 팔면 면제세액을 내야 합니다.' : '구입 예정일 때만 합계에 반영됩니다.',
        apply: [{ name: '관할 세무서', url: '' }]
      });

      if (cc > 2000 && i.car === 'under') {
        items.push({
          id: 'car_cc_warn',
          group: 'once',
          title: '배기량 확인 필요',
          amount: 0,
          annual: 0,
          status: 'partial',
          meta: '입력한 배기량 ' + cc + 'cc',
          detail: '2,000cc를 넘으면 승용차는 취득세·자동차세·개별소비세 면제 대상이 아닙니다.'
        });
      }
    })();

    /* ---------- 2-5. 교통 ---------- */
    (function transport() {
      var toll = num(i.tollMonthly), parking = num(i.parkingMonthly), subway = num(i.subwayMonthly), rail = num(i.railYearly);

      if (toll > 0) {
        if (i.car === 'over') {
          offs.push({ id: 'toll', title: '고속도로 통행료 50%', reason: '2,000cc 초과 승용차는 통행료 감면 대상이 아닙니다.' });
        } else {
          var d = toll * TRANSPORT.tollRate;
          items.push({
            id: 'toll',
            group: 'monthly',
            title: '고속도로 통행료 50%',
            amount: won(d),
            annual: won(d * 12),
            status: 'on',
            meta: i.car === 'ev' ? '장애인이 승차한 전기차' : '장애인이 승차한 2,000cc 이하 차량',
            detail: '월 ' + fmt(toll) + '원의 50% = ' + fmt(won(d)) + '원',
            note: '장애인 통합복지카드에 하이패스 감면을 등록해야 자동 적용됩니다.',
            apply: [{ name: '고속도로 통행료 홈페이지', url: 'https://www.hipass.co.kr' }],
            where: '신청: 행정복지센터·도로공사 영업소',
            guide: 'guides/transport.html'
          });
        }
      } else {
        offs.push({ id: 'toll', title: '고속도로 통행료 50%', reason: '월 통행료를 입력하면 절감액을 계산합니다.' });
      }

      if (parking > 0) {
        var p = parking * TRANSPORT.parkingRate;
        items.push({
          id: 'parking',
          group: 'monthly',
          title: '공영주차장 주차요금 감면',
          amount: won(p),
          annual: won(p * 12),
          status: 'on',
          meta: i.sido + ' ' + i.sigungu + ' 조례 기준(보통 50%)',
          detail: '월 ' + fmt(parking) + '원의 50% = ' + fmt(won(p)) + '원',
          note: '감면율은 지자체 조례로 정합니다(50~100%). 주차할 때 장애인등록증을 제시하세요.',
          apply: [{ name: '거주지 구청', url: '' }],
          where: '현장에서 장애인등록증 제시',
          guide: 'guides/transport.html'
        });
      } else {
        offs.push({ id: 'parking', title: '공영주차장 감면', reason: '월 주차요금을 입력하면 절감액을 계산합니다.' });
      }

      if (subway > 0) {
        var s = subway * TRANSPORT.subwayRate;
        items.push({
          id: 'subway',
          group: 'monthly',
          title: '도시철도(지하철) 무임',
          amount: won(s),
          annual: won(s * 12),
          status: 'on',
          meta: '등록 장애인 전액 감면',
          detail: '월 ' + fmt(subway) + '원 전액',
          note: '전국호환 교통복지카드(금융카드형 장애인등록증)로 전국 지하철 무임 승차가 됩니다.',
          apply: [{ name: '복지로', url: 'https://www.bokjiro.go.kr' }],
          where: '신청: 주민센터 또는 복지로',
          guide: 'guides/transport.html'
        });
      } else {
        offs.push({ id: 'subway', title: '도시철도 무임', reason: '월 지하철 요금을 입력하면 절감액을 계산합니다.' });
      }

      if (rail > 0) {
        var r = rail * (severe ? TRANSPORT.railSevere : TRANSPORT.railMild);
        items.push({
          id: 'rail',
          group: 'yearly',
          title: '철도(KTX·무궁화 등) 할인',
          amount: 0,
          annual: won(r),
          status: 'on',
          meta: severe ? '심한 장애인 50% (+ 동반 보호자 1인)' : '심하지 않은 장애인 KTX·새마을 주중 30%, 무궁화·통근 50%',
          detail: '연 ' + fmt(rail) + '원의 ' + (severe ? '50%' : '30%') + ' = ' + fmt(won(r)) + '원',
          apply: [{ name: '코레일', url: 'https://www.letskorail.com' }],
          where: '승차권 구입 시 장애인등록증 제시',
          guide: 'guides/transport.html'
        });
      } else {
        offs.push({ id: 'rail', title: '철도 할인', reason: '연간 철도 이용요금을 입력하면 절감액을 계산합니다.' });
      }
    })();

    /* ---------- 2-6. 지원 제도 (현금 절약과 별도) ---------- */
    var supports = [];

    (function assistive() {
      var cap = severe ? ASSISTIVE.capSevere : ASSISTIVE.capNormal;
      var est = assistiveSupport(i.assistivePrice, severe);
      supports.push({
        id: 'assistive',
        title: '보조공학기기 지원',
        amount: i.assistivePlan ? est : 0,
        capText: '1인당 ' + (severe ? '2,000만' : '1,500만') + ' 원 한도',
        status: i.assistivePlan ? 'on' : 'info',
        meta: '한국장애인고용공단 · 근로자·공무원·사업주 신청',
        detail: i.assistivePlan
          ? '구입가 ' + fmt(num(i.assistivePrice)) + '원이면 지원금 약 ' + fmt(est) + '원(본인부담 약 ' + fmt(num(i.assistivePrice) - est) + '원)'
          : '130만 원 이하 90%, 130만 원 초과분 95% 지원. 2년 고용유지 조건.',
        note: '상담·평가 결과에 따라 제품이 달라지거나 지원되지 않을 수 있습니다.',
        apply: [{ name: '장애인서비스신청포털', url: 'https://hub.kead.or.kr/atdvGuid.do' }],
        where: '신청: 공단 지역본부·지사 또는 온라인',
        guide: 'guides/assistive-devices.html'
      });
    })();

    (function personalBudget() {
      var ok = isPersonalBudgetRegion(i.sido, i.sigungu);
      supports.push({
        id: 'personal_budget',
        title: '장애인 개인예산제',
        amount: 0,
        capText: '바우처 급여의 최대 20%',
        status: ok ? 'info_on' : 'info_off',
        meta: i.sido + ' ' + i.sigungu + (ok ? ' · 2026년 시범사업 참여 지역' : ' · 2026년 시범사업 지역 아님'),
        detail: ok
          ? '활동지원·주간활동·방과후활동·발달재활 급여의 일부를 개인예산으로 바꿔 필요한 물건·서비스를 직접 살 수 있습니다. 추가 급여가 아니라 급여의 전환입니다.'
          : '2026년 시범사업은 34개 시·군·구에서 운영합니다. 2027년 4차 지역은 2026년 12월 공모·선정 절차가 진행 중입니다.',
        apply: [
          { name: '한국장애인개발원', url: 'https://www.koddi.or.kr' },
          { name: '복지로', url: 'https://www.bokjiro.go.kr' }
        ],
        where: ok ? '신청: 거주지 읍·면·동 행정복지센터' : '참여 지역 발표 확인',
        guide: 'guides/personal-budget.html'
      });
    })();

    /* ---------- 2-7. 합계 ---------- */
    var notes = [];
    if (i.tenure === 'rent') {
      notes.push('<strong>전세·월세라면</strong> 전기·도시가스 고객번호가 임대인 명의일 수 있습니다. 명의가 다르면 감면 신청이 제한될 수 있으니 관리사무소나 임대인에게 먼저 확인하세요.');
    } else if (i.tenure === 'public') {
      notes.push('<strong>공공임대라면</strong> 경사로·문턱 제거 같은 시설 개선은 관리사무소(LH·지자체)가 담당하는 경우가 많습니다. 감면과 별도로 개선 요청을 접수할 수 있습니다.');
    } else {
      notes.push('<strong>자가 주택이라면</strong> 지자체 조례에 따라 재산세·주민세 감면을 두는 곳이 있습니다. 거주지 구청 세무과에 한 번 확인해 보세요.');
    }
    if (household === 'basic' || household === 'near_poor' || household === 'housing' || household === 'education') {
      notes.push('<strong>에너지바우처</strong>를 함께 받을 수 있는지 확인하세요. 여름철 전기, 겨울철 가스 요금을 별도로 차감해 주는 제도입니다(전기·가스 감면과 별개).');
    }
    if (severe && i.car === 'none') {
      notes.push('<strong>차를 마련할 계획이라면</strong> 2,000cc 이하 승용차 또는 7~10인승 승용·15인승 이하 승합·1톤 이하 화물(전기차 포함)을 고르면 취득세·자동차세·개별소비세 면제 대상이 됩니다. 6인승 이하 전기차는 관할 세무과에 확인하세요.');
    }
    if (severe && i.car === 'ev' && i.evType !== 'multi') {
      notes.push('<strong>6인승 이하 전기승용차라면</strong> 장애인 자동차세·취득세 전액 면제 여부는 관할 시·군·구 세무과에 확인하세요. 합계에는 일반 전기차 취득세 감면(최대 ' + EV_CAP + ' 공제)과 개별소비세 500만 원 한도 면제만 넣었습니다.');
    }

    var monthlyFixed = 0, annualFromMonthly = 0, annualOnly = 0, onceTotal = 0;
    items.forEach(function (it) {
      if (it.group === 'monthly') {
        monthlyFixed += it.amount;
        annualFromMonthly += it.annual;
      } else if (it.group === 'yearly') {
        annualOnly += it.annual;
      } else if (it.group === 'once') {
        onceTotal += it.amount || 0; // 구입 예정일 때만 합계에 반영
      }
    });

    var recurring = annualFromMonthly + annualOnly;
    var annual = recurring + onceTotal;
    var byCategory = { fee: 0, tax: 0, transport: 0 };
    items.forEach(function (it) {
      var v = it.group === 'once' ? (it.amount || 0) : it.annual;
      if (it.id === 'elec' || it.id === 'elec_multi' || it.id === 'gas' || it.id === 'telecom' || it.id === 'telecom_text') byCategory.fee += v;
      else if (it.id.indexOf('car') === 0) byCategory.tax += v;
      else byCategory.transport += v;
    });

    return {
      items: items,
      offs: offs,
      supports: supports,
      notes: notes,
      totals: {
        monthlyFixed: won(monthlyFixed),
        monthlyAvg: won(recurring / 12),
        annual: won(annual),
        annualRecurring: won(recurring),
        once: won(onceTotal),
        byCategory: byCategory
      },
      context: {
        region: i.sido + ' ' + i.sigungu,
        severe: severe,
        personalBudget: isPersonalBudgetRegion(i.sido, i.sigungu)
      }
    };
  }

  /* ================================================================
     3. 화면
     ================================================================ */

  var STORAGE_KEY = 'welfare-calculator-inputs-v1';
  var current = null;

  function fmt(n) {
    var v = Math.round(Number(n) || 0);
    return v.toLocaleString('ko-KR');
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function readForm() {
    var form = $('#calcForm');
    if (!form) return Object.assign({}, DEFAULTS);
    var data = {};
    data.severity = ($('input[name="severity"]:checked', form) || {}).value || DEFAULTS.severity;
    data.dtype = $('#dtype').value;
    data.sido = $('#sido').value;
    data.sigungu = $('#sigungu').value;
    data.household = $('#household').value;
    data.tenure = ($('input[name="tenure"]:checked', form) || {}).value || DEFAULTS.tenure;
    data.family5 = $('#family5').checked;
    data.energyVoucher = $('#energyVoucher').checked;
    data.heating = $('#heating').value;
    ['elecOther', 'elecSummer', 'gasWinter', 'gasOther', 'mobile', 'internet', 'landline', 'tollMonthly', 'parkingMonthly', 'subwayMonthly', 'railYearly', 'carCc', 'carAge', 'carPrice', 'assistivePrice'].forEach(function (k) {
      var el = document.getElementById(k);
      data[k] = el ? num(el.value) : DEFAULTS[k];
    });
    data.car = ($('input[name="car"]:checked', form) || {}).value || DEFAULTS.car;
    data.evType = ($('input[name="evType"]:checked', form) || {}).value || DEFAULTS.evType;
    data.buyingCar = $('#buyingCar') ? $('#buyingCar').checked : false;
    data.assistivePlan = $('#assistivePlan') ? $('#assistivePlan').checked : false;
    return data;
  }

  function itemHtml(it) {
    var isOff = false;
    var amountText;
    if (it.group === 'once') {
      amountText = it.amount ? fmt(it.amount) + '원' : (it.once ? '구입 시 ' + fmt(it.once) + '원' : '—');
    } else if (it.group === 'yearly') {
      amountText = it.annual ? fmt(it.annual) + '원' : '—';
    } else {
      amountText = it.amount ? fmt(it.amount) + '원' : '—';
    }
    var suffix = it.group === 'monthly' ? '<span class="small">/월</span>' : (it.group === 'yearly' ? '<span class="small">/년</span>' : '');
    var badge = it.status === 'on' ? '<span class="badge badge--on">적용</span>'
      : it.status === 'partial' ? '<span class="badge badge--partial">조건부</span>' : '';
    var apply = (it.apply || []).map(function (a) {
      return a.url
        ? '<a href="' + esc(a.url) + '" target="_blank" rel="noopener nofollow">' + esc(a.name) + ' ↗</a>'
        : '<span class="where">' + esc(a.name) + '</span>';
    }).join('');
    return '' +
      '<li class="item' + (isOff ? ' item--off' : '') + '">' +
        '<div class="item-top">' +
          '<p class="item-title">' + esc(it.title) + badge + '</p>' +
          '<p class="item-amount">' + amountText + suffix + '</p>' +
        '</div>' +
        (it.meta ? '<p class="item-meta">' + esc(it.meta) + '</p>' : '') +
        (it.detail ? '<p class="item-detail">' + esc(it.detail) + '</p>' : '') +
        (it.note ? '<p class="item-note">' + esc(it.note) + '</p>' : '') +
        (it.where || apply ? '<div class="item-apply">' + apply + (it.where ? '<span class="where">' + esc(it.where) + '</span>' : '') + '</div>' : '') +
      '</li>';
  }

  function offHtml(o) {
    return '' +
      '<li class="item item--off">' +
        '<div class="item-top">' +
          '<p class="item-title">' + esc(o.title) + '<span class="badge badge--off">대상 아님</span></p>' +
          '<p class="item-amount zero">' + (o.amountText ? esc(o.amountText) : '0원') + '</p>' +
        '</div>' +
        '<p class="item-detail">' + esc(o.reason) + '</p>' +
      '</li>';
  }

  function supportHtml(s) {
    var badge = s.status === 'on' ? '<span class="badge badge--on">계산 포함</span>'
      : s.status === 'info_on' ? '<span class="badge badge--support">신청 가능</span>'
      : '<span class="badge badge--off">지역 아님</span>';
    var amount = s.amount ? '<p class="item-amount">' + fmt(s.amount) + '원</p>' : '<p class="item-amount zero">' + esc(s.capText || '') + '</p>';
    var apply = (s.apply || []).map(function (a) {
      return a.url ? '<a href="' + esc(a.url) + '" target="_blank" rel="noopener nofollow">' + esc(a.name) + ' ↗</a>' : '<span class="where">' + esc(a.name) + '</span>';
    }).join('');
    return '' +
      '<li class="item">' +
        '<div class="item-top">' +
          '<p class="item-title">' + esc(s.title) + badge + '</p>' + amount +
        '</div>' +
        (s.meta ? '<p class="item-meta">' + esc(s.meta) + '</p>' : '') +
        (s.detail ? '<p class="item-detail">' + esc(s.detail) + '</p>' : '') +
        (s.note ? '<p class="item-note">' + esc(s.note) + '</p>' : '') +
        '<div class="item-apply">' + apply + (s.where ? '<span class="where">' + esc(s.where) + '</span>' : '') + '</div>' +
      '</li>';
  }

  function renderHtml(res) {
    var t = res.totals;
    var monthly = res.items.filter(function (i) { return i.group === 'monthly'; });
    var yearly = res.items.filter(function (i) { return i.group === 'yearly'; });
    var once = res.items.filter(function (i) { return i.group === 'once'; });
    var assistiveAmt = res.supports.reduce(function (a, s) { return a + (s.id === 'assistive' ? s.amount : 0); }, 0);
    var supportTotal = assistiveAmt;

    var html = '' +
      '<div class="result-hero">' +
        '<p class="label">' + (res.context.severe ? '심한 장애' : '심하지 않은 장애') + ' · ' + esc(res.context.region) + ' 기준 연간 절감 추정</p>' +
        '<p class="result-amount"><span class="num" id="annualTotal">' + fmt(t.annual) + '</span><span class="won">원</span></p>' +
        '<p class="result-sub">매달 고정으로 <b>' + fmt(t.monthlyFixed) + '원</b>' +
          (t.monthlyAvg > t.monthlyFixed ? ' · 1년 전체로 보면 월 평균 <b>' + fmt(t.monthlyAvg) + '원</b>' : '') +
          (t.once ? ' · 차량 구입 시 1회 <b>' + fmt(t.once) + '원</b> 별도' : '') + '</p>' +
        '<div class="result-chips">' +
          '<span class="chip">요금 <b>' + fmt(t.byCategory.fee) + '원</b></span>' +
          '<span class="chip">세금 <b>' + fmt(t.byCategory.tax) + '원</b></span>' +
          '<span class="chip">교통 <b>' + fmt(t.byCategory.transport) + '원</b></span>' +
          (supportTotal ? '<span class="chip">지원 <b>' + fmt(supportTotal) + '원</b></span>' : '') +
        '</div>' +
      '</div>' +

      '<section class="result-card">' +
        '<h3>매달 줄어드는 돈 <span class="tag">월 ' + fmt(t.monthlyFixed) + '원</span></h3>' +
        '<p class="sub">요금·이용료처럼 매달 나가는 돈에서 빠지는 금액입니다.</p>' +
        '<ul class="items">' + (monthly.length ? monthly.map(itemHtml).join('') : '<li class="empty">해당하는 항목이 없습니다. 조건을 바꿔 보세요.</li>') + '</ul>' +
      '</section>' +

      (yearly.length || once.length ? '<section class="result-card">' +
        '<h3>1년에 한 번, 또는 살 때 한 번</h3>' +
        '<p class="sub">자동차세처럼 해마다 나오는 세금과, 차를 살 때 한 번 면제되는 세금입니다.</p>' +
        '<ul class="items">' + yearly.map(itemHtml).join('') + once.map(itemHtml).join('') + '</ul>' +
      '</section>' : '') +

      '<section class="result-card">' +
        '<h3>신청할 수 있는 지원 <span class="tag">현금 절약과 별도</span></h3>' +
        '<p class="sub">위 합계에 넣지 않았습니다. 실제로 쓰거나 살 때 지원받는 금액입니다.</p>' +
        '<ul class="items">' + res.supports.map(supportHtml).join('') + '</ul>' +
      '</section>' +

      '<section class="result-card">' +
        '<h3>확인할 점</h3>' +
        '<ul class="note-list">' + res.notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' +
      '</section>' +

      (res.offs.length ? '<details class="result-card" style="padding:18px">' +
        '<summary style="cursor:pointer;font-weight:800;color:var(--navy)">대상이 아닌 항목 ' + res.offs.length + '개 보기</summary>' +
        '<p class="sub" style="margin-top:8px">왜 해당되지 않는지 확인해 보세요. 조건이 바뀌면 받을 수 있습니다.</p>' +
        '<ul class="items" style="margin-top:10px">' + res.offs.map(offHtml).join('') + '</ul>' +
      '</details>' : '') +

      '<div class="result-card">' +
        '<p class="result-foot">' + ((typeof window !== 'undefined' && window.SITE_CONFIG && window.SITE_CONFIG.dataAsOf) ? window.SITE_CONFIG.dataAsOf : '2026-12') + ' 기준 제도 금액으로 계산한 <strong>추정치</strong>입니다. 실제 감면은 자격 확인·요금·조례에 따라 달라지며, 신청하지 않으면 적용되지 않습니다. 정확한 금액은 신청 기관에 확인하세요.</p>' +
        '<div class="btn-row" style="margin-top:12px">' +
          '<button type="button" class="btn btn-ghost btn-sm" id="copyBtn">결과 복사</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="printBtn">인쇄</button>' +
        '</div>' +
        '<div class="item-apply" style="margin-top:14px">' +
          '<a href="https://www.gov.kr/portal/rcvfvrSvc/main" target="_blank" rel="noopener nofollow">보조금24에서 내 혜택 전체 보기 ↗</a>' +
          '<a href="https://www.bokjiro.go.kr" target="_blank" rel="noopener nofollow">복지로 ↗</a>' +
        '</div>' +
      '</div>';

    return html;
  }

  function render(res) {
    var root = $('#results');
    if (!root) return;
    root.innerHTML = renderHtml(res);
    current = res;
    bindResultActions();
  }

  function bindResultActions() {
    var copy = $('#copyBtn'), print = $('#printBtn');
    if (copy) copy.addEventListener('click', function () {
      if (!current) return;
      var lines = ['[복지계산기] ' + current.context.region + ' · ' + (current.context.severe ? '심한 장애' : '심하지 않은 장애')];
      lines.push('연간 절감 추정: ' + fmt(current.totals.annual) + '원 (월 평균 ' + fmt(current.totals.monthlyAvg) + '원)');
      current.items.forEach(function (it) {
        var v = it.group === 'once' ? it.once : (it.group === 'monthly' ? it.amount : it.annual);
        lines.push('- ' + it.title + ': ' + fmt(v) + '원');
      });
      var text = lines.join('\n');
      var done = function () {
        copy.textContent = '복사됨';
        setTimeout(function () { copy.textContent = '결과 복사'; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
      } else fallbackCopy(text, done);
    });
    if (print) print.addEventListener('click', function () { window.print(); });
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* noop */ }
    document.body.removeChild(ta);
  }

  var saveTimer = null;
  function save(inputs) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs)); } catch (e) { /* noop */ }
    }, 300);
  }

  function loadSaved() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function applyInputs(data) {
    var set = function (id, val) {
      var el = document.getElementById(id);
      if (!el) return;
      if (el.type === 'checkbox') el.checked = !!val;
      else el.value = val;
    };
    $$('input[name="severity"]').forEach(function (r) { r.checked = r.value === data.severity; });
    migrateRegion(data);
    var sido = $('#sido');
    if (sido) {
      sido.value = data.sido in REGIONS ? data.sido : DEFAULTS.sido;
      fillSigungu(sido.value, data.sigungu);
    }
    set('dtype', data.dtype || DEFAULTS.dtype);
    set('household', data.household || DEFAULTS.household);
    set('heating', data.heating || DEFAULTS.heating);
    set('family5', data.family5);
    set('energyVoucher', data.energyVoucher);
    set('buyingCar', data.buyingCar);
    set('assistivePlan', data.assistivePlan);
    ['elecOther', 'elecSummer', 'gasWinter', 'gasOther', 'mobile', 'internet', 'landline', 'tollMonthly', 'parkingMonthly', 'subwayMonthly', 'railYearly', 'carCc', 'carAge', 'carPrice', 'assistivePrice'].forEach(function (k) {
      var el = document.getElementById(k);
      if (!el) return;
      var v = (data[k] == null ? DEFAULTS[k] : data[k]);
      el.value = el.hasAttribute('data-money') ? fmt(num(v)) : v;
    });
    $$('input[name="car"]').forEach(function (r) { r.checked = r.value === (data.car || DEFAULTS.car); });
    $$('input[name="evType"]').forEach(function (r) { r.checked = r.value === (data.evType || DEFAULTS.evType); });
    $$('input[name="tenure"]').forEach(function (r) { r.checked = r.value === (data.tenure || DEFAULTS.tenure); });
    syncConditional();
  }

  function fillSigungu(sido, selected) {
    var sel = $('#sigungu');
    if (!sel) return;
    var list = REGIONS[sido] || [];
    sel.innerHTML = list.map(function (g) {
      return '<option value="' + esc(g) + '">' + esc(g) + '</option>';
    }).join('');
    if (selected && list.indexOf(selected) !== -1) sel.value = selected;
  }

  function syncConditional() {
    var car = ($('input[name="car"]:checked') || {}).value;
    var detail = $('#carDetail');
    if (detail) detail.hidden = car === 'none';
    var ccField = $('#carCcField');
    if (ccField) ccField.hidden = car === 'ev'; // 전기차는 배기량 입력 불필요
    var evField = $('#evTypeField');
    if (evField) evField.hidden = car !== 'ev';
    var carRow = $('#carBasicRow');
    if (carRow) carRow.style.gridTemplateColumns = car === 'ev' ? '1fr' : '';
    var ap = $('#assistivePlan');
    var apBox = $('#assistiveDetail');
    if (apBox) apBox.hidden = !(ap && ap.checked);
    var heating = $('#heating');
    var gasBox = $('#gasFields');
    if (gasBox) gasBox.hidden = !heating || heating.value === 'none';
  }

  function recalc() {
    var inputs = readForm();
    var res = calc(inputs);
    render(res);
    save(inputs);
  }

  /* ---------- 광고 ---------- */
  function initAds() {
    var cfg = (window.SITE_CONFIG && window.SITE_CONFIG.ads) || {};
    var slots = $$('.ad-slot');
    if (!slots.length) return;

    var adsenseReady = !!cfg.adsenseClient;
    var adfitReady = !!(cfg.adfitUnits && Object.keys(cfg.adfitUnits).some(function (k) { return cfg.adfitUnits[k]; }));

    if (adsenseReady && !document.querySelector('meta[name="robots"][content*="noindex"]') && !document.querySelector('script[src*="adsbygoogle.js"]')) {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(cfg.adsenseClient);
      s.crossOrigin = 'anonymous';
      document.head.appendChild(s);
    }
    if (adfitReady) {
      var k = document.createElement('script');
      k.async = true;
      k.src = 'https://t1.daumcdn.net/kas/static/ba.min.js';
      document.head.appendChild(k);
    }

    slots.forEach(function (slot) {
      var name = slot.getAttribute('data-slot');
      var adsenseSlot = cfg.adsenseSlots && cfg.adsenseSlots[name];
      var adfitUnit = cfg.adfitUnits && cfg.adfitUnits[name];

      if (adsenseReady && adsenseSlot) {
        var ins = document.createElement('ins');
        ins.className = 'adsbygoogle';
        ins.style.display = 'block';
        ins.setAttribute('data-ad-client', cfg.adsenseClient);
        ins.setAttribute('data-ad-slot', adsenseSlot);
        ins.setAttribute('data-ad-format', 'auto');
        ins.setAttribute('data-full-width-responsive', 'true');
        slot.innerHTML = '';
        slot.appendChild(ins);
        slot.setAttribute('data-filled', 'true');
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* noop */ }
        return;
      }
      if (adfitReady && adfitUnit) {
        slot.innerHTML = '<ins class="kakao_ad_area" style="display:none" data-ad-unit="' + esc(adfitUnit) + '" data-ad-width="320" data-ad-height="100"></ins>';
        slot.setAttribute('data-filled', 'true');
        return;
      }
      if (!cfg.showPlaceholders) { slot.style.display = 'none'; return; }
      slot.innerHTML = '<span class="ph">광고 영역<br>config.js 에 광고 ID를 넣으면 여기에 표시됩니다</span>';
    });
  }

  /* ---------- 제휴 ---------- */
  function initAffiliate() {
    var box = $('#affiliate');
    if (!box) return;
    var cfg = window.SITE_CONFIG && window.SITE_CONFIG.affiliate && window.SITE_CONFIG.affiliate.coupang;
    var items = (cfg && cfg.enabled && cfg.items) ? cfg.items : [];
    if (!items.length) {
      if (window.SITE_CONFIG && window.SITE_CONFIG.ads && window.SITE_CONFIG.ads.showPlaceholders) {
        box.innerHTML = '<div class="result-card"><h3>생활·보조용품 제휴 영역</h3>' +
          '<p class="sub">config.js 에 쿠팡파트너스 링크를 넣으면 이 자리에 맞춤 상품이 표시됩니다.</p>' +
          '<div class="affiliate-grid">' +
          ['이동·보조기기', '생활 편의용품'].map(function (t) {
            return '<div class="affiliate-card"><span class="t">' + t + '</span><span class="d">제휴 상품이 들어갈 자리입니다</span><span class="p">—</span></div>';
          }).join('') + '</div></div>';
      } else {
        box.innerHTML = '';
      }
      return;
    }
    box.innerHTML = '<div class="result-card" style="margin-top:14px">' +
      '<h3>함께 보면 좋은 생활·보조용품</h3>' +
      '<p class="sub">계산 결과와 함께 많이 찾는 물건입니다.</p>' +
      '<div class="affiliate-grid">' +
      items.map(function (it) {
        return '<a class="affiliate-card" href="' + esc(it.href) + '" target="_blank" rel="noopener sponsored nofollow">' +
          '<span class="t">' + esc(it.title) + '</span>' +
          (it.desc ? '<span class="d">' + esc(it.desc) + '</span>' : '') +
          (it.price ? '<span class="p">' + esc(it.price) + '</span>' : '') +
        '</a>';
      }).join('') + '</div>' +
      '<p class="disclosure">' + esc(cfg.disclosure) + '</p>' +
      '</div>';
  }

  /* ---------- 초기화 ---------- */
  function init() {
    var form = $('#calcForm');
    if (!form) return;

    var sido = $('#sido');
    if (sido) {
      sido.innerHTML = Object.keys(REGIONS).map(function (s) {
        return '<option value="' + esc(s) + '">' + esc(s) + '</option>';
      }).join('');
      sido.addEventListener('change', function () {
        fillSigungu(sido.value);
        recalc();
      });
    }

    var saved = loadSaved();
    applyInputs(saved || Object.assign({}, DEFAULTS));
    if (!saved) { fillSigungu(DEFAULTS.sido, DEFAULTS.sigungu); applyInputs(Object.assign({}, DEFAULTS)); }

    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t && t.hasAttribute && t.hasAttribute('data-money')) {
        var digits = String(t.value).replace(/[^0-9]/g, '');
        if (digits !== t.value) t.value = digits;
      }
      syncConditional();
      recalc();
    });
    form.addEventListener('change', function () {
      syncConditional();
      recalc();
    });
    form.addEventListener('focus', function (e) {
      var t = e.target;
      if (t && t.hasAttribute && t.hasAttribute('data-money')) {
        t.value = String(t.value).replace(/[^0-9]/g, '');
        try { t.setSelectionRange(t.value.length, t.value.length); } catch (err) { /* noop */ }
      }
    }, true);
    form.addEventListener('blur', function (e) {
      var t = e.target;
      if (t && t.hasAttribute && t.hasAttribute('data-money')) {
        var d = String(t.value).replace(/[^0-9]/g, '');
        t.value = d ? fmt(d) : '0';
        recalc();
      }
    }, true);

    var show = $('#showResultBtn');
    if (show) show.addEventListener('click', function () {
      var r = $('#results');
      if (r) r.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });

    var reset = $('#resetBtn');
    if (reset) reset.addEventListener('click', function () {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* noop */ }
      applyInputs(Object.assign({}, DEFAULTS));
      fillSigungu(DEFAULTS.sido, DEFAULTS.sigungu);
      recalc();
      var r = $('#results');
      if (r) r.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });

    recalc();
    syncConditional();
    initAds();
    initAffiliate();

    // 분석 도구가 설정되어 있으면 삽입 (각 페이지 <head>의 고정 GA4 태그가 있으면 중복 집계 방지를 위해 건너뜀)
    var ga = window.SITE_CONFIG && window.SITE_CONFIG.analytics && window.SITE_CONFIG.analytics.ga4;
    if (ga && !window.__GA4_STATIC) {
      var g = document.createElement('script');
      g.async = true;
      g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga);
      document.head.appendChild(g);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', ga);
    }
  }

  var API = {
    calc: calc,
    renderHtml: renderHtml,
    DEFAULTS: DEFAULTS,
    DATA: {
      REGIONS: REGIONS,
      PERSONAL_BUDGET_2026: PERSONAL_BUDGET_2026,
      DISABILITY_TYPES: DISABILITY_TYPES,
      HOUSEHOLDS: HOUSEHOLDS,
      ELEC: ELEC,
      GAS: GAS,
      TELECOM: TELECOM,
      CAR: CAR,
      TRANSPORT: TRANSPORT,
      ASSISTIVE: ASSISTIVE
    },
    fmt: fmt,
    assistiveSupport: assistiveSupport,
    evCarTax: evCarTax,
    isPersonalBudgetRegion: isPersonalBudgetRegion
  };

  global.WelfareCalc = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
