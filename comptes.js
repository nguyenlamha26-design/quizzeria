// =====================================================================
//  Quizzeria — comptes et sauvegarde.
//  Les comptes vivent dans ce navigateur : un pseudo, un avatar et un
//  code secret (gardé haché, jamais en clair). Sans compte, on joue en
//  invité. Chaque compte a ses quiz, ses statistiques et son historique,
//  qu'on peut exporter dans un fichier pour les retrouver ailleurs.
// =====================================================================
(function () {
  'use strict';
  const QZ = (window.QZ = window.QZ || {});
  const P = 'quizzeria.';
  let store;
  try { store = window.localStorage; store.setItem(P + '__t', '1'); store.removeItem(P + '__t'); }
  catch (e) { const m = new Map(); store = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }

  const lire = (k, def) => { try { const v = JSON.parse(store.getItem(P + k)); return v == null ? def : v; } catch (e) { return def; } };
  const ecrire = (k, v) => { try { store.setItem(P + k, JSON.stringify(v)); return true; } catch (e) { QZ.signalerPlein && QZ.signalerPlein(); return false; } };
  const effacer = (k) => store.removeItem(P + k);

  const vide = () => ({ quiz: [], stats: {}, historique: [] });

  async function hacher(code, sel) {
    const octets = new TextEncoder().encode(sel + ':' + code);
    if (window.crypto && crypto.subtle) {
      const h = await crypto.subtle.digest('SHA-256', octets);
      return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Secours (page ouverte sans HTTPS) : hachage simple.
    let h = 2166136261;
    octets.forEach((b) => { h ^= b; h = Math.imul(h, 16777619); });
    return 'f' + (h >>> 0).toString(16);
  }

  const comptes = {
    reglages: () => lire('reglages', {}),
    regler(cle, val) { const r = lire('reglages', {}); r[cle] = val; ecrire('reglages', r); },

    profils: () => lire('profils', []),
    actuel() {
      const id = lire('session', 'invite');
      if (id === 'invite') return { id: 'invite', pseudo: null, avatar: '🍕', invite: true };
      return comptes.profils().find((p) => p.id === id) || { id: 'invite', pseudo: null, avatar: '🍕', invite: true };
    },

    async creer(pseudo, code, avatar) {
      pseudo = String(pseudo || '').trim().slice(0, 30);
      if (!pseudo) throw new Error('pseudo');
      if (String(code || '').length < 4) throw new Error('code');
      const profils = comptes.profils();
      if (profils.some((p) => p.pseudo.toLowerCase() === pseudo.toLowerCase())) throw new Error('existe');
      const sel = Math.random().toString(36).slice(2) + Date.now().toString(36);
      const p = { id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), pseudo, avatar: avatar || '🍕', sel, hash: await hacher(code, sel), cree: Date.now() };
      profils.push(p);
      ecrire('profils', profils);
      ecrire('d.' + p.id, vide());
      ecrire('session', p.id);
      return p;
    },

    async connecter(id, code) {
      const p = comptes.profils().find((x) => x.id === id);
      if (!p) throw new Error('inconnu');
      if ((await hacher(code, p.sel)) !== p.hash) throw new Error('code');
      ecrire('session', p.id);
      return p;
    },

    deconnecter() { ecrire('session', 'invite'); },

    modifier(changes) {
      const profils = comptes.profils();
      const p = profils.find((x) => x.id === comptes.actuel().id);
      if (!p) return;
      if (changes.avatar) p.avatar = changes.avatar;
      if (changes.pseudo) p.pseudo = String(changes.pseudo).trim().slice(0, 30) || p.pseudo;
      ecrire('profils', profils);
    },

    async changerCode(ancien, nouveau) {
      const profils = comptes.profils();
      const p = profils.find((x) => x.id === comptes.actuel().id);
      if (!p) return;
      if ((await hacher(ancien, p.sel)) !== p.hash) throw new Error('code');
      if (String(nouveau || '').length < 4) throw new Error('court');
      p.hash = await hacher(nouveau, p.sel);
      ecrire('profils', profils);
    },

    supprimer() {
      const id = comptes.actuel().id;
      if (id === 'invite') { ecrire('d.invite', vide()); return; }
      ecrire('profils', comptes.profils().filter((p) => p.id !== id));
      effacer('d.' + id);
      ecrire('session', 'invite');
    },

    // ----------------------------------------------- données du compte actuel
    donnees() { const d = lire('d.' + comptes.actuel().id, null); return d && Array.isArray(d.quiz) ? Object.assign(vide(), d) : vide(); },
    enregistrer(d) { return ecrire('d.' + comptes.actuel().id, d); },

    // Transférer les quiz de l'invité vers le compte qu'on vient d'ouvrir.
    recupererInvite() {
      const inv = lire('d.invite', null);
      if (!inv || !inv.quiz || !inv.quiz.length) return 0;
      const d = comptes.donnees();
      const ids = new Set(d.quiz.map((q) => q.id));
      inv.quiz.forEach((q) => { if (!ids.has(q.id)) d.quiz.push(q); });
      Object.assign(d.stats, inv.stats || {});
      d.historique = (inv.historique || []).concat(d.historique).slice(-300);
      comptes.enregistrer(d);
      ecrire('d.invite', vide());
      return inv.quiz.length;
    },
    nbQuizInvite: () => ((lire('d.invite', null) || {}).quiz || []).length,

    exporter() {
      const p = comptes.actuel();
      return { app: 'quizzeria', version: 1, type: 'sauvegarde', pseudo: p.pseudo, avatar: p.avatar, date: new Date().toISOString(), donnees: comptes.donnees() };
    },
    importer(obj) {
      if (!obj || obj.app !== 'quizzeria') throw new Error('format');
      const d = comptes.donnees();
      const ajout = obj.type === 'quiz' ? [obj.quiz] : (obj.donnees && obj.donnees.quiz) || [];
      let n = 0;
      ajout.forEach((q) => {
        if (!q || !Array.isArray(q.questions)) return;
        const i = d.quiz.findIndex((x) => x.id === q.id);
        if (i >= 0) d.quiz[i] = q; else d.quiz.push(q);
        n++;
      });
      if (obj.type === 'sauvegarde' && obj.donnees) {
        Object.assign(d.stats, obj.donnees.stats || {});
        d.historique = (d.historique || []).concat(obj.donnees.historique || []).slice(-300);
      }
      comptes.enregistrer(d);
      return n;
    },
  };

  QZ.comptes = comptes;
  QZ.store = { lire, ecrire };
})();
