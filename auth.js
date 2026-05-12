/* ============================================================
   AUTH.JS — Login / Register system
   ============================================================ */

(function () {

  // ── Modal HTML ───────────────────────────────────────────
  const modalHTML = `
  <div class="modal-overlay" id="auth-modal">
    <div class="auth-card" role="dialog" aria-modal="true" aria-labelledby="auth-heading">

      <!-- Brand header -->
      <div class="auth-brand">
        <div class="auth-brand-logo">🛍️</div>
        <span class="auth-brand-name">Trove<span class="auth-brand-dot">.</span></span>
        <button class="auth-x-btn" id="auth-close-btn" aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <!-- Pill tab switcher -->
      <div class="auth-tabs-wrap">
        <div class="auth-tabs-pill">
          <div class="auth-tab-slider" id="auth-tab-slider"></div>
          <button class="auth-tab-btn active" id="tab-login"    onclick="authSwitchTab('login')">Login</button>
          <button class="auth-tab-btn"         id="tab-register" onclick="authSwitchTab('register')">Register</button>
        </div>
      </div>

      <!-- ── LOGIN PANEL ── -->
      <div id="auth-panel-login" class="auth-panel">
        <div class="auth-panel-intro">
          <h2 class="auth-panel-title" id="auth-heading">Welcome back</h2>
          <p class="auth-panel-sub">Sign in to your Trove account</p>
        </div>

        <div class="auth-field">
          <div class="auth-field-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
          </div>
          <input type="email" id="login-email" class="auth-input" placeholder="Email address" autocomplete="email">
        </div>

        <div class="auth-field">
          <div class="auth-field-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          <input type="password" id="login-password" class="auth-input" placeholder="Password" autocomplete="current-password">
          <button type="button" class="auth-eye-btn" onclick="authTogglePw('login-password',this)" tabindex="-1">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>

        <div id="login-error" class="auth-error" style="display:none"></div>

        <div class="auth-forgot-row">
          <button type="button" class="auth-forgot-btn" onclick="authForgotPassword()">Forgot password?</button>
        </div>

        <button class="auth-submit-btn" id="login-submit-btn" onclick="authLogin()">
          <span>Log In</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>

        <p class="auth-switch-row">
          New to Trove?
          <button type="button" class="auth-switch-link" onclick="authSwitchTab('register')">Create an account</button>
        </p>
      </div>

      <!-- ── REGISTER PANEL ── -->
      <div id="auth-panel-register" class="auth-panel" style="display:none">
        <div class="auth-panel-intro">
          <h2 class="auth-panel-title">Join Trove</h2>
          <p class="auth-panel-sub">Create your free account today</p>
        </div>

        <div class="auth-field">
          <div class="auth-field-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </div>
          <input type="text" id="reg-name" class="auth-input" placeholder="Full name" autocomplete="name">
        </div>

        <div class="auth-field">
          <div class="auth-field-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
          </div>
          <input type="email" id="reg-email" class="auth-input" placeholder="Email address" autocomplete="email">
        </div>

        <div class="auth-field">
          <div class="auth-phone-flag">🇳🇵 <span class="auth-phone-code">+977</span></div>
          <div class="auth-field-divider"></div>
          <input type="tel" id="reg-phone" class="auth-input" placeholder="Phone number (optional)" autocomplete="tel">
        </div>

        <div class="auth-field">
          <div class="auth-field-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          <input type="password" id="reg-password" class="auth-input" placeholder="Password (min. 6 chars)" autocomplete="new-password">
          <button type="button" class="auth-eye-btn" onclick="authTogglePw('reg-password',this)" tabindex="-1">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>

        <div class="auth-field">
          <div class="auth-field-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12l2 2 4-4"/><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          </div>
          <input type="password" id="reg-confirm" class="auth-input" placeholder="Confirm password" autocomplete="new-password">
          <button type="button" class="auth-eye-btn" onclick="authTogglePw('reg-confirm',this)" tabindex="-1">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>

        <div id="register-error" class="auth-error" style="display:none"></div>

        <button class="auth-submit-btn" id="register-submit-btn" onclick="authRegister()">
          <span>Create Account</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>

        <p class="auth-switch-row">
          Already have an account?
          <button type="button" class="auth-switch-link" onclick="authSwitchTab('login')">Log in</button>
        </p>
      </div>

      <!-- ── SUCCESS ── -->
      <div id="auth-panel-success" class="auth-panel auth-success-panel" style="display:none">
        <div class="auth-success-icon">✓</div>
        <h3 id="auth-success-title" class="auth-success-title">You're in!</h3>
        <p id="auth-success-msg" class="auth-success-msg">Redirecting…</p>
        <div class="auth-progress-track">
          <div id="auth-success-bar" class="auth-progress-fill"></div>
        </div>
      </div>

    </div>
  </div>`;

  document.body.insertAdjacentHTML('beforeend', modalHTML);

  // ── Styles ───────────────────────────────────────────────
  const style = document.createElement('style');
  style.textContent = `
    /* ══ Card ══════════════════════════════════════════════ */
    .auth-card {
      position: relative;
      width: 100%;
      max-width: 420px;
      background: var(--bg-card);
      border: 1px solid rgba(255,255,255,0.07);
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(16,185,129,0.06);
      animation: authCardIn 0.3s cubic-bezier(0.34,1.56,0.64,1);
    }
    @keyframes authCardIn {
      from { opacity:0; transform: scale(0.92) translateY(20px); }
      to   { opacity:1; transform: scale(1)    translateY(0);    }
    }

    /* ══ Brand header ═══════════════════════════════════════ */
    .auth-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 20px 24px 16px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      background: linear-gradient(135deg, rgba(16,185,129,0.06) 0%, rgba(59,130,246,0.04) 100%);
    }
    .auth-brand-logo { font-size: 1.3rem; }
    .auth-brand-name {
      font-family: 'Outfit', sans-serif;
      font-size: 1.1rem;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.02em;
      flex: 1;
    }
    .auth-brand-dot { color: var(--accent-green); }
    .auth-x-btn {
      width: 30px; height: 30px; border-radius: 50%;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.08);
      color: var(--text-muted);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; transition: all 0.18s;
    }
    .auth-x-btn:hover { background: rgba(244,63,94,0.12); border-color: rgba(244,63,94,0.3); color: #f43f5e; }

    /* ══ Pill tab switcher ══════════════════════════════════ */
    .auth-tabs-wrap { padding: 16px 24px 0; }
    .auth-tabs-pill {
      position: relative;
      display: flex;
      background: var(--bg-secondary);
      border: 1px solid rgba(255,255,255,0.07);
      border-radius: 12px;
      padding: 4px;
    }
    .auth-tab-slider {
      position: absolute;
      top: 4px; left: 4px;
      width: calc(50% - 4px);
      height: calc(100% - 8px);
      background: linear-gradient(135deg, var(--accent-green), #059669);
      border-radius: 8px;
      transition: transform 0.25s cubic-bezier(0.4,0,0.2,1);
      box-shadow: 0 2px 8px rgba(16,185,129,0.35);
    }
    .auth-tab-slider.right { transform: translateX(100%); }
    .auth-tab-btn {
      position: relative; z-index: 1;
      flex: 1; padding: 9px 0;
      background: none; border: none;
      font-size: 0.88rem; font-weight: 600;
      color: var(--text-muted);
      cursor: pointer; border-radius: 8px;
      transition: color 0.2s;
    }
    .auth-tab-btn.active { color: #fff; }

    /* ══ Panel ══════════════════════════════════════════════ */
    .auth-panel { padding: 22px 24px 26px; }

    .auth-panel-intro { margin-bottom: 20px; }
    .auth-panel-title {
      font-family: 'Outfit', sans-serif;
      font-size: 1.45rem;
      font-weight: 800;
      color: var(--text-primary);
      margin-bottom: 4px;
      letter-spacing: -0.02em;
    }
    .auth-panel-sub { font-size: 0.85rem; color: var(--text-muted); }

    /* ══ Input field ════════════════════════════════════════ */
    .auth-field {
      display: flex;
      align-items: center;
      background: var(--bg-secondary);
      border: 1.5px solid rgba(255,255,255,0.07);
      border-radius: 11px;
      margin-bottom: 10px;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .auth-field:focus-within {
      border-color: var(--accent-green);
      box-shadow: 0 0 0 3px rgba(16,185,129,0.1);
    }
    .auth-field-icon {
      width: 44px; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      color: var(--text-muted);
    }
    .auth-phone-flag {
      display: flex; align-items: center; gap: 5px;
      padding: 0 10px 0 14px;
      font-size: 0.82rem; color: var(--text-secondary);
      white-space: nowrap; flex-shrink: 0;
    }
    .auth-phone-code { font-size: 0.8rem; }
    .auth-field-divider {
      width: 1px; height: 20px;
      background: rgba(255,255,255,0.08);
      margin-right: 10px; flex-shrink: 0;
    }
    .auth-input {
      flex: 1;
      background: transparent; border: none; outline: none;
      padding: 13px 10px 13px 0;
      font-size: 0.9rem;
      color: var(--text-primary);
      font-family: 'Inter', sans-serif;
    }
    .auth-input::placeholder { color: var(--text-muted); font-size: 0.88rem; }
    .auth-eye-btn {
      background: none; border: none;
      padding: 0 13px;
      color: var(--text-muted); cursor: pointer;
      display: flex; align-items: center;
      transition: color 0.18s;
    }
    .auth-eye-btn:hover { color: var(--text-secondary); }

    /* ══ Error ══════════════════════════════════════════════ */
    .auth-error {
      display: flex; align-items: flex-start; gap: 8px;
      padding: 10px 13px;
      background: rgba(244,63,94,0.08);
      border: 1px solid rgba(244,63,94,0.2);
      border-radius: 9px;
      font-size: 0.82rem; color: #f87171;
      margin-bottom: 12px; line-height: 1.5;
    }

    /* ══ Forgot row ══════════════════════════════════════════ */
    .auth-forgot-row { text-align: right; margin-bottom: 14px; margin-top: -2px; }
    .auth-forgot-btn {
      background: none; border: none;
      font-size: 0.8rem; color: var(--text-muted);
      cursor: pointer; transition: color 0.18s;
    }
    .auth-forgot-btn:hover { color: var(--accent-green); }

    /* ══ Submit button ══════════════════════════════════════ */
    .auth-submit-btn {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      width: 100%; padding: 13px 20px;
      background: linear-gradient(135deg, #10b981, #059669);
      color: #fff;
      border: none; border-radius: 11px;
      font-size: 0.95rem; font-weight: 700;
      font-family: 'Outfit', sans-serif;
      cursor: pointer; margin-bottom: 18px;
      box-shadow: 0 4px 16px rgba(16,185,129,0.3);
      transition: opacity 0.18s, transform 0.15s, box-shadow 0.18s;
    }
    .auth-submit-btn:hover {
      opacity: 0.92;
      transform: translateY(-1px);
      box-shadow: 0 6px 22px rgba(16,185,129,0.4);
    }
    .auth-submit-btn:active { transform: translateY(0); box-shadow: 0 2px 10px rgba(16,185,129,0.25); }
    .auth-submit-btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; box-shadow: none; }

    /* ══ Switch row ══════════════════════════════════════════ */
    .auth-switch-row {
      text-align: center;
      font-size: 0.83rem; color: var(--text-muted);
      padding-top: 14px;
      border-top: 1px solid rgba(255,255,255,0.06);
    }
    .auth-switch-link {
      background: none; border: none;
      color: var(--accent-green); font-size: 0.83rem; font-weight: 700;
      cursor: pointer; margin-left: 4px;
      transition: opacity 0.18s;
    }
    .auth-switch-link:hover { opacity: 0.8; }

    /* ══ Success state ══════════════════════════════════════ */
    .auth-success-panel { text-align: center; padding: 40px 24px 36px; }
    .auth-success-icon {
      width: 64px; height: 64px; border-radius: 50%;
      background: linear-gradient(135deg, #10b981, #059669);
      color: #fff; font-size: 1.8rem; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 18px;
      box-shadow: 0 8px 24px rgba(16,185,129,0.4);
      animation: authSuccessPop 0.5s cubic-bezier(0.34,1.56,0.64,1);
    }
    @keyframes authSuccessPop {
      from { transform: scale(0); opacity: 0; }
      to   { transform: scale(1); opacity: 1; }
    }
    .auth-success-title {
      font-family: 'Outfit', sans-serif;
      font-size: 1.4rem; font-weight: 800;
      color: var(--text-primary); margin-bottom: 6px;
    }
    .auth-success-msg { font-size: 0.88rem; color: var(--text-muted); margin-bottom: 24px; }
    .auth-progress-track {
      width: 100%; height: 3px;
      background: rgba(255,255,255,0.07); border-radius: 2px; overflow: hidden;
    }
    .auth-progress-fill {
      height: 100%; width: 0%;
      background: linear-gradient(90deg, var(--accent-green), var(--accent-blue));
      border-radius: 2px;
      transition: width 1.4s ease;
    }

    /* ══ Navbar profile ═════════════════════════════════════ */
    .nav-profile-wrap { position: relative; display: flex; align-items: center; }
    .nav-profile-btn {
      background: none; border: none; cursor: pointer; padding: 0;
      display: flex; align-items: center; gap: 8px;
    }
    .nav-avatar {
      width: 34px; height: 34px; border-radius: 50%;
      background: linear-gradient(135deg, #10b981, #3b82f6);
      color: #fff; font-weight: 700; font-size: 0.88rem;
      display: flex; align-items: center; justify-content: center;
      border: 2px solid rgba(16,185,129,0.3); box-sizing: border-box;
      box-shadow: 0 2px 8px rgba(16,185,129,0.2);
      transition: transform 0.18s;
    }
    .nav-profile-btn:hover .nav-avatar { transform: scale(1.06); }
    .nav-profile-name {
      font-size: 0.85rem; font-weight: 600; color: var(--text-primary);
      max-width: 90px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .profile-dropdown {
      position: absolute; top: calc(100% + 10px); right: 0;
      width: 224px;
      background: var(--bg-card);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 14px;
      box-shadow: 0 16px 40px rgba(0,0,0,0.4);
      padding: 10px 0; opacity: 0; visibility: hidden;
      transform: translateY(8px); transition: all 0.2s; z-index: 1000;
    }
    .profile-dropdown.show { opacity: 1; visibility: visible; transform: translateY(0); }
    .pd-header { padding: 10px 16px 12px; border-bottom: 1px solid rgba(255,255,255,0.06); margin-bottom: 6px; }
    .pd-avatar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
    .pd-avatar-lg {
      width: 36px; height: 36px; border-radius: 50%;
      background: linear-gradient(135deg, #10b981, #3b82f6);
      color: #fff; font-weight: 700; font-size: 0.95rem;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .pd-name { font-size: 0.9rem; font-weight: 700; color: var(--text-primary); }
    .pd-email { font-size: 0.75rem; color: var(--text-muted); word-break: break-all; margin-top: 1px; }
    .pd-phone { font-size: 0.75rem; color: var(--text-muted); margin-top: 6px; }
    .pd-status-badge {
      display: inline-flex; align-items: center; gap: 4px;
      margin-top: 8px;
      padding: 3px 8px;
      background: rgba(16,185,129,0.1);
      border: 1px solid rgba(16,185,129,0.2);
      border-radius: 99px;
      font-size: 0.68rem; font-weight: 600;
      color: var(--accent-green); letter-spacing: 0.04em;
    }
    .pd-links a, .pd-logout {
      display: block; width: 100%; text-align: left; background: none; border: none;
      padding: 8px 16px; font-size: 0.86rem; color: var(--text-secondary);
      text-decoration: none; cursor: pointer; transition: background 0.15s, color 0.15s;
    }
    .pd-links a:hover { background: rgba(255,255,255,0.04); color: var(--text-primary); }
    .pd-logout { border-top: 1px solid rgba(255,255,255,0.06); margin-top: 6px; color: #f87171; }
    .pd-logout:hover { background: rgba(244,63,94,0.07); }

    .nav-login-btn {
      border: 1px solid rgba(255,255,255,0.1) !important;
      color: var(--text-primary) !important;
      transition: background 0.18s, border-color 0.18s, color 0.18s !important;
    }
    .nav-login-btn:hover {
      background: rgba(16,185,129,0.08) !important;
      border-color: rgba(16,185,129,0.4) !important;
      color: var(--accent-green) !important;
    }

    @keyframes spin { to { transform: rotate(360deg); } }
  `;
  document.head.appendChild(style);

  // ── Firebase (SDKs loaded via <script> tags in HTML) ─────
  const firebaseConfig = {
    apiKey: "AIzaSyBF17pgEfpnQOfKdRgnf3ypv2ElP29ZMGE",
    authDomain: "directory-5f7ae.firebaseapp.com",
    projectId: "directory-5f7ae",
    storageBucket: "directory-5f7ae.firebasestorage.app",
    messagingSenderId: "995245232571",
    appId: "1:995245232571:web:f5517d1d1c760cf7d9349e"
  };

  let fbAuth, fbDb;

  const _fbApp = firebase.apps.length ? firebase.apps[0] : firebase.initializeApp(firebaseConfig);
  fbAuth = firebase.auth();
  fbDb   = _fbApp.firestore();
  window.db = fbDb;
  fbAuth.onAuthStateChanged(user => user ? loadUserProfile(user) : (clearUserSession(), syncAuthUI(null)));

  // ── State ────────────────────────────────────────────────
  let pendingModal = null;
  let currentUserProfile = null;

  function isVerified() { return !!currentUserProfile; }

  function clearUserSession() {
    currentUserProfile = null;
    sessionStorage.removeItem('trove_verified');
    sessionStorage.removeItem('trove_user_email');
  }

  async function loadUserProfile(user) {
    let profile = { uid: user.uid, email: user.email, name: user.displayName || '', phone: '' };
    try {
      if (fbDb) {
        const doc = await fbDb.collection('users').doc(user.uid).get();
        if (doc.exists) Object.assign(profile, doc.data());
      }
    } catch (_) {}
    currentUserProfile = profile;
    sessionStorage.setItem('trove_verified', 'true');
    if (profile.email) sessionStorage.setItem('trove_user_email', profile.email);
    syncAuthUI(profile);
    if (pendingModal) {
      const t = pendingModal; pendingModal = null;
      setTimeout(() => openModal(t), 400);
    }
  }

  // ── Navbar UI ─────────────────────────────────────────────
  function syncAuthUI(profile) {
    const navActions = document.querySelector('.nav-actions');
    if (!navActions) return;
    document.getElementById('nav-profile-wrap')?.remove();
    document.getElementById('nav-login-btn')?.remove();

    if (!profile) {
      navActions.insertAdjacentHTML('beforeend',
        `<button id="nav-login-btn" class="btn btn-ghost btn-sm nav-login-btn" onclick="window.openLoginModal()">Login / Sign Up</button>`);
      return;
    }

    const initial     = (profile.name || profile.email || 'U').charAt(0).toUpperCase();
    const displayName = profile.name || profile.email.split('@')[0];
    const phoneRow    = profile.phone ? `<div class="pd-phone">📞 +977 ${escapeHtml(profile.phone)}</div>` : '';

    navActions.insertAdjacentHTML('beforeend', `
      <div class="nav-profile-wrap" id="nav-profile-wrap">
        <button class="nav-profile-btn" id="nav-profile-trigger" aria-label="User menu">
          <div class="nav-avatar">${initial}</div>
          <span class="nav-profile-name">${escapeHtml(displayName)}</span>
        </button>
        <div class="profile-dropdown" id="profile-dropdown">
          <div class="pd-header">
            <div class="pd-avatar-row">
              <div class="pd-avatar-lg">${initial}</div>
              <div>
                <div class="pd-name">${escapeHtml(profile.name || displayName)}</div>
                <div class="pd-email">${escapeHtml(profile.email)}</div>
              </div>
            </div>
            ${phoneRow}
            <div class="pd-status-badge">✔ Verified Member</div>
          </div>
          <div class="pd-links">
            <a href="marketplace.html">🛍️ My Listings</a>
            <a href="events.html">🏔️ My Events</a>
          </div>
          <button class="pd-logout" onclick="window.troveLogout()">Sign Out</button>
        </div>
      </div>`);

    const trigger  = document.getElementById('nav-profile-trigger');
    const dropdown = document.getElementById('profile-dropdown');
    trigger?.addEventListener('click', e => { e.stopPropagation(); dropdown.classList.toggle('show'); });
    document.addEventListener('click', () => dropdown?.classList.remove('show'));
  }

  // ── Expose current user to other scripts ──────────────────
  window.getTroveUser = function () { return currentUserProfile; };

  // ── Public API ────────────────────────────────────────────
  window.openLoginModal = function () {
    if (isVerified()) return;
    pendingModal = null;
    authSwitchTab('login');
    openModal('auth-modal');
    setTimeout(() => document.getElementById('login-email')?.focus(), 300);
  };

  window.requireVerification = function (targetModalId) {
    if (isVerified()) { openModal(targetModalId); return; }
    pendingModal = targetModalId;
    authSwitchTab('login');
    openModal('auth-modal');
    setTimeout(() => document.getElementById('login-email')?.focus(), 300);
  };

  window.troveLogout = function () {
    fbAuth?.signOut();
    clearUserSession();
    syncAuthUI(null);
    showToast('Signed out successfully', 'info');
  };

  document.getElementById('auth-close-btn').addEventListener('click', () => {
    closeModal('auth-modal');
    pendingModal = null;
    clearForms();
  });

  document.getElementById('auth-modal').addEventListener('click', e => {
    if (e.target === e.currentTarget) { closeModal('auth-modal'); pendingModal = null; clearForms(); }
  });

  // ── Tab switch ────────────────────────────────────────────
  window.authSwitchTab = function (tab) {
    const isLogin = tab === 'login';
    document.getElementById('auth-panel-login').style.display    = isLogin ? '' : 'none';
    document.getElementById('auth-panel-register').style.display = isLogin ? 'none' : '';
    document.getElementById('auth-panel-success').style.display  = 'none';
    document.getElementById('tab-login').classList.toggle('active', isLogin);
    document.getElementById('tab-register').classList.toggle('active', !isLogin);
    document.getElementById('auth-tab-slider').classList.toggle('right', !isLogin);
    document.getElementById('login-error').style.display    = 'none';
    document.getElementById('register-error').style.display = 'none';
  };

  // ── Password eye toggle ───────────────────────────────────
  window.authTogglePw = function (id, btn) {
    const input = document.getElementById(id);
    if (!input) return;
    const hide = input.type === 'password';
    input.type = hide ? 'text' : 'password';
    btn.innerHTML = hide
      ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
      : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
  };

  // ── Login ─────────────────────────────────────────────────
  window.authLogin = function () {
    hideErr('login');
    const email    = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showErr('login', 'Please enter a valid email address.');
    if (!password) return showErr('login', 'Please enter your password.');

    if (!fbAuth) return;

    setBusy('login-submit-btn', true, 'Signing in…');

    // Safety timeout — reset button if Firebase never responds
    const loginTimeout = setTimeout(() => {
      setBusy('login-submit-btn', false, 'Log In');
      showErr('login', 'Request timed out. Check your internet connection and try again.');
    }, 10000);

    try {
      fbAuth.signInWithEmailAndPassword(email, password)
        .then(c => loadUserProfile(c.user).then(() => c.user))
        .then(u => { clearTimeout(loginTimeout); showSuccess('Welcome back!', `Signed in as ${u.email}`); })
        .catch(e => {
          clearTimeout(loginTimeout);
          setBusy('login-submit-btn', false, 'Log In');
          showErr('login', friendlyErr(e.code));
        });
    } catch (e) {
      clearTimeout(loginTimeout);
      setBusy('login-submit-btn', false, 'Log In');
      showErr('login', 'Authentication error. Please refresh and try again.');
    }
  };

  // ── Register ──────────────────────────────────────────────
  window.authRegister = function () {
    hideErr('register');
    const name     = document.getElementById('reg-name').value.trim();
    const email    = document.getElementById('reg-email').value.trim();
    const phone    = document.getElementById('reg-phone').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm  = document.getElementById('reg-confirm').value;

    if (!name)                                                   return showErr('register', 'Please enter your full name.');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))   return showErr('register', 'Please enter a valid email address.');
    if (password.length < 6)                                     return showErr('register', 'Password must be at least 6 characters.');
    if (password !== confirm)                                    return showErr('register', 'Passwords do not match.');

    if (!fbAuth) return;

    setBusy('register-submit-btn', true, 'Creating account…');

    const registerTimeout = setTimeout(() => {
      setBusy('register-submit-btn', false, 'Create Account');
      showErr('register', 'Request timed out. Check your internet connection and try again.');
    }, 10000);

    try {
      fbAuth.createUserWithEmailAndPassword(email, password)
        .then(c => {
          const u = c.user;
          return Promise.all([
            u.updateProfile({ displayName: name }),
            fbDb?.collection('users').doc(u.uid).set({ name, email, phone: phone||'', uid: u.uid, createdAt: new Date().toISOString() })
          ]).then(() => {
            currentUserProfile = { uid: u.uid, name, email, phone: phone||'' };
            sessionStorage.setItem('trove_verified', 'true');
            sessionStorage.setItem('trove_user_email', email);
            syncAuthUI(currentUserProfile);
          });
        })
        .then(() => { clearTimeout(registerTimeout); showSuccess('Account Created!', `Welcome to Trove, ${name}!`); })
        .catch(e => {
          clearTimeout(registerTimeout);
          setBusy('register-submit-btn', false, 'Create Account');
          showErr('register', friendlyErr(e.code));
        });
    } catch (e) {
      clearTimeout(registerTimeout);
      setBusy('register-submit-btn', false, 'Create Account');
      showErr('register', 'Authentication error. Please refresh and try again.');
    }
  };

  // ── Forgot password ───────────────────────────────────────
  window.authForgotPassword = function () {
    const email = document.getElementById('login-email').value.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return showErr('login', 'Enter your email above first, then click Forgot password.');
    fbAuth.sendPasswordResetEmail(email)
      .then(() => showToast('Password reset email sent!', 'success'))
      .catch(e => showErr('login', friendlyErr(e.code)));
  };

  // ── Success screen ────────────────────────────────────────
  function showSuccess(title, msg) {
    document.getElementById('auth-panel-login').style.display    = 'none';
    document.getElementById('auth-panel-register').style.display = 'none';
    document.getElementById('auth-panel-success').style.display  = '';
    document.getElementById('auth-success-title').textContent = title;
    document.getElementById('auth-success-msg').textContent   = msg;
    setTimeout(() => { document.getElementById('auth-success-bar').style.width = '100%'; }, 80);
    setTimeout(() => {
      closeModal('auth-modal');
      clearForms();
      if (pendingModal) { const t = pendingModal; pendingModal = null; setTimeout(() => openModal(t), 200); }
      else showToast(title, 'success');
    }, 1800);
  }

  // ── Helpers ───────────────────────────────────────────────
  function showErr(panel, msg) {
    const el = document.getElementById(`${panel}-error`);
    if (el) { el.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" style="flex-shrink:0;margin-top:1px"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span>${msg}</span>`; el.style.display = 'flex'; }
  }
  function hideErr(panel) {
    const el = document.getElementById(`${panel}-error`);
    if (el) el.style.display = 'none';
  }

  function setBusy(id, busy, label) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.disabled = busy;
    btn.innerHTML = busy
      ? `<span style="display:inline-block;width:13px;height:13px;border:2px solid rgba(255,255,255,0.35);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite"></span><span>${label}</span>`
      : `<span>${label}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
  }

  function clearForms() {
    ['login-email','login-password','reg-name','reg-email','reg-phone','reg-password','reg-confirm']
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    const bar = document.getElementById('auth-success-bar');
    if (bar) bar.style.width = '0%';
    authSwitchTab('login');
    setBusy('login-submit-btn',    false, 'Log In');
    setBusy('register-submit-btn', false, 'Create Account');
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function friendlyErr(code) {
    return ({
      'auth/invalid-email':          'Invalid email address.',
      'auth/user-not-found':         'No account found with this email.',
      'auth/wrong-password':         'Incorrect password. Try again.',
      'auth/invalid-credential':     'Incorrect email or password.',
      'auth/email-already-in-use':   'An account with this email already exists.',
      'auth/weak-password':          'Password must be at least 6 characters.',
      'auth/too-many-requests':      'Too many attempts. Please wait and try again.',
      'auth/network-request-failed': 'Network error. Check your connection.',
      'auth/user-disabled':          'This account has been disabled.',
    })[code] || 'Something went wrong. Please try again.';
  }

  // ── Enter key ─────────────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const modal = document.getElementById('auth-modal');
    if (!modal?.classList.contains('open')) return;
    if (document.getElementById('auth-panel-login').style.display !== 'none') authLogin();
    else if (document.getElementById('auth-panel-register').style.display !== 'none') authRegister();
  });

  // Initial state
  setTimeout(() => syncAuthUI(null), 200);

})();
