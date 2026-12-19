(function (global) {
  'use strict';

  let logoSeq = 0;
  function getBrandLogoSVG(sizeClass) {
    const gid = 'icoachGrad_' + (++logoSeq);
    const cls = sizeClass || 'brand-svg';
    return `
      <svg class="${cls}" width="100%" height="100%" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="i Coach Emblem">
        <defs>
          <linearGradient id="${gid}" x1="12" y1="50" x2="108" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#174B4A"/>
            <stop offset="50%" stop-color="#2D7E79"/>
            <stop offset="100%" stop-color="#56A39B"/>
          </linearGradient>
        </defs>
        <path d="M35 55 C16 55, 10 41, 10 29 C10 16, 20 10, 29 14 C35 17, 38 25, 38 37 L38 58 C38 75, 47 87, 60 87 C73 87, 82 75, 82 58 L82 37 C82 25, 85 17, 91 14 C100 10, 110 16, 110 29 C110 41, 104 55, 85 55 C71 55, 63 49, 60 40 C57 49, 49 55, 35 55 Z"
          stroke="url(#${gid})" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M60 43 L60 22" stroke="url(#${gid})" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M60 8 C65 15, 65 23, 60 28 C55 23, 55 15, 60 8 Z" fill="url(#${gid})"/>
        <path d="M45 19 C51.5 18.5, 56.5 22.5, 58 29 C51.5 29.5, 46.5 25.5, 45 19 Z" fill="url(#${gid})"/>
        <path d="M75 19 C68.5 18.5, 63.5 22.5, 62 29 C68.5 29.5, 73.5 25.5, 75 19 Z" fill="url(#${gid})"/>
        <path d="M41 33 C47.5 31.5, 53.5 34.5, 57 40.5 C50.5 42, 44.5 39, 41 33 Z" fill="url(#${gid})"/>
        <path d="M79 33 C72.5 31.5, 66.5 34.5, 63 40.5 C69.5 42, 75.5 39, 79 33 Z" fill="url(#${gid})"/>
      </svg>
    `;
  }

  // Session 1 Al-Afiyah Radar Wheel
  function drawAfiyahWheel(DATA, state, targetCanvas, isExport) {
    const canvas = targetCanvas || document.getElementById('afiyah-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const d = DATA.m4[state.lang];
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    if (isExport) {
      ctx.fillStyle = '#FAF8F4';
      ctx.fillRect(0, 0, W, H);
    }
    const cx = W / 2, cy = isExport ? H / 2 + 34 : H / 2;
    const maxR = Math.min(W, H) * (isExport ? 0.31 : 0.34);
    const count = d.spokes.length;

    for (let r = 2; r <= 10; r += 2) {
      ctx.beginPath();
      ctx.arc(cx, cy, (maxR * r) / 10, 0, Math.PI * 2);
      ctx.strokeStyle = r === 10 ? '#1E2C32' : '#E5DEC9';
      ctx.lineWidth = r === 10 ? 1.8 : 1;
      ctx.stroke();
    }

    d.spokes.forEach((sp, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
      ctx.strokeStyle = (state.showCore4 && sp.core4) ? '#B38E44' : '#DCD4C2';
      ctx.lineWidth = (state.showCore4 && sp.core4) ? 2.2 : 1;
      ctx.stroke();

      const lx = cx + Math.cos(angle) * (maxR + 28);
      const ly = cy + Math.sin(angle) * (maxR + 22);
      ctx.font = '700 12px ' + (state.lang === 'ar' ? 'Cairo, sans-serif' : 'Plus Jakarta Sans, sans-serif');
      ctx.fillStyle = (state.showCore4 && sp.core4) ? '#9A7835' : '#1E2C32';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sp.label, lx, ly);
    });

    ctx.beginPath();
    d.spokes.forEach((sp, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
      const dist = (maxR * state.wheelScores[sp.key]) / 10;
      const px = cx + Math.cos(angle) * dist, py = cy + Math.sin(angle) * dist;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(179, 142, 68, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#B38E44';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    d.spokes.forEach((sp, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / count;
      const dist = (maxR * state.wheelScores[sp.key]) / 10;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = sp.key === 'spiritual' ? '#1E2C32' : '#B38E44';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#1E2C32';
    ctx.fill();
    ctx.strokeStyle = '#B38E44';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#E5C985';
    ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(state.wheelScores.spiritual), cx, cy);
  }

  // Session 3 GROW Pie-Wedge Wheel of Life (PDF p. 22)
  function drawMiniLifeWheel(spokes, scoresMap, lang) {
    const canvas = document.getElementById('mini-life-wheel');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, maxR = Math.min(W, H) * 0.34;
    const count = spokes.length;
    const colors = ['#F59E0B', '#EF4444', '#6366F1', '#D97706', '#9F1239', '#EAB308', '#DB2777', '#84CC16'];

    const step = (Math.PI * 2) / count;
    spokes.forEach((sp, i) => {
      const a0 = -Math.PI / 2 + i * step;
      const a1 = a0 + step;
      const val = scoresMap[sp.key] || 5;
      const r = (maxR * val) / 10;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 0.78;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Outer border of slice
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, a0, a1);
      ctx.closePath();
      ctx.strokeStyle = '#1E2C32';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const mid = (a0 + a1) / 2;
      const lx = cx + Math.cos(mid) * (maxR + 26);
      const ly = cy + Math.sin(mid) * (maxR + 22);
      ctx.font = '700 11px ' + (lang === 'ar' ? 'Cairo, sans-serif' : 'Plus Jakarta Sans, sans-serif');
      ctx.fillStyle = '#1E2C32';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${sp.label} (${val})`, lx, ly);
    });

    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#1E2C32';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#1E2C32';
    ctx.font = '800 9.5px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Wheel', cx, cy - 5);
    ctx.fillText('of Life', cx, cy + 6);
  }

  // Session 4 Concentric Shaded-Wedge Wheel (PDF p. 33) + Snapshot Comparison Overlay + Click-to-Paint
  function drawConcentricPetalWheel(canvasId, spokes, scoresMap, lang, compareSnapshot, targetCanvas, isExport) {
    const canvas = targetCanvas || document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    if (isExport) {
      ctx.fillStyle = '#FAF8F4';
      ctx.fillRect(0, 0, W, H);
    }

    const cx = W / 2, cy = isExport ? H / 2 + 34 : H / 2;
    const innerR = 22;
    const maxR = Math.min(W, H) * (isExport ? 0.30 : 0.33);
    const ringSpan = maxR - innerR;
    const count = spokes.length;
    const step = (Math.PI * 2) / count;
    const wedgeColors = ['#B38E44', '#2D7E79', '#D97706', '#2563EB', '#059669', '#9F1239', '#6D28D9'];

    // Draw each slice ring-by-ring (1..10)
    spokes.forEach((sp, i) => {
      const a0 = -Math.PI / 2 + i * step;
      const a1 = a0 + step;
      const val = scoresMap[sp.key] || 5;
      const baseColor = wedgeColors[i % wedgeColors.length];

      // Filled wedge up to val
      const fillR = innerR + (ringSpan * val) / 10;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a0) * innerR, cy + Math.sin(a0) * innerR);
      ctx.arc(cx, cy, fillR, a0, a1);
      ctx.lineTo(cx + Math.cos(a1) * innerR, cy + Math.sin(a1) * innerR);
      ctx.arc(cx, cy, innerR, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = baseColor;
      ctx.globalAlpha = 0.28;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = baseColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Concentric ring lines 1..10
      for (let r = 1; r <= 10; r++) {
        const rad = innerR + (ringSpan * r) / 10;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, a0, a1);
        ctx.strokeStyle = r === 10 ? '#1E2C32' : (r % 2 === 0 ? '#CFC5B0' : '#E8E1D3');
        ctx.lineWidth = r === 10 ? 1.8 : 0.9;
        ctx.stroke();
      }

      // Radial dividers
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a0) * innerR, cy + Math.sin(a0) * innerR);
      ctx.lineTo(cx + Math.cos(a0) * maxR, cy + Math.sin(a0) * maxR);
      ctx.strokeStyle = '#1E2C32';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Label outside slice
      const mid = (a0 + a1) / 2;
      const lx = cx + Math.cos(mid) * (maxR + 30);
      const ly = cy + Math.sin(mid) * (maxR + 24);
      ctx.font = '800 12px ' + (lang === 'ar' ? 'Cairo, sans-serif' : 'Plus Jakarta Sans, sans-serif');
      ctx.fillStyle = '#1E2C32';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${sp.label} (${val})`, lx, ly);
    });

    // Optional Baseline Snapshot Overlay (Dashed Teal Polygon)
    if (compareSnapshot && compareSnapshot.scores) {
      ctx.save();
      ctx.beginPath();
      spokes.forEach((sp, i) => {
        const mid = -Math.PI / 2 + (i + 0.5) * step;
        const bVal = compareSnapshot.scores[sp.key] || 5;
        const rad = innerR + (ringSpan * bVal) / 10;
        const px = cx + Math.cos(mid) * rad, py = cy + Math.sin(mid) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#174B4A';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    }

    // Center hub with overall average
    const avg = (spokes.reduce((a, s) => a + (scoresMap[s.key] || 5), 0) / count).toFixed(1);
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = '#1E2C32';
    ctx.fill();
    ctx.strokeStyle = '#B38E44';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = '#E5C985';
    ctx.font = '800 12px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(avg, cx, cy);
  }

  function hitTestConcentricWheel(canvas, clientX, clientY, spokes) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const innerR = 22, maxR = Math.min(canvas.width, canvas.height) * 0.33;
    const dx = x - cx, dy = y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < innerR || dist > maxR + 14) return null;

    let angle = Math.atan2(dy, dx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    const idx = Math.floor((angle / (Math.PI * 2)) * spokes.length) % spokes.length;
    const rawRing = Math.ceil(((dist - innerR) / (maxR - innerR)) * 10);
    const val = Math.min(10, Math.max(1, rawRing));
    return { key: spokes[idx].key, val: val };
  }

  // Session 1 Module 5: High-Craft Anatomical Neurobiology of Faith Map (Stress vs. Faith Mode)
  function renderNeuroSVG(activeIdx, mode, lang) {
    const isStress = mode === 'stress';
    const ar = lang === 'ar';
    const accent = isStress ? '#EF4444' : '#E5C985';
    const heartMain = isStress ? '#7F1D1D' : '#1E4E4B';
    const heartStroke = isStress ? '#FCA5A5' : '#E5C985';
    const vagusBase = isStress ? '#F87171' : '#56A39B';
    const callouts = ar
      ? ['الجهاز اللوزي (Amygdala)', 'العصب الحائر (Vagus Nerve)', 'القشرة الجبهية (PFC)', 'مسار المرونة (Resilience)', 'تناغم القلب (Heart Coherence)']
      : ['Amygdala (Threat Core)', 'Vagus Nerve Trunk', 'Prefrontal Cortex (PFC)', 'Resilience Circuit', 'Heart Coherence'];
    const nodeCoords = [
      { i: 0, x: 150, y: 112 },
      { i: 1, x: 148, y: 196 },
      { i: 2, x: 186, y: 84 },
      { i: 3, x: 116, y: 102 },
      { i: 4, x: 158, y: 304 },
    ];
    const activeCallout = callouts[activeIdx] || callouts[0];
    const badgeColor = isStress ? '#450A0A' : '#132A2E';
    const badgeBorder = isStress ? '#F87171' : '#E5C985';

    return `
      <svg viewBox="0 0 320 404" width="100%" style="max-width:340px;height:auto;" xmlns="http://www.w3.org/2000/svg" aria-label="Anatomical Neurobiology of Faith Map">
        <defs>
          <pattern id="neuroGrid2" width="22" height="22" patternUnits="userSpaceOnUse">
            <path d="M 22 0 L 0 0 0 22" fill="none" stroke="#648891" stroke-opacity="0.11" stroke-width="0.7"/>
          </pattern>
          <radialGradient id="heartAura2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${isStress ? '#EF4444' : '#E5C985'}" stop-opacity="${isStress ? '0.42' : '0.52'}"/>
            <stop offset="60%" stop-color="${isStress ? '#991B1B' : '#2D7E79'}" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#0F1F24" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="brainGlow2" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${isStress ? '#F87171' : '#56A39B'}" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#0F1F24" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="bodyGrad2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1E333B"/>
            <stop offset="100%" stop-color="#111E23"/>
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="320" height="404" fill="#0F1C21" rx="18"/>
        <rect x="0" y="0" width="320" height="404" fill="url(#neuroGrid2)" rx="18"/>

        <!-- Status Pill -->
        <rect x="78" y="10" width="164" height="24" rx="12" fill="${badgeColor}" stroke="${badgeBorder}" stroke-width="1.2"/>
        <text x="160" y="26" text-anchor="middle" fill="${isStress ? '#FECACA' : '#E5C985'}" font-size="9.5" font-weight="800">
          ${isStress ? (ar ? '● وضع القلق والسيطرة المفرطة' : '● Hyper-Control / Stress') : (ar ? '● وضع الإيمان والسكينة والخشوع' : '● Faith, Tawakkul & Calm')}
        </text>

        <!-- Resonance Rings -->
        <circle cx="158" cy="304" r="68" fill="url(#heartAura2)" class="${isStress ? 'stress-pulse-slow' : 'calm-pulse-slow'}"/>
        <circle cx="158" cy="304" r="46" fill="none" stroke="${accent}" stroke-opacity="0.28" stroke-dasharray="4 5" stroke-width="1.2"/>
        <circle cx="158" cy="304" r="60" fill="none" stroke="${vagusBase}" stroke-opacity="0.2" stroke-dasharray="2 6" stroke-width="1"/>
        <circle cx="154" cy="108" r="66" fill="url(#brainGlow2)"/>

        <!-- Refined Head & Torso Profile -->
        <path d="M148 44 C106 44, 84 72, 84 114 C84 140, 96 162, 108 178 L106 218 C72 228, 46 252, 34 298 L30 374 L286 374 L282 296 C272 252, 246 230, 208 218 L206 192 C214 188, 220 182, 221 174 C222 167, 217 163, 224 158 C229 154, 226 148, 221 146 C230 142, 232 137, 225 131 L234 122 C238 117, 234 112, 228 109 L218 96 C216 64, 192 44, 148 44 Z"
          fill="url(#bodyGrad2)" stroke="#6E959E" stroke-width="1.6" stroke-linejoin="round"/>

        <!-- Subtle Ribcage / Clavicle Arcs -->
        <path d="M98 242 Q158 258 218 242" fill="none" stroke="#6E959E" stroke-opacity="0.32" stroke-width="1.2"/>
        <path d="M84 282 Q158 270 232 282" fill="none" stroke="#6E959E" stroke-opacity="0.2" stroke-width="1"/>
        <path d="M90 326 Q158 318 226 326" fill="none" stroke="#6E959E" stroke-opacity="0.16" stroke-width="1"/>

        <!-- Layered Brain Silhouette + Cortical Folds -->
        <path d="M154 58 C122 58, 102 78, 102 106 C102 126, 114 140, 132 142 C138 152, 152 156, 162 150 C178 150, 194 140, 200 124 C208 114, 210 96, 202 82 C194 66, 176 58, 154 58 Z"
          fill="#132227" stroke="#6E959E" stroke-width="1.5"/>
        <!-- Prefrontal Cortex Highlight -->
        <path d="M170 64 C190 66, 204 82, 204 102 C204 114, 196 126, 184 128 C172 114, 168 88, 170 64 Z"
          fill="${activeIdx === 2 ? 'rgba(229,201,133,0.34)' : (isStress ? 'rgba(100,116,139,0.16)' : 'rgba(86,163,155,0.22)')}" stroke="${activeIdx === 2 ? '#E5C985' : '#56A39B'}" stroke-opacity="0.65" stroke-width="1.1"/>
        <!-- Amygdala / Limbic Core Highlight -->
        <ellipse cx="150" cy="112" rx="18" ry="14"
          fill="${isStress ? 'rgba(239,68,68,0.42)' : (activeIdx === 0 ? 'rgba(229,201,133,0.38)' : 'rgba(86,163,155,0.2)')}"
          stroke="${isStress ? '#F87171' : '#E5C985'}" stroke-opacity="0.8" stroke-width="1.2"/>
        <!-- Cortical Gyri Curves -->
        <path d="M118 88 C130 78, 146 80, 156 90 C166 80, 182 82, 190 94" fill="none" stroke="${vagusBase}" stroke-opacity="0.45" stroke-width="1.1"/>
        <path d="M112 108 C126 102, 140 108, 152 118 C164 110, 178 110, 190 118" fill="none" stroke="${vagusBase}" stroke-opacity="0.4" stroke-width="1.1"/>

        <!-- Brainstem & Sculpted Vagus Nerve Trunk -->
        <path d="M144 142 C142 164, 140 192, 140 232" fill="none" stroke="#6E959E" stroke-opacity="0.45" stroke-width="5" stroke-linecap="round"/>
        <path d="M148 142 C154 176, 146 218, 156 286" fill="none" stroke="${activeIdx === 1 ? accent : vagusBase}" stroke-width="${activeIdx === 1 ? '3.5' : '2'}" stroke-dasharray="6 4" class="neural-flow"/>
        <path d="M138 146 C126 184, 128 228, 146 288" fill="none" stroke="${activeIdx === 3 ? accent : '#4B6B73'}" stroke-width="${activeIdx === 3 ? '2.8' : '1.2'}" stroke-dasharray="5 5" class="${activeIdx === 3 ? 'neural-flow' : ''}"/>
        <path d="M186 86 C178 128, 172 192, 166 284" fill="none" stroke="${activeIdx === 2 ? accent : '#4B6B73'}" stroke-width="${activeIdx === 2 ? '3' : '1.3'}" stroke-dasharray="5 4" class="${activeIdx === 2 ? 'neural-flow' : ''}"/>
        <path d="M150 112 C156 156, 158 214, 158 286" fill="none" stroke="${activeIdx === 0 ? accent : (isStress ? '#F87171' : '#4B6B73')}" stroke-width="${activeIdx === 0 ? '3' : '1.4'}" stroke-dasharray="5 4" class="${activeIdx === 0 || isStress ? 'neural-flow' : ''}"/>

        <!-- Sculpted Heart -->
        <g transform="translate(158, 302)">
          <path d="M-4 -26 C-4 -39, 12 -39, 14 -24 M-11 -22 L-11 -33 M4 -26 L7 -36" fill="none" stroke="${heartStroke}" stroke-opacity="0.72" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M-16 -17 C-25 -3, -20 19, -2 32 C14 27, 25 11, 20 -7 C18 -18, 9 -25, -2 -22 C-9 -22, -13 -20, -16 -17 Z"
            fill="${heartMain}" stroke="${heartStroke}" stroke-width="2"/>
          <path d="M-10 -8 Q-2 -14, 8 -4 Q2 10, -2 18 Q-8 8, -10 -8 Z" fill="${accent}" fill-opacity="0.18"/>
          <circle cx="0" cy="3" r="14" fill="none" stroke="${heartStroke}" stroke-opacity="0.5" stroke-width="1" stroke-dasharray="2 3"/>
        </g>

        <!-- Interactive Neural Hotspots -->
        ${nodeCoords.map((nc) => {
          const isAct = activeIdx === nc.i;
          return `
            <g data-action="setNeuro" data-arg="${nc.i}" style="cursor:pointer;">
              ${isAct ? `<circle cx="${nc.x}" cy="${nc.y}" r="18" fill="none" stroke="${accent}" stroke-width="1.6" stroke-opacity="0.65" class="neuro-ring-ping"/>` : ''}
              <circle cx="${nc.x}" cy="${nc.y}" r="${isAct ? 12.5 : 10.5}" fill="${isAct ? (isStress ? '#DC2626' : '#B38E44') : '#15252B'}" stroke="${isAct ? '#FFFFFF' : '#E5C985'}" stroke-width="${isAct ? 2.2 : 1.5}"/>
              <text x="${nc.x}" y="${nc.y + 4}" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="800">${nc.i + 1}</text>
            </g>
          `;
        }).join('')}

        <!-- Active Anatomical Callout Footer -->
        <rect x="28" y="366" width="264" height="28" rx="10" fill="${badgeColor}" stroke="${badgeBorder}" stroke-opacity="0.7" stroke-width="1.2"/>
        <text x="160" y="384" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="800">
          ${activeIdx + 1}. ${activeCallout}
        </text>
      </svg>
    `;
  }

  // Session 3 Module 3: Dynamic Architectural Canyon & Suspension Bridge (Inner vs. Outer Self)
  function renderInnerOuterBridgeSVG(gapLevel, anchorsMap, lang) {
    const ar = lang === 'ar';
    const anchors = anchorsMap || {};
    const anchorCount = [0, 1, 2].filter((k) => Boolean(anchors[String(k)])).length;
    // Gap narrows visually with lower slider AND each active Taqwa bridge anchor
    const effectiveGap = Math.max(1, Math.min(10, Number(gapLevel || 6) - anchorCount * 1.4));
    const halfChasm = 18 + effectiveGap * 11; // px from center 320
    const leftEdge = Math.max(120, Math.round(320 - halfChasm));
    const rightEdge = Math.min(520, Math.round(320 + halfChasm));
    const isHigh = effectiveGap >= 6.5;
    const isMid = effectiveGap >= 3.5 && effectiveGap < 6.5;
    const accent = isHigh ? '#F87171' : (isMid ? '#FBBF24' : '#34D399');
    const leftTitle = ar ? 'الظاهر' : 'Inner Self';
    const leftSub = ar ? 'سلوك • كلام • اختيارات' : 'Beliefs • Intentions • Values';
    const rightTitle = ar ? 'الباطن' : 'Outer Action';
    const rightSub = ar ? 'قناعات • نوايا • قيم' : 'Speech • Habits • Choices';
    const bridgeColor = anchorCount === 3 ? '#34D399' : '#E5C985';
    const span = rightEdge - leftEdge;

    return `
      <svg viewBox="0 0 640 206" width="100%" style="min-width:460px;height:auto;" xmlns="http://www.w3.org/2000/svg" aria-label="Inner and Outer Alignment Bridge">
        <defs>
          <linearGradient id="skyGapGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#132227"/>
            <stop offset="100%" stop-color="${isHigh ? '#2B1418' : (isMid ? '#232419' : '#102A28')}"/>
          </linearGradient>
          <linearGradient id="cliffGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#274048"/>
            <stop offset="100%" stop-color="#122026"/>
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="640" height="206" rx="16" fill="url(#skyGapGrad)"/>

        <!-- Subtle Tension / Harmony Aura Inside Canyon -->
        <rect x="${leftEdge}" y="70" width="${span}" height="122" fill="${accent}" fill-opacity="${isHigh ? '0.14' : (isMid ? '0.09' : '0.12')}"/>

        <!-- Left Cliff -->
        <path d="M0 92 L${leftEdge} 92 L${leftEdge - 14} 206 L0 206 Z" fill="url(#cliffGrad)" stroke="${ar ? '#B38E44' : '#56A39B'}" stroke-width="2"/>
        <!-- Right Cliff -->
        <path d="M${rightEdge} 92 L640 92 L640 206 L${rightEdge + 14} 206 Z" fill="url(#cliffGrad)" stroke="${ar ? '#56A39B' : '#B38E44'}" stroke-width="2"/>

        <!-- Bridge Anchor Towers -->
        <rect x="${leftEdge - 12}" y="52" width="10" height="42" rx="3" fill="#B38E44"/>
        <rect x="${rightEdge + 2}" y="52" width="10" height="42" rx="3" fill="#B38E44"/>

        <!-- Arch & Suspension Cables (Lock In With Each Anchor) -->
        ${anchorCount >= 1 ? `
          <path d="M${leftEdge - 7} 56 Q320 ${anchorCount === 3 ? 82 : 110} ${rightEdge + 7} 56" fill="none" stroke="${bridgeColor}" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="${leftEdge + span * 0.25}" y1="74" x2="${leftEdge + span * 0.25}" y2="96" stroke="${bridgeColor}" stroke-width="1.3" stroke-opacity="0.7"/>
          <line x1="${leftEdge + span * 0.75}" y1="74" x2="${leftEdge + span * 0.75}" y2="96" stroke="${bridgeColor}" stroke-width="1.3" stroke-opacity="0.7"/>
        ` : `
          <path d="M${leftEdge - 7} 56 Q320 120 ${rightEdge + 7} 56" fill="none" stroke="#F87171" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="6 6"/>
        `}

        <!-- Bridge Deck Planks -->
        ${[0, 1, 2, 3, 4].map((pIdx) => {
          const pw = Math.max(10, (span - 16) / 5);
          const px = leftEdge + 8 + pIdx * pw;
          const solid = anchorCount >= 2 || (!isHigh && (pIdx === 0 || pIdx === 4)) || anchorCount === 3;
          const yDrop = !solid && isHigh ? (pIdx === 2 ? 20 : 9) : 0;
          return `<rect x="${px + 1.5}" y="${93 + yDrop}" width="${pw - 3}" height="8" rx="3" fill="${solid ? bridgeColor : '#7F1D1D'}" fill-opacity="${solid ? '0.92' : '0.68'}"/>`;
        }).join('')}

        <!-- Golden Center Keystone When Aligned -->
        ${effectiveGap <= 3.6 || anchorCount === 3 ? `
          <circle cx="320" cy="96" r="14" fill="#065F46" stroke="#34D399" stroke-width="2.2"/>
          <text x="320" y="100" text-anchor="middle" fill="#FFFFFF" font-size="11" font-weight="800">✓</text>
        ` : `
          <text x="320" y="140" text-anchor="middle" fill="${accent}" font-size="11" font-weight="800">
            ${ar ? '⚡ فجوة الصراع الداخلي' : '⚡ Conflict Gap'} (${effectiveGap.toFixed(1)}/10)
          </text>
        `}

        <!-- Cliff Labels -->
        <text x="${Math.round(leftEdge / 2)}" y="138" text-anchor="middle" fill="#FFFFFF" font-size="15" font-weight="800">${leftTitle}</text>
        <text x="${Math.round(leftEdge / 2)}" y="160" text-anchor="middle" fill="#E5C985" font-size="9.5" font-weight="700">${leftSub}</text>
        <text x="${Math.round((rightEdge + 640) / 2)}" y="138" text-anchor="middle" fill="#FFFFFF" font-size="15" font-weight="800">${rightTitle}</text>
        <text x="${Math.round((rightEdge + 640) / 2)}" y="160" text-anchor="middle" fill="#E5C985" font-size="9.5" font-weight="700">${rightSub}</text>

        <!-- Top Badge -->
        <rect x="200" y="14" width="240" height="24" rx="12" fill="rgba(15,28,33,0.85)" stroke="${accent}" stroke-width="1.2"/>
        <text x="320" y="30" text-anchor="middle" fill="${accent}" font-size="10" font-weight="800">
          ${ar ? `جسور التقوى المفعّلة: ${anchorCount} / 3` : `Taqwa Alignment Bridges: ${anchorCount} / 3`}
        </text>
      </svg>
    `;
  }

  // Session 2: Interactive 3-Circle Ihsan Venn with Clickable Intersections
  function renderIhsanTriadSVG(activeZone, lang) {
    const ar = lang === 'ar';
    return `
      <svg viewBox="0 0 360 300" width="100%" style="max-width:350px;height:auto;" xmlns="http://www.w3.org/2000/svg">
        <g data-action="setIhsanZone" data-arg="mind" style="cursor:pointer;">
          <circle cx="180" cy="100" r="72" fill="${activeZone === 'mind' ? 'rgba(179,142,68,0.34)' : 'rgba(86,163,155,0.16)'}" stroke="${activeZone === 'mind' ? '#E5C985' : '#56A39B'}" stroke-width="${activeZone === 'mind' ? '2.8' : '1.5'}"/>
          <text x="180" y="66" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800">${ar ? 'حضور العقل' : 'Presence of Mind'}</text>
        </g>
        <g data-action="setIhsanZone" data-arg="heart" style="cursor:pointer;">
          <circle cx="236" cy="190" r="72" fill="${activeZone === 'heart' ? 'rgba(179,142,68,0.34)' : 'rgba(86,163,155,0.16)'}" stroke="${activeZone === 'heart' ? '#E5C985' : '#56A39B'}" stroke-width="${activeZone === 'heart' ? '2.8' : '1.5'}"/>
          <text x="256" y="214" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800">${ar ? 'يقظة القلب' : 'Awakened Heart'}</text>
        </g>
        <g data-action="setIhsanZone" data-arg="ego" style="cursor:pointer;">
          <circle cx="124" cy="190" r="72" fill="${activeZone === 'ego' ? 'rgba(179,142,68,0.34)' : 'rgba(86,163,155,0.16)'}" stroke="${activeZone === 'ego' ? '#E5C985' : '#56A39B'}" stroke-width="${activeZone === 'ego' ? '2.8' : '1.5'}"/>
          <text x="104" y="214" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800">${ar ? 'التجرد من الأنا' : 'Ego Detachment'}</text>
        </g>
        <!-- Pairwise Intersection Hotspots -->
        <g data-action="setIhsanZone" data-arg="mind_heart" style="cursor:pointer;">
          <circle cx="216" cy="134" r="14" fill="${activeZone === 'mind_heart' ? '#B38E44' : '#1E2C32'}" stroke="#E5C985" stroke-width="1.6"/>
          <text x="216" y="138" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="800">1+2</text>
        </g>
        <g data-action="setIhsanZone" data-arg="mind_ego" style="cursor:pointer;">
          <circle cx="144" cy="134" r="14" fill="${activeZone === 'mind_ego' ? '#B38E44' : '#1E2C32'}" stroke="#E5C985" stroke-width="1.6"/>
          <text x="144" y="138" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="800">1+3</text>
        </g>
        <g data-action="setIhsanZone" data-arg="heart_ego" style="cursor:pointer;">
          <circle cx="180" cy="214" r="14" fill="${activeZone === 'heart_ego' ? '#B38E44' : '#1E2C32'}" stroke="#E5C985" stroke-width="1.6"/>
          <text x="180" y="218" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="800">2+3</text>
        </g>
        <!-- Center Hub -->
        <g data-action="setIhsanZone" data-arg="center" style="cursor:pointer;">
          <circle cx="180" cy="164" r="28" fill="${activeZone === 'center' ? '#B38E44' : '#1E2C32'}" stroke="#E5C985" stroke-width="2.4"/>
          <text x="180" y="168" text-anchor="middle" fill="#FFFFFF" font-size="12.5" font-weight="800">${ar ? 'الإحسان' : 'IHSAN'}</text>
        </g>
      </svg>
    `;
  }

  // Session 6: Animated Interlocking PERMA Gears
  function renderPermaGearsSVG(permaList, activeIdx) {
    const rot = activeIdx * 36;
    return `
      <svg viewBox="0 0 600 135" width="100%" style="min-width:460px;height:auto;" xmlns="http://www.w3.org/2000/svg">
        ${permaList.map((p, i) => {
          const cx = 70 + i * 115, cy = i % 2 === 0 ? 64 : 70;
          const act = activeIdx === i;
          const dir = i % 2 === 0 ? rot : -rot;
          return `
            <g data-action="setPerma" data-arg="${i}" style="cursor:pointer;">
              <g class="gear-spin" style="transform: rotate(${dir}deg);">
                <circle cx="${cx}" cy="${cy}" r="42" fill="none" stroke="${act ? '#E5C985' : '#4DA19B'}" stroke-width="6" stroke-dasharray="10 6"/>
                <circle cx="${cx}" cy="${cy}" r="34" fill="${act ? '#B38E44' : '#26363D'}" stroke="#E5C985" stroke-width="1.6"/>
              </g>
              <text x="${cx}" y="${cy + 7}" text-anchor="middle" fill="#FFFFFF" font-size="20" font-weight="800">${p.k}</text>
              <text x="${cx}" y="124" text-anchor="middle" fill="${act ? '#E5C985' : '#CBD5E1'}" font-size="10" font-weight="700">${p.st.split('+')[0].trim()}</text>
            </g>
          `;
        }).join('')}
      </svg>
    `;
  }

  // Session 8 Module 1: 4-Layer Underwater Iceberg SVG (PDF p. 84)
  function renderIceberg8SVG(activeLayer, lang) {
    const ar = lang === 'ar';
    return `
      <svg viewBox="0 0 560 300" width="100%" style="max-width:560px;height:auto;" xmlns="http://www.w3.org/2000/svg">
        <!-- Sky & Water Backdrop -->
        <rect x="0" y="0" width="560" height="92" fill="#EAF4FA" rx="14"/>
        <rect x="0" y="92" width="560" height="208" fill="#18323D" rx="0"/>
        <path d="M0 92 Q70 84, 140 92 T280 92 T420 92 T560 92" fill="none" stroke="#7CC4E8" stroke-width="2.5"/>
        <!-- Layer 0: Behavior & Results (Tip above water) -->
        <g data-action="setS8IceLayer" data-arg="0" style="cursor:pointer;">
          <polygon points="260,16 320,92 200,92" fill="${activeLayer === 0 ? '#B38E44' : '#FFFFFF'}" stroke="#1E2C32" stroke-width="1.8"/>
          <text x="260" y="72" text-anchor="middle" fill="${activeLayer === 0 ? '#FFFFFF' : '#1E2C32'}" font-size="11.5" font-weight="800">${ar ? 'السلوك والنتائج' : 'Behavior & Results'}</text>
        </g>
        <!-- Layer 1: Emotions -->
        <g data-action="setS8IceLayer" data-arg="1" style="cursor:pointer;">
          <polygon points="200,94 320,94 352,150 168,150" fill="${activeLayer === 1 ? '#B38E44' : '#DCEEF8'}" stroke="#1E2C32" stroke-width="1.4"/>
          <text x="260" y="127" text-anchor="middle" fill="${activeLayer === 1 ? '#FFFFFF' : '#1E2C32'}" font-size="12" font-weight="800">${ar ? 'المشاعر' : 'Emotions'}</text>
        </g>
        <!-- Layer 2: Thoughts -->
        <g data-action="setS8IceLayer" data-arg="2" style="cursor:pointer;">
          <polygon points="168,152 352,152 378,214 142,214" fill="${activeLayer === 2 ? '#B38E44' : '#B5D7EB'}" stroke="#1E2C32" stroke-width="1.4"/>
          <text x="260" y="188" text-anchor="middle" fill="${activeLayer === 2 ? '#FFFFFF' : '#1E2C32'}" font-size="12" font-weight="800">${ar ? 'الأفكار والتفسيرات' : 'Thoughts & Interpretations'}</text>
        </g>
        <!-- Layer 3: Root Values & Beliefs -->
        <g data-action="setS8IceLayer" data-arg="3" style="cursor:pointer;">
          <polygon points="142,216 378,216 334,284 186,284" fill="${activeLayer === 3 ? '#B38E44' : '#2D5E73'}" stroke="#E5C985" stroke-width="1.8"/>
          <text x="260" y="255" text-anchor="middle" fill="#FFFFFF" font-size="12.5" font-weight="800">${ar ? 'القيم والمعتقدات (الجذر)' : 'Values & Beliefs (Root)'}</text>
        </g>
        <!-- Upward Impact Arrow -->
        <path d="M465 274 L465 112" stroke="#E5C985" stroke-width="3" stroke-linecap="round"/>
        <polygon points="465,102 458,116 472,116" fill="#E5C985"/>
        <text x="465" y="290" text-anchor="middle" fill="#E5C985" font-size="10" font-weight="800">${ar ? 'التأثير يطلع من تحت لفوق' : 'Bottom-Up Impact ↑'}</text>
      </svg>
    `;
  }

  // Session 8 Module 1: Interactive Network of Stations Causal Graph (Leverage Halos)
  function renderNetworkOfStationsSVG(stations, weakKey, links, lang, rootCounts) {
    const pos = {
      taqwa: { x: 240, y: 50 },
      tawakkul: { x: 382, y: 102 },
      rida: { x: 400, y: 208 },
      yaqin: { x: 300, y: 274 },
      taslim: { x: 180, y: 274 },
      mahabbah: { x: 80, y: 208 },
      ubudiyyah: { x: 98, y: 102 }
    };
    const counts = rootCounts || {};
    const ar = lang === 'ar';
    return `
      <svg viewBox="0 0 480 328" width="100%" style="max-width:480px;height:auto;" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="netArrow" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#E5C985"/>
          </marker>
        </defs>
        <circle cx="240" cy="168" r="118" fill="none" stroke="#4B6B73" stroke-opacity="0.24" stroke-dasharray="4 4"/>
        ${(links || []).map((lnk) => {
          const p1 = pos[lnk.from], p2 = pos[lnk.to];
          if (!p1 || !p2) return '';
          const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1;
          const x1 = p1.x + (dx / len) * 28, y1 = p1.y + (dy / len) * 28;
          const x2 = p2.x - (dx / len) * 32, y2 = p2.y - (dy / len) * 32;
          const mx = (x1 + x2) / 2 + (-dy / len) * 14;
          const my = (y1 + y2) / 2 + (dx / len) * 14;
          const isToWeak = lnk.to === weakKey;
          return `<path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" fill="none" stroke="${isToWeak ? '#E5C985' : '#56A39B'}" stroke-opacity="${isToWeak ? '0.95' : '0.68'}" stroke-width="${isToWeak ? 2.8 : 2}" marker-end="url(#netArrow)" class="neural-flow"/>`;
        }).join('')}
        ${stations.map((st) => {
          const p = pos[st.key];
          const isWeak = st.key === weakKey;
          const outCnt = counts[st.key] || 0;
          const isRoot = outCnt > 0;
          return `
            <g data-action="setNetStation" data-arg="${st.key}" style="cursor:pointer;">
              ${isRoot ? `<circle cx="${p.x}" cy="${p.y}" r="${28 + outCnt * 4}" fill="none" stroke="#E5C985" stroke-opacity="0.32" stroke-width="1.4" stroke-dasharray="3 3"/>` : ''}
              <circle cx="${p.x}" cy="${p.y}" r="${isWeak ? 30 : 25}" fill="${isWeak ? '#9F1239' : (isRoot ? '#B38E44' : '#26363D')}" stroke="${isWeak ? '#FECDD3' : '#E5C985'}" stroke-width="${isWeak || isRoot ? 2.4 : 1.3}"/>
              <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="#FFFFFF" font-size="10.2" font-weight="800">${st.name}</text>
              ${outCnt > 0 ? `
                <circle cx="${p.x + 19}" cy="${p.y - 19}" r="9" fill="#065F46" stroke="#34D399" stroke-width="1.2"/>
                <text x="${p.x + 19}" y="${p.y - 15.5}" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="800">+${outCnt}</text>
              ` : ''}
            </g>
          `;
        }).join('')}
        <text x="240" y="164" text-anchor="middle" fill="#E5C985" font-size="10" font-weight="800">${ar ? 'شبكة التأثير' : 'Influence Map'}</text>
        <text x="240" y="179" text-anchor="middle" fill="#94A3B8" font-size="8.5" font-weight="700">${ar ? 'اضغط أي منزلة' : 'Click any node'}</text>
      </svg>
    `;
  }

  // Session 8 Module 2: Refined Anatomical Somatic Body-Map SVG (No Overlapping Circles)
  function renderSomaticBodySVG(activeZone, lang, intensity) {
    const ar = lang === 'ar';
    const lvl = Number(intensity || 6);
    const toneFill = lvl >= 7 ? 'rgba(225,29,72,0.52)' : (lvl >= 4 ? 'rgba(179,142,68,0.52)' : 'rgba(16,185,129,0.48)');
    const toneStroke = lvl >= 7 ? '#FDA4AF' : (lvl >= 4 ? '#E5C985' : '#6EE7B7');
    const zones = [
      { id: 'head', cx: 130, cy: 48, r: 17, lbl: ar ? 'الرأس' : 'Head' },
      { id: 'throat', cx: 130, cy: 90, r: 13, lbl: ar ? 'الحلق' : 'Throat' },
      { id: 'shoulders', cx: 74, cy: 122, r: 15, lbl: ar ? 'الأكتاف' : 'Shoulders' },
      { id: 'chest', cx: 130, cy: 146, r: 21, lbl: ar ? 'الصدر' : 'Chest' },
      { id: 'stomach', cx: 130, cy: 210, r: 19, lbl: ar ? 'المعدة' : 'Gut' }
    ];
    return `
      <svg viewBox="0 0 260 276" width="100%" style="max-width:250px;height:auto;" xmlns="http://www.w3.org/2000/svg" aria-label="Somatic Body Map">
        <defs>
          <linearGradient id="somSilhouette" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#223840"/>
            <stop offset="100%" stop-color="#132227"/>
          </linearGradient>
        </defs>
        <!-- Head -->
        <ellipse cx="130" cy="48" rx="28" ry="33" fill="url(#somSilhouette)" stroke="#6E959E" stroke-width="1.6"/>
        <!-- Neck & Shoulders Silhouette -->
        <path d="M114 78 L114 96 C80 100, 48 118, 42 162 L38 258 L222 258 L218 162 C212 118, 180 100, 146 96 L146 78 Z"
          fill="url(#somSilhouette)" stroke="#6E959E" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- Subtle Shoulder Mirror Marker -->
        <circle cx="186" cy="122" r="10" fill="rgba(86,163,155,0.12)" stroke="#6E959E" stroke-opacity="0.35" stroke-dasharray="2 3"/>
        <line x1="89" y1="122" x2="176" y2="122" stroke="#6E959E" stroke-opacity="0.18" stroke-dasharray="3 4"/>
        ${zones.map((z) => {
          const act = activeZone === z.id;
          return `
            <g data-action="setBodyZone" data-arg="${z.id}" style="cursor:pointer;">
              ${act ? `<circle cx="${z.cx}" cy="${z.cy}" r="${z.r + 9}" fill="none" stroke="${toneStroke}" stroke-width="1.5" stroke-opacity="0.6" class="neuro-ring-ping"/>` : ''}
              <circle cx="${z.cx}" cy="${z.cy}" r="${z.r}" fill="${act ? toneFill : 'rgba(86,163,155,0.2)'}" stroke="${act ? toneStroke : '#94A3B8'}" stroke-width="${act ? 2.4 : 1.2}"/>
              <text x="${z.cx}" y="${z.cy + 3.5}" text-anchor="middle" fill="#FFFFFF" font-size="${z.id === 'shoulders' ? 7.6 : 9.2}" font-weight="800">${z.lbl}</text>
            </g>
          `;
        }).join('')}
      </svg>
    `;
  }

  // Session 9 Module 1: Dual-Arrow Dilts Pyramid SVG (True RTL Mirroring in Arabic)
  function renderDiltsPyramidSVG(activeLvl, lang) {
    const ar = lang === 'ar';
    const names = ar
      ? ['الغاية', 'الهوية', 'القيم والمعتقدات', 'القدرات والمهارات', 'السلوك', 'البيئة']
      : ['Purpose', 'Identity', 'Values & Beliefs', 'Capabilities', 'Behavior', 'Environment'];
    const colors = ['#DC2626', '#65A30D', '#7C3AED', '#0D9488', '#D97706', '#2563EB'];
    const upX = ar ? 424 : 36;
    const downX = ar ? 36 : 424;
    return `
      <svg viewBox="0 0 460 250" width="100%" style="max-width:460px;height:auto;" xmlns="http://www.w3.org/2000/svg">
        <!-- Upward Awareness Arrow (Right in AR, Left in EN) -->
        <path d="M${upX} 225 L${upX} 32" stroke="#34D399" stroke-width="5" stroke-linecap="round"/>
        <polygon points="${upX},18 ${upX - 10},38 ${upX + 10},38" fill="#34D399"/>
        <text x="${upX}" y="242" text-anchor="middle" fill="#34D399" font-size="9.5" font-weight="800">${ar ? 'الوعي' : 'Awareness'}</text>
        <!-- Downward Cascade Arrow (Left in AR, Right in EN) -->
        <path d="M${downX} 22 L${downX} 218" stroke="#F87171" stroke-width="5" stroke-linecap="round"/>
        <polygon points="${downX},232 ${downX - 10},212 ${downX + 10},212" fill="#F87171"/>
        <text x="${downX}" y="245" text-anchor="middle" fill="#F87171" font-size="9.5" font-weight="800">${ar ? 'أثر التغيير' : 'Cascade'}</text>
        <!-- 6 Pyramid Tiers -->
        ${names.map((nm, idx) => {
          const lvl = 5 - idx;
          const y = 18 + idx * 36;
          const halfW = 38 + idx * 24;
          const act = activeLvl === lvl;
          return `
            <g data-action="setDiltsLvl" data-arg="${lvl}" style="cursor:pointer;">
              <rect x="${230 - halfW}" y="${y}" width="${halfW * 2}" height="31" rx="8" fill="${colors[idx]}" fill-opacity="${act ? '1' : '0.68'}" stroke="${act ? '#E5C985' : '#FFFFFF'}" stroke-width="${act ? '2.5' : '0.8'}"/>
              <text x="230" y="${y + 19}" text-anchor="middle" fill="#FFFFFF" font-size="11.5" font-weight="800">${nm}</text>
            </g>
          `;
        }).join('')}
      </svg>
    `;
  }

  global.SvgDiagrams = {
    getBrandLogoSVG,
    drawAfiyahWheel,
    drawMiniLifeWheel,
    drawConcentricPetalWheel,
    hitTestConcentricWheel,
    renderNeuroSVG,
    renderInnerOuterBridgeSVG,
    renderIhsanTriadSVG,
    renderPermaGearsSVG,
    renderIceberg8SVG,
    renderNetworkOfStationsSVG,
    renderSomaticBodySVG,
    renderDiltsPyramidSVG
  };
})(window);
