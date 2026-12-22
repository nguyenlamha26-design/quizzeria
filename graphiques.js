// =====================================================================
//  Quizzeria — graphiques en SVG et lecture des données d'un document.
//  Un graphique : { type, titre, axeX, axeY, valeurs, series: [noms],
//  lignes: [[étiquette, valeur, …]] } ; les valeurs restent en texte et
//  sont lues au moment du dessin.
// =====================================================================
(function () {
  'use strict';
  const QZ = (window.QZ = window.QZ || {});
  // Couleurs vérifiées pour le daltonisme : garder l'ordre, ne pas en ajouter.
  const TEINTES = {
    clair: { series: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17'], fond: '#ffffff', encre: '#191919', doux: '#666666', grille: '#e7e7e7', axe: '#c2c2c2' },
    sombre: { series: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23'], fond: '#221b16', encre: '#f6ece2', doux: '#bba895', grille: '#3a2f27', axe: '#5c4d41' },
  };
  const MAX_SERIES = 6, MAX_LIGNES = 60;
  const POLICE = 'system-ui, -apple-system, "Segoe UI", sans-serif';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ------------------------------------------------------------- nombres
  // « 1 234,5 », « 1,234.5 », « 35 % », « 12 $ »… → nombre, sinon null.
  function nombre(texte, langue) {
    let s = String(texte == null ? '' : texte).replace(/[\s\u00a0\u202f]/g, '').replace(/−/g, '-').replace(/^[$€£]|[%$€£₫°]+$/g, '');
    if (!/^[-+]?[\d.,]*\d[\d.,]*(e[-+]?\d+)?$/i.test(s)) return null;
    const v = s.lastIndexOf(','), p = s.lastIndexOf('.');
    if (v >= 0 && p >= 0) s = v > p ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (v >= 0) s = (s.match(/,/g).length > 1 || (langue === 'en' && /^[-+]?\d{1,3},\d{3}$/.test(s))) ? s.replace(/,/g, '') : s.replace(',', '.');
    else if (p >= 0) s = (s.match(/\./g).length > 1 || (langue === 'vi' && /^[-+]?\d{1,3}\.\d{3}$/.test(s))) ? s.replace(/\./g, '') : s;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }
  const ecrire = (n, compact) => new Intl.NumberFormat(QZ.langue, compact ? { notation: 'compact', maximumFractionDigits: 1 } : { maximumSignificantDigits: Math.abs(n) >= 1000 ? 12 : 4 }).format(n);

  // Graduations rondes couvrant [min, max].
  function graduations(min, max, n) {
    if (min === max) { const d = Math.abs(min) || 1; min -= d / 2; max += d / 2; }
    const brut = (max - min) / n, p = 10 ** Math.floor(Math.log10(brut));
    const pas = [1, 2, 5, 10].map((x) => x * p).find((x) => x >= brut);
    const a = Math.floor(min / pas + 1e-9), b = Math.ceil(max / pas - 1e-9), out = [];
    for (let i = a; i <= b; i++) out.push(Number((i * pas).toPrecision(12)));
    return out;
  }

  let ctx = null;
  function largeur(texte, taille, gras) {
    ctx = ctx || document.createElement('canvas').getContext('2d');
    ctx.font = `${gras ? 600 : 400} ${taille}px ${POLICE}`;
    return ctx.measureText(texte).width;
  }
  function tronquer(texte, max, taille) {
    if (largeur(texte, taille) <= max) return texte;
    let s = texte;
    while (s.length > 1 && largeur(s + '…', taille) > max) s = s.slice(0, -1);
    return s.trimEnd() + '…';
  }
  function enLignes(texte, max, taille, nb, gras) {
    const out = [];
    let l = '';
    String(texte).split(/\s+/).filter(Boolean).forEach((m) => {
      const e = l ? l + ' ' + m : m;
      if (l && largeur(e, taille, gras) > max) { out.push(l); l = m; } else l = e;
    });
    if (l) out.push(l);
    if (out.length > nb) { out[nb - 1] = out.slice(nb - 1).join(' '); out.length = nb; }
    return out.map((x) => tronquer(x, max, taille));
  }

  // ------------------------------------------------------------- lecture
  // Séries et points utilisables ; lève une erreur si rien à dessiner.
  function preparer(d) {
    const lignes = d.lignes
      .map((l) => ({ nom: String(l[0] || '').trim(), v: d.series.map((_, k) => nombre(l[k + 1], QZ.langue)) }))
      .filter((l) => l.v.some((x) => x !== null));
    if (!lignes.length) throw new Error('vide');
    // Les couleurs suivent la colonne : une série vide garde sa place.
    let series = d.series.map((nom, k) => ({ nom: String(nom || '').trim() || QZ.t('graph.serie', { n: k + 1 }), k })).filter((s) => lignes.some((l) => l.v[s.k] !== null));
    if (d.type === 'points') series = series.slice(0, 3); // au-delà, les couleurs se confondent
    if (d.type === 'secteurs') series = series.slice(0, 1);
    return { lignes, series };
  }

  // ------------------------------------------------------------- dessin
  function dessiner(d, options) {
    const o = Object.assign({ largeur: 720, theme: 'clair' }, options);
    const T = TEINTES[o.theme] || TEINTES.clair, W = o.largeur;
    const { lignes, series } = preparer(d);
    const S = [];
    const txt = (x, y, s, a) => {
      const q = Object.assign({ taille: 12, c: T.doux, ancre: 'start', gras: false }, a);
      S.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${q.taille}" fill="${q.c}" text-anchor="${q.ancre}"${q.gras ? ' font-weight="600"' : ''}${q.extra || ''}>${esc(s)}</text>`);
    };
    const trait = (x1, y1, x2, y2, c) => S.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}"/>`);
    // Zone de survol et de focus clavier, plus grande que la marque.
    const zones = [];
    const zone = (x, y, w, h, i, detail) => zones.push(`<rect class="zone" data-i="${i}" tabindex="0" role="img" aria-label="${esc(detail)}" data-info="${esc(detail)}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1, w).toFixed(1)}" height="${Math.max(1, h).toFixed(1)}" fill="transparent"/>`);
    const detail = (l) => [l.nom, ...series.filter((s) => l.v[s.k] !== null).map((s) => (series.length > 1 || d.type === 'points' ? s.nom + ' : ' : '') + ecrire(l.v[s.k]))].filter(Boolean).join('\n');

    let y = 16;
    if (d.titre) enLignes(d.titre, W - 32, 18, 3, true).forEach((l) => { y += 14; txt(16, y, l, { taille: 18, c: T.encre, gras: true }); y += 10; });
    if (series.length > 1) {
      let x = 16; y += 16;
      series.forEach((s) => {
        const nom = tronquer(s.nom, W - 60, 12), w = largeur(nom, 12) + 34;
        if (x > 16 && x + w > W - 16) { x = 16; y += 20; }
        S.push(`<rect x="${x}" y="${y - 9}" width="10" height="10" rx="3" fill="${T.series[s.k]}"/>`);
        txt(x + 16, y, nom);
        x += w;
      });
      y += 4;
    }
    y += 12;
    let H;

    if (d.type === 'secteurs') H = secteurs();
    else if (d.type === 'barres') H = barres();
    else H = vertical();

    // Valeurs du haut et du bas : les barres partent toujours de zéro.
    function domaine(zero) {
      const v = lignes.flatMap((l) => series.map((s) => l.v[s.k])).filter((x) => x !== null);
      const min = Math.min(...v), max = Math.max(...v);
      return graduations(zero ? Math.min(0, min) : min, zero ? Math.max(0, max) : max, 5);
    }

    function vertical() {
      const colonnes = d.type === 'colonnes';
      const g = domaine(colonnes), compact = Math.max(...g.map(Math.abs)) >= 10000;
      const etiq = g.map((v) => ecrire(v, compact));
      const gauche = 16 + Math.max(...etiq.map((e) => largeur(e, 12))) + 8;
      if (d.axeY) { y += 10; txt(16, y, tronquer(d.axeY, W - 32, 12)); y += 14; } else y += 6;
      const haut = y, h = Math.min(340, Math.max(220, W * 0.45)), bas = haut + h, droite = W - 20;
      const Y = (v) => bas - ((v - g[0]) / (g[g.length - 1] - g[0])) * h;
      g.forEach((v, i) => { trait(gauche, Y(v), droite, Y(v), v === 0 && colonnes ? T.axe : T.grille); txt(gauche - 8, Y(v) + 4, etiq[i], { ancre: 'end' }); });
      if (!colonnes || g[0] === 0) trait(gauche, bas, droite, bas, T.axe);
      const surLigne = d.valeurs && series.length === 1;

      // Courbe ou points : si toutes les étiquettes sont des nombres
      // (années, temps, distance), elles sont placées à l'échelle.
      const xs = lignes.map((l) => nombre(l.nom, QZ.langue));
      const numerique = !colonnes && lignes.length > 1 && xs.every((x) => x !== null);
      if (d.type === 'points' && !numerique) throw new Error('points');

      let X, hautEtiq = 16;
      const bande = (droite - gauche) / lignes.length;
      if (numerique) {
        const annees = xs.every((x) => Number.isInteger(x) && x >= 1000 && x <= 2100);
        const gx = graduations(Math.min(...xs), Math.max(...xs), Math.max(2, Math.min(8, Math.floor(W / 90)))).filter((v) => !annees || Number.isInteger(v));
        X = (i) => gauche + 6 + ((xs[i] - gx[0]) / (gx[gx.length - 1] - gx[0])) * (droite - gauche - 12);
        gx.forEach((v) => txt(gauche + 6 + ((v - gx[0]) / (gx[gx.length - 1] - gx[0])) * (droite - gauche - 12), bas + 18, annees ? String(v) : ecrire(v), { ancre: 'middle' }));
      } else {
        X = (i) => gauche + bande * (i + 0.5);
        const saut = Math.ceil(34 / bande); // étiquettes trop serrées : une sur deux, sur trois…
        const et = lignes.map((l, i) => (i % saut ? [] : enLignes(l.nom, bande * saut - 6, 12, 3)));
        et.forEach((ls, i) => ls.forEach((l, j) => txt(X(i), bas + 18 + j * 15, l, { ancre: 'middle' })));
        hautEtiq = 15 * Math.max(1, ...et.map((ls) => ls.length));
      }

      if (colonnes) {
        const ep = Math.max(1, Math.min(24, (bande * 0.75 - 2 * (series.length - 1)) / series.length));
        const total = ep * series.length + 2 * (series.length - 1);
        lignes.forEach((l, i) => series.forEach((s, j) => {
          const v = l.v[s.k];
          if (v === null) return;
          const x = X(i) - total / 2 + j * (ep + 2);
          S.push(barreArrondie(x, Y(0), ep, Y(v), T.series[s.k], false));
          const e = largeur(ecrire(v), 12) < bande ? ecrire(v) : ecrire(v, compact);
          if (surLigne && largeur(e, 12) < bande) txt(x + ep / 2, v < 0 ? Y(v) + 15 : Y(v) - 6, e, { ancre: 'middle', c: T.encre });
        }));
      } else {
        const ordre = lignes.map((_, i) => i);
        if (numerique) ordre.sort((a, b) => xs[a] - xs[b]);
        series.forEach((s) => {
          if (d.type === 'courbe') {
            let trace = '', leve = true;
            ordre.forEach((i) => { const v = lignes[i].v[s.k]; if (v === null) { leve = true; return; } trace += (leve ? 'M' : 'L') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); leve = false; });
            S.push(`<path d="${trace}" fill="none" stroke="${T.series[s.k]}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`);
          }
          ordre.forEach((i) => {
            const v = lignes[i].v[s.k];
            if (v === null) return;
            if (d.type === 'points' || lignes.length <= 30) S.push(`<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.5" fill="${T.series[s.k]}" stroke="${T.fond}" stroke-width="2"/>`);
          });
        });
        if (surLigne && d.type === 'courbe') {
          let libre = -1e9;
          ordre.forEach((i) => {
            const v = lignes[i].v[series[0].k], e = v === null ? '' : ecrire(v, compact), w = largeur(e, 12);
            const cx = Math.min(X(i), W - 6 - w / 2);
            if (e && cx - w / 2 > libre) { txt(cx, Y(v) - 10, e, { ancre: 'middle', c: T.encre }); libre = cx + w / 2 + 6; }
          });
        }
      }
      if (d.type === 'points') {
        lignes.forEach((l, i) => series.forEach((s) => { const v = l.v[s.k]; if (v !== null) zone(X(i) - 12, Y(v) - 12, 24, 24, i, (series.length > 1 ? s.nom + '\n' : '') + `${d.axeX || 'x'} : ${l.nom}\n${d.axeY || 'y'} : ${ecrire(v)}`); }));
      } else if (numerique) {
        const ordre = lignes.map((_, i) => i).sort((a, b) => xs[a] - xs[b]);
        ordre.forEach((i, r) => {
          const g0 = r ? (X(ordre[r - 1]) + X(i)) / 2 : gauche, d0 = r < ordre.length - 1 ? (X(ordre[r + 1]) + X(i)) / 2 : droite;
          zone(g0, haut, d0 - g0, h, i, detail(lignes[i]));
        });
      } else lignes.forEach((l, i) => zone(gauche + bande * i, haut, bande, h, i, detail(l)));
      let fin = bas + 8 + hautEtiq;
      if (d.axeX) { fin += 22; txt((gauche + droite) / 2, fin, tronquer(d.axeX, droite - gauche, 12), { ancre: 'middle' }); }
      return fin + 16;
    }

    function barres() {
      const g = domaine(true), compact = Math.max(...g.map(Math.abs)) >= 10000;
      const wNom = Math.min(W * 0.36, Math.max(...lignes.map((l) => largeur(l.nom, 12))));
      const marge = d.valeurs && series.length === 1 ? Math.max(24, ...lignes.map((l) => largeur(ecrire(l.v[series[0].k] || 0), 12) + 14)) : 24;
      const gauche = 16 + wNom + 10, droite = W - marge;
      const ep = series.length > 2 ? 12 : 18, pas = ep * series.length + 2 * (series.length - 1) + 14;
      if (d.axeX) { y += 10; txt(16, y, tronquer(d.axeX, W - 32, 12)); y += 8; }
      const haut = y, bas = haut + pas * lignes.length;
      const X = (v) => gauche + ((v - g[0]) / (g[g.length - 1] - g[0])) * (droite - gauche);
      g.forEach((v) => { trait(X(v), haut, X(v), bas, v === 0 ? T.axe : T.grille); txt(X(v), bas + 17, ecrire(v, compact), { ancre: 'middle' }); });
      lignes.forEach((l, i) => {
        const y0 = haut + pas * i;
        const nom = enLignes(l.nom, wNom + 1, 12, pas >= 30 ? 2 : 1);
        nom.forEach((n, j) => txt(gauche - 10, y0 + pas / 2 + 4 + (j - (nom.length - 1) / 2) * 14, n, { ancre: 'end' }));
        series.forEach((s, j) => {
          const v = l.v[s.k];
          if (v === null) return;
          const yb = y0 + 7 + j * (ep + 2);
          S.push(barreArrondie(yb, X(0), ep, X(v), T.series[s.k], true));
          if (d.valeurs && series.length === 1) txt(v < 0 ? X(0) + 6 : X(v) + 6, yb + ep / 2 + 4, ecrire(v), { c: T.encre });
        });
        zone(0, y0, W, pas, i, detail(l));
      });
      let fin = bas + 20;
      if (d.axeY) { fin += 18; txt((gauche + droite) / 2, fin, tronquer(d.axeY, droite - gauche, 12), { ancre: 'middle' }); }
      return fin + 14;
    }

    function secteurs() {
      const k = series[0].k;
      if (lignes.some((l) => l.v[k] < 0)) throw new Error('negatif');
      let parts = lignes.filter((l) => l.v[k] > 0).map((l) => ({ nom: l.nom, v: l.v[k] }));
      if (!parts.length) throw new Error('vide');
      if (parts.length > MAX_SERIES) {
        // Six couleurs au plus : les plus petites parts sont regroupées.
        const petits = new Set(parts.slice().sort((a, b) => b.v - a.v).slice(MAX_SERIES - 1));
        const autres = [...petits].reduce((s, p) => s + p.v, 0);
        parts = parts.filter((p) => !petits.has(p)).concat({ nom: QZ.t('graph.autres'), v: autres });
      }
      const total = parts.reduce((s, p) => s + p.v, 0);
      const cote = W >= 520, r = Math.min(120, W * 0.3), cx = cote ? 60 + r : W / 2, cy = y + r + 26;
      const pc = (v) => new Intl.NumberFormat(QZ.langue, { style: 'percent', maximumFractionDigits: 1 }).format(v / total);
      let a = -Math.PI / 2;
      parts.forEach((p, i) => {
        const b = a + (p.v / total) * 2 * Math.PI, info = `${p.nom}\n${ecrire(p.v)} (${pc(p.v)})`;
        const pt = (ang, ray) => `${(cx + ray * Math.cos(ang)).toFixed(2)} ${(cy + ray * Math.sin(ang)).toFixed(2)}`;
        const trace = parts.length === 1
          ? `M${pt(0, r)}A${r} ${r} 0 1 1 ${pt(Math.PI, r)}A${r} ${r} 0 1 1 ${pt(0, r)}Z`
          : `M${cx} ${cy}L${pt(a, r)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${pt(b, r)}Z`;
        S.push(`<path class="zone" data-info="${esc(info)}" tabindex="0" role="img" aria-label="${esc(info)}" d="${trace}" fill="${T.series[i]}" stroke="${T.fond}" stroke-width="2" stroke-linejoin="round"/>`);
        const mi = (a + b) / 2;
        if (d.valeurs && p.v / total >= 0.04) {
          const co = Math.cos(mi);
          txt(cx + (r + 9) * co, cy + (r + 12) * Math.sin(mi) + 4, pc(p.v), { ancre: Math.abs(co) < 0.25 ? 'middle' : co > 0 ? 'start' : 'end', c: T.encre });
        }
        a = b;
      });
      const lx = cote ? cx + r + 76 : 24;
      let ly = cote ? cy - ((parts.length - 1) * 24) / 2 : cy + r + 44;
      parts.forEach((p, i) => {
        S.push(`<rect x="${lx}" y="${ly - 9}" width="10" height="10" rx="3" fill="${T.series[i]}"/>`);
        const val = ecrire(p.v);
        txt(lx + 18, ly, tronquer(p.nom, W - lx - 40 - largeur(val, 12), 12));
        txt(W - 16, ly, val, { ancre: 'end', c: T.encre });
        ly += 24;
      });
      return Math.max(cy + r + 34, ly + 4);
    }

    return svg(W, H, T, d.titre, S.join('') + zones.join(''));
  }

  const svg = (W, H, T, nom, corps) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Math.ceil(H)}" width="${W}" height="${Math.ceil(H)}" font-family="${esc(POLICE)}" role="group" aria-label="${esc(nom || QZ.t('graph.apercu'))}"><rect width="100%" height="100%" fill="${T.fond}"/>${corps}</svg>`;

  // Barre carrée à la base et arrondie au bout. p : position, a → b : longueur.
  function barreArrondie(p, a, ep, b, couleur, horizontale) {
    const s = Math.sign(b - a), r = Math.min(4, ep / 2, Math.abs(b - a));
    const pts = [[p, a], [p, b - s * r], [p, b], [p + r, b], [p + ep - r, b], [p + ep, b], [p + ep, b - s * r], [p + ep, a]];
    const q = pts.map(([u, v]) => (horizontale ? [v, u] : [u, v]).map((n) => n.toFixed(1)).join(' '));
    return `<path d="M${q[0]}L${q[1]}Q${q[2]} ${q[3]}L${q[4]}Q${q[5]} ${q[6]}L${q[7]}Z" fill="${couleur}"/>`;
  }

  // ------------------------------------------------------- carte mentale
  // arbre : { nom, enfants: [{ nom, enfants: [{ nom }] }] }
  function dessinerCarte(arbre, options) {
    const o = Object.assign({ theme: 'clair', accent: '#257de0' }, options);
    const T = TEINTES[o.theme] || TEINTES.clair, S = [], F = [];
    const cols = [170, 210, 270], xs = [16, 246, 516], taille = [15, 13, 12];
    const mesurer = (n, p) => {
      n.txt = enLignes(n.nom, cols[p] - 22, taille[p], 3, p < 2);
      n.h = n.txt.length * (taille[p] + 4) + 14;
      n.total = Math.max(n.h + 10, (n.enfants || []).reduce((s, e) => s + mesurer(e, p + 1), 0) + (p === 1 ? 8 : 0));
      return n.total;
    };
    const H = mesurer(arbre, 0) + 32;
    const placer = (n, p, y0) => {
      const enfants = n.enfants || [];
      const cy = y0 + n.total / 2, w = Math.max(...n.txt.map((l) => largeur(l, taille[p], p < 2))) + 22;
      let ye = y0 + (n.total - enfants.reduce((s, e) => s + e.total, 0)) / 2;
      enfants.forEach((e) => {
        const ce = ye + e.total / 2, x1 = xs[p] + w, x2 = xs[p + 1], m = (x1 + x2) / 2;
        S.push(`<path d="M${x1} ${cy}C${m} ${cy} ${m} ${ce} ${x2} ${ce}" fill="none" stroke="${T.axe}" stroke-width="1.5"/>`);
        placer(e, p + 1, ye);
        ye += e.total;
      });
      F.push(`<rect x="${xs[p]}" y="${cy - n.h / 2}" width="${w}" height="${n.h}" rx="10" fill="${p === 0 ? o.accent : T.fond}" stroke="${p === 2 ? T.axe : o.accent}" stroke-width="${p === 1 ? 2 : 1}"/>`);
      n.txt.forEach((l, i) => F.push(`<text x="${xs[p] + 11}" y="${cy - n.h / 2 + 7 + (i + 0.8) * (taille[p] + 4)}" font-size="${taille[p]}"${p < 2 ? ' font-weight="600"' : ''} fill="${p === 0 ? encreSur(o.accent) : T.encre}">${esc(l)}</text>`));
    };
    placer(arbre, 0, 16);
    return svg(802, H, T, arbre.nom, S.join('') + F.join(''));
  }
  function encreSur(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? '#191919' : '#ffffff';
  }

  function enPng(code) {
    return new Promise((ok, ko) => {
      const url = URL.createObjectURL(new Blob([code], { type: 'image/svg+xml' })), i = new Image();
      i.onload = () => {
        const c = document.createElement('canvas');
        c.width = i.naturalWidth * 2; c.height = i.naturalHeight * 2;
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((b) => (b ? ok(b) : ko(new Error('image'))), 'image/png');
      };
      i.onerror = () => { URL.revokeObjectURL(url); ko(new Error('image')); };
      i.src = url;
    });
  }

  // =====================================================================
  //  DOCUMENT → GRAPHIQUES
  // =====================================================================
  const court = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);
  const estAnnee = (s) => /^(1\d{3}|20\d{2}|2100)$/.test(String(s).trim());

  // Tableau de cellules → graphique, ou null s'il n'a pas de nombres.
  function tableauEnGraphique(rows, titre, langue) {
    rows = rows.filter((r) => r.some((c) => String(c).trim()));
    const nb = Math.max(0, ...rows.map((r) => r.length));
    if (rows.length < 2 || nb < 2) return null;
    const num = (c) => nombre(c, langue);
    const reste = rows[0].slice(1).filter((c) => String(c).trim());
    const entete = reste.length > 0 && (reste.every((c) => num(c) === null) || (reste.every(estAnnee) && !rows.slice(1).every((r) => r.slice(1).every(estAnnee))));
    const corps = entete ? rows.slice(1) : rows;
    if (corps.length < 2) return null;
    const cols = [];
    for (let k = 0; k < nb; k++) {
      const pleines = corps.map((r) => r[k]).filter((c) => String(c == null ? '' : c).trim());
      cols.push(pleines.length > 0 && pleines.filter((c) => num(c) !== null).length / pleines.length >= 0.6);
    }
    let etiq = cols.findIndex((c) => !c);
    if (etiq < 0) etiq = 0;
    const series = cols.map((c, k) => (c && k !== etiq ? k : -1)).filter((k) => k >= 0).slice(0, MAX_SERIES);
    if (!series.length) return null;
    // Une ligne « Total » écraserait les autres barres.
    const utiles = corps.filter((r) => !/^(total|tổng|ensemble)\b/i.test(String(r[etiq] || '').trim()));
    const lignes = (utiles.length >= 2 ? utiles : corps).slice(0, MAX_LIGNES).map((r) => [String(r[etiq] || '').trim(), ...series.map((k) => { const v = num(r[k]); return v === null ? '' : ecrireBrut(v); })]);
    const noms = series.map((k, i) => (entete && String(rows[0][k] || '').trim()) || QZ.t('graph.serie', { n: i + 1 }));
    return fiche({ titre: titre || (series.length === 1 && entete ? noms[0] : ''), axeX: entete ? String(rows[0][etiq] || '').trim() : '', axeY: series.length === 1 && entete ? noms[0] : '', series: noms, lignes });
  }
  // Nombre réécrit comme on le tape dans la langue de l'interface.
  const ecrireBrut = (v) => (QZ.langue === 'en' ? String(v) : String(v).replace('.', ','));

  // Choix du type selon les données.
  function fiche(g) {
    const etiq = g.lignes.map((l) => l[0]);
    const temps = etiq.length >= 3 && etiq.every(estAnnee);
    const longues = etiq.length > 8 || etiq.some((e) => e.length > 14);
    return Object.assign({ titre: '', axeX: '', axeY: '', valeurs: true, type: temps ? 'courbe' : longues ? 'barres' : 'colonnes' }, g);
  }

  function lignesEnTableaux(texte) {
    const out = [];
    let bloc = [], titre = '', dernier = '', sep = null;
    const fermer = () => { if (bloc.length >= 2) out.push({ titre, lignes: bloc }); bloc = []; sep = null; };
    texte.replace(/\r\n?/g, '\n').split('\n').forEach((brut) => {
      const l = brut.trim();
      if (/^\|?[\s:|-]+\|?$/.test(l) && l.includes('-') && l.includes('|')) return; // séparateur Markdown
      const trouve = [/\s*\|\s*/, /\s*\t\s*/, /\s*;\s*/, / {3,}/].find((s) => l.replace(/^\||\|$/g, '').split(s).length > 1);
      const cel = trouve && l.replace(/^\||\|$/g, '').split(trouve).map((c) => c.trim());
      if (cel && cel.every((c) => c.length <= 60)) {
        if (bloc.length && (String(sep) !== String(trouve) || bloc[0].length !== cel.length)) fermer();
        if (!bloc.length) { titre = dernier; sep = trouve; }
        bloc.push(cel);
        return;
      }
      // Un PDF espace souvent les lignes d'un tableau : une ligne vide ne le coupe pas.
      if (l || (bloc.length && !String(sep).includes('\\t'))) fermer();
      if (l) dernier = l.length <= 90 && !/[.!?]$/.test(l) ? l.replace(/^#+\s*/, '').replace(/\s*:$/, '') : '';
    });
    fermer();
    return out;
  }

  function lireCsv(texte) {
    const lignes = texte.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').split('\n').filter((l) => l.trim());
    const s = [';', '\t', ','].map((c) => [c, (lignes[0] || '').split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
    return lignes.map((l) => {
      const out = []; let c = '', q = false;
      for (let i = 0; i < l.length; i++) {
        if (l[i] === '"') { if (q && l[i + 1] === '"') { c += '"'; i++; } else q = !q; }
        else if (l[i] === s && !q) { out.push(c.trim()); c = ''; } else c += l[i];
      }
      return out.concat(c.trim());
    });
  }

  const NB = '[-+]?\\d{1,3}(?:[ \\u00a0\\u202f.,]\\d{3})+(?:[.,]\\d+)?|[-+]?\\d+(?:[.,]\\d+)?';

  // Toutes les propositions tirées d'un document.
  function analyser(texte, tableaux, nomDoc) {
    const langue = QZ.gen.detecterLangue(texte), out = [], vus = new Set();
    const ajouter = (g, origine) => {
      if (!g || g.lignes.length < 2) return;
      const cle = JSON.stringify(g.lignes.map((l) => l.slice(0, 2)));
      if (vus.has(cle)) return;
      vus.add(cle);
      out.push({ graphique: g, origine });
    };
    const dansTableaux = new Set();
    tableaux.concat(lignesEnTableaux(texte)).forEach((x) => {
      const g = tableauEnGraphique(x.lignes, x.titre, langue);
      if (g) { ajouter(g, 'tableau'); x.lignes.forEach((r) => dansTableaux.add(r.slice(0, 2).join(' ').replace(/\s+/g, ' '))); }
    });

    // Lignes « étiquette : nombre »
    const bs = QZ.gen.blocs(texte);
    let titre = '', suite = [];
    const reLigne = new RegExp('^(.{2,60}?)\\s*(?::|=|–|—|->|→)\\s*(' + NB + ')\\s*([^\\d\\s]\\S{0,14}(?:\\s\\S{1,12})?)?\\.?$', 'u');
    const vider = () => {
      if (suite.length >= 2) {
        const u = suite.map((s) => s.unite);
        const unite = u.every((x) => x === u[0]) ? u[0] : '';
        ajouter(fiche({ titre, axeY: unite, series: [unite || QZ.t('graph.valeur')], lignes: suite.slice(0, MAX_LIGNES).map((s) => [s.nom, ecrireBrut(s.v)]) }), 'lignes');
      }
      suite = [];
    };
    texte.replace(/\r\n?/g, '\n').split('\n').forEach((brut) => {
      const l = brut.trim().replace(/^(?:[-*•●▪◦○■►✓]|\d{1,2}[.)])\s+/, '').replace(/\s+/g, ' ');
      if (!l) return;
      const m = l.match(reLigne), v = m && nombre(m[2], langue);
      if (m && v !== null && !dansTableaux.has(m[1] + ' ' + m[2])) { suite.push({ nom: m[1].trim(), v, unite: (m[3] || '').trim() }); return; }
      vider();
      titre = l.length <= 90 && !/[.!?]$/.test(l) ? l.replace(/^#+\s*/, '').replace(/\s*:$/, '') : '';
    });
    vider();

    titre = '';
    bs.forEach((b) => {
      if (b.k === 'titre') { titre = b.t; return; }
      if (b.k !== 'para') return;
      // « 35 % des élèves … » et « le sommeil (35 %) »
      const parts = [];
      const re = /(\d+(?:[.,]\d+)?)\s?%\s+(?:(?:des?|du|de la|of(?: the)?|the|are|sont|là|của|số)\s+|de l['’]|d['’])?([^\d.,;:()%]{3,60})/giu;
      let m;
      while ((m = re.exec(b.t))) parts.push([m[2].replace(/\s+(?:et|and|và|ou|or)\s*$/i, '').trim(), nombre(m[1], langue)]);
      if (parts.length < 2) {
        parts.length = 0;
        const re2 = /([^\d.,;:()%]{3,60})\s\((\d+(?:[.,]\d+)?)\s?%\)/giu;
        while ((m = re2.exec(b.t))) parts.push([m[1].replace(/^\s*(?:et|and|và|ou|or|puis)\s+/i, '').trim(), nombre(m[2], langue)]);
      }
      if (parts.length >= 2) {
        const somme = parts.reduce((s, p) => s + p[1], 0);
        const g = fiche({ titre, axeY: '%', series: ['%'], lignes: parts.map((p) => [majuscule(court(nomDePart(p[0]), 45)), ecrireBrut(p[1])]) });
        if (Math.abs(somme - 100) < 1 && parts.length <= MAX_SERIES) g.type = 'secteurs';
        ajouter(g, 'pourcentages');
      }
      // « En 1990, … 12 000 …  En 2000, … 15 000 »
      const annees = new Map(), re3 = new RegExp('(?:\\b(?:en|in)|năm)\\s+(1\\d{3}|20\\d{2})(?!\\d)[^\\d.;!?]{0,60}?(' + NB + ')(?!\\d)', 'giu');
      while ((m = re3.exec(b.t))) if (!annees.has(m[1]) && !estAnnee(m[2])) annees.set(m[1], nombre(m[2], langue));
      if (annees.size >= 3) ajouter(fiche({ titre, series: [QZ.t('graph.valeur')], lignes: [...annees].sort((a, b2) => a[0] - b2[0]).map(([a, v]) => [a, ecrireBrut(v)]) }), 'annees');
    });

    const mots = QZ.gen.motsFrequents(texte, langue, 12).filter((x) => x[1] >= 2);
    if (mots.length >= 3) ajouter(Object.assign(fiche({ titre: QZ.t('graph.mots', { nom: nomDoc || '' }).replace(/\s*[:—-]\s*$/, ''), axeY: QZ.t('graph.mots.axe'), series: [QZ.t('graph.mots.axe')], lignes: mots.map(([w, n]) => [w, String(n)]) }), { type: 'barres' }), 'mots');
    return { propositions: out, carte: carteDe(bs, langue, nomDoc) };
  }
  // « L'air contient de l'azote » → « azote »
  const nomDePart = (s) => s.replace(/^.*\s(?:contient|contiennent|comprend|comprennent|compte|contains?|includes?|gồm|chứa)\s+/iu, '')
    .replace(/^(?:(?:de la|des|du|de|les|la|le|une?|the|of|các)\s+|(?:de\s+)?[ld]['’])+/iu, '').trim() || s;
  const majuscule = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function carteDe(bs, langue, nomDoc) {
    const sections = [];
    let c = { nom: '', blocs: [] };
    bs.forEach((b) => { if (b.k === 'titre') { if (c.nom || c.blocs.length) sections.push(c); c = { nom: b.t, blocs: [] }; } else c.blocs.push(b); });
    sections.push(c);
    // Un premier titre sans contenu est celui du document entier.
    let racine = nomDoc || '';
    if (sections.length > 1 && sections[0].nom && !sections[0].blocs.length) racine = sections.shift().nom;
    let branches = sections.map((s) => {
      const puces = s.blocs.filter((b) => b.k !== 'para').map((b) => court(b.t.split(/\s*:\s/)[0], 60));
      const termes = QZ.gen.definitions(s.blocs, langue).map((d) => majuscule(d.terme));
      let enfants = [...new Set(puces.concat(termes))];
      if (!enfants.length) enfants = QZ.gen.motsFrequents(s.blocs.map((b) => b.t).join('\n'), langue, 3).map((x) => x[0]);
      return { nom: s.nom, enfants: enfants.slice(0, 7).map((nom) => ({ nom })) };
    }).filter((s) => s.nom || s.enfants.length);
    const sansNom = branches.filter((b) => !b.nom);
    if (branches.length === 1 || sansNom.length === branches.length) {
      // Un seul bloc : ses éléments deviennent les branches.
      if (branches.length === 1 && branches[0].nom && !racine) racine = branches[0].nom;
      branches = branches.flatMap((b) => b.enfants);
    } else branches.forEach((b) => { if (!b.nom) b.nom = QZ.t('graph.intro'); });
    branches = branches.slice(0, 14);
    return branches.length >= 2 ? { nom: racine || QZ.t('graph.document'), enfants: branches } : null;
  }

  QZ.graphiques = { nombre, dessiner, dessinerCarte, enPng, analyser, tableauEnGraphique, lireCsv, MAX_SERIES, MAX_LIGNES };
})();
