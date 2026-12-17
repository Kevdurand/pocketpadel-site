// Pocket Padel — la balle sur la vitre, la profondeur, le téléphone qui se redresse, les joueurs. Aucune bibliothèque.
{
const $ = s => document.querySelector(s), calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const haut = $('#haut'), vitre = $('#vitre'), balle = $('#balle'), heros = $('#heros'), onde = $('.onde'), plateau = $('.plateau');
// --- la balle : raquette -> vitre -> raquette
const ease = t => t, lerp = (a, b, t) => a + (b - a) * t;
let phase = 'va', t0 = 0, dur = 620, cible = null, demande = null, visible = true, tour = 0;
const point = () => {                                    // centre de la raquette et point d'impact, dans le plateau
  const P = plateau.getBoundingClientRect(), H = heros.getBoundingClientRect(), V = vitre.getBoundingClientRect(), k = cible || [.09, .16];
  return { r: [H.left - P.left + H.width * .165, H.top - P.top + H.height * .13], v: [V.left - P.left + V.width * k[0], V.top - P.top + V.height * k[1]], d: balle.offsetWidth, h: V.height };
};
const pose = (x, y, s, a, d) => balle.style.transform = `translate(${x - d / 2}px,${y - d / 2}px) scale(${s}) rotate(${a}deg)`;
const suivante = () => { const portrait = innerWidth < innerHeight; return portrait ? [.13 + Math.random() * .1, .12 + Math.random() * .16] : [.06 + Math.random() * .04, .1 + Math.random() * .2]; };
const impact = () => {
  onde.style.setProperty('--x', cible[0] * 100 + '%'); onde.style.setProperty('--y', cible[1] * 100 + '%');
  onde.classList.remove('go'); void onde.offsetWidth; onde.classList.add('go');
  vitre.animate([{ transform: 'perspective(1400px)' }, { transform: `perspective(1400px) rotateX(${(.5 - cible[1]) * -2.4}deg) rotateY(${(.5 - cible[0]) * 2.4}deg)`, offset: .2 }, { transform: 'perspective(1400px)' }], { duration: 700, easing: 'ease-out' });
};
const frappe = () => { heros.classList.remove('frappe'); void heros.offsetWidth; heros.classList.add('frappe'); };
const pas = t => {
  if (!visible) return;
  if (!t0) t0 = t;
  const k = Math.min(1, (t - t0) / dur), p = point(), va = phase === 'va', A = va ? p.r : p.v, B = va ? p.v : p.r;
  const x = lerp(A[0], B[0], k), arc = (va ? .16 : .34) * p.h * 4 * k * (1 - k), y = lerp(A[1], B[1], k) - arc;
  tour += va ? -9 : 6; pose(x, y, va ? lerp(1.12, .86, k) : lerp(.86, 1.12, k), tour, p.d);
  if (!va && k > .72 && !heros.dataset.a) { heros.dataset.a = 1; frappe(); }
  if (k === 1) {
    t0 = t;
    if (va) { impact(); phase = 'vient'; dur = 1050; }
    else { phase = 'va'; dur = 560; delete heros.dataset.a; cible = demande || suivante(); demande = null; }
  }
  requestAnimationFrame(pas);
};
cible = [.09, .16];
const fixe = () => { const p = point(); pose(p.v[0], p.v[1], .9, -20, p.d); };
vitre.addEventListener('pointerdown', e => {
  const V = vitre.getBoundingClientRect(), c = [(e.clientX - V.left) / V.width, (e.clientY - V.top) / V.height];
  if (calme) { cible = c; fixe(); return; }
  demande = c; if (phase === 'vient') dur = Math.min(dur, 700);
});
if (calme) { addEventListener('load', fixe); addEventListener('resize', fixe); fixe(); }
else {
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !visible) { visible = true; t0 = 0; requestAnimationFrame(pas); } visible = v; }).observe(haut);
  document.addEventListener('visibilitychange', () => { t0 = 0; });
  requestAnimationFrame(pas);
  // --- profondeur : souris sur ordinateur, défilement partout
  const couches = [...document.querySelectorAll('[data-p]')]; let mx = 0, my = 0, cx = 0, cy = 0, att = false;
  const prof = () => { cx += (mx - cx) * .08; cy += (my - cy) * .08; const s = Math.min(scrollY, innerHeight); for (const c of couches) { const f = +c.dataset.p; c.style.translate = `${-cx * f}px ${-cy * f * .6 - s * f * .004}px`; } if (Math.abs(mx - cx) + Math.abs(my - cy) > .002) requestAnimationFrame(prof); else att = false; };
  const go = () => { if (!att) { att = true; requestAnimationFrame(prof); } };
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { if (scrollY < innerHeight) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; go(); } }, { passive: true });
  // --- le téléphone se redresse quand on descend
  const tel = $('#tel'), red = () => { const r = tel.parentElement.getBoundingClientRect(), k = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * .72))), e = 1 - (1 - k) ** 2; tel.style.setProperty('--t', (1 - e) * 46 + 'deg'); tel.style.setProperty('--s', .82 + e * .18); tel.style.setProperty('--r', 130 - e * 150 + '%'); };
  addEventListener('scroll', () => { red(); go(); }, { passive: true }); addEventListener('resize', red); red();
}
// --- jour / nuit
for (const b of document.querySelectorAll('.choix button')) b.onclick = () => { $('#tel').classList.toggle('nuit', b.dataset.m === 'n'); for (const o of document.querySelectorAll('.choix button')) o.setAttribute('aria-pressed', o === b); };
// --- les joueurs
const pl = $('.plaque'); for (const b of document.querySelectorAll('.rang button')) b.onclick = () => { for (const o of document.querySelectorAll('.rang button')) o.setAttribute('aria-pressed', o === b); pl.children[0].textContent = b.dataset.n; pl.children[1].textContent = b.dataset.t; pl.classList.remove('ch'); void pl.offsetWidth; pl.classList.add('ch'); };
// --- langues : se ferme au clic ailleurs et avec Échap
const d = $('.barre details'); addEventListener('click', e => { if (!d.contains(e.target)) d.open = false; }); addEventListener('keydown', e => { if (e.key === 'Escape') d.open = false; });
}
