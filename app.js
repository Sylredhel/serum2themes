(() => {
  const RELEASE_BASE = 'https://github.com/Sylredhel/serum2themes/releases/download/v1.0.0/';

  const TABS = [
    { id: 'osc',    label: 'OSC',    left: 13.84, width: 5.72 },
    { id: 'mix',    label: 'MIX',    left: 19.56, width: 5.72 },
    { id: 'fx',     label: 'FX',     left: 25.28, width: 5.72 },
    { id: 'matrix', label: 'MATRIX', left: 31.02, width: 5.72 },
    { id: 'global', label: 'GLOBAL', left: 36.74, width: 5.72 }
  ];

  const THEMES = [
    {
      realm: 'forest',
      slug: 'ash-walnut',
      name: 'Ash Walnut',
      zip: 'Ash-Walnut.zip',
      accent: '#5ad6ba',
      arcActive: '#5ad6ba',
      arcTrack: '#145c4e',
      halo: 'rgba(90, 214, 186, 0.08)',
      trayClass: 'tray-ash',
      defaults: { normal: 0.42, alt: 0.76 }
    },
    {
      realm: 'deepsea',
      slug: 'deep-sea-biolume',
      name: 'Deep Sea Biolume',
      zip: 'Deep-Sea-Biolume.zip',
      accent: '#42c4cc',
      arcActive: '#dce8f2',
      arcTrack: '#0e284e',
      halo: 'rgba(66, 196, 204, 0.11)',
      trayClass: '',
      defaults: { normal: 0.36, alt: 0.74 }
    },
    {
      realm: 'space',
      slug: 'universe-ic434',
      name: 'UNIVERSE IC 434',
      zip: 'UNIVERSE-IC-434.zip',
      accent: '#f0b8b0',
      arcActive: '#faf4e4',
      arcTrack: '#3a262a',
      halo: 'rgba(166, 46, 62, 0.14)',
      trayClass: '',
      defaults: { normal: 0.45, alt: 0.78 }
    },
    {
      realm: 'space',
      slug: 'universe-ngc6543',
      name: 'UNIVERSE NGC 6543',
      zip: 'UNIVERSE-NGC-6543.zip',
      accent: '#7ce8dc',
      arcActive: '#e4faf6',
      arcTrack: '#1d383c',
      halo: 'rgba(38, 152, 158, 0.14)',
      trayClass: '',
      defaults: { normal: 0.48, alt: 0.80 }
    },
    {
      realm: 'space',
      slug: 'universe-m45',
      name: 'UNIVERSE M45',
      zip: 'UNIVERSE-M45.zip',
      accent: '#a8b2ff',
      arcActive: '#eceeff',
      arcTrack: '#262444',
      halo: 'rgba(88, 94, 218, 0.15)',
      trayClass: '',
      defaults: { normal: 0.52, alt: 0.82 }
    },
    {
      realm: 'space',
      slug: 'universe-bright',
      name: 'UNIVERSE Bright',
      zip: 'UNIVERSE-Bright.zip',
      accent: '#f2e0a8',
      arcActive: '#f2e0a8',
      arcTrack: '#2a2e46',
      halo: 'rgba(116, 108, 204, 0.14)',
      trayClass: '',
      defaults: { normal: 0.56, alt: 0.84 }
    }
  ];

  const KNOB_SIZE = 54;
  const ARC_R = 24.5;
  const BLIP_HALF_DEG = 10.5;

  function polarToCartesian(cx, cy, r, degFromTop) {
    const rad = ((degFromTop - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeArc(cx, cy, r, startDeg, endDeg) {
    if (Math.abs(endDeg - startDeg) < 0.05) return '';
    const start = polarToCartesian(cx, cy, r, startDeg);
    const end = polarToCartesian(cx, cy, r, endDeg);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  }

  const TRACK_PATH = describeArc(30, 30, ARC_R, -135, 135);
  const DOT_MIN = polarToCartesian(30, 30, 27.6, -135);
  const DOT_MAX = polarToCartesian(30, 30, 27.6, 135);

  const stage = document.getElementById('stage');
  const realmTabs = Array.from(document.querySelectorAll('.realm-tab'));

  function renderKnobHtml(theme, kind) {
    const spriteUrl = `assets/knobs/${theme.slug}/${kind}.png`;
    const dotFill = theme.trayClass ? '#1c2024' : 'rgba(255,255,255,0.42)';
    const initVal = theme.defaults[kind];
    return `
      <div class="knob-dial" data-kind="${kind}" role="slider" tabindex="0"
           aria-label="${theme.name} ${kind}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(initVal * 100)}">
        <div class="knob-socket"></div>
        <svg class="knob-svg" viewBox="0 0 60 60" aria-hidden="true">
          <path d="${TRACK_PATH}" fill="none" stroke="${theme.arcTrack}" stroke-width="1.8" stroke-linecap="round" opacity="0.72" />
          <path class="knob-blip" d="" fill="none" stroke="${theme.arcActive}" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="${DOT_MIN.x.toFixed(1)}" cy="${DOT_MIN.y.toFixed(1)}" r="1.05" fill="${dotFill}" />
          <circle cx="${DOT_MAX.x.toFixed(1)}" cy="${DOT_MAX.y.toFixed(1)}" r="1.05" fill="${dotFill}" />
        </svg>
        <div class="knob-sprite" style="background-image:url('${spriteUrl}')"></div>
      </div>
    `;
  }

  function buildThemeBlock(theme) {
    const block = document.createElement('article');
    block.className = 'theme-block';
    block.style.setProperty('--t-accent', theme.accent);
    block.style.setProperty('--t-arc', theme.arcActive);
    block.style.setProperty('--t-halo', theme.halo);

    const slidesHtml = TABS.map(
      (t, i) =>
        `<img class="synth-slide${i === 0 ? ' active' : ''}" data-tab="${t.id}" src="assets/previews/${theme.slug}/${t.id}.jpg" alt="${theme.name} ${t.label}" loading="${i === 0 ? 'eager' : 'lazy'}" draggable="false" />`
    ).join('');

    const hotspotsHtml = TABS.map(
      (t, i) =>
        `<button type="button" class="serum-tab-hotspot${i === 0 ? ' active' : ''}" data-idx="${i}" style="left:${t.left}%;width:${t.width}%" aria-label="${theme.name} ${t.label}"></button>`
    ).join('');

    const dotsHtml = TABS.map(
      (t, i) =>
        `<button type="button" class="tab-dot${i === 0 ? ' active' : ''}" data-idx="${i}" aria-label="${t.label}"></button>`
    ).join('');

    block.innerHTML = `
      <div class="theme-bar">
        <h2 class="theme-title">${theme.name}</h2>
        <div class="theme-tools">
          <div class="knob-tray ${theme.trayClass}">
            ${renderKnobHtml(theme, 'normal')}
            ${renderKnobHtml(theme, 'alt')}
          </div>
          <a class="dl-btn" href="${RELEASE_BASE}${theme.zip}" download title="${theme.zip}" aria-label="Download ${theme.name}">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4v11" />
              <path d="M7.5 11.5 12 16l4.5-4.5" />
              <path d="M5 19.5h14" />
            </svg>
          </a>
        </div>
      </div>

      <div class="synth-frame" tabindex="0" aria-label="${theme.name}">
        ${slidesHtml}
        <div class="serum-hotspots">${hotspotsHtml}</div>
        <button type="button" class="nav-chevron prev" aria-label="Previous">‹</button>
        <button type="button" class="nav-chevron next" aria-label="Next">›</button>
        <button type="button" class="zoom-btn" aria-label="Fullscreen">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 3H4v4M16 3h4v4M20 16v4h-4M4 16v4h4" />
          </svg>
        </button>
      </div>

      <div class="tab-dots">${dotsHtml}</div>
    `;

    // Wire 5-tab Serum 2 switching
    let activeIdx = 0;
    const frame = block.querySelector('.synth-frame');
    const slides = Array.from(block.querySelectorAll('.synth-slide'));
    const hotspots = Array.from(block.querySelectorAll('.serum-tab-hotspot'));
    const dots = Array.from(block.querySelectorAll('.tab-dot'));

    function setTab(idx) {
      activeIdx = ((idx % TABS.length) + TABS.length) % TABS.length;
      const tabId = TABS[activeIdx].id;
      slides.forEach((s) => s.classList.toggle('active', s.dataset.tab === tabId));
      hotspots.forEach((h, i) => h.classList.toggle('active', i === activeIdx));
      dots.forEach((d, i) => d.classList.toggle('active', i === activeIdx));
    }

    hotspots.forEach((h) => h.addEventListener('click', () => setTab(Number(h.dataset.idx))));
    dots.forEach((d) => d.addEventListener('click', () => setTab(Number(d.dataset.idx))));
    block.querySelector('.nav-chevron.prev').addEventListener('click', () => setTab(activeIdx - 1));
    block.querySelector('.nav-chevron.next').addEventListener('click', () => setTab(activeIdx + 1));
    block.querySelector('.zoom-btn').addEventListener('click', () => openLightbox(theme, activeIdx, setTab));
    frame.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); setTab(activeIdx - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); setTab(activeIdx + 1); }
    });

    // Wire both compact interactive 121-frame knobs (authentic Serum 2 pointer blip arc!)
    block.querySelectorAll('.knob-dial').forEach((dial) => {
      const kind = dial.dataset.kind;
      const sprite = dial.querySelector('.knob-sprite');
      const blip = dial.querySelector('.knob-blip');
      let value = theme.defaults[kind];

      function applyValue(v) {
        value = Math.max(0, Math.min(1, v));
        const frameIdx = Math.round(value * 120);
        sprite.style.backgroundPosition = `0px ${-frameIdx * KNOB_SIZE}px`;

        // Authentic Serum 2 indicator: ONLY highlights a focused short arc right at the current pointer angle!
        const curDeg = -135 + value * 270;
        const a0 = Math.max(-135, curDeg - BLIP_HALF_DEG);
        const a1 = Math.min(135, curDeg + BLIP_HALF_DEG);
        blip.setAttribute('d', describeArc(30, 30, ARC_R, a0, a1));
        dial.setAttribute('aria-valuenow', String(Math.round(value * 100)));
      }

      applyValue(value);

      let dragging = false;
      let startY = 0;
      let startVal = 0;

      dial.addEventListener('pointerdown', (e) => {
        dragging = true;
        startY = e.clientY;
        startVal = value;
        dial.classList.add('dragging');
        dial.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      dial.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const sens = e.shiftKey ? 620 : 175;
        applyValue(startVal + (startY - e.clientY) / sens);
      });

      const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        dial.classList.remove('dragging');
        if (dial.hasPointerCapture(e.pointerId)) dial.releasePointerCapture(e.pointerId);
      };
      dial.addEventListener('pointerup', endDrag);
      dial.addEventListener('pointercancel', endDrag);

      dial.addEventListener('dblclick', () => applyValue(theme.defaults[kind]));

      dial.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          const step = e.shiftKey ? 0.008 : 0.035;
          applyValue(value + (e.deltaY < 0 ? step : -step));
        },
        { passive: false }
      );

      dial.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 0.01 : 0.05;
        if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); applyValue(value + step); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); applyValue(value - step); }
        else if (e.key === 'Home') { e.preventDefault(); applyValue(0); }
        else if (e.key === 'End') { e.preventDefault(); applyValue(1); }
      });
    });

    return block;
  }

  // ==================== 3-REALM TAB SWITCHING (숲 / 심해 / 우주) ====================
  function setRealm(realm, updateHash = true) {
    const valid = ['forest', 'deepsea', 'space'].includes(realm) ? realm : 'forest';
    document.body.dataset.realm = valid;

    realmTabs.forEach((btn) => {
      const isAct = btn.dataset.realm === valid;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    stage.innerHTML = '';
    THEMES.filter((t) => t.realm === valid).forEach((t) => stage.appendChild(buildThemeBlock(t)));

    if (updateHash) history.replaceState(null, '', `#${valid}`);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  realmTabs.forEach((btn) => btn.addEventListener('click', () => setRealm(btn.dataset.realm)));

  // ==================== FULLSCREEN LIGHTBOX ====================
  const lightbox = document.getElementById('lightbox');
  const lbBackdrop = document.getElementById('lbBackdrop');
  const lbTitle = document.getElementById('lbTitle');
  const lbClose = document.getElementById('lbClose');
  const lbImage = document.getElementById('lbImage');
  const lbHotspots = document.getElementById('lbHotspots');
  const lbDots = document.getElementById('lbDots');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  let lbTheme = null;
  let lbIdx = 0;
  let lbSync = null;

  function renderLightbox() {
    if (!lbTheme) return;
    const tab = TABS[lbIdx];
    lightbox.style.setProperty('--t-accent', lbTheme.accent);
    lbTitle.textContent = lbTheme.name;
    lbImage.src = `assets/previews/${lbTheme.slug}/${tab.id}.jpg`;
    lbImage.alt = `${lbTheme.name} ${tab.label}`;

    lbHotspots.innerHTML = TABS.map(
      (t, i) =>
        `<button type="button" class="serum-tab-hotspot${i === lbIdx ? ' active' : ''}" data-idx="${i}" style="left:${t.left}%;width:${t.width}%" aria-label="${t.label}"></button>`
    ).join('');
    lbHotspots.querySelectorAll('.serum-tab-hotspot').forEach((b) =>
      b.addEventListener('click', () => setLbTab(Number(b.dataset.idx)))
    );

    lbDots.innerHTML = TABS.map(
      (t, i) => `<button type="button" class="tab-dot${i === lbIdx ? ' active' : ''}" data-idx="${i}" aria-label="${t.label}"></button>`
    ).join('');
    lbDots.querySelectorAll('.tab-dot').forEach((b) =>
      b.addEventListener('click', () => setLbTab(Number(b.dataset.idx)))
    );
  }

  function setLbTab(idx) {
    lbIdx = ((idx % TABS.length) + TABS.length) % TABS.length;
    renderLightbox();
    if (lbSync) lbSync(lbIdx);
  }

  function openLightbox(theme, tabIdx, syncFn) {
    lbTheme = theme;
    lbIdx = tabIdx;
    lbSync = syncFn;
    renderLightbox();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lbTheme = null;
  }

  lbBackdrop.addEventListener('click', closeLightbox);
  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => setLbTab(lbIdx - 1));
  lbNext.addEventListener('click', () => setLbTab(lbIdx + 1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') setLbTab(lbIdx - 1);
    else if (e.key === 'ArrowRight') setLbTab(lbIdx + 1);
  });

  // Boot initial realm from URL hash (defaults to 숲)
  const initHash = location.hash.replace('#', '').toLowerCase();
  setRealm(['forest', 'deepsea', 'space'].includes(initHash) ? initHash : 'forest', false);
})();
