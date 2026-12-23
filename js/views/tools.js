(function (global) {
  'use strict';

  const esc = (v) => global.Security.escapeHTML(v);

  const SELECTOR_ROWS = [
    {
      idx: 1,
      arTool: 'عجلة المنازل السبعة',
      enTool: '7 Spiritual Stations Wheel',
      color: '#0E6B6B',
      wheelKind: '7',
      arCases: 'توهان، أو اكتئاب، أو حيرة، أو قرار صعب، أو قلق من المستقبل، أو صدمة، أو دايماً قلقان، أو إحساس إنه بعيد عن ربنا، أو تعب مش جايب نتيجة، أو أزمة في علاقة.',
      enCases: 'Feeling lost, low mood, confusion, hard decision, anxiety about the future, trauma recovery, chronic worry, feeling distant from Allah, effort without results, or a relationship crisis.',
    },
    {
      idx: 1,
      arTool: 'عجلة القيم السداسية',
      enTool: '6 Core Values Wheel',
      color: '#2E9348',
      wheelKind: '6',
      arCases: 'أول التعاقد أو المتابعة كل 4 لـ 6 أسابيع، أو عميل سعيه عالي على حساب حضوره وامتنانه، أو عميل حسن ظنه بيريّحه بدل ما يحركه، أو عميل قاسي على نفسه (الرحمة بالنفس)، أو عميل بيعدّي بأزمة نزلت صبره وامتنانه.',
      enCases: 'Onboarding or 4–6 week follow-up, high striving at the expense of presence/gratitude, comfort-seeking optimism without action, harsh self-criticism (self-compassion), or post-crisis patience/gratitude dip.',
    },
    {
      idx: 3,
      arTool: 'ميزان الامتنان',
      enTool: 'Gratitude Balance',
      color: '#C78A1B',
      arCases: 'عميل «مفيش حاجة ماشية صح»، أو إحباط، أو إرهاق، أو أم مستنزفة في التربية، أو خلاف زوجي عادي من غير إساءة، أو عميل حقق هدف ومش حاسس بيه، أو حيرة في الرسالة والمعنى، أو عميل بعد أزمة عدّت.',
      enCases: '"Nothing is going right", frustration, exhaustion, drained parent, routine marital conflict without abuse, achieving a goal without joy, meaning/purpose drift, or post-crisis recovery.',
    },
    {
      idx: 4,
      arTool: 'سلّم المشاعر',
      enTool: 'Emotion Ladder (16 Levels)',
      color: '#C9633B',
      arCases: 'عميل عالق في شعور تقيل (حزن، أو خوف، أو غضب، أو ذنب)، أو عميل محتاج يشوف إن التحسّن بيحصل درجة درجة، أو المتابعة الأسبوعية لحركة مشاعره.',
      enCases: 'Stuck in a heavy emotion (grief, fear, anger, guilt), needing to see progress step-by-step, or weekly tracking of emotional movement.',
    },
    {
      idx: 5,
      arTool: '3 طرق للتعامل مع المشاعر',
      enTool: '3 Emotion Patterns (Repress / Express / Escape)',
      color: '#7B4FA3',
      arCases: 'عميل بيكتم مشاعره، أو بينفجر بيها، أو بيهرب منها (موبايل، أو أكل، أو شغل)، أو عميل مش واعي بنمطه في المواقف الصعبة ومحتاج يتعلم السماح والتسليم.',
      enCases: 'Suppressing emotions, exploding at others, escaping (phone, food, overwork), or unaware of habitual coping patterns and ready to practice allowing & surrender.',
    },
    {
      idx: 7,
      arTool: 'دوائر الحضور الثلاث',
      enTool: 'Three Circles of Presence',
      color: '#2B6DA8',
      arCases: 'تشتّت وأيام بتعدّي من غير إحساس، أو علاقات فاترة، أو عبادة بقت عادة، أو إرهاق ونسيان النفس، أو عقل دايماً في المستقبل أو الماضي.',
      enCases: 'Distraction and days passing on autopilot, lukewarm relationships, habitual worship without heart presence, burnout/self-neglect, or a mind stuck in future/past.',
    },
    {
      idx: 6,
      arTool: 'الشعور بالذنب — جسر التوبة',
      enTool: 'Guilt & Repentance Bridge',
      color: '#A53860',
      arCases: 'ذنب مستمر ومبالغ فيه، أو عميل تاب ومش قادر يسامح نفسه، أو عميل بيجلد نفسه ويشوف نفسه «إنسان وحش» بدل ما يشوف فعل محتاج يتصلّح.',
      enCases: 'Persistent exaggerated guilt, someone who repented yet cannot forgive themselves, or harsh self-flagellation ("I am bad") instead of a correctable action.',
    },
  ];

  const PERMA_DATA = [
    {
      key: 'P',
      color: '#B83A2D',
      en: 'Positive Emotion',
      arTitle: 'المشاعر الإيجابية',
      enTitle: 'Positive Emotion',
      arBadges: ['الرضا', 'الامتنان'],
      enBadges: ['Rida', 'Gratitude'],
      arFeed: 'القلب الراضي والشاكر بيلاقي الطمأنينة والفرح حتى في الصعب.',
      enFeed: 'A content, grateful heart finds tranquility and joy even amidst hardship.',
      arQs: [
        'إيه اللي ربنا كتبهولك النهارده، وتقدر ترضى بيه وتفرح؟',
        'إيه 3 نعم عندك بتعدّي عليها كل يوم من غير ما تشكر عليها؟',
        'إيه اللي ممكن يتغير في يومك لو بدأته بالحمد؟',
      ],
      enQs: [
        'What has Allah written for you today that you can accept and appreciate?',
        'What 3 blessings do you pass by daily without thanking Allah for?',
        'What might shift in your day if you began it with gratitude (Alhamdulillah)?',
      ],
    },
    {
      key: 'E',
      color: '#C75E2D',
      en: 'Engagement',
      arTitle: 'الاندماج والحضور',
      enTitle: 'Engagement & Presence',
      arBadges: ['التقوى', 'الحضور'],
      enBadges: ['Taqwa', 'Presence'],
      arFeed: 'مراقبة ربنا بتخلّي الإنسان حاضر بقلبه ومتقن في اللي بيعمله.',
      enFeed: 'Mindfulness of Allah brings full-hearted presence and excellence (Itqan) to what you do.',
      arQs: [
        'لو ربنا شايفك وانت بتشتغل، هتعمله إزاي؟',
        'إمتى بتحس إنك حاضر بقلبك وعقلك في اللي بتعمله؟',
        'إيه اللي بيشتّتك عن الإتقان؟ وإزاي ترجع؟',
      ],
      enQs: [
        'If you felt Allah watching you work right now, how would you do it?',
        'When do you feel truly present in both heart and mind during an activity?',
        'What distracts you from mastery (Itqan), and how do you gently return?',
      ],
    },
    {
      key: 'R',
      color: '#19928B',
      en: 'Relationships',
      arTitle: 'العلاقات الإيجابية',
      enTitle: 'Positive Relationships',
      arBadges: ['محبة الله', 'التعاطف', 'الرحمة'],
      enBadges: ['Love of Allah', 'Empathy', 'Mercy'],
      arFeed: 'محبة ربنا بتفيض تعاطف ورحمة للناس من غير تعلّق.',
      enFeed: 'Love for Allah overflows into empathy and mercy for people without unhealthy attachment.',
      arQs: [
        'إزاي تحب الناس في الله من غير ما تتعلّق بيهم؟',
        'مين محتاج منك رحمة أو تفهّم النهارده؟',
        'لو شفت الشخص ده بعين رحمة ربنا بيه، هتعامله إزاي؟',
      ],
      enQs: [
        'How can you love people for Allah without becoming anxiously attached to them?',
        'Who in your life needs mercy or deeper understanding from you today?',
        'If you viewed this person through the lens of Allah’s mercy, how would you treat them?',
      ],
    },
    {
      key: 'M',
      color: '#3468B0',
      en: 'Meaning',
      arTitle: 'المعنى',
      enTitle: 'Meaning & Purpose',
      arBadges: ['العبودية لله', 'اليقين'],
      enBadges: ['Ubudiyyah', 'Yaqin'],
      arFeed: 'لما الحياة كلها موجّهة لربنا، كل تفصيلة فيها بيبقى ليها معنى.',
      enFeed: 'When all of life is oriented toward Allah, even small daily details carry deep meaning.',
      arQs: [
        'حياتك دي عشان مين؟ وإيه الرسالة اللي ربنا حطّك عشانها؟',
        'إزاي تحوّل شغلك اليومي لعبادة بنية صادقة؟',
        'إيه الوعد الإلهي اللي بيدّيك معنى في الوقت الصعب؟',
      ],
      enQs: [
        'Who is your life ultimately for, and what mission has Allah placed you here to serve?',
        'How can you transform your daily work into worship through sincere intention?',
        'Which divine promise gives you meaning during difficult seasons?',
      ],
    },
    {
      key: 'A',
      color: '#7E4BA3',
      en: 'Accomplishment',
      arTitle: 'الإنجاز',
      enTitle: 'Accomplishment',
      arBadges: ['التوكل', 'التسليم', 'السعي'],
      enBadges: ['Tawakkul', 'Taslim', 'Striving (Sa’y)'],
      arFeed: 'تسعى وتاخد بالأسباب بكل جهدك، وتسلّم النتيجة لربنا من غير قلق.',
      enFeed: 'Strive and take the best means with sincerity, then surrender the outcome without anxiety.',
      arQs: [
        'إيه اللي عليك تعمله؟ وإيه اللي محتاج تسلّمه لربنا؟',
        'إيه أصغر خطوة تقدر تبدأ بيها النهارده؟',
        'لو النتيجة جت غير اللي متوقعه، إيه اللي هيفضل مكسب؟',
      ],
      enQs: [
        'What is within your effort to do, and what do you need to surrender to Allah?',
        'What is the smallest concrete step you can start today?',
        'If the outcome differs from what you hoped, what gain still remains?',
      ],
    },
  ];

  const GRATITUDE_STEPS = [
    {
      color: '#A2298B',
      arTitle: 'التمهيد والإذن',
      enTitle: 'Framing & Permission',
      arDesc: '«تحب نبص على الموضوع ده من زاوية النعم اللي فيه؟» ما تبدأش لو العميل لسه محتاج يتسمع.',
      enDesc: '"Would you like to view this from the angle of blessings within it?" Do not start if the client still needs to be heard first.',
    },
    {
      color: '#692EA8',
      arTitle: 'القلب: اكتشاف النعمة',
      enTitle: 'Heart: Discover the Blessing',
      arDesc: 'العميل يكتب 3 حاجات حلوة حصلت في الأسبوع. لكل واحدة اسأل: «ليه حصلت؟ وإيه الأسباب اللي ربنا يسّرها؟»',
      enDesc: 'Client writes 3 good things from the week. For each ask: "Why did it happen, and what causes did Allah facilitate?"',
    },
    {
      color: '#2B56A8',
      arTitle: 'اللسان: التعبير',
      enTitle: 'Tongue: Express Thanks',
      arDesc: '«لمين محتاج تقول شكراً؟» لربنا بالحمد والدعاء، وللناس برسالة أو مكالمة أو زيارة.',
      enDesc: '"Who do you need to thank?" Allah through praise and du’a, and people through a message, call, or visit.',
    },
    {
      color: '#1E8C93',
      arTitle: 'الجوارح: الفعل',
      enTitle: 'Limbs: Embodied Action',
      arDesc: '«إزاي تستخدم النعمة دي في حاجة ترضي ربنا الأسبوع ده؟» العميل يحدد خطوة واحدة محددة.',
      enDesc: '"How can you use this blessing in a way that pleases Allah this week?" Define one concrete step.',
    },
    {
      color: '#2C9E55',
      arTitle: 'الربط بـ PERMA',
      enTitle: 'Link to PERMA',
      arDesc: '«أنهي ركن في حياتك النعم دي بتغذيه؟ وأنهي ركن محتاج تاخد بالك من نعمه أكتر؟»',
      enDesc: '"Which pillar of life do these blessings nourish? Which pillar needs more attention to its blessings?"',
    },
    {
      color: '#5B9E30',
      arTitle: 'الالتزام (7 أيام)',
      enTitle: '7-Day Commitment',
      arDesc: 'العميل يكمّل ورقة الميزان يومياً لمدة 7 أيام، وفي الجلسة الجاية تسأله: «إيه اللي اتغير في نظرتك لأسبوعك؟»',
      enDesc: 'Client completes the Gratitude Balance daily for 7 days. Next session ask: "What changed in how you viewed your week?"',
    },
  ];

  const EMOTION_LADDER = [
    { lvl: 16, ar: 'السلام', en: 'Peace', color: '#7A4BB8', stationsAr: ['التسليم', 'اليقين'], stationsEn: ['Taslim', 'Yaqin'] },
    { lvl: 15, ar: 'الفرح', en: 'Joy', color: '#5A60C0', stationsAr: ['الرضا'], stationsEn: ['Rida'] },
    { lvl: 14, ar: 'الحب', en: 'Love', color: '#3970C2', stationsAr: ['محبة الله'], stationsEn: ['Love of Allah'] },
    { lvl: 13, ar: 'العقل', en: 'Reason', color: '#2784A3', stationsAr: [], stationsEn: [] },
    { lvl: 12, ar: 'التقبّل', en: 'Acceptance', color: '#2A9A8C', stationsAr: ['الرضا'], stationsEn: ['Rida'] },
    { lvl: 11, ar: 'الاستعداد', en: 'Willingness', color: '#46B27A', stationsAr: ['التوكل'], stationsEn: ['Tawakkul'] },
    { lvl: 10, ar: 'الحياد', en: 'Neutrality', color: '#84C65E', stationsAr: ['التسليم'], stationsEn: ['Taslim'] },
    { lvl: 9, ar: 'الشجاعة', en: 'Courage', color: '#E8B23A', stationsAr: ['التوكل'], stationsEn: ['Tawakkul'] },
    { lvl: 8, ar: 'الكبرياء', en: 'Pride', color: '#E28434', stationsAr: ['العبودية لله'], stationsEn: ['Ubudiyyah'] },
    { lvl: 7, ar: 'الغضب', en: 'Anger', color: '#D7623A', stationsAr: ['الرضا', 'السعي'], stationsEn: ['Rida', 'Sa’y'] },
    { lvl: 6, ar: 'الرغبة والتعلّق', en: 'Desire & Attachment', color: '#BF413B', stationsAr: ['التوكل', 'محبة الله'], stationsEn: ['Tawakkul', 'Love of Allah'] },
    { lvl: 5, ar: 'الخوف', en: 'Fear', color: '#9E3145', stationsAr: ['محبة الله', 'التوكل'], stationsEn: ['Love of Allah', 'Tawakkul'] },
    { lvl: 4, ar: 'الحزن', en: 'Grief', color: '#7D2847', stationsAr: ['التسليم'], stationsEn: ['Taslim'] },
    { lvl: 3, ar: 'اللامبالاة', en: 'Apathy', color: '#5E2341', stationsAr: ['العبودية لله', 'السعي'], stationsEn: ['Ubudiyyah', 'Sa’y'] },
    { lvl: 2, ar: 'الذنب', en: 'Guilt', color: '#4A1F39', stationsAr: ['التقوى'], stationsEn: ['Taqwa'] },
    { lvl: 1, ar: 'العار', en: 'Shame', color: '#391A2E', stationsAr: ['العبودية لله'], stationsEn: ['Ubudiyyah'] },
  ];

  const LADDER_QS_AR = [
    [
      'إيه اللي ساعدك قبل كده تطلع من الدرجة دي؟',
      'أنهي منزلة من السبعة لو اتقوّت عندك، هتساعدك تتحرك من هنا؟',
      'إيه شكل الموقف ده من مكان الرضا؟ ومن مكان التوكل؟',
      'لو سلّمت الموقف ده لربنا بجد، هتبقى فين على السلّم؟',
      'إزاي محبة ربنا ليك ممكن تغيّر إحساسك بالموقف؟',
      'إيه خطوة صغيرة شبه الدرجة اللي عايز توصلها؟',
      'لو كنت في الشجاعة دلوقتي، كنت هتعمل إيه في الموضوع ده؟',
      'إيه الدعاء أو الذكر اللي ممكن يسندك وإنت بتاخد الخطوة دي؟',
      'إيه الدرجة اللي كنت فيها أغلب الأسبوع؟',
      'إيه المواقف اللي نزّلتك، وإيه اللي طلّعتك؟',
      'إيه اللي اتعلمته عن نفسك من حركتك على السلّم؟',
    ],
    [
      'من إمتى وإنت في الدرجة دي؟',
      'هل فيه موضوعات تانية في حياتك إنت فيها في درجة مختلفة؟',
      'إيه أعلى درجة وصلتلها قبل كده في موقف شبه ده؟',
      'حاسس بيه فين في جسمك؟',
      'لما بتكون في الدرجة دي، بتشوف نفسك والناس وربنا إزاي؟',
      'إيه اللي إنت متعلّق بيه ومخلّيك واقف هنا؟',
      'لو الشعور ده عنده طلب، يبقى عايز إيه؟',
      'إيه المعتقد اللي ماسكك في الدرجة دي؟',
      'بعد ما سمحت للإحساس يكون موجود، إيه اللي ظهر؟',
      'حاسس إنك أخف ولا أتقل؟ وفين دلوقتي على السلّم؟',
      'إيه اللي بيشدّك لتحت لما بتحاول تطلع؟',
    ],
  ];

  const LADDER_QS_EN = [
    [
      'What helped you move up from this level before?',
      'Which of the 7 stations, if strengthened, would help you move from here?',
      'How does this situation look from Rida? And from Tawakkul?',
      'If you truly surrendered this to Allah, where would you be on the ladder?',
      'How might Allah’s love for you reshape how you feel here?',
      'What small step reflects the level you want to reach?',
      'If you were standing in Courage right now, what would you do?',
      'Which du’a or dhikr can anchor you as you take that step?',
      'Which level did you spend most of your week in?',
      'Which situations pulled you down, and which lifted you up?',
      'What did you learn about yourself from moving along the ladder?',
    ],
    [
      'How long have you been at this level?',
      'Are there other areas of life where you are at a different level?',
      'What is the highest level you reached before in a similar situation?',
      'Where do you feel this in your body?',
      'At this level, how do you view yourself, others, and Allah?',
      'What are you attached to that keeps you standing here?',
      'If this feeling had a request, what would it ask for?',
      'What belief is holding you at this level?',
      'After allowing the feeling to be present, what emerged?',
      'Do you feel lighter or heavier now — and where are you on the ladder?',
      'What pulls you back down when you try to climb up?',
    ],
  ];

  const PATTERNS = [
    {
      arName: 'الكبت',
      enName: 'Repression',
      arShape: '«أنا كويس» وأكمّل',
      enShape: '"I am fine" and keep pushing',
      arShortQ: 'الإحساس ده راح فين؟',
      enShortQ: 'Where did that feeling go?',
      color: '#D97706',
      bg: '#FFF7ED',
      arTitle: 'لو العميل بيكبت',
      enTitle: 'When the Client Represses',
      arQs: [
        'لما قلت «أنا كويس»، إيه اللي كان جواك فعلاً؟',
        'الإحساس اللي دفنته ده بيطلع فين بعدين؟ في جسمك؟ في نومك؟ في عصبيتك على حاجات صغيرة؟',
        'إيه اللي خايف منه لو سمحت للإحساس ده يظهر ولو لنفسك بس؟',
        'مين علّمك إن الإحساس ده لازم يستخبى؟',
        'تقدر دلوقتي، هنا وبأمان، تسيبه يكون موجود دقيقة من غير ما تخبيه؟',
      ],
      enQs: [
        'When you said "I am fine", what was really inside you?',
        'Where does that buried feeling show up later — in your body, sleep, or irritability over small things?',
        'What are you afraid would happen if you let it surface, even just to yourself?',
        'Who taught you that this feeling must be hidden?',
        'Can you safely let it be here for one minute right now without hiding it?',
      ],
    },
    {
      arName: 'التعبير',
      enName: 'Expression / Venting',
      arShape: 'أنفجر في اللي قدامي',
      enShape: 'Exploding at the person in front of me',
      arShortQ: 'حسيت بإيه بعدها؟',
      enShortQ: 'How did you feel afterwards?',
      color: '#DC2626',
      bg: '#FEF2F2',
      arTitle: 'لو العميل بيعبّر وبينفجر',
      enTitle: 'When the Client Explodes / Vents',
      arQs: [
        'حسيت بإيه بعد ما طلّعت الإحساس على اللي قدامك؟',
        'الإحساس خلص فعلاً، ولا رجع تاني بعدها؟',
        'إيه اللي كان تحت الانفجار ده؟ وجع؟ خوف؟ إحساس إنك مش متشاف؟',
        'لو قبل ما تتكلم وقفت لحظة وحسيت بالإحساس جواك الأول، إيه اللي كان ممكن يتغير؟',
        'تقدر دلوقتي تحس بالإحساس ده من غير ما تطلّعه على حد، وتسيبه يعدّي؟',
      ],
      enQs: [
        'How did you feel after releasing that feeling onto someone else?',
        'Did the feeling actually resolve, or did it come right back?',
        'What was underneath the explosion — hurt, fear, feeling unseen?',
        'If you paused for a breath and felt it inside before speaking, what might change?',
        'Can you feel this emotion now without dumping it on anyone, and let it pass?',
      ],
    },
    {
      arName: 'الهروب',
      enName: 'Escape / Avoidance',
      arShape: 'موبايل، أكل، شغل زيادة',
      enShape: 'Phone, food, overwork',
      arShortQ: 'كنت بتهرب من إيه؟',
      enShortQ: 'What were you running from?',
      color: '#4F46E5',
      bg: '#EEF2FF',
      arTitle: 'لو العميل بيهرب',
      enTitle: 'When the Client Escapes',
      arQs: [
        'لما مسكت الموبايل أو انشغلت، كنت بتهرب من إيه؟',
        'بعد ما خلّصت الهروب، الإحساس كان لسه موجود؟',
        'إيه اللي صعب في إنك تقعد مع الإحساس ده لوحدك؟',
        'لو الإحساس ده ضيف بيخبط على الباب، إيه اللي هيحصل لو فتحتله بدل ما تهرب؟',
        'تقدر تقعد معاه دلوقتي دقيقة، وإنت عارف إنك تقدر توقف في أي وقت؟',
      ],
      enQs: [
        'When you grabbed your phone or stayed busy, what were you running from?',
        'Once the distraction ended, was the feeling still there?',
        'What makes it hard to sit alone with this feeling?',
        'If this feeling were a guest knocking at your door, what would happen if you opened it instead of fleeing?',
        'Can you sit with it for one minute knowing you can pause anytime?',
      ],
    },
    {
      arName: 'السماح',
      enName: 'Allowing & Surrender',
      arShape: 'ألاحظه، وأسيبه، وأسلّمه',
      enShape: 'Notice it, allow it, surrender it to Allah',
      arShortQ: 'إيه اللي ساعدك تعمل كده؟',
      enShortQ: 'What helped you do that?',
      color: '#0E6B6B',
      bg: '#ECFEFF',
      arTitle: 'حالة السماح والتسليم (الهدف)',
      enTitle: 'The Allowing & Surrender State',
      arQs: [
        'إيه اللي ساعدك تلاحظ الشعور وتسمح له يكون موجود؟',
        'إيه اللي حصل في جسمك بعد 30–60 ثانية من السماح بدون مقاومة؟',
        'لو سلّمت الشعور ده لربنا في جملة أو دعاء، هتقول إيه؟',
        'إزاي تقدر تكرر الخطوة الهادية دي في موقف تاني الأسبوع ده؟',
      ],
      enQs: [
        'What helped you notice and allow the feeling without fighting it?',
        'What shifted in your body after 30–60 seconds of quiet allowing?',
        'If you surrendered this feeling to Allah in one sentence or du’a, what would you say?',
        'How can you repeat this gentle pause in another situation this week?',
      ],
    },
  ];

  const EMOTION_BANK_AR = [
    [
      'إيه الإحساس اللي موجود دلوقتي؟',
      'لو هتديله اسم واحد، يبقى إيه؟',
      'هل فيه إحساس تاني مستخبي جنبه أو تحته؟',
      'حاسس بيه فين في جسمك؟',
      'لو ليه شكل أو لون أو حجم، يبقى عامل إزاي؟',
      'لو سبته موجود دقيقة من غير ما تحاربه، إيه اللي بيحصل؟',
      'لو الإحساس ده بيتكلم، هيقول إيه؟',
      'بيحاول ينبّهك لإيه؟',
      'إيه اللي محتاج تسمعه منه؟',
      'الإحساس ده بيقول إنك محتاج إيه؟',
      'إيه اللي ناقصك في الموقف ده؟ أمان؟ تقدير؟ قرب؟ عدل؟ راحة؟',
      'لو الاحتياج ده اتلبّى، الإحساس هيبقى عامل إزاي؟',
      'إيه اللي إنت متعلّق بيه ومخلّيك واقف هنا؟',
    ],
    [
      'كنت مستني إيه يحصل وما حصلش؟',
      'إيه اللي صعب عليك تسيبه؟',
      'الإحساس ده بيقول إيه عنك؟ وعن الناس؟ وعن الدنيا؟',
      'إيه اللي مصدّقه وبيخلّي الإحساس ده يطلع بالقوة دي؟',
      'وإيه اللي مصدّقه عن ربنا في اللحظة دي؟',
      'الإحساس ده مألوف ليك؟ إمتى حسيته قبل كده؟',
      'الموقف ده فكّرك بإيه أو بمين؟',
      'هل الإحساس ده أكبر من الموقف نفسه؟ ولو أكبر، الزيادة دي جاية منين؟',
      'بعد ما شفت اللي ورا الإحساس، إيه اللي اتغيّر؟',
      'إيه اللي محتاج تسلّمه لربنا؟ وإيه اللي في إيدك؟',
      'إيه خطوة صغيرة تقدر تاخدها مع وجود الإحساس ده؟',
      'وإيه كمان؟',
      'وده معناه إيه بالنسبة لك؟',
    ],
  ];

  const EMOTION_BANK_EN = [
    [
      'What feeling is present right now?',
      'If you gave it one name, what would it be?',
      'Is there another feeling hiding beside or underneath it?',
      'Where do you feel it in your body?',
      'If it had a shape, color, or size, what would it look like?',
      'If you let it stay for one minute without fighting it, what happens?',
      'If this feeling could speak, what would it say?',
      'What is it trying to alert you to?',
      'What do you need to hear from it?',
      'What does this feeling say you need?',
      'What is missing here — safety, appreciation, closeness, fairness, or rest?',
      'If that need were met, how would this feeling shift?',
      'What are you attached to in this situation?',
    ],
    [
      'What were you expecting to happen that did not happen?',
      'What is hard for you to let go of?',
      'What does this feeling say about you, people, and the world?',
      'What belief makes this feeling rise so intensely?',
      'What do you believe about Allah in this exact moment?',
      'Is this feeling familiar? When have you felt it before?',
      'What or who does this situation remind you of?',
      'Is the feeling bigger than the situation itself? Where does the extra intensity come from?',
      'Now that you saw what sits behind the feeling, what shifted?',
      'What do you need to surrender to Allah, and what is in your hands?',
      'What small step can you take while this feeling is still present?',
      'And what else?',
      'What does that mean to you?',
    ],
  ];

  const REPENTANCE_STEPS = [
    {
      num: 1,
      color: '#881337',
      arTitle: 'افصل',
      enTitle: 'Separate',
      arSub: 'الفعل مش أنا',
      enSub: 'Action ≠ Identity',
      arBody: 'الذنب على فعل محدد، مش حكم على الشخص كله.',
      enBody: 'Guilt belongs to a specific action, not a verdict on your entire worth.',
      arQ: '«إيه الفعل اللي غلطت فيه بالظبط؟»',
      enQ: '"What exact action went wrong?"',
    },
    {
      num: 2,
      color: '#C2410C',
      arTitle: 'اندم واعترف',
      enTitle: 'Remorse & Confess',
      arSub: 'التوبة',
      enSub: 'Tawbah',
      arBody: 'الندم نفسه توبة. يتقال لربنا بصدق، مش يتكرر كعقاب.',
      enBody: 'Remorse itself is repentance — spoken sincerely to Allah, not replayed as punishment.',
      arQ: '«لو هتقول لربنا اللي جواك، هتقول إيه؟»',
      enQ: '"If you told Allah what is in your heart, what would you say?"',
    },
    {
      num: 3,
      color: '#D97706',
      arTitle: 'أصلح',
      enTitle: 'Repair',
      arSub: 'رد الحقوق',
      enSub: 'Restore Rights',
      arBody: 'اعتذار، أو رد حق، أو تعويض بخير لو الغلط في حق حد.',
      enBody: 'Apologize, restore a right, or make good if another person was wronged.',
      arQ: '«فيه حق محتاج يرجع، أو حد محتاج اعتذار؟»',
      enQ: '"Is there a right to restore or someone who needs an apology?"',
    },
    {
      num: 4,
      color: '#B38E44',
      arTitle: 'غيّر',
      enTitle: 'Change',
      arSub: 'العزم والسعي',
      enSub: 'Resolve & Action',
      arBody: 'خطوة عملية واحدة تمنع تكرار الغلط.',
      enBody: 'One practical step that prevents repeating the same mistake.',
      arQ: '«إيه اللي هتعمله مختلف المرة الجاية؟»',
      enQ: '"What will you do differently next time?"',
    },
    {
      num: 5,
      color: '#0E6B6B',
      arTitle: 'اتّقِ',
      enTitle: 'Guard (Taqwa)',
      arSub: 'التقوى',
      enSub: 'Protective Awareness',
      arBody: 'تحمي التغيير: تاخد بالك من المواقف والأسباب اللي بتوقّعك.',
      enBody: 'Protect the change by noticing triggers and situations that pull you backward.',
      arQ: '«إيه الموقف اللي محتاج تاخد بالك منه؟»',
      enQ: '"Which situation or trigger do you need to watch closely?"',
    },
  ];

  const PRESENCE_AREAS = [
    { key: 'allah', ar: 'مع ربنا', arSub: 'الصلاة والذكر', en: 'With Allah', enSub: 'Prayer & Dhikr' },
    { key: 'family', ar: 'مع أسرتي', arSub: '', en: 'With Family', enSub: '' },
    { key: 'self', ar: 'مع نفسي وجسمي', arSub: '', en: 'With Self & Body', enSub: '' },
    { key: 'work', ar: 'في شغلي', arSub: '', en: 'At Work', enSub: '' },
    { key: 'people', ar: 'مع الناس', arSub: '', en: 'With People', enSub: '' },
  ];

  const PRESENCE_QS_AR = [
    [
      'لاحظت إيه لما شفت الجدول؟',
      'إيه أكتر حاجة فاجأتك؟',
      'فين أكبر فجوة بين وجودك بجسمك ووجودك بقلبك؟',
      'فين إنت حاضر بقلبك فعلاً؟',
      'إيه اللي بيساعدك تكون حاضر هناك؟',
      'إزاي تنقل ده لمساحة تانية؟',
      'إيه اللي بيسحبك وإنت موجود بجسمك بس؟ موبايل؟ قلق؟ تفكير في اللي جاي؟',
      'إمتى بتلاحظ إنك غبت؟ وإيه اللي بيرجّعك؟',
      'إيه اللي بتهرب منه لما بتغيب؟',
      'مين اللي بيحس بغيابك أكتر حاجة؟',
    ],
    [
      'لو حضرت بقلبك في المساحة دي، إيه اللي هيتغيّر؟',
      'الحضور ده ممكن يكون عبادة إزاي؟',
      '«أن تعبد الله كأنك تراه»: إزاي المعنى ده يظهر في يومك؟',
      'أنهي منزلة لو اتقوّت عندك هتساعدك تحضر أكتر؟',
      'لو اخترت مساحة واحدة بس تشتغل عليها الأسبوع ده، تبقى أنهي؟',
      'لو الدرجة دي زادت نقطة واحدة، إيه اللي هيتغيّر؟',
      'إيه أصغر خطوة تقدر تعملها؟ إمتى؟ وفين؟ وهتعرف إزاي إنك عملتها؟',
      'إيه اللحظة اللي كنت حاضر فيها بجد النهارده؟ وإيه اللحظة اللي غبت فيها؟ وإيه اللي سحبك؟',
    ],
  ];

  const PRESENCE_QS_EN = [
    [
      'What did you notice when looking at the table?',
      'What surprised you the most?',
      'Where is the biggest gap between your bodily presence and heart presence?',
      'Where are you genuinely present with your heart?',
      'What helps you stay present there?',
      'How can you transfer that to another area?',
      'What pulls you away while your body stays — phone, worry, planning ahead?',
      'When do you notice you checked out, and what brings you back?',
      'What are you avoiding when you disconnect?',
      'Who feels your absence the most?',
    ],
    [
      'If you showed up with your heart in this area, what would change?',
      'How could that presence become an act of worship?',
      '"Worship Allah as though you see Him": how does that show up in your day?',
      'Which station, if strengthened, would help you be more present?',
      'If you picked just ONE area to work on this week, which would it be?',
      'If this score rose by just 1 point, what would change?',
      'What is the smallest concrete step — when, where, and how will you know you did it?',
      'Which moment today were you truly present? Which moment did you drift — and what pulled you?',
    ],
  ];

  function renderToolNav(state, ar) {
    const idx = Number(state.activeToolIdx || 0);
    const tabs = ar
      ? [
          '📋 دليل الاختيار',
          '1. الوعي بقيمي',
          '2. PERMA',
          '3. ميزان الامتنان',
          '4. سلّم المشاعر',
          '5. التعامل مع المشاعر',
          '6. جسر التوبة',
          '7. دوائر الحضور',
        ]
      : [
          '📋 Selector Guide',
          '1. Values Wheels',
          '2. PERMA',
          '3. Gratitude',
          '4. Emotion Ladder',
          '5. Emotion Patterns',
          '6. Repentance Bridge',
          '7. Presence Circles',
        ];
    return `
      <div class="tools-nav-pills no-scrollbar">
        ${tabs.map((t, i) => `
          <button type="button" data-action="setToolIdx" data-arg="${i}"
            class="btn ${idx === i ? 'btn-dark' : 'btn-cream'}"
            style="white-space:nowrap;padding:7px 13px;font-size:12px;">
            ${esc(t)}
          </button>
        `).join('')}
      </div>
    `;
  }

  function renderGuideTab(ar) {
    return `
      <section class="card stack-md animate-fade-in">
        <div class="row-between" style="flex-wrap:wrap;gap:8px;">
          <div>
            <h2 class="h2">📋 ${ar ? 'أدوات الكوتشنج وحالات استخدامها' : 'Coaching Tools & When to Use Them'}</h2>
            <p class="muted small" style="margin:4px 0 0;">${ar
              ? 'اضغط على أي أداة لفتحها مباشرة أثناء الجلسة مع العميل أو التحضير لها.'
              : 'Click any tool row to jump straight into its interactive workspace.'}</p>
          </div>
          <span class="badge badge-gold">7 ${ar ? 'أدوات عملية' : 'Practical Tools'}</span>
        </div>

        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th style="width:220px;">${ar ? 'الأداة' : 'Tool'}</th>
                <th>${ar ? 'الحالات المناسبة' : 'Best-Fit Client Scenarios'}</th>
                <th style="width:110px;text-align:center;">${ar ? 'فتح' : 'Open'}</th>
              </tr>
            </thead>
            <tbody>
              ${SELECTOR_ROWS.map((row) => `
                <tr>
                  <td>
                    <span class="badge" style="background:${row.color};color:#FFFFFF;font-size:12px;padding:6px 12px;display:inline-flex;">
                      ${esc(ar ? row.arTool : row.enTool)}
                    </span>
                  </td>
                  <td class="small" style="line-height:1.65;">${esc(ar ? row.arCases : row.enCases)}</td>
                  <td style="text-align:center;">
                    <button type="button" data-action="setToolIdx" data-arg="${row.idx}" ${row.wheelKind ? `data-arg2="${row.wheelKind}"` : ''} class="btn btn-cream" style="padding:5px 12px;">
                      ${ar ? 'فتح ←' : 'Open →'}
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="panel-rose small" style="font-weight:700;line-height:1.7;">
          ⚠️ ${ar
            ? 'تنبيه عام: في الصدمة تبدأ بالاحتواء الأول، وبعدين نستخدم العجلة. وفي الاكتئاب الشديد، العميل يتحوّل لمختص بالتوازي مع الكوتشنج.'
            : 'Safety notice: With trauma, begin with emotional containment before using any assessment wheel. With severe depression, refer the client to a clinical specialist alongside coaching.'}
        </div>
      </section>
    `;
  }

  function renderTool1Values(DATA, state, ar) {
    const kind = state.toolsWheelKind === '6' ? '6' : '7';
    const is7 = kind === '7';
    const spokes = is7
      ? (global.Session2_5View ? global.Session2_5View.getS4StationSpokes(DATA, state.lang) : [])
      : (global.Session2_5View ? global.Session2_5View.getS4ValueSpokes(state.lang) : []);
    const scores = is7 ? state.s4Stations : state.s4Values;
    const avg = spokes.length
      ? (spokes.reduce((acc, s) => acc + Number(scores[s.key] || 0), 0) / spokes.length).toFixed(1)
      : '0.0';
    const stList = (DATA && DATA.stationsRef && DATA.stationsRef[state.lang]) || [];

    return `
      <section class="card stack-md animate-fade-in">
        <div class="row-between" style="flex-wrap:wrap;gap:10px;">
          <div>
            <h2 class="h2">🧭 ${ar ? 'الأداة #1: الوعي بقيمي (عجلات التقييم)' : 'Tool #1: Values Awareness (Assessment Wheels)'}</h2>
            <p class="muted small" style="margin:4px 0 0;">${ar
              ? 'قيّم كل منزلة أو صفة من 1 إلى 10 حسب حالك الفعلي في حياتك اليومية. اضغط مباشرة على العجلة أو حرّك المؤشرات.'
              : 'Rate each station or value from 1 to 10 based on lived daily reality. Click directly on the wheel or use the sliders.'}</p>
          </div>
          <div class="row-wrap" style="gap:6px;">
            <button type="button" data-action="setToolsWheelKind" data-arg="7" class="btn ${is7 ? 'btn-dark' : 'btn-cream'}">
              ${ar ? 'عجلة المنازل السبعة' : '7 Stations Wheel'}
            </button>
            <button type="button" data-action="setToolsWheelKind" data-arg="6" class="btn ${!is7 ? 'btn-dark' : 'btn-cream'}">
              ${ar ? 'عجلة القيم السداسية' : '6 Values Wheel'}
            </button>
          </div>
        </div>

        <div class="grid grid-2" style="gap:18px;align-items:center;">
          <div class="subcard stack-sm" style="text-align:center;">
            <div class="row-between">
              <strong class="small">${ar ? (is7 ? 'عجلة المنازل السبعة' : 'عجلة القيم السداسية') : (is7 ? '7 Spiritual Stations Wheel' : '6 Core Values Wheel')}</strong>
              <span class="badge badge-emerald">${ar ? 'المتوسط:' : 'Avg:'} ${avg} / 10</span>
            </div>
            <canvas id="${is7 ? 'tools-wheel-7' : 'tools-wheel-6'}" data-wheel-kind="${kind}" width="420" height="420" style="width:100%;max-width:420px;margin:0 auto;cursor:pointer;"></canvas>
            <div class="small muted">${ar
              ? (is7 ? '1 = بعيد جداً عن هذه المنزلة | 10 = أعيشها بقوة في حياتي اليومية' : '1 = ضعيفة جداً عندي | 10 = أعيشها بقوة في حياتي اليومية')
              : (is7 ? '1 = very distant | 10 = strongly lived daily' : '1 = very weak | 10 = strongly lived daily')}</div>
          </div>

          <div class="stack-sm">
            ${spokes.map((s) => `
              <div class="subcard" style="padding:10px 12px;">
                <div class="row-between" style="margin-bottom:4px;">
                  <span class="small" style="font-weight:800;">${esc(s.label || s.name || s.key)}</span>
                  <span id="twval-${esc(kind)}-${esc(s.key)}" class="badge badge-gold">${Number(scores[s.key] || 5)}</span>
                </div>
                <input type="range" min="1" max="10" value="${Number(scores[s.key] || 5)}"
                  data-input-action="${is7 ? 'updateS4Station' : 'updateS4Value'}" data-arg="${esc(s.key)}"
                  class="range-input" aria-label="${esc(s.label || s.key)}" />
                ${s.desc ? `<div class="small muted" style="margin-top:4px;">${esc(s.desc)}</div>` : ''}
              </div>
            `).join('')}
          </div>
        </div>

        <div class="grid grid-3" style="gap:12px;">
          <div class="panel-soft stack-sm">
            <h3 class="h3">📌 ${ar ? 'متى نستخدمها؟' : 'When to Use'}</h3>
            <ul class="small" style="margin:0;padding-inline-start:18px;line-height:1.7;">
              <li>${ar ? 'في أول التعاقد: لتحديد نقطة البداية ومحاور الشغل.' : 'At onboarding: baseline and focus priorities.'}</li>
              <li>${ar ? 'كل 4 إلى 6 أسابيع: لمقارنة التغيير.' : 'Every 4–6 weeks: compare progress.'}</li>
              <li>${ar ? 'لما العميل يحس إنه تايه أو مش عارف يبدأ منين.' : 'When a client feels scattered or unclear.'}</li>
              <li>${ar ? 'مش في كل جلسة حتى لا تفقد قيمتها.' : 'Not every session so it stays meaningful.'}</li>
            </ul>
          </div>
          <div class="panel-soft stack-sm">
            <h3 class="h3">🛡️ ${ar ? 'قواعد ما قبل التقييم' : 'Pre-Session Rules'}</h3>
            <ul class="small" style="margin:0;padding-inline-start:18px;line-height:1.7;">
              <li>${ar ? 'الأمان أولاً حتى يقيّم العميل الواقع لا «المفروض».' : 'Safety first so ratings reflect reality, not "shoulds".'}</li>
              <li>${ar ? 'اشرح كل منزلة أو صفة في جملة واحدة بسيطة بدون محاضرة.' : 'Explain each station/value in one plain sentence.'}</li>
              <li>${ar ? 'أكّد أن الدرجة صورة للحال وليست حكماً على الإيمان.' : 'Clarify scores are a snapshot, not a judgment of faith.'}</li>
              <li>${ar ? 'اتفق على فترة التقييم: آخر أسبوعين أو شهر.' : 'Agree on the timeframe: last 2 weeks or month.'}</li>
            </ul>
          </div>
          <div class="panel-gold stack-sm">
            <h3 class="h3">💬 ${ar ? 'ترتيب الحوار (7 خطوات)' : '7-Step Debrief Order'}</h3>
            <ol class="small" style="margin:0;padding-inline-start:18px;line-height:1.65;">
              <li>${ar ? 'ابدأ بالصورة كلها: «لاحظت إيه لما شفت العجلة؟»' : 'Whole picture: "What do you notice?"'}</li>
              <li>${ar ? 'الأقوى قبل الأضعف لاكتشاف الموارد.' : 'Strongest first to uncover resources.'}</li>
              <li>${ar ? 'الأضعف في الواقع: «إمتى بتحس بضعفها في يومك؟»' : 'Weakest in real daily moments.'}</li>
              <li>${ar ? 'نقطة واحدة بس: «لو زادت نقطة، إيه اللي هيتغير؟»' : 'Just +1 point shift.'}</li>
              <li>${ar ? 'العلاقات بين المنازل.' : 'Connections between stations.'}</li>
              <li>${ar ? 'العائق: معرفة، ولا عادة، ولا ظرف؟' : 'Blocker: knowledge, habit, or circumstance?'}</li>
              <li>${ar ? 'ابنِ الحوار بلغة العميل هو.' : 'Mirror the client’s own wording.'}</li>
            </ol>
          </div>
        </div>

        <div class="panel-emerald stack-sm">
          <h3 class="h3">🎯 ${ar ? 'الختام: الخطوة العملية والمتابعة' : 'Closing: Micro-Step & Follow-up'}</h3>
          <p class="small muted" style="margin:0;">${ar
            ? 'العميل هو اللي يختار المنزلة. خطوة محددة وصغيرة لدرجة متفشلش، مربوطة بعادة موجودة.'
            : 'Let the client choose the station. Keep the step tiny enough not to fail and anchored to an existing habit.'}</p>
          <div class="grid grid-2" style="gap:10px;">
            <div>
              <label class="small" style="font-weight:700;">${ar ? 'المنزلة المختارة' : 'Chosen Station'}</label>
              <select class="input" data-change-action="setMicroField" data-arg="s4MicroStation">
                ${stList.map((st) => `<option value="${esc(st.key)}" ${state.s4MicroStation === st.key ? 'selected' : ''}>${esc(st.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="small" style="font-weight:700;">${ar ? 'إمتى وفين؟ (مرتبطة بعادة)' : 'When/Where (Habit Anchor)'}</label>
              <input type="text" class="input" data-input-action="setMicroField" data-arg="s4MicroHabit" value="${esc(state.s4MicroHabit || '')}"
                placeholder="${ar ? 'مثال: بعد صلاة العصر، قبل النوم...' : 'e.g., After Asr prayer, before sleep...'}" />
            </div>
          </div>
          <div>
            <label class="small" style="font-weight:700;">${ar ? 'الخطوة الصغيرة للأسبوع ده' : 'Small Micro-Step for This Week'}</label>
            <input type="text" class="input" data-input-action="setMicroField" data-arg="s4MicroStep" value="${esc(state.s4MicroStep || '')}"
              placeholder="${ar ? 'مثال: ربع ساعة مع ولادي من غير موبايل...' : 'e.g., 15 min phone-free with my kids...'}" />
          </div>
        </div>
      </section>
    `;
  }

  function renderTool2Perma(state, ar) {
    const idx = Math.max(0, Math.min(4, Number(state.toolsPermaIdx || 0)));
    const cur = PERMA_DATA[idx];
    const scores = state.toolsPermaScores || { P: 7, E: 6, R: 7, M: 7, A: 6 };

    return `
      <section class="card stack-md animate-fade-in">
        <div>
          <h2 class="h2">🌿 ${ar ? 'الأداة #2: نموذج PERMA ومنازل الروح السبعة' : 'Tool #2: PERMA Model & 7 Spiritual Stations'}</h2>
          <p class="muted small" style="margin:4px 0 0;">${ar
            ? 'نموذج مارتن سيليغمان للرفاه النفسي، مدمج مع منازل الروح السبعة وقيم الإحسان.'
            : 'Martin Seligman’s PERMA wellbeing model integrated with the 7 Spiritual Stations.'}</p>
        </div>

        <div class="grid grid-5" style="gap:8px;">
          ${PERMA_DATA.map((p, i) => `
            <button type="button" data-action="setToolsPermaIdx" data-arg="${i}"
              class="btn" style="flex-direction:column;padding:12px 8px;border:2px solid ${idx === i ? p.color : 'var(--card-border)'};background:${idx === i ? p.color : 'var(--surface-card, #FFFFFF)'};color:${idx === i ? '#FFFFFF' : 'var(--ink-main)'};">
              <strong style="font-size:1.35rem;line-height:1;">${p.key}</strong>
              <span class="small" style="font-weight:700;opacity:0.92;">${esc(ar ? p.arTitle : p.enTitle)}</span>
              <span class="small" style="opacity:0.85;">${Number(scores[p.key] || 5)}/10</span>
            </button>
          `).join('')}
        </div>

        <div class="grid grid-2" style="gap:16px;">
          <div class="panel-soft stack-sm" style="border-top:4px solid ${cur.color};">
            <div class="row-between">
              <h3 class="h3">${esc(cur.key)} — ${esc(ar ? cur.arTitle : cur.enTitle)}</h3>
              <span class="small muted">${esc(cur.en)}</span>
            </div>
            <div class="row-wrap" style="gap:6px;">
              ${(ar ? cur.arBadges : cur.enBadges).map((b) => `<span class="badge" style="background:${cur.color};color:#FFFFFF;">${esc(b)}</span>`).join('')}
            </div>
            <div class="small" style="line-height:1.7;">
              <strong>${ar ? 'إزاي بنغذّي الركن:' : 'How we nourish this pillar:'}</strong><br />
              ${esc(ar ? cur.arFeed : cur.enFeed)}
            </div>
            <div class="stack-sm" style="margin-top:8px;">
              <strong class="small">${ar ? 'أسئلة كوتشنج:' : 'Coaching Questions:'}</strong>
              ${(ar ? cur.arQs : cur.enQs).map((q) => `
                <div class="subcard small" style="padding:10px 12px;font-weight:700;">• ${esc(q)}</div>
              `).join('')}
            </div>
          </div>

          <div class="subcard stack-sm">
            <h3 class="h3">📊 ${ar ? 'مقياس توازن PERMA السريع (1–10)' : 'Quick PERMA Balance Check (1–10)'}</h3>
            ${PERMA_DATA.map((p) => {
              const v = Number(scores[p.key] || 5);
              return `
                <div>
                  <div class="row-between" style="margin-bottom:3px;">
                    <span class="small" style="font-weight:800;">${p.key} — ${esc(ar ? p.arTitle : p.enTitle)}</span>
                    <span id="tperma-${p.key}" class="badge badge-gold">${v}/10</span>
                  </div>
                  <input type="range" min="1" max="10" value="${v}" data-input-action="updateToolsPerma" data-arg="${p.key}" class="range-input" />
                  <div class="progress-bar-track" style="margin-top:4px;">
                    <div id="tperma-bar-${p.key}" class="progress-bar-fill" style="width:${v * 10}%;background:${p.color};"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderTool3Gratitude(state, ar) {
    const activeStep = Math.max(0, Math.min(5, Number(state.toolsGratStep || 0)));
    const rows = Array.isArray(state.s6Worksheet) && state.s6Worksheet.length === 3
      ? state.s6Worksheet
      : [
          { blessing: '', heart: '', tongue: '', limbs: '', perma: 'P' },
          { blessing: '', heart: '', tongue: '', limbs: '', perma: 'R' },
          { blessing: '', heart: '', tongue: '', limbs: '', perma: 'M' },
        ];

    return `
      <section class="card stack-md animate-fade-in">
        <div>
          <h2 class="h2">🙏 ${ar ? 'الأداة #3: ميزان الامتنان' : 'Tool #3: Gratitude Balance Worksheet'}</h2>
          <p class="muted small" style="margin:4px 0 0;">${ar
            ? 'ورقة عملية يومية تربط النعمة بالقلب واللسان والجوارح، وتُغذّي أركان PERMA.'
            : 'Daily worksheet connecting blessings to Heart, Tongue, Limbs, and PERMA pillars.'}</p>
        </div>

        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th style="width:44px;">#</th>
                <th>${ar ? 'النعمة' : 'Blessing'}</th>
                <th>${ar ? 'قلبي: ليه حصلت؟' : 'Heart: Why did it happen?'}</th>
                <th>${ar ? 'لساني: شكرت مين؟' : 'Tongue: Who did I thank?'}</th>
                <th>${ar ? 'جوارحي: هعمل بيها إيه؟' : 'Limbs: What action will I take?'}</th>
                <th style="width:86px;">PERMA</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((r, i) => `
                <tr>
                  <td><strong>${i + 1}.</strong></td>
                  <td><input type="text" class="input" data-input-action="setS6Row" data-arg="${i}" data-arg2="blessing" value="${esc(r.blessing || '')}" placeholder="${ar ? 'اكتب النعمة...' : 'Blessing...'}" /></td>
                  <td><input type="text" class="input" data-input-action="setS6Row" data-arg="${i}" data-arg2="heart" value="${esc(r.heart || '')}" placeholder="${ar ? 'الأسباب التي يسّرها الله...' : 'Causes Allah facilitated...'}" /></td>
                  <td><input type="text" class="input" data-input-action="setS6Row" data-arg="${i}" data-arg2="tongue" value="${esc(r.tongue || '')}" placeholder="${ar ? 'حمد / دعاء / رسالة شكر...' : 'Praise / du’a / thank you...'}" /></td>
                  <td><input type="text" class="input" data-input-action="setS6Row" data-arg="${i}" data-arg2="limbs" value="${esc(r.limbs || '')}" placeholder="${ar ? 'خطوة عملية واحدة...' : 'One practical step...'}" /></td>
                  <td>
                    <select class="input" data-change-action="setS6Row" data-arg="${i}" data-arg2="perma">
                      ${['P', 'E', 'R', 'M', 'A'].map((k) => `<option value="${k}" ${r.perma === k ? 'selected' : ''}>${k}</option>`).join('')}
                    </select>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="stack-sm">
          <h3 class="h3">🪜 ${ar ? 'خطوات الأداة في الجلسة (6 خطوات)' : '6-Step Session Guide'}</h3>
          <div class="stack-sm">
            ${GRATITUDE_STEPS.map((st, i) => `
              <button type="button" data-action="setToolsGratStep" data-arg="${i}"
                class="btn" style="justify-content:flex-start;text-align:start;padding:12px 14px;border-radius:12px;background:${activeStep === i ? st.color : 'var(--surface-card, #FFFFFF)'};color:${activeStep === i ? '#FFFFFF' : 'var(--ink-main)'};border:1px solid ${st.color};">
                <span style="display:flex;flex-direction:column;gap:3px;">
                  <strong>${i + 1}. ${esc(ar ? st.arTitle : st.enTitle)}</strong>
                  <span class="small" style="opacity:${activeStep === i ? '0.95' : '0.82'};font-weight:600;">${esc(ar ? st.arDesc : st.enDesc)}</span>
                </span>
              </button>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderTool4Ladder(state, ar) {
    const selLvl = Math.max(1, Math.min(16, Number(state.toolsLadderLvl || 9)));
    const showStations = state.toolsLadderShowStations !== false;
    const qTab = Number(state.toolsEmotionQTab || 0) === 1 ? 1 : 0;
    const cur = EMOTION_LADDER.find((x) => x.lvl === selLvl) || EMOTION_LADDER[7];
    const nextUp = EMOTION_LADDER.find((x) => x.lvl === selLvl + 1) || null;

    return `
      <section class="card stack-md animate-fade-in">
        <div class="row-between" style="flex-wrap:wrap;gap:10px;">
          <div>
            <h2 class="h2">🪜 ${ar ? 'الأداة #4: السماح بالرحيل وسلّم المشاعر' : 'Tool #4: Letting Go & 16-Level Emotion Ladder'}</h2>
            <p class="muted small" style="margin:4px 0 0;">${ar
              ? 'مستوحاة من كتاب «السماح بالرحيل» (Letting Go: The Pathway of Surrender) — ديفيد هوكينز.'
              : 'Inspired by "Letting Go: The Pathway of Surrender" — David R. Hawkins, M.D., Ph.D.'}</p>
          </div>
          <button type="button" data-action="toggleToolsLadderStations" class="btn ${showStations ? 'btn-dark' : 'btn-cream'}">
            ${showStations ? (ar ? '✓ إخفاء المنازل المساندة' : '✓ Hide Supporting Stations') : (ar ? '✦ إظهار منازل الروح المساندة' : '✦ Show Supporting Stations')}
          </button>
        </div>

        <div class="grid grid-3" style="gap:10px;">
          <div class="panel-emerald small" style="font-weight:700;">
            <strong>${ar ? 'من الشجاعة لفوق (9–16)' : 'Above Courage (9–16)'}</strong><br />
            ${ar ? 'مشاعر بتقوّيك وتفتح باب الحركة والقرب.' : 'Energizing states that open movement and closeness.'}
          </div>
          <div class="panel-rose small" style="font-weight:700;">
            <strong>${ar ? 'تحت الشجاعة (1–8)' : 'Below Courage (1–8)'}</strong><br />
            ${ar ? 'مشاعر بتستنزف طاقتك وتخليك تشوف الدنيا من باب النقص.' : 'Draining states framing reality through lack.'}
          </div>
          <div class="panel-gold small" style="font-weight:700;">
            <strong>${ar ? 'درجة درجة' : 'Step by Step'}</strong><br />
            ${ar ? 'الطلوع من الحزن للغضب تقدّم، لأن فيه طاقة أكبر للحركة.' : 'Moving from Grief to Anger is progress — it carries more energy.'}
          </div>
        </div>

        <div class="grid grid-2" style="gap:16px;align-items:start;">
          <div class="stack-sm" style="gap:5px;">
            ${EMOTION_LADDER.map((item) => {
              const widthPct = 42 + ((item.lvl - 1) / 15) * 58;
              const isActive = item.lvl === selLvl;
              const stBadges = showStations ? (ar ? item.stationsAr : item.stationsEn) : [];
              const dividerAfter = item.lvl === 9
                ? `<div class="ladder-divider">${ar ? 'الشجاعة: نقطة التحوّل' : 'Courage: The Turning Point'}</div>`
                : '';
              return `
                <button type="button" data-action="setToolsLadderLvl" data-arg="${item.lvl}"
                  class="ladder-bar ${isActive ? 'is-active' : ''}"
                  style="width:${widthPct}%;background:${item.color};">
                  <span><strong>${item.lvl}</strong> ${esc(ar ? item.ar : item.en)}</span>
                  ${stBadges.length ? `<span class="row-wrap" style="gap:4px;">${stBadges.map((sb) => `<span class="ladder-station-chip">${esc(sb)}</span>`).join('')}</span>` : ''}
                </button>
                ${dividerAfter}
              `;
            }).join('')}
          </div>

          <div class="stack-md">
            <div class="subcard stack-sm" style="border-top:4px solid ${cur.color};">
              <div class="row-between">
                <h3 class="h3">${cur.lvl}. ${esc(ar ? cur.ar : cur.en)}</h3>
                <span class="badge" style="background:${cur.color};color:#FFFFFF;">${cur.lvl >= 9 ? (ar ? 'فوق الشجاعة' : 'Above Courage') : (ar ? 'تحت الشجاعة' : 'Below Courage')}</span>
              </div>
              <div class="small muted">
                ${ar ? 'المنازل المساندة لهذه الدرجة:' : 'Supporting Stations:'}
                <strong>${esc(((ar ? cur.stationsAr : cur.stationsEn).join(' • ')) || (ar ? 'التأمل والحكمة' : 'Contemplation & Reason'))}</strong>
              </div>
              ${nextUp ? `
                <div class="panel-gold small">
                  <strong>${ar ? 'الخطوة التالية (درجة واحدة أعلى):' : 'Next Step Up (+1 Level):'}</strong>
                  ${nextUp.lvl}. ${esc(ar ? nextUp.ar : nextUp.en)}
                </div>
              ` : `<div class="panel-emerald small"><strong>${ar ? 'أعلى درجة على السلّم: السلام والطمأنينة.' : 'Top of the ladder: Peace & Serenity.'}</strong></div>`}
            </div>

            <div class="panel-soft stack-sm">
              <div class="row-between" style="flex-wrap:wrap;gap:6px;">
                <strong class="small">${ar ? 'أسئلة كوتشنج لسلّم المشاعر' : 'Ladder Coaching Questions'}</strong>
                <div class="row-wrap" style="gap:4px;">
                  <button type="button" data-action="setToolsEmotionQTab" data-arg="0" class="btn ${qTab === 0 ? 'btn-dark' : 'btn-cream'}" style="padding:4px 9px;font-size:11px;">${ar ? 'الحركة للأعلى (11)' : 'Moving Up (11)'}</button>
                  <button type="button" data-action="setToolsEmotionQTab" data-arg="1" class="btn ${qTab === 1 ? 'btn-dark' : 'btn-cream'}" style="padding:4px 9px;font-size:11px;">${ar ? 'العمق والمعتقد (11)' : 'Depth & Belief (11)'}</button>
                </div>
              </div>
              <ul class="small" style="margin:0;padding-inline-start:18px;line-height:1.75;">
                ${(ar ? LADDER_QS_AR[qTab] : LADDER_QS_EN[qTab]).map((q) => `<li>${esc(q)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderTool5Patterns(state, ar) {
    const pIdx = Math.max(0, Math.min(3, Number(state.toolsPatternTab || 0)));
    const qTab = Number(state.toolsEmotionQTab || 0) === 1 ? 1 : 0;
    const pat = PATTERNS[pIdx];

    return `
      <section class="card stack-md animate-fade-in">
        <div>
          <h2 class="h2">🌊 ${ar ? 'الأداة #5: إزاي بنتعامل مع مشاعرنا؟' : 'Tool #5: How We Handle Emotions'}</h2>
          <p class="muted small" style="margin:4px 0 0;">${ar
            ? 'تمرين وعي بالنمط المعتاد: يختار العميل أقرب إجابة له في آخر موقف صعب.'
            : 'Habitual coping pattern awareness: client picks the response closest to their last hard moment.'}</p>
        </div>

        <div class="grid grid-4" style="gap:10px;">
          ${PATTERNS.map((p, i) => `
            <button type="button" data-action="setToolsPatternTab" data-arg="${i}"
              class="btn ${pIdx === i ? 'tools-pattern-card-active' : ''}" style="flex-direction:column;align-items:flex-start;text-align:start;padding:12px;border:2px solid ${pIdx === i ? p.color : 'var(--card-border)'};background:${pIdx === i ? p.bg : 'var(--surface-card, #FFFFFF)'};color:var(--ink-main);">
              <strong style="color:${p.color};font-size:14px;">${i + 1}. ${esc(ar ? p.arName : p.enName)}</strong>
              <span class="small">${esc(ar ? p.arShape : p.enShape)}</span>
              <span class="small muted" style="font-weight:600;">${esc(ar ? p.arShortQ : p.enShortQ)}</span>
            </button>
          `).join('')}
        </div>

        <div class="subcard stack-sm tools-pattern-card-active" style="border-top:4px solid ${pat.color};background:${pat.bg};">
          <h3 class="h3" style="color:${pat.color};">${esc(ar ? pat.arTitle : pat.enTitle)}</h3>
          <div class="stack-sm">
            ${(ar ? pat.arQs : pat.enQs).map((q, qi) => `
              <div class="admin-user-card small" style="font-weight:700;">${qi + 1}. ${esc(q)}</div>
            `).join('')}
          </div>
          <div class="dark-card small" style="margin-top:6px;">
            <strong class="text-gold-lt">✦ ${ar ? 'سؤال واحد يجمعهم في الآخر:' : 'Unifying Closing Question:'}</strong><br />
            ${ar
              ? '«لو سبت الإحساس ده يكون موجود، وسلّمته لربنا بدل ما تكبته أو تطلّعه أو تهرب منه، إيه اللي هيحصل جواك؟»'
              : '"If you let this feeling exist and surrendered it to Allah instead of repressing, venting, or escaping it, what would happen inside you?"'}
          </div>
        </div>

        <div class="panel-soft stack-sm">
          <div class="row-between" style="flex-wrap:wrap;gap:8px;">
            <h3 class="h3">💬 ${ar ? 'أسئلة كوتشنج عن المشاعر (26 سؤال)' : 'Coaching Questions About Emotions (26)'}</h3>
            <div class="row-wrap" style="gap:5px;">
              <button type="button" data-action="setToolsEmotionQTab" data-arg="0" class="btn ${qTab === 0 ? 'btn-dark' : 'btn-cream'}" style="padding:5px 10px;font-size:11.5px;">${ar ? 'الوعي والاحتياج (13)' : 'Awareness & Need (13)'}</button>
              <button type="button" data-action="setToolsEmotionQTab" data-arg="1" class="btn ${qTab === 1 ? 'btn-dark' : 'btn-cream'}" style="padding:5px 10px;font-size:11.5px;">${ar ? 'المعتقد والتسليم (13)' : 'Belief & Surrender (13)'}</button>
            </div>
          </div>
          <div class="grid grid-2" style="gap:8px;">
            ${(ar ? EMOTION_BANK_AR[qTab] : EMOTION_BANK_EN[qTab]).map((q) => `
              <div class="subcard small" style="padding:9px 12px;font-weight:700;">• ${esc(q)}</div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function renderTool6Guilt(state, ar) {
    const gt = state.toolsGuiltTest || { q1: false, q2: false, q3: false };
    const yesCount = ['q1', 'q2', 'q3'].filter((k) => Boolean(gt[k])).length;
    const before = Number(state.toolsGuiltBefore || 7);
    const after = Number(state.toolsGuiltAfter || 4);
    const delta = before - after;
    const activeStep = Math.max(0, Math.min(4, Number(state.toolsGuiltStep || 0)));
    const curStep = REPENTANCE_STEPS[activeStep];

    const testQs = ar
      ? [
          { k: 'q1', t: 'تُبت وأصلحت اللي تقدر عليه، والذنب لسه مستمر بنفس القوة؟' },
          { k: 'q2', t: 'بتعاقب نفسك أو بتحرمها من حاجات حلوة؟' },
          { k: 'q3', t: 'الذنب بيبعدك عن ربنا بدل ما يقرّبك؟' },
        ]
      : [
          { k: 'q1', t: 'You repented and repaired what you could, yet the guilt remains just as heavy?' },
          { k: 'q2', t: 'Are you punishing yourself or depriving yourself of good things?' },
          { k: 'q3', t: 'Does this guilt push you away from Allah instead of drawing you closer?' },
        ];

    const clientQs = ar
      ? [
          'الإحساس ده بيقولك على فعل محتاج يتصلّح، ولا بيقولك إنك إنسان وحش؟',
          'إيه اللي في إيدك تصلّحه دلوقتي؟',
          'عملت إيه من أركان التوبة؟ وإيه اللي لسه ناقص؟',
          'لو ربنا قبل توبتك، إيه اللي مخلّيك مش قادر تسامح نفسك؟',
          'إيه الفرق بين إنك تفتكر الغلط عشان تتعلم منه، وإنك تفتكره عشان تعاقب نفسك؟',
          'لو صديقك عمل نفس الغلط وتاب، كنت هتقوله إيه؟',
        ]
      : [
          'Is this feeling pointing to an action needing repair, or telling you that you are a bad person?',
          'What is currently in your hands to repair?',
          'Which pillars of repentance (Tawbah) have you done, and which remain?',
          'If Allah accepts your repentance, what keeps you from forgiving yourself?',
          'What is the difference between remembering a mistake to learn vs. remembering it to punish yourself?',
          'If a dear friend made the same mistake and repented, what would you tell them?',
        ];

    return `
      <section class="card stack-md animate-fade-in">
        <div>
          <h2 class="h2">🕊️ ${ar ? 'الأداة #6: الشعور بالذنب — جسر التوبة' : 'Tool #6: Guilt & The Repentance Bridge'}</h2>
          <p class="muted small" style="margin:4px 0 0;">${ar
            ? 'أداة للعمل مع الشعور بالذنب المبالغ فيه: من جلد الذات للتغيير والتقوى.'
            : 'Working with exaggerated guilt: moving from self-flagellation to repentance and Taqwa.'}</p>
        </div>

        <div class="grid grid-2" style="gap:14px;">
          <div class="panel-soft stack-sm tools-guilt-box" style="border:1px solid #F3C4D0;background:#FFF7F9;">
            <h3 class="h3" style="color:#881337;">${ar ? 'اختبار سريع: ذنب صحي ولا مبالغ فيه؟' : 'Quick Test: Healthy vs. Excessive Guilt'}</h3>
            ${testQs.map((q) => `
              <button type="button" data-action="toggleToolsGuiltTest" data-arg="${q.k}"
                class="guilt-toggle-btn ${gt[q.k] ? 'is-yes' : ''}">
                <span class="small" style="text-align:start;font-weight:700;">${esc(q.t)}</span>
                <span class="badge ${gt[q.k] ? 'badge-rose' : 'badge-cream'}">${gt[q.k] ? (ar ? 'نعم' : 'Yes') : (ar ? 'لا' : 'No')}</span>
              </button>
            `).join('')}
            <div class="${yesCount > 0 ? 'panel-rose' : 'panel-emerald'} small" style="font-weight:800;">
              ${yesCount > 0
                ? (ar ? '⚠️ النتيجة: ده جلد ذات، مش تقوى — انتقل إلى جسر التوبة أدناه.' : '⚠️ Result: This is self-flagellation, not Taqwa — walk the Repentance Bridge below.')
                : (ar ? '✓ النتيجة: لا توجد علامات مبالغة واضحة؛ راجع الخطوات العملية للتوبة والتقوى.' : '✓ Result: Healthy guilt cues — review the practical Tawbah steps below.')}
            </div>
          </div>

          <div class="panel-soft stack-sm">
            <h3 class="h3">📏 ${ar ? 'مقياس قبل وبعد (1–10)' : 'Before & After Scale (1–10)'}</h3>
            <p class="small muted" style="margin:0;">${ar
              ? '«الذنب تقيل عليك قد إيه من 1 لـ 10؟» اسأل في أول الأداة وبعد الخطوة 5.'
              : '"How heavy is this guilt from 1 to 10?" Ask at the start and after Step 5.'}</p>
            <div>
              <div class="row-between"><span class="small" style="font-weight:700;">${ar ? 'قبل الأداة' : 'Before'}</span><span id="tguilt-before-val" class="badge badge-rose">${before}/10</span></div>
              <input type="range" min="1" max="10" value="${before}" data-input-action="setToolsGuiltBefore" class="range-input" />
            </div>
            <div>
              <div class="row-between"><span class="small" style="font-weight:700;">${ar ? 'بعد الخطوة 5' : 'After Step 5'}</span><span id="tguilt-after-val" class="badge badge-emerald">${after}/10</span></div>
              <input type="range" min="1" max="10" value="${after}" data-input-action="setToolsGuiltAfter" class="range-input" />
            </div>
            <div id="tguilt-delta" class="badge ${delta > 0 ? 'badge-emerald' : 'badge-gold'}" style="align-self:flex-start;">
              ${delta > 0
                ? (ar ? `خفّ الثقل بمقدار ${delta} درجات ✓` : `Heaviness dropped by ${delta} points ✓`)
                : (ar ? '«إيه اللي خفّ؟ وإيه اللي لسه محتاج يتسلّم لربنا؟»' : '"What lightened, and what still needs surrender to Allah?"')}
            </div>
          </div>
        </div>

        <div class="stack-sm">
          <h3 class="h3">🌉 ${ar ? 'جسر التوبة (5 خطوات)' : 'The Repentance Bridge (5 Steps)'}</h3>
          <div class="repentance-bridge">
            <div class="bridge-end bridge-start">
              <strong>${ar ? 'جلد الذات' : 'Self-Flagellation'}</strong>
              <span class="small">${ar ? '«أنا إنسان وحش» — شلل وبُعد عن ربنا' : '"I am bad" — paralysis & distance'}</span>
            </div>
            ${REPENTANCE_STEPS.map((st, i) => `
              <button type="button" data-action="setToolsGuiltStep" data-arg="${i}"
                class="bridge-step ${activeStep === i ? 'is-active' : ''}"
                style="border-top:4px solid ${st.color};">
                <span class="badge" style="background:${st.color};color:#FFFFFF;">${st.num}</span>
                <strong style="color:${st.color};">${esc(ar ? st.arTitle : st.enTitle)}</strong>
                <span class="small muted">${esc(ar ? st.arSub : st.enSub)}</span>
              </button>
            `).join('')}
            <div class="bridge-end bridge-finish">
              <strong>${ar ? 'التوبة والتقوى' : 'Tawbah & Taqwa'}</strong>
              <span class="small">${ar ? '«أنا غلطت، وهتغيّر» — حركة وقرب من ربنا' : '"I erred & will change" — growth & closeness'}</span>
            </div>
          </div>
          <div class="panel-gold stack-sm">
            <strong style="color:${curStep.color};">${curStep.num}. ${esc(ar ? curStep.arTitle : curStep.enTitle)} — ${esc(ar ? curStep.arSub : curStep.enSub)}</strong>
            <div class="small">${esc(ar ? curStep.arBody : curStep.enBody)}</div>
            <div class="small" style="font-weight:800;">${esc(ar ? curStep.arQ : curStep.enQ)}</div>
          </div>
        </div>

        <div class="grid grid-2" style="gap:12px;">
          <div class="panel-soft stack-sm">
            <h3 class="h3">${ar ? 'أسئلة للعميل' : 'Client Coaching Questions'}</h3>
            <ul class="small" style="margin:0;padding-inline-start:18px;line-height:1.75;">
              ${clientQs.map((q) => `<li>${esc(q)}</li>`).join('')}
            </ul>
          </div>
          <div class="panel-emerald stack-sm">
            <h3 class="h3">✦ ${ar ? 'الربط بالمنازل' : 'Station Links'}</h3>
            <div class="small" style="line-height:1.7;">
              <strong>${ar ? 'اليقين:' : 'Yaqin:'}</strong>
              ${ar ? 'يقين في إن رحمة ربنا أوسع من الذنب.' : 'Certainty that Allah’s mercy is wider than any sin.'}
            </div>
            <div class="small" style="line-height:1.7;">
              <strong>${ar ? 'محبة الله:' : 'Love of Allah:'}</strong>
              ${ar ? 'ربنا بيحب التوابين، والتوبة نفسها بتقرّب.' : 'Allah loves those who repent, and repentance itself draws you near.'}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderTool7Presence(state, ar) {
    const pm = state.toolsPresence || {};
    const qTab = Number(state.toolsPresenceQTab || 0) === 1 ? 1 : 0;

    let bodySum = 0; let mindSum = 0; let heartSum = 0;
    let worstArea = null; let worstGap = -1;
    PRESENCE_AREAS.forEach((a) => {
      const row = pm[a.key] || { body: 7, mind: 6, heart: 6 };
      const b = Number(row.body || 5);
      const m = Number(row.mind || 5);
      const h = Number(row.heart || 5);
      bodySum += b; mindSum += m; heartSum += h;
      const gap = b - h;
      if (gap > worstGap) { worstGap = gap; worstArea = { a, b, m, h, gap }; }
    });
    const bodyAvg = (bodySum / 5).toFixed(1);
    const mindAvg = (mindSum / 5).toFixed(1);
    const heartAvg = (heartSum / 5).toFixed(1);

    return `
      <section class="card stack-md animate-fade-in">
        <div>
          <h2 class="h2">🎯 ${ar ? 'الأداة #7: دوائر الحضور الثلاث' : 'Tool #7: Three Circles of Presence'}</h2>
          <p class="muted small" style="margin:4px 0 0;">${ar
            ? 'قيّم حضورك في كل مساحة من 1 إلى 10 حسب آخر أسبوعين على ثلاث مستويات: بالجسد، بالعقل، وبالقلب.'
            : 'Rate your presence (1–10) over the last two weeks across Body, Mind, and Heart.'}</p>
        </div>

        <div class="admin-kpi-grid">
          <div class="admin-kpi-card" style="cursor:default;"><span class="small muted">${ar ? 'متوسط الجسد' : 'Body Avg'}</span><strong class="admin-kpi-val">${bodyAvg}/10</strong></div>
          <div class="admin-kpi-card" style="cursor:default;"><span class="small muted">${ar ? 'متوسط العقل' : 'Mind Avg'}</span><strong class="admin-kpi-val" style="color:#0E6B6B;">${mindAvg}/10</strong></div>
          <div class="admin-kpi-card" style="cursor:default;"><span class="small muted">${ar ? 'متوسط القلب' : 'Heart Avg'}</span><strong class="admin-kpi-val" style="color:#B38E44;">${heartAvg}/10</strong></div>
          <div class="admin-kpi-card" style="cursor:default;"><span class="small muted">${ar ? 'أكبر فجوة (جسد–قلب)' : 'Largest Body–Heart Gap'}</span><strong class="admin-kpi-val" style="color:#9F1239;font-size:1.1rem;">${worstArea ? `${esc(ar ? worstArea.a.ar : worstArea.a.en)} (${worstArea.gap > 0 ? '+' : ''}${worstArea.gap})` : '—'}</strong></div>
        </div>

        <div class="admin-table-wrap">
          <table class="admin-table presence-matrix-table">
            <thead>
              <tr>
                <th>${ar ? 'المساحة' : 'Life Area'}</th>
                <th style="text-align:center;">${ar ? 'بالجسد (موجود في المكان)' : 'Body (Physically there)'}</th>
                <th style="text-align:center;">${ar ? 'بالعقل (مركّز مع اللي قدامي)' : 'Mind (Focused)'}</th>
                <th style="text-align:center;">${ar ? 'بالقلب (حاسس ومتصل)' : 'Heart (Connected)'}</th>
              </tr>
            </thead>
            <tbody>
              ${PRESENCE_AREAS.map((a) => {
                const row = pm[a.key] || { body: 7, mind: 6, heart: 6 };
                return `
                  <tr>
                    <td>
                      <strong>${esc(ar ? a.ar : a.en)}</strong>
                      ${(ar ? a.arSub : a.enSub) ? `<div class="small muted">${esc(ar ? a.arSub : a.enSub)}</div>` : ''}
                    </td>
                    ${['body', 'mind', 'heart'].map((col) => `
                      <td style="text-align:center;min-width:140px;">
                        <div class="row-wrap" style="justify-content:center;gap:6px;flex-wrap:nowrap;">
                          <input type="range" min="1" max="10" value="${Number(row[col] || 5)}"
                            data-input-action="setToolsPresence" data-change-action="refreshToolsPresence" data-arg="${a.key}" data-arg2="${col}" class="range-input" style="max-width:95px;" />
                          <span id="tpres-${a.key}-${col}" class="badge badge-gold" style="min-width:34px;justify-content:center;">${Number(row[col] || 5)}</span>
                        </div>
                      </td>
                    `).join('')}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>

        <div class="small muted">${ar
          ? 'مثال توضيحي: في الصلاة ممكن تكون «جسد 10، عقل 4، قلب 3».'
          : 'Example: in prayer someone might score "Body 10, Mind 4, Heart 3".'}</div>

        <div class="panel-soft stack-sm">
          <div class="row-between" style="flex-wrap:wrap;gap:8px;">
            <h3 class="h3">💬 ${ar ? 'أسئلة عن أداة الحضور للعميل (18 سؤال)' : 'Presence Coaching Questions (18)'}</h3>
            <div class="row-wrap" style="gap:5px;">
              <button type="button" data-action="setToolsPresenceQTab" data-arg="0" class="btn ${qTab === 0 ? 'btn-dark' : 'btn-cream'}" style="padding:5px 10px;font-size:11.5px;">${ar ? 'الوعي والفجوة (10)' : 'Awareness & Gap (10)'}</button>
              <button type="button" data-action="setToolsPresenceQTab" data-arg="1" class="btn ${qTab === 1 ? 'btn-dark' : 'btn-cream'}" style="padding:5px 10px;font-size:11.5px;">${ar ? 'العبادة والخطوة (8)' : 'Worship & Action (8)'}</button>
            </div>
          </div>
          <div class="grid grid-2" style="gap:8px;">
            ${(ar ? PRESENCE_QS_AR[qTab] : PRESENCE_QS_EN[qTab]).map((q) => `
              <div class="subcard small" style="padding:9px 12px;font-weight:700;">• ${esc(q)}</div>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  function render(DATA, state) {
    const ar = state.lang === 'ar';
    const idx = Math.max(0, Math.min(7, Number(state.activeToolIdx || 0)));
    let bodyHtml = '';
    if (idx === 0) bodyHtml = renderGuideTab(ar);
    else if (idx === 1) bodyHtml = renderTool1Values(DATA, state, ar);
    else if (idx === 2) bodyHtml = renderTool2Perma(state, ar);
    else if (idx === 3) bodyHtml = renderTool3Gratitude(state, ar);
    else if (idx === 4) bodyHtml = renderTool4Ladder(state, ar);
    else if (idx === 5) bodyHtml = renderTool5Patterns(state, ar);
    else if (idx === 6) bodyHtml = renderTool6Guilt(state, ar);
    else bodyHtml = renderTool7Presence(state, ar);

    return `
      <div class="stack-lg animate-fade-in">
        <div class="hero-card dark-card stack-sm" style="padding:20px 24px;">
          <div class="row-between" style="flex-wrap:wrap;gap:10px;">
            <div>
              <span class="badge badge-gold" style="margin-bottom:6px;display:inline-flex;">🧰 ${ar ? 'مكتبة أدوات الكوتش التفاعلية' : 'Interactive Coach Tools Studio'}</span>
              <h1 class="h1" style="color:#FFFFFF;margin:0;">${ar ? 'أدوات برنامج I-Coach (7 أدوات عملية)' : 'I-Coach Program Tools (7 Practical Tools)'}</h1>
              <p class="small text-gold-lt" style="margin:4px 0 0;">${ar
                ? 'إعداد: كوتش نهى إسماعيل وكوتش فاطمة الليثي — متاحة للمدرّبين والمتدربين والمدير فقط.'
                : 'By Coach Noha Ismail & Coach Fatma Elleithy — restricted to Trainers, Trainees, and Admin.'}</p>
            </div>
            <button type="button" data-action="toggleToolsView" class="btn btn-cream">
              📚 ${ar ? 'العودة للدورة' : 'Back to Course'}
            </button>
          </div>
          ${renderToolNav(state, ar)}
        </div>
        ${bodyHtml}
      </div>
    `;
  }

  global.ToolsView = {
    render,
  };
})(window);
