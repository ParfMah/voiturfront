/**
 * components/navbar.js
 * Composant Navbar Hax-ISA
 * Gère le rendu, le scroll effect, le menu mobile et la page active
 */

'use strict';

const NavbarComponent = (() => {

  // Structure des liens de navigation
  const NAV_LINKS = [
    { label: 'Home',       href: '/',                        page: 'home' },
    { label: 'Catalogo',   href: '/pages/catalogue.html',    page: 'catalogue',
      dropdown: [
        { label: 'Auto Nuove',  href: '/pages/catalogue.html?tipo=nuovo',  icon: '🏎️' },
        { label: 'Auto Usate',  href: '/pages/catalogue.html?tipo=usato',  icon: '🚗' },
      ]
    },
    { label: 'Chi Siamo',  href: '/pages/about.html',        page: 'about' },
    { label: 'Contatti',   href: '/pages/contact.html',      page: 'contact' },
  ];

  // Déterminer le chemin relatif correct selon la profondeur
  function resolveHref(href) {
    const depth = window.location.pathname.split('/').filter(Boolean).length;
    if (depth >= 2) {
      // On est dans /pages/ — corriger les href absolus
      if (href === '/') return '../index.html';
      if (href.startsWith('/pages/')) return href.replace('/pages/', '');
      return href;
    }
    if (href === '/') return 'index.html';
    return href;
  }

  // Construire le HTML de la navbar
  function buildNavbarHTML() {
    const currentPage = document.body.dataset.page || 'home';
    const depth = window.location.pathname.split('/').filter(Boolean).length;
    const logoPath = depth >= 2 ? '../assets/icons/logo-round.svg' : 'assets/icons/logo-round.svg';

    const dropdownItems = (items) => items.map(item => `
      <a href="${resolveHref(item.href)}" class="navbar__dropdown-item">
        <span>${item.icon}</span>
        <span>${item.label}</span>
      </a>
    `).join('');

    const desktopLinks = NAV_LINKS.map(link => {
      const isActive = link.page === currentPage ? 'active' : '';
      if (link.dropdown) {
        return `
          <div class="navbar__dropdown">
            <a href="${resolveHref(link.href)}" class="navbar__link ${isActive}" aria-haspopup="true">
              ${link.label}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </a>
            <div class="navbar__dropdown-menu" role="menu">
              ${dropdownItems(link.dropdown)}
            </div>
          </div>`;
      }
      return `<a href="${resolveHref(link.href)}" class="navbar__link ${isActive}">${link.label}</a>`;
    }).join('');

    const mobileLinks = NAV_LINKS.map(link => {
      const isActive = link.page === currentPage ? 'active' : '';
      const items = link.dropdown
        ? link.dropdown.map(d => `<a href="${resolveHref(d.href)}" class="navbar__mobile-link" style="padding-left:2rem;font-size:var(--text-sm)">${d.icon} ${d.label}</a>`).join('')
        : '';
      return `
        <a href="${resolveHref(link.href)}" class="navbar__mobile-link ${isActive}">${link.label}</a>
        ${items}`;
    }).join('');

    const homeHref = resolveHref('/');

    return `
      <a href="${homeHref}" class="navbar__logo" aria-label="Hax-ISA — Home">
        <img src="${logoPath}" alt="Hax-ISA" width="46" height="46"
             style="border-radius:50%;flex-shrink:0;filter:drop-shadow(0 2px 6px rgba(192,57,43,0.35))"
             onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"/>
        <div class="navbar__logo-icon" style="display:none">HAX</div>
        <div class="navbar__logo-text">
          <span class="navbar__logo-name">HAX-ISA</span>
          <span class="navbar__logo-tagline">International Sale of Automobiles</span>
        </div>
      </a>

      <nav class="navbar__nav" role="navigation" aria-label="Menu principale">
        ${desktopLinks}
      </nav>

      <div class="navbar__actions">
        <a href="tel:+390212345678" class="navbar__phone" aria-label="Chiama Hax-ISA">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.09 9.1a2 2 0 011.94-2.2h3a2 2 0 012 1.72 12.8 12.8 0 00.7 2.81 2 2 0 01-.45 2.11l-1.27 1.27a16 16 0 006.29 6.29l1.27-1.27a2 2 0 012.11-.45 12.8 12.8 0 002.81.7A2 2 0 0122 16.92z"/>
          </svg>
          +39 02 1234 5678
        </a>
        ${buildAuthButton(resolveHref)}
        <button class="navbar__burger" id="navbar-burger" aria-label="Apri menu" aria-expanded="false">
          <span class="navbar__burger-line"></span>
          <span class="navbar__burger-line"></span>
          <span class="navbar__burger-line"></span>
        </button>
      </div>

      <!-- Menu mobile -->
      <div class="navbar__mobile-menu" id="navbar-mobile-menu" aria-hidden="true" role="dialog">
        <nav class="navbar__mobile-nav">
          ${mobileLinks}
          <div class="navbar__mobile-separator"></div>
          <a href="tel:+390212345678" class="navbar__mobile-link">
            📞 +39 02 1234 5678
          </a>
          <a href="mailto:info@hax-isa.it" class="navbar__mobile-link">
            ✉️ info@hax-isa.it
          </a>
        </nav>
        <a href="${resolveHref('/pages/catalogue.html')}" class="navbar__mobile-cta">
          🚗 Sfoglia il Catalogo
        </a>
      </div>
    `;
  }

  // Costruisce il pulsante Auth (login o account) in base allo stato
  function buildAuthButton(resolveHref) {
    const user     = window.Storage?.getUser?.();
    const isLogged = window.Storage?.isLoggedIn?.();
    const loginHref   = resolveHref('/pages/login.html');
    const accountHref = resolveHref('/pages/account.html');

    if (isLogged && user) {
      const initials = ((user.nome?.[0]||'') + (user.cognome?.[0]||'')).toUpperCase() || 'U';
      return `
        <div class="navbar__user-menu" style="position:relative">
          <button class="navbar__user-btn" id="navbar-user-btn"
            onclick="NavbarComponent.toggleUserMenu()"
            style="display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px;
                   background:var(--color-primary-bg,rgba(192,57,43,.1));
                   border:1.5px solid rgba(192,57,43,.25);border-radius:9999px;
                   font-size:13px;font-weight:600;cursor:pointer;transition:all .2s;color:var(--color-primary,#c0392b)">
            <span style="width:26px;height:26px;border-radius:50%;background:var(--color-primary,#c0392b);
                         color:white;display:inline-flex;align-items:center;justify-content:center;
                         font-size:11px;font-weight:700;flex-shrink:0">${initials}</span>
            ${user.nome || 'Account'}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </button>
          <div id="navbar-user-dropdown"
            style="display:none;position:absolute;top:calc(100% + 8px);right:0;min-width:200px;
                   background:white;border:1px solid #e2e8f0;border-radius:12px;
                   box-shadow:0 10px 30px rgba(0,0,0,.12);padding:6px;z-index:500">
            <a href="${accountHref}"
               style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;
                      font-size:13px;color:#4a5568;transition:background .15s;text-decoration:none">
              👤 Il mio Account
            </a>
            <a href="${accountHref}?panel=orders"
               style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;
                      font-size:13px;color:#4a5568;transition:background .15s;text-decoration:none">
              📋 I miei Ordini
            </a>
            <div style="height:1px;background:#e2e8f0;margin:4px 8px"></div>
            <button onclick="NavbarComponent.logout()"
               style="width:100%;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:8px;
                      font-size:13px;color:#e74c3c;cursor:pointer;border:none;background:none;text-align:left">
              🚪 Esci
            </button>
          </div>
        </div>`;
    }

    return `
      <a href="${loginHref}" class="navbar__cta">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
        Accedi
      </a>`;
  }

  // Gestion du scroll — ajout classe .scrolled
  function initScrollEffect() {
    const header = document.getElementById('main-header');
    if (!header) return;

    const onScroll = () => {
      if (window.scrollY > 30) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // Appel initial
  }

  // Gestion du menu mobile
  function initMobileMenu() {
    const burger = document.getElementById('navbar-burger');
    const mobileMenu = document.getElementById('navbar-mobile-menu');
    if (!burger || !mobileMenu) return;

    let isOpen = false;

    burger.addEventListener('click', () => {
      isOpen = !isOpen;
      burger.classList.toggle('open', isOpen);
      mobileMenu.classList.toggle('open', isOpen);
      burger.setAttribute('aria-expanded', isOpen);
      mobileMenu.setAttribute('aria-hidden', !isOpen);
      // Bloquer le scroll body quand le menu est ouvert
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Fermer au clic sur un lien
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        isOpen = false;
        burger.classList.remove('open');
        mobileMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', false);
        mobileMenu.setAttribute('aria-hidden', true);
        document.body.style.overflow = '';
      });
    });

    // Fermer avec Echap
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) {
        isOpen = false;
        burger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
        burger.focus();
      }
    });
  }

  // Point d'entrée
  function init() {
    const navEl = document.getElementById('main-nav');
    if (!navEl) return;

    navEl.innerHTML = buildNavbarHTML();
    initScrollEffect();
    initMobileMenu();
  }

  function toggleUserMenu() {
    const dd = document.getElementById('navbar-user-dropdown');
    if (!dd) return;
    const isOpen = dd.style.display === 'block';
    dd.style.display = isOpen ? 'none' : 'block';
    if (!isOpen) {
      // Chiudere cliccando fuori
      setTimeout(() => {
        document.addEventListener('click', function closeDD(e) {
          if (!document.getElementById('navbar-user-btn')?.contains(e.target)) {
            dd.style.display = 'none';
            document.removeEventListener('click', closeDD);
          }
        });
      }, 10);
    }
  }

  function logout() {
    if (window.Storage) { window.Storage.removeToken(); window.Storage.removeUser(); }
    window.location.href = resolveHref('/');
  }

  return { init, toggleUserMenu, logout };

})();

window.NavbarComponent = NavbarComponent;
