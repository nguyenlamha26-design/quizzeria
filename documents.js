// =====================================================================
//  Quizzeria — outils pour les documents : assembler des PDF et
//  convertir un Word en PDF. Tout se fait dans le navigateur ; les
//  bibliothèques ne sont chargées que si on ouvre l'outil.
// =====================================================================
(function () {
  'use strict';
  const QZ = (window.QZ = window.QZ || {});
  const CDN = 'https://cdn.jsdelivr.net/npm/';
  const LIBS = {
    pdflib: ['pdf-lib@1.17.1/dist/pdf-lib.min.js', 'sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI'],
    mammoth: ['mammoth@1.8.0/mammoth.browser.min.js', 'sha384-/cXAMbzovUIKbBERjPmR3SnPTh8siWr5lsvFYj1Uq4XP0yaJUZJmsh0YXyGv5P0y'],
    jszip: ['jszip@3.10.1/dist/jszip.min.js', 'sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG'],
    docxpreview: ['docx-preview@0.3.5/dist/docx-preview.min.js', 'sha384-XETEC39BEI+1nILZ5N2gFQcu6ii4k3avoqyi4YwQMbs29xkt01EKMqd9rFvic0Wu'],
    pdfmake: ['pdfmake@0.2.10/build/pdfmake.min.js', 'sha384-vseuUuO/VRMn00lXYd5m/Pk4l/7RjMqhXGf6G0RALy+On0txYb39dQsUQDAd7q5L'],
    polices: ['pdfmake@0.2.10/build/vfs_fonts.js', 'sha384-zmD5tDN2awbMigS/yVcxHObSsdXXKh/27Y/bSII38WfNl+D7O/aVCIteAXsLY3p3'],
  };
  const charges = {};
  function charger(nom) {
    if (!charges[nom]) {
      charges[nom] = new Promise((ok, ko) => {
        const s = document.createElement('script');
        s.src = CDN + LIBS[nom][0]; s.integrity = LIBS[nom][1]; s.crossOrigin = 'anonymous';
        s.onload = ok;
        s.onerror = () => { delete charges[nom]; s.remove(); ko(new Error('reseau')); };
        document.head.appendChild(s);
      });
    }
    return charges[nom];
  }

  const estPdf = (f) => /\.pdf$/i.test(f.name) || f.type === 'application/pdf';
  const estDocx = (f) => /\.docx$/i.test(f.name);

  // ------------------------------------------------------- assembler des PDF
  async function ouvrirPdf(octets) {
    await charger('pdflib');
    try { return await window.PDFLib.PDFDocument.load(octets); }
    catch (e) { throw new Error(/encrypt/i.test(String(e && e.message)) ? 'protege' : 'lecture'); }
  }

  // « 1-3, 5 » → [0, 1, 2, 4] ; vide → toutes ; null si mal écrit.
  function pagesChoisies(texte, total) {
    if (!String(texte || '').trim()) return Array.from({ length: total }, (_, i) => i);
    const out = [];
    for (const bout of texte.split(/[,;]/).map((x) => x.trim()).filter(Boolean)) {
      const m = bout.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
      if (!m) return null;
      const a = +m[1], b = m[2] ? +m[2] : a;
      if (a < 1 || b < 1 || a > total || b > total) return null;
      for (let i = a; a <= b ? i <= b : i >= b; i += a <= b ? 1 : -1) out.push(i - 1);
    }
    return out.length ? out : null;
  }

  // sources : [{ doc, pages: 'texte' }]
  async function assembler(sources) {
    await charger('pdflib');
    const sortie = await window.PDFLib.PDFDocument.create();
    for (const s of sources) {
      const pages = await sortie.copyPages(s.doc, pagesChoisies(s.pages, s.doc.getPageCount()));
      pages.forEach((p) => sortie.addPage(p));
    }
    return { octets: await sortie.save(), pages: sortie.getPageCount() };
  }

  // ------------------------------------------------------- Word → PDF
  // Le document est relu (titres, listes, tableaux, images) puis remis en
  // page : le texte du PDF reste sélectionnable.
  const NIVEAUX = { H1: 20, H2: 16, H3: 14, H4: 12, H5: 11, H6: 11 };

  function enPng(img) {
    return new Promise((ok) => {
      const i = new Image();
      i.onload = () => {
        const c = document.createElement('canvas');
        c.width = i.naturalWidth; c.height = i.naturalHeight;
        if (!c.width || !c.height) return ok(null);
        c.getContext('2d').drawImage(i, 0, 0);
        // Largeur en points : 96 px d'écran = 72 points.
        ok({ image: c.toDataURL('image/png'), width: Math.min(480, i.naturalWidth * 0.75), margin: [0, 4, 0, 8] });
      };
      i.onerror = () => ok(null); // format illisible par le navigateur (EMF, WMF…)
      i.src = img.src;
    });
  }

  async function convertir(racine) {
    let imagesPerdues = 0;
    const enLigne = (n, style, out, images) => {
      n.childNodes.forEach((c) => {
        if (c.nodeType === 3) { if (c.textContent) out.push(Object.assign({ text: c.textContent.normalize('NFC') }, style)); return; }
        if (c.nodeType !== 1) return;
        const s = Object.assign({}, style);
        switch (c.tagName) {
          case 'BR': out.push({ text: '\n' }); return;
          case 'IMG': images.push(c); return;
          case 'STRONG': case 'B': s.bold = true; break;
          case 'EM': case 'I': s.italics = true; break;
          case 'U': s.decoration = 'underline'; break;
          case 'S': s.decoration = 'lineThrough'; break;
          case 'SUP': s.sup = true; break;
          case 'SUB': s.sub = true; break;
          case 'A': if (/^(https?|mailto):/i.test(c.getAttribute('href') || '')) { s.link = c.getAttribute('href'); s.color = '#1b64be'; s.decoration = 'underline'; } break;
        }
        enLigne(c, s, out, images);
      });
    };
    const texte = async (el, extra) => {
      const morceaux = [], images = [], out = [];
      enLigne(el, {}, morceaux, images);
      if (morceaux.some((m) => m.text.trim())) out.push(Object.assign({ text: morceaux }, extra));
      for (const i of images) { const p = await enPng(i); if (p) out.push(p); else imagesPerdues++; }
      return out;
    };
    const BLOCS = 'p,h1,h2,h3,h4,h5,h6,ul,ol,table';
    async function blocs(el) {
      const out = [];
      for (const c of [...el.childNodes]) {
        if (c.nodeType === 3) { if (c.textContent.trim()) out.push({ text: c.textContent.normalize('NFC') }); continue; }
        if (c.nodeType !== 1) continue;
        if (NIVEAUX[c.tagName]) out.push(...await texte(c, { fontSize: NIVEAUX[c.tagName], bold: true, margin: [0, 10, 0, 5], headlineLevel: 1 }));
        else if (c.tagName === 'UL' || c.tagName === 'OL') {
          const items = [];
          for (const li of c.children) {
            // Un élément peut contenir une sous-liste.
            const sous = [...li.children].filter((x) => x.matches('ul,ol,table'));
            sous.forEach((x) => x.remove());
            const contenu = li.querySelector(BLOCS) ? await blocs(li) : await texte(li);
            for (const x of sous) { const boite = document.createElement('div'); boite.append(x); contenu.push(...await blocs(boite)); }
            items.push(contenu.length === 1 ? contenu[0] : { stack: contenu });
          }
          if (items.length) out.push({ [c.tagName.toLowerCase()]: items, margin: [0, 0, 0, 7] });
        } else if (c.tagName === 'TABLE') {
          const lignes = [...c.querySelectorAll('tr')].filter((tr) => tr.closest('table') === c);
          const grille = lignes.map(() => []);
          for (let y = 0; y < lignes.length; y++) {
            let x = 0;
            for (const td of lignes[y].children) {
              while (grille[y][x]) x++;
              const cs = td.colSpan || 1, rs = Math.min(td.rowSpan || 1, lignes.length - y);
              const stack = await blocs(td);
              for (let j = 0; j < rs; j++) for (let k = 0; k < cs; k++) grille[y + j][x + k] = {};
              grille[y][x] = { stack, colSpan: cs, rowSpan: rs };
              x += cs;
            }
          }
          const nb = Math.max(0, ...grille.map((l) => l.length));
          if (nb) {
            grille.forEach((l) => { for (let k = 0; k < nb; k++) if (!l[k]) l[k] = { text: '' }; });
            out.push({ table: { widths: Array(nb).fill('*'), body: grille }, fontSize: nb > 6 ? 8 : 10, margin: [0, 4, 0, 10], layout: { hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => '#999999', vLineColor: () => '#999999' } });
          }
        } else if (c.matches('p') || !c.querySelector(BLOCS)) out.push(...await texte(c, { margin: [0, 0, 0, 7] }));
        else out.push(...await blocs(c));
      }
      return out;
    }
    return { contenu: await blocs(racine), imagesPerdues };
  }

  async function wordEnPdf(fichier) {
    await charger('mammoth');
    await charger('pdfmake');
    await charger('polices');
    let html;
    try { html = (await window.mammoth.convertToHtml({ arrayBuffer: await fichier.arrayBuffer() }, { styleMap: ['u => u'] })).value; }
    catch (e) { throw new Error('lecture'); }
    // Document inerte : rien de ce que contient le fichier n'est exécuté ni affiché.
    const { contenu, imagesPerdues } = await convertir(new DOMParser().parseFromString(html, 'text/html').body);
    if (!contenu.length) throw new Error('vide');
    const def = {
      pageSize: 'LETTER', pageMargins: [62, 62, 62, 62],
      info: { title: fichier.name.replace(/\.docx$/i, '') },
      defaultStyle: { font: 'Roboto', fontSize: 11, lineHeight: 1.25 },
      content: contenu,
      // Un titre ne reste pas seul en bas de page.
      pageBreakBefore: (n, suivants, pageSuivante) => n.headlineLevel === 1 && !suivants.length && pageSuivante.length > 0,
    };
    const octets = await new Promise((ok, ko) => {
      try { window.pdfMake.createPdf(def).getBuffer((b) => ok(new Uint8Array(b))); } catch (e) { ko(e); }
    });
    return { octets, imagesPerdues };
  }

  // Mise en page d'origine : le document est affiché tel quel, puis la
  // fenêtre d'impression du navigateur l'enregistre en PDF.
  async function imprimerWord(fichier) {
    await charger('jszip');
    await charger('docxpreview');
    const ancien = document.getElementById('cadre-impression');
    if (ancien) ancien.remove();
    const cadre = document.createElement('iframe');
    cadre.id = 'cadre-impression';
    cadre.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cadre);
    const d = cadre.contentDocument;
    try { await window.docx.renderAsync(await fichier.arrayBuffer(), d.body, d.head, { inWrapper: false, useBase64URL: true }); }
    catch (e) { cadre.remove(); throw new Error('lecture'); }
    // Les marges du document deviennent celles de la page imprimée, pour
    // que toutes les pages en aient, même après un saut automatique.
    const s = d.querySelector('section.docx');
    const st = s ? s.style : {};
    const style = d.createElement('style');
    style.textContent = `@page { size: ${st.width || '8.5in'} ${st.minHeight || '11in'}; margin: ${st.paddingTop || '1in'} ${st.paddingRight || '1in'} ${st.paddingBottom || '1in'} ${st.paddingLeft || '1in'}; }
      body { margin: 0; } section.docx { width: auto !important; min-height: 0 !important; padding: 0 !important; margin: 0 !important; }
      section.docx + section.docx { break-before: page; }`;
    d.head.appendChild(style);
    d.title = fichier.name.replace(/\.docx$/i, '');
    await Promise.all([...d.images].map((i) => i.decode().catch(() => {})));
    cadre.contentWindow.focus();
    cadre.contentWindow.print();
  }

  // Première page dessinée dans un canvas, pour vérifier le résultat.
  async function apercu(octets, canvas) {
    const lib = await QZ.extraction.chargerPdfjs();
    const doc = await lib.getDocument({ data: octets.slice() }).promise;
    const page = await doc.getPage(1);
    const vue = page.getViewport({ scale: 700 / page.getViewport({ scale: 1 }).width });
    canvas.width = vue.width; canvas.height = vue.height;
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: vue }).promise;
    return doc.numPages;
  }

  function telecharger(contenu, nom, type) {
    const url = URL.createObjectURL(contenu instanceof Blob ? contenu : new Blob([contenu], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  QZ.documents = { estPdf, estDocx, ouvrirPdf, pagesChoisies, assembler, wordEnPdf, imprimerWord, apercu, telecharger };
})();
