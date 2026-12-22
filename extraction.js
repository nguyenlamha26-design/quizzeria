// =====================================================================
//  Quizzeria — lecture des fichiers PDF et Word (.docx).
//  PDF : pdf.js (chargé à la demande depuis jsDelivr).
//  Word : le .docx est une archive ZIP ; on lit word/document.xml avec
//  le décompresseur intégré au navigateur, sans bibliothèque.
// =====================================================================
(function () {
  'use strict';
  const QZ = (window.QZ = window.QZ || {});
  const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';

  // ------------------------------------------------------------- PDF
  let pdfjs = null;
  async function chargerPdfjs() {
    if (pdfjs) return pdfjs;
    pdfjs = await import(PDFJS + 'pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
    return pdfjs;
  }

  async function lirePdf(fichier, progres) {
    const lib = await chargerPdfjs();
    const doc = await lib.getDocument({ data: new Uint8Array(await fichier.arrayBuffer()) }).promise;
    const pages = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const contenu = await page.getTextContent();
      let lignes = [], ligne = '', yPrec = null, hPrec = 0, xFin = null;
      contenu.items.forEach((it) => {
        if (!('str' in it)) return;
        const y = it.transform[5];
        const h = Math.abs(it.transform[3]) || hPrec || 10;
        if (yPrec !== null && Math.abs(y - yPrec) > h * 0.5) {
          lignes.push(ligne);
          // Grand saut vertical : nouveau paragraphe.
          if (Math.abs(y - yPrec) > h * 1.9) lignes.push('');
          ligne = '';
        }
        // Grand blanc horizontal : colonne de tableau, marquée par une tabulation.
        const vide = !it.str.trim();
        if (ligne && !vide && xFin !== null && it.transform[4] - xFin > h * 1.2) ligne = ligne.trimEnd() + '\t';
        if (!vide) xFin = it.transform[4] + it.width;
        ligne += it.str;
        if (it.hasEOL) { lignes.push(ligne); ligne = ''; yPrec = null; }
        else yPrec = y;
        hPrec = h;
      });
      if (ligne) lignes.push(ligne);
      pages.push(lignes.join('\n'));
      if (progres) progres(p, doc.numPages);
    }
    return pages.join('\n\n').replace(/\n{3,}/g, '\n\n');
  }

  // ------------------------------------------------------------- ZIP
  async function inflater(octets) {
    const flux = new Blob([octets]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(flux).arrayBuffer());
  }

  async function lireDansZip(tampon, nomVoulu) {
    const v = new DataView(tampon);
    // Fin du répertoire central : signature 0x06054b50, cherchée depuis la fin.
    let fin = -1;
    for (let i = tampon.byteLength - 22; i >= Math.max(0, tampon.byteLength - 66000); i--) {
      if (v.getUint32(i, true) === 0x06054b50) { fin = i; break; }
    }
    if (fin < 0) throw new Error('zip');
    const n = v.getUint16(fin + 10, true);
    let pos = v.getUint32(fin + 16, true);
    const dec = new TextDecoder();
    for (let k = 0; k < n; k++) {
      if (v.getUint32(pos, true) !== 0x02014b50) break;
      const methode = v.getUint16(pos + 10, true);
      const taille = v.getUint32(pos + 20, true);
      const lNom = v.getUint16(pos + 28, true), lExtra = v.getUint16(pos + 30, true), lCom = v.getUint16(pos + 32, true);
      const local = v.getUint32(pos + 42, true);
      const nom = dec.decode(new Uint8Array(tampon, pos + 46, lNom));
      if (nom === nomVoulu) {
        const debut = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
        const brut = new Uint8Array(tampon, debut, taille);
        return dec.decode(methode === 0 ? brut : await inflater(brut));
      }
      pos += 46 + lNom + lExtra + lCom;
    }
    throw new Error('docx');
  }

  // ------------------------------------------------------------- DOCX
  async function lireDocx(fichier, options) {
    const xml = await lireDansZip(await fichier.arrayBuffer(), 'word/document.xml');
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const lignes = [];
    const corps = doc.getElementsByTagNameNS(W, 'body')[0];
    if (!corps) return '';
    const paragraphes = corps.getElementsByTagNameNS(W, 'p');
    for (const p of paragraphes) {
      let texte = '';
      p.querySelectorAll('*').forEach((n) => {
        if (n.namespaceURI !== W) return;
        if (n.localName === 't') texte += n.textContent;
        else if (n.localName === 'tab') texte += ' ';
        else if (n.localName === 'br') texte += '\n';
      });
      texte = texte.trim();
      const style = p.getElementsByTagNameNS(W, 'pStyle')[0];
      const nomStyle = style ? (style.getAttributeNS(W, 'val') || style.getAttribute('w:val') || '') : '';
      const liste = p.getElementsByTagNameNS(W, 'numPr').length > 0;
      // Une cellule de tableau : on sépare par « : » pour garder « terme : définition ».
      const cellule = p.parentNode && p.parentNode.localName === 'tc';
      if (cellule && options && options.sansTableaux) continue;
      if (!texte) { lignes.push(''); continue; }
      if (/^(heading|titre|title|berschrift|u)\s*\d*$/i.test(nomStyle) || /heading|titre|title/i.test(nomStyle)) lignes.push('', '# ' + texte);
      else if (liste) lignes.push('- ' + texte);
      else if (cellule) lignes.push('\t' + texte);
      else lignes.push(texte);
    }
    // Lignes de tableau : « cellule1 : cellule2 ».
    return lignes.join('\n').replace(/\n\t([^\n]+)\n\t([^\n]+)/g, '\n$1 : $2').replace(/\n\t/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  async function lireFichier(fichier, progres) {
    const nom = (fichier.name || '').toLowerCase();
    if (nom.endsWith('.pdf') || fichier.type === 'application/pdf') return lirePdf(fichier, progres);
    if (nom.endsWith('.docx')) return lireDocx(fichier);
    if (nom.endsWith('.doc')) throw new Error('doc');
    if (/\.(txt|md|markdown|csv)$/.test(nom) || (fichier.type || '').startsWith('text/')) return fichier.text();
    throw new Error('format');
  }

  // Tableaux d'un .docx : [{ titre, lignes: [[cellule, …], …] }]
  async function lireTableauxDocx(fichier) {
    const xml = await lireDansZip(await fichier.arrayBuffer(), 'word/document.xml');
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const texteDe = (n) => [...n.getElementsByTagNameNS(W, 't')].map((x) => x.textContent).join('').trim();
    const enfants = (n, nom) => [...n.children].filter((c) => c.localName === nom);
    return [...doc.getElementsByTagNameNS(W, 'tbl')].map((tbl) => {
      let avant = tbl.previousElementSibling;
      while (avant && avant.localName === 'p' && !texteDe(avant)) avant = avant.previousElementSibling;
      const titre = avant && avant.localName === 'p' ? texteDe(avant).replace(/\s*:$/, '') : '';
      return {
        titre: titre.length <= 100 ? titre : '',
        lignes: enfants(tbl, 'tr').map((tr) => enfants(tr, 'tc').map((tc) => enfants(tc, 'p').map(texteDe).join(' ').trim())),
      };
    });
  }

  QZ.extraction = { lireFichier, lirePdf, lireDocx, lireTableauxDocx, chargerPdfjs };
})();
