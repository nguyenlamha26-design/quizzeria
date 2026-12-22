// =====================================================================
//  Quizzeria — pages de l'onglet Outils : assembler des PDF, Word en
//  PDF, créer un graphique, transformer un document en graphique.
// =====================================================================
(function () {
  'use strict';
  const QZ = window.QZ, D = QZ.documents, G = QZ.graphiques;
  const t = (k, v) => QZ.t(k, v);
  let ui, zone; // fournis par app.js : modale, toast, esc, et <main>
  const $ = (s, r) => (r || zone).querySelector(s);
  const $$ = (s, r) => [...(r || zone).querySelectorAll(s)];
  const esc = (s) => ui.esc(s);
  const theme = () => document.documentElement.dataset.theme;
  const sansExt = (n) => n.replace(/\.[^.]+$/, '');
  const taille = (o) => (o >= 1e6 ? new Intl.NumberFormat(QZ.langue, { maximumFractionDigits: 1 }).format(o / 1e6) + ' Mo' : Math.max(1, Math.round(o / 1e3)) + ' Ko').replace('o', QZ.langue === 'fr' ? 'o' : 'B').replace('KB', 'kB');
  const messageErreur = (e) => {
    const c = e && e.message;
    return t({ protege: 'outils.e.protege', reseau: 'outils.e.reseau', vide: 'erreur.vide', format: 'erreur.format', doc: 'erreur.doc' }[c] || 'erreur.lecture');
  };

  const OUTILS = [
    { id: 'pdf', emoji: '📎' }, { id: 'word', emoji: '📄' }, { id: 'graphique', emoji: '📊' }, { id: 'document', emoji: '🔎' },
  ];

  QZ.vueOutils = function (args, outils) {
    ui = outils; zone = outils.main;
    const vue = { pdf: vuePdf, word: vueWord, graphique: vueGraphique, document: vueDocument }[args[0]];
    return vue ? vue() : vueListe();
  };

  const entete = (id) => `<a class="retour" href="#/outils">← ${t('outils.page')}</a>
    <h1>${OUTILS.find((o) => o.id === id).emoji} ${t('outils.' + id)}</h1><p class="chapo">${t('outils.' + id + '.chapo')}</p>`;

  function vueListe() {
    zone.innerHTML = `<h1>🧰 ${t('outils.page')}</h1><p class="chapo">${t('outils.chapo')}</p>
      <div class="grille-outils-cartes">${OUTILS.map((o) => `<a class="carte outil" href="#/outils/${o.id}"><span class="gros-emoji">${o.emoji}</span><h2>${t('outils.' + o.id)}</h2><p>${t('outils.' + o.id + '.d')}</p></a>`).join('')}
      <a class="carte outil" href="#/conseils/outils"><span class="gros-emoji">🍅</span><h2>${t('outils.temps')}</h2><p>${t('outils.temps.d')}</p></a></div>
      <p class="bandeau">🔒 ${t('outils.prive')}</p>`;
  }

  // Zone de dépôt commune à tous les outils.
  const depotHtml = (texte, aide, accept, multiple) => `<div class="depot" tabindex="0" role="button" aria-label="${esc(texte)}"><span class="gros-emoji" aria-hidden="true">📄</span><strong>${esc(texte)}</strong><span class="doux petit">${esc(aide)}</span><input type="file" accept="${accept}" ${multiple ? 'multiple' : ''} hidden></div>`;
  function brancherDepot(recevoir) {
    const d = $('.depot'), i = $('input', d);
    d.onclick = () => i.click();
    i.onclick = (e) => e.stopPropagation();
    d.onkeydown = (e) => { if (e.target === d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); i.click(); } };
    d.ondragover = (e) => { e.preventDefault(); d.classList.add('survol'); };
    d.ondragleave = () => d.classList.remove('survol');
    d.ondrop = (e) => { e.preventDefault(); d.classList.remove('survol'); if (e.dataTransfer.files.length) recevoir([...e.dataTransfer.files]); };
    i.onchange = () => { const f = [...i.files]; i.value = ''; if (f.length) recevoir(f); };
  }

  // Résultat PDF : aperçu de la première page et téléchargement.
  async function montrerPdf(el, octets, nom, note) {
    el.hidden = false;
    el.innerHTML = `<h2>✅ ${t('outils.pret')}</h2>
      <p id="r-info">${esc(nom)} · ${taille(octets.length)}</p>${note ? `<p class="bandeau">${esc(note)}</p>` : ''}
      <button class="btn primaire grand" id="r-tele">⬇️ ${t('outils.telecharger')}</button>
      <canvas class="apercu-pdf" role="img" aria-label="${esc(t('outils.apercu'))}"></canvas>`;
    $('#r-tele', el).onclick = () => D.telecharger(octets, nom, 'application/pdf');
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    try {
      const n = await D.apercu(octets, $('canvas', el));
      if (el.isConnected) $('#r-info', el).textContent = `${nom} · ${t('outils.pages', { n })} · ${taille(octets.length)}`;
    } catch (e) { const c = $('canvas', el); if (c) c.remove(); }
  }

  // =====================================================================
  //  ASSEMBLER DES PDF
  // =====================================================================
  const sources = []; // { nom, doc, total, pages }
  function vuePdf() {
    zone.innerHTML = `${entete('pdf')}
      <section class="carte">${depotHtml(t('pdf.depot'), t('pdf.formats'), '.pdf,.docx,application/pdf', true)}
        <ol class="fichiers" id="p-liste"></ol>
        <div class="rangee fin" id="p-actions"><button class="btn" id="p-vider">🧹 ${t('creer.vider')}</button><button class="btn primaire grand" id="p-go">📎 ${t('pdf.go')}</button></div>
      </section>
      <section class="carte" id="p-res" hidden></section>`;
    const res = $('#p-res'), depot = $('.depot');

    function lister() {
      if (!depot.isConnected) return;
      res.hidden = true;
      $('#p-actions').hidden = !sources.length;
      $('#p-go').disabled = !sources.length;
      $('#p-liste').innerHTML = sources.map((s, i) => `<li data-i="${i}">
        <span class="nom"><b>${esc(s.nom)}</b><small class="doux">${t('outils.pages', { n: s.total })}</small></span>
        <label class="pages"><span>${t('pdf.pages')}</span><input value="${esc(s.pages)}" placeholder="${t('pdf.pages.ex')}" inputmode="text"></label>
        <span class="q-actions"><button class="btn-icone" data-d="-1" ${i ? '' : 'disabled'} aria-label="${t('jeu.monter')} : ${esc(s.nom)}">▲</button><button class="btn-icone" data-d="1" ${i < sources.length - 1 ? '' : 'disabled'} aria-label="${t('jeu.descendre')} : ${esc(s.nom)}">▼</button><button class="btn-icone" data-x aria-label="${t('edit.suppr')} : ${esc(s.nom)}">🗑️</button></span></li>`).join('');
      $$('#p-liste li').forEach((li) => {
        const i = +li.dataset.i;
        $('input', li).oninput = (e) => { sources[i].pages = e.target.value; res.hidden = true; e.target.classList.toggle('invalide', !D.pagesChoisies(e.target.value, sources[i].total)); };
        $('input', li).classList.toggle('invalide', !D.pagesChoisies(sources[i].pages, sources[i].total));
        $$('[data-d]', li).forEach((b) => (b.onclick = () => { const j = i + +b.dataset.d; [sources[i], sources[j]] = [sources[j], sources[i]]; lister(); }));
        $('[data-x]', li).onclick = () => { sources.splice(i, 1); lister(); };
      });
    }

    brancherDepot(async (fichiers) => {
      depot.classList.add('charge');
      for (const f of fichiers) {
        try {
          let octets;
          if (D.estPdf(f)) octets = await f.arrayBuffer();
          else if (D.estDocx(f)) octets = (await D.wordEnPdf(f)).octets;
          else throw new Error(/\.doc$/i.test(f.name) ? 'doc' : 'format');
          const doc = await D.ouvrirPdf(octets);
          sources.push({ nom: f.name, doc, total: doc.getPageCount(), pages: '' });
        } catch (e) { ui.toast(f.name + ' — ' + messageErreur(e)); }
      }
      depot.classList.remove('charge');
      lister();
    });
    $('#p-vider').onclick = () => { sources.length = 0; lister(); };
    $('#p-go').onclick = async () => {
      if (sources.length < 2 && !sources[0].pages.trim()) { ui.toast(t('pdf.e.deux')); return; }
      const mauvais = sources.findIndex((s) => !D.pagesChoisies(s.pages, s.total));
      if (mauvais >= 0) { ui.toast(t('pdf.e.pages', { nom: sources[mauvais].nom, n: sources[mauvais].total })); $$('#p-liste input')[mauvais].focus(); return; }
      const b = $('#p-go');
      b.disabled = true;
      try { const r = await D.assembler(sources); if (res.isConnected) await montrerPdf(res, r.octets, sansExt(sources[0].nom) + '-' + t('pdf.suffixe') + '.pdf'); }
      catch (e) { ui.toast(messageErreur(e)); }
      b.disabled = false;
    };
    lister();
  }

  // =====================================================================
  //  WORD → PDF
  // =====================================================================
  let word = null;
  function vueWord() {
    zone.innerHTML = `${entete('word')}
      <section class="carte">${depotHtml(t('word.depot'), t('word.formats'), '.docx', false)}
        <div id="w-suite" ${word ? '' : 'hidden'}><p class="fichier-choisi">📄 <b id="w-nom">${esc(word ? word.name : '')}</b></p>
          <div class="grille-deux">
            <div class="choix-word"><h3>${t('word.simple')}</h3><p class="petit doux">${t('word.simple.d')}</p><button class="btn primaire" id="w-go">📄 ${t('word.simple.go')}</button></div>
            <div class="choix-word"><h3>${t('word.exact')}</h3><p class="petit doux">${t('word.exact.d')}</p><button class="btn" id="w-imprimer">🖨️ ${t('word.exact.go')}</button></div>
          </div></div>
      </section>
      <section class="carte" id="w-res" hidden></section>`;
    const res = $('#w-res');
    brancherDepot(([f]) => {
      if (!D.estDocx(f)) { ui.toast(t(/\.doc$/i.test(f.name) ? 'erreur.doc' : 'word.e.format')); return; }
      word = f; res.hidden = true;
      $('#w-nom').textContent = f.name; $('#w-suite').hidden = false;
    });
    const pendant = async (b, action) => {
      b.disabled = true;
      try { await action(); } catch (e) { ui.toast(messageErreur(e)); }
      b.disabled = false;
    };
    $('#w-go').onclick = (e) => pendant(e.currentTarget, async () => {
      const f = word, r = await D.wordEnPdf(f);
      if (res.isConnected) await montrerPdf(res, r.octets, sansExt(f.name) + '.pdf', r.imagesPerdues ? t('word.images', { n: r.imagesPerdues }) : '');
    });
    $('#w-imprimer').onclick = (e) => pendant(e.currentTarget, () => D.imprimerWord(word));
  }

  // =====================================================================
  //  CRÉER UN GRAPHIQUE
  // =====================================================================
  const TYPES = [['colonnes', '📊'], ['barres', '📶'], ['courbe', '📈'], ['secteurs', '🥧'], ['points', '✴️']];
  const vierge = () => ({ type: 'colonnes', titre: '', axeX: '', axeY: '', valeurs: true, series: [''], lignes: [['', ''], ['', ''], ['', '']], perso: false });
  const exemple = () => ({ type: 'colonnes', valeurs: true, perso: false, titre: t('graph.ex.titre'), axeX: t('graph.ex.x'), axeY: t('graph.ex.y'), series: [t('graph.ex.y')], lignes: t('graph.ex.l').split('|').map((x, i) => [x, ['45', '60', '30', '75', '50'][i]]) });
  let graphe = null;
  function lireGraphe() {
    if (graphe) return graphe;
    const g = QZ.store.lire('graphique', null);
    graphe = g && Array.isArray(g.lignes) && Array.isArray(g.series) && g.series.length ? Object.assign(vierge(), g) : exemple();
    return graphe;
  }
  const garder = () => QZ.store.ecrire('graphique', graphe);

  function vueGraphique() {
    let g = lireGraphe();
    zone.innerHTML = `${entete('graphique')}
      <div class="atelier-graphe">
        <section class="carte">
          <div class="puces-filtre types-graphe" role="radiogroup" aria-label="${t('graph.type')}">${TYPES.map(([id, e]) => `<button class="puce" role="radio" data-type="${id}">${e} ${t('graph.t.' + id)}</button>`).join('')}</div>
          <p class="petit doux" id="g-aide"></p>
          <label class="champ"><span>${t('graph.titre')}</span><input id="g-titre" maxlength="140"></label>
          <div class="reglages-ligne" id="g-axes"><label class="champ"><span>${t('graph.axeX')}</span><input id="g-axeX" maxlength="60"></label><label class="champ"><span>${t('graph.axeY')}</span><input id="g-axeY" maxlength="60"></label></div>
          <label class="case" id="g-valeurs-bloc"><input type="checkbox" id="g-valeurs"> ${t('graph.valeurs')}</label>
          <h2>${t('graph.donnees')}</h2><p class="petit doux">${t('graph.coller')}</p>
          <div class="grille-donnees" id="g-grille"></div>
          <div class="rangee"><button class="btn petit" id="g-ligne">➕ ${t('graph.ligne')}</button><button class="btn petit" id="g-serie">➕ ${t('graph.colonne')}</button><button class="btn petit" id="g-exemple">✨ ${t('graph.exemple')}</button><button class="btn petit" id="g-vider">🧹 ${t('creer.vider')}</button></div>
        </section>
        <section class="carte" id="g-apercu"><div id="g-dessin" class="dessin"></div>
          <div class="rangee"><button class="btn primaire" id="g-png">⬇️ PNG</button><button class="btn" id="g-svg">⬇️ SVG</button><a class="btn" href="#/outils/document">🔎 ${t('graph.depuis')}</a></div>
        </section>
      </div>`;

    const dessin = $('#g-dessin');
    function dessiner() {
      let ok = true;
      try { dessin.innerHTML = G.dessiner(g, { largeur: Math.max(300, Math.min(900, dessin.clientWidth || 600)), theme: theme() }); }
      catch (e) { ok = false; dessin.innerHTML = `<p class="dessin-vide">${t({ points: 'graph.e.points', negatif: 'graph.e.negatif' }[e.message] || 'graph.e.vide')}</p>`; }
      $('#g-png').disabled = $('#g-svg').disabled = !ok;
      if (ok) infobulle(dessin);
    }
    const change = () => { garder(); dessiner(); };
    const touche = () => { g.perso = true; change(); };

    function reglages() {
      $$('[data-type]').forEach((b) => { const a = b.dataset.type === g.type; b.classList.toggle('actif', a); b.setAttribute('aria-checked', a); });
      $('#g-titre').value = g.titre; $('#g-axeX').value = g.axeX; $('#g-axeY').value = g.axeY; $('#g-valeurs').checked = g.valeurs;
      $('#g-axes').hidden = g.type === 'secteurs';
      $('#g-valeurs-bloc').hidden = g.type === 'points' || (g.series.length > 1 && g.type !== 'secteurs');
      $('#g-aide').textContent = t('graph.t.' + g.type + '.d');
    }
    function grille() {
      $('#g-grille').innerHTML = `<table><thead><tr><th><span class="petit">${t('graph.etiquette')}</span></th>${g.series.map((s, k) => `<th><input data-s="${k}" value="${esc(s)}" placeholder="${t('graph.serie', { n: k + 1 })}" aria-label="${t('graph.nomserie', { n: k + 1 })}">${g.series.length > 1 ? `<button class="btn-icone" data-xs="${k}" aria-label="${t('edit.suppr')} : ${esc(s || t('graph.serie', { n: k + 1 }))}">✕</button>` : ''}</th>`).join('')}<th></th></tr></thead>
        <tbody>${g.lignes.map((l, i) => `<tr>${[0, ...g.series.map((_, k) => k + 1)].map((c) => `<td><input data-l="${i}" data-c="${c}" value="${esc(l[c])}" ${c ? 'inputmode="decimal"' : ''} aria-label="${t('graph.case', { l: i + 1, c: c + 1 })}"></td>`).join('')}<td><button class="btn-icone" data-xl="${i}" aria-label="${t('graph.suppr.ligne', { n: i + 1 })}">✕</button></td></tr>`).join('')}</tbody></table>`;
      const verifier = (e) => e.classList.toggle('invalide', e.dataset.c !== '0' && !!e.value.trim() && G.nombre(e.value, QZ.langue) === null);
      $$('[data-c]').forEach((e) => { verifier(e); e.oninput = () => { g.lignes[+e.dataset.l][+e.dataset.c] = e.value; verifier(e); touche(); }; });
      $$('[data-s]').forEach((e) => (e.oninput = () => { g.series[+e.dataset.s] = e.value; touche(); }));
      $$('[data-xl]').forEach((b) => (b.onclick = () => { g.lignes.splice(+b.dataset.xl, 1); if (!g.lignes.length) g.lignes.push(['', '']); tout(); touche(); }));
      $$('[data-xs]').forEach((b) => (b.onclick = () => { const k = +b.dataset.xs; g.series.splice(k, 1); g.lignes.forEach((l) => l.splice(k + 1, 1)); tout(); touche(); }));
      $('#g-serie').disabled = g.series.length >= G.MAX_SERIES;
      $('#g-ligne').disabled = g.lignes.length >= G.MAX_LIGNES;
    }
    const tout = () => { reglages(); grille(); dessiner(); };

    // Coller un tableau d'Excel, de Sheets ou de Word.
    $('#g-grille').onpaste = (e) => {
      const brut = e.clipboardData.getData('text').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
      if (!/[\t\n]/.test(brut)) return;
      e.preventDefault();
      const cible = e.target.dataset;
      let rows = brut.split('\n').map((l) => l.split('\t').map((c) => c.trim()));
      let l0 = +(cible.l || 0), c0 = cible.s !== undefined ? +cible.s + 1 : +(cible.c || 0);
      const nombres = (r) => r.slice(c0 ? 0 : 1).filter(Boolean).some((c) => G.nombre(c, QZ.langue) !== null);
      const enTete = rows.length > 1 && (cible.s !== undefined || (l0 === 0 && !nombres(rows[0]) && nombres(rows[1])));
      // Collé dans le coin d'un graphique non modifié : tout est remplacé, rien ne reste de l'exemple.
      if (!g.perso && l0 === 0 && c0 === 0) g = graphe = Object.assign(vierge(), { type: g.type, lignes: [], axeX: enTete ? rows[0][0] : '' });
      const nb = Math.min(G.MAX_SERIES + 1, c0 + Math.max(...rows.map((r) => r.length)));
      while (g.series.length < nb - 1) g.series.push('');
      if (enTete) { rows.shift().forEach((c, j) => { if (c0 + j > 0 && c0 + j <= g.series.length) g.series[c0 + j - 1] = c; }); l0 = 0; }
      const coupe = rows.length > G.MAX_LIGNES - l0;
      rows = rows.slice(0, G.MAX_LIGNES - l0);
      rows.forEach((r, i) => { const l = (g.lignes[l0 + i] = g.lignes[l0 + i] || []); r.forEach((c, j) => { if (c0 + j <= g.series.length) l[c0 + j] = c; }); });
      tout(); touche();
      if (coupe) ui.toast(t('graph.limite', { n: G.MAX_LIGNES }));
    };

    $$('[data-type]').forEach((b) => (b.onclick = () => { g.type = b.dataset.type; reglages(); change(); }));
    ['titre', 'axeX', 'axeY'].forEach((k) => ($('#g-' + k).oninput = (e) => { g[k] = e.target.value; touche(); }));
    $('#g-valeurs').onchange = (e) => { g.valeurs = e.target.checked; change(); };
    $('#g-ligne').onclick = () => { g.lignes.push(['', ...g.series.map(() => '')]); grille(); garder(); $(`[data-l="${g.lignes.length - 1}"][data-c="0"]`).focus(); };
    $('#g-serie').onclick = () => { g.series.push(''); tout(); garder(); $(`[data-s="${g.series.length - 1}"]`).focus(); };
    const remplacer = (n) => siLibre(() => { g = graphe = n; tout(); garder(); });
    $('#g-exemple').onclick = () => remplacer(exemple());
    $('#g-vider').onclick = () => remplacer(vierge());
    const export_ = () => G.dessiner(g, { largeur: 800, theme: 'clair' });
    $('#g-png').onclick = async () => { try { D.telecharger(await G.enPng(export_()), nomImage(g.titre) + '.png'); } catch (e) { ui.toast(t('graph.e.image')); } };
    $('#g-svg').onclick = () => D.telecharger(export_(), nomImage(g.titre) + '.svg', 'image/svg+xml');

    tout();
    let large = dessin.clientWidth;
    const taille_ = new ResizeObserver(() => { if (dessin.clientWidth !== large) { large = dessin.clientWidth; dessiner(); } });
    taille_.observe(dessin);
    const couleurs = suivreTheme(dessiner);
    return () => { taille_.disconnect(); couleurs(); };
  }

  const nomImage = (s) => (s || t('graph.fichier')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'graphique';
  // Demander avant d'écraser des données tapées à la main.
  function siLibre(action) {
    if (!lireGraphe().perso) return action();
    ui.modale(`<p class="modale-texte">${t('graph.ecraser')}</p><div class="rangee fin"><button class="btn" data-fermer>${t('annuler')}</button><button class="btn primaire" id="m-ok">${t('confirmer')}</button></div>`,
      (m, fermer) => { $('#m-ok', m).onclick = () => { fermer(); action(); }; });
  }
  function suivreTheme(action) {
    const o = new MutationObserver(action);
    o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });
    return () => o.disconnect();
  }

  function infobulle(boite) {
    const b = document.createElement('div');
    b.className = 'infobulle'; b.hidden = true;
    boite.appendChild(b);
    const montrer = (z, x, y) => {
      const [nom, ...reste] = z.dataset.info.split('\n');
      b.innerHTML = `<b>${esc(nom)}</b>${reste.map((r) => `<span>${esc(r)}</span>`).join('')}`;
      b.hidden = false;
      const r = boite.getBoundingClientRect();
      b.style.left = Math.max(0, Math.min(x - r.left + 12, r.width - b.offsetWidth)) + 'px';
      b.style.top = Math.max(0, y - r.top - b.offsetHeight - 10) + 'px';
    };
    $$('.zone', boite).forEach((z) => {
      z.onpointermove = z.onpointerdown = (e) => montrer(z, e.clientX, e.clientY);
      z.onpointerleave = z.onblur = () => (b.hidden = true);
      z.onfocus = () => { const r = z.getBoundingClientRect(); montrer(z, r.left + r.width / 2, r.top + r.height / 2); };
    });
  }

  // =====================================================================
  //  DOCUMENT → GRAPHIQUES
  // =====================================================================
  let lu = null; // { nom, texte, tableaux }
  let colle = '';
  function vueDocument() {
    zone.innerHTML = `${entete('document')}
      <section class="carte">${depotHtml(t('creer.depot'), t('docg.formats'), '.pdf,.docx,.txt,.md,.csv', false)}
        <div class="ou"><span>${t('creer.ou')}</span></div>
        <label class="champ"><span>${t('docg.coller')}</span><textarea id="d-texte" rows="6" placeholder="${t('docg.coller.ex')}">${esc(colle)}</textarea></label>
        <div class="rangee"><button class="btn primaire" id="d-go">🔎 ${t('docg.go')}</button><button class="btn" id="d-exemple">✨ ${t('creer.exemple')}</button></div>
      </section>
      <div id="d-res"></div>`;
    const res = $('#d-res'), depot = $('.depot');

    function montrer(defiler) {
      if (!lu || !res.isConnected) return;
      const { propositions, carte } = G.analyser(lu.texte, lu.tableaux, lu.nom);
      if (!propositions.length && !carte) { res.innerHTML = `<div class="carte vide"><span class="gros-emoji">🤷</span><h2>${t('docg.rien')}</h2><p>${t('docg.rien.t')}</p></div>`; return; }
      const chiffres = propositions.some((p) => p.origine !== 'mots');
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      res.innerHTML = `<h2>${t('docg.trouve')}${lu.nom ? ` — ${esc(lu.nom)}` : ''}</h2>
        <p class="doux">${t(chiffres ? 'docg.verifier' : 'docg.sanschiffres')}</p>
        <div class="grille-propositions">${propositions.map((p, i) => `<article class="carte"><span class="badge">${t('docg.o.' + p.origine)}</span><div class="dessin mini">${apercuDe(p.graphique)}</div><button class="btn primaire" data-p="${i}">✏️ ${t('docg.ouvrir')}</button></article>`).join('')}</div>
        ${carte ? `<section class="carte"><h2>🗺️ ${t('docg.carte')}</h2><p class="doux petit">${t('docg.carte.d')}</p><div class="dessin carte-mentale" tabindex="0" role="region" aria-label="${t('docg.carte')}">${G.dessinerCarte(carte, { theme: theme(), accent })}</div>
          <div class="rangee"><button class="btn primaire" id="d-png">⬇️ PNG</button><button class="btn" id="d-svg">⬇️ SVG</button></div></section>` : ''}`;
      $$('.mini', res).forEach(infobulle);
      $$('[data-p]', res).forEach((b) => (b.onclick = () => siLibre(() => { graphe = Object.assign(vierge(), propositions[+b.dataset.p].graphique); garder(); location.hash = '#/outils/graphique'; })));
      if (carte) {
        const code = () => G.dessinerCarte(carte, { theme: 'clair', accent });
        $('#d-svg').onclick = () => D.telecharger(code(), nomImage(carte.nom) + '.svg', 'image/svg+xml');
        $('#d-png').onclick = async () => { try { D.telecharger(await G.enPng(code()), nomImage(carte.nom) + '.png'); } catch (e) { ui.toast(t('graph.e.image')); } };
      }
      if (defiler) res.scrollIntoView({ behavior: 'smooth' });
    }
    const apercuDe = (g) => { try { return G.dessiner(g, { largeur: 440, theme: theme() }); } catch (e) { return ''; } };

    brancherDepot(async ([f]) => {
      depot.classList.add('charge');
      try {
        // Les tableaux d'un Word sont lus à part, avec toutes leurs colonnes.
        const docx = D.estDocx(f), tableaux = docx ? await QZ.extraction.lireTableauxDocx(f) : [];
        const texte = docx ? await QZ.extraction.lireDocx(f, { sansTableaux: true }) : await QZ.extraction.lireFichier(f);
        if (!texte.trim() && !tableaux.length) throw new Error('vide');
        const csv = /\.csv$/i.test(f.name);
        lu = { nom: sansExt(f.name).replace(/[_-]+/g, ' '), texte: csv ? '' : texte, tableaux: csv ? [{ titre: '', lignes: G.lireCsv(texte) }] : tableaux };
        montrer(true);
      } catch (e) { ui.toast(messageErreur(e)); }
      depot.classList.remove('charge');
    });
    $('#d-texte').oninput = (e) => { colle = e.target.value; };
    $('#d-go').onclick = () => { if (!colle.trim()) { ui.toast(t('docg.e.vide')); $('#d-texte').focus(); return; } lu = { nom: '', texte: colle, tableaux: [] }; montrer(true); };
    $('#d-exemple').onclick = () => { colle = $('#d-texte').value = t('docg.exemple'); $('#d-go').click(); };
    montrer(false);
    return suivreTheme(() => montrer(false));
  }
})();
