/**
 * pages/account.js
 * Espace client Hax-ISA — ordres, profil, sécurité, favoris
 */
'use strict';

const AccountPage = (() => {

  const PLACEHOLDER = '../assets/images/placeholder-car.svg';

  const STATUS_STEPS = {
    in_attesa:      { step: 1, label: 'In Attesa' },
    validata:       { step: 2, label: 'Validata' },
    in_lavorazione: { step: 3, label: 'In Lavorazione' },
    consegnata:     { step: 4, label: 'Consegnata' },
    rifiutata:      { step: -1, label: 'Rifiutata' },
    annullata:      { step: -1, label: 'Annullata' },
  };

  const TIMELINE_STEPS = [
    { key: 'in_attesa',      icon: '📋', label: 'Ricevuto' },
    { key: 'validata',       icon: '✅', label: 'Validato' },
    { key: 'in_lavorazione', icon: '🔧', label: 'Preparazione' },
    { key: 'consegnata',     icon: '🚗', label: 'Consegnato' },
  ];

  // ============================================================
  // INIT
  // ============================================================
  function init() {
    // Proteggere la pagina — redirect al login se non autenticato
    if (!AuthPage.requireAuth(true)) return;

    const user = Storage.getUser();
    if (!user) return;

    // Banner email non verificata
    if (user.emailVerificata === false) {
      const existing = document.getElementById('email-unverified-banner');
      if (!existing) {
        const banner = document.createElement('div');
        banner.id = 'email-unverified-banner';
        banner.style.cssText = 'background:rgba(234,179,8,0.12);border:1px solid rgba(234,179,8,0.4);border-radius:var(--radius-lg);padding:var(--space-4) var(--space-5);margin-bottom:var(--space-6);display:flex;align-items:center;justify-content:space-between;gap:var(--space-4);flex-wrap:wrap';
        banner.innerHTML = `
          <span>⚠️ La tua email non è ancora verificata.</span>
          <a href="verify-email.html?email=${encodeURIComponent(user.email || '')}"
            style="background:rgba(234,179,8,0.2);border:1px solid rgba(234,179,8,0.5);
            color:inherit;padding:6px 14px;border-radius:var(--radius-md);
            font-size:var(--text-sm);font-weight:600;text-decoration:none;white-space:nowrap">
            Verifica ora →
          </a>`;
        const container = document.getElementById('account-content') || document.querySelector('main #main-content') || document.querySelector('main');
        if (container) container.prepend(banner);
      }
    }

    // Aggiornare sidebar
    const av = document.getElementById('account-avatar');
    const nm = document.getElementById('account-name');
    const em = document.getElementById('account-email');
    if (av) av.textContent = ((user.nome?.[0]||'U') + (user.cognome?.[0]||'')).toUpperCase();
    if (nm) nm.textContent = `${user.nome || ''} ${user.cognome || ''}`.trim();
    if (em) em.textContent = user.email || '';

    // Preriempire form profilo
    const fields = { 'prof-nome': user.nome, 'prof-cognome': user.cognome, 'prof-email': user.email, 'prof-telefono': user.telefono, 'prof-indirizzo': user.indirizzoResidenza?.via, 'prof-cap': user.indirizzoResidenza?.cap, 'prof-citta': user.indirizzoResidenza?.citta };
    Object.entries(fields).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el && val) el.value = val;
    });

    // Caricare ordini
    loadOrders();
  }

  // ============================================================
  // NAVIGAZIONE PANNELLI
  // ============================================================
  function showPanel(panel, navEl) {
    document.querySelectorAll('.account-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.account-nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById(`panel-${panel}`)?.classList.add('active');
    navEl?.classList.add('active');

    if (panel === 'orders')    loadOrders();
    if (panel === 'favorites') loadFavorites();
  }

  // ============================================================
  // ORDINI
  // ============================================================
  async function loadOrders() {
    const container = document.getElementById('orders-list');
    if (!container) return;
    container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--color-text-muted)"><div class="spinner"></div><p style="margin-top:12px">Caricamento ordini...</p></div>';

    try {
      const user   = Storage.getUser();
      const email  = encodeURIComponent(user?.email || '');
      const result = await API.get(`/orders/customer/${email}`);
      // L'API restituisce { success, data, message } — normalizzare
      const orders = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : [];

      if (!orders.length) {
        container.innerHTML = `
          <div class="account-empty">
            <div class="account-empty__icon">📦</div>
            <h3 class="account-empty__title">Nessun ordine ancora</h3>
            <p style="margin-bottom:var(--space-5)">Inizia a sfogliare il catalogo per trovare la tua auto dei sogni.</p>
            <a href="catalogue.html" class="btn btn--primary">Scopri i Veicoli</a>
          </div>`;
        return;
      }

      container.innerHTML = orders.map(o => buildOrderCard(o)).join('');

    } catch (err) {
      // Demo: mostrare ordini da localStorage
      const demo = Storage.get('haxisa_demo_orders', []);
      if (demo.length) {
        container.innerHTML = demo.map(o => buildOrderCard(o)).join('');
      } else {
        container.innerHTML = `
          <div class="account-empty">
            <div class="account-empty__icon">📦</div>
            <h3 class="account-empty__title">Nessun ordine trovato</h3>
            <p>Gli ordini completati appariranno qui.</p>
          </div>`;
      }
    }
  }

  function buildOrderCard(order) {
    const stateInfo  = STATUS_STEPS[order.stato] || STATUS_STEPS.in_attesa;
    const currentStep = stateInfo.step;
    const isNegative  = currentStep === -1;

    const timelineHTML = isNegative
      ? `<div style="padding:var(--space-3) var(--space-6)">
           <span class="status-badge" style="background:var(--color-danger-bg);color:var(--color-danger);padding:6px 12px;border-radius:var(--radius-full);font-size:var(--text-sm);font-weight:600">
             ❌ Ordine ${stateInfo.label}
           </span>
         </div>`
      : `<div class="order-timeline">
           ${TIMELINE_STEPS.map((s, i) => {
             const stepNum = i + 1;
             const isDone    = stepNum < currentStep;
             const isCurrent = stepNum === currentStep;
             const cls = isDone ? 'done' : isCurrent ? 'current' : '';
             return `<div class="timeline-step ${cls}">
               <div class="timeline-dot">${isDone ? '✓' : s.icon}</div>
               <div class="timeline-label">${s.label}</div>
             </div>`;
           }).join('')}
         </div>`;

    const vehicle = order.vehicleSnapshot || {};
    const isCash  = order.paymentMode === 'cash';

    return `
      <div class="order-card">
        <div class="order-card__header">
          <div>
            <span class="order-card__id">${order.orderId || '—'}</span>
            <div class="order-card__date">📅 ${Helpers.formatDate(order.createdAt)}</div>
          </div>
          <span class="badge badge--${order.stato === 'consegnata' ? 'success' : order.stato === 'in_attesa' ? 'warning' : order.stato === 'validata' ? 'info' : 'danger'}"
                style="padding:4px 12px;border-radius:20px;font-size:11px;font-weight:700;text-transform:uppercase">
            ${stateInfo.label}
          </span>
        </div>
        <div class="order-card__body">
          <img src="${PLACEHOLDER}" alt="${vehicle.marca} ${vehicle.modello}" class="order-card__img"/>
          <div class="order-card__info">
            <p class="order-card__vehicle">${vehicle.marca || '—'} ${vehicle.modello || ''}</p>
            <p class="order-card__specs">
              ${vehicle.anno ? `Anno ${vehicle.anno}` : ''}
              ${vehicle.tipo ? ` · ${vehicle.tipo === 'nuovo' ? '✨ Nuovo' : '🔍 Usato'}` : ''}
            </p>
            <p style="font-size:var(--text-xs);color:var(--color-text-muted);margin-top:4px">
              ${isCash ? '💵 Acquisto in contanti' : `💳 Finanziamento · ${order.credit?.duration || 36} mesi · ${(order.credit?.rate || 2.5).toFixed(1).replace('.',',')}% TAN`}
            </p>
          </div>
          <div class="order-card__price">
            <div class="order-card__amount">${Helpers.formatPrice(order.importoTotale)}</div>
            <div class="order-card__payment">
              ${isCash ? 'Importo totale' : `${Helpers.formatPrice(order.credit?.monthly || 0)}/mese`}
            </div>
          </div>
        </div>
        ${timelineHTML}
      </div>`;
  }

  // ============================================================
  // PREFERITI
  // ============================================================
  function loadFavorites() {
    const container = document.getElementById('favorites-list');
    if (!container) return;
    const favs = Storage.get('haxisa_favorites', []);
    if (!favs.length) {
      container.innerHTML = `
        <div class="account-empty">
          <div class="account-empty__icon">🤍</div>
          <h3 class="account-empty__title">Nessun preferito ancora</h3>
          <p style="margin-bottom:var(--space-5)">Clicca il cuore 🤍 su qualsiasi veicolo del catalogo per salvarlo qui.</p>
          <a href="catalogue.html" class="btn btn--primary">Sfoglia il Catalogo</a>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div class="vehicles-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--space-5)">
        ${favs.map(v => `
          <div class="vehicle-card" onclick="location.href='vehicle-detail.html?id=${v._id}'" style="cursor:pointer">
            <div class="vehicle-card__img-wrapper">
              <img src="${v.immagini?.[0] || PLACEHOLDER}" alt="${v.marca} ${v.modello}"
                   class="vehicle-card__img" onerror="this.src='${PLACEHOLDER}'"/>
              <div class="vehicle-card__badges">
                <span class="badge badge--${v.tipo === 'nuovo' ? 'success' : 'warning'}">${v.tipo}</span>
              </div>
              <button class="vehicle-card__wishlist active"
                onclick="event.stopPropagation();AccountPage.removeFavorite('${v._id}')">❤️</button>
            </div>
            <div class="vehicle-card__body">
              <p class="vehicle-card__brand">${v.marca}</p>
              <h3 class="vehicle-card__name">${v.modello}</h3>
              <div class="vehicle-card__footer">
                <div><span class="vehicle-card__price">${Helpers.formatPrice(v.prezzo)}</span></div>
                <span class="vehicle-card__cta">Scopri →</span>
              </div>
            </div>
          </div>`).join('')}
      </div>`;
  }

  function removeFavorite(id) {
    let favs = Storage.get('haxisa_favorites', []);
    favs = favs.filter(v => v._id !== id);
    Storage.set('haxisa_favorites', favs);
    loadFavorites();
    ToastComponent.show('Rimosso dai preferiti', 'info');
  }

  // ============================================================
  // SALVA PROFILO
  // ============================================================
  async function saveProfile() {
    const successEl = document.getElementById('profile-success');
    const errorEl   = document.getElementById('profile-error');
    if (successEl) successEl.classList.remove('show');
    if (errorEl)   errorEl.classList.remove('show');

    const user   = Storage.getUser();
    const userId = user?._id;
    if (!userId) return;

    const updates = {
      nome:     document.getElementById('prof-nome')?.value.trim(),
      cognome:  document.getElementById('prof-cognome')?.value.trim(),
      email:    document.getElementById('prof-email')?.value.trim(),
      telefono: document.getElementById('prof-telefono')?.value.trim(),
    };

    if (!updates.nome || !updates.cognome || !updates.email) {
      if (errorEl) { document.getElementById('profile-error-text').textContent = 'Nome, cognome ed email sono obbligatori'; errorEl.classList.add('show'); }
      return;
    }

    try {
      const result = await API.users.update(userId, updates);
      Storage.setUser({ ...user, ...updates });
      const nm = document.getElementById('account-name');
      if (nm) nm.textContent = `${updates.nome} ${updates.cognome}`;
      if (successEl) { document.getElementById('profile-success-text').textContent = 'Profilo aggiornato con successo!'; successEl.classList.add('show'); }
    } catch (err) {
      // Demo: aggiornare solo localmente
      Storage.setUser({ ...user, ...updates });
      if (successEl) { document.getElementById('profile-success-text').textContent = 'Profilo aggiornato (demo)'; successEl.classList.add('show'); }
    }
  }

  // ============================================================
  // CAMBIO PASSWORD
  // ============================================================
  async function changePassword() {
    const successEl = document.getElementById('pwd-success');
    const errorEl   = document.getElementById('pwd-error');
    if (successEl) successEl.classList.remove('show');
    if (errorEl)   errorEl.classList.remove('show');

    const current  = document.getElementById('pwd-current')?.value;
    const newPwd   = document.getElementById('pwd-new')?.value;
    const confirm  = document.getElementById('pwd-confirm')?.value;

    if (!current) { showPwdError('Inserisci la password attuale'); return; }
    if (!newPwd || newPwd.length < 8) { showPwdError('La nuova password deve avere almeno 8 caratteri'); return; }
    if (newPwd !== confirm) { showPwdError('Le password non coincidono'); return; }

    try {
      await API.put('/auth/password', { currentPassword: current, newPassword: newPwd });
      if (successEl) { document.getElementById('pwd-success-text').textContent = 'Password aggiornata con successo!'; successEl.classList.add('show'); }
      document.getElementById('pwd-current').value = '';
      document.getElementById('pwd-new').value     = '';
      document.getElementById('pwd-confirm').value = '';
    } catch (err) {
      showPwdError(err.status === 401 ? 'Password attuale non corretta' : 'Errore durante il cambio password');
    }

    function showPwdError(msg) {
      if (errorEl) { document.getElementById('pwd-error-text').textContent = msg; errorEl.classList.add('show'); }
    }
  }

  // ============================================================
  // UTILS
  // ============================================================
  function togglePwd(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.type  = input.type === 'password' ? 'text' : 'password';
    btn.textContent = input.type === 'password' ? '👁' : '🙈';
  }

  function logout() {
    if (window.AuthPage) AuthPage.logout();
    else {
      Storage.removeToken();
      Storage.removeUser();
      window.location.href = '../index.html';
    }
  }

  return {
    init, showPanel,
    loadOrders, loadFavorites, removeFavorite,
    saveProfile, changePassword,
    togglePwd, logout,
  };

})();

window.AccountPage = AccountPage;
