(function (global) {
  'use strict';

  const esc = (v) => global.Security.escapeHTML(v);
  const hero = (DATA, state, n, t, s, c) => global.ViewHelpers.renderSessionHero(DATA, state, n, t, s, c);

  // =========================================================================
  // SESSION 2
  // =========================================================================
  function renderSession2(DATA, state) {
    const ar = state.lang === 'ar';
    const d = DATA.s2[state.lang];
    const mod = state.activeModule;

    if (mod === 1) {
      const zone = d.pillars.find((p) => p.id === state.s2IhsanZone) || d.intersections.find((x) => x.id === state.s2IhsanZone) || d.intersections[3];
      const role = d.roles[state.s2RoleIdx];
      const qScore = d.hatQuiz.reduce((a, q, i) => a + (state.s2HatQuiz[String(i)] === q.ans ? 1 : 0), 0);

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 2, d.heroTitle, d.heroSub, d.heroChips)}
          <section class="card stack-md">
            <div>
              <h2 class="h2">${d.triadTitle}</h2>
              <p class="muted small" style="margin:4px 0 0;">${d.triadSub}</p>
            </div>
            <div class="grid grid-12 items-center">
              <div class="col-6 svg-stage" style="display:flex;justify-content:center;">
                ${global.SvgDiagrams.renderIhsanTriadSVG(state.s2IhsanZone, state.lang)}
              </div>
              <div class="col-6 stack-md">
                <div class="row-wrap">
                  ${[...d.pillars, ...d.intersections].map((item) => `
                    <button type="button" data-action="setIhsanZone" data-arg="${item.id}"
                      class="btn ${state.s2IhsanZone === item.id ? 'btn-dark' : 'btn-cream'}">${item.id === 'center' ? (ar ? '✦ المركز: الإحسان' : '✦ Center: Ihsan') : item.title.split('(')[0].trim()}</button>
                  `).join('')}
                </div>
                <div class="dark-card stack-sm">
                  <span class="badge badge-dark">${zone.sub || zone.warn}</span>
                  <h3 style="margin:0;color:#FFF;">${zone.title}</h3>
                  <p style="margin:0;color:rgba(255,255,255,0.92);font-size:0.9rem;">${zone.desc}</p>
                </div>
              </div>
            </div>
          </section>

          <section class="card stack-md">
            <div>
              <h2 class="h2">${d.rolesTitle}</h2>
              <p class="muted small" style="margin:4px 0 0;">${d.rolesSub}</p>
            </div>
            <div class="row-wrap">
              ${d.roles.map((r, i) => `
                <button type="button" data-action="setS2Role" data-arg="${i}"
                  class="btn ${state.s2RoleIdx === i ? 'btn-dark' : 'btn-cream'}">${r.name}</button>
              `).join('')}
            </div>
            <div class="gold-card stack-sm">
              <div class="row-between">
                <h3 class="h3">${role.name}</h3>
                <span class="badge">${role.en}</span>
              </div>
              <p class="muted" style="margin:0;">${role.desc}</p>
            </div>
            <div class="panel-amber small" style="font-weight:700;">✦ ${d.rolesNote}</div>

            <div class="stack-md" style="border-top:1px solid var(--card-border);padding-top:16px;">
              <div class="row-between">
                <h3 class="h3">${d.hatQuizTitle}</h3>
                <span class="badge badge-dark">${ar ? 'النتيجة:' : 'Score:'} ${qScore} / ${d.hatQuiz.length}</span>
              </div>
              <div class="grid grid-2 items-start">
                ${d.hatQuiz.map((q, i) => {
                  const picked = state.s2HatQuiz[String(i)];
                  const ok = picked === q.ans;
                  return `
                    <div class="subcard stack-sm">
                      <p style="margin:0;font-weight:700;font-size:13px;">${q.q}</p>
                      <div class="row-wrap">
                        ${Object.keys(q.opts).map((k) => `
                          <button type="button" data-action="answerS2Hat" data-arg="${i}" data-arg2="${k}"
                            class="btn ${picked === k ? (ok ? 'btn-emerald' : 'btn-rose') : ''}">${q.opts[k]}</button>
                        `).join('')}
                      </div>
                      ${picked ? `<div class="small" style="font-weight:700;color:${ok ? '#047857' : '#BE123C'};">${ok ? (ar ? '✓ إجابة دقيقة!' : '✓ Spot on!') : (ar ? '✕ لاحظ أسلوب التدخل وحاول مجدداً.' : '✕ Notice the intervention style and try again.')}</div>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 2) {
      const eq = d.equations[state.s2PsycheIdx];
      const grpIdx = state.s2WorkshopGroup;
      const grpEq = d.equations[grpIdx === 0 ? 0 : (grpIdx === 1 ? 1 : grpIdx + 1)];
      const noteVal = state.s2WorkshopNotes[String(grpIdx)] || '';
      const rev = Boolean(state.s2WorkshopReveal[String(grpIdx)]);

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 2, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <h2 class="h2">${d.psycheTitle}</h2>
            <div class="grid grid-3 items-stretch">
              ${d.equations.map((e, i) => `
                <button type="button" data-action="setS2Psyche" data-arg="${i}"
                  class="btn ${state.s2PsycheIdx === i ? 'btn-dark' : 'btn-cream'}"
                  style="flex-direction:column;align-items:flex-start;text-align:start;padding:16px;height:100%;">
                  <span class="small text-gold">0${i + 1}</span>
                  <span style="font-weight:800;font-size:13.5px;">${e.eq}</span>
                </button>
              `).join('')}
            </div>
            <div class="gold-card stack-sm">
              <p class="font-quran" style="margin:0;font-size:1.2rem;font-weight:700;">${eq.ev}</p>
              <div class="small text-gold" style="font-weight:800;">✦ ${eq.group}</div>
            </div>
          </section>

          <section class="card stack-md">
            <div>
              <h2 class="h2">${d.workshopTitle}</h2>
              <p class="muted small" style="margin:4px 0 0;">${d.workshopSub}</p>
            </div>
            <div class="row-wrap">
              ${[0, 1, 2, 3, 4].map((g) => `
                <button type="button" data-action="setS2WorkshopGroup" data-arg="${g}"
                  class="btn ${grpIdx === g ? 'btn-dark' : 'btn-cream'}">${ar ? `المجموعة ${g + 1}` : `Group ${g + 1}`}</button>
              `).join('')}
            </div>
            <div class="subcard stack-sm">
              <div class="h3">${grpEq.group}</div>
              <textarea class="textarea" data-input-action="setS2WorkshopNote" data-arg="${grpIdx}"
                placeholder="${ar ? 'دوّن الآيات والأحاديث التي استخرجتها مجموعتك هنا (تُحفظ تلقائياً)...' : 'Write the Quranic verses & Hadiths your group gathered (auto-saved)...'}">${esc(noteVal)}</textarea>
              <div class="row-wrap">
                <button type="button" data-action="toggleS2WorkshopReveal" data-arg="${grpIdx}" class="btn btn-gold">
                  ${rev ? (ar ? 'إخفاء الدليل الاسترشادي' : 'Hide Reference Evidence') : (ar ? 'عرض الدليل الاسترشادي' : 'Reveal Reference Evidence')}
                </button>
              </div>
              ${rev ? `<div class="gold-card font-quran" style="font-size:1.1rem;font-weight:700;">${grpEq.ev}</div>` : ''}
            </div>
          </section>

          <section class="card stack-md coach-only">
            <h2 class="h2">${d.mistakesTitle}</h2>
            <div class="dark-card small" style="font-weight:700;">${d.mistakesRule}</div>
            <div class="stack-sm">
              ${d.mistakes.map((m, i) => {
                const open = Boolean(state.s2MistakeRevealed[String(i)]);
                return `
                  <div class="subcard stack-sm">
                    <div class="row-between">
                      <span style="font-weight:800;font-size:13px;color:#9F1239;">✕ ${m.bad}</span>
                      <button type="button" data-action="toggleS2Mistake" data-arg="${i}" class="btn">
                        ${open ? (ar ? 'إخفاء' : 'Hide') : (ar ? 'كشف السبب والبديل' : 'Reveal Why & Reframe')}
                      </button>
                    </div>
                    ${open ? `
                      <div class="grid grid-2 animate-fade-in">
                        <div class="panel-rose small"><strong>${ar ? 'لماذا مرفوض؟' : 'Why forbidden?'}</strong> ${m.why}</div>
                        <div class="dark-card small"><strong class="text-gold-lt">✦ ${ar ? 'بديل الإحسان:' : 'Ihsan Reframe:'}</strong> ${m.good}</div>
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 3) {
      const stepIdx = state.s2DialogueStep;
      const cur = d.dialogueSteps[stepIdx];
      const pickedOpt = state.s2DialogueAnswers[String(stepIdx)];
      const chosenObj = pickedOpt !== undefined ? cur.options[Number(pickedOpt)] : null;
      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 2, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <div>
              <h2 class="h2">${d.dialogueTitle}</h2>
              <p class="muted small" style="margin:4px 0 0;">${d.dialogueSub}</p>
            </div>
            <div class="grid grid-4">
              ${d.dialogueSteps.map((_, i) => `
                <button type="button" data-action="setS2DialogueStep" data-arg="${i}"
                  class="btn ${stepIdx === i ? 'btn-dark' : 'btn-cream'}">${ar ? `الخطوة ${i + 1}` : `Step ${i + 1}`}</button>
              `).join('')}
            </div>
            <div class="dark-card stack-md">
              <div class="badge badge-dark">${cur.speaker}</div>
              <p style="margin:0;font-size:1.05rem;font-weight:700;">${cur.clientLine}</p>
              <div style="border-top:1px solid rgba(255,255,255,0.12);padding-top:12px;" class="stack-sm">
                <div class="small text-gold-lt" style="font-weight:800;">${cur.prompt}</div>
                <div class="stack-sm">
                  ${cur.options.map((opt, oi) => `
                    <button type="button" data-action="answerS2Dialogue" data-arg="${stepIdx}" data-arg2="${oi}"
                      class="btn ${pickedOpt === String(oi) ? (opt.ok ? 'btn-emerald' : 'btn-rose') : ''}"
                      style="justify-content:flex-start;text-align:start;width:100%;">${opt.label}</button>
                  `).join('')}
                </div>
                ${chosenObj ? `
                  <div class="${chosenObj.ok ? 'panel-emerald' : 'panel-rose'} stack-sm animate-fade-in">
                    <div class="small" style="font-weight:800;">${chosenObj.ok ? '✓' : '✕'} ${chosenObj.fb}</div>
                    ${chosenObj.ok ? `<div class="small" style="font-weight:700;color:#1E2C32;">💬 ${cur.coachLine}</div>` : ''}
                  </div>
                ` : ''}
              </div>
              <div class="row-between">
                <button type="button" data-action="setS2DialogueStep" data-arg="${Math.max(0, stepIdx - 1)}" class="btn btn-dark">${ar ? '→ السابق' : '← Prev'}</button>
                <span class="small text-gold-lt">${stepIdx + 1} / ${d.dialogueSteps.length}</span>
                <button type="button" data-action="setS2DialogueStep" data-arg="${Math.min(3, stepIdx + 1)}" class="btn btn-gold">${ar ? 'التالي ←' : 'Next →'}</button>
              </div>
            </div>
          </section>
        </div>
      `;
    }

    // Module 4: Values vs Beliefs, Alignment, 7 Stations & 6 Core Values
    const stList = DATA.stationsRef[state.lang];
    const st = stList[state.s2StationIdx];
    return `
      <div class="stack-lg animate-fade-in">
        ${hero(DATA, state, 2, d.heroTitle, d.heroSub)}
        <section class="card stack-md">
          <h2 class="h2">${d.valuesTitle}</h2>
          <div class="svg-stage">
            <svg viewBox="0 0 660 118" width="100%" style="min-width:520px;height:auto;" xmlns="http://www.w3.org/2000/svg">
              ${(ar ? [
                { i: 0, x: 474, title: '1. القيم', sub: 'المبادئ المهمة في حياتي', fill: '#26363D', stroke: '#B38E44', tFill: '#E5C985', sFill: '#FFFFFF' },
                { i: 1, x: 242, title: '2. المعتقدات', sub: 'تفسيري للأحداث وتوقعاتي', fill: '#26363D', stroke: '#B38E44', tFill: '#E5C985', sFill: '#FFFFFF' },
                { i: 2, x: 10, title: '3. السلوك والمشاعر', sub: '«أنا عند ظن عبدي بي»', fill: '#B38E44', stroke: '#E5C985', tFill: '#FFFFFF', sFill: '#1E2C32' }
              ] : [
                { i: 0, x: 10, title: '1. Values', sub: 'Core life principles', fill: '#26363D', stroke: '#B38E44', tFill: '#E5C985', sFill: '#FFFFFF' },
                { i: 1, x: 242, title: '2. Beliefs', sub: 'Interpretations & convictions', fill: '#26363D', stroke: '#B38E44', tFill: '#E5C985', sFill: '#FFFFFF' },
                { i: 2, x: 474, title: '3. Behavior & Feelings', sub: '"I am as My servant thinks"', fill: '#B38E44', stroke: '#E5C985', tFill: '#FFFFFF', sFill: '#1E2C32' }
              ]).map((bx) => {
                const act = (state.s2ValStage || 0) === bx.i;
                return `
                  <g data-action="setS2ValStage" data-arg="${bx.i}" style="cursor:pointer;">
                    <rect x="${bx.x}" y="20" width="176" height="74" rx="16" fill="${bx.fill}" stroke="${act ? '#34D399' : bx.stroke}" stroke-width="${act ? '3' : '1.6'}"/>
                    <text x="${bx.x + 88}" y="52" text-anchor="middle" fill="${bx.tFill}" font-size="13.5" font-weight="800">${bx.title}</text>
                    <text x="${bx.x + 88}" y="73" text-anchor="middle" fill="${bx.sFill}" font-size="10.2" font-weight="700">${bx.sub}</text>
                  </g>
                `;
              }).join('')}
              ${ar ? `
                <path d="M466 57 L426 57" stroke="#E5C985" stroke-width="2.6" stroke-linecap="round"/>
                <polygon points="421,57 431,51 431,63" fill="#E5C985"/>
                <path d="M234 57 L194 57" stroke="#E5C985" stroke-width="2.6" stroke-linecap="round"/>
                <polygon points="189,57 199,51 199,63" fill="#E5C985"/>
              ` : `
                <path d="M194 57 L234 57" stroke="#E5C985" stroke-width="2.6" stroke-linecap="round"/>
                <polygon points="239,57 229,51 229,63" fill="#E5C985"/>
                <path d="M426 57 L466 57" stroke="#E5C985" stroke-width="2.6" stroke-linecap="round"/>
                <polygon points="471,57 461,51 461,63" fill="#E5C985"/>
              `}
            </svg>
          </div>
          <div class="grid grid-3 items-stretch">
            ${d.qaCards.map((c, ci) => `
              <button type="button" data-action="setS2ValStage" data-arg="${ci}"
                class="${(state.s2ValStage || 0) === ci ? 'gold-card' : 'subcard'} stack-sm"
                style="text-align:start;cursor:pointer;border-width:${(state.s2ValStage || 0) === ci ? '2px' : '1px'};">
                <h3 class="h3 text-gold">${c.q}</h3>
                <p class="muted small" style="margin:0;">${c.a}</p>
              </button>
            `).join('')}
          </div>
          <div class="gold-card stack-sm" style="text-align:center;">
            <p class="font-quran" style="margin:0;font-size:1.2rem;font-weight:700;">﴿كَبُرَ مَقْتًا عِندَ اللَّهِ أَن تَقُولُوا مَا لَا تَفْعَلُونَ﴾</p>
            <p class="small text-gold" style="margin:0;font-weight:700;">${ar ? 'سورة الصف: 3 — الحسن البصري: «ليس الإيمان بالتمني ولا بالتحلي، ولكن ما وقر في القلب وصدّقه العمل».' : 'Surah As-Saff: 3 — Al-Hasan Al-Basri: "Faith is not wishful thinking or outward adornment, but what settles in the heart and is confirmed by action."'}</p>
          </div>
          <div class="grid grid-2 items-stretch">
            <div class="subcard small" style="font-weight:700;">${d.regularCoach}</div>
            <div class="dark-card small" style="font-weight:700;">✦ ${d.spiritualCoach}</div>
          </div>
        </section>

        <section class="card stack-md">
          <h2 class="h2">${ar ? 'المنازل الروحية السبعة والقيم الست المساندة' : 'The 7 Spiritual Stations & 6 Core Values'}</h2>
          <div class="row-wrap">
            ${stList.map((s, i) => `
              <button type="button" data-action="setS2Station" data-arg="${i}"
                class="btn ${state.s2StationIdx === i ? 'btn-dark' : 'btn-cream'}">${s.name}</button>
            `).join('')}
          </div>
          <div class="dark-card stack-sm">
            <div class="h2 text-gold-lt">${st.name}</div>
            <p style="margin:0;color:rgba(255,255,255,0.92);">${st.short}</p>
          </div>
          <div class="grid grid-3 items-stretch">
            ${d.core6.map((v, i) => `
              <div class="subcard stack-sm">
                <span class="small text-gold" style="font-weight:800;">0${i + 1}</span>
                <h3 class="h3">${v.name}</h3>
                <p class="muted small" style="margin:0;">${v.desc}</p>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  }

  // =========================================================================
  // SESSION 3
  // =========================================================================
  function renderSession3(DATA, state) {
    const ar = state.lang === 'ar';
    const d = DATA.s3[state.lang];
    const mod = state.activeModule;

    if (mod === 1) {
      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 3, d.heroTitle, d.heroSub, d.heroChips)}
          <section class="card stack-md">
            <h2 class="h2">${d.mindsetTitle}</h2>
            <div class="grid grid-4 items-stretch">
              ${d.mindsetCards.map((c) => `
                <div class="dark-card stack-sm" style="padding:14px;">
                  <span class="badge badge-dark">${c.st}</span>
                  <div style="font-weight:700;font-size:13px;">${c.txt}</div>
                </div>
              `).join('')}
            </div>
          </section>
          <section class="card stack-md">
            <h2 class="h2">${d.icfTitle}</h2>
            <div class="grid grid-3 items-stretch">
              ${d.icfMatrix.map((m) => `
                <div class="subcard stack-sm">
                  <span class="badge badge-dark">${m.st}</span>
                  <p class="muted small" style="margin:0;">${m.txt}</p>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 2) {
      const cur = d.growStages[state.s3GrowStage];
      const miniAvg = (d.lifeWheelSpokes.reduce((a, x) => a + state.s3MiniWheel[x.key], 0) / 8).toFixed(1);
      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 3, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <h2 class="h2">${d.growTitle}</h2>
            <div class="svg-stage">
              <svg viewBox="0 0 640 194" width="100%" style="min-width:480px;height:auto;" xmlns="http://www.w3.org/2000/svg">
                ${(() => {
                  const steps = ar ? [
                    { i: 0, x: 482, y: 126, l: 'G' },
                    { i: 1, x: 328, y: 92, l: 'R' },
                    { i: 2, x: 174, y: 58, l: 'O' },
                    { i: 3, x: 20, y: 24, l: 'W' }
                  ] : [
                    { i: 0, x: 20, y: 126, l: 'G' },
                    { i: 1, x: 174, y: 92, l: 'R' },
                    { i: 2, x: 328, y: 58, l: 'O' },
                    { i: 3, x: 482, y: 24, l: 'W' }
                  ];
                  const connectors = steps.slice(0, 3).map((s, idx) => {
                    const nxt = steps[idx + 1];
                    const x1 = ar ? s.x : s.x + 138;
                    const y1 = s.y + 18;
                    const x2 = ar ? nxt.x + 138 : nxt.x;
                    const y2 = nxt.y + 28;
                    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#E5C985" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="4 4"/>`;
                  }).join('');
                  return connectors + steps.map((st) => {
                    const act = state.s3GrowStage === st.i;
                    const badgeCx = ar ? st.x + 114 : st.x + 24;
                    const txtCx = ar ? st.x + 54 : st.x + 86;
                    return `
                      <g data-action="setS3GrowStage" data-arg="${st.i}" style="cursor:pointer;">
                        <rect x="${st.x}" y="${st.y}" width="138" height="48" rx="14" fill="${act ? '#B38E44' : '#26363D'}" stroke="#E5C985" stroke-width="${act ? '2.4' : '1.2'}"/>
                        <circle cx="${badgeCx}" cy="${st.y + 24}" r="14" fill="#1E2C32"/>
                        <text x="${badgeCx}" y="${st.y + 28}" text-anchor="middle" fill="#E5C985" font-size="12" font-weight="800">${st.l}</text>
                        <text x="${txtCx}" y="${st.y + 28}" text-anchor="middle" fill="#FFFFFF" font-size="12.5" font-weight="800">${d.growStages[st.i].short}</text>
                      </g>
                    `;
                  }).join('');
                })()}
              </svg>
            </div>
            <div class="dark-card stack-md">
              <div class="row-between" style="border-bottom:1px solid rgba(255,255,255,0.12);padding-bottom:10px;">
                <h3 style="margin:0;color:#FFF;">${cur.title}</h3>
                <span class="badge badge-dark">✦ ${cur.stations}</span>
              </div>
              ${cur.context ? `<p class="small text-gold-lt" style="margin:0;font-weight:700;">${cur.context}</p>` : ''}
              ${cur.classicQs ? `
                <div class="subcard" style="color:var(--ink-main);">
                  <div class="small text-gold" style="font-weight:800;margin-bottom:6px;">${ar ? 'الأسئلة العملية:' : 'Practical Questions:'}</div>
                  <ul style="margin:0;padding-inline-start:18px;font-size:12.5px;">${cur.classicQs.map((q) => `<li>${q}</li>`).join('')}</ul>
                </div>
              ` : ''}
              <ul style="margin:0;padding-inline-start:18px;font-size:13.5px;color:rgba(255,255,255,0.92);">
                ${cur.qs.map((q) => `<li style="margin-bottom:6px;">${q}</li>`).join('')}
              </ul>
              ${cur.closing ? `<div class="gold-card small" style="color:var(--ink-main);font-weight:800;">✦ ${cur.closing}</div>` : ''}
            </div>

            ${state.s3GrowStage === 1 ? `
              <div class="subcard stack-md animate-fade-in">
                <div class="row-between">
                  <h3 class="h3">${ar ? 'عجلة الحياة التفاعلية لاستكشاف الرضا والتسليم' : 'Live Wheel of Life for Rida & Taslim'}</h3>
                  <span class="badge badge-dark">${ar ? 'المتوسط:' : 'Avg:'} <span id="mini-wheel-avg">${miniAvg}</span> / 10</span>
                </div>
                <div class="grid grid-12 items-center">
                  <div class="col-6 stack-sm">
                    ${d.lifeWheelSpokes.map((m) => `
                      <div class="card" style="padding:8px 12px;border-radius:10px;">
                        <div class="row-between small" style="font-weight:800;">
                          <span>${m.label}</span>
                          <span id="miniw-${m.key}" class="text-gold">${state.s3MiniWheel[m.key]}</span>
                        </div>
                        <input type="range" min="1" max="10" value="${state.s3MiniWheel[m.key]}" data-input-action="updateMiniWheel" data-arg="${m.key}" />
                      </div>
                    `).join('')}
                  </div>
                  <div class="col-6" style="display:flex;justify-content:center;">
                    <canvas id="mini-life-wheel" width="380" height="380" style="max-width:100%;height:auto;"></canvas>
                  </div>
                </div>
              </div>
            ` : ''}
          </section>
        </div>
      `;
    }

    if (mod === 3) {
      const g = state.s3GapLevel;
      const anchors = state.s3BridgeAnchors || {};
      const anchorCount = [0, 1, 2].filter((k) => Boolean(anchors[String(k)])).length;
      const effGap = Math.max(1, Math.min(10, Number(g) - anchorCount * 1.4));
      const presets = ar ? [
        { lbl: 'تسويف هدف مهم', gap: 8, q: 'ما الخوف الخفي وراء تأجيل الخطوة التي تقول إنك تريدها؟' },
        { lbl: '«موافق» ظاهراً ورفض باطناً', gap: 9, q: 'ما الذي تخشى خسارته لو عبّرت عن رفضك بصدق وهدوء؟' },
        { lbl: 'أعرف الصواب ولا أفعله', gap: 7, q: 'أي عادة أو قناعة قديمة تنافس قيمتك اليوم؟' }
      ] : [
        { lbl: 'Procrastinating a goal', gap: 8, q: 'What hidden fear sits beneath delaying the goal you say you want?' },
        { lbl: 'Saying Yes, feeling No', gap: 9, q: 'What do you fear losing if you voiced your honest boundary?' },
        { lbl: 'Know right, avoid doing it', gap: 7, q: 'Which old habit or belief is competing with your core value today?' }
      ];
      const anchorItems = ar ? [
        { t: '1. التسمية الصادقة', d: 'الاعتراف بالفجوة بدون لوم أو جلد ذات.' },
        { t: '2. فحص النية', d: 'مراجعة الدافع: خوف من الناس أم تقوى الله؟' },
        { t: '3. خطوة متسقة', d: 'أصغر فعل ظاهر يطابق قيمتك اليوم.' }
      ] : [
        { t: '1. Honest Naming', d: 'Naming the gap without blame or shame.' },
        { t: '2. Intention Check', d: 'Checking motive: fear of people vs. Taqwa.' },
        { t: '3. Aligned Step', d: 'One tiny outward act matching your inner value.' }
      ];
      const msg = effGap >= 6.5
        ? (ar ? 'فجوة واسعة ← صراع داخلي ونزيف طاقة مرتفع. فعّل جسور التقوى لتقريب الباطن من الظاهر.' : 'Wide Gap → High inner conflict & energy drain. Activate Taqwa bridges to close the distance.')
        : (effGap >= 3.5
          ? (ar ? 'فجوة متوسطة ← وعي متنامٍ وبداية التئام الجسر بين القول والفعل.' : 'Moderate Gap → Growing awareness as the bridge locks in between word and deed.')
          : (ar ? 'فجوة ضيقة ← صدق واتساق وبداية السكينة والسلام النفسي.' : 'Narrow Gap → Congruence, integrity, and inner Sakinah.'));
      const signCount = Object.values(state.s3GapSigns).filter(Boolean).length;
      const activePreset = presets[state.s3BridgePreset] || null;

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 3, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <h2 class="h2">${d.gapTitle}</h2>

            <div class="row-wrap" style="gap:6px;">
              <span class="small muted" style="font-weight:800;">${ar ? 'سيناريوهات جاهزة:' : 'Conflict Presets:'}</span>
              ${presets.map((pr, pi) => `
                <button type="button" data-action="applyS3BridgePreset" data-arg="${pi}" data-arg2="${pr.gap}"
                  class="btn ${state.s3BridgePreset === pi ? 'btn-dark' : 'btn-cream'}">${pr.lbl}</button>
              `).join('')}
            </div>

            <div class="svg-stage">
              ${global.SvgDiagrams.renderInnerOuterBridgeSVG(g, anchors, state.lang)}
            </div>

            ${activePreset ? `<div class="gold-card small" style="font-weight:800;">✦ ${ar ? 'سؤال كوتشنج مقترح لهذا الموقف:' : 'Suggested Coaching Question:'} «${activePreset.q}»</div>` : ''}

            <div class="grid grid-3" style="gap:8px;">
              ${anchorItems.map((an, ai) => {
                const on = Boolean(anchors[String(ai)]);
                return `
                  <button type="button" data-action="toggleS3BridgeAnchor" data-arg="${ai}"
                    class="btn ${on ? 'btn-emerald' : 'btn-cream'}"
                    style="flex-direction:column;align-items:flex-start;text-align:start;padding:12px;height:100%;">
                    <span class="small" style="font-weight:800;">${on ? '✓ ' : '+ '}${an.t}</span>
                    <span class="small" style="opacity:0.86;font-weight:600;margin-top:2px;">${an.d}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="subcard stack-sm">
              <div class="row-between small" style="font-weight:800;">
                <span>${ar ? 'شدة الصراع المبدئي (قبل الجسور):' : 'Raw Conflict Width (before bridges):'}</span>
                <span class="text-gold">${g} / 10 ← ${ar ? 'الفجوة الفعالة:' : 'Effective Gap:'} ${effGap.toFixed(1)}</span>
              </div>
              <input type="range" min="1" max="10" value="${g}" data-input-action="setS3Gap" />
              <div class="${effGap >= 6.5 ? 'panel-rose' : (effGap >= 3.5 ? 'panel-amber' : 'panel-emerald')} small" style="font-weight:700;">${msg}</div>
            </div>

            <div class="subcard stack-sm">
              <div class="row-between">
                <h3 class="h3">${d.gapSignsTitle}</h3>
                <span class="badge">${signCount} / 3</span>
              </div>
              <div class="grid grid-3">
                ${d.gapSigns.map((s, i) => `
                  <label class="card row-wrap" style="padding:10px 12px;border-radius:12px;cursor:pointer;font-size:12px;font-weight:700;">
                    <input type="checkbox" ${state.s3GapSigns[String(i)] ? 'checked' : ''} data-action="toggleS3GapSign" data-arg="${i}" />
                    <span>${s}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <div class="grid grid-2">
              <div class="stack-sm">
                <div class="row-between">
                  <h3 class="h3">${ar ? 'أسئلة اكتشاف الفجوة' : 'Gap Discovery Questions'}</h3>
                  <button type="button" data-action="copyList" data-arg="s3GapQs" class="btn">📋 ${ar ? 'نسخ' : 'Copy'}</button>
                </div>
                ${d.gapQs.map((q) => `<div class="gold-card small" style="font-weight:700;">• ${q}</div>`).join('')}
              </div>
              <div class="stack-sm">
                <div class="row-between">
                  <h3 class="h3">${ar ? 'أسئلة القيم والمعتقدات' : 'Values & Beliefs Questions'}</h3>
                  <button type="button" data-action="copyList" data-arg="s3ValQs" class="btn">📋 ${ar ? 'نسخ' : 'Copy'}</button>
                </div>
                ${d.valuesQs.map((q) => `<div class="subcard small" style="font-weight:700;">• ${q}</div>`).join('')}
              </div>
            </div>
          </section>
        </div>
      `;
    }

    // Module 4: Dual-Mode Triad Practice Studio (Interactive Role Simulator + 20-Min Live Classroom Room)
    const stList = DATA.stationsRef[state.lang];
    const stIdx = Number(state.s3AssignedStation || 0) % stList.length;
    const curStation = stList[stIdx];
    const triadPlaybooks = ar ? [
      { coachQ: '«ما الذي تخشى فقده إن تصرفت بصدق تام أمام الله في هذا الموقف؟»', clientBrief: 'عميل يؤجّل قراراً مهنياً أخلاقياً خوفاً من خسارة رضا مديره.', obsWatch: 'راقب هل يستكشف الكوتش معنى التقوى دون إصدار حكم أو وعظ.' },
      { coachQ: '«ما الأسباب العملية في يدك الآن، وما الجزء الذي يحتاج أن تسلّمه لله؟»', clientBrief: 'رائد أعمال يعمل 14 ساعة يومياً ويشتكي من أرق وخوف مستمر من الفشل.', obsWatch: 'راقب هل يفصل الكوتش بوضوح بين السعي والتعلّق بالنتائج.' },
      { coachQ: '«أي جزء من القصة تشعر أنه يؤلمك إنسانياً، وأي جزء يقاوم القدر؟»', clientBrief: 'عميل يمر بتحول مفاجئ في عمله ويخلط بين الحزن الإنساني والسخط.', obsWatch: 'راقب هل يحترم الكوتش الحزن الطبيعي دون فرض إيجابية مصطنعة.' },
      { coachQ: '«ما الوعد أو القيمة التي لو استندت إليها اليوم تغيّرت زاوية رؤيتك؟»', clientBrief: 'عميل متردد بين خيارين ويفكر بقلق شديد حول المستقبل.', obsWatch: 'راقب عمق الصمت بعد السؤال وقدرة الكوتش على إتاحة مساحة تأمل.' },
      { coachQ: '«بعد أن بذلت وسعك، ما الذي سيصبح أخف لو سمحت لنفسك بالتسليم؟»', clientBrief: 'أم تشعر بالإرهاق لمحاولتها التحكم في كل تفاصيل حياة أبنائها.', obsWatch: 'راقب هل ينجرف الكوتش لإعطاء نصائح تربية بدلاً من الأسئلة المفتوحة.' },
      { coachQ: '«لو اتخذت هذه الخطوة بدافع الحب لله لا الخوف، ماذا سيتغيّر؟»', clientBrief: 'عميل يؤدي العبادات كقائمة مهام ويشعر بفتور داخلي.', obsWatch: 'راقب نبرة الرحمة وخلو الجلسة من اللوم أو المقارنة.' },
      { coachQ: '«كيف يمكن لهذا التحدي اليومي أن يتحول إلى مساحة قرب ومعنى؟»', clientBrief: 'مدير يشعر أن عمله روتيني ومنفصل عن رسالته في الحياة.', obsWatch: 'راقب هل يربط الكوتش الجلسة بأصغر خطوة عملية واحدة في الختام.' }
    ] : [
      { coachQ: '"What do you fear losing if you acted with complete honesty before Allah here?"', clientBrief: 'A client delays an ethical work decision fearing a manager\'s reaction.', obsWatch: 'Watch if the coach explores Taqwa without judging or lecturing.' },
      { coachQ: '"What practical steps are in your hands, and what needs to be entrusted to Allah?"', clientBrief: 'A founder works 14h/day with insomnia, terrified of failure.', obsWatch: 'Watch if the coach separates responsible effort from outcome clinging.' },
      { coachQ: '"Which part hurts humanly, and which part resists what already happened?"', clientBrief: 'A client facing sudden change confuses natural grief with resentment.', obsWatch: 'Watch if the coach honors human grief without toxic positivity.' },
      { coachQ: '"Which divine promise or inner anchor shifts how you see this crossroads?"', clientBrief: 'A client feels frozen between two options, anxious about the future.', obsWatch: 'Watch if the coach holds silence after the question for reflection.' },
      { coachQ: '"After doing your part, what would feel lighter if you surrendered the rest?"', clientBrief: 'A parent feels drained trying to control every detail of their child\'s path.', obsWatch: 'Watch if the coach slips into advice instead of open inquiry.' },
      { coachQ: '"If you took this step from love of Allah rather than fear, what shifts?"', clientBrief: 'A client treats worship like a rigid checklist and feels distant.', obsWatch: 'Watch for tone of mercy, zero blame, and zero comparison.' },
      { coachQ: '"How can this daily responsibility become a space of meaning and devotion?"', clientBrief: 'A manager feels work is mechanical and disconnected from purpose.', obsWatch: 'Watch if the session closes with one concrete micro-step.' }
    ];
    const pb = triadPlaybooks[stIdx] || triadPlaybooks[0];

    const triadMode = state.s3TriadMode === 'room' ? 'room' : 'sim';
    const simRole = state.s3TriadSimRole || 'coach';
    const simTurn = Number(state.s3TriadSimTurn || 0);
    const simAnswers = state.s3TriadSimAnswers || {};
    const simTurnsData = ar ? {
      coach: [
        { scene: 'العميل: «أقول إنني متوكل، لكنني لا أنام وأراقب كل تفصيلة حتى لا أفشل.»', q: 'ما أفضل سؤال كوتشنج إحسان الآن؟', opts: [
          { l: '«اعمل جدول مراقبة يومي أدق لتطمئن.»', ok: false, fb: 'حل سطحي يغذّي القلق والسيطرة ولا يعالج الفجوة.' },
          { l: '«الرزق مكتوب، يجب أن تتوقف عن القلق فوراً.»', ok: false, fb: 'فخ وعظ وتوجيه مباشر يغلق مساحة استكشاف المشاعر.' },
          { l: '«بعد أن تأخذ بالأسباب، ما الذي يجعل التسليم صعباً على قلبك الآن؟»', ok: true, fb: 'ممتاز! يربط الأخذ بالأسباب بالتوكل بلطف وبدون أحكام.' }
        ]},
        { scene: 'سكت العميل 4 ثوانٍ وبدا متأثراً بعد سؤالك.', q: 'كيف تتصرف ككوتش حاضر؟', opts: [
          { l: 'تملأ الصمت فوراً بسؤال جديد لتخفيف التوتر.', ok: false, fb: 'القلق من الصمت يقطع لحظة وعي عميقة.' },
          { l: 'تلتزم بصمت الـ 5 ثوانٍ الداعم وتترك له مساحة الإدراك.', ok: true, fb: 'رائع! الصمت الذهبي من أقوى أدوات الحضور (كفاءة ICF).' },
          { l: 'تطمئنه بسرعة: «كلنا نمر بنفس الشيء».', ok: false, fb: 'طمأنة متسرعة تخطف تجربة العميل الخاصة.' }
        ]},
        { scene: 'قال العميل: «أعتقد أنني أخاف أن أضيع كل ما بنيته.»', q: 'ما أقوى سؤال ختامي للخطوة العملية؟', opts: [
          { l: '«ما أصغر خطوة تسليم وعمل متوازن تجربها هذا الأسبوع؟»', ok: true, fb: 'إتقان كامل! خطوة صغيرة محددة ومرتبطة بوعي العميل نفسه.' },
          { l: '«غيّر نمط حياتك بالكامل من الغد.»', ok: false, fb: 'هدف ضخم وغير واقعي يولّد تسويفاً وإحباطاً.' },
          { l: '«سأعطيك 5 تمارين جاهزة تلتزم بها يومياً.»', ok: false, fb: 'تحويل الجلسة لتوجيه يُضعف ملكية العميل لخطته.' }
        ]}
      ],
      observer: [
        { scene: 'سمعت الكوتش يقول: «لا تقلق، ربنا يختبرك فقط اصبر».', q: 'ما أدق ملاحظة للمراقب الصامت؟', opts: [
          { l: 'ممتاز — تذكير روحي مباشر وفي محله.', ok: false, fb: 'انتبه: فرض معنى جاهز يغلق مساحة التعبير عن الألم.' },
          { l: 'ظهر فخ الوعظ؛ يحتاج الكوتش للاستئذان والعودة لسؤال مفتوح.', ok: true, fb: 'دقيق! المراقب الواعي يلتقط التحول من الاستكشاف إلى التوجيه.' },
          { l: 'أقاطع الجلسة فوراً وأصحح الكوتش أمام العميل.', ok: false, fb: 'المراقب صامت تماماً أثناء الجلسة ويشارك ملاحظاته في وقت التقييم.' }
        ]},
        { scene: 'لاحظت أن العميل قال «أعرف الصواب لكن أؤجله دائماً».', q: 'ماذا تدوّن في بطاقة المراقبة؟', opts: [
          { l: 'إشارة واضحة لفجوة بين الباطن والظاهر تستحق الاستكشاف.', ok: true, fb: 'ملاحظة ذهبية! هذه إحدى العلامات الثلاث للصراع الداخلي.' },
          { l: 'العميل غير جاد ويجب إنهاء الجلسة.', ok: false, fb: 'حكم مسبق يتعارض مع عقلية الكوتش.' },
          { l: 'تجاهل العبارة لأنها ليست خطة عمل.', ok: false, fb: 'تجاهل الإشارة يفوّت جذر التعطل الحقيقي.' }
        ]},
        { scene: 'حان وقت التغذية الراجعة (3 دقائق).', q: 'بأي أسلوب تقدّم ملاحظتك للكوتش؟', opts: [
          { l: 'تبدأ بنقد كل الأخطاء بسرعة قبل انتهاء الوقت.', ok: false, fb: 'النقد الحاد يرفع الدفاعية ويقلل التعلم.' },
          { l: 'تذكر أقوى سؤال أولاً ثم نقطة تطوير واحدة محددة بلطف.', ok: true, fb: 'ممتاز! توازن مهني يدعم ثقة الكوتش ونموه.' },
          { l: 'تكتفي بقول «أداء رائع» دون ملاحظات محددة.', ok: false, fb: 'المجاملة العامة لا تبني مهارة عملية.' }
        ]}
      ],
      client: [
        { scene: 'تأمل هذا السؤال: «لو نظرت لهذا القلق كرسالة، ما القيمة التي يطلب حمايتها؟»', q: 'ما الشعور أو الإدراك الأقرب لتجربتك الحقيقية؟', opts: [
          { l: 'أحمي شعوري بالأمان والاستقرار وأحمله وحدي.', ok: true, fb: 'وعي عميق! رؤية الاحتياج خلف القلق تفتح باب التوكل.' },
          { l: 'أريد حلاً سحرياً يخفي الشعور فوراً.', ok: false, fb: 'الرغبة في الإخفاء السريع تمنعك من سماع رسالة الشعور.' },
          { l: 'لا أعرف، فقط أريد قائمة مهام.', ok: false, fb: 'القفز للمهام قبل الوعي يعيد نفس دائرة الضغط.' }
        ]},
        { scene: 'بعد الصمت الداعم، ماذا لاحظت في جسدك؟', q: 'اختر الاستجابة الأصدق الآن:', opts: [
          { l: 'خفّ توتر الصدر قليلاً عندما لم يُحكم عليّ.', ok: true, fb: 'جميل! الأمان النفسي والحضور يهدّئان الجهاز العصبي.' },
          { l: 'شعرت أنني يجب أن أُرضي الكوتش بإجابة مثالية.', ok: false, fb: 'ملاحظة مهمة لمشاركتها بصراحة؛ العميل لا يُمتحن.' },
          { l: 'انشغلت بتجهيز العذر القادم.', ok: false, fb: 'التأمل الداخلي يبدأ بالتوقف عن التبرير.' }
        ]},
        { scene: 'الختام: خطوتك الصغيرة المرتبطة بعادة.', q: 'أي صياغة أكثر واقعية؟', opts: [
          { l: '«بعد صلاة العصر: 5 دقائق بلا موبايل لكتابة نعمة وتفويض هم اليوم.»', ok: true, fb: 'ممتازة! محددة، صغيرة لا تفشل، ومرتبطة بعادة ثابتة.' },
          { l: '«سأكون هادئاً دائماً من الغد.»', ok: false, fb: 'عامة جداً ولا تقاس عملياً.' },
          { l: '«سأقرأ 4 كتب خلال أسبوع.»', ok: false, fb: 'مجهدة وقد تُعيد الشعور بالتقصير.' }
        ]}
      ]
    } : {
      coach: [
        { scene: 'Client: "I say I trust Allah, yet I can\'t sleep and micromanage every detail so I won\'t fail."', q: 'Which Ihsan coaching question fits best now?', opts: [
          { l: '"Build a tighter daily checklist so you feel in control."', ok: false, fb: 'Surface fix feeding hyper-control rather than resolving the gap.' },
          { l: '"Provision is written — stop worrying right now."', ok: false, fb: 'Preaching trap that closes down emotional exploration.' },
          { l: '"After taking your practical steps, what makes surrendering the rest feel hard right now?"', ok: true, fb: 'Spot on! Bridges practical effort with Tawakkul gently.' }
        ]},
        { scene: 'The client pauses quietly for 4 seconds, visibly moved.', q: 'What does a present coach do?', opts: [
          { l: 'Fill the silence immediately with a new question.', ok: false, fb: 'Discomfort with silence cuts off emerging insight.' },
          { l: 'Hold 5 seconds of grounded silence for reflection.', ok: true, fb: 'Masterful! Golden silence unlocks deeper self-awareness.' },
          { l: 'Reassure quickly: "Everyone feels that way."', ok: false, fb: 'Premature reassurance bypasses the client\'s lived moment.' }
        ]},
        { scene: 'Client: "I think I\'m terrified of losing everything I built."', q: 'Choose the strongest closing step question:', opts: [
          { l: '"What tiny balanced act of effort + surrender can you practice this week?"', ok: true, fb: 'Excellent! Specific, small, and client-owned.' },
          { l: '"Overhaul your entire schedule starting tomorrow."', ok: false, fb: 'Too big — invites procrastination.' },
          { l: '"Here are 5 daily tasks I want you to complete."', ok: false, fb: 'Directive advice weakens client ownership.' }
        ]}
      ],
      observer: [
        { scene: 'You hear the coach say: "Don\'t worry, God is testing you — just be patient."', q: 'Best Silent Observer note?', opts: [
          { l: '"Great — timely spiritual reminder."', ok: false, fb: 'Imposing meaning shuts down the client\'s emotional expression.' },
          { l: '"Preaching trap appeared; suggest asking permission + open inquiry."', ok: true, fb: 'Accurate! Spots the shift from inquiry to directing.' },
          { l: '"Interrupt immediately and correct the coach."', ok: false, fb: 'Observers stay completely silent until debrief.' }
        ]},
        { scene: 'The client says: "I know what I should do, yet I keep avoiding it."', q: 'What do you capture on your scorecard?', opts: [
          { l: '"Clear Inner-Outer gap cue worth exploring gently."', ok: true, fb: 'Golden observation — one of the 3 conflict signs.' },
          { l: '"Client lacks commitment."', ok: false, fb: 'Judgmental label against coaching mindset.' },
          { l: '"Ignore it and focus only on tasks."', ok: false, fb: 'Misses the root of the stuck pattern.' }
        ]},
        { scene: 'Debrief window begins (3 min).', q: 'How do you deliver feedback?', opts: [
          { l: 'List every mistake quickly before time runs out.', ok: false, fb: 'Heavy critique triggers defensiveness.' },
          { l: 'Lead with the strongest question + one gentle growth edge.', ok: true, fb: 'Balanced, supportive ICF-aligned feedback.' },
          { l: 'Just say "Great job!" with no specifics.', ok: false, fb: 'Vague praise doesn\'t grow skill.' }
        ]}
      ],
      client: [
        { scene: 'Reflect on: "If this anxiety were protecting a core value, what would it be?"', q: 'Which reflection feels most honest?', opts: [
          { l: '"I\'m trying to protect safety all by myself."', ok: true, fb: 'Deep clarity! Naming the need opens space for Tawakkul.' },
          { l: '"I just want a quick trick to stop feeling it."', ok: false, fb: 'Quick suppression blocks the deeper message.' },
          { l: '"Skip feelings and give me a checklist."', ok: false, fb: 'Rushing to tasks often repeats the stress cycle.' }
        ]},
        { scene: 'After calm silence, what shifts inside?', q: 'Pick the truest response:', opts: [
          { l: '"My chest softens slightly when I feel unjudged."', ok: true, fb: 'Psychological safety and presence regulate the nervous system.' },
          { l: '"I must give the coach the perfect answer."', ok: false, fb: 'Worth naming openly — coaching is not an exam.' },
          { l: '"I start rehearsing excuses."', ok: false, fb: 'Awareness begins when we pause defending.' }
        ]},
        { scene: 'Closing: tiny habit-anchored micro-step.', q: 'Which commitment sticks best?', opts: [
          { l: '"After Asr prayer: 5 phone-free minutes to note 1 blessing & surrender today\'s worry."', ok: true, fb: 'Specific, tiny, habit-anchored, and sustainable.' },
          { l: '"Be calm all the time starting tomorrow."', ok: false, fb: 'Too vague to measure or sustain.' },
          { l: '"Read 4 books this week."', ok: false, fb: 'Overwhelming and risks guilt.' }
        ]}
      ]
    };
    const roleTurns = simTurnsData[simRole] || simTurnsData.coach;
    const curTurn = roleTurns[Math.min(simTurn, roleTurns.length - 1)];
    const simKey = `${simRole}-${simTurn}`;
    const simPicked = simAnswers[simKey];
    let simScore = 0;
    roleTurns.forEach((tr, ti) => {
      const pIdx = simAnswers[`${simRole}-${ti}`];
      if (pIdx !== undefined && tr.opts[pIdx] && tr.opts[pIdx].ok) simScore += 1;
    });

    // Live 20-Min Room Phase Calculations (1200s total)
    const elapsedSec = Math.max(0, 1200 - state.s3TriadSec);
    const pctDone = Math.min(100, Math.round((elapsedSec / 1200) * 100));
    const phaseText = state.s3TriadSec > 300
      ? (ar ? 'المرحلة 1 (0–15 د): جلسة الكوتشنج والعميل' : 'Phase 1 (0–15m): Live Coaching Dialogue')
      : (state.s3TriadSec > 120
        ? (ar ? 'المرحلة 2 (15–18 د): ملاحظات المراقب الصامت' : 'Phase 2 (15–18m): Silent Observer Feedback')
        : (ar ? 'المرحلة 3 (18–20 د): استخلاص الدروس والختام' : 'Phase 3 (18–20m): Joint Debrief & Wrap-up'));
    const mm = String(Math.floor(state.s3TriadSec / 60)).padStart(2, '0');
    const ss = String(state.s3TriadSec % 60).padStart(2, '0');
    const obsCount = [0, 1, 2, 3].filter((i) => Boolean(state.s3ObsChecks[String(i)])).length;
    const autoInsight = obsCount === 4
      ? (ar ? 'أداء متكامل: حافظ الكوتش على الحضور وعدم الوعظ مع التقاط الفجوة وفتح وعي العميل.' : 'Strong mastery: Coach held presence without preaching, spotted the gap, and sparked insight.')
      : (obsCount >= 2
        ? (ar ? 'أداء جيد مع فرصة تطوير: راجع المعيار غير المحدّد أعلاه ليكون التركيز الأول في الجولة القادمة.' : 'Solid round with 1–2 growth edges: prioritize the unchecked item(s) in the next triad round.')
        : (ar ? 'بداية تدريبية: جرّب استخدام السؤال الافتتاحي للمنزلة مع صمت 5 ثوانٍ بعد إجابة العميل.' : 'Warm-up round: lean on the station starter prompt and hold 5s golden silence after replies.'));

    return `
      <div class="stack-lg animate-fade-in">
        ${hero(DATA, state, 3, d.heroTitle, d.heroSub)}
        <section class="card stack-md">
          <div class="row-between" style="gap:10px;flex-wrap:wrap;">
            <div><h2 class="h2">${d.triadTitle}</h2><p class="muted small" style="margin:4px 0 0;">${d.triadSub}</p></div>
            <div class="row-wrap" style="gap:6px;">
              <button type="button" data-action="setS3TriadMode" data-arg="sim" class="btn ${triadMode === 'sim' ? 'btn-dark' : 'btn-cream'}">🎭 ${ar ? 'محاكاة تفاعلية' : 'Interactive Simulator'}</button>
              <button type="button" data-action="setS3TriadMode" data-arg="room" class="btn ${triadMode === 'room' ? 'btn-dark' : 'btn-cream'}">⏱️ ${ar ? 'غرفة التدريب (20 د)' : '20-Min Live Room'}</button>
            </div>
          </div>

          <div class="dark-card row-between" style="gap:10px;flex-wrap:wrap;">
            <div class="row-wrap" style="gap:8px;">
              <span class="small text-gold-lt" style="font-weight:800;">${ar ? 'المنزلة المعيّنة:' : 'Assigned Station:'}</span>
              <span class="badge" style="background:var(--gold-royal);color:#FFF;font-size:13px;padding:5px 12px;">✦ ${curStation.name}</span>
            </div>
            <div class="row-wrap" style="gap:6px;">
              <select class="select admin-quick-select" data-change-action="setS3Station" aria-label="Station">
                ${stList.map((s, i) => `<option value="${i}" ${stIdx === i ? 'selected' : ''}>${s.name}</option>`).join('')}
              </select>
              <button type="button" data-action="spinTriadStation" class="btn btn-gold">🎲 ${ar ? 'منزلة عشوائية' : 'Random'}</button>
            </div>
          </div>

          ${triadMode === 'sim' ? `
            <div class="stack-md">
              <div class="row-between" style="flex-wrap:wrap;gap:8px;">
                <div class="row-wrap" style="gap:6px;">
                  <button type="button" data-action="setS3SimRole" data-arg="coach" class="btn ${simRole === 'coach' ? 'btn-dark' : 'btn-cream'}">1. ${ar ? 'دور الكوتش' : 'Coach'}</button>
                  <button type="button" data-action="setS3SimRole" data-arg="client" class="btn ${simRole === 'client' ? 'btn-dark' : 'btn-cream'}">2. ${ar ? 'دور العميل' : 'Client'}</button>
                  <button type="button" data-action="setS3SimRole" data-arg="observer" class="btn ${simRole === 'observer' ? 'btn-dark' : 'btn-cream'}">3. ${ar ? 'المراقب الصامت' : 'Silent Observer'}</button>
                </div>
                <span class="badge badge-emerald">${ar ? 'النتيجة:' : 'Score:'} ${simScore} / 3</span>
              </div>

              <div class="stepper-row">
                ${[0, 1, 2].map((ti) => `
                  <button type="button" data-action="setS3SimTurn" data-arg="${ti}"
                    class="btn ${simTurn === ti ? 'btn-gold' : (simAnswers[`${simRole}-${ti}`] !== undefined ? 'btn-emerald' : 'btn-cream')}"
                    style="flex:1;">${ar ? `الجولة ${ti + 1}` : `Turn ${ti + 1}`}</button>
                `).join('')}
              </div>

              <div class="subcard stack-sm">
                <div class="gold-card small" style="font-weight:800;">${curTurn.scene}</div>
                <div class="h3">${curTurn.q}</div>
                <div class="stack-sm">
                  ${curTurn.opts.map((opt, oi) => {
                    const chosen = simPicked === oi;
                    const cls = simPicked !== undefined
                      ? (chosen ? (opt.ok ? 'btn-emerald' : 'btn-rose') : (opt.ok ? 'btn-dashed-hint' : 'btn-cream'))
                      : 'btn-cream';
                    return `
                      <button type="button" data-action="answerS3Sim" data-arg="${oi}"
                        class="btn ${cls}" style="justify-content:flex-start;text-align:start;padding:12px 14px;">
                        ${opt.l}
                      </button>
                    `;
                  }).join('')}
                </div>
                ${simPicked !== undefined && curTurn.opts[simPicked] ? `
                  <div class="${curTurn.opts[simPicked].ok ? 'panel-emerald' : 'panel-rose'} small stack-sm animate-fade-in">
                    <strong>${curTurn.opts[simPicked].ok ? (ar ? '✓ اختيار مهني دقيق' : '✓ Skillful Choice') : (ar ? '✕ تنبيه مهني' : '✕ Coaching Alert')}</strong>
                    <div>${curTurn.opts[simPicked].fb}</div>
                  </div>
                ` : ''}
                <div class="row-between">
                  <button type="button" data-action="resetS3Sim" class="btn">${ar ? 'إعادة المحاكاة' : 'Reset Simulator'}</button>
                  ${simTurn < 2 ? `<button type="button" data-action="setS3SimTurn" data-arg="${simTurn + 1}" class="btn btn-dark">${ar ? 'الجولة التالية ←' : 'Next Turn →'}</button>` : ''}
                </div>
              </div>
            </div>
          ` : `
            <div class="stack-md">
              <div class="subcard stack-sm">
                <div class="row-between" style="flex-wrap:wrap;gap:8px;">
                  <strong class="small">${phaseText}</strong>
                  <div class="row-wrap" style="gap:6px;">
                    <span id="triad-clock" class="badge badge-dark font-en" style="font-size:15px;padding:6px 14px;">${mm}:${ss}</span>
                    <button type="button" data-action="toggleTriadTimer" class="btn btn-dark">${state.s3TriadRunning ? (ar ? 'إيقاف' : 'Pause') : (ar ? 'ابدأ' : 'Start')}</button>
                    <button type="button" data-action="resetTriadTimer" class="btn btn-cream">${ar ? 'إعادة' : 'Reset'}</button>
                  </div>
                </div>
                <div class="triad-phase-track">
                  <div class="triad-phase-fill" style="width:${pctDone}%;"></div>
                </div>
                <div class="row-between small muted">
                  <span>0:00 — ${ar ? 'جلسة كوتشنج (15 د)' : 'Coaching (15m)'}</span>
                  <span>15:00 — ${ar ? 'المراقب (3 د)' : 'Observer (3m)'}</span>
                  <span>18:00 — ${ar ? 'ختام (2 د)' : 'Debrief (2m)'}</span>
                </div>
              </div>

              <div class="grid grid-3 items-stretch">
                <div class="subcard stack-sm">
                  <h3 class="h3">1. ${ar ? 'الكوتش (Coach)' : 'Coach'}</h3>
                  <div class="gold-card small" style="font-weight:700;">${pb.coachQ}</div>
                  <p class="muted small" style="margin:0;">${ar ? 'استأذن أولاً، التزم بصمت 5 ثوانٍ، وتجنب الوعظ المباشر.' : 'Ask permission first, hold 5s silence, and avoid preaching.'}</p>
                </div>
                <div class="subcard stack-sm">
                  <h3 class="h3">2. ${ar ? 'العميل (Client)' : 'Client'}</h3>
                  <p class="small" style="margin:0;font-weight:700;">${pb.clientBrief}</p>
                  <p class="muted small" style="margin:0;">${ar ? 'يمكنك مشاركة موقف حقيقي مشابه تشعر فيه بفجوة بين الباطن والظاهر.' : 'Or bring a real lived situation where an inner-outer gap shows up.'}</p>
                </div>
                <div class="dark-card stack-sm">
                  <h3 class="h3 text-gold-lt">3. ${ar ? 'المراقب الصامت' : 'Silent Observer'}</h3>
                  <div class="small" style="color:rgba(255,255,255,0.85);">${pb.obsWatch}</div>
                  ${d.triadObsLabels.map((lbl, i) => `
                    <label class="row-wrap small" style="cursor:pointer;">
                      <input type="checkbox" ${state.s3ObsChecks[String(i)] ? 'checked' : ''} data-action="toggleS3Obs" data-arg="${i}" />
                      <span>${lbl}</span>
                    </label>
                  `).join('')}
                </div>
              </div>

              <div class="subcard stack-sm">
                <div class="row-between">
                  <h3 class="h3">${ar ? 'بطاقة ملاحظات المراقب الصامت + الملخص الذكي' : 'Observer Scorecard Notes & Auto-Insight'}</h3>
                  <button type="button" data-action="copyS3ObsNotes" class="btn">📋 ${ar ? 'نسخ التقييم' : 'Copy Notes'}</button>
                </div>
                <div class="grid grid-3">
                  <input class="input" type="text" value="${esc(state.s3ObsNotes.bestQ || '')}" data-input-action="setS3ObsNote" data-arg="bestQ" placeholder="${ar ? 'أقوى سؤال أثّر في العميل...' : 'Most impactful question...'}" />
                  <input class="input" type="text" value="${esc(state.s3ObsNotes.gap || '')}" data-input-action="setS3ObsNote" data-arg="gap" placeholder="${ar ? 'أين ظهرت الفجوة؟' : 'Where did the gap appear?'}" />
                  <input class="input" type="text" value="${esc(state.s3ObsNotes.shift || '')}" data-input-action="setS3ObsNote" data-arg="shift" placeholder="${ar ? 'ما الذي اكتشفه العميل؟' : 'What did the client discover?'}" />
                </div>
                <div class="panel-emerald small" style="font-weight:700;">
                  ✦ ${ar ? `ملخص ذكي تلقائي (${obsCount}/4 معايير):` : `Auto Debrief Insight (${obsCount}/4 criteria):`} ${autoInsight}
                </div>
              </div>
            </div>
          `}
        </section>
      </div>
    `;
  }

  // =========================================================================
  // SESSION 4
  // =========================================================================
  function getS4StationSpokes(DATA, lang) {
    return DATA.stationsRef[lang].map((s) => ({ key: s.key, label: s.name, short: s.short }));
  }

  function getS4ValueSpokes(lang) {
    const ar = lang === 'ar';
    return [
      { key: 'sabr', label: ar ? 'الصبر' : 'Patience' },
      { key: 'gratitude', label: ar ? 'الامتنان' : 'Gratitude' },
      { key: 'husn', label: ar ? 'حسن الظن' : 'Good Opinion' },
      { key: 'rahmah', label: ar ? 'الرحمة' : 'Compassion' },
      { key: 'presence', label: ar ? 'الحضور' : 'Presence' },
      { key: 'say', label: ar ? 'السعي' : 'Striving' }
    ];
  }

  function renderSession4(DATA, state) {
    const ar = state.lang === 'ar';
    const d = DATA.s4[state.lang];
    const mod = state.activeModule;

    if (mod === 1) {
      const spokes = getS4StationSpokes(DATA, state.lang);
      const sorted = [...spokes].map((s) => Object.assign({}, s, { val: state.s4Stations[s.key] })).sort((a, b) => b.val - a.val);
      const top = sorted[0], low = sorted[sorted.length - 1];

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 4, d.heroTitle, d.heroSub, d.heroChips)}
          <section class="card stack-md">
            <div class="row-between">
              <div><h2 class="h2">${d.w7Title}</h2><p class="muted small" style="margin:4px 0 0;">${d.w7Sub}</p></div>
              <div class="row-wrap no-print">
                <button type="button" data-action="downloadS4Wheel" data-arg="7" class="btn btn-dark">⬇ ${ar ? 'تحميل PNG' : 'Download PNG'}</button>
                <button type="button" data-action="printPage" class="btn btn-cream">🖨️ ${DATA.ui[state.lang].printBtn}</button>
              </div>
            </div>
            <div class="gold-card small" style="text-align:center;font-weight:700;">${d.scaleNote}</div>
            <div class="grid grid-12 items-center">
              <div class="col-6 stack-sm">
                ${spokes.map((sp) => `
                  <div class="subcard" style="padding:10px 14px;">
                    <div class="row-between small" style="font-weight:800;">
                      <span>${sp.label}</span>
                      <span id="s4st-${sp.key}" class="text-gold">${state.s4Stations[sp.key]}</span>
                    </div>
                    <div class="muted" style="font-size:11px;margin:2px 0 6px;">${sp.short}</div>
                    <input type="range" min="1" max="10" value="${state.s4Stations[sp.key]}" data-input-action="updateS4Station" data-arg="${sp.key}" />
                  </div>
                `).join('')}
              </div>
              <div class="col-6 stack-sm" style="align-items:center;">
                <div class="subcard" style="display:flex;justify-content:center;width:100%;">
                  <canvas id="stations7-canvas" width="440" height="440" data-wheel-kind="7" style="max-width:100%;height:auto;cursor:pointer;"></canvas>
                </div>
                <div class="small muted">${ar ? '💡 اضغط مباشرة على الشريحة في العجلة لتحديد الدرجة (1–10)' : '💡 Click directly inside any wedge ring (1–10) to paint'}</div>
              </div>
            </div>

            <!-- Dated Snapshot & Comparison Controls -->
            <div class="subcard stack-sm no-print">
              <div class="h3">${d.snapTitle}</div>
              <div class="grid grid-3">
                <input id="snap7-label" class="input" type="text" placeholder="${d.snapPlaceholder}" />
                <button type="button" data-action="saveS4Snapshot" data-arg="7" class="btn btn-gold">${d.snapSaveBtn}</button>
                <select class="select" data-change-action="setS4Compare" data-arg="7">
                  <option value="">${d.snapNone}</option>
                  ${(state.s4Snapshots7 || []).map((s) => `<option value="${esc(s.id)}" ${state.s4Compare7Id === s.id ? 'selected' : ''}>${esc(s.label)} (${esc(s.date)})</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="grid grid-2">
              <div class="panel-emerald small"><strong>${ar ? 'الأقوى:' : 'Strongest:'}</strong> ${top.label} (${top.val}/10)</div>
              <div class="gold-card small"><strong class="text-gold">${ar ? 'الفرصة (+1 نقطة):' : 'Focus (+1 Point):'}</strong> ${low.label} (${low.val}/10)</div>
            </div>
          </section>

          <section class="card stack-md coach-only">
            <h2 class="h2">${d.nuanceTitle}</h2>
            <div class="grid grid-2 items-stretch">
              ${d.nuanceCards.map((c) => `
                <div class="subcard stack-sm">
                  <h3 class="h3 text-gold">${c.t}</h3>
                  <p class="muted small" style="margin:0;">${c.d}</p>
                </div>
              `).join('')}
            </div>
            <h3 class="h3">${d.extraQsTitle}</h3>
            <div class="grid grid-2">
              ${d.extraQs.map((q) => `<div class="gold-card small" style="font-weight:700;">• ${q}</div>`).join('')}
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 2) {
      const spokes = getS4ValueSpokes(state.lang);
      const alerts = [];
      if (state.s4Values.say >= 8 && (state.s4Values.presence <= 5 || state.s4Values.gratitude <= 5)) {
        alerts.push(ar ? 'تنبيه توازن: السعي العالي جداً غالباً يكون على حساب الحضور والامتنان.' : 'Balance Alert: Very high Striving often drains Presence and Gratitude.');
      }
      if (state.s4Values.husn >= 8 && state.s4Values.say <= 4) {
        alerts.push(ar ? 'سؤال كوتشنج دقيق: حسن الظن العالي مع سعي منخفض — «حسن الظن ده بيحركك ولا بيريّحك؟»' : 'Coaching Prompt: High Good Opinion with low Striving — "Is this trust moving you to act, or only comforting you?"');
      }

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 4, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <div class="row-between">
              <div><h2 class="h2">${d.w6Title}</h2><p class="muted small" style="margin:4px 0 0;">${d.w6Sub}</p></div>
              <div class="row-wrap no-print">
                <button type="button" data-action="downloadS4Wheel" data-arg="6" class="btn btn-dark">⬇ ${ar ? 'تحميل PNG' : 'Download PNG'}</button>
                <button type="button" data-action="printPage" class="btn btn-cream">🖨️ ${DATA.ui[state.lang].printBtn}</button>
              </div>
            </div>
            <div class="grid grid-12 items-center">
              <div class="col-6 stack-sm">
                ${spokes.map((sp) => `
                  <div class="subcard" style="padding:10px 14px;">
                    <div class="row-between small" style="font-weight:800;margin-bottom:6px;">
                      <span>${sp.label}</span>
                      <span id="s4vl-${sp.key}" class="text-gold">${state.s4Values[sp.key]}</span>
                    </div>
                    <input type="range" min="1" max="10" value="${state.s4Values[sp.key]}" data-input-action="updateS4Value" data-arg="${sp.key}" />
                  </div>
                `).join('')}
              </div>
              <div class="col-6 stack-sm" style="align-items:center;">
                <div class="subcard" style="display:flex;justify-content:center;width:100%;">
                  <canvas id="values6-canvas" width="440" height="440" data-wheel-kind="6" style="max-width:100%;height:auto;cursor:pointer;"></canvas>
                </div>
                <div class="small muted">${ar ? '💡 اضغط مباشرة على الشريحة في العجلة لتحديد الدرجة (1–10)' : '💡 Click directly inside any wedge ring (1–10) to paint'}</div>
              </div>
            </div>
            ${alerts.length ? `<div class="panel-amber small" style="font-weight:700;">${alerts.map((a) => `<div>✦ ${a}</div>`).join('')}</div>` : ''}

            <div class="subcard stack-sm no-print">
              <div class="h3">${d.snapTitle}</div>
              <div class="grid grid-3">
                <input id="snap6-label" class="input" type="text" placeholder="${d.snapPlaceholder}" />
                <button type="button" data-action="saveS4Snapshot" data-arg="6" class="btn btn-gold">${d.snapSaveBtn}</button>
                <select class="select" data-change-action="setS4Compare" data-arg="6">
                  <option value="">${d.snapNone}</option>
                  ${(state.s4Snapshots6 || []).map((s) => `<option value="${esc(s.id)}" ${state.s4Compare6Id === s.id ? 'selected' : ''}>${esc(s.label)} (${esc(s.date)})</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="grid grid-2 coach-only">
              ${d.w6Notes.map((n) => `<div class="gold-card small" style="font-weight:700;">✦ ${n}</div>`).join('')}
            </div>
          </section>
        </div>
      `;
    }

    // Module 3: Playbook & Weekly Micro-Step Builder
    const stList = DATA.stationsRef[state.lang];
    return `
      <div class="stack-lg animate-fade-in">
        ${hero(DATA, state, 4, d.heroTitle, d.heroSub)}
        <section class="card stack-md">
          <h2 class="h2">${d.playbookTitle}</h2>
          <div class="grid grid-2 items-start">
            ${d.playbookCards.map((c, i) => {
              const open = Boolean(state.s4OpenCards[String(i)]);
              return `
                <div class="${open ? 'card' : 'subcard'}" style="padding:0;border-radius:16px;">
                  <button type="button" data-action="toggleS4Card" data-arg="${i}"
                    style="width:100%;padding:14px 16px;background:transparent;border:0;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:13.5px;color:var(--slate-dark);text-align:start;">
                    <span>${c.t}</span><span class="text-gold">${open ? '−' : '+'}</span>
                  </button>
                  ${open ? `<ul class="small muted animate-fade-in" style="margin:0;padding:12px 18px 16px;border-top:1px solid var(--card-border);">${c.items.map((it) => `<li style="margin-bottom:5px;">${it}</li>`).join('')}</ul>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="card stack-md">
          <div class="row-between">
            <div><h2 class="h2">${d.microTitle}</h2><p class="muted small" style="margin:4px 0 0;">${d.microSub}</p></div>
            <div class="row-wrap no-print">
              <button type="button" data-action="copyMicroStep" class="btn btn-dark">📋 ${ar ? 'نسخ بطاقة الالتزام' : 'Copy Card'}</button>
              <button type="button" data-action="printPage" class="btn btn-cream">🖨️ ${DATA.ui[state.lang].printBtn}</button>
            </div>
          </div>
          <div class="grid grid-4">
            <select class="select" data-change-action="setMicroField" data-arg="s4MicroStation">
              ${stList.map((s) => `<option value="${s.key}" ${state.s4MicroStation === s.key ? 'selected' : ''}>${s.name}</option>`).join('')}
            </select>
            <input class="input" type="text" value="${esc(state.s4MicroStep)}" data-input-action="setMicroField" data-arg="s4MicroStep" placeholder="${ar ? 'الخطوة الصغيرة (مثال: 15 د بلا موبايل)' : 'Tiny step (e.g., 15m phone-free)'}" />
            <input class="input" type="text" value="${esc(state.s4MicroWhen)}" data-input-action="setMicroField" data-arg="s4MicroWhen" placeholder="${ar ? 'متى وأين؟ (مثال: البيت ساعة العودة)' : 'When & where?'}" />
            <input class="input" type="text" value="${esc(state.s4MicroHabit)}" data-input-action="setMicroField" data-arg="s4MicroHabit" placeholder="${ar ? 'ربط بعادة (مثال: بعد صلاة العصر)' : 'Anchor habit (e.g., after Asr)'}" />
          </div>
        </section>
      </div>
    `;
  }

  // =========================================================================
  // SESSION 5
  // =========================================================================
  function renderSession5(DATA, state) {
    const ar = state.lang === 'ar';
    const d = DATA.s5[state.lang];
    const mod = state.activeModule;

    if (mod === 1) {
      const g = d.xrayGoals[state.s5GoalIdx];
      const v = state.s5XrayVal;
      const stage = v < 35 ? { lbl: ar ? 'منازل الأنا (خوف/سيطرة)' : 'Ego Station (Fear/Control)', motive: g.egoMotive, q: g.egoQ, cls: 'panel-rose' }
        : (v < 70 ? { lbl: ar ? 'عتبة التحوّل الداخلي' : 'Threshold of Inner Shift', motive: ar ? 'مراجعة النية ومصدر السعي' : 'Examining intention & source of drive', q: g.midQ, cls: 'panel-amber' }
        : { lbl: ar ? '✦ منازل الروح (يقين وتوكل)' : '✦ Soul Station (Yaqin & Tawakkul)', motive: g.soulMotive, q: g.soulQ, cls: 'dark-card' });

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 5, d.heroTitle, d.heroSub, d.heroChips)}
          <section class="card stack-md">
            <div><h2 class="h2">${d.xrayTitle}</h2><p class="muted small" style="margin:4px 0 0;">${d.xraySub}</p></div>
            <div class="row-wrap">
              ${d.xrayGoals.map((x, i) => `
                <button type="button" data-action="setS5Goal" data-arg="${i}"
                  class="btn ${state.s5GoalIdx === i ? 'btn-dark' : 'btn-cream'}">${x.name}</button>
              `).join('')}
            </div>
            <div class="subcard stack-sm">
              <div class="row-between small" style="font-weight:800;">
                <span style="color:#9F1239;">${ar ? 'الأنا (خوف / مقارنة)' : 'Ego (Fear / Control)'}</span>
                <span class="text-gold">${v}%</span>
                <span style="color:#047857;">${ar ? '✦ الروح (يقين / محبة)' : '✦ Soul (Yaqin / Love)'}</span>
              </div>
              <input type="range" min="0" max="100" value="${v}" data-input-action="setS5Xray" />
              <div class="${stage.cls} stack-sm">
                <div class="small" style="font-weight:800;">${stage.lbl}</div>
                <div class="small"><strong>${ar ? 'الدافع:' : 'Motive:'}</strong> ${stage.motive}</div>
                <div style="font-weight:800;font-size:13.5px;">💬 ${stage.q}</div>
              </div>
            </div>
          </section>

          <section class="card stack-md">
            <h2 class="h2">${d.flipTitle}</h2>
            <div class="grid grid-3">
              ${d.flipCards.map((c, i) => {
                const fl = Boolean(state.s5Flipped[String(i)]);
                return `
                  <button type="button" data-action="toggleS5Flip" data-arg="${i}" class="flip-card ${fl ? 'is-flipped' : ''}">
                    <div class="flip-inner">
                      <div class="flip-face flip-front">
                        <span class="small muted" style="font-weight:800;">${ar ? 'السؤال الخارجي (اضغط ↻)' : 'External Question (Flip ↻)'}</span>
                        <div style="font-weight:800;font-size:14px;">${c.ext}</div>
                      </div>
                      <div class="flip-face flip-back">
                        <span class="small text-gold-lt" style="font-weight:800;">✦ ${ar ? 'السؤال الروحي الداخلي' : 'Deep Soul Question'}</span>
                        <div style="font-weight:800;font-size:14px;">${c.int}</div>
                      </div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="gold-card stack-sm">
              <div class="h3">${d.inner4Title}</div>
              <div class="row-wrap">${d.inner4.map((x) => `<span class="badge badge-dark">${x}</span>`).join('')}</div>
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 2) {
      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 5, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <h2 class="h2">${ar ? 'منازل الروح مقابل منازل الأنا' : '7 Stations of the Soul vs. 4 Stations of the Ego'}</h2>
            <div class="grid grid-2 items-stretch">
              <div class="dark-card stack-sm">
                <h3 class="h3 text-gold-lt">✦ ${ar ? 'منازل الروح (7 منازل)' : '7 Stations of the Soul'}</h3>
                <div class="row-wrap">${DATA.stationsRef[state.lang].map((s) => `<span class="badge badge-dark">${s.name}</span>`).join('')}</div>
              </div>
              <div class="panel-rose stack-sm">
                <h3 class="h3" style="color:#9F1239;">✕ ${ar ? 'منازل الأنا (4 منازل)' : '4 Stations of the Ego'}</h3>
                <div class="row-wrap">${(ar ? ['الخوف', 'المقارنة', 'السيطرة', 'إثبات الذات'] : ['Fear', 'Comparison', 'Control', 'Self-Proving']).map((x) => `<span class="badge">${x}</span>`).join('')}</div>
              </div>
            </div>
            <h2 class="h2">${d.guideTitle}</h2>
            <div class="grid grid-3 items-stretch">
              ${d.guideCards.map((g) => `
                <div class="subcard stack-sm">
                  <h3 class="h3 text-gold">${g.t}</h3>
                  <ul class="small muted" style="margin:0;padding-inline-start:18px;">${g.items.map((it) => `<li style="margin-bottom:5px;">${it}</li>`).join('')}</ul>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      `;
    }

    const suf = d.sufItems[state.s5SufferingIdx];
    const jStep = d.journeySteps[state.s5JourneyIdx];
    return `
      <div class="stack-lg animate-fade-in">
        ${hero(DATA, state, 5, d.heroTitle, d.heroSub)}
        <section class="card stack-md">
          <h2 class="h2">${d.sufTitle}</h2>
          <div class="grid grid-3 items-stretch">
            ${d.sufItems.map((s, i) => `
              <button type="button" data-action="setS5Suf" data-arg="${i}"
                class="btn ${state.s5SufferingIdx === i ? 'btn-dark' : 'btn-cream'}"
                style="flex-direction:column;align-items:flex-start;text-align:start;padding:16px;height:100%;">
                <span class="small text-gold-lt">${s.from}</span>
                <span style="font-weight:800;font-size:15px;">← ${s.to}</span>
              </button>
            `).join('')}
          </div>
          <div class="gold-card small" style="font-weight:700;">✦ ${suf.note}</div>

          <div class="svg-stage">
            <svg viewBox="0 0 700 108" width="100%" style="min-width:540px;height:auto;" xmlns="http://www.w3.org/2000/svg">
              <line x1="50" y1="42" x2="650" y2="42" stroke="#334E56" stroke-width="3"/>
              ${(() => {
                const actIdx = Number(state.s5JourneyIdx || 0);
                const startX = ar ? 650 : 50;
                const activeEndX = ar ? 650 - actIdx * 100 : 50 + actIdx * 100;
                return `<line x1="${startX}" y1="42" x2="${activeEndX}" y2="42" stroke="#E5C985" stroke-width="3.5"/>`;
              })()}
              ${d.journeySteps.map((st, i) => {
                const cx = ar ? 650 - i * 100 : 50 + i * 100;
                const act = state.s5JourneyIdx === i;
                const passed = i < state.s5JourneyIdx;
                return `
                  <g data-action="setS5Journey" data-arg="${i}" style="cursor:pointer;">
                    <circle cx="${cx}" cy="42" r="${act ? 23 : 18}" fill="${i === 6 ? '#B38E44' : (act ? '#2D7E79' : (passed ? '#1F5C59' : '#26363D'))}" stroke="#E5C985" stroke-width="${act ? 2.6 : 1.4}"/>
                    <text x="${cx}" y="46" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800">${i + 1}</text>
                    <text x="${cx}" y="86" text-anchor="middle" fill="${act || i === 6 ? '#E5C985' : '#FFFFFF'}" font-size="11.2" font-weight="700">${st.name}</text>
                  </g>
                `;
              }).join('')}
            </svg>
          </div>
          <div class="subcard row-between">
            <span class="h3 text-gold">${jStep.name}</span>
            <span class="muted small" style="font-weight:700;">${jStep.prompt}</span>
          </div>
          <div class="dark-card" style="text-align:center;font-weight:800;">✦ ${d.ultimateGoal}</div>
        </section>
      </div>
    `;
  }

  global.Session2_5View = {
    renderSession2,
    renderSession3,
    renderSession4,
    renderSession5,
    getS4StationSpokes,
    getS4ValueSpokes
  };
})(window);
