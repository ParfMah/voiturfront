# Hax-ISA — Frontend

Site vitrine + boutique automobile en HTML/CSS/JavaScript vanilla (sans framework).

## Architecture

```
frontend/
├── index.html                  # Page d'accueil
├── css/
│   ├── variables.css           # Design tokens (couleurs, espacements...)
│   ├── reset.css               # Reset CSS
│   ├── global.css              # Styles globaux
│   ├── navbar.css / footer.css
│   ├── home.css / hero.css
│   ├── catalogue.css
│   ├── vehicle-detail.css
│   ├── checkout.css
│   ├── auth.css
│   └── ...
├── js/
│   ├── config.js               # ⚙️ Configuration (URL API, paramètres)
│   ├── main.js                 # Point d'entrée — init composants communs
│   ├── components/
│   │   ├── navbar.js           # Navigation responsive
│   │   ├── footer.js           # Pied de page
│   │   ├── toast.js            # Notifications
│   │   ├── modal.js            # Fenêtres modales
│   │   ├── loader.js           # Loader pleine page
│   │   └── credit-simulator.js # Widget simulateur crédit
│   ├── pages/
│   │   ├── home.js             # Page d'accueil (+ connexion API véhicules)
│   │   ├── catalogue.js        # Catalogue avec filtres (+ connexion API)
│   │   ├── vehicle-detail.js   # Fiche véhicule (+ connexion API)
│   │   ├── checkout.js         # Tunnel d'achat 5 étapes (+ connexion API)
│   │   ├── auth.js             # Login / inscription / reset password
│   │   ├── account.js          # Espace client
│   │   ├── confirmation.js     # Page de confirmation commande
│   │   └── contact.js          # Formulaire contact (appel API réel)
│   └── utils/
│       ├── api.js              # Client HTTP centralisé (fetch + JWT)
│       ├── storage.js          # Gestion localStorage (token, panier...)
│       └── helpers.js          # Fonctions utilitaires (formatage, validation...)
├── pages/                      # Pages HTML secondaires
├── admin/                      # Panel d'administration (admin.js + admin.css)
└── assets/                     # Images SVG placeholder + icônes logo
```

## Configuration rapide

Éditer **`js/config.js`** :

```javascript
api: {
  baseUrl: 'https://VOTRE-BACKEND.onrender.com',  // ← URL Render backend
  timeout: 10000,
},
```

## Stratégie API (affichage sans délai)

Toutes les pages affichent d'abord des **données de démo** (instantané) puis remplacent avec les données réelles de l'API en arrière-plan.

| Page | Comportement |
|------|-------------|
| `home.js` | Démo → `/vehicles/featured` → re-render hero + grille |
| `catalogue.js` | Spinner → `/vehicles?limit=200` → données réelles ou démo |
| `vehicle-detail.js` | ID MongoDB → API obligatoire / ID démo → démo + refresh silencieux |
| `checkout.js` | Démo immédiat → `/vehicles/:id` → re-render avec données réelles |
| `contact.js` | Appel réel `POST /contact` avec fallback gracieux |

## Panel Admin

URL : `/admin/index.html`

Fonctionnalités :
- Connexion admin (JWT)
- Gestion véhicules (CRUD + upload images Cloudinary)
- Gestion commandes (changement de statut + notifications WhatsApp + EmailJS)
- CMS contenu (textes du site)
- Statistiques dashboard

**À configurer dans `admin/index.html` :**
```javascript
emailjs.init('VOTRE_EMAILJS_PUBLIC_KEY');
```

**À configurer dans `admin/js/admin.js` :**
```javascript
const EMAILJS_SERVICE_ID  = 'VOTRE_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'VOTRE_TEMPLATE_ID';
```
→ Créer un compte sur [emailjs.com](https://www.emailjs.com) (gratuit — 200 emails/mois)

## Déploiement sur Render (Static Site)

### Option A — Render Static Site

1. **render.com** → New → **Static Site**
2. Connecter le repo GitHub
3. Paramètres :

| Champ | Valeur |
|-------|--------|
| **Name** | `hax-isa-frontend` |
| **Root Directory** | `frontend` |
| **Build Command** | *(vide)* |
| **Publish Directory** | `.` |

4. Après déploiement, copier l'URL (`https://hax-isa-frontend.onrender.com`) dans :
   - `js/config.js` → `api.baseUrl` (si pas déjà fait)
   - `backend/.env` → `CORS_ORIGINS` et `FRONTEND_URL`

### Option B — GitHub Pages

1. Repo GitHub → Settings → Pages → Source : `main / /frontend`
2. Mettre à jour `js/config.js` avec l'URL backend

### Option C — Hébergement quelconque (OVH, Netlify...)

Uploader le dossier `frontend/` tel quel — aucune dépendance de build.

## Variables de configuration

| Fichier | Variable | Description |
|---------|----------|-------------|
| `js/config.js` | `api.baseUrl` | URL du backend |
| `admin/index.html` | `emailjs.init(...)` | Clé publique EmailJS |
| `admin/js/admin.js` | `EMAILJS_SERVICE_ID` | Service EmailJS |
| `admin/js/admin.js` | `EMAILJS_TEMPLATE_ID` | Template EmailJS |
