/* ==========================================================================
   Invitation Renderer v2 — Animated BG, 2-Day Icons, Pre-Wedding Slideshow
   ========================================================================== */

(function () {
  let audioCtx = null;
  let musicTimer = null;
  let customAudioEl = null;
  let isMusicPlaying = false;

  const I18N = {
    km: {
      inviteTo: 'សូមគោរពអញ្ជើញ',
      dear: 'ជូនចំពោះ៖',
      formalSub: 'សេចក្ដីអញ្ជើញ',
      groomParents: 'មាតាបិតាខាងប្រុស',
      brideParents: 'មាតាបិតាខាងស្រី',
      groomLabel: 'កូនប្រុសនាម',
      brideLabel: 'កូនស្រីនាម',
      openBtn: '💌 បើកធៀបការ',
      openGateBtn: '🏛️ បើកទ្វារធៀបការ',
      scrollHint: '↓ អូសចុះក្រោមដើម្បីអានសេចក្ដីអញ្ជើញ',
      dateVenue: 'កាលបរិច្ឆេទ & ទីតាំង',
      countdownSub: 'រាប់ថយក្រោយដល់ថ្ងៃសិរីមង្គល',
      days: 'ថ្ងៃ', hours: 'ម៉ោង', mins: 'នាទី', secs: 'វិនាទី',
      scanMapQr: '📍 ស្កេន QR ដើម្បីបើកផែនទី',
      openMap: '🗺 បើកផែនទី Google Maps',
      saveCal: '📅 រក្សាទុកក្នុងប្រតិទិន',
      scheduleTitle: 'កម្មវិធីមង្គលការ',
      scheduleSub: 'ថ្ងៃចូលរោង & ថ្ងៃសិរីមង្គល (Wedding Schedule)',
      storyTitle: 'រឿងរ៉ាវស្នេហារបស់យើង',
      videoTitle: 'វីដេអូ Pre-Wedding',
      galleryTitle: 'កម្រងរូបថត Pre-Wedding',
      dressTitle: 'ពណ៌សម្លៀកបំពាក់ភ្ញៀវ',
      giftTitle: 'ចងដៃឌីជីថល (KHQR)',
      giftSub: 'សម្រាប់ភ្ញៀវកិត្តិយសដែលមិនអាចចូលរួមដោយផ្ទាល់',
      copyAcc: '📋 ចម្លងលេខគណនី',
      rsvpTitle: 'បញ្ជាក់ការចូលរួម & ជូនពរ',
      namePh: 'ឈ្មោះរបស់អ្នក...',
      attendYes: '✓ ខ្ញុំនឹងចូលរួម',
      attendNo: '✕ សុំទោស មិនអាចចូលរួមបានទេ',
      wishPh: 'សរសេរពាក្យជូនពរ...',
      sendRsvp: '💌 ផ្ញើការបញ្ជាក់ និងពាក្យជូនពរ',
      contact: 'ទំនាក់ទំនងព័ត៌មានបន្ថែម៖',
      thanks: 'សូមអរគុណដ៏ជ្រាលជ្រៅចំពោះវត្តមានដ៏ឧត្តុង្គឧត្តមរបស់លោកអ្នក!',
      dockCard: '📜 ធៀបការ', dockSch: '📅 កម្មវិធី', dockQr: '💳 KHQR', dockRsvp: '💌 ជូនពរ'
    },
    en: {
      inviteTo: 'CORDIALLY INVITING',
      dear: 'Dear:',
      formalSub: 'Wedding Invitation',
      groomParents: "Groom's Parents",
      brideParents: "Bride's Parents",
      groomLabel: 'The Groom',
      brideLabel: 'The Bride',
      openBtn: '💌 Open Invitation',
      openGateBtn: '🏛️ Open Royal Gate',
      scrollHint: '↓ Scroll down to read invitation',
      dateVenue: 'Date & Venue',
      countdownSub: 'Counting down to our special day',
      days: 'Days', hours: 'Hours', mins: 'Mins', secs: 'Secs',
      scanMapQr: '📍 Scan QR for Google Maps',
      openMap: '🗺 Open Google Maps',
      saveCal: '📅 Add to Calendar',
      scheduleTitle: 'Ceremony Schedule',
      scheduleSub: 'Day 1 & Day 2 Wedding Itinerary',
      storyTitle: 'Our Love Story',
      videoTitle: 'Pre-Wedding Film',
      galleryTitle: 'Pre-Wedding Gallery',
      dressTitle: 'Wedding Dress Code',
      giftTitle: 'Digital Wedding Gift (KHQR)',
      giftSub: 'For honored guests unable to attend in person',
      copyAcc: '📋 Copy Account Number',
      rsvpTitle: 'RSVP & Wedding Wishes',
      namePh: 'Your full name...',
      attendYes: '✓ Joyfully Accepts',
      attendNo: '✕ Regretfully Declines',
      wishPh: 'Write your wedding wishes...',
      sendRsvp: '💌 Send RSVP & Wishes',
      contact: 'For more information:',
      thanks: 'Thank you sincerely for celebrating this joyful milestone with us!',
      dockCard: '📜 Card', dockSch: '📅 Schedule', dockQr: '💳 Gift', dockRsvp: '💌 RSVP'
    }
  };

  function parseVideoEmbed(rawUrl) {
    const url = String(rawUrl || '').trim();
    if (!url) return null;
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) {
      return { type: 'youtube', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0` };
    }
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
      return { type: 'mp4', src: url };
    }
    return null;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCeremonyIconSvg(iconId) {
    const found =
      (window.CEREMONY_ICONS || []).find((i) => i.id === iconId) ||
      (window.CEREMONY_ICONS || [])[0];
    return found ? found.svg : '';
  }

  function resolveBackgroundUrl(data, tpl) {
    if (data.customBgPhoto) return data.customBgPhoto;
    const presetId = data.bgPresetId || (tpl && tpl.defaultBgId) || 'royal-silk-gold';
    const preset = (window.BG_PRESETS || []).find((b) => b.id === presetId);
    return preset ? preset.url : '';
  }

  function startGentleMusic(customUrl) {
    stopGentleMusic();
    if (customUrl) {
      try {
        customAudioEl = new Audio(customUrl);
        customAudioEl.loop = true;
        customAudioEl.volume = 0.7;
        customAudioEl.play().catch(() => {});
        isMusicPlaying = true;
        return;
      } catch (e) {}
    }
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const notes = [261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63];
      let step = 0;

      const playNote = () => {
        if (!isMusicPlaying || !audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[step % notes.length];
        step++;

        const now = audioCtx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 1.2);
      };

      isMusicPlaying = true;
      playNote();
      if (musicTimer) clearInterval(musicTimer);
      musicTimer = setInterval(playNote, 1100);
    } catch (e) {}
  }

  function stopGentleMusic() {
    isMusicPlaying = false;
    if (customAudioEl) {
      try { customAudioEl.pause(); } catch (e) {}
      customAudioEl = null;
    }
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function downloadICS(data) {
    const datePart = (data.weddingDate || '2026-12-20').replace(/-/g, '');
    const timePart = (data.weddingTime || '17:00').replace(':', '') + '00';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//SereyMongkol//DigitalInvitation//EN',
      'BEGIN:VEVENT',
      `DTSTART:${datePart}T${timePart}`,
      `SUMMARY:${data.titleKm} — ${data.groomKm} & ${data.brideKm}`,
      `LOCATION:${data.venueName}, ${data.venueAddress}`,
      `DESCRIPTION:${data.invitationText}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wedding-invitation.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function buildPetalsHtml(char) {
    let html = '<div class="inv-petals-layer">';
    for (let i = 0; i < 14; i++) {
      const left = (i * 7.4 + 2) % 96;
      const delay = (i * 0.85) % 8;
      const duration = 7 + (i % 5) * 1.7;
      html += `<span class="inv-petal" style="left:${left}%; animation-delay:${delay}s; animation-duration:${duration}s;">${char}</span>`;
    }
    html += '</div>';
    return html;
  }

  function buildButterfliesHtml() {
    const bSvg = `<svg viewBox="0 0 36 28" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.5 14C13 5 3 2 2 10c-.6 5 5 8 11 7-4 2-7 6-4 9 3 2.5 8-2 8.5-9.5z" fill-opacity="0.9"/>
      <path d="M18.5 14C23 5 33 2 34 10c.6 5-5 8-11 7 4 2 7 6 4 9-3 2.5-8-2-8.5-9.5z" fill-opacity="0.9"/>
      <rect x="17" y="8" width="2" height="13" rx="1"/>
    </svg>`;
    let html = '<div class="inv-butterflies-layer">';
    for (let i = 0; i < 5; i++) {
      const top = 12 + i * 17;
      const delay = i * 2.4;
      const duration = 11 + (i % 3) * 3;
      html += `<div class="inv-butterfly" style="top:${top}%; left:-30px; animation-delay:${delay}s; animation-duration:${duration}s;">${bSvg}</div>`;
    }
    html += '</div>';
    return html;
  }

  function buildSnowHtml() {
    let html = '<div class="inv-snow-layer">';
    for (let i = 0; i < 22; i++) {
      const left = (i * 4.7 + 1) % 98;
      const size = 4 + (i % 4) * 2;
      const delay = (i * 0.65) % 9;
      const duration = 8 + (i % 5) * 2.2;
      html += `<span class="inv-snowflake" style="left:${left}%; width:${size}px; height:${size}px; animation-delay:${delay}s; animation-duration:${duration}s;"></span>`;
    }
    html += '</div>';
    return html;
  }

  function renderDayCard(title, dateStr, items, scheduleStyle) {
    const list = items || [];
    if (list.length === 0) return '';
    const style = scheduleStyle || 'center-icon';

    let rowsHtml = '';
    if (style === 'center-icon') {
      rowsHtml = list
        .map(
          (item) => `
          <div class="inv-ceremony-row">
            <div class="inv-ceremony-time-col">${escapeHtml(item.time)}</div>
            <div class="inv-ceremony-icon">${getCeremonyIconSvg(item.icon)}</div>
            <div class="inv-ceremony-title-col">${escapeHtml(item.title)}</div>
          </div>`
        )
        .join('');
    } else if (style === 'zigzag') {
      rowsHtml = list
        .map((item, idx) => {
          const isLeft = idx % 2 === 0;
          const card = `<div class="inv-zz-box ${isLeft ? 'right-align' : 'left-align'}">
            <div class="inv-ceremony-time">⏰ ${escapeHtml(item.time)}</div>
            <div class="inv-ceremony-title">${escapeHtml(item.title)}</div>
          </div>`;
          return `
          <div class="inv-ceremony-row">
            <div>${isLeft ? card : ''}</div>
            <div class="inv-ceremony-icon">${getCeremonyIconSvg(item.icon)}</div>
            <div>${!isLeft ? card : ''}</div>
          </div>`;
        })
        .join('');
    } else {
      rowsHtml = list
        .map(
          (item) => `
          <div class="inv-ceremony-row">
            <div class="inv-ceremony-icon">${getCeremonyIconSvg(item.icon)}</div>
            <div class="inv-ceremony-info">
              <div class="inv-ceremony-time">⏰ ${escapeHtml(item.time)}</div>
              <div class="inv-ceremony-title">${escapeHtml(item.title)}</div>
            </div>
          </div>`
        )
        .join('');
    }

    return `
      <div class="inv-day-card">
        <div class="inv-day-header">
          <div>
            <h4 class="inv-day-title">${escapeHtml(title)}</h4>
            <div class="inv-day-date">📅 ${escapeHtml(dateStr)}</div>
          </div>
          <span class="inv-day-count-badge">${list.length} កម្មវិធី</span>
        </div>
        <div class="inv-ceremony-list sch-${escapeHtml(style)}">
          ${rowsHtml}
        </div>
      </div>
    `;
  }

  window.renderInvitation = function (container, data, options = {}) {
    if (!container) return;
    if (container._countdownTimer) {
      clearInterval(container._countdownTimer);
      container._countdownTimer = null;
    }
    if (container._slideshowTimer) {
      clearInterval(container._slideshowTimer);
      container._slideshowTimer = null;
    }

    const tpl =
      window.WEDDING_TEMPLATES.find((t) => t.id === data.templateId) ||
      window.WEDDING_TEMPLATES[0];

    const lang = options.lang || container._lang || 'km';
    container._lang = lang;
    const t = I18N[lang] || I18N.km;
    const evtType = data.eventType || tpl.eventType || 'wedding';

    // Smart event-aware labels (Wedding vs Engagement vs Housewarming)
    const person1Label =
      evtType === 'housewarming'
        ? (lang === 'en' ? 'Host' : 'ម្ចាស់គេហដ្ឋាន')
        : evtType === 'engagement'
          ? (lang === 'en' ? 'The Fiancé' : 'គូដណ្ដឹងខាងប្រុស')
          : t.groomLabel;
    const person2Label =
      evtType === 'housewarming'
        ? (lang === 'en' ? 'Hostess' : 'ម្ចាស់គេហដ្ឋាន')
        : evtType === 'engagement'
          ? (lang === 'en' ? 'The Fiancée' : 'គូដណ្ដឹងខាងស្រី')
          : t.brideLabel;
    const showParentsRow = evtType !== 'housewarming';

    const bgUrl = resolveBackgroundUrl(data, tpl);
    const showCover = Boolean(data.coverEnabled) && !options.skipCover;
    const guestLabel =
      data.guestName && data.guestName.trim() ? data.guestName.trim() : 'ភ្ញៀវកិត្តិយស';
    const invitedSeats = Number(data.invitedSeats || 0);
    const seatsBadgeHtml =
      invitedSeats > 0
        ? `<div style="margin-top:4px;font-size:11.5px;opacity:0.9;font-weight:600;">👥 ${
            lang === 'en'
              ? `Reserved for ${invitedSeats} Guest${invitedSeats > 1 ? 's' : ''}`
              : `អញ្ជើញចំនួន៖ ${invitedSeats} នាក់`
          }</div>`
        : '';

    const maxRsvpOption = invitedSeats > 0 ? invitedSeats : 5;
    let rsvpGuestOptionsHtml = '';
    for (let n = 1; n <= maxRsvpOption; n++) {
      const selectedAttr = invitedSeats > 0 ? (n === invitedSeats ? 'selected' : '') : (n === 2 ? 'selected' : '');
      const optLabel =
        lang === 'en'
          ? `Guests: ${n} ${n > 1 ? 'People' : 'Person'}`
          : `ចំនួនភ្ញៀវ៖ ${n} នាក់`;
      rsvpGuestOptionsHtml += `<option value="${n}" ${selectedAttr}>${optLabel}</option>`;
    }

    const photoHtml = data.coverPhoto
      ? `<img src="${escapeHtml(data.coverPhoto)}" alt="Couple Photo" />`
      : `<div class="inv-photo-placeholder">
           <div style="width:54px;height:54px;margin-bottom:8px;opacity:0.88;">${window.INV_SVGS.emblem}</div>
           <div style="font-family:var(--t-font-en);font-style:italic;font-size:15px;">${escapeHtml((data.groomEn || 'Groom').split(' ')[0])} &amp; ${escapeHtml((data.brideEn || 'Bride').split(' ')[0])}</div>
           <div style="font-size:11px;opacity:0.7;margin-top:4px;">Save The Date</div>
         </div>`;

    const schStyle = data.scheduleStyle || 'center-icon';
    const day1Html = renderDayCard(
      data.day1Title || 'ថ្ងៃទី ១ ៖ ថ្ងៃចូលរោង',
      data.day1Date || '',
      data.day1Schedule,
      schStyle
    );
    const day2Html = renderDayCard(
      data.day2Title || 'ថ្ងៃទី ២ ៖ ថ្ងៃសិរីមង្គល (ថ្ងៃការ)',
      data.day2Date || '',
      data.day2Schedule,
      schStyle
    );

    const isWedding = evtType === 'wedding';
    const isHousewarming = evtType === 'housewarming';
    const isEngagement = evtType === 'engagement';

    // Filter out default wedding portrait for Housewarming & Engagement
    const userGalleryPhotos = (data.galleryPhotos || []).filter(
      (src) => isWedding || src !== '/images/couple-portrait.jpg'
    );
    const userCoverPhoto =
      data.coverPhoto && (isWedding || data.coverPhoto !== '/images/couple-portrait.jpg')
        ? data.coverPhoto
        : '';

    const photos = isHousewarming ? [] : userGalleryPhotos;
    const gallerySectionHtml =
      photos.length > 0
        ? `
        <div class="inv-divider">✦</div>
        <section class="inv-section">
          <h3 class="inv-section-heading">${isEngagement ? (lang === 'en' ? 'Engagement Moments' : 'កម្រងរូបភាពអនុស្សាវរីយ៍') : t.galleryTitle}</h3>
          <p class="inv-section-sub">Our Memories (${photos.length} សន្លឹក — ចុចដើម្បីពង្រីក)</p>
          ${
            data.slideshowEnabled
              ? `
            <div class="inv-slideshow js-slideshow-box" data-idx="0">
              <img class="js-slideshow-img" src="${escapeHtml(photos[0])}" alt="Gallery Slideshow" />
              <span class="inv-slideshow-badge js-slideshow-badge">1 / ${photos.length}</span>
            </div>`
              : ''
          }
          <div class="inv-gallery-grid">
            ${photos
              .map(
                (src, idx) =>
                  `<div class="inv-gallery-item js-gallery-open" data-idx="${idx}"><img src="${escapeHtml(src)}" alt="Photo ${idx + 1}" /></div>`
              )
              .join('')}
          </div>
        </section>`
        : '';

    const giftHtml = data.giftEnabled
      ? `
      <div class="inv-divider">✦</div>
      <section class="inv-section">
        <h3 class="inv-section-heading">ចងដៃឌីជីថល (KHQR)</h3>
        <p class="inv-section-sub">សម្រាប់ភ្ញៀវកិត្តិយសដែលមិនអាចចូលរួមដោយផ្ទាល់</p>
        <div class="inv-khqr-card">
          <div class="inv-qr-box">
            ${
              data.qrImage
                ? `<img src="${escapeHtml(data.qrImage)}" alt="KHQR Code" />`
                : window.INV_SVGS.sampleQr
            }
          </div>
          <div class="inv-bank-meta">
            <strong>${escapeHtml(data.bankName)}</strong><br />
            ${escapeHtml(data.accountName)}<br />
            <span style="font-weight:700;letter-spacing:0.8px;color:var(--t-primary);">${escapeHtml(data.accountNumber)}</span>
          </div>
          <div class="inv-btn-row">
            <button type="button" class="inv-action-btn secondary js-copy-account">${t.copyAcc}</button>
            ${
              data.qrImage
                ? `<a class="inv-action-btn" href="${escapeHtml(data.qrImage)}" download="wedding-khqr.png">📥 ${lang === 'en' ? 'Save KHQR' : 'រក្សាទុក KHQR'}</a>`
                : ''
            }
          </div>
        </div>
      </section>`
      : '';

    const wishesHtml = (data.wishes || [])
      .map(
        (w) => `
        <div class="inv-wish-item">
          <div class="inv-wish-head">
            <strong>${escapeHtml(w.name)}</strong>
            <span class="inv-wish-badge">${escapeHtml(w.status)} (${w.guests || 1} នាក់)</span>
          </div>
          <p class="inv-wish-msg">${escapeHtml(w.message)}</p>
        </div>`
      )
      .join('');

    const preWeddingHeroImg = isWedding
      ? (userGalleryPhotos[0] || userCoverPhoto || '/images/couple-portrait.jpg')
      : (userCoverPhoto || userGalleryPhotos[0] || '');
    const useIconHero = !isWedding && !preWeddingHeroImg;
    const eventEmblemSvg = isHousewarming
      ? window.INV_SVGS.houseEmblem
      : isEngagement
        ? window.INV_SVGS.engagementEmblem
        : window.INV_SVGS.emblem;
    const coverBgImgUrl = data.customBgPhoto || preWeddingHeroImg || bgUrl;

    // Auto Monogram (e.g. "S & C") for Wax Seal
    const gInit = ((data.groomEn || 'S').trim()[0] || 'S').toUpperCase();
    const bInit = ((data.brideEn || 'C').trim()[0] || 'C').toUpperCase();
    const monogram = `${gInit}&${bInit}`;

    // Custom Color / 2-Color Gradient Background, Font & Accent Overrides
    const customVars = [];
    if (data.khmerFont) customVars.push(`--t-font-display:${data.khmerFont}`);
    if (data.bgGradientEnabled && data.customBgColor && data.customBgColor2) {
      const ang = Number(data.bgGradientAngle || 145);
      customVars.push(`--t-page-bg:linear-gradient(${ang}deg, ${escapeHtml(data.customBgColor)} 0%, ${escapeHtml(data.customBgColor2)} 100%)`);
    } else if (data.customBgColor) {
      customVars.push(`--t-page-bg:${escapeHtml(data.customBgColor)}`);
    }
    if (data.customAccentColor) {
      customVars.push(`--t-accent:${escapeHtml(data.customAccentColor)}`);
      customVars.push(`--t-border:${escapeHtml(data.customAccentColor)}88`);
    }
    const inlineStyleAttr = customVars.length ? `style="${customVars.join(';')}"` : '';

    // Particle character based on user selection
    const particleMap = { gold: '✦', sakura: '🌸', hearts: '♥', lantern: '✿' };
    const petalSymbol =
      data.particleType && data.particleType !== 'auto'
        ? particleMap[data.particleType] || tpl.petalChar
        : tpl.petalChar;

    // Dress Code Palette HTML
    const dressColors = data.dressCodeColors || ['#d4a64a', '#f3ccd5', '#f7f2e7', '#154d3c'];
    const dressCodeHtml = data.dressCodeEnabled
      ? `
      <div class="inv-divider">✦</div>
      <section class="inv-section inv-reveal">
        <h3 class="inv-section-heading">ពណ៌សម្លៀកបំពាក់ភ្ញៀវ</h3>
        <p class="inv-section-sub">Wedding Dress Code</p>
        <div class="inv-dress-card">
          <div class="inv-dress-swatches">
            ${dressColors
              .map((c) => `<span class="inv-dress-dot" style="background:${escapeHtml(c)};" title="${escapeHtml(c)}"></span>`)
              .join('')}
          </div>
          <p class="inv-dress-note">${escapeHtml(data.dressCodeNote || '')}</p>
        </div>
      </section>`
      : '';

    // Love Story HTML (only for Wedding / Engagement, not Housewarming)
    const storyItems = data.loveStory || [];
    const loveStoryHtml =
      !isHousewarming && data.loveStoryEnabled && storyItems.length > 0
        ? `
        <div class="inv-divider">✦</div>
        <section class="inv-section inv-reveal">
          <h3 class="inv-section-heading">រឿងរ៉ាវស្នេហារបស់យើង</h3>
          <p class="inv-section-sub">Our Love Story</p>
          <div class="inv-story-list">
            ${storyItems
              .map(
                (st) => `
              <div class="inv-story-card">
                <span class="inv-story-year">${escapeHtml(st.year)}</span>
                <div>
                  <div class="inv-story-title">${escapeHtml(st.title)}</div>
                  <p class="inv-story-text">${escapeHtml(st.text)}</p>
                </div>
              </div>`
              )
              .join('')}
          </div>
        </section>`
        : '';

    // Pre-Wedding Video HTML
    const videoInfo = parseVideoEmbed(data.videoUrl);
    const videoHtml = videoInfo
      ? `
      <div class="inv-divider">✦</div>
      <section class="inv-section inv-reveal">
        <h3 class="inv-section-heading">វីដេអូ Pre-Wedding</h3>
        <p class="inv-section-sub">Our Wedding Film</p>
        <div class="inv-video-wrap">
          ${
            videoInfo.type === 'youtube'
              ? `<iframe src="${escapeHtml(videoInfo.src)}" allowfullscreen loading="lazy"></iframe>`
              : `<video src="${escapeHtml(videoInfo.src)}" controls playsinline></video>`
          }
        </div>
      </section>`
      : '';

    const patternClass =
      data.bgPattern && data.bgPattern !== 'none' ? `pat-${escapeHtml(data.bgPattern)}` : '';

    // Build selected Envelope Cover HTML (Horizontal, Vertical, Gate Curtain, or Cinema Poster)
    const envStyle = data.envelopeStyle || tpl.defaultEnvelope || 'envelope-vertical';
    let coverInnerHtml = '';
    if (envStyle === 'envelope-horizontal') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="env-stage">
          <div class="inv-cover-top-badge" style="color:var(--t-cover-text);">✦ ${escapeHtml(data.titleEn)} ✦</div>
          <div class="env-horizontal-wrap js-open-invite">
            <div class="env-h-back"></div>
            <div class="env-h-card">
              <div style="font-family:var(--t-font-display);font-size:13.5px;margin-bottom:4px;">${escapeHtml(data.titleKm)}</div>
              <div style="font-family:var(--t-font-en);font-style:italic;font-size:15px;">${escapeHtml(data.groomEn)} &amp; ${escapeHtml(data.brideEn)}</div>
            </div>
            <div class="env-h-pocket">
              <div style="font-size:10px;opacity:0.82;">${t.inviteTo}</div>
              <div style="font-size:14px;font-weight:700;">${escapeHtml(guestLabel)}</div>
              ${seatsBadgeHtml}
            </div>
            <div class="env-h-flap"></div>
            <div class="env-h-seal-pos">
              <button type="button" class="env-wax-seal" aria-label="Open">${escapeHtml(monogram)}</button>
            </div>
          </div>
          <div class="env-hint-caption">✨ ចុចលើត្រាមាស ឬស្រោមសំបុត្រដើម្បីបើកធៀបការ</div>
        </div>`;
    } else if (envStyle === 'envelope-vertical') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="env-stage">
          <div class="env-vertical-wrap js-open-invite">
            <div class="env-v-body"></div>
            <div class="env-v-card">
              <div style="font-family:var(--t-font-display);font-size:14px;margin-bottom:6px;">${escapeHtml(data.titleKm)}</div>
              <div style="font-family:var(--t-font-display);font-size:15px;line-height:1.7;">${escapeHtml(data.groomKm)}<br/>&amp; ${escapeHtml(data.brideKm)}</div>
            </div>
            <div class="env-v-pocket">
              <div style="font-family:var(--t-font-display);font-size:14.5px;line-height:1.65;margin-bottom:8px;">${escapeHtml(data.groomKm)} &amp; ${escapeHtml(data.brideKm)}</div>
              <div style="font-size:10.5px;opacity:0.82;">${t.inviteTo}</div>
              <div style="font-size:14.5px;font-weight:700;">${escapeHtml(guestLabel)}</div>
              ${seatsBadgeHtml}
            </div>
            <div class="env-v-ribbon"></div>
            <div class="env-v-flap"></div>
            <div class="env-v-seal-pos">
              <button type="button" class="env-wax-seal" aria-label="Open">${escapeHtml(monogram)}</button>
            </div>
          </div>
          <div class="env-hint-caption">✨ ចុចលើត្រាមាស ឬស្រោមសំបុត្របញ្ឈរដើម្បីបើកធៀបការ</div>
        </div>`;
    } else if (envStyle === 'gate-curtain') {
      coverInnerHtml = `
        <div class="inv-gate-panel left"></div>
        <div class="inv-gate-panel right"></div>
        <div class="inv-gate-center-card">
          <div style="width:62px;height:62px;margin:0 auto 10px;color:var(--t-accent);">${window.INV_SVGS.emblem}</div>
          <div class="inv-cover-top-badge">✦ ${escapeHtml(data.titleEn)} ✦</div>
          <h2 class="inv-cover-couple">
            ${escapeHtml(data.groomKm)}
            <span class="inv-cover-amp">&amp;</span>
            ${escapeHtml(data.brideKm)}
          </h2>
          <p class="inv-cover-couple-en">${escapeHtml(data.groomEn)} &amp; ${escapeHtml(data.brideEn)}</p>
          <div class="inv-guest-box">
            <div class="inv-guest-label">${t.inviteTo}</div>
            <div class="inv-guest-name">${escapeHtml(guestLabel)}</div>
            ${seatsBadgeHtml}
          </div>
          <button type="button" class="inv-open-btn js-open-invite">${t.openGateBtn}</button>
        </div>`;
    } else if (envStyle === 'envelope-ribbon-cross') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="env-stage">
          <div class="env-cross-wrap js-open-invite">
            <div class="env-cross-ribbon-v"></div>
            <div class="env-cross-ribbon-h"></div>
            <div class="env-cross-meta">
              <div style="font-family:var(--t-font-display);font-size:14px;">${escapeHtml(lang === 'en' ? data.titleEn : data.titleKm)}</div>
              <div style="font-family:var(--t-font-en);font-style:italic;font-size:14px;opacity:0.9;">${escapeHtml(data.groomEn)} &amp; ${escapeHtml(data.brideEn)}</div>
            </div>
            <div class="env-cross-center">
              <button type="button" class="env-wax-seal" aria-label="Open">${escapeHtml(monogram)}</button>
            </div>
            <div class="env-cross-meta">
              <div style="font-size:10.5px;opacity:0.85;">${t.inviteTo}</div>
              <div style="font-size:14.5px;font-weight:700;">${escapeHtml(guestLabel)}</div>
              ${seatsBadgeHtml}
            </div>
          </div>
          <div class="env-hint-caption">🎀 ចុចលើប៊ូមាសដើម្បីស្រាយខ្សែបូបើកធៀបការ</div>
        </div>`;
    } else if (envStyle === 'envelope-pocket-sleeve') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="env-stage">
          <div class="env-pocket-wrap js-open-invite">
            <div class="env-pocket-card">
              <div style="font-family:var(--t-font-display);font-size:14px;margin-bottom:4px;">${escapeHtml(lang === 'en' ? data.titleEn : data.titleKm)}</div>
              <div style="font-family:var(--t-font-display);font-size:15px;line-height:1.65;">${escapeHtml(data.groomKm)} &amp; ${escapeHtml(data.brideKm)}</div>
              <div style="font-size:11px;opacity:0.75;margin-top:4px;">${escapeHtml(data.dateDisplayKm)}</div>
            </div>
            <div class="env-pocket-sleeve">
              <div class="env-pocket-notch"></div>
              <div style="width:52px;height:52px;color:var(--t-accent);margin-bottom:10px;">${eventEmblemSvg}</div>
              <div style="font-size:10.5px;opacity:0.84;">${t.inviteTo}</div>
              <div style="font-size:15px;font-weight:700;margin-bottom:12px;">${escapeHtml(guestLabel)}${seatsBadgeHtml}</div>
              <span class="inv-open-btn" style="padding:8px 20px;font-size:12.5px;">🃏 ដកធៀបការឡើង</span>
            </div>
          </div>
        </div>`;
    } else if (envStyle === 'envelope-booklet-fold') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="env-stage">
          <div class="env-book-wrap js-open-invite">
            <div class="env-book-inside">
              <div style="font-family:var(--t-font-display);font-size:15px;margin-bottom:6px;">${escapeHtml(data.titleKm)}</div>
              <div style="font-size:12.5px;opacity:0.85;">${escapeHtml(guestLabel)}</div>
            </div>
            <div class="env-book-cover">
              <div style="width:66px;height:66px;color:var(--t-accent);margin-bottom:12px;">${eventEmblemSvg}</div>
              <div style="font-size:10.5px;letter-spacing:2px;text-transform:uppercase;opacity:0.85;margin-bottom:6px;">${escapeHtml(data.titleEn)}</div>
              <div style="font-family:var(--t-font-display);font-size:16px;line-height:1.75;margin-bottom:14px;">${escapeHtml(data.groomKm)}<br/>&amp; ${escapeHtml(data.brideKm)}</div>
              <div class="inv-guest-box" style="width:100%;margin-bottom:14px;">
                <div class="inv-guest-label">${t.inviteTo}</div>
                <div class="inv-guest-name">${escapeHtml(guestLabel)}</div>
                ${seatsBadgeHtml}
              </div>
              <span class="inv-open-btn" style="padding:9px 22px;font-size:12.5px;">📖 បើកសៀវភៅធៀបការ</span>
            </div>
          </div>
        </div>`;
    } else if (envStyle === 'envelope-arch-window') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="env-stage">
          <div class="env-window-wrap js-open-invite">
            <div style="font-family:var(--t-font-display);font-size:14.5px;margin-bottom:12px;">${escapeHtml(lang === 'en' ? data.titleEn : data.titleKm)}</div>
            <div class="env-window-cutout">
              ${
                preWeddingHeroImg
                  ? `<img src="${escapeHtml(preWeddingHeroImg)}" alt="Couple Window" />`
                  : `<div style="width:100%;height:100%;display:grid;place-items:center;padding:24px;color:var(--t-accent);">${eventEmblemSvg}</div>`
              }
            </div>
            <div style="font-family:var(--t-font-display);font-size:15px;margin-bottom:8px;">${escapeHtml(data.groomKm)} &amp; ${escapeHtml(data.brideKm)}</div>
            <div style="font-size:10.5px;opacity:0.84;">${t.inviteTo}</div>
            <div style="font-size:14.5px;font-weight:700;margin-bottom:14px;">${escapeHtml(guestLabel)}${seatsBadgeHtml}</div>
            <button type="button" class="inv-open-btn" style="padding:10px 24px;font-size:13px;">${t.openBtn}</button>
          </div>
        </div>`;
    } else if (envStyle === 'envelope-tri-fold') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="env-stage">
          <div class="env-trifold-wrap js-open-invite">
            <div class="env-tf-inside">
              <div style="font-family:var(--t-font-display);font-size:15px;margin-bottom:6px;">${escapeHtml(data.titleKm)}</div>
              <div style="font-family:var(--t-font-display);font-size:16px;">${escapeHtml(data.groomKm)} &amp; ${escapeHtml(data.brideKm)}</div>
            </div>
            <div class="env-tf-door left"></div>
            <div class="env-tf-door right"></div>
            <div class="env-tf-seal">
              <button type="button" class="env-wax-seal" aria-label="Open">${escapeHtml(monogram)}</button>
            </div>
            <div class="env-tf-band">
              <div style="font-size:10px;opacity:0.85;">${t.inviteTo}</div>
              <div style="font-size:14.5px;font-weight:700;">${escapeHtml(guestLabel)}</div>
            </div>
          </div>
          <div class="env-hint-caption">🪅 ចុចលើត្រាមាស ដើម្បីបើកស្រោមបត់ ៣ ផ្នែក 3D</div>
        </div>`;
    } else if (envStyle === 'envelope-khmer-kbach') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="env-stage">
          <div class="env-kbach-wrap js-open-invite">
            <div class="inv-corner tl">${window.INV_SVGS.corner}</div>
            <div class="inv-corner tr">${window.INV_SVGS.corner}</div>
            <div class="inv-corner bl">${window.INV_SVGS.corner}</div>
            <div class="inv-corner br">${window.INV_SVGS.corner}</div>
            <div class="env-kbach-crown">${window.INV_SVGS.topFlourish}</div>
            <div style="font-family:var(--t-font-display);font-size:17px;color:var(--t-accent);margin-bottom:4px;">${escapeHtml(lang === 'en' ? data.titleEn : data.titleKm)}</div>
            <div style="font-family:var(--t-font-display);font-size:16px;line-height:1.75;margin-bottom:14px;">${escapeHtml(data.groomKm)} &amp; ${escapeHtml(data.brideKm)}</div>
            <div class="inv-guest-box" style="margin-bottom:16px;">
              <div class="inv-guest-label">${t.inviteTo}</div>
              <div class="inv-guest-name">${escapeHtml(guestLabel)}</div>
              ${seatsBadgeHtml}
            </div>
            <button type="button" class="env-wax-seal" style="margin:0 auto;">${escapeHtml(monogram)}</button>
          </div>
          <div class="env-hint-caption">🪷 ចុចលើត្រាមាសក្បាច់ខ្មែរ ដើម្បីបើកធៀប</div>
        </div>`;
    } else if (envStyle === 'envelope-botanical-wax') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="env-stage">
          <div class="env-botanical-wrap js-open-invite">
            <div class="inv-corner tl" style="color:#b88a44;">${window.INV_SVGS.corner}</div>
            <div class="inv-corner tr" style="color:#b88a44;">${window.INV_SVGS.corner}</div>
            <div style="font-family:var(--t-font-en);font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#8c6a43;margin-bottom:6px;">${escapeHtml(data.titleEn)}</div>
            <div style="font-family:var(--t-font-display);font-size:17px;color:#5a2e22;line-height:1.75;">${escapeHtml(data.groomKm)}<br/>&amp; ${escapeHtml(data.brideKm)}</div>
            <div class="env-botanical-band">
              <div style="font-size:10.5px;color:#7a5b3e;">${t.inviteTo}</div>
              <div style="font-size:15.5px;font-weight:700;color:#2e1a12;">${escapeHtml(guestLabel)}</div>
              ${seatsBadgeHtml}
            </div>
            <button type="button" class="env-wax-seal" style="margin:10px auto 0;">${escapeHtml(monogram)}</button>
          </div>
          <div class="env-hint-caption">🌿 ចុចលើត្រាមាស ដើម្បីបើកស្រោមក្រដាសកប្បាស</div>
        </div>`;
    } else if (envStyle === 'envelope-glass-luxury') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette" style="background:rgba(10,12,20,0.32);"></div>
        <div class="env-stage">
          <div class="env-vellum-wrap js-open-invite">
            <div class="env-vellum-thread"></div>
            <div style="font-family:var(--t-font-en);font-size:11px;letter-spacing:3px;text-transform:uppercase;opacity:0.9;margin-bottom:8px;">✦ ${escapeHtml(data.titleEn)} ✦</div>
            <div style="font-family:var(--t-font-display);font-size:18px;line-height:1.78;margin-bottom:14px;text-shadow:0 2px 10px rgba(0,0,0,0.45);">${escapeHtml(data.groomKm)}<br/>&amp; ${escapeHtml(data.brideKm)}</div>
            <button type="button" class="env-wax-seal" style="margin:0 auto 14px;">${escapeHtml(monogram)}</button>
            <div style="font-size:11px;opacity:0.9;">${t.inviteTo}</div>
            <div style="font-size:16px;font-weight:700;text-shadow:0 2px 8px rgba(0,0,0,0.4);">${escapeHtml(guestLabel)}</div>
            ${seatsBadgeHtml}
          </div>
          <div class="env-hint-caption">🧊 ចុចលើស្រោមកញ្ចក់ Vellum ដើម្បីបើកធៀប</div>
        </div>`;
    } else if (envStyle === 'envelope-custom-image') {
      const customEnvSrc = data.customEnvelopeImage || '/images/logo-theap-meas.jpg';
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="env-stage">
          <div class="env-custom-img-wrap js-open-invite">
            <div class="env-custom-img-card">
              <img src="${escapeHtml(customEnvSrc)}" alt="Custom Wedding Envelope" />
            </div>
            <div class="inv-guest-box" style="width:100%;margin-bottom:16px;color:var(--t-cover-text);">
              <div class="inv-guest-label">${t.inviteTo}</div>
              <div class="inv-guest-name">${escapeHtml(guestLabel)}</div>
              ${seatsBadgeHtml}
            </div>
            <button type="button" class="inv-open-btn">${t.openBtn}</button>
          </div>
        </div>`;
    } else if (envStyle === 'khmer-ribbon-scroll') {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette" style="background:linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.08) 38%, rgba(0,0,0,0.22) 66%, rgba(0,0,0,0.68) 100%);"></div>
        <div class="khmer-plaque-cover">
          <div class="khmer-plaque-top">
            <h1 class="khmer-plaque-title">${escapeHtml(lang === 'en' ? data.titleEn : data.titleKm)}</h1>
            <p class="khmer-plaque-couple">${escapeHtml(data.groomKm)} និង ${escapeHtml(data.brideKm)}</p>
          </div>
          <div class="khmer-plaque-bottom">
            <div class="khmer-plaque-label">${t.inviteTo}</div>
            <div class="khmer-golden-plaque">
              ${escapeHtml(guestLabel)}
              ${
                invitedSeats > 0
                  ? `<span class="khmer-plaque-seats">👥 ${lang === 'en' ? `Reserved for ${invitedSeats} Guests` : `អញ្ជើញចំនួន ${invitedSeats} នាក់`}</span>`
                  : ''
              }
            </div>
            <button type="button" class="khmer-scroll-pill-btn js-open-invite">
              <span style="font-size:20px;">👆</span>
              <div style="text-align:left;">
                <strong>${lang === 'en' ? 'Tap to Open' : 'សូមចុច ឬអូសចុះក្រោម'}</strong>
                <span>Scroll down</span>
              </div>
            </button>
          </div>
        </div>`;
    } else {
      coverInnerHtml = `
        <div class="inv-cover-photo-bg" style="background-image:url('${escapeHtml(coverBgImgUrl)}');"></div>
        <div class="inv-cover-vignette"></div>
        <div class="inv-cover-border-frame"></div>
        <div class="inv-cover-content">
          <div class="inv-cover-top-badge">✦ ${escapeHtml(data.titleEn)} ✦</div>
          <h2 class="inv-cover-couple">
            ${escapeHtml(data.groomKm)}
            <span class="inv-cover-amp">&amp;</span>
            ${escapeHtml(data.brideKm)}
          </h2>
          <p class="inv-cover-couple-en">${escapeHtml(data.groomEn)} &amp; ${escapeHtml(data.brideEn)}</p>
          <div class="inv-guest-box">
            <div class="inv-guest-label">${t.inviteTo}</div>
            <div class="inv-guest-name">${escapeHtml(guestLabel)}</div>
            ${seatsBadgeHtml}
          </div>
          <button type="button" class="inv-open-btn js-open-invite">${t.openBtn}</button>
        </div>`;
    }

    container.innerHTML = `
      <div class="inv-root ${tpl.className} ${showCover ? 'cover-locked' : ''}" ${inlineStyleAttr}>
        <div class="inv-lang-pill" role="group" aria-label="Language">
          <button type="button" class="inv-lang-btn js-lang-switch ${lang === 'km' ? 'active' : ''}" data-lang="km">ខ្មែរ</button>
          <button type="button" class="inv-lang-btn js-lang-switch ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
        </div>
        <div class="inv-bg-layer ${data.bgMotionEnabled !== false ? 'animated' : ''}" style="background-image:url('${bgUrl}');"></div>
        ${patternClass ? `<div class="inv-pattern-layer ${patternClass}"></div>` : ''}
        ${data.petalsEnabled ? buildPetalsHtml(petalSymbol) : ''}
        ${data.butterflyEnabled !== false ? buildButterfliesHtml() : ''}
        ${data.snowEnabled !== false ? buildSnowHtml() : ''}

        ${showCover ? `<div class="inv-cover-screen js-cover-screen">${coverInnerHtml}</div>` : ''}

        <div class="inv-body">
          <!-- STEP 1: OPENING POSTER (PHOTO FOR WEDDING, BESPOKE HOUSE/RINGS ICON FOR HOUSEWARMING & ENGAGEMENT) -->
          <section class="inv-poster-section ${useIconHero ? 'icon-hero-mode' : ''}">
            ${
              preWeddingHeroImg
                ? `<div class="inv-poster-bg-img" style="background-image:url('${escapeHtml(preWeddingHeroImg)}');"></div>
                   <div class="inv-poster-bg-fade"></div>`
                : ''
            }
            <div class="inv-corner tl">${window.INV_SVGS.corner}</div>
            <div class="inv-corner tr">${window.INV_SVGS.corner}</div>

            <div class="inv-poster-inner">
              <div class="inv-poster-subtitle">✦ ${escapeHtml(data.titleEn)} ✦</div>
              ${useIconHero ? `<div class="inv-event-emblem">${eventEmblemSvg}</div>` : ''}
              <h2 class="inv-poster-names-km">
                ${escapeHtml(data.groomKm)}
                <span class="inv-poster-amp">&amp;</span>
                ${escapeHtml(data.brideKm)}
              </h2>
              <p class="inv-poster-names-en">${escapeHtml(data.groomEn)} &amp; ${escapeHtml(data.brideEn)}</p>
              <div class="inv-date-pill">📅 ${escapeHtml(data.dateDisplayKm)}</div>
              <div class="inv-scroll-hint">${t.scrollHint}</div>
            </div>
          </section>

          <!-- STEP 2: FORMAL 4-PART KHMER WEDDING INVITATION CARD -->
          <section class="inv-formal-section inv-reveal visible">
            <div class="inv-corner tl">${window.INV_SVGS.corner}</div>
            <div class="inv-corner tr">${window.INV_SVGS.corner}</div>
            <div class="inv-corner bl">${window.INV_SVGS.corner}</div>
            <div class="inv-corner br">${window.INV_SVGS.corner}</div>

            <!-- 1. សិរីសួស្ដីអាពាហ៍ពិពាហ៍ -->
            <div class="inv-top-ornament">${window.INV_SVGS.topFlourish}</div>
            <h1 class="inv-title-km">${escapeHtml(lang === 'en' ? data.titleEn : data.titleKm)}</h1>
            <p class="inv-title-en">${escapeHtml(lang === 'en' ? data.titleKm : data.titleEn)}</p>

            <!-- 2. សេចក្ដីអញ្ជើញ & ឈ្មោះឪពុកម្ដាយ ខាងប្រុស / ខាងស្រី -->
            <div class="inv-formal-sub">${t.formalSub}</div>
            ${
              showParentsRow
                ? `
            <div class="inv-hero-parents-grid">
              <div class="inv-hero-parent-col">
                <div class="inv-hero-parent-role">${t.groomParents}</div>
                <div class="inv-hero-parent-name">${escapeHtml(data.groomParents)}</div>
              </div>
              <div class="inv-hero-parent-col">
                <div class="inv-hero-parent-role">${t.brideParents}</div>
                <div class="inv-hero-parent-name">${escapeHtml(data.brideParents)}</div>
              </div>
            </div>`
                : ''
            }

            <div class="inv-hero-divider"><span>✦</span></div>

            <!-- 3. លិខិតអញ្ជើញ -->
            <div class="inv-hero-letter-box">
              <div class="inv-hero-guest-line">${t.dear} <strong>${escapeHtml(guestLabel)}</strong>${
                invitedSeats > 0
                  ? ` <span style="opacity:0.88;">(${lang === 'en' ? `${invitedSeats} seats` : `ចំនួន ${invitedSeats} នាក់`})</span>`
                  : ''
              }</div>
              <p class="inv-hero-letter-text">${escapeHtml(data.invitationText)}</p>
            </div>

            <!-- 4. ឈ្មោះគូស្វាមីភរិយា / គូដណ្ដឹង / ម្ចាស់គេហដ្ឋាន -->
            <div class="inv-hero-couple-grid">
              <div class="inv-hero-person">
                <span class="inv-person-label">${person1Label}</span>
                <span class="inv-person-name-km">${escapeHtml(lang === 'en' ? data.groomEn : data.groomKm)}</span>
                <span class="inv-person-name-en">${escapeHtml(lang === 'en' ? data.groomKm : data.groomEn)}</span>
              </div>
              <div class="inv-hero-couple-amp">&amp;</div>
              <div class="inv-hero-person">
                <span class="inv-person-label">${person2Label}</span>
                <span class="inv-person-name-km">${escapeHtml(lang === 'en' ? data.brideEn : data.brideKm)}</span>
                <span class="inv-person-name-en">${escapeHtml(lang === 'en' ? data.brideKm : data.brideEn)}</span>
              </div>
            </div>
          </section>

          <div class="inv-sections-wrap">
            <!-- COUNTDOWN & VENUE -->
            <section class="inv-section inv-reveal visible">
              <h3 class="inv-section-heading">${t.dateVenue}</h3>
              <p class="inv-section-sub">${t.countdownSub}</p>
              <div class="inv-countdown-grid">
                <div class="inv-cd-box"><span class="inv-cd-num js-cd-days">00</span><span class="inv-cd-label">${t.days}</span></div>
                <div class="inv-cd-box"><span class="inv-cd-num js-cd-hours">00</span><span class="inv-cd-label">${t.hours}</span></div>
                <div class="inv-cd-box"><span class="inv-cd-num js-cd-mins">00</span><span class="inv-cd-label">${t.mins}</span></div>
                <div class="inv-cd-box"><span class="inv-cd-num js-cd-secs">00</span><span class="inv-cd-label">${t.secs}</span></div>
              </div>

              <div class="inv-venue-card">
                <div class="inv-venue-name">📍 ${escapeHtml(data.venueName)}</div>
                <p class="inv-venue-addr">${escapeHtml(data.venueAddress)}</p>
                ${
                  data.mapQrEnabled !== false && data.mapUrl && data.mapUrl.trim()
                    ? `
                  <div class="inv-map-qr-wrap">
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(data.mapUrl.trim())}" alt="Google Maps Location QR Code" loading="lazy" />
                    <span class="inv-map-qr-caption">${t.scanMapQr}</span>
                  </div>`
                    : ''
                }
                <div class="inv-btn-row">
                  <a class="inv-action-btn" href="${escapeHtml(data.mapUrl || '#')}" target="_blank" rel="noopener noreferrer">${t.openMap}</a>
                  <button type="button" class="inv-action-btn secondary js-save-ics">${t.saveCal}</button>
                </div>
              </div>
            </section>

            <div class="inv-divider">✦</div>

            <!-- 2-DAY CEREMONY SCHEDULE WITH ICONS -->
            <section class="inv-section inv-reveal">
              <h3 class="inv-section-heading">${t.scheduleTitle}</h3>
              <p class="inv-section-sub">${t.scheduleSub}</p>
              ${day1Html}
              ${day2Html}
            </section>

            ${loveStoryHtml}
            ${videoHtml}
            ${gallerySectionHtml}
            ${dressCodeHtml}
            ${giftHtml}

            <div class="inv-divider">✦</div>

            <!-- RSVP & GUESTBOOK -->
            <section class="inv-section inv-reveal">
              <h3 class="inv-section-heading">បញ្ជាក់ការចូលរួម &amp; ជូនពរ</h3>
              <p class="inv-section-sub">RSVP &amp; Wedding Wishes</p>
              <form class="inv-rsvp-form js-rsvp-form">
                <input type="text" name="guestName" placeholder="ឈ្មោះរបស់អ្នក..." value="${escapeHtml(data.guestName || '')}" required />
                <select name="status">
                  <option value="ចូលរួម">✓ ខ្ញុំនឹងចូលរួម</option>
                  <option value="មិនអាចចូលរួម">✕ សុំទោស មិនអាចចូលរួមបានទេ</option>
                </select>
                <select name="guests">
                  ${rsvpGuestOptionsHtml}
                </select>
                <textarea name="message" rows="2" placeholder="សរសេរពាក្យជូនពរគូស្វាមីភរិយាថ្មី..." required></textarea>
                <button type="submit" class="inv-action-btn" style="width:100%;">💌 ផ្ញើការបញ្ជាក់ និងពាក្យជូនពរ</button>
              </form>

              <div class="inv-wishes-list js-wishes-list">${wishesHtml}</div>
            </section>

            <footer class="inv-footer">
              <div>ទំនាក់ទំនងព័ត៌មានបន្ថែម៖ <strong>${escapeHtml(data.contactPhone)}</strong></div>
              <div style="margin-top:6px;opacity:0.82;">សូមអរគុណដ៏ជ្រាលជ្រៅចំពោះវត្តមានដ៏ឧត្តុង្គឧត្តមរបស់លោកអ្នក!</div>
            </footer>
          </div>
        </div>

        ${
          data.musicEnabled
            ? `<button type="button" class="inv-music-btn js-music-toggle ${isMusicPlaying ? 'playing' : ''}" title="បើក/បិទភ្លេងកំដរ">♫</button>`
            : ''
        }

        <nav class="inv-quick-dock" aria-label="Quick navigation">
          <button type="button" class="inv-dock-btn js-dock-jump" data-target=".inv-formal-section">${t.dockCard}</button>
          <button type="button" class="inv-dock-btn js-dock-jump" data-target=".inv-day-card">${t.dockSch}</button>
          <button type="button" class="inv-dock-btn js-dock-jump" data-target=".inv-khqr-card">${t.dockQr}</button>
          <button type="button" class="inv-dock-btn js-dock-jump" data-target=".inv-rsvp-form">${t.dockRsvp}</button>
        </nav>
      </div>
    `;

    // Wire KH | EN Bilingual Switcher
    container.querySelectorAll('.js-lang-switch').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.lang;
        if (nextLang === lang) return;
        const wasOpened = !showCover || (container.querySelector('.js-cover-screen')?.classList.contains('opened'));
        window.renderInvitation(container, data, Object.assign({}, options, { lang: nextLang, skipCover: wasOpened }));
      });
    });

    // Envelope Cover Open (3D flap/gate animation -> unlock scroll!)
    const rootEl = container.querySelector('.inv-root');
    const coverEl = container.querySelector('.js-cover-screen');
    const openBtn = container.querySelector('.js-open-invite');
    if (coverEl && openBtn) {
      const triggerOpen = () => {
        if (coverEl.classList.contains('opening')) return;
        coverEl.classList.add('opening');
        const delayMs = envStyle === 'cinema-poster' || envStyle === 'khmer-ribbon-scroll' ? 80 : 750;
        setTimeout(() => {
          coverEl.classList.add('opened');
          if (rootEl) rootEl.classList.remove('cover-locked');
          const overlay = container.closest('.guest-overlay');
          if (overlay && overlay.classList.contains('native-scroll')) {
            document.documentElement.style.overflow = '';
            document.body.style.overflow = '';
            window.scrollTo(0, 0);
          } else {
            container.scrollTop = 0;
            if (overlay) overlay.scrollTop = 0;
          }
          setTimeout(() => {
            coverEl.style.display = 'none';
          }, 700);
        }, delayMs);
        if (data.musicEnabled && !isMusicPlaying) {
          startGentleMusic(data.customMusicUrl);
          const mBtn = container.querySelector('.js-music-toggle');
          if (mBtn) mBtn.classList.add('playing');
        }
      };

      openBtn.addEventListener('click', triggerOpen);
      if (envStyle === 'khmer-ribbon-scroll') {
        coverEl.addEventListener('wheel', (e) => { if (e.deltaY > 15) triggerOpen(); }, { passive: true });
        let touchStartY = 0;
        coverEl.addEventListener('touchstart', (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
        coverEl.addEventListener('touchmove', (e) => {
          if (touchStartY - e.touches[0].clientY > 35) triggerOpen();
        }, { passive: true });
      }
    }

    // Wire Quick-Jump Bottom Dock
    container.querySelectorAll('.js-dock-jump').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetEl = container.querySelector(btn.dataset.target);
        if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Music Toggle
    const musicBtn = container.querySelector('.js-music-toggle');
    if (musicBtn) {
      musicBtn.addEventListener('click', () => {
        if (isMusicPlaying) {
          stopGentleMusic();
          musicBtn.classList.remove('playing');
        } else {
          startGentleMusic(data.customMusicUrl);
          musicBtn.classList.add('playing');
        }
      });
    }

    // ICS Download
    const icsBtn = container.querySelector('.js-save-ics');
    if (icsBtn) {
      icsBtn.addEventListener('click', () => {
        downloadICS(data);
        if (window.showToast) window.showToast('បានទាញយកឯកសារប្រតិទិន (.ics) រួចរាល់!');
      });
    }

    // Copy Bank Account
    const copyAccBtn = container.querySelector('.js-copy-account');
    if (copyAccBtn) {
      copyAccBtn.addEventListener('click', () => {
        if (navigator.clipboard) navigator.clipboard.writeText(data.accountNumber || '');
        if (window.showToast) window.showToast('បានចម្លងលេខគណនី៖ ' + (data.accountNumber || ''));
      });
    }

    // Pre-Wedding Slideshow & Lightbox
    if (photos.length > 0) {
      const slideBox = container.querySelector('.js-slideshow-box');
      const slideImg = container.querySelector('.js-slideshow-img');
      const slideBadge = container.querySelector('.js-slideshow-badge');
      let currentSlide = 0;

      if (slideBox && slideImg && photos.length > 1) {
        container._slideshowTimer = setInterval(() => {
          currentSlide = (currentSlide + 1) % photos.length;
          slideImg.src = photos[currentSlide];
          slideBox.dataset.idx = String(currentSlide);
          if (slideBadge) slideBadge.textContent = `${currentSlide + 1} / ${photos.length}`;
        }, 3800);
      }

      if (slideBox) {
        slideBox.addEventListener('click', () => {
          if (window.openPhotoLightbox) {
            window.openPhotoLightbox(photos, Number(slideBox.dataset.idx || 0));
          }
        });
      }

      container.querySelectorAll('.js-gallery-open').forEach((item) => {
        item.addEventListener('click', () => {
          if (window.openPhotoLightbox) {
            window.openPhotoLightbox(photos, Number(item.dataset.idx || 0));
          }
        });
      });
    }

    // RSVP Form (with Node.js backend persistence when available)
    const rsvpForm = container.querySelector('.js-rsvp-form');
    if (rsvpForm) {
      rsvpForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(rsvpForm);
        const newWish = {
          name: String(fd.get('guestName') || '').trim(),
          status: String(fd.get('status') || 'ចូលរួម'),
          guests: Number(fd.get('guests') || 1),
          message: String(fd.get('message') || '').trim()
        };
        if (!newWish.name || !newWish.message) return;

        if (data.id) {
          try {
            await fetch(`/api/invitations/${encodeURIComponent(data.id)}/rsvp`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newWish)
            });
          } catch (err) {}
        }

        data.wishes = [newWish, ...(data.wishes || [])];
        if (options.onWishesUpdated) options.onWishesUpdated(data.wishes);

        const listEl = container.querySelector('.js-wishes-list');
        if (listEl) {
          const item = document.createElement('div');
          item.className = 'inv-wish-item';
          item.innerHTML = `
            <div class="inv-wish-head">
              <strong>${escapeHtml(newWish.name)}</strong>
              <span class="inv-wish-badge">${escapeHtml(newWish.status)} (${newWish.guests} នាក់)</span>
            </div>
            <p class="inv-wish-msg">${escapeHtml(newWish.message)}</p>
          `;
          listEl.prepend(item);
        }
        rsvpForm.reset();
        if (window.showToast) window.showToast('សូមអរគុណ! ការបញ្ជាក់ និងពាក្យជូនពរត្រូវបានរក្សាទុក។');
      });
    }

    // Live Countdown
    const daysEl = container.querySelector('.js-cd-days');
    const hoursEl = container.querySelector('.js-cd-hours');
    const minsEl = container.querySelector('.js-cd-mins');
    const secsEl = container.querySelector('.js-cd-secs');

    function updateCountdown() {
      const targetStr = `${data.weddingDate || '2026-12-20'}T${data.weddingTime || '17:00'}:00`;
      const target = new Date(targetStr).getTime();
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);

      if (daysEl) daysEl.textContent = String(d).padStart(2, '0');
      if (hoursEl) hoursEl.textContent = String(h).padStart(2, '0');
      if (minsEl) minsEl.textContent = String(m).padStart(2, '0');
      if (secsEl) secsEl.textContent = String(s).padStart(2, '0');
    }

    updateCountdown();
    container._countdownTimer = setInterval(updateCountdown, 1000);

    // Smooth Scroll-Reveal Animations
    const revealEls = container.querySelectorAll('.inv-reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('visible'));
    }
    // Safety reveal for tall nested scroll containers
    setTimeout(() => revealEls.forEach((el) => el.classList.add('visible')), 900);
  };
})();
