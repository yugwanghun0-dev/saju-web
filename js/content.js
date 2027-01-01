/* ============================================================================
 *  content.js — 사주 풀이 문안(콘텐츠) 생성
 *  saju.js 의 calc() 결과를 받아 화면에 그릴 풀이 글을 만듭니다.
 *  (전통 명리학의 상징 해석을 바탕으로 한 참고용 콘텐츠입니다.)
 * ========================================================================== */
(function (root) {
  'use strict';

  var C = root.Saju.constants;

  /* ------------------------------------------------------------------ *
   *  일간(본원) 성향 — 10천간
   * ------------------------------------------------------------------ */
  var STEM_NATURE = [
    {
      title: '甲木 · 하늘을 향해 곧게 자라는 큰 나무',
      keywords: ['리더십', '성장', '원칙'],
      body: '甲木은 땅을 뚫고 하늘로 곧게 뻗는 큰 나무의 기운입니다. 목표가 뚜렷하고 한번 정한 방향을 쉽게 바꾸지 않으며, 맡은 일에서는 앞장서는 리더십을 발휘합니다. 겉으로는 단단하고 의젓하지만 속에는 따뜻한 정이 있어, 신뢰하는 사람에게는 끝까지 힘이 되어 줍니다.',
      good: '추진력 · 책임감 · 공정함 — 사람들이 기대고 싶어 하는 존재감',
      caution: '고집이 세 보이거나 융통성이 부족해 보일 수 있어요. 작은 일에서도 남의 의견을 한 번 더 들어보면 훨씬 부드러워집니다.'
    },
    {
      title: '乙木 · 부드럽게 휘어지며 어디서나 피어나는 넝쿨',
      keywords: ['유연함', '감수성', '적응력'],
      body: '乙木은 담쟁이넝쿨이나 화초처럼 유연하게 환경을 타고 올라가는 기운입니다. 부드럽지만 끈질기고, 관계 속에서 상대의 마음을 잘 읽어 조화롭게 어울립니다. 겉은 온순해 보여도 자신이 원하는 것을 조용히 끝까지 해내는 은근한 고집이 있습니다.',
      good: '적응력 · 섬세함 · 인간관계의 윤활유 — 어떤 자리에서도 살아남는 생명력',
      caution: '주변에 휩쓸려 내 의사를 미루기 쉬워요. 작은 일이라도 “저는 이게 좋아요”를 먼저 말해 보세요.'
    },
    {
      title: '丙火 · 모든 것을 환히 비추는 태양',
      keywords: ['열정', '표현력', '사교성'],
      body: '丙火는 만물을 비추는 태양의 기운입니다. 밝고 정열적이며 감정이 얼굴과 말에 그대로 드러나 사람들을 끌어당깁니다. 베풀기를 좋아하고 무리에 활기를 불어넣는 타입이지만, 감정 기복이 크고 한번 화가 나면 빠르게 달아오르는 면도 있습니다.',
      good: '추진력 · 낙천성 · 분위기 메이커 — 어디서나 주목받는 에너지',
      caution: '급하게 결정하거나 말이 앞서는 순간이 있어요. 한 박자 쉬어가면 실수가 줄어듭니다.'
    },
    {
      title: '丁火 · 어둠 속을 따뜻하게 밝히는 촛불과 별빛',
      keywords: ['섬세함', '직관', '헌신'],
      body: '丁火는 촛불이나 별처럼 은은하지만 오래가는 빛의 기운입니다. 겉은 조용하고 차분하지만 속에는 뜨거운 열정과 예민한 감수성이 있습니다. 직관이 뛰어나 남이 놓치는 디테일을 잘 알아차리고, 마음을 준 사람에게 한없이 다정하고 헌신적입니다.',
      good: '집중력 · 본질을 읽는 눈 · 따뜻한 공감 — 가까운 사람에게 큰 힘이 되는 사람',
      caution: '생각이 많아지고 혼자 앓는 일이 생겨요. 기대고 싶을 때는 먼저 손을 내밀어도 괜찮습니다.'
    },
    {
      title: '戊土 · 묵묵히 모든 것을 품는 태산',
      keywords: ['신뢰', '중재', '포용력'],
      body: '戊土는 높고 넓은 산처럼 든든하고 믿음직스러운 흙의 기운입니다. 말수가 많지 않아도 맡은 일은 끝까지 해내고, 사람들 가운데에서 품어주는 중재자 역할을 잘합니다. 변화가 두려워 새로운 시도에 느린 면이 있지만, 한번 발을 딛은 곳에서는 누구보다 흔들림이 없습니다.',
      good: '안정감 · 포용력 · 책임감 — 어려울 때 의지하게 되는 버팀목',
      caution: '변화를 미루다 기회를 놓치기 쉬워요. 작은 변화부터 하나씩 시도해 보세요.'
    },
    {
      title: '己土 · 곡식과 풀을 기르는 기름진 논밭',
      keywords: ['현실감각', '배려', '실행력'],
      body: '己土는 만물을 길러내는 부드러운 논밭의 흙입니다. 현실 감각이 뛰어나고 꼼꼼하게 챙기는 실무형으로, 주변 사람들의 필요를 말보다 행동으로 채워 줍니다. 속이 깊고 참을성이 많지만, 속마음을 잘 표현하지 않아 지칠 때가 있습니다.',
      good: '실행력 · 배려심 · 디테일 — 조직을 조용히 굴러가게 만드는 사람',
      caution: '남의 부탁을 다 받아주다 지치지 않게, 나를 위한 시간을 먼저 챙겨 보세요.'
    },
    {
      title: '庚金 · 단단하고 결단력 있는 강철과 보검',
      keywords: ['결단력', '의리', '추진력'],
      body: '庚金은 잘 벼린 칼이나 단단한 쇠의 기운입니다. 옳고 그름이 분명하고 결단이 빠르며, 한번 마음먹은 일은 거침없이 밀고 나갑니다. 의리를 중요하게 여겨 친한 사람을 끝까지 챙기고, 불의를 참지 못하는 정의감이 있습니다.',
      good: '결단력 · 추진력 · 의리 — 맡기면 확실하게 해내는 사람',
      caution: '말이 직설적이어서 상대가 상처받을 수 있어요. 한 마디 더 다듬어 말하면 신뢰가 배가 됩니다.'
    },
    {
      title: '辛金 · 빛나는 보석, 예리한 가위',
      keywords: ['세련됨', '자존심', '정확함'],
      body: '辛金은 갈고닦은 보석처럼 섬세하고 빛나는 기운입니다. 미적 감각과 자존심이 강하고, 정확하고 깔끔한 것을 좋아합니다. 겉은 부드럽지만 속은 단단해 남에게 쉽게 휘둘리지 않으며, 작은 결점도 놓치지 않는 예리함이 있습니다.',
      good: '심미안 · 정확성 · 품격 — 일의 완성도를 높이는 사람',
      caution: '완벽을 바라다 스스로와 남을 몰아세우기 쉬워요. 80%만 되어도 충분하다고 생각해 보세요.'
    },
    {
      title: '壬水 · 모든 강을 품는 바다',
      keywords: ['지혜', '포용', '활동성'],
      body: '壬水는 큰 강과 바다처럼 넓고 깊은 물의 기운입니다. 생각이 크고 도량이 넓어 사소한 일에 얽매이지 않으며, 상황을 읽는 지혜가 뛰어납니다. 흐름을 따라 유연하게 움직이고 싶어 하며, 자유를 구속하는 것에는 답답함을 느낍니다.',
      good: '큰 그림을 보는 지혜 · 적응력 · 활동력 — 판을 넓히는 사람',
      caution: '일을 벌여 놓고 마무리가 흐려지기 쉬워요. 끝맺음 한 가지를 정해 두면 좋습니다.'
    },
    {
      title: '癸水 · 조용히 스며드는 이슬과 샘물',
      keywords: ['감수성', '관찰력', '끈기'],
      body: '癸水는 이슬비나 샘물처럼 조용히 스며드는 물의 기운입니다. 감수성이 풍부하고 관찰력이 뛰어나 남의 기분과 분위기를 섬세하게 읽습니다. 겉으로는 약해 보이지만 돌을 뚫는 물처럼 한번 마음먹은 일은 끈기 있게 해냅니다.',
      good: '섬세한 관찰력 · 상상력 · 끈기 — 보이지 않는 것을 알아채는 사람',
      caution: '생각이 지나치게 많아져 걱정이 앞서기 쉬워요. 지금 할 수 있는 한 가지에 집중해 보세요.'
    }
  ];

  /* ------------------------------------------------------------------ *
   *  오행 정보 — 보완 팁
   * ------------------------------------------------------------------ */
  var ELEMENT_INFO = [
    {
      ko: '목', hanja: '木', trait: '성장과 시작, 기획의 기운',
      organ: '간 · 담 · 눈 · 근육 · 신경', excess: '눈의 피로, 근육 뭉침, 스트레스성 두통',
      color: '청록 · 초록', direction: '동쪽', taste: '신맛',
      foods: '채소 · 녹차 · 매실 · 미나리', activities: '산책 · 등산 · 스트레칭 · 독서',
      habit: '아침 스트레칭과 규칙적인 독서', item: '초록색 소품, 화분, 나무 소재 액세서리'
    },
    {
      ko: '화', hanja: '火', trait: '열정과 표현, 확산의 기운',
      organ: '심장 · 혈관 · 소장', excess: '가슴 두근거림, 불면, 염증·구내염',
      color: '빨강 · 주황 · 자주', direction: '남쪽', taste: '쓴맛',
      foods: '따뜻한 차 · 토마토 · 고추 · 쑥갓', activities: '유산소 운동 · 햇볕 쬐기 · 사람 만나기',
      habit: '하루 한 번 웃고 마음을 표현하기', item: '붉은색 소품, 햇볕 잘 드는 자리'
    },
    {
      ko: '토', hanja: '土', trait: '안정과 중재, 신뢰의 기운',
      organ: '비위(소화기) · 근육 · 입', excess: '체함, 위장 부담, 체중 증가',
      color: '노랑 · 베이지 · 갈색', direction: '중앙 · 남서쪽', taste: '단맛',
      foods: '곡물 · 단호박 · 고구마 · 대추', activities: '흙길 걷기 · 정리정돈 · 요리',
      habit: '규칙적인 식사 시간 지키기', item: '누런색·베이지색 소품, 도자기 그릇'
    },
    {
      ko: '금', hanja: '金', trait: '결단과 정리, 단단함의 기운',
      organ: '폐 · 기관지 · 피부 · 대장', excess: '기관지·피부 건조, 알레르기, 변비',
      color: '흰색 · 회색 · 금속색', direction: '서쪽', taste: '매운맛',
      foods: '배 · 무 · 마늘 · 도라지', activities: '호흡 운동 · 근력 운동 · 대청소',
      habit: '숨 고르기와 물건 비우기', item: '흰색·실버 소품, 금속 액세서리'
    },
    {
      ko: '수', hanja: '水', trait: '지혜와 포용, 흐름의 기운',
      organ: '신장 · 방광 · 뼈 · 귀', excess: '냉증, 부종, 허리·무릎 시림',
      color: '검정 · 남색 · 파랑', direction: '북쪽', taste: '짠맛',
      foods: '해조류 · 검은콩 · 미역 · 검은깨', activities: '수영 · 반신욕 · 명상',
      habit: '충분한 수면과 물 마시기', item: '남색·검정 소품, 물병·가습기'
    }
  ];

  /* ------------------------------------------------------------------ *
   *  십성(十神) 풀이
   * ------------------------------------------------------------------ */
  var SIPSUNG_INFO = {
    '비견': {
      hanja: '比肩', keyword: '자립 · 동료',
      flow: '스스로 서려는 기운이 강해지는 날입니다. 내 페이스대로 밀고 나가기 좋고, 동료·친구와 힘을 합칠 일이 생기기도 합니다. 다만 고집이 앞서면 마찰이 생길 수 있으니 한 발 물러서는 여유가 필요합니다.',
      year: '자립심과 주관이 또렷해지는 해입니다. 내 이름으로 무언가를 시작하거나 동료와 함께 판을 짜기 좋은 시기이며, 경쟁보다 협력을 택할 때 결실이 커집니다.'
    },
    '겁재': {
      hanja: '劫財', keyword: '경쟁 · 추진',
      flow: '경쟁심과 추진력이 살아나는 날입니다. 남보다 먼저 나서기 좋지만 지출도 함께 늘기 쉬우니 지갑을 조심하세요. 가까운 사람과의 약속은 분명하게 정해 두는 것이 좋습니다.',
      year: '도전과 경쟁의 기운이 강한 해입니다. 과감하게 밀어붙이는 힘은 좋지만, 동업·동반 투자·보증처럼 돈이 얽히는 일은 문서로 분명히 해 두세요.'
    },
    '식신': {
      hanja: '食神', keyword: '표현 · 여유',
      flow: '마음이 편안해지고 생각이 술술 풀리는 날입니다. 맛있는 음식, 취미, 글쓰기처럼 나를 드러내는 일에 잘 풀리고 인복도 따릅니다.',
      year: '표현과 창작, 배움의 기운이 무르익는 해입니다. 하고 싶던 일을 시작하거나 실력을 키우기 좋고, 꾸준히 쌓은 재능이 자연스럽게 수입으로 이어질 수 있습니다.'
    },
    '상관': {
      hanja: '傷官', keyword: '재능 · 반항',
      flow: '머리가 잘 돌아가고 아이디어가 샘솟는 날입니다. 다만 말이 날카로워지기 쉬우니 윗사람·고객과의 언성은 한 톤 낮추세요.',
      year: '재능과 개성이 크게 빛나는 해입니다. 새로운 시도나 이직·창업 같은 변화가 어울리지만, 윗사람이나 규칙과 부딪히기 쉬우니 언행을 다듬어야 합니다.'
    },
    '편재': {
      hanja: '偏財', keyword: '기회 · 활동',
      flow: '예상 밖의 기회와 만남이 생기기 쉬운 날입니다. 활동 범위를 넓히면 뜻밖의 수입이나 거래가 따라올 수 있으나, 즉흥적인 지출도 경계하세요.',
      year: '활동 무대가 넓어지고 돈이 움직이는 해입니다. 영업·투자·부업 등 여러 통로를 두드리기 좋지만, 확장이 과하면 새는 돈도 커지니 비율을 정해 두세요.'
    },
    '정재': {
      hanja: '正財', keyword: '안정 · 성실',
      flow: '한 우물만 파는 것이 잘 맞는 날입니다. 계획한 일을 차분히 챙기고 돈 기록을 점검하기 좋으며, 약속과 규칙을 지키면 신뢰가 쌓입니다.',
      year: '꾸준함이 보상받는 안정적인 해입니다. 월급·계약·적립처럼 정해진 통로에서 성실히 쌓은 만큼 손에 남으며, 결혼·집 마련 같은 현실적인 목표를 세우기 좋습니다.'
    },
    '편관': {
      hanja: '偏官', keyword: '압박 · 결단',
      flow: '긴장감이 높고 책임이 무겁게 다가오는 날입니다. 실무 능력을 증명할 기회이자, 과로·수면 부족·말다툼을 조심해야 하는 하루입니다.',
      year: '도전과 책임이 따르는 해입니다. 승부를 걸고 성과를 내기 좋은 시기지만, 체력 소모와 갈등·수술·사고 같은 돌발 변수도 함께 경계해야 합니다.'
    },
    '정관': {
      hanja: '正官', keyword: '질서 · 승진',
      flow: '규칙과 예의가 빛을 발하는 날입니다. 공적인 자리, 면접, 계약, 보고에 유리하고 윗사람의 신뢰를 얻기 좋습니다. 다만 지나친 눈치와 부담감은 피하세요.',
      year: '조직과 사회적 자리에서 인정받기 좋은 해입니다. 승진·자격·계약·명예 같은 공식적인 결실을 기다려 볼 수 있으며, 규율을 지키는 태도가 힘이 됩니다.'
    },
    '편인': {
      hanja: '偏印', keyword: '직관 · 몰입',
      flow: '혼자 집중하고 생각을 정리하기 좋은 날입니다. 남다른 아이디어가 떠오르지만, 해석이 지나치게 깊어져 걱정이 앞설 수 있으니 균형을 잡으세요.',
      year: '배움과 연구, 내면의 성장이 깊어지는 해입니다. 자격증·전문 기술·창의적인 분야에서 두각을 보이지만, 고립되거나 의심이 많아지지 않도록 소통을 챙기세요.'
    },
    '정인': {
      hanja: '正印', keyword: '보호 · 배움',
      flow: '주변의 도움과 보호가 잘 따르는 날입니다. 공부·문서·상담에 좋고, 윗사람이나 어머니 같은 존재의 조언이 힘이 됩니다.',
      year: '귀인과 배움의 기운이 따르는 해입니다. 시험·자격·학업·문서에 좋고, 어려울 때 도와주는 사람이 나타나기 쉬우며, 몸과 마음을 재충전하기에도 좋습니다.'
    }
  };

  /* ------------------------------------------------------------------ *
   *  십성 그룹(비겁·식상·재성·관성·인성) 풀이
   * ------------------------------------------------------------------ */
  var GROUP_INFO = {
    '비겁': {
      title: '비겁(比劫) — 자아 · 경쟁', keyword: '자립심',
      many: '비겁이 3개 이상으로 강합니다. 자립심과 추진력이 세고 동료·친구 인연이 두터운 대신, 고집과 경쟁심, 지출이 함께 늘기 쉬워요.',
      some: '비겁이 1~2개로 고른 편입니다. 자기 주관을 지키면서도 주변과 균형을 잡을 줄 압니다.',
      none: '비겁이 보이지 않습니다. 혼자서도 해내는 힘이 있지만, 동료의 도움을 청하는 연습이 필요해요.'
    },
    '식상': {
      title: '식상(食傷) — 표현 · 재능', keyword: '표현력',
      many: '식상이 3개 이상으로 강합니다. 표현력·창의력·손재주가 뛰어나 하고 싶은 말을 거침없이 하는 타입이에요. 다만 말이 앞서거나 쉽게 지치기 쉬워요.',
      some: '식상이 1~2개로 알맞습니다. 생각을 말과 글로 담아내는 능력이 있어요.',
      none: '식상이 보이지 않습니다. 표현보다는 묵묵히 쌓는 쪽이 편안하며, 취미나 글쓰기로 표현을 연습하면 좋아요.'
    },
    '재성': {
      title: '재성(財星) — 재물 · 현실', keyword: '현실감각',
      many: '재성이 3개 이상으로 강합니다. 현실 감각과 활동력이 뛰어나고 기회를 잘 잡아요. 다만 산만해지거나 욕심이 앞서 새는 돈이 생기기 쉬워요.',
      some: '재성이 1~2개로 균형 잡혀 있습니다. 성실하게 벌고 알뜰하게 쓰는 현실형이에요.',
      none: '재성이 보이지 않습니다. 돈보다 일·명예·배움에서 보람을 찾기 쉬우며, 재테크는 자동 저축처럼 규칙적으로 관리하는 편이 좋아요.'
    },
    '관성': {
      title: '관성(官星) — 책임 · 규율', keyword: '책임감',
      many: '관성이 3개 이상으로 강합니다. 책임감과 규율이 강해 조직에서 인정받기 좋아요. 다만 완벽주의와 압박감으로 스스로를 옥죄기 쉬워요.',
      some: '관성이 1~2개로 알맞습니다. 맡은 자리에서 신뢰를 얻고 자기관리를 잘하는 타입이에요.',
      none: '관성이 보이지 않습니다. 규칙과 간섭을 답답하게 느끼기 쉬워, 자유로운 분위기의 일이나 프리랜서 쪽이 어울려요.'
    },
    '인성': {
      title: '인성(印星) — 학습 · 보호', keyword: '이해력',
      many: '인성이 3개 이상으로 강합니다. 배움과 이해가 깊고 생각이 많은 학자형이에요. 다만 머리로만 고민하고 실천이 늦어지기 쉬워요.',
      some: '인성이 1~2개로 알맞습니다. 배운 것을 잘 소화해 내 것으로 만드는 힘이 있어요.',
      none: '인성이 보이지 않습니다. 스스로 부딪히며 배우는 체험형이에요. 자격증·기초 이론 같은 기반을 보강하면 실력이 배로 자랍니다.'
    }
  };

  /* ------------------------------------------------------------------ *
   *  직업 분야 (오행별)
   * ------------------------------------------------------------------ */
  var CAREER_BY_ELEMENT = [
    '교육 · 출판 · 콘텐츠 기획 · 의약 · 패션 · 환경 · 농림',
    '마케팅 · 광고 · 방송 · 예술 · IT · 요식업 · 영업',
    '부동산 · 건설 · 유통 · 행정 · 복지 · 상담 · 농업',
    '금융 · 회계 · 법무 · 제조 · 기계 · 의료기기 · 품질관리',
    '물류 · 무역 · 관광 · 커뮤니케이션 · 심리 · 연구 · 의류'
  ];

  /* ------------------------------------------------------------------ *
   *  신살 · 지지 관계
   * ------------------------------------------------------------------ */
  var SINSAL_INFO = {
    '천을귀인': '어려울 때 귀인(貴人)이 나타나 큰 위기를 넘기게 돕는 길한 살. 윗사람·멘토와의 인연이 깊습니다.',
    '문창귀인': '학문·문서·시험운을 북돋는 살. 공부, 자격증, 글쓰기와 인연이 깊습니다.',
    '도화': '매력과 인기를 높이는 살. 이성이든 대중이든 시선을 끄는 힘이 있으니, 선을 지키면 큰 힘이 됩니다.',
    '역마': '이동·여행·변화를 부르는 살. 한곳에 머물기보다 옮겨 다니며 기회를 잡는 기운입니다.',
    '화개': '예술·종교·철학·학문의 살. 고독을 즐기고 한 가지를 깊이 파고드는 기질이 있습니다.'
  };

  var INTERACTION_INFO = {
    '육합': '서로 끌어당겨 하나로 묶이는 관계 — 협력·인연·계약에 힘이 붙습니다.',
    '충': '정면으로 부딪히는 관계 — 변화·이동·갈등이 생기기 쉬워 마음의 여유가 필요합니다.',
    '형': '서로를 조이는 관계 — 신경 소모·구설·다툼, 필요하면 몸을 돌보는 것이 좋습니다.',
    '파': '금이 가는 관계 — 약속이 어긋나거나 계획이 틀어지기 쉬워 여유를 두세요.',
    '해': '은근히 걸리는 관계 — 사소한 오해가 쌓이지 않게 말을 분명히 하세요.',
    '원진': '꺼리는 사이 — 가까워질수록 감정 소모가 커질 수 있어 거리를 조절하세요.',
    '자형': '스스로를 옭아매는 관계 — 생각이 많아지고 조급해지기 쉬워 마음을 비우세요.',
    '삼합': '세 지지가 모여 강한 기운을 이루었습니다 — 큰 힘이 되지만 한쪽으로 치우치지 않게 균형이 필요합니다.',
    '삼형': '삼형이 모인 사주 — 변화가 크고 신경 쓸 일이 많으니 안정을 우선하세요.'
  };

  /* 세운 천간 십성 그룹별 조언 */
  var YEAR_BULLETS = {
    '비겁': {
      money: '수입보다 지출이 앞서기 쉬운 해 — 동업·보증·충동 지출을 조심하고 비상금을 지켜 두세요.',
      work: '내 힘으로 판을 여는 해 — 독립·이직·새 프로젝트에 적극적이되, 경쟁자와의 마찰은 부드럽게 푸세요.',
      life: '동료·친구와의 인연이 활발해집니다. 과로와 운동·교통 중 부상에 주의하세요.'
    },
    '식상': {
      money: '재능·기술·표현이 돈이 되는 해 — 부업·콘텐츠·영업처럼 잘하는 것으로 수입 통로를 넓혀 보세요.',
      work: '새 아이디어와 도전이 잘 통하는 해 — 창작·기획·이직에 유리하고, 규칙보다 성과로 인정받습니다.',
      life: '감정 표현이 풍부해지고 연애·인간관계에 활기가 돕니다. 말이 앞서지 않게만 조심하세요.'
    },
    '재성': {
      money: '재물의 문이 열리는 해 — 수입·거래·투자 기회가 늘지만, 지출 비율을 정해 두어야 실속이 남습니다.',
      work: '현실적인 성과와 계약이 따라오는 해 — 영업·사업·승진 협상에 유리합니다.',
      life: '바쁜 일정 속에서 관계의 시간을 챙기는 것이 관건. 소화기·간 건강을 살피세요.'
    },
    '관성': {
      money: '책임이 커지는 만큼 소득도 따라오는 해 — 안정적인 계약·승진·자격을 노려 보세요. 무리한 투자는 금물.',
      work: '조직에서 인정받거나 책임 있는 자리에 서는 해 — 승진·시험·공적 업무에 유리합니다.',
      life: '긴장이 높아지니 스트레스·수면·혈압 관리가 중요합니다. 윗사람과의 관계도 매끄럽게.'
    },
    '인성': {
      money: '꾸준히 모으기 좋은 해 — 공부·자격증이 이후 수입의 밑천이 됩니다. 큰 지출보다 저축·적립이 유리.',
      work: '배움·연구·문서 업무에 힘이 실리는 해 — 자격증·시험·전문 분야에 도전해 보세요.',
      life: '귀인의 도움이 따르고 몸과 마음을 충전하기 좋습니다. 생각이 많아져 고립되지 않게 조심하세요.'
    }
  };

  var LUCKY_NUMBERS = ['3 · 8', '2 · 7', '5 · 0', '4 · 9', '1 · 6'];

  /* ------------------------------------------------------------------ *
   *  유틸
   * ------------------------------------------------------------------ */
  function groupOf(sipsung) { return C.SIPSUNG_GROUP[sipsung]; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDate(y, m, d) { return y + '.' + pad2(m) + '.' + pad2(d); }

  function statusOfStrength(label) {
    if (label === '신강') return '일간의 기운이 넘치는 편(신강)이에요. 기운을 밖으로 써서 식상·재성·관성의 활동으로 풀어낼 때 균형이 잡힙니다.';
    if (label === '신약') return '일간의 기운이 약한 편(신약)이에요. 인성·비겁처럼 나를 북돋아 주는 기운(배움·휴식·동료)을 곁들일 때 균형이 잡힙니다.';
    return '일간의 기운이 비교적 균형 잡힌 편(중화)이에요. 어느 한쪽에 치우치지 않는 것이 장점입니다.';
  }

  function buildNature(r) {
    var s = STEM_NATURE[r.dayStem];
    return {
      title: s.title,
      keywords: s.keywords,
      body: s.body,
      good: s.good,
      caution: s.caution,
      sub: '일간 ' + r.dayMaster.hanja + r.dayMaster.elKo + ' · ' + r.strength.labelLong
    };
  }

  function buildElements(r) {
    var counts = r.elements.counts, total = r.elements.total;
    var lacking = [], excess = [], i;
    for (i = 0; i < 5; i++) if (counts[i] === 0) lacking.push(i);
    var minCount = Math.min.apply(null, counts);
    var weak = [];
    if (!lacking.length) { for (i = 0; i < 5; i++) if (counts[i] === minCount) weak.push(i); }
    var maxCount = Math.max.apply(null, counts);
    for (i = 0; i < 5; i++) if (counts[i] >= 3 && counts[i] === maxCount) excess.push(i);

    var tips = [];
    var lackingIdx = lacking.length ? lacking.slice() : weak.slice();
    lackingIdx.forEach(function (idx) {
      var e = ELEMENT_INFO[idx];
      tips.push({
        kind: (counts[idx] === 0 ? '부족' : '약함'), idx: idx, ko: e.ko, hanja: e.hanja,
        title: e.ko + '(' + e.hanja + ') 기운 보충 — ' + e.trait,
        lines: [
          '색 · 방향: ' + e.color + ' / ' + e.direction + ' 방향',
          '음식: ' + e.foods + ' (기운상 ' + e.taste + ')',
          '활동: ' + e.activities,
          '생활 습관: ' + e.habit
        ]
      });
    });
    excess.forEach(function (idx) {
      var e = ELEMENT_INFO[idx];
      tips.push({
        kind: '과다', idx: idx, ko: e.ko, hanja: e.hanja,
        title: e.ko + '(' + e.hanja + ') 기운이 과한 편 — 덜어내는 균형이 필요',
        lines: [
          '신체 주의: ' + e.organ + ' — ' + e.excess + '이 나타나기 쉬워요',
          '생활 팁: ' + e.ko + ' 기운을 밖으로 쓰는 활동(' + e.activities + ')으로 발산하고, ' + e.taste + ' 음식은 줄이세요'
        ]
      });
    });

    // 보완 오행 (행운 아이템 기준): 부족 오행 우선, 없으면 가장 약한 오행
    var luckyIdx = lacking.length ? lacking[0] : weak[0];
    if (luckyIdx === undefined) luckyIdx = (r.dayStem % 5);

    return {
      counts: counts, total: total, pct: r.elements.pct,
      lacking: lacking, weak: weak, excess: excess, minCount: minCount, maxCount: maxCount,
      tips: tips,
      balanceNote: statusOfStrength(r.strength.label),
      luckyIdx: luckyIdx,
      summary: (function () {
        var parts = [];
        if (lacking.length) parts.push(ELEMENTS_KO(lacking) + ' 기운이 0개로 가장 부족');
        else if (weak.length) parts.push(ELEMENTS_KO(weak) + ' 기운이 ' + minCount + '개로 가장 약함');
        if (excess.length) parts.push(ELEMENTS_KO(excess) + ' 기운이 ' + maxCount + '개로 가장 강함');
        if (!parts.length) parts.push('다섯 오행이 고르게 분포');
        return parts.join(', ') + ' · ' + total + '글자 기준';
      })()
    };
  }
  function ELEMENTS_KO(idxs) {
    return idxs.map(function (i) { return ELEMENT_INFO[i].ko + '(' + ELEMENT_INFO[i].hanja + ')'; }).join('·');
  }

  function buildWealth(r) {
    var g = r.groupCounts, st = r.strength.label;
    var w = g['재성'], out = g['식상'], peer = g['비겁'], res = g['인성'], off = g['관성'];
    var headline, p1;
    if (st === '신강') {
      if (w >= 2) { headline = '재물을 감당할 그릇이 있는 편'; p1 = '일간의 기운이 넘치는 가운데 재성이 ' + w + '개로 받쳐 주고 있어, 벌어들인 돈을 굴리고 지키는 힘이 있습니다. 추진력 있게 기회를 잡되 욕심이 과해지지 않게 비율을 정해 두면 좋아요.'; }
      else if (w === 1) { headline = '기운은 넘치는데 재성은 하나 — 꾸준함이 관건'; p1 = '일간의 기운은 강한데 재성이 1개뿐이라, 돈은 “버는 힘”보다 “모으는 습관”에서 갈립니다. 기회가 왔을 때 놓치지 않고 차곡차곡 쌓는 것이 핵심이에요.'; }
      else { headline = '에너지는 넘치지만 돈으로 이어지는 통로가 약한 편'; p1 = '일간의 기운은 강한데 재성이 보이지 않아, 재능과 활동이 수입으로 잘 이어지지 않을 수 있습니다. 내가 잘하는 것을 돈이 되는 형태(기술·콘텐츠·자격)로 바꾸는 연습이 필요해요.'; }
    } else if (st === '신약') {
      if (w >= 2) { headline = '재물의 기운은 많으나 체력이 받쳐 줘야 하는 편'; p1 = '재성이 ' + w + '개로 돈의 기회는 자주 찾아오지만 일간의 기운이 약해, 혼자 다 감당하려다 지칠 수 있습니다. 확장보다 내실을 지키고, 수익은 자동 저축처럼 안전한 곳에 두는 것이 유리해요.'; }
      else { headline = '안정적으로 모을 때 돈이 남는 편'; p1 = '일간의 기운이 약한 편이라 큰 모험보다 월급·정기 수입처럼 안정적인 통로에서 꾸준히 모을 때 재물이 쌓입니다. 남이 권하는 고위험 투자는 피하세요.'; }
    } else {
      if (w >= 2) { headline = '재물복이 고르게 받쳐 주는 편'; p1 = '일간의 균형 위에 재성이 ' + w + '개로 알맞게 자리해, 벌고 쓰는 흐름이 비교적 고르게 유지됩니다.'; }
      else if (w === 1) { headline = '꾸준히 모으는 힘이 있는 편'; p1 = '재성이 1개로 알맞게 자리해 과소비 없이 계획대로 모으는 현실형입니다.'; }
      else { headline = '직접 투자보다 안정적인 소득 구조가 어울리는 편'; p1 = '재성이 없는 대신 다른 가치(명예·전문성·안정)에서 보람을 찾기 쉽습니다. 수입의 일부는 자동이체 저축으로 묶어 두면 든든해요.'; }
    }
    var p2;
    if (out >= 2) p2 = '식상이 ' + out + '개로 강해 아이디어·기술·말솜씨로 돈을 만드는 재주가 있습니다. 내가 만든 결과물을 직접 팔거나 사람들을 상대하는 일에서 수입이 커져요.';
    else if (res >= 2) p2 = '인성이 ' + res + '개로 전문성·자격·문서가 재물의 밑천이 됩니다. 오래 쌓은 공부나 자격이 수입으로 연결되는 타입이에요.';
    else if (off >= 2) p2 = '관성이 ' + off + '개로 조직·자격·책임 있는 자리를 통해 안정적인 소득을 얻는 쪽이 잘 맞습니다.';
    else if (peer >= 2) p2 = '비겁이 ' + peer + '개로 내 힘으로 판을 여는 추진력이 있지만, 동업이나 공동 지출에서는 새는 돈을 조심해야 합니다.';
    else p2 = '수입 통로를 여러 개로 벌리기보다 잘하는 일 한 가지를 반복해 다듬는 편이 재물에 더 유리합니다.';
    var p3;
    if (peer >= 2) p3 = '특히 동료·지인과의 돈 거래, 보증, 공동투자에서는 관계와 돈이 함께 상할 수 있으니 문서로 분명히 해 두는 것이 안전합니다.';
    else if (w >= 3) p3 = '기회가 여러 갈래로 보여도 벌여 놓기만 하면 새는 돈이 커집니다. 수입의 20~30%부터 먼저 떼어 두세요.';
    else p3 = '충동 지출과 과한 빚(레버리지)만 피해도 재물의 흐름이 한결 안정됩니다.';
    var g27 = groupOf(r.seun2027.stemSipsung);
    return {
      headline: headline, paragraphs: [p1, p2, p3],
      yearNote: '2027 정미년에는 ' + r.seun2027.stemSipsung + '(' + SIPSUNG_INFO[r.seun2027.stemSipsung].hanja + ')의 기운이 들어옵니다. ' + YEAR_BULLETS[g27].money
    };
  }

  function buildLove(r) {
    var g = r.groupCounts, gender = r.input.gender;
    var spouseGrp = gender === 'F' ? '관성' : '재성';
    var spouseLabel = gender === 'F' ? '관성(정관·편관)' : '재성(정재·편재)';
    var s = g[spouseGrp];
    var headline, p1;
    if (s === 0) {
      headline = '인연은 천천히, 신뢰를 쌓은 뒤에 깊어지는 편';
      p1 = (gender ? (gender === 'F' ? '여성의 배우자성인 ' : '남성의 배우자성인 ') + spouseLabel + '이 사주에 보이지 않습니다. ' : '배우자성(남성은 재성, 여성은 관성)이 사주에 보이지 않습니다. ') +
        '첫눈에 반하기보다 사람을 오래 지켜보며 마음을 여는 스타일이에요. 소개·모임·취미 활동처럼 새로운 만남의 자리를 스스로 만들어 보세요.';
    } else if (s === 1) {
      headline = '한 사람에게 깊이 빠지는 편';
      p1 = '배우자성이 1개로 알맞게 자리해, 마음을 주면 오래가는 편입니다. 표현을 아끼지 않으면 관계가 안정됩니다.';
    } else if (s === 2) {
      headline = '인연이 여러 갈래로 들어올 수 있는 편';
      p1 = '배우자성이 2개로 이성 인연이 적지 않습니다. 조건과 마음을 함께 보며 한 사람을 고르는 기준을 분명히 하세요.';
    } else {
      headline = '이성 인연이 많은 편 — 선을 지키는 지혜가 필요';
      p1 = '배우자성이 ' + s + '개로 이성 인연이 많습니다. 인기가 많은 만큼 관계를 정리하는 기준이 중요하고, 한 사람에게 마음을 모을 때 행복이 오래갑니다.';
    }
    var p2 = '';
    var hasDohwa = r.sinsal.some(function (x) { return x.name === '도화'; });
    if (hasDohwa) p2 += '도화(桃花)의 기운이 있어 첫인상과 분위기로 시선을 끄는 매력이 있습니다. ';
    if (g['비겁'] >= 2) p2 += '비겁이 강해 친구·동료와 어울리기를 좋아하고 의리가 두터우며, 연인보다 친구처럼 편한 사이를 원합니다.';
    else if (g['식상'] >= 2) p2 += '식상이 강해 표현이 솔직하고 재치가 있어 상대를 웃게 만드는 편입니다. 다만 말이 앞서 다툼이 커지지 않게 배려하세요.';
    else if (g['인성'] >= 2) p2 += '인성이 강해 상대를 배려하고 잘 들어주는 편이지만, 속마음을 참다가 서운해지기 쉬우니 먼저 말하세요.';
    else p2 += '대인관계는 넓지 않아도 깊고 오래가는 편입니다. 한두 사람과의 신뢰가 큰 힘이 됩니다.';
    var g27 = groupOf(r.seun2027.stemSipsung);
    var yNote;
    if (g27 === '관성') yNote = '2027년은 책임·약속의 기운이 강한 해 — 공적인 인연이나 결혼·계약 이야기가 오가기 좋습니다.';
    else if (g27 === '재성') yNote = '2027년은 현실적인 만남의 기운이 강한 해 — 소개·모임보다 생활 속에서 자연스럽게 인연이 이어지기 좋습니다.';
    else if (g27 === '식상') yNote = '2027년은 표현·연애의 기운이 살아나는 해 — 마음을 솔직하게 표현할수록 관계가 가까워집니다.';
    else if (g27 === '비겁') yNote = '2027년은 동료·친구와 어울릴 일이 많은 해 — 친구처럼 편한 사람과 인연이 깊어질 수 있습니다.';
    else yNote = '2027년은 나를 채우는 해 — 배움·휴식을 통해 자신을 가꾸면 더 나은 인연이 따릅니다.';
    return { headline: headline, paragraphs: [p1, p2], yearNote: yNote };
  }

  function buildCareer(r) {
    var g = r.groupCounts;
    var order = ['비겁', '식상', '재성', '관성', '인성'];
    var top = order[0];
    order.forEach(function (k) { if (g[k] > g[top]) top = k; });
    var headlines = {
      '비겁': '내 이름으로 독립하거나 전문 기술로 승부하는 일이 어울립니다',
      '식상': '표현·기술·창작·서비스처럼 내 재능을 직접 드러내는 일이 어울립니다',
      '재성': '영업·유통·사업·금융처럼 숫자와 거래가 오가는 일이 어울립니다',
      '관성': '조직·관리·공공·책임 있는 자리가 어울립니다',
      '인성': '연구·교육·전문 자격·기획처럼 깊이를 요하는 일이 어울립니다'
    };
    var p1 = '사주에서 가장 강한 영역은 ' + GROUP_INFO[top].title + '입니다. ' + GROUP_INFO[top][g[top] >= 3 ? 'many' : (g[top] >= 1 ? 'some' : 'none')];
    var counts = r.elements.counts;
    var maxc = Math.max.apply(null, counts);
    var domIdx = r.dayMaster.el === undefined ? 0 : (function () { for (var i = 0; i < 5; i++) if (counts[i] === maxc) return i; return 0; })();
    var p2 = '오행 중 ' + ELEMENT_INFO[domIdx].ko + '(' + ELEMENT_INFO[domIdx].hanja + ')의 기운이 가장 강해, ' + CAREER_BY_ELEMENT[domIdx] + ' 분야가 잘 맞습니다. 일간의 오행(' + r.dayMaster.elKo + ') 기준으로는 ' + CAREER_BY_ELEMENT[r.dayMaster.el] + ' 쪽도 어울립니다.';
    var g27 = groupOf(r.seun2027.stemSipsung);
    var yearNote = '2027년 일·직업: ' + YEAR_BULLETS[g27].work;
    if (g['관성'] >= 2 && r.strength.label === '신약') yearNote += ' 다만 책임을 혼자 떠안지 말고 윗사람·동료의 지원을 요청하세요.';
    return { headline: headlines[top], paragraphs: [p1, p2], yearNote: yearNote, topGroup: top };
  }

  function buildHealth(r) {
    var counts = r.elements.counts;
    var minCount = Math.min.apply(null, counts), maxCount = Math.max.apply(null, counts);
    var weakIdx = 0, strongIdx = 0, i;
    for (i = 0; i < 5; i++) if (counts[i] === minCount) { weakIdx = i; break; }
    for (i = 0; i < 5; i++) if (counts[i] === maxCount) { strongIdx = i; break; }
    var w = ELEMENT_INFO[weakIdx], s = ELEMENT_INFO[strongIdx];
    var headline = '약한 ' + w.ko + '(' + w.hanja + ') 기운 — ' + w.organ + '을 챙기세요';
    var p1 = '가장 약한 오행은 ' + w.ko + '(' + w.hanja + ', ' + counts[weakIdx] + '개)입니다. ' + w.ko + ' 기운은 ' + w.organ + '과 연결되어 있어, 이 부위가 먼저 피로를 느끼기 쉬워요. ' + w.foods + ' 같은 음식과 ' + w.activities + ' 활동으로 기운을 보태 주세요.';
    var p2;
    if (maxCount >= 3) {
      p2 = '가장 강한 ' + s.ko + '(' + s.hanja + ', ' + maxCount + '개) 기운이 넘쳐 ' + s.excess + '이 나타나기 쉬워요. ' + s.ko + ' 기운을 밖으로 쓰는 활동으로 발산하고, ' + s.taste + ' 음식은 줄이는 것이 좋습니다.';
    } else {
      p2 = '오행이 크게 치우치지 않아 전반적인 체력 균형은 무난한 편입니다. 그래도 가장 약한 ' + w.ko + ' 기운을 꾸준히 보강해 주면 좋아요.';
    }
    var p3 = '하루 7시간 안팎의 수면, 물 마시기, 30분 걷기처럼 기본을 지키는 것만으로도 사주의 기운이 훨씬 안정됩니다.';
    return { headline: headline, paragraphs: [p1, p2, p3] };
  }

  function formatInteraction(o) {
    var who;
    if (o.type === '삼합' || o.type === '삼형') who = o.pair + ' ' + o.type;
    else who = o.a.pos + ' ' + o.a.hanja + ' ↔ ' + o.b.pos + ' ' + o.b.hanja + ' ' + o.type + '(' + o.pair + ')';
    return { who: who, text: INTERACTION_INFO[o.type] || '' };
  }

  function buildSeun2027(r) {
    var s = r.seun2027;
    var info = SIPSUNG_INFO[s.stemSipsung];
    var g = groupOf(s.stemSipsung);
    var b = YEAR_BULLETS[g];
    var intro = '2027년은 정미(丁未)년, 붉은 양(羊)의 해입니다. 천간 丁火는 내 일간 ' + r.dayMaster.hanja + r.dayMaster.elKo +
      '에게 ' + s.stemSipsung + '(' + info.hanja + '), 지지 未土는 ' + s.branchSipsung + '(' + SIPSUNG_INFO[s.branchSipsung].hanja + ')에 해당합니다.';
    var flow = [info.year,
      '지지 未(미토)의 기운은 ' + s.branchSipsung + '에 닿아 ' + SIPSUNG_INFO[s.branchSipsung].keyword + ' 쪽 흐름을 함께 만들어 냅니다. ' +
      '천간의 ' + s.stemSipsung + ' 기운이 해의 큰 방향을 정하고, 지지의 ' + s.branchSipsung + ' 기운이 그 결을 다듬는다고 보면 됩니다.'];
    var bullets = [
      { label: '재물 · 수입', text: b.money },
      { label: '일 · 직업', text: b.work },
      { label: '관계 · 건강', text: b.life }
    ];
    var inter = (s.interactions || []).map(formatInteraction);
    return {
      title: '2027 정미(丁未)년 신년운세',
      badge: '丁未 · 붉은 양',
      intro: intro, flow: flow, bullets: bullets, interactions: inter,
      keyword: info.keyword
    };
  }

  function buildSeun2026(r) {
    var s = r.seun2026;
    var info = SIPSUNG_INFO[s.stemSipsung];
    return {
      title: '2026 병오(丙午)년 마무리',
      text: '2026년 병오년은 천간 丙火가 내게 ' + s.stemSipsung + '(' + info.hanja + ')으로 다가온 해였습니다. ' + info.year
    };
  }

  function buildToday(r) {
    var t = r.today;
    var info = SIPSUNG_INFO[t.stemSipsung];
    var el = r.elements;
    var luckyIdx = (function () {
      var counts = el.counts, min = Math.min.apply(null, counts);
      for (var i = 0; i < 5; i++) if (counts[i] === min) return i;
      return r.dayMaster.el;
    })();
    var e = ELEMENT_INFO[luckyIdx];
    return {
      title: '오늘의 운세',
      dateText: t.year + '년 ' + t.month + '월 ' + t.day + '일 (' + t.weekday + ')',
      ganji: t.ganji, ganjiKo: t.ganjiKo,
      headline: t.stemSipsung + '(' + info.hanja + ')의 날 — ' + info.keyword,
      text: info.flow + ' 지지 ' + t.branchHanja + '는 ' + t.branchSipsung + '의 기운으로, ' + SIPSUNG_INFO[t.branchSipsung].keyword + ' 쪽 일이 함께 움직일 수 있습니다.',
      lucky: {
        ko: e.ko, hanja: e.hanja, color: e.color, number: LUCKY_NUMBERS[luckyIdx],
        direction: e.direction, item: e.item
      }
    };
  }

  function buildSinsal(r) {
    return (r.sinsal || []).map(function (s) {
      return { name: s.name, hanja: s.hanja, branch: s.branch, base: s.base || '', text: SINSAL_INFO[s.name] || '' };
    });
  }

  function buildDetails(r) {
    var term = r.term;
    var lines = [];
    lines.push('입춘(立春) ' + term.ipchun.time + ' — 이 시각부터 ' + r.sajuYear + '년 간지가 시작됩니다.');
    lines.push('이번 달의 절: ' + term.current.name + '(' + term.current.hanja + ') ' + term.current.time +
      ' — 이 시각부터 ' + term.monthName + '로 월주가 바뀝니다.');
    if (r.input.timeKnown) {
      if (r.input.tzOffsetMin) {
        lines.push('진태양시 보정: 입력 시각에서 ' + (r.input.tzOffsetMin) + '분 보정해 ' + pad2(r.time.hour) + ':' + pad2(r.time.minute) + ' 기준으로 일주·시주를 판정했습니다.');
      }
      lines.push('시주 판정: ' + r.time.branchHanja + '時(' + r.time.branchKo + '시, ' + r.time.branchRange + ') · ' +
        (r.input.nightZi ? '야자시설 적용(23시~23:59는 다음 날 일주)' : '조자시설 적용(자정 0시에 일주 변경)'));
    } else {
      lines.push('태어난 시간을 모르는 경우 시주를 제외한 3주(6글자)로 풀이합니다. (월주 경계 판정은 12:00 기준)');
    }
    lines.push('절기 입기 시각 출처: 한국천문연구원(KASI) 「24기 입기 시각」(1920~2050, KST) · 음양력: 한국천문연구원 음양력 데이터(1900~2050).');
    return lines;
  }

  function buildSummary(r) {
    var name = r.input.name ? r.input.name + '님의 ' : '';
    var p = r.pillars;
    var gz = function (x) { return x.known ? x.stemHanja + x.branchHanja : '미상'; };
    var calText = '양력 ' + fmtDate(r.solar.year, r.solar.month, r.solar.day) + ' (음력 ' + r.lunar.year + '.' + pad2(r.lunar.month) + '.' + pad2(r.lunar.day) + (r.lunar.leap ? ' 윤달' : '') + ')';
    var timeText = r.input.timeKnown
      ? (r.input.timeMode === 'branch'
          ? (r.time.branchHanja + '時(' + r.time.branchKo + '시)')
          : (pad2(r.time.rawHour) + ':' + pad2(r.time.rawMinute) + (r.input.tzOffsetMin ? ' → ' + pad2(r.time.hour) + ':' + pad2(r.time.minute) + ' 진태양시 보정' : '') + ' ' + r.time.branchHanja + '時'))
      : '태어난 시간 모름';
    var s27 = r.seun2027, t = r.today;
    var lines = [
      '🔮 ' + name + '사주 풀이',
      '· ' + calText + ' · ' + timeText + ' · ' + r.yearAnimal + '띠',
      '· 년주 ' + gz(p[0]) + ' · 월주 ' + gz(p[1]) + ' · 일주 ' + gz(p[2]) + ' · 시주 ' + gz(p[3]),
      '· 일간 ' + r.dayMaster.hanja + r.dayMaster.elKo + ' · ' + r.strength.label + ' · 보완 오행 ' + ELEMENT_INFO[buildLuckyIdx(r)].ko,
      '· 2027 정미년: ' + s27.stemSipsung + '(' + SIPSUNG_INFO[s27.stemSipsung].hanja + ')의 해 — ' + SIPSUNG_INFO[s27.stemSipsung].keyword,
      '· 오늘(' + t.month + '/' + t.day + ' ' + t.ganjiKo + '일): ' + t.stemSipsung + '의 날 — ' + SIPSUNG_INFO[t.stemSipsung].keyword
    ];
    return lines.join('\n');
  }
  function buildLuckyIdx(r) {
    var counts = r.elements.counts, min = Math.min.apply(null, counts);
    for (var i = 0; i < 5; i++) if (counts[i] === min) return i;
    return r.dayMaster.el;
  }

  /* ------------------------------------------------------------------ *
   *  전체 빌드
   * ------------------------------------------------------------------ */
  function build(r) {
    var nature = buildNature(r);
    var elements = buildElements(r);
    var sipsung = {
      counts: r.sipsungCounts,
      groups: r.groupCounts,
      list: C.SIPSUNG.map(function (s) {
        return { name: s, hanja: C.SIPSUNG_HANJA[s], group: C.SIPSUNG_GROUP[s], count: r.sipsungCounts[s], keyword: SIPSUNG_INFO[s].keyword };
      }),
      groupList: ['비겁', '식상', '재성', '관성', '인성'].map(function (g) {
        return { name: g, count: r.groupCounts[g], info: GROUP_INFO[g] };
      }),
      top: (function () {
        var best = '비겁';
        ['비겁', '식상', '재성', '관성', '인성'].forEach(function (g) { if (r.groupCounts[g] > r.groupCounts[best]) best = g; });
        return best;
      })()
    };
    // 가장 많은 십성 그룹의 설명
    var topG = sipsung.top, topCnt = r.groupCounts[topG];
    sipsung.summary = '가장 강한 영역은 ' + GROUP_INFO[topG].title.split(' — ')[0] + ' — ' + topCnt + '개';
    sipsung.topText = GROUP_INFO[topG][topCnt >= 3 ? 'many' : (topCnt >= 1 ? 'some' : 'none')];

    return {
      nature: nature,
      elements: elements,
      sipsung: sipsung,
      wealth: buildWealth(r),
      love: buildLove(r),
      career: buildCareer(r),
      health: buildHealth(r),
      seun2027: buildSeun2027(r),
      seun2026: buildSeun2026(r),
      today: buildToday(r),
      sinsal: buildSinsal(r),
      interactions: (r.interactions || []).map(formatInteraction),
      details: buildDetails(r),
      summaryText: buildSummary(r),
      lucky: { idx: elements.luckyIdx, info: ELEMENT_INFO[elements.luckyIdx], number: LUCKY_NUMBERS[elements.luckyIdx] }
    };
  }

  root.SajuContent = { build: build, ELEMENT_INFO: ELEMENT_INFO, SIPSUNG_INFO: SIPSUNG_INFO };
})(typeof self !== 'undefined' ? self : this);
