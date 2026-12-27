/* ============================================================================
 *  saju.js — 사주(四柱) 만세력 계산 엔진 (순수 자바스크립트, 외부 의존 없음)
 *
 *  · 년주 : 입춘(立春) 절입 시각 기준 (양력 1/1 기준 아님)
 *  · 월주 : 12절(입춘~소한) 절입 시각 기준 월지 + 오호둔법(五虎遁法) 월간
 *  · 일주 : 율리우스 적일(JDN) 기반 60갑자 산출 (기준: 2000-01-01 = 戊午日)
 *  · 시주 : 오서둔법(五鼠遁法) + 진태양시(경도) 보정 옵션 + 야자시/조자시 옵션
 *  · 음양력 : 한국천문연구원(KARI) 음양력 데이터 (1900~2050)
 *  · 절기   : 한국천문연구원 「24기 입기 시각」(KST) (js/lunar-data.js 내장)
 *
 *  브라우저에서는 window.Saju, Node 에서는 module.exports 로 노출됩니다.
 * ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./lunar-data.js'));
  } else {
    root.Saju = factory(root.SAJU_DATA);
  }
})(typeof self !== 'undefined' ? self : this, function (DATA) {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  기본 상수
   * ------------------------------------------------------------------ */
  var ELEMENTS = [
    { key: 'wood',  ko: '목', hanja: '木', name: '나무',  color: '#2f8f5b' },
    { key: 'fire',  ko: '화', hanja: '火', name: '불',    color: '#d6452f' },
    { key: 'earth', ko: '토', hanja: '土', name: '흙',    color: '#b07d22' },
    { key: 'metal', ko: '금', hanja: '金', name: '쇠',    color: '#77808f' },
    { key: 'water', ko: '수', hanja: '水', name: '물',    color: '#2d66b5' }
  ];

  // 천간 (0=甲 … 9=癸)
  var STEMS = [
    { hanja: '甲', ko: '갑', el: 0, yang: true  },
    { hanja: '乙', ko: '을', el: 0, yang: false },
    { hanja: '丙', ko: '병', el: 1, yang: true  },
    { hanja: '丁', ko: '정', el: 1, yang: false },
    { hanja: '戊', ko: '무', el: 2, yang: true  },
    { hanja: '己', ko: '기', el: 2, yang: false },
    { hanja: '庚', ko: '경', el: 3, yang: true  },
    { hanja: '辛', ko: '신', el: 3, yang: false },
    { hanja: '壬', ko: '임', el: 4, yang: true  },
    { hanja: '癸', ko: '계', el: 4, yang: false }
  ];

  // 지지 (0=子 … 11=亥)
  var BRANCHES = [
    { hanja: '子', ko: '자', el: 4, yang: true,  animal: '쥐'   },
    { hanja: '丑', ko: '축', el: 2, yang: false, animal: '소'   },
    { hanja: '寅', ko: '인', el: 0, yang: true,  animal: '호랑이' },
    { hanja: '卯', ko: '묘', el: 0, yang: false, animal: '토끼' },
    { hanja: '辰', ko: '진', el: 2, yang: true,  animal: '용'   },
    { hanja: '巳', ko: '사', el: 1, yang: false, animal: '뱀'   },
    { hanja: '午', ko: '오', el: 1, yang: true,  animal: '말'   },
    { hanja: '未', ko: '미', el: 2, yang: false, animal: '양'   },
    { hanja: '申', ko: '신', el: 3, yang: true,  animal: '원숭이' },
    { hanja: '酉', ko: '유', el: 3, yang: false, animal: '닭'   },
    { hanja: '戌', ko: '술', el: 2, yang: true,  animal: '개'   },
    { hanja: '亥', ko: '해', el: 4, yang: false, animal: '돼지' }
  ];

  // 지장간(支藏干) — [본기, 중기, 여기] (천간 인덱스)
  var HIDDEN_STEMS = [
    [9],        // 子 癸
    [5, 9, 7],  // 丑 己 癸 辛
    [0, 2, 4],  // 寅 甲 丙 戊
    [1],        // 卯 乙
    [4, 1, 9],  // 辰 戊 乙 癸
    [2, 6, 4],  // 巳 丙 庚 戊
    [3, 5],     // 午 丁 己
    [5, 3, 1],  // 未 己 丁 乙
    [6, 8, 4],  // 申 庚 壬 戊
    [7],        // 酉 辛
    [4, 7, 3],  // 戌 戊 辛 丁
    [8, 0]      // 亥 壬 甲
  ];
  var HIDDEN_LABELS = ['본기', '중기', '여기'];

  // 십성(十神) 10종
  var SIPSUNG = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
  var SIPSUNG_HANJA = {
    '비견': '比肩', '겁재': '劫財', '식신': '食神', '상관': '傷官', '편재': '偏財',
    '정재': '正財', '편관': '偏官', '정관': '正官', '편인': '偏印', '정인': '正印'
  };
  var SIPSUNG_GROUP = {
    '비견': '비겁', '겁재': '비겁', '식신': '식상', '상관': '식상', '편재': '재성',
    '정재': '재성', '편관': '관성', '정관': '관성', '편인': '인성', '정인': '인성'
  };

  // 12운성(十二運星)
  var UNSUNG = ['장생', '목욕', '관대', '임관', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];
  var UNSUNG_LONG = ['장생(長生)', '목욕(沐浴)', '관대(冠帶)', '임관(臨官)', '제왕(帝旺)', '쇠(衰)',
                     '병(病)', '사(死)', '묘(墓)', '절(絶)', '태(胎)', '양(養)'];
  // 천간별 장생지(長生支) — 양간은 순행, 음간은 역행
  var UNSUNG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];

  // 12절 (달을 여는 절) — lunar-data.js 의 terms[year] 배열 순서와 동일
  // index 0=1월 소한 … 11=12월 대설
  var TERM_INFO = [
    { name: '소한', hanja: '小寒', monthOrder: 11, branch: 1  }, // 丑月
    { name: '입춘', hanja: '立春', monthOrder: 0,  branch: 2  }, // 寅月
    { name: '경칩', hanja: '驚蟄', monthOrder: 1,  branch: 3  }, // 卯月
    { name: '청명', hanja: '淸明', monthOrder: 2,  branch: 4  }, // 辰月
    { name: '입하', hanja: '立夏', monthOrder: 3,  branch: 5  }, // 巳月
    { name: '망종', hanja: '芒種', monthOrder: 4,  branch: 6  }, // 午月
    { name: '소서', hanja: '小暑', monthOrder: 5,  branch: 7  }, // 未月
    { name: '입추', hanja: '立秋', monthOrder: 6,  branch: 8  }, // 申月
    { name: '백로', hanja: '白露', monthOrder: 7,  branch: 9  }, // 酉月
    { name: '한로', hanja: '寒露', monthOrder: 8,  branch: 10 }, // 戌月
    { name: '입동', hanja: '立冬', monthOrder: 9,  branch: 11 }, // 亥月
    { name: '대설', hanja: '大雪', monthOrder: 10, branch: 0  }  // 子月
  ];
  var MONTH_NAME_BY_ORDER = ['인월(寅月)', '묘월(卯月)', '진월(辰月)', '사월(巳月)', '오월(午月)', '미월(未月)',
                             '신월(申月)', '유월(酉月)', '술월(戌月)', '해월(亥月)', '자월(子月)', '축월(丑月)'];

  /* ------------------------------------------------------------------ *
   *  음양력 변환 (한국천문연구원 KARI 데이터, 1000~2050)
   *  korean-lunar-calendar(Python) 알고리즘을 그대로 옮긴 것.
   * ------------------------------------------------------------------ */
  var LUNAR_BASE_YEAR = DATA.lunarBaseYear; // 1000
  var LUNAR_DATA = DATA.lunarData;
  var SOLAR_MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  var SOLAR_LUNAR_DAY_DIFF = 43;

  function lunarDataOf(year) {
    return LUNAR_DATA[year - LUNAR_BASE_YEAR] >>> 0;
  }
  function leapMonthOf(year) { // 윤달(없으면 0)
    return (lunarDataOf(year) >>> 12) & 0x0f;
  }
  function lunarMonthDays(year, month, isLeap) {
    var ld = lunarDataOf(year);
    if (isLeap && leapMonthOf(year) === month) {
      return ((ld >>> 16) & 1) ? 30 : 29;
    }
    return ((ld >>> (12 - month)) & 1) ? 30 : 29;
  }
  function lunarYearDays(year) {
    return (lunarDataOf(year) >>> 17) & 0x1ff;
  }
  function isSolarLeapYearByData(year) {
    return ((lunarDataOf(year) >>> 30) & 1) > 0;
  }
  function solarMonthDays(year, month) {
    if (month === 2 && isSolarLeapYearByData(year)) return 29;
    return SOLAR_MONTH_DAYS[month - 1];
  }

  var _cumLunar = null, _cumSolar = null;
  function buildCumulative() {
    if (_cumLunar) return;
    var n = LUNAR_DATA.length; // 1051 (1000..2050)
    _cumLunar = new Array(n + 2);
    _cumSolar = new Array(n + 2);
    _cumLunar[0] = 0; _cumSolar[0] = 0;
    for (var i = 0; i < n; i++) {
      var y = LUNAR_BASE_YEAR + i;
      _cumLunar[i + 1] = _cumLunar[i] + lunarYearDays(y);
      _cumSolar[i + 1] = _cumSolar[i] + (isSolarLeapYearByData(y) ? 366 : 365);
    }
  }
  // 해당 연도 이전까지의 일수 (기준년 1000년 1월 1일 = 0)  → sum(1000 .. year-1)
  function lunarDaysBeforeYear(year) {
    buildCumulative();
    return _cumLunar[Math.max(0, year - LUNAR_BASE_YEAR)];
  }
  function solarDaysBeforeYear(year) {
    buildCumulative();
    return _cumSolar[Math.max(0, year - LUNAR_BASE_YEAR)];
  }
  function lunarDaysBeforeMonth(year, month) { // 1..month 월(평월) + 그 이전 윤달
    var days = 0, bm;
    for (bm = 1; bm <= month; bm++) days += lunarMonthDays(year, bm, false);
    var lm = leapMonthOf(year);
    if (lm > 0 && lm <= month) days += lunarMonthDays(year, lm, true);
    return days;
  }
  function solarDaysBeforeMonth(year, month) {
    var days = 0, bm;
    for (bm = 1; bm <= month; bm++) days += solarMonthDays(year, bm);
    return days;
  }
  function lunarAbsDays(year, month, day, isLeap) {
    var days = lunarDaysBeforeYear(year) + lunarDaysBeforeMonth(year, month - 1) + day;
    if (isLeap && leapMonthOf(year) === month) days += lunarMonthDays(year, month, false);
    return days;
  }
  function solarAbsDays(year, month, day) {
    return solarDaysBeforeYear(year) + solarDaysBeforeMonth(year, month - 1) + day - SOLAR_LUNAR_DAY_DIFF;
  }

  /** 양력 → 음력  { year, month, day, leap } */
  function solarToLunar(year, month, day) {
    var abs = solarAbsDays(year, month, day);
    var ly = (abs >= lunarAbsDays(year, 1, 1, false)) ? year : year - 1;
    for (var mo = 12; mo >= 1; mo--) {
      if (abs >= lunarAbsDays(ly, mo, 1, false)) {
        var leap = (leapMonthOf(ly) === mo) && (abs >= lunarAbsDays(ly, mo, 1, true));
        var ld = abs - lunarAbsDays(ly, mo, 1, leap) + 1;
        return { year: ly, month: mo, day: ld, leap: leap };
      }
    }
    throw new Error('음력 변환 실패: ' + year + '-' + month + '-' + day);
  }

  /** 음력 → 양력  { year, month, day } */
  function lunarToSolar(ly, lm, ld, isLeap) {
    var abs = lunarAbsDays(ly, lm, ld, !!isLeap);
    var sy = (abs < solarAbsDays(ly + 1, 1, 1)) ? ly : ly + 1;
    if (sy > DATA.termEndYear) {
      throw new Error('음력 → 양력 변환 결과가 지원 범위(양력 2050년까지)를 벗어납니다.');
    }
    for (var mo = 12; mo >= 1; mo--) {
      var a = solarAbsDays(sy, mo, 1);
      if (abs >= a) {
        return { year: sy, month: mo, day: abs - a + 1 };
      }
    }
    throw new Error('양력 변환 실패: ' + ly + '-' + lm + '-' + ld);
  }

  /* ------------------------------------------------------------------ *
   *  날짜 유틸
   * ------------------------------------------------------------------ */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function isLeapYearGregorian(y) {
    return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  }
  function daysInMonthGregorian(y, m) {
    return [31, isLeapYearGregorian(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  }
  function addDays(y, m, d, delta) {
    var dt = new Date(Date.UTC(y, m - 1, d));
    dt.setUTCDate(dt.getUTCDate() + delta);
    return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
  }
  // 율리우스 적일 (그레고리력, 정오 기준)
  function julianDayNumber(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4)
      - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  // 60갑자 일 인덱스 (0=甲子). 2000-01-01 = 戊午(54) 로 검증됨.
  function dayPillarIndex(y, m, d) {
    var jdn = julianDayNumber(y, m, d);
    return ((jdn + 49) % 60 + 60) % 60;
  }
  function mod(n, m) { return ((n % m) + m) % m; }

  /* ------------------------------------------------------------------ *
   *  12절(節) 테이블 — ms(UTC 기준 KST 벽시계) 로 펼쳐 정렬
   * ------------------------------------------------------------------ */
  var _terms = null;
  function buildTerms() {
    if (_terms) return _terms;
    var arr = [];
    for (var y = DATA.termStartYear; y <= DATA.termEndYear; y++) {
      var list = DATA.terms[y];
      if (!list) continue;
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        var mm = parseInt(s.slice(0, 2), 10);
        var dd = parseInt(s.slice(2, 4), 10);
        var hh = parseInt(s.slice(4, 6), 10);
        var mi = parseInt(s.slice(6, 8), 10);
        var info = TERM_INFO[i];
        arr.push({
          year: y, index: i, month: mm, day: dd, hour: hh, minute: mi,
          ms: Date.UTC(y, mm - 1, dd, hh, mi),
          name: info.name, hanja: info.hanja,
          monthOrder: info.monthOrder, branch: info.branch
        });
      }
    }
    arr.sort(function (a, b) { return a.ms - b.ms; });
    _terms = arr;
    return arr;
  }
  /** 특정 시각(ms) 이전(포함)의 마지막 절 */
  function findTermBefore(ms) {
    var arr = buildTerms();
    var lo = 0, hi = arr.length - 1, ans = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (arr[mid].ms <= ms) { ans = mid; lo = mid + 1; } else { hi = mid - 1; }
    }
    if (ans < 0) return null;
    return arr[ans];
  }
  /** 해당 연도의 입춘 절 객체 */
  function getIpchun(year) {
    var arr = buildTerms();
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].year === year && arr[i].index === 1) return arr[i];
    }
    return null;
  }
  /** 해당 연·월(양력 월)의 절 (1월=소한 … 12월=대설) */
  function getTermOfMonth(year, month) {
    var arr = buildTerms();
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].year === year && arr[i].month === month) return arr[i];
    }
    return null;
  }
  function formatTermTime(t) {
    return t.year + '년 ' + t.month + '월 ' + t.day + '일 ' + pad2(t.hour) + ':' + pad2(t.minute);
  }

  /* ------------------------------------------------------------------ *
   *  십성 · 12운성 · 오행 관계
   * ------------------------------------------------------------------ */
  function relationOf(dayStem, targetStem) {
    // 0: same(비겁) 1: day generates target(식상) 2: day controls target(재성)
    // 3: target controls day(관성) 4: target generates day(인성)
    var e1 = STEMS[dayStem].el, e2 = STEMS[targetStem].el;
    var samePolarity = STEMS[dayStem].yang === STEMS[targetStem].yang;
    var rel;
    if (e1 === e2) rel = 0;
    else if ((e1 + 1) % 5 === e2) rel = 1;      // 목→화→토→금→수→목
    else if ((e1 + 2) % 5 === e2) rel = 2;      // 목→토→수→화→금→목 (극)
    else if ((e2 + 2) % 5 === e1) rel = 3;
    else rel = 4;
    return SIPSUNG[rel * 2 + (samePolarity ? 0 : 1)];
  }
  function unsungOf(dayStem, branch) {
    var start = UNSUNG_START[dayStem];
    var step = STEMS[dayStem].yang ? mod(branch - start, 12) : mod(start - branch, 12);
    return UNSUNG[step];
  }

  // 지지 관계
  var YUKHAP = { '0-1': '子丑', '2-11': '寅亥', '3-10': '卯戌', '4-9': '辰酉', '5-8': '巳申', '6-7': '午未' };
  var CHUNG = { '0-6': '子午', '1-7': '丑未', '2-8': '寅申', '3-9': '卯酉', '4-10': '辰戌', '5-11': '巳亥' };
  var PA = { '0-9': '子酉', '3-6': '卯午', '1-4': '丑辰', '7-10': '未戌', '2-11': '寅亥', '5-8': '巳申' };
  var HAE = { '0-7': '子未', '1-6': '丑午', '2-5': '寅巳', '3-4': '卯辰', '8-11': '申亥', '9-10': '酉戌' };
  var WONJIN = { '0-7': '子未', '1-6': '丑午', '2-9': '寅酉', '3-8': '卯申', '4-11': '辰亥', '5-10': '巳戌' };
  var SAMHAP = [
    { br: [8, 0, 4], name: '申子辰', el: '수' },
    { br: [11, 3, 7], name: '亥卯未', el: '목' },
    { br: [2, 6, 10], name: '寅午戌', el: '화' },
    { br: [5, 9, 1], name: '巳酉丑', el: '금' }
  ];
  function pairKey(a, b) { return a < b ? a + '-' + b : b + '-' + a; }

  function branchInteractions(branchList) {
    // branchList: [{branch, pos}] — pos: '년'|'월'|'일'|'시'|'세운'
    var out = [];
    var i, j;
    for (i = 0; i < branchList.length; i++) {
      for (j = i + 1; j < branchList.length; j++) {
        var a = branchList[i], b = branchList[j];
        var k = pairKey(a.branch, b.branch);
        if (YUKHAP[k]) out.push({ type: '육합', hanja: '六合', pair: YUKHAP[k], a: a, b: b });
        if (CHUNG[k]) out.push({ type: '충', hanja: '沖', pair: CHUNG[k], a: a, b: b });
        if (PA[k]) out.push({ type: '파', hanja: '破', pair: PA[k], a: a, b: b });
        if (HAE[k]) out.push({ type: '해', hanja: '害', pair: HAE[k], a: a, b: b });
        if (WONJIN[k]) out.push({ type: '원진', hanja: '怨嗔', pair: WONJIN[k], a: a, b: b });
        if ((a.branch === 0 && b.branch === 3) || (a.branch === 3 && b.branch === 0)) {
          out.push({ type: '형', hanja: '刑', pair: '子卯', a: a, b: b });
        }
        if (a.branch === b.branch && [4, 6, 9, 11].indexOf(a.branch) >= 0) {
          out.push({ type: '자형', hanja: '自刑', pair: BRANCHES[a.branch].hanja + BRANCHES[a.branch].hanja, a: a, b: b });
        }
      }
    }
    // 삼형 (寅巳申 / 丑戌未)
    var tri = [[2, 5, 8, '寅巳申'], [1, 10, 7, '丑戌未']];
    for (var t = 0; t < tri.length; t++) {
      var set = tri[t];
      var has = branchList.filter(function (x) { return set.indexOf(x.branch) >= 0; });
      var uniq = {};
      has.forEach(function (x) { uniq[x.branch] = x; });
      if (Object.keys(uniq).length === 3) {
        out.push({ type: '삼형', hanja: '三刑', pair: set[3], a: uniq[set[0]], b: uniq[set[1]], c: uniq[set[2]] });
      }
    }
    // 삼합
    for (var s = 0; s < SAMHAP.length; s++) {
      var cores = SAMHAP[s].br.filter(function (br) { return branchList.some(function (x) { return x.branch === br; }); });
      if (cores.length === 3) out.push({ type: '삼합', hanja: '三合', pair: SAMHAP[s].name, el: SAMHAP[s].el, members: SAMHAP[s].br.slice() });
    }
    // 중복 제거 (a,b 쌍이 같은 유형)
    var seen = {}, res = [];
    out.forEach(function (o) {
      var key = o.type + '|' + o.pair + '|' + (o.a ? o.a.branch : '') + '|' + (o.b ? o.b.branch : '');
      if (!seen[key]) { seen[key] = 1; res.push(o); }
    });
    return res;
  }

  /* ------------------------------------------------------------------ *
   *  신살 (참고용 — 전통 명리학의 대표 신살 일부)
   * ------------------------------------------------------------------ */
  var CHEONEUL = { // 천을귀인 (일간 → 지지)
    0: [1, 7], 1: [0, 8], 2: [11, 9], 3: [11, 9], 4: [1, 7],
    5: [0, 8], 6: [1, 7], 7: [6, 2], 8: [3, 5], 9: [3, 5]
  };
  var MUNCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3]; // 문창귀인 (일간 → 지지)
  var DOHWA = { 2: 3, 6: 3, 10: 3, 8: 9, 0: 9, 4: 9, 5: 6, 9: 6, 1: 6, 11: 0, 3: 0, 7: 0 }; // 삼합 기준 년지/일지 → 도화지
  // 역마: 寅午戌→申(8), 申子辰→寅(2), 巳酉丑→亥(11), 亥卯未→巳(5)
  var YEOKMA2 = { 2: 8, 6: 8, 10: 8, 8: 2, 0: 2, 4: 2, 5: 11, 9: 11, 1: 11, 11: 5, 3: 5, 7: 5 };
  var HWAGAE = { 2: 10, 6: 10, 10: 10, 8: 4, 0: 4, 4: 4, 5: 1, 9: 1, 1: 1, 11: 7, 3: 7, 7: 7 };

  /* ------------------------------------------------------------------ *
   *  메인 계산
   * ------------------------------------------------------------------ */
  /**
   * @param {Object} input
   *   calendar : 'solar' | 'lunar'
   *   year, month, day : 생년월일 (입력 달력 기준)
   *   leap     : 음력 윤달 여부
   *   timeMode : 'time' | 'branch' | 'unknown'
   *   hour, minute : timeMode==='time' 일 때 0~23 / 0~59
   *   hourBranch   : timeMode==='branch' 일 때 0~11 (0=子)
   *   tzOffsetMin  : 진태양시 보정(분). 0=보정 없음, -30=서울(127.5°E)
   *   nightZi      : true 면 야자시설 (23:00~23:59 를 다음 날 일주로)
   *   gender       : 'M' | 'F' | ''
   *   name         : 선택
   */
  function calc(input) {
    input = input || {};
    var calendar = input.calendar === 'lunar' ? 'lunar' : 'solar';
    var y = +input.year, m = +input.month, d = +input.day;
    if (!(y >= 1900 && y <= 2050)) throw new Error('출생 연도는 1900년~2050년 범위로 입력해 주세요.');
    if (!(m >= 1 && m <= 12)) throw new Error('태어난 달을 확인해 주세요.');
    var leap = !!input.leap;

    var solar, lunar;
    if (calendar === 'lunar') {
      if (!(d >= 1 && d <= lunarMonthDays(y, m, leap))) {
        throw new Error(y + '년 음력 ' + (leap ? '윤' : '') + m + '월에는 ' + d + '일이 없습니다.');
      }
      if (leap && leapMonthOf(y) !== m) {
        throw new Error(y + '년에는 윤' + m + '월이 없습니다. 이 해의 윤달은 ' + (leapMonthOf(y) ? '윤' + leapMonthOf(y) + '월' : '없습니다') + '.');
      }
      solar = lunarToSolar(y, m, d, leap);
      if (solar.year < 1900 || solar.year > 2050 || (solar.year === 2050 && (solar.month > 12 || (solar.month === 12 && solar.day > 31)))) {
        throw new Error('음력 → 양력 변환 결과가 지원 범위(양력 1900~2050년)를 벗어납니다. 음력 ' + y + '년 ' + m + '월 ' + d + '일은 양력 2051년에 해당합니다.');
      }
      lunar = { year: y, month: m, day: d, leap: leap };
    } else {
      if (!(d >= 1 && d <= daysInMonthGregorian(y, m))) {
        throw new Error(y + '년 ' + m + '월에는 ' + d + '일이 없습니다.');
      }
      solar = { year: y, month: m, day: d };
      lunar = solarToLunar(y, m, d);
    }

    // ---- 시간 처리 ----
    var timeMode = input.timeMode || (input.unknownTime ? 'unknown' : 'time');
    var timeKnown = timeMode !== 'unknown';
    var rawHour = 12, rawMinute = 0;
    var hourBranchIdx = null;   // 0=子 … 11=亥
    var isBranchInput = false;

    if (timeMode === 'time') {
      var hh = +input.hour, mm = +input.minute;
      if (!(hh >= 0 && hh <= 23) || !(mm >= 0 && mm <= 59)) throw new Error('태어난 시각을 확인해 주세요.');
      rawHour = hh; rawMinute = mm;
    } else if (timeMode === 'branch') {
      var hb = +input.hourBranch;
      if (!(hb >= 0 && hb <= 11)) throw new Error('태어난 시간대(12지시)를 선택해 주세요.');
      hourBranchIdx = hb;
      isBranchInput = true;
      rawHour = hb === 0 ? 0 : hb * 2 - 1; // 시간대 대표 시각 (자시=00:xx, 축시=01:xx …)
      rawMinute = 30;
    }

    // 절기 비교용 시각 (입력된 한국 표준시 벽시계 그대로)
    var rawMs = Date.UTC(solar.year, solar.month - 1, solar.day, rawHour, rawMinute);
    // 진태양시(경도) 보정 시각 — 시·분 직접 입력(timeMode==='time')일 때만 일주·시주 판정에 적용
    var tzOffsetMin = (timeMode === 'time') ? (+input.tzOffsetMin || 0) : 0;
    var adj = new Date(rawMs + tzOffsetMin * 60000);
    var dayDate = { year: adj.getUTCFullYear(), month: adj.getUTCMonth() + 1, day: adj.getUTCDate() };
    var adjHour = adj.getUTCHours(), adjMinute = adj.getUTCMinutes();
    if (!timeKnown) dayDate = { year: solar.year, month: solar.month, day: solar.day };

    if (timeKnown && !isBranchInput) {
      hourBranchIdx = Math.floor(((adjHour + 1) % 24) / 2);
    }

    // ---- 절기 → 년주 · 월주 ----
    var ipchun = getIpchun(solar.year);
    var sajuYear;
    if (ipchun && rawMs < ipchun.ms) sajuYear = solar.year - 1;
    else sajuYear = solar.year;
    var yearStemIdx = mod(sajuYear - 4, 10);
    var yearBranchIdx = mod(sajuYear - 4, 12);

    var term = findTermBefore(rawMs);
    if (!term) throw new Error('절기 데이터 범위를 벗어났습니다.');
    var monthOrder = term.monthOrder;           // 寅月=0 … 丑月=11
    var monthBranchIdx = term.branch;           // (monthOrder + 2) % 12
    var monthStemIdx = mod(2 + (yearStemIdx % 5) * 2 + monthOrder, 10);

    // 절기 경계일 경고 (시간 모름 입력이 절입일과 겹칠 때)
    var boundaryWarning = null;
    if (!timeKnown) {
      var sameDayTerm = null;
      var arr = buildTerms();
      for (var i = 0; i < arr.length; i++) {
        var t0 = arr[i];
        if (t0.year === solar.year && t0.month === solar.month && t0.day === solar.day) { sameDayTerm = t0; break; }
      }
      if (sameDayTerm) {
        boundaryWarning = '태어난 날(' + solar.year + '.' + pad2(solar.month) + '.' + pad2(solar.day) + ')에 ' +
          sameDayTerm.name + '(' + sameDayTerm.hanja + ') 절기가 ' + pad2(sameDayTerm.hour) + ':' + pad2(sameDayTerm.minute) +
          '에 들어 있습니다. 시각을 모르면 년주·월주가 ' + sameDayTerm.name + ' 전후로 달라질 수 있어요. 태어난 시각을 알면 정확히 입력해 주세요.';
      }
    }

    // ---- 일주 ----
    var dayDateUse = dayDate;
    var useNightZi = timeMode === 'time' && !!input.nightZi;
    if (timeKnown && useNightZi && adjHour === 23) {
      dayDateUse = addDays(dayDate.year, dayDate.month, dayDate.day, 1);
    }
    var dayIdx = dayPillarIndex(dayDateUse.year, dayDateUse.month, dayDateUse.day);
    var dayStemIdx = dayIdx % 10;
    var dayBranchIdx = dayIdx % 12;

    // ---- 시주 ----
    var hourStemIdx = null, hourBranchFinal = null;
    if (timeKnown) {
      hourBranchFinal = hourBranchIdx;
      // 야자시(23시)면 dayIdx 자체가 다음 날로 이미 넘어가 있으므로 dayStemIdx를 그대로 사용
      hourStemIdx = mod((dayStemIdx % 5) * 2 + hourBranchFinal, 10);
    }

    // ---- 원국 정리 ----
    var rawPillars = [
      { key: 'year',  label: '년주', hanjaLabel: '年柱', stem: yearStemIdx,  branch: yearBranchIdx,  known: true },
      { key: 'month', label: '월주', hanjaLabel: '月柱', stem: monthStemIdx, branch: monthBranchIdx, known: true },
      { key: 'day',   label: '일주', hanjaLabel: '日柱', stem: dayStemIdx,   branch: dayBranchIdx,   known: true },
      { key: 'hour',  label: '시주', hanjaLabel: '時柱', stem: hourStemIdx,  branch: hourBranchFinal, known: timeKnown }
    ];

    var pillars = rawPillars.map(function (p) {
      if (!p.known) return { key: p.key, label: p.label, hanjaLabel: p.hanjaLabel, known: false };
      var st = STEMS[p.stem], br = BRANCHES[p.branch];
      var hidden = HIDDEN_STEMS[p.branch].map(function (hs, hi) {
        return {
          stem: hs, hanja: STEMS[hs].hanja, ko: STEMS[hs].ko,
          el: STEMS[hs].el, elKo: ELEMENTS[STEMS[hs].el].ko,
          label: HIDDEN_LABELS[hi] || '',
          sipsung: relationOf(dayStemIdx, hs)
        };
      });
      return {
        key: p.key, label: p.label, hanjaLabel: p.hanjaLabel, known: true,
        stem: p.stem, branch: p.branch,
        stemHanja: st.hanja, stemKo: st.ko, stemEl: st.el, stemElKo: ELEMENTS[st.el].ko, stemYang: st.yang,
        branchHanja: br.hanja, branchKo: br.ko, branchEl: br.el, branchElKo: ELEMENTS[br.el].ko, branchYang: br.yang,
        branchAnimal: br.animal,
        sipsungStem: (p.key === 'day') ? '일간' : relationOf(dayStemIdx, p.stem),
        sipsungStemHanja: (p.key === 'day') ? '日干' : SIPSUNG_HANJA[relationOf(dayStemIdx, p.stem)],
        sipsungBranch: relationOf(dayStemIdx, HIDDEN_STEMS[p.branch][0]),
        hidden: hidden,
        unsung: unsungOf(dayStemIdx, p.branch),
        unsungLong: UNSUNG_LONG[UNSUNG.indexOf(unsungOf(dayStemIdx, p.branch))]
      };
    });

    // ---- 오행 · 음양 집계 ----
    var elCounts = [0, 0, 0, 0, 0];
    var yangCount = 0, yinCount = 0;
    var letters = [];
    pillars.forEach(function (p) {
      if (!p.known) return;
      elCounts[p.stemEl]++; elCounts[p.branchEl]++;
      if (p.stemYang) yangCount++; else yinCount++;
      if (p.branchYang) yangCount++; else yinCount++;
      letters.push({ pos: p.key, kind: 'stem', stem: p.stem });
      letters.push({ pos: p.key, kind: 'branch', stem: null });
    });
    var totalLetters = timeKnown ? 8 : 6;
    var elPct = elCounts.map(function (c) { return Math.round((c / totalLetters) * 1000) / 10; });

    // ---- 십성 집계 (8글자: 천간 4[일간은 비견] + 지지 본기 4) ----
    var sipsungCounts = {};
    SIPSUNG.forEach(function (s) { sipsungCounts[s] = 0; });
    pillars.forEach(function (p) {
      if (!p.known) return;
      sipsungCounts[p.key === 'day' ? '비견' : p.sipsungStem]++;
      sipsungCounts[p.sipsungBranch]++;
    });
    var groupCounts = { '비겁': 0, '식상': 0, '재성': 0, '관성': 0, '인성': 0 };
    SIPSUNG.forEach(function (s) { groupCounts[SIPSUNG_GROUP[s]] += sipsungCounts[s]; });

    // ---- 일간 강약 (간이 점수) ----
    var dayEl = STEMS[dayStemIdx].el;
    var genEl = mod(dayEl + 4, 5); // 일간을 생하는 오행 (인성)
    var weights = { yearStem: 1, yearBranch: 1, monthStem: 1, monthBranch: 3, dayStem: 1, dayBranch: 1.5, hourStem: 1, hourBranch: 1 };
    var score = 0, maxScore = 0;
    pillars.forEach(function (p) {
      if (!p.known) return;
      var wStem = weights[p.key + 'Stem'], wBranch = weights[p.key + 'Branch'];
      maxScore += wStem + wBranch;
      if (p.stemEl === dayEl) score += wStem;
      else if (p.stemEl === genEl) score += wStem * 0.85;
      if (p.branchEl === dayEl) score += wBranch;
      else if (p.branchEl === genEl) score += wBranch * 0.85;
    });
    var strengthRatio = maxScore > 0 ? score / maxScore : 0;
    var strength = strengthRatio >= 0.55 ? '신강' : (strengthRatio <= 0.35 ? '신약' : '중화');
    var strengthLabel = strength + (strength === '신강' ? ' (일간 기운이 넘치는 편)' : strength === '신약' ? ' (일간 기운이 약한 편)' : ' (일간 기운이 균형 잡힌 편)');

    // ---- 지지 관계 ----
    var branchList = [];
    pillars.forEach(function (p) { if (p.known) branchList.push({ branch: p.branch, pos: p.label, hanja: p.branchHanja }); });
    var interactions = branchInteractions(branchList);

    // ---- 신살 ----
    var allBranches = branchList.map(function (b) { return b.branch; });
    var sinsal = [];
    CHEONEUL[dayStemIdx].forEach(function (b) {
      if (allBranches.indexOf(b) >= 0) sinsal.push({ name: '천을귀인', hanja: '天乙貴人', branch: BRANCHES[b].hanja });
    });
    if (allBranches.indexOf(MUNCHANG[dayStemIdx]) >= 0) {
      sinsal.push({ name: '문창귀인', hanja: '文昌貴人', branch: BRANCHES[MUNCHANG[dayStemIdx]].hanja });
    }
    // 도화·역마·화개 — 년지 또는 일지 기준
    var bases = [{ b: yearBranchIdx, pos: '년지' }, { b: dayBranchIdx, pos: '일지' }];
    ['도화', '역마', '화개'].forEach(function (nm) {
      var map = nm === '도화' ? DOHWA : (nm === '역마' ? YEOKMA2 : HWAGAE);
      var hanja = nm === '도화' ? '桃花' : (nm === '역마' ? '驛馬' : '華蓋');
      bases.forEach(function (base) {
        var target = map[base.b];
        if (target != null && allBranches.indexOf(target) >= 0) {
          var already = sinsal.some(function (s) { return s.name === nm; });
          if (!already) sinsal.push({ name: nm, hanja: hanja, branch: BRANCHES[target].hanja, base: base.pos });
        }
      });
    });

    // ---- 2026 병오 / 2027 정미 세운 ----
    function yearFortuneInfo(yearNum) {
      var st = mod(yearNum - 4, 10), br = mod(yearNum - 4, 12);
      var stSip = relationOf(dayStemIdx, st);
      var brMain = HIDDEN_STEMS[br][0];
      var brSip = relationOf(dayStemIdx, brMain);
      var yearBranchList = branchList.concat([{ branch: br, pos: '세운', hanja: BRANCHES[br].hanja }]);
      var inter = branchInteractions(yearBranchList).filter(function (o) {
        if (o.type === '삼합') return o.members && o.members.indexOf(br) >= 0;
        return (o.a && o.a.pos === '세운') || (o.b && o.b.pos === '세운');
      });
      return {
        year: yearNum,
        stemIdx: st, branchIdx: br,
        ganji: STEMS[st].hanja + BRANCHES[br].hanja,
        ganjiKo: STEMS[st].ko + BRANCHES[br].ko,
        stemHanja: STEMS[st].hanja, stemKo: STEMS[st].ko, stemEl: ELEMENTS[STEMS[st].el].ko,
        branchHanja: BRANCHES[br].hanja, branchKo: BRANCHES[br].ko, branchEl: ELEMENTS[BRANCHES[br].el].ko,
        animal: BRANCHES[br].animal,
        stemSipsung: stSip, branchSipsung: brSip,
        interactions: inter
      };
    }
    var seun2026 = yearFortuneInfo(2026);
    var seun2027 = yearFortuneInfo(2027);

    // ---- 오늘의 운세 ----
    var nowMs = Date.now();
    var kst = new Date(nowMs + 9 * 3600 * 1000);
    var today = { year: kst.getUTCFullYear(), month: kst.getUTCMonth() + 1, day: kst.getUTCDate() };
    var todayIdx = dayPillarIndex(today.year, today.month, today.day);
    var todayStem = todayIdx % 10, todayBranch = todayIdx % 12;
    var todayInfo = {
      year: today.year, month: today.month, day: today.day,
      weekday: ['일', '월', '화', '수', '목', '금', '토'][new Date(Date.UTC(today.year, today.month - 1, today.day)).getUTCDay()],
      ganji: STEMS[todayStem].hanja + BRANCHES[todayBranch].hanja,
      ganjiKo: STEMS[todayStem].ko + BRANCHES[todayBranch].ko,
      stemHanja: STEMS[todayStem].hanja, branchHanja: BRANCHES[todayBranch].hanja,
      stemSipsung: relationOf(dayStemIdx, todayStem),
      branchSipsung: relationOf(dayStemIdx, HIDDEN_STEMS[todayBranch][0]),
      stemEl: ELEMENTS[STEMS[todayStem].el].ko,
      branchEl: ELEMENTS[BRANCHES[todayBranch].el].ko
    };

    // ---- 절기 정보 ----
    var termInfo = {
      current: { name: term.name, hanja: term.hanja, time: formatTermTime(term), ms: term.ms },
      ipchun: ipchun ? { time: formatTermTime(ipchun), ms: ipchun.ms } : null,
      monthName: MONTH_NAME_BY_ORDER[monthOrder],
      monthOrder: monthOrder
    };

    var animalYear = BRANCHES[yearBranchIdx].animal;
    var dayStemObj = STEMS[dayStemIdx];
    var dayBranchObj = BRANCHES[dayBranchIdx];

    return {
      input: {
        name: (input.name || '').trim(),
        gender: input.gender === 'F' ? 'F' : (input.gender === 'M' ? 'M' : ''),
        calendar: calendar, leap: leap,
        timeMode: timeMode, timeKnown: timeKnown,
        hour: timeMode === 'time' ? rawHour : null,
        minute: timeMode === 'time' ? rawMinute : null,
        hourBranchInput: isBranchInput ? hourBranchIdx : null,
        tzOffsetMin: tzOffsetMin, nightZi: useNightZi
      },
      solar: solar, lunar: lunar,
      time: timeKnown ? {
        rawHour: rawHour, rawMinute: rawMinute,
        hour: adjHour, minute: adjMinute, // 진태양시 보정 후
        adjustedDate: dayDate,
        branch: hourBranchFinal,
        branchHanja: BRANCHES[hourBranchFinal].hanja,
        branchKo: BRANCHES[hourBranchFinal].ko,
        branchRange: hourBranchFinal === 0 ? '23:00~00:59' : pad2(hourBranchFinal * 2 - 1) + ':00~' + pad2(hourBranchFinal * 2) + ':59'
      } : null,
      pillars: pillars,
      dayStem: dayStemIdx, dayBranch: dayBranchIdx,
      dayMaster: {
        hanja: dayStemObj.hanja, ko: dayStemObj.ko, el: dayStemObj.el, elKo: ELEMENTS[dayStemObj.el].ko,
        elName: ELEMENTS[dayStemObj.el].name, yang: dayStemObj.yang,
        branchHanja: dayBranchObj.hanja, branchKo: dayBranchObj.ko, branchAnimal: dayBranchObj.animal,
        unsung: unsungOf(dayStemIdx, dayBranchIdx)
      },
      yearAnimal: animalYear,
      sajuYear: sajuYear,
      sipsungCounts: sipsungCounts,
      groupCounts: groupCounts,
      elements: {
        counts: elCounts,
        pct: elPct,
        total: totalLetters,
        list: ELEMENTS.map(function (e, i) { return { key: e.key, ko: e.ko, hanja: e.hanja, name: e.name, color: e.color, count: elCounts[i], pct: elPct[i] }; })
      },
      yinYang: { yang: yangCount, yin: yinCount },
      strength: { score: Math.round(score * 100) / 100, max: maxScore, ratio: Math.round(strengthRatio * 1000) / 1000, label: strength, labelLong: strengthLabel },
      interactions: interactions,
      sinsal: sinsal,
      seun2026: seun2026,
      seun2027: seun2027,
      today: todayInfo,
      term: termInfo,
      boundaryWarning: boundaryWarning
    };
  }

  /* ------------------------------------------------------------------ *
   *  노출
   * ------------------------------------------------------------------ */
  return {
    calc: calc,
    solarToLunar: solarToLunar,
    lunarToSolar: lunarToSolar,
    lunarMonthDays: lunarMonthDays,
    lunarLeapMonth: leapMonthOf,
    solarMonthDays: daysInMonthGregorian,
    dayPillarIndex: dayPillarIndex,
    julianDayNumber: julianDayNumber,
    findTermBefore: findTermBefore,
    getIpchun: getIpchun,
    getTermOfMonth: getTermOfMonth,
    formatTermTime: formatTermTime,
    relationOf: relationOf,
    unsungOf: unsungOf,
    branchInteractions: branchInteractions,
    constants: {
      ELEMENTS: ELEMENTS, STEMS: STEMS, BRANCHES: BRANCHES, HIDDEN_STEMS: HIDDEN_STEMS,
      SIPSUNG: SIPSUNG, SIPSUNG_HANJA: SIPSUNG_HANJA, SIPSUNG_GROUP: SIPSUNG_GROUP,
      UNSUNG: UNSUNG, TERM_INFO: TERM_INFO, MONTH_NAME_BY_ORDER: MONTH_NAME_BY_ORDER,
      YUKHAP: YUKHAP, CHUNG: CHUNG, PA: PA, HAE: HAE, WONJIN: WONJIN
    }
  };
});
