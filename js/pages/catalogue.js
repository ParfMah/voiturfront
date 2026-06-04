/**
 * pages/catalogue.js
 * Module catalogue Hax-ISA — filtres, recherche, tri, pagination, vues
 * v2 — Connexion réelle à l'API avec fallback démo
 */
'use strict';

const CataloguePage = (() => {

  // ============================================================
  // DONNÉES DE DÉMO — Fallback si API indisponible
  // ============================================================
  const DEMO_VEHICLES = [
    { _id:'v01', marca:'BMW',        modello:'Serie 5 520d xDrive',    tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:58900,  carburante:'Diesel',  cambio:'Automatico', potenza:'190 CV', colore:'Grigio', posti:5, categoria:'berlina',  immagini:[] },
    { _id:'v02', marca:'Mercedes',   modello:'GLC 300 4MATIC AMG',     tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:72400,  carburante:'Benzina', cambio:'Automatico', potenza:'258 CV', colore:'Bianco', posti:5, categoria:'suv',      immagini:[] },
    { _id:'v03', marca:'Audi',       modello:'A4 35 TDI S line',       tipo:'usato',  anno:2022, chilometri:38000, prezzo:34500,  carburante:'Diesel',  cambio:'Automatico', potenza:'163 CV', colore:'Nero',   posti:5, categoria:'berlina',  immagini:[], prezzoOld:38900 },
    { _id:'v04', marca:'Volkswagen', modello:'Golf 8 GTI',             tipo:'usato',  anno:2023, chilometri:12500, prezzo:39900,  carburante:'Benzina', cambio:'DSG',        potenza:'245 CV', colore:'Rosso',  posti:5, categoria:'berlina',  immagini:[], prezzoOld:43500 },
    { _id:'v05', marca:'Toyota',     modello:'RAV4 Hybrid GR Sport',   tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:47500,  carburante:'Ibrido',  cambio:'CVT',        potenza:'222 CV', colore:'Blu',    posti:5, categoria:'suv',      immagini:[] },
    { _id:'v06', marca:'Porsche',    modello:'Cayenne 3.0 V6',         tipo:'usato',  anno:2021, chilometri:54000, prezzo:69800,  carburante:'Benzina', cambio:'Automatico', potenza:'340 CV', colore:'Bianco', posti:5, categoria:'suv',      immagini:[], prezzoOld:78000 },
    { _id:'v07', marca:'Ford',       modello:'Mustang Mach-E GT',      tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:67900,  carburante:'Elettrico',cambio:'Automatico',potenza:'358 CV', colore:'Grigio', posti:5, categoria:'suv',      immagini:[] },
    { _id:'v08', marca:'BMW',        modello:'X5 xDrive40d M Sport',   tipo:'usato',  anno:2022, chilometri:28000, prezzo:74500,  carburante:'Diesel',  cambio:'Automatico', potenza:'340 CV', colore:'Nero',   posti:7, categoria:'suv',      immagini:[], prezzoOld:82000 },
    { _id:'v09', marca:'Audi',       modello:'Q7 55 TFSI quattro',     tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:91200,  carburante:'Benzina', cambio:'Automatico', potenza:'340 CV', colore:'Bianco', posti:7, categoria:'suv',      immagini:[] },
    { _id:'v10', marca:'Peugeot',    modello:'408 PHEV 225',           tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:42800,  carburante:'Ibrido',  cambio:'Automatico', potenza:'225 CV', colore:'Grigio', posti:5, categoria:'berlina',  immagini:[] },
    { _id:'v11', marca:'Renault',    modello:'Austral E-Tech 200',     tipo:'usato',  anno:2023, chilometri:18000, prezzo:32400,  carburante:'Ibrido',  cambio:'Automatico', potenza:'200 CV', colore:'Blu',    posti:5, categoria:'suv',      immagini:[] },
    { _id:'v12', marca:'Volvo',      modello:'XC60 T6 AWD Inscription',tipo:'usato',  anno:2022, chilometri:44000, prezzo:49900,  carburante:'Benzina', cambio:'Automatico', potenza:'310 CV', colore:'Grigio', posti:5, categoria:'suv',      immagini:[], prezzoOld:55000 },
    { _id:'v13', marca:'Tesla',      modello:'Model 3 Long Range AWD', tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:54990,  carburante:'Elettrico',cambio:'Automatico',potenza:'358 CV', colore:'Bianco', posti:5, categoria:'berlina',  immagini:[] },
    { _id:'v14', marca:'BMW',        modello:'320d xDrive M Sport',    tipo:'usato',  anno:2023, chilometri:21000, prezzo:44900,  carburante:'Diesel',  cambio:'Automatico', potenza:'190 CV', colore:'Blu',    posti:5, categoria:'berlina',  immagini:[], prezzoOld:48500 },
    { _id:'v15', marca:'Mercedes',   modello:'A 200 AMG Line',         tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:38900,  carburante:'Benzina', cambio:'Automatico', potenza:'163 CV', colore:'Rosso',  posti:5, categoria:'berlina',  immagini:[] },
    { _id:'v16', marca:'Kia',        modello:'EV6 GT 585 CV',          tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:62900,  carburante:'Elettrico',cambio:'Automatico',potenza:'585 CV', colore:'Nero',   posti:5, categoria:'suv',      immagini:[] },
    { _id:'v17', marca:'Alfa Romeo', modello:'Stelvio 2.0T Q4 Veloce', tipo:'usato', anno:2022, chilometri:31000, prezzo:46500,  carburante:'Benzina', cambio:'Automatico', potenza:'280 CV', colore:'Rosso',  posti:5, categoria:'suv',      immagini:[], prezzoOld:52000 },
    { _id:'v18', marca:'Volkswagen', modello:'ID.4 GTX 4MOTION',       tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:55900,  carburante:'Elettrico',cambio:'Automatico',potenza:'299 CV', colore:'Bianco', posti:5, categoria:'suv',      immagini:[] },
    { _id:'v19', marca:'Porsche',    modello:'Macan S',                tipo:'usato',  anno:2023, chilometri:9000,  prezzo:72900,  carburante:'Benzina', cambio:'Automatico', potenza:'265 CV', colore:'Grigio', posti:5, categoria:'suv',      immagini:[], prezzoOld:79500 },
    { _id:'v20', marca:'Skoda',      modello:'Octavia RS 245 Combi',   tipo:'usato',  anno:2022, chilometri:42000, prezzo:27900,  carburante:'Benzina', cambio:'DSG',        potenza:'245 CV', colore:'Grigio', posti:5, categoria:'familiare', immagini:[] },
    { _id:'v21', marca:'Hyundai',    modello:'IONIQ 5 N 650 CV',       tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:72900,  carburante:'Elettrico',cambio:'Automatico',potenza:'650 CV', colore:'Bianco', posti:5, categoria:'suv',      immagini:[] },
    { _id:'v22', marca:'Land Rover', modello:'Defender 110 D300 SE',   tipo:'usato',  anno:2022, chilometri:38500, prezzo:79500,  carburante:'Diesel',  cambio:'Automatico', potenza:'300 CV', colore:'Verde',  posti:7, categoria:'suv',      immagini:[], prezzoOld:88000 },
    { _id:'v23', marca:'Fiat',       modello:'500e La Prima',          tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:33900,  carburante:'Elettrico',cambio:'Automatico',potenza:'118 CV', colore:'Bianco', posti:4, categoria:'citycar',  immagini:[] },
    { _id:'v24', marca:'Mazda',      modello:'CX-60 e-Skyactiv PHEV',  tipo:'nuovo',  anno:2024, chilometri:0,     prezzo:51900,  carburante:'Ibrido',  cambio:'Automatico', potenza:'327 CV', colore:'Rosso',  posti:5, categoria:'suv',      immagini:[] },
  ];

  // ============================================================
  // STATO DELL'APPLICAZIONE
  // ============================================================
  let state = {
    vehicles:     [...DEMO_VEHICLES],
    filtered:     [...DEMO_VEHICLES],
    currentPage:  1,
    perPage:      HAX_CONFIG.catalogue.itemsPerPage,
    view:         'grid',
    sortBy:       'default',
    searchQuery:  '',
    isLoading:    false,
    fromAPI:      false,
    filters: {
      tipo:       [],
      marca:      [],
      carburante: [],
      categoria:  [],
      priceMin:   0,
      priceMax:   500000,
      annoMin:    1990,
      annoMax:    new Date().getFullYear() + 1,
    },
  };

  // ============================================================
  // CARICAMENTO DATI DALL'API
  // ============================================================

  /**
   * Carica una pagina di veicoli dall'API con filtri e ordinamento server-side.
   * @returns {Promise<{data:Array, total:number, totalPages:number}|null>}
   */
  async function loadVehiclesFromAPI(apiPage = 1, apiLimit = 24) {
    try {
      const f = state.filters;

      // Costruire i parametri di query
      const params = { page: apiPage, limit: apiLimit };

      // Filtri
      if (f.tipo.length === 1)       params.tipo       = f.tipo[0];
      if (f.marca.length === 1)      params.marca      = f.marca[0];
      if (f.carburante.length === 1) params.carburante = f.carburante[0];
      if (f.categoria.length === 1)  params.categoria  = f.categoria[0];
      if (f.priceMin > 0)            params.prezzoMin  = f.priceMin;
      if (f.priceMax < 500000)       params.prezzoMax  = f.priceMax;
      if (f.annoMin > 1990)          params.annoMin    = f.annoMin;
      if (f.annoMax < new Date().getFullYear() + 1) params.annoMax = f.annoMax;
      if (state.searchQuery)         params.q          = state.searchQuery;

      // Ordinamento
      const sortMap = {
        'price-asc':  'prezzo',   'price-desc': '-prezzo',
        'year-desc':  '-anno',    'year-asc':   'anno',
        'km-asc':     'chilometri',
        'default':    '-createdAt',
      };
      params.sort = sortMap[state.sortBy] || '-createdAt';

      const result = await API.vehicles.getAll(params);
      if (result?.data) {
        return result.data; // { data, total, page, totalPages, hasNext, hasPrev }
      }
    } catch (e) {
      console.info('[CataloguePage] API non disponibile, utilizzo dati demo:', e.message);
    }
    return null;
  }

  // ============================================================
  // OPZIONI DI FILTRO (calcolate dinamicamente)
  // ============================================================
  function getFilterOptions() {
    const src = state.vehicles;
    return {
      marche:      [...new Set(src.map(v => v.marca))].sort(),
      carburanti:  [...new Set(src.map(v => v.carburante))].sort(),
      categorie:   [...new Set(src.map(v => v.categoria))].filter(Boolean).sort(),
      priceMin:    Math.min(...src.map(v => v.prezzo)),
      priceMax:    Math.max(...src.map(v => v.prezzo)),
      annoMin:     Math.min(...src.map(v => v.anno)),
      annoMax:     Math.max(...src.map(v => v.anno)),
    };
  }

  // ============================================================
  // APPLICAZIONE FILTRI
  // ============================================================
  function applyFilters() {
    let result = [...state.vehicles];
    const f = state.filters;
    const q = state.searchQuery.toLowerCase().trim();

    if (q) {
      result = result.filter(v =>
        v.marca.toLowerCase().includes(q) ||
        v.modello.toLowerCase().includes(q) ||
        (v.colore && v.colore.toLowerCase().includes(q)) ||
        (v.descrizione && v.descrizione.toLowerCase().includes(q))
      );
    }
    if (f.tipo.length)       result = result.filter(v => f.tipo.includes(v.tipo));
    if (f.marca.length)      result = result.filter(v => f.marca.includes(v.marca));
    if (f.carburante.length) result = result.filter(v => f.carburante.includes(v.carburante));
    if (f.categoria.length)  result = result.filter(v => f.categoria.includes(v.categoria));
    if (f.priceMin > 0)      result = result.filter(v => v.prezzo >= f.priceMin);
    if (f.priceMax < 500000) result = result.filter(v => v.prezzo <= f.priceMax);
    if (f.annoMin > 1990)    result = result.filter(v => v.anno >= f.annoMin);
    if (f.annoMax < new Date().getFullYear() + 1) result = result.filter(v => v.anno <= f.annoMax);

    switch (state.sortBy) {
      case 'price-asc':  result.sort((a, b) => a.prezzo - b.prezzo); break;
      case 'price-desc': result.sort((a, b) => b.prezzo - a.prezzo); break;
      case 'year-desc':  result.sort((a, b) => b.anno - a.anno);     break;
      case 'year-asc':   result.sort((a, b) => a.anno - b.anno);     break;
      case 'km-asc':     result.sort((a, b) => a.chilometri - b.chilometri); break;
    }

    state.filtered = result;
    state.currentPage = 1;
  }

  // ============================================================
  // RENDERING FILTRI
  // ============================================================
  function renderFilters(container) {
    if (!container) return;
    const opts = getFilterOptions();

    container.innerHTML = `
      <!-- Tipo -->
      <div class="filter-group">
        <button class="filter-group__header" onclick="CataloguePage.toggleFilterGroup(this)">
          Tipo <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="filter-group__body open">
          <label class="filter-radio ${state.filters.tipo.includes('nuovo') ? 'selected' : ''}">
            <input type="checkbox" value="nuovo" onchange="CataloguePage.toggleArrayFilter('tipo','nuovo')" ${state.filters.tipo.includes('nuovo') ? 'checked' : ''}/>
            ✨ Nuovo
          </label>
          <label class="filter-radio ${state.filters.tipo.includes('usato') ? 'selected' : ''}">
            <input type="checkbox" value="usato" onchange="CataloguePage.toggleArrayFilter('tipo','usato')" ${state.filters.tipo.includes('usato') ? 'checked' : ''}/>
            🔍 Usato Verificato
          </label>
        </div>
      </div>

      <!-- Prezzo -->
      <div class="filter-group">
        <button class="filter-group__header" onclick="CataloguePage.toggleFilterGroup(this)">
          Prezzo <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="filter-group__body open">
          <div style="display:flex;justify-content:space-between;font-size:var(--text-xs);color:var(--color-text-muted);margin-bottom:var(--space-2)">
            <span id="price-min-display">${Helpers.formatPrice(state.filters.priceMin, 0)}</span>
            <span id="price-max-display">${Helpers.formatPrice(state.filters.priceMax, 0)}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:var(--space-2)">
            <input type="number" class="form-control form-control--sm" placeholder="Prezzo min"
              value="${state.filters.priceMin || ''}"
              oninput="CataloguePage.setRangeFilter('priceMin', this.value ? +this.value : 0)"/>
            <input type="number" class="form-control form-control--sm" placeholder="Prezzo max"
              value="${state.filters.priceMax >= 500000 ? '' : state.filters.priceMax}"
              oninput="CataloguePage.setRangeFilter('priceMax', this.value ? +this.value : 500000)"/>
          </div>
        </div>
      </div>

      <!-- Marca -->
      <div class="filter-group">
        <button class="filter-group__header" onclick="CataloguePage.toggleFilterGroup(this)">
          Marca <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="filter-group__body open">
          ${opts.marche.map(m => {
            const count = state.vehicles.filter(v => v.marca === m).length;
            return `<label class="filter-check">
              <input type="checkbox" value="${m}" onchange="CataloguePage.toggleArrayFilter('marca','${m}')"
                ${state.filters.marca.includes(m) ? 'checked' : ''}/>
              ${m} <span class="filter-check__count">${count}</span>
            </label>`;
          }).join('')}
        </div>
      </div>

      <!-- Carburante -->
      <div class="filter-group">
        <button class="filter-group__header" onclick="CataloguePage.toggleFilterGroup(this)">
          Carburante <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="filter-group__body open">
          ${opts.carburanti.map(c => {
            const count = state.vehicles.filter(v => v.carburante === c).length;
            return `<label class="filter-check">
              <input type="checkbox" value="${c}" onchange="CataloguePage.toggleArrayFilter('carburante','${c}')"
                ${state.filters.carburante.includes(c) ? 'checked' : ''}/>
              ${c} <span class="filter-check__count">${count}</span>
            </label>`;
          }).join('')}
        </div>
      </div>

      <!-- Categoria -->
      ${opts.categorie.length > 0 ? `
      <div class="filter-group">
        <button class="filter-group__header" onclick="CataloguePage.toggleFilterGroup(this)">
          Categoria <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="filter-group__body open">
          ${opts.categorie.map(c => {
            const count = state.vehicles.filter(v => v.categoria === c).length;
            return `<label class="filter-check">
              <input type="checkbox" value="${c}" onchange="CataloguePage.toggleArrayFilter('categoria','${c}')"
                ${state.filters.categoria.includes(c) ? 'checked' : ''}/>
              ${c.charAt(0).toUpperCase() + c.slice(1)} <span class="filter-check__count">${count}</span>
            </label>`;
          }).join('')}
        </div>
      </div>` : ''}

      <!-- Anno -->
      <div class="filter-group">
        <button class="filter-group__header" onclick="CataloguePage.toggleFilterGroup(this)">
          Anno <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="filter-group__body open">
          <div style="display:flex;flex-direction:column;gap:var(--space-2)">
            <input type="number" class="form-control form-control--sm" placeholder="Anno min"
              value="${state.filters.annoMin > 1990 ? state.filters.annoMin : ''}"
              oninput="CataloguePage.setRangeFilter('annoMin', this.value ? +this.value : 1990)"/>
            <input type="number" class="form-control form-control--sm" placeholder="Anno max"
              value="${state.filters.annoMax < new Date().getFullYear() + 1 ? state.filters.annoMax : ''}"
              oninput="CataloguePage.setRangeFilter('annoMax', this.value ? +this.value : ${new Date().getFullYear() + 1})"/>
          </div>
        </div>
      </div>

      <button class="btn btn--outline btn--full" style="margin-top:var(--space-4)" onclick="CataloguePage.resetFilters()">
        🔄 Azzera Filtri
      </button>
    `;
  }

  // ============================================================
  // RENDERING TOOLBAR
  // ============================================================
  function renderToolbar() {
    const toolbar = document.getElementById('catalogue-toolbar');
    if (!toolbar) return;

    const totalCount = state.fromAPI
      ? (state.apiTotal || state.filtered.length)
      : state.filtered.length;
    const activeCount = getActiveFilterCount();
    const apiLabel = state.fromAPI
      ? `<span style="font-size:var(--text-xs);color:var(--color-success);margin-left:8px">✓ Dati aggiornati</span>`
      : `<span style="font-size:var(--text-xs);color:var(--color-text-muted);margin-left:8px">Demo</span>`;

    toolbar.innerHTML = `
      <div class="toolbar__info">
        <span class="toolbar__count">${totalCount} veicoli trovati ${apiLabel}</span>
        ${activeCount > 0 ? `<span class="toolbar__active-filters">${activeCount} filtri attivi</span>` : ''}
      </div>
      <div class="toolbar__controls">
        <div class="toolbar__search" style="position:relative">
          <input type="text" class="toolbar__search-input" id="catalogue-search"
                 placeholder="Cerca marca, modello..."
                 value="${state.searchQuery}"
                 oninput="CataloguePage.handleSearch(this.value)"
                 onkeydown="if(event.key==='Escape'){document.getElementById('catalogue-search-dropdown').style.display='none'}"
                 autocomplete="off"/>
          ${state.searchQuery ? `<button class="toolbar__search-clear" onclick="CataloguePage.clearSearch()">✕</button>` : ''}
          <div id="catalogue-search-dropdown"
               style="display:none;position:absolute;top:100%;left:0;right:0;
                      background:var(--color-white);border:1px solid var(--color-border);
                      border-radius:var(--radius-lg);box-shadow:var(--shadow-lg);
                      z-index:200;margin-top:4px;overflow:hidden;max-height:320px;overflow-y:auto">
          </div>
        </div>
        <select class="toolbar__sort" onchange="CataloguePage.setSort(this.value)">
          <option value="default" ${state.sortBy === 'default' ? 'selected' : ''}>Ordina: Default</option>
          <option value="price-asc" ${state.sortBy === 'price-asc' ? 'selected' : ''}>Prezzo ↑</option>
          <option value="price-desc" ${state.sortBy === 'price-desc' ? 'selected' : ''}>Prezzo ↓</option>
          <option value="year-desc" ${state.sortBy === 'year-desc' ? 'selected' : ''}>Anno ↓</option>
          <option value="year-asc" ${state.sortBy === 'year-asc' ? 'selected' : ''}>Anno ↑</option>
          <option value="km-asc" ${state.sortBy === 'km-asc' ? 'selected' : ''}>Km ↑</option>
        </select>
        <div class="toolbar__views">
          <button class="toolbar__view-btn ${state.view === 'grid' ? 'active' : ''}" onclick="CataloguePage.setView('grid')" aria-label="Vista griglia">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
            </svg>
          </button>
          <button class="toolbar__view-btn ${state.view === 'list' ? 'active' : ''}" onclick="CataloguePage.setView('list')" aria-label="Vista lista">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
              <line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/>
              <line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
            </svg>
          </button>
        </div>
        <button class="toolbar__filter-mobile btn btn--outline btn--sm" onclick="CataloguePage.openMobileFilters()">
          🔧 Filtri ${activeCount > 0 ? `(${activeCount})` : ''}
        </button>
      </div>
    `;
  }

  // ============================================================
  // RENDERING ACTIVE FILTER TAGS
  // ============================================================
  function renderActiveFilterTags() {
    const container = document.getElementById('active-filters');
    if (!container) return;

    const tags = [];
    const f = state.filters;

    f.tipo.forEach(v        => tags.push({ label: v === 'nuovo' ? '✨ Nuovo' : '🔍 Usato', key:'tipo', val:v }));
    f.marca.forEach(v       => tags.push({ label: v,  key:'marca',      val:v }));
    f.carburante.forEach(v  => tags.push({ label: v,  key:'carburante', val:v }));
    f.categoria.forEach(v   => tags.push({ label: v,  key:'categoria',  val:v }));
    if (f.priceMin > 0)     tags.push({ label:`Min ${Helpers.formatPrice(f.priceMin,0)}`,  key:'priceMin', val:f.priceMin, isRange:true });
    if (f.priceMax < 500000)tags.push({ label:`Max ${Helpers.formatPrice(f.priceMax,0)}`,  key:'priceMax', val:f.priceMax, isRange:true });
    if (f.annoMin > 1990)   tags.push({ label:`Dal ${f.annoMin}`, key:'annoMin', val:f.annoMin, isRange:true });
    if (f.annoMax < new Date().getFullYear() + 1) tags.push({ label:`Al ${f.annoMax}`, key:'annoMax', val:f.annoMax, isRange:true });

    container.innerHTML = tags.map(t =>
      `<span class="filter-tag">
        ${t.label}
        <button onclick="CataloguePage.removeFilterTag('${t.key}','${t.val}',${!!t.isRange})" aria-label="Rimuovi filtro">✕</button>
      </span>`
    ).join('');
  }

  // ============================================================
  // RENDERING GRIGLIA VEICOLI
  // ============================================================
  function renderVehiclesGrid() {
    const grid = document.getElementById('vehicles-grid');
    if (!grid) return;

    if (state.isLoading) {
      grid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:var(--space-16)">
          <div style="display:inline-flex;flex-direction:column;align-items:center;gap:var(--space-4)">
            <div style="width:48px;height:48px;border:3px solid var(--color-primary);border-top-color:transparent;border-radius:50%;animation:spin 0.8s linear infinite"></div>
            <p style="color:var(--color-text-muted)">Caricamento veicoli...</p>
          </div>
        </div>`;
      return;
    }

    const start = (state.currentPage - 1) * state.perPage;
    const end   = start + state.perPage;
    const pageVehicles = state.filtered.slice(start, end);

    if (!pageVehicles.length) {
      grid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:var(--space-16)">
          <p style="font-size:2rem;margin-bottom:var(--space-4)">🔍</p>
          <h3 style="margin-bottom:var(--space-2)">Nessun veicolo trovato</h3>
          <p style="color:var(--color-text-muted);margin-bottom:var(--space-6)">Prova a modificare i filtri di ricerca</p>
          <button class="btn btn--primary" onclick="CataloguePage.resetFilters()">Azzera Filtri</button>
        </div>`;
      return;
    }

    grid.className = `vehicles-grid vehicles-grid--${state.view}`;
    grid.innerHTML = pageVehicles.map(buildVehicleCard).join('');
    if (window.initScrollAnimations) window.initScrollAnimations();
  }

  function buildVehicleCard(v) {
    const img = Helpers.getVehicleImageUrl(v.immagini[0]);
    const isUsed = v.tipo === 'usato';
    const monthly = v.mensile || computeMonthly(v.prezzo);
    return `
      <div class="vehicle-card ${state.view === 'list' ? 'vehicle-card--list' : ''}"
           onclick="location.href='vehicle-detail.html?id=${v._id}'" data-animate="fade-up">
        <div class="vehicle-card__img-wrapper">
          <img src="${img}" alt="${v.marca} ${v.modello}" class="vehicle-card__img"
               onerror="this.src='../assets/images/placeholder-car.svg'" loading="lazy"/>
          <div class="vehicle-card__badges">
            <span class="badge badge--${v.tipo === 'nuovo' ? 'nuovo' : 'usato'}">
              ${v.tipo === 'nuovo' ? '✨ Nuovo' : '🔍 Usato'}
            </span>
            ${v.prezzoOld ? '<span class="badge badge--danger">Offerta</span>' : ''}
          </div>
          <button class="vehicle-card__wishlist" onclick="event.stopPropagation();Helpers.toggleFavorite(this,'${v._id}',v)" aria-label="Aggiungi ai preferiti">${Helpers.isFavorite(v._id)?'❤️':'🤍'}</button>
        </div>
        <div class="vehicle-card__body">
          <p class="vehicle-card__brand">${v.marca}</p>
          <h3 class="vehicle-card__name">${v.modello}</h3>
          <div class="vehicle-card__specs">
            <span class="vehicle-card__spec">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
              </svg>
              ${v.anno}
            </span>
            <span class="vehicle-card__spec">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <ellipse cx="12" cy="12" rx="10" ry="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              ${v.carburante}
            </span>
            ${isUsed ? `<span class="vehicle-card__spec">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 12h18M3 6h18M3 18h18"/>
              </svg>
              ${Helpers.formatKm(v.chilometri)}
            </span>` : ''}
            ${v.potenza ? `<span class="vehicle-card__spec">⚡ ${v.potenza}</span>` : ''}
          </div>
          <div class="vehicle-card__footer">
            <div class="vehicle-card__price-wrap">
              <span class="vehicle-card__price-label">Prezzo</span>
              ${v.prezzoOld ? `<span class="vehicle-card__price--old">${Helpers.formatPrice(v.prezzoOld)}</span>` : ''}
              <span class="vehicle-card__price">${Helpers.formatPrice(v.prezzo)}</span>
              <div class="vehicle-card__monthly">da ${Helpers.formatPrice(monthly, 0)}/mese</div>
            </div>
            <span class="vehicle-card__cta">
              Scopri
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </span>
          </div>
        </div>
      </div>
    `;
  }

  function computeMonthly(price, months = 36) {
    const deposit  = price * 0.2;
    const financed = price - deposit;
    const rate     = HAX_CONFIG.credit.defaultRate / 100 / 12;
    if (financed <= 0 || rate <= 0) return 0;
    const factor = Math.pow(1 + rate, months);
    return Math.round(financed * (rate * factor) / (factor - 1));
  }

  // ============================================================
  // PAGINATION
  // ============================================================
  function renderPagination() {
    const container = document.getElementById('catalogue-pagination');
    if (!container) return;

    // API mode: utiliser les totaux serveur
    const totalPages = state.fromAPI
      ? (state.apiTotalPages || 1)
      : Math.ceil(state.filtered.length / state.perPage);
    const totalItems = state.fromAPI
      ? (state.apiTotal || state.filtered.length)
      : state.filtered.length;

    if (totalPages <= 1) { container.innerHTML = ''; return; }

    const curr = state.fromAPI ? (state.apiCurrentPage || state.currentPage) : state.currentPage;
    const pages = [];

    pages.push(1);
    if (curr > 3) pages.push('...');
    for (let i = Math.max(2, curr - 1); i <= Math.min(totalPages - 1, curr + 1); i++) pages.push(i);
    if (curr < totalPages - 2) pages.push('...');
    if (totalPages > 1) pages.push(totalPages);

    container.innerHTML = `
      <div class="pagination">
        <button class="pagination__btn" onclick="CataloguePage.goToPage(${curr - 1})" ${curr === 1 ? 'disabled' : ''}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        ${pages.map(p => p === '...'
          ? `<span class="pagination__ellipsis">…</span>`
          : `<button class="pagination__btn ${p === curr ? 'active' : ''}" onclick="CataloguePage.goToPage(${p})">${p}</button>`
        ).join('')}
        <button class="pagination__btn" onclick="CataloguePage.goToPage(${curr + 1})" ${curr === totalPages ? 'disabled' : ''}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
      <p class="pagination__info">
        Pagina ${curr} di ${totalPages} — ${totalItems} veicoli totali
      </p>
    `;
  }

  // ============================================================
  // HELPERS
  // ============================================================
  function getActiveFilterCount() {
    const f = state.filters;
    return f.tipo.length + f.marca.length + f.carburante.length + f.categoria.length +
      (f.priceMin > 0 ? 1 : 0) + (f.priceMax < 500000 ? 1 : 0) +
      (f.annoMin > 1990 ? 1 : 0) + (f.annoMax < new Date().getFullYear() + 1 ? 1 : 0);
  }


  // ============================================================
  // SEO — Aggiorna il titolo della pagina in base ai filtri
  // ============================================================
  function updateCatalogueSEO() {
    const f = state.filters;
    let titleParts = ['Catalogo Veicoli'];

    if (f.tipo.length === 1) titleParts.unshift(f.tipo[0] === 'nuovo' ? 'Auto Nuove' : 'Auto Usate');
    if (f.marca.length === 1) titleParts.unshift(f.marca[0]);
    if (f.carburante.length === 1) titleParts.push(f.carburante[0]);
    if (state.searchQuery) titleParts = [`Ricerca: "${state.searchQuery}"`];

    document.title = titleParts.join(' — ') + ' | Hax-ISA';

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) { metaDesc = document.createElement('meta'); metaDesc.name = 'description'; document.head.appendChild(metaDesc); }
    const count = state.fromAPI ? (state.apiTotal || 0) : state.filtered.length;
    metaDesc.content = `${count} veicoli disponibili${f.marca.length === 1 ? ' ' + f.marca[0] : ''}. Auto nuove e usate verificate con finanziamento e consegna a domicilio in Europa.`;
  }

  function fullRefresh() {
    // In modalità API: ricaricare dal server con i nuovi filtri
    if (state.fromAPI && typeof loadVehiclesFromAPI === 'function') {
      state.isLoading = true;
      state.currentPage = 1;
      updateCatalogueSEO();
      renderToolbar();
      renderFilters(document.getElementById('filters-panel'));
      renderActiveFilterTags();
      renderVehiclesGrid(); // mostra spinner
      renderPagination();

      loadVehiclesFromAPI(1, state.perPage).then(apiResult => {
        state.isLoading = false;
        if (apiResult?.data?.length >= 0) {
          state.vehicles         = apiResult.data;
          state.filtered         = apiResult.data;
          state.apiTotalPages    = apiResult.totalPages || 1;
          state.apiTotal         = apiResult.total || apiResult.data.length;
          state.apiCurrentPage   = 1;
        }
        renderToolbar();
        renderVehiclesGrid();
        renderPagination();
      }).catch(() => {
        // Fallback silenzioso: client-side filter sui dati già caricati
        state.isLoading = false;
        applyFilters();
        renderToolbar();
        renderVehiclesGrid();
        renderPagination();
      });
      return;
    }

    // Modalità demo: filtri client-side (comportamento originale)
    applyFilters();
    updateCatalogueSEO();
    renderToolbar();
    renderFilters(document.getElementById('filters-panel'));
    renderActiveFilterTags();
    renderVehiclesGrid();
    renderPagination();
  }

  function readUrlParams() {
    const params = Helpers.getUrlParams();
    if (params.get('tipo'))       state.filters.tipo       = [params.get('tipo')];
    if (params.get('marca'))      state.filters.marca      = [params.get('marca')];
    if (params.get('carburante')) state.filters.carburante = [params.get('carburante')];
    if (params.get('categoria'))  state.filters.categoria  = [params.get('categoria')];
    if (params.get('q'))          state.searchQuery        = params.get('q');
    if (params.get('priceMin'))   state.filters.priceMin   = +params.get('priceMin');
    if (params.get('priceMax'))   state.filters.priceMax   = +params.get('priceMax');
  }

  // ============================================================
  // API PUBBLICA
  // ============================================================
  function toggleFilterGroup(btn) {
    const body = btn.nextElementSibling;
    body?.classList.toggle('open');
  }

  function toggleArrayFilter(key, value) {
    const arr = state.filters[key];
    const idx = arr.indexOf(value);
    if (idx === -1) arr.push(value); else arr.splice(idx, 1);
    fullRefresh();
  }

  function setRangeFilter(key, value) {
    state.filters[key] = value;
    fullRefresh();
  }

  function removeFilterTag(key, val, isRange) {
    if (isRange) {
      if (key === 'priceMin') state.filters.priceMin = 0;
      else if (key === 'priceMax') state.filters.priceMax = 500000;
      else if (key === 'annoMin') state.filters.annoMin = 1990;
      else if (key === 'annoMax') state.filters.annoMax = new Date().getFullYear() + 1;
    } else {
      const arr = state.filters[key];
      const idx = arr.indexOf(val);
      if (idx !== -1) arr.splice(idx, 1);
    }
    fullRefresh();
  }

  function resetFilters() {
    state.filters = {
      tipo: [], marca: [], carburante: [], categoria: [],
      priceMin: 0, priceMax: 500000,
      annoMin: 1990, annoMax: new Date().getFullYear() + 1,
    };
    state.searchQuery = '';
    state.sortBy = 'default';
    fullRefresh();
  }

  const handleSearchDebounced = Helpers.debounce((query) => {
    state.searchQuery = query;
    state.currentPage = 1;
    // In modalità API: fullRefresh chiama loadVehiclesFromAPI con il parametro q
    if (state.fromAPI) {
      fullRefresh();
    } else {
      applyFilters();
      renderToolbar();
      renderVehiclesGrid();
      renderPagination();
    }
  }, 400);

  // Autocomplete rapido via /vehicles/search (suggerimenti in dropdown)
  const autocompleteDebounced = Helpers.debounce(async (query) => {
    const dropdown = document.getElementById('catalogue-search-dropdown');
    if (!dropdown) return;

    if (!query || query.length < 3) {
      dropdown.style.display = 'none';
      return;
    }

    try {
      const result = await API.vehicles.search(query);
      const items  = result?.data || [];

      if (!items.length) { dropdown.style.display = 'none'; return; }

      dropdown.innerHTML = items.slice(0, 6).map(v => `
        <div class="search-suggestion"
             onclick="location.href='vehicle-detail.html?id=${v._id}'"
             style="padding:10px 14px;cursor:pointer;display:flex;justify-content:space-between;
                    align-items:center;border-bottom:1px solid var(--color-border);font-size:13px">
          <span>${v.marca} ${v.modello} <span style="color:var(--color-text-muted)">(${v.anno})</span></span>
          <span style="font-weight:600;color:var(--color-primary)">${Helpers.formatPrice(v.prezzo, 0)}</span>
        </div>
      `).join('') + `
        <div style="padding:8px 14px;font-size:11px;color:var(--color-text-muted);text-align:center;cursor:pointer"
             onclick="document.getElementById('catalogue-search-dropdown').style.display='none'">
          Premi Invio per cercare in tutto il catalogo
        </div>`;

      dropdown.style.display = 'block';
    } catch (e) {
      dropdown.style.display = 'none';
    }
  }, 350);

  function handleSearch(query) {
    handleSearchDebounced(query);
    autocompleteDebounced(query);
  }

  function clearSearch() {
    state.searchQuery = '';
    const input = document.getElementById('catalogue-search');
    if (input) input.value = '';
    applyFilters();
    renderToolbar();
    renderVehiclesGrid();
    renderPagination();
  }

  function setSort(value) {
    state.sortBy = value;
    applyFilters();
    renderVehiclesGrid();
    renderPagination();
  }

  function setView(view) {
    state.view = view;
    renderToolbar();
    renderVehiclesGrid();
  }

  function goToPage(page) {
    // API mode: deleguer à _apiGoToPage
    if (state.fromAPI && state._apiGoToPage) {
      const totalPages = state.apiTotalPages || 1;
      if (page < 1 || page > totalPages) return;
      state._apiGoToPage(page);
      return;
    }
    // Demo mode: paginazione client-side
    const totalPages = Math.ceil(state.filtered.length / state.perPage);
    if (page < 1 || page > totalPages) return;
    state.currentPage = page;
    renderVehiclesGrid();
    renderPagination();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openMobileFilters() {
    const overlay = document.getElementById('filters-overlay');
    overlay?.classList.add('open');
  }

  function closeMobileFilters() {
    const overlay = document.getElementById('filters-overlay');
    overlay?.classList.remove('open');
  }

  // ============================================================
  // INIT
  // ============================================================
  async function init() {
    readUrlParams();
    applyFilters();

    const panel = document.getElementById('filters-panel');
    renderFilters(panel);
    renderToolbar();
    renderVehiclesGrid();
    renderPagination();

    // Attach search input listener (fallback)
    document.getElementById('catalogue-search')?.addEventListener('input',
      (e) => handleSearch(e.target.value));

    // Chiudere dropdown autocomplete al click fuori
    document.addEventListener('click', (e) => {
      const dropdown = document.getElementById('catalogue-search-dropdown');
      if (dropdown && !e.target.closest('.toolbar__search')) {
        dropdown.style.display = 'none';
      }
    }, { passive: true });

    // Tentativo di caricamento dati reali dall'API (con paginazione server-side)
    state.isLoading = true;
    renderVehiclesGrid(); // mostra spinner

    const apiResult = await loadVehiclesFromAPI(state.currentPage, state.perPage);

    state.isLoading = false;

    if (apiResult?.data?.length > 0) {
      // Modalità API: paginazione server-side
      state.fromAPI          = true;
      state.apiTotalPages    = apiResult.totalPages || 1;
      state.apiTotal         = apiResult.total || apiResult.data.length;
      state.apiCurrentPage   = apiResult.page || 1;

      // In modalità API, vehicles = pagina corrente
      state.vehicles         = apiResult.data;
      state.filtered         = apiResult.data;

      console.info(`[CataloguePage] ${apiResult.data.length}/${apiResult.total} veicoli caricati dall'API`);
    } else {
      // Fallback sui dati demo con paginazione client-side
      state.vehicles = [...DEMO_VEHICLES];
      state.fromAPI  = false;
      applyFilters();
    }

    // Wrap goToPage for API mode
    state._apiGoToPage = async (page) => {
      if (!state.fromAPI) return;
      state.isLoading = true;
      renderVehiclesGrid();
      const r = await loadVehiclesFromAPI(page, state.perPage);
      state.isLoading = false;
      if (r?.data) {
        state.vehicles         = r.data;
        state.filtered         = r.data;
        state.currentPage      = r.page;
        state.apiTotalPages    = r.totalPages;
        state.apiTotal         = r.total;
        state.apiCurrentPage   = r.page;
      }
      renderToolbar();
      renderVehiclesGrid();
      renderPagination();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    renderToolbar();
    renderFilters(document.getElementById('filters-panel'));
    renderActiveFilterTags();
    renderVehiclesGrid();
    renderPagination();
  }

  return {
    init,
    toggleFilterGroup, toggleArrayFilter, setRangeFilter,
    removeFilterTag, resetFilters,
    handleSearch: handleSearchDebounced,
    clearSearch, setSort, setView, goToPage,
    openMobileFilters, closeMobileFilters,
  };

})();

window.CataloguePage = CataloguePage;
