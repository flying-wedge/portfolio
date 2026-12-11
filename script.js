/**
 * Brian Lang - Technical Software Architect Portfolio
 * Fedora Workstation Dark (GNOME Adwaita Dark) Controller
 */

(function () {
  'use strict';

  const windows = document.querySelectorAll('.adwaita-window');
  const dashItems = document.querySelectorAll('.dash-item');
  const activitiesBtn = document.getElementById('activities-btn');
  const activitiesMenu = document.getElementById('activities-menu');
  const activitiesSearch = document.getElementById('activities-search');
  const activitiesItems = document.querySelectorAll('.activities-item');
  const topbarClock = document.getElementById('topbar-clock');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const panelThemeBtn = document.getElementById('panel-theme-btn');

  // --- 1. ADWAITA WINDOW MANAGEMENT ---
  function openWindow(winId) {
    const target = document.getElementById(winId);
    if (!target) return;

    windows.forEach(w => {
      if (w !== target) w.classList.remove('active');
    });
    target.classList.add('active');

    const body = target.querySelector('.window-body');
    if (body) body.scrollTop = 0;

    dashItems.forEach(item => {
      item.classList.toggle('active', item.getAttribute('data-launch') === winId);
    });
  }

  function closeAllWindows() {
    windows.forEach(w => w.classList.remove('active'));
    dashItems.forEach(item => item.classList.remove('active'));
  }

  document.querySelectorAll('[data-launch]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = el.getAttribute('data-launch');
      if (targetId) {
        closeActivities();
        openWindow(targetId);
      }
    });
  });

  document.querySelectorAll('[data-dismiss]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      closeAllWindows();
    });
  });

  // --- 2. GNOME ACTIVITIES LAUNCHER ---
  function toggleActivities() {
    if (!activitiesMenu || !activitiesBtn) return;
    const isOpen = activitiesMenu.classList.toggle('active');
    activitiesBtn.classList.toggle('active', isOpen);
    activitiesBtn.setAttribute('aria-expanded', String(isOpen));
    if (isOpen && activitiesSearch) {
      activitiesSearch.value = '';
      filterActivities('');
      activitiesSearch.focus();
    }
  }

  function closeActivities() {
    if (!activitiesMenu || !activitiesBtn) return;
    activitiesMenu.classList.remove('active');
    activitiesBtn.classList.remove('active');
    activitiesBtn.setAttribute('aria-expanded', 'false');
  }

  function filterActivities(query) {
    const q = query.trim().toLowerCase();
    activitiesItems.forEach(item => {
      item.style.display = item.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
    });
  }

  if (activitiesBtn) {
    activitiesBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleActivities();
    });
  }

  if (activitiesSearch) {
    activitiesSearch.addEventListener('input', (e) => {
      filterActivities(e.target.value);
    });
  }

  document.addEventListener('click', (e) => {
    if (activitiesMenu && activitiesMenu.classList.contains('active') && !activitiesMenu.contains(e.target) && e.target !== activitiesBtn) {
      closeActivities();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllWindows();
      closeActivities();
    }
  });

  // --- 3. THEME TOGGLE (Adwaita Dark / Light) ---
  function applyTheme(isLight) {
    document.body.classList.toggle('light-mode', isLight);
    if (panelThemeBtn) {
      panelThemeBtn.textContent = isLight ? 'Light' : 'Dark';
    }
    localStorage.setItem('fedora-theme', isLight ? 'light' : 'dark');
  }

  if (localStorage.getItem('fedora-theme') === 'light') {
    applyTheme(true);
  }

  [themeToggleBtn, panelThemeBtn].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        applyTheme(!document.body.classList.contains('light-mode'));
      });
    }
  });

  // --- 4. LIVE GNOME TOP BAR CLOCK ---
  function updateClock() {
    if (!topbarClock) return;
    const now = new Date();
    const datePart = now.toLocaleDateString([], { month: 'short', day: 'numeric' });
    const timePart = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    topbarClock.textContent = `${datePart}  ${timePart}`;
  }

  updateClock();
  setInterval(updateClock, 15000);
})();
