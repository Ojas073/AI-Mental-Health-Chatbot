(function () {
  const STORAGE_USER = 'mindcare_user';
  const STORAGE_THEME = 'mindcare_theme';
  const STORAGE_STATS = 'mindcare_stats';

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_USER) || 'null');
    } catch {
      return null;
    }
  }

  function setUser(user) {
    localStorage.setItem(STORAGE_USER, JSON.stringify(user));
  }

  function clearUser() {
    localStorage.removeItem(STORAGE_USER);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = document.getElementById('themeIcon');
    if (icon) {
      icon.setAttribute('data-lucide', theme === 'dark' ? 'moon' : 'sun');
      if (window.lucide) lucide.createIcons();
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_THEME) || 'light';
    applyTheme(saved);
    const toggle = document.getElementById('themeToggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        localStorage.setItem(STORAGE_THEME, next);
        applyTheme(next);
      });
    }
  }

  function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const toggle = document.getElementById('menuToggle');
    if (!sidebar || !toggle) return;

    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay?.classList.toggle('open');
    });
    overlay?.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
    });
  }

  function initUserDisplay(user) {
    const u = user || getUser();
    const nameEl = document.getElementById('headerUserName');
    const avatarEl = document.getElementById('userAvatar');
    const dashWelcome = document.getElementById('dashWelcome');
    const chatGreeting = document.getElementById('chatGreeting');

    if (!u) return;

    const firstName = (u.name || 'Guest').split(' ')[0];
    const initial = (u.name || 'G').charAt(0).toUpperCase();

    if (nameEl) nameEl.textContent = u.name || 'Guest';
    if (avatarEl) avatarEl.textContent = initial;
    if (dashWelcome) dashWelcome.textContent = `Welcome back, ${firstName}! 👋`;
    if (chatGreeting) {
      chatGreeting.textContent = `Hi ${firstName}! 👋 I'm here to listen and support you. How are you feeling today?`;
    }
  }

  function initLogout() {
    const btn = document.getElementById('logoutBtn');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      try {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
      } catch {
        /* proceed to login anyway */
      }
      clearUser();
      window.location.href = '/login';
    });
  }

  async function requireAuth() {
    const path = window.location.pathname;
    if (path === '/login' || path === '/') return;

    try {
      const res = await fetch('/api/auth/me', { credentials: 'same-origin' });
      if (!res.ok) {
        clearUser();
        window.location.href = '/login';
        return;
      }
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        initUserDisplay(data.user);
      }
    } catch {
      clearUser();
      window.location.href = '/login';
    }
  }

  function getStats() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_STATS) || '{}');
    } catch {
      return {};
    }
  }

  function updateStats(updates) {
    const stats = {
      conversations: 12,
      daysActive: 8,
      moodEntries: 4,
      resources: 5,
      streak: 8,
      ...getStats(),
      ...updates
    };
    localStorage.setItem(STORAGE_STATS, JSON.stringify(stats));
    return stats;
  }

  if (window.__MINCARE_USER__) {
    setUser(window.__MINCARE_USER__);
  }

  initTheme();
  initSidebar();
  initUserDisplay(window.__MINCARE_USER__ || getUser());
  initLogout();
  requireAuth();

  window.MindCare = {
    getUser,
    setUser,
    clearUser,
    getStats,
    updateStats,
    applyTheme
  };
})();
