/* ==========================================================================
   Main App Controller v2 — Node.js Upload API, 2-Day Icons & Lightbox
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'serey_mongkol_invitation_v7';

  let state = loadState();
  let activeEventTab = 'wedding';
  let templateSearchQuery = '';
  let skipCoverInEditor = true;
  let lightboxPhotos = [];
  let lightboxIndex = 0;
  let shareOrigin = window.location.origin;
  let adminToken = sessionStorage.getItem('theap_meas_admin_token') || '';
  let isAdminUnlocked = false;
  let shopTelegramUrl = 'https://t.me/set_rosa';
  let pendingAdminAction = null;

  function adminHeaders(extra = {}) {
    return Object.assign({}, extra, adminToken ? { 'x-admin-token': adminToken } : {});
  }

  function updateAdminBadgeUI() {
    const lbl = document.getElementById('navEditorLabel');
    if (lbl) lbl.textContent = isAdminUnlocked ? '🔓 កែសម្រួល (Admin)' : '🔒 កែសម្រួល (Admin)';
  }

  function openAdminLockModal(tplName, onUnlocked) {
    pendingAdminAction = onUnlocked || null;
    const modal = document.getElementById('adminLockModal');
    const titleEl = document.getElementById('orderModalTplTitle');
    const tgBtn = document.getElementById('modalTelegramOrderBtn');
    const errEl = document.getElementById('adminPinError');
    const pinInp = document.getElementById('adminPinInput');
    if (errEl) errEl.textContent = '';
    if (pinInp) pinInp.value = '';
    if (titleEl) {
      titleEl.textContent = tplName
        ? `ចាប់អារម្មណ៍គម្រូ «${tplName}» មែនទេ?`
        : 'ចាប់អារម្មណ៍កម្ម៉ង់ធ្វើធៀបឌីជីថលមែនទេ?';
    }
    if (tgBtn) {
      const msg = tplName
        ? `សួស្តី! ខ្ញុំចាប់អារម្មណ៍កម្ម៉ង់ធៀបគម្រូ «${tplName}» ពីធៀបមាស 💐`
        : 'សួស្តី! ខ្ញុំចាប់អារម្មណ៍កម្ម៉ង់ធ្វើធៀបឌីជីថលពីធៀបមាស 💐';
      const base = shopTelegramUrl.replace(/\/$/, '');
      tgBtn.href = `${base}?text=${encodeURIComponent(msg)}`;
    }
    if (modal) modal.classList.remove('hidden');
  }

  // Load shop Telegram config & verify any saved session token
  fetch('/api/shop-config')
    .then((r) => r.json())
    .then((cfg) => {
      if (cfg && cfg.telegramUrl) {
        shopTelegramUrl = cfg.telegramUrl;
        const navTg = document.getElementById('navTelegramOrderBtn');
        const footTg = document.getElementById('footerTelegramBtn');
        if (navTg) navTg.href = shopTelegramUrl;
        if (footTg) footTg.href = shopTelegramUrl;
      }
    })
    .catch(() => {});

  if (adminToken) {
    fetch('/api/admin/verify', { headers: adminHeaders() })
      .then((r) => r.json())
      .then((res) => {
        isAdminUnlocked = Boolean(res && res.ok);
        if (!isAdminUnlocked) {
          adminToken = '';
          sessionStorage.removeItem('theap_meas_admin_token');
        }
        updateAdminBadgeUI();
      })
      .catch(() => {});
  }

  // If accessed via localhost, automatically fetch LAN IP so QR codes work on phones on same Wi-Fi
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(shareOrigin)) {
    fetch('/api/network-info')
      .then((r) => r.json())
      .then((info) => {
        if (info && info.lanOrigin) shareOrigin = info.lanOrigin;
      })
      .catch(() => {});
  }

  // DOM References
  const galleryView = document.getElementById('galleryView');
  const editorView = document.getElementById('editorView');
  const guestViewOverlay = document.getElementById('guestViewOverlay');
  const guestViewMount = document.getElementById('guestViewMount');
  const guestFloatingBar = document.getElementById('guestFloatingBar');
  const livePreviewMount = document.getElementById('livePreviewMount');
  const templateGrid = document.getElementById('templateGrid');
  const miniTemplateSwitcher = document.getElementById('miniTemplateSwitcher');
  const bgPresetGrid = document.getElementById('bgPresetGrid');
  const day1ScheduleList = document.getElementById('day1ScheduleList');
  const day2ScheduleList = document.getElementById('day2ScheduleList');
  const galleryThumbsEditor = document.getElementById('galleryThumbsEditor');
  const galleryUploadStatus = document.getElementById('galleryUploadStatus');
  const deviceFrame = document.getElementById('deviceFrame');

  // Toast
  window.showToast = function (msg) {
    const el = document.getElementById('toastNotification');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 3000);
  };

  // Lightbox
  window.openPhotoLightbox = function (photos, startIdx = 0) {
    if (!photos || !photos.length) return;
    lightboxPhotos = photos;
    lightboxIndex = startIdx;
    updateLightbox();
    document.getElementById('photoLightbox').classList.remove('hidden');
  };

  function updateLightbox() {
    document.getElementById('lightboxImg').src = lightboxPhotos[lightboxIndex];
    document.getElementById('lightboxCounter').textContent = `${lightboxIndex + 1} / ${lightboxPhotos.length}`;
  }

  function cloneDefault() {
    return JSON.parse(JSON.stringify(window.DEFAULT_WEDDING_DATA));
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return Object.assign(cloneDefault(), JSON.parse(saved));
    } catch (e) {}
    return cloneDefault();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  /* ================= UPLOAD HELPERS ================= */
  async function uploadSinglePhotoToServer(file) {
    const fd = new FormData();
    fd.append('photo', file);
    const res = await fetch('/api/upload/single', { method: 'POST', headers: adminHeaders(), body: fd });
    if (!res.ok) throw new Error('Upload failed');
    const json = await res.json();
    return json.url;
  }

  async function uploadPreWeddingPhotosToServer(files) {
    const fd = new FormData();
    files.forEach((f) => fd.append('photos', f));
    const res = await fetch('/api/upload/prewedding', { method: 'POST', headers: adminHeaders(), body: fd });
    if (!res.ok) throw new Error('Upload failed');
    const json = await res.json();
    return (json.photos || []).map((p) => p.url);
  }

  function fileToDataUrl(file) {
    return new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.readAsDataURL(file);
    });
  }

  /* ================= VIEW NAVIGATION ================= */
  function switchView(viewName) {
    if (viewName === 'editor' && !isAdminUnlocked) {
      openAdminLockModal('', () => switchView('editor'));
      return;
    }
    galleryView.classList.toggle('active', viewName === 'gallery');
    editorView.classList.toggle('active', viewName === 'editor');
    document.querySelectorAll('.nav-btn[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    if (viewName === 'editor') {
      syncFormFromState();
      renderLivePreview();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openGuestOverlay(customData, isSharedLinkMode = false) {
    const dataToRender = customData || state;
    guestViewOverlay.classList.remove('hidden');

    if (isSharedLinkMode) {
      // Use native document scrolling on shared links so mobile/desktop scroll is 100% smooth!
      guestViewOverlay.classList.add('native-scroll');
      const header = document.getElementById('appHeader');
      if (header) header.classList.add('hidden');
      galleryView.classList.remove('active');
      editorView.classList.remove('active');
      document.body.style.overflow = '';
      guestFloatingBar.classList.add('hidden');
      guestFloatingBar.innerHTML = '';
    } else {
      guestViewOverlay.classList.remove('native-scroll');
      document.body.style.overflow = 'hidden';
      guestFloatingBar.classList.remove('hidden');
    }

    window.renderInvitation(guestViewMount, dataToRender, {
      skipCover: false,
      onWishesUpdated: (wishes) => {
        state.wishes = wishes;
        saveState();
      }
    });
  }

  function closeGuestOverlay() {
    guestViewOverlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  /* ================= TEMPLATE GALLERY (3 EVENT TABS) ================= */
  function applyTemplateAndEventPreset(tpl) {
    if (!tpl) return;
    const evt = tpl.eventType || 'wedding';
    state.templateId = tpl.id;
    state.eventType = evt;
    if (!state.customBgPhoto && tpl.defaultBgId) state.bgPresetId = tpl.defaultBgId;
    if (tpl.defaultEnvelope) state.envelopeStyle = tpl.defaultEnvelope;
    state.customBgColor = '';
    state.customAccentColor = '';
    const preset = window.EVENT_PRESETS && window.EVENT_PRESETS[evt];
    if (preset) {
      state.titleKm = preset.titleKm;
      state.titleEn = preset.titleEn;
      state.invitationText = preset.invitationText;
      state.day1Title = preset.day1Title;
      state.day1Schedule = JSON.parse(JSON.stringify(preset.day1Schedule));
      state.day2Title = preset.day2Title;
      state.day2Schedule = JSON.parse(JSON.stringify(preset.day2Schedule));
    }
    if (evt !== 'wedding') {
      if (state.coverPhoto === '/images/couple-portrait.jpg') state.coverPhoto = '';
      state.galleryPhotos = (state.galleryPhotos || []).filter((p) => p !== '/images/couple-portrait.jpg');
    } else {
      if (!state.coverPhoto) state.coverPhoto = '/images/couple-portrait.jpg';
      if (!state.galleryPhotos || state.galleryPhotos.length === 0) state.galleryPhotos = ['/images/couple-portrait.jpg'];
    }
    saveState();
  }

  function renderTemplateGallery() {
    const q = (templateSearchQuery || '').trim().toLowerCase();
    const filtered = window.WEDDING_TEMPLATES.filter((t) => {
      const matchEvent = (t.eventType || 'wedding') === activeEventTab;
      if (!matchEvent) return false;
      if (!q) return true;
      return (
        (t.nameKm || '').toLowerCase().includes(q) ||
        (t.nameEn || '').toLowerCase().includes(q) ||
        (t.descKm || '').toLowerCase().includes(q) ||
        (t.categoryLabel || '').toLowerCase().includes(q)
      );
    });
    const kickerMap = {
      wedding: 'The Wedding Of',
      engagement: 'The Engagement Of',
      housewarming: 'Housewarming Of'
    };
    const kicker = kickerMap[activeEventTab] || 'The Wedding Of';

    templateGrid.innerHTML = filtered
      .map((tpl) => {
        const evt = tpl.eventType || 'wedding';
        const isWeddingCard = evt === 'wedding';
        const iconSvg =
          evt === 'housewarming'
            ? window.INV_SVGS.houseEmblem
            : window.INV_SVGS.engagementEmblem;

        const cardVisualHtml = isWeddingCard
          ? `<div style="position:absolute;inset:0;background-image:url('${state.coverPhoto || '/images/couple-portrait.jpg'}');background-size:cover;background-position:center 20%;opacity:0.28;"></div>`
          : `<div style="width:74px;height:74px;margin:0 auto 10px;color:${tpl.miniBorder};">${iconSvg}</div>`;

        return `
      <article class="template-card">
        <div class="template-thumb" style="background:${tpl.thumbBg};">
          <span class="template-badge">${tpl.categoryLabel}</span>
          <div class="template-mini-card" style="background:${tpl.miniBg}; color:${tpl.miniColor}; border:1.5px solid ${tpl.miniBorder}; justify-content:${isWeddingCard ? 'flex-end' : 'center'}; padding-bottom:16px;">
            ${isWeddingCard ? cardVisualHtml : ''}
            <div style="position:relative;z-index:2;">
              ${!isWeddingCard ? cardVisualHtml : ''}
              <div style="font-size:8.5px;letter-spacing:2px;text-transform:uppercase;opacity:0.88;margin-bottom:5px;">${kicker}</div>
              <div style="font-family:var(--font-moul);font-size:13px;line-height:1.78;margin-bottom:4px;">${state.groomKm}<br/>&amp; ${state.brideKm}</div>
              <div style="width:40px;height:1px;background:${tpl.miniBorder};margin:6px auto;"></div>
              <div style="font-size:10px;opacity:0.92;">${state.dateDisplayKm}</div>
              <div style="margin-top:10px;display:inline-block;padding:4px 14px;border-radius:999px;border:1px solid ${tpl.miniBorder};background:rgba(0,0,0,0.16);font-size:10px;font-weight:600;">💌 បើកធៀប</div>
            </div>
          </div>
        </div>
        <div class="template-card-body">
          <h3 class="template-card-title">${tpl.nameKm} <span style="font-size:12px;font-weight:500;color:var(--text-secondary);">(${tpl.nameEn})</span></h3>
          <p class="template-card-desc">${tpl.descKm}</p>
          <div class="template-card-actions">
            <button class="btn-outline btn-sm js-preview-tpl" data-id="${tpl.id}">👁 មើលគម្រូ</button>
            <button class="btn-primary btn-sm js-use-tpl" data-id="${tpl.id}">✎ ប្រើគម្រូនេះ</button>
          </div>
        </div>
      </article>
    `;
      })
      .join('');

    templateGrid.querySelectorAll('.js-use-tpl').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = window.WEDDING_TEMPLATES.find((t) => t.id === btn.dataset.id);
        if (!isAdminUnlocked) {
          openAdminLockModal(tpl ? tpl.nameKm : '', () => {
            applyTemplateAndEventPreset(tpl);
            switchView('editor');
            window.showToast('បានជ្រើសរើសគម្រូរួចរាល់!');
          });
          return;
        }
        applyTemplateAndEventPreset(tpl);
        switchView('editor');
        window.showToast('បានជ្រើសរើសគម្រូរួចរាល់!');
      });
    });

    templateGrid.querySelectorAll('.js-preview-tpl').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = window.WEDDING_TEMPLATES.find((t) => t.id === btn.dataset.id);
        applyTemplateAndEventPreset(tpl);
        openGuestOverlay(state, false);
      });
    });
  }

  function renderMiniTemplateSwitcher() {
    miniTemplateSwitcher.innerHTML = window.WEDDING_TEMPLATES.map(
      (tpl) => `
      <button type="button" class="mini-tpl-btn ${state.templateId === tpl.id ? 'active' : ''}" data-id="${tpl.id}">
        <div class="mini-tpl-swatch" style="background:${tpl.thumbBg};color:${tpl.miniColor};">${tpl.petalChar}</div>
        <div class="mini-tpl-name">${tpl.nameKm}</div>
      </button>
    `
    ).join('');

    miniTemplateSwitcher.querySelectorAll('.mini-tpl-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = window.WEDDING_TEMPLATES.find((t) => t.id === btn.dataset.id);
        state.templateId = btn.dataset.id;
        if (tpl && !state.customBgPhoto) state.bgPresetId = tpl.defaultBgId;
        if (tpl && tpl.defaultEnvelope) state.envelopeStyle = tpl.defaultEnvelope;
        state.customBgColor = '';
        state.customAccentColor = '';
        saveState();
        renderMiniTemplateSwitcher();
        renderEnvelopeStylePicker();
        renderColorSwatches();
        renderBgPresetGrid();
        renderLivePreview();
      });
    });
  }

  function renderEnvelopeStylePicker() {
    const current = state.envelopeStyle || 'envelope-vertical';
    document.querySelectorAll('.env-style-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.env === current);
    });
  }

  function renderColorSwatches() {
    const row = document.getElementById('colorSwatchRow');
    if (!row) return;
    row.innerHTML = (window.LUXURY_COLOR_SWATCHES || [])
      .map(
        (c) => `
      <button type="button" class="color-swatch-dot ${state.customBgColor === c.bg ? 'active' : ''}"
        style="background:${c.swatch};" title="${c.name}" data-bg="${c.bg}" data-accent="${c.accent}"></button>`
      )
      .join('');

    row.querySelectorAll('.color-swatch-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        state.customBgColor = dot.dataset.bg;
        state.customAccentColor = dot.dataset.accent;
        document.getElementById('inpCustomBgColor').value = cToHex(dot.dataset.bg);
        document.getElementById('inpCustomAccentColor').value = cToHex(dot.dataset.accent);
        saveState();
        renderColorSwatches();
        renderLivePreview();
      });
    });
  }

  function cToHex(v) {
    return /^#[0-9a-fA-F]{6}$/.test(v || '') ? v : '#faf2e4';
  }

  function renderGradientPresets() {
    const grid = document.getElementById('gradientPresetGrid');
    if (!grid) return;
    grid.innerHTML = (window.LUXURY_GRADIENT_PRESETS || [])
      .map(
        (g, idx) => `
      <button type="button" class="grad-preset-btn" data-idx="${idx}">
        <div class="grad-preset-bar" style="background:linear-gradient(135deg, ${g.c1}, ${g.c2});"></div>
        <span>${g.name}</span>
      </button>`
      )
      .join('');

    grid.querySelectorAll('.grad-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = window.LUXURY_GRADIENT_PRESETS[Number(btn.dataset.idx)];
        state.bgGradientEnabled = true;
        state.customBgColor = g.c1;
        state.customBgColor2 = g.c2;
        state.customAccentColor = g.accent;
        document.getElementById('chkBgGradientEnabled').checked = true;
        document.getElementById('inpCustomBgColor').value = g.c1;
        document.getElementById('inpCustomBgColor2').value = g.c2;
        document.getElementById('inpCustomAccentColor').value = g.accent;
        saveState();
        renderLivePreview();
      });
    });
  }

  function renderBgPresetGrid() {
    bgPresetGrid.innerHTML = (window.BG_PRESETS || [])
      .map(
        (bg) => `
      <button type="button" class="bg-preset-btn ${!state.customBgPhoto && state.bgPresetId === bg.id ? 'active' : ''}" data-bg="${bg.id}">
        <div class="bg-preset-thumb" style="background-image:url('${bg.url}');"></div>
        <div class="bg-preset-name">${bg.nameKm}</div>
      </button>`
      )
      .join('');

    bgPresetGrid.querySelectorAll('.bg-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.customBgPhoto = '';
        state.bgPresetId = btn.dataset.bg;
        saveState();
        renderBgPresetGrid();
        renderLivePreview();
      });
    });
  }

  /* ================= 2-DAY CEREMONY SCHEDULE EDITOR ================= */
  function buildIconOptions(selectedId) {
    return (window.CEREMONY_ICONS || [])
      .map(
        (ic) =>
          `<option value="${ic.id}" ${ic.id === selectedId ? 'selected' : ''}>${ic.label}</option>`
      )
      .join('');
  }

  function renderDayScheduleList(dayKey, containerEl) {
    const list = state[dayKey] || [];
    containerEl.innerHTML = list
      .map(
        (item, idx) => `
      <div class="schedule-edit-card">
        <div class="schedule-edit-top">
          <select class="schedule-icon-select js-sch-icon" data-day="${dayKey}" data-idx="${idx}">
            ${buildIconOptions(item.icon)}
          </select>
          <input type="text" class="schedule-time-input js-sch-time" data-day="${dayKey}" data-idx="${idx}" value="${(item.time || '').replace(/"/g, '&quot;')}" placeholder="ម៉ោង" />
          <button type="button" class="schedule-delete-btn js-sch-del" data-day="${dayKey}" data-idx="${idx}">✕</button>
        </div>
        <input type="text" class="schedule-title-input js-sch-title" data-day="${dayKey}" data-idx="${idx}" value="${(item.title || '').replace(/"/g, '&quot;')}" placeholder="ឈ្មោះកម្មវិធី..." />
      </div>`
      )
      .join('');

    containerEl.querySelectorAll('.js-sch-icon').forEach((sel) => {
      sel.addEventListener('change', () => {
        state[sel.dataset.day][Number(sel.dataset.idx)].icon = sel.value;
        saveState();
        renderLivePreview();
      });
    });

    containerEl.querySelectorAll('.js-sch-time').forEach((inp) => {
      inp.addEventListener('input', () => {
        state[inp.dataset.day][Number(inp.dataset.idx)].time = inp.value;
        saveState();
        renderLivePreview();
      });
    });

    containerEl.querySelectorAll('.js-sch-title').forEach((inp) => {
      inp.addEventListener('input', () => {
        state[inp.dataset.day][Number(inp.dataset.idx)].title = inp.value;
        saveState();
        renderLivePreview();
      });
    });

    containerEl.querySelectorAll('.js-sch-del').forEach((btn) => {
      btn.addEventListener('click', () => {
        state[btn.dataset.day].splice(Number(btn.dataset.idx), 1);
        saveState();
        renderAllSchedules();
        renderLivePreview();
      });
    });
  }

  function renderAllSchedules() {
    document.getElementById('day1CountBadge').textContent = (state.day1Schedule || []).length;
    document.getElementById('day2CountBadge').textContent = (state.day2Schedule || []).length;
    renderDayScheduleList('day1Schedule', day1ScheduleList);
    renderDayScheduleList('day2Schedule', day2ScheduleList);
  }

  /* ================= FORM SYNC & BINDING ================= */
  const fieldMap = [
    ['inpTitleKm', 'titleKm'],
    ['inpTitleEn', 'titleEn'],
    ['inpGroomKm', 'groomKm'],
    ['inpGroomEn', 'groomEn'],
    ['inpGroomParents', 'groomParents'],
    ['inpBrideKm', 'brideKm'],
    ['inpBrideEn', 'brideEn'],
    ['inpBrideParents', 'brideParents'],
    ['inpGuestName', 'guestName'],
    ['inpInvitationText', 'invitationText'],
    ['inpWeddingDate', 'weddingDate'],
    ['inpWeddingTime', 'weddingTime'],
    ['inpDateDisplayKm', 'dateDisplayKm'],
    ['inpVenueName', 'venueName'],
    ['inpVenueAddress', 'venueAddress'],
    ['inpMapUrl', 'mapUrl'],
    ['inpContactPhone', 'contactPhone'],
    ['inpDressCodeNote', 'dressCodeNote'],
    ['inpDay1Title', 'day1Title'],
    ['inpDay1Date', 'day1Date'],
    ['inpDay2Title', 'day2Title'],
    ['inpDay2Date', 'day2Date'],
    ['inpVideoUrl', 'videoUrl'],
    ['inpBankName', 'bankName'],
    ['inpAccountName', 'accountName'],
    ['inpAccountNumber', 'accountNumber']
  ];

  const checkMap = [
    ['chkBgMotionEnabled', 'bgMotionEnabled'],
    ['chkPetalsEnabled', 'petalsEnabled'],
    ['chkButterflyEnabled', 'butterflyEnabled'],
    ['chkSnowEnabled', 'snowEnabled'],
    ['chkSlideshowEnabled', 'slideshowEnabled'],
    ['chkMusicEnabled', 'musicEnabled'],
    ['chkCoverEnabled', 'coverEnabled'],
    ['chkGiftEnabled', 'giftEnabled'],
    ['chkMapQrEnabled', 'mapQrEnabled'],
    ['chkDressCodeEnabled', 'dressCodeEnabled'],
    ['chkLoveStoryEnabled', 'loveStoryEnabled'],
    ['chkBgGradientEnabled', 'bgGradientEnabled']
  ];

  function syncFormFromState() {
    fieldMap.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) el.value = state[key] || '';
    });
    checkMap.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el) el.checked = Boolean(state[key]);
    });
    renderAllSchedules();
    renderLoveStoryEditor();
    renderGalleryThumbs();
    renderBgPresetGrid();
    renderEnvelopeStylePicker();
    renderColorSwatches();
    renderGradientPresets();
    renderMiniTemplateSwitcher();
    const fontEl = document.getElementById('selKhmerFont');
    if (fontEl) fontEl.value = state.khmerFont || "'Moul', serif";
    const partEl = document.getElementById('selParticleType');
    if (partEl) partEl.value = state.particleType || 'auto';
    const schStyleEl = document.getElementById('selScheduleStyle');
    if (schStyleEl) schStyleEl.value = state.scheduleStyle || 'center-icon';
    const dColors = state.dressCodeColors || ['#d4a64a', '#f3ccd5', '#f7f2e7', '#154d3c'];
    dColors.forEach((col, i) => {
      const el = document.getElementById(`inpDressColor${i}`);
      if (el) el.value = cToHex(col);
    });
    const patEl = document.getElementById('selBgPattern');
    if (patEl) patEl.value = state.bgPattern || 'none';
    const c2El = document.getElementById('inpCustomBgColor2');
    if (c2El) c2El.value = cToHex(state.customBgColor2 || '#f3d9b1');
    const musicLbl = document.getElementById('musicUploadLabel');
    if (musicLbl) {
      musicLbl.textContent = state.customMusicUrl
        ? '✓ បាន Upload បទចម្រៀង MP3 ផ្ទាល់ខ្លួនរួចរាល់'
        : 'ចុចដើម្បី Upload បទចម្រៀង MP3 ផ្ទាល់ខ្លួន';
    }
    const envLbl = document.getElementById('customEnvUploadLabel');
    if (envLbl) {
      envLbl.textContent = state.customEnvelopeImage
        ? '✓ បាន Upload រូបស្រោមសំបុត្រផ្ទាល់ខ្លួនរួចរាល់'
        : 'ចុចដើម្បី Upload រូបស្រោមសំបុត្រមកដាក់លើធៀបការ';
    }
    updateEditorMapQr();
  }

  function updateEditorMapQr() {
    const box = document.getElementById('editorMapQrBox');
    const img = document.getElementById('editorMapQrImg');
    const dl = document.getElementById('downloadMapQrBtn');
    const url = (state.mapUrl || '').trim();
    if (!box || !img || !dl) return;
    if (!url) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(url)}`;
    img.src = qrSrc;
    dl.href = qrSrc;
  }

  function renderLoveStoryEditor() {
    const listEl = document.getElementById('loveStoryEditorList');
    if (!listEl) return;
    listEl.innerHTML = (state.loveStory || [])
      .map(
        (st, idx) => `
      <div class="schedule-edit-card">
        <div class="schedule-edit-top">
          <input type="text" class="schedule-time-input js-st-year" data-idx="${idx}" value="${(st.year || '').replace(/"/g, '&quot;')}" placeholder="ឆ្នាំ" style="max-width:95px;" />
          <input type="text" class="schedule-time-input js-st-title" data-idx="${idx}" value="${(st.title || '').replace(/"/g, '&quot;')}" placeholder="ចំណងជើង" />
          <button type="button" class="schedule-delete-btn js-st-del" data-idx="${idx}">✕</button>
        </div>
        <input type="text" class="schedule-title-input js-st-text" data-idx="${idx}" value="${(st.text || '').replace(/"/g, '&quot;')}" placeholder="ពិពណ៌នាខ្លី..." />
      </div>`
      )
      .join('');

    listEl.querySelectorAll('.js-st-year').forEach((inp) => {
      inp.addEventListener('input', () => { state.loveStory[Number(inp.dataset.idx)].year = inp.value; saveState(); renderLivePreview(); });
    });
    listEl.querySelectorAll('.js-st-title').forEach((inp) => {
      inp.addEventListener('input', () => { state.loveStory[Number(inp.dataset.idx)].title = inp.value; saveState(); renderLivePreview(); });
    });
    listEl.querySelectorAll('.js-st-text').forEach((inp) => {
      inp.addEventListener('input', () => { state.loveStory[Number(inp.dataset.idx)].text = inp.value; saveState(); renderLivePreview(); });
    });
    listEl.querySelectorAll('.js-st-del').forEach((btn) => {
      btn.addEventListener('click', () => { state.loveStory.splice(Number(btn.dataset.idx), 1); saveState(); renderLoveStoryEditor(); renderLivePreview(); });
    });
  }

  async function handlePreWeddingFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/')).slice(0, 12);
    if (!files.length) return;
    galleryUploadStatus.textContent = `កំពុង Upload រូបថត Pre-Wedding ចំនួន ${files.length} សន្លឹក...`;
    try {
      const urls = await uploadPreWeddingPhotosToServer(files);
      state.galleryPhotos = [...(state.galleryPhotos || []), ...urls].slice(0, 12);
      galleryUploadStatus.textContent = `✓ បាន Upload រូបថត ${urls.length} សន្លឹករួចរាល់!`;
    } catch (err) {
      const urls = await Promise.all(files.map(fileToDataUrl));
      state.galleryPhotos = [...(state.galleryPhotos || []), ...urls].slice(0, 12);
      galleryUploadStatus.textContent = `✓ បានបញ្ចូលរូបថត ${urls.length} សន្លឹក!`;
    }
    saveState();
    renderGalleryThumbs();
    renderLivePreview();
    window.showToast('បានបញ្ចូលរូបថត Pre-Wedding រួចរាល់!');
  }

  function renderGalleryThumbs() {
    galleryThumbsEditor.innerHTML = (state.galleryPhotos || [])
      .map(
        (src, idx) => `
      <div class="thumb-item">
        <img src="${src}" alt="Pre-wedding thumb" />
        <button type="button" class="thumb-remove" data-idx="${idx}">✕</button>
      </div>`
      )
      .join('');

    galleryThumbsEditor.querySelectorAll('.thumb-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.galleryPhotos.splice(Number(btn.dataset.idx), 1);
        saveState();
        renderGalleryThumbs();
        renderLivePreview();
      });
    });
  }

  function bindEditorInputs() {
    fieldMap.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        state[key] = el.value;
        saveState();
        if (key === 'mapUrl') updateEditorMapQr();
        renderLivePreview();
      });
    });

    checkMap.forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', () => {
        state[key] = el.checked;
        saveState();
        renderLivePreview();
      });
    });

    // Background Photo Upload
    document.getElementById('inpBgPhotoFile').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        state.customBgPhoto = await uploadSinglePhotoToServer(file);
      } catch {
        state.customBgPhoto = await fileToDataUrl(file);
      }
      saveState();
      renderBgPresetGrid();
      renderLivePreview();
      window.showToast('បានបញ្ចូលរូបភាពផ្ទៃខាងក្រោយរួចរាល់!');
    });

    // Cover Photo Upload
    document.getElementById('inpCoverPhotoFile').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        state.coverPhoto = await uploadSinglePhotoToServer(file);
      } catch {
        state.coverPhoto = await fileToDataUrl(file);
      }
      saveState();
      renderLivePreview();
      window.showToast('បានបញ្ចូលរូបភាពគូស្វាមីភរិយា!');
    });

    document.getElementById('clearCoverPhotoBtn').addEventListener('click', () => {
      state.coverPhoto = '';
      saveState();
      renderLivePreview();
    });

    // Pre-Wedding Multi-Upload + Drag & Drop
    document.getElementById('inpGalleryFiles').addEventListener('change', (e) => {
      handlePreWeddingFiles(e.target.files);
      e.target.value = '';
    });

    const dz = document.getElementById('preWeddingDropzone');
    ['dragenter', 'dragover'].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.add('dragover');
      })
    );
    ['dragleave', 'drop'].forEach((ev) =>
      dz.addEventListener(ev, (e) => {
        e.preventDefault();
        dz.classList.remove('dragover');
      })
    );
    dz.addEventListener('drop', (e) => {
      handlePreWeddingFiles(e.dataTransfer.files);
    });

    // Custom Envelope Image Upload
    const customEnvInp = document.getElementById('inpCustomEnvelopeFile');
    if (customEnvInp) {
      customEnvInp.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
          state.customEnvelopeImage = await uploadSinglePhotoToServer(file);
        } catch {
          state.customEnvelopeImage = await fileToDataUrl(file);
        }
        state.envelopeStyle = 'envelope-custom-image';
        state.coverEnabled = true;
        document.getElementById('chkCoverEnabled').checked = true;
        saveState();
        renderEnvelopeStylePicker();
        const envLbl = document.getElementById('customEnvUploadLabel');
        if (envLbl) envLbl.textContent = '✓ បាន Upload៖ ' + file.name;
        skipCoverInEditor = false;
        renderLivePreview();
        skipCoverInEditor = true;
        window.showToast('បានដាក់រូបស្រោមសំបុត្រផ្ទាល់ខ្លួនលើធៀបការរួចរាល់!');
      });
    }
    const clearEnvBtn = document.getElementById('clearCustomEnvBtn');
    if (clearEnvBtn) {
      clearEnvBtn.addEventListener('click', () => {
        state.customEnvelopeImage = '';
        if (state.envelopeStyle === 'envelope-custom-image') state.envelopeStyle = 'envelope-vertical';
        saveState();
        renderEnvelopeStylePicker();
        const envLbl = document.getElementById('customEnvUploadLabel');
        if (envLbl) envLbl.textContent = 'ចុចដើម្បី Upload រូបស្រោមសំបុត្រមកដាក់លើធៀបការ';
        renderLivePreview();
      });
    }

    // KHQR Upload
    document.getElementById('inpQrFile').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        state.qrImage = await uploadSinglePhotoToServer(file);
      } catch {
        state.qrImage = await fileToDataUrl(file);
      }
      saveState();
      renderLivePreview();
      window.showToast('បានបញ្ចូលរូបភាព KHQR!');
    });

    // MP3 Music Upload to Node.js Server
    document.getElementById('inpMusicFile').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const fd = new FormData();
      fd.append('audio', file);
      try {
        const res = await fetch('/api/upload/audio', { method: 'POST', headers: adminHeaders(), body: fd });
        if (!res.ok) throw new Error('Audio upload failed');
        const json = await res.json();
        state.customMusicUrl = json.url;
        saveState();
        document.getElementById('musicUploadLabel').textContent = '✓ បាន Upload៖ ' + file.name;
        renderLivePreview();
        window.showToast('បាន Upload បទចម្រៀង MP3 ផ្ទាល់ខ្លួនរួចរាល់!');
      } catch (err) {
        window.showToast('⚠️ មិនអាច Upload ឯកសារភ្លេងបានទេ!');
      }
    });

    document.getElementById('clearMusicBtn').addEventListener('click', () => {
      state.customMusicUrl = '';
      saveState();
      document.getElementById('musicUploadLabel').textContent = 'ចុចដើម្បី Upload បទចម្រៀង MP3 ផ្ទាល់ខ្លួន';
      renderLivePreview();
    });

    // Add Love Story milestone
    document.getElementById('addStoryItemBtn').addEventListener('click', () => {
      state.loveStory = state.loveStory || [];
      state.loveStory.push({ year: '២០២៦', title: 'អនុស្សាវរីយ៍ថ្មី', text: 'ពិពណ៌នាអនុស្សាវរីយ៍ដ៏ស្រស់ស្អាត...' });
      saveState();
      renderLoveStoryEditor();
      renderLivePreview();
    });

    // Gradient Color 2 & Texture Pattern
    document.getElementById('inpCustomBgColor2').addEventListener('input', (e) => {
      state.customBgColor2 = e.target.value;
      state.bgGradientEnabled = true;
      document.getElementById('chkBgGradientEnabled').checked = true;
      saveState();
      renderLivePreview();
    });
    document.getElementById('selBgPattern').addEventListener('change', (e) => {
      state.bgPattern = e.target.value;
      saveState();
      renderLivePreview();
    });

    // Khmer Font & Particle Selectors
    document.getElementById('selKhmerFont').addEventListener('change', (e) => {
      state.khmerFont = e.target.value;
      saveState();
      renderLivePreview();
    });
    document.getElementById('selParticleType').addEventListener('change', (e) => {
      state.particleType = e.target.value;
      saveState();
      renderLivePreview();
    });
    const schStyleSel = document.getElementById('selScheduleStyle');
    if (schStyleSel) {
      schStyleSel.addEventListener('change', (e) => {
        state.scheduleStyle = e.target.value;
        saveState();
        renderLivePreview();
      });
    }

    // Dress Code 4 Color Pickers
    [0, 1, 2, 3].forEach((i) => {
      const el = document.getElementById(`inpDressColor${i}`);
      if (!el) return;
      el.addEventListener('input', () => {
        state.dressCodeColors = state.dressCodeColors || ['#d4a64a', '#f3ccd5', '#f7f2e7', '#154d3c'];
        state.dressCodeColors[i] = el.value;
        saveState();
        renderLivePreview();
      });
    });
  }

  function renderLivePreview() {
    window.renderInvitation(livePreviewMount, state, {
      skipCover: skipCoverInEditor,
      onWishesUpdated: (wishes) => {
        state.wishes = wishes;
        saveState();
      }
    });
  }

  /* ================= NODE.JS SAVE & SHARE LINK ================= */
  async function saveInvitationToServer() {
    const res = await fetch('/api/invitations', {
      method: 'POST',
      headers: adminHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(state)
    });
    if (!res.ok) {
      let detail = '';
      try {
        const j = await res.json();
        detail = j.error || '';
      } catch {}
      throw new Error(detail || `HTTP ${res.status}`);
    }
    const json = await res.json();
    state.id = json.id;
    saveState();
    return json.id;
  }

  function buildGuestUrl(guestName, seats = 0) {
    const clean = (guestName || state.guestName || 'ភ្ញៀវកិត្តិយស').trim();
    const s = Number(seats || 0);
    const seatsQuery = s > 0 ? `&seats=${s}` : '';
    const base = shareOrigin || window.location.origin;
    if (state.id) {
      return `${base}/invite/${state.id}?guest=${encodeURIComponent(clean)}${seatsQuery}`;
    }
    return `${base}/?guest=${encodeURIComponent(clean)}${seatsQuery}`;
  }

  async function createShortGuestUrl(guestName, seats = 0) {
    const clean = (guestName || state.guestName || 'ភ្ញៀវកិត្តិយស').trim();
    const s = Number(seats || 0);
    const base = shareOrigin || window.location.origin;
    if (state.id) {
      try {
        const res = await fetch('/api/shortlinks', {
          method: 'POST',
          headers: adminHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ inviteId: state.id, guestName: clean, seats: s })
        });
        if (res.ok) {
          const json = await res.json();
          if (json.shortPath) return `${base}${json.shortPath}`;
        }
      } catch (e) {}
    }
    return buildGuestUrl(clean, s);
  }

  let shareLinkSeq = 0;
  async function updateShareLinkDisplay() {
    const mySeq = ++shareLinkSeq;
    const guestInput = document.getElementById('shareGuestNameInput');
    const seatsInput = document.getElementById('shareGuestSeatsInput');
    const output = document.getElementById('shareLinkOutput');
    const guestName = guestInput.value.trim() || state.guestName;
    const seats = seatsInput ? Number(seatsInput.value || 0) : 0;

    const url = await createShortGuestUrl(guestName, seats);
    if (mySeq !== shareLinkSeq) return; // ignore stale async response

    output.value = url;
    const tgBtn = document.getElementById('sendSingleTelegramBtn');
    if (tgBtn) {
      const seatTxt = seats > 0 ? ` (អញ្ជើញចំនួន ${seats} នាក់)` : '';
      const msg = `សូមគោរពអញ្ជើញ ${guestName}${seatTxt} ចូលរួមក្នុងពិធីមង្គលការរបស់ ${state.groomKm} & ${state.brideKm} 💌`;
      tgBtn.href = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(msg)}`;
    }
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(url)}`;
    const qrImg = document.getElementById('shareQrImg');
    const qrDl = document.getElementById('downloadShareQrBtn');
    if (qrImg) qrImg.src = qrApiUrl;
    if (qrDl) qrDl.href = qrApiUrl;
  }

  function renderRsvpDashboard() {
    const wishes = state.wishes || [];
    const attending = wishes.filter((w) => w.status === 'ចូលរួម');
    const declined = wishes.filter((w) => w.status !== 'ចូលរួម');
    const totalHeads = attending.reduce((sum, w) => sum + Number(w.guests || 1), 0);

    const statsEl = document.getElementById('rsvpStatsGrid');
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="rsvp-stat-card"><strong>${attending.length}</strong><span>ឆ្លើយតបចូលរួម</span></div>
        <div class="rsvp-stat-card"><strong>${totalHeads} នាក់</strong><span>ចំនួនភ្ញៀវសរុប</span></div>
        <div class="rsvp-stat-card"><strong>${declined.length}</strong><span>មិនអាចចូលរួម</span></div>
      `;
    }

    const listEl = document.getElementById('rsvpAdminList');
    if (listEl) {
      listEl.innerHTML = wishes.length
        ? wishes
            .map(
              (w) => `
          <div class="bulk-row">
            <div>
              <strong>${w.name}</strong> <span style="font-size:11px;color:var(--accent-maroon);">(${w.status} • ${w.guests || 1} នាក់)</span>
              <div style="font-size:11.5px;color:var(--text-secondary);">${w.message}</div>
            </div>
          </div>`
            )
            .join('')
        : '<p class="helper-text">មិនទាន់មានទិន្នន័យ RSVP នៅឡើយទេ។</p>';
    }
  }

  function showGuestNotFound() {
    guestViewOverlay.classList.remove('hidden');
    guestViewOverlay.classList.add('native-scroll');
    guestFloatingBar.classList.add('hidden');
    guestViewMount.innerHTML = `
      <div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:32px;color:#fcecc4;background:#0a1324;">
        <div style="font-size:44px;margin-bottom:12px;">💌</div>
        <h2 style="font-family:var(--font-moul);font-size:18px;margin:0 0 8px;">មិនអាចរកឃើញធៀបការនេះទេ</h2>
        <p style="font-size:13.5px;opacity:0.8;max-width:340px;margin:0;">សូមពិនិត្យមើលតំណភ្ជាប់ Link ម្តងទៀត ឬទាក់ទងម្ចាស់កម្មវិធី។</p>
      </div>`;
  }

  async function checkIncomingSharedLink() {
    // 1. Short link: /i/<code>
    const shortMatch = window.location.pathname.match(/^\/i\/([a-zA-Z0-9_-]+)/);
    if (shortMatch) {
      const code = shortMatch[1];
      try {
        const res = await fetch(`/api/shortlinks/${encodeURIComponent(code)}`);
        if (res.ok) {
          const json = await res.json();
          if (json.invitation) {
            const inv = Object.assign(cloneDefault(), json.invitation);
            if (json.guestName) inv.guestName = json.guestName;
            if (json.seats) inv.invitedSeats = Number(json.seats) || 0;
            openGuestOverlay(inv, true);
            return true;
          }
        }
      } catch (e) {}
      showGuestNotFound();
      return true;
    }

    // 2. Classic link: /invite/<id>?guest=...&seats=...
    const match = window.location.pathname.match(/^\/invite\/([a-zA-Z0-9_-]+)/);
    if (!match) return false;
    const id = match[1];
    try {
      const res = await fetch(`/api/invitations/${encodeURIComponent(id)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.invitation) {
          const inv = Object.assign(cloneDefault(), json.invitation);
          const params = new URLSearchParams(window.location.search);
          if (params.get('guest')) inv.guestName = params.get('guest');
          if (params.get('seats')) inv.invitedSeats = Number(params.get('seats')) || 0;
          openGuestOverlay(inv, true);
          return true;
        }
      }
    } catch (e) {}
    showGuestNotFound();
    return true;
  }

  /* ================= EVENT WIRING ================= */
  function initEvents() {
    document.getElementById('brandHomeBtn').addEventListener('click', () => switchView('gallery'));
    document.getElementById('navGalleryBtn').addEventListener('click', () => switchView('gallery'));
    const navEditorBtn = document.getElementById('navEditorBtn');
    if (navEditorBtn) navEditorBtn.addEventListener('click', () => switchView('editor'));
    document.getElementById('navPreviewGuestBtn').addEventListener('click', () => openGuestOverlay(state, false));
    document.getElementById('backToGalleryBtn').addEventListener('click', () => switchView('gallery'));

    const footerStartBtn = document.getElementById('footerStartBtn');
    if (footerStartBtn) {
      footerStartBtn.addEventListener('click', () => {
        document.getElementById('templatesAnchor').scrollIntoView({ behavior: 'smooth' });
      });
    }
    document.getElementById('heroStartBtn').addEventListener('click', () => {
      document.getElementById('templatesAnchor').scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById('heroQuickPreviewBtn').addEventListener('click', () => {
      openGuestOverlay(state, false);
    });

    // 3 Main Event Tabs (Wedding / Engagement / Housewarming)
    const eventMainTabs = document.getElementById('eventMainTabs');
    if (eventMainTabs) {
      eventMainTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('.event-main-tab');
        if (!btn) return;
        activeEventTab = btn.dataset.event;
        eventMainTabs.querySelectorAll('.event-main-tab').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        renderTemplateGallery();
      });
    }

    // Homepage Template Search Bar
    const searchInp = document.getElementById('templateSearchInput');
    if (searchInp) {
      searchInp.addEventListener('input', (e) => {
        templateSearchQuery = e.target.value;
        renderTemplateGallery();
      });
    }

    // Editor Step Wizard (Next / Prev + Live Step Hint)
    const tabOrder = ['couple', 'event', 'schedule', 'media', 'gift', 'style'];
    const stepHints = {
      couple: '💡 <strong>ជំហាន ១/៦៖</strong> ជ្រើសប្រភេទកម្មវិធី និងបំពេញឈ្មោះគូស្វាមីភរិយា ឬម្ចាស់កម្មវិធី',
      event: '💡 <strong>ជំហាន ២/៦៖</strong> កំណត់ថ្ងៃខែ, ទីតាំង, Google Maps Link (បង្កើត QR ផែនទី) និង Dress Code',
      schedule: '💡 <strong>ជំហាន ៣/៦៖</strong> ជ្រើសស្ទាយ៍កម្មវិធី (ម៉ោងឆ្វេង•Iconកណ្ដាល•កម្មវិធីស្ដាំ) និងកែកម្មវិធី ២ ថ្ងៃ',
      media: '💡 <strong>ជំហាន ៤/៦៖</strong> Upload រូប Pre-Wedding, វីដេអូ, ភ្លេង MP3 និងបើកចលនាមេអំបៅ/ព្រិល',
      gift: '💡 <strong>ជំហាន ៥/៦៖</strong> បញ្ចូលឈ្មោះធនាគារ លេខគណនី និង Upload រូប KHQR (ABA/ACLEDA)',
      style: '💡 <strong>ជំហាន ៦/៦៖</strong> រើសស្រោមសំបុត្រទាំង ៩ ស្ទាយ៍ ពណ៌ផ្ទៃខាងក្រោយ រួចចុច «🔗 រក្សាទុក & ចែករំលែក»!'
    };
    let currentTabIdx = 0;

    function activateEditorTab(tabName) {
      const idx = tabOrder.indexOf(tabName);
      if (idx === -1) return;
      currentTabIdx = idx;
      document.querySelectorAll('.editor-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.dataset.panel === tabName));
      const hintEl = document.getElementById('editorStepHint');
      if (hintEl) {
        hintEl.innerHTML = `<span class="step-dot">${idx + 1}</span><span>${(stepHints[tabName] || '').replace(/^💡\s*/, '')}</span>`;
      }
      const progEl = document.getElementById('editorProgressFill');
      if (progEl) progEl.style.width = `${((idx + 1) / tabOrder.length) * 100}%`;
      const cntEl = document.getElementById('wizardStepCounter');
      if (cntEl) cntEl.textContent = `${idx + 1} / ${tabOrder.length}`;
      const prevBtn = document.getElementById('btnPrevStep');
      const nextBtn = document.getElementById('btnNextStep');
      if (prevBtn) prevBtn.disabled = idx === 0;
      if (nextBtn) nextBtn.textContent = idx === tabOrder.length - 1 ? '🔗 រក្សាទុក & ចែករំលែក' : 'ជំហានបន្ទាប់ →';
    }

    // Editor sidebar tabs
    document.getElementById('editorTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.editor-tab');
      if (!btn) return;
      activateEditorTab(btn.dataset.tab);
    });

    const btnPrevStep = document.getElementById('btnPrevStep');
    const btnNextStep = document.getElementById('btnNextStep');
    if (btnPrevStep) {
      btnPrevStep.addEventListener('click', () => {
        if (currentTabIdx > 0) activateEditorTab(tabOrder[currentTabIdx - 1]);
      });
    }
    if (btnNextStep) {
      btnNextStep.addEventListener('click', () => {
        if (currentTabIdx < tabOrder.length - 1) {
          activateEditorTab(tabOrder[currentTabIdx + 1]);
        } else {
          document.getElementById('openShareModalBtn').click();
        }
      });
    }

    // Quick Editor Guide Modal
    const guideModal = document.getElementById('editorGuideModal');
    const openGuideBtn = document.getElementById('openEditorGuideBtn');
    const closeGuideBtn = document.getElementById('closeEditorGuideBtn');
    if (openGuideBtn && guideModal) {
      openGuideBtn.addEventListener('click', () => guideModal.classList.remove('hidden'));
      closeGuideBtn.addEventListener('click', () => guideModal.classList.add('hidden'));
      guideModal.addEventListener('click', (e) => {
        if (e.target === guideModal) guideModal.classList.add('hidden');
      });
    }

    // Day 1 / Day 2 sub-tabs
    document.getElementById('tabDay1Btn').addEventListener('click', () => {
      document.getElementById('tabDay1Btn').classList.add('active');
      document.getElementById('tabDay2Btn').classList.remove('active');
      document.getElementById('day1EditorBlock').classList.add('active');
      document.getElementById('day2EditorBlock').classList.remove('active');
    });
    document.getElementById('tabDay2Btn').addEventListener('click', () => {
      document.getElementById('tabDay2Btn').classList.add('active');
      document.getElementById('tabDay1Btn').classList.remove('active');
      document.getElementById('day2EditorBlock').classList.add('active');
      document.getElementById('day1EditorBlock').classList.remove('active');
    });

    // 1-Click Event Presets (Wedding, Engagement, Housewarming, Birthday)
    const presetRow = document.getElementById('eventPresetRow');
    if (presetRow) {
      presetRow.addEventListener('click', (e) => {
        const btn = e.target.closest('.js-event-preset');
        if (!btn) return;
        const preset = window.EVENT_PRESETS && window.EVENT_PRESETS[btn.dataset.preset];
        if (!preset) return;
        state.eventType = btn.dataset.preset;
        state.titleKm = preset.titleKm;
        state.titleEn = preset.titleEn;
        state.invitationText = preset.invitationText;
        state.day1Title = preset.day1Title;
        state.day1Schedule = JSON.parse(JSON.stringify(preset.day1Schedule));
        state.day2Title = preset.day2Title;
        state.day2Schedule = JSON.parse(JSON.stringify(preset.day2Schedule));
        saveState();
        syncFormFromState();
        renderLivePreview();
        window.showToast('បានប្តូរប្រភេទកម្មវិធីរួចរាល់!');
      });
    }

    // Add Day 1 / Day 2 ceremony items
    document.getElementById('addDay1ItemBtn').addEventListener('click', () => {
      state.day1Schedule.push({ icon: 'krong_peali', time: '05:00 ល្ងាច', title: 'កម្មវិធីថ្មី (ថ្ងៃចូលរោង)...' });
      saveState();
      renderAllSchedules();
      renderLivePreview();
    });
    document.getElementById('addDay2ItemBtn').addEventListener('click', () => {
      state.day2Schedule.push({ icon: 'welcome', time: '06:00 ល្ងាច', title: 'កម្មវិធីថ្មី (ថ្ងៃការ)...' });
      saveState();
      renderAllSchedules();
      renderLivePreview();
    });

    // Reset sample
    document.getElementById('resetSampleBtn').addEventListener('click', () => {
      const currentTpl = state.templateId;
      state = cloneDefault();
      state.templateId = currentTpl;
      saveState();
      syncFormFromState();
      renderLivePreview();
      window.showToast('បានស្តារទិន្នន័យគម្រូដើមវិញរួចរាល់!');
    });

    // Envelope Style Buttons (replays cover so user sees the envelope immediately!)
    document.getElementById('envelopeStyleGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('.env-style-btn');
      if (!btn) return;
      state.envelopeStyle = btn.dataset.env;
      state.coverEnabled = true;
      document.getElementById('chkCoverEnabled').checked = true;
      saveState();
      renderEnvelopeStylePicker();
      skipCoverInEditor = false;
      renderLivePreview();
      skipCoverInEditor = true;
    });

    // Custom Background & Accent Color Inputs
    document.getElementById('inpCustomBgColor').addEventListener('input', (e) => {
      state.customBgColor = e.target.value;
      saveState();
      renderColorSwatches();
      renderLivePreview();
    });
    document.getElementById('inpCustomAccentColor').addEventListener('input', (e) => {
      state.customAccentColor = e.target.value;
      saveState();
      renderColorSwatches();
      renderLivePreview();
    });
    document.getElementById('resetColorsBtn').addEventListener('click', () => {
      state.customBgColor = '';
      state.customBgColor2 = '#f3d9b1';
      state.bgGradientEnabled = false;
      state.bgPattern = 'none';
      state.customAccentColor = '';
      document.getElementById('chkBgGradientEnabled').checked = false;
      document.getElementById('selBgPattern').value = 'none';
      saveState();
      renderColorSwatches();
      renderLivePreview();
      window.showToast('បានស្តារពណ៌ដើមរបស់គម្រូរួចរាល់!');
    });

    // Device switcher
    document.getElementById('btnDeviceMobile').addEventListener('click', () => {
      deviceFrame.className = 'device-frame mobile';
      document.getElementById('btnDeviceMobile').classList.add('active');
      document.getElementById('btnDeviceDesktop').classList.remove('active');
    });
    document.getElementById('btnDeviceDesktop').addEventListener('click', () => {
      deviceFrame.className = 'device-frame desktop';
      document.getElementById('btnDeviceDesktop').classList.add('active');
      document.getElementById('btnDeviceMobile').classList.remove('active');
    });

    // Replay cover & fullscreen
    document.getElementById('btnReplayCover').addEventListener('click', () => {
      skipCoverInEditor = false;
      state.coverEnabled = true;
      document.getElementById('chkCoverEnabled').checked = true;
      renderLivePreview();
      skipCoverInEditor = true;
    });
    document.getElementById('btnFullScreenPreview').addEventListener('click', () => openGuestOverlay(state, false));

    // Exit guest view & print
    document.getElementById('exitGuestViewBtn').addEventListener('click', closeGuestOverlay);
    document.getElementById('printInviteBtn').addEventListener('click', () => window.print());

    // Lightbox controls
    const lb = document.getElementById('photoLightbox');
    document.getElementById('lightboxCloseBtn').addEventListener('click', () => lb.classList.add('hidden'));
    document.getElementById('lightboxPrevBtn').addEventListener('click', () => {
      lightboxIndex = (lightboxIndex - 1 + lightboxPhotos.length) % lightboxPhotos.length;
      updateLightbox();
    });
    document.getElementById('lightboxNextBtn').addEventListener('click', () => {
      lightboxIndex = (lightboxIndex + 1) % lightboxPhotos.length;
      updateLightbox();
    });
    lb.addEventListener('click', (e) => {
      if (e.target === lb) lb.classList.add('hidden');
    });

    // Share Modal (Saves to Node.js Server!)
    const shareModal = document.getElementById('shareModal');
    document.getElementById('openShareModalBtn').addEventListener('click', async () => {
      document.getElementById('shareGuestNameInput').value = state.guestName || '';
      const statusEl = document.getElementById('shareSaveStatus');
      statusEl.textContent = 'កំពុងរក្សាទុកធៀបការ...';
      shareModal.classList.remove('hidden');
      try {
        await saveInvitationToServer();
        statusEl.textContent = '✓ បានរក្សាទុកធៀបការ រូបថត Pre-Wedding និងកម្មវិធីទាំងអស់រួចរាល់!';
      } catch (e) {
        statusEl.textContent = '⚠️ រក្សាទុកមិនទាន់ជោគជ័យ៖ ' + (e.message || 'សូម Refresh ហើយចូល Admin PIN ម្តងទៀត');
      }
      updateShareLinkDisplay();
    });

    document.getElementById('closeShareModalBtn').addEventListener('click', () => shareModal.classList.add('hidden'));
    shareModal.addEventListener('click', (e) => {
      if (e.target === shareModal) shareModal.classList.add('hidden');
    });
    document.getElementById('shareGuestNameInput').addEventListener('input', updateShareLinkDisplay);
    const seatsSel = document.getElementById('shareGuestSeatsInput');
    if (seatsSel) seatsSel.addEventListener('change', updateShareLinkDisplay);
    document.getElementById('copyShareLinkBtn').addEventListener('click', () => {
      const output = document.getElementById('shareLinkOutput');
      output.select();
      if (navigator.clipboard) navigator.clipboard.writeText(output.value);
      window.showToast('បានចម្លង Link ធៀបការរួចរាល់!');
    });
    document.getElementById('openGeneratedLinkBtn').addEventListener('click', () => {
      const url = document.getElementById('shareLinkOutput').value;
      window.open(url, '_blank');
    });

    // Share Modal Sub-Tabs (Single / Bulk / RSVP)
    document.getElementById('shareModalTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.modal-tab');
      if (!btn) return;
      const tab = btn.dataset.mtab;
      document.querySelectorAll('.modal-tab').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.modal-panel').forEach((p) => p.classList.toggle('active', p.dataset.mpanel === tab));
      if (tab === 'rsvp') renderRsvpDashboard();
    });

    // Bulk Guest Link Generator (creates ultra-short /i/<code> links for every guest!)
    document.getElementById('generateBulkLinksBtn').addEventListener('click', async () => {
      const defaultSeats = Number((document.getElementById('bulkDefaultSeats') || {}).value || 0);
      const lines = (document.getElementById('bulkGuestTextarea').value || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const listEl = document.getElementById('bulkLinksList');
      if (!lines.length) {
        window.showToast('សូមបញ្ចូលឈ្មោះភ្ញៀវយ៉ាងតិច ១ នាក់!');
        return;
      }
      listEl.innerHTML = '<p class="helper-text">កំពុងបង្កើត Link ខ្លីសម្រាប់ភ្ញៀវទាំងអស់...</p>';
      if (!state.id) {
        try { await saveInvitationToServer(); } catch (e) {}
      }
      const rowsHtml = await Promise.all(
        lines.map(async (line, i) => {
          const parts = line.split('|');
          const name = parts[0].trim();
          const seats = parts[1] ? Number(parts[1].trim()) || defaultSeats : defaultSeats;
          const url = await createShortGuestUrl(name, seats);
          const seatLabel = seats > 0 ? ` • 👥 ${seats} នាក់` : '';
          const seatTxt = seats > 0 ? ` (អញ្ជើញចំនួន ${seats} នាក់)` : '';
          const msg = `សូមគោរពអញ្ជើញ ${name}${seatTxt} ចូលរួមក្នុងពិធីមង្គលការរបស់ ${state.groomKm} & ${state.brideKm} 💌`;
          const tg = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(msg)}`;
          return `
            <div class="bulk-row">
              <div>
                <strong>${i + 1}. ${name}</strong><span style="font-size:11px;color:var(--accent-maroon);">${seatLabel}</span>
                <div style="font-size:11px;color:var(--text-secondary);">${url}</div>
              </div>
              <div class="bulk-row-actions">
                <button type="button" class="btn-outline btn-sm js-bulk-copy" data-url="${url}">📋 ចម្លង</button>
                <a class="btn-primary btn-sm" href="${tg}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-flex;align-items:center;"><img class="tg-icon-img" src="/images/telegram-icon.png" alt="Telegram" style="width:15px;height:15px;margin-right:4px;" />Telegram</a>
              </div>
            </div>`;
        })
      );
      listEl.innerHTML = rowsHtml.join('');

      listEl.querySelectorAll('.js-bulk-copy').forEach((b) => {
        b.addEventListener('click', () => {
          if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.url);
          window.showToast('បានចម្លង Link ភ្ញៀវរួចរាល់!');
        });
      });
    });

    // Admin Lock Modal & PIN Login
    const adminModal = document.getElementById('adminLockModal');
    const closeAdminBtn = document.getElementById('closeAdminModalBtn');
    const adminPinForm = document.getElementById('adminPinForm');
    if (closeAdminBtn && adminModal) {
      closeAdminBtn.addEventListener('click', () => adminModal.classList.add('hidden'));
      adminModal.addEventListener('click', (e) => {
        if (e.target === adminModal) adminModal.classList.add('hidden');
      });
    }
    if (adminPinForm) {
      adminPinForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pin = (document.getElementById('adminPinInput').value || '').trim();
        const errEl = document.getElementById('adminPinError');
        errEl.textContent = '';
        try {
          const res = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pin })
          });
          const json = await res.json();
          if (!res.ok || !json.ok) {
            errEl.textContent = json.error || 'លេខសម្ងាត់ PIN មិនត្រឹមត្រូវទេ!';
            return;
          }
          adminToken = json.token;
          isAdminUnlocked = true;
          sessionStorage.setItem('theap_meas_admin_token', adminToken);
          updateAdminBadgeUI();
          adminModal.classList.add('hidden');
          window.showToast('🔓 បានចូលជា Admin ជោគជ័យ!');
          if (typeof pendingAdminAction === 'function') {
            const fn = pendingAdminAction;
            pendingAdminAction = null;
            fn();
          }
        } catch (err) {
          errEl.textContent = 'មានបញ្ហាក្នុងការភ្ជាប់!';
        }
      });
    }

    // Export RSVP CSV (UTF-8 BOM so Khmer opens cleanly in Excel!)
    document.getElementById('exportRsvpCsvBtn').addEventListener('click', () => {
      const rows = [['ឈ្មោះភ្ញៀវ', 'ស្ថានភាព', 'ចំនួនភ្ញៀវ', 'ពាក្យជូនពរ']];
      (state.wishes || []).forEach((w) => {
        rows.push([w.name, w.status, String(w.guests || 1), (w.message || '').replace(/"/g, '""')]);
      });
      const csv = '\uFEFF' + rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'wedding-rsvp-list.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      window.showToast('បានទាញយកបញ្ជី RSVP (Excel CSV) រួចរាល់!');
    });
  }

  /* ================= BOOTSTRAP ================= */
  renderTemplateGallery();
  bindEditorInputs();
  initEvents();
  checkIncomingSharedLink();
})();
