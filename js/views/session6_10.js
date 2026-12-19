(function (global) {
  'use strict';

  const esc = (v) => global.Security.escapeHTML(v);
  const hero = (DATA, state, n, t, s, c) => global.ViewHelpers.renderSessionHero(DATA, state, n, t, s, c);

  // =========================================================================
  // SESSION 6
  // =========================================================================
  function renderSession6(DATA, state) {
    const ar = state.lang === 'ar';
    const d = DATA.s6[state.lang];
    const mod = state.activeModule;

    if (mod === 1) {
      const cur = d.perma[state.s6PermaIdx];
      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 6, d.heroTitle, d.heroSub, d.heroChips)}
          <section class="card stack-md">
            <h2 class="h2">${d.whyTitle}</h2>
            <div class="grid grid-2 items-stretch">
              <div class="subcard stack-sm"><div class="h3 text-gold">${ar ? 'ما هو الامتنان؟' : 'What is Gratitude?'}</div><p class="muted small" style="margin:0;">${d.whyDef}</p></div>
              <div class="gold-card stack-sm"><div class="h3">${ar ? 'لماذا نحتاج إليه؟' : 'Why Do We Need It?'}</div><p class="muted small" style="margin:0;">${d.whyNeed}</p></div>
            </div>
          </section>

          <section class="card stack-md">
            <h2 class="h2">${d.permaTitle}</h2>
            <div class="svg-stage">${global.SvgDiagrams.renderPermaGearsSVG(d.perma, state.s6PermaIdx)}</div>
            <div class="dark-card stack-sm">
              <div class="row-between">
                <h3 style="margin:0;color:#FFF;">${cur.k} — ${cur.t}</h3>
                <span class="badge badge-dark">✦ ${cur.st}</span>
              </div>
              <p style="margin:0;color:rgba(255,255,255,0.9);font-size:0.9rem;">${cur.d}</p>
              <div class="font-quran text-gold-lt" style="font-size:1.05rem;font-weight:700;">${cur.ayah}</div>
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 2) {
      const demoDone = Object.values(state.s6DemoChecks).filter(Boolean).length;
      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 6, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <h2 class="h2">${d.pillarsTitle}</h2>
            <div class="grid grid-3 items-stretch">
              ${d.pillars.map((p, i) => `
                <div class="subcard stack-sm" style="justify-content:space-between;">
                  <div class="stack-sm">
                    <span class="badge">0${i + 1}</span>
                    <h3 class="h3">${p.lvl}</h3>
                    <p class="muted small" style="margin:0;">${p.appear}</p>
                  </div>
                  <div class="dark-card small" style="padding:12px;color:var(--gold-light);font-weight:700;">${p.q}</div>
                </div>
              `).join('')}
            </div>
          </section>

          <section class="card stack-md coach-only">
            <div class="row-between">
              <h2 class="h2">${d.demoTitle}</h2>
              <span class="badge badge-dark">${demoDone} / ${d.demoItems.length}</span>
            </div>
            <div class="stack-sm">
              ${d.demoItems.map((it, i) => `
                <label class="subcard row-wrap" style="padding:12px 14px;cursor:pointer;font-size:13px;font-weight:700;">
                  <input type="checkbox" ${state.s6DemoChecks[String(i)] ? 'checked' : ''} data-action="toggleS6Demo" data-arg="${i}" />
                  <span>${it}</span>
                </label>
              `).join('')}
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 3) {
      const c = d.cases[state.s6CaseIdx];
      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 6, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <h2 class="h2">${d.casesTitle}</h2>
            <div class="row-wrap">
              ${d.cases.map((x, i) => `
                <button type="button" data-action="setS6Case" data-arg="${i}"
                  class="btn ${state.s6CaseIdx === i ? 'btn-dark' : 'btn-cream'}">${x.t}</button>
              `).join('')}
            </div>
            <div class="subcard stack-sm">
              <h3 class="h3">${c.t}</h3>
              <p class="muted small" style="margin:0;">${c.desc}</p>
              <div class="gold-card small"><strong>${ar ? 'لماذا الامتنان مناسب؟' : 'Why Gratitude Fits:'}</strong> ${c.why}</div>
              <div class="dark-card small text-gold-lt" style="font-weight:800;">💬 ${c.q}</div>
              ${c.warn ? `<div class="panel-rose small" style="font-weight:800;">⚠️ ${c.warn}</div>` : ''}
            </div>
          </section>

          <section class="card stack-md">
            <div class="row-between">
              <h2 class="h2">${d.powerfulQsTitle}</h2>
              <button type="button" data-action="copyList" data-arg="s6PowerfulQs" class="btn">📋 ${ar ? 'نسخ الأسئلة' : 'Copy Questions'}</button>
            </div>
            <div class="grid grid-2">
              ${d.powerfulQs.map((q) => `<div class="gold-card small" style="font-weight:700;">✦ ${q}</div>`).join('')}
            </div>
            <div class="panel-rose stack-sm coach-only">
              <h3 class="h3" style="color:#9F1239;">⚠️ ${d.cautionsTitle}</h3>
              <div class="grid grid-2">
                ${d.cautions.map((ca) => `<div class="small"><strong>• ${ca.t}:</strong> ${ca.d}</div>`).join('')}
              </div>
            </div>
          </section>
        </div>
      `;
    }

    // Module 4: 6-Step Guide + Gratitude Balance Worksheet + Live PERMA Chart
    const curStep = d.steps6[state.s6StepIdx];
    const permaCounts = { P: 0, E: 0, R: 0, M: 0, A: 0 };
    state.s6Worksheet.forEach((r) => {
      if (r.blessing && r.blessing.trim()) permaCounts[r.perma] = (permaCounts[r.perma] || 0) + 1;
    });

    return `
      <div class="stack-lg animate-fade-in">
        ${hero(DATA, state, 6, d.heroTitle, d.heroSub)}
        <section class="card stack-md coach-only">
          <h2 class="h2">${d.stepsTitle}</h2>
          <div class="row-wrap">
            ${d.steps6.map((s, i) => `
              <button type="button" data-action="setS6Step" data-arg="${i}"
                class="btn ${state.s6StepIdx === i ? 'btn-dark' : 'btn-cream'}">${s.t}</button>
            `).join('')}
          </div>
          <div class="gold-card stack-sm">
            <div class="h3">${curStep.t}</div>
            <p class="small" style="margin:0;font-weight:700;">${curStep.d}</p>
          </div>
        </section>

        <section class="card stack-md">
          <div class="row-between">
            <div>
              <h2 class="h2">${ar ? 'ورقة ميزان الامتنان (3 نعم + PERMA)' : 'Gratitude Balance Worksheet (3 Blessings + PERMA)'}</h2>
              <p class="muted small" style="margin:4px 0 0;">${ar ? 'تُحفظ تلقائياً في متصفحك مع رسم بياني لأركان PERMA التي تغذيها نعمك:' : 'Auto-saved locally with a live chart of which PERMA pillars your blessings nourish:'}</p>
            </div>
            <div class="row-wrap no-print">
              <button type="button" data-action="copyGratitude" class="btn btn-dark">📋 ${ar ? 'نسخ الملخص' : 'Copy Summary'}</button>
              <button type="button" data-action="printPage" class="btn btn-cream">🖨️ ${DATA.ui[state.lang].printBtn}</button>
            </div>
          </div>

          <div class="stack-sm">
            ${state.s6Worksheet.map((row, i) => `
              <div class="subcard grid grid-4" style="gap:8px;padding:12px;">
                <input class="input" type="text" value="${esc(row.blessing)}" data-input-action="setS6Row" data-arg="${i}" data-arg2="blessing" placeholder="${ar ? `${i + 1}. النعمة` : `${i + 1}. Blessing`}" />
                <input class="input" type="text" value="${esc(row.heart)}" data-input-action="setS6Row" data-arg="${i}" data-arg2="heart" placeholder="${ar ? 'قلبي: ليه حصلت؟' : 'Heart: Why?'}" />
                <input class="input" type="text" value="${esc(row.tongue)}" data-input-action="setS6Row" data-arg="${i}" data-arg2="tongue" placeholder="${ar ? 'لساني: شكرت مين؟' : 'Tongue: Thanked whom?'}" />
                <div class="row-wrap" style="gap:6px;flex-wrap:nowrap;">
                  <input class="input" type="text" value="${esc(row.limbs)}" data-input-action="setS6Row" data-arg="${i}" data-arg2="limbs" placeholder="${ar ? 'جوارحي: هعمل إيه؟' : 'Limbs: Action?'}" />
                  <select class="select" style="width:92px;" data-change-action="setS6Row" data-arg="${i}" data-arg2="perma">
                    ${['P', 'E', 'R', 'M', 'A'].map((p) => `<option value="${p}" ${row.perma === p ? 'selected' : ''}>${p}</option>`).join('')}
                  </select>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="subcard stack-sm">
            <div class="h3">${ar ? 'مؤشر تغذية أركان PERMA' : 'PERMA Nourishment Bar'}</div>
            <div id="perma-bars" class="grid" style="grid-template-columns:repeat(5,1fr);gap:10px;">
              ${['P', 'E', 'R', 'M', 'A'].map((k) => {
                const cnt = permaCounts[k];
                const pct = Math.round((cnt / 3) * 100);
                return `
                  <div class="card" style="padding:10px;border-radius:12px;text-align:center;">
                    <div style="font-weight:800;font-size:14px;">${k}</div>
                    <div class="bar-track" style="margin:6px 0;"><div class="bar-fill" style="width:${pct}%;"></div></div>
                    <div class="small muted">${cnt}/3</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="gold-card" style="text-align:center;font-weight:800;font-size:1rem;">✦ ${d.closingQuote}</div>
        </section>
      </div>
    `;
  }

  // =========================================================================
  // SESSION 7
  // =========================================================================
  function renderSession7(DATA, state) {
    const ar = state.lang === 'ar';
    const d = DATA.s7[state.lang];
    const mod = state.activeModule;

    if (mod === 1) {
      const promptIdx = Math.floor((60 - state.s7MedSec) / 20) % 3;
      const medR = state.s7MedRunning ? (state.s7MedSec % 8 < 4 ? 48 : 34) : 40;
      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 7, d.heroTitle, d.heroSub, d.heroChips)}
          <section class="card stack-md">
            <div class="row-between">
              <div><h2 class="h2">${d.medTitle}</h2><p class="muted small" style="margin:4px 0 0;">${d.medSub}</p></div>
              <div class="row-wrap">
                <button type="button" data-action="toggleMedTimer" class="btn btn-gold">${state.s7MedRunning ? (ar ? 'إيقاف' : 'Pause') : (ar ? 'ابدأ دقيقة حضور' : 'Start 60s Meditation')}</button>
                <button type="button" data-action="resetMedTimer" class="btn btn-cream">↺</button>
              </div>
            </div>
            <div class="dark-card row-between" style="justify-content:center;gap:24px;flex-wrap:wrap;">
              <svg viewBox="0 0 120 120" width="116" height="116">
                <circle id="med-circle" class="breath-circle" cx="60" cy="60" r="${medR}" fill="rgba(179,142,68,0.22)" stroke="#E5C985" stroke-width="2.5"/>
                <text id="med-clock" x="60" y="65" text-anchor="middle" fill="#FFFFFF" font-size="18" font-weight="800">${state.s7MedSec}s</text>
              </svg>
              <div style="max-width:360px;" class="stack-sm">
                <div id="med-prompt" class="text-gold-lt" style="font-weight:800;font-size:15px;">✦ ${d.medPrompts[promptIdx]}</div>
                <p class="small" style="margin:0;color:rgba(255,255,255,0.78);">${ar ? 'مؤقت هادئ مع جرس خفيف عند الانتهاء (عند تفعيل الصوت).' : 'Gentle presence timer with optional soft chime upon completion.'}</p>
              </div>
            </div>
          </section>

          <section class="card stack-md">
            <h2 class="h2">${ar ? 'الكفاءة رقم 5 في ICF: الحفاظ على الحضور' : 'ICF Core Competency #5: Maintains Presence'}</h2>
            <div class="grid grid-3">
              ${d.icfMarkers.map((m) => `<div class="subcard small" style="font-weight:700;">✦ ${m}</div>`).join('')}
            </div>
            <div class="dark-card stack-sm">
              <span class="badge badge-dark">✦ ${d.propheticTitle}</span>
              <p style="margin:0;font-size:0.95rem;color:rgba(255,255,255,0.94);">${d.propheticText}</p>
            </div>
            <div class="gold-card stack-sm">
              <div class="h3">${d.reflectPromptQ}</div>
              <textarea class="textarea" data-input-action="setS7ReflectNote" placeholder="${d.reflectPlaceholder}">${esc(state.s7ReflectNote)}</textarea>
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 2) {
      const presentScore = d.auditRows.reduce((a, _, i) => a + (state.s7Audit[String(i)] === 'p' ? 1 : 0), 0);
      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 7, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <div class="row-between">
              <h2 class="h2">${d.auditTitle}</h2>
              <span class="badge badge-dark">${ar ? 'مؤشر الحضور:' : 'Presence Readiness:'} ${presentScore} / ${d.auditRows.length}</span>
            </div>
            <div class="stack-sm">
              ${d.auditRows.map((r, i) => `
                <div class="subcard grid grid-12 items-center" style="gap:8px;padding:10px 12px;">
                  <div class="col-5" style="font-weight:800;font-size:12.5px;">${r[0]}</div>
                  <div class="col-7 grid grid-2" style="gap:8px;">
                    <button type="button" data-action="setS7Audit" data-arg="${i}" data-arg2="p"
                      class="btn ${state.s7Audit[String(i)] === 'p' ? 'btn-emerald' : ''}" style="justify-content:flex-start;text-align:start;">✓ ${r[1]}</button>
                    <button type="button" data-action="setS7Audit" data-arg="${i}" data-arg2="a"
                      class="btn ${state.s7Audit[String(i)] === 'a' ? 'btn-rose' : ''}" style="justify-content:flex-start;text-align:start;">✕ ${r[2]}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>

          <section class="card stack-md">
            <h2 class="h2">${d.barriersTitle}</h2>
            <div class="grid grid-3 items-stretch">
              ${d.barriers.map((b) => `
                <div class="subcard stack-sm">
                  <div class="h3 text-gold">${b.t}</div>
                  <p class="muted small" style="margin:0;">${b.d}</p>
                </div>
              `).join('')}
            </div>
            <h3 class="h3">${d.casesTitle}</h3>
            <div class="grid grid-3 items-start">
              ${d.miniCases.map((mc, i) => {
                const picked = state.s7MiniCases[String(i)];
                const ok = picked === String(mc.correctIdx);
                return `
                  <div class="subcard stack-sm">
                    <p class="small" style="margin:0;font-weight:700;">${mc.scene}</p>
                    <div class="stack-sm">
                      ${mc.opts.map((o, oi) => `
                        <button type="button" data-action="answerS7Case" data-arg="${i}" data-arg2="${oi}"
                          class="btn ${picked === String(oi) ? (oi === mc.correctIdx ? 'btn-emerald' : 'btn-rose') : ''}"
                          style="justify-content:flex-start;text-align:start;">${o}</button>
                      `).join('')}
                    </div>
                    ${picked !== undefined ? `<div class="${ok ? 'panel-emerald' : 'panel-rose'} small"><strong>${ok ? '✓' : '✕'}</strong> ${mc.fix}</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        </div>
      `;
    }

    // Module 3: Before / During / After Presence Toolkit
    const tabs = ar ? ['1. قبل الجلسة (التنفس)', '2. أثناء الجلسة (صمت 5 ثوانٍ)', '3. بعد الجلسة (مراجعة)'] : ['1. Before (Breath Pacer)', '2. During (5s Silence)', '3. After (Reflection)'];
    const phaseNames = ar ? ['شهيق (4ث)', 'حبس (2ث)', 'زفير (4ث)'] : ['Inhale (4s)', 'Hold (2s)', 'Exhale (4s)'];
    const ringDash = 176, silenceOffset = ringDash - (ringDash * (5 - state.s7SilenceSec) / 5);
    const breathR = state.s7BreathPhase === 2 ? 34 : 48;

    let body = '';
    if (state.s7ToolkitTab === 0) {
      body = `
        <div class="grid grid-12 items-center">
          <div class="col-7 stack-sm">
            ${d.preItems.map((it, i) => `
              <label class="subcard row-wrap" style="padding:12px 14px;cursor:pointer;font-size:13px;font-weight:700;">
                <input type="checkbox" ${state.s7Checklist[String(i)] ? 'checked' : ''} data-action="toggleS7Check" data-arg="${i}" />
                <span style="${state.s7Checklist[String(i)] ? 'text-decoration:line-through;opacity:0.6;' : ''}">${it}</span>
              </label>
            `).join('')}
          </div>
          <div class="col-5 dark-card stack-sm" style="align-items:center;text-align:center;">
            <svg viewBox="0 0 120 120" width="114" height="114">
              <circle id="breath-circle" class="breath-circle" cx="60" cy="60" r="${breathR}" fill="rgba(179,142,68,0.22)" stroke="#E5C985" stroke-width="2.5"/>
              <text id="breath-phase" x="60" y="56" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="800">${phaseNames[state.s7BreathPhase]}</text>
              <text id="breath-clock" x="60" y="74" text-anchor="middle" fill="#E5C985" font-size="14" font-weight="800">${state.s7BreathSec}s</text>
            </svg>
            <button type="button" data-action="toggleBreathPacer" class="btn btn-gold">
              ${state.s7BreathRunning ? (ar ? 'إيقاف التنفس' : 'Stop Pacer') : (ar ? 'ابدأ مؤقت التنفس (3 أنفاس)' : 'Start Breath Pacer')}
            </button>
          </div>
        </div>
      `;
    } else if (state.s7ToolkitTab === 1) {
      body = `
        <div class="stack-md">
          <div class="dark-card row-between">
            <div style="flex:1;min-width:220px;">
              <div class="h3 text-gold-lt">${ar ? 'مؤقت الصمت الذهبي (5 ثوانٍ)' : 'Golden 5-Second Silence Ring'}</div>
              <p class="small" style="margin:4px 0 0;color:rgba(255,255,255,0.82);">${ar ? 'بعد ما العميل يخلص كلامه، استنى 5 ثواني قبل ما ترد؛ غالباً هيكمّل بحاجة أعمق.' : 'After the client finishes speaking, wait 5 full seconds—deeper insight almost always follows.'}</p>
            </div>
            <div class="row-wrap">
              <svg viewBox="0 0 70 70" width="66" height="66">
                <circle cx="35" cy="35" r="28" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="5"/>
                <circle id="silence-ring" cx="35" cy="35" r="28" fill="none" stroke="#E5C985" stroke-width="5" stroke-dasharray="${ringDash}" stroke-dashoffset="${silenceOffset}" transform="rotate(-90 35 35)" style="transition:stroke-dashoffset 0.5s linear;"/>
                <text id="silence-clock" x="35" y="40" text-anchor="middle" fill="#FFFFFF" font-size="15" font-weight="800">${state.s7SilenceSec}s</text>
              </svg>
              <button type="button" data-action="startSilence5" class="btn btn-gold">${ar ? 'ابدأ 5 ثوانٍ' : 'Start 5s'}</button>
            </div>
          </div>
          <div class="grid grid-2">
            ${d.duringTools.map((t) => `<div class="subcard stack-sm"><div class="h3 text-gold">${t.t}</div><p class="muted small" style="margin:0;">${t.d}</p></div>`).join('')}
          </div>
        </div>
      `;
    } else {
      body = `
        <div class="stack-sm">
          <input class="input" type="text" value="${esc(state.s7Reflect.q1)}" data-input-action="setS7Reflect" data-arg="q1" placeholder="${ar ? '1. إمتى كنت حاضر أكتر؟ وإمتى غبت؟' : '1. When was I most present, and when did I drift?'}" />
          <input class="input" type="text" value="${esc(state.s7Reflect.q2)}" data-input-action="setS7Reflect" data-arg="q2" placeholder="${ar ? '2. إيه اللي سحبني؟ قلق، أو حكم، أو قصتي أنا؟' : '2. What pulled me away—anxiety, judgment, or my own story?'}" />
          <input class="input" type="text" value="${esc(state.s7Reflect.q3)}" data-input-action="setS7Reflect" data-arg="q3" placeholder="${ar ? '3. أنهي منزلة كنت محتاجها في اللحظة دي؟' : '3. Which Spiritual Station did I need most in that moment?'}" />
          <button type="button" data-action="copyS7Reflect" class="btn btn-dark" style="align-self:flex-start;">📋 ${ar ? 'نسخ مراجعة الحضور' : 'Copy Review'}</button>
        </div>
      `;
    }

    return `
      <div class="stack-lg animate-fade-in">
        ${hero(DATA, state, 7, d.heroTitle, d.heroSub)}
        <section class="card stack-md">
          <div class="row-wrap" style="border-bottom:1px solid var(--card-border);padding-bottom:14px;">
            ${tabs.map((t, i) => `
              <button type="button" data-action="setS7ToolkitTab" data-arg="${i}"
                class="btn ${state.s7ToolkitTab === i ? 'btn-dark' : 'btn-cream'}">${t}</button>
            `).join('')}
          </div>
          ${body}
        </section>
      </div>
    `;
  }

  // =========================================================================
  // SESSION 8 (COMPLETE PDF PAGES 83-114 RESTORATION)
  // =========================================================================
  function renderSession8(DATA, state) {
    const ar = state.lang === 'ar';
    const d = DATA.s8[state.lang];
    const mod = state.activeModule;
    const stations = DATA.stationsRef[state.lang];

    if (mod === 1) {
      const layer = d.iceLayers[state.s8IceLayer];
      const lensQ = d.lensQs[state.s8LensStation];
      const weakStation = stations.find((s) => s.key === state.s8NetWeak) || stations[2];
      const rootCounts = {};
      (state.s8NetLinks || []).forEach((l) => { rootCounts[l.from] = (rootCounts[l.from] || 0) + 1; });
      const topRootKey = Object.keys(rootCounts).sort((a, b) => rootCounts[b] - rootCounts[a])[0];
      const topRoot = stations.find((s) => s.key === topRootKey);

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 8, d.heroTitle, d.heroSub, d.heroChips)}
          <section class="card stack-md">
            <div><h2 class="h2">${d.iceTitle}</h2><p class="muted small" style="margin:4px 0 0;">${d.iceSub}</p></div>
            <div class="grid grid-12 items-center">
              <div class="col-7 svg-stage" style="display:flex;justify-content:center;">
                ${global.SvgDiagrams.renderIceberg8SVG(state.s8IceLayer, state.lang)}
              </div>
              <div class="col-5 stack-sm">
                ${d.iceLayers.map((l, i) => `
                  <button type="button" data-action="setS8IceLayer" data-arg="${i}"
                    class="btn ${state.s8IceLayer === i ? 'btn-dark' : 'btn-cream'}" style="justify-content:flex-start;text-align:start;">${l.t}</button>
                `).join('')}
                <div class="gold-card small" style="font-weight:700;">${layer.d}</div>
              </div>
            </div>
          </section>

          <section class="card stack-md">
            <h2 class="h2">${d.lensTitle}</h2>
            <div class="row-wrap">
              ${d.lensDilemmas.map((dl, i) => `
                <button type="button" data-action="setS8LensDilemma" data-arg="${i}"
                  class="btn ${state.s8LensDilemma === i ? 'btn-dark' : 'btn-cream'}">${dl}</button>
              `).join('')}
            </div>
            <div class="row-wrap">
              ${d.lensQs.map((ln, i) => `
                <button type="button" data-action="setS8LensStation" data-arg="${i}"
                  class="btn ${state.s8LensStation === i ? 'btn-gold' : 'btn-cream'}">${ln.st}</button>
              `).join('')}
            </div>
            <div class="dark-card stack-sm">
              <div class="small text-gold-lt" style="font-weight:800;">${d.lensDilemmas[state.s8LensDilemma]} • ${lensQ.st}</div>
              <div style="font-weight:800;font-size:15px;">✦ ${lensQ.q}</div>
            </div>
            <div class="grid grid-3">
              ${d.lensRules.map((r) => `<div class="subcard small" style="font-weight:700;">• ${r}</div>`).join('')}
            </div>
            <div class="gold-card small" style="font-weight:800;">${d.lensClosing}</div>
          </section>

          <!-- Network of Stations Causal Insight Engine -->
          ${(() => {
            const rootCounts = {};
            (state.s8NetLinks || []).forEach((l) => {
              rootCounts[l.from] = (rootCounts[l.from] || 0) + 1;
            });
            const rankedRoots = Object.keys(rootCounts)
              .map((k) => ({ key: k, st: stations.find((s) => s.key === k), count: rootCounts[k] }))
              .filter((x) => x.st)
              .sort((a, b) => b.count - a.count);
            const activeTop = rankedRoots[0] || null;
            const totalLinks = (state.s8NetLinks || []).length || 1;
            const rootGuides = ar ? {
              taqwa: {
                why: 'التقوى تضبط البوصلة اليومية وتنهي التشتت بين القول والفعل، فتخفف الصراع الداخلي وترفع السكينة.',
                q: '«ما الاختيار الواحد الذي لو حسمته بمراقبة الله اليوم لهدأت بقية دوائر حياتك؟»',
                habit: 'قبل أي قرار مهم لمدة 7 أيام: توقف 10 ثوانٍ واسأل «هل يرضي هذا الله ويريح ضميري؟»'
              },
              tawakkul: {
                why: 'التوكل يفصل بين جهدك (في يدك) وبين النتيجة (بيد الله)، فيحرر الجهاز العصبي من عبء السيطرة المطلقة.',
                q: '«أي جزء من هذا الأمر تبذل فيه وسعك فعلاً، وأي جزء حان وقت تفويضه لتدبير الله؟»',
                habit: 'اكتب يومياً سطراً في «خانة سعيي» وسطرين في «خانة تدبير الله» قبل النوم.'
              },
              rida: {
                why: 'الرضا يوقف المقاومة الداخلية لما حدث بالفعل، فيُعيد الطاقة المستنزفة للتركيز على السعي الهادئ.',
                q: '«لو توقفت عن محاربة ما مضى ليوم واحد فقط، ما المساحة الجديدة التي ستظهر في قلبك؟»',
                habit: 'كل مساء: دوّن نعمة واحدة وسط الظرف الصعب دون مقارنة بأحد.'
              },
              yaqin: {
                why: 'اليقين هو الجذر الأعمق؛ حين تثق بوعد الله ولطفه الخفي يسهل الرضا، ويخفّ القلق، وتنضبط ردود الأفعال.',
                q: '«ما الوعد الإلهي أو الدليل من حياتك السابقة الذي يذكّرك أن الله لم يتركك يوماً؟»',
                habit: 'اقرأ آية طمأنينة واحدة ببطء يومياً ودوّن معناها في موقف تعيشه الآن.'
              },
              taslim: {
                why: 'التسليم يخفف قبضة الخوف على المجهول؛ هو لا يعني الاستسلام العاجز بل تفويض الحكمة العليا مع استمرار السعي.',
                q: '«ما الذي تخشى حدوثه لو خفّفت قبضة التحكم 20% وأسلمت الأمر لحكمة الله؟»',
                habit: 'بعد صلاة العشاء: دعاء تسليم قصير «يا رب أدّيتُ وسعي والباقي في تدبيرك».'
              },
              mahabbah: {
                why: 'محبة الله تحوّل الطاعة والتسليم من «واجب ثقيل» إلى «قرب وشوق»، فترتفع الطمأنينة وتذوب قسوة اللوم.',
                q: '«كيف سيتغيّر شعورك تجاه هذا التحدي لو نظرت إليه من زاوية محبة الله لك لا التهديد؟»',
                habit: 'خصص 5 دقائق يومياً لمناجاة الله بحب وشكر فقط دون أي طلبات.'
              },
              ubudiyyah: {
                why: 'العبودية تعيد الإنسان لحجمه المطمئن وتُنهي وهم حمل الكون وحده؛ فتتوحّد الغاية والعمل في معنى واحد.',
                q: '«كيف يصبح هذا الموقف اليومي نفسه عبادةً تقرّبك من الله بدلاً من أن يستنزفك؟»',
                habit: 'جدّد النية بصوت هادئ في بداية عملك اليوم: «يا رب اجعل سعيي خالصاً ونافعاً».'
              }
            } : {
              taqwa: {
                why: 'Taqwa aligns daily choices with inner values, resolving self-conflict and restoring grounded integrity.',
                q: '"Which single choice, honored mindfully before Allah today, would calm the rest of your week?"',
                habit: 'Before key decisions for 7 days: pause 10 seconds and ask "Does this align with Allah and my conscience?"'
              },
              tawakkul: {
                why: 'Tawakkul separates your effort (in your hands) from the outcome (in Allah\'s), lifting hyper-control anxiety.',
                q: '"Which part is genuinely within your hands, and which part is ready to be entrusted to Allah?"',
                habit: 'Each night write 1 line under "My Effort" and 2 lines under "Entrusted to Allah".'
              },
              rida: {
                why: 'Rida stops draining inner resistance against what already occurred, freeing energy for calm action.',
                q: '"If you stopped fighting what already happened for one day, what relief would appear?"',
                habit: 'Each evening note 1 real mercy present inside a hard situation — zero comparison.'
              },
              yaqin: {
                why: 'Yaqin is the deepest root: certainty in Allah\'s gentle wisdom softens fear and lifts Rida and Taslim together.',
                q: '"What divine promise or past proof reminds you that Allah has never abandoned you?"',
                habit: 'Slowly reflect on 1 verse of reassurance daily and link it to a real choice today.'
              },
              taslim: {
                why: 'Taslim loosens the grip over the unknown — not passive apathy, but trusting Higher Wisdom alongside effort.',
                q: '"What do you fear would happen if you loosened control by 20% and trusted Allah\'s wisdom?"',
                habit: 'After Isha prayer: brief surrender Dua — "O Allah, I did my part; I entrust the rest to You."'
              },
              mahabbah: {
                why: 'Love of Allah transforms surrender from heavy duty into warmth, softening harsh guilt and loneliness.',
                q: '"How would this trial feel if you viewed it through Allah\'s love rather than fear?"',
                habit: 'Spend 5 quiet minutes daily expressing gratitude and love in Dua with zero requests.'
              },
              ubudiyyah: {
                why: 'Ubudiyyah frees you from pretending to carry the universe alone, uniting daily work with higher meaning.',
                q: '"How can this everyday responsibility become worship that grounds you instead of draining you?"',
                habit: 'Renew one quiet sentence of intention before beginning work each morning.'
              }
            };
            const topGuide = activeTop ? rootGuides[activeTop.key] : rootGuides[state.s8NetWeak] || rootGuides.yaqin;
            const netPresets = ar ? [
              { id: 'control', lbl: 'قلق السيطرة', weak: 'tawakkul', links: [{ from: 'yaqin', to: 'tawakkul' }, { from: 'taslim', to: 'tawakkul' }, { from: 'yaqin', to: 'rida' }] },
              { id: 'guilt', lbl: 'كمالية وذنب مستمر', weak: 'rida', links: [{ from: 'mahabbah', to: 'rida' }, { from: 'yaqin', to: 'mahabbah' }, { from: 'mahabbah', to: 'taslim' }] },
              { id: 'dry', lbl: 'فتور وبعد روحي', weak: 'ubudiyyah', links: [{ from: 'taqwa', to: 'ubudiyyah' }, { from: 'mahabbah', to: 'ubudiyyah' }, { from: 'yaqin', to: 'taqwa' }] }
            ] : [
              { id: 'control', lbl: 'Control & Anxiety', weak: 'tawakkul', links: [{ from: 'yaqin', to: 'tawakkul' }, { from: 'taslim', to: 'tawakkul' }, { from: 'yaqin', to: 'rida' }] },
              { id: 'guilt', lbl: 'Perfectionism & Guilt', weak: 'rida', links: [{ from: 'mahabbah', to: 'rida' }, { from: 'yaqin', to: 'mahabbah' }, { from: 'mahabbah', to: 'taslim' }] },
              { id: 'dry', lbl: 'Spiritual Dryness', weak: 'ubudiyyah', links: [{ from: 'taqwa', to: 'ubudiyyah' }, { from: 'mahabbah', to: 'ubudiyyah' }, { from: 'yaqin', to: 'taqwa' }] }
            ];
            const incomingToWeak = (state.s8NetLinks || []).filter((l) => l.to === state.s8NetWeak);

            return `
          <section class="card stack-md">
            <div class="row-between" style="flex-wrap:wrap;gap:8px;">
              <div><h2 class="h2">${d.netTitle}</h2><p class="muted small" style="margin:4px 0 0;">${d.netSub}</p></div>
              <div class="row-wrap" style="gap:6px;">
                <span class="small muted" style="font-weight:800;">${ar ? 'أنماط جاهزة:' : 'Pattern Presets:'}</span>
                ${netPresets.map((np) => `
                  <button type="button" data-action="applyS8NetPreset" data-arg="${np.id}"
                    class="btn ${state.s8NetPreset === np.id ? 'btn-dark' : 'btn-cream'}">${np.lbl}</button>
                `).join('')}
              </div>
            </div>

            <div class="grid grid-12 items-start">
              <div class="col-6 svg-stage" style="display:flex;justify-content:center;">
                ${global.SvgDiagrams.renderNetworkOfStationsSVG(stations, state.s8NetWeak, state.s8NetLinks, state.lang, rootCounts)}
              </div>
              <div class="col-6 stack-md">
                <div class="subcard stack-sm">
                  <div class="small" style="font-weight:800;">${ar ? '1. اختر المنزلة الأضعف عند العميل:' : '1. Select the weakest station:'}</div>
                  <div class="row-wrap">
                    ${stations.map((s) => `
                      <button type="button" data-action="setNetStation" data-arg="${s.key}"
                        class="btn ${state.s8NetWeak === s.key ? 'btn-rose' : 'btn-cream'}">${s.name}</button>
                    `).join('')}
                  </div>
                </div>
                <div class="subcard stack-sm">
                  <div class="small" style="font-weight:800;">${ar ? `2. أي منزلة جذرية تقوّي «${weakStation.name}»؟ (اضغط لربط/إزالة سهم):` : `2. Which root station strengthens "${weakStation.name}"? (toggle arrow):`}</div>
                  <div class="row-wrap">
                    ${stations.filter((s) => s.key !== state.s8NetWeak).map((s) => {
                      const active = incomingToWeak.some((l) => l.from === s.key);
                      const lbl = ar ? `تقوية ${s.name} ترفع ${weakStation.name}` : `${s.name} → lifts ${weakStation.name}`;
                      return `
                        <button type="button" data-action="toggleNetLink" data-arg="${s.key}" data-arg2="${state.s8NetWeak}"
                          class="btn ${active ? 'btn-gold' : ''}">${lbl}</button>
                      `;
                    }).join('')}
                  </div>
                </div>

                <!-- Live Diagnostic Insight Engine -->
                <div class="dark-card stack-sm">
                  <div class="row-between">
                    <strong class="text-gold-lt">✦ ${activeTop
                      ? (ar ? `تحليل الجذر الأعلى تأثيراً: ${activeTop.st.name} (يغذّي ${activeTop.count} منازل)` : `Top Root Leverage: ${activeTop.st.name} (feeds ${activeTop.count} links)`)
                      : (ar ? 'اختر رابطاً واحداً على الأقل لإظهار التحليل السببي' : 'Toggle a link above to reveal causal insights')}</strong>
                    <button type="button" data-action="copyRawText" data-arg="${esc(topGuide.q)}" class="btn btn-dark" style="padding:4px 10px;">📋 ${ar ? 'نسخ السؤال' : 'Copy Q'}</button>
                  </div>

                  ${rankedRoots.length > 0 ? `
                    <div class="stack-sm" style="gap:5px;">
                      ${rankedRoots.slice(0, 4).map((r) => {
                        const pct = Math.max(18, Math.round((r.count / totalLinks) * 100));
                        return `
                          <div class="net-leverage-row">
                            <span class="small" style="min-width:92px;font-weight:700;">${r.st.name}</span>
                            <div class="bar-track" style="flex:1;background:rgba(255,255,255,0.12);border-color:transparent;"><div class="bar-fill" style="width:${pct}%;"></div></div>
                            <span class="small text-gold-lt" style="font-weight:800;">+${r.count}</span>
                          </div>
                        `;
                      }).join('')}
                    </div>
                  ` : ''}

                  <div class="small" style="color:rgba(255,255,255,0.92);"><strong>${ar ? 'لماذا يحدث هذا الارتباط؟' : 'Why this link works:'}</strong> ${topGuide.why}</div>
                  <div class="gold-card small" style="color:var(--ink-main);font-weight:800;">💬 ${ar ? 'سؤال الجسر المقترح:' : 'Bridge Coaching Question:'} ${topGuide.q}</div>
                  <div class="panel-emerald small" style="font-weight:700;">🌱 ${ar ? 'عادة 7 أيام مقترحة:' : 'Targeted 7-Day Micro-Habit:'} ${topGuide.habit}</div>
                </div>
              </div>
            </div>

            <div class="grid grid-2">
              ${d.netCases.map((c) => `<div class="subcard small" style="font-weight:700;">📌 ${c}</div>`).join('')}
            </div>
          </section>
            `;
          })()}
        </div>
      `;
    }

    if (mod === 2) {
      const zoneObj = d.bodyZones.find((z) => z.id === state.s8BodyZone) || d.bodyZones[2];
      const ringDash = 176, allowOffset = ringDash - (ringDash * (state.s8LetDuration - state.s8LetSec) / state.s8LetDuration);
      const curDeck = d.decks[state.s8DeckIdx];

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 8, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <h2 class="h2">${d.bookTitle}</h2>
            <div class="grid grid-2 items-start">
              ${d.bookConcepts.map((c, i) => {
                const open = Boolean(state.s8BookOpen[String(i)]);
                return `
                  <div class="${open ? 'card' : 'subcard'}" style="padding:0;border-radius:14px;">
                    <button type="button" data-action="toggleS8Book" data-arg="${i}"
                      style="width:100%;padding:12px 14px;background:transparent;border:0;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:13px;color:var(--slate-dark);text-align:start;">
                      <span>${c.t}</span><span class="text-gold">${open ? '−' : '+'}</span>
                    </button>
                    ${open ? `<div class="small muted" style="padding:10px 14px 14px;border-top:1px solid var(--card-border);">${c.d}</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
            <div class="subcard stack-sm">
              <div class="h3">${ar ? 'محاور النقاش في مجموعات (5 محاور):' : '5 Group Discussion Themes:'}</div>
              <div class="grid grid-2">${d.bookGroups.map((g) => `<div class="card small" style="padding:10px 12px;border-radius:10px;font-weight:700;">${g}</div>`).join('')}</div>
            </div>
          </section>

          ${(() => {
            const viewMode = state.s8LetViewMode === 'all' ? 'all' : 'guided';
            const stepIdx = Math.max(0, Math.min(5, Number(state.s8LetStep || 0)));
            const bef = Number(state.s8LetIntensityBefore || 7);
            const aft = Number(state.s8LetIntensityAfter || 4);
            const delta = bef - aft;
            const liveIntensity = stepIdx >= 3 ? aft : bef;
            const emoChips = ar ? ['خوف', 'قلق', 'حزن', 'غضب', 'ذنب', 'ضيق', 'توتر'] : ['Fear', 'Anxiety', 'Grief', 'Anger', 'Guilt', 'Tightness', 'Tension'];
            const duaChips = ar ? [
              '«يا رب، هذا الشعور في صدري وأنا أسلّمه لك الآن.»',
              '«حسبي الله ونعم الوكيل، أدّيت وسعي والباقي عليك.»',
              '«اللهم أنزل السكينة على قلبي وأرني الخير الخفي.»'
            ] : [
              '"O Allah, I feel this in my chest and I surrender it to You now."',
              '"Allah is sufficient for me; I did my part and entrust the rest."',
              '"O Allah, send tranquility into my heart and show me hidden good."'
            ];
            const summaryText = ar
              ? `ملخص السماح بالرحيل: الشعور «${state.s8LetEmotion || 'غير محدد'}» في منطقة «${zoneObj.label}» • الشدة: ${bef}/10 ← ${aft}/10 (${delta > 0 ? 'أخف بـ ' + delta : (delta === 0 ? 'مستقر' : 'توضّح أكثر')}) • التسليم: ${state.s8LetSurrender || '-'} • الخطوة القادمة: ${state.s8LetNextStep || '-'}`
              : `Letting Go Summary: Feeling "${state.s8LetEmotion || 'unnamed'}" in ${zoneObj.label} • Intensity: ${bef}/10 → ${aft}/10 (${delta > 0 ? delta + ' lighter' : (delta === 0 ? 'steady' : 'clearer')}) • Surrender: ${state.s8LetSurrender || '-'} • Next Step: ${state.s8LetNextStep || '-'}`;

            return `
          <section class="card stack-md">
            <div class="row-between" style="flex-wrap:wrap;gap:8px;">
              <div>
                <h2 class="h2">${ar ? 'بروتوكول السماح بالرحيل (6 خطوات) + خريطة الجسد' : '6-Step Letting Go Protocol + Somatic Body-Map'}</h2>
                <p class="muted small" style="margin:2px 0 0;">${ar ? 'رحلة هادئة متدرجة من ملاحظة الشعور في الجسد إلى التسليم والخطوة العملية.' : 'A calm guided flow from noticing sensation in the body to surrender and one small step.'}</p>
              </div>
              <div class="row-wrap" style="gap:6px;">
                <button type="button" data-action="setS8LetViewMode" data-arg="guided" class="btn ${viewMode === 'guided' ? 'btn-dark' : 'btn-cream'}">✨ ${ar ? 'رحلة موجهة' : 'Guided Flow'}</button>
                <button type="button" data-action="setS8LetViewMode" data-arg="all" class="btn ${viewMode === 'all' ? 'btn-dark' : 'btn-cream'}">▦ ${ar ? 'عرض الـ 6 معاً' : 'All 6 Steps'}</button>
              </div>
            </div>

            <div class="grid grid-12 items-start">
              <div class="col-5 svg-stage stack-sm" style="align-items:center;text-align:center;">
                ${global.SvgDiagrams.renderSomaticBodySVG(state.s8BodyZone, state.lang, liveIntensity)}
                <div class="row-wrap" style="justify-content:center;gap:5px;">
                  ${d.bodyZones.map((bz) => `
                    <button type="button" data-action="setBodyZone" data-arg="${bz.id}"
                      class="btn ${state.s8BodyZone === bz.id ? 'btn-gold' : 'btn-dark'}" style="padding:4px 9px;font-size:11px;">${bz.label}</button>
                  `).join('')}
                </div>
                <div class="gold-card small" style="color:var(--ink-main);width:100%;">
                  <strong>${zoneObj.label}:</strong> ${zoneObj.hint}
                </div>
              </div>

              <div class="col-7 stack-md">
                ${viewMode === 'guided' ? `
                  <div class="let-stepper">
                    ${d.letSteps.map((s, i) => `
                      <button type="button" data-action="setS8LetStep" data-arg="${i}"
                        class="let-step-pill ${stepIdx === i ? 'active' : (i < stepIdx ? 'done' : '')}">
                        <span>${i + 1}</span>
                      </button>
                    `).join('')}
                  </div>

                  <div class="subcard stack-md animate-fade-in">
                    <div>
                      <span class="badge badge-gold">${ar ? `خطوة ${stepIdx + 1} من 6` : `Step ${stepIdx + 1} of 6`}</span>
                      <h3 class="h2" style="margin-top:8px;">${d.letSteps[stepIdx].t}</h3>
                      <p class="small muted" style="margin:6px 0 0;font-weight:700;font-size:13.5px;">${d.letSteps[stepIdx].q}</p>
                    </div>

                    ${stepIdx === 0 ? `
                      <div class="card stack-sm" style="padding:14px;">
                        <div class="row-between small" style="font-weight:800;">
                          <span>${ar ? 'شدة الإحساس في البداية:' : 'Starting Tension Intensity:'}</span>
                          <span class="${bef >= 7 ? 'badge badge-rose' : (bef >= 4 ? 'badge badge-gold' : 'badge badge-emerald')}">${bef} / 10</span>
                        </div>
                        <input type="range" min="1" max="10" value="${bef}" data-input-action="setS8LetBefore" />
                        <div class="small muted">${ar ? 'اضغط على موضع الشعور في خريطة الجسد بجانب الشاشة.' : 'Click the sensation hotspot on the Somatic Body Map beside this panel.'}</div>
                      </div>
                    ` : ''}

                    ${stepIdx === 1 ? `
                      <div class="stack-sm">
                        <div class="row-wrap" style="gap:6px;">
                          ${emoChips.map((em) => `
                            <button type="button" data-action="setS8LetEmotionChip" data-arg="${em}"
                              class="btn ${state.s8LetEmotion === em ? 'btn-dark' : 'btn-cream'}">${em}</button>
                          `).join('')}
                        </div>
                        <input class="input" type="text" value="${esc(state.s8LetEmotion || '')}" data-input-action="setS8LetField" data-arg="s8LetEmotion" placeholder="${ar ? 'أو اكتب كلمة العميل الدقيقة للشعور...' : 'Or type the client\'s exact emotion word...'}" />
                      </div>
                    ` : ''}

                    ${stepIdx === 2 ? `
                      <div class="dark-card stack-sm" style="align-items:center;text-align:center;">
                        <svg viewBox="0 0 110 110" width="110" height="110">
                          <circle cx="55" cy="55" r="44" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="7"/>
                          <circle id="allow-ring" cx="55" cy="55" r="44" fill="none" stroke="#E5C985" stroke-width="7" stroke-dasharray="276" stroke-dashoffset="${Math.round(276 - (276 * (state.s8LetDuration - state.s8LetSec) / state.s8LetDuration))}" transform="rotate(-90 55 55)" style="transition:stroke-dashoffset 0.5s linear;"/>
                          <text id="allow-clock" x="55" y="61" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="800">${state.s8LetSec}s</text>
                        </svg>
                        <div class="small text-gold-lt" style="font-weight:700;">${ar ? `تنفس ببطء… دع الشعور «${esc(state.s8LetEmotion || 'الحالي')}» يمر دون مقاومة.` : `Breathe slowly… allow "${esc(state.s8LetEmotion || 'this feeling')}" to pass without fighting it.`}</div>
                        <div class="row-wrap" style="justify-content:center;gap:8px;">
                          <button type="button" data-action="startAllowTimer" data-arg="30" class="btn btn-gold">${ar ? 'سماح 30 ثانية' : 'Allow 30s'}</button>
                          <button type="button" data-action="startAllowTimer" data-arg="60" class="btn btn-emerald">${ar ? 'سماح 60 ثانية' : 'Allow 60s'}</button>
                        </div>
                      </div>
                    ` : ''}

                    ${stepIdx === 3 ? `
                      <div class="stack-sm">
                        <div class="card stack-sm" style="padding:14px;">
                          <div class="row-between small" style="font-weight:800;">
                            <span>${ar ? 'شدة الإحساس الآن (بعد السماح):' : 'Intensity Now (After Allowing):'}</span>
                            <span class="${aft >= 7 ? 'badge badge-rose' : (aft >= 4 ? 'badge badge-gold' : 'badge badge-emerald')}">${aft} / 10</span>
                          </div>
                          <input type="range" min="1" max="10" value="${aft}" data-input-action="setS8LetAfter" />
                        </div>
                        <div class="${delta > 0 ? 'panel-emerald' : 'panel-amber'} row-between small" style="font-weight:800;">
                          <span>${ar ? `التحوّل: ${bef}/10 ← ${aft}/10` : `Shift: ${bef}/10 → ${aft}/10`}</span>
                          <span>${delta > 0 ? (ar ? `أخف بمقدار −${delta}` : `−${delta} lighter`) : (delta === 0 ? (ar ? 'مستقر — يحتاج دقيقة إضافية' : 'Steady — allow 1 more round') : (ar ? 'ظهر شعور أعمق يحتاج ملاحظة' : 'Deeper layer surfaced'))}</span>
                        </div>
                      </div>
                    ` : ''}

                    ${stepIdx === 4 ? `
                      <div class="stack-sm">
                        <div class="stack-sm" style="gap:6px;">
                          ${duaChips.map((dc) => `
                            <button type="button" data-action="setS8LetSurrenderChip" data-arg="${esc(dc)}"
                              class="btn ${state.s8LetSurrender === dc ? 'btn-gold' : 'btn-cream'}" style="justify-content:flex-start;text-align:start;">${dc}</button>
                          `).join('')}
                        </div>
                        <textarea class="textarea" data-input-action="setS8LetField" data-arg="s8LetSurrender" placeholder="${ar ? 'اكتب جملة التسليم أو الدعاء الخاص بك...' : 'Write your personal sentence or Dua of surrender...'}">${esc(state.s8LetSurrender || '')}</textarea>
                      </div>
                    ` : ''}

                    ${stepIdx === 5 ? `
                      <div class="stack-sm">
                        <input class="input" type="text" value="${esc(state.s8LetNextStep || '')}" data-input-action="setS8LetField" data-arg="s8LetNextStep" placeholder="${ar ? 'أصغر خطوة هادئة تخطوها اليوم...' : 'One calm, tiny next step today...'}" />
                        <div class="gold-card small stack-sm">
                          <div class="row-between">
                            <strong>${ar ? 'ملخص جلسة السماح بالرحيل:' : 'Letting Go Session Summary:'}</strong>
                            <button type="button" data-action="copyRawText" data-arg="${esc(summaryText)}" class="btn btn-dark" style="padding:4px 10px;">📋 ${ar ? 'نسخ الملخص' : 'Copy'}</button>
                          </div>
                          <div>${esc(summaryText)}</div>
                        </div>
                      </div>
                    ` : ''}

                    <div class="row-between" style="padding-top:8px;border-top:1px solid var(--card-border);">
                      <button type="button" data-action="setS8LetStep" data-arg="${stepIdx - 1}" ${stepIdx <= 0 ? 'disabled' : ''} class="btn">${ar ? '→ الخطوة السابقة' : '← Previous'}</button>
                      <button type="button" data-action="setS8LetStep" data-arg="${stepIdx + 1}" ${stepIdx >= 5 ? 'disabled' : ''} class="btn btn-dark">${ar ? 'الخطوة التالية ←' : 'Next Step →'}</button>
                    </div>
                  </div>
                ` : `
                  <div class="grid grid-2">
                    ${d.letSteps.map((s, i) => `
                      <button type="button" data-action="setS8LetStepJump" data-arg="${i}"
                        class="btn ${stepIdx === i ? 'btn-dark' : 'btn-cream'}"
                        style="flex-direction:column;align-items:flex-start;text-align:start;padding:14px;height:100%;">
                        <span class="small text-gold-lt" style="font-weight:800;">${s.t}</span>
                        <span class="small" style="font-weight:600;margin-top:4px;">${s.q}</span>
                      </button>
                    `).join('')}
                  </div>
                `}
              </div>
            </div>
          </section>
            `;
          })()}

          <section class="card stack-md">
            <div class="row-between">
              <h2 class="h2">${d.decksTitle}</h2>
              <button type="button" data-action="copyList" data-arg="s8Deck" class="btn">📋 ${ar ? 'نسخ المجموعة' : 'Copy Deck'}</button>
            </div>
            <div class="row-wrap">
              ${d.decks.map((dk, i) => `
                <button type="button" data-action="setS8Deck" data-arg="${i}"
                  class="btn ${state.s8DeckIdx === i ? 'btn-dark' : 'btn-cream'}">${dk.t}</button>
              `).join('')}
            </div>
            <div class="stack-sm">
              ${curDeck.qs.map((q) => `<div class="gold-card small" style="font-weight:700;">✦ ${q}</div>`).join('')}
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 3) {
      const noNumbers = Boolean(state.clientMode || state.s8ForceNoNumbers);
      const cur = d.scaleLevels.find((s) => s.n === state.s8EmotionLvl) || d.scaleLevels[7];
      const tgt = d.scaleLevels.find((s) => s.n === state.s8TargetLvl) || d.scaleLevels[4];

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 8, d.heroTitle, d.heroSub)}
          <section class="card stack-md">
            <div class="row-between">
              <div>
                <h2 class="h2">${ar ? 'سلّم المشاعر التفاعلي (16 درجة — وضع الكوتش ووضع العميل)' : 'Dual-Mode 16-Level Scale of Emotions'}</h2>
                <p class="muted small" style="margin:4px 0 0;">${ar ? 'اضغط لتحديد «مكانك الحالي» ومخطط «الخطوة الشجاعة القادمة»:' : 'Click any level to inspect current state and supporting stations:'}</p>
              </div>
              <button type="button" data-action="toggleS8Numbers" class="btn btn-cream no-print">
                ${noNumbers ? (ar ? 'إظهار الأرقام والمنازل (وضع الكوتش)' : 'Show Numbers (Coach View)') : (ar ? 'إخفاء الأرقام للعميل' : 'Hide Numbers for Client')}
              </button>
            </div>
            <div class="gold-card small coach-only" style="font-weight:700;">${d.tool1Guide}</div>

            <div class="grid grid-12 items-start">
              <div class="col-7 stack-sm">
                ${d.scaleLevels.map((s) => `
                  ${s.n === 8 ? `<div style="border-top:2px dashed var(--gold-royal);margin:6px 0;padding-top:6px;text-align:center;font-size:11.5px;font-weight:800;color:var(--gold-royal);">✦ ${ar ? 'الشجاعة: نقطة التحوّل بين الاستنزاف والقوة' : 'Courage: The Turning Point'} ✦</div>` : ''}
                  <button type="button" data-action="setS8Emotion" data-arg="${s.n}" style="width:${s.w}%;"
                    class="scale-bar ${s.c} ${state.s8EmotionLvl === s.n ? 'selected' : ''}">
                    <span>${noNumbers ? '' : s.n + '. '}${s.name}</span>
                    ${noNumbers ? '' : `<span class="scale-tag">${s.st}</span>`}
                  </button>
                `).join('')}
              </div>

              <div class="col-5 stack-md">
                <div class="dark-card stack-sm">
                  <span class="badge badge-dark">${noNumbers ? (ar ? 'الشعور المختار' : 'Selected State') : `${ar ? 'الدرجة' : 'Level'} ${cur.n} / 16`}</span>
                  <h3 style="margin:0;color:#FFF;">${cur.name}</h3>
                  ${noNumbers ? '' : `<div class="small text-gold-lt" style="font-weight:700;">${ar ? 'المنزلة المساندة:' : 'Supporting Station:'} ${cur.st}</div>`}
                  <p class="small" style="margin:0;color:rgba(255,255,255,0.88);">
                    ${cur.n >= 9 ? (ar ? 'من الشجاعة لفوق: مشاعر بتقوّيك وتفتح باب الحركة والقرب من الله.' : 'Courage & above: empowering states opening movement and closeness to Allah.') : (ar ? 'تحت الشجاعة: مشاعر تستنزف طاقتك وتخليك تشوف الدنيا من باب النقص؛ السماح بالشعور هو اللي بيطلعك لفوق.' : 'Below Courage: draining states; allowing the feeling is what lifts you upward.')}
                  </p>
                </div>

                <div class="subcard stack-sm">
                  <div class="h3">${ar ? 'مخطط الحركة: أين أنا ← الخطوة القادمة' : 'Shift Planner: Current → Target'}</div>
                  <select class="select" data-change-action="setS8Target">
                    ${d.scaleLevels.slice().reverse().map((s) => `<option value="${s.n}" ${state.s8TargetLvl === s.n ? 'selected' : ''}>${noNumbers ? '' : s.n + '. '}${s.name}</option>`).join('')}
                  </select>
                  <div class="gold-card small" style="font-weight:700;">
                    ${ar ? `من «${cur.name}» ← إلى «${tgt.name}»: إيه الخطوة الصغيرة اللي شبه درجة «${tgt.name}»؟` : `From "${cur.name}" → "${tgt.name}": What tiny step resembles "${tgt.name}"?`}
                  </div>
                </div>
              </div>
            </div>

            <div class="grid grid-2">
              ${d.movementLaws.map((m) => `<div class="subcard stack-sm"><div class="h3 text-gold">${m.t}</div><p class="muted small" style="margin:0;">${m.d}</p></div>`).join('')}
            </div>
          </section>

          <!-- Full 7-Row Apathy vs. Surrender Table (PDF p. 105) -->
          <section class="card stack-md">
            <h2 class="h2">${ar ? 'إيه الفرق بين اللامبالاة والتسليم؟ (7 أبعاد)' : 'Apathy vs. Surrender (7-Row Comparison)'}</h2>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>${ar ? 'البُعد' : 'Dimension'}</th>
                    <th>${ar ? 'اللامبالاة (Apathy)' : 'Apathy'}</th>
                    <th>${ar ? 'التسليم (Taslim)' : 'Surrender'}</th>
                  </tr>
                </thead>
                <tbody>
                  ${d.apathyRows.map((r) => `<tr><td style="font-weight:800;">${r[0]}</td><td style="color:#9F1239;font-weight:600;">${r[1]}</td><td style="color:#065F46;font-weight:700;">${r[2]}</td></tr>`).join('')}
                </tbody>
              </table>
            </div>
          </section>

          <!-- Persistent Guilt-to-Tawbah Studio (PDF p. 106-107) -->
          <section class="card stack-md">
            <div class="row-between">
              <h2 class="h2">${ar ? 'الشعور بالذنب بطريقة مستمرة ومبالغ فيها' : 'Persistent Guilt-to-Tawbah Reframe Studio'}</h2>
              <button type="button" data-action="copyList" data-arg="s8GuiltQs" class="btn">📋 ${ar ? 'نسخ الأسئلة' : 'Copy Questions'}</button>
            </div>
            <div class="grid grid-2">
              ${d.guiltQs.map((q) => `<div class="subcard small" style="font-weight:700;">• ${q}</div>`).join('')}
            </div>
            <div class="dark-card small" style="font-weight:700;">
              ✦ ${ar ? 'الربط بالمنازل: اليقين (رحمة ربنا أوسع من الذنب) + محبة الله (ربنا بيحب التوابين، والتوبة نفسها بتقرّب).' : 'Station Anchors: Yaqin (Allah\'s mercy is wider than any sin) + Love of Allah (Allah loves those who repent; Tawbah draws you near).'}
            </div>
            <div class="grid grid-3">
              ${d.guiltVerses.map((v) => `
                <div class="gold-card stack-sm" style="text-align:center;">
                  <p class="font-quran" style="margin:0;font-size:1.05rem;font-weight:700;">${v.ayah}</p>
                  <span class="small text-gold" style="font-weight:800;">${v.ref}</span>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
      `;
    }

    // Module 4: Emotional Patterns Tool #2 + 4-Line Homework + 49-Question Bank
    const pat = d.patterns[state.s8PatternIdx];
    const cat = d.qBankCats[state.s8QCat];
    return `
      <div class="stack-lg animate-fade-in">
        ${hero(DATA, state, 8, d.heroTitle, d.heroSub)}
        <section class="card stack-md">
          <h2 class="h2">${ar ? 'Tool #2: تمرين الوعي بالنمط العاطفي (5 أسئلة لكل نمط)' : 'Tool #2: Emotional Pattern Awareness (All Questions)'}</h2>
          <div class="grid grid-4">
            ${d.patterns.map((p, i) => `
              <button type="button" data-action="setS8Pattern" data-arg="${i}"
                class="btn ${state.s8PatternIdx === i ? 'btn-dark' : 'btn-cream'}">${p.name}</button>
            `).join('')}
          </div>
          <div class="subcard stack-sm">
            <div class="small text-gold" style="font-weight:800;">${ar ? 'شكل النمط:' : 'Pattern Shape:'} ${pat.shape}</div>
            ${pat.qs.map((q) => `<div class="card small" style="padding:10px 14px;border-radius:10px;font-weight:700;">• ${q}</div>`).join('')}
            <div class="dark-card small text-gold-lt" style="font-weight:800;">✦ ${d.unifyingPatternQ}</div>
          </div>
        </section>

        <!-- 4-Line Daily Client Homework (PDF p. 112) -->
        <section class="card stack-md">
          <div class="row-between">
            <h2 class="h2">${d.hwTitle}</h2>
            <div class="row-wrap no-print">
              <button type="button" data-action="copyS8Homework" class="btn btn-dark">📋 ${ar ? 'نسخ الواجب' : 'Copy Homework'}</button>
              <button type="button" data-action="printPage" class="btn btn-cream">🖨️ ${DATA.ui[state.lang].printBtn}</button>
            </div>
          </div>
          <div class="grid grid-2">
            <input class="input" type="text" value="${esc(state.s8Homework.situation)}" data-input-action="setS8Hw" data-arg="situation" placeholder="${ar ? '1. الموقف: إيه اللي حصل؟' : '1. Situation: What happened?'}" />
            <input class="input" type="text" value="${esc(state.s8Homework.feeling)}" data-input-action="setS8Hw" data-arg="feeling" placeholder="${ar ? '2. الشعور: حسيت بإيه وفين في جسمي؟' : '2. Feeling: What did I feel and where in my body?'}" />
            <select class="select" data-change-action="setS8Hw" data-arg="pattern">
              <option value="suppress" ${state.s8Homework.pattern === 'suppress' ? 'selected' : ''}>${ar ? '3. اللي عملته: كبتّ' : '3. What I did: Suppressed'}</option>
              <option value="explode" ${state.s8Homework.pattern === 'explode' ? 'selected' : ''}>${ar ? '3. اللي عملته: عبّرت/انفجرت' : '3. What I did: Exploded'}</option>
              <option value="escape" ${state.s8Homework.pattern === 'escape' ? 'selected' : ''}>${ar ? '3. اللي عملته: هربت' : '3. What I did: Escaped'}</option>
              <option value="allow" ${state.s8Homework.pattern === 'allow' ? 'selected' : ''}>${ar ? '3. اللي عملته: سمحت' : '3. What I did: Allowed'}</option>
            </select>
            <input class="input" type="text" value="${esc(state.s8Homework.surrender)}" data-input-action="setS8Hw" data-arg="surrender" placeholder="${ar ? '4. التسليم: جملة أو دعاء سلّمت فيه الموقف لربنا' : '4. Surrender: Sentence or Dua handing it to Allah'}" />
          </div>
        </section>

        <!-- Full 49-Question Emotion Bank (PDF p. 103-104, 113-114) -->
        <section class="card stack-md">
          <div class="row-between">
            <h2 class="h2">${ar ? 'بنك الأسئلة الشامل للمشاعر (49 سؤالاً مصنّفاً)' : 'Complete 49-Question Emotion Coaching Bank'}</h2>
            <span class="badge badge-dark">49</span>
          </div>
          <div class="row-wrap">
            ${d.qBankCats.map((c, i) => `
              <button type="button" data-action="setS8QCat" data-arg="${i}"
                class="btn ${state.s8QCat === i ? 'btn-dark' : 'btn-cream'}">${c.cat} (${c.qs.length})</button>
            `).join('')}
          </div>
          <div class="grid grid-2">
            ${cat.qs.map((q, qi) => `
              <div class="subcard row-between" style="padding:10px 12px;gap:8px;">
                <span class="small" style="font-weight:700;flex:1;">${q}</span>
                <button type="button" data-action="copyRawText" data-arg="${esc(q)}" class="btn" style="padding:4px 8px;">📋</button>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  }

  // =========================================================================
  // SESSION 9
  // =========================================================================
  function renderSession9(DATA, state) {
    const ar = state.lang === 'ar';
    const d = DATA.s9[state.lang];
    const mod = state.activeModule;

    if (mod === 1) {
      const cur = d.levels.find((l) => l.lvl === state.s9DiltsLvl) || d.levels[0];
      const casc = d.cascades[state.s9CascadeIdx];
      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 9, d.heroTitle, d.heroSub, d.heroChips)}
          <section class="card stack-md">
            <h2 class="h2">${ar ? 'هرم المستويات المنطقية لديلتس (سهم الوعي ↑ وسهم أثر التغيير ↓)' : 'Robert Dilts\' Logical Levels (Dual Arrows: Awareness ↑ & Cascade ↓)'}</h2>
            <div class="grid grid-12 items-center">
              <div class="col-7 svg-stage" style="display:flex;justify-content:center;">
                ${global.SvgDiagrams.renderDiltsPyramidSVG(state.s9DiltsLvl, state.lang)}
              </div>
              <div class="col-5 dark-card stack-sm">
                <span class="badge badge-dark">${cur.k}</span>
                <h3 style="margin:0;color:#FFF;">${cur.t}</h3>
                <p style="margin:0;color:rgba(255,255,255,0.9);font-size:0.9rem;">${cur.d}</p>
              </div>
            </div>
            <div class="subcard stack-sm">
              <div class="row-between">
                <h3 class="h3">${ar ? 'محاكي شلال التغيير (كيف ينساب التغيير من القمة للقاعدة؟)' : 'Change Cascade Simulator (Top-Down Shift)'}</h3>
                <div class="row-wrap">
                  ${d.cascades.map((c, i) => `
                    <button type="button" data-action="setS9Cascade" data-arg="${i}"
                      class="btn ${state.s9CascadeIdx === i ? 'btn-dark' : ''}">${c.name}</button>
                  `).join('')}
                </div>
              </div>
              <div class="grid grid-3">
                ${casc.items.map((it) => `<div class="card small" style="padding:10px 12px;border-radius:10px;font-weight:700;">↓ ${it}</div>`).join('')}
              </div>
            </div>
          </section>
        </div>
      `;
    }

    // Module 2: 7x7 Weekly Spiritual Habit Matrix
    let totalChecks = 0;
    for (let w = 0; w < 7; w++) {
      for (let dy = 0; dy < 7; dy++) {
        if (state.s9Matrix[`${w}-${dy}`]) totalChecks++;
      }
    }
    const pct = Math.round((totalChecks / 49) * 100);
    return `
      <div class="stack-lg animate-fade-in">
        ${hero(DATA, state, 9, d.heroTitle, d.heroSub)}
        <section class="card stack-md">
          <div class="row-between">
            <div>
              <h2 class="h2">${d.waysTitle}</h2>
              <p class="muted small" style="margin:4px 0 0;">${ar ? 'تتبّع عادات التزكية السبع طوال أيام الأسبوع السبعة:' : 'Track all 7 spiritual purification practices across all 7 days of the week:'}</p>
            </div>
            <div class="row-wrap">
              <span class="badge badge-dark">${totalChecks} / 49 (${pct}%)</span>
              <button type="button" data-action="resetS9Matrix" class="btn btn-cream">↺</button>
            </div>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;"></div></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${ar ? 'الطريقة الروحية' : 'Spiritual Practice'}</th>
                  ${d.days.map((dy) => `<th style="text-align:center;">${dy}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${d.ways.map((w, wi) => `
                  <tr>
                    <td style="font-weight:700;min-width:240px;">${w}</td>
                    ${d.days.map((_, di) => {
                      const k = `${wi}-${di}`;
                      const checked = Boolean(state.s9Matrix[k]);
                      return `
                        <td style="text-align:center;">
                          <button type="button" data-action="toggleS9Cell" data-arg="${k}"
                            class="btn ${checked ? 'btn-gold' : ''}" style="padding:4px 10px;">${checked ? '✓' : '○'}</button>
                        </td>
                      `;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="gold-card stack-sm">
            <div class="h3">${ar ? 'مراجعة النية اليومية:' : 'Daily Intention Check-In:'}</div>
            <input class="input" type="text" value="${esc(state.s9IntentionNote)}" data-input-action="setS9Intention" placeholder="${ar ? 'هل تصرفت بوعي اليوم؟ وما كانت نيتي؟' : 'Did I act consciously today, and what was my intention?'}" />
          </div>
        </section>
      </div>
    `;
  }

  // =========================================================================
  // SESSION 10 (CAPSTONE & PORTFOLIO)
  // =========================================================================
  function renderSession10(DATA, state) {
    const ar = state.lang === 'ar';
    const d = DATA.s10[state.lang];
    const mod = state.activeModule;

    if (mod === 1) {
      const stg = d.stages[state.s10StageIdx];
      const picked = state.s10CaseAnswers[String(state.s10StageIdx)];
      const chosenObj = picked !== undefined ? stg.opts[Number(picked)] : null;
      const capScore = d.stages.reduce((acc, s, i) => {
        const p = state.s10CaseAnswers[String(i)];
        return acc + (p !== undefined && s.opts[Number(p)] && s.opts[Number(p)].ok ? 1 : 0);
      }, 0);

      return `
        <div class="stack-lg animate-fade-in">
          ${hero(DATA, state, 10, d.heroTitle, d.heroSub, d.heroChips)}
          <section class="card stack-md">
            <div class="row-between">
              <h2 class="h2">${d.caseTitle}</h2>
              <span class="badge badge-dark">${ar ? 'نتيجة الحالة:' : 'Capstone Score:'} ${capScore} / ${d.stages.length}</span>
            </div>
            <div class="gold-card small" style="font-weight:700;">${d.caseIntro}</div>
            <div class="row-wrap">
              ${d.stages.map((s, i) => `
                <button type="button" data-action="setS10Stage" data-arg="${i}"
                  class="btn ${state.s10StageIdx === i ? 'btn-dark' : 'btn-cream'}">${ar ? `مرحلة ${i + 1}` : `Stage ${i + 1}`}</button>
              `).join('')}
            </div>
            <div class="dark-card stack-md">
              <div class="small text-gold-lt" style="font-weight:800;">${stg.t}</div>
              <p style="margin:0;font-weight:800;font-size:1.05rem;">${stg.q}</p>
              <div class="stack-sm">
                ${stg.opts.map((o, oi) => `
                  <button type="button" data-action="answerS10" data-arg="${state.s10StageIdx}" data-arg2="${oi}"
                    class="btn ${picked === String(oi) ? (o.ok ? 'btn-emerald' : 'btn-rose') : ''}"
                    style="justify-content:flex-start;text-align:start;width:100%;">${o.l}</button>
                `).join('')}
              </div>
              ${chosenObj ? `<div class="${chosenObj.ok ? 'panel-emerald' : 'panel-rose'} small" style="font-weight:700;">${chosenObj.ok ? '✓' : '✕'} ${chosenObj.fb}</div>` : ''}
            </div>
          </section>
        </div>
      `;
    }

    // Module 2: Personal Journey Portfolio
    let totalModules = 0;
    Object.values(DATA.sessionModules).forEach((m) => { totalModules += m[state.lang].length; });
    const doneMods = Object.values(state.completedModules || {}).filter(Boolean).length;
    const avgAfiyah = (Object.values(state.wheelScores).reduce((a, b) => a + b, 0) / 8).toFixed(1);
    const avgStations7 = (Object.values(state.s4Stations).reduce((a, b) => a + b, 0) / 7).toFixed(1);

    return `
      <div class="stack-lg animate-fade-in">
        ${hero(DATA, state, 10, d.heroTitle, d.heroSub)}
        <section class="card stack-md">
          <div class="row-between">
            <h2 class="h2">${d.portfolioTitle}</h2>
            <button type="button" data-action="printPage" class="btn btn-dark no-print">🖨️ ${DATA.ui[state.lang].printBtn}</button>
          </div>
          <div class="grid grid-4">
            <div class="dark-card stack-sm"><div class="small text-gold-lt">${ar ? 'الوحدات المنجزة' : 'Modules Done'}</div><div style="font-size:1.6rem;font-weight:800;">${doneMods} / ${totalModules}</div></div>
            <div class="subcard stack-sm"><div class="small muted">${ar ? 'متوسط عجلة العافية' : 'Al-Afiyah Avg'}</div><div style="font-size:1.6rem;font-weight:800;" class="text-gold">${avgAfiyah} / 10</div></div>
            <div class="subcard stack-sm"><div class="small muted">${ar ? 'متوسط المنازل السبعة' : '7 Stations Avg'}</div><div style="font-size:1.6rem;font-weight:800;" class="text-gold">${avgStations7} / 10</div></div>
            <div class="subcard stack-sm"><div class="small muted">${ar ? 'أسئلة في خطة الجلسة' : 'Pinned Plan Qs'}</div><div style="font-size:1.6rem;font-weight:800;">${(state.pinnedQuestions || []).length}</div></div>
          </div>
          <div class="gold-card stack-sm">
            <div class="h3">${ar ? 'لقطات العجلات المحفوظة:' : 'Saved Wheel Snapshots:'} ${(state.s4Snapshots7 || []).length + (state.s4Snapshots6 || []).length}</div>
            <div class="small muted">${ar ? 'استخدم زر «النسخ والقفل» في الأعلى لتصدير نسخة احتياطية مشفرة لرحلتك كاملة.' : 'Use "Backup & Lock" in the header to export an encrypted backup of your entire journey.'}</div>
          </div>
        </section>
      </div>
    `;
  }

  global.Session6_10View = {
    renderSession6,
    renderSession7,
    renderSession8,
    renderSession9,
    renderSession10
  };
})(window);
