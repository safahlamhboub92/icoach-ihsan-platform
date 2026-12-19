(function (global) {
  'use strict';

  // Authentic station-specific simulation cases for Session 3 Triad Studio.
  // Station indices match DATA.stationsRef:
  // 0: Taqwa | 1: Tawakkul | 2: Rida | 3: Yaqin | 4: Taslim | 5: Love of Allah | 6: Ubudiyyah
  const CASES = [
    // 0: Taqwa (التقوى)
    {
      ar: {
        title: 'حالة التقوى: النزاهة والصدق في ضغط العمل',
        context: 'محلل مالي يُطلب منه «تجميل» أرقام تقرير ربع سنوي لإرضاء المدير والحفاظ على المكافأة؛ يريد البقاء أميناً لكنه يؤجّل المواجهة.',
        turns: {
          coach: [
            {
              scene: 'العميل: «أنا حريص على الحلال، لكنني أؤجّل إخبار المدير بحقيقة الأرقام خوفاً من خسارة المكافأة.»',
              q: 'ما أفضل سؤال كوتشنج إحسان الآن؟',
              opts: [
                { l: '«لا يجوز الكذب؛ قدّم استقالتك فوراً وستجد رزقاً أفضل.»', ok: false, fb: 'وعظ وتوجيه مباشر يسحب قرار العميل ويُغلق استكشاف خوفه الداخلي.' },
                { l: '«ما الذي تخشى فقده إن تصرفتَ بصدق تام أمام الله في هذا الموقف؟»', ok: true, fb: 'ممتاز! يستكشف الفجوة بين قيمة التقوى والخوف من الخسارة دون إصدار حكم.' },
                { l: '«هل يمكنك تعديل الصياغة بشكل وسط يرضي المدير ولا يُزعجك؟»', ok: false, fb: 'حل تكتيكي يمسّ النزاهة ولا يواجه الصراع القيمي الحقيقي.' }
              ]
            },
            {
              scene: 'العميل: «أشعر بضيق في صدري كلما تذكرت أنني سأوقّع على أرقام غير دقيقة.»',
              q: 'كيف تستثمر هذه الإشارة الوجدانية؟',
              opts: [
                { l: '«هذا الشعور مجرد توتر مؤقت؛ سيزول بعد إرسال التقرير.»', ok: false, fb: 'تخدير للبوصلة الداخلية يعمّق الفجوة بين الباطن والظاهر.' },
                { l: '«ما الرسالة التي يحاول هذا الضيق أن يذكّرك بها عن نوع الإنسان الذي تريد أن تكونه؟»', ok: true, fb: 'رائع! يحوّل الضيق الجسدي إلى وعي حيّ بقيمة التقوى والاتساق.' },
                { l: '«أنت تعلم الحكم الشرعي؛ فقط طبّقه ولا تفكر كثيراً.»', ok: false, fb: 'خطاب وعظي جامد لا يبني ملكية داخلية للقرار.' }
              ]
            },
            {
              scene: 'العميل: «أريد أن أكون صادقاً لكن لا أعرف كيف أبدأ الحديث مع مديري.»',
              q: 'ما أقوى سؤال ختامي للخطوة العملية؟',
              opts: [
                { l: '«اتخذ موقفاً حاداً غداً وأخبره أنك ترفض تماماً أي تجميل.»', ok: false, fb: 'اندفاع وتوجيه قد يصعّد الصراع بدل تمكين العميل من أسلوبه الحكيم.' },
                { l: '«أجّل الحديث لشهر آخر حتى تهدأ الأمور.»', ok: false, fb: 'يغذّي التسويف ويطيل أمد الصراع الداخلي.' },
                { l: '«ما أصغر خطوة صادقة ومتزنة تخطوها هذا الأسبوع وأنت مطمئن أمام الله؟»', ok: true, fb: 'إتقان كامل! خطوة صغيرة مملوكة للعميل وتجمع بين التقوى والحكمة.' }
              ]
            }
          ],
          client: [
            {
              scene: 'سؤال الكوتش: «عندما تفكر في توقيع التقرير بهذا الشكل، أين تشعر بالفجوة بين باطنك وظاهرك؟»',
              q: 'أي إدراك يعكس صدق تجربتك الآن؟',
              opts: [
                { l: 'أرى أنني أوافق ظاهراً لحماية مكافأتي بينما ضميري يرفض ذلك تماماً.', ok: true, fb: 'وعي جوهري! رؤية الفجوة بوضوح هي أول خطوة نحو التقوى والسكينة.' },
                { l: 'كل الناس يفعلون ذلك، إذن ليس لديّ أي مشكلة.', ok: false, fb: 'تبرير خارجي يغطّي صوت الضمير ولا يخفف الضيق الداخلي.' },
                { l: 'أريد من الكوتش أن يكتب لي رسالة جاهزة لأرسلها للمدير.', ok: false, fb: 'الاعتماد على الكوتش ككاتب حلول يُضعف مسؤوليتك وقرارك الواعي.' }
              ]
            },
            {
              scene: 'تأمل الصمت: ماذا يحدث لو تصرفتَ أمام الله أولاً لا أمام توقعات المدير؟',
              q: 'اختر الاستجابة الأصدق لك:',
              opts: [
                { l: 'أشعر بثقل أقل وخوف أهدأ حين أختار النزاهة ولو كلفني ذلك مؤقتاً.', ok: true, fb: 'رائع! اتساق الباطن مع الظاهر يولّد ثباتاً وسلاماً قلبياً.' },
                { l: 'أشعر أنني مضطر لأن أكون مثالياً بلا أي قلق.', ok: false, fb: 'التقوى لا تلغي القلق البشري، بل تجعلك تختار الصواب معه.' },
                { l: 'سأنتظر أن يغيّر المدير رأيه من تلقاء نفسه.', ok: false, fb: 'الانتظار السلبي يبقيك عالقاً في نفس الصراع.' }
              ]
            },
            {
              scene: 'الختام: تحديد خطوة صغيرة شجاعة.',
              q: 'أي التزام أكثر واقعية وقابلية للتنفيذ؟',
              opts: [
                { l: 'تجهيز ملف الأرقام الفعلية وطلب اجتماع 15 دقيقة مع المدير قبل إرسال التقرير.', ok: true, fb: 'خطوة محددة، مهنية، صغيرة بما يكفي للتنفيذ، ومتسقة مع التقوى.' },
                { l: 'البحث عن وظيفة جديدة سراً وترك الموضوع معلّقاً.', ok: false, fb: 'هروب لا يحسم موقف الأمانة الحالي.' },
                { l: 'الوعد بأن أكون صريحاً في كل مواقف حياتي من الغد.', ok: false, fb: 'عامة جداً ولا تُقاس بسلوك محدد هذا الأسبوع.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'سمعت الكوتش يقول: «يا أخي التقوى واضحة، ارفض التقرير فوراً ولا تخف من الرزق».',
              q: 'ما أدق ملاحظة للمراقب الصامت؟',
              opts: [
                { l: 'ظهر فخ الوعظ والتوجيه؛ الأفضل سؤال يستكشف خوف العميل دون إصدار فتوى أو أمر.', ok: true, fb: 'دقيق! المراقب الواعي يلتقط الانزلاق من الاستكشاف إلى التوجيه.' },
                { l: 'أداء ممتاز لأن الكوتش ذكّر العميل بالحلال والحرام مباشرة.', ok: false, fb: 'دور الكوتش ليس الوعظ المباشر بل مرافقة وعي العميل وقراره.' },
                { l: 'أقاطع الجلسة وأطلب من الكوتش تغيير سؤاله فوراً.', ok: false, fb: 'المراقب صامت تماماً طوال الجلسة ويقدّم ملاحظته وقت التقييم.' }
              ]
            },
            {
              scene: 'لاحظت أن العميل قال: «أعرف أن التجميل خطأ، لكنني أؤجّل الكلام مع المدير كل أسبوع».',
              q: 'ماذا تدوّن في بطاقة المراقبة؟',
              opts: [
                { l: 'علامة واضحة على فجوة الباطن والظاهر (معرفة الصواب + تسويف الفعل).', ok: true, fb: 'ممتاز! التقاط هذه العلامة يفتح أعمق حوار في منزلة التقوى.' },
                { l: 'العميل لا يملك إرادة ويجب توبيخه ليتحرك.', ok: false, fb: 'حكم قاسٍ يتنافى مع عقلية الإحسان.' },
                { l: 'معلومة جانبية لا علاقة لها بموضوع الجلسة.', ok: false, fb: 'هذا تحديداً قلب الصراع الداخلي في منزلة التقوى.' }
              ]
            },
            {
              scene: 'بدأ وقت التغذية الراجعة (3 دقائق).',
              q: 'كيف تشارك ملاحظتك بأعلى أثر مهني؟',
              opts: [
                { l: 'أثني على لحظة الصمت واحترام الكوتش لبوصلة العميل، ثم أقترح سؤالاً أعمق عن القيم.', ok: true, fb: 'رائع! توازن داعم يعزّز مهارة الكوتش دون إشعاره بالدفاعية.' },
                { l: 'أعدّد كل الأخطاء بسرعة حتى لا أنسى شيئاً.', ok: false, fb: 'تكديس النقد يغلق قابلية التعلم.' },
                { l: 'أكتفي بقول «أداء جيد» دون ذكر موقف محدد.', ok: false, fb: 'التعليقات العامة لا تبني مهارة عملية.' }
              ]
            }
          ]
        }
      },
      en: {
        title: 'Taqwa Case: Integrity Under Workplace Pressure',
        context: 'A financial analyst is pressured to "polish" quarterly numbers to please a manager and protect a bonus; they value honesty yet keep delaying the conversation.',
        turns: {
          coach: [
            {
              scene: 'Client: "I care deeply about honesty, yet I keep delaying telling my manager the real numbers so I won\'t lose my bonus."',
              q: 'Which Ihsan coaching question fits best now?',
              opts: [
                { l: '"Lying is wrong — resign immediately and trust God for provision."', ok: false, fb: 'Direct preaching/directive advice removes client ownership and shuts down exploration.' },
                { l: '"What do you fear losing if you acted with full honesty before Allah here?"', ok: true, fb: 'Spot on! Gently explores the gap between Taqwa and fear without judgment.' },
                { l: '"Can you tweak the wording halfway to keep your boss happy?"', ok: false, fb: 'Tactical compromise that blurs integrity instead of addressing the value conflict.' }
              ]
            },
            {
              scene: 'Client: "My chest tightens whenever I imagine signing off on inaccurate numbers."',
              q: 'How do you honor this somatic cue?',
              opts: [
                { l: '"It\'s just temporary stress — it\'ll pass once the report is sent."', ok: false, fb: 'Numbs the client\'s moral compass and widens the inner-outer gap.' },
                { l: '"What is that tightness reminding you about the person you want to be?"', ok: true, fb: 'Excellent! Turns bodily discomfort into living awareness of Taqwa and congruence.' },
                { l: '"You already know the ruling — just follow it and stop overthinking."', ok: false, fb: 'Rigid preaching that blocks inner ownership.' }
              ]
            },
            {
              scene: 'Client: "I want to be truthful, I just don\'t know how to start the talk."',
              q: 'Choose the strongest closing action question:',
              opts: [
                { l: '"Confront your boss harshly tomorrow and refuse everything."', ok: false, fb: 'Directive push that escalates tension rather than honoring client wisdom.' },
                { l: '"Postpone the talk another month until things calm down."', ok: false, fb: 'Reinforces procrastination and deepens conflict.' },
                { l: '"What smallest honest, balanced step can you take this week at peace before Allah?"', ok: true, fb: 'Masterful! Client-owned micro-step uniting Taqwa and wisdom.' }
              ]
            }
          ],
          client: [
            {
              scene: 'Coach asks: "When you picture signing the report as-is, where do you feel the gap between inner and outer?"',
              q: 'Which reflection feels most honest?',
              opts: [
                { l: '"I appear agreeable to protect my bonus while my conscience strongly resists."', ok: true, fb: 'Core awareness! Naming the gap clearly is the first step toward Taqwa and peace.' },
                { l: '"Everyone does it, so there\'s really no problem."', ok: false, fb: 'External rationalizing covers conscience without easing inner tension.' },
                { l: '"I want the coach to write the email for me."', ok: false, fb: 'Handing ownership away weakens real integrity.' }
              ]
            },
            {
              scene: 'In silence: what shifts if you act mindful of Allah first, before the manager\'s expectations?',
              q: 'Pick the truest response:',
              opts: [
                { l: '"The inner weight eases when I choose integrity, even if it costs me temporarily."', ok: true, fb: 'Inner-outer alignment brings steadiness and peace of heart.' },
                { l: '"I must feel zero anxiety to be sincere."', ok: false, fb: 'Taqwa does not erase human fear; it chooses truth alongside it.' },
                { l: '"I\'ll just wait for my manager to change their mind."', ok: false, fb: 'Passive waiting keeps the conflict alive.' }
              ]
            },
            {
              scene: 'Closing: one small courageous step.',
              q: 'Which commitment is most grounded?',
              opts: [
                { l: '"Prepare the accurate sheet and book a 15-min meeting with my manager before sending."', ok: true, fb: 'Specific, professional, tiny enough to act on, and aligned with Taqwa.' },
                { l: '"Secretly look for another job and leave this unresolved."', ok: false, fb: 'Avoidance leaves the current integrity test open.' },
                { l: '"Promise to be perfectly honest everywhere starting tomorrow."', ok: false, fb: 'Too vague to measure or practice this week.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'You hear the coach say: "Taqwa is obvious — refuse the report immediately!"',
              q: 'Best Silent Observer note?',
              opts: [
                { l: '"Preaching/directive trap appeared; invite an open question exploring the fear."', ok: true, fb: 'Accurate! Spots the shift from coaching inquiry to commanding.' },
                { l: '"Great — clear moral reminder."', ok: false, fb: 'Coaching facilitates the client\'s discovery rather than lecturing.' },
                { l: '"Interrupt right away and correct the coach."', ok: false, fb: 'Silent observers never speak during the coaching segment.' }
              ]
            },
            {
              scene: 'Client says: "I know polishing is wrong, yet I keep postponing the talk every week."',
              q: 'What belongs on your scorecard?',
              opts: [
                { l: '"Clear Inner-Outer gap cue: knowing the right choice while delaying action."', ok: true, fb: 'Golden observation — the heart of Taqwa coaching.' },
                { l: '"Client lacks willpower."', ok: false, fb: 'Judgmental label against Ihsan mindset.' },
                { l: '"Off-topic detail unrelated to the session."', ok: false, fb: 'This is the exact conflict to explore.' }
              ]
            },
            {
              scene: 'Debrief window (3 min) opens.',
              q: 'How do you deliver feedback?',
              opts: [
                { l: 'Name the coach\'s best moment of non-judgment, then offer one value-focused question to try.', ok: true, fb: 'Balanced, constructive, ICF-aligned feedback.' },
                { l: 'Rapidly list every flaw before time runs out.', ok: false, fb: 'Overload triggers defensiveness.' },
                { l: 'Just say "Great job!" with zero specifics.', ok: false, fb: 'Vague praise doesn\'t grow coaching skill.' }
              ]
            }
          ]
        }
      }
    },

    // 1: Tawakkul (التوكل)
    {
      ar: {
        title: 'حالة التوكل: القلق ومحاولة السيطرة على النتائج',
        context: 'رائد أعمال يعمل 14 ساعة يومياً ويقول «أنا متوكل على الله»، لكنه لا ينام من القلق ويراقب كل تفصيلة صغيرة خوفاً من فشل مشروعه.',
        turns: {
          coach: [
            {
              scene: 'العميل: «أقول إنني متوكل، لكنني لا أنام وأراقب كل تفصيلة حتى لا أفشل.»',
              q: 'ما أفضل سؤال كوتشنج إحسان الآن؟',
              opts: [
                { l: '«اعمل جدول مراقبة يومي أدق لتطمئن.»', ok: false, fb: 'حل سطحي يغذّي القلق والسيطرة ولا يعالج الفجوة.' },
                { l: '«الرزق مكتوب، يجب أن تتوقف عن القلق فوراً.»', ok: false, fb: 'فخ وعظ وتوجيه مباشر يغلق مساحة استكشاف المشاعر.' },
                { l: '«بعد أن تأخذ بالأسباب، ما الذي يجعل التسليم صعباً على قلبك الآن؟»', ok: true, fb: 'ممتاز! يربط الأخذ بالأسباب بالتوكل بلطف وبدون أحكام.' }
              ]
            },
            {
              scene: 'سكت العميل 4 ثوانٍ وبدا متأثراً بعد سؤالك.',
              q: 'كيف تتصرف ككوتش حاضر؟',
              opts: [
                { l: 'تملأ الصمت فوراً بسؤال جديد لتخفيف التوتر.', ok: false, fb: 'القلق من الصمت يقطع لحظة وعي عميقة.' },
                { l: 'تلتزم بصمت الـ 5 ثوانٍ الداعم وتترك له مساحة الإدراك.', ok: true, fb: 'رائع! الصمت الذهبي من أقوى أدوات الحضور.' },
                { l: 'تطمئنه بسرعة: «كل رواد الأعمال يمرون بنفس الشيء».', ok: false, fb: 'طمأنة متسرعة تخطف تجربة العميل الخاصة.' }
              ]
            },
            {
              scene: 'العميل: «أعتقد أنني أخاف أن يضيع كل ما بنيته إن فوّضت المهام.»',
              q: 'ما أقوى سؤال ختامي للخطوة العملية؟',
              opts: [
                { l: '«ما أصغر خطوة عمل وتفويض متوازن مع توكل تجربها هذا الأسبوع؟»', ok: true, fb: 'إتقان كامل! خطوة صغيرة محددة ومرتبطة بوعي العميل نفسه.' },
                { l: '«غيّر نمط حياتك بالكامل وفوّض كل شيء من الغد.»', ok: false, fb: 'هدف ضخم وغير واقعي يولّد قلقاً مضاعفاً.' },
                { l: '«سأعطيك 5 تمارين جاهزة تلتزم بها يومياً.»', ok: false, fb: 'تحويل الجلسة لتوجيه يُضعف ملكية العميل لخطته.' }
              ]
            }
          ],
          client: [
            {
              scene: 'سؤال الكوتش: «لو نظرت لهذا القلق كرسالة، أي قيمة يطلب حمايتها؟»',
              q: 'ما الشعور أو الإدراك الأقرب لتجربتك الحقيقية؟',
              opts: [
                { l: 'أحمي شعوري بالأمان والاستقرار وأحاول ضمان النتيجة وحدي.', ok: true, fb: 'وعي عميق! رؤية العبء خلف السيطرة تفتح باب التوكل.' },
                { l: 'أريد حلاً سحرياً يخفي القلق دون أي تغيير.', ok: false, fb: 'الرغبة في الإخفاء السريع تمنع سماع رسالة الشعور.' },
                { l: 'لا أعرف، فقط أريد جدول مهام أكبر.', ok: false, fb: 'القفز للمهام قبل الوعي يعيد نفس دائرة الاستنزاف.' }
              ]
            },
            {
              scene: 'تأمل نصفي التوكل: أخذ بالأسباب + اعتماد على الله.',
              q: 'أين تشعر أن التوازن يميل حالياً؟',
              opts: [
                { l: 'بذل الأسباب عند 10/10، لكن الاعتماد القلبي على الله يقل عند أي خطأ صغير.', ok: true, fb: 'تشخيص دقيق! يوضح أين تتركز طاقة القلق.' },
                { l: 'سأتوقف عن العمل وأنتظر النتائج.', ok: false, fb: 'ذلك تواكل لا توكل؛ التوكل يجمع السعي والاعتماد.' },
                { l: 'كلما زدتُ ساعات العمل قلّ قلقي حتماً.', ok: false, fb: 'الوهم الشائع للتحكم المطلق يرهق الجسد دون طمأنينة.' }
              ]
            },
            {
              scene: 'الختام: خطوة صغيرة متوازنة.',
              q: 'أي صياغة أكثر واقعية؟',
              opts: [
                { l: 'تفويض مهمة واحدة يومياً للفريق مع دعاء التسليم بعد إغلاق الحاسوب.', ok: true, fb: 'محددة، صغيرة، وعملية لتفعيل نصفي التوكل معاً.' },
                { l: 'سأتوقف عن القلق نهائياً من الغد.', ok: false, fb: 'عامة جداً ولا تُقاس بسلوك.' },
                { l: 'سأستقيل من مشروعي هذا الشهر.', ok: false, fb: 'قرار متسرع يهرب من الموقف بدل إعادة توازنه.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'لاحظت أن الكوتش ركّز على تفويض المهام فقط ولم يسأل عن «الاعتماد القلبي على الله».',
              q: 'ما أدق ملاحظة للمراقب الصامت؟',
              opts: [
                { l: 'سؤال تنظيمي مفيد، لكن الكوتش فوّت النصف الثاني للتوكل (التسليم القلبي بعد السعي).', ok: true, fb: 'ممتاز! هذا الفرق الجوهري بين الكوتشنج التقليدي وكوتشنج الإحسان.' },
                { l: 'أداء كامل لأن التخطيط العملي يكفي في كل الجلسات.', ok: false, fb: 'لا يكتمل استكشاف التوكل بدون الجانب القلبي.' },
                { l: 'أقاطع لأقترح آية عن التوكل مباشرة.', ok: false, fb: 'المراقب يلتزم الصمت حتى نهاية الجلسة.' }
              ]
            },
            {
              scene: 'سمعت العميل يقول: «إذا لم أراجع كل رسالة بنفسي سأفشل».',
              q: 'ماذا تدوّن في بطاقة المراقبة؟',
              opts: [
                { l: 'معتقد خفي قائم على الأنا والخوف: الأمان مرتبط بالسيطرة المطلقة.', ok: true, fb: 'ملاحظة عميقة تكشف جذر الفجوة.' },
                { l: 'نصيحة جاهزة: اشترِ برنامج إدارة مهام.', ok: false, fb: 'دور المراقب رصد الوعي وليس تقديم حلول تقنية.' },
                { l: 'العميل مثالي ولا يحتاج مساعدة.', ok: false, fb: 'العبارة تكشف توتراً مفرطاً خلف المظهر العملي.' }
              ]
            },
            {
              scene: 'حان وقت التغذية الراجعة (3 دقائق).',
              q: 'بأي أسلوب تشارك ملاحظتك؟',
              opts: [
                { l: 'أبرز أقوى سؤال فرّق بين السعي والتعلّق، ثم نقطة نمو واحدة حول الصمت.', ok: true, fb: 'تقييم متوازن وعملي يبني ثقة الكوتش.' },
                { l: 'أنتقد جميع تفاصيل الجلسة دفعة واحدة.', ok: false, fb: 'يُضعف الاستيعاب ويخلق دفاعية.' },
                { l: 'أقول «أحسنت» فقط بلا تفاصيل.', ok: false, fb: 'الملاحظات المحددة هي ما يصنع التحسن.' }
              ]
            }
          ]
        }
      },
      en: {
        title: 'Tawakkul Case: Hyper-Control & Anxiety Despite Effort',
        context: 'A founder works 14 hours/day claiming "I trust Allah," yet suffers insomnia and micromanages every tiny detail out of terror of failure.',
        turns: {
          coach: [
            {
              scene: 'Client: "I say I trust Allah, yet I can\'t sleep and micromanage every detail so I won\'t fail."',
              q: 'Which Ihsan coaching question fits best now?',
              opts: [
                { l: '"Build a tighter daily checklist so you feel in control."', ok: false, fb: 'Surface fix feeding hyper-control rather than resolving the gap.' },
                { l: '"Provision is written — stop worrying right now."', ok: false, fb: 'Preaching trap that closes down emotional exploration.' },
                { l: '"After taking your practical steps, what makes surrendering the rest feel hard right now?"', ok: true, fb: 'Spot on! Bridges practical effort with Tawakkul gently.' }
              ]
            },
            {
              scene: 'The client pauses quietly for 4 seconds, visibly moved.',
              q: 'What does a present coach do?',
              opts: [
                { l: 'Fill the silence immediately with a new question.', ok: false, fb: 'Discomfort with silence cuts off emerging insight.' },
                { l: 'Hold 5 seconds of grounded silence for reflection.', ok: true, fb: 'Masterful! Golden silence unlocks deeper self-awareness.' },
                { l: 'Reassure quickly: "Every founder feels that way."', ok: false, fb: 'Premature reassurance bypasses the client\'s lived moment.' }
              ]
            },
            {
              scene: 'Client: "I\'m terrified of losing everything I built if I delegate."',
              q: 'Choose the strongest closing step question:',
              opts: [
                { l: '"What tiny balanced act of delegation + surrender can you practice this week?"', ok: true, fb: 'Excellent! Specific, small, and client-owned.' },
                { l: '"Overhaul your schedule and delegate everything tomorrow."', ok: false, fb: 'Too big — escalates panic.' },
                { l: '"Here are 5 daily tasks I want you to complete."', ok: false, fb: 'Directive advice weakens ownership.' }
              ]
            }
          ],
          client: [
            {
              scene: 'Coach asks: "If this anxiety were protecting a core value, what would it be?"',
              q: 'Which reflection feels most honest?',
              opts: [
                { l: '"I\'m trying to guarantee safety all by myself."', ok: true, fb: 'Deep clarity! Naming the need opens space for Tawakkul.' },
                { l: '"I just want a quick trick to stop feeling it."', ok: false, fb: 'Quick suppression blocks the deeper message.' },
                { l: '"Skip feelings and give me a checklist."', ok: false, fb: 'Rushing to tasks repeats exhaustion.' }
              ]
            },
            {
              scene: 'Reflect on both halves of Tawakkul: practical effort + reliance on Allah.',
              q: 'Where does your balance currently lean?',
              opts: [
                { l: '"Effort is 10/10, but heart reliance drops sharply at the first mistake."', ok: true, fb: 'Sharp self-diagnosis showing where anxiety drains energy.' },
                { l: '"I\'ll stop working and wait for results."', ok: false, fb: 'That is passivity, not Tawakkul.' },
                { l: '"Working even longer hours guarantees inner peace."', ok: false, fb: 'Hyper-control burns energy without restoring calm.' }
              ]
            },
            {
              scene: 'Closing: one small balanced step.',
              q: 'Which commitment sticks best?',
              opts: [
                { l: '"Delegate one task daily and say a short surrender Dua when closing the laptop."', ok: true, fb: 'Specific, tiny, and honors both halves of Tawakkul.' },
                { l: '"Never worry again starting tomorrow."', ok: false, fb: 'Too vague to measure or sustain.' },
                { l: '"Shut down the project this month."', ok: false, fb: 'Reactive escape rather than healthy balance.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'Coach explored delegation tools yet never touched "heart reliance on Allah."',
              q: 'Best Silent Observer note?',
              opts: [
                { l: '"Strong practical inquiry, yet missed the second half of Tawakkul (inner reliance)."', ok: true, fb: 'Exact distinction between standard coaching and Ihsan coaching.' },
                { l: '"Complete round — task planning is enough."', ok: false, fb: 'Tawakkul needs both effort and reliance explored.' },
                { l: '"Interrupt to quote a verse on Tawakkul."', ok: false, fb: 'Observers stay silent until debrief.' }
              ]
            },
            {
              scene: 'Client says: "If I don\'t check every message personally, we\'ll fail."',
              q: 'What belongs on your scorecard?',
              opts: [
                { l: '"Ego-based belief surfaced: safety equals total personal control."', ok: true, fb: 'Deep cue illuminating the root of the gap.' },
                { l: '"Advise buying a task-management app."', ok: false, fb: 'Observer tracks awareness, not software fixes.' },
                { l: '"Client looks highly disciplined with no issue."', ok: false, fb: 'Misses the hidden fear behind perfectionism.' }
              ]
            },
            {
              scene: 'Debrief window (3 min) opens.',
              q: 'How do you deliver feedback?',
              opts: [
                { l: 'Highlight the question separating effort from clinging, plus one silence tip.', ok: true, fb: 'Balanced, supportive ICF feedback.' },
                { l: 'List every flaw rapidly.', ok: false, fb: 'Overloads the coach.' },
                { l: 'Say only "Good job!" with no specifics.', ok: false, fb: 'Too generic to drive growth.' }
              ]
            }
          ]
        }
      }
    },

    // 2: Rida (الرضا)
    {
      ar: {
        title: 'حالة الرضا: الفصل بين الحزن الإنساني والسخط',
        context: 'موظفة فُصلت من عملها فجأة وتشعر بحزن عميق، لكنها تلوم نفسها بعنف وتعتقد أن مجرد شعورها بالحزن دليل على عدم الرضا بقدر الله.',
        turns: {
          coach: [
            {
              scene: 'العميلة: «أنا أحزن وأبكي منذ أسبوع… أخاف أن يكون حزني دليلاً على أنني غير راضية بقضاء الله.»',
              q: 'ما أدق تدخل مهني الآن؟',
              opts: [
                { l: '«فعلاً، الراضون لا يبكون؛ استغفري وابتسمي لأن غيرك أسوأ.»', ok: false, fb: 'إيجابية سامة وحكم قاسٍ يخلط الحزن الإنساني الفطري بالسخط.' },
                { l: '«الحزن شعور إنساني لا ينافي الرضا؛ أي جزء من هذا الفقد يؤلمك أكثر الآن؟»', ok: true, fb: 'احتواء راقٍ! يفصل بين الحزن الطبيعي والسخط ويفتح مساحة آمنة.' },
                { l: '«أرسلي سيرتك الذاتية لعشر شركات اليوم لتنسي الموضوع.»', ok: false, fb: 'تسرّع عملي يتجاهل حاجة العميلة للاحتواء أولاً.' }
              ]
            },
            {
              scene: 'العميلة: «كنت أخطط لكل شيء بجد، ثم تغيّر المسار فجأة.»',
              q: 'كيف تستكشف منزلة الرضا معها بعمق؟',
              opts: [
                { l: '«ما الجزء الذي خرج من يدك وخلاص حصل، وما الذي لا يزال في يدك الآن؟»', ok: true, fb: 'ممتاز! يميّز بين القبول الهادئ لما مضى وبين السعي الواعي للقادم.' },
                { l: '«ربما قصّرتِ في عبادتك فكان هذا عقاباً.»', ok: false, fb: 'تفسير متعسف لإرادة الله يزرع العار والأذى النفسي.' },
                { l: '«الرضا يعني أن تتوقفي عن الطموح تماماً.»', ok: false, fb: 'مفهوم خاطئ؛ الرضا لا يلغي السعي.' }
              ]
            },
            {
              scene: 'العميلة: «أشعر الآن بهدوء أكبر قليلاً، وأريد استعادة توازني.»',
              q: 'ما أنسب سؤال ختامي للخطوة الصغيرة؟',
              opts: [
                { l: '«أعيدي بناء حياتك المهنية كلها خلال 7 أيام.»', ok: false, fb: 'عبء ثقيل يتعارض مع مرحلة التعافي.' },
                { l: '«ما أصغر فعل رحمة بنفسك وخطوة سعي هادئة تناسبك هذا الأسبوع؟»', ok: true, fb: 'ممتاز! خطوة واقعية تجمع الرضا والسعي والرحمة.' },
                { l: '«لا تفكري في العمل حتى العام القادم.»', ok: false, fb: 'توجيه مغلق يصادر قرار العميلة.' }
              ]
            }
          ],
          client: [
            {
              scene: 'الكوتش يطمئنك: «الحزن شعور إنساني طبيعي لا ينقص من رضاك».',
              q: 'ما الذي يتغيّر بداخلك عند سماع ذلك؟',
              opts: [
                { l: 'يخفّ جلد الذات، وأستطيع تسمية ألمي بصدق دون خوف من الحكم.', ok: true, fb: 'هذه بداية الأمان النفسي الذي يسمح للرضا الحقيقي بالنمو.' },
                { l: 'يجب أن أتظاهر بالقوة فوراً وأخفي دموعي.', ok: false, fb: 'كبت الحزن يعطّل التعافي الداخلي.' },
                { l: 'إذا حزنتُ فإيماني ضعيف لا محالة.', ok: false, fb: 'معتقد قاسٍ يحتاج إعادة صياغة رحيمة.' }
              ]
            },
            {
              scene: 'فصلك بين ما مضى وما لا يزال في يدك.',
              q: 'أي جملة أصدق معك اليوم؟',
              opts: [
                { l: 'الفصل حدث بالفعل، لكنني ما زلت أملك قرار ترتيب خطواتي بهدوء.', ok: true, fb: 'اتزان ناضج بين الرضا والسعي.' },
                { l: 'لا فائدة من أي محاولة بعد الآن.', ok: false, fb: 'لامبالاة ويأس وليست رضا.' },
                { l: 'سأظل ألوم نفسي حتى يرجع الماضي.', ok: false, fb: 'مقاومة تستنزف الطاقة دون جدوى.' }
              ]
            },
            {
              scene: 'الختام: خطوة رحيمة وعملية.',
              q: 'ماذا تختارين لهذا الأسبوع؟',
              opts: [
                { l: 'أخذ استراحة واعية يومين ثم تحديث السيرة الذاتية في جلسة هادئة واحدة.', ok: true, fb: 'توازن رائع بين الاحتواء والخطوة الصغيرة.' },
                { l: 'التقديم على 50 وظيفة الليلة بدافع الهلع.', ok: false, fb: 'اندفاع قلق يزيد الاحتراق.' },
                { l: 'الانعزال الكامل وعدم التحدث مع أي شخص.', ok: false, fb: 'العزلة الطويلة تثقّل الحزن.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'قال الكوتش للعميلة الباكية: «احمدي الله، غيرك فقد صحته أو بيته».',
              q: 'ما أدق ملاحظة للمراقب الصامت؟',
              opts: [
                { l: 'فخ الإيجابية السامة والمقارنة؛ يلغي ألم العميلة ويشعرها بالذنب بدل الاحتواء.', ok: true, fb: 'دقيق جداً! من أهم المحاذير الأخلاقية في الرضا والامتنان.' },
                { l: 'عبارة مناسبة لأنها تخفف الحزن بسرعة.', ok: false, fb: 'المقارنة بالأسوأ لا تحتوي الألم بل تدفنه.' },
                { l: 'ممتاز أن الكوتش لم يسألها عن مشاعرها.', ok: false, fb: 'الاحتواء الصادق ضروري قبل الانتقال للحلول.' }
              ]
            },
            {
              scene: 'لاحظت أن الكوتش ترك للعميلة 6 ثوانٍ صمت وهي تتنفس بهدوء.',
              q: 'ماذا تسجّل في بطاقتك؟',
              opts: [
                { l: 'قوة حضور عالية؛ أتاح الصمت للعميلة الفصل بين الحزن والسخط بنفسها.', ok: true, fb: 'ملاحظة احترافية توثّق أثر الصمت الداعم.' },
                { l: 'إهدار لوقت الجلسة.', ok: false, fb: 'الصمت الداعم جزء أساسي من كفاءة الحضور.' },
                { l: 'كان يجب مقاطعتها بسؤال عن الراتب.', ok: false, fb: 'مقاطعة تسرق لحظة وعي نادرة.' }
              ]
            },
            {
              scene: 'وقت التغذية الراجعة.',
              q: 'أفضل بداية لملاحظتك؟',
              opts: [
                { l: 'الإشادة بلحظة فصل الحزن عن السخط ثم اقتراح سؤال عن المعنى الخفي.', ok: true, fb: 'ملاحظة عملية وداعمة.' },
                { l: 'المبادرة بإعطاء نصائح للعميلة مباشرة.', ok: false, fb: 'المراقب يقيّم الكوتش ولا يدير جلسة العميل.' },
                { l: 'التعليق على نبرة العميلة فقط.', ok: false, fb: 'التغذية الراجعة تركّز على مهارات الكوتش.' }
              ]
            }
          ]
        }
      },
      en: {
        title: 'Rida Case: Separating Human Grief from Resentment',
        context: 'An employee faces sudden job loss and cries deeply, terrified that feeling sad means lacking Rida with Allah\'s decree.',
        turns: {
          coach: [
            {
              scene: 'Client: "I\'ve cried all week… I fear my sadness proves I\'m ungrateful to Allah."',
              q: 'Which response is most skillful?',
              opts: [
                { l: '"True contentment never cries — smile because others have it worse."', ok: false, fb: 'Toxic positivity that confuses natural grief with resentment.' },
                { l: '"Sadness is human and doesn\'t contradict Rida. What part of this loss hurts most right now?"', ok: true, fb: 'Compassionate, accurate framing that opens safety.' },
                { l: '"Send your CV to 10 companies today to forget it."', ok: false, fb: 'Rushes past needed emotional containment.' }
              ]
            },
            {
              scene: 'Client: "I planned everything carefully, then it shifted overnight."',
              q: 'Deepen Rida without shutting down effort:',
              opts: [
                { l: '"What part is already beyond your hands, and what part still rests in your hands?"', ok: true, fb: 'Cleanly bridges serene acceptance with steady striving.' },
                { l: '"Maybe this is punishment for past mistakes."', ok: false, fb: 'Presumptuous and inflicts toxic shame.' },
                { l: '"Rida means stopping ambition completely."', ok: false, fb: 'Confuses Rida with apathy.' }
              ]
            },
            {
              scene: 'Client: "I feel a little calmer and want to regain balance."',
              q: 'Best closing micro-step question?',
              opts: [
                { l: '"Rebuild your entire career path in 7 days."', ok: false, fb: 'Overwhelming during active recovery.' },
                { l: '"What tiny act of self-mercy and calm striving fits this week?"', ok: true, fb: 'Balanced, kind, and sustainable.' },
                { l: '"Avoid thinking about work until next year."', ok: false, fb: 'Directive advice removing ownership.' }
              ]
            }
          ],
          client: [
            {
              scene: 'Coach says: "Human grief doesn\'t diminish your Rida."',
              q: 'What shifts inside?',
              opts: [
                { l: '"Self-blame softens and I can name my pain honestly."', ok: true, fb: 'Safety opens space for genuine contentment.' },
                { l: '"I must force strength and hide my tears."', ok: false, fb: 'Suppressing grief delays healing.' },
                { l: '"Sadness still means weak faith."', ok: false, fb: 'Harsh belief needing compassionate reframing.' }
              ]
            },
            {
              scene: 'Separating past loss from present agency:',
              q: 'Which statement feels truest?',
              opts: [
                { l: '"The layoff happened, yet I still choose how to step forward calmly."', ok: true, fb: 'Mature balance of Rida and effort.' },
                { l: '"Nothing matters anymore."', ok: false, fb: 'Apathy, not Rida.' },
                { l: '"I\'ll keep blaming myself until the past reverses."', ok: false, fb: 'Exhausting inner resistance.' }
              ]
            },
            {
              scene: 'Closing micro-step:',
              q: 'Which plan feels realistic?',
              opts: [
                { l: '"Take 2 days to breathe, then update my CV in one calm hour."', ok: true, fb: 'Gentle containment paired with clear action.' },
                { l: '"Apply to 50 jobs tonight out of panic."', ok: false, fb: 'Panic-driven burnout.' },
                { l: '"Isolate completely from everyone."', ok: false, fb: 'Deepens distress.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'Coach tells the crying client: "Be grateful, others lost their health."',
              q: 'Best Silent Observer note?',
              opts: [
                { l: '"Toxic positivity / comparison trap — invalidates grief instead of holding space."', ok: true, fb: 'Spots a key ethical caution cleanly.' },
                { l: '"Good way to cheer the client up fast."', ok: false, fb: 'Comparison buries pain instead of healing it.' },
                { l: '"Great that emotions were skipped."', ok: false, fb: 'Containment comes before perspective shifts.' }
              ]
            },
            {
              scene: 'Coach held 6 seconds of calm silence as the client breathed.',
              q: 'Scorecard observation?',
              opts: [
                { l: '"Strong presence — silence let the client separate grief from resentment organically."', ok: true, fb: 'Captures mastery of Coaching Presence.' },
                { l: '"Wasted session time."', ok: false, fb: 'Grounded silence accelerates insight.' },
                { l: '"Should have interrupted to ask about salary."', ok: false, fb: 'Would break an authentic breakthrough.' }
              ]
            },
            {
              scene: 'Debrief window opens:',
              q: 'Best opening line?',
              opts: [
                { l: 'Praise separating grief from resentment, then suggest a gentle meaning question.', ok: true, fb: 'Constructive and actionable.' },
                { l: 'Offer career advice directly to the client.', ok: false, fb: 'Observers give feedback to the coach.' },
                { l: 'Comment only on the client\'s mood.', ok: false, fb: 'Focus feedback on coaching skills.' }
              ]
            }
          ]
        }
      }
    },

    // 3: Yaqin (اليقين)
    {
      ar: {
        title: 'حالة اليقين: الشلل عند مفترق طرق كبير',
        context: 'شاب أمام خيارين مصيريين (الانتقال لمدينة جديدة لوظيفة أفضل أم البقاء قرب أسرته) ومشلول من سيناريوهات «ماذا لو فشلت؟».',
        turns: {
          coach: [
            {
              scene: 'العميل: «أفكر في كل السيناريوهات السيئة طوال اليوم حتى تجمدتُ تماماً ولا أختار شيئاً.»',
              q: 'ما أفضل سؤال كوتشنج لفتح باب اليقين؟',
              opts: [
                { l: '«سافر فوراً، فالشباب يحتاجون للمخاطرة.»', ok: false, fb: 'توجيه مباشر يتعارض مع حيادية الكوتش.' },
                { l: '«ما القصة التي يرددها خوفك عن المستقبل، وما الدليل من حياتك السابقة أن الله يرعاك؟»', ok: true, fb: 'ممتاز! يستدعي اليقين بدلائل واقعية من حياة العميل نفسه.' },
                { l: '«لا تفكر في المستقبل؛ عش يومك فقط.»', ok: false, fb: 'نصيحة عامة لا تفكّك سيناريوهات الخوف.' }
              ]
            },
            {
              scene: 'العميل: «أتذكر أنني خفتُ هكذا قبل سنتين، ثم تيسّر الأمر بأفضل مما توقعت.»',
              q: 'كيف تثبّت هذا الإدراك؟',
              opts: [
                { l: '«كيف تتغيّر رؤيتك للخيارين الآن حين تنظر لهما بعين ذلك اللطف الإلهي السابق؟»', ok: true, fb: 'عميق جداً! يبني اليقين من ذاكرة اللطف الشخصي.' },
                { l: '«ممتاز، إذن لا داعي لأي دراسة عملية للخيارين.»', ok: false, fb: 'يتجاهل الأخذ بالأسباب والتخطيط الحكيم.' },
                { l: '«الماضي لا يضمن المستقبل، كن حذراً.»', ok: false, fb: 'يزرع شكاً وتردداً يهدم اللحظة.' }
              ]
            },
            {
              scene: 'العميل: «أريد حسم القرار بخطوة هادئة لا بخوف.»',
              q: 'أفضل سؤال للخطوة العملية؟',
              opts: [
                { l: '«ما المعلومة الواحدة التي لو تحققت منها + استخارة هادئة هذا الأسبوع تساعدك على الحسم؟»', ok: true, fb: 'متكامل: يجمع الأسباب العملية مع اليقين والاستخارة.' },
                { l: '«اختر الخيار الأول الآن وأغلق الملف.»', ok: false, fb: 'يجرّد العميل من حق الاختيار.' },
                { l: '«اطلب من والديك أن يقررا عنك.»', ok: false, fb: 'يلغي استقلالية العميل ومسؤوليته.' }
              ]
            }
          ],
          client: [
            {
              scene: 'تأمل: أين رأيت لطف الله بك في مفترق سابق؟',
              q: 'ما الإدراك الأصدق؟',
              opts: [
                { l: 'في مواقف ظننتها مغلقة ثم فتح الله بعدها أبواباً لم أحسب لها حساباً.', ok: true, fb: 'هذا تحديداً ما يوقظ اليقين الحي في القلب.' },
                { l: 'كل ما نجح معي كان صدفة محضة.', ok: false, fb: 'يفصل القلب عن رؤية التدبير الإلهي.' },
                { l: 'لن أرتاح إلا إذا ضمنت النتيجة 100%.', ok: false, fb: 'انتظار الضمان المطلق يبقيك مشلولاً.' }
              ]
            },
            {
              scene: 'ما الفرق بين قرار تتخذه بدافع الخوف وقرار بدافع اليقين؟',
              q: 'اختر الأقرب لتجربتك:',
              opts: [
                { l: 'قرار الخوف يهرّبني من الألم؛ وقرار اليقين يوجّهني لما ينفعني مع استخارة وسكينة.', ok: true, fb: 'فرق جوهري يصنع قرارات ناضجة ومطمئنة.' },
                { l: 'قرار اليقين يعني ألا أفكر بأي تفاصيل مالية أو أسرية.', ok: false, fb: 'الوعي الكامل يجمع الاستخارة ودراسة الأسباب.' },
                { l: 'لا يوجد فرق، كل القرارات مجازفة عمياء.', ok: false, fb: 'تعميم يغلق الأفق أمام الوضوح.' }
              ]
            },
            {
              scene: 'الختام: خطوة هذا الأسبوع.',
              q: 'أي خيار عملي متزن؟',
              opts: [
                { l: 'جمع 3 معطيات حقيقية عن الوظيفة الجديدة + صلاة الاستخارة قبل نهاية الأسبوع.', ok: true, fb: 'محددة، متزنة، وتجمع السعي واليقين.' },
                { l: 'تجاهل العرض تماماً وعدم التفكير فيه.', ok: false, fb: 'تهرّب من القرار لا حسم له.' },
                { l: 'قبول العرض فوراً الليلة دون سؤال الأسرة.', ok: false, fb: 'تسرّع مبني على القلق.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'قال الكوتش: «استخر الله وسافر، لأن الخيارات الكبيرة تأتي مرة واحدة».',
              q: 'ملاحظة المراقب الصامت؟',
              opts: [
                { l: 'الكوتش وجّه العميل نحو خيار محدد؛ عليه حفظ الحيادية التامة.', ok: true, fb: 'أهم قاعدة أخلاقية في جلسات القرارات المصيرية.' },
                { l: 'جيد لأن الكوتش شجّعه على الاستخارة.', ok: false, fb: 'ذكر الاستخارة ممتاز، لكن فرض «وسافر» تجاوز لحيادية الكوتش.' },
                { l: 'التدخل المباشر وتقديم رأيي الشخصي للعميل.', ok: false, fb: 'المراقب صامت ولا يفرض رأيه.' }
              ]
            },
            {
              scene: 'سمعت العميل يستعيد قصة سابقة أظهرت لطف الله به فهدأت نبرته.',
              q: 'ماذا ترصد هنا؟',
              opts: [
                { l: 'تحوّل واضح في الطاقة والنبرة؛ اليقين يرتبط بالأدلة الحية من تجربة العميل.', ok: true, fb: 'رصد احترافي ممتاز لانتقال الشعور من الخوف للثقة.' },
                { l: 'العميل خرج عن موضوع الوظيفة.', ok: false, fb: 'هذه الذكرى هي بالضبط مفتاح فك شلل القرار.' },
                { l: 'مجرد حكاية لا قيمة لها.', ok: false, fb: 'القصص الشخصية أقوى أدوات إعادة التوازن.' }
              ]
            },
            {
              scene: 'وقت التغذية الراجعة.',
              q: 'ما أقوى نقطة تبرزها؟',
              opts: [
                { l: 'كيف ربط الكوتش بين أدلة الماضي وحاضر القرار مع ترك الحسم للعميل.', ok: true, fb: 'تغذية راجعة تثبّت الكفاءة الجوهرية.' },
                { l: 'اقترح قائمة مميزات وعيوب جاهزة من عندك.', ok: false, fb: 'تقديم الحلول من خارج الجلسة.' },
                { l: 'مقارنة أداء الكوتش بزميل آخر.', ok: false, fb: 'المقارنة تُضعف الأمان النفسي.' }
              ]
            }
          ]
        }
      },
      en: {
        title: 'Yaqin Case: Frozen at a Major Crossroads',
        context: 'A young professional is torn between relocating for a better role or staying near family, paralyzed by "what-if" dread.',
        turns: {
          coach: [
            {
              scene: 'Client: "I replay every worst-case scenario all day until I freeze completely."',
              q: 'Best question to awaken Yaqin?',
              opts: [
                { l: '"Move right away — young people must take risks."', ok: false, fb: 'Direct steering breaks coaching neutrality.' },
                { l: '"What story is fear repeating, and what past proof reminds you Allah cares for you?"', ok: true, fb: 'Anchors certainty in the client\'s own lived evidence.' },
                { l: '"Stop thinking about the future."', ok: false, fb: 'Generic command that doesn\'t unpack fear.' }
              ]
            },
            {
              scene: 'Client: "Two years ago I panicked just like this, and things opened up far better than I imagined."',
              q: 'How do you anchor that realization?',
              opts: [
                { l: '"How do both choices look now when viewed through that earlier gentleness?"', ok: true, fb: 'Deeply anchoring — builds Yaqin from real memory.' },
                { l: '"Great, skip researching either option now."', ok: false, fb: 'Neglects practical wisdom.' },
                { l: '"The past guarantees nothing, be careful."', ok: false, fb: 'Re-injects fear and kills the insight.' }
              ]
            },
            {
              scene: 'Client: "I want to decide from calm clarity, not dread."',
              q: 'Strongest closing step question?',
              opts: [
                { l: '"What single fact check plus calm Istikharah this week helps you decide?"', ok: true, fb: 'Unites practical means with Yaqin and Istikharah.' },
                { l: '"Pick option one now and close the topic."', ok: false, fb: 'Takes ownership away.' },
                { l: '"Let your parents decide for you."', ok: false, fb: 'Undermines client autonomy.' }
              ]
            }
          ],
          client: [
            {
              scene: 'Reflect: where did you witness Allah\'s gentleness at a past crossroads?',
              q: 'Truest insight?',
              opts: [
                { l: '"Doors I thought were shut opened into paths I never anticipated."', ok: true, fb: 'Living fuel for Yaqin.' },
                { l: '"Everything good was pure coincidence."', ok: false, fb: 'Disconnects heart from divine care.' },
                { l: '"I can\'t move until I get a 100% guarantee."', ok: false, fb: 'Demanding certainty keeps you frozen.' }
              ]
            },
            {
              scene: 'Fear-driven vs. Yaqin-driven decisions:',
              q: 'Which rings truest?',
              opts: [
                { l: '"Fear flees pain; Yaqin walks calmly toward value with Istikharah."', ok: true, fb: 'Clear emotional distinction.' },
                { l: '"Yaqin ignores practical details."', ok: false, fb: 'Wisdom unites reflection and facts.' },
                { l: '"No difference — every choice is a blind gamble."', ok: false, fb: 'Keeps vision constricted.' }
              ]
            },
            {
              scene: 'Closing step:',
              q: 'Most balanced plan?',
              opts: [
                { l: '"Gather 3 concrete facts on the role + pray Istikharah before week\'s end."', ok: true, fb: 'Clear, calm, and actionable.' },
                { l: '"Decline it blindly to avoid stress."', ok: false, fb: 'Avoidance, not clarity.' },
                { l: '"Accept tonight without checking family."', ok: false, fb: 'Anxious haste.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'Coach says: "Pray Istikharah and take the move — big chances rarely return."',
              q: 'Silent Observer note?',
              opts: [
                { l: '"Coach steered toward a specific decision; preserve full neutrality."', ok: true, fb: 'Core ICF ethical guardrail.' },
                { l: '"Good because Istikharah was mentioned."', ok: false, fb: 'Saying "take the move" crosses neutrality.' },
                { l: '"Jump in with my own opinion."', ok: false, fb: 'Observers remain silent.' }
              ]
            },
            {
              scene: 'Client\'s tone softened while recalling past divine care.',
              q: 'What do you record?',
              opts: [
                { l: '"Energy shift noticed — Yaqin reawakened through the client\'s own lived proof."', ok: true, fb: 'Sharp observation of emotional shift.' },
                { l: '"Client drifted off topic."', ok: false, fb: 'That memory unlocked clarity.' },
                { l: '"Irrelevant anecdote."', ok: false, fb: 'Personal proofs strongly re-center faith.' }
              ]
            },
            {
              scene: 'Debrief opens:',
              q: 'Strongest highlight?',
              opts: [
                { l: 'How coach connected past proof to present choice while leaving the decision to the client.', ok: true, fb: 'Targeted, encouraging feedback.' },
                { l: 'Hand over your own pros/cons list.', ok: false, fb: 'Outside steering.' },
                { l: 'Compare this coach to another trainee.', ok: false, fb: 'Hurts psychological safety.' }
              ]
            }
          ]
        }
      }
    },

    // 4: Taslim (التسليم)
    {
      ar: {
        title: 'حالة التسليم: إرهاق التحكّم في مسار الأبناء',
        context: 'أم مستنزفة تحاول توجيه كل خطوة في حياة أبنائها البالغين خوفاً عليهم، ولا ترتاح إلا إذا أطاعوا كل تفاصيل خطتها.',
        turns: {
          coach: [
            {
              scene: 'العميلة: «لو لم أراقب كل قرار يتخذه ابني أشعر بالهلع… أخاف أن يضيع مستقبله.»',
              q: 'ما أدق سؤال كوتشنج لفتح معنى التسليم؟',
              opts: [
                { l: '«اتركيه يخطئ تماماً ولا تنصحيه أبداً بعد اليوم.»', ok: false, fb: 'تطرّف يخلط بين التسليم واللامبالاة.' },
                { l: '«بعد أن قدّمتِ دورك بحب ونصح، ما الذي يحتاج قلبك أن يسلّمه لحكمة الله اليوم؟»', ok: true, fb: 'بديع! يفصل بين مسؤولية الأمومة وبين تفويض حكمة الله.' },
                { l: '«ضعي له جدولاً أسبوعياً أدق ليُطمئنك.»', ok: false, fb: 'يزيد التوتر والاحتكاك الأسري.' }
              ]
            },
            {
              scene: 'العميلة: «أخشى لو خفّفتُ المتابعة أن يُقال إنني أم مقصّرة.»',
              q: 'كيف تستكشف الجذر خلف هذا الخوف؟',
              opts: [
                { l: '«ما الفرق في نظرك بين الأم الحاضرة بحب وبين الأم المسؤولة وحدها عن كل النتائج؟»', ok: true, fb: 'سؤال تحويلي يفصل الحب عن هوس التحكم.' },
                { l: '«لا تهتمي بكلام الناس أبداً.»', ok: false, fb: 'نصيحة عابرة لا تفكّك الجذر الداخلي.' },
                { l: '«نعم، المتابعة اللصيقة واجبك الدائم.»', ok: false, fb: 'يثبّت عبء السيطرة المرهق.' }
              ]
            },
            {
              scene: 'العميلة: «لو سلّمتُ قليلاً، أشعر أن علاقتي بابني ستتنفس من جديد.»',
              q: 'أفضل سؤال ختامي للخطوة الصغيرة؟',
              opts: [
                { l: '«ما التفصيل الواحد الذي يمكنك التوقف عن التدخل فيه هذا الأسبوع وتستودعيه الله؟»', ok: true, fb: 'خطوة محددة صغيرة وآمنة تمارس التسليم عملياً.' },
                { l: '«توقفي عن التدخل في كل حياته من اليوم.»', ok: false, fb: 'قفزة كبيرة قد تثير قلقاً عكسياً.' },
                { l: '«سأعطيك عبارات جاهزة تقولينها له يومياً.»', ok: false, fb: 'دور توجيهي لا يمكّن العميلة.' }
              ]
            }
          ],
          client: [
            {
              scene: 'تأمل: أين ينتهي دورك المحب، وأين يبدأ تدبير الله لابنك؟',
              q: 'أي جملة أصدق معك؟',
              opts: [
                { l: 'دوري النصح والدعاء والحضور؛ أما هدايته ونتائج اختياراته فهي بيد الله الحكيم.', ok: true, fb: 'جوهر التسليم الناضج دون إهمال.' },
                { l: 'إن لم أضبط كل خطوة فأنا أم سيئة.', ok: false, fb: 'معتقد قاسٍ يستنزف الأم ويخنق الابن.' },
                { l: 'سأنسحب تماماً ولا أهتم بما يحدث له.', ok: false, fb: 'هذا انسحاب/لامبالاة وليس تسليماً.' }
              ]
            },
            {
              scene: 'ماذا لاحظتِ حين استبدلتِ المراقبة بدعاء الاستيداع؟',
              q: 'اختر الاستجابة الأقرب:',
              opts: [
                { l: 'يهدأ قلبي وأستطيع الاستماع لابني بفضول بدلاً من التوتر.', ok: true, fb: 'جميل! التسليم يحرر العلاقة من المقاومة إلى المودة.' },
                { l: 'المشكلة ليست فيني؛ هو يجب أن يطيعني أولاً.', ok: false, fb: 'انتظار تغيير الطرف الآخر يبقيك أسيرة القلق.' },
                { l: 'الدعاء لا يغني عن فرض السيطرة.', ok: false, fb: 'يخلط بين النصيحة الحكيمة وبين فرض التحكم.' }
              ]
            },
            {
              scene: 'الختام: خطوة تسليم صغيرة.',
              q: 'ما الأكثر واقعية؟',
              opts: [
                { l: 'ترك قرار واحد بسيط له هذا الأسبوع مع جملة «استودعتُك الله» في قلبي.', ok: true, fb: 'خطوة حقيقية صغيرة وبأثر فوري.' },
                { l: 'التوقف عن السؤال عنه شهراً كاملاً.', ok: false, fb: 'جفاء لا تسليم.' },
                { l: 'مضاعفة التذكير ثلاث مرات يومياً.', ok: false, fb: 'تغذية لدائرة التحكم.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'لاحظت أن الكوتش انزلق لإعطاء نصائح تربية من تجربته الشخصية.',
              q: 'أفضل ملاحظة للمراقب الصامت؟',
              opts: [
                { l: 'انتقال غير مُستأذن من الكوتشنج إلى المينتورينج/النصح؛ الأفضل العودة لأسئلة التسليم.', ok: true, fb: 'التقاط دقيق للحدود بين الأدوار المهنية.' },
                { l: 'رائع لأن النصائح الأبوية مفيدة دائماً.', ok: false, fb: 'دور الكوتش استكشاف وعي الأم لا تقديم وصفات تربية.' },
                { l: 'أضيف نصيحتي الشخصية في نفس اللحظة.', ok: false, fb: 'كسر قاعدة صمت المراقب.' }
              ]
            },
            {
              scene: 'عندما فرّق الكوتش بين «التسليم» و«الإهمال»، هدأت ملامح العميلة.',
              q: 'كيف توثق ذلك؟',
              opts: [
                { l: 'لحظة تحوّل قوية: فكّ الالتباس سمح للعميلة باحتضان التسليم بأمان.', ok: true, fb: 'رصد ممتاز لنتيجة الوعي.' },
                { l: 'نقطة نظرية لا تهم الجلسة.', ok: false, fb: 'هذا التفريق هو ما فتح باب التغيير.' },
                { l: 'تجاهلها والانتقال للخطة.', ok: false, fb: 'يفقد التغذية الراجعة قيمتها.' }
              ]
            },
            {
              scene: 'بدء وقت التقييم:',
              q: 'ما أفضل صياغة؟',
              opts: [
                { l: 'تسمية السؤال الذي فرّق بين الحب والسيطرة ثم سؤال بديل للتعمّق.', ok: true, fb: 'داعم ومحدد.' },
                { l: 'التركيز فقط على ما فشل فيه الكوتش.', ok: false, fb: 'تغذية غير متوازنة.' },
                { l: 'مدح عام بدون شواهد.', ok: false, fb: 'لا يصنع تعلّماً عملياً.' }
              ]
            }
          ]
        }
      },
      en: {
        title: 'Taslim Case: Letting Go of Controlling Adult Children',
        context: 'An exhausted parent tries to direct every decision in their adult child\'s life, unable to rest unless every detail matches their plan.',
        turns: {
          coach: [
            {
              scene: 'Client: "If I don\'t track every decision my son makes, I panic that he\'ll ruin his future."',
              q: 'Best question to open Taslim?',
              opts: [
                { l: '"Stop advising him completely starting today."', ok: false, fb: 'Confuses Taslim with indifference.' },
                { l: '"After offering love and counsel, what is your heart ready to entrust to Allah\'s wisdom?"', ok: true, fb: 'Cleanly separates caring responsibility from outcome control.' },
                { l: '"Build a tighter weekly checklist for him."', ok: false, fb: 'Deepens friction and anxiety.' }
              ]
            },
            {
              scene: 'Client: "If I step back, I fear people will call me negligent."',
              q: 'How do you uncover the root?',
              opts: [
                { l: '"What\'s the difference between being a loving present parent vs. carrying every outcome alone?"', ok: true, fb: 'Separates love from hyper-control.' },
                { l: '"Ignore what people think."', ok: false, fb: 'Quick dismissal without exploration.' },
                { l: '"Yes, constant monitoring is your duty."', ok: false, fb: 'Reinforces exhausting control.' }
              ]
            },
            {
              scene: 'Client: "If I let go slightly, our relationship might finally breathe."',
              q: 'Best closing micro-step?',
              opts: [
                { l: '"Which single detail can you pause managing this week and entrust to Allah?"', ok: true, fb: 'Safe, concrete practice of Taslim.' },
                { l: '"Step out of every part of his life today."', ok: false, fb: 'Too abrupt — rebounds into anxiety.' },
                { l: '"Use these exact scripts I\'ll give you daily."', ok: false, fb: 'Directive advice.' }
              ]
            }
          ],
          client: [
            {
              scene: 'Where does your loving role end and Allah\'s orchestration begin?',
              q: 'Truest reflection?',
              opts: [
                { l: '"My role is loving counsel and Dua; his guidance and outcome rest with Allah."', ok: true, fb: 'Mature Taslim without neglect.' },
                { l: '"If I don\'t control every step, I\'m failing."', ok: false, fb: 'Draining belief hurting both.' },
                { l: '"I\'ll pull away completely and stop caring."', ok: false, fb: 'Apathy, not Taslim.' }
              ]
            },
            {
              scene: 'Replacing monitoring with quiet Dua of entrustment:',
              q: 'What shifts?',
              opts: [
                { l: '"My heart softens and I can listen with curiosity instead of panic."', ok: true, fb: 'Taslim moves relationships from resistance to warmth.' },
                { l: '"He must obey first before I relax."', ok: false, fb: 'Ties peace to controlling others.' },
                { l: '"Dua doesn\'t replace tight monitoring."', ok: false, fb: 'Blurs wise counsel with control.' }
              ]
            },
            {
              scene: 'Closing micro-step:',
              q: 'Most realistic?',
              opts: [
                { l: '"Leave one minor decision to him this week with a quiet prayer entrusting him to Allah."', ok: true, fb: 'Small, grounded, and sustainable.' },
                { l: '"Stop checking in for a month."', ok: false, fb: 'Cold distance, not Taslim.' },
                { l: '"Remind him three times daily instead."', ok: false, fb: 'Escalates control.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'Coach slipped into sharing personal parenting advice without asking permission.',
              q: 'Best Silent Observer note?',
              opts: [
                { l: '"Uncontracted shift from coaching into advising/mentoring; return to Taslim inquiry."', ok: true, fb: 'Sharp boundary catch.' },
                { l: '"Helpful because parenting tips are always good."', ok: false, fb: 'Coaching explores awareness rather than prescribing.' },
                { l: '"Add my own parenting tip mid-session."', ok: false, fb: 'Breaks observer silence.' }
              ]
            },
            {
              scene: 'Clarifying Taslim vs. neglect visibly calmed the client.',
              q: 'Scorecard note?',
              opts: [
                { l: '"Key turning point: resolving the confusion made Taslim feel safe."', ok: true, fb: 'Strong insight capture.' },
                { l: '"Abstract theory irrelevant to coaching."', ok: false, fb: 'That distinction unlocked the shift.' },
                { l: '"Skip it and move to tasks."', ok: false, fb: 'Misses core feedback.' }
              ]
            },
            {
              scene: 'Debrief window:',
              q: 'Best phrasing?',
              opts: [
                { l: 'Name the question separating love from control, then offer one deepening follow-up.', ok: true, fb: 'Encouraging and concrete.' },
                { l: 'List only what went wrong.', ok: false, fb: 'Creates defensiveness.' },
                { l: 'Generic praise only.', ok: false, fb: 'Doesn\'t grow skill.' }
              ]
            }
          ]
        }
      }
    },

    // 5: Love of Allah (محبة الله)
    {
      ar: {
        title: 'حالة محبة الله: من العبادة بالذنب إلى القرب والرحمة',
        context: 'عميلة تؤدي صلواتها كقائمة مهام ثقيلة وتجلد نفسها عند أي فتور؛ تشعر أن علاقتها بالله قائمة على الخوف والعتاب لا الحب.',
        turns: {
          coach: [
            {
              scene: 'العميلة: «أصلّي حتى لا يُعاقبني الله… لكنني أشعر بفتور وذنب دائم حين يتشتت ذهني.»',
              q: 'ما أفضل سؤال كوتشنج يفتح باب محبة الله؟',
              opts: [
                { l: '«لا يجوز أن تشعري بفتور؛ زيدي ساعات الذكر فوراً.»', ok: false, fb: 'يضاعف جلد الذات ويعامل الروح كآلة.' },
                { l: '«لو اقتربتِ من الله اليوم بدافع الشوق والحب لا الخوف، ما أول ما سيتغيّر في صلاتك؟»', ok: true, fb: 'ممتاز! يبدّل العدسة من العقاب والذنب إلى الحب والرحمة.' },
                { l: '«لا بأس، المهم إتمام الفرض شكلياً.»', ok: false, fb: 'يفصل التدين عن الحياة الروحية الحية.' }
              ]
            },
            {
              scene: 'العميلة: «أظن أنني أتوقع من الله أن يكون غاضباً مني دائماً.»',
              q: 'كيف ترافق هذا المعتقد برفق؟',
              opts: [
                { l: '«من أين نشأت هذه الصورة؟ وما اللحظة التي شعرتِ فيها برحمة الله لك رغم تقصيرك؟»', ok: true, fb: 'عميق جداً! يستبدل المعتقد القاسي بشاهد حيّ للرحمة.' },
                { l: '«خطأ، هذا سوء ظن بالله ولا يجوز.»', ok: false, fb: 'حكم يضيف طبقة ذنب فوق الذنب!' },
                { l: '«ركزي فقط في حياتك المهنية هذه الفترة.»', ok: false, fb: 'يتجاهل صلب أجندة العميلة الروحية.' }
              ]
            },
            {
              scene: 'العميلة: «أشتاق أن أتحاور مع الله بلطف كمن يحبّ.»',
              q: 'أفضل سؤال ختامي للخطوة الصغيرة؟',
              opts: [
                { l: '«ما الدقائق الخمس اليومية البسيطة التي تعيشينها شكرًا ومناجاة حب بلا طلبات؟»', ok: true, fb: 'مؤثرة وصغيرة ومباشرة لتغذية محبة الله.' },
                { l: '«اقرئي 5 أجزاء يومياً من الغد.»', ok: false, fb: 'عبء ضخم يعيدها إلى منطق القائمة والذنب.' },
                { l: '«انتظري حتى يرجع الشغف وحده.»', ok: false, fb: 'المحبة تُغذّى بخطوات صغيرة دافئة.' }
              ]
            }
          ],
          client: [
            {
              scene: 'تأمل: هل علاقتي بالله الآن قائمة على «النجاة من العقاب» أم «القرب والحب»؟',
              q: 'ما الاعتراف الأصدق؟',
              opts: [
                { l: 'أرى أنني أحاسِب نفسي بقسوة وأنسى أن رحمة الله أوسع من تقصيري.', ok: true, fb: 'بداية التحرر من الذنب السام إلى القرب الدافئ.' },
                { l: 'المهم كثرة الأعداد فقط دون أي شعور.', ok: false, fb: 'يُبقي القلب بعيداً عن معنى القرب.' },
                { l: 'يجب أن أحقق الكمال أولاً حتى يستحق حبي.', ok: false, fb: 'رحمة الله وحبه يفتحان الباب للتوبة والعودة لا العكس.' }
              ]
            },
            {
              scene: 'تذكّر نعمة أو رحمة خفية وصلتك رغم ضعفك.',
              q: 'ماذا تحرّك في قلبك؟',
              opts: [
                { l: 'شعور دافئ بالامتنان يرغّبني في القرب بدل الهروب.', ok: true, fb: 'هذا هو وقود المحبة الحيّة.' },
                { l: 'لا أستحق أي نعمة بسبب أخطائي.', ok: false, fb: 'جلد ذات يعوق رؤية الرحمة.' },
                { l: 'سأشدّد على نفسي أكثر لأعوض التقصير.', ok: false, fb: 'يعيد نفس دائرة الاستنزاف والفتور.' }
              ]
            },
            {
              scene: 'الختام: عادة حب صغيرة.',
              q: 'أي خطوة تختارين؟',
              opts: [
                { l: '5 دقائق شكر ومناجاة صادقة قبل النوم دون أي لوم للنفس.', ok: true, fb: 'خطوة حنونة ومستدامة تعيد الدفء للقلب.' },
                { l: 'التزام بقائمة من 12 عبادة إضافية يومياً.', ok: false, fb: 'تزيد الضغط وتقتل الشوق.' },
                { l: 'تأجيل الموضوع حتى أشعر بخشوع كامل.', ok: false, fb: 'الخطوة الصغيرة هي ما يجلب الخشوع تدريجياً.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'لاحظت أن الكوتش لم يُصدر أي حكم على «الفتور» وتحدّث بنبرة رحيمة هادئة.',
              q: 'أفضل ملاحظة للمراقب؟',
              opts: [
                { l: 'قوة حضور ورحمة عالية؛ النبرة نفسها عكست معنى محبة الله بأمان.', ok: true, fb: 'تجسيد رائع لحالة الإحسان في الجلسة.' },
                { l: 'كان ينبغي تذكير العميلة بالخوف من العقاب.', ok: false, fb: 'يضاعف الذنب السام ويغلق الجلسة.' },
                { l: 'النبرة ليست مهمة ما دامت الأسئلة مكتوبة.', ok: false, fb: 'الحضور والنبرة هما وعاء الأمان في الكوتشنج.' }
              ]
            },
            {
              scene: 'عندما ذكرت العميلة: «الله غاضب مني»، صمت الكوتش 4 ثوانٍ ثم سأل عن مصدر الصورة.',
              q: 'ماذا توثّق؟',
              opts: [
                { l: 'تدخل مهني ناضج فكّك المعتقد الجذري بدل مجادلة العميلة عقلياً.', ok: true, fb: 'كفاءة عالية في التعامل مع المعتقدات الدينية العاطفية.' },
                { l: 'خطأ لأنه لم يصحح لها فوراً.', ok: false, fb: 'الاستكشاف الهادئ يمكّنها من تغيير المعتقد من الداخل.' },
                { l: 'لم يكن للصمت داعٍ.', ok: false, fb: 'الصمت منحها مساحة لصدق الاعتراف.' }
              ]
            },
            {
              scene: 'وقت التغذية الراجعة.',
              q: 'ما التركيز الأدق؟',
              opts: [
                { l: 'الإشادة بالأمان العاطفي + اقتراح سؤال يربط الخطوة بالامتنان والرحمة.', ok: true, fb: 'داعم ومباشر.' },
                { l: 'نقد قسوة العميلة على نفسها أمامها.', ok: false, fb: 'يُحكم على العميلة بدل تمكين الكوتش.' },
                { l: 'ملاحظات عامة بلا أمثلة.', ok: false, fb: 'أقل فائدة للتطوير.' }
              ]
            }
          ]
        }
      },
      en: {
        title: 'Love of Allah Case: From Guilt Checklist to Warmth',
        context: 'A client treats prayer like a heavy checklist and punishes herself for any distraction, experiencing God mainly through fear rather than love.',
        turns: {
          coach: [
            {
              scene: 'Client: "I pray so I won\'t be punished… yet I feel constant guilt when my mind drifts."',
              q: 'Best question to open Love of Allah?',
              opts: [
                { l: '"Add extra hours of Dhikr immediately to fix it."', ok: false, fb: 'Multiplies guilt and treats the soul like a machine.' },
                { l: '"If you approached Allah from love and warmth rather than fear, what would shift first in your prayer?"', ok: true, fb: 'Gently flips the lens from punishment to love and mercy.' },
                { l: '"Just check off the boxes outwardly, feelings don\'t matter."', ok: false, fb: 'Hollows worship of its living spirit.' }
              ]
            },
            {
              scene: 'Client: "I keep picturing Allah as constantly disappointed in me."',
              q: 'Hold that belief gently:',
              opts: [
                { l: '"Where did that image come from — and when have you felt Allah\'s mercy despite falling short?"', ok: true, fb: 'Replaces harsh dogma with lived experience of mercy.' },
                { l: '"Wrong — that\'s bad opinion of Allah."', ok: false, fb: 'Piles fresh guilt onto existing shame.' },
                { l: '"Let\'s switch to career goals for now."', ok: false, fb: 'Abandons the client\'s explicit agenda.' }
              ]
            },
            {
              scene: 'Client: "I miss speaking to Allah gently out of love."',
              q: 'Strongest tiny closing step?',
              opts: [
                { l: '"What 5 quiet minutes daily can hold pure gratitude and loving conversation with no requests?"', ok: true, fb: 'Tender, tiny, and directly nourishes love.' },
                { l: '"Read 5 Juz of Quran every day starting tomorrow."', ok: false, fb: 'Heavy target recreating guilt.' },
                { l: '"Wait until passion returns by itself."', ok: false, fb: 'Love grows through small warm steps.' }
              ]
            }
          ],
          client: [
            {
              scene: 'Am I relating to Allah mainly out of avoiding punishment or seeking warmth?',
              q: 'Most honest awareness?',
              opts: [
                { l: '"I police myself harshly and forget Allah\'s mercy is wider than my flaws."', ok: true, fb: 'Opens release from toxic guilt.' },
                { l: '"Only counts matter, not heart."', ok: false, fb: 'Keeps connection distant.' },
                { l: '"I must be flawless before feeling loved."', ok: false, fb: 'Mercy invites return, not perfection first.' }
              ]
            },
            {
              scene: 'Recall one quiet mercy received despite imperfection:',
              q: 'What moves inside?',
              opts: [
                { l: '"Warm gratitude that draws me closer instead of running away."', ok: true, fb: 'Living spark of love.' },
                { l: '"I don\'t deserve kindness because of mistakes."', ok: false, fb: 'Shame blocking mercy.' },
                { l: '"I\'ll push myself even harder to make up."', ok: false, fb: 'Repeats burnout.' }
              ]
            },
            {
              scene: 'Closing micro-habit:',
              q: 'Best choice?',
              opts: [
                { l: '"5 minutes of gratitude & warm Dua before sleep — zero self-blame."', ok: true, fb: 'Gentle and sustainable.' },
                { l: '"Add 12 new daily obligations."', ok: false, fb: 'Kills warmth under pressure.' },
                { l: '"Wait until perfect focus appears."', ok: false, fb: 'Focus follows small loving steps.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'Coach showed zero judgment toward distraction and held a deeply merciful tone.',
              q: 'Best Observer note?',
              opts: [
                { l: '"Strong compassionate presence — tone itself embodied Love of Allah safely."', ok: true, fb: 'Ihsan in action.' },
                { l: '"Should have warned about punishment."', ok: false, fb: 'Deepens toxic guilt.' },
                { l: '"Tone doesn\'t matter if words look right."', ok: false, fb: 'Tone creates safety.' }
              ]
            },
            {
              scene: 'When client said "Allah is angry with me," coach paused 4s then asked its source.',
              q: 'Record?',
              opts: [
                { l: '"Skillful belief exploration instead of debating intellectually."', ok: true, fb: 'Deep competency.' },
                { l: '"Should have corrected her instantly."', ok: false, fb: 'Inquiry transforms beliefs deeper.' },
                { l: '"Pause wasn\'t necessary."', ok: false, fb: 'Pause enabled honesty.' }
              ]
            },
            {
              scene: 'Debrief:',
              q: 'Best focus?',
              opts: [
                { l: 'Praise emotional safety + suggest a gratitude anchor question.', ok: true, fb: 'Actionable and kind.' },
                { l: 'Critique the client directly.', ok: false, fb: 'Feedback targets coaching skill.' },
                { l: 'Generic compliments only.', ok: false, fb: 'Low learning value.' }
              ]
            }
          ]
        }
      }
    },

    // 6: Ubudiyyah (العبودية لله)
    {
      ar: {
        title: 'حالة العبودية لله: استعادة المعنى وسط الاحتراق الوظيفي',
        context: 'مدير تنفيذي ناجح يحقق أهدافه المالية باستمرار، لكنه يشعر بفراغ داخلي وكأن عمله مجرد سباق منفصل عن غايته وعبوديته لله.',
        turns: {
          coach: [
            {
              scene: 'العميل: «حققت الترقية والراتب… لكن أشعر أنني أدور في آلة بلا معنى حقيقي.»',
              q: 'ما أقوى سؤال كوتشنج لفتح أفق العبودية؟',
              opts: [
                { l: '«حدّد هدفاً مالياً أكبر لتستعيد حماسك.»', ok: false, fb: 'يعيد نفس دائرة الفراغ المادي.' },
                { l: '«يجب أن تترك العمل التجاري وتتفرغ فقط للأعمال الخيرية.»', ok: false, fb: 'توجيه يفصل الدنيا عن العبادة الحقيقية.' },
                { l: '«كيف يمكن لعملك اليومي نفسه أن يتحوّل من سباق منهك إلى رسالة وعبادة تقرّبك لله؟»', ok: true, fb: 'ممتاز! يوحد الدنيا والغاية في معنى العبودية الواعية.' }
              ]
            },
            {
              scene: 'العميل: «أشعر أنني كنت أسعى لإثبات قيمتي أمام الآخرين لا لنفعهم.»',
              q: 'كيف تساعده على ترسيخ هذا الوعي؟',
              opts: [
                { l: '«ما الذي يهدأ في صدرك لو نقلت بوصلة عملك من الإثبات إلى الإحسان والخدمة لله؟»', ok: true, fb: 'عميق! يعيد الإنسان لحجمه المطمئن كعبد ساعٍ بالإحسان.' },
                { l: '«الطموح والتنافس مطلوبان دائماً، لا تتأثر.»', ok: false, fb: 'يفوّت لحظة يقظة روحية فارقة.' },
                { l: '«اقضِ إجازة قصيرة وسيرجع شغفك.»', ok: false, fb: 'راحة مؤقتة يعود بعدها نفس الفراغ.' }
              ]
            },
            {
              scene: 'العميل: «أريد تذكير نفسي بهذا المعنى وسط اجتماعاتي اليومية.»',
              q: 'أفضل سؤال ختامي للخطوة العملية؟',
              opts: [
                { l: '«ما الطقس القصير الذي تبدأ به يوم عملك لتجديد نية العبودية والنفع؟»', ok: true, fb: 'خطوة يومية دقيقة تحوّل العمل إلى عبادة حيّة.' },
                { l: '«غيّر شركتك ومهنتك فوراً.»', ok: false, fb: 'قرار جذري غير مطلوب.' },
                { l: '«التزم بـ 6 ساعات تطوع أسبوعياً.»', ok: false, fb: 'تراكم مهام خارج جوهر المشكلة.' }
              ]
            }
          ],
          client: [
            {
              scene: 'تأمل: لمن ولأي غاية أسعى في عملي حقاً؟',
              q: 'الإدراك الأصدق الآن:',
              opts: [
                { l: 'فصلتُ عملي عن رسالتي؛ حين أستحضر نية النفع والإحسان لله يعود للجهد طعمه.', ok: true, fb: 'إدراك محوري يُنهي الفراغ رغم النجاح.' },
                { l: 'المعنى الوحيد هو مضاعفة الإنجاز والأرقام.', ok: false, fb: 'هو بالضبط ما أفرز الفراغ.' },
                { l: 'لا توجد أي عبادة في العمل الوظيفي.', ok: false, fb: 'كل عمل نافع بنيّة صادقة يتحول لعبادة.' }
              ]
            },
            {
              scene: 'حين تتوقف عن إثبات ذاتك للآخرين:',
              q: 'ماذا يتغيّر في طاقتك؟',
              opts: [
                { l: 'تختفي المنافسة المرهقة وأركّز على جودة الأثر بسلام داخلي.', ok: true, fb: 'هذه ثمرة العبودية لله.' },
                { l: 'سأفقد كل طموحي وأتراجع مهنياً.', ok: false, fb: 'الإحسان يرفع الجودة مع تخفيف الاحتراق.' },
                { l: 'لا أستطيع العمل بلا ضغط المقارنة.', ok: false, fb: 'معتقد قائم على الأنا يستحق التفكيك.' }
              ]
            },
            {
              scene: 'الختام: مرساة نية يومية.',
              q: 'ما الخطوة الأكثر ثباتاً؟',
              opts: [
                { l: 'جملة تجديد نية لمدة 30 ثانية قبل فتح أول بريد صباحي: «يا رب اجعل سعيي نافعاً وخالصاً».', ok: true, fb: 'صغيرة لا تفشل ومربوطة بعادة ثابتة.' },
                { l: 'كتابة خطة حياة كاملة من 20 صفحة.', ok: false, fb: 'ثقيلة وقابلة للتأجيل.' },
                { l: 'ترك العمل دون بديل واضح.', ok: false, fb: 'هروب من صياغة المعنى.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'عندما قال العميل «أشعر بفراغ رغم الترقية»، استأذن الكوتش بلطف لاستكشاف المعنى الروحي.',
              q: 'ملاحظة المراقب؟',
              opts: [
                { l: 'ممتاز! استخدم بوابة الاستئذان المهنية قبل الدخول للبعد الروحي.', ok: true, fb: 'التزام نموذجي بأخلاقيات الكوتشنج.' },
                { l: 'الاستئذان غير مهم هنا.', ok: false, fb: 'الاستئذان يحفظ الحدود المهنية دائماً.' },
                { l: 'كان يجب حصر الحوار في مهارات القيادة فقط.', ok: false, fb: 'سيفوّت جذر الفراغ.' }
              ]
            },
            {
              scene: 'ساعد الكوتش العميل على رؤية أن عمله نفسه يمكن أن يصبح عبادة دون تركه.',
              q: 'ماذا توثّق؟',
              opts: [
                { l: 'إتقان دمج المعنى الإيماني في الحياة العملية دون فصل متكلّف.', ok: true, fb: 'جوهر كوتشنج الإحسان في منزلة العبودية.' },
                { l: 'كان الأفضل نصحه بترك الوظيفة.', ok: false, fb: 'توجيه خارجي خاطئ.' },
                { l: 'لم يظهر أي أثر في الجلسة.', ok: false, fb: 'تغيير العدسة نفسه هو أكبر تحوّل.' }
              ]
            },
            {
              scene: 'التقييم الختامي:',
              q: 'أفضل ملاحظة؟',
              opts: [
                { l: 'إبراز الربط بين النية والخطوة اليومية الصغيرة المرتبطة بعادة.', ok: true, fb: 'تغذية راجعة دقيقة ومفيدة.' },
                { l: 'نقد أسلوب العميل في العمل.', ok: false, fb: 'التركيز على مهارة الكوتش فقط.' },
                { l: 'تخطّي التقييم لضيق الوقت.', ok: false, fb: 'دقائق التقييم هي سر تعلّم الغرفة.' }
              ]
            }
          ]
        }
      },
      en: {
        title: 'Ubudiyyah Case: Emptiness & Burnout Despite Success',
        context: 'A high-achieving executive hits every financial target yet feels trapped in a hollow machine, disconnected from higher purpose and devotion.',
        turns: {
          coach: [
            {
              scene: 'Client: "I got the promotion and pay… yet I feel like a cog in a meaningless machine."',
              q: 'Strongest question to open Ubudiyyah?',
              opts: [
                { l: '"Set a bigger revenue target to reignite drive."', ok: false, fb: 'Repeats the exact cycle of emptiness.' },
                { l: '"Quit corporate life and do charity only."', ok: false, fb: 'Separates daily work from devotion.' },
                { l: '"How can this daily work itself shift from an exhausting race into service and worship?"', ok: true, fb: 'Unites worldly effort with Ubudiyyah and meaning.' }
              ]
            },
            {
              scene: 'Client: "I realized I\'ve been proving my worth to people rather than serving them."',
              q: 'Anchor this awareness:',
              opts: [
                { l: '"What softens inside if you move your compass from proving to serving with Ihsan for Allah?"', ok: true, fb: 'Returns calm grounding in Ubudiyyah.' },
                { l: '"Competition is always healthy, don\'t slow down."', ok: false, fb: 'Misses a profound awakening.' },
                { l: '"Take a short vacation and passion will return."', ok: false, fb: 'Temporary break only.' }
              ]
            },
            {
              scene: 'Client: "I want to remember this meaning inside daily meetings."',
              q: 'Best closing action question?',
              opts: [
                { l: '"What tiny morning anchor helps you renew your intention of service and Ubudiyyah?"', ok: true, fb: 'Habit-anchored micro-step uniting heart and work.' },
                { l: '"Switch industries immediately."', ok: false, fb: 'Unneeded drastic steering.' },
                { l: '"Commit to 6 volunteer hours weekly."', ok: false, fb: 'Adds load outside the core issue.' }
              ]
            }
          ],
          client: [
            {
              scene: 'For whom and what deeper purpose am I striving at work?',
              q: 'Truest reflection?',
              opts: [
                { l: '"I separated work from mission; bringing service and Ihsan for Allah restores warmth."', ok: true, fb: 'Dissolves emptiness even inside success.' },
                { l: '"Only hitting bigger numbers brings meaning."', ok: false, fb: 'Root of the hollow feeling.' },
                { l: '"Corporate work can never be worship."', ok: false, fb: 'Beneficial work with sincere intention becomes devotion.' }
              ]
            },
            {
              scene: 'When you stop proving yourself to peers:',
              q: 'What shifts in your energy?',
              opts: [
                { l: '"Exhausting rivalry fades; I focus on quality impact with inner calm."', ok: true, fb: 'Fruit of Ubudiyyah.' },
                { l: '"I\'ll lose all excellence and slip behind."', ok: false, fb: 'Ihsan raises quality while lowering burnout.' },
                { l: '"I can only work under comparison stress."', ok: false, fb: 'Ego-based belief worth questioning.' }
              ]
            },
            {
              scene: 'Closing intention anchor:',
              q: 'Most sustainable step?',
              opts: [
                { l: '"30-second intention renewal before opening the first email: O Allah, make my effort beneficial and sincere."', ok: true, fb: 'Tiny and anchored to an existing habit.' },
                { l: '"Write a 20-page life strategy."', ok: false, fb: 'Heavy and easy to delay.' },
                { l: '"Quit without a plan."', ok: false, fb: 'Escapes crafting meaning.' }
              ]
            }
          ],
          observer: [
            {
              scene: 'When client named emptiness, coach asked permission before exploring spirituality.',
              q: 'Observer note?',
              opts: [
                { l: '"Excellent use of Isti\'dhan (permission) before opening spiritual depth."', ok: true, fb: 'Textbook ethics.' },
                { l: '"Permission isn\'t necessary here."', ok: false, fb: 'Permission safeguards boundaries.' },
                { l: '"Should have stayed purely on leadership tactics."', ok: false, fb: 'Would miss the root.' }
              ]
            },
            {
              scene: 'Coach helped the client see work as worship without quitting.',
              q: 'Scorecard capture?',
              opts: [
                { l: '"Masterful integration of faith and daily vocation."', ok: true, fb: 'Core Ubudiyyah coaching outcome.' },
                { l: '"Should have advised quitting."', ok: false, fb: 'Directive mistake.' },
                { l: '"No shift happened."', ok: false, fb: 'Reframing meaning IS the breakthrough.' }
              ]
            },
            {
              scene: 'Debrief:',
              q: 'Strongest takeaway?',
              opts: [
                { l: 'Highlight linking intention to a tiny habit-anchored morning cue.', ok: true, fb: 'Concrete and actionable.' },
                { l: 'Critique the client\'s career.', ok: false, fb: 'Focus on coaching craft.' },
                { l: 'Skip debrief to save time.', ok: false, fb: 'Debrief drives group mastery.' }
              ]
            }
          ]
        }
      }
    }
  ];

  function getCase(stationIdx, lang) {
    const idx = Math.max(0, Math.min(CASES.length - 1, Number(stationIdx || 0)));
    return CASES[idx][lang === 'en' ? 'en' : 'ar'];
  }

  global.TriadCases = {
    CASES,
    getCase,
  };
})(window);
