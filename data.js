// 프로토타입용 샘플 데이터 — HSK 1급(이미 아는 단어, 복습용) + HSK 2급 18단어 + 문법 3개 + 숏폼 4개
window.HSK_DATA = {
  words: [
    // HSK 1 — 이미 취득한 급수라 처음부터 복습 카드로 들어감
    { id: 'gongzuo', hz: '工作', py: 'gōngzuò', ko: '일하다, 일', lv: 1, ex: { hz: '你在哪儿工作？', py: 'Nǐ zài nǎr gōngzuò?', ko: '너 어디서 일해?' } },
    { id: 'renshi', hz: '认识', py: 'rènshi', ko: '(사람을) 알다', lv: 1, ex: { hz: '认识你很高兴。', py: 'Rènshi nǐ hěn gāoxìng.', ko: '만나서 반가워요.' } },
    { id: 'xihuan', hz: '喜欢', py: 'xǐhuan', ko: '좋아하다', lv: 1, ex: { hz: '我喜欢喝茶。', py: 'Wǒ xǐhuan hē chá.', ko: '나는 차 마시는 걸 좋아해.' } },
    { id: 'mingtian', hz: '明天', py: 'míngtiān', ko: '내일', lv: 1, ex: { hz: '我们明天见！', py: 'Wǒmen míngtiān jiàn!', ko: '우리 내일 봐!' } },
    { id: 'pengyou', hz: '朋友', py: 'péngyou', ko: '친구', lv: 1, ex: { hz: '他是我的朋友。', py: 'Tā shì wǒ de péngyou.', ko: '그는 내 친구야.' } },
    { id: 'yisheng', hz: '医生', py: 'yīshēng', ko: '의사', lv: 1, ex: { hz: '我妈妈是医生。', py: 'Wǒ māma shì yīshēng.', ko: '우리 엄마는 의사야.' } },
    { id: 'feiji', hz: '飞机', py: 'fēijī', ko: '비행기', lv: 1, ex: { hz: '我坐飞机去北京。', py: 'Wǒ zuò fēijī qù Běijīng.', ko: '나는 비행기 타고 베이징에 가.' } },
    { id: 'dongxi', hz: '东西', py: 'dōngxi', ko: '물건', lv: 1, ex: { hz: '你想买什么东西？', py: 'Nǐ xiǎng mǎi shénme dōngxi?', ko: '무슨 물건 사고 싶어?' } },

    // HSK 2 — 학습 순서대로
    { id: 'shijian', hz: '时间', py: 'shíjiān', ko: '시간', lv: 2, ex: { hz: '你明天有时间吗？', py: 'Nǐ míngtiān yǒu shíjiān ma?', ko: '내일 시간 있어?' } },
    { id: 'yiqi', hz: '一起', py: 'yìqǐ', ko: '같이, 함께', lv: 2, tip: '一起 + 동사 순서예요. 一起去(같이 가다), 一起吃(같이 먹다)', ex: { hz: '我们一起去吃饭吧。', py: 'Wǒmen yìqǐ qù chīfàn ba.', ko: '우리 같이 밥 먹으러 가자.' } },
    { id: 'zhunbei', hz: '准备', py: 'zhǔnbèi', ko: '준비하다', lv: 2, ex: { hz: '我在准备明天的考试。', py: 'Wǒ zài zhǔnbèi míngtiān de kǎoshì.', ko: '나는 내일 시험을 준비하고 있어.' } },
    { id: 'yijing', hz: '已经', py: 'yǐjīng', ko: '이미, 벌써', lv: 2, tip: '보통 문장 끝의 了와 짝으로 써요 → 已经…了', ex: { hz: '他已经到公司了。', py: 'Tā yǐjīng dào gōngsī le.', ko: '그는 벌써 회사에 도착했어.' } },
    { id: 'juede', hz: '觉得', py: 'juéde', ko: '~라고 생각하다, 느끼다', lv: 2, tip: '想(xiǎng)은 "~하고 싶다", 觉得는 "~인 것 같다(의견)"', ex: { hz: '我觉得这个很好吃。', py: 'Wǒ juéde zhège hěn hǎochī.', ko: '이거 맛있는 것 같아.' } },
    { id: 'gongsi', hz: '公司', py: 'gōngsī', ko: '회사', lv: 2, ex: { hz: '我在一家公司工作。', py: 'Wǒ zài yì jiā gōngsī gōngzuò.', ko: '나는 한 회사에서 일해.' } },
    { id: 'jieshao', hz: '介绍', py: 'jièshào', ko: '소개하다', lv: 2, ex: { hz: '我来介绍一下。', py: 'Wǒ lái jièshào yíxià.', ko: '제가 소개 좀 할게요.' } },
    { id: 'wenti', hz: '问题', py: 'wèntí', ko: '문제, 질문', lv: 2, ex: { hz: '我可以问一个问题吗？', py: 'Wǒ kěyǐ wèn yí ge wèntí ma?', ko: '질문 하나 해도 될까요?' } },
    { id: 'zhidao', hz: '知道', py: 'zhīdào', ko: '알다', lv: 2, tip: '知道는 정보·사실을 알 때, 认识는 사람·글자를 알 때', ex: { hz: '我不知道他在哪儿。', py: 'Wǒ bù zhīdào tā zài nǎr.', ko: '그가 어디 있는지 몰라.' } },
    { id: 'gaosu', hz: '告诉', py: 'gàosu', ko: '알려주다, 말하다', lv: 2, tip: '告诉 + 사람 + 내용 순서', ex: { hz: '请告诉我你的电话。', py: 'Qǐng gàosu wǒ nǐ de diànhuà.', ko: '네 전화번호 알려줘.' } },
    { id: 'bangzhu', hz: '帮助', py: 'bāngzhù', ko: '돕다, 도움', lv: 2, ex: { hz: '谢谢你的帮助。', py: 'Xièxie nǐ de bāngzhù.', ko: '도와줘서 고마워.' } },
    { id: 'xiwang', hz: '希望', py: 'xīwàng', ko: '바라다, 희망하다', lv: 2, ex: { hz: '希望你明天能来。', py: 'Xīwàng nǐ míngtiān néng lái.', ko: '네가 내일 올 수 있으면 좋겠어.' } },
    { id: 'keneng', hz: '可能', py: 'kěnéng', ko: '아마 ~일 것이다', lv: 2, ex: { hz: '他今天可能不来了。', py: 'Tā jīntiān kěnéng bù lái le.', ko: '그는 오늘 아마 안 올 거야.' } },
    { id: 'kaishi', hz: '开始', py: 'kāishǐ', ko: '시작하다', lv: 2, ex: { hz: '我们几点开始？', py: 'Wǒmen jǐ diǎn kāishǐ?', ko: '우리 몇 시에 시작해?' } },
    { id: 'pianyi', hz: '便宜', py: 'piányi', ko: '싸다', lv: 2, ex: { hz: '这件衣服很便宜。', py: 'Zhè jiàn yīfu hěn piányi.', ko: '이 옷 싸다.' } },
    { id: 'mei', hz: '每', py: 'měi', ko: '매, ~마다', lv: 2, tip: '每 + 시간/양사: 每天(매일), 每个人(모든 사람)', ex: { hz: '我每天学习中文。', py: 'Wǒ měitiān xuéxí Zhōngwén.', ko: '나는 매일 중국어를 공부해.' } },
    { id: 'lvyou', hz: '旅游', py: 'lǚyóu', ko: '여행하다', lv: 2, ex: { hz: '我想去新加坡旅游。', py: 'Wǒ xiǎng qù Xīnjiāpō lǚyóu.', ko: '싱가포르로 여행 가고 싶어.' } },
    { id: 'jichang', hz: '机场', py: 'jīchǎng', ko: '공항', lv: 2, ex: { hz: '我们在机场见吧。', py: 'Wǒmen zài jīchǎng jiàn ba.', ko: '우리 공항에서 만나자.' } },
  ],

  grammar: [
    {
      id: 'zhengzai', lv: 2, name: '진행형', title: '正在 … 呢',
      rule: '지금 ~하고 있는 중이라고 말할 때 써요. 呢는 생략해도 돼요.',
      pattern: '주어 + 正在 + 동사 + (呢)',
      ex: [
        { hz: '我正在开会呢。', py: 'Wǒ zhèngzài kāihuì ne.', ko: '나 지금 회의 중이야.' },
        { hz: '他正在打电话。', py: 'Tā zhèngzài dǎ diànhuà.', ko: '그는 지금 통화 중이야.' },
      ],
      order: { ko: '나 지금 밥 먹는 중이야.', tiles: ['我', '正在', '吃饭', '呢'] },
    },
    {
      id: 'bi', lv: 2, name: '비교문', title: 'A 比 B …',
      rule: 'A가 B보다 더 ~하다. 형용사 앞에 很은 쓰지 않아요.',
      pattern: 'A + 比 + B + 형용사',
      ex: [
        { hz: '今天比昨天冷。', py: 'Jīntiān bǐ zuótiān lěng.', ko: '오늘이 어제보다 추워.' },
        { hz: '新加坡比北京热。', py: 'Xīnjiāpō bǐ Běijīng rè.', ko: '싱가포르가 베이징보다 더워.' },
      ],
      order: { ko: '이 옷이 저 옷보다 싸.', tiles: ['这件衣服', '比', '那件', '便宜'] },
    },
    {
      id: 'yinwei', lv: 2, name: '원인과 결과', title: '因为 … 所以 …',
      rule: '~때문에, 그래서 ~하다. 원인을 앞에, 결과를 뒤에 둬요.',
      pattern: '因为 + 원인，所以 + 결과',
      ex: [
        { hz: '因为下雨，所以我不去了。', py: 'Yīnwèi xià yǔ, suǒyǐ wǒ bú qù le.', ko: '비가 와서 나 안 갈래.' },
        { hz: '因为很便宜，所以我买了。', py: 'Yīnwèi hěn piányi, suǒyǐ wǒ mǎi le.', ko: '싸서 샀어.' },
      ],
      order: { ko: '바빠서 나는 못 가.', tiles: ['因为', '我很忙', '所以', '我不能去'] },
    },
  ],

  // 숏폼 대사 속 단어 풀이 (학습 단어 목록에 없는 것만)
  gloss: {
    '你': ['nǐ', '너'], '有': ['yǒu', '있다'], '吗': ['ma', '~니? (의문)'], '怎么了': ['zěnme le', '왜? 무슨 일이야?'],
    '我们': ['wǒmen', '우리'], '去': ['qù', '가다'], '吃饭': ['chīfàn', '밥 먹다'], '吧': ['ba', '~하자 (제안)'],
    '我': ['wǒ', '나'], '来': ['lái', '오다 / (내가) ~할게'], '一下': ['yíxià', '좀 ~하다'], '这': ['zhè', '이, 이것'],
    '是': ['shì', '~이다'], '小王': ['Xiǎo Wáng', '샤오왕 (사람 이름)'], '很': ['hěn', '매우'], '高兴': ['gāoxìng', '기쁘다'],
    '可以': ['kěyǐ', '~해도 된다'], '问': ['wèn', '묻다'], '他': ['tā', '그'], '到': ['dào', '도착하다'],
    '了': ['le', '(완료·변화)'], '正在': ['zhèngzài', '~하는 중'], '等': ['děng', '기다리다'], '呢': ['ne', '(진행·어기)'],
    '好': ['hǎo', '좋다'], '十分钟': ['shí fēnzhōng', '10분'], '就': ['jiù', '곧, 바로'], '这个': ['zhège', '이것'],
    '多少钱': ['duōshao qián', '얼마예요?'], '一百': ['yìbǎi', '100'], '块': ['kuài', '위안 (돈 단위)'],
    '有点儿': ['yǒudiǎnr', '조금, 약간'], '贵': ['guì', '비싸다'],
  },

  shorts: [
    {
      id: 's1', scene: '☕ 회사 탕비실', title: '점심 같이 먹을래?',
      lines: [
        { who: 'A', hz: '你明天有时间吗？', py: 'Nǐ míngtiān yǒu shíjiān ma?', ko: '내일 시간 있어?' },
        { who: 'B', hz: '有，怎么了？', py: 'Yǒu, zěnme le?', ko: '있어, 왜?' },
        { who: 'A', hz: '我们一起去吃饭吧！', py: 'Wǒmen yìqǐ qù chīfàn ba!', ko: '우리 같이 밥 먹으러 가자!' },
      ],
    },
    {
      id: 's2', scene: '🧑‍💼 첫 출근', title: '동료 소개받기',
      lines: [
        { who: 'A', hz: '我来介绍一下，这是小王。', py: 'Wǒ lái jièshào yíxià, zhè shì Xiǎo Wáng.', ko: '소개할게요, 이쪽은 샤오왕이에요.' },
        { who: 'B', hz: '认识你很高兴！', py: 'Rènshi nǐ hěn gāoxìng!', ko: '만나서 반가워요!' },
        { who: 'A', hz: '有问题可以问他。', py: 'Yǒu wèntí kěyǐ wèn tā.', ko: '질문 있으면 그에게 물어보면 돼요.' },
      ],
    },
    {
      id: 's3', scene: '✈️ 창이공항', title: '어디쯤이야?',
      lines: [
        { who: 'A', hz: '你已经到机场了吗？', py: 'Nǐ yǐjīng dào jīchǎng le ma?', ko: '벌써 공항 도착했어?' },
        { who: 'B', hz: '到了，我正在等你呢。', py: 'Dào le, wǒ zhèngzài děng nǐ ne.', ko: '도착했어, 너 기다리는 중이야.' },
        { who: 'A', hz: '好，我十分钟就到。', py: 'Hǎo, wǒ shí fēnzhōng jiù dào.', ko: '좋아, 10분이면 도착해.' },
      ],
    },
    {
      id: 's4', scene: '🛍️ 오차드 로드', title: '이거 얼마예요?',
      lines: [
        { who: 'A', hz: '这个多少钱？', py: 'Zhège duōshao qián?', ko: '이거 얼마예요?' },
        { who: 'B', hz: '一百块，很便宜。', py: 'Yì bǎi kuài, hěn piányi.', ko: '100위안이에요, 싸요.' },
        { who: 'A', hz: '我觉得有点儿贵。', py: 'Wǒ juéde yǒudiǎnr guì.', ko: '좀 비싼 것 같아요.' },
      ],
    },
  ],
};
