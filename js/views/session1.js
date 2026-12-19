(function (global) {
  'use strict';

  function renderSessionHero(DATA, state, sessionNum, title, subtitle, chips) {
    const ui = DATA.ui[state.lang];
    const totalMods = DATA.sessionModules[String(sessionNum)][state.lang].length;
    const modKey = `${sessionNum}-${state.activeModule}`;
    const isDone = Boolean(state.completedModules && state.completedModules[modKey]);
    const pill = state.lang === 'ar'
      ? `${ui.sessionLabel} ${sessionNum} • ${totalMods} محاور تفاعلية`
      : `${ui.sessionLabel} ${sessionNum} • ${totalMods} Interactive Modules`;

    return `
      <section class="card">
        <div class="row-between items-start">
          <div class="row-wrap" style="gap:18px;align-items:flex-start;flex:1;">
            <div dir="ltr" class="subcard stack-sm" style="align-items:center;text-align:center;min-width:118px;padding:12px;">
              <div style="width:56px;height:48px;">${global.SvgDiagrams.getBrandLogoSVG()}</div>
              <div class="font-en" style="font-weight:800;font-size:17px;color:#174B4A;line-height:1.1;">i Coach</div>
              <div class="font-en" style="font-weight:600;font-size:9px;letter-spacing:0.18em;text-transform:uppercase;color:#4A6564;">Ihsan Coach</div>
            </div>
            <div class="stack-sm" style="flex:1;min-width:240px;">
              <div class="row-between">
                <span class="badge"><span style="width:8px;height:8px;border-radius:50%;background:#10B981;display:inline-block;"></span>${pill}</span>
                <button type="button" data-action="toggleModuleDone" data-arg="${modKey}"
                  class="btn no-print ${isDone ? 'btn-emerald' : 'btn-cream'}">
                  ${isDone ? ui.markedDone : ui.markDone}
                </button>
              </div>
              <h1 class="h1">${title}</h1>
              <p class="muted" style="margin:0;">${subtitle}</p>
              ${chips ? `<div class="row-wrap" style="padding-top:4px;">${chips.map((c) => `<span class="badge" style="background:var(--cream-bg);">${c}</span>`).join('')}</div>` : ''}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function getWheelStats(DATA, state) {
    const d = DATA.m4[state.lang];
    const vals = d.spokes.map((s) => Object.assign({}, s, { val: state.wheelScores[s.key] }));
    const avg = (vals.reduce((a, b) => a + b.val, 0) / vals.length).toFixed(1);
    const sortedDesc = [...vals].sort((a, b) => b.val - a.val);
    const sortedAsc = [...vals].sort((a, b) => a.val - b.val);
    const status = avg >= 7.5
      ? { text: d.statusHigh, cls: 'badge-emerald' }
      : (avg >= 5.5 ? { text: d.statusMid, cls: 'badge-amber' } : { text: d.statusLow, cls: 'badge-rose' });
    return { avg, status, strengths: sortedDesc.slice(0, 2), focus: sortedAsc.slice(0, 2), spiritualVal: state.wheelScores.spiritual };
  }

  function buildWheelInsightsHTML(DATA, state) {
    const d = DATA.m4[state.lang];
    const st = getWheelStats(DATA, state);
    return `
      <div class="subcard stack-md">
        <div class="row-between">
          <h3 class="h3">${d.insightsTitle}</h3>
          <span class="badge ${st.status.cls}">${st.status.text}</span>
        </div>
        <div class="${st.spiritualVal >= 7 ? 'panel-emerald' : 'panel-amber'} small" style="font-weight:700;">
          ✦ ${st.spiritualVal >= 7 ? d.anchorStrong : d.anchorWeak}
        </div>
        <div class="grid grid-2">
          <div class="card" style="padding:14px;border-radius:14px;">
            <div class="small" style="font-weight:800;color:#047857;margin-bottom:6px;">${d.strengthsLabel}</div>
            ${st.strengths.map((x) => `<div class="row-between small" style="font-weight:700;"><span>${x.label}</span><span>${x.val}/10</span></div>`).join('')}
          </div>
          <div class="card" style="padding:14px;border-radius:14px;">
            <div class="small" style="font-weight:800;color:var(--gold-royal);margin-bottom:6px;">${d.focusLabel}</div>
            ${st.focus.map((x) => `
              <div style="margin-bottom:6px;">
                <div class="row-between small" style="font-weight:700;"><span>${x.label}</span><span>${x.val}/10</span></div>
                <div class="muted" style="font-size:11px;">${x.tip}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderSession1(DATA, state) {
    const mod = state.activeModule;
    if (mod === 1) {
      const d = DATA.m1[state.lang];
      const goal = d.goals[state.activeGoalIdx];
      const pillar = d.pillars[state.activePillarIdx];
      return `
        <div class="stack-lg animate-fade-in">
          ${renderSessionHero(DATA, state, 1, d.title, d.sub, d.chips)}
          <section class="card stack-md">
            <h2 class="h2">${d.whyTitle}</h2>
            <div class="grid grid-3 items-stretch">
              ${d.whyCards.map((c) => `
                <div class="subcard stack-sm">
                  <div style="font-size:24px;">${c.icon}</div>
                  <h3 class="h3">${c.title}</h3>
                  <p class="muted" style="margin:0;">${c.text}</p>
                </div>
              `).join('')}
            </div>
          </section>

          <section class="card stack-md">
            <div>
              <h2 class="h2">${d.goalTitle}</h2>
              <p class="muted small" style="margin:4px 0 0;">${d.goalSub}</p>
            </div>
            <div class="row-wrap">
              ${d.goals.map((g, i) => `
                <button type="button" data-action="setGoal" data-arg="${i}"
                  class="btn ${state.activeGoalIdx === i ? 'btn-dark' : 'btn-cream'}">${g.name}</button>
              `).join('')}
            </div>
            <div class="gold-card row-between">
              <div class="stack-sm" style="flex:1;">
                <div class="h3">${goal.name}</div>
                <p class="muted" style="margin:0;">${goal.desc}</p>
              </div>
              ${goal.holistic ? `<span class="badge badge-dark">${d.holisticBadge}</span>` : ''}
            </div>
          </section>

          <section class="card stack-md">
            <div>
              <h2 class="h2">${d.sqTitle}</h2>
              <p class="muted small" style="margin:4px 0 0;">${d.sqSub}</p>
            </div>
            <div class="grid grid-12 items-stretch">
              <div class="col-5 stack-sm">
                ${d.pillars.map((p, i) => {
                  const active = state.activePillarIdx === i;
                  return `
                    <button type="button" data-action="setPillar" data-arg="${i}"
                      class="btn ${active ? 'btn-dark' : 'btn-cream'}" style="justify-content:space-between;padding:14px;width:100%;text-align:start;">
                      <span>
                        <div style="font-weight:800;">${p.title}</div>
                        <div class="small ${active ? 'text-gold-lt' : 'muted'}">${p.en}</div>
                      </span>
                      <span class="text-gold-lt">✦</span>
                    </button>
                  `;
                }).join('')}
              </div>
              <div class="col-7">
                <div class="dark-card stack-md" style="height:100%;justify-content:space-between;">
                  <div class="stack-sm">
                    <div class="row-between" style="border-bottom:1px solid rgba(255,255,255,0.12);padding-bottom:12px;">
                      <div>
                        <div class="small text-gold-lt" style="font-weight:700;">${pillar.en}</div>
                        <h3 style="margin:4px 0 0;font-size:1.25rem;color:#FFF;">${pillar.title}</h3>
                      </div>
                      <span class="badge badge-dark">${state.activePillarIdx + 1} / 5</span>
                    </div>
                    <p style="margin:0;color:rgba(255,255,255,0.92);">${pillar.desc}</p>
                  </div>
                  <div class="stack-sm">
                    <div style="background:rgba(179,142,68,0.16);border:1px solid rgba(179,142,68,0.4);border-radius:14px;padding:14px;">
                      <div class="small text-gold-lt" style="font-weight:800;">${d.promptLabel}</div>
                      <p style="margin:6px 0 0;font-size:13px;">${pillar.prompt}</p>
                    </div>
                    <div class="row-between">
                      <button type="button" data-action="setPillar" data-arg="${(state.activePillarIdx + 4) % 5}" class="btn btn-dark">${d.prevPillar}</button>
                      <button type="button" data-action="setPillar" data-arg="${(state.activePillarIdx + 1) % 5}" class="btn btn-gold">${d.nextPillar}</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 2) {
      const d = DATA.m2[state.lang];
      const answeredCount = Object.keys(state.boundaryAnswers).length;
      const correctCount = d.scenarios.reduce((acc, s, i) => acc + (state.boundaryAnswers[String(i)] === s.correct ? 1 : 0), 0);
      const pct = Math.round((answeredCount / d.scenarios.length) * 100);
      const rCase = d.labCases[state.reframingCaseIdx];
      let labTotal = 0, labCorrect = 0;
      d.labCases.forEach((c, ci) => c.questions.forEach((q, qi) => {
        labTotal++;
        if (state.reframingAnswers[`${ci}-${qi}`] === q.type) labCorrect++;
      }));

      return `
        <div class="stack-lg animate-fade-in">
          ${renderSessionHero(DATA, state, 1, d.title, d.sub)}
          <section class="card stack-md">
            <h2 class="h2">${d.painTitle}</h2>
            <div class="grid grid-3 items-stretch">
              ${d.painCards.map((c) => `
                <div class="subcard stack-sm">
                  <div style="font-size:24px;">${c.icon}</div>
                  <h3 class="h3">${c.title}</h3>
                  <p class="muted" style="margin:0;">${c.text}</p>
                </div>
              `).join('')}
            </div>
            <div class="dark-card stack-sm">
              <div class="text-gold-lt" style="font-weight:800;font-size:13.5px;">${d.gateTitle}</div>
              <ul style="margin:0;padding-inline-start:18px;font-size:13px;color:rgba(255,255,255,0.92);">
                ${d.gates.map((g) => `<li>${g}</li>`).join('')}
              </ul>
            </div>
          </section>

          <section class="card stack-md">
            <div class="row-between">
              <div>
                <h2 class="h2">${d.simTitle}</h2>
                <p class="muted small" style="margin:4px 0 0;">${d.simSub}</p>
              </div>
              <div class="row-wrap">
                <span class="badge badge-dark">${d.scoreLabel} ${correctCount} / ${d.scenarios.length}</span>
                <button type="button" data-action="resetBoundary" class="btn btn-cream">${d.resetBtn}</button>
              </div>
            </div>

            <div class="stack-sm">
              <div class="row-between small muted" style="font-weight:700;">
                <span>${d.answeredLabel} ${answeredCount} / ${d.scenarios.length}</span>
                <span>${pct}%</span>
              </div>
              <div class="bar-track"><div class="bar-fill" style="width:${pct}%;"></div></div>
            </div>

            <div class="grid grid-3 items-stretch">
              ${d.legend.map((l) => {
                const cls = l.key === 'green' ? 'panel-emerald' : (l.key === 'yellow' ? 'panel-amber' : 'panel-rose');
                return `
                  <div class="${cls} stack-sm">
                    <div class="small" style="font-weight:800;">${l.dot} ${l.title}</div>
                    <p style="margin:0;font-size:11.5px;">${l.desc}</p>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="grid grid-2 items-start">
              ${d.scenarios.map((sc, i) => {
                const picked = state.boundaryAnswers[String(i)];
                const isRight = picked === sc.correct;
                return `
                  <div class="subcard stack-sm">
                    <p style="margin:0;font-weight:700;font-size:13px;">${sc.text}</p>
                    <div class="row-wrap">
                      ${['green', 'yellow', 'red'].map((opt) => {
                        let cls = 'btn';
                        if (picked === opt) {
                          cls = opt === 'green' ? 'btn btn-emerald' : (opt === 'yellow' ? 'btn btn-amber' : 'btn btn-rose');
                        } else if (picked && !isRight && opt === sc.correct) {
                          cls = 'btn btn-dashed-hint';
                        }
                        return `<button type="button" data-action="answerBoundary" data-arg="${i}" data-arg2="${opt}" class="${cls}">${d.btnLabels[opt]}</button>`;
                      }).join('')}
                    </div>
                    ${picked ? `
                      <div class="${isRight ? 'panel-emerald' : 'panel-rose'} stack-sm animate-fade-in">
                        <div class="small" style="font-weight:800;">${isRight ? d.correctHead : d.wrongHead}</div>
                        <p class="small" style="margin:0;">${sc.fb[picked]}</p>
                        <div style="background:rgba(255,255,255,0.92);border-radius:10px;padding:10px;color:var(--ink-main);">
                          <div class="small text-gold" style="font-weight:800;">${d.sampleLabel}</div>
                          <div class="small" style="font-weight:600;">${sc.sample}</div>
                        </div>
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </section>

          <section class="card stack-md">
            <div class="row-between">
              <div>
                <h2 class="h2">${d.labTitle}</h2>
                <p class="muted small" style="margin:4px 0 0;">${d.labSub}</p>
              </div>
              <span class="badge">${d.labScore} ${labCorrect} / ${labTotal}</span>
            </div>
            <div class="row-wrap">
              ${d.labCases.map((c, i) => `
                <button type="button" data-action="setReframingCase" data-arg="${i}"
                  class="btn ${state.reframingCaseIdx === i ? 'btn-dark' : 'btn-cream'}">${c.tab}</button>
              `).join('')}
            </div>
            <div class="gold-card" style="font-weight:800;font-size:14px;">${rCase.quote}</div>
            <div class="stack-sm">
              ${rCase.questions.map((q, qi) => {
                const key = `${state.reframingCaseIdx}-${qi}`;
                const picked = state.reframingAnswers[key];
                const isRight = picked === q.type;
                return `
                  <div class="subcard stack-sm">
                    <p style="margin:0;font-weight:700;font-size:13px;">${q.text}</p>
                    <div class="row-wrap">
                      ${['trad', 'preach', 'ihsan'].map((t) => `
                        <button type="button" data-action="answerReframing" data-arg="${key}" data-arg2="${t}"
                          class="btn ${picked === t ? (isRight ? 'btn-emerald' : 'btn-rose') : ''}">${d.labTypes[t]}</button>
                      `).join('')}
                    </div>
                    ${picked ? `<div class="small" style="font-weight:700;color:${isRight ? '#047857' : '#BE123C'};">${isRight ? '✓ ' : '✕ '}${q.note}</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 3) {
      const d = DATA.m3[state.lang];
      const allOpen = [0, 1, 2, 3, 4, 5].every((i) => state.expandedQuran[String(i)]);
      const clsCorrect = d.clsItems.reduce((a, it, i) => a + (state.classifierAnswers[String(i)] === it.ans ? 1 : 0), 0);
      return `
        <div class="stack-lg animate-fade-in">
          ${renderSessionHero(DATA, state, 1, d.title, d.sub)}
          <section class="card stack-md">
            <div class="grid grid-2 items-stretch">
              <div class="subcard stack-sm">
                <h2 class="h3">${d.mhTitle}</h2>
                <p class="muted" style="margin:0;">${d.mhText}</p>
              </div>
              <div class="dark-card stack-sm">
                <h2 class="h3 text-gold-lt">${d.afTitle}</h2>
                <p style="margin:0;color:rgba(255,255,255,0.9);font-size:0.88rem;">${d.afText}</p>
              </div>
            </div>
            <div class="gold-card stack-sm" style="text-align:center;">
              <span class="badge badge-dark" style="margin:0 auto;">${d.hadithTag}</span>
              <p class="font-quran" style="margin:6px 0 0;font-size:1.35rem;font-weight:700;">${d.hadithAr}</p>
              <p class="small text-gold" style="margin:0;font-weight:700;">${d.hadithSrc}</p>
            </div>
          </section>

          <section class="card stack-md">
            <div class="row-between">
              <div>
                <h2 class="h2">${d.quranTitle}</h2>
                <p class="muted small" style="margin:4px 0 0;">${d.quranSub}</p>
              </div>
              <button type="button" data-action="toggleAllQuran" class="btn btn-cream">${allOpen ? d.collapseAll : d.expandAll}</button>
            </div>
            <div class="grid grid-2 items-start">
              ${d.quranCards.map((q, i) => {
                const open = Boolean(state.expandedQuran[String(i)]);
                return `
                  <div class="${open ? 'card' : 'subcard'}" style="padding:0;border-radius:16px;">
                    <button type="button" data-action="toggleQuranCard" data-arg="${i}"
                      style="width:100%;padding:14px 16px;background:transparent;border:0;display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:start;">
                      <span class="row-wrap" style="gap:10px;">
                        <span class="badge ${open ? 'badge-dark' : ''}">0${i + 1}</span>
                        <span>
                          <div style="font-weight:800;font-size:13.5px;color:var(--slate-dark);">${q.name}</div>
                          <div class="small text-gold" style="font-weight:700;">${q.ref}</div>
                        </span>
                      </span>
                      <span class="badge">${open ? '−' : '+'}</span>
                    </button>
                    ${open ? `
                      <div class="stack-sm animate-fade-in" style="padding:14px 16px;border-top:1px solid var(--card-border);">
                        <div class="subcard" style="text-align:center;">
                          <p class="font-quran" style="margin:0;font-size:1.15rem;font-weight:700;">${q.ayah}</p>
                          <p class="muted" style="margin:6px 0 0;font-size:11px;font-style:italic;">${q.en}</p>
                        </div>
                        <p class="muted small" style="margin:0;"><strong class="text-gold">${d.relLabel}</strong> ${q.rel}</p>
                        <div class="gold-card small">
                          <div style="font-weight:800;">${d.promptLabel}</div>
                          <div style="margin-top:4px;">${q.prompt}</div>
                        </div>
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </section>

          <section class="card stack-md">
            <h2 class="h2">${d.srTitle}</h2>
            <div class="grid grid-2 items-stretch">
              <div class="subcard stack-sm"><h3 class="h3">${d.spiritDefTitle}</h3><p class="muted" style="margin:0;">${d.spiritDef}</p></div>
              <div class="subcard stack-sm"><h3 class="h3">${d.religDefTitle}</h3><p class="muted" style="margin:0;">${d.religDef}</p></div>
            </div>
            <div class="stack-md" style="border-top:1px solid var(--card-border);padding-top:16px;">
              <div class="row-between">
                <div><h3 class="h3">${d.clsTitle}</h3><p class="muted small" style="margin:2px 0 0;">${d.clsSub}</p></div>
                <div class="row-wrap">
                  <span class="badge badge-dark">${d.clsScore} ${clsCorrect} / ${d.clsItems.length}</span>
                  <button type="button" data-action="resetClassifier" class="btn btn-cream">${d.clsReset}</button>
                </div>
              </div>
              <div class="grid grid-2 items-start">
                ${d.clsItems.map((it, i) => {
                  const picked = state.classifierAnswers[String(i)];
                  const ok = picked === it.ans;
                  return `
                    <div class="subcard stack-sm">
                      <p style="margin:0;font-weight:700;font-size:13px;">${it.text}</p>
                      <div class="row-wrap">
                        ${['sp_no_rel', 'rel_no_sp', 'ihsan'].map((k) => `
                          <button type="button" data-action="answerClassifier" data-arg="${i}" data-arg2="${k}"
                            class="btn ${picked === k ? (ok ? 'btn-emerald' : 'btn-rose') : ''}">${d.clsOpts[k]}</button>
                        `).join('')}
                      </div>
                      ${picked ? `<div class="small" style="font-weight:700;color:${ok ? '#047857' : '#BE123C'};">${ok ? '✓ ' : '✕ '}${it.note}</div>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 4) {
      const d = DATA.m4[state.lang];
      const activeM = d.maslowLevels.find((m) => m.lvl === state.activeMaslow) || d.maslowLevels[0];
      const st = getWheelStats(DATA, state);
      const ice = d.iceCases[state.activeIceberg];
      const isIhsan = state.icebergLens === 'ihsan';

      return `
        <div class="stack-lg animate-fade-in">
          ${renderSessionHero(DATA, state, 1, d.title, d.sub)}
          <section class="card stack-md">
            <div>
              <h2 class="h2">${d.maslowTitle}</h2>
              <p class="muted small" style="margin:4px 0 0;">${d.maslowSub}</p>
            </div>
            <div class="grid grid-12 items-center">
              <div class="col-7 tier-stack">
                ${d.maslowLevels.map((m, idx) => `
                  <button type="button" data-action="setMaslow" data-arg="${m.lvl}"
                    class="tier-btn tier-w-${idx} ${state.activeMaslow === m.lvl ? 'active' : ''}">${m.name}</button>
                `).join('')}
              </div>
              <div class="col-5">
                <div class="dark-card stack-sm">
                  <span class="badge badge-dark">Level ${activeM.lvl} / 6</span>
                  <h3 style="margin:0;color:#FFF;">${activeM.name}</h3>
                  <p style="margin:0;color:rgba(255,255,255,0.9);font-size:0.88rem;">${activeM.desc}</p>
                </div>
              </div>
            </div>
          </section>

          <section class="card stack-md">
            <div class="row-between">
              <div>
                <h2 class="h2">${d.wheelTitle}</h2>
                <p class="muted small" style="margin:4px 0 0;">${d.wheelSub}</p>
              </div>
              <div class="row-wrap no-print">
                <button type="button" data-action="toggleCore4" class="btn btn-gold">${state.showCore4 ? d.core4On : d.core4Off}</button>
                <button type="button" data-action="downloadAfiyahPNG" class="btn btn-dark">${d.downloadBtn}</button>
                <button type="button" data-action="printPage" class="btn btn-cream">🖨️ ${DATA.ui[state.lang].printBtn}</button>
              </div>
            </div>
            <div class="grid grid-12 items-center">
              <div class="col-6 stack-sm">
                ${d.spokes.map((sp) => `
                  <div class="${sp.core4 ? 'gold-card' : 'subcard'}" style="padding:10px 14px;">
                    <div class="row-between small" style="font-weight:800;margin-bottom:6px;">
                      <span>${sp.key === 'spiritual' ? '✦ ' : ''}${sp.label}</span>
                      <span id="val-${sp.key}" class="text-gold">${state.wheelScores[sp.key]}</span>
                    </div>
                    <input type="range" min="1" max="10" value="${state.wheelScores[sp.key]}" data-input-action="updateWheelScore" data-arg="${sp.key}" />
                  </div>
                `).join('')}
                <p class="muted small" style="margin:4px 0 0;">${d.core4Note}</p>
              </div>
              <div class="col-6 stack-sm" style="align-items:center;">
                <div class="subcard" style="display:flex;justify-content:center;width:100%;">
                  <canvas id="afiyah-canvas" width="440" height="440" style="max-width:100%;height:auto;"></canvas>
                </div>
                <div style="font-weight:800;font-size:14px;">${d.avgLabel} <span id="wheel-avg-val" class="text-gold">${st.avg}</span> / 10</div>
              </div>
            </div>
            <div id="wheel-insights-box">${buildWheelInsightsHTML(DATA, state)}</div>
          </section>

          <section class="card stack-md">
            <div>
              <h2 class="h2">${d.iceTitle}</h2>
              <p class="muted small" style="margin:4px 0 0;">${d.iceSub}</p>
            </div>
            <div class="row-wrap">
              ${d.iceCases.map((c, i) => `
                <button type="button" data-action="setIcebergCase" data-arg="${i}"
                  class="btn ${state.activeIceberg === i ? 'btn-dark' : 'btn-cream'}">${c.tab}</button>
              `).join('')}
            </div>
            <div style="border-radius:20px;overflow:hidden;border:1px solid var(--card-border);">
              <div style="background:#F2F8FC;padding:20px;" class="stack-sm">
                <span class="badge">${d.aboveTag}</span>
                <h3 class="h3">${ice.symptomTitle}</h3>
                <p class="muted" style="margin:0;">${ice.symptomDesc}</p>
              </div>
              <div style="background:#CBEBFF;padding:6px 12px;text-align:center;font-size:11px;font-weight:800;color:#0C4A6E;">${d.waterline}</div>
              <div style="background:var(--slate-dark);color:#FFF;padding:20px;" class="stack-sm">
                <span class="badge badge-dark">${d.belowTag}</span>
                <p style="margin:0;font-size:0.9rem;">${ice.rootDesc}</p>
                <div style="background:rgba(255,255,255,0.08);border-radius:12px;padding:12px;text-align:center;">
                  <p class="font-quran text-gold-lt" style="margin:0;font-size:1.1rem;font-weight:700;">${ice.ayah}</p>
                </div>
              </div>
            </div>
            <div class="subcard stack-md">
              <div class="row-between">
                <span class="h3">${d.lensLabel}</span>
                <div class="row-wrap">
                  <button type="button" data-action="setIcebergLens" data-arg="surface" class="btn ${!isIhsan ? 'btn-dark' : ''}">${d.lensSurface}</button>
                  <button type="button" data-action="setIcebergLens" data-arg="ihsan" class="btn ${isIhsan ? 'btn-gold' : ''}">${d.lensIhsan}</button>
                </div>
              </div>
              <div class="grid grid-2 items-stretch">
                <div class="${isIhsan ? 'dark-card' : 'card'} stack-sm">
                  <div class="small ${isIhsan ? 'text-gold-lt' : 'muted'}" style="font-weight:800;">${d.coachQLabel}</div>
                  <p style="margin:0;font-weight:700;">${isIhsan ? ice.ihsanQ : ice.surfaceQ}</p>
                </div>
                <div class="${isIhsan ? 'panel-emerald' : 'panel-amber'} stack-sm">
                  <div class="small" style="font-weight:800;">${d.impactLabel}</div>
                  <p class="small" style="margin:0;">${isIhsan ? ice.ihsanImpact : ice.surfaceImpact}</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      `;
    }

    if (mod === 5) {
      const d = DATA.m5[state.lang];
      const ar = state.lang === 'ar';
      const node = d.neuroNodes[state.activeNeuro];
      const nMode = state.neuroStateMode === 'stress' ? 'stress' : 'faith';
      const isStress = nMode === 'stress';
      const meters = isStress ? [
        { lbl: ar ? 'الإنذار العصبي / الكورتيزول' : 'Threat / Cortisol', val: 82, cls: 'meter-rose' },
        { lbl: ar ? 'تنظيم العصب الحائر (الهدوء)' : 'Vagal Calm Tone', val: 28, cls: 'meter-teal' },
        { lbl: ar ? 'وضوح القشرة الجبهية' : 'Prefrontal Clarity', val: 38, cls: 'meter-gold' },
        { lbl: ar ? 'تناغم نبض القلب' : 'Heart Coherence', val: 32, cls: 'meter-emerald' },
      ] : [
        { lbl: ar ? 'الإنذار العصبي / الكورتيزول' : 'Threat / Cortisol', val: 26, cls: 'meter-rose' },
        { lbl: ar ? 'تنظيم العصب الحائر (الهدوء)' : 'Vagal Calm Tone', val: 88, cls: 'meter-teal' },
        { lbl: ar ? 'وضوح القشرة الجبهية' : 'Prefrontal Clarity', val: 84, cls: 'meter-gold' },
        { lbl: ar ? 'تناغم نبض القلب' : 'Heart Coherence', val: 90, cls: 'meter-emerald' },
      ];
      const showInst = state.evidenceFilter === 'all' || state.evidenceFilter === 'institutions';
      const showThink = state.evidenceFilter === 'all' || state.evidenceFilter === 'thinkers';
      return `
        <div class="stack-lg animate-fade-in">
          ${renderSessionHero(DATA, state, 1, d.title, d.sub)}
          <section class="card stack-md">
            <div class="row-between" style="gap:10px;flex-wrap:wrap;">
              <div>
                <h2 class="h2">${d.neuroTitle}</h2>
                <p class="muted small" style="margin:4px 0 0;">${d.neuroSub}</p>
              </div>
              <div class="row-wrap" style="gap:6px;">
                <button type="button" data-action="setNeuroMode" data-arg="stress" class="btn ${isStress ? 'btn-rose' : 'btn-cream'}">
                  🔴 ${ar ? 'قلق وسيطرة مفرطة' : 'Stress / Control'}
                </button>
                <button type="button" data-action="setNeuroMode" data-arg="faith" class="btn ${!isStress ? 'btn-emerald' : 'btn-cream'}">
                  🟢 ${ar ? 'إيمان وخشوع وتوكل' : 'Faith & Calm'}
                </button>
              </div>
            </div>
            <div class="grid grid-12 items-stretch">
              <div class="col-5 svg-stage stack-sm" style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
                ${global.SvgDiagrams.renderNeuroSVG(state.activeNeuro, nMode, state.lang)}
              </div>
              <div class="col-7 stack-md">
                <div class="subcard grid grid-2" style="gap:10px;">
                  ${meters.map((m) => `
                    <div class="stack-sm" style="gap:4px;">
                      <div class="row-between small" style="font-weight:800;">
                        <span>${m.lbl}</span>
                        <span>${m.val}%</span>
                      </div>
                      <div class="bar-track"><div class="bar-fill ${m.cls}" style="width:${m.val}%;"></div></div>
                    </div>
                  `).join('')}
                </div>
                <div class="row-wrap">
                  ${d.neuroNodes.map((n, i) => `
                    <button type="button" data-action="setNeuro" data-arg="${i}"
                      class="btn ${state.activeNeuro === i ? 'btn-dark' : 'btn-cream'}">${n.title}</button>
                  `).join('')}
                </div>
                <div class="subcard stack-sm" style="flex:1;">
                  <h3 class="h3">${node.title}</h3>
                  <div class="card" style="padding:12px;border-radius:12px;">
                    <div class="small text-gold" style="font-weight:800;">${d.practiceLbl}</div>
                    <div style="font-weight:700;font-size:13.5px;">${node.practice}</div>
                  </div>
                  <div class="card" style="padding:12px;border-radius:12px;">
                    <div class="small" style="font-weight:800;">${d.mechLbl}</div>
                    <p class="muted small" style="margin:4px 0 0;">${node.mech}</p>
                  </div>
                  <div class="gold-card small">
                    <div style="font-weight:800;">✦ ${d.coachLbl}</div>
                    <p style="margin:4px 0 0;">${node.coach}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section class="card stack-md">
            <div class="row-between">
              <div><h2 class="h2">${d.evTitle}</h2><p class="muted small" style="margin:4px 0 0;">${d.evSub}</p></div>
              <div class="row-wrap">
                ${['all', 'institutions', 'thinkers'].map((f) => `
                  <button type="button" data-action="setEvidenceFilter" data-arg="${f}"
                    class="btn ${state.evidenceFilter === f ? 'btn-dark' : 'btn-cream'}">${d.filters[f]}</button>
                `).join('')}
              </div>
            </div>

            ${showInst ? `
              <div class="stack-sm">
                <h3 class="h3">● ${d.instHeading}</h3>
                <div class="grid grid-3 items-stretch">
                  ${d.institutions.map((item) => {
                    const isOpen = Boolean(state.openEvidence[item.id]);
                    const isCopied = state.copiedId === item.id;
                    return `
                      <div class="dark-card stack-sm" style="justify-content:space-between;">
                        <div class="stack-sm">
                          <span class="badge badge-dark">${item.tag}</span>
                          <h4 style="margin:0;color:#FFF;">${item.name}</h4>
                          <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.9);">${item.quote}</p>
                        </div>
                        <div class="stack-sm" style="margin-top:auto;">
                          <div style="background:rgba(255,255,255,0.08);border-radius:10px;padding:10px;font-size:11px;color:rgba(255,255,255,0.85);">
                            <strong class="text-gold-lt">${d.refLbl}</strong> ${item.ref}
                          </div>
                          ${isOpen ? `<div class="gold-card small" style="color:var(--ink-main);">${item.use}</div>` : ''}
                          <div class="row-between">
                            <button type="button" data-action="toggleEvidence" data-arg="${item.id}" class="btn btn-dark">${isOpen ? d.hideBtn : d.howBtn}</button>
                            <button type="button" data-action="copyEvidence" data-arg="${item.id}" class="btn btn-dark">${isCopied ? d.copiedBtn : d.copyBtn}</button>
                          </div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : ''}

            ${showThink ? `
              <div class="stack-sm">
                <h3 class="h3">● ${d.thinkHeading}</h3>
                <div class="grid grid-3 items-stretch">
                  ${d.thinkers.map((item) => {
                    const isOpen = Boolean(state.openEvidence[item.id]);
                    const isCopied = state.copiedId === item.id;
                    return `
                      <div class="subcard stack-sm" style="justify-content:space-between;">
                        <div class="stack-sm">
                          <div class="row-wrap" style="gap:10px;">
                            <div style="width:42px;height:42px;border-radius:50%;background:var(--slate-dark);color:var(--gold-light);border:2px solid var(--gold-royal);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;">${item.mono}</div>
                            <div>
                              <div class="small text-gold" style="font-weight:700;">${item.role}</div>
                              <h4 class="h3">${item.name}</h4>
                            </div>
                          </div>
                          <p style="margin:0;font-size:13px;font-weight:600;">${item.quote}</p>
                        </div>
                        <div class="stack-sm" style="margin-top:auto;">
                          <div class="card" style="padding:10px;border-radius:10px;font-size:11px;color:var(--ink-muted);">
                            <strong class="text-gold">${d.refLbl}</strong> ${item.ref}
                          </div>
                          ${isOpen ? `<div class="gold-card small">${item.use}</div>` : ''}
                          <div class="row-between">
                            <button type="button" data-action="toggleEvidence" data-arg="${item.id}" class="btn">${isOpen ? d.hideBtn : d.howBtn}</button>
                            <button type="button" data-action="copyEvidence" data-arg="${item.id}" class="btn">${isCopied ? d.copiedBtn : d.copyBtn}</button>
                          </div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : ''}

            <div class="gold-card" style="text-align:center;">
              <div class="small text-gold" style="font-weight:800;">${d.consensusTitle}</div>
              <p style="margin:4px 0 0;font-weight:800;">${d.consensusText}</p>
            </div>
          </section>
        </div>
      `;
    }

    // Module 6: Toolkit
    const d = DATA.m6[state.lang];
    let tabHtml = '';
    if (state.activeToolkitTab === 0) {
      tabHtml = `
        <div class="grid grid-2 items-stretch">
          ${d.scripts.map((sc, i) => `
            <div class="subcard stack-sm" style="justify-content:space-between;">
              <div class="stack-sm">
                <span class="badge">${sc.tag}</span>
                <h3 class="h3">${sc.title}</h3>
                <p class="muted" style="margin:0;">${sc.text}</p>
              </div>
              <button type="button" data-action="copyToolkitScript" data-arg="${i}" class="btn" style="align-self:flex-start;">${d.copyBtn}</button>
            </div>
          `).join('')}
        </div>
      `;
    } else if (state.activeToolkitTab === 1) {
      const filtered = state.shiftTheme === 'all' ? d.shiftCards : d.shiftCards.filter((c) => c.theme === state.shiftTheme);
      tabHtml = `
        <div class="stack-md">
          <div class="row-wrap">
            ${Object.keys(d.themeFilters).map((k) => `
              <button type="button" data-action="setShiftTheme" data-arg="${k}"
                class="btn ${state.shiftTheme === k ? 'btn-dark' : 'btn-cream'}">${d.themeFilters[k]}</button>
            `).join('')}
          </div>
          ${filtered.map((card) => `
            <div class="subcard stack-sm">
              <span class="badge">${card.badge}</span>
              <div class="grid grid-3 items-stretch">
                <div class="card" style="padding:14px;border-radius:12px;"><div class="small muted" style="font-weight:800;">${d.shiftLabels.trad}</div><p class="small" style="margin:6px 0 0;">${card.trad}</p></div>
                <div class="panel-rose"><div class="small" style="font-weight:800;">${d.shiftLabels.trap}</div><p class="small" style="margin:6px 0 0;">${card.trap}</p></div>
                <div class="dark-card" style="padding:14px;"><div class="small text-gold-lt" style="font-weight:800;">${d.shiftLabels.ihsan}</div><p class="small" style="margin:6px 0 0;">${card.ihsan}</p></div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      tabHtml = `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>${d.mapHeaders.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody>${d.mapRows.map((r) => `<tr><td style="font-weight:700;">${r[0]}</td><td class="text-gold" style="font-weight:700;">${r[1]}</td><td class="muted">${r[2]}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      `;
    }

    return `
      <div class="stack-lg animate-fade-in">
        ${renderSessionHero(DATA, state, 1, d.title, d.sub)}
        <section class="card stack-md">
          <div class="row-wrap" style="border-bottom:1px solid var(--card-border);padding-bottom:14px;">
            ${d.tabs.map((t, i) => `
              <button type="button" data-action="setToolkitTab" data-arg="${i}"
                class="btn ${state.activeToolkitTab === i ? 'btn-dark' : 'btn-cream'}">${t}</button>
            `).join('')}
          </div>
          ${tabHtml}
        </section>
      </div>
    `;
  }

  global.ViewHelpers = { renderSessionHero, buildWheelInsightsHTML, getWheelStats };
  global.Session1View = { render: renderSession1 };
})(window);
