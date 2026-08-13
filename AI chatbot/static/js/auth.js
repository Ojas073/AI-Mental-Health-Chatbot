(function () {
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const tabs = document.querySelectorAll('.auth-tab');
  const authFooter = document.getElementById('authFooter');
  const switchLink = document.getElementById('switchToSignup');
  const authError = document.getElementById('authError');

  function showTab(tab) {
    tabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
    loginForm?.classList.toggle('hidden', tab !== 'login');
    signupForm?.classList.toggle('hidden', tab !== 'signup');
    authFooter.innerHTML =
      tab === 'login'
        ? 'Don\'t have an account? <a href="#" id="switchToSignup">Sign up</a>'
        : 'Already have an account? <a href="#" id="switchToLogin">Login</a>';
    document.getElementById('switchToSignup')?.addEventListener('click', (e) => {
      e.preventDefault();
      showTab('signup');
    });
    document.getElementById('switchToLogin')?.addEventListener('click', (e) => {
      e.preventDefault();
      showTab('login');
    });
    if (window.lucide) lucide.createIcons();
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => showTab(tab.dataset.tab));
  });

  switchLink?.addEventListener('click', (e) => {
    e.preventDefault();
    showTab('signup');
  });

  document.querySelectorAll('.toggle-password').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const isPass = input.type === 'password';
      input.type = isPass ? 'text' : 'password';
      btn.querySelector('i')?.setAttribute('data-lucide', isPass ? 'eye-off' : 'eye');
      if (window.lucide) lucide.createIcons();
    });
  });

  document.getElementById('googleBtn')?.addEventListener('click', () => {
    if (authError) {
      authError.textContent = 'Google sign-in is not configured yet. Please use email and password.';
      authError.classList.add('visible');
    }
  });

  document.getElementById('facebookBtn')?.addEventListener('click', () => {
    if (authError) {
      authError.textContent = 'Facebook sign-in is not configured yet. Please use email and password.';
      authError.classList.add('visible');
    }
  });
})();
