(() => {
  const RELEASE_BASE = 'https://github.com/Sylredhel/serum2themes/releases/download/v1.0.0/';

  const TABS = [
    { id: 'osc',    label: 'OSC',    left: 13.84, width: 5.72 },
    { id: 'mix',    label: 'MIX',    left: 19.56, width: 5.72 },
    { id: 'fx',     label: 'FX',     left: 25.28, width: 5.72 },
    { id: 'matrix', label: 'MATRIX', left: 31.02, width: 5.72 },
    { id: 'global', label: 'GLOBAL', left: 36.74, width: 5.72 }
  ];

  const THEMES = {
    'ash-walnut': {
      realm: 'forest',
      bgKey: 'forest',
      slug: 'ash-walnut',
      displayTitle: 'Ash Walnut',
      fullName: 'Ash Walnut',
      zip: 'Ash-Walnut.zip',
      accent: '#5ad6ba',
      arcActive: '#5ad6ba',
      arcTrack: '#145c4e',
      trayClass: 'tray-ash',
      defaults: { normal: 0.42, alt: 0.76 }
    },
    'deep-sea-biolume': {
      realm: 'deepsea',
      bgKey: 'deepsea',
      slug: 'deep-sea-biolume',
      displayTitle: 'Deep Sea Biolume',
      fullName: 'Deep Sea Biolume',
      zip: 'Deep-Sea-Biolume.zip',
      accent: '#42c4cc',
      arcActive: '#dce8f2',
      arcTrack: '#0e284e',
      trayClass: '',
      defaults: { normal: 0.36, alt: 0.74 }
    },
    'universe-ic434': {
      realm: 'space',
      variantId: 'ic434',
      variantLabel: 'IC 434',
      dotColor: '#e0726c',
      bgKey: 'space-ic434',
      slug: 'universe-ic434',
      displayTitle: 'UNIVERSE',
      fullName: 'UNIVERSE IC 434',
      zip: 'UNIVERSE-IC-434.zip',
      accent: '#f0b8b0',
      arcActive: '#faf4e4',
      arcTrack: '#3a262a',
      trayClass: '',
      defaults: { normal: 0.45, alt: 0.78 }
    },
    'universe-ngc6543': {
      realm: 'space',
      variantId: 'ngc6543',
      variantLabel: 'NGC 6543',
      dotColor: '#5ee6d8',
      bgKey: 'space-ngc6543',
      slug: 'universe-ngc6543',
      displayTitle: 'UNIVERSE',
      fullName: 'UNIVERSE NGC 6543',
      zip: 'UNIVERSE-NGC-6543.zip',
      accent: '#7ce8dc',
      arcActive: '#e4faf6',
      arcTrack: '#1d383c',
      trayClass: '',
      defaults: { normal: 0.48, alt: 0.80 }
    },
    'universe-m45': {
      realm: 'space',
      variantId: 'm45',
      variantLabel: 'M45',
      dotColor: '#9aa4ff',
      bgKey: 'space-m45',
      slug: 'universe-m45',
      displayTitle: 'UNIVERSE',
      fullName: 'UNIVERSE M45',
      zip: 'UNIVERSE-M45.zip',
      accent: '#a8b2ff',
      arcActive: '#eceeff',
      arcTrack: '#262444',
      trayClass: '',
      defaults: { normal: 0.52, alt: 0.82 }
    },
    'universe-bright': {
      realm: 'space',
      variantId: 'bright',
      variantLabel: 'Bright',
      dotColor: '#f2dea4',
      bgKey: 'space-bright',
      slug: 'universe-bright',
      displayTitle: 'UNIVERSE',
      fullName: 'UNIVERSE Bright',
      zip: 'UNIVERSE-Bright.zip',
      accent: '#f2e0a8',
      arcActive: '#f2e0a8',
      arcTrack: '#2a2e46',
      trayClass: '',
      defaults: { normal: 0.56, alt: 0.84 }
    }
  };

  const SPACE_VARIANTS = [
    THEMES['universe-ic434'],
    THEMES['universe-ngc6543'],
    THEMES['universe-m45'],
    THEMES['universe-bright']
  ];

  // Compact Serum 2 Knob Geometry (54px sprite inside 58px SVG dial)
  const KNOB_SIZE = 54;
  const CX = 29;
  const CY = 29;
  const ARC_R = 24.0;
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

  const TRACK_PATH = describeArc(CX, CY, ARC_R, -135, 135);
  const DOT_MIN = polarToCartesian(CX, CY, 26.8, -135);
  const DOT_MAX = polarToCartesian(CX, CY, 26.8, 135);

  const stage = document.getElementById('stage');
  const realmOrbs = Array.from(document.querySelectorAll('.realm-orb'));

  // Persistent state across switches
  let currentRealm = 'forest';
  let currentSpaceSlug = 'universe-ic434';
  const tabByRealm = { forest: 0, deepsea: 0, space: 0 };
  const knobValues = {};
  Object.values(THEMES).forEach((t) => {
    knobValues[t.slug] = { normal: t.defaults.normal, alt: t.defaults.alt };
  });

  function getActiveTheme() {
    if (currentRealm === 'forest') return THEMES['ash-walnut'];
    if (currentRealm === 'deepsea') return THEMES['deep-sea-biolume'];
    return THEMES[currentSpaceSlug];
  }

  function renderKnobHtml(theme, kind) {
    const spriteUrl = `assets/knobs/${theme.slug}/${kind}.png`;
    const dotFill = theme.trayClass ? '#1c2024' : 'rgba(255,255,255,0.42)';
    const initVal = knobValues[theme.slug][kind];
    return `
      <div class="knob-dial" data-kind="${kind}" role="slider" tabindex="0"
           aria-label="${theme.fullName} ${kind}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(initVal * 100)}">
        <div class="knob-socket"></div>
        <svg class="knob-svg" viewBox="0 0 58 58" aria-hidden="true">
          <path d="${TRACK_PATH}" fill="none" stroke="${theme.arcTrack}" stroke-width="1.75" stroke-linecap="round" opacity="0.72" />
          <path class="knob-blip" d="" fill="none" stroke="${theme.arcActive}" stroke-width="2.35" stroke-linecap="round" />
          <circle cx="${DOT_MIN.x.toFixed(1)}" cy="${DOT_MIN.y.toFixed(1)}" r="1.2" fill="${dotFill}" />
          <circle cx="${DOT_MAX.x.toFixed(1)}" cy="${DOT_MAX.y.toFixed(1)}" r="1.2" fill="${dotFill}" />
        </svg>
        <div class="knob-sprite" style="background-image:url('${spriteUrl}')"></div>
      </div>
    `;
  }

  function initKnobDial(dial, theme) {
    const kind = dial.dataset.kind;
    const sprite = dial.querySelector('.knob-sprite');
    const blipPath = dial.querySelector('.knob-blip');
    const defaultVal = theme.defaults[kind];
    let val = knobValues[theme.slug][kind];

    function apply(nextVal) {
      val = Math.max(0, Math.min(1, nextVal));
      knobValues[theme.slug][kind] = val;
      const frame = Math.round(val * 120);
      sprite.style.backgroundPosition = `0px ${-frame * KNOB_SIZE}px`;

      const curDeg = -135 + val * 270;
      const startDeg = Math.max(-135, curDeg - BLIP_HALF_DEG);
      const endDeg = Math.min(135, curDeg + BLIP_HALF_DEG);
      blipPath.setAttribute('d', describeArc(CX, CY, ARC_R, startDeg, endDeg));
      dial.setAttribute('aria-valuenow', String(Math.round(val * 100)));
    }

    apply(val);

    let dragging = false;
    let startY = 0;
    let startVal = val;

    dial.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dial.setPointerCapture(e.pointerId);
      dragging = true;
      startY = e.clientY;
      startVal = val;
      dial.classList.add('dragging');
    });

    dial.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const sensitivity = e.shiftKey ? 520 : 185;
      apply(startVal + (startY - e.clientY) / sensitivity);
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      dial.classList.remove('dragging');
      if (dial.hasPointerCapture(e.pointerId)) dial.releasePointerCapture(e.pointerId);
    }

    dial.addEventListener('pointerup', endDrag);
    dial.addEventListener('pointercancel', endDrag);

    dial.addEventListener('wheel', (e) => {
      e.preventDefault();
      const step = e.shiftKey ? 0.01 : 0.035;
      apply(val + (e.deltaY < 0 ? step : -step));
    }, { passive: false });

    dial.addEventListener('dblclick', () => apply(defaultVal));

    dial.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 0.01 : 0.04;
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
        e.preventDefault(); apply(val + step);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
        e.preventDefault(); apply(val - step);
      } else if (e.key === 'Home') {
        e.preventDefault(); apply(0);
      } else if (e.key === 'End') {
        e.preventDefault(); apply(1);
      }
    });
  }

  // Subtle background + preview preloader for Space variants so switching is instantaneous
  function preloadSpaceAssets() {
    SPACE_VARIANTS.forEach((t) => {
      const bg = new Image();
      bg.src = `assets/bg/${t.bgKey}.jpg`;
      const osc = new Image();
      osc.src = `assets/previews/${t.slug}/osc.jpg`;
    });
    ['forest', 'deepsea'].forEach((k) => {
      const bg = new Image();
      bg.src = `assets/bg/${k}.jpg`;
    });
  }

  function renderStage(animate = true) {
    const theme = getActiveTheme();
    const activeTab = tabByRealm[currentRealm] || 0;
    const dlUrl = `${RELEASE_BASE}${theme.zip}`;

    document.body.dataset.bg = theme.bgKey;

    const variantBarHtml = currentRealm === 'space'
      ? `<div class="variant-bar" role="tablist" aria-label="UNIVERSE editions">
          ${SPACE_VARIANTS.map((v) => `
            <button type="button" class="variant-pill ${v.slug === theme.slug ? 'active' : ''}"
                    role="tab" aria-selected="${v.slug === theme.slug}"
                    data-variant-slug="${v.slug}" style="--v-dot:${v.dotColor}">
              <span class="variant-dot" aria-hidden="true"></span>
              <span>${v.variantLabel}</span>
            </button>
          `).join('')}
        </div>`
      : '';

    const slidesHtml = TABS.map((tab, idx) => `
      <img class="synth-slide ${idx === activeTab ? 'active' : ''}"
           src="assets/previews/${theme.slug}/${tab.id}.jpg"
           alt="${theme.fullName} ${tab.label}"
           draggable="false" decoding="async" />
    `).join('');

    const hotspotsHtml = TABS.map((tab, idx) => `
      <button type="button" class="serum-tab-hotspot ${idx === activeTab ? 'active' : ''}"
              data-tab="${idx}" style="left:${tab.left}%;width:${tab.width}%"
              aria-label="${tab.label}"></button>
    `).join('');

    const dotsHtml = TABS.map((tab, idx) => `
      <button type="button" class="tab-dot ${idx === activeTab ? 'active' : ''}"
              data-tab="${idx}" aria-label="${tab.label}"></button>
    `).join('');

    stage.innerHTML = `
      <section class="theme-block ${animate ? 'animate-in' : ''}" data-theme="${theme.slug}"
               style="--t-accent:${theme.accent};--t-arc:${theme.arcActive};">
        <div class="theme-bar">
          <div class="title-cluster">
            <h2 class="theme-title">${theme.displayTitle}</h2>
            ${variantBarHtml}
          </div>
          <div class="theme-tools">
            <div class="knob-tray ${theme.trayClass}">
              ${renderKnobHtml(theme, 'normal')}
              ${renderKnobHtml(theme, 'alt')}
            </div>
            <a class="dl-btn" href="${dlUrl}" download="${theme.zip}"
               aria-label="Download ${theme.fullName}" title="Download ${theme.zip}">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 4v11"></path>
                <path d="M7.5 11.5L12 16l4.5-4.5"></path>
                <path d="M5 19.5h14"></path>
              </svg>
            </a>
          </div>
        </div>

        <div class="synth-frame" tabindex="0">
          ${slidesHtml}
          <div class="serum-hotspots">${hotspotsHtml}</div>
          <button type="button" class="nav-chevron prev" aria-label="Previous">‹</button>
          <button type="button" class="nav-chevron next" aria-label="Next">›</button>
          <button type="button" class="zoom-btn" aria-label="Fullscreen">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <polyline points="15 3 21 3 21 9"></polyline>
              <polyline points="9 21 3 21 3 15"></polyline>
              <line x1="21" y1="3" x2="14" y2="10"></line>
              <line x1="3" y1="21" x2="10" y2="14"></line>
            </svg>
          </button>
        </div>

        <div class="tab-dots">${dotsHtml}</div>
      </section>
    `;

    const block = stage.querySelector('.theme-block');
    const slides = Array.from(block.querySelectorAll('.synth-slide'));
    const hotspots = Array.from(block.querySelectorAll('.serum-tab-hotspot'));
    const dots = Array.from(block.querySelectorAll('.tab-dot'));
    const frame = block.querySelector('.synth-frame');

    function setTab(nextIdx) {
      const idx = (nextIdx + TABS.length) % TABS.length;
      tabByRealm[currentRealm] = idx;
      slides.forEach((el, i) => el.classList.toggle('active', i === idx));
      hotspots.forEach((el, i) => el.classList.toggle('active', i === idx));
      dots.forEach((el, i) => el.classList.toggle('active', i === idx));
    }

    hotspots.forEach((h) => h.addEventListener('click', () => setTab(Number(h.dataset.tab))));
    dots.forEach((d) => d.addEventListener('click', () => setTab(Number(d.dataset.tab))));
    block.querySelector('.nav-chevron.prev').addEventListener('click', () => setTab(tabByRealm[currentRealm] - 1));
    block.querySelector('.nav-chevron.next').addEventListener('click', () => setTab(tabByRealm[currentRealm] + 1));
    block.querySelector('.zoom-btn').addEventListener('click', () => openLightbox(theme, tabByRealm[currentRealm]));

    // Space edition pills
    block.querySelectorAll('.variant-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextSlug = btn.dataset.variantSlug;
        if (nextSlug === currentSpaceSlug) return;
        currentSpaceSlug = nextSlug;
        syncHash();
        renderStage(false);
      });
    });

    // Swipe on preview frame
    let touchStartX = null;
    frame.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      touchStartX = e.clientX;
    });
    frame.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'touch' || touchStartX === null) return;
      const dx = e.clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 42) setTab(tabByRealm[currentRealm] + (dx < 0 ? 1 : -1));
    });

    block.querySelectorAll('.knob-dial').forEach((dial) => initKnobDial(dial, theme));
  }

  function syncHash() {
    let targetHash = `#${currentRealm}`;
    if (currentRealm === 'space') {
      targetHash = `#space/${THEMES[currentSpaceSlug].variantId}`;
    }
    if (location.hash !== targetHash) {
      history.replaceState(null, '', targetHash);
    }
  }

  function setRealm(realm, pushHash = true) {
    if (!['forest', 'deepsea', 'space'].includes(realm)) realm = 'forest';
    currentRealm = realm;

    realmOrbs.forEach((btn) => {
      const isActive = btn.dataset.realm === realm;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    if (pushHash) syncHash();
    renderStage();
  }

  realmOrbs.forEach((btn) => {
    btn.addEventListener('click', () => setRealm(btn.dataset.realm, true));
  });

  // ==================== LIGHTBOX ====================
  const lightbox = document.getElementById('lightbox');
  const lbImage = document.getElementById('lbImage');
  const lbTitle = document.getElementById('lbTitle');
  const lbHotspots = document.getElementById('lbHotspots');
  const lbDots = document.getElementById('lbDots');
  let lbTheme = null;
  let lbIdx = 0;

  function renderLightboxView() {
    if (!lbTheme) return;
    const tab = TABS[lbIdx];
    lbImage.src = `assets/previews/${lbTheme.slug}/${tab.id}.jpg`;
    lbImage.alt = `${lbTheme.fullName} ${tab.label}`;
    lbTitle.textContent = lbTheme.fullName;
    lightbox.style.setProperty('--t-accent', lbTheme.accent);
    Array.from(lbHotspots.children).forEach((el, i) => el.classList.toggle('active', i === lbIdx));
    Array.from(lbDots.children).forEach((el, i) => el.classList.toggle('active', i === lbIdx));
  }

  function openLightbox(theme, tabIdx) {
    lbTheme = theme;
    lbIdx = tabIdx;

    lbHotspots.innerHTML = TABS.map((t, i) => `
      <button type="button" class="serum-tab-hotspot ${i === lbIdx ? 'active' : ''}"
              data-tab="${i}" style="left:${t.left}%;width:${t.width}%"
              aria-label="${t.label}"></button>
    `).join('');

    lbDots.innerHTML = TABS.map((t, i) => `
      <button type="button" class="tab-dot ${i === lbIdx ? 'active' : ''}"
              data-tab="${i}" aria-label="${t.label}"></button>
    `).join('');

    lbHotspots.querySelectorAll('.serum-tab-hotspot').forEach((h) => {
      h.addEventListener('click', () => { lbIdx = Number(h.dataset.tab); renderLightboxView(); });
    });
    lbDots.querySelectorAll('.tab-dot').forEach((d) => {
      d.addEventListener('click', () => { lbIdx = Number(d.dataset.tab); renderLightboxView(); });
    });

    renderLightboxView();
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

  document.getElementById('lbBackdrop').addEventListener('click', closeLightbox);
  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  document.getElementById('lbPrev').addEventListener('click', () => {
    if (!lbTheme) return;
    lbIdx = (lbIdx - 1 + TABS.length) % TABS.length;
    renderLightboxView();
  });
  document.getElementById('lbNext').addEventListener('click', () => {
    if (!lbTheme) return;
    lbIdx = (lbIdx + 1) % TABS.length;
    renderLightboxView();
  });

  // Global keyboard shortcuts (arrows switch Serum tabs, 1-4 switch Space editions)
  window.addEventListener('keydown', (e) => {
    if (document.activeElement && document.activeElement.classList.contains('knob-dial')) return;

    if (lightbox.classList.contains('open')) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') { lbIdx = (lbIdx - 1 + TABS.length) % TABS.length; renderLightboxView(); }
      else if (e.key === 'ArrowRight') { lbIdx = (lbIdx + 1) % TABS.length; renderLightboxView(); }
      return;
    }

    if (e.key === 'ArrowLeft') {
      tabByRealm[currentRealm] = (tabByRealm[currentRealm] - 1 + TABS.length) % TABS.length;
      renderStage(false);
    } else if (e.key === 'ArrowRight') {
      tabByRealm[currentRealm] = (tabByRealm[currentRealm] + 1) % TABS.length;
      renderStage(false);
    } else if (currentRealm === 'space' && ['1', '2', '3', '4'].includes(e.key)) {
      const target = SPACE_VARIANTS[Number(e.key) - 1];
      if (target && target.slug !== currentSpaceSlug) {
        currentSpaceSlug = target.slug;
        syncHash();
        renderStage(false);
      }
    }
  });

  // Parse initial URL hash (#forest | #deepsea | #space | #space/ngc6543 ...)
  function applyHash() {
    const raw = (location.hash || '').replace(/^#/, '').toLowerCase();
    if (raw.startsWith('space')) {
      const parts = raw.split('/');
      if (parts[1]) {
        const match = SPACE_VARIANTS.find((v) => v.variantId === parts[1]);
        if (match) currentSpaceSlug = match.slug;
      }
      setRealm('space', false);
    } else if (raw === 'deepsea') {
      setRealm('deepsea', false);
    } else {
      setRealm('forest', false);
    }
  }

  window.addEventListener('hashchange', applyHash);
  applyHash();
  preloadSpaceAssets();
})();
