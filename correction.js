// =====================================================================
//  Quizzeria — correction tolérante des réponses écrites.
//  Verdicts : « juste », « presque » (accents, faute de frappe, réponse
//  incomplète) ou « faux ». Les nombres doivent être exacts.
// =====================================================================
(function () {
  'use strict';
  const QZ = (window.QZ = window.QZ || {});

  const ARTICLES = /^(?:le|la|les|l|un|une|des|du|de la|de l|d|the|a|an|các|những|một|cái|sự)\s+/;
  const VIDES = new Set('le la les l un une des du de d et ou en au aux à a the an of and or to in is are est sont và là của các những một'.split(' '));

  function sansAccents(s) {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
  }
  function base(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[’']/g, ' ')
      .replace(/[^\p{L}\p{N}\s.,%-]/gu, ' ')
      .replace(/(?<!\d)[.,]|[.,](?!\d)/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(ARTICLES, '');
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let prec = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cour = [i];
      for (let j = 1; j <= b.length; j++) {
        cour[j] = Math.min(prec[j] + 1, cour[j - 1] + 1, prec[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prec = cour;
    }
    return prec[b.length];
  }

  const mots = (s) => sansAccents(base(s)).split(' ').filter((m) => m && !VIDES.has(m));
  const nombres = (s) => (String(s).match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(',', '.'));

  // Un mot attendu est-il présent (à une faute près) parmi ceux donnés ?
  function present(m, donnes) {
    const tol = m.length >= 8 ? 2 : m.length >= 5 ? 1 : 0;
    return donnes.some((d) => d === m || (tol && levenshtein(d, m) <= tol) || (m.length >= 6 && d.length >= 5 && (d.startsWith(m.slice(0, -2)) || m.startsWith(d.slice(0, -2)))));
  }

  function comparerUne(donnee, attendue, langue) {
    const a = base(attendue), d = base(donnee);
    if (!d) return { verdict: 'faux', score: 0 };
    if (a === d) return { verdict: 'juste', score: 1 };

    // Nombres : exacts, sinon faux.
    const na = nombres(attendue);
    const resteTexte = String(attendue).replace(/\d+(?:[.,]\d+)?/g, '').replace(/\s+/g, '');
    if (na.length && resteTexte.length <= 9) {
      const nd = nombres(donnee);
      return na.every((n) => nd.includes(n)) ? { verdict: 'juste', score: 1 } : { verdict: 'faux', score: 0 };
    }

    const sa = sansAccents(a), sd = sansAccents(d);
    if (sa === sd) {
      // En vietnamien, les accents changent le sens du mot.
      return langue === 'vi' ? { verdict: 'presque', score: 0.5, note: 'accents' } : { verdict: 'juste', score: 1, note: 'accents' };
    }
    const dist = levenshtein(sa, sd);
    if (sa.length >= 4 && dist <= Math.max(1, Math.floor(sa.length * 0.12))) return { verdict: 'juste', score: 1, note: 'orthographe' };
    if (sa.length >= 4 && dist <= Math.max(2, Math.floor(sa.length * 0.25))) return { verdict: 'presque', score: 0.5, note: 'orthographe' };

    // Réponse plus longue : on compte les mots importants retrouvés.
    const ma = mots(attendue), md = mots(donnee);
    if (!ma.length) return { verdict: 'faux', score: 0 };
    const trouves = ma.filter((m) => present(m, md)).length;
    const ratio = trouves / ma.length;
    if (ma.length <= 3) {
      if (ratio === 1) return { verdict: 'juste', score: 1 };
      if (ratio >= 0.5) return { verdict: 'presque', score: 0.5, note: 'incomplet' };
      return { verdict: 'faux', score: 0 };
    }
    if (ratio >= 0.7) return { verdict: 'juste', score: 1, note: ratio < 1 ? 'essentiel' : undefined };
    if (ratio >= 0.4) return { verdict: 'presque', score: 0.5, note: 'incomplet' };
    return { verdict: 'faux', score: 0 };
  }

  // Plusieurs réponses acceptées : « photosynthèse / photo-synthèse ».
  function corriger(donnee, attendue, options) {
    const o = options || {};
    const possibles = [attendue].concat(o.acceptees || []).flatMap((x) => String(x).split(/\s+\/\s+|\s*\|\s*/)).filter(Boolean);
    let meilleur = { verdict: 'faux', score: 0 };
    possibles.forEach((p) => {
      const r = comparerUne(donnee, p, o.langue);
      if (r.score > meilleur.score) meilleur = r;
    });
    return meilleur;
  }

  // Liste à citer : chaque élément retrouvé rapporte une part du point.
  function corrigerListe(donnee, elements, langue) {
    const morceaux = String(donnee || '').split(/\n|;|,|\s+et\s+|\s+and\s+|\s+và\s+/).map((x) => x.trim()).filter(Boolean);
    const restants = morceaux.slice();
    const trouves = [];
    elements.forEach((e, i) => {
      let k = -1, best = 0;
      restants.forEach((m, j) => { const r = comparerUne(m, e, langue); if (r.score > best) { best = r.score; k = j; } });
      if (k >= 0 && best >= 0.5) { trouves.push(i); restants.splice(k, 1); }
    });
    const ratio = elements.length ? trouves.length / elements.length : 0;
    return {
      verdict: ratio === 1 ? 'juste' : ratio >= 0.5 ? 'presque' : 'faux',
      score: ratio === 1 ? 1 : ratio >= 0.5 ? 0.5 : 0,
      trouves, note: ratio < 1 && ratio > 0 ? 'incomplet' : undefined,
    };
  }

  QZ.correction = { corriger, corrigerListe, levenshtein, sansAccents, base };
})();
