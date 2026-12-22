// =====================================================================
//  Quizzeria — application (routes, pages, jeu).
// =====================================================================
(function () {
  'use strict';
  const QZ = window.QZ;
  const C = QZ.comptes;
  const t = (k, v) => QZ.t(k, v);
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const main = () => document.getElementById('contenu');
  const melanger = QZ.gen.melanger;

  const TYPES = [
    { id: 'definition', emoji: '📖' },
    { id: 'trou', emoji: '✍️' },
    { id: 'date', emoji: '📅' },
    { id: 'vraifaux', emoji: '⚖️' },
    { id: 'liste', emoji: '📋' },
    { id: 'ordre', emoji: '🔢' },
    { id: 'association', emoji: '🔗' },
    { id: 'libre', emoji: '💬' },
  ];
  const emojiType = (id) => (TYPES.find((x) => x.id === id) || TYPES[7]).emoji;
  const PALETTES = [
    { id: 'tomate', c: '#e4572e' },
    { id: 'basilic', c: '#2f9e44' },
    { id: 'myrtille', c: '#5b5bd6' },
    { id: 'citron', c: '#d99a00' },
    { id: 'framboise', c: '#d6336c' },
    { id: 'ocean', c: '#1c7ed6' },
  ];
  const AVATARS = ['🍕', '🦊', '🐼', '🦉', '🐙', '🦄', '🐢', '🐝', '🌵', '🚀', '🎧', '📚', '🧠', '🌸', '⚡', '🐳'];

  // ------------------------------------------------------------ toast & modale
  let minuteurToast = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(() => el.classList.remove('visible'), 3200);
  }
  QZ.toast = toast;
  QZ.signalerPlein = () => toast(t('erreur.plein'));

  function modale(html, apres) {
    const fond = document.createElement('div');
    fond.className = 'modale-fond';
    fond.innerHTML = `<div class="modale carte" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(fond);
    const fermer = () => { fond.remove(); document.removeEventListener('keydown', echap); };
    const echap = (e) => { if (e.key === 'Escape') fermer(); };
    document.addEventListener('keydown', echap);
    fond.addEventListener('click', (e) => { if (e.target === fond || e.target.closest('[data-fermer]')) fermer(); });
    if (apres) apres(fond.firstElementChild, fermer);
    const premier = fond.querySelector('input, textarea, select, button');
    if (premier) premier.focus();
    return fermer;
  }
  function confirmer(msg, ok) {
    modale(`<p class="modale-texte">${esc(msg)}</p><div class="rangee fin"><button class="btn" data-fermer>${t('annuler')}</button><button class="btn danger" id="m-ok">${t('confirmer')}</button></div>`,
      (m, fermer) => { $('#m-ok', m).onclick = () => { fermer(); ok(); }; });
  }

  // ------------------------------------------------------------ réglages
  function appliquerApparence() {
    const r = C.reglages();
    const h = document.documentElement;
    h.dataset.theme = r.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'sombre' : 'clair');
    h.dataset.palette = r.palette || 'tomate';
    h.lang = QZ.langue;
    const b = document.getElementById('btn-theme');
    if (b) { b.textContent = h.dataset.theme === 'sombre' ? '☀️' : '🌙'; b.title = t('theme'); b.setAttribute('aria-label', t('theme')); }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = (PALETTES.find((p) => p.id === h.dataset.palette) || PALETTES[0]).c;
  }

  function traduirePage() {
    $$('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
    $$('[data-t-title]').forEach((el) => { el.title = t(el.dataset.tTitle); el.setAttribute('aria-label', t(el.dataset.tTitle)); });
    document.title = 'Quizzeria — ' + t('accroche');
    $('#choix-langue').value = QZ.langue;
  }

  function majBoutonCompte() {
    const p = C.actuel();
    const b = document.getElementById('btn-compte');
    b.innerHTML = p.invite ? `<span aria-hidden="true">👤</span><span class="txt">${t('nav.connexion')}</span>` : `<span aria-hidden="true">${esc(p.avatar)}</span><span class="txt">${esc(p.pseudo)}</span>`;
  }

  // ------------------------------------------------------------ données
  const donnees = () => C.donnees();
  const trouverQuiz = (id) => donnees().quiz.find((q) => q.id === id);
  function sauverQuiz(quiz) {
    const d = donnees();
    quiz.modifie = Date.now();
    const i = d.quiz.findIndex((q) => q.id === quiz.id);
    if (i >= 0) d.quiz[i] = quiz; else d.quiz.unshift(quiz);
    C.enregistrer(d);
  }

  // ------------------------------------------------------------ routeur
  const ROUTES = {
    '': vueAccueil,
    creer: vueCreer,
    quiz: vueMesQuiz,
    conseils: vueConseils,
    compte: vueCompte,
    partage: vuePartage,
    outils: (a) => { nettoyage = QZ.vueOutils(a, { main: main(), modale, toast, esc }) || null; },
  };
  let nettoyage = null;
  function router() {
    if (nettoyage) { nettoyage(); nettoyage = null; }
    const morceaux = location.hash.replace(/^#\/?/, '').split('/');
    const nom = morceaux[0] || '';
    const vue = ROUTES[nom] || vueAccueil;
    $$('.nav a').forEach((a) => a.classList.toggle('actif', a.dataset.route === (nom || 'accueil')));
    vue(morceaux.slice(1));
    main().focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  // =====================================================================
  //  ACCUEIL
  // =====================================================================
  function vueAccueil() {
    const d = donnees();
    const recents = d.quiz.slice().sort((a, b) => (b.joue || b.modifie || 0) - (a.joue || a.modifie || 0)).slice(0, 3);
    const conseil = QZ.CONSEILS[Math.floor(Date.now() / 864e5) % QZ.CONSEILS.length];
    const tc = conseil[QZ.langue] || conseil.fr;
    main().innerHTML = `
      <section class="heros">
        <div class="heros-texte">
          <p class="surtitre">${t('accueil.surtitre')}</p>
          <h1>${t('accueil.titre')}</h1>
          <p class="chapo">${t('accueil.chapo')}</p>
          <div class="rangee">
            <a class="btn primaire grand" href="#/creer">🍕 ${t('accueil.cta')}</a>
            <a class="btn grand" href="#/conseils">💡 ${t('accueil.cta2')}</a>
          </div>
          <p class="petit doux">${t('accueil.public')}</p>
        </div>
        <div class="heros-image" aria-hidden="true">${QZ.logo(220)}</div>
      </section>

      <section class="etapes-accueil">
        <div class="carte etape"><span class="rond">1</span><h3>${t('accueil.e1')}</h3><p>${t('accueil.e1t')}</p></div>
        <div class="carte etape"><span class="rond">2</span><h3>${t('accueil.e2')}</h3><p>${t('accueil.e2t')}</p></div>
        <div class="carte etape"><span class="rond">3</span><h3>${t('accueil.e3')}</h3><p>${t('accueil.e3t')}</p></div>
      </section>

      ${recents.length ? `<section><h2>${t('accueil.reprendre')}</h2><div class="grille-quiz">${recents.map(carteQuiz).join('')}</div></section>` : ''}

      <section>
        <h2>${t('accueil.types')}</h2>
        <div class="grille-types">${TYPES.map((x) => `<div class="carte type"><span class="gros-emoji">${x.emoji}</span><h3>${t('type.' + x.id)}</h3><p>${t('type.' + x.id + '.d')}</p></div>`).join('')}</div>
      </section>

      <section class="carte conseil-jour">
        <span class="gros-emoji">${conseil.emoji}</span>
        <div><p class="surtitre">${t('accueil.conseil')}</p><h3>${esc(tc.titre)}</h3><p>${esc(tc.resume)}</p>
        <a href="#/conseils/${conseil.id}">${t('accueil.lire')} →</a></div>
      </section>`;
    brancherCartesQuiz();
  }

  // =====================================================================
  //  CRÉER UN QUIZ
  // =====================================================================
  const brouillon = Object.assign({ titre: '', texte: '', questions: null, langue: 'auto', types: ['definition', 'trou', 'date', 'vraifaux', 'liste', 'ordre', 'association'], max: 20, nbChoix: 4 }, QZ.store.lire('brouillon', {}));
  const garderBrouillon = () => QZ.store.ecrire('brouillon', brouillon);

  function vueCreer() {
    main().innerHTML = `
      <h1>${t('creer.titre')}</h1>
      <p class="chapo">${t('creer.chapo')}</p>

      <section class="carte">
        <h2><span class="rond">1</span> ${t('creer.doc')}</h2>
        <label class="champ"><span>${t('creer.nom')}</span><input id="c-titre" maxlength="80" value="${esc(brouillon.titre)}" placeholder="${t('creer.nom.ex')}"></label>
        <div class="depot" id="depot" tabindex="0" role="button" aria-label="${t('creer.depot')}">
          <span class="gros-emoji">📄</span>
          <strong>${t('creer.depot')}</strong>
          <span class="doux petit">${t('creer.formats')}</span>
          <input type="file" id="c-fichier" accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" hidden>
        </div>
        <div class="ou"><span>${t('creer.ou')}</span></div>
        <label class="champ"><span>${t('creer.coller')}</span>
          <textarea id="c-texte" rows="10" placeholder="${t('creer.coller.ex')}">${esc(brouillon.texte)}</textarea></label>
        <div class="rangee entre">
          <span class="doux petit" id="c-compte"></span>
          <span class="rangee"><button class="btn petit" id="c-exemple">✨ ${t('creer.exemple')}</button><button class="btn petit" id="c-vider">🧹 ${t('creer.vider')}</button></span>
        </div>
        <details class="aide-format"><summary>${t('creer.astuces')}</summary><ul>${t('creer.astuces.l').split('|').map((x) => `<li>${x}</li>`).join('')}</ul></details>
      </section>

      <section class="carte">
        <h2><span class="rond">2</span> ${t('creer.questions')}</h2>
        <div class="grille-choix">${TYPES.filter((x) => x.id !== 'libre').map((x) => `
          <label class="choix-type"><input type="checkbox" value="${x.id}" ${brouillon.types.includes(x.id) ? 'checked' : ''}>
          <span><b>${x.emoji} ${t('type.' + x.id)}</b><small>${t('type.' + x.id + '.d')}</small></span></label>`).join('')}
        </div>
        <div class="reglages-ligne">
          <label class="champ"><span>${t('creer.nombre')} : <b id="c-max-v">${brouillon.max}</b></span><input type="range" id="c-max" min="5" max="60" step="5" value="${brouillon.max}"></label>
          <label class="champ"><span>${t('creer.nbchoix')}</span><select id="c-nbchoix">${[2, 3, 4, 5].map((n) => `<option ${n === brouillon.nbChoix ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <label class="champ"><span>${t('creer.langue')}</span><select id="c-langue">
            <option value="auto">${t('creer.langue.auto')}</option><option value="fr">Français</option><option value="en">English</option><option value="vi">Tiếng Việt</option></select></label>
        </div>
        <div class="rangee">
          <button class="btn primaire grand" id="c-generer">🍕 ${t('creer.generer')}</button>
          <button class="btn grand ia" id="c-ia" ${QZ.ia.dispo ? '' : 'hidden'}>✨ ${t('creer.ia')}</button>
        </div>
        <p class="doux petit">${t(QZ.ia.dispo ? 'creer.ia.oui' : 'creer.ia.non')}</p>
      </section>

      <section class="carte" id="c-resultat" ${brouillon.questions ? '' : 'hidden'}>
        <h2><span class="rond">3</span> ${t('creer.relire')}</h2>
        <p class="doux">${t('creer.relire.t')}</p>
        <div id="c-editeur"></div>
        <div class="rangee fin collante">
          <button class="btn" id="c-sauver">💾 ${t('creer.sauver')}</button>
          <button class="btn primaire" id="c-jouer">▶️ ${t('creer.jouer')}</button>
        </div>
      </section>`;

    const zt = $('#c-texte'), titre = $('#c-titre');
    $('#c-langue').value = brouillon.langue;
    const majCompte = () => {
      const n = (zt.value.match(/\S+/g) || []).length;
      $('#c-compte').textContent = t('creer.mots', { n });
    };
    majCompte();
    zt.addEventListener('input', () => { brouillon.texte = zt.value; majCompte(); garderBrouillon(); });
    titre.addEventListener('input', () => { brouillon.titre = titre.value; garderBrouillon(); });
    $('#c-exemple').onclick = () => {
      zt.value = brouillon.texte = t('exemple.texte');
      titre.value = brouillon.titre = t('exemple.titre');
      majCompte(); garderBrouillon();
    };
    $('#c-vider').onclick = () => {
      zt.value = brouillon.texte = ''; titre.value = brouillon.titre = ''; brouillon.questions = null;
      $('#c-resultat').hidden = true; majCompte(); garderBrouillon();
    };

    // Dépôt de fichier
    const depot = $('#depot'), input = $('#c-fichier');
    depot.onclick = () => input.click();
    depot.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } };
    depot.ondragover = (e) => { e.preventDefault(); depot.classList.add('survol'); };
    depot.ondragleave = () => depot.classList.remove('survol');
    depot.ondrop = (e) => { e.preventDefault(); depot.classList.remove('survol'); if (e.dataTransfer.files[0]) charger(e.dataTransfer.files[0]); };
    input.onchange = () => { if (input.files[0]) charger(input.files[0]); input.value = ''; };
    async function charger(f) {
      depot.classList.add('charge');
      depot.querySelector('strong').textContent = t('creer.lecture', { nom: f.name });
      try {
        const texte = await QZ.extraction.lireFichier(f, (p, n) => { depot.querySelector('strong').textContent = t('creer.lecture.p', { p, n }); });
        if (!texte || texte.replace(/\s/g, '').length < 30) throw new Error('vide');
        zt.value = brouillon.texte = texte;
        if (!titre.value) titre.value = brouillon.titre = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        majCompte(); garderBrouillon();
        toast(t('creer.lu', { n: (texte.match(/\S+/g) || []).length }));
      } catch (e) {
        const code = e && e.message;
        toast(t(code === 'doc' ? 'erreur.doc' : code === 'format' ? 'erreur.format' : code === 'vide' ? 'erreur.vide' : 'erreur.lecture'));
      }
      depot.classList.remove('charge');
      depot.querySelector('strong').textContent = t('creer.depot');
    }

    // Réglages
    $$('.choix-type input').forEach((c) => c.onchange = () => { brouillon.types = $$('.choix-type input:checked').map((x) => x.value); garderBrouillon(); });
    $('#c-max').oninput = (e) => { brouillon.max = +e.target.value; $('#c-max-v').textContent = brouillon.max; garderBrouillon(); };
    $('#c-nbchoix').onchange = (e) => { brouillon.nbChoix = +e.target.value; garderBrouillon(); };
    $('#c-langue').onchange = (e) => { brouillon.langue = e.target.value; garderBrouillon(); };

    const avantGenerer = () => {
      if ((brouillon.texte.match(/\S+/g) || []).length < 15) { toast(t('erreur.court')); zt.focus(); return false; }
      if (!brouillon.types.length) { toast(t('erreur.types')); return false; }
      if (!brouillon.titre.trim()) { brouillon.titre = QZ.gen.titreDe(brouillon.texte) || t('creer.sanstitre'); titre.value = brouillon.titre; }
      return true;
    };
    const langueDoc = () => (brouillon.langue === 'auto' ? QZ.gen.detecterLangue(brouillon.texte) : brouillon.langue);

    $('#c-generer').onclick = () => {
      if (!avantGenerer()) return;
      const r = QZ.gen.generer(brouillon.texte, { types: brouillon.types, max: brouillon.max, nbChoix: brouillon.nbChoix, langue: langueDoc() });
      brouillon.questions = r.questions; brouillon.langueDoc = r.langue;
      garderBrouillon();
      afficherResultat();
      if (!r.questions.length) toast(t('erreur.rien'));
      else toast(t('creer.ok', { n: r.questions.length }));
      $('#c-resultat').scrollIntoView({ behavior: 'smooth' });
    };
    $('#c-ia').onclick = async () => {
      if (!avantGenerer()) return;
      const b = $('#c-ia');
      b.disabled = true; b.textContent = '⏳ ' + t('creer.ia.attente');
      try {
        const qs = await QZ.ia.generer(brouillon.texte, { types: brouillon.types.concat('libre'), max: brouillon.max, nbChoix: brouillon.nbChoix, langue: langueDoc() });
        if (!qs.length) throw new Error('vide');
        brouillon.questions = qs; brouillon.langueDoc = langueDoc();
        garderBrouillon(); afficherResultat();
        toast(t('creer.ok', { n: qs.length }));
        $('#c-resultat').scrollIntoView({ behavior: 'smooth' });
      } catch (e) {
        toast(t(e && e.code === 'not_granted' ? 'erreur.ia.refus' : 'erreur.ia'));
      }
      b.disabled = false; b.textContent = '✨ ' + t('creer.ia');
    };

    function afficherResultat() {
      $('#c-resultat').hidden = !brouillon.questions;
      if (brouillon.questions) editeur($('#c-editeur'), brouillon.questions, garderBrouillon, brouillon.langueDoc);
    }
    afficherResultat();

    const enregistrer = () => {
      if (!brouillon.questions || !brouillon.questions.length) { toast(t('erreur.rien')); return null; }
      const quiz = { id: 'z' + Date.now().toString(36), titre: brouillon.titre.trim() || t('creer.sanstitre'), langue: brouillon.langueDoc || 'fr', questions: brouillon.questions, source: brouillon.texte.slice(0, 60000), cree: Date.now() };
      sauverQuiz(quiz);
      brouillon.questions = null; brouillon.texte = ''; brouillon.titre = '';
      garderBrouillon();
      toast(t('creer.sauve'));
      return quiz;
    };
    $('#c-sauver').onclick = () => { if (enregistrer()) location.hash = '#/quiz'; };
    $('#c-jouer').onclick = () => { const q = enregistrer(); if (q) location.hash = '#/quiz/' + q.id; };
  }

  // =====================================================================
  //  ÉDITEUR DE QUESTIONS (création et modification)
  // =====================================================================
  function resumeReponse(q) {
    if (q.type === 'association') return (q.paires || []).map((p) => p[0] + ' → ' + p[1]).join(' · ');
    if (q.type === 'vraifaux') return t(q.reponse === 'faux' ? 'faux' : 'vrai');
    if (q.elements) return q.elements.join(q.type === 'ordre' ? ' → ' : ' · ');
    return q.reponse;
  }

  function editeur(zone, questions, sauver, langueDoc) {
    let filtre = 'tout';
    function rendre() {
      const flous = questions.filter((q) => q.flou).length;
      const visibles = filtre === 'flou' ? questions.filter((q) => q.flou) : questions;
      zone.innerHTML = `
        <div class="rangee entre barre-editeur">
          <span><b>${t('edit.n', { n: questions.length })}</b> ${flous ? `· <button class="lien" id="e-filtre">⚑ ${t(filtre === 'flou' ? 'edit.toutes' : 'edit.floues', { n: flous })}</button>` : ''}</span>
          <span class="rangee">
            <select id="e-type" aria-label="${t('edit.type')}">${TYPES.map((x) => `<option value="${x.id}">${x.emoji} ${t('type.' + x.id)}</option>`).join('')}</select>
            <button class="btn petit" id="e-ajouter">➕ ${t('edit.ajouter')}</button>
          </span>
        </div>
        <ol class="liste-questions">${visibles.map((q) => {
          const i = questions.indexOf(q);
          return `
          <li class="q-ligne ${q.flou ? 'flou' : ''}" data-i="${i}">
            <div class="q-resume">
              <span class="badge">${emojiType(q.type)} ${t('type.' + q.type)}</span>
              ${q.flou ? `<span class="badge alerte">⚑ ${t('edit.floue')}</span>` : ''}
              <div class="q-textes"><b>${esc(q.consigne)}</b>${q.enonce ? `<span>${esc(q.enonce)}</span>` : ''}
              <span class="q-rep">✅ ${esc(resumeReponse(q))}</span></div>
              <span class="q-actions">
                <button class="btn-icone" data-a="editer" title="${t('edit.modifier')}" aria-label="${t('edit.modifier')}">✏️</button>
                <button class="btn-icone" data-a="suppr" title="${t('edit.suppr')}" aria-label="${t('edit.suppr')}">🗑️</button>
              </span>
            </div>
          </li>`;
        }).join('')}</ol>`;
      const bf = $('#e-filtre', zone);
      if (bf) bf.onclick = () => { filtre = filtre === 'flou' ? 'tout' : 'flou'; rendre(); };
      $('#e-ajouter', zone).onclick = () => {
        const type = $('#e-type', zone).value;
        const q = { id: QZ.gen.nouvelId(), type, consigne: '', enonce: '', reponse: type === 'vraifaux' ? 'vrai' : '', choix: [], flou: false, source: '' };
        if (type === 'liste' || type === 'ordre') q.elements = [];
        if (type === 'association') q.paires = [];
        modifierQuestion(q, (nq) => { questions.push(nq); sauver(); rendre(); }, langueDoc);
      };
      $$('.q-ligne', zone).forEach((li) => {
        const i = +li.dataset.i;
        li.querySelector('[data-a="editer"]').onclick = () => modifierQuestion(questions[i], (nq) => { questions[i] = nq; sauver(); rendre(); }, langueDoc);
        li.querySelector('[data-a="suppr"]').onclick = () => { questions.splice(i, 1); sauver(); rendre(); toast(t('edit.supprimee')); };
      });
    }
    rendre();
  }

  // Fenêtre de modification d'une question (tous les types).
  function modifierQuestion(q0, fini) {
    const q = JSON.parse(JSON.stringify(q0));
    const l = (x) => (x || []).join('\n');
    let champs = '';
    if (q.type === 'association') {
      champs = `<label class="champ"><span>${t('edit.paires')}</span><textarea id="m-paires" rows="6">${esc((q.paires || []).map((p) => p[0] + ' = ' + p[1]).join('\n'))}</textarea></label>`;
    } else if (q.type === 'liste' || q.type === 'ordre') {
      champs = `<label class="champ"><span>${t(q.type === 'ordre' ? 'edit.elements.ordre' : 'edit.elements')}</span><textarea id="m-elements" rows="6">${esc(l(q.elements))}</textarea></label>`;
    } else if (q.type === 'vraifaux') {
      champs = `<label class="champ"><span>${t('edit.reponse')}</span><select id="m-vf"><option value="vrai">${t('vrai')}</option><option value="faux" ${q.reponse === 'faux' ? 'selected' : ''}>${t('faux')}</option></select></label>
        <label class="champ"><span>${t('edit.correction')}</span><textarea id="m-correction" rows="2">${esc(q.correction || '')}</textarea></label>`;
    } else {
      champs = `<label class="champ"><span>${t('edit.reponse')}</span><input id="m-reponse" value="${esc(q.reponse)}"></label>
        <label class="champ"><span>${t('edit.acceptees')}</span><input id="m-acceptees" value="${esc((q.acceptees || []).join(' / '))}" placeholder="${t('edit.acceptees.ex')}"></label>
        <label class="champ"><span>${t('edit.choix')}</span><textarea id="m-choix" rows="3">${esc(l(q.choix))}</textarea></label>`;
    }
    modale(`
      <h2>${emojiType(q.type)} ${t('type.' + q.type)}</h2>
      <label class="champ"><span>${t('edit.consigne')}</span><input id="m-consigne" value="${esc(q.consigne)}"></label>
      ${q.type === 'liste' || q.type === 'ordre' || q.type === 'association' ? '' : `<label class="champ"><span>${t('edit.enonce')}</span><textarea id="m-enonce" rows="3">${esc(q.enonce)}</textarea></label>`}
      ${champs}
      <label class="champ"><span>${t('edit.source')}</span><textarea id="m-source" rows="2">${esc(q.source || '')}</textarea></label>
      <label class="case"><input type="checkbox" id="m-flou" ${q.flou ? 'checked' : ''}> ⚑ ${t('edit.marquer')}</label>
      <div class="rangee fin"><button class="btn" data-fermer>${t('annuler')}</button><button class="btn primaire" id="m-ok">${t('enregistrer')}</button></div>`,
    (m, fermer) => {
      $('#m-ok', m).onclick = () => {
        const v = (id) => { const el = $('#' + id, m); return el ? el.value.trim() : ''; };
        const lignes = (id) => v(id).split('\n').map((x) => x.trim()).filter(Boolean);
        q.consigne = v('m-consigne'); q.enonce = v('m-enonce'); q.source = v('m-source'); q.flou = $('#m-flou', m).checked;
        if (q.type === 'association') {
          q.paires = lignes('m-paires').map((x) => x.split(/\s*[=:→]\s*/)).filter((p) => p.length >= 2).map((p) => [p[0], p.slice(1).join(' ')]);
          if (q.paires.length < 2) { toast(t('erreur.paires')); return; }
          q.reponse = q.paires.map((p) => p[0] + ' → ' + p[1]).join(' ; ');
        } else if (q.type === 'liste' || q.type === 'ordre') {
          q.elements = lignes('m-elements');
          if (q.elements.length < 2) { toast(t('erreur.elements')); return; }
          q.reponse = q.elements.join(q.type === 'ordre' ? ' → ' : ' ; ');
        } else if (q.type === 'vraifaux') {
          q.reponse = v('m-vf'); q.correction = v('m-correction');
        } else {
          q.reponse = v('m-reponse');
          q.acceptees = v('m-acceptees').split('/').map((x) => x.trim()).filter(Boolean);
          q.choix = lignes('m-choix');
          q.longue = q.reponse.split(/\s+/).length > 6;
        }
        if (!q.consigne && !q.enonce) { toast(t('erreur.consigne')); return; }
        if (!q.reponse) { toast(t('erreur.reponse')); return; }
        fermer(); fini(q);
      };
    });
  }

  // =====================================================================
  //  MES QUIZ
  // =====================================================================
  function carteQuiz(q) {
    const st = statsQuiz(q);
    return `<article class="carte quiz" data-id="${q.id}">
      <a class="quiz-lien" href="#/quiz/${q.id}">
        <span class="quiz-emoji" aria-hidden="true">${['🍕', '🧀', '🍅', '🌿', '🫒', '🍄'][q.id.charCodeAt(q.id.length - 1) % 6]}</span>
        <h3>${esc(q.titre)}</h3>
      </a>
      <p class="doux petit">${t('quiz.n', { n: q.questions.length })} · ${langueNom(q.langue)}${st.meilleur != null ? ` · ${t('quiz.meilleur', { s: st.meilleur })}` : ''}</p>
      <div class="jauge" title="${t('quiz.maitrise', { s: st.maitrise })}"><span style="width:${st.maitrise}%"></span></div>
      <p class="petit">${t('quiz.maitrise', { s: st.maitrise })}${st.aRevoir ? ` · <b>${t('quiz.arevoir', { n: st.aRevoir })}</b>` : ''}</p>
      <div class="rangee">
        <a class="btn primaire petit" href="#/quiz/${q.id}">▶️ ${t('quiz.jouer')}</a>
        <button class="btn-icone" data-a="modifier" title="${t('quiz.modifier')}" aria-label="${t('quiz.modifier')}">✏️</button>
        <button class="btn-icone" data-a="partager" title="${t('quiz.partager')}" aria-label="${t('quiz.partager')}">🔗</button>
        <button class="btn-icone" data-a="exporter" title="${t('quiz.exporter')}" aria-label="${t('quiz.exporter')}">⬇️</button>
        <button class="btn-icone" data-a="suppr" title="${t('quiz.suppr')}" aria-label="${t('quiz.suppr')}">🗑️</button>
      </div>
    </article>`;
  }
  const langueNom = (l) => ({ fr: 'FR', en: 'EN', vi: 'VI' }[l] || '');

  function statsQuiz(q) {
    const d = donnees();
    const s = d.stats[q.id] || {};
    let somme = 0, vues = 0, aRevoir = 0;
    q.questions.forEach((x) => {
      const e = s[x.id];
      if (e) { vues++; somme += e.d; if (e.d < 1) aRevoir++; }
    });
    const parties = d.historique.filter((h) => h.quiz === q.id);
    return {
      maitrise: q.questions.length ? Math.round((somme / q.questions.length) * 100) : 0,
      aRevoir, vues,
      meilleur: parties.length ? Math.max(...parties.map((h) => Math.round((h.score / h.total) * 100))) : null,
      parties: parties.length,
    };
  }

  function brancherCartesQuiz() {
    $$('.carte.quiz').forEach((el) => {
      const id = el.dataset.id;
      const b = (a) => el.querySelector(`[data-a="${a}"]`);
      if (b('modifier')) b('modifier').onclick = () => { location.hash = '#/quiz/' + id + '/modifier'; };
      if (b('partager')) b('partager').onclick = () => partager(trouverQuiz(id));
      if (b('exporter')) b('exporter').onclick = () => { const q = trouverQuiz(id); telecharger({ app: 'quizzeria', version: 1, type: 'quiz', quiz: q }, nomFichier(q.titre)); };
      if (b('suppr')) b('suppr').onclick = () => confirmer(t('quiz.suppr.q', { t: trouverQuiz(id).titre }), () => {
        const d = donnees();
        d.quiz = d.quiz.filter((q) => q.id !== id);
        delete d.stats[id];
        C.enregistrer(d);
        router();
        toast(t('quiz.supprime'));
      });
    });
  }

  const nomFichier = (s) => 'quizzeria-' + (s || 'quiz').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) + '.json';
  function telecharger(obj, nom) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function choisirFichierJson(fini) {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = async () => {
      try { fini(JSON.parse(await i.files[0].text())); }
      catch (e) { toast(t('erreur.import')); }
    };
    i.click();
  }

  function vueMesQuiz(args) {
    if (args[0]) {
      const quiz = trouverQuiz(args[0]);
      if (!quiz) { location.hash = '#/quiz'; return; }
      if (args[1] === 'modifier') return vueModifier(quiz);
      return vuePreparer(quiz);
    }
    const d = donnees();
    const p = C.actuel();
    const tri = d.quiz.slice().sort((a, b) => (b.joue || b.modifie || 0) - (a.joue || a.modifie || 0));
    main().innerHTML = `
      <div class="rangee entre"><h1>${t('quiz.titre')}</h1>
        <span class="rangee"><button class="btn" id="q-importer">⬆️ ${t('quiz.importer')}</button><a class="btn primaire" href="#/creer">➕ ${t('quiz.nouveau')}</a></span></div>
      ${p.invite ? `<p class="bandeau">👤 ${t('quiz.invite')} <a href="#/compte">${t('quiz.invite.l')}</a></p>` : ''}
      ${tri.length ? `<div class="grille-quiz">${tri.map(carteQuiz).join('')}</div>` : `
        <div class="carte vide"><span class="gros-emoji">🍕</span><h2>${t('quiz.vide')}</h2><p>${t('quiz.vide.t')}</p><a class="btn primaire" href="#/creer">${t('accueil.cta')}</a></div>`}
      ${d.historique.length ? `<section><h2>${t('quiz.historique')}</h2><ul class="historique">${d.historique.slice(-8).reverse().map((h) => {
        const q = d.quiz.find((x) => x.id === h.quiz);
        return `<li><span>${new Date(h.date).toLocaleDateString(QZ.langue)}</span><b>${esc(q ? q.titre : '—')}</b><span>${t('mode.' + h.mode)}</span><span class="score">${Math.round((h.score / h.total) * 100)} %</span></li>`;
      }).join('')}</ul></section>` : ''}`;
    brancherCartesQuiz();
    $('#q-importer').onclick = () => choisirFichierJson((obj) => {
      try { const n = C.importer(obj); toast(t('quiz.importes', { n })); router(); }
      catch (e) { toast(t('erreur.import')); }
    });
  }

  function vueModifier(quiz) {
    main().innerHTML = `
      <a class="retour" href="#/quiz">← ${t('quiz.titre')}</a>
      <h1>✏️ ${t('quiz.modifier')}</h1>
      <section class="carte">
        <label class="champ"><span>${t('creer.nom')}</span><input id="m-titre" maxlength="80" value="${esc(quiz.titre)}"></label>
        <div id="m-editeur"></div>
      </section>
      ${quiz.source ? `<section class="carte"><h2>📄 ${t('quiz.ajouter.doc')}</h2><p class="doux">${t('quiz.ajouter.doc.t')}</p><button class="btn" id="m-plus">🍕 ${t('quiz.plus')}</button></section>` : ''}
      <div class="rangee fin"><a class="btn primaire" href="#/quiz/${quiz.id}">▶️ ${t('quiz.jouer')}</a></div>`;
    const sauver = () => sauverQuiz(quiz);
    $('#m-titre').oninput = (e) => { quiz.titre = e.target.value.trim() || quiz.titre; sauver(); };
    editeur($('#m-editeur'), quiz.questions, sauver, quiz.langue);
    const plus = $('#m-plus');
    if (plus) plus.onclick = () => {
      const deja = new Set(quiz.questions.map((q) => q.consigne + '|' + q.enonce));
      const r = QZ.gen.generer(quiz.source, { max: 40, langue: quiz.langue });
      const nouvelles = r.questions.filter((q) => !deja.has(q.consigne + '|' + q.enonce)).slice(0, 10);
      quiz.questions.push(...nouvelles);
      sauver();
      editeur($('#m-editeur'), quiz.questions, sauver, quiz.langue);
      toast(t('quiz.plus.ok', { n: nouvelles.length }));
    };
  }

  // ------------------------------------------------------------ partage par lien

  async function compresser(texte) {
    const flux = new Blob([texte]).stream().pipeThrough(new CompressionStream('gzip'));
    const u8 = new Uint8Array(await new Response(flux).arrayBuffer());
    let s = '';
    for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function decompresser(code) {
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const u8 = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const flux = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(flux).text();
  }


  async function partager(quiz) {
    const leger = { titre: quiz.titre, langue: quiz.langue, questions: quiz.questions.map((q) => { const c = Object.assign({}, q); delete c.flou; return c; }) };
    let lien = '';
    try { lien = location.href.split('#')[0] + '#/partage/' + (await compresser(JSON.stringify(leger))); } catch (e) { lien = ''; }
    modale(`
      <h2>🔗 ${t('partage.titre')}</h2>
      <p>${t('partage.t')}</p>
      ${lien ? `<label class="champ"><span>${t('partage.lien')}</span><input id="m-lien" readonly value="${esc(lien)}"></label>` : ''}
      ${lien.length > 12000 ? `<p class="bandeau">${t('partage.long')}</p>` : ''}
      <div class="rangee fin">
        <button class="btn" data-fermer>${t('fermer')}</button>
        <button class="btn" id="m-fichier">⬇️ ${t('quiz.exporter')}</button>
        ${lien ? `<button class="btn primaire" id="m-copier">📋 ${t('partage.copier')}</button>` : ''}
      </div>`, (m, fermer) => {
      const c = $('#m-copier', m);
      if (c) c.onclick = async () => {
        try { await navigator.clipboard.writeText(lien); toast(t('partage.copie')); fermer(); }
        catch (e) { $('#m-lien', m).select(); }
      };
      $('#m-fichier', m).onclick = () => { telecharger({ app: 'quizzeria', version: 1, type: 'quiz', quiz }, nomFichier(quiz.titre)); fermer(); };
      const champ = $('#m-lien', m); if (champ) champ.onfocus = () => champ.select();
    });
  }

  async function vuePartage(args) {
    main().innerHTML = `<div class="carte vide"><span class="gros-emoji">⏳</span></div>`;
    let quiz = null;
    try { quiz = JSON.parse(await decompresser(args.join('/'))); } catch (e) { quiz = null; }
    if (!quiz || !Array.isArray(quiz.questions)) {
      main().innerHTML = `<div class="carte vide"><span class="gros-emoji">🤷</span><h2>${t('partage.erreur')}</h2><a class="btn" href="#/">${t('nav.accueil')}</a></div>`;
      return;
    }
    main().innerHTML = `
      <div class="carte vide">
        <span class="gros-emoji">🎁</span>
        <p class="surtitre">${t('partage.recu')}</p>
        <h1>${esc(quiz.titre)}</h1>
        <p>${t('quiz.n', { n: quiz.questions.length })} · ${langueNom(quiz.langue)}</p>
        <div class="rangee centre"><button class="btn primaire grand" id="p-ajouter">➕ ${t('partage.ajouter')}</button></div>
      </div>`;
    $('#p-ajouter').onclick = () => {
      const nq = { id: 'z' + Date.now().toString(36), titre: String(quiz.titre || t('creer.sanstitre')).slice(0, 80), langue: quiz.langue || 'fr', questions: quiz.questions.map((q) => Object.assign({}, q, { id: q.id || QZ.gen.nouvelId(), flou: false })), cree: Date.now(), partage: true };
      sauverQuiz(nq);
      toast(t('partage.ajoute'));
      location.hash = '#/quiz/' + nq.id;
    };
  }

  // =====================================================================
  //  PRÉPARER UNE PARTIE
  // =====================================================================
  const prefsJeu = Object.assign({ mode: 'entrainement', forme: 'mixte', nombre: 0, aleatoire: true, minutes: 0 }, QZ.store.lire('prefsJeu', {}));

  function vuePreparer(quiz) {
    const st = statsQuiz(quiz);
    const flous = quiz.questions.filter((q) => q.flou).length;
    const modes = [
      { id: 'entrainement', e: '🎯' }, { id: 'examen', e: '📝' }, { id: 'cartes', e: '🃏' }, { id: 'revoir', e: '🔁' },
    ];
    const formes = [{ id: 'mixte', e: '🎲' }, { id: 'choix', e: '🔘' }, { id: 'ecrite', e: '⌨️' }];
    main().innerHTML = `
      <a class="retour" href="#/quiz">← ${t('quiz.titre')}</a>
      <section class="carte">
        <p class="surtitre">${t('quiz.n', { n: quiz.questions.length })} · ${langueNom(quiz.langue)}</p>
        <h1>${esc(quiz.titre)}</h1>
        <div class="stats-ligne">
          <div><b>${st.maitrise} %</b><span>${t('prep.maitrise')}</span></div>
          <div><b>${st.parties}</b><span>${t('prep.parties')}</span></div>
          <div><b>${st.meilleur != null ? st.meilleur + ' %' : '—'}</b><span>${t('prep.meilleur')}</span></div>
          <div><b>${st.aRevoir}</b><span>${t('prep.arevoir')}</span></div>
        </div>
        ${flous ? `<p class="bandeau">⚑ ${t('prep.flous', { n: flous })} <a href="#/quiz/${quiz.id}/modifier">${t('prep.flous.l')}</a></p>` : ''}
      </section>

      <section class="carte">
        <h2>${t('prep.mode')}</h2>
        <div class="grille-choix">${modes.map((m) => `
          <label class="choix-type"><input type="radio" name="mode" value="${m.id}" ${prefsJeu.mode === m.id ? 'checked' : ''}>
          <span><b>${m.e} ${t('mode.' + m.id)}</b><small>${t('mode.' + m.id + '.d')}</small></span></label>`).join('')}</div>

        <div id="p-forme-bloc">
          <h2>${t('prep.forme')}</h2>
          <div class="grille-choix trois">${formes.map((f) => `
            <label class="choix-type"><input type="radio" name="forme" value="${f.id}" ${prefsJeu.forme === f.id ? 'checked' : ''}>
            <span><b>${f.e} ${t('forme.' + f.id)}</b><small>${t('forme.' + f.id + '.d')}</small></span></label>`).join('')}</div>
        </div>

        <div class="reglages-ligne">
          <label class="champ"><span>${t('prep.nombre')}</span><select id="p-nombre">
            <option value="0">${t('prep.toutes', { n: quiz.questions.length })}</option>
            ${[5, 10, 20, 30].filter((n) => n < quiz.questions.length).map((n) => `<option value="${n}" ${prefsJeu.nombre === n ? 'selected' : ''}>${n}</option>`).join('')}
          </select></label>
          <label class="champ" id="p-minutes-bloc"><span>⏱️ ${t('prep.minuteur')}</span><select id="p-minutes">
            <option value="0">${t('prep.sans')}</option>${[5, 10, 15, 20, 30, 45].map((n) => `<option value="${n}" ${prefsJeu.minutes === n ? 'selected' : ''}>${n} min</option>`).join('')}
          </select></label>
          <label class="case"><input type="checkbox" id="p-alea" ${prefsJeu.aleatoire ? 'checked' : ''}> 🔀 ${t('prep.aleatoire')}</label>
        </div>
        <div class="rangee fin">
          <a class="btn" href="#/quiz/${quiz.id}/modifier">✏️ ${t('quiz.modifier')}</a>
          <button class="btn primaire grand" id="p-go">▶️ ${t('prep.go')}</button>
        </div>
      </section>`;

    const majVisibilite = () => {
      const mode = $('input[name="mode"]:checked').value;
      $('#p-forme-bloc').hidden = mode === 'cartes';
      $('#p-minutes-bloc').hidden = mode !== 'examen';
    };
    $$('input[name="mode"]').forEach((r) => (r.onchange = majVisibilite));
    majVisibilite();

    $('#p-go').onclick = () => {
      prefsJeu.mode = $('input[name="mode"]:checked').value;
      prefsJeu.forme = $('input[name="forme"]:checked').value;
      prefsJeu.nombre = +$('#p-nombre').value;
      prefsJeu.minutes = +$('#p-minutes').value;
      prefsJeu.aleatoire = $('#p-alea').checked;
      QZ.store.ecrire('prefsJeu', prefsJeu);
      let liste = quiz.questions.slice();
      if (prefsJeu.mode === 'revoir') {
        const s = donnees().stats[quiz.id] || {};
        liste = liste.filter((q) => !s[q.id] || s[q.id].d < 1);
        if (!liste.length) { toast(t('prep.rien')); return; }
      }
      if (prefsJeu.aleatoire) liste = melanger(liste);
      if (prefsJeu.nombre) liste = liste.slice(0, prefsJeu.nombre);
      jouer(quiz, liste, Object.assign({}, prefsJeu));
    };
  }

  // =====================================================================
  //  JOUER
  // =====================================================================
  function formeDe(q, forme, i) {
    const aChoix = q.choix && q.choix.length > 0;
    if (q.type === 'vraifaux') return 'vf';
    if (q.type === 'ordre') return 'ordre';
    if (q.type === 'association') return 'asso';
    if (q.type === 'liste') return 'ecrite';
    if (forme === 'choix') return aChoix ? 'choix' : 'ecrite';
    if (forme === 'ecrite') return q.longue && aChoix ? 'choix' : 'ecrite';
    // Mixte : les longues réponses en choix, le reste en alternance.
    if (!aChoix) return 'ecrite';
    if (q.longue) return 'choix';
    return i % 2 === 0 ? 'choix' : 'ecrite';
  }

  function jouer(quiz, liste, o) {
    const etat = { i: 0, resultats: [], debut: Date.now(), fin: o.mode === 'examen' && o.minutes ? Date.now() + o.minutes * 60000 : 0 };
    let minuteur = null;
    nettoyage = () => { clearInterval(minuteur); document.onkeydown = null; };

    if (etat.fin) {
      minuteur = setInterval(() => {
        const reste = Math.max(0, etat.fin - Date.now());
        const el = $('#j-chrono');
        if (el) el.textContent = '⏱️ ' + Math.floor(reste / 60000) + ':' + String(Math.floor((reste % 60000) / 1000)).padStart(2, '0');
        if (!reste) { clearInterval(minuteur); toast(t('jeu.temps')); terminer(); }
      }, 500);
    }

    function cadre(contenu) {
      const score = etat.resultats.reduce((s, r) => s + r.r.score, 0);
      main().innerHTML = `
        <div class="jeu">
          <div class="jeu-haut">
            <button class="btn petit" id="j-quitter">✕ ${t('jeu.quitter')}</button>
            <span class="doux">${t('mode.' + o.mode)} · ${etat.i + 1} / ${liste.length}</span>
            ${etat.fin ? '<span id="j-chrono" class="chrono">⏱️</span>' : o.mode !== 'examen' && o.mode !== 'cartes' ? `<span class="score">⭐ ${score.toString().replace('.', ',')}</span>` : '<span></span>'}
          </div>
          <div class="progression"><span style="width:${(etat.i / liste.length) * 100}%"></span></div>
          ${contenu}
        </div>`;
      $('#j-quitter').onclick = () => {
        if (!etat.resultats.length) { location.hash = '#/quiz/' + quiz.id; return; }
        confirmer(t('jeu.quitter.q'), () => terminer());
      };
    }

    function enTete(q) {
      return `<p class="badge">${emojiType(q.type)} ${t('type.' + q.type)}${q.chap ? ` · <span class="doux">${esc(q.chap)}</span>` : ''}</p>
        <h2 class="consigne">${esc(q.consigne)}</h2>
        ${q.enonce ? `<p class="enonce">${esc(q.enonce).replace(/_____/g, '<span class="trou">_____</span>')}</p>` : ''}`;
    }

    // ------------------------------------------------ une question
    function afficher() {
      if (etat.i >= liste.length) return terminer();
      const q = liste[etat.i];
      if (o.mode === 'cartes') return afficherCarte(q);
      const forme = formeDe(q, o.forme, etat.i);
      let zone = '';
      let opts = [];
      if (forme === 'choix') {
        opts = melanger([q.reponse].concat(q.choix.filter((c) => c !== q.reponse))).slice(0, 6);
        if (!opts.includes(q.reponse)) opts[0] = q.reponse;
        opts = melanger(opts);
        zone = `<div class="options">${opts.map((c, k) => `<button class="option" data-v="${k}"><kbd>${k + 1}</kbd><span>${esc(c)}</span></button>`).join('')}</div>`;
      } else if (forme === 'vf') {
        zone = `<div class="options deux"><button class="option" data-v="vrai"><kbd>1</kbd><span>✅ ${t('vrai')}</span></button><button class="option" data-v="faux"><kbd>2</kbd><span>❌ ${t('faux')}</span></button></div>`;
      } else if (forme === 'ecrite') {
        zone = q.type === 'liste'
          ? `<textarea id="j-saisie" rows="${Math.min(8, q.elements.length + 1)}" placeholder="${t('jeu.liste.ph')}"></textarea>`
          : `<input id="j-saisie" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${t('jeu.saisie.ph')}">`;
        zone += `<div class="rangee entre"><button class="lien" id="j-passer">${t('jeu.passer')}</button><button class="btn primaire" id="j-valider">${t('jeu.valider')} ↵</button></div>`;
      } else if (forme === 'ordre') {
        const ordre = melangerDifferent(q.elements);
        zone = `<ol class="ordre" id="j-ordre">${ordre.map((e) => `<li draggable="true" data-v="${esc(e)}"><span class="poignee" aria-hidden="true">⠿</span><span class="txt">${esc(e)}</span>
          <span class="fleches"><button class="btn-icone" data-d="-1" aria-label="${t('jeu.monter')}">▲</button><button class="btn-icone" data-d="1" aria-label="${t('jeu.descendre')}">▼</button></span></li>`).join('')}</ol>
          <div class="rangee fin"><button class="btn primaire" id="j-valider">${t('jeu.valider')} ↵</button></div>`;
      } else if (forme === 'asso') {
        const defs = melanger(q.paires.map((p) => p[1]));
        zone = `<div class="asso">${q.paires.map((p, k) => `<label class="asso-ligne"><b>${esc(p[0])}</b>
          <select data-k="${k}"><option value="">—</option>${defs.map((d) => `<option>${esc(d)}</option>`).join('')}</select></label>`).join('')}</div>
          <div class="rangee fin"><button class="btn primaire" id="j-valider">${t('jeu.valider')} ↵</button></div>`;
      }
      cadre(`<section class="carte question">${enTete(q)}${zone}<div id="j-retour"></div></section>`);
      if (etat.i > 0) window.scrollTo({ top: 0 });

      let repondu = false;
      const repondre = (donnee, r) => {
        if (repondu) return;
        repondu = true;
        const res = { q, donnee, r, forme };
        etat.resultats.push(res);
        const actions = $('#j-valider');
        if (actions) actions.closest('.rangee').hidden = true;
        noter(quiz, q, r.score);
        if (o.mode === 'examen') { etat.i++; afficher(); return; }
        montrerRetour(res);
      };

      if (forme === 'choix') {
        $$('.option').forEach((b) => b.onclick = () => {
          const v = opts[+b.dataset.v];
          const juste = v === q.reponse;
          if (o.mode !== 'examen') {
            $$('.option').forEach((x) => { x.disabled = true; if (opts[+x.dataset.v] === q.reponse) x.classList.add('bonne'); });
            if (!juste) b.classList.add('mauvaise');
          }
          repondre(v, juste ? { verdict: 'juste', score: 1 } : { verdict: 'faux', score: 0 });
        });
      } else if (forme === 'vf') {
        $$('.option').forEach((b) => b.onclick = () => {
          const juste = b.dataset.v === q.reponse;
          if (o.mode !== 'examen') {
            $$('.option').forEach((x) => { x.disabled = true; if (x.dataset.v === q.reponse) x.classList.add('bonne'); });
            if (!juste) b.classList.add('mauvaise');
          }
          repondre(t(b.dataset.v), juste ? { verdict: 'juste', score: 1 } : { verdict: 'faux', score: 0 });
        });
      } else if (forme === 'ecrite') {
        const s = $('#j-saisie');
        s.focus();
        const valider = () => {
          const v = s.value.trim();
          if (!v) { s.focus(); return; }
          s.disabled = true;
          const r = q.type === 'liste'
            ? QZ.correction.corrigerListe(v, q.elements, quiz.langue)
            : QZ.correction.corriger(v, q.reponse, { acceptees: q.acceptees, langue: quiz.langue });
          s.classList.add(r.verdict);
          repondre(v, r);
        };
        $('#j-valider').onclick = valider;
        $('#j-passer').onclick = () => { s.disabled = true; repondre('', { verdict: 'faux', score: 0, passe: true }); };
        s.onkeydown = (e) => { if (e.key === 'Enter' && (q.type !== 'liste' || e.ctrlKey || e.metaKey)) { e.preventDefault(); valider(); } };
      } else if (forme === 'ordre') {
        brancherOrdre($('#j-ordre'));
        $('#j-valider').onclick = () => {
          const donne = $$('#j-ordre li').map((li) => li.dataset.v);
          const bons = donne.filter((v, k) => v === q.elements[k]).length;
          const r = bons === q.elements.length ? { verdict: 'juste', score: 1 } : bons >= q.elements.length / 2 ? { verdict: 'presque', score: 0.5, note: 'ordre' } : { verdict: 'faux', score: 0 };
          if (o.mode !== 'examen') $$('#j-ordre li').forEach((li, k) => { li.classList.add(li.dataset.v === q.elements[k] ? 'bonne' : 'mauvaise'); li.draggable = false; li.querySelectorAll('button').forEach((b) => (b.disabled = true)); });
          repondre(donne.join(' → '), r);
        };
      } else if (forme === 'asso') {
        $('#j-valider').onclick = () => {
          const sel = $$('.asso select');
          if (sel.some((s) => !s.value)) { toast(t('jeu.asso.tout')); return; }
          let bons = 0;
          sel.forEach((s) => {
            const ok = s.value === q.paires[+s.dataset.k][1];
            if (ok) bons++;
            if (o.mode !== 'examen') { s.disabled = true; s.closest('.asso-ligne').classList.add(ok ? 'bonne' : 'mauvaise'); }
          });
          const n = q.paires.length;
          const r = bons === n ? { verdict: 'juste', score: 1 } : bons >= n / 2 ? { verdict: 'presque', score: 0.5, note: 'partiel' } : { verdict: 'faux', score: 0 };
          repondre(sel.map((s) => q.paires[+s.dataset.k][0] + ' → ' + s.value).join(' ; '), r);
        };
      }

      document.onkeydown = (e) => {
        if (e.target.matches('input, textarea, select')) return;
        const n = parseInt(e.key, 10);
        if (!repondu && n >= 1) { const b = $$('.option')[n - 1]; if (b) b.click(); }
        else if (e.key === 'Enter') { const s = $('#j-suivant'); if (s) { e.preventDefault(); s.click(); } else if (!repondu && $('#j-valider')) $('#j-valider').click(); }
      };
    }

    function montrerRetour(res) {
      const { q, r } = res;
      const zone = $('#j-retour');
      const icone = { juste: '✅', presque: '🟡', faux: '❌' }[r.verdict];
      const note = r.note ? t('note.' + r.note) : '';
      const bonne = q.type === 'vraifaux' ? (q.correction && q.reponse === 'faux' ? q.correction : '') : resumeReponse(q);
      zone.innerHTML = `
        <div class="retour-jeu ${r.verdict}" role="status">
          <p class="verdict">${icone} <b>${t('verdict.' + r.verdict)}</b>${note ? ` — ${note}` : ''}${r.passe ? ` — ${t('jeu.passee')}` : ''}</p>
          ${r.verdict !== 'juste' || r.note ? `${bonne ? `<p>${t(q.type === 'vraifaux' ? 'jeu.enfait' : 'jeu.bonne')} <b>${esc(bonne)}</b></p>` : ''}` : ''}
          ${res.forme === 'ecrite' && q.type === 'liste' && r.trouves ? `<ul class="liste-corr">${q.elements.map((e, k) => `<li class="${r.trouves.includes(k) ? 'ok' : 'ko'}">${r.trouves.includes(k) ? '✅' : '❌'} ${esc(e)}</li>`).join('')}</ul>` : ''}
          ${q.source ? `<details class="explication" ${r.verdict !== 'juste' ? 'open' : ''}><summary>📖 ${t('jeu.explication')}</summary><blockquote>${esc(q.source)}</blockquote></details>` : ''}
          <div class="rangee entre">
            <span class="rangee">
              ${r.verdict !== 'juste' && res.forme === 'ecrite' && !r.passe ? `<button class="btn petit" id="j-forcer">👍 ${t('jeu.forcer')}</button>` : ''}
              <button class="btn petit" id="j-flou">⚑ ${t('jeu.flou')}</button>
            </span>
            <button class="btn primaire" id="j-suivant">${etat.i + 1 < liste.length ? t('jeu.suivant') : t('jeu.resultats')} →</button>
          </div>
        </div>`;
      $('#j-suivant').onclick = () => { etat.i++; afficher(); };
      $('#j-suivant').focus({ preventScroll: true });
      zone.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const f = $('#j-forcer');
      if (f) f.onclick = () => {
        res.r = { verdict: 'juste', score: 1, force: true };
        noter(quiz, q, 1);
        f.remove();
        zone.querySelector('.retour-jeu').className = 'retour-jeu juste';
        zone.querySelector('.verdict').innerHTML = `✅ <b>${t('verdict.juste')}</b> — ${t('jeu.force')}`;
      };
      $('#j-flou').onclick = () => signalerFlou(quiz, q, () => {});
    }

    // ------------------------------------------------ cartes mémoire
    function afficherCarte(q) {
      cadre(`
        <section class="carte question carte-memoire" id="j-carte">
          ${enTete(q)}
          <div class="verso" hidden>
            <p class="reponse-carte">${q.type === 'association' ? q.paires.map((p) => `<span><b>${esc(p[0])}</b> → ${esc(p[1])}</span>`).join('<br>') : q.elements ? `<span>${q.elements.map(esc).join(q.type === 'ordre' ? '<br>↓<br>' : '<br>')}</span>` : esc(resumeReponse(q))}</p>
            ${q.type === 'vraifaux' && q.correction ? `<p class="doux">${esc(q.correction)}</p>` : ''}
            ${q.source ? `<blockquote>${esc(q.source)}</blockquote>` : ''}
            <p class="doux centre">${t('cartes.question')}</p>
            <div class="options trois">
              <button class="option" data-s="0"><kbd>1</kbd><span>❌ ${t('cartes.non')}</span></button>
              <button class="option" data-s="0.5"><kbd>2</kbd><span>🟡 ${t('cartes.hesite')}</span></button>
              <button class="option" data-s="1"><kbd>3</kbd><span>✅ ${t('cartes.oui')}</span></button>
            </div>
            <div class="rangee"><button class="btn petit" id="j-flou">⚑ ${t('jeu.flou')}</button></div>
          </div>
          <div class="rangee centre recto"><button class="btn primaire grand" id="j-retourner">🔄 ${t('cartes.retourner')}</button></div>
        </section>`);
      const retourner = () => { $('.verso').hidden = false; $('.recto').hidden = true; $('#j-carte').classList.add('retournee'); };
      $('#j-retourner').onclick = retourner;
      $('#j-retourner').focus();
      $('#j-flou').onclick = () => signalerFlou(quiz, q, () => {});
      $$('.verso .option').forEach((b) => b.onclick = () => {
        const s = +b.dataset.s;
        const r = { verdict: s === 1 ? 'juste' : s ? 'presque' : 'faux', score: s };
        etat.resultats.push({ q, donnee: t(s === 1 ? 'cartes.oui' : s ? 'cartes.hesite' : 'cartes.non'), r, forme: 'carte' });
        noter(quiz, q, s);
        etat.i++; afficher();
      });
      document.onkeydown = (e) => {
        if ($('.verso').hidden) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); retourner(); } return; }
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= 3) $$('.verso .option')[n - 1].click();
      };
    }

    // ------------------------------------------------ fin de partie
    function terminer() {
      clearInterval(minuteur);
      document.onkeydown = null;
      const total = etat.resultats.length;
      const score = etat.resultats.reduce((s, r) => s + r.r.score, 0);
      const pc = total ? Math.round((score / total) * 100) : 0;
      if (total) {
        const d = donnees();
        d.historique.push({ quiz: quiz.id, score, total, mode: o.mode, date: Date.now(), duree: Date.now() - etat.debut });
        d.historique = d.historique.slice(-300);
        const qz = d.quiz.find((x) => x.id === quiz.id);
        if (qz) qz.joue = Date.now();
        C.enregistrer(d);
      }
      const mention = pc >= 90 ? 'm4' : pc >= 70 ? 'm3' : pc >= 50 ? 'm2' : 'm1';
      const ratees = etat.resultats.filter((r) => r.r.score < 1);
      const duree = Math.round((Date.now() - etat.debut) / 1000);
      main().innerHTML = `
        <section class="carte resultats">
          <div class="anneau" style="--p:${pc}"><span>${pc} %</span></div>
          <h1>${t('fin.' + mention)}</h1>
          <p class="chapo">${t('fin.score', { s: String(score).replace('.', ','), n: total })} · ${Math.floor(duree / 60)} min ${duree % 60} s</p>
          <p>${t('fin.' + mention + '.t')}</p>
          <div class="rangee centre">
            ${ratees.length ? `<button class="btn primaire" id="f-erreurs">🔁 ${t('fin.erreurs', { n: ratees.length })}</button>` : ''}
            <button class="btn" id="f-rejouer">▶️ ${t('fin.rejouer')}</button>
            <a class="btn" href="#/quiz">${t('quiz.titre')}</a>
          </div>
        </section>
        ${total ? `<section><h2>${t('fin.detail')}</h2><ol class="corrige">${etat.resultats.map((res) => `
          <li class="${res.r.verdict}">
            <p><span>${{ juste: '✅', presque: '🟡', faux: '❌' }[res.r.verdict]}</span> <b>${esc(res.q.consigne)}</b> ${res.q.enonce ? `<span class="doux">${esc(res.q.enonce)}</span>` : ''}</p>
            ${res.forme !== 'carte' ? `<p class="petit">${t('fin.ta')} <i>${esc(res.donnee || '—')}</i>${res.r.note ? ` (${t('note.' + res.r.note)})` : ''}</p>` : ''}
            ${res.r.score < 1 || res.r.note ? `<p class="petit">${t('jeu.bonne')} <b>${esc(res.q.type === 'vraifaux' ? t(res.q.reponse) : resumeReponse(res.q))}</b></p>` : ''}
            ${res.r.score < 1 && res.q.source ? `<blockquote class="petit">${esc(res.q.source)}</blockquote>` : ''}
          </li>`).join('')}</ol></section>` : ''}
        <section class="carte conseil-fin"><span class="gros-emoji">💡</span><p>${t('fin.conseil.' + mention)}</p><a href="#/conseils">${t('nav.conseils')} →</a></section>`;
      const rej = $('#f-rejouer');
      rej.onclick = () => jouer(quiz, melanger(liste), o);
      const err = $('#f-erreurs');
      if (err) err.onclick = () => jouer(quiz, melanger(ratees.map((r) => r.q)), Object.assign({}, o, { mode: o.mode === 'examen' ? 'entrainement' : o.mode, minutes: 0 }));
      window.scrollTo(0, 0);
    }

    afficher();
  }

  function melangerDifferent(t0) {
    if (t0.length < 2) return t0.slice();
    let m;
    do { m = melanger(t0); } while (m.every((v, i) => v === t0[i]));
    return m;
  }

  function brancherOrdre(ol) {
    let tire = null;
    ol.addEventListener('dragstart', (e) => { tire = e.target.closest('li'); tire.classList.add('tire'); e.dataTransfer.effectAllowed = 'move'; });
    ol.addEventListener('dragend', () => { if (tire) tire.classList.remove('tire'); tire = null; });
    ol.addEventListener('dragover', (e) => {
      e.preventDefault();
      const cible = e.target.closest('li');
      if (!tire || !cible || cible === tire) return;
      const r = cible.getBoundingClientRect();
      ol.insertBefore(tire, e.clientY > r.top + r.height / 2 ? cible.nextSibling : cible);
    });
    ol.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-d]');
      if (!b) return;
      const li = b.closest('li');
      if (b.dataset.d === '-1' && li.previousElementSibling) ol.insertBefore(li, li.previousElementSibling);
      if (b.dataset.d === '1' && li.nextElementSibling) ol.insertBefore(li.nextElementSibling, li);
      b.focus();
    });
  }

  function noter(quiz, q, score) {
    const d = donnees();
    const s = (d.stats[quiz.id] = d.stats[quiz.id] || {});
    const e = (s[q.id] = s[q.id] || { v: 0, j: 0, d: 0 });
    e.v++; e.j += score; e.d = score; e.t = Date.now();
    C.enregistrer(d);
  }

  // Question floue : la marquer, la corriger tout de suite ou la retirer.
  function signalerFlou(quiz, q, apres) {
    modale(`
      <h2>⚑ ${t('flou.titre')}</h2>
      <p>${t('flou.t')}</p>
      <div class="pile">
        <button class="btn" id="f-marquer">⚑ ${t('flou.marquer')}</button>
        <button class="btn" id="f-modifier">✏️ ${t('flou.modifier')}</button>
        <button class="btn danger" id="f-suppr">🗑️ ${t('flou.suppr')}</button>
      </div>
      <div class="rangee fin"><button class="btn" data-fermer>${t('annuler')}</button></div>`, (m, fermer) => {
      const vrai = () => { const qz = trouverQuiz(quiz.id); return { qz, i: qz ? qz.questions.findIndex((x) => x.id === q.id) : -1 }; };
      $('#f-marquer', m).onclick = () => {
        const { qz, i } = vrai();
        if (qz && i >= 0) { qz.questions[i].flou = true; sauverQuiz(qz); }
        q.flou = true; fermer(); toast(t('flou.marquee')); apres();
      };
      $('#f-modifier', m).onclick = () => {
        fermer();
        modifierQuestion(q, (nq) => {
          const { qz, i } = vrai();
          if (qz && i >= 0) { qz.questions[i] = nq; sauverQuiz(qz); }
          Object.assign(q, nq);
          toast(t('flou.corrigee')); apres();
        });
      };
      $('#f-suppr', m).onclick = () => {
        const { qz, i } = vrai();
        if (qz && i >= 0) { qz.questions.splice(i, 1); sauverQuiz(qz); }
        fermer(); toast(t('edit.supprimee')); apres();
      };
    });
  }

  // =====================================================================
  //  CONSEILS ET MÉTHODES
  // =====================================================================
  let filtreConseil = 'tout';
  function vueConseils(args) {
    const cats = ['tout', 'memoriser', 'comprendre', 'organiser', 'examen', 'bienetre'];
    const ouvert = args[0];
    const liste = QZ.CONSEILS.filter((c) => filtreConseil === 'tout' || c.cat === filtreConseil || c.id === ouvert);
    main().innerHTML = `
      <h1>💡 ${t('conseils.titre')}</h1>
      <p class="chapo">${t('conseils.chapo')}</p>
      <div class="puces-filtre" role="tablist">${cats.map((c) => `<button class="puce ${filtreConseil === c ? 'actif' : ''}" data-c="${c}" role="tab" aria-selected="${filtreConseil === c}">${t('cat.' + c)}</button>`).join('')}</div>
      <div class="grille-conseils">${liste.map((c) => {
        const x = c[QZ.langue] || c.fr;
        return `<details class="carte conseil" id="conseil-${c.id}" ${ouvert === c.id ? 'open' : ''}>
          <summary><span class="gros-emoji">${c.emoji}</span><span><span class="badge">${t('cat.' + c.cat)}</span><h3>${esc(x.titre)}</h3><p>${esc(x.resume)}</p></span></summary>
          <div class="conseil-corps">
            <h4>${t('conseils.pourquoi')}</h4><p>${esc(x.pourquoi)}</p>
            <h4>${t('conseils.comment')}</h4><ol>${x.etapes.map((e) => `<li>${esc(e)}</li>`).join('')}</ol>
            ${x.quizzeria ? `<p class="bandeau">🍕 ${esc(x.quizzeria)}</p>` : ''}
          </div>
        </details>`;
      }).join('')}</div>

      <h2 id="outils">🧰 ${t('outils.titre')}</h2>
      <div class="grille-outils">
        <section class="carte" id="pomodoro">
          <h3>🍅 ${t('pomo.titre')}</h3>
          <p class="doux petit">${t('pomo.t')}</p>
          <div class="pomo-cadran"><span id="pomo-temps">25:00</span><small id="pomo-phase">${t('pomo.travail')}</small></div>
          <div class="reglages-ligne">
            <label class="champ"><span>${t('pomo.travail')}</span><select id="pomo-t">${[15, 20, 25, 30, 45, 50].map((n) => `<option ${n === 25 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
            <label class="champ"><span>${t('pomo.pause')}</span><select id="pomo-p">${[3, 5, 10, 15].map((n) => `<option ${n === 5 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          </div>
          <div class="rangee centre"><button class="btn primaire" id="pomo-go">▶️ ${t('pomo.demarrer')}</button><button class="btn" id="pomo-raz">↺ ${t('pomo.raz')}</button></div>
          <p class="doux petit centre" id="pomo-cycles"></p>
        </section>
        <section class="carte" id="planif">
          <h3>📅 ${t('plan.titre')}</h3>
          <p class="doux petit">${t('plan.t')}</p>
          <label class="champ"><span>${t('plan.date')}</span><input type="date" id="plan-date"></label>
          <label class="champ"><span>${t('plan.chapitres')}</span><textarea id="plan-chap" rows="4" placeholder="${t('plan.chapitres.ph')}"></textarea></label>
          <div class="rangee"><button class="btn primaire" id="plan-go">🗓️ ${t('plan.go')}</button><button class="btn" id="plan-imprimer" hidden>🖨️ ${t('plan.imprimer')}</button></div>
          <div id="plan-res"></div>
        </section>
      </div>`;

    $$('.puce').forEach((b) => b.onclick = () => { filtreConseil = b.dataset.c; vueConseils([]); });
    if (ouvert) { const el = document.getElementById(ouvert === 'outils' ? 'outils' : 'conseil-' + ouvert); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: ouvert === 'outils' ? 'start' : 'center' }), 50); }

    // Pomodoro
    let fin = 0, restant = 25 * 60000, phase = 'travail', cycles = 0, tic = null;
    const aff = () => {
      const r = fin ? Math.max(0, fin - Date.now()) : restant;
      $('#pomo-temps').textContent = String(Math.floor(r / 60000)).padStart(2, '0') + ':' + String(Math.floor((r % 60000) / 1000)).padStart(2, '0');
      $('#pomo-phase').textContent = t('pomo.' + phase);
      $('#pomo-cycles').textContent = cycles ? t('pomo.cycles', { n: cycles }) : '';
      $('#pomodoro').classList.toggle('pause', phase === 'pause');
      if (fin && r === 0) {
        if (phase === 'travail') cycles++;
        phase = phase === 'travail' ? 'pause' : 'travail';
        restant = +$(phase === 'travail' ? '#pomo-t' : '#pomo-p').value * 60000;
        fin = Date.now() + restant;
        bip();
        toast(t(phase === 'pause' ? 'pomo.fin.travail' : 'pomo.fin.pause'));
      }
    };
    const duree = () => { if (!fin) { restant = +$(phase === 'travail' ? '#pomo-t' : '#pomo-p').value * 60000; aff(); } };
    $('#pomo-t').onchange = duree; $('#pomo-p').onchange = duree;
    $('#pomo-go').onclick = () => {
      if (fin) { restant = Math.max(0, fin - Date.now()); fin = 0; clearInterval(tic); $('#pomo-go').textContent = '▶️ ' + t('pomo.demarrer'); }
      else { fin = Date.now() + restant; tic = setInterval(aff, 250); $('#pomo-go').textContent = '⏸️ ' + t('pomo.pause.btn'); }
      aff();
    };
    $('#pomo-raz').onclick = () => { clearInterval(tic); fin = 0; phase = 'travail'; cycles = 0; restant = +$('#pomo-t').value * 60000; $('#pomo-go').textContent = '▶️ ' + t('pomo.demarrer'); aff(); };
    aff();
    nettoyage = () => clearInterval(tic);

    // Planificateur de révisions espacées
    const dans = (j) => { const d = new Date(); d.setDate(d.getDate() + j); return d.toISOString().slice(0, 10); };
    $('#plan-date').min = dans(1);
    $('#plan-date').value = dans(21);
    $('#plan-chap').value = (QZ.store.lire('planChap', '') || '');
    $('#plan-go').onclick = () => {
      const chap = $('#plan-chap').value.split('\n').map((x) => x.trim()).filter(Boolean);
      QZ.store.ecrire('planChap', $('#plan-chap').value);
      const exam = new Date($('#plan-date').value + 'T12:00:00');
      const auj = new Date(); auj.setHours(12, 0, 0, 0);
      const jours = Math.round((exam - auj) / 864e5);
      if (!chap.length) { toast(t('plan.erreur.chap')); return; }
      if (!(jours >= 2)) { toast(t('plan.erreur.date')); return; }
      // Chaque chapitre : une première étude, puis des rappels à J+1, J+3, J+7, J+14, J+30.
      const etude = Math.max(1, Math.floor((jours - 1) * 0.6));
      const plan = {};
      const ajout = (j, txt) => { if (j >= jours) return; (plan[j] = plan[j] || []).push(txt); };
      chap.forEach((c, i) => {
        const j0 = Math.floor((i * etude) / chap.length);
        ajout(j0, '📘 ' + t('plan.etudier') + ' ' + c);
        [1, 3, 7, 14, 30].forEach((ec) => ajout(j0 + ec, '🔁 ' + t('plan.revoir') + ' ' + c));
      });
      ajout(jours - 1, '🎯 ' + t('plan.blanc'));
      const fmt = (j) => { const d = new Date(auj); d.setDate(d.getDate() + j); return d.toLocaleDateString(QZ.langue, { weekday: 'short', day: 'numeric', month: 'short' }); };
      $('#plan-res').innerHTML = `<ol class="plan">${Object.keys(plan).map(Number).sort((a, b) => a - b).map((j) => `<li><b>${fmt(j)}</b><span>${plan[j].map(esc).join('<br>')}</span></li>`).join('')}
        <li class="exam"><b>${fmt(jours)}</b><span>🏁 ${t('plan.exam')}</span></li></ol>`;
      $('#plan-imprimer').hidden = false;
    };
    $('#plan-imprimer').onclick = () => window.print();
  }

  let ctxAudio = null;
  function bip() {
    try {
      ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach((d) => {
        const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
        o.frequency.value = 880; g.gain.value = 0.12;
        o.connect(g); g.connect(ctxAudio.destination);
        o.start(ctxAudio.currentTime + d); o.stop(ctxAudio.currentTime + d + 0.15);
      });
    } catch (e) { /* pas de son */ }
  }

  // =====================================================================
  //  COMPTE
  // =====================================================================
  function vueCompte() {
    const p = C.actuel();
    const d = donnees();
    if (p.invite) {
      const profils = C.profils();
      let avatar = '🍕';
      main().innerHTML = `
        <h1>👤 ${t('compte.titre')}</h1>
        <p class="chapo">${t('compte.chapo')}</p>
        <div class="grille-deux">
          <section class="carte">
            <h2>🔑 ${t('compte.connexion')}</h2>
            ${profils.length ? `
              <div class="profils">${profils.map((x) => `<label class="profil"><input type="radio" name="profil" value="${x.id}"><span class="avatar">${esc(x.avatar)}</span><span>${esc(x.pseudo)}</span></label>`).join('')}</div>
              <label class="champ"><span>${t('compte.code')}</span><input type="password" id="co-code" autocomplete="current-password" inputmode="text"></label>
              <button class="btn primaire" id="co-go">${t('compte.seconnecter')}</button>`
            : `<p class="doux">${t('compte.aucun')}</p>`}
          </section>
          <section class="carte">
            <h2>✨ ${t('compte.creer')}</h2>
            <label class="champ"><span>${t('compte.pseudo')}</span><input id="cr-pseudo" maxlength="30" autocomplete="username"></label>
            <label class="champ"><span>${t('compte.code')} <small class="doux">(${t('compte.code.min')})</small></span><input type="password" id="cr-code" autocomplete="new-password"></label>
            <span class="champ"><span>${t('compte.avatar')}</span></span>
            <div class="avatars" id="cr-avatars">${AVATARS.map((a, i) => `<button class="avatar ${i === 0 ? 'actif' : ''}" data-a="${a}" aria-label="${a}">${a}</button>`).join('')}</div>
            <button class="btn primaire" id="cr-go">${t('compte.creer.btn')}</button>
          </section>
        </div>
        <section class="carte">
          <h2>🌍 ${t('compte.invite')}</h2>
          <p>${t('compte.invite.t', { n: d.quiz.length })}</p>
          ${blocSauvegarde()}
        </section>
        <p class="bandeau">🔒 ${t('compte.local')}</p>`;
      $$('#cr-avatars .avatar').forEach((b) => b.onclick = () => { $$('#cr-avatars .avatar').forEach((x) => x.classList.remove('actif')); b.classList.add('actif'); avatar = b.dataset.a; });
      const go = $('#co-go');
      if (go) {
        const connecter = async () => {
          const sel = $('input[name="profil"]:checked');
          if (!sel) { toast(t('compte.choisir')); return; }
          try {
            await C.connecter(sel.value, $('#co-code').value);
            apresConnexion();
          } catch (e) { toast(t('compte.erreur.code')); $('#co-code').select(); }
        };
        go.onclick = connecter;
        $('#co-code').onkeydown = (e) => { if (e.key === 'Enter') connecter(); };
        if (profils.length === 1) $('input[name="profil"]').checked = true;
      }
      $('#cr-go').onclick = async () => {
        try {
          await C.creer($('#cr-pseudo').value, $('#cr-code').value, avatar);
          apresConnexion(true);
        } catch (e) { toast(t('compte.erreur.' + (e.message || 'pseudo'))); }
      };
      brancherSauvegarde();
      return;
    }

    const parties = d.historique.length;
    const moyenne = parties ? Math.round(d.historique.reduce((s, h) => s + h.score / h.total, 0) / parties * 100) : 0;
    const questions = Object.values(d.stats).reduce((s, x) => s + Object.values(x).reduce((a, e) => a + e.v, 0), 0);
    main().innerHTML = `
      <section class="carte profil-tete">
        <span class="avatar grand">${esc(p.avatar)}</span>
        <div><p class="surtitre">${t('compte.bonjour')}</p><h1>${esc(p.pseudo)}</h1></div>
      </section>
      <div class="stats-ligne carte">
        <div><b>${d.quiz.length}</b><span>${t('compte.s.quiz')}</span></div>
        <div><b>${parties}</b><span>${t('prep.parties')}</span></div>
        <div><b>${questions}</b><span>${t('compte.s.questions')}</span></div>
        <div><b>${moyenne} %</b><span>${t('compte.s.moyenne')}</span></div>
      </div>
      ${C.nbQuizInvite() ? `<p class="bandeau">🎒 ${t('compte.recup', { n: C.nbQuizInvite() })} <button class="btn petit" id="cp-recup">${t('compte.recup.btn')}</button></p>` : ''}
      <div class="grille-deux">
        <section class="carte">
          <h2>🎨 ${t('compte.profil')}</h2>
          <label class="champ"><span>${t('compte.pseudo')}</span><input id="cp-pseudo" maxlength="30" value="${esc(p.pseudo)}"></label>
          <div class="avatars" id="cp-avatars">${AVATARS.map((a) => `<button class="avatar ${a === p.avatar ? 'actif' : ''}" data-a="${a}" aria-label="${a}">${a}</button>`).join('')}</div>
          <h3>🔑 ${t('compte.changer')}</h3>
          <label class="champ"><span>${t('compte.ancien')}</span><input type="password" id="cp-ancien" autocomplete="current-password"></label>
          <label class="champ"><span>${t('compte.nouveau')}</span><input type="password" id="cp-nouveau" autocomplete="new-password"></label>
          <button class="btn" id="cp-code">${t('enregistrer')}</button>
        </section>
        <section class="carte">
          <h2>💾 ${t('compte.sauvegarde')}</h2>
          ${blocSauvegarde()}
          <h3>🚪 ${t('compte.session')}</h3>
          <div class="rangee"><button class="btn" id="cp-deco">${t('compte.deconnecter')}</button><button class="btn danger" id="cp-suppr">${t('compte.supprimer')}</button></div>
        </section>
      </div>
      <p class="bandeau">🔒 ${t('compte.local')}</p>`;
    $('#cp-pseudo').onchange = (e) => { C.modifier({ pseudo: e.target.value }); majBoutonCompte(); toast(t('compte.maj')); };
    $$('#cp-avatars .avatar').forEach((b) => b.onclick = () => { C.modifier({ avatar: b.dataset.a }); majBoutonCompte(); vueCompte(); });
    $('#cp-code').onclick = async () => {
      try { await C.changerCode($('#cp-ancien').value, $('#cp-nouveau').value); toast(t('compte.code.ok')); $('#cp-ancien').value = $('#cp-nouveau').value = ''; }
      catch (e) { toast(t(e.message === 'court' ? 'compte.erreur.code2' : 'compte.erreur.code')); }
    };
    $('#cp-deco').onclick = () => { C.deconnecter(); majBoutonCompte(); toast(t('compte.au.revoir')); location.hash = '#/'; };
    $('#cp-suppr').onclick = () => confirmer(t('compte.supprimer.q'), () => { C.supprimer(); majBoutonCompte(); toast(t('compte.supprime')); location.hash = '#/'; });
    const r = $('#cp-recup');
    if (r) r.onclick = () => { const n = C.recupererInvite(); toast(t('quiz.importes', { n })); vueCompte(); };
    brancherSauvegarde();
  }

  function apresConnexion(nouveau) {
    majBoutonCompte();
    const p = C.actuel();
    toast(t(nouveau ? 'compte.bienvenue' : 'compte.rebonjour', { p: p.pseudo }));
    if (C.nbQuizInvite()) {
      confirmer(t('compte.recup.q', { n: C.nbQuizInvite() }), () => { const n = C.recupererInvite(); toast(t('quiz.importes', { n })); router(); });
    }
    location.hash = '#/quiz';
  }

  const blocSauvegarde = () => `<p class="doux petit">${t('compte.sauvegarde.t')}</p>
    <div class="rangee"><button class="btn" id="sv-exporter">⬇️ ${t('compte.exporter')}</button><button class="btn" id="sv-importer">⬆️ ${t('compte.importer')}</button></div>`;
  function brancherSauvegarde() {
    $('#sv-exporter').onclick = () => telecharger(C.exporter(), 'quizzeria-sauvegarde-' + new Date().toISOString().slice(0, 10) + '.json');
    $('#sv-importer').onclick = () => choisirFichierJson((obj) => {
      try { const n = C.importer(obj); toast(t('quiz.importes', { n })); router(); }
      catch (e) { toast(t('erreur.import')); }
    });
  }

  // =====================================================================
  //  DÉMARRAGE
  // =====================================================================
  function init() {
    const r = C.reglages();
    QZ.langue = r.langue || QZ.langueNavigateur();
    appliquerApparence();
    traduirePage();
    majBoutonCompte();
    $('.marque-logo').innerHTML = QZ.logo(40);

    $('#choix-langue').onchange = (e) => { QZ.langue = e.target.value; C.regler('langue', QZ.langue); appliquerApparence(); traduirePage(); majBoutonCompte(); router(); };
    $('#btn-theme').onclick = () => { const s = document.documentElement.dataset.theme === 'sombre' ? 'clair' : 'sombre'; C.regler('theme', s); appliquerApparence(); };

    // Palettes de couleurs
    const menu = $('#menu-palette');
    menu.innerHTML = PALETTES.map((p) => `<button class="pastille" data-p="${p.id}" style="--c:${p.c}" role="menuitemradio" aria-label="${p.id}"><span></span><small data-t="palette.${p.id}">${t('palette.' + p.id)}</small></button>`).join('');
    const majPastilles = () => $$('.pastille', menu).forEach((b) => b.setAttribute('aria-checked', b.dataset.p === document.documentElement.dataset.palette));
    majPastilles();
    $('#btn-palette').onclick = (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; $('#btn-palette').setAttribute('aria-expanded', !menu.hidden); };
    menu.onclick = (e) => { const b = e.target.closest('.pastille'); if (!b) return; C.regler('palette', b.dataset.p); appliquerApparence(); majPastilles(); };
    document.addEventListener('click', (e) => { if (!e.target.closest('#menu-palette, #btn-palette')) menu.hidden = true; });

    // Menu mobile
    $('#btn-menu').onclick = () => document.body.classList.toggle('menu-ouvert');
    $$('.nav a').forEach((a) => a.addEventListener('click', () => document.body.classList.remove('menu-ouvert')));

    document.addEventListener('qz-ia', () => { const b = $('#c-ia'); if (b) { b.hidden = false; } });
    window.addEventListener('hashchange', router);
    router();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
