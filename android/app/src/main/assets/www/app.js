(() => {
  'use strict';
  const STORAGE_KEY = 'pinata-paradise-v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const defaultState = () => ({ discovered: [], garden: {}, notes: '' });
  let state = loadState();
  let currentView = 'home';
  let speciesFilter = 'all';
  let gardenTab = 'resident';
  let activeSpeciesId = null;
  let toastTimer;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        discovered: Array.isArray(parsed.discovered) ? parsed.discovered.filter(id => SPECIES.some(s => s.id === id)) : [],
        garden: parsed.garden && typeof parsed.garden === 'object' ? parsed.garden : {},
        notes: typeof parsed.notes === 'string' ? parsed.notes : ''
      };
    } catch (error) { console.warn('Impossible de lire la sauvegarde locale.', error); return defaultState(); }
  }
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      $('#saveStatus').innerHTML = '<i></i> Sauvegarde locale';
    } catch (error) {
      $('#saveStatus').textContent = 'Stockage indisponible';
      showToast('La sauvegarde locale a échoué. Exporte tes données.');
    }
    updateDashboard();
  }
  function showToast(message) {
    const el = $('#toast'); el.textContent = message; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function speciesById(id) { return SPECIES.find(s => s.id === id); }
  function isDiscovered(id) { return state.discovered.includes(id); }
  function getGardenEntry(id) { return state.garden[id] || null; }
  function emojiFor(name) {
    const n = name.toLowerCase();
    if (/bird|eagl|candary|buzzenge|parrybo|pudgeon|robean|tartridge|swanana|flutterscotch/.test(n)) return '🐦';
    if (/bug|bee|moth|raisant|s'more|shelly|bispotti/.test(n)) return '🐝';
    if (/frog|toad|newt|salamango/.test(n)) return '🐸';
    if (/fish|custacean|cherrapin|chippopotamus|cocoadile|walrusk/.test(n)) return '🐢';
    if (/horse|horstachio|zumbug|ponocky|tigermisu/.test(n)) return '🐴';
    if (/bear|pololly|fizzly|mallowolf/.test(n)) return '🐻';
    if (/cat|kitty|sherbat|pretztail|pieena|barkbark/.test(n)) return '🐾';
    if (/monkey|bonboon|sarsgorilla|cinnamonkey/.test(n)) return '🐒';
    if (/spider|arocknid/.test(n)) return '🕷️';
    if (/elephanilla/.test(n)) return '🐘';
    if (/camel|camello/.test(n)) return '🐫';
    if (/snail|whirlm/.test(n)) return '🐌';
    if (/mouse|mallow|squazzil/.test(n)) return '🐭';
    if (/duck|quack|goose/.test(n)) return '🦆';
    if (/dragon|dragonache|dragumfly/.test(n)) return '🐉';
    if (/turtle|syrupent|twinger/.test(n)) return '🐍';
    return '🍬';
  }
  function setView(view) {
    currentView = view;
    $$('.view').forEach(section => section.classList.toggle('active', section.id === `view-${view}`));
    $$('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === view));
    $('#mainContent').focus({preventScroll:true});
    if (view === 'collection') renderCollection();
    if (view === 'garden') renderGarden();
    if (view === 'fertilizer') renderFertilizer();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function updateDashboard() {
    const discovered = state.discovered.length;
    const residents = Object.values(state.garden).filter(g => g.status === 'resident').length;
    const visitors = Object.values(state.garden).filter(g => g.status === 'visitor').length;
    const quantity = Object.values(state.garden).reduce((sum,g) => sum + Math.max(0, Number(g.quantity) || 0), 0);
    $('#statDiscovered').innerHTML = `${discovered} <small>/ ${SPECIES.length}</small>`;
    $('#statResidents').textContent = residents;
    $('#statVisitors').textContent = visitors;
    $('#statQuantity').textContent = quantity;
    $('#discoveryProgress').style.width = `${discovered / SPECIES.length * 100}%`;
    const percent = Math.round(discovered / SPECIES.length * 100);
    $('#ringNumber').textContent = `${percent}%`;
    $('#progressRing').style.setProperty('--progress', `${percent}%`);
    $('#collectionCount').textContent = `${discovered} sur ${SPECIES.length} piñatas`;
    $('#collectionHeaderCount').textContent = `${discovered}/${SPECIES.length}`;
    $('#navSeen').textContent = `${discovered}/${SPECIES.length}`;
    $('#residentCount').textContent = residents;
    $('#visitorCount').textContent = visitors;
    renderHomeGardenSummary();
  }
  function renderHomeGardenSummary() {
    const host = $('#homeGardenSummary');
    const entries = Object.entries(state.garden).filter(([id]) => isDiscovered(id)).slice(0,4);
    if (!entries.length) {
      host.className = 'empty-state compact';
      host.innerHTML = '<span>🌱</span><p>Ton jardin attend ses premières piñatas.</p><button class="small-button" data-view="collection">Commencer ma collection</button>';
      host.querySelector('[data-view]')?.addEventListener('click', (event) => {
        setView(event.currentTarget.dataset.view);
      });
      return;
    }
    host.className = 'home-garden-list';
    host.innerHTML = entries.map(([id,g]) => {
      const s = speciesById(id); if (!s) return '';
      return `<div class="home-garden-item"><span>${emojiFor(s.name)}</span><b>${escapeHtml(s.name)}</b><small>${g.status === 'resident' ? 'Résidente' : 'Visiteuse'} · ×${g.quantity || 1}</small></div>`;
    }).join('');
  }
  function renderCollection() {
    const query = $('#speciesSearch').value.trim().toLocaleLowerCase('fr');
    let list = SPECIES.filter(s => s.name.toLocaleLowerCase('fr').includes(query));
    if (speciesFilter === 'seen') list = list.filter(s => isDiscovered(s.id));
    if (speciesFilter === 'unseen') list = list.filter(s => !isDiscovered(s.id));
    list.sort((a,b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));
    $('#speciesGrid').innerHTML = list.map(s => {
      const seen = isDiscovered(s.id);
      const image = s.image ? `<img class="species-image" src="${escapeHtml(s.image)}" ${s.imageFallback ? `data-fallback="${escapeHtml(s.imageFallback)}"` : ''} alt="${seen ? escapeHtml(s.name) : 'Piñata non découverte'}" loading="lazy"><span class="art-symbol image-fallback" hidden aria-hidden="true">${emojiFor(s.name)}</span>` : `<span class="art-symbol" aria-hidden="true">${emojiFor(s.name)}</span>`;
      return `<article class="species-card ${seen ? '' : 'undiscovered'}" data-species="${s.id}">
        <div class="species-art"><span class="species-number">#${String(s.number).padStart(2,'0')}</span><span class="species-state">${seen ? 'DÉCOUVERTE' : 'INCONNUE'}</span>${image}</div>
        <div class="species-meta"><div class="species-name">${escapeHtml(s.name)}</div><div class="species-action">${seen ? 'Espèce découverte' : 'Espèce à découvrir'}</div><button class="species-card-action ${seen ? 'info-action' : 'discover-action'}" data-species-action="${seen ? 'info' : 'discover'}" data-species-id="${s.id}">${seen ? 'Info' : 'Découverte'}</button></div>
      </article>`;
    }).join('') || '<div class="garden-empty"><span>🔎</span><h3>Aucun résultat</h3><p>Essaie un autre nom.</p></div>';
    $$('.species-image', $('#speciesGrid')).forEach(img => img.addEventListener('error', () => {
      const fallback = img.dataset.fallback;
      if (fallback && img.src !== fallback) { img.src = fallback; img.dataset.fallback = ''; return; }
      img.hidden = true;
      if (img.nextElementSibling) img.nextElementSibling.hidden = false;
    }, { once: false }));
    $$('[data-species-action]', $('#speciesGrid')).forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.speciesId;
      if (button.dataset.speciesAction === 'info') openSpecies(id);
      else discoverSpecies(id);
    }));
  }
  function discoverSpecies(id) {
    const s = speciesById(id); if (!s || isDiscovered(id)) return;
    const confirmed = window.confirm(`Confirmer la découverte de ${s.name} ?\n\nCette piñata ne sera plus affichée en silhouette dans la Piñathèque.`);
    if (!confirmed) return;
    state.discovered.push(id);
    saveState(); renderCollection(); renderGardenPicker();
    showToast(`${s.name} ajoutée à tes découvertes !`);
  }
  function openSpecies(id) {
    const s = speciesById(id); if (!s || !isDiscovered(id)) return;
    activeSpeciesId = id;
    renderSpeciesDialog(s);
    $('#speciesDialog').showModal();
  }
  function renderSpeciesDialog(s) {
    const req = VERIFIED_REQUIREMENTS[s.id];
    const garden = getGardenEntry(s.id);
    const sections = [
      ['Apparition',req?.appearance],['Visite',req?.visit],['Résidence',req?.resident],['Reproduction',req?.romance]
    ];
    $('#dialogContent').innerHTML = `<div class="dialog-body"><span class="eyebrow">FICHE DE PIÑATA · N° ${String(s.number).padStart(2,'0')}</span><h2>${escapeHtml(s.name)}</h2><p class="muted">Espèce de <i>Viva Piñata : Trouble in Paradise</i>.</p>
      ${sections.map(([title,items]) => `<div class="detail-block"><h4>${title}</h4>${items?.length ? `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : '<div class="detail-pending">Conditions détaillées non encore vérifiées dans cette version. Consulte la source communautaire pour cette espèce.</div>'}</div>`).join('')}
      <div class="dialog-actions"><button class="primary-button" id="manageGardenFromDialog">Gérer dans Mon Jardin</button><button class="secondary-button" id="markUnseenFromDialog">Réinitialiser la découverte</button></div>
      <p class="source-note">${req ? `Conditions recoupées depuis une fiche de guide en français. <a href="${req.source}" target="_blank" rel="noopener">Voir la source ↗</a>` : 'Les données de cette fiche sont volontairement signalées comme à vérifier plutôt que complétées par supposition.'} · <a href="https://pinataisland.info/viva/${encodeURIComponent(s.name)}" target="_blank" rel="noopener">Consulter PinataIsland ↗</a></p></div>`;
    $('#manageGardenFromDialog')?.addEventListener('click', () => { $('#speciesDialog').close(); setView('garden'); $('#gardenSpeciesSearch').value = s.name; renderGardenPicker(); });
    $('#markUnseenFromDialog')?.addEventListener('click', () => {
      state.discovered = state.discovered.filter(x => x !== s.id);
      delete state.garden[s.id]; saveState(); renderCollection(); renderGarden(); renderGardenPicker(); $('#speciesDialog').close(); showToast('Découverte réinitialisée.');
    });
  }
  function addToGarden(id, status) {
    if (!isDiscovered(id)) { showToast('Découvre cette piñata avant de l’ajouter.'); return; }
    const existing = state.garden[id];
    if (existing) {
      existing.status = status;
      existing.quantity = Math.max(1, Number(existing.quantity) || 1);
      existing.family = !!existing.family;
      existing.house = !!existing.house;
    } else {
      state.garden[id] = {status,quantity:1,family:false,house:false};
    }
    saveState(); renderGarden(); renderGardenPicker();
    const s = speciesById(id);
    showToast(`${s.name} ${status === 'resident' ? 'ajoutée comme résidente' : 'ajoutée comme visiteuse'}.`);
  }
  function renderGardenPicker() {
    const host = $('#gardenPickerResults');
    if (!host) return;
    const query = $('#gardenSpeciesSearch').value.trim().toLocaleLowerCase('fr');
    if (!query) {
      host.innerHTML = '<p class="picker-hint">Commence à saisir le nom d’une piñata pour l’ajouter.</p>';
      return;
    }
    const matches = SPECIES.filter(s => isDiscovered(s.id) && s.name.toLocaleLowerCase('fr').includes(query)).slice(0,8);
    if (!matches.length) {
      host.innerHTML = '<p class="picker-hint">Aucune piñata découverte ne correspond à cette recherche.</p>';
      return;
    }
    host.innerHTML = matches.map(s => {
      const current = state.garden[s.id];
      const image = s.image ? `<img src="${escapeHtml(s.image)}" ${s.imageFallback ? `data-fallback="${escapeHtml(s.imageFallback)}"` : ''} alt="" loading="lazy"><span class="picker-emoji" hidden>${emojiFor(s.name)}</span>` : `<span class="picker-emoji">${emojiFor(s.name)}</span>`;
      return `<div class="picker-result" data-picker-id="${s.id}"><div class="picker-thumb">${image}</div><b>${escapeHtml(s.name)}</b><div class="picker-actions"><button class="picker-add ${current?.status === 'resident' ? 'already-added' : ''}" data-add-status="resident" ${current?.status === 'resident' ? 'disabled' : ''}>${current?.status === 'resident' ? 'Résidente ✓' : '＋ Résidente'}</button><button class="picker-add visitor-add ${current?.status === 'visitor' ? 'already-added' : ''}" data-add-status="visitor" ${current?.status === 'visitor' ? 'disabled' : ''}>${current?.status === 'visitor' ? 'Visiteuse ✓' : '＋ Visiteuse'}</button></div></div>`;
    }).join('');
    $$('.picker-result img',host).forEach(img => img.addEventListener('error', () => {
      const fallback = img.dataset.fallback;
      if (fallback && img.src !== fallback) { img.src = fallback; img.dataset.fallback = ''; return; }
      img.hidden = true; if (img.nextElementSibling) img.nextElementSibling.hidden = false;
    }));
    $$('[data-picker-id]',host).forEach(row => row.querySelectorAll('[data-add-status]').forEach(button => button.addEventListener('click', () => {
      addToGarden(row.dataset.pickerId, button.dataset.addStatus);
      $('#gardenSpeciesSearch').value = '';
      renderGardenPicker();
    })));
  }
  function renderGarden() {
    const host = $('#gardenList');
    const entries = Object.entries(state.garden).filter(([id,g]) => isDiscovered(id) && g.status === gardenTab).sort((a,b) => speciesById(a[0]).name.localeCompare(speciesById(b[0]).name));
    host.innerHTML = entries.length ? entries.map(([id,g]) => {
      const s = speciesById(id);
      const image = s.image ? `<img src="${escapeHtml(s.image)}" ${s.imageFallback ? `data-fallback="${escapeHtml(s.imageFallback)}"` : ''} alt="${escapeHtml(s.name)}" loading="lazy"><span class="garden-emoji" hidden>${emojiFor(s.name)}</span>` : `<span class="garden-emoji">${emojiFor(s.name)}</span>`;
      const residentControls = g.status === 'resident' ? `<button class="check-pill ${g.family?'checked':''}" data-toggle="family">♡ Famille ${g.family?'✓':''}</button><button class="check-pill ${g.house?'checked':''}" data-toggle="house">⌂ Maison ${g.house?'✓':''}</button>` : '';
      const promoteButton = g.status === 'visitor' ? `<button class="promote-button" data-promote>Ajouter une Résidente</button>` : '';
      return `<article class="garden-row" data-garden-id="${id}"><div class="garden-thumb">${image}</div><div class="garden-info"><h3>${escapeHtml(s.name)}</h3><small>${g.status === 'resident' ? 'Résidente dans ton jardin' : 'Visiteuse'}</small></div><div class="garden-controls"><div class="qty-control"><button data-qty="-1" aria-label="Diminuer la quantité">−</button><b>${Math.max(1,Number(g.quantity)||1)}</b><button data-qty="1" aria-label="Augmenter la quantité">+</button></div><button class="garden-info-button" data-info aria-label="Afficher les informations sur ${escapeHtml(s.name)}">Info</button>${residentControls}${promoteButton}<button class="remove-button" data-remove>Retirer</button></div></article>`;
    }).join('') : `<div class="garden-empty"><span>${gardenTab === 'resident' ? '🏡' : '🦋'}</span><h3>${gardenTab === 'resident' ? 'Aucune piñata résidente pour le moment' : 'Aucune visiteuse pour le moment'}</h3><p>Utilise le champ de recherche ci-dessus pour ajouter une piñata découverte.</p><button class="small-button" data-view="collection">Ouvrir la Piñathèque</button></div>`;
    
    host.querySelector('[data-view]')?.addEventListener('click', (event) => {
      setView(event.currentTarget.dataset.view);
    });
    
    $$('.garden-row',host).forEach(row => {
      const id = row.dataset.gardenId;
      row.querySelectorAll('[data-qty]').forEach(btn => btn.addEventListener('click', () => { const g=state.garden[id]; g.quantity=Math.max(1,Math.min(999,(Number(g.quantity)||1)+Number(btn.dataset.qty))); saveState(); renderGarden(); }));
      row.querySelector('[data-info]')?.addEventListener('click', () => openSpecies(id));
      row.querySelectorAll('[data-toggle]').forEach(btn => btn.addEventListener('click', () => { const key=btn.dataset.toggle; state.garden[id][key]=!state.garden[id][key]; saveState(); renderGarden(); }));
      row.querySelector('[data-promote]')?.addEventListener('click', () => {
        const entry = state.garden[id];
        if (!entry || entry.status !== 'visitor') return;
        entry.status = 'resident';
        entry.family = false;
        entry.house = false;
        saveState();
        renderGarden();
        renderGardenPicker();
        showToast(`${speciesById(id).name} ajoutée comme résidente.`);
      });
      row.querySelector('[data-remove]').addEventListener('click', () => { delete state.garden[id]; saveState(); renderGarden(); renderGardenPicker(); showToast('Piñata retirée du jardin.'); });
      const img = row.querySelector('.garden-thumb img');
      if (img) img.addEventListener('error', () => { const fallback=img.dataset.fallback; if(fallback&&img.src!==fallback){img.src=fallback;img.dataset.fallback='';return;} img.hidden=true; if(img.nextElementSibling) img.nextElementSibling.hidden=false; });
    });
  }
  function renderFertilizer() {
    const query = $('#plantSearch').value.trim().toLocaleLowerCase('fr');
    const category = $('#plantCategory').value;
    const plants = PLANTS.filter(p => (category==='all'||p.category===category) && `${p.name} ${p.en}`.toLocaleLowerCase('fr').includes(query));
    const icon = {flower:'🌸',vegetable:'🥕',tree:'🌳',other:'🌿'};
    $('#fertilizerGrid').innerHTML = plants.map(p => `<article class="plant-card"><span class="plant-icon">${icon[p.category]}</span><div><b>${escapeHtml(p.name)}</b><small>${escapeHtml(p.en)}</small></div><div class="fert-colors" title="${p.fert.join(' et ')}">${p.fert.map(color=>`<span class="fert-dot" data-color="${color}" title="Engrais ${color.toLowerCase()}"></span>`).join('')}</div></article>`).join('') || '<div class="garden-empty"><h3>Aucune plante trouvée</h3><p>Essaie un autre terme de recherche.</p></div>';
  }
  function exportData() {
    const payload = {app:'PinataParadise',version:1,exportedAt:new Date().toISOString(),data:state};
    const content = JSON.stringify(payload,null,2);
    const filename = `pinata-paradise-sauvegarde-${new Date().toISOString().slice(0,10)}.json`;
    if (window.AndroidFileBridge && typeof window.AndroidFileBridge.saveJson === 'function') {
      window.AndroidFileBridge.saveJson(filename, content);
      return;
    }
    const blob = new Blob([content],{type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Sauvegarde exportée.');
  }
  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed=JSON.parse(reader.result); const data=parsed.data || parsed;
        if (!data || !Array.isArray(data.discovered) || typeof data.garden!=='object') throw new Error('Format invalide');
        const validDiscovered=data.discovered.filter(id=>SPECIES.some(s=>s.id===id));
        const validGarden={};
        Object.entries(data.garden).forEach(([id,g])=>{if(SPECIES.some(s=>s.id===id)&&validDiscovered.includes(id)&&g&&['resident','visitor'].includes(g.status)) validGarden[id]={status:g.status,quantity:Math.max(1,Math.min(999,Number(g.quantity)||1)),family:!!g.family,house:!!g.house};});
        state={discovered:[...new Set(validDiscovered)],garden:validGarden,notes:typeof data.notes==='string'?data.notes:''};
        saveState(); $('#notesText').value=state.notes; $('#noteLength').textContent=`${state.notes.length} caractère${state.notes.length>1?'s':''}`; renderCollection(); renderGarden(); renderGardenPicker(); showToast('Sauvegarde importée avec succès.');
      } catch(error) { showToast('Fichier invalide ou incompatible.'); }
      $('#importFile').value='';
    };
    reader.readAsText(file);
  }

  // Navigation
  $$('[data-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
  $('#speciesSearch').addEventListener('input',renderCollection);
  $('#collectionBackTop').addEventListener('click', () => {
    $('#view-collection').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('#resetSpeciesBtn').addEventListener('click', () => {
    if (!state.discovered.length && Object.keys(state.garden).length === 0) { showToast('Toutes les piñatas sont déjà réinitialisées.'); return; }
    const confirmed = window.confirm('Réinitialiser les piñatas ?\n\nLes 88 piñatas repasseront en silhouette et Mon Jardin sera vidé : toutes les Résidentes et Visiteuses seront supprimées.');
    if (!confirmed) return;
    state.discovered = [];
    state.garden = {};
    saveState();
    renderCollection();
    renderGarden();
    renderGardenPicker();
    showToast('Toutes les découvertes ont été réinitialisées.');
  });
  $('#gardenSpeciesSearch').addEventListener('input',renderGardenPicker);
  $$('.filter-button').forEach(button => button.addEventListener('click',()=>{$$('.filter-button').forEach(b=>b.classList.toggle('selected',b===button));speciesFilter=button.dataset.filter;renderCollection();}));
  $$('.garden-tab').forEach(button=>button.addEventListener('click',()=>{$$('.garden-tab').forEach(b=>b.classList.toggle('selected',b===button));gardenTab=button.dataset.gardenTab;renderGarden();}));
  $('#plantSearch').addEventListener('input',renderFertilizer);
  $('#plantCategory').addEventListener('change',renderFertilizer);
  $('#notesText').value=state.notes;
  $('#notesText').addEventListener('input',()=>{state.notes=$('#notesText').value;saveState();$('#noteLength').textContent=`${state.notes.length} caractère${state.notes.length>1?'s':''}`;$('#noteSaved').textContent='Enregistré automatiquement';});
  $('#noteLength').textContent=`${state.notes.length} caractère${state.notes.length>1?'s':''}`;
  $('#exportBtn').addEventListener('click',exportData);
  $('#importBtn').addEventListener('click',()=>$('#importFile').click());
  $('#importFile').addEventListener('change',e=>importData(e.target.files[0]));
  $('#closeDialog').addEventListener('click',()=>$('#speciesDialog').close());
  $('#speciesDialog').addEventListener('click',e=>{if(e.target===$('#speciesDialog'))$('#speciesDialog').close();});

  // Initialisation
  updateDashboard(); renderCollection(); renderGarden(); renderGardenPicker(); renderFertilizer();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('Service worker non enregistré',err));
})();
