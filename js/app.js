/* ============================================================================
 *  app.js — 화면 조작 · 렌더링 · 공유/복사 · URL 파라미터
 * ========================================================================== */
(function () {
  'use strict';

  var S = window.Saju, K = window.SajuContent, C = S.constants;
  var EL_KEYS = ['wood', 'fire', 'earth', 'metal', 'water'];
  var WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
  var BRANCH_RANGES = ['23:00~00:59', '01:00~02:59', '03:00~04:59', '05:00~06:59', '07:00~08:59', '09:00~10:59',
    '11:00~12:59', '13:00~14:59', '15:00~16:59', '17:00~18:59', '19:00~20:59', '21:00~22:59'];

  var $ = function (id) { return document.getElementById(id); };
  var state = { result: null, content: null };

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function elClass(elIdx) { return 'el-' + EL_KEYS[elIdx]; }
  function weekdayOf(y, m, d) { return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]; }
  function checkedVal(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }
  function setChecked(name, value) {
    var list = document.querySelectorAll('input[name="' + name + '"]');
    for (var i = 0; i < list.length; i++) list[i].checked = (list[i].value === String(value));
  }

  /* ------------------------------------------------------------------ *
   *  선택 상자 채우기
   * ------------------------------------------------------------------ */
  function fillSelect(sel, items, value) {
    sel.innerHTML = '';
    items.forEach(function (it) {
      var o = document.createElement('option');
      o.value = it[0]; o.textContent = it[1];
      sel.appendChild(o);
    });
    if (value != null) sel.value = String(value);
  }

  function initSelects() {
    var years = [];
    for (var y = 2050; y >= 1900; y--) years.push([y, y + '년']);
    fillSelect($('birth-year'), years, 1990);

    var months = [];
    for (var m = 1; m <= 12; m++) months.push([m, m + '월']);
    fillSelect($('birth-month'), months, 1);

    var hours = [];
    for (var h = 0; h <= 23; h++) {
      var hb = Math.floor(((h + 1) % 24) / 2);
      hours.push([h, pad2(h) + '시 (' + C.BRANCHES[hb].hanja + '時)']);
    }
    fillSelect($('birth-hour'), hours, 12);

    var minutes = [];
    for (var mi = 0; mi <= 59; mi++) minutes.push([mi, pad2(mi) + '분']);
    fillSelect($('birth-minute'), minutes, 0);

    var branches = [];
    for (var b = 0; b < 12; b++) branches.push([b, C.BRANCHES[b].hanja + '時 (' + C.BRANCHES[b].ko + '시) · ' + BRANCH_RANGES[b]]);
    fillSelect($('birth-branch'), branches, 0);

    refreshDays();
  }

  function isLeapChecked() { return $('leap').checked; }

  function refreshDays() {
    var cal = checkedVal('calendar');
    var y = +$('birth-year').value, m = +$('birth-month').value;
    var leap = cal === 'lunar' && isLeapChecked();
    var max;
    if (cal === 'lunar') {
      max = S.lunarMonthDays(y, m, leap);
    } else {
      max = S.solarMonthDays(y, m);
    }
    var prev = +$('birth-day').value || 1;
    var items = [];
    for (var d = 1; d <= max; d++) items.push([d, d + '일']);
    fillSelect($('birth-day'), items, Math.min(prev, max));
    updateLeapState();
    updateDateHint();
  }

  function updateLeapState() {
    var cal = checkedVal('calendar');
    var y = +$('birth-year').value, m = +$('birth-month').value;
    var leapInput = $('leap');
    var hint = $('leap-hint');
    var wrap = $('leap-label');
    if (cal !== 'lunar') {
      leapInput.checked = false;
      leapInput.disabled = true;
      wrap.style.opacity = '.5';
      hint.textContent = '음력을 선택하면 윤달 여부를 고를 수 있어요';
      hint.className = '';
      return;
    }
    wrap.style.opacity = '';
    leapInput.disabled = false;
    var lm = S.lunarLeapMonth(y);
    if (!lm) {
      leapInput.checked = false;
      hint.textContent = y + '년에는 윤달이 없어요';
      hint.className = 'hint--warn';
    } else if (lm === m) {
      hint.textContent = y + '년 윤달은 윤' + lm + '월입니다 — 윤' + lm + '월생이면 체크하세요';
      hint.className = 'hint--ok';
    } else {
      if (leapInput.checked) leapInput.checked = false;
      hint.textContent = y + '년 윤달은 윤' + lm + '월입니다 (선택한 ' + m + '월에는 윤달 없음)';
      hint.className = '';
    }
  }

  function updateDateHint() {
    var el = $('date-hint');
    var cal = checkedVal('calendar');
    var y = +$('birth-year').value, m = +$('birth-month').value, d = +$('birth-day').value;
    try {
      if (cal === 'lunar') {
        var leap = isLeapChecked();
        var s = S.lunarToSolar(y, m, d, leap);
        el.textContent = '음력 ' + y + '.' + pad2(m) + '.' + pad2(d) + (leap ? ' (윤달)' : '') + ' → 양력 ' + s.year + '.' + pad2(s.month) + '.' + pad2(s.day) + ' (' + weekdayOf(s.year, s.month, s.day) + '요일) 로 변환됩니다.';
      } else {
        var l = S.solarToLunar(y, m, d);
        el.textContent = '양력 ' + y + '.' + pad2(m) + '.' + pad2(d) + ' (' + weekdayOf(y, m, d) + '요일) → 음력 ' + l.year + '.' + pad2(l.month) + '.' + pad2(l.day) + (l.leap ? ' (윤달)' : '') + '. (사주 기준 음력은 절기와 별개예요)';
      }
      el.className = 'hint';
    } catch (e) {
      el.textContent = e.message || '날짜를 확인해 주세요.';
      el.className = 'hint hint--warn';
    }
  }

  function updateTimeControls() {
    var mode = checkedVal('timeMode');
    $('time-exact').hidden = mode !== 'time';
    $('birth-branch').hidden = mode !== 'branch';
    $('tz').disabled = mode !== 'time';
    $('night-zi').disabled = mode !== 'time';

    var hint = $('time-hint');
    if (mode === 'time') {
      var h = +$('birth-hour').value;
      var hb = Math.floor(((h + 1) % 24) / 2);
      hint.textContent = pad2(h) + '시 → ' + C.BRANCHES[hb].hanja + '時(' + C.BRANCHES[hb].ko + '시, ' + BRANCH_RANGES[hb] + ')로 계산됩니다. 시간을 정확히 모르면 ‘12지시 선택’을 이용하세요.';
      hint.className = 'hint';
    } else if (mode === 'branch') {
      hint.textContent = '시간대만 알 때 선택하세요. 子時(23:00~00:59)는 날짜 경계에 걸쳐 있어 정확한 시각 입력을 권장합니다.';
      hint.className = 'hint';
    } else {
      hint.textContent = '시주를 제외한 3주(6글자)로 풀이합니다. 입춘 등 절기 경계일이라면 년주·월주가 달라질 수 있어요.';
      hint.className = 'hint';
    }
  }

  /* ------------------------------------------------------------------ *
   *  폼 → 입력값
   * ------------------------------------------------------------------ */
  function collectInput() {
    var cal = checkedVal('calendar');
    var mode = checkedVal('timeMode');
    var input = {
      name: $('name').value.trim(),
      gender: checkedVal('gender'),
      calendar: cal,
      leap: cal === 'lunar' && isLeapChecked(),
      year: +$('birth-year').value,
      month: +$('birth-month').value,
      day: +$('birth-day').value,
      timeMode: mode,
      hour: +$('birth-hour').value,
      minute: +$('birth-minute').value,
      hourBranch: +$('birth-branch').value,
      tzOffsetMin: mode === 'time' ? (+$('tz').value || 0) : 0,
      nightZi: mode === 'time' && $('night-zi').checked
    };
    return input;
  }

  function showError(msg) {
    var box = $('form-error');
    box.textContent = '⚠ ' + msg;
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function clearError() { $('form-error').hidden = true; }

  /* ------------------------------------------------------------------ *
   *  계산 · 렌더링
   * ------------------------------------------------------------------ */
  function run(opt) {
    opt = opt || {};
    var input = collectInput();
    var result;
    try {
      result = S.calc(input);
      clearError();
    } catch (e) {
      showError(e && e.message ? e.message : '입력을 확인해 주세요.');
      return false;
    }
    var content = K.build(result);
    state.result = result;
    state.content = content;
    render(result, content);
    updateUrl(result);
    var box = $('result');
    box.hidden = false;
    box.classList.remove('in');
    void box.offsetWidth;
    box.classList.add('in');
    if (!opt.silent) {
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return true;
  }

  function buildQuery(r) {
    var p = new URLSearchParams();
    var inp = r.input;
    if (inp.name) p.set('name', inp.name);
    if (inp.gender) p.set('gender', inp.gender);
    p.set('cal', inp.calendar);
    if (inp.calendar === 'lunar') {
      p.set('y', r.lunar.year); p.set('m', r.lunar.month); p.set('d', r.lunar.day);
      if (r.lunar.leap) p.set('leap', '1');
    } else {
      p.set('y', r.solar.year); p.set('m', r.solar.month); p.set('d', r.solar.day);
    }
    p.set('tm', inp.timeMode);
    if (inp.timeMode === 'time') { p.set('h', inp.hour); p.set('mi', inp.minute); }
    else if (inp.timeMode === 'branch') { p.set('hb', inp.hourBranchInput); }
    if (inp.timeMode === 'time' && inp.tzOffsetMin) p.set('tz', inp.tzOffsetMin);
    if (inp.timeMode === 'time' && inp.nightZi) p.set('nz', '1');
    return p.toString();
  }

  function updateUrl(r) {
    try {
      var q = buildQuery(r);
      history.replaceState(null, '', location.pathname + '?' + q + location.hash);
    } catch (e) { /* ignore */ }
  }

  /* ----- 부분 렌더러 ----- */
  function fmtSolar(y, m, d) { return y + '년 ' + m + '월 ' + d + '일 (' + weekdayOf(y, m, d) + ')'; }
  function fmtLunar(l) { return l.year + '년 ' + (l.leap ? '윤' : '') + l.month + '월 ' + l.day + '일'; }

  function renderHero(r) {
    var p = r.pillars;
    var nameHtml = r.input.name ? esc(r.input.name) + '님의 사주' : '나의 사주';
    var calText;
    if (r.input.calendar === 'lunar') {
      calText = '음력 ' + fmtLunar(r.lunar) + ' · 양력 ' + fmtSolar(r.solar.year, r.solar.month, r.solar.day);
    } else {
      calText = '양력 ' + fmtSolar(r.solar.year, r.solar.month, r.solar.day) + ' · 음력 ' + fmtLunar(r.lunar);
    }
    var timeText;
    if (r.input.timeKnown) {
      if (r.input.timeMode === 'branch') {
        timeText = r.time.branchHanja + '時 (' + r.time.branchKo + '시, ' + r.time.branchRange + ')';
      } else if (r.input.tzOffsetMin) {
        timeText = pad2(r.time.rawHour) + ':' + pad2(r.time.rawMinute) + ' → ' + pad2(r.time.hour) + ':' + pad2(r.time.minute) + ' (' + r.time.branchHanja + '時) · 진태양시 ' + r.input.tzOffsetMin + '분 보정';
      } else {
        timeText = pad2(r.time.rawHour) + ':' + pad2(r.time.rawMinute) + ' (' + r.time.branchHanja + '時 · ' + r.time.branchKo + '시)';
      }
    } else {
      timeText = '태어난 시간 모름 (시주 제외)';
    }

    var rows = '';

    // 헤더 행
    rows += '<div class="pillars__row pillars__row--head" role="row">';
    rows += '<div class="pillars__th pillars__th--corner" role="columnheader">四柱</div>';
    p.forEach(function (x) {
      rows += '<div class="pillars__th" role="columnheader">' + x.label + '<small>' + (x.known ? x.hanjaLabel : '未詳') + '</small></div>';
    });
    rows += '</div>';

    // 십성 행
    rows += '<div class="pillars__row" role="row"><div class="pillars__th pillars__th--label" role="rowheader">십성<small>十神</small></div>';
    p.forEach(function (x) {
      if (!x.known) { rows += '<div class="pillars__td pillars__td--sipsung" role="cell"><span class="unknown-cell"><b>?</b>미상</span></div>'; return; }
      var master = x.key === 'day';
      rows += '<div class="pillars__td pillars__td--sipsung" role="cell"><span class="ss' + (master ? ' ss--master' : '') + '"><b>' + x.sipsungStem + '</b><small>' + (master ? '日干' : x.sipsungStemHanja) + '</small></span></div>';
    });
    rows += '</div>';

    // 천간 행
    rows += '<div class="pillars__row" role="row"><div class="pillars__th pillars__th--label" role="rowheader">천간<small>天干</small></div>';
    p.forEach(function (x) {
      if (!x.known) { rows += '<div class="pillars__td" role="cell"><span class="unknown-cell"><b>?</b>모름</span></div>'; return; }
      rows += '<div class="pillars__td" role="cell">' +
        '<span class="glyph ' + elClass(x.stemEl) + '">' + x.stemHanja + '</span>' +
        '<span class="cell-sub"><span class="glyph-sub">' + x.stemKo + ' · <i class="el-txt ' + elClass(x.stemEl) + '">' + C.ELEMENTS[x.stemEl].hanja + C.ELEMENTS[x.stemEl].ko + '</i></span>' +
        '<i class="yy ' + (x.stemYang ? 'yy--yang' : 'yy--yin') + '">' + (x.stemYang ? '양' : '음') + '</i></span>' +
        '</div>';
    });
    rows += '</div>';

    // 지지 행
    rows += '<div class="pillars__row" role="row"><div class="pillars__th pillars__th--label" role="rowheader">지지<small>地支</small></div>';
    p.forEach(function (x) {
      if (!x.known) { rows += '<div class="pillars__td" role="cell"><span class="unknown-cell"><b>?</b>모름</span></div>'; return; }
      rows += '<div class="pillars__td" role="cell">' +
        '<span class="glyph ' + elClass(x.branchEl) + '">' + x.branchHanja + '</span>' +
        '<span class="cell-sub"><span class="glyph-sub">' + x.branchKo + ' · <i class="el-txt ' + elClass(x.branchEl) + '">' + C.ELEMENTS[x.branchEl].hanja + C.ELEMENTS[x.branchEl].ko + '</i></span>' +
        '<i class="yy ' + (x.branchYang ? 'yy--yang' : 'yy--yin') + '">' + (x.branchYang ? '양' : '음') + '</i></span>' +
        '<span class="glyph-sub" style="opacity:.75">' + x.branchAnimal + '</span>' +
        '</div>';
    });
    rows += '</div>';

    // 지장간 행
    rows += '<div class="pillars__row" role="row"><div class="pillars__th pillars__th--label" role="rowheader">지장간<small>藏干</small></div>';
    p.forEach(function (x) {
      if (!x.known) { rows += '<div class="pillars__td" role="cell"><span class="unknown-cell">—</span></div>'; return; }
      rows += '<div class="pillars__td" role="cell"><div class="hidden-list">' +
        x.hidden.map(function (h) {
          return '<span class="hidden-stem ' + elClass(h.el) + '" title="' + h.label + '"><b>' + h.hanja + '</b><small>' + h.sipsung + '</small></span>';
        }).join('') + '</div></div>';
    });
    rows += '</div>';

    // 12운성 행
    rows += '<div class="pillars__row" role="row"><div class="pillars__th pillars__th--label" role="rowheader">12운성<small>運星</small></div>';
    p.forEach(function (x) {
      if (!x.known) { rows += '<div class="pillars__td" role="cell"><span class="unknown-cell">—</span></div>'; return; }
      var m = x.unsungLong.match(/^(.+?)\((.+)\)$/);
      rows += '<div class="pillars__td" role="cell"><span class="unsung-text">' + (m ? m[1] : x.unsung) + '<small>' + (m ? m[2] : '') + '</small></span></div>';
    });
    rows += '</div>';

    // 요약 칩
    var lacking = [];
    r.elements.counts.forEach(function (c, i) { if (c === 0) lacking.push(i); });
    var minC = Math.min.apply(null, r.elements.counts);
    var lackIdx = lacking.length ? lacking[0] : r.elements.counts.indexOf(minC);
    var chips = '';
    chips += '<span class="fact"><i class="' + elClass(r.dayMaster.el) + '" style="background:var(--c)"></i>일간 <b>' + r.dayMaster.hanja + r.dayMaster.elKo + '</b></span>';
    chips += '<span class="fact">일지 <b>' + r.dayMaster.branchHanja + ' (' + r.dayMaster.branchAnimal + ')</b></span>';
    chips += '<span class="fact">강약 <b>' + r.strength.label + '</b></span>';
    chips += '<span class="fact">음양 <b>양 ' + r.yinYang.yang + ' · 음 ' + r.yinYang.yin + '</b></span>';
    chips += '<span class="fact">보완 오행 <b>' + C.ELEMENTS[lackIdx].hanja + ' ' + C.ELEMENTS[lackIdx].ko + '</b> ' + (r.elements.counts[lackIdx] === 0 ? '(0자)' : '(' + r.elements.counts[lackIdx] + '자)') + '</span>';
    chips += '<span class="fact">띠 <b>' + r.yearAnimal + '</b> (입춘 기준)</span>';

    var warn = r.boundaryWarning ? '<div class="warn-box" role="note">⚠ ' + esc(r.boundaryWarning) + '</div>' : '';

    return '<article class="hero">' +
      '<div class="hero__top">' +
        '<div>' +
          '<span class="hero__badge">四柱原局 · 사주 원국</span>' +
          '<h2 class="hero__name">' + nameHtml + (r.input.gender ? '<small>' + (r.input.gender === 'F' ? '여성' : '남성') + '</small>' : '') + '</h2>' +
          '<p class="hero__meta"><b>' + esc(calText) + '</b><br>' + esc(timeText) + '</p>' +
        '</div>' +
        '<div class="hero__actions">' +
          '<button type="button" class="btn btn--dark" data-act="copy-summary">요약 복사</button>' +
          '<button type="button" class="btn btn--dark" data-act="copy-link">링크 복사</button>' +
          '<button type="button" class="btn btn--dark" data-act="share" id="share-btn"' + (navigator.share ? '' : ' hidden') + '>공유</button>' +
        '</div>' +
      '</div>' +
      '<div class="pillars" role="table" aria-label="사주 원국표 (년주·월주·일주·시주)">' + rows + '</div>' +
      '<div class="hero__summary">' + chips + '</div>' +
      warn +
    '</article>';
  }

  function renderNature(c) {
    var n = c.nature;
    return '<article class="card">' +
      '<p class="eyebrow">일간 본원 · Day Master</p>' +
      '<h3 class="nature__title">' + esc(n.title) + '</h3>' +
      '<p class="nature__sub">' + esc(n.sub) + '</p>' +
      '<ul class="keywords">' + n.keywords.map(function (k) { return '<li>#' + esc(k) + '</li>'; }).join('') + '</ul>' +
      '<p>' + esc(n.body) + '</p>' +
      '<div class="good-bad">' +
        '<div class="good"><h4>강점 · 지혜</h4>' + esc(n.good) + '</div>' +
        '<div class="bad"><h4>주의할 점</h4>' + esc(n.caution) + '</div>' +
      '</div>' +
    '</article>';
  }

  function renderElements(r, c) {
    var e = c.elements;
    var total = r.elements.total;
    var counts = r.elements.counts;
    // 도넛
    var acc = 0, parts = [];
    counts.forEach(function (cnt, i) {
      if (!cnt) return;
      var a = acc / total * 360, b = (acc + cnt) / total * 360;
      parts.push('var(--el-' + EL_KEYS[i] + ') ' + a.toFixed(2) + 'deg ' + b.toFixed(2) + 'deg');
      acc += cnt;
    });
    var donut = 'conic-gradient(' + (parts.length ? parts.join(', ') : '#d8cbb0 0deg 360deg') + ')';

    var bars = counts.map(function (cnt, i) {
      var el = C.ELEMENTS[i];
      var pct = r.elements.pct[i];
      return '<li class="ohang__bar">' +
        '<span class="ohang__name ' + elClass(i) + '"><span class="hanja">' + el.hanja + '</span>' + el.ko + '<small>' + el.name + '</small></span>' +
        '<span class="bar"><i class="bar__fill ' + elClass(i) + '" style="width:' + pct + '%;background:var(--el-' + EL_KEYS[i] + ')"></i></span>' +
        '<span class="ohang__num' + (cnt === 0 ? ' is-zero' : '') + '">' + cnt + '개<small>' + pct + '%</small></span>' +
      '</li>';
    }).join('');

    var meta = '';
    if (e.lacking.length) meta += '<span class="meta-chip meta-chip--lack">부족: ' + e.lacking.map(function (i) { return C.ELEMENTS[i].hanja + ' ' + C.ELEMENTS[i].ko; }).join(' · ') + ' (0개)</span>';
    else if (e.weak.length) meta += '<span class="meta-chip meta-chip--lack">약한 오행: ' + e.weak.map(function (i) { return C.ELEMENTS[i].hanja + ' ' + C.ELEMENTS[i].ko; }).join(' · ') + ' (' + e.minCount + '개)</span>';
    if (e.excess.length) meta += '<span class="meta-chip meta-chip--excess">과다: ' + e.excess.map(function (i) { return C.ELEMENTS[i].hanja + ' ' + C.ELEMENTS[i].ko; }).join(' · ') + ' (' + e.maxCount + '개)</span>';
    meta += '<span class="meta-chip">' + (r.input.timeKnown ? '8글자' : '6글자(시주 제외)') + ' 기준</span>';

    var tips = e.tips.map(function (t) {
      return '<div class="tip">' +
        '<div class="tip__head"><span class="tip__tag" style="background:' + C.ELEMENTS[t.idx].color + '">' + t.kind + '</span><h4 class="tip__title">' + esc(t.title) + '</h4></div>' +
        '<ul>' + t.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' +
      '</div>';
    }).join('');

    var lucky = c.lucky, li = lucky.info;
    var luckyHtml = '<div class="tip">' +
      '<div class="tip__head"><span class="tip__tag" style="background:' + C.ELEMENTS[lucky.idx].color + '">행운</span><h4 class="tip__title">보완 오행 ' + li.hanja + ' ' + li.ko + ' — 오늘의 행운 포인트</h4></div>' +
      '<ul>' +
        '<li>행운의 색: ' + esc(li.color) + '</li>' +
        '<li>행운의 숫자: ' + esc(lucky.number) + '</li>' +
        '<li>방향: ' + esc(li.direction) + '</li>' +
        '<li>아이템: ' + esc(li.item) + '</li>' +
      '</ul>' +
    '</div>';

    return '<article class="card">' +
      '<div class="card__head"><h3 class="card__title">오행 분석 <small>FIVE ELEMENTS</small></h3><p class="card__sub">' + esc(e.summary) + '</p></div>' +
      '<div class="ohang">' +
        '<div class="ohang__donut" style="--donut:' + donut + '"><div class="ohang__hole"><b>' + total + '</b><small>글자</small></div></div>' +
        '<ul class="ohang__bars">' + bars + '</ul>' +
      '</div>' +
      '<div class="ohang__meta">' + meta + '</div>' +
      '<p style="margin-top:14px">' + esc(e.balanceNote) + '</p>' +
      '<div class="tips">' + tips + luckyHtml + '</div>' +
    '</article>';
  }

  function renderSipsung(r, c) {
    var s = c.sipsung;
    var chips = s.list.map(function (x) {
      return '<div class="ss-chip' + (x.count === 0 ? ' is-zero' : '') + '" title="' + esc(x.keyword) + '">' +
        '<b>' + x.name + '</b><small>' + x.hanja + '</small><span>' + x.count + '</span></div>';
    }).join('');
    var groups = s.groupList.map(function (g) {
      return '<div class="ss-group' + (g.name === s.top ? ' is-top' : '') + '"><b>' + g.name + '</b><span>' + g.count + '개</span></div>';
    }).join('');
    // 가장 강한 그룹 풀이
    var topG = s.groupList.filter(function (g) { return g.name === s.top; })[0];
    var topText = s.topText || topG.info[topG.count >= 3 ? 'many' : (topG.count >= 1 ? 'some' : 'none')];

    return '<article class="card">' +
      '<div class="card__head"><h3 class="card__title">십성 구성 <small>TEN GODS</small></h3><p class="card__sub">일간을 기준으로 본 여덞 글자의 관계 · 일간 포함 8글자 기준</p></div>' +
      '<div class="ss-grid">' + chips + '</div>' +
      '<div class="ss-groups">' + groups + '</div>' +
      '<p style="margin-top:14px"><b>' + esc(s.summary) + '</b></p>' +
      '<p>' + esc(topText) + '</p>' +
    '</article>';
  }

  function renderSeun(c) {
    var s = c.seun2027;
    var bullets = s.bullets.map(function (b) {
      return '<li><b>' + esc(b.label) + '</b><p>' + esc(b.text) + '</p></li>';
    }).join('');
    var inter = s.interactions.length ? '<div class="seun__inter">' + s.interactions.map(function (x) {
      return '<p class="inter-line"><b>' + esc(x.who) + '</b>' + esc(x.text) + '</p>';
    }).join('') + '</div>' : '';
    return '<article class="card card--seun">' +
      '<div class="seun__head"><span class="seun__badge">' + esc(s.badge) + '</span><h3 class="seun__title">' + esc(s.title) + '</h3></div>' +
      '<p class="seun__intro">' + esc(s.intro) + '</p>' +
      s.flow.map(function (t) { return '<p class="seun__flow">' + esc(t) + '</p>'; }).join('') +
      '<ul class="seun__bullets">' + bullets + '</ul>' +
      inter +
      '<div class="seun__prev"><h4>' + esc(c.seun2026.title) + '</h4><p>' + esc(c.seun2026.text) + '</p></div>' +
    '</article>';
  }

  function renderFortuneCards(r, c) {
    var cards = [
      { icon: '💰', label: '재물운 · WEALTH', data: c.wealth },
      { icon: '💞', label: '연애 · 대인운 · LOVE', data: c.love },
      { icon: '🧭', label: '직업운 · CAREER', data: c.career },
      { icon: '🌿', label: '건강운 · HEALTH', data: c.health, yearNote: '2027년 건강: ' + c.seun2027.bullets[2].text }
    ];
    return '<div class="fortune-grid">' + cards.map(function (card) {
      var d = card.data;
      return '<article class="card">' +
        '<div class="fc__head">' +
          '<span class="fc__icon" aria-hidden="true">' + card.icon + '</span>' +
          '<div><p class="fc__label">' + card.label + '</p><h3 class="fc__title">' + esc(d.headline) + '</h3></div>' +
        '</div>' +
        d.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        (d.yearNote || card.yearNote ? '<p class="fc__year"><span>2027</span>' + esc(d.yearNote || card.yearNote) + '</p>' : '') +
      '</article>';
    }).join('') + '</div>';
  }

  function renderPromoSlot() {
    // AD_SLOT_MID : 결과 중간(운세 카드 아래) 제휴 추천 배너 자리
    //   쿠팡파트너스 · 크몽 상품 링크를 아래 <a> 의 href 에 넣고 문구를 바꾸면 됩니다.
    return '<!-- AD_SLOT_MID -->' +
      '<section class="promo-slot" id="ad-slot-mid" aria-label="제휴 추천">' +
        '<div>' +
          '<span class="promo-slot__tag">AD · 추천</span>' +
          '<h4>제휴 추천 배너 자리</h4>' +
          '<p>쿠팡파트너스 · 크몽 상품 · 애드센스 광고를 이 영역에 바로 넣을 수 있습니다.</p>' +
        '</div>' +
        '<a class="btn btn--ghost" href="#" aria-disabled="true" onclick="return false">추천 보기 →</a>' +
      '</section>';
  }

  function renderToday(c) {
    var t = c.today, lk = t.lucky;
    return '<article class="card card--today">' +
      '<div class="today__head">' +
        '<div>' +
          '<p class="eyebrow">오늘의 운세 · TODAY</p>' +
          '<h3 class="today__title">' + esc(t.headline) + '</h3>' +
          '<p class="today__date">' + esc(t.dateText) + ' · ' + t.ganji + '日 (' + t.ganjiKo + '일)</p>' +
        '</div>' +
        '<div class="today__seal" aria-hidden="true">' + t.ganji + '</div>' +
      '</div>' +
      '<p style="margin-top:14px">' + esc(t.text) + '</p>' +
      '<div class="lucky-row">' +
        '<div class="lucky"><small>행운의 색</small><b>' + esc(lk.color) + '</b></div>' +
        '<div class="lucky"><small>행운의 숫자</small><b>' + esc(lk.number) + '</b></div>' +
        '<div class="lucky"><small>방향</small><b>' + esc(lk.direction) + '</b></div>' +
        '<div class="lucky"><small>보완 오행</small><b>' + lk.hanja + ' ' + lk.ko + '</b></div>' +
      '</div>' +
    '</article>';
  }

  function renderSinsal(r, c) {
    var hasS = c.sinsal.length, hasI = c.interactions.length;
    if (!hasS && !hasI) return '';
    var sHtml = '', iHtml = '';
    if (hasS) {
      sHtml = '<p class="card__sub" style="margin-bottom:8px">신살(神煞) — 사주에 함께 있는 특별한 별</p>' +
        c.sinsal.map(function (s) {
          return '<div class="sinsal-item"><div><b>' + esc(s.name) + '</b> <small>' + esc(s.hanja) + (s.branch ? ' · ' + s.branch : '') + '</small></div><div>' + esc(s.text) + '</div></div>';
        }).join('');
    }
    if (hasI) {
      iHtml = '<p class="card__sub" style="margin:16px 0 8px">지지 관계(合·沖·刑) — 사주 안 지지끼리의 작용</p>' +
        c.interactions.map(function (x) {
          return '<div class="inter-item"><b>' + esc(x.who) + '</b><div>' + esc(x.text) + '</div></div>';
        }).join('');
    }
    return '<article class="card">' +
      '<div class="card__head"><h3 class="card__title">신살 · 지지 관계 <small>SYMBOLS</small></h3></div>' +
      sHtml + iHtml +
    '</article>';
  }

  function renderDetails(c) {
    return '<article class="card">' +
      '<div class="card__head"><h3 class="card__title">만세력 계산 기준 <small>METHOD</small></h3></div>' +
      '<div class="details"><ul>' + c.details.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>' +
    '</article>';
  }

  function renderShareBar() {
    return '<div class="share-bar">' +
      '<button type="button" class="btn btn--ghost" data-act="copy-summary">📋 요약 텍스트 복사</button>' +
      '<button type="button" class="btn btn--ghost" data-act="copy-link">🔗 결과 링크 복사</button>' +
      '<button type="button" class="btn btn--ghost" data-act="share" id="share-btn-2"' + (navigator.share ? '' : ' hidden') + '>📤 공유하기</button>' +
      '<button type="button" class="btn btn--ghost" data-act="top">↑ 입력으로 돌아가기</button>' +
    '</div>';
  }

  function render(r, c) {
    var html = renderHero(r) +
      '<h2 class="section-title">타고난 성향 <small>NATURE</small></h2>' + renderNature(c) +
      '<h2 class="section-title">오행과 십성 <small>BALANCE</small></h2>' + renderElements(r, c) + renderSipsung(r, c) +
      '<h2 class="section-title">2027 신년운세 <small>ANNUAL</small></h2>' + renderSeun(c) +
      '<h2 class="section-title">운세 풀이 <small>FORTUNE</small></h2>' + renderFortuneCards(r, c) +
      renderPromoSlot() +
      '<h2 class="section-title">오늘의 운세 <small>DAILY</small></h2>' + renderToday(c) +
      '<h2 class="section-title">신살과 관계 <small>SYMBOLS</small></h2>' + renderSinsal(r, c) +
      '<h2 class="section-title">계산 기준 <small>METHOD</small></h2>' + renderDetails(c) +
      renderShareBar();
    $('result').innerHTML = html;
  }

  /* ------------------------------------------------------------------ *
   *  복사 · 공유 · 토스트
   * ------------------------------------------------------------------ */
  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 2400);
  }

  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? okMsg : '복사가 어려우면 내용을 길게 눌러 직접 복사해 주세요.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else fallback();
  }

  function shareUrl() { return location.href; }

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest ? ev.target.closest('[data-act]') : null;
    if (!btn || !state.content) return;
    var act = btn.getAttribute('data-act');
    if (act === 'copy-summary') {
      copyText(state.content.summaryText + '\n' + shareUrl(), '요약을 복사했어요. 어디에든 붙여넣어 보세요!');
    } else if (act === 'copy-link') {
      copyText(shareUrl(), '결과 링크를 복사했어요. 열면 같은 사주가 바로 나와요!');
    } else if (act === 'share') {
      if (navigator.share) {
        navigator.share({
          title: (state.result.input.name ? state.result.input.name + '님의 ' : '') + '사주 풀이 — 四柱命理',
          text: state.content.summaryText,
          url: shareUrl()
        }).catch(function () { /* 사용자가 취소 */ });
      } else {
        copyText(shareUrl(), '이 브라우저는 공유가 안 돼 링크를 대신 복사했어요.');
      }
    } else if (act === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      var nameInput = $('name');
      if (nameInput) setTimeout(function () { nameInput.focus({ preventScroll: true }); }, 500);
    }
  });

  /* ------------------------------------------------------------------ *
   *  URL 파라미터 → 폼 채우기
   * ------------------------------------------------------------------ */
  function applyParams(q) {
    if (q.has('name')) $('name').value = q.get('name').slice(0, 20);
    setChecked('gender', q.get('gender') || '');
    var cal = q.get('cal') === 'lunar' ? 'lunar' : 'solar';
    setChecked('calendar', cal);
    var y = parseInt(q.get('y'), 10), m = parseInt(q.get('m'), 10), d = parseInt(q.get('d'), 10);
    if (y >= 1900 && y <= 2050) $('birth-year').value = String(y);
    if (m >= 1 && m <= 12) $('birth-month').value = String(m);
    // 달력을 먼저 세팅해야 윤달·일수 계산이 맞는다
    var leapWanted = q.get('leap') === '1';
    if (cal === 'lunar' && leapWanted && S.lunarLeapMonth(+$('birth-year').value) === +$('birth-month').value) {
      $('leap').checked = true;
    }
    refreshDays();
    if (d >= 1 && d <= +$('birth-day').options.length) $('birth-day').value = String(d);
    updateDateHint();

    var tm = q.get('tm');
    if (tm !== 'time' && tm !== 'branch' && tm !== 'unknown') tm = 'time';
    setChecked('timeMode', tm);
    var h = parseInt(q.get('h'), 10), mi = parseInt(q.get('mi'), 10), hb = parseInt(q.get('hb'), 10);
    if (h >= 0 && h <= 23) $('birth-hour').value = String(h);
    if (mi >= 0 && mi <= 59) $('birth-minute').value = String(mi);
    if (hb >= 0 && hb <= 11) $('birth-branch').value = String(hb);
    var tz = parseInt(q.get('tz'), 10);
    if (!isNaN(tz) && $('tz').querySelector('option[value="' + tz + '"]')) $('tz').value = String(tz);
    $('night-zi').checked = q.get('nz') === '1';
    updateTimeControls();
  }

  /* ------------------------------------------------------------------ *
   *  이벤트 연결 · 시작
   * ------------------------------------------------------------------ */
  function bind() {
    ['calendar', 'timeMode'].forEach(function (name) {
      document.querySelectorAll('input[name="' + name + '"]').forEach(function (el) {
        el.addEventListener('change', function () {
          if (name === 'calendar') refreshDays(); else updateTimeControls();
        });
      });
    });
    $('birth-year').addEventListener('change', function () { refreshDays(); });
    $('birth-month').addEventListener('change', function () { refreshDays(); });
    $('birth-day').addEventListener('change', updateDateHint);
    $('leap').addEventListener('change', function () { refreshDays(); });
    $('birth-hour').addEventListener('change', updateTimeControls);
    $('birth-minute').addEventListener('change', updateTimeControls);

    $('saju-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      run();
    });
    $('name').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); run(); }
    });
  }

  function boot() {
    initSelects();
    bind();
    updateTimeControls();
    updateDateHint();
    try {
      var q = new URLSearchParams(location.search);
      if (q.has('y')) {
        applyParams(q);
        run({ silent: false });
      }
    } catch (e) { /* ignore malformed query */ }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
