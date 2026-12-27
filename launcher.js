// Espace privé : le mot de passe est vérifié par le serveur. Rien de secret dans ce fichier.
{
const $ = s => document.querySelector(s), f = $('#entree'), mdp = $('#mdp'), info = $('#info'), entrer = $('#entrer'), voir = $('#voir');
const dire = t => { info.textContent = t; };
voir.onclick = () => { const v = mdp.type === 'password'; mdp.type = v ? 'text' : 'password'; voir.textContent = v ? 'Masquer' : 'Afficher'; voir.setAttribute('aria-pressed', v); mdp.focus(); };
mdp.oninput = () => { dire(''); mdp.removeAttribute('aria-invalid'); };
const ouvrir = r => {
  const o = $('#ouvert'), lien = o.querySelector('a'), bouton = o.querySelector('button');
  o.querySelector('h1').textContent = document.title = r.titre; o.querySelector('p').textContent = r.phrase;
  if (r.adresse && r.adresse.startsWith('https://')) { lien.href = r.adresse; lien.textContent = r.bouton; lien.hidden = false; o.querySelector('.etapes').hidden = false; }
  else { bouton.textContent = r.attente; bouton.hidden = false; }
  mdp.value = ''; f.hidden = true; o.hidden = false; o.querySelector('h1').focus();
};
f.onsubmit = async e => {
  e.preventDefault();
  if (!f.dataset.serveur) return dire("Cette page n'est pas encore ouverte.");
  dire(''); entrer.disabled = true; entrer.textContent = 'Vérification…';
  try {
    const rep = await fetch(f.dataset.serveur, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ motDePasse: mdp.value }), credentials: 'omit', signal: AbortSignal.timeout(20000) });
    const r = await rep.json().catch(() => ({}));
    if (rep.ok && r.ok) return ouvrir(r);
    if (rep.status === 429) dire(`Trop d'essais. Réessaie dans ${r.minutes} minute${r.minutes > 1 ? 's' : ''}.`);
    else if (rep.status === 401 || rep.status === 400) { mdp.setAttribute('aria-invalid', 'true'); dire('Mot de passe incorrect.' + (r.reste > 0 ? ` Encore ${r.reste} essai${r.reste > 1 ? 's' : ''}.` : r.reste === 0 ? ' Attends 15 minutes avant de réessayer.' : '')); mdp.select(); }
    else dire('Le serveur ne répond pas. Réessaie dans un instant.');
  } catch { dire('Le serveur ne répond pas. Vérifie ta connexion et réessaie.'); }
  finally { entrer.disabled = false; entrer.textContent = 'Entrer'; }
};
}
