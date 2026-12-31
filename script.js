'use strict';
// Les vidéos ne tournent que lorsqu'elles sont visibles, et jamais si l'appareil demande moins d'animations.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const visible = new Set();
const play = v => { if (!calm.matches) v.play().catch(() => {}); };

const watcher = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
  if (isIntersecting) { visible.add(target); play(target); }
  else { visible.delete(target); target.pause(); }
}), { threshold: 0.2 });
document.querySelectorAll('video').forEach(v => { v.controls = calm.matches; watcher.observe(v); });

// Boutons des robots : changent la vidéo et la phrase.
document.querySelectorAll('.picks').forEach(group => {
  const video = document.getElementById(group.dataset.for);
  const text = group.nextElementSibling;
  group.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    text.textContent = button.dataset.text;
    // Fondu : l'ancienne vidéo s'efface, la nouvelle apparaît dès qu'elle est prête.
    video.classList.add('fade');
    setTimeout(() => {
      video.poster = `video/${button.dataset.clip}.jpg`;
      video.src = `video/${button.dataset.clip}.mp4`;
      video.addEventListener('loadeddata', () => video.classList.remove('fade'), { once: true });
      video.addEventListener('error', () => video.classList.remove('fade'), { once: true });
      video.load();
      if (visible.has(video)) play(video);
    }, 220);
  });
});

// Onglets des jeux : en ouvrir un referme l'autre.
const tabs = document.querySelectorAll('.tab');
tabs.forEach(tab => tab.querySelector('button').addEventListener('click', () => {
  const open = !tab.classList.contains('open');
  tabs.forEach(t => {
    const on = t === tab && open;
    t.classList.toggle('open', on);
    t.querySelector('button').setAttribute('aria-expanded', String(on));
  });
}));

// Téléphone : ouvrir et fermer la colonne de gauche.
const header = document.querySelector('header');
const burger = document.querySelector('.burger');
const veil = document.querySelector('.veil');
function showMenu(on) {
  header.classList.toggle('show', on);
  burger.setAttribute('aria-expanded', String(on));
  burger.textContent = on ? 'Fermer' : 'Menu';
  veil.hidden = !on;
}
burger.addEventListener('click', () => showMenu(!header.classList.contains('show')));
veil.addEventListener('click', () => showMenu(false));
document.querySelector('.solo').addEventListener('click', () => showMenu(false));
header.addEventListener('click', event => { if (event.target.closest('a')) showMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('show')) { showMenu(false); burger.focus(); }
});

// Marque dans le menu la partie que l'on est en train de lire.
const links = [...document.querySelectorAll('.fold a')];
const targets = links.map(link => document.querySelector(link.hash));
function markCurrent() {
  let current = -1;
  targets.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
  if (document.getElementById('actualites').getBoundingClientRect().top < innerHeight * 0.4) current = -1;
  links.forEach((link, i) => i === current ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current'));
}
addEventListener('scroll', markCurrent, { passive: true });
markCurrent();
