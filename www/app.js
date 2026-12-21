'use strict';
/* ---------- Données enregistrées sur le téléphone ---------- */
const CLE = 'polski1';
const S = Object.assign({ mots: {}, phrases: {}, historique: [] }, JSON.parse(localStorage.getItem(CLE) || '{}'));
const sauver = () => localStorage.setItem(CLE, JSON.stringify(S));

const TOUS = [];   // tous les mots des thèmes
THEMES.forEach(t => t.mots.forEach(([fr, pl]) => TOUS.push({ fr, pl, theme: t.id })));
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const melanger = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const appris = pl => !!S.mots[pl];
const nbMots = () => Object.keys(S.mots).length;

/* ---------- Icônes ---------- */
const I = {
  micro: '<svg viewBox="0 0 24 24"><path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 1 0-7 0v5A3.5 3.5 0 0 0 12 15Zm6-3.5a6 6 0 0 1-12 0M12 17.5V21"/></svg>',
  son: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  lent: '<svg viewBox="0 0 24 24"><path d="M3 17h13a5 5 0 0 0 0-10 5 5 0 0 0-5 5v5M16 7c1-2 3-3 5-3M8 17v2M14 17v2"/></svg>',
  etoile: '<svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/></svg>',
  fleche: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>'
};
// Fleur de papier découpé (wycinanka), en blanc sur le rouge
const FLEUR = '<svg viewBox="0 0 100 100" fill="#fff"><g transform="translate(50 50)">' +
  [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse rx="9" ry="22" cy="-26" transform="rotate(${a})"/>`).join('') +
  '<circle r="14"/></g></svg>';

/* ---------- Pont avec le téléphone ---------- */
const N = window.Natif;
let enAttente = {}, numero = 0, ecouteCible = null, voixOk = true, modele = N ? (N.modelePret() ? 'pret' : 'telechargement') : 'apercu';
function parler(texte, lent) {
  if (N) return N.parler(texte, lent ? 0.55 : 0.9);
  if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(texte); u.lang = 'pl-PL'; u.rate = lent ? 0.6 : 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); }
}
function traduire(texte) {
  return new Promise(ok => {
    const id = 't' + (++numero);
    enAttente[id] = ok;
    if (N) N.traduire(id, texte);
    else setTimeout(() => natif('traduction', { id, texte: '(aperçu) ' + texte }), 400);
  });
}
function traduireInverse(texte) {
  return new Promise(ok => {
    const id = 'i' + (++numero);
    enAttente[id] = ok;
    if (N && N.traduireInverse) N.traduireInverse(id, texte);
    else setTimeout(() => natif('traduction', { id, texte: '…' }), 300);
  });
}

/* ---------- Traduction mot à mot ---------- */
const nettoyer = t => t.replace(/[.,!?;:«»"()…¿¡]/g, '');
function sensConnu(cle) {
  if (GLOSES[cle]) return GLOSES[cle];
  if (S.gloses && S.gloses[cle]) return S.gloses[cle];
  const m = TOUS.concat(Object.values(S.mots)).find(x => !/\s/.test(x.pl) && nettoyer(x.pl).toLowerCase() === cle);
  return m ? m.fr : null;
}
async function gloses(pl) {
  const mots = pl.split(/\s+/).map(nettoyer).filter(Boolean);
  return Promise.all(mots.map(async m => {
    const cle = m.toLowerCase();
    let fr = sensConnu(cle);
    if (!fr) {
      fr = await traduireInverse(m);
      if (fr && fr !== '…') { fr = fr.replace(/[.!?]$/, ''); S.gloses = S.gloses || {}; S.gloses[cle] = fr; sauver(); }
    }
    return { pl: m, fr: fr || '?' };
  }));
}
// Remplit un bloc <div class="gloses"> sous une phrase polonaise
function montrerGloses(el, pl) {
  if (!el || !pl) return;
  el.innerHTML = pl.split(/\s+/).map(nettoyer).filter(Boolean).map(m => `<span class="glose"><b>${esc(m)}</b><span>…</span></span>`).join('');
  gloses(pl).then(l => { if (el.isConnected) el.innerHTML = l.map(g => `<span class="glose"><b>${esc(g.pl)}</b><span>${esc(g.fr)}</span></span>`).join(''); });
}
const blocGloses = pl => `<div class="gloses" data-gl="${esc(pl)}"></div>`;
function remplirGloses(racine) { (racine || document).querySelectorAll('.gloses[data-gl]').forEach(e => { montrerGloses(e, e.dataset.gl); e.removeAttribute('data-gl'); }); }

function ecouter(cible) {
  ecouteCible = cible;
  if (N) N.ecouter();
  else cible.erreur('Le micro marche seulement dans l’appli sur le téléphone.');
}
window.natif = function (evt, d) {
  if (evt === 'traduction') { const f = enAttente[d.id]; delete enAttente[d.id]; if (f) f(d.erreur ? null : d.texte); return; }
  if (evt === 'modele') { modele = d.etat; majModele(); return; }
  if (evt === 'voix') { voixOk = d.prete; if (onglet === 'parler') afficher(); return; }
  if (evt === 'voixErreur') {
    if (!d.prete) { toast('Voix polonaise absente : installation…'); N && N.installerVoix(); }
    else toast('Le son n’a pas marché. Monte le volume.');
    return;
  }
  const c = ecouteCible; if (!c) return;
  if (evt === 'pret') c.pret && c.pret();
  else if (evt === 'partiel') c.partiel && c.partiel(d.texte);
  else if (evt === 'texte') { ecouteCible = null; c.texte(d.texte); }
  else if (evt === 'erreur') { ecouteCible = null; c.erreur(d.message); }
};
function toast(t) { const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), 1800); }

/* ---------- Navigation ---------- */
let onglet = 'parler';
document.querySelectorAll('#menu button').forEach(b => b.onclick = () => { fermerFeuille(); onglet = b.dataset.onglet; afficher(); });
function afficher() {
  document.querySelectorAll('#menu button').forEach(b => b.classList.toggle('actif', b.dataset.onglet === onglet));
  ({ parler: vueParler, apprendre: vueApprendre, mots: vueMots, interro: vueInterro, conversation: vueConversation })[onglet]();
  $('#ecran').scrollTop = 0;
}
function entete(titre, texte, extra = '') {
  return `<header class="entete"><div class="fleur">${FLEUR}</div><div class="fleur2">${FLEUR}</div><h1>${titre}</h1><p>${texte}</p>${extra}</header>`;
}
let feuilleOuverte = null;
function ouvrirFeuille(html, quandFermee) {
  fermerFeuille();
  const f = document.createElement('div'); f.className = 'feuille'; f.innerHTML = html;
  $('#calque').appendChild(f); feuilleOuverte = { el: f, quandFermee };
  f.querySelectorAll('[data-fermer]').forEach(b => b.onclick = () => { fermerFeuille(); afficher(); });
  return f;
}
function fermerFeuille() { if (feuilleOuverte) { const q = feuilleOuverte.quandFermee; feuilleOuverte.el.remove(); feuilleOuverte = null; q && q(); } }
window.retour = function () {
  if (feuilleOuverte) { fermerFeuille(); afficher(); return true; }
  if (onglet !== 'parler') { onglet = 'parler'; afficher(); return true; }
  return false;
};

/* ---------- Ajouter aux listes ---------- */
function apprendreMot(fr, pl, theme) {
  if (!S.mots[pl]) S.mots[pl] = { fr, pl, theme: theme || 'perso', force: 0, date: Date.now() };
  sauver();
}
function garderPhrase(fr, pl, source) {
  if (!S.phrases[pl]) S.phrases[pl] = { fr, pl, source: source || 'moi', force: 0, date: Date.now() };
  sauver();
}

/* =========================================================
   1. PARLER : je dis une phrase, j'entends et je lis le polonais
   ========================================================= */
let dernier = null;
function puceModele() {
  if (modele === 'pret') return '<span class="puce ok" id="puce"><i></i>Traduction prête, même sans internet</span>';
  if (modele === 'erreur') return '<span class="puce" id="puce"><i></i>Connecte-toi à internet pour préparer la traduction</span>';
  if (modele === 'apercu') return '<span class="puce" id="puce"><i></i>Aperçu</span>';
  return '<span class="puce" id="puce"><i></i>Préparation de la traduction…</span>';
}
function majModele() { const p = $('#puce'); if (p) p.outerHTML = puceModele(); }

function vueParler() {
  $('#ecran').innerHTML = entete('Parler', 'Dis une phrase en français : tu l’entends et tu la lis en polonais.', puceModele()) +
    (voixOk ? '' : `<div class="bandeau">La voix polonaise n’est pas installée sur le téléphone.<button id="voix">Installer</button></div>`) +
    `<div class="zone-micro"><button class="micro" id="micro">${I.micro}</button><div class="consigne" id="consigne">Appuie et parle</div></div>
    <div class="bloc"><div class="carte resultat" id="resultat" ${dernier ? '' : 'hidden'}></div>
    <div class="titre-section">Ou écris ta phrase</div>
    <div class="saisie"><input id="ecrit" placeholder="Par exemple : je voudrais un café" enterkeyhint="go"><button class="rond plein" id="go">${I.fleche}</button></div>
    <div class="titre-section">Dernières phrases</div><div class="liste" id="histo"></div></div>`;
  if ($('#voix')) $('#voix').onclick = () => N && N.installerVoix();
  const micro = $('#micro'), consigne = $('#consigne');
  micro.onclick = () => {
    if (micro.classList.contains('ecoute')) { N && N.arreter(); return; }
    micro.classList.add('ecoute'); consigne.textContent = 'Je t’écoute…';
    ecouter({
      partiel: t => consigne.textContent = t || 'Je t’écoute…',
      texte: t => {
        micro.classList.remove('ecoute');
        // Le micro de Google cache parfois les gros mots avec des étoiles : on explique comment l'enlever
        consigne.textContent = /\*/.test(t) ? 'Le micro a caché un mot (étoiles). Pour l’enlever : Réglages du téléphone > Google > Voix > désactive « Bloquer les mots choquants ».' : 'Appuie et parle';
        if (t) lancerTraduction(t);
      },
      erreur: m => { micro.classList.remove('ecoute'); consigne.textContent = m; }
    });
  };
  const envoyer = () => { const t = $('#ecrit').value.trim(); if (t) { $('#ecrit').value = ''; $('#ecrit').blur(); lancerTraduction(t); } };
  $('#go').onclick = envoyer;
  $('#ecrit').onkeydown = e => { if (e.key === 'Enter') envoyer(); };
  if (dernier) montrerResultat();
  montrerHisto();
}
async function lancerTraduction(fr) {
  fr = fr.charAt(0).toUpperCase() + fr.slice(1);
  dernier = { fr, pl: null };
  montrerResultat();
  const pl = await traduire(fr);
  if (!pl) { dernier = null; const r = $('#resultat'); if (r) { r.hidden = false; r.innerHTML = `<div class="fr">${esc(fr)}</div><div class="pl attente">Traduction impossible pour l’instant. Vérifie internet la première fois.</div>`; } return; }
  dernier = { fr, pl };
  S.historique = [dernier].concat(S.historique.filter(h => h.pl !== pl)).slice(0, 12); sauver();
  if (onglet === 'parler') { montrerResultat(); montrerHisto(); }
  parler(pl);
}
function montrerResultat() {
  const r = $('#resultat'); if (!r || !dernier) return;
  r.hidden = false;
  const garde = dernier.pl && S.phrases[dernier.pl];
  r.innerHTML = `<div class="fr">${esc(dernier.fr)}</div>
    <div class="pl ${dernier.pl ? '' : 'attente'}">${dernier.pl ? esc(dernier.pl) : '…'}</div>
    ${dernier.pl ? blocGloses(dernier.pl) : ''}
    ${dernier.pl ? `<button class="bouton" id="corriger" style="margin-top:10px">✎ Corriger la phrase</button>` : ''}
    ${dernier.pl ? `<div class="actions"><button class="bouton plein" id="reecouter">${I.son}Écouter</button><button class="bouton" id="lent">${I.lent}Lentement</button>
    <button class="bouton ${garde ? 'vert' : ''}" id="garder">${garde ? I.ok + 'Gardée' : I.etoile + 'Garder'}</button></div>` : ''}`;
  if (!dernier.pl) return;
  remplirGloses(r);
  // Le micro a mal compris : la phrase revient dans la case, on la corrige et on retraduit
  $('#corriger').onclick = () => {
    const e = $('#ecrit'); if (!e) return;
    S.historique = S.historique.filter(h => h.pl !== dernier.pl); sauver();
    e.value = dernier.fr; e.focus(); e.setSelectionRange(e.value.length, e.value.length);
    e.scrollIntoView({ block: 'center' });
    toast('Corrige, puis appuie sur la flèche');
  };
  $('#reecouter').onclick = () => parler(dernier.pl);
  $('#lent').onclick = () => parler(dernier.pl, true);
  // Garder / ne plus garder (on peut décliquer)
  $('#garder').onclick = () => {
    if (S.phrases[dernier.pl]) { delete S.phrases[dernier.pl]; sauver(); toast('Retirée de mes phrases'); }
    else { garderPhrase(dernier.fr, dernier.pl); toast('Ajoutée à mes phrases'); }
    montrerResultat();
  };
}
function montrerHisto() {
  const h = $('#histo'); if (!h) return;
  const l = S.historique.filter(x => !dernier || x.pl !== dernier.pl);
  h.innerHTML = l.length ? l.map((x, i) => `<div class="ligne"><div class="textes"><div class="pl">${esc(x.pl)}</div><div class="fr">${esc(x.fr)}</div></div><button class="petit-son" data-i="${i}">${I.son}</button></div>`).join('')
    : '<div class="vide">Tes phrases traduites s’afficheront ici.</div>';
  h.querySelectorAll('.petit-son').forEach(b => b.onclick = () => parler(l[b.dataset.i].pl));
}

/* =========================================================
   2. APPRENDRE : je choisis mes mots, on me les apprend
   ========================================================= */
function anneau(n, total) {
  const r = 30, c = 2 * Math.PI * r, p = total ? Math.min(1, n / total) : 0;
  return `<svg class="anneau" viewBox="0 0 74 74"><circle class="piste" cx="37" cy="37" r="${r}"/><circle class="val" cx="37" cy="37" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}"/><text x="37" y="38">${n}</text></svg>`;
}
const phrasesOuvertes = () => PHRASES.filter(p => p.avec.every(appris));

function vueApprendre() {
  const n = nbMots(), ouvertes = phrasesOuvertes().length;
  $('#ecran').innerHTML = entete('Apprendre', 'Choisis toi-même les mots que tu veux apprendre.') +
    `<div class="bloc" style="margin-top:-18px;position:relative"><div class="carte progres-carte">${anneau(n, TOUS.length)}<div><b>${n} mot${n > 1 ? 's' : ''} appris</b><span>${ouvertes} petite${ouvertes > 1 ? 's' : ''} phrase${ouvertes > 1 ? 's' : ''} débloquée${ouvertes > 1 ? 's' : ''} grâce à tes mots</span></div></div>
    <div class="titre-section">Ton propre mot</div>
    <div class="saisie"><input id="perso" placeholder="Écris ou dis un mot en français" enterkeyhint="go"><button class="rond" id="perso-micro">${I.micro}</button><button class="rond plein" id="perso-go">${I.fleche}</button></div>
    <div id="perso-res"></div>
    <div class="titre-section">Par thème</div><div class="grille">` +
    THEMES.map(t => {
      const a = t.mots.filter(m => appris(m[1])).length;
      return `<button class="theme ${a === t.mots.length ? 'fini' : ''}" data-t="${t.id}"><span class="ico" style="background:${t.couleur}1F">${t.icone}</span><b>${t.nom}</b><small>${a} / ${t.mots.length} appris</small><span class="barre"><i style="width:${100 * a / t.mots.length}%;background:${t.couleur}"></i></span></button>`;
    }).join('') + `</div>
    <div class="titre-section">Petites phrases</div><div class="liste" id="phrases-modeles"></div></div>`;
  document.querySelectorAll('.theme').forEach(b => b.onclick = () => ouvrirTheme(THEMES.find(t => t.id === b.dataset.t)));

  // Mot personnel
  const chercher = async fr => {
    fr = fr.trim(); if (!fr) return;
    const res = $('#perso-res');
    res.innerHTML = `<div class="ligne" style="margin-top:10px"><div class="textes"><div class="pl">…</div><div class="fr">${esc(fr)}</div></div></div>`;
    const pl = await traduire(fr);
    if (!$('#perso-res')) return;
    if (!pl) { res.innerHTML = '<div class="vide">Traduction impossible pour l’instant.</div>'; return; }
    parler(pl);
    res.innerHTML = `<div class="ligne" style="margin-top:10px"><div class="textes"><div class="pl">${esc(pl)}</div><div class="fr">${esc(fr)}</div></div><button class="petit-son" id="p-son">${I.son}</button><button class="bouton plein" id="p-ok">${appris(pl) ? 'Déjà appris' : 'Apprendre'}</button></div>`;
    $('#p-son').onclick = () => parler(pl);
    $('#p-ok').onclick = () => { apprendreMot(fr, pl, 'perso'); toast('Ajouté à mes mots'); vueApprendre(); };
  };
  $('#perso-go').onclick = () => chercher($('#perso').value);
  $('#perso').onkeydown = e => { if (e.key === 'Enter') { $('#perso').blur(); chercher($('#perso').value); } };
  $('#perso-micro').onclick = () => {
    const b = $('#perso-micro'); b.classList.add('ecoute');
    ecouter({ partiel: t => $('#perso').value = t, texte: t => { b.classList.remove('ecoute'); $('#perso').value = t; chercher(t); }, erreur: m => { b.classList.remove('ecoute'); toast(m); } });
  };

  // Phrases modèles
  const pm = $('#phrases-modeles');
  const tri = PHRASES.slice().sort((a, b) => (b.avec.every(appris) - a.avec.every(appris)) || (a.avec.filter(x => !appris(x)).length - b.avec.filter(x => !appris(x)).length));
  pm.innerHTML = tri.slice(0, 12).map((p, i) => {
    const ok = p.avec.every(appris), manque = p.avec.filter(x => !appris(x));
    return ok ? `<div class="ligne phrase-ligne"><div class="textes"><div class="pl">${esc(p.pl)}${S.phrases[p.pl] ? '<span class="etiquette">apprise</span>' : ''}</div><div class="fr">${esc(p.fr)}</div>${blocGloses(p.pl)}</div><button class="petit-son" data-i="${i}">${I.son}</button>${S.phrases[p.pl] ? '' : `<button class="rond plein" data-g="${i}">${I.plus}</button>`}</div>`
      : `<div class="ligne phrase-ligne fermee"><div class="textes"><div class="fr">${esc(p.fr)}</div><div class="manque">Apprends d’abord : ${manque.map(esc).join(', ')}</div></div></div>`;
  }).join('');
  remplirGloses(pm);
  pm.querySelectorAll('[data-i]').forEach(b => b.onclick = () => parler(tri[b.dataset.i].pl));
  pm.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const p = tri[b.dataset.g]; parler(p.pl); garderPhrase(p.fr, p.pl, 'modele'); toast('Ajoutée à mes phrases'); vueApprendre(); });
}

function ouvrirTheme(t) {
  const choisis = new Set();
  const f = ouvrirFeuille(`<div class="haut"><span style="font-size:28px">${t.icone}</span><h2>${t.nom}</h2><button class="fermer" data-fermer>×</button></div>
    <div class="corps"><p style="color:var(--doux);margin:0 4px 14px;line-height:1.4">Touche les mots que tu veux apprendre maintenant.</p><div class="liste" id="t-liste"></div></div>
    <div class="bas"><button class="bouton plein large" id="t-go" disabled>Choisis des mots</button></div>`);
  const liste = f.querySelector('#t-liste'), go = f.querySelector('#t-go');
  const dessiner = () => {
    liste.innerHTML = t.mots.map(([fr, pl], i) => {
      const a = appris(pl), c = choisis.has(i);
      return `<div class="ligne ${a ? 'appris' : c ? 'choisi' : ''}" data-i="${i}"><span class="coche">${a || c ? I.ok : ''}</span><div class="textes"><div class="pl">${esc(pl)}</div><div class="fr">${esc(fr)}</div></div><button class="petit-son" data-s="${i}">${I.son}</button></div>`;
    }).join('');
    liste.querySelectorAll('.ligne').forEach(l => l.onclick = e => {
      const i = +l.dataset.i;
      if (e.target.closest('.petit-son')) { parler(t.mots[i][1]); return; }
      if (appris(t.mots[i][1])) { toast('Déjà dans tes mots'); return; }
      choisis.has(i) ? choisis.delete(i) : choisis.add(i); dessiner();
    });
    go.disabled = !choisis.size;
    go.textContent = choisis.size ? `Apprendre ${choisis.size} mot${choisis.size > 1 ? 's' : ''}` : (t.mots.every(m => appris(m[1])) ? 'Tous les mots sont appris ✓' : 'Choisis des mots');
  };
  dessiner();
  go.onclick = () => lecon([...choisis].sort((a, b) => a - b).map(i => ({ fr: t.mots[i][0], pl: t.mots[i][1], theme: t.id })), t);
}

// Leçon : une fiche par mot, avec la voix
function lecon(liste, t) {
  let i = 0;
  const f = ouvrirFeuille(`<div class="haut"><h2>${t ? t.nom : 'Leçon'}</h2><button class="fermer" data-fermer>×</button></div><div class="fiche-zone" id="l-zone"></div>`);
  const zone = f.querySelector('#l-zone');
  const montrer = () => {
    const m = liste[i];
    zone.innerHTML = `<div class="fiche"><div class="fr">${esc(m.fr)}</div><div class="pl">${esc(m.pl)}</div>${/\s/.test(m.pl.trim()) ? blocGloses(m.pl) + '<div style="height:18px"></div>' : ''}<button class="gros-son" id="l-son">${I.son}</button>
      <div style="margin-top:10px"><button class="bouton" id="l-lent">${I.lent}Lentement</button></div></div>
      <div class="points">${liste.map((_, k) => `<i class="${k < i ? 'fait' : k === i ? 'ici' : ''}"></i>`).join('')}</div>
      <button class="bouton plein large" id="l-suite">${i < liste.length - 1 ? 'Je l’ai retenu, suivant' : 'J’ai fini'}</button>`;
    parler(m.pl);
    remplirGloses(zone);
    zone.querySelector('#l-son').onclick = () => parler(m.pl);
    zone.querySelector('#l-lent').onclick = () => parler(m.pl, true);
    zone.querySelector('#l-suite').onclick = () => {
      apprendreMot(m.fr, m.pl, m.theme);
      if (++i < liste.length) return montrer();
      const nouvelles = phrasesOuvertes().filter(p => !S.phrases[p.pl]).length;
      zone.innerHTML = `<div class="fiche"><div style="font-size:54px">🎉</div><div class="pl" style="font-size:30px">Brawo!</div>
        <div class="fr">${liste.length} mot${liste.length > 1 ? 's' : ''} ajouté${liste.length > 1 ? 's' : ''} à tes mots.${nouvelles ? `<br>${nouvelles} petite${nouvelles > 1 ? 's' : ''} phrase${nouvelles > 1 ? 's' : ''} à découvrir dans Apprendre.` : ''}</div></div>
        <div style="height:20px"></div><button class="bouton plein large" id="l-interro">M’interroger maintenant</button><div style="height:10px"></div><button class="bouton large" data-fermer>Revenir</button>`;
      parler('Brawo!');
      zone.querySelector('[data-fermer]').onclick = () => { fermerFeuille(); afficher(); };
      zone.querySelector('#l-interro').onclick = () => { fermerFeuille(); onglet = 'interro'; afficher(); demarrerInterro('mots', liste.map(m => m.pl)); };
    };
  };
  montrer();
}

/* =========================================================
   3. MES MOTS : tout ce que j'ai appris
   ========================================================= */
let sousOnglet = 'mots';
function vueMots() {
  const mots = Object.values(S.mots).sort((a, b) => b.date - a.date), phrases = Object.values(S.phrases).sort((a, b) => b.date - a.date);
  $('#ecran').innerHTML = entete('Mes mots', `${mots.length} mot${mots.length > 1 ? 's' : ''} et ${phrases.length} phrase${phrases.length > 1 ? 's' : ''} déjà appris.`) +
    `<div class="bloc" style="margin-top:-18px;position:relative"><div class="onglets"><button data-s="mots">Mots (${mots.length})</button><button data-s="phrases">Phrases (${phrases.length})</button></div>
    <div class="liste" id="m-liste" style="margin-top:14px"></div></div>`;
  document.querySelectorAll('.onglets button').forEach(b => { b.classList.toggle('actif', b.dataset.s === sousOnglet); b.onclick = () => { sousOnglet = b.dataset.s; vueMots(); }; });
  const l = sousOnglet === 'mots' ? mots : phrases, ml = $('#m-liste');
  if (!l.length) { ml.innerHTML = `<div class="vide">${sousOnglet === 'mots' ? 'Aucun mot pour l’instant.<br>Va dans Apprendre pour choisir tes premiers mots.' : 'Aucune phrase pour l’instant.<br>Garde une phrase dans Parler, ou apprends une petite phrase dans Apprendre.'}</div>`; return; }
  ml.innerHTML = l.map((m, i) => `<div class="ligne"><div class="textes"><div class="pl">${esc(m.pl)}</div><div class="fr">${esc(m.fr)}</div>
    ${sousOnglet === 'phrases' ? blocGloses(m.pl) : ''}
    <div class="force">${[1, 2, 3, 4, 5].map(k => `<i class="${(m.force || 0) >= k ? 'on' : ''}"></i>`).join('')}</div></div>
    <button class="petit-son" data-i="${i}">${I.son}</button><button class="suppr" data-x="${i}" aria-label="Supprimer"><svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>`).join('');
  remplirGloses(ml);
  ml.querySelectorAll('[data-i]').forEach(b => b.onclick = () => parler(l[b.dataset.i].pl));
  ml.querySelectorAll('[data-x]').forEach(b => b.onclick = () => {
    const m = l[b.dataset.x];
    if (b.dataset.sur) { delete (sousOnglet === 'mots' ? S.mots : S.phrases)[m.pl]; sauver(); vueMots(); }
    else { b.dataset.sur = 1; b.textContent = 'Supprimer ?'; }
  });
}

/* =========================================================
   4. INTERRO : questions sur mes mots et mes phrases
   ========================================================= */
const phrasesDispo = () => {
  const l = Object.values(S.phrases).map(p => ({ fr: p.fr, pl: p.pl }));
  phrasesOuvertes().forEach(p => { if (!S.phrases[p.pl]) l.push({ fr: p.fr, pl: p.pl, nouvelle: true }); });
  return l;
};
function vueInterro() {
  const n = nbMots(), np = phrasesDispo().length;
  $('#ecran').innerHTML = entete('Interro', 'Révise ce que tu as appris. Les mots les moins sûrs reviennent plus souvent.') +
    `<div class="bloc" style="margin-top:-18px;position:relative">` +
    (n < 4 ? `<div class="carte vide">Apprends au moins 4 mots pour commencer l’interro.<br>Tu en as ${n}.<div style="height:14px"></div><button class="bouton plein" id="vers-apprendre">Choisir mes mots</button></div>` :
    `<div class="choix-interro">
      <button data-m="mots"><span class="ico" style="background:#C8102E1F">🃏</span><div><b>Mes mots</b><span>${n} mots à réviser</span></div></button>
      <button data-m="ecoute"><span class="ico" style="background:#2F6FDB1F">🎧</span><div><b>À l’oreille</b><span>J’écoute et je trouve le sens</span></div></button>
      <button data-m="phrases" ${np ? '' : 'disabled'}><span class="ico" style="background:#1F8A5B1F">🧱</span><div><b>Construire des phrases</b><span>${np ? `${np} phrase${np > 1 ? 's' : ''} possible${np > 1 ? 's' : ''} avec tes mots` : 'Apprends encore quelques mots pour débloquer les phrases'}</span></div></button>
      <button data-m="tout"><span class="ico" style="background:#F2B6323A">✨</span><div><b>Tout mélangé</b><span>Mots, écoute et phrases</span></div></button>
    </div>`) + '</div>';
  if ($('#vers-apprendre')) $('#vers-apprendre').onclick = () => { onglet = 'apprendre'; afficher(); };
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => demarrerInterro(b.dataset.m));
}

// Choisit en priorité les mots les moins sûrs
function tirer(liste, nb) {
  return liste.map(m => ({ m, p: Math.random() * (6 - Math.min(5, m.force || 0)) })).sort((a, b) => b.p - a.p).slice(0, nb).map(x => x.m);
}
function intrus(bonne, champ, nb) {
  const pool = melanger(Object.values(S.mots).concat(TOUS).filter(m => m[champ] !== bonne[champ]));
  const vus = new Set([bonne[champ]]), r = [];
  for (const m of pool) { if (!vus.has(m[champ])) { vus.add(m[champ]); r.push(m[champ]); } if (r.length === nb) break; }
  return r;
}
function demarrerInterro(mode, seulement) {
  const mots = Object.values(S.mots), ph = phrasesDispo();
  let qs = [];
  const base = seulement ? mots.filter(m => seulement.includes(m.pl)) : mots;
  const typesMot = mode === 'ecoute' ? ['ecoute'] : ['fr-pl', 'pl-fr', 'ecoute'];
  if (mode === 'mots' || mode === 'ecoute') qs = tirer(base, Math.min(10, Math.max(base.length, 4))).map(m => ({ type: melanger(typesMot)[0], m }));
  else if (mode === 'phrases') qs = tirer(ph, Math.min(8, ph.length)).map(p => ({ type: ph.length >= 3 && Math.random() < .3 ? 'phrase-ecoute' : 'construire', m: p }));
  else {
    qs = tirer(mots, 6).map(m => ({ type: melanger(typesMot)[0], m }));
    tirer(ph, 4).forEach(p => qs.push({ type: 'construire', m: p }));
    qs = melanger(qs);
  }
  if (base.length < 4 && (mode === 'mots' || mode === 'ecoute')) qs = tirer(mots, 10).map(m => ({ type: melanger(typesMot)[0], m }));
  let i = 0, bons = 0;
  const f = ouvrirFeuille(`<div class="haut"><h2>Interro</h2><button class="fermer" data-fermer>×</button></div><div class="barre-progres"><i id="q-barre" style="width:0"></i></div><div class="question-zone" id="q-zone"></div>`);
  const zone = f.querySelector('#q-zone');
  const noter = (q, ok) => {
    const cible = (q.type === 'construire' || q.type === 'phrase-ecoute') ? S.phrases : S.mots;
    if (q.m.nouvelle && ok) garderPhrase(q.m.fr, q.m.pl, 'modele');
    const e = cible[q.m.pl]; if (e) e.force = Math.max(0, Math.min(5, (e.force || 0) + (ok ? 1 : -1)));
    if (ok) bons++; sauver();
  };
  const verdict = (q, ok, texte) => {
    noter(q, ok); parler(q.m.pl);
    const v = document.createElement('div'); v.className = 'verdict ' + (ok ? 'bon' : 'faux');
    v.innerHTML = `${ok ? 'Bravo ! 👏' : 'Pas tout à fait.'}<small>${texte}</small>${/\s/.test(q.m.pl.trim()) ? blocGloses(q.m.pl) : ''}`;
    remplirGloses(v);
    zone.appendChild(v);
    const b = document.createElement('div'); b.innerHTML = `<div style="height:14px"></div><button class="bouton ${ok ? 'vert' : 'plein'} large">${i < qs.length - 1 ? 'Continuer' : 'Voir mon score'}</button>`;
    zone.appendChild(b); b.querySelector('button').onclick = () => { i++; suivante(); };
    zone.scrollTop = zone.scrollHeight;
  };
  const qcm = (q, bonne, autres, champ) => {
    const choix = melanger([bonne].concat(autres));
    const r = document.createElement('div'); r.className = 'reponses';
    r.innerHTML = choix.map((c, k) => `<button class="reponse" data-k="${k}">${esc(c)}</button>`).join('');
    zone.appendChild(r);
    r.querySelectorAll('.reponse').forEach(b => b.onclick = () => {
      if (r.dataset.fini) return; r.dataset.fini = 1;
      const ok = choix[b.dataset.k] === bonne;
      b.classList.add(ok ? 'bon' : 'faux');
      r.querySelectorAll('.reponse').forEach(x => { if (choix[x.dataset.k] === bonne) x.classList.add('bon'); });
      verdict(q, ok, `${esc(q.m.pl)} = ${esc(q.m.fr)}`);
    });
  };
  const suivante = () => {
    f.querySelector('#q-barre').style.width = (100 * i / qs.length) + '%';
    if (i >= qs.length) return fin();
    const q = qs[i], m = q.m;
    zone.innerHTML = ''; zone.scrollTop = 0;
    const tete = document.createElement('div');
    if (q.type === 'fr-pl') {
      tete.innerHTML = `<div class="consigne-q">Comment dit-on en polonais ?</div><div class="enonce">${esc(m.fr)}</div>`;
      zone.appendChild(tete); qcm(q, m.pl, intrus(m, 'pl', 3));
    } else if (q.type === 'pl-fr') {
      tete.innerHTML = `<div class="consigne-q">Que veut dire ?</div><div class="enonce polonais">${esc(m.pl)}<button class="rond" id="q-son">${I.son}</button></div>`;
      zone.appendChild(tete); tete.querySelector('#q-son').onclick = () => parler(m.pl); parler(m.pl);
      qcm(q, m.fr, intrus(m, 'fr', 3));
    } else if (q.type === 'ecoute') {
      tete.innerHTML = `<div class="consigne-q">Écoute et trouve le sens</div><button class="grand-son" id="q-son">${I.son}</button>`;
      zone.appendChild(tete); tete.querySelector('#q-son').onclick = () => parler(m.pl); setTimeout(() => parler(m.pl), 250);
      qcm(q, m.fr, intrus(m, 'fr', 3));
    } else if (q.type === 'phrase-ecoute') {
      tete.innerHTML = `<div class="consigne-q">Écoute la phrase et trouve le sens</div><button class="grand-son" id="q-son">${I.son}</button>`;
      zone.appendChild(tete); tete.querySelector('#q-son').onclick = () => parler(m.pl); setTimeout(() => parler(m.pl), 250);
      qcm(q, m.fr, melanger(phrasesDispo().filter(p => p.fr !== m.fr).map(p => p.fr)).slice(0, 2));
    } else {
      // Construire la phrase avec les tuiles
      const morceaux = m.pl.split(/\s+/), ordre = melanger(morceaux.map((t, k) => k));
      if (morceaux.length > 1 && ordre.every((k, j) => k === j)) ordre.reverse();
      const pose = [];
      tete.innerHTML = `<div class="consigne-q">Construis la phrase en polonais</div><div class="enonce" style="font-size:24px">${esc(m.fr)}</div>
        <div class="tuiles reponse-zone" id="q-rep"></div><div class="tuiles" id="q-banque"></div><div style="height:18px"></div><button class="bouton plein large" id="q-verif" disabled>Vérifier</button>`;
      zone.appendChild(tete);
      const rep = tete.querySelector('#q-rep'), banque = tete.querySelector('#q-banque'), verif = tete.querySelector('#q-verif');
      const dessiner = () => {
        rep.innerHTML = pose.map((k, j) => `<button class="tuile" data-j="${j}">${esc(morceaux[k])}</button>`).join('');
        banque.innerHTML = ordre.map(k => `<button class="tuile ${pose.includes(k) ? 'vide-place' : ''}" data-k="${k}">${esc(morceaux[k])}</button>`).join('');
        rep.querySelectorAll('.tuile').forEach(b => b.onclick = () => { if (verif.dataset.fini) return; pose.splice(+b.dataset.j, 1); dessiner(); });
        banque.querySelectorAll('.tuile').forEach(b => b.onclick = () => { if (verif.dataset.fini) return; pose.push(+b.dataset.k); dessiner(); });
        verif.disabled = pose.length !== morceaux.length;
      };
      dessiner();
      verif.onclick = () => {
        verif.dataset.fini = 1; verif.remove();
        const ok = pose.map(k => morceaux[k]).join(' ') === m.pl;
        verdict(q, ok, `${esc(m.pl)}<br>${esc(m.fr)}`);
      };
    }
  };
  const fin = () => {
    const note = Math.round(100 * bons / qs.length);
    zone.innerHTML = `<div class="score"><div style="font-size:54px">${note >= 80 ? '🏆' : note >= 50 ? '💪' : '🌱'}</div><div class="gros">${bons} / ${qs.length}</div>
      <p>${note >= 80 ? 'Świetnie ! Excellent travail.' : note >= 50 ? 'Bien joué, continue comme ça.' : 'Chaque essai t’aide à retenir. On recommence ?'}</p></div>
      <button class="bouton plein large" id="q-encore">Encore une interro</button><div style="height:10px"></div><button class="bouton large" id="q-fin">Terminer</button>`;
    zone.querySelector('#q-encore').onclick = () => demarrerInterro(mode === 'mots' && seulement ? 'mots' : mode);
    zone.querySelector('#q-fin').onclick = () => { fermerFeuille(); afficher(); };
  };
  suivante();
}

afficher();

/* =========================================================
   5. DISCUTER : vraie conversation avec Claude (page dans l'appli Claude)
   ========================================================= */
const LIEN_CONVERSATION = 'https://claude.ai/artifact/3C65RNE8m7tQJRoT1oQ6Rv';
function vueConversation() {
  $('#ecran').innerHTML = entete('Discuter', 'Une vraie conversation avec Claude, en français ou en polonais.') +
    `<div class="bloc"><div class="carte-conv">
      <p><b>Claude vous répond en polonais</b>, avec la traduction en français qui s'affiche pendant qu'il écrit, le sens de chaque mot et la correction de vos phrases.</p>
      <p>Demandez aussi « comment on dit… » à tout moment.</p>
      <button class="bouton plein" id="ouvrir-conv" style="width:100%;margin-top:14px">Ouvrir la conversation</button>
      <p class="petit-txt">Elle s'ouvre dans l'appli Claude, avec votre compte : rien à installer.</p>
    </div></div>`;
  $('#ouvrir-conv').onclick = () => { if (N && N.ouvrirLien) N.ouvrirLien(LIEN_CONVERSATION); else location.href = LIEN_CONVERSATION; };
}