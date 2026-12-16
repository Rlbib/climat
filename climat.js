(() => {
  const root = document.getElementById('gc-climat-root');
  if (!root) return;

  const JSON_URL = root.dataset.json || 'https://rlbib.github.io/climat/climat.json';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));

  let modalBg = document.getElementById('gc-climat-modal-bg');
  if (!modalBg) {
    modalBg = document.createElement('div');
    modalBg.id = 'gc-climat-modal-bg';
    document.body.appendChild(modalBg);
  }

  function visualHTML(it) {
    const isDvd = /dvd|vid/i.test(it.genre);
    const typo = `
      <div class="gc-tile-typo ${isDvd ? 'olive' : ''}">
        <div class="gc-tile-typo-cat">${esc(it.genre)}</div>
        <div class="gc-tile-typo-title">${esc(it.titre)}</div>
        ${it.auteur ? `<div class="gc-tile-typo-author">${esc(it.auteur)}</div>` : ''}
      </div>`;
    if (!it.cover) return typo;
    return `<img src="${esc(it.cover)}" loading="lazy" alt="${esc(it.titre)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
            <div class="gc-tile-typo ${isDvd ? 'olive' : ''}" style="display:none;">
              <div class="gc-tile-typo-cat">${esc(it.genre)}</div>
              <div class="gc-tile-typo-title">${esc(it.titre)}</div>
              ${it.auteur ? `<div class="gc-tile-typo-author">${esc(it.auteur)}</div>` : ''}
            </div>`;
  }

  function openModal(it) {
    modalBg.innerHTML = `
      <div class="gc-modal">
        <button class="gc-modal-close" id="gcModalClose" aria-label="Fermer">✕</button>
        <div class="gc-modal-grid">
          <div class="gc-modal-cover">${visualHTML(it)}</div>
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#00a5a8;margin-bottom:6px;">
              ${esc(it.cat)} • ${esc(it.genre)}
            </div>
            <h2 style="margin:0 0 6px 0;font-size:20px;font-weight:800;text-transform:uppercase;color:#111111;line-height:1.2;">${esc(it.titre)}</h2>
            <div style="font-size:13px;color:#666666;font-weight:600;">${esc(it.auteur || 'Collectif')}</div>
            <div class="gc-modal-chips">
              ${it.annee ? `<span class="gc-chip">${esc(it.annee)}</span>` : ''}
              ${it.pub ? `<span class="gc-chip">${esc(it.pub)}</span>` : ''}
              ${it.age ? `<span class="gc-chip">${esc(it.age)}</span>` : ''}
              ${it.editeur ? `<span class="gc-chip">${esc(it.editeur)}</span>` : ''}
              ${it.duree ? `<span class="gc-chip">${esc(it.duree)}</span>` : ''}
              ${it.cote ? `<span class="gc-chip">Cote : ${esc(it.cote)}</span>` : ''}
            </div>
            <div class="gc-modal-resume">${esc(it.resume || 'Découvrez ce document sélectionné par les bibliothécaires d’Agglopolys dans le cadre du temps fort Génération Climat.')}</div>
            ${it.themes ? `<div style="font-size:11.5px;color:#666;margin-bottom:14px;">Thèmes : ${esc(it.themes)}</div>` : ''}
            <a class="gc-btn-hg primary" href="${esc(it.link)}" target="_blank" rel="noopener">Voir la disponibilité &amp; Réserver ↗</a>
          </div>
        </div>
      </div>`;
    modalBg.classList.add('open');
    document.getElementById('gcModalClose').onclick = () => modalBg.classList.remove('open');
    modalBg.onclick = e => { if (e.target === modalBg) modalBg.classList.remove('open'); };
  }

  function init(items) {
    let activeCat = 'TOUT';
    let query = '';
    const cats = ['TOUT', ...new Set(items.map(x => x.cat).filter(Boolean))];
    const pool = items.filter(x => x.cover && x.resume);
    const firstSpot = (pool.length ? pool : items)[0];

    root.innerHTML = `
      <header class="gc-header">
        <div class="gc-kicker">Sélection des Bibliothèques d’Agglopolys</div>
        <h1 class="gc-title">Génération Climat #6 — À lire &amp; à voir</h1>
        <p class="gc-theme">Luxe et Tenebris</p>
      </header>
      <section class="gc-spotlight" id="gcSpot"></section>
      <div class="gc-controls">
        <div class="gc-tabs" id="gcTabs"></div>
        <div class="gc-search-row">
          <input type="text" id="gcSearchInput" placeholder="Rechercher un titre, un auteur, un thème..." />
          <button class="gc-btn-hg teal" id="gcBtnRand">🎲 Me surprendre</button>
        </div>
      </div>
      <div id="gcSections"></div>
    `;

    function renderSpot(it) {
      const box = root.querySelector('#gcSpot');
      box.innerHTML = `
        <div>${it.cover ? `<img class="gc-spot-poster" src="${esc(it.cover)}" alt="" />` : `<div class="gc-spot-poster">${visualHTML(it)}</div>`}</div>
        <div>
          <div class="gc-spot-label">★ Coup de projecteur • ${esc(it.genre)}</div>
          <h2 class="gc-spot-title">${esc(it.titre)}</h2>
          <div class="gc-spot-meta">${esc(it.auteur || 'Collectif')}${it.annee ? ' • ' + esc(it.annee) : ''}${it.cote ? ' • Cote : ' + esc(it.cote) : ''}</div>
          <p class="gc-spot-desc">${esc(it.resume || 'Découvrez cet ouvrage sélectionné dans le cadre du festival Génération Climat #6.')}</p>
          <div class="gc-spot-actions">
            <a class="gc-btn-hg primary" href="${esc(it.link)}" target="_blank" rel="noopener">Voir la disponibilité ↗</a>
            <button class="gc-btn-hg" id="gcSpotMore">Lire la fiche complète</button>
          </div>
        </div>`;
      box.querySelector('#gcSpotMore').onclick = () => openModal(it);
    }

    function renderTabs() {
      const tabsEl = root.querySelector('#gcTabs');
      tabsEl.innerHTML = cats.map(c => `
        <button class="gc-tab ${activeCat === c ? 'active' : ''}" data-cat="${esc(c)}">
          ${c === 'TOUT' ? `Toute la sélection (${items.length})` : esc(c)}
        </button>`).join('');
      tabsEl.querySelectorAll('.gc-tab').forEach(b => {
        b.onclick = () => { activeCat = b.dataset.cat; renderTabs(); renderSections(); };
      });
    }

    function renderSections() {
      const q = query.toLowerCase().trim();
      const filtered = items.filter(x => {
        if (activeCat !== 'TOUT' && x.cat !== activeCat) return false;
        if (q && !`${x.titre} ${x.auteur} ${x.resume} ${x.themes} ${x.genre}`.toLowerCase().includes(q)) return false;
        return true;
      });
      const sections = activeCat === 'TOUT'
        ? [...new Set(filtered.map(x => x.cat))].map(c => ({ title: c, list: filtered.filter(x => x.cat === c) }))
        : [{ title: activeCat, list: filtered }];

      const wrap = root.querySelector('#gcSections');
      wrap.innerHTML = sections.map((sec, si) => `
        <div class="gc-sec-head">
          <h2 class="gc-sec-title">${esc(sec.title)}</h2>
          <span class="gc-sec-count">${sec.list.length} document${sec.list.length > 1 ? 's' : ''}</span>
        </div>
        <div class="gc-grid">
          ${sec.list.map((it, ii) => {
            const isDvd = /dvd|vid/i.test(it.genre);
            return `
              <article class="gc-tile" data-s="${si}" data-i="${ii}">
                <div class="gc-tile-visual">
                  ${visualHTML(it)}
                  <span class="gc-tile-badge ${isDvd ? 'dvd' : ''}">${esc(it.genre)}</span>
                  <div class="gc-tile-hover">
                    <p>${esc(it.resume || 'Cliquez pour découvrir la fiche complète et vérifier la disponibilité en rayon.')}</p>
                    <span>Découvrir →</span>
                  </div>
                </div>
                <div class="gc-tile-info">
                  <div class="gc-tile-title">${esc(it.titre)}</div>
                  <div class="gc-tile-author">${esc(it.auteur || it.cote)}</div>
                </div>
              </article>`;
          }).join('')}
        </div>
      `).join('') || '<p style="text-align:center;color:#666;padding:30px;">Aucun document trouvé.</p>';

      wrap.querySelectorAll('.gc-tile').forEach(t => {
        t.onclick = () => openModal(sections[t.dataset.s].list[t.dataset.i]);
      });
    }

    renderSpot(firstSpot);
    renderTabs();
    renderSections();

    root.querySelector('#gcSearchInput').oninput = e => { query = e.target.value; renderSections(); };
    root.querySelector('#gcBtnRand').onclick = () => {
      const r = items[Math.floor(Math.random() * items.length)];
      renderSpot(r);
      openModal(r);
    };
  }

  root.innerHTML = '<p style="text-align:center;color:#666;padding:30px;">Chargement de la sélection…</p>';
  fetch(JSON_URL)
    .then(r => r.json())
    .then(data => init(data))
    .catch(() => {
      root.innerHTML = '<p style="text-align:center;color:#b91c1c;padding:30px;">Impossible de charger la sélection.</p>';
    });
})();
