/**
 * Brian Lang - Technical Software Architect Portfolio
 * Apple iOS 18 SpringBoard, Navigation Sheets, & Dynamic Island Controller
 */

(function () {
  'use strict';

  // --- 1. MODAL APP SHEETS CONTROLLER ---
  const sheets = Array.from(document.querySelectorAll('.ios-sheet'));
  const homeIndicator = document.getElementById('home-indicator');

  // Deep-linkable routes: #terminal, #resume, #skills, #experience, #contact, #settings
  const SHEET_ROUTES = {
    'app-terminal': 'terminal',
    'app-resume': 'resume',
    'app-skills': 'skills',
    'app-experience': 'experience',
    'app-contact': 'contact',
    'app-settings': 'settings'
  };
  const SHEET_BY_SLUG = Object.fromEntries(
    Object.entries(SHEET_ROUTES).map(([id, slug]) => [slug, id])
  );

  let currentSheet = null;
  let lastFocused = null;

  function getSlugFromHash() {
    return decodeURIComponent(window.location.hash.replace(/^#\/?/, '')).toLowerCase();
  }

  function setSheetState(sheet, isActive) {
    sheet.classList.toggle('active', isActive);
    sheet.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    if (isActive) {
      sheet.removeAttribute('inert');
    } else {
      sheet.setAttribute('inert', '');
    }
  }

  /**
   * Open an iOS modal sheet
   * @param {string} sheetId
   * @param {{ trigger?: Element|null, updateHistory?: boolean }} [options]
   */
  function openSheet(sheetId, options) {
    const target = document.getElementById(sheetId);
    if (!target || !SHEET_ROUTES[sheetId]) return;

    const opts = options || {};

    // Keep the original springboard trigger for focus restoration.
    if (!currentSheet) {
      lastFocused = opts.trigger || document.activeElement;
    }

    sheets.forEach((sheet) => setSheetState(sheet, sheet === target));
    currentSheet = target;

    const content = target.querySelector('.sheet-content');
    if (content) content.scrollTop = 0;

    if (opts.updateHistory !== false) {
      const slug = SHEET_ROUTES[sheetId];
      if (getSlugFromHash() !== slug) {
        window.history.pushState({ sheet: sheetId }, '', '#' + slug);
      }
    }

    // Move focus into the dialog without scrolling the sheet.
    target.focus({ preventScroll: true });
  }

  /**
   * Dismiss all sheets back to SpringBoard
   */
  function closeAllSheets() {
    const hadOpenSheet = currentSheet !== null;

    sheets.forEach((sheet) => setSheetState(sheet, false));
    currentSheet = null;

    if (hadOpenSheet && SHEET_BY_SLUG[getSlugFromHash()]) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    // Never restore focus into a sheet that is now hidden/inert.
    if (lastFocused && lastFocused.isConnected && !lastFocused.closest('.ios-sheet')) {
      lastFocused.focus({ preventScroll: true });
    }
    lastFocused = null;
  }

  function syncFromHash() {
    const sheetId = SHEET_BY_SLUG[getSlugFromHash()];
    if (sheetId) {
      openSheet(sheetId, { updateHistory: false });
    } else if (currentSheet) {
      closeAllSheets();
    }
  }

  // Bind click/tap on launchers (widgets, app grid icons, dock items)
  document.querySelectorAll('[data-launch]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = el.getAttribute('data-launch');
      if (targetId) {
        closeSpotlight();
        openSheet(targetId, { trigger: el });
      }
    });

    // Keyboard support (Enter / Space)
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const targetId = el.getAttribute('data-launch');
        if (targetId) {
          closeSpotlight();
          openSheet(targetId, { trigger: el });
        }
      }
    });
  });

  // Bind "Done" dismissal buttons
  document.querySelectorAll('[data-dismiss]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      closeAllSheets();
    });
  });

  // Home Indicator click dismisses open sheets
  if (homeIndicator) {
    homeIndicator.addEventListener('click', () => {
      closeAllSheets();
      closeSpotlight();
    });
  }

  // Keep Tab inside the active sheet
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !currentSheet) return;

    const focusable = Array.from(
      currentSheet.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null);

    if (focusable.length === 0) {
      e.preventDefault();
      currentSheet.focus({ preventScroll: true });
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && (document.activeElement === first || document.activeElement === currentSheet)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // ESC key dismisses active sheet or spotlight
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllSheets();
      closeSpotlight();
    }
  });

  // Browser back/forward and direct #sheet links
  window.addEventListener('popstate', syncFromHash);
  window.addEventListener('hashchange', syncFromHash);

  // --- 2. DYNAMIC ISLAND CONTROLLER ---
  const dynamicIsland = document.getElementById('dynamic-island');
  let islandTimer = null;

  if (dynamicIsland) {
    function setIslandExpanded(expanded) {
      dynamicIsland.classList.toggle('expanded', expanded);
      dynamicIsland.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }

    function toggleIsland() {
      const isExpanded = !dynamicIsland.classList.contains('expanded');
      setIslandExpanded(isExpanded);
      if (islandTimer) clearTimeout(islandTimer);

      if (isExpanded) {
        islandTimer = setTimeout(function () {
          setIslandExpanded(false);
        }, 5000);
      }
    }

    dynamicIsland.addEventListener('click', (e) => {
      // Ignore click if clicking the contact button inside
      if (e.target.closest('.island-action-btn')) return;
      toggleIsland();
    });

    dynamicIsland.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleIsland();
      }
    });
  }

  // --- 3. LIVE STATUS BAR CLOCK ---
  function updateClock() {
    const clock = document.getElementById('status-clock');
    if (!clock) return;

    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    hours = hours % 12 || 12;
    clock.textContent = `${hours}:${minutes}`;
  }

  updateClock();
  setInterval(updateClock, 1000);

  // --- 4. VCARD DOWNLOAD FEEDBACK ---
  const vcardBtn = document.getElementById('download-vcard-btn');
  const vcardBtnText = document.getElementById('vcard-btn-text');
  if (vcardBtn && vcardBtnText) {
    vcardBtn.addEventListener('click', () => {
      const originalText = vcardBtnText.textContent;
      vcardBtnText.textContent = 'saved!';
      setTimeout(() => {
        vcardBtnText.textContent = originalText;
      }, 2000);
    });
  }

  // --- 5. SPOTLIGHT SEARCH CONTROLLER (CONTACT DETAILS) ---
  const spotlightTrigger = document.getElementById('spotlight-trigger');
  const spotlightModal = document.getElementById('spotlight-modal');
  const spotlightClose = document.getElementById('spotlight-close');
  const spotlightInput = document.getElementById('spotlight-input');
  const spotlightResults = document.getElementById('spotlight-results');

  let spotlightLastFocused = null;

  const contactSearchItems = [
    {
      title: 'Download Contact Card (vCard)',
      sub: 'Save Brian Lang (.vcf) directly to Apple / Google Contacts',
      target: 'assets/Brian_Lang.vcf',
      icon: '🪪',
      keywords: 'vcard contact card download vcf address book save phone number add brian lang',
      actionType: 'download'
    },
    {
      title: 'Phone Call: +1 (785) 550-3966',
      sub: 'Direct phone line to Brian Lang',
      target: 'tel:+17855503966',
      icon: '📞',
      keywords: 'phone call telephone mobile cell 785 550 3966 number voice call',
      actionType: 'link'
    },
    {
      title: 'SMS / iMessage: +1 (785) 550-3966',
      sub: 'Send text message or iMessage to Brian',
      target: 'sms:+17855503966',
      icon: '💬',
      keywords: 'sms text imessage message chat 785 550 3966 mobile',
      actionType: 'link'
    },
    {
      title: 'Email: brian.lang@robustcomputing.com',
      sub: 'Send email message via Gmail / default mail client',
      target: 'mailto:brian.lang@robustcomputing.com',
      icon: '✉️',
      keywords: 'email mail gmail message inbox brian lang robust computing robustcomputing',
      actionType: 'link'
    },
    {
      title: 'WhatsApp: @flyingwedge05',
      sub: 'Chat directly on WhatsApp with Brian',
      target: 'https://wa.me/flyingwedge05',
      icon: '🟢',
      keywords: 'whatsapp chat message green app flyingwedge05 online',
      actionType: 'external'
    },
    {
      title: 'Telegram: @flyingwedge72',
      sub: 'Chat directly on Telegram (t.me/flyingwedge72)',
      target: 'https://t.me/flyingwedge72',
      icon: '✈️',
      keywords: 'telegram chat message flyingwedge72 t.me app direct aviation plane blue',
      actionType: 'external'
    },
    {
      title: 'LinkedIn: Brian Lang',
      sub: 'linkedin.com/in/brian-lang-4b99282',
      target: 'https://www.linkedin.com/in/brian-lang-4b99282/',
      icon: '💼',
      keywords: 'linkedin profile network connect career resume social',
      actionType: 'external'
    },
    {
      title: 'GitHub: flying-wedge',
      sub: 'github.com/flying-wedge • Code Repositories & Architecture',
      target: 'https://github.com/flying-wedge',
      icon: '🐙',
      keywords: 'github code repo git projects open source repository architecture flying-wedge',
      actionType: 'external'
    },
    {
      title: 'Résumé & Career Timeline',
      sub: 'View roles, certifications, and core capabilities',
      target: 'app-resume',
      icon: '📄',
      keywords: 'resume cv curriculum vitae job career experience work history education certification',
      actionType: 'sheet'
    },
    {
      title: 'Tech Stack & Skills',
      sub: 'Languages, platforms, and architecture specialties',
      target: 'app-skills',
      icon: '🧱',
      keywords: 'skills tech stack languages go typescript python rust kafka kubernetes aws gcp architecture',
      actionType: 'sheet'
    },
    {
      title: 'Location & Availability',
      sub: 'Kansas City Area (CST / UTC-6) • Remote & Advisory Open',
      target: 'app-contact',
      icon: '📍',
      keywords: 'location city kansas missouri cst timezone remote hybrid advisory address area',
      actionType: 'sheet'
    },
    {
      title: 'Full Contact Sheet',
      sub: 'Open complete Contact Brian interactive sheet',
      target: 'app-contact',
      icon: '👤',
      keywords: 'contact profile brian lang info details sheet view',
      actionType: 'sheet'
    }
  ];

  function openSpotlight() {
    if (!spotlightModal) return;
    spotlightLastFocused = document.activeElement;
    spotlightModal.classList.add('active');
    spotlightModal.setAttribute('aria-hidden', 'false');
    if (spotlightInput) {
      spotlightInput.value = '';
      renderSpotlightResults('');
      spotlightInput.focus();
    }
  }

  function closeSpotlight() {
    if (!spotlightModal || !spotlightModal.classList.contains('active')) return;
    spotlightModal.classList.remove('active');
    spotlightModal.setAttribute('aria-hidden', 'true');
    if (spotlightLastFocused && spotlightLastFocused.isConnected) {
      spotlightLastFocused.focus({ preventScroll: true });
    }
    spotlightLastFocused = null;
  }

  function handleSearchItemAction(item) {
    closeSpotlight();
    if (item.actionType === 'download') {
      const a = document.createElement('a');
      a.href = item.target;
      a.download = 'Brian_Lang.vcf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else if (item.actionType === 'external') {
      window.open(item.target, '_blank', 'noopener,noreferrer');
    } else if (item.actionType === 'link') {
      window.location.href = item.target;
    } else if (item.actionType === 'sheet') {
      openSheet(item.target);
    }
  }

  function normalize(str) {
    return String(str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function scoreSearchItem(item, query) {
    const title = normalize(item.title);
    const sub = normalize(item.sub);
    const keywords = normalize(item.keywords || '');
    let score = 0;
    if (title === query) score += 200;
    else if (title.startsWith(query)) score += 100;
    else if (title.includes(query)) score += 50;
    if (sub.includes(query)) score += 20;
    if (keywords.includes(query)) score += 5;
    return score;
  }

  function renderSpotlightResults(query) {
    if (!spotlightResults) return;
    const cleanQuery = normalize(query.trim());
    const filtered = cleanQuery
      ? contactSearchItems
          .map(item => ({ item, score: scoreSearchItem(item, cleanQuery) }))
          .filter(entry => entry.score > 0)
          .sort((a, b) => b.score - a.score)
          .map(entry => entry.item)
      : contactSearchItems;

    if (filtered.length === 0) {
      spotlightResults.innerHTML = `
        <div style="padding: 20px; text-align: center; color: rgba(235, 235, 245, 0.45); font-size: 13.5px;">
          No matching contact details found
        </div>`;
      return;
    }

    spotlightResults.innerHTML = filtered.map((item, idx) => `
      <div class="spotlight-item" data-index="${idx}" tabindex="0" role="button" aria-label="${item.title}">
        <span style="font-size: 20px; width: 28px; text-align: center;" aria-hidden="true">${item.icon}</span>
        <div style="flex: 1; min-width: 0;">
          <div class="spotlight-item-title">${item.title}</div>
          <div class="spotlight-item-sub">${item.sub}</div>
        </div>
        <span style="color: rgba(235, 235, 245, 0.4); font-size: 13px; font-weight: 600;" aria-hidden="true">→</span>
      </div>
    `).join('');

    spotlightResults.querySelectorAll('.spotlight-item').forEach(el => {
      const idx = parseInt(el.getAttribute('data-index'), 10);
      const item = filtered[idx];
      el.addEventListener('click', () => handleSearchItemAction(item));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleSearchItemAction(item);
        }
      });
    });
  }

  if (spotlightTrigger) {
    spotlightTrigger.addEventListener('click', openSpotlight);
    spotlightTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openSpotlight();
      }
    });
  }
  if (spotlightClose) spotlightClose.addEventListener('click', closeSpotlight);
  if (spotlightModal) {
    spotlightModal.addEventListener('click', (e) => {
      if (e.target === spotlightModal) closeSpotlight();
    });
  }
  if (spotlightInput) {
    spotlightInput.addEventListener('input', (e) => renderSpotlightResults(e.target.value));
  }

  // --- 6. THEME APPEARANCE TOGGLES (LIGHT MODE & AURORA) ---
  const toggleLightMode = document.getElementById('toggle-light-mode');
  if (toggleLightMode) {
    const savedTheme = localStorage.getItem('portfolio-theme-appearance');
    if (savedTheme === 'light') {
      document.body.classList.add('light-mode');
      toggleLightMode.textContent = 'On';
      toggleLightMode.classList.add('active');
    }

    toggleLightMode.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      const isLight = document.body.classList.contains('light-mode');
      toggleLightMode.textContent = isLight ? 'On' : 'Off';
      toggleLightMode.classList.toggle('active', isLight);
      localStorage.setItem('portfolio-theme-appearance', isLight ? 'light' : 'dark');
    });
  }

  const toggleAurora = document.getElementById('toggle-aurora');
  if (toggleAurora) {
    toggleAurora.addEventListener('click', () => {
      document.body.classList.toggle('no-aurora');
      const isPlain = document.body.classList.contains('no-aurora');
      toggleAurora.textContent = isPlain ? 'Off' : 'On';
      toggleAurora.classList.toggle('active', !isPlain);
      localStorage.setItem('portfolio-aurora', isPlain ? 'off' : 'on');
    });

    // Respect a previously saved preference.
    if (localStorage.getItem('portfolio-aurora') === 'off') {
      document.body.classList.add('no-aurora');
      toggleAurora.textContent = 'Off';
      toggleAurora.classList.remove('active');
    }
  }

  // --- 7. INITIAL ROUTE ---
  // Open a sheet when the page is loaded with a matching hash (e.g. /#resume).
  if (SHEET_BY_SLUG[getSlugFromHash()]) {
    syncFromHash();
  }

  // Expose global helpers
  window.openSheet = openSheet;
  window.closeAllSheets = closeAllSheets;

})();
