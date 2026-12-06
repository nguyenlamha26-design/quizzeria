// =====================================================================
//  Quizzeria — questions écrites par Claude, quand c'est possible.
//  Sur une page claude.ai, le site peut demander à Claude de rédiger
//  les questions. Ailleurs (GitHub Pages), ce module reste éteint et le
//  générateur automatique fait tout le travail.
// =====================================================================
(function () {
  'use strict';
  const QZ = (window.QZ = window.QZ || {});
  const ia = { dispo: false, moteur: null };
  QZ.ia = ia;

  if (window.claude && typeof window.claude.use === 'function') {
    window.claude.use('sample').then((s) => {
      if (!s) return;
      ia.moteur = s; ia.dispo = true;
      document.dispatchEvent(new CustomEvent('qz-ia'));
    }).catch(() => {});
  }

  const NOMS = { fr: 'French', en: 'English', vi: 'Vietnamese' };

  ia.generer = async function (texte, o) {
    if (!ia.moteur) throw { code: 'absent' };
    const langue = o.langue || 'fr';
    const consigne = `You write revision quizzes for students. From the study document below, write ${o.max} varied questions in ${NOMS[langue] || 'French'} that test the important ideas (definitions, key facts, dates, causes and consequences, steps). Only use information found in the document.
Allowed question types: ${o.types.join(', ')}.
- "definition": consigne = a short question, enonce = the definition, reponse = the term.
- "trou": consigne = "fill in the blank", enonce = a sentence from the document with one key word replaced by "_____", reponse = that word.
- "date": like "trou" but the missing part is a date or number.
- "vraifaux": enonce = a statement, reponse = "vrai" or "faux", correction = the true statement.
- "liste": consigne = "name the N items of …", elements = the items (short).
- "ordre": consigne = "put in order …", elements = the items in the correct order.
- "libre": an open question with a short reponse (max 12 words).
For definition, trou, date and libre, give ${o.nbChoix - 1} plausible wrong answers in "choix".
Always give "source": the exact sentence of the document that justifies the answer.
Answer with JSON only: {"questions":[{"type":"…","consigne":"…","enonce":"…","reponse":"…","choix":["…"],"elements":["…"],"correction":"…","source":"…"}]}

DOCUMENT:
${texte.slice(0, 14000)}`;
    const r = await ia.moteur.json([{ role: 'user', content: consigne }], { modelTier: 'quick', cache: false });
    const liste = (r && Array.isArray(r.questions) ? r.questions : []).filter((q) => q && typeof q.consigne === 'string');
    return liste.map((q) => {
      const type = ['definition', 'trou', 'date', 'vraifaux', 'liste', 'ordre', 'libre'].includes(q.type) ? q.type : 'libre';
      const out = {
        id: QZ.gen.nouvelId(), type, flou: false, ia: true,
        consigne: String(q.consigne || ''), enonce: String(q.enonce || ''),
        reponse: type === 'vraifaux' ? (/^(faux|false|sai)/i.test(String(q.reponse)) ? 'faux' : 'vrai') : String(q.reponse || ''),
        choix: Array.isArray(q.choix) ? q.choix.map(String).slice(0, 6) : [],
        source: String(q.source || ''),
      };
      if (q.correction) out.correction = String(q.correction);
      if ((type === 'liste' || type === 'ordre') && Array.isArray(q.elements)) {
        out.elements = q.elements.map(String);
        out.reponse = out.elements.join(type === 'ordre' ? ' → ' : ' ; ');
      }
      if (out.reponse.split(/\s+/).length > 6) out.longue = true;
      return out;
    }).filter((q) => q.reponse || (q.elements && q.elements.length));
  };
})();
