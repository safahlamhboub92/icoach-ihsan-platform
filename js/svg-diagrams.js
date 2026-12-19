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

  // Session 1 Module 5 Neurobiology SVG
  function renderNeuroSVG(activeIdx) {
    return `
      <svg viewBox="0 0 300 380" width="100%" style="max-width:300px;height:auto;" xmlns="http://www.w3.org/2000/svg" aria-label="Anatomical Neurobiology of Faith Map">
        <defs>
          <pattern id="neuroGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#4B6B73" stroke-opacity="0.14" stroke-width="0.7"/>
          </pattern>
          <radialGradient id="heartAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#E5C985" stop-opacity="0.55"/>
            <stop offset="55%" stop-color="#B38E44" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#B38E44" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="brainGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#56A39B" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#56A39B" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="300" height="380" fill="url(#neuroGrid)" rx="16"/>
        <circle cx="150" cy="108" r="88" fill="none" stroke="#648891" stroke-opacity="0.16" stroke-dasharray="3 5"/>
        <circle cx="155" cy="282" r="64" fill="none" stroke="#B38E44" stroke-opacity="0.18" stroke-dasharray="2 4"/>
        <circle cx="148" cy="102" r="56" fill="url(#brainGlow)"/>
        <circle cx="155" cy="282" r="52" fill="url(#heartAura)"/>
        <path d="M142 30 C104 30, 82 56, 82 96 C82 122, 92 142, 102 158 L100 198 C72 208, 48 228, 38 268 L34 366 L262 366 L256 266 C248 232, 224 214, 194 202 L192 178 C198 175, 204 170, 206 163 C208 156, 204 152, 210 148 C214 145, 212 140, 208 138 C215 135, 218 131, 212 126 L221 118 C224 115, 222 110, 217 107 L207 95 C208 62, 184 30, 142 30 Z"
          fill="#1D2D34" stroke="#648891" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M98 224 Q148 238 196 224" fill="none" stroke="#648891" stroke-opacity="0.45" stroke-width="1.2"/>
        <path d="M84 268 Q148 258 214 268" fill="none" stroke="#4B6B73" stroke-opacity="0.3" stroke-width="1"/>
        <path d="M146 48 C116 48, 98 66, 98 92 C98 112, 110 124, 126 126 C132 134, 144 138, 152 134 C166 134, 178 124, 184 112 C194 106, 196 90, 190 76 C184 58, 168 48, 146 48 Z"
          fill="#162227" stroke="#648891" stroke-width="1.5"/>
        <path d="M116 74 C126 66, 142 68, 150 78 C158 68, 174 72, 180 84" fill="none" stroke="#56A39B" stroke-opacity="0.45" stroke-width="1.1"/>
        <path d="M108 94 C120 88, 134 94, 144 102 C154 94, 168 96, 178 104" fill="none" stroke="#56A39B" stroke-opacity="0.45" stroke-width="1.1"/>
        <path d="M136 126 C134 146, 132 172, 132 212" fill="none" stroke="#648891" stroke-opacity="0.55" stroke-width="4" stroke-linecap="round"/>
        <path d="M174 78 C166 112, 162 170, 158 258" fill="none" stroke="${activeIdx === 2 ? '#E5C985' : '#4B6B73'}" stroke-width="${activeIdx === 2 ? '2.8' : '1.2'}" class="${activeIdx === 2 ? 'pathway-active' : ''}"/>
        <path d="M148 98 C152 138, 154 190, 155 262" fill="none" stroke="${activeIdx === 0 ? '#E5C985' : '#4B6B73'}" stroke-width="${activeIdx === 0 ? '2.8' : '1.2'}" class="${activeIdx === 0 ? 'pathway-active' : ''}"/>
        <path d="M116 96 C112 146, 118 214, 144 268" fill="none" stroke="${activeIdx === 3 ? '#E5C985' : '#4B6B73'}" stroke-width="${activeIdx === 3 ? '2.8' : '1.2'}" class="${activeIdx === 3 ? 'pathway-active' : ''}"/>
        <path d="M138 134 C144 176, 148 218, 152 268" fill="none" stroke="${activeIdx === 1 ? '#E5C985' : '#56A39B'}" stroke-width="${activeIdx === 1 ? '3.2' : '1.6'}" class="${activeIdx === 1 ? 'pathway-active' : ''}"/>
        <g transform="translate(154, 282)">
          <path d="M-4 -24 C-4 -36, 10 -36, 12 -22 M-10 -20 L-10 -30 M4 -24 L6 -33" fill="none" stroke="#B38E44" stroke-opacity="0.7" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M-14 -16 C-22 -4, -18 16, -2 28 C12 24, 22 10, 18 -6 C16 -16, 8 -22, -2 -20 C-8 -20, -12 -18, -14 -16 Z"
            fill="${activeIdx === 4 ? '#B38E44' : '#244A4D'}" stroke="#E5C985" stroke-width="1.6"/>
          <circle cx="0" cy="4" r="14" fill="none" stroke="#E5C985" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2 3"/>
        </g>
        <g data-action="setNeuro" data-arg="2" style="cursor:pointer;">
          <circle cx="174" cy="78" r="11" fill="${activeIdx === 2 ? '#B38E44' : '#162227'}" stroke="#E5C985" stroke-width="2" class="${activeIdx === 2 ? 'neuro-node-active' : ''}"/>
          <text x="174" y="82" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="800">3</text>
        </g>
        <g data-action="setNeuro" data-arg="0" style="cursor:pointer;">
          <circle cx="148" cy="98" r="11" fill="${activeIdx === 0 ? '#B38E44' : '#162227'}" stroke="#E5C985" stroke-width="2" class="${activeIdx === 0 ? 'neuro-node-active' : ''}"/>
          <text x="148" y="102" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="800">1</text>
        </g>
        <g data-action="setNeuro" data-arg="3" style="cursor:pointer;">
          <circle cx="116" cy="96" r="11" fill="${activeIdx === 3 ? '#B38E44' : '#162227'}" stroke="#E5C985" stroke-width="2" class="${activeIdx === 3 ? 'neuro-node-active' : ''}"/>
          <text x="116" y="100" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="800">4</text>
        </g>
        <g data-action="setNeuro" data-arg="1" style="cursor:pointer;">
          <circle cx="144" cy="186" r="11" fill="${activeIdx === 1 ? '#B38E44' : '#162227'}" stroke="#E5C985" stroke-width="2" class="${activeIdx === 1 ? 'neuro-node-active' : ''}"/>
          <text x="144" y="190" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="800">2</text>
        </g>
        <g data-action="setNeuro" data-arg="4" style="cursor:pointer;">
          <circle cx="154" cy="286" r="11.5" fill="${activeIdx === 4 ? '#B38E44' : '#162227'}" stroke="#E5C985" stroke-width="2" class="${activeIdx === 4 ? 'neuro-node-active' : ''}"/>
          <text x="154" y="290" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="800">5</text>
        </g>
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

  // Session 8 Module 1: Interactive Network of Stations Causal Graph (PDF p. 88)
  function renderNetworkOfStationsSVG(stations, weakKey, links, lang) {
    const pos = {
      taqwa: { x: 240, y: 48 },
      tawakkul: { x: 380, y: 100 },
      rida: { x: 400, y: 205 },
      yaqin: { x: 300, y: 270 },
      taslim: { x: 180, y: 270 },
      mahabbah: { x: 80, y: 205 },
      ubudiyyah: { x: 100, y: 100 }
    };
    const ar = lang === 'ar';
    return `
      <svg viewBox="0 0 480 320" width="100%" style="max-width:480px;height:auto;" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="netArrow" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
            <polygon points="0 0, 8 3.5, 0 7" fill="#E5C985"/>
          </marker>
        </defs>
        <circle cx="240" cy="166" r="112" fill="none" stroke="#4B6B73" stroke-opacity="0.28" stroke-dasharray="4 4"/>
        ${(links || []).map((lnk) => {
          const p1 = pos[lnk.from], p2 = pos[lnk.to];
          if (!p1 || !p2) return '';
          const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1;
          const x1 = p1.x + (dx / len) * 26, y1 = p1.y + (dy / len) * 26;
          const x2 = p2.x - (dx / len) * 30, y2 = p2.y - (dy / len) * 30;
          return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#E5C985" stroke-width="2.4" marker-end="url(#netArrow)" class="pathway-active"/>`;
        }).join('')}
        ${stations.map((st) => {
          const p = pos[st.key];
          const isWeak = st.key === weakKey;
          const isRoot = (links || []).some((l) => l.from === st.key);
          return `
            <g data-action="setNetStation" data-arg="${st.key}" style="cursor:pointer;">
              <circle cx="${p.x}" cy="${p.y}" r="${isWeak ? 28 : 24}" fill="${isWeak ? '#9F1239' : (isRoot ? '#B38E44' : '#26363D')}" stroke="#E5C985" stroke-width="${isWeak || isRoot ? 2.4 : 1.3}"/>
              <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" fill="#FFFFFF" font-size="10.5" font-weight="800">${st.name}</text>
            </g>
          `;
        }).join('')}
        <text x="240" y="168" text-anchor="middle" fill="#E5C985" font-size="10" font-weight="700">${ar ? 'شبكة المنازل' : 'Station Network'}</text>
      </svg>
    `;
  }

  // Session 8 Module 2: Clickable Somatic Body-Map SVG
  function renderSomaticBodySVG(activeZone, lang) {
    const ar = lang === 'ar';
    const zones = [
      { id: 'head', cx: 110, cy: 36, r: 14, lbl: ar ? 'الرأس' : 'Head' },
      { id: 'throat', cx: 110, cy: 66, r: 10, lbl: ar ? 'الحلق' : 'Throat' },
      { id: 'shoulders', cx: 70, cy: 92, r: 11, lbl: ar ? 'الأكتاف' : 'Shoulders' },
      { id: 'chest', cx: 110, cy: 112, r: 16, lbl: ar ? 'الصدر' : 'Chest' },
      { id: 'stomach', cx: 110, cy: 162, r: 15, lbl: ar ? 'المعدة' : 'Gut' }
    ];
    return `
      <svg viewBox="0 0 220 230" width="100%" style="max-width:210px;height:auto;" xmlns="http://www.w3.org/2000/svg">
        <!-- Minimalist Silhouette -->
        <circle cx="110" cy="36" r="22" fill="#1D2D34" stroke="#648891" stroke-width="1.6"/>
        <path d="M98 58 L98 72 C70 76, 52 94, 48 134 L48 214 L172 214 L172 134 C168 94, 150 76, 122 72 L122 58 Z"
          fill="#1D2D34" stroke="#648891" stroke-width="1.6" stroke-linejoin="round"/>
        ${zones.map((z) => {
          const act = activeZone === z.id;
          return `
            <g data-action="setBodyZone" data-arg="${z.id}" style="cursor:pointer;">
              <circle cx="${z.cx}" cy="${z.cy}" r="${z.r}" fill="${act ? 'rgba(179,142,68,0.55)' : 'rgba(86,163,155,0.22)'}" stroke="#E5C985" stroke-width="${act ? 2.4 : 1.2}" class="${act ? 'neuro-node-active' : ''}"/>
              <text x="${z.cx}" y="${z.cy + 3.5}" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="800">${z.lbl}</text>
            </g>
          `;
        }).join('')}
      </svg>
    `;
  }

  // Session 9 Module 1: Dual-Arrow Dilts Pyramid SVG (PDF p. 121)
  function renderDiltsPyramidSVG(activeLvl, lang) {
    const ar = lang === 'ar';
    const names = ar
      ? ['الغاية', 'الهوية', 'القيم والمعتقدات', 'القدرات والمهارات', 'السلوك', 'البيئة']
      : ['Purpose', 'Identity', 'Values & Beliefs', 'Capabilities', 'Behavior', 'Environment'];
    const colors = ['#DC2626', '#65A30D', '#7C3AED', '#0D9488', '#D97706', '#2563EB'];
    return `
      <svg viewBox="0 0 460 250" width="100%" style="max-width:460px;height:auto;" xmlns="http://www.w3.org/2000/svg">
        <!-- Upward Awareness Arrow (Left) -->
        <path d="M36 225 L36 32" stroke="#34D399" stroke-width="5" stroke-linecap="round"/>
        <polygon points="36,18 26,38 46,38" fill="#34D399"/>
        <text x="36" y="242" text-anchor="middle" fill="#34D399" font-size="9.5" font-weight="800">${ar ? 'الوعي' : 'Awareness'}</text>
        <!-- Downward Cascade Arrow (Right) -->
        <path d="M424 22 L424 218" stroke="#F87171" stroke-width="5" stroke-linecap="round"/>
        <polygon points="424,232 414,212 434,212" fill="#F87171"/>
        <text x="424" y="245" text-anchor="middle" fill="#F87171" font-size="9.5" font-weight="800">${ar ? 'أثر التغيير' : 'Cascade'}</text>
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
    renderIhsanTriadSVG,
    renderPermaGearsSVG,
    renderIceberg8SVG,
    renderNetworkOfStationsSVG,
    renderSomaticBodySVG,
    renderDiltsPyramidSVG
  };
})(window);
