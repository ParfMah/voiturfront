/**
 * pages/auth.js
 * Logica autenticazione Hax-ISA
 * Login, registrazione, password dimenticata, gestione token JWT
 */
'use strict';

const AuthPage = (() => {

  // ============================================================
  // STATO
  // ============================================================
  let currentTab = 'login';

  // ============================================================
  // HELPERS DOM
  // ============================================================
  const $ = (id) => document.getElementById(id);

  function showAlert(type, msg) {
    // Nascondere tutti gli alert
    ['error','success'].forEach(t => {
      const el = $(`auth-alert-${t}`);
      if (el) el.classList.remove('show');
    });
    const el    = $(`auth-alert-${type}`);
    const txtEl = $(`auth-alert-${type}-text`);
    if (el && txtEl) {
      txtEl.textContent = msg;
      el.classList.add('show');
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function hideAlerts() {
    ['error','success'].forEach(t => {
      $(`auth-alert-${t}`)?.classList.remove('show');
    });
  }

  function setLoading(btnId, loading) {
    const btn = $(btnId);
    if (!btn) return;
    btn.classList.toggle('btn-loading', loading);
    btn.disabled = loading;
  }

  function setFieldError(fieldId, show) {
    const input = $(fieldId);
    const err   = $(`err-${fieldId}`);
    if (input) input.classList.toggle('is-invalid', show);
    if (err)   err.style.display = show ? 'block' : 'none';
  }

  function clearErrors() {
    document.querySelectorAll('.form-control').forEach(el => el.classList.remove('is-invalid'));
    document.querySelectorAll('.form-error').forEach(el => el.style.display = 'none');
  }

  // ============================================================
  // NAVIGAZIONE TABS
  // ============================================================
  function showTab(tab) {
    currentTab = tab;
    hideAlerts();
    clearErrors();

    // Aggiornare tabs
    ['login','register'].forEach(t => {
      $(`tab-${t}`)?.classList.toggle('active', t === tab);
    });

    // Mostrare il panel corretto
    ['login','register','forgot','reset-sent'].forEach(p => {
      $(`panel-${p}`)?.classList.toggle('active', p === tab);
    });
  }

  function showForgot() {
    hideAlerts();
    clearErrors();
    ['login','register','forgot','reset-sent'].forEach(p => {
      $(`panel-${p}`)?.classList.toggle('active', p === 'forgot');
    });
    // Non attivare nessun tab
    ['login','register'].forEach(t => $(`tab-${t}`)?.classList.remove('active'));
  }

  // ============================================================
  // TOGGLE PASSWORD
  // ============================================================
  function togglePwd(inputId, btn) {
    const input = $(inputId);
    if (!input) return;
    input.type = input.type === 'password' ? 'text' : 'password';
    btn.textContent = input.type === 'password' ? '👁' : '🙈';
  }

  // ============================================================
  // FORZA PASSWORD
  // ============================================================
  function checkPasswordStrength(value) {
    const bar   = $('pwd-strength-fill');
    const label = $('pwd-strength-label');
    if (!bar || !label) return;

    if (!value) {
      bar.className = 'password-strength__bar';
      label.textContent = '';
      return;
    }

    let score = 0;
    if (value.length >= 8)                     score++;
    if (/[A-Z]/.test(value))                   score++;
    if (/[0-9]/.test(value))                   score++;
    if (/[^A-Za-z0-9]/.test(value))            score++;

    const levels = [
      { cls: 'weak',   txt: '⚠️ Password debole' },
      { cls: 'weak',   txt: '⚠️ Password debole' },
      { cls: 'medium', txt: '⚡ Password media' },
      { cls: 'strong', txt: '✅ Password sicura' },
      { cls: 'strong', txt: '✅ Password molto sicura' },
    ];
    const lv = levels[score];
    bar.className   = `password-strength__bar ${lv.cls}`;
    label.textContent = lv.txt;
  }

  // ============================================================
  // LOGIN
  // ============================================================
  async function login() {
    hideAlerts();
    clearErrors();

    const email    = $('login-email')?.value.trim();
    const password = $('login-password')?.value;
    let valid = true;

    if (!email || !Helpers.isValidEmail(email)) {
      setFieldError('login-email', true);
      valid = false;
    }
    if (!password) {
      setFieldError('login-password', true);
      valid = false;
    }
    if (!valid) return;

    setLoading('btn-login', true);

    try {
      const result = await API.auth.login({ email, password });

      // Salvare token e dati utente
      Storage.setToken(result.token);
      Storage.setUser(result.user);

      // Refresh token se presente
      if (result.refreshToken) {
        Storage.set(Storage.KEYS.REFRESH_TOKEN || 'haxisa_refresh', result.refreshToken);
      }

      showAlert('success', `Benvenuto ${result.user.nome}! Reindirizzamento...`);

      // Redirect: torna alla pagina precedente o alla home
      setTimeout(() => {
        const redirect = new URLSearchParams(window.location.search).get('redirect');
        window.location.href = redirect
          ? decodeURIComponent(redirect)
          : '../index.html';
      }, 1200);

    } catch (err) {
      // Gestire email non verificata
      if (err?.status === 403 || err?.message === 'EMAIL_NOT_VERIFIED') {
        showAlert('error', 'Email non verificata. Controlla la tua casella di posta.');
        // Aggiungere link per reinviare la verifica
        const emailVal = document.getElementById('login-email')?.value?.trim() || '';
        if (!document.getElementById('resend-verify-link')) {
          const container = document.querySelector('#panel-login') || document.querySelector('.auth-card__body');
          const p = document.createElement('p');
          p.id = 'resend-verify-link';
          p.style.cssText = 'text-align:center;margin-top:var(--space-3);font-size:var(--text-sm)';
          p.innerHTML = `Non hai ancora verificato l'email? <a href="verify-email.html?email=${encodeURIComponent(emailVal)}" style="color:var(--color-primary);font-weight:600">Verifica ora</a>`;
          container?.appendChild(p);
        }
        return;
      }
      const msg = err.status === 401
        ? 'Email o password non corretti. Riprova.'
        : err.message || 'Errore di connessione. Riprova.';
      showAlert('error', msg);
    } finally {
      setLoading('btn-login', false);
    }
  }

  // ============================================================
  // REGISTRAZIONE
  // ============================================================
  async function register() {
    hideAlerts();
    clearErrors();

    const nome      = $('reg-nome')?.value.trim();
    const cognome   = $('reg-cognome')?.value.trim();
    const email     = $('reg-email')?.value.trim();
    const telefono  = $('reg-telefono')?.value.trim();
    const password  = $('reg-password')?.value;
    const password2 = $('reg-password2')?.value;
    const terms     = $('reg-terms')?.checked;
    let valid = true;

    if (!nome)                              { setFieldError('reg-nome', true);      valid = false; }
    if (!cognome)                           { setFieldError('reg-cognome', true);   valid = false; }
    if (!email || !Helpers.isValidEmail(email)) { setFieldError('reg-email', true);valid = false; }
    if (!telefono || telefono.length < 8)  { setFieldError('reg-telefono', true);  valid = false; }
    if (!password || password.length < 8)  { setFieldError('reg-password', true);  valid = false; }
    if (password !== password2)            { setFieldError('reg-password2', true); valid = false; }
    if (!terms)                            { setFieldError('reg-terms', true);     valid = false; }
    if (!valid) return;

    setLoading('btn-register', true);

    try {
      // Creare l'utente tramite API
      await API.users.create({
        nome, cognome, email, telefono, password, ruolo: 'cliente',
      });

      // Account creato — mostrare modale OTP per verifica email
      // Se siamo sulla pagina login, usare la modale inline
      // Altrimenti redirigere alla pagina dedicata
      const isLoginPage = window.location.pathname.includes('login.html');
      if (isLoginPage) {
        showOTPModal(email);
      } else {
        window.location.href = 'pages/verify-email.html?email=' + encodeURIComponent(email);
      }

    } catch (err) {
      const msg = err.status === 409
        ? 'Questa email è già registrata. Prova ad accedere.'
        : err.message || 'Errore durante la registrazione. Riprova.';
      showAlert('error', msg);
    } finally {
      setLoading('btn-register', false);
    }
  }

  // ============================================================
  // PASSWORD DIMENTICATA
  // ============================================================
  async function sendReset() {
    hideAlerts();
    clearErrors();

    const email = $('forgot-email')?.value.trim();
    if (!email || !Helpers.isValidEmail(email)) {
      setFieldError('forgot-email', true);
      return;
    }

    setLoading('btn-forgot', true);

    try {
      // Chiamata API reset password
      await API.post('/auth/forgot-password', { email });
    } catch (e) {
      // Non rivelare se l'email esiste o no (sicurezza)
    } finally {
      setLoading('btn-forgot', false);
    }

    // Mostrare sempre il pannello di successo (sicurezza: non rivelare se email esiste)
    const display = $('reset-email-display');
    if (display) display.textContent = email;
    ['login','register','forgot','reset-sent'].forEach(p => {
      $(`panel-${p}`)?.classList.toggle('active', p === 'reset-sent');
    });
  }

  // ============================================================
  // LOGIN SOCIAL (Google — richiede configurazione OAuth)
  // ============================================================
  function socialLogin(provider) {
    if (provider === 'google') {
      ToastComponent.show(
        'Login con Google — configura OAuth su console.cloud.google.com',
        'info'
      );
      // Implementazione Google OAuth:
      // window.location.href = `${HAX_CONFIG.api.baseUrl}/auth/google`;
    }
  }

  // ============================================================
  // LOGOUT (chiamabile da qualsiasi pagina)
  // ============================================================
  function logout() {
    Storage.removeToken();
    Storage.removeUser();
    // Chiamare API logout (opzionale — invalida refresh token)
    API.auth.logout().catch(() => {});
    window.location.href = '/pages/login.html';
  }

  // ============================================================
  // GUARDIA: reindirizza al login se non autenticato
  // ============================================================
  function requireAuth(redirectBack = true) {
    if (!Storage.isLoggedIn()) {
      const current = encodeURIComponent(window.location.href);
      const dest    = redirectBack
        ? `login.html?redirect=${current}`
        : 'login.html';
      window.location.href = dest;
      return false;
    }
    return true;
  }

  // ============================================================
  // AGGIORNA NAVBAR PER UTENTE LOGGATO
  // ============================================================
  function updateNavbarForUser() {
    const user  = Storage.getUser();
    const isLogged = Storage.isLoggedIn();

    // Aggiornare il pulsante CTA nella navbar
    const ctaEl = document.querySelector('.navbar__cta');
    if (!ctaEl) return;

    if (isLogged && user) {
      const initials = ((user.nome?.[0] || '') + (user.cognome?.[0] || '')).toUpperCase();
      ctaEl.innerHTML = `
        <span style="width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,0.2);
          display:inline-flex;align-items:center;justify-content:center;
          font-size:11px;font-weight:700">${initials}</span>
        ${user.nome}
      `;
      ctaEl.href = 'pages/account.html';
      ctaEl.title = 'Il mio account';
    }
  }

  // ============================================================
  // INIT
  // ============================================================
  function init() {
    // Leggere il tab dall'URL: login.html?tab=register
    const params = Helpers.getUrlParams();
    const tab    = params.get('tab');
    if (tab === 'register') showTab('register');

    // Se già loggato, redirect alla home
    if (Storage.isLoggedIn()) {
      window.location.href = '../index.html';
      return;
    }

    // Gestire ?verified=1 (redirect da pagina verifica email)
    handleVerifiedParam();

    // Gestire ?session=expired (token scaduto, auto-logout)
    if (new URLSearchParams(window.location.search).get('session') === 'expired') {
      setTimeout(() => showAlert('warning', '⏱ Sessione scaduta. Accedi di nuovo.'), 400);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }

  // ============================================================
  // MODALE OTP — Verifica email post-registrazione
  // ============================================================

  let _otpEmail = '';

  function showOTPModal(email) {
    _otpEmail = email;

    // Rimuovere modale precedente se esiste
    document.getElementById('otp-modal')?.remove();

    const modal = document.createElement('div');
    modal.id = 'otp-modal';
    modal.style.cssText = [
      'position:fixed','inset:0','z-index:9999',
      'display:flex','align-items:center','justify-content:center',
      'background:rgba(0,0,0,0.6)','backdrop-filter:blur(4px)',
      'padding:var(--space-4)',
    ].join(';');

    modal.innerHTML = `
      <div style="
        background:var(--color-white);border-radius:var(--radius-2xl);
        padding:var(--space-8);max-width:420px;width:100%;
        box-shadow:0 20px 60px rgba(0,0,0,0.3);text-align:center">

        <div style="font-size:2.5rem;margin-bottom:var(--space-4)">📧</div>
        <h2 style="font-size:var(--text-xl);font-weight:var(--font-bold);margin-bottom:var(--space-2)">
          Verifica la tua Email
        </h2>
        <p style="color:var(--color-text-muted);font-size:var(--text-sm);margin-bottom:var(--space-6)">
          Abbiamo inviato un codice a 6 cifre a<br/>
          <strong style="color:var(--color-text-primary)">${email}</strong>.<br/>
          Il codice scade tra <strong>15 minuti</strong>.
        </p>

        <!-- Input OTP: 6 caselle separate -->
        <div id="otp-boxes" style="display:flex;justify-content:center;gap:var(--space-2);margin-bottom:var(--space-6)">
          ${[0,1,2,3,4,5].map(i => `
            <input type="text" inputmode="numeric" maxlength="1"
              id="otp-digit-${i}"
              style="width:44px;height:52px;text-align:center;font-size:22px;font-weight:700;
                     border:2px solid var(--color-border);border-radius:var(--radius-md);
                     outline:none;transition:border-color 0.2s;background:var(--color-bg-secondary)"
              oninput="AuthPage._otpInput(this,${i})"
              onkeydown="AuthPage._otpKeydown(event,${i})"
              onpaste="AuthPage._otpPaste(event)"
              onfocus="this.style.borderColor='var(--color-primary)'"
              onblur="this.style.borderColor='var(--color-border)'"
            />`).join('')}
        </div>

        <div id="otp-error" style="display:none;color:var(--color-danger);font-size:var(--text-sm);margin-bottom:var(--space-4)">
          Codice non valido o scaduto.
        </div>

        <button id="otp-verify-btn" onclick="AuthPage.verifyOTP()"
          style="width:100%;padding:var(--space-3) var(--space-6);
                 background:var(--color-primary);color:#fff;border:none;
                 border-radius:var(--radius-lg);font-weight:var(--font-bold);
                 font-size:var(--text-base);cursor:pointer;margin-bottom:var(--space-4)">
          ✅ Verifica Account
        </button>

        <p style="font-size:var(--text-xs);color:var(--color-text-muted)">
          Non hai ricevuto il codice?
          <button id="otp-resend-btn" onclick="AuthPage.resendOTP()"
            style="background:none;border:none;color:var(--color-primary);
            font-weight:600;cursor:pointer;font-size:inherit;padding:0">
            Reinvia codice
          </button>
          <span id="otp-cooldown" style="display:none;color:rgba(255,255,255,0.4);font-size:11px">
            (attendi <span id="otp-countdown">60</span>s)
          </span>
        </p>
      </div>
    `;

    document.body.appendChild(modal);

    // Focus sul primo campo
    setTimeout(() => document.getElementById('otp-digit-0')?.focus(), 100);
  }

  function _otpInput(input, idx) {
    // Avanzare al prossimo campo se inserito
    const val = input.value.replace(/[^0-9]/g, '');
    input.value = val;
    if (val && idx < 5) {
      document.getElementById('otp-digit-' + (idx + 1))?.focus();
    }
    // Se tutti i campi sono pieni, lanciare verifica automatica
    const code = _getOTPCode();
    if (code.length === 6) {
      setTimeout(() => verifyOTP(), 200);
    }
  }

  function _otpKeydown(e, idx) {
    if (e.key === 'Backspace' && !e.target.value && idx > 0) {
      document.getElementById('otp-digit-' + (idx - 1))?.focus();
    }
  }

  function _otpPaste(e) {
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 6);
    text.split('').forEach((ch, i) => {
      const el = document.getElementById('otp-digit-' + i);
      if (el) el.value = ch;
    });
    if (text.length === 6) setTimeout(() => verifyOTP(), 200);
  }

  function _getOTPCode() {
    return [0,1,2,3,4,5]
      .map(i => document.getElementById('otp-digit-' + i)?.value || '')
      .join('');
  }

  async function verifyOTP() {
    const code = _getOTPCode();
    if (code.length < 6) return;

    const btn = document.getElementById('otp-verify-btn');
    if (btn) { btn.disabled = true; btn.textContent = 'Verifica in corso...'; }

    try {
      await API.post('/auth/verify-email', { otp: code, email: _otpEmail });

      // Successo: chiudere modale e mostrare benvenuto
      document.getElementById('otp-modal')?.remove();
      showAlert('success', '✅ Email verificata! Puoi ora accedere al tuo account.');
      showTab('login');

      // Pre-fill email nel login
      const loginEmail = document.getElementById('login-email');
      if (loginEmail) loginEmail.value = _otpEmail;

    } catch (err) {
      const errEl = document.getElementById('otp-error');
      if (errEl) errEl.style.display = 'block';
      if (btn) { btn.disabled = false; btn.textContent = '✅ Verifica Account'; }
      // Reset input fields
      [0,1,2,3,4,5].forEach(i => {
        const el = document.getElementById('otp-digit-' + i);
        if (el) { el.value = ''; el.style.borderColor = 'var(--color-danger)'; }
      });
      document.getElementById('otp-digit-0')?.focus();
    }
  }

  // ============================================================
  // REINVIA EMAIL DI VERIFICA
  // ============================================================
  // Cooldown timer per il reinvio OTP
  let _otpCooldownTimer = null;

  function _startOTPCooldown() {
    const btn = document.getElementById('otp-resend-btn');
    const cdEl = document.getElementById('otp-cooldown');
    const ctEl = document.getElementById('otp-countdown');
    if (!btn) return;
    btn.style.display = 'none';
    if (cdEl) cdEl.style.display = 'inline';
    let secs = 60;
    if (_otpCooldownTimer) clearInterval(_otpCooldownTimer);
    _otpCooldownTimer = setInterval(() => {
      secs--;
      if (ctEl) ctEl.textContent = secs;
      if (secs <= 0) {
        clearInterval(_otpCooldownTimer);
        btn.style.display = 'inline';
        if (cdEl) cdEl.style.display = 'none';
      }
    }, 1000);
  }

  async function resendOTP() {
    if (!_otpEmail) return;
    try {
      await API.post('/auth/resend-verification', { email: _otpEmail });
      // Reset caselle
      [0,1,2,3,4,5].forEach(i => {
        const el = document.getElementById('otp-digit-' + i);
        if (el) { el.value = ''; el.style.borderColor = 'var(--color-border)'; }
      });
      document.getElementById('otp-error')?.setAttribute('style','display:none');
      document.getElementById('otp-digit-0')?.focus();
      ToastComponent.show('📧 Nuovo codice inviato! Controlla la tua email.', 'success');
      _startOTPCooldown();
    } catch (e) {
      showAlert('error', e?.message || 'Errore. Riprova più tardi.');
    }
  }

  async function resendVerification(email) {
    try {
      const emailToUse = email || document.getElementById('login-email')?.value?.trim() || '';
      if (!emailToUse) {
        const entered = prompt('Inserisci la tua email per ricevere un nuovo link di verifica:');
        if (!entered) return;
        return resendVerification(entered.trim());
      }
      await API.post('/auth/resend-verification', { email: emailToUse });
      showAlert('success', 'Nuovo link di verifica inviato. Controlla la tua email!');
    } catch (err) {
      showAlert('error', err?.message || 'Errore. Riprova più tardi.');
    }
  }

  // Gestire ?verified=1 nell'URL (redirect da verify-email.html)
  function handleVerifiedParam() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('verified') === '1') {
      setTimeout(() => showAlert('success', '✅ Email verificata con successo! Puoi ora accedere.'), 500);
      // Pulire l'URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }

  return {
    init, showTab, showForgot,
    togglePwd, checkPasswordStrength,
    login, register, sendReset,
    socialLogin, logout,
    requireAuth, updateNavbarForUser,
    resendVerification,
    showOTPModal, verifyOTP, resendOTP,
    _otpInput, _otpKeydown, _otpPaste,
  };

})();

window.AuthPage = AuthPage;
