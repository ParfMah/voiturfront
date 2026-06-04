/**
 * main.js
 * Point d'entrée principal de l'application Hax-ISA
 * Initialise tous les composants communs à chaque page
 */

'use strict';

// ============================================================
// INITIALISATION GLOBALE AU CHARGEMENT DU DOM
// ============================================================
document.addEventListener('DOMContentLoaded', () => {

  // 1. Initialiser la navbar (présente sur toutes les pages)
  if (window.NavbarComponent) {
    window.NavbarComponent.init();
  }

  // 2. Initialiser le footer (présent sur toutes les pages)
  if (window.FooterComponent) {
    window.FooterComponent.init();
  }

  // 3. Initialiser le gestionnaire de toast (notifications)
  if (window.ToastComponent) {
    window.ToastComponent.init();
  }

  // 4. Initialiser le modal global
  if (window.ModalComponent) {
    window.ModalComponent.init();
  }

  // 5. Masquer le loader de page une fois tout chargé
  if (window.LoaderComponent) {
    window.LoaderComponent.hide();
  }

  // 6. Détecter la page courante et initialiser le module correspondant
  const currentPage = document.body.dataset.page;
  initCurrentPage(currentPage);

  // 7. Activer les animations d'apparition au scroll
  initScrollAnimations();

  // 8. Gestion du bouton retour en haut
  initBackToTop();

});

// ============================================================
// INITIALISATION DE LA PAGE COURANTE
// ============================================================
/**
 * Détecte la page active et appelle le bon module d'initialisation
 * @param {string} page - Identifiant de la page (data-page)
 */
function initCurrentPage(page) {
  // Aggiornare navbar in base allo stato di autenticazione
  if (window.AuthPage?.updateNavbarForUser) {
    window.AuthPage.updateNavbarForUser();
  }

  const pageInitializers = {
    'home':           () => window.HomePage?.init(),
    'catalogue':      () => window.CataloguePage?.init(),
    'vehicle-detail': () => window.VehicleDetailPage?.init(),
    'checkout':       () => window.CheckoutPage?.init(),
    'confirmation':   () => window.ConfirmationPage?.init(),
    'about':          () => window.AboutPage?.init(),
    'contact':        () => window.ContactPage?.init(),
    'auth':           () => window.AuthPage?.init(),
    'account':        () => window.AccountPage?.init(),
  };

  if (page && pageInitializers[page]) {
    pageInitializers[page]();
  }
}

// ============================================================
// ANIMATIONS AU SCROLL (Intersection Observer)
// ============================================================
/**
 * Active les animations CSS sur les éléments avec [data-animate]
 * quand ils entrent dans le viewport
 */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll('[data-animate]');
  if (!animatedElements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        // Désobserver après animation pour économiser les ressources
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
  });

  animatedElements.forEach(el => observer.observe(el));
}

// ============================================================
// BOUTON RETOUR EN HAUT
// ============================================================
/**
 * Crée et gère un bouton "retour en haut de page"
 */
function initBackToTop() {
  // Créer le bouton dynamiquement
  const btn = document.createElement('button');
  btn.id = 'back-to-top';
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Torna su');
  btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
    <polyline points="18 15 12 9 6 15"></polyline>
  </svg>`;
  document.body.appendChild(btn);

  // Afficher/masquer selon position de scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  // Action au clic
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


// ============================================================
// CARICAMENTO CONTENUTI CMS
// ============================================================
async function loadCMSContent() {
  try {
    const BASE = HAX_CONFIG.api.baseUrl;
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 5000);

    const res = await fetch(`${BASE}/api/content`, {
      signal: controller.signal,
    });
    if (!res.ok) return;

    const data = await res.json();
    const map  = data?.data?.map || {};

    // Rendere disponibile globalmente
    window.CMS_CONTENT = map;

    // Aggiornare i valori nel DOM se presenti
    Object.entries(map).forEach(([key, value]) => {
      document.querySelectorAll(`[data-cms="${key}"]`).forEach(el => {
        el.textContent = value;
      });
    });
  } catch (e) {
    // CMS non disponibile — il sito usa i testi hardcodati come fallback
  }
}

/**
 * Restituisce un valore CMS con fallback hardcodato.
 * @param {string} key - Chiave CMS
 * @param {string} fallback - Valore se CMS non disponibile
 */
function getCMS(key, fallback = '') {
  return (window.CMS_CONTENT && window.CMS_CONTENT[key]) || fallback;
}
window.getCMS = getCMS;

// ============================================================
// VERIFICA STATO API — Banner discreto se offline
// ============================================================
async function checkAPIStatus() {
  // Non mostrare il banner sulle pagine admin
  if (document.body.classList.contains('admin-page')) return;

  // Timeout breve per non rallentare il caricamento
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), 4000);

  try {
    const baseUrl = HAX_CONFIG.api.baseUrl;
    // Usare /api/health se disponibile, altrimenti /api/vehicles?limit=1
    const res = await fetch(`${baseUrl}/api/health`, {
      signal: controller.signal,
      method: 'GET',
    });
    clearTimeout(tid);

    if (!res.ok) throw new Error('API non OK');

    // API raggiungibile — nessun banner
    console.info('[HAX-ISA] API online ✅');

  } catch (e) {
    clearTimeout(tid);
    // API non raggiungibile — mostrare banner discreto
    showDemoBanner();
  }
}

function showDemoBanner() {
  // Evitare duplicati
  if (document.getElementById('hax-demo-banner')) return;

  const banner = document.createElement('div');
  banner.id = 'hax-demo-banner';
  banner.style.cssText = [
    'position:fixed', 'bottom:72px', 'left:50%', 'transform:translateX(-50%)',
    'background:rgba(30,30,30,0.92)', 'color:#fff',
    'padding:10px 20px', 'border-radius:999px',
    'font-size:13px', 'font-weight:500',
    'z-index:9990', 'display:flex', 'align-items:center', 'gap:10px',
    'box-shadow:0 4px 20px rgba(0,0,0,0.3)',
    'backdrop-filter:blur(8px)',
    'animation:fadeIn 0.4s ease',
    'white-space:nowrap',
  ].join(';');
  banner.innerHTML = `
    <span>⚡</span>
    <span>Modalità demo — API non disponibile</span>
    <button onclick="this.parentElement.remove()" style="
      background:rgba(255,255,255,0.15);border:none;color:#fff;
      border-radius:50%;width:22px;height:22px;cursor:pointer;
      font-size:14px;line-height:1;flex-shrink:0;
    " aria-label="Chiudi">✕</button>
  `;

  document.body.appendChild(banner);

  // Auto-dismiss dopo 8 secondi
  setTimeout(() => banner?.remove(), 8000);
}

// ============================================================
// GESTION DES ERREURS GLOBALES
// ============================================================
window.addEventListener('error', (event) => {
  console.error('[HAX-ISA] Erreur globale:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('[HAX-ISA] Promesse rejetée:', event.reason);
});
