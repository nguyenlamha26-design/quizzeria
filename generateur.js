// =====================================================================
//  Quizzeria — générateur de questions sans IA.
//  Lit un document de révision (texte brut, PDF ou Word déjà converti
//  en texte) et en tire des questions : définitions, phrases à trous,
//  dates et nombres, vrai ou faux, listes à citer, ordre, association.
//  Tout se passe dans le navigateur.
// =====================================================================
(function () {
  'use strict';
  const QZ = (window.QZ = window.QZ || {});

  // ------------------------------------------------------------ langues
  const MOTS_VIDES = {
    fr: 'le la les l un une des du de d et ou en au aux à a dans par pour sur avec sans sous ce cet cette ces se sa son ses leur leurs qui que qu quoi dont où ne pas plus est sont été être avoir ont il elle ils elles on nous vous je tu y lui eux mais donc or ni car comme si très aussi tout tous toute toutes entre vers chez après avant pendant depuis selon ainsi alors cela ceci c s n m t j même autre autres peut peuvent fait faire était étaient sera seront mon ma mes ton ta tes notre nos votre vos quand lors bien',
    en: 'the a an and or of to in on at by for with without from into onto over under is are was were be been being have has had do does did it its this that these those they them their there here he she his her we you your our i me my not no but so if as than then also very can could may might will would shall should which who whom whose what when where why how all any each both such more most some other only same just about between after before during while because through',
    vi: 'và là của các những một có không được cho với trong ra vào này đó khi thì mà để từ đến theo như cũng đã sẽ đang rất nhiều ít nhưng hay hoặc nếu vì nên do bởi tại trên dưới sau trước giữa về lại thế ai gì nào đâu bao người việc cái sự chúng tôi ta họ nó anh chị em ông bà',
  };
  const VIDES = {};
  Object.keys(MOTS_VIDES).forEach((l) => (VIDES[l] = new Set(MOTS_VIDES[l].split(' '))));
  const TOUS_VIDES = new Set([...VIDES.fr, ...VIDES.en, ...VIDES.vi]);

  function detecterLangue(texte) {
    const mots = texte.toLowerCase().match(/[\p{L}']+/gu) || [];
    const n = { fr: 0, en: 0, vi: 0 };
    mots.slice(0, 4000).forEach((m) => {
      if (VIDES.fr.has(m)) n.fr++;
      if (VIDES.en.has(m)) n.en++;
      if (VIDES.vi.has(m)) n.vi++;
    });
    // Le vietnamien a des lettres que les deux autres n'ont pas.
    n.vi += ((texte.match(/[ăơưđạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/gi) || []).length) / 3;
    return Object.keys(n).sort((a, b) => n[b] - n[a])[0];
  }

  // Phrases des questions, dans la langue du document.
  const MODELES = {
    fr: {
      defTerme: 'Quel terme correspond à cette définition ?',
      defSens: 'Que signifie « {t} » ?',
      trou: 'Complète la phrase.',
      date: 'Quelle date ou quel nombre manque ?',
      vf: 'Vrai ou faux ?',
      liste: 'Cite les {n} éléments : {titre}',
      ordre: 'Remets dans l’ordre : {titre}',
      chrono: 'Remets ces événements dans l’ordre chronologique.',
      asso: 'Associe chaque terme à sa définition.',
      vfDef: '« {t} » : {d}',
    },
    en: {
      defTerme: 'Which term matches this definition?',
      defSens: 'What does “{t}” mean?',
      trou: 'Fill in the blank.',
      date: 'Which date or number is missing?',
      vf: 'True or false?',
      liste: 'Name the {n} items: {titre}',
      ordre: 'Put in order: {titre}',
      chrono: 'Put these events in chronological order.',
      asso: 'Match each term with its definition.',
      vfDef: '“{t}”: {d}',
    },
    vi: {
      defTerme: 'Thuật ngữ nào ứng với định nghĩa này?',
      defSens: '“{t}” có nghĩa là gì?',
      trou: 'Điền vào chỗ trống.',
      date: 'Ngày tháng hoặc con số nào còn thiếu?',
      vf: 'Đúng hay sai?',
      liste: 'Kể ra {n} ý: {titre}',
      ordre: 'Sắp xếp theo đúng thứ tự: {titre}',
      chrono: 'Sắp xếp các sự kiện theo trình tự thời gian.',
      asso: 'Nối mỗi thuật ngữ với định nghĩa của nó.',
      vfDef: '“{t}”: {d}',
    },
  };
  const remplir = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] != null ? o[k] : ''));

  // ------------------------------------------------------------ outils
  let compteur = 0;
  const nouvelId = () => 'q' + Date.now().toString(36) + (compteur++).toString(36) + Math.random().toString(36).slice(2, 5);
  const melanger = (t) => {
    const a = t.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const nbMots = (s) => (s.trim().match(/\S+/g) || []).length;
  const propre = (s) => s.replace(/\s+/g, ' ').replace(/^[\s,;:–—-]+|[\s,;:–—-]+$/g, '').trim();
  const finPhrase = (s) => (/[.!?…]$/.test(s) ? s : s + '.');
  const majuscule = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const couper = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);

  // ---------------------------------------------- 1. découpage en blocs
  function nettoyer(texte) {
    return texte
      .replace(/\r\n?/g, '\n')
      .replace(/ | /g, ' ')
      .replace(/ﬁ/g, 'fi').replace(/ﬂ/g, 'fl').replace(/ﬀ/g, 'ff')
      .replace(/(\p{Ll})-\n(\p{Ll})/gu, '$1$2') // mot coupé en fin de ligne (PDF)
      .replace(/[ \t]+/g, ' ');
  }

  const RE_TITRE_MD = /^#{1,6}\s+(.+)$/;
  const RE_PUCE = /^\s*(?:[-*•●▪◦○■□➢➤►▶✓✔→–—]|•)\s*(.+)$/;
  const RE_NUM = /^\s*(?:\d{1,2}|[a-zA-Z]|[ivxIVX]{1,4})[.)]\s+(.+)$/;

  function blocs(texte) {
    const lignes = nettoyer(texte).split('\n');
    const out = [];
    let para = null;
    const fermer = () => { if (para) { out.push(para); para = null; } };
    lignes.forEach((brut, i) => {
      const l = brut.trim();
      if (!l) { fermer(); return; }
      let m;
      if ((m = l.match(RE_TITRE_MD))) { fermer(); out.push({ k: 'titre', t: propre(m[1]) }); return; }
      if ((m = l.match(RE_PUCE))) { fermer(); out.push({ k: 'puce', t: propre(m[1]) }); return; }
      if ((m = l.match(RE_NUM)) && !/^\d{1,2}[.)]\s+\d/.test(l)) { fermer(); out.push({ k: 'num', t: propre(m[1]) }); return; }
      const suivante = (lignes[i + 1] || '').trim();
      const precedenteVide = i === 0 || !lignes[i - 1].trim() || /[.!?:;]$/.test(lignes[i - 1].trim());
      const courte = l.length <= 70 && nbMots(l) <= 9 && !/[.!?;,]$/.test(l) && /^[\p{Lu}\d]/u.test(l);
      if (courte && precedenteVide && suivante && !para) { out.push({ k: 'titre', t: propre(l.replace(/:$/, '')) }); return; }
      if (/:$/.test(l) && l.length <= 120 && (!para || RE_PUCE.test(suivante) || RE_NUM.test(suivante))) { fermer(); out.push({ k: 'titre', t: propre(l.replace(/:$/, '')), intro: true }); return; }
      if (para) para.t += ' ' + l; else para = { k: 'para', t: l };
      if (/[.!?…]$/.test(l) && suivante && RE_PUCE.test(suivante)) fermer();
    });
    fermer();
    return out;
  }

  function phrases(texte) {
    return texte
      .split(/(?<=[.!?…])\s+(?=[\p{Lu}\d«"“(])/u)
      .map((s) => s.trim())
      .filter((s) => nbMots(s) >= 4);
  }

  // ------------------------------------------- 2. définitions
  const VERBES_DEF = {
    fr: /^(?:(?:le|la|les|l['’]|un|une|des)\s*)?(.{2,60}?)\s+(?:est|sont|désigne|désignent|signifie|signifient|correspond à|correspondent à|se définit comme|se définissent comme|représente|représentent|consiste à|consiste en|renvoie à)\s+(.{8,})$/i,
    en: /^(?:(?:the|a|an)\s+)?(.{2,60}?)\s+(?:is|are|means|mean|refers to|refer to|is defined as|are defined as|represents|represent|consists of|denotes)\s+(.{8,})$/i,
    vi: /^(.{2,50}?)\s+(?:là|được định nghĩa là|có nghĩa là|nghĩa là|được gọi là|chỉ)\s+(.{8,})$/i,
  };
  const DEBUTS_INTERDITS = /^(?:il|elle|ils|elles|on|ce|cela|ceci|c['’]|ça|it|this|that|there|they|he|she|we|you|i|nó|đây|đó|điều này|họ|chúng|cette|cet|ces|cela|son|sa|ses|its|their)\b/i;

  const DETERMINANT = /^(?:un|une|le|la|les|l['’]|des|du|ce|cette|tout|toute|the|a|an|any|one|each|every)\s*/i;

  function termeValide(t) {
    const n = nbMots(t);
    if (n < 1 || n > 7 || t.length > 60) return false;
    if (DEBUTS_INTERDITS.test(t)) return false;
    if (/[.!?;]/.test(t)) return false;
    const mots = t.toLowerCase().match(/[\p{L}\d]+/gu) || [];
    return mots.some((m) => !TOUS_VIDES.has(m) && m.length > 1);
  }

  function definitions(bs, langue) {
    const defs = [];
    const vus = new Set();
    const ajouter = (terme, def, source, chap) => {
      terme = propre(terme.replace(/^\*\*|\*\*$/g, '').replace(/^["«“]|["»”]$/g, ''));
      def = propre(def.replace(/^\*\*|\*\*$/g, ''));
      if (!termeValide(terme) || nbMots(def) < 2 || def.length > 320) return;
      const cle = terme.toLowerCase();
      if (vus.has(cle)) return;
      vus.add(cle);
      defs.push({ terme, def: majuscule(def.replace(/[.;]$/, '')), source, chap });
    };
    let chap = '';
    bs.forEach((b) => {
      if (b.k === 'titre') { chap = b.t; return; }
      const textes = b.k === 'para' ? phrases(b.t).concat(nbMots(b.t) < 4 ? [b.t] : []) : [b.t];
      textes.forEach((s) => {
        // « Terme : définition »  /  « Terme – définition »  /  « Terme = définition »
        let m = s.match(/^(.{2,60}?)\s*(?::|=|→|->|\s[–—-]\s)\s*(.{6,})$/);
        if (m && !/^\d/.test(m[1]) && !/\d\s*$/.test(m[1])) { ajouter(m[1], m[2], s, chap); return; }
        const re = VERBES_DEF[langue] || VERBES_DEF.fr;
        m = s.replace(/[.!]$/, '').match(re);
        // « X est un/une… » : une vraie définition commence par un déterminant.
        if (m && nbMots(m[1]) <= 5 && (langue === 'vi' || DETERMINANT.test(m[2]))) ajouter(m[1], m[2], s, chap);
      });
    });
    return defs;
  }

  // ------------------------------------------- 3. mots-clés à cacher
  const RE_ANNEE = /\b(1[0-9]{3}|20[0-9]{2})\b/;
  const RE_NOMBRE = /\b\d+(?:[.,]\d+)?\s?(?:%|‰|km|m|cm|mm|kg|g|mg|l|ml|°C|°|ans|years|năm|h|min|s|€|\$|millions?|milliards?|billion|triệu|tỷ)?(?=[\s,.;:)]|$)/;

  function motsCles(phrase, langue, frequences) {
    const vides = VIDES[langue] || VIDES.fr;
    const candidats = [];
    // Groupes de noms propres : « Révolution française », « Charles de Gaulle »
    const re = /(\p{Lu}[\p{L}'’-]+(?:\s+(?:de|du|des|la|le|d['’]|of|the|von|van)?\s*\p{Lu}[\p{L}'’-]+)*)/gu;
    let m;
    while ((m = re.exec(phrase))) {
      // Un article en tête (« La Révolution », « The Calvin ») ne fait pas partie du nom.
      let t = m[1], debut = m.index;
      if (/^[LlDd]['’]/.test(t)) { t = t.slice(2); debut = -1; }
      else if (TOUS_VIDES.has(t.split(/\s+/)[0].toLowerCase())) { t = t.replace(/^\S+\s*/, ''); debut = -1; }
      if (!t || !/^\p{Lu}/u.test(t)) continue;
      if (debut === 0 && !/\s/.test(t)) continue; // premier mot de la phrase : simple majuscule
      if (vides.has(t.toLowerCase())) continue;
      candidats.push({ t, s: 4 + Math.min(nbMots(t), 3), sorte: 'propre' });
    }
    // Mots ordinaires importants
    const mots = phrase.match(/[\p{L}][\p{L}'’-]*/gu) || [];
    mots.forEach((w, i) => {
      const bas = w.toLowerCase();
      if (vides.has(bas) || TOUS_VIDES.has(bas) || w.length < (langue === 'vi' ? 3 : 5)) return;
      let s = Math.min(w.length, 12) / 3;
      const f = frequences.get(bas) || 0;
      if (f >= 2 && f <= 6) s += 1.5;
      if (i === 0) s -= 2;
      candidats.push({ t: w, s, sorte: 'mot' });
    });
    // Vietnamien : les mots sont souvent de deux syllabes.
    if (langue === 'vi') {
      for (let i = 0; i < mots.length - 1; i++) {
        const a = mots[i].toLowerCase(), b = mots[i + 1].toLowerCase();
        if (vides.has(a) || vides.has(b)) continue;
        candidats.push({ t: mots[i] + ' ' + mots[i + 1], s: 3.5, sorte: 'mot' });
      }
    }
    return candidats.sort((a, b) => b.s - a.s);
  }

  function frequencesDe(texte) {
    const f = new Map();
    (texte.toLowerCase().match(/[\p{L}][\p{L}'’-]*/gu) || []).forEach((w) => f.set(w, (f.get(w) || 0) + 1));
    return f;
  }

  // ------------------------------------------- 4. leurres (mauvaises réponses)
  function leurresNombre(vrai, n) {
    const annee = /^\d{4}$/.test(vrai);
    const num = parseFloat(vrai.replace(',', '.'));
    const suffixe = vrai.replace(/^[\d.,]+\s?/, '');
    const espace = /^[\d.,]+\s/.test(vrai) ? ' ' : '';
    const decimales = (vrai.match(/[.,](\d+)/) || [, ''])[1].length;
    const sep = vrai.includes(',') ? ',' : '.';
    const out = new Set();
    let essais = 0;
    while (out.size < n && essais++ < 60) {
      let v;
      if (annee) v = num + melanger([-1, 1, -2, 2, -3, 3, -5, 5, -10, 10, -12, 15, -20, 25, -30, 50])[0];
      else if (num === 0) v = Math.floor(Math.random() * 10) + 1;
      else v = num * melanger([0.5, 2, 0.75, 1.5, 1.25, 0.8, 3, 0.1, 10, 1.1, 0.9])[0];
      let s = decimales ? v.toFixed(decimales).replace('.', sep) : String(Math.round(v));
      s = s + (suffixe ? espace + suffixe : '');
      if (s !== vrai && !s.startsWith('-')) out.add(s);
    }
    return [...out];
  }

  function leurresDans(pool, vrai, n) {
    const bas = vrai.toLowerCase();
    const proches = pool.filter((p) => p && p.toLowerCase() !== bas && !p.toLowerCase().includes(bas) && !bas.includes(p.toLowerCase()));
    const uniques = [...new Map(proches.map((p) => [p.toLowerCase(), p])).values()];
    // On préfère des leurres de longueur semblable.
    const tries = uniques
      .map((p) => ({ p, d: Math.abs(p.length - vrai.length) + Math.random() * 6 }))
      .sort((a, b) => a.d - b.d)
      .map((x) => x.p);
    return tries.slice(0, n);
  }

  // ------------------------------------------- 5. construction des questions
  function generer(texte, options) {
    const o = Object.assign({ types: ['definition', 'trou', 'date', 'vraifaux', 'liste', 'ordre', 'association'], max: 20, nbChoix: 4 }, options || {});
    const langue = o.langue || detecterLangue(texte);
    const L = MODELES[langue] || MODELES.fr;
    const bs = blocs(texte);
    const defs = definitions(bs, langue);
    const toutTexte = bs.map((b) => b.t).join(' ');
    const freq = frequencesDe(toutTexte);
    const nbLeurres = Math.max(1, o.nbChoix - 1);
    const parType = {};
    const ajouterQ = (q) => { (parType[q.type] = parType[q.type] || []).push(Object.assign({ id: nouvelId(), flou: false }, q)); };

    const sourcesDef = new Set(defs.map((d) => d.source));

    // Définitions
    if (o.types.includes('definition') && defs.length) {
      const termes = defs.map((d) => d.terme);
      const sens = defs.map((d) => d.def);
      defs.forEach((d, i) => {
        ajouterQ({
          type: 'definition', consigne: L.defTerme, enonce: d.def, reponse: d.terme,
          choix: leurresDans(termes, d.terme, nbLeurres), source: d.source, chap: d.chap,
        });
        if (defs.length >= 3 && i % 2 === 0) {
          ajouterQ({
            type: 'definition', consigne: remplir(L.defSens, { t: d.terme }), enonce: '', reponse: d.def, longue: true,
            choix: leurresDans(sens, d.def, nbLeurres), source: d.source, chap: d.chap,
          });
        }
      });
    }

    // Phrases à trous, dates et nombres
    const pool = { propre: [], mot: [], nombre: [] };
    const candidatsTrou = [];
    let chap = '';
    bs.forEach((b) => {
      if (b.k === 'titre') { chap = b.t; return; }
      const liste = b.k === 'para' ? phrases(b.t) : [b.t];
      liste.forEach((s) => {
        if (nbMots(s) < 6 || nbMots(s) > 45) return;
        const cles = motsCles(s, langue, freq);
        cles.forEach((c) => pool[c.sorte].push(c.t));
        const n = s.match(RE_ANNEE) || s.match(RE_NOMBRE);
        if (n && n[0].trim().length) pool.nombre.push(n[0].trim());
        candidatsTrou.push({ s, cles, n: n ? n[0].trim() : null, chap, def: sourcesDef.has(s) });
      });
    });

    candidatsTrou.forEach((c) => {
      const phrase = finPhrase(c.s);
      if (c.n && o.types.includes('date')) {
        const idx = phrase.indexOf(c.n);
        ajouterQ({
          type: 'date', consigne: L.date, enonce: phrase.slice(0, idx) + '_____' + phrase.slice(idx + c.n.length),
          reponse: c.n, choix: leurresNombre(c.n, nbLeurres), source: phrase, chap: c.chap,
        });
      }
      if (o.types.includes('trou') && !c.def && c.cles.length) {
        const k = c.cles[0];
        if (c.n && k.t === c.n) return;
        const re = new RegExp('(^|[^\\p{L}])' + k.t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}])', 'u');
        if (!re.test(phrase)) return;
        const enonce = phrase.replace(re, (m0, avant) => avant + '_____');
        ajouterQ({
          type: 'trou', consigne: L.trou, enonce, reponse: k.t,
          choix: leurresDans(pool[k.sorte].length > nbLeurres ? pool[k.sorte] : pool.mot.concat(pool.propre), k.t, nbLeurres),
          source: phrase, chap: c.chap,
        });
      }
    });

    // Vrai ou faux
    if (o.types.includes('vraifaux')) {
      defs.forEach((d, i) => {
        const autre = defs.length > 1 ? defs[(i + 1 + Math.floor(Math.random() * (defs.length - 1))) % defs.length] : null;
        const faux = autre && Math.random() < 0.5;
        ajouterQ({
          type: 'vraifaux', consigne: L.vf,
          enonce: remplir(L.vfDef, { t: d.terme, d: faux ? autre.def : d.def }),
          reponse: faux ? 'faux' : 'vrai', source: d.source, correction: remplir(L.vfDef, { t: d.terme, d: d.def }), chap: d.chap,
        });
      });
      candidatsTrou.filter((c) => !c.def).forEach((c) => {
        const phrase = finPhrase(c.s);
        let fausse = null;
        if (c.n) {
          const l = leurresNombre(c.n, 1)[0];
          if (l) fausse = phrase.replace(c.n, l);
        } else if (c.cles.length && c.cles[0].sorte === 'propre') {
          const l = leurresDans(pool.propre, c.cles[0].t, 1)[0];
          if (l) fausse = phrase.replace(c.cles[0].t, l);
        }
        if (!fausse) return;
        const estFaux = Math.random() < 0.55;
        ajouterQ({
          type: 'vraifaux', consigne: L.vf, enonce: estFaux ? fausse : phrase,
          reponse: estFaux ? 'faux' : 'vrai', source: phrase, correction: phrase, chap: c.chap,
        });
      });
    }

    // Listes à citer et ordre
    for (let i = 0; i < bs.length; i++) {
      if (bs[i].k !== 'puce' && bs[i].k !== 'num') continue;
      const sorte = bs[i].k;
      let j = i;
      const items = [];
      while (j < bs.length && bs[j].k === sorte) { items.push(bs[j].t); j++; }
      let k = i - 1;
      while (k >= 0 && bs[k].k === 'para' && nbMots(bs[k].t) > 30) k--;
      const titre = k >= 0 ? couper(bs[k].t.replace(/:$/, ''), 120) : '';
      i = j - 1;
      if (items.length < 2 || items.length > 10 || !titre) continue;
      const courts = items.map((t) => propre(t.split(/\s*(?::|\s[–—-]\s|=)\s*/)[0])).map((t) => couper(t, 80));
      if (o.types.includes('liste') && !(sorte === 'num' && o.types.includes('ordre') && items.length >= 3) && courts.every((t) => nbMots(t) <= 10)) {
        ajouterQ({ type: 'liste', consigne: remplir(L.liste, { n: courts.length, titre }), enonce: '', reponse: courts.join(' ; '), elements: courts, source: titre + ' : ' + items.join(' ; '), chap: titre });
      }
      if (o.types.includes('ordre') && sorte === 'num' && items.length >= 3) {
        ajouterQ({ type: 'ordre', consigne: remplir(L.ordre, { titre }), enonce: '', elements: items.map((t) => couper(t, 110)), reponse: items.map((t) => couper(t, 110)).join(' → '), source: titre, chap: titre });
      }
    }
    if (o.types.includes('ordre')) {
      const dates = candidatsTrou
        .filter((c) => c.n && RE_ANNEE.test(c.n) && /^\d{4}$/.test(c.n))
        .map((c) => ({ an: +c.n, t: couper(finPhrase(c.s), 120) }));
      const uniques = melanger([...new Map(dates.map((d) => [d.an, d])).values()]);
      for (let g = 0; g + 3 <= uniques.length && g < 12; g += 4) {
        const groupe = uniques.slice(g, g + 4).sort((a, b) => a.an - b.an);
        if (groupe.length < 3) break;
        ajouterQ({ type: 'ordre', consigne: L.chrono, enonce: '', elements: groupe.map((d) => d.t), reponse: groupe.map((d) => d.an).join(' → '), source: groupe.map((d) => d.t).join(' '), chap: '' });
      }
    }

    // Association
    if (o.types.includes('association') && defs.length >= 3) {
      const m = melanger(defs);
      for (let g = 0; g + 3 <= m.length && g < 16; g += 4) {
        const groupe = m.slice(g, g + 4);
        if (groupe.length < 3) break;
        ajouterQ({
          type: 'association', consigne: L.asso, enonce: '',
          paires: groupe.map((d) => [d.terme, couper(d.def, 110)]),
          reponse: groupe.map((d) => d.terme + ' → ' + couper(d.def, 60)).join(' ; '),
          source: groupe.map((d) => d.source).join(' '), chap: groupe[0].chap,
        });
      }
    }

    // ------------------------------------------- 6. tirage équilibré
    const ordreTypes = melanger(Object.keys(parType));
    Object.keys(parType).forEach((t) => (parType[t] = melanger(parType[t])));
    const choisies = [];
    const usage = new Map();
    let reste = true;
    while (choisies.length < o.max && reste) {
      reste = false;
      for (const t of ordreTypes) {
        if (choisies.length >= o.max) break;
        const liste = parType[t];
        while (liste.length) {
          const q = liste.shift();
          const u = usage.get(q.source) || 0;
          if (u >= 2) continue;
          usage.set(q.source, u + 1);
          choisies.push(q);
          reste = true;
          break;
        }
      }
    }
    // On garde l'ordre du document pour la relecture.
    const pos = (q) => { const i = toutTexte.indexOf((q.source || '').slice(0, 40)); return i < 0 ? 1e9 : i; };
    choisies.sort((a, b) => pos(a) - pos(b));
    return { langue, questions: choisies, stats: { definitions: defs.length, phrases: candidatsTrou.length } };
  }

  // Titre proposé : premier titre du document, sinon ses premiers mots.
  function titreDe(texte) {
    const b = blocs(texte).find((x) => x.k === 'titre');
    if (b) return couper(b.t, 60);
    return couper(propre(nettoyer(texte).split('\n').find((l) => l.trim()) || ''), 50);
  }

  // Mots les plus fréquents d'un texte (paires de syllabes en vietnamien).
  function motsFrequents(texte, langue, n) {
    const f = new Map();
    const noter = (m) => { const k = m.toLowerCase(); f.set(k, (f.get(k) || 0) + 1); };
    nettoyer(texte).split(/[^\p{L}\s'’-]+|\n/u).forEach((bout) => {
      const mots = bout.split(/\s+/).map((m) => m.replace(/^(?:[ldnsmtcj]|qu)['’]/i, '').replace(/^['’-]+|['’-]+$/g, '')).filter(Boolean);
      mots.forEach((m, i) => {
        if (langue === 'vi') {
          const s = mots[i + 1];
          if (s && !VIDES.vi.has(m.toLowerCase()) && !VIDES.vi.has(s.toLowerCase())) noter(m + ' ' + s);
        } else if (m.length >= 4 && !TOUS_VIDES.has(m.toLowerCase()) && !(langue === 'fr' && /(?:ait|aient|èrent)$/i.test(m))) noter(m);
      });
    });
    return [...f].sort((a, b) => b[1] - a[1]).slice(0, n);
  }

  QZ.gen = { blocs, definitions, motsFrequents, generer, detecterLangue, titreDe, melanger, nouvelId, MODELES, leurresDans };
})();
