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
            <svg viewBox="0 0 660 110" width="100%" style="min-width:520px;height:auto;" xmlns="http://www.w3.org/2000/svg">
              <rect x="10" y="18" width="175" height="72" rx="16" fill="#26363D" stroke="#B38E44" stroke-width="1.8"/>
              <text x="97" y="48" text-anchor="middle" fill="#E5C985" font-size="13" font-weight="800">${ar ? '1. القيم (Values)' : '1. Values'}</text>
              <text x="97" y="68" text-anchor="middle" fill="#FFFFFF" font-size="10">${ar ? 'المبادئ المهمة في حياتي' : 'Core life principles'}</text>
              <path d="M192 54 L232 54" stroke="#E5C985" stroke-width="2.5" stroke-linecap="round"/>
              <polygon points="236,54 226,48 226,60" fill="#E5C985"/>
              <rect x="242" y="18" width="175" height="72" rx="16" fill="#26363D" stroke="#B38E44" stroke-width="1.8"/>
              <text x="329" y="48" text-anchor="middle" fill="#E5C985" font-size="13" font-weight="800">${ar ? '2. المعتقدات (Beliefs)' : '2. Beliefs'}</text>
              <text x="329" y="68" text-anchor="middle" fill="#FFFFFF" font-size="10">${ar ? 'تفسيري للأحداث وتوقعاتي' : 'Interpretations & convictions'}</text>
              <path d="M424 54 L464 54" stroke="#E5C985" stroke-width="2.5" stroke-linecap="round"/>
              <polygon points="468,54 458,48 458,60" fill="#E5C985"/>
              <rect x="474" y="18" width="176" height="72" rx="16" fill="#B38E44"/>
              <text x="562" y="48" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="800">${ar ? '3. السلوك والمشاعر' : '3. Behavior & Feelings'}</text>
              <text x="562" y="68" text-anchor="middle" fill="#1E2C32" font-size="10" font-weight="700">${ar ? '«أنا عند ظن عبدي بي»' : '"I am as My servant thinks"'}</text>
            </svg>
          </div>
          <div class="grid grid-3 items-stretch">
            ${d.qaCards.map((c) => `
              <div class="subcard stack-sm">
                <h3 class="h3 text-gold">${c.q}</h3>
                <p class="muted small" style="margin:0;">${c.a}</p>
              </div>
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
              <svg viewBox="0 0 640 190" width="100%" style="min-width:480px;height:auto;" xmlns="http://www.w3.org/2000/svg">
                ${[
                  { i: 0, x: 20, y: 125, l: 'G' },
                  { i: 1, x: 175, y: 92, l: 'R' },
                  { i: 2, x: 330, y: 58, l: 'O' },
                  { i: 3, x: 485, y: 24, l: 'W' }
                ].map((st) => {
                  const act = state.s3GrowStage === st.i;
                  return `
                    <g data-action="setS3GrowStage" data-arg="${st.i}" style="cursor:pointer;">
                      <rect x="${st.x}" y="${st.y}" width="138" height="48" rx="14" fill="${act ? '#B38E44' : '#26363D'}" stroke="#E5C985" stroke-width="${act ? '2.2' : '1.2'}"/>
                      <circle cx="${st.x + 24}" cy="${st.y + 24}" r="14" fill="#1E2C32"/>
                      <text x="${st.x + 24}" y="${st.y + 28}" text-anchor="middle" fill="#E5C985" font-size="12" font-weight="800">${st.l}</text>
                      <text x="${st.x + 86}" y="${st.y + 28}" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800">${d.growStages[st.i].short}</text>
                    </g>
                  `;
                }).join('')}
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
                  <h3 class="h3">${ar ? 'عجلة الحياة التفاعلية لاستكشاف الرضا والتسليم (ص 22)' : 'Live Wheel of Life for Rida & Taslim (p. 22)'}</h3>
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
      const gapPx = g * 12;
      const msg = g >= 7
        ? (ar ? 'فجوة واسعة ← صراع داخلي مرتفع؛ التقوى هي المراقبة الدائمة لله التي تضيق الفجوة بين الباطن والظاهر.' : 'Wide Gap → High inner conflict; Taqwa brings Inner and Outer into one direction.')
        : (g >= 4
          ? (ar ? 'فجوة متوسطة ← وعي متنامٍ؛ خطوة صادقة تضيق المسافة بين القول والفعل.' : 'Moderate Gap → Growing awareness; one honest step narrows the gap.')
          : (ar ? 'فجوة ضيقة ← صدق واتساق وبداية السكينة والسلام النفسي.' : 'Narrow Gap → Congruence, honesty, and inner Sakinah.'));
      const signCount = Object.values(state.s3GapSigns).filter(Boolean).length;

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 3, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <h2 class="h2">${d.gapTitle}</h2>
            <div class="svg-stage">
              <svg viewBox="0 0 600 120" width="100%" style="min-width:460px;height:auto;" xmlns="http://www.w3.org/2000/svg">
                <rect x="${Math.max(12, 130 - gapPx)}" y="24" width="160" height="72" rx="14" fill="#26363D" stroke="#56A39B" stroke-width="1.8"/>
                <text x="${Math.max(92, 210 - gapPx)}" y="54" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="800">${ar ? 'الباطن' : 'Inner Self'}</text>
                <text x="${Math.max(92, 210 - gapPx)}" y="74" text-anchor="middle" fill="#E5C985" font-size="9.5">${ar ? 'قناعات • نوايا • قيم' : 'Beliefs • Intentions'}</text>
                <rect x="${Math.min(428, 310 + gapPx)}" y="24" width="160" height="72" rx="14" fill="#26363D" stroke="#B38E44" stroke-width="1.8"/>
                <text x="${Math.min(508, 390 + gapPx)}" y="54" text-anchor="middle" fill="#FFFFFF" font-size="13" font-weight="800">${ar ? 'الظاهر' : 'Outer Action'}</text>
                <text x="${Math.min(508, 390 + gapPx)}" y="74" text-anchor="middle" fill="#E5C985" font-size="9.5">${ar ? 'سلوك • كلام • اختيارات' : 'Speech • Choices'}</text>
                <text x="300" y="64" text-anchor="middle" fill="${g >= 7 ? '#FCA5A5' : '#E5C985'}" font-size="11" font-weight="800">${ar ? 'التقوى تضيق الفجوة' : 'Taqwa Closes Gap'}</text>
              </svg>
            </div>
            <div class="subcard stack-sm">
              <div class="row-between small" style="font-weight:800;">
                <span>${ar ? 'اسحب لتجربة اتساع الفجوة أو ضيقها:' : 'Slide to test Gap width:'}</span>
                <span class="text-gold">${g} / 10</span>
              </div>
              <input type="range" min="1" max="10" value="${g}" data-input-action="setS3Gap" />
              <div class="${g >= 7 ? 'panel-rose' : (g >= 4 ? 'panel-amber' : 'panel-emerald')} small" style="font-weight:700;">${msg}</div>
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

    // Module 4: 20-Minute Triad Practice Studio
    const stList = DATA.stationsRef[state.lang];
    const phaseText = state.s3TriadSec > 300
      ? (ar ? 'المرحلة 1: جلسة الكوتشنج والعميل (15 دقيقة)' : 'Phase 1: Live Coaching Dialogue (15 min)')
      : (ar ? 'المرحلة 2: تغذية راجعة من المراقب الصامت (5 دقائق)' : 'Phase 2: Observer Debrief (5 min)');
    const mm = String(Math.floor(state.s3TriadSec / 60)).padStart(2, '0');
    const ss = String(state.s3TriadSec % 60).padStart(2, '0');

    return `
      <div class="stack-lg animate-fade-in">
        ${hero(DATA, state, 3, d.heroTitle, d.heroSub)}
        <section class="card stack-md">
          <div class="row-between">
            <div><h2 class="h2">${d.triadTitle}</h2><p class="muted small" style="margin:4px 0 0;">${d.triadSub}</p></div>
            <div class="row-wrap">
              <button type="button" data-action="spinTriadStation" class="btn btn-gold">🎲 ${ar ? 'تعيين منزلة عشوائية' : 'Spin Station'}</button>
              <span id="triad-clock" class="badge badge-dark font-en" style="font-size:15px;padding:8px 14px;">${mm}:${ss}</span>
              <button type="button" data-action="toggleTriadTimer" class="btn btn-dark">${state.s3TriadRunning ? (ar ? 'إيقاف' : 'Pause') : (ar ? 'ابدأ' : 'Start')}</button>
              <button type="button" data-action="resetTriadTimer" class="btn btn-cream">↺</button>
            </div>
          </div>
          <div class="dark-card row-between">
            <div>
              <div class="small" style="color:rgba(255,255,255,0.75);">${phaseText}</div>
              <div class="small text-gold-lt" style="font-weight:800;margin-top:2px;">${ar ? 'المنزلة المعيّنة للغرفة:' : 'Assigned Station:'}</div>
            </div>
            <span class="badge" style="background:var(--gold-royal);color:#FFF;font-size:14px;padding:6px 14px;">✦ ${stList[state.s3AssignedStation].name}</span>
          </div>
          <div class="grid grid-3 items-stretch">
            <div class="subcard stack-sm">
              <h3 class="h3">1. ${ar ? 'الكوتش (Coach)' : 'Coach'}</h3>
              <p class="muted small" style="margin:0;">${ar ? 'يطرح أسئلة كوتشنج حول المنزلة دون وعظ.' : 'Asks open questions on the assigned station without preaching.'}</p>
            </div>
            <div class="subcard stack-sm">
              <h3 class="h3">2. ${ar ? 'العميل (Client)' : 'Client'}</h3>
              <p class="muted small" style="margin:0;">${ar ? 'يتحدث عن تجربته الحقيقية وأين الفجوة بين باطنه وظاهره.' : 'Shares lived experience with the station and any inner-outer gap.'}</p>
            </div>
            <div class="dark-card stack-sm">
              <h3 class="h3 text-gold-lt">3. ${ar ? 'المراقب الصامت (لا يتكلم تماماً)' : 'Silent Observer (No Speaking)'}</h3>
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
              <h3 class="h3">${ar ? 'بطاقة ملاحظات المراقب الصامت' : 'Silent Observer Scorecard Notes'}</h3>
              <button type="button" data-action="copyS3ObsNotes" class="btn">📋 ${ar ? 'نسخ التقييم' : 'Copy Notes'}</button>
            </div>
            <div class="grid grid-3">
              <input class="input" type="text" value="${esc(state.s3ObsNotes.bestQ || '')}" data-input-action="setS3ObsNote" data-arg="bestQ" placeholder="${ar ? 'أقوى سؤال أثّر في العميل...' : 'Most impactful question...'}" />
              <input class="input" type="text" value="${esc(state.s3ObsNotes.gap || '')}" data-input-action="setS3ObsNote" data-arg="gap" placeholder="${ar ? 'أين ظهرت الفجوة؟' : 'Where did the gap appear?'}" />
              <input class="input" type="text" value="${esc(state.s3ObsNotes.shift || '')}" data-input-action="setS3ObsNote" data-arg="shift" placeholder="${ar ? 'ما الذي اكتشفه العميل؟' : 'What did the client discover?'}" />
            </div>
          </div>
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
            <h2 class="h2">${ar ? 'منازل الروح مقابل منازل الأنا (ص 47)' : '7 Stations of the Soul vs. 4 Stations of the Ego (p. 47)'}</h2>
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
            <svg viewBox="0 0 700 104" width="100%" style="min-width:540px;height:auto;" xmlns="http://www.w3.org/2000/svg">
              <line x1="50" y1="42" x2="650" y2="42" stroke="#4DA19B" stroke-width="2.5"/>
              ${d.journeySteps.map((st, i) => {
                const cx = 50 + i * 100;
                const act = state.s5JourneyIdx === i;
                return `
                  <g data-action="setS5Journey" data-arg="${i}" style="cursor:pointer;">
                    <circle cx="${cx}" cy="42" r="${act ? 22 : 18}" fill="${i === 6 ? '#B38E44' : (act ? '#2D7E79' : '#26363D')}" stroke="#E5C985" stroke-width="${act ? 2.5 : 1.4}"/>
                    <text x="${cx}" y="46" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800">${i + 1}</text>
                    <text x="${cx}" y="84" text-anchor="middle" fill="${act || i === 6 ? '#E5C985' : '#FFFFFF'}" font-size="11" font-weight="700">${st.name}</text>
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
