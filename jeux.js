// Accueil des deux jeux : la ligne suit le défilement, la balle passe d'un côté à l'autre. Aucune bibliothèque.
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const scene = $('.scene'), piste = $('.piste'), tabs = [$('.m .tab'), $('.c .tab')], balles = [$('.m .balle'), $('.c .balle')], persos = [$('.m .perso'), $('.c .perso')];
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, souris = matchMedia('(hover:hover) and (pointer:fine)').matches;
const borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), entre = (y, a, b) => { const k = borne((y - a) / (b - a)); return k * k * (3 - 2 * k); };
// --- langues : se ferme au clic ailleurs et avec Échap
const d = $('.barre details'); addEventListener('click', e => { if (!d.contains(e.target)) d.open = false; }); addEventListener('keydown', e => { if (e.key === 'Escape') d.open = false; });

if (calme) for (const [i, a] of $$('.barre .o').entries()) a.href = $$('.tab')[1 - i].href;   // sans animation : le menu ouvre directement les pages
else {
  document.documentElement.classList.add('anime');
  const un = $('.acte.un'), deux = $('.acte.deux');
  let y = scrollY / scene.offsetHeight, survol = 0, penche = 0, force = null, f = .5, avant = 0, marche = false, H = 1, W = 1, debout = false, visible = true;
  const dernier = {}; const pose = (k, v) => { v = v.toFixed(4); if (dernier[k] !== v) { dernier[k] = v; scene.style.setProperty(k, v); } };
  // --- raquettes : mesurées une fois, puis calculées (pas de mesure pendant le défilement)
  let R = null;
  const place = (el, x, yy) => { let a = 0, b = 0, o = el; while (o && o !== scene) { a += o.offsetLeft; b += o.offsetTop; o = o.offsetParent; } const c = getComputedStyle(el).translate; if (c.startsWith('-50%')) a -= el.offsetWidth / 2; return [a + el.offsetWidth * x, b + el.offsetHeight * yy]; };
  const mesure = () => { H = scene.offsetHeight; W = scene.offsetWidth; debout = W <= H; rayon = balles[0].offsetWidth / 2; R = [place(persos[0], .84, .47), place(persos[1], .165, .15)]; lance(); };
  // --- la partie : la balle vole d'une raquette à l'autre
  let acte = -2; const liens = $$('.barre .o');
  let bt = 0, vers = 1, tour = 0, rayon = 20, cachee = null;
  // une balle dans chaque moitié, au même endroit : elle passe derrière les panneaux de verre
  const cache = c => { if (c !== cachee) { cachee = c; for (const b of balles) b.style.visibility = c ? 'hidden' : 'visible'; } };
  const DUREE = 1050;
  const volee = (t, h) => {
    if (!bt) bt = t + 900; const k = (t - bt) / DUREE; if (k < 0) { cache(true); return; }
    cache(h <= .02);
    const q = Math.min(1, k), A = R[vers ? 0 : 1], B = R[vers ? 1 : 0], arc = debout ? .05 * H : .2 * H;
    const x = A[0] + (B[0] - A[0]) * q + (debout ? Math.sin(q * Math.PI) * -.1 * W : 0), yy = A[1] + (B[1] - A[1]) * q - arc * 4 * q * (1 - q), r = rayon;
    tour += vers ? 7 : -7; const fin = ` rotate(${tour}deg) scale(${1 + .22 * Math.sin(q * Math.PI)})`;
    balles[0].style.transform = `translate3d(${x - r}px,${yy - r}px,0)` + fin; balles[1].style.transform = `translate3d(${x - r - (debout ? 0 : W / 2)}px,${yy - r - (debout ? H / 2 : 0)}px,0)` + fin;
    if (k >= .8) { const p = persos[vers ? 1 : 0]; if (p.dataset.k !== String(bt)) { p.dataset.k = bt; p.classList.remove('coup'); void p.offsetWidth; p.classList.add('coup'); } }
    if (k >= 1) { bt = t; vers = 1 - vers; }
  };
  const pas = t => {
    const dt = Math.min(50, t - avant || 16); avant = t;
    const but = scrollY / H, l = 1 - Math.exp(-dt / 70); y += (but - y) * l; if (Math.abs(but - y) < .0004) y = but;
    penche += (survol - penche) * (1 - Math.exp(-dt / 130));
    const h = 1 - entre(y, .1, .62), a = entre(y, .42, 1.35), b = entre(y, 2.5, 3.3), n = entre(y, 1.5, 1.95);
    let c = .5 + .5 * entre(y, .1, .95) - entre(y, 2.1, 3) + penche * h;
    if (force !== null) c = force;
    f += (c - f) * (force !== null ? 1 - Math.exp(-dt / 95) : 1);
    pose('--f', borne(f, 0, 1)); pose('--h', force !== null ? borne(1 - Math.abs(f - .5) * 1.6) * h : h); pose('--a', a); pose('--b', b); pose('--n', n);
    const ici = y > 2.6 ? 1 : y > .6 ? 0 : -1; if (ici !== acte) { acte = ici; liens.forEach((l, i) => i === ici ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); }
    un.classList.toggle('vu', a > .02 && y < 3.1); deux.classList.toggle('vu', b > .02);
    for (const e of [...tabs, $('.palet')]) e.style.visibility = h < .01 ? 'hidden' : '';
    if (h > .02) volee(t, h); else { cache(true); bt = 0; }
    if (visible && (h > .02 || y !== but || force !== null)) requestAnimationFrame(pas); else { marche = false; avant = 0; }
  };
  const lance = () => { if (!marche && visible) { marche = true; requestAnimationFrame(pas); } };
  addEventListener('scroll', lance, { passive: true }); addEventListener('resize', mesure);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; bt = 0; lance(); }).observe(scene);
  document.addEventListener('visibilitychange', () => { bt = 0; avant = 0; lance(); });
  // --- survol : le côté regardé prend un peu de place, le verre s'incline et s'éclaire
  if (souris) for (const [i, t] of tabs.entries()) {
    const v = t.querySelector('.carte');
        t.addEventListener('pointerleave', () => { survol = 0; v.style.setProperty('--rx', '0deg'); v.style.setProperty('--ry', '0deg'); });
    t.addEventListener('pointermove', e => { survol = i ? -.055 : .055; const r = v.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, z = (e.clientY - r.top) / r.height; v.style.setProperty('--x', x * 100 + '%'); v.style.setProperty('--y', z * 100 + '%'); v.style.setProperty('--ry', borne(x - .5, -.8, .8) * 9 + 'deg'); v.style.setProperty('--rx', borne(.5 - z, -.8, .8) * 7 + 'deg'); }, { passive: true });
  }
  // --- clic : le jeu choisi prend tout l'écran, puis la page s'ouvre
  for (const [i, t] of tabs.entries()) t.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault(); force = i ? 0 : 1; lance(); setTimeout(() => { location.href = t.href; }, 430);
  });
  addEventListener('pageshow', e => { if (e.persisted) { force = null; f = .5; lance(); } });
  mesure(); addEventListener('load', mesure);
}
}
