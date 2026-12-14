import { STORY } from './content.js?v=10';

const main = document.getElementById('story');
document.title = STORY.title;

// ---------------------------------------------------------------- helpers
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
// Only ever fed our own fixed markup, never the content file's text
function fromSVG(markup) {
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstChild;
}
function seeded(seed) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}
let uid = 0;

function tear(color, seed) {
  const r = seeded(seed);
  const pts = (base, amp) => {
    let d = `M0 40 L0 ${base}`;
    for (let x = 0; x <= 1200; x += 4 + r() * 9) d += ` L${x.toFixed(0)} ${(base + (r() - 0.5) * amp).toFixed(1)}`;
    return d + ' L1200 40 Z';
  };
  return fromSVG(`<svg class="tear" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
    <path d="${pts(22, 9)}" fill="#f8f0e0"/><path d="${pts(27, 7)}" fill="${color}"/></svg>`);
}

function roughen(node, seed, amp = 1.4) {
  const r = seeded(seed), p = [];
  for (let x = 0; x <= 100; x += 3 + r() * 4) p.push(`${x.toFixed(1)}% ${(r() * amp).toFixed(2)}%`);
  for (let y = 0; y <= 100; y += 4 + r() * 5) p.push(`${(100 - r() * amp * 0.6).toFixed(2)}% ${y.toFixed(1)}%`);
  for (let x = 100; x >= 0; x -= 3 + r() * 4) p.push(`${x.toFixed(1)}% ${(100 - r() * amp).toFixed(2)}%`);
  for (let y = 100; y >= 0; y -= 4 + r() * 5) p.push(`${(r() * amp * 0.6).toFixed(2)}% ${y.toFixed(1)}%`);
  node.style.clipPath = `polygon(${p.join(',')})`;
  return node;
}

// a ragged top edge only, like paper torn across
function tornTop(node, seed, amp = 14) {
  const r = seeded(seed), p = [];
  for (let x = 0; x <= 100; x += 1 + r() * 2.2) p.push(`${x.toFixed(1)}% ${(r() * amp + (Math.sin(x / 9) + 1) * amp * 0.6).toFixed(1)}%`);
  p.push('100% 100%', '0% 100%');
  node.style.clipPath = `polygon(${p.join(',')})`;
  return node;
}

// "Two years" -> swash T + serif capitals WO YEARS
function mixed(text, tag = 'span') {
  const t = el(tag, 'mixed');
  const s = text.trim();
  t.append(el('span', 'sw', s[0]), el('span', 'cp', s.slice(1)));
  t.setAttribute('aria-label', s);
  return t;
}

// a flower cut from an old print, placed by inline style
function flower(name, css) {
  const img = el('img', 'fl');
  img.src = `art/${name}.webp`; img.alt = ''; img.decoding = 'async'; img.loading = 'lazy';
  for (const [k, v] of Object.entries(css)) {
    if (k.startsWith('--')) img.style.setProperty(k, v); else img.style[k] = v;
  }
  return img;
}

// Where each print's stem was cut: the share of its width, from the left,
// at the bottom edge. Used to hide that end behind something.
const CUT = { 'rose-crimson': .494, 'rose-pink': .595, 'rose-violet': .561, 'lilac-curtis': .48, 'lilac-dufour': .34, iris: .67 };

// A flower hanging down from the top edge of its section. It swings from the
// cut end, which sits just above the edge, so the section clips it away.
function hang(name, css, up = '4vh') {
  const img = flower(name, css);
  img.classList.add('hang');
  img.style.setProperty('--c', CUT[name]);
  img.style.top = 'auto';
  img.style.bottom = `calc(100% + ${up})`;
  return img;
}

// Where two painted skies fade into each other there is no edge to hide a cut stem behind, so the
// flower above and the flower hanging below both grow in from just past the side of the screen at
// the join, like one bush whose root is out of view. X is where the stems end, off screen.
function joined(kind, name, side, X, w, extra = {}, up = '0px') {
  const c = side === 'left' ? CUT[name] : 1 - CUT[name];
  const pos = { [side]: `calc(${X} - ${c} * ${w})`, width: w, ...extra };
  const img = kind === 'hang' ? hang(name, pos, up) : flower(name, { ...pos, bottom: '0px' });
  img.classList.add('join');
  img.style.setProperty('--c', CUT[name]);
  return img;
}

const CORNER = (pos) => `<svg class="corner ${pos}" viewBox="0 0 64 64" aria-hidden="true">
  <path fill="url(#gold)" stroke="#6a4b17" stroke-width=".8" d="M2 2 H46 C38 5 31 10 28 17 C36 13 45 15 47 23 C40 20 33 22 30 28 C27 24 21 25 18 30 C17 23 12 21 6 24 C9 31 7 38 2 46 Z"/>
  <circle cx="14" cy="14" r="8" fill="url(#gold)" stroke="#5e4214" stroke-width="1.2"/><circle cx="14" cy="14" r="3.2" fill="#5e4214" opacity=".45"/></svg>`;

// ---------------------------------------------------------------- pictures
const PALETTES = [
  ['#3b2f22', '#b0843f', '#e6cf98', '#4e3b27'],
  ['#2b1d33', '#8c64a8', '#e3d2ef', '#3a2346'],
  ['#2b1d27', '#9a4d55', '#e8c0a6', '#3a2026'],
  ['#22301f', '#7b9656', '#d6d3a4', '#2b281c'],
  ['#33261a', '#c27b45', '#f0d6a8', '#47301d'],
  ['#241a30', '#6d5a9c', '#cfc4e6', '#2d2340'],
];
const ASPECTS = [4 / 5, 3 / 4, 1, 4 / 5, 5 / 4, 2 / 3];

function daub(i) {
  const [a, b, c, d] = PALETTES[i % PALETTES.length];
  const r = seeded(i + 3);
  const node = el('div', 'daub');
  node.style.background = [
    `radial-gradient(ellipse at ${20 + r() * 60}% ${20 + r() * 40}%, ${c} 0%, transparent 45%)`,
    `radial-gradient(ellipse at ${r() * 100}% ${50 + r() * 50}%, ${b} 0%, transparent 60%)`,
    `linear-gradient(${150 + r() * 60}deg, ${d}, ${a})`,
  ].join(',');
  node.append(el('b', null, `No. ${i + 1}`));
  return node;
}

// frame videos play only while on screen
const frameVideos = new IntersectionObserver((es) => {
  for (const e of es) e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
}, { threshold: 0.2 });
// A browser can only decode so many videos at once; past that the rest fail and
// stay dark. So a video only loads when it's near the screen and lets go once
// it's far away again; its still shows in the meantime.
const nearVideos = new IntersectionObserver((es) => {
  for (const e of es) {
    const v = e.target;
    if (e.isIntersecting) { if (!v.getAttribute('src')) { v.src = v.dataset.src; v.load(); } }
    else if (v.getAttribute('src')) { v.pause(); v.removeAttribute('src'); v.load(); }
  }
}, { rootMargin: '900px 0px' });
// the ?v= is bumped whenever the videos change, so no browser keeps a stale copy
function lazyVideo(v, src) { v.dataset.src = `${src}?v=2`; v.poster = posterOf(src); v.preload = 'metadata'; nearVideos.observe(v); }
const posterOf = (src) => small(src.replace(/\.(mp4|mov|m4v|webm)(?=[?#]|$)/i, '.poster.jpg'));
// Every photo has a light copy in photos/sm (about 120 KB instead of 1 MB). It shows
// first, so a frame is never empty on a slow connection; once a photo is on screen
// the full-quality original loads behind it and takes its place.
function small(src) { return /^photos\/[^/]+\.jpe?g$/i.test(src) ? src.replace('photos/', 'photos/sm/') : src; }
const sharpen = new IntersectionObserver((es) => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    const img = e.target; sharpen.unobserve(img);
    const full = new Image(); full.src = img.dataset.full;
    full.decode().then(() => { img.src = img.dataset.full; }).catch(() => {});
  }
}, { rootMargin: '150px 0px' });
function quickImg(img, src) {
  img.src = small(src);
  if (img.src.endsWith(src)) return;
  img.dataset.full = src; sharpen.observe(img);
}
const isVideo = (src) => /\.(mp4|mov|m4v|webm)(\?|#|$)/i.test(src);

function art(m, i, onAspect) {
  const box = el('div', 'art');
  if (m.media && m.media.length) {
    // a little slideshow: each photo stays a few seconds, each video plays through once
    box.classList.add('slides');
    // an item is a path, or { src, caption } when that picture has its own line
    const list = m.media.map((x) => (typeof x === 'string' ? { src: x } : x));
    box._caption = (j) => list[j].caption || m.caption || '';
    const items = list.map(({ src }) => {
      if (isVideo(src)) {
        const v = el('video');
        lazyVideo(v, src); v.muted = true; v.playsInline = true;
        for (const a of ['muted', 'playsinline']) v.setAttribute(a, '');
        return v;
      }
      const img = el('img'); img.loading = 'lazy'; quickImg(img, src); img.alt = m.caption || ''; img.decoding = 'async';
      return img;
    });
    box.append(...items);
    // photo-only frames flick at the hero's pace; frames with videos go a little slower
    const quick = !m.hold && !list.some(({ src }) => /\.(mp4|mov|webm)$/i.test(src));
    const flickMs = Math.max(120, (STORY.slideshow?.speed || 0.35) * 1000);
    if (quick) box.classList.add('flick');
    let at = 0, timer = 0, live = false;
    const play = () => {
      clearTimeout(timer);
      items.forEach((x, j) => x.classList.toggle('on', j === at));
      box.dispatchEvent(new CustomEvent('slide', { detail: at }));
      const cur = items[at];
      const next = () => { if (!live) return; at = (at + 1) % items.length; play(); };
      if (!live) return;
      if (cur.tagName === 'VIDEO') {
        cur.currentTime = 0;
        cur.onended = next;
        cur.play().catch(() => { timer = setTimeout(next, 4000); });
        timer = setTimeout(next, m.hold ? 12000 : 20000); // never stick on a video
      } else timer = setTimeout(next, m.hold || (quick ? flickMs : 1600));
    };
    items[0].classList.add('on');
    new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      items.forEach((x) => x.tagName === 'VIDEO' && x !== items[at] && x.pause());
      if (live) play(); else { clearTimeout(timer); const c = items[at]; if (c.tagName === 'VIDEO') c.pause(); }
    }, { threshold: 0.3 }).observe(box);
    box._src = () => list[at].src;
    box._at = () => at;
    onAspect && onAspect(3 / 4, box);
  } else if (m.src && isVideo(m.src)) {
    // videos play silently on a loop inside the frame; tapping opens them with sound
    const v = el('video');
    lazyVideo(v, m.src); v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
    for (const a of ['muted', 'playsinline', 'autoplay', 'loop']) v.setAttribute(a, '');
    v.setAttribute('aria-label', m.caption || 'Video');
    v.onloadedmetadata = () => onAspect && onAspect(v.videoWidth / v.videoHeight, box);
    frameVideos.observe(v);
    box.append(v);
    box.classList.add('is-video');
  } else if (m.src) {
    const img = el('img');
    img.alt = m.caption || ''; img.loading = 'lazy'; img.decoding = 'async';
    img.onload = () => onAspect && onAspect(img.naturalWidth / img.naturalHeight, box);
    quickImg(img, m.src);
    box.append(img);
  } else {
    box.append(daub(i));
    onAspect && onAspect(ASPECTS[i % ASPECTS.length], box);
  }
  return box;
}

function gilt(m, i, { onAspect, zoom = true, ornate = true } = {}) {
  const g = el(zoom ? 'button' : 'div', 'gilt');
  if (zoom) { g.setAttribute('aria-label', m.caption || 'Open photo'); g.onclick = () => { const a = g.querySelector('.art'); openLightbox(m.media ? { ...m, src: a._src(), caption: a._caption(a._at()) } : m, i); }; }
  g.append(art(m, i, onAspect));
  if (ornate) for (const c of ['tl', 'tr', 'bl', 'br']) g.append(fromSVG(CORNER(c)));
  return g;
}

function petals(n, seed) {
  const box = el('div', 'petals');
  const r = seeded(seed);
  const tones = [['#e3d0f2', '#b58fd3', '#7d4f9e'], ['#d9b6ea', '#9b62bf', '#5e2a78'], ['#e8a0b4', '#b03a5e', '#6e1531']];
  for (let k = 0; k < n; k++) {
    const id = `pg${uid++}`;
    const [c1, c2, c3] = tones[k % 3 === 2 && r() > 0.5 ? 2 : k % 2];
    const p = fromSVG(`<div class="petal"><svg viewBox="0 0 24 34" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".6" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient></defs>
      <path d="M12 0 C 22 7, 25 22, 12 34 C 1 23, 1 8, 12 0 Z" fill="url(#${id})"/></svg></div>`);
    p.style.left = `${r() * 100}%`;
    p.style.setProperty('--s', `${15 + r() * 18}px`);
    p.style.setProperty('--d', `${11 + r() * 10}s`);
    p.style.setProperty('--delay', `${-r() * 20}s`);
    p.style.setProperty('--r', `${120 + r() * 300}deg`);
    box.append(p);
  }
  return box;
}

function seal(text, seed) {
  const s = el('div', 'seal');
  const r = seeded(seed), p = [];
  for (let a = 0; a < 360; a += 9) {
    const rad = 47 + r() * 3.5, t = (a * Math.PI) / 180;
    p.push(`${(50 + Math.cos(t) * rad).toFixed(1)}% ${(50 + Math.sin(t) * rad).toFixed(1)}%`);
  }
  s.style.clipPath = `polygon(${p.join(',')})`;
  s.append(el('span', null, text));
  return s;
}

// ---------------------------------------------------------------- music
const songs = (STORY.songs || []).filter((s) => s.src);
const audio = new Audio();
audio.preload = 'auto';
document.body.append(audio);
let songIdx = 0, fadeTimer = null;
const player = el('div', 'player');
const disc = el('div', 'disc');
const meta = el('div', 'meta');
const songT = el('span', 't'), songA = el('span', 'a');
meta.append(songT, songA);
const pp = el('button', 'pp');
pp.setAttribute('aria-label', 'Pause the song');
const PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" fill="currentColor"/><rect x="9.5" y="2" width="3.5" height="12" fill="currentColor"/></svg>';
const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2 L14 8 L4 14 Z" fill="currentColor"/></svg>';
pp.append(fromSVG(PAUSE));
player.append(disc, meta, pp);
document.body.append(player);

function loadSong(i) {
  const s = songs[i];
  songIdx = i;
  audio.src = s.start ? `${s.src}#t=${s.start}` : s.src;
  songT.textContent = s.title || ''; songA.textContent = s.artist || '';
  audio.addEventListener('loadedmetadata', () => { audio.currentTime = s.start || 0; }, { once: true });
}
function fadeIn() {
  clearInterval(fadeTimer);
  audio.volume = 0;
  fadeTimer = setInterval(() => {
    audio.volume = Math.min(1, audio.volume + 0.04);
    if (audio.volume >= 1) clearInterval(fadeTimer);
  }, 100);
}
let userPaused = false;
function playMusic() {
  if (!songs.length || userPaused) return Promise.resolve();
  if (!audio.src) loadSong(0);
  player.classList.add('on');
  if (audio.paused) audio.volume = 0;
  return audio.play().then(fadeIn);
}
// Try to start the song as soon as the page loads. Browsers often refuse sound
// until the visitor touches the page, so the first tap, click or key starts it.
const kick = () => playMusic().then(() => KICKS.forEach((e) => removeEventListener(e, kick, true))).catch(() => {});
const KICKS = ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'];
// Safari: treat the song as real playback, so the sound effects and the song share
// the speaker and the iPad plays it even with the ring switch set to silent
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }
// if the tab was hidden and the song got paused by the system, pick it back up
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && audio.paused && !userPaused && !songWasOn && audio.src) audio.play().catch(() => {});
});
if (songs.length) {
  KICKS.forEach((e) => addEventListener(e, kick, true));
  playMusic().catch(() => {});
}
function toggleMusic(e) {
  e && e.stopPropagation();
  if (audio.paused) { userPaused = false; playMusic().catch(() => {}); } else { userPaused = true; audio.pause(); }
}
audio.addEventListener('play', () => { player.classList.add('playing'); pp.replaceChildren(fromSVG(PAUSE)); pp.setAttribute('aria-label', 'Pause the song'); });
audio.addEventListener('pause', () => { player.classList.remove('playing'); pp.replaceChildren(fromSVG(PLAY)); pp.setAttribute('aria-label', 'Play the song'); });
audio.addEventListener('ended', () => { loadSong((songIdx + 1) % songs.length); playMusic().catch(() => {}); });
pp.onclick = toggleMusic;

// ---------------------------------------------------------------- loader
const loader = el('div', 'loader grain');
const marquee = el('div', 'marquee');
for (let k = 0; k < 6; k++) marquee.append(el('span', null, STORY.title));
const center = el('div', 'center');
const loaderFrame = el('div', 'gilt');
const cloudsArt = el('div', 'art');
const cloudImg = el('img'); cloudImg.src = small(STORY.introPhoto || 'art/clouds-lilac.jpg'); cloudImg.alt = '';
cloudsArt.append(cloudImg);
loaderFrame.append(cloudsArt);
for (const c of ['tl', 'tr', 'bl', 'br']) loaderFrame.append(fromSVG(CORNER(c)));
const begin = el('button', 'begin');
begin.setAttribute('aria-label', 'Open');
const openLine = el('span', 'open-line');
// each word fades in on its own
(STORY.openLabel || 'Some flames never fade.').split(' ').forEach((w, k) => {
  const sp = el('span', null, w); sp.style.setProperty('--k', k); openLine.append(sp, document.createTextNode(' '));
  const words = (STORY.openLabel || 'Some flames never fade.').split(' ').length;
  sp.style.setProperty('--m', Math.abs(k - (words - 1) / 2));
});
begin.append(openLine);
center.append(loaderFrame, begin);
loader.append(marquee, center);
document.body.append(loader);

// ---------------------------------------------------------------- the sound of a card being flicked away
// Made on the spot from filtered noise, so there is no file to load.
let actx;
function rustle() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime, dur = 0.42, n = Math.floor(actx.sampleRate * dur);
    const buf = actx.createBuffer(1, n, actx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const p = i / n;
      // a swish that swells and fades, with the odd crackle of paper fibre
      const swell = Math.sin(Math.PI * Math.min(1, p * 1.6)) * Math.pow(1 - p, 0.8);
      const crackle = Math.random() < 0.012 ? (Math.random() * 2 - 1) * 1.4 : 0;
      d[i] = ((Math.random() * 2 - 1) * 0.55 + crackle) * swell;
    }
    const src = actx.createBufferSource(); src.buffer = buf;
    src.playbackRate.value = 0.9 + Math.random() * 0.25;
    const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700;
    const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.6;
    bp.frequency.setValueAtTime(4200, t0); bp.frequency.exponentialRampToValueAtTime(1600, t0 + dur);
    const g = actx.createGain(); g.gain.value = 0.55;
    src.connect(hp).connect(bp).connect(g).connect(actx.destination);
    src.start();
  } catch (e) { /* no sound, no harm */ }
}

// A nib scratching paper: one looping hiss, opened for a moment on every letter.
function sfx() {
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; } catch (e) { return null; }
}
function noiseBuffer(a, secs) {
  const n = Math.floor(a.sampleRate * secs), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}
let pen = null;
function penStart() {
  const a = sfx(); if (!a || pen) return;
  const src = a.createBufferSource(); src.buffer = noiseBuffer(a, 2); src.loop = true;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3800; bp.Q.value = 1.1;
  const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1500;
  const g = a.createGain(); g.gain.value = 0;
  src.connect(hp).connect(bp).connect(g).connect(a.destination);
  src.start();
  pen = { a, g, bp, src };
}
function penStroke() {
  if (!pen) return;
  const t = pen.a.currentTime;
  pen.bp.frequency.setTargetAtTime(2800 + Math.random() * 2600, t, 0.01);
  pen.g.gain.cancelScheduledValues(t);
  pen.g.gain.setTargetAtTime(0.07 + Math.random() * 0.05, t, 0.006);
  pen.g.gain.setTargetAtTime(0, t + 0.035, 0.03);
}
function penStop() {
  if (!pen) return;
  const p = pen; pen = null;
  p.g.gain.setTargetAtTime(0, p.a.currentTime, 0.05);
  setTimeout(() => { try { p.src.stop(); } catch (e) { /* already stopped */ } }, 400);
}
// The envelope: the wax seal cracks, then the flap and card slide on paper.
// fire catching on the words: a soft whoosh, then a crackling roar that swells with the burn and dies down
function flameSound(catchAt) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime, dur = 4.6, sr = actx.sampleRate, n = Math.floor(sr * dur);
    const buf = actx.createBuffer(1, n, sr), d = buf.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < n; i++) {
      brown = (brown + (Math.random() * 2 - 1) * 0.02) / 1.02; // deep rumble of the flame
      const crack = Math.random() < 0.0016 ? (Math.random() * 2 - 1) * (0.6 + Math.random()) : 0; // pops and snaps
      d[i] = brown * 3.2 + (Math.random() * 2 - 1) * 0.12 + crack;
    }
    const src = actx.createBufferSource(); src.buffer = buf;
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.7;
    const c = t0 + catchAt;
    lp.frequency.setValueAtTime(500, t0);
    lp.frequency.linearRampToValueAtTime(1100, c);
    lp.frequency.exponentialRampToValueAtTime(3800, c + 0.5);
    lp.frequency.exponentialRampToValueAtTime(900, t0 + dur);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.8);     // the words warm and hiss
    g.gain.exponentialRampToValueAtTime(0.16, c);
    g.gain.exponentialRampToValueAtTime(0.55, c + 0.35);     // whoosh as the page catches
    g.gain.exponentialRampToValueAtTime(0.32, c + 1.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(lp).connect(g).connect(actx.destination);
    src.start(t0);
  } catch (e) { /* no sound, no harm */ }
}
function envelopeSound() {
  const a = sfx(); if (!a) return;
  const t = a.currentTime;
  for (const [at, f, v] of [[0, 1800, 0.5], [0.035, 1200, 0.35], [0.07, 2400, 0.2]]) {
    const src = a.createBufferSource(); src.buffer = noiseBuffer(a, 0.05);
    const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 2;
    const g = a.createGain(); g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.001, t + at + 0.045);
    src.connect(bp).connect(g).connect(a.destination); src.start(t + at);
  }
  setTimeout(rustle, 140);
  setTimeout(rustle, 520);
}

// ---------------------------------------------------------------- intro cards, tapped through before the page burns open
const cards = STORY.intro || [];
if (cards.length && !new URLSearchParams(location.search).has('open')) {
  loader.classList.add('carding');
  const deck = el('div', 'deck');
  const hint = el('div', 'deck-hint caps', 'Tap to continue');
  // first card on top; the rest sit in a loose pile underneath
  const els = cards.map((c, k) => {
    const card = roughen(el('button', 'icard torn'), 700 + k, 1.2);
    card.setAttribute('aria-label', [c.big, c.small].filter(Boolean).join(' '));
    card.append(el('span', 'big', c.big || ''));
    if (c.small) card.append(el('span', 'small', c.small));
    card.style.setProperty('--tilt', `${[-2.5, 2, -1, 3, -3][k % 5]}deg`);
    card.style.zIndex = cards.length - k;
    return card;
  });
  deck.append(...els);
  const dots = el('div', 'deck-dots');
  cards.forEach(() => dots.append(el('i')));
  const mark = (k) => [...dots.children].forEach((d, j) => d.classList.toggle('on', j === k));
  mark(0);
  loader.append(deck, dots, hint,
    flower('rose-violet', { right: '-6vw', bottom: '-8vh', width: 'clamp(180px, 24vw, 380px)', '--r0': '-6deg', '--r1': '-2deg' }),
    hang('lilac-dufour', { left: '-2vw', width: 'clamp(170px, 22vw, 340px)', '--r0': '-12deg', '--r1': '-6deg', '--sw': '8s' }));
  let at = 0, busy = false;
  const next = () => {
    if (busy) return;
    busy = true;
    const card = els[at];
    rustle();
    card.classList.add('away');
    card.style.setProperty('--fly', at % 2 ? '1' : '-1');
    at++;
    if (at < els.length) {
      mark(at);
      els[at].classList.add('top');
      setTimeout(() => { busy = false; }, 450);
    } else {
      loader.classList.remove('carding');
      loader.classList.add('dealt');
      playMusic().catch(() => {});
      setTimeout(ignite, 1100);
      setTimeout(() => { deck.remove(); dots.remove(); hint.remove(); }, 900);
    }
  };
  els[0].classList.add('top');
  deck.addEventListener('click', next);
  addEventListener('keydown', (e) => { if (loader.classList.contains('carding') && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight')) { e.preventDefault(); next(); } });
}
const light = el('div', 'light');
loader.append(light);
const plumRGB = [0x4b, 0x1f, 0x52];
// a smooth, cloudy noise for the ragged edge of the burn
function noiseField(w, h, cell, seed) {
  const r = seeded(seed), gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2;
  const g = new Float32Array(gw * gh).map(() => r());
  const out = new Float32Array(w * h);
  const sm = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const fx = x / cell, fy = y / cell, ix = fx | 0, iy = fy | 0, tx = sm(fx - ix), ty = sm(fy - iy);
    const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
    out[y * w + x] = (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * ty;
  }
  return out;
}
function burnOpen(ox, oy, box) {
  const S = 3, W = Math.ceil(innerWidth / S), H = Math.ceil(innerHeight / S);
  const cv = el('canvas', 'burn');
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  // the screen as it looks lit by the match, so the hand-over can't be seen
  const far = Math.max(Math.hypot(ox, oy), Math.hypot(innerWidth - ox, oy), Math.hypot(ox, innerHeight - oy), Math.hypot(innerWidth - ox, innerHeight - oy));
  x.fillStyle = `rgb(${plumRGB})`; x.fillRect(0, 0, W, H);
  const base = x.getImageData(0, 0, W, H), px = new Uint8ClampedArray(base.data);
  const n1 = noiseField(W, H, 38, 11), n2 = noiseField(W, H, 9, 12);
  const F = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
    const k = y * W + i;
    // distance from the line of words (or from a point, if there is no line)
    const px_ = i * S, py_ = y * S;
    const d = box ? Math.hypot(Math.max(box.left - px_, 0, px_ - box.right), Math.max(box.top - py_, 0, py_ - box.bottom)) : Math.hypot(px_ - ox, py_ - oy);
    const rough = Math.min(1, d / (far * 0.12));             // the edge starts clean along the words, then gets ragged
    F[k] = d / far + ((n1[k] - 0.5) * 0.34 + (n2[k] - 0.5) * 0.08) * rough;
  }
  loader.append(cv);
  loader.classList.add('burning');
  const img = x.createImageData(W, H), d = img.data;
  const t0 = performance.now(), DUR = 2800;
  const mix = (a, b, t) => a + (b - a) * t;
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / DUR);
    const T = Math.pow(p, 1.5) * 1.4 - 0.02;
    for (let k = 0, j = 0; k < F.length; k++, j += 4) {
      const e = F[k] - T;
      let r = px[j], g = px[j + 1], b = px[j + 2], a = 255;
      if (e < -0.02) a = 0;                                     // burnt through
      else if (e < 0.008) {                                     // the glowing rim
        const t = (e + 0.02) / 0.028;
        r = 255; g = mix(120, 214, t); b = mix(30, 120, t); a = Math.round(255 * Math.min(1, t * 1.6));
      } else if (e < 0.045) {                                   // charred
        const t = (e - 0.008) / 0.037;
        r = mix(30, 70, t); g = mix(10, 22, t); b = mix(8, 26, t);
      } else if (e < 0.11) {                                    // scorched toward the plum
        const t = (e - 0.045) / 0.065;
        r = mix(70, r, t); g = mix(22, g, t); b = mix(26, b, t);
      }
      d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = a;
    }
    x.putImageData(img, 0, 0);
    if (p < 1) requestAnimationFrame(tick);
    else { loader.classList.add('gone'); setTimeout(() => cv.remove(), 1200); }
  };
  requestAnimationFrame(tick);
}
// The opening frame glides to where the hero's frame sits and takes its place;
// then the title, flowers and the rest gather round it.
function flyHome() {
  const to = heroFrame.querySelector('.gilt').getBoundingClientRect();
  const from = loaderFrame.getBoundingClientRect();
  loaderFrame.style.transformOrigin = '0 0';
  loaderFrame.style.transition = 'translate 1.1s cubic-bezier(.6, 0, .2, 1), scale 1.1s cubic-bezier(.6, 0, .2, 1)';
  loaderFrame.style.translate = `${to.left - from.left}px ${to.top - from.top}px`;
  loaderFrame.style.scale = `${to.width / from.width}`;
  setTimeout(() => {
    hero.classList.add('met');
    loaderFrame.style.visibility = 'hidden';
  }, 1150);
}
let struck = false;
// the line writes itself in, then a flame catches at its end
function ignite() {
  if (struck) return;
  struck = true;
  playMusic().catch(() => {});
  begin.classList.add('said');
  setTimeout(light_up, matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 2300);
}
begin.onclick = ignite;
function light_up() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = openLine.getBoundingClientRect();
  const ox = f.left + f.width / 2, oy = f.top + f.height * 0.6;
  // the words glow like embers from the middle out, then the burn starts along them
  begin.classList.add('heat');
  if (!calm) flameSound(2);
  setTimeout(() => {
    document.body.classList.remove('sealed');
    scrollTo(0, 0);
    if (calm) { loader.classList.add('gone'); hero.classList.add('met'); return; }
    const box = { left: f.left + f.height * 0.2, right: f.right - f.height * 0.2, top: f.top + f.height * 0.35, bottom: f.bottom - f.height * 0.3 };
    burnOpen(ox, oy, box);
    begin.classList.add('ash');
    setTimeout(flyHome, 900);
  }, calm ? 600 : 2000);
};

// ---------------------------------------------------------------- rooms
const moments = STORY.moments || [];
const rooms = [];
moments.forEach((m, i) => {
  if (m.chapter || !rooms.length) rooms.push({ title: m.chapter || '', note: m.chapterNote || '', rows: m.rows, items: [] });
  rooms[rooms.length - 1].items.push({ m, i });
});

// ---------------------------------------------------------------- hero
const hero = el('header', 'hero grain');
const nav = el('nav', 'nav caps');
const left = el('div', 'side');
rooms.slice(0, 2).forEach((room, r) => { const a = el('a', null, room.title || `Room ${r + 1}`); a.href = `#room-${r + 1}`; left.append(a); });
const right = el('div', 'side r');
const toQ = el('a', null, 'Questions'); toQ.href = '#ask-1';
const toL = el('a', null, 'The letter'); toL.href = '#letter';
right.append(toQ, toL);
const mid = el('span', 'mid', STORY.names || STORY.title);
mid.style.textTransform = 'none';
nav.append(left, mid, right);

const stage = el('div', 'stage');
const kicker = el('div', 'kicker', STORY.opening || '');
const heroFrame = el('div', 'frame-wrap');
const show = [...new Set([STORY.introPhoto, ...((STORY.slideshow && STORY.slideshow.photos) || [])].filter(Boolean))];
if (show.length) {
  // a flipbook of photos in the first frame
  const g = gilt({}, 0, { zoom: false });
  const box = g.querySelector('.art');
  box.replaceChildren();
  box.classList.add('flick');
  const pics = show.map((src, k) => { const im = el('img'); im.src = small(src); im.alt = ''; im.decoding = 'async'; if (k) im.loading = 'eager'; box.append(im); return im; });
  let at = 0, timer = 0;
  pics[0].classList.add('on');
  // decode every photo up front, so no photo flashes empty the first time round
  let ready = false;
  Promise.all(pics.map((p) => (p.decode ? p.decode().catch(() => {}) : null))).then(() => { ready = true; });
  const step = () => { if (!ready || !hero.classList.contains('met')) return; pics[at].classList.remove('on'); at = (at + 1) % pics.length; pics[at].classList.add('on'); };
  const ms = Math.max(120, (STORY.slideshow.speed || 0.35) * 1000);
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting) timer = setInterval(step, ms);
  }).observe(box);
  heroFrame.append(g);
} else {
  heroFrame.append(gilt(STORY.cover ? { src: STORY.cover, caption: STORY.title } : moments[0] || {}, 0));
}
const title = mixed(STORY.title, 'h1');
const sideInfo = el('div', 'side-info');
sideInfo.append(el('span', 'datebox', STORY.dates));
stage.append(kicker, heroFrame, title, sideInfo);
const strip = tornTop(el('div', 'cloud-strip'), 3, 16);
hero.append(nav, stage, strip,
  flower('lilac-dufour', { left: '-5vw', bottom: '-7vh', width: 'clamp(200px, 30vw, 480px)', '--r0': '4deg', '--r1': '8deg' }),
  flower('rose-violet', { right: '-4vw', bottom: '-9vh', width: 'clamp(190px, 27vw, 440px)', '--r0': '-8deg', '--r1': '-4deg', '--sw': '8s' }),
  // roses and lilacs alternate corners: rose over lilac on the left, lilac over rose on the right
  hang('rose-pink', { left: '-1vw', width: 'clamp(160px, 22vw, 360px)', '--r0': '-12deg', '--r1': '-6deg' }),
  hang('lilac-curtis', { right: '1vw', width: 'clamp(150px, 20vw, 320px)', '--r0': '6deg', '--r1': '12deg', '--sw': '9s' }),
  petals(12, 2));
main.append(hero);

// ---------------------------------------------------------------- questions
// She writes her answers. They're kept on her device as she goes and sent to
// you together at the end (see `answers` in content.js).
const QUIZ = STORY.quiz || null;
const SAVE = 'two-years-answers';
const saved = JSON.parse(localStorage.getItem(SAVE) || '{}');
const keep = () => localStorage.setItem(SAVE, JSON.stringify(saved));
// Her answers stay on her iPad as she goes; at the end she sends them all to you in one email.
localStorage.removeItem(SAVE + '-outbox'); // from an earlier version that sent each answer
const SENT = SAVE + '-sent';
function sendAll(qs) {
  const key = STORY.answers && STORY.answers.web3formsKey;
  if (!key) return Promise.reject(new Error('no key'));
  const lines = qs.map((q, j) => `${j + 1}. ${q.ask}\n${saved[j] || '(no answer)'}`);
  const fields = {};
  qs.forEach((q, j) => { fields[`${j + 1}. ${q.ask}`] = saved[j] || '(no answer)'; });
  return fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: key, subject: 'New answers', from_name: STORY.title || 'Two years', ...fields, message: lines.join('\n\n') }),
  }).then((r) => r.json()).then((j) => { if (!j.success) throw new Error(j.message || 'not sent'); localStorage.setItem(SENT, '1'); });
}

function quizSection() {
  const qs = QUIZ.list || [];
  const s = el('section', 'ask');
  s.id = 'ask-1';
  const wrap = el('div', 'quiz rv');
  // the questions still to come lie underneath as a little pile of papers
  const pile = [0, 1, 2].map((k) => el('div', `ticket sheet s${k}`));
  const t = el('div', 'ticket');
  const slip = roughen(el('div', 'slip torn'), 77, 1.8);
  wrap.append(...pile.slice().reverse(), t, slip);
  let at = qs.findIndex((_, k) => saved[k] == null);
  if (at < 0) at = qs.length;
  const left = (k) => Math.max(0, Math.min(3, qs.length - k - 1));
  function show(k) {
    pile.forEach((p, j) => p.classList.toggle('on', j < left(k)));
    t.classList.remove('swap', 'leaving'); void t.offsetWidth; t.classList.add('swap');
    slip.classList.remove('on');
    t.replaceChildren();
    const stamp = el('div', 'stamp');
    if (k >= qs.length) {
      t.append(el('div', 'caps bracket', `${qs.length} of ${qs.length}`), el('h3', null, QUIZ.done || 'All answered.'));
      const note = el('p', 'q-sent');
      if (localStorage.getItem(SENT)) note.textContent = 'Sent ❤️';
      else {
        const go = el('button', 'q-btn', 'Send my answers');
        go.onclick = () => {
          go.disabled = true; go.textContent = 'Sending…'; note.textContent = '';
          sendAll(qs).then(() => { go.remove(); note.textContent = 'Sent ❤️'; })
            .catch(() => { go.disabled = false; go.textContent = 'Try again'; note.textContent = 'It didn’t send. Check your internet, then tap again.'; });
        };
        t.append(go);
      }
      t.append(note);
      const back = el('button', 'q-link caps', 'Read my answers again');
      back.onclick = () => show(0);
      t.append(back);
      return;
    }
    const q = qs[k];
    const box = el('textarea', 'q-input');
    box.rows = 3;
    box.placeholder = 'Write it here';
    box.setAttribute('aria-label', q.ask);
    const hint = el('p', 'q-hint');
    const go = el('button', 'q-btn', saved[k] != null ? 'Next' : 'Answer');
    t.append(el('div', 'caps bracket', `Question ${k + 1} of ${qs.length}`), el('h3', null, q.ask), box, hint, go, stamp);
    if (saved[k] != null) { box.value = saved[k]; box.readOnly = true; }
    box.oninput = () => { hint.textContent = ''; };
    // the answered paper is pulled off the top of the pile, and the next one is under it
    const next = () => {
      rustle();
      slip.classList.remove('on');
      t.classList.add('leaving');
      setTimeout(() => show(k + 1), 520);
    };
    go.onclick = () => {
      if (box.readOnly) return next();
      const a = box.value.trim();
      if (!a) { hint.textContent = 'Write something first, my love.'; box.focus(); return; }
      saved[k] = a; keep();
      box.readOnly = true;
      go.disabled = true;
      // a question with a `failed` line gets its red slip first; every other answer moves straight on
      if (q.failed) {
        stamp.textContent = 'Wrong';
        stamp.classList.add('on');
        slip.replaceChildren(el('div', 'caps', q.failedTitle || 'You failed'), el('p', null, q.failed));
        setTimeout(() => slip.classList.add('on'), 300);
        setTimeout(next, 3600);
      } else next();
    };
    if (saved[k] == null) setTimeout(() => { if (t.getBoundingClientRect().top < innerHeight && !matchMedia('(pointer: coarse)').matches) box.focus({ preventScroll: true }); }, 50);
  }
  show(at);
  s.append(wrap,
    // tied to the ticket's left edge so it overlaps the card by a little on any screen
    hang('rose-crimson', { left: 'calc(50% - min(430px, 50vw - var(--gutter)) - 22vw + 50px)', zIndex: 6, width: '22vw', '--r0': '-8deg', '--r1': '-3deg' }),
    // rose over lilac on the left, lilac over rose on the right
    joined('stand', 'lilac-dufour', 'left', '-2.5vw', '26vw', { '--r0': '9deg', '--r1': '13deg', '--sw': '8s' }),
    // mirrored about its stem so the leaves the old print cut off fall past the screen's edge
    joined('stand', 'rose-violet', 'right', '-4vw', '25vw', { scale: '-1 1', '--r0': '9deg', '--r1': '13deg', '--sw': '9s' }),
    hang('lilac-curtis', { right: '0vw', width: 'clamp(150px, 17vw, 280px)', '--r0': '6deg', '--r1': '11deg', '--sw': '9s' }));
  return s;
}
const questionsWithin = (items) => {
  const nums = items.map(({ i }) => i + 1);
  return QUIZ && nums.includes(QUIZ.after) ? [QUIZ] : [];
};

function sectionTitle(room) {
  const t = el('div', 'sec-title rv');
  t.append(mixed(room.title || STORY.title));
  if (room.note) t.append(el('div', 'sub', room.note));
  return t;
}

// frames come in pairs, side by side on a wide screen; roses grow on the outer sides
const ROSES = ['rose-crimson', 'rose-violet', 'rose-pink'];
let tagT = 0; // timer for keepTagsOnScreen
// `rows` sets how many frames share each row, e.g. [2, 3, 1]: a row of one is a big
// centred frame, a row of three is three smaller frames side by side. Without it, frames go in pairs.
function pairs(items, rows) {
  const stack = el('div', 'stack');
  const sizes = [];
  if (rows && rows.length) { let left = items.length; for (const n of rows) { if (left <= 0) break; sizes.push(Math.min(n, left)); left -= n; } while (left > 0) { sizes.push(Math.min(2, left)); left -= 2; } }
  else for (let left = items.length; left > 0; left -= 2) sizes.push(Math.min(2, left));
  const plan = [];
  sizes.forEach((n) => { for (let j = 0; j < n; j++) plan.push({ n, j }); });
  let duo = null;
  items.forEach(({ m, i }, k) => {
    const { n, j } = plan[k];
    const first = j === 0;
    const alone = n === 1;
    const side = alone ? 'l' : j === 0 ? 'r' : 'l';
    if (first) { duo = el('div', alone ? (rows ? 'duo solo feature' : 'duo solo') : n === 3 ? 'duo trio' : 'duo'); stack.append(duo); }
    const mo = el('article', `moment ${side} rv${n === 3 && j === 1 ? ' mid' : ''}`);
    mo.style.setProperty('--d', `${j * 0.18}s`);
    const g = gilt(m, i, { onAspect: (ar, box) => { box.style.aspectRatio = ar; clearTimeout(tagT); tagT = setTimeout(keepTagsOnScreen, 100); } });
    const tag = roughen(el('div', 'mtag torn'), 400 + i, 1.6);
    if (m.date) tag.append(el('div', 'when caps bracket', m.date));
    if (m.caption || m.media) {
      const p = el('p', null, m.caption || '');
      tag.append(p);
      // a slideshow frame can change its line with each picture
      g.querySelector('.art').addEventListener('slide', (e) => { p.textContent = e.target._caption(e.detail); });
    }
    if (m.year) mo.append(el('div', 'yr', m.year));
    mo.append(g, tag);
    // a whole rose spills over the frame's top corner
    const bloom = flower(ROSES[k % ROSES.length], {
      '--r0': side === 'l' ? '3deg' : '-6deg', '--r1': side === 'l' ? '6deg' : '-3deg', '--sw': `${7 + (k % 3)}s`,
    });
    bloom.classList.add('beside');
    mo.style.setProperty('--c', CUT[ROSES[k % ROSES.length]]);
    // the rose lies on top of the caption; its print has the last bit of stem erased,
    // so the stem seems to slip under the card while every leaf stays whole
    // two copies of the print: the full one behind the card, and one in front of it without the
    // parts that run off the bottom of the old print (cut leaves, the stem). Those slip under the
    // card; every leaf that ends on its own rests on top of it.
    const over = bloom.cloneNode();
    over.src = `art/${ROSES[k % ROSES.length]}-over.webp`;
    over.classList.add('over'); over.setAttribute('aria-hidden', 'true'); over.loading = 'eager';
    bloom.loading = 'eager';
    // how far each print sinks behind the card, so its whole leaves rest on top of it
    const sink = { 'rose-crimson': .239, 'rose-pink': .198, 'rose-violet': .15 }[ROSES[k % ROSES.length]];
    mo.style.setProperty('--sink', sink);
    mo.append(bloom, over);
    duo.append(mo);
  });
  return stack;
}

// ---------------------------------------------------------------- rooms
const pans = [];
const scenes = [];
function playScenes() {
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const out3 = (v) => 1 - (1 - v) ** 3;
  for (const sc of scenes) {
    const b = sc.pan.getBoundingClientRect();
    if (b.bottom < -innerHeight || b.top > 2 * innerHeight) continue;
    const n = sc.rows.length;
    const p = Math.min(0.9999, Math.max(0, -b.top / Math.max(1, b.height - innerHeight))) * n;
    const k = Math.floor(p);
    sc.rows.forEach((d, j) => {
      d.classList.toggle('now', j === k);
      if (Math.abs(j - k) > 1 && sc.done?.[j]) return;
      (sc.done ||= [])[j] = Math.abs(j - k) > 1;
      const u = p - j; // this row's own stretch of scroll, 0 to 1
      [...d.children].forEach((m, i) => {
        const s = i * 0.06;
        // arrive over the first third, rest, then leave over the last quarter
        const first = j === 0, last = j === n - 1, live = u >= -0.01 && u < 1.01;
        const a = first ? 1 : out3(clamp((u - s) / 0.3));
        const x = last ? 0 : clamp((u - 0.7 - s * 0.3) / 0.24) ** 2;
        const gIn = first ? 1 : clamp((u - s - 0.16) / 0.2), gOut = last ? 0 : clamp((u - 0.7 - s * 0.5) / 0.14);
        const cIn = first ? 1 : clamp((u - s - 0.24) / 0.12), cOut = last ? 0 : clamp((u - 0.68 - s * 0.5) / 0.1);
        m.style.setProperty('--o', (live ? Math.min(1, 1 - a + x) : 1).toFixed(4));
        m.style.setProperty('--g', (live ? Math.min(gIn, 1 - gOut) : 0).toFixed(4));
        m.style.setProperty('--c', (live ? Math.min(cIn, 1 - cOut) : 0).toFixed(4));
      });
    });
  }
}
let sceneTick = 0;
addEventListener('scroll', () => { if (!sceneTick) sceneTick = requestAnimationFrame(() => { sceneTick = 0; playScenes(); }); }, { passive: true });
addEventListener('load', playScenes);
setTimeout(playScenes, 0);
rooms.forEach((room, r) => {
  if (r % 2 === 0) {
    // the countryside: an old landscape behind cream notes, flowers at the edges
    const s = el('section', 'country');
    s.id = `room-${r + 1}`;
    s.append(el('div', 'bg'), sectionTitle(room));
    const stack = pairs(room.items, room.rows);
    // the first year holds still like the gallery: each scroll lays down the next row of
    // frames while the last one lifts away. Phones keep the plain scroll.
    if (r === 0 && innerWidth > 600 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      s.classList.add('scenes');
      stack.querySelectorAll('.moment.rv').forEach((m) => m.classList.remove('rv'));
      const rowsEls = [...stack.children];
      const pan = el('div', 'scene-pan');
      const stage = el('div', 'scene-stage');
      stage.append(stack);
      pan.append(stage);
      pan.style.height = `${rowsEls.length * 90 + 10}svh`;
      scenes.push({ pan, rows: rowsEls, at: -1 });
      s.append(pan);
    } else s.append(stack);
    s.append(
      flower('lilac-dufour', { left: '-5vw', bottom: '-6vh', width: 'clamp(220px, 30vw, 480px)', '--r0': '2deg', '--r1': '6deg', '--sw': '9s' }),
      flower('rose-pink', { right: '-4vw', bottom: '-8vh', width: 'clamp(200px, 26vw, 420px)', '--r0': '-6deg', '--r1': '-2deg', '--sw': '8s' }),
      hang('rose-crimson', { right: '2vw', width: 'clamp(170px, 22vw, 360px)', '--r0': '4deg', '--r1': '10deg' }),
      hang('lilac-curtis', { left: '2vw', width: 'clamp(150px, 19vw, 300px)', '--r0': '-10deg', '--r1': '-4deg', '--sw': '9s' }));
    main.append(s);
  } else {
    // the gallery: a long row of ornate frames that slides sideways as she scrolls
    const s = el('section', 'gallery grain');
    s.id = `room-${r + 1}`;
    s.append(tear('#efe5d3', 20 + r));
    const head = el('div', 'head');
    head.append(sectionTitle(room));
    const pan = el('div', 'pan');
    const sticky = el('div', 'sticky');
    const rowEl = el('div', 'row');
    room.items.forEach(({ m, i }, k) => {
      const piece = el('div', 'piece');
      const g = gilt(m, i, { onAspect: (ar, box) => box.style.setProperty('--ar', ar) });
      g.firstChild.style.setProperty('--h', `${[58, 52, 60, 54][k % 4]}vh`);
      const lab = roughen(el('div', 'inlabel'), 200 + i, 2);
      if (m.date) lab.append(el('div', 'when caps bracket', m.date));
      if (m.caption || m.media) {
        const line = el('div', null, m.caption || '');
        lab.append(line);
        g.querySelector('.art').addEventListener('slide', (e) => { line.textContent = e.target._caption(e.detail); });
      }
      g.append(lab); // rests on the frame's bottom edge, under the picture
      piece.append(g);
      rowEl.append(piece);
    });
    // the slide ends on a rose that blooms into the last space
    const finale = el('div', 'finale');
    const fr = el('img', 'finale-rose');
    fr.src = 'art/rose-violet.webp'; fr.alt = ''; fr.decoding = 'async';
    const fr2 = el('img', 'finale-rose two');
    fr2.src = 'art/rose-pink.webp'; fr2.alt = ''; fr2.decoding = 'async';
    finale.append(fr2, fr);
    rowEl.append(finale);
    new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)), { threshold: 0.3 }).observe(finale);
    sticky.append(rowEl);
    pan.append(sticky);
    s.append(head, pan, el('div', 'end'),
      // big, leaning over the ends of the title; rooted a little below the join so no leaf crosses it
      joined('hang', 'rose-crimson', 'left', '-3vw', '24vw', { '--r0': '-50deg', '--r1': '-46deg' }, '-4vw'),
      joined('hang', 'lilac-dufour', 'right', '-3vw', '25vw', { '--r0': '46deg', '--r1': '50deg', '--sw': '8s' }, '-9vw'));
    main.append(s);
    pans.push({ pan, row: rowEl });
  }
  for (const q of questionsWithin(room.items)) main.append(quizSection(q));
});

// a caption that would hang past the edge of the screen is nudged back in; the
// rose's cut stem stays underneath it because the nudge is only a few pixels
function nudgeTag(t) {
  const pad = 10;
  // a sideways transform: the drop-in animation only moves the caption up and down
  t.style.transform = '';
  const r = t.getBoundingClientRect();
  if (!r.width) return;
  // in the held-still first year a frame may be sliding in from the side; measure where it lands
  const slide = parseFloat(getComputedStyle(t.closest('.moment') || t).translate) || 0;
  const b = { left: r.left - slide, right: r.right - slide };
  const dx = b.left < pad ? pad - b.left : b.right > innerWidth - pad ? innerWidth - pad - b.right : 0;
  if (dx) t.style.transform = `translateX(${dx}px)`;
}
function keepTagsOnScreen() { document.querySelectorAll('.moment .mtag').forEach(nudgeTag); }
const tagSizes = new ResizeObserver((es) => { for (const e of es) e.target.querySelectorAll('.mtag').forEach(nudgeTag); });
document.querySelectorAll('.moment').forEach((m) => tagSizes.observe(m));
addEventListener('resize', () => { clearTimeout(tagT); tagT = setTimeout(keepTagsOnScreen, 150); });
addEventListener('load', keepTagsOnScreen);
setTimeout(keepTagsOnScreen, 1500);

// ---------------------------------------------------------------- two Valentine's days, side by side
const VAL = STORY.valentines;
if (VAL && (VAL.days || []).length) {
  const s = el('section', 'country valentines');
  s.id = 'valentines';
  s.append(el('div', 'bg grain'), sectionTitle({ title: VAL.title || 'Valentine', note: VAL.note }));
  const items = VAL.days.map((d, k) => ({ m: { ...d, year: d.year || (d.date || '').match(/\d{4}/)?.[0] }, i: 900 + k }));
  s.append(pairs(items),
    hang('rose-crimson', { left: '3vw', width: 'clamp(170px, 21vw, 340px)', '--r0': '-9deg', '--r1': '-4deg' }),
    hang('rose-pink', { right: '4vw', width: 'clamp(160px, 19vw, 320px)', '--r0': '5deg', '--r1': '10deg', '--sw': '9s' }),
    // these stand behind the paper captions
    flower('rose-violet', { left: '-5vw', bottom: '-9vh', zIndex: 1, width: 'clamp(200px, 26vw, 420px)', '--r0': '2deg', '--r1': '6deg', '--sw': '8s' }),
    flower('lilac-dufour', { right: '-4vw', bottom: '-6vh', zIndex: 1, width: 'clamp(200px, 26vw, 420px)', '--r0': '-5deg', '--r1': '-1deg', '--sw': '9s' }));
  main.append(s);
}

// ---------------------------------------------------------------- film
if (STORY.film && STORY.film.src) {
  const s = el('section', 'film grain');
  const g = el('div', 'gilt rv');
  const box = el('div', 'art');
  const v = el('video');
  v.src = STORY.film.src; v.controls = true; v.playsInline = true; v.preload = 'metadata';
  v.addEventListener('play', () => { if (!audio.paused) { songWasOn = true; audio.pause(); } });
  v.addEventListener('pause', () => { if (songWasOn) { songWasOn = false; playMusic().catch(() => {}); } });
  box.append(v); g.append(box);
  for (const c of ['tl', 'tr', 'bl', 'br']) g.append(fromSVG(CORNER(c)));
  s.append(g);
  main.append(s);
}

// ---------------------------------------------------------------- letter, an old book that opens
const letter = el('section', 'letter grain');
letter.id = 'letter';
const book = el('div', 'book');
const pageL = el('div', 'page left');        // sits under the cover once it's open
const pageR = el('div', 'page right');
const quill = fromSVG(`<svg class="quill" viewBox="0 0 100 300" aria-hidden="true">
  <path d="M50 298 L50 40" stroke="#3b2a24" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M50 2 C 18 46, 10 140, 34 228 C 40 222, 44 214, 48 206 L 50 240 L 52 206 C 58 214, 62 222, 68 228 C 90 140, 84 46, 50 2 Z" fill="#2a1a24"/>
  <path d="M50 14 C 34 60, 28 120, 34 190 M50 14 C 66 60, 72 120, 66 190" stroke="#7a6270" stroke-width="1" fill="none" opacity=".75"/>
  <path d="M50 30 L22 80 M50 60 L18 116 M50 92 L18 150 M50 124 L22 186 M50 30 L78 80 M50 60 L82 116 M50 92 L82 150 M50 124 L78 186" stroke="#5a4450" stroke-width=".7" opacity=".6"/>
  <path d="M48 270 L50 298 L52 270 Z" fill="#c9a24c"/></svg>`);

// The letter is cut into words; every letter of every word is its own span so
// the page can be written out one stroke at a time. {black:ME} and {purple:YOU}
// in the text come out in that colour, with a little flower after them.
const graphemes = (w) => (window.Intl && Intl.Segmenter
  ? [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(w)].map((g) => g.segment)
  : [...w]);
const INKS = { black: 'rose-crimson', purple: 'lilac-dufour' };
function wordEl(tok) {
  const w = el('span', 'w');
  const m = tok.match(/^(.*?)\{(\w+):([^}]+)\}(.*)$/);
  const chars = [];
  const add = (t, into) => graphemes(t).forEach((c) => { const ch = el('span', 'ch', c); into.append(ch); chars.push(ch); });
  if (m) {
    add(m[1], w);
    const mark = el('span', `mark ${m[2]}`);
    add(m[3], mark);
    w.append(mark);
    if (INKS[m[2]]) {
      const f = el('img', `ch ink-fl ${m[2]}`); f.loading = 'lazy';
      f.src = `art/${INKS[m[2]]}.webp`; f.alt = ''; f.decoding = 'async';
      w.append(f); chars.push(f);
    }
    add(m[4], w);
  } else add(tok, w);
  w._chars = chars;
  return w;
}
const paras = (STORY.letter || '').split(/\n\s*\n/).map((p) => p.trim().split(/\s+/).filter(Boolean));
const signText = STORY.signature || '';

// The whole letter sits on the right-hand page. On a wide screen the page is as
// tall as the screen allows and the writing is sized to fill it exactly; on a
// phone it is one long page.
let strokes = [];
const onePage = () => innerWidth <= 600;
const box = el('div', 'writing');
pageR.append(box);
function build() {
  box.replaceChildren();
  strokes = [];
  paras.forEach((words, pi) => {
    const line = el('p', pi === 0 ? 'line salute' : 'line');
    words.forEach((tok, wi) => {
      if (wi) line.append(document.createTextNode(' '));
      const w = wordEl(tok);
      line.append(w);
      strokes.push(...w._chars);
    });
    box.append(line);
    strokes.push('pause');
  });
  const sign = el('div', 'sign');
  const sw = wordEl(signText.replace(/\s+/g, ' '));
  sign.append(sw);
  box.append(sign);
  strokes.push(...sw._chars);
}
build();
let fitFor = '';
function fit() {
  const key = `${innerWidth}x${innerHeight}`;
  if (key === fitFor || !box.isConnected) return;
  fitFor = key;
  box.style.fontSize = '';
  if (onePage()) return;
  // largest size, in half pixels, at which every line fits on the page
  let lo = 13, hi = parseFloat(getComputedStyle(box).fontSize);
  box.style.fontSize = `${hi}px`;
  if (box.scrollHeight <= box.clientHeight) return;
  while (hi - lo > 0.5) {
    const mid = (lo + hi) / 2;
    box.style.fontSize = `${mid}px`;
    if (box.scrollHeight <= box.clientHeight) lo = mid; else hi = mid;
  }
  box.style.fontSize = `${lo}px`;
}
book.append(pageL, pageR);
book.append(quill);

let written = false, writing = false, skipWriting = () => {};
function placeQuill(x, y, tilt = 28) {
  // the nib is the bottom centre of the drawing
  const w = parseFloat(getComputedStyle(quill).width) || 50; // an svg has no offsetWidth
  quill.style.transform = `translate(${x - w / 2}px, ${y - w * 3}px) rotate(${tilt}deg)`;
}
function restQuill() {
  quill.classList.add('resting');
  // it rests against the outer edge of the page, clear of the writing
  placeQuill(book.clientWidth * (onePage() ? 0.9 : 1.01), book.clientHeight * 0.985, 18);
}
function showAll() {
  strokes.forEach((c) => c instanceof Element && c.classList.add('on'));
  restQuill();
  letter.classList.add('bloomed');
  paperReady();
}

// ---- the letter as one sheet of paper she can keep
const KEEP_TITLE = STORY.letterTitle || '2 years anniversary, 2026';
let paper = null, paperJob = null;
const loadImg = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
async function drawPaper() {
  await Promise.all([document.fonts.load('40px Parisienne'), document.fonts.load('italic 60px "Cormorant Garamond"')]);
  const fl = {};
  for (const n of ['rose-crimson', 'lilac-dufour', 'lilac-curtis', 'rose-pink']) fl[n] = await loadImg(`art/${n}.webp`);
  const W = 1400, M = 150, FS = 40, LH = 64, TOP = 330;
  const c = document.createElement('canvas');
  const x = c.getContext('2d');
  const COLORS = { black: '#0b080c', purple: '#8a3fb8' };
  const INK = '#2b1d22', WINE = '#8e1c3b';
  // words become runs of text with their colour, plus a flower where marked
  const pieces = (tok) => {
    const m = tok.match(/^(.*?)\{(\w+):([^}]+)\}(.*)$/);
    if (!m) return [{ t: tok }];
    return [{ t: m[1] }, { t: m[3], color: COLORS[m[2]], big: true }, { img: fl[INKS[m[2]]], black: m[2] === 'black' }, { t: m[4] }].filter((p) => p.t || p.img);
  };
  const font = (big) => `${big ? FS * 1.3 : FS}px Parisienne, cursive`;
  const width = (p) => { if (p.img) return p.img ? FS * 2 * p.img.width / p.img.height + 8 : 0; x.font = font(p.big); return x.measureText(p.t).width; };
  x.font = font();
  const space = x.measureText(' ').width;
  // lay out every paragraph into lines
  const lines = [];
  paras.forEach((words, pi) => {
    let line = [], w = 0;
    for (const tok of words) {
      const ps = pieces(tok), ww = ps.reduce((a, p) => a + width(p), 0);
      if (line.length && w + space + ww > W - 2 * M) { lines.push({ ps: line, salute: pi === 0 }); line = []; w = 0; }
      if (line.length) { line.push({ gap: space }); w += space; }
      line.push(...ps); w += ww;
    }
    lines.push({ ps: line, salute: pi === 0, end: true });
  });
  const H = TOP + lines.reduce((a, l) => a + LH + (l.end ? LH * 0.45 : 0), 0) + 260;
  c.width = W; c.height = H;
  x.fillStyle = '#f3eadb'; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(75, 31, 82, .35)'; x.lineWidth = 2; x.strokeRect(46, 46, W - 92, H - 92);
  x.setLineDash([6, 8]); x.strokeRect(62, 62, W - 124, H - 124); x.setLineDash([]);
  // a sprig in two corners
  const sprig = (img, cx, cy, h, rot) => { if (!img) return; x.save(); x.translate(cx, cy); x.rotate(rot); x.drawImage(img, -h * img.width / img.height / 2, -h, h * img.width / img.height, h); x.restore(); };
  sprig(fl['lilac-curtis'], 150, 60, 260, Math.PI + 0.5);
  sprig(fl['rose-pink'], 150, H - 40, 280, 0.35);
  x.textAlign = 'center'; x.fillStyle = WINE;
  x.font = 'italic 66px "Cormorant Garamond", Georgia, serif';
  x.fillText(KEEP_TITLE, W / 2, 190);
  x.strokeStyle = 'rgba(176, 138, 58, .8)'; x.beginPath(); x.moveTo(W / 2 - 90, 232); x.lineTo(W / 2 + 90, 232); x.stroke();
  x.textAlign = 'left';
  let y = TOP;
  for (const l of lines) {
    let px = M;
    for (const p of l.ps) {
      if (p.gap) { px += p.gap; continue; }
      if (p.img) {
        const h = FS * 2, w = h * p.img.width / p.img.height;
        x.save(); if (p.black) x.filter = 'grayscale(1) brightness(.3) contrast(1.5)';
        x.drawImage(p.img, px + 4, y - h * 0.78, w, h); x.restore();
        px += w + 8; continue;
      }
      x.font = font(p.big); x.fillStyle = p.color || (l.salute ? WINE : INK);
      x.fillText(p.t, px, y); px += x.measureText(p.t).width;
    }
    y += LH + (l.end ? LH * 0.45 : 0);
  }
  x.textAlign = 'right'; x.fillStyle = WINE; x.font = `${FS * 1.7}px Parisienne, cursive`;
  x.fillText(signText, W - M, y + 50);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
  return new File([blob], `${KEEP_TITLE.replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase()}.png`, { type: 'image/png' });
}
function paperReady() {
  if (!paperJob) paperJob = drawPaper().then((f) => (paper = f)).catch(() => null);
  return paperJob;
}
async function keepLetter(e) {
  e.stopPropagation();
  const f = paper || await paperReady();
  if (!f) return;
  // on the iPad this opens the share sheet, where Save Image puts it in Photos
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], title: KEEP_TITLE }); return; } catch (err) { if (err && err.name === 'AbortError') return; }
  }
  const a = el('a');
  a.href = URL.createObjectURL(f); a.download = f.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
// under the book, so she can't miss it once the letter is written
const keepBox = el('div', 'keep-box');
const keepBtn = el('button', 'keep caps');
keepBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 20h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Save the letter</span>';
keepBtn.onclick = keepLetter;
const keepRow = el('div', 'keep-row');
keepRow.innerHTML = '<svg class="point l" viewBox="0 0 96 64" aria-hidden="true"><path class="ln" d="M6 46 C 16 18, 38 10, 46 28 C 52 42, 34 48, 34 34 C 34 20, 60 16, 86 32"/><path class="hd" d="M72 22 L87 32 L73 42"/></svg>';
keepRow.append(keepBtn);
keepRow.insertAdjacentHTML('beforeend', '<svg class="point r" viewBox="0 0 96 64" aria-hidden="true"><path class="ln" d="M6 46 C 16 18, 38 10, 46 28 C 52 42, 34 48, 34 34 C 34 20, 60 16, 86 32"/><path class="hd" d="M72 22 L87 32 L73 42"/></svg>');
keepBox.append(el('p', 'keep-line', STORY.keepLine || 'This one is yours to keep.'), keepRow,
  el('p', 'keep-note', /iPad|iPhone|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 ? 'Tap it, then Save Image. It goes to your Photos.' : 'It saves as one page.'));
function writeLetter() {
  if (written) return;
  written = true;
  fit();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !strokes.length) return showAll();
  writing = true;
  quill.classList.add('writing');
  const chars = strokes.filter((c) => c instanceof Element).length;
  const step = Math.max(7, Math.min(15, 16000 / chars));
  let n = 0, raf = 0, last = 0, readyAt = 0, qx = null, qy = null;
  penStart();
  const finish = () => { cancelAnimationFrame(raf); penStop(); writing = false; quill.classList.remove('writing'); showAll(); };
  // Letters come on a steady clock; the nib trails the newest one by a hair.
  // At a new line the clock waits until the quill has swept back across.
  let budget = 0;
  const posOf = (c) => {
    const r = c.getBoundingClientRect(), base = book.getBoundingClientRect();
    return [r.right - base.left, r.bottom - base.top - r.height * 0.22, r.left - base.left];
  };
  const frame = (now) => {
    const dt = last ? Math.min(50, now - last) : 16;
    last = now;
    if (now >= readyAt) budget += dt;
    while (budget > 0 && n < strokes.length) {
      const c = strokes[n];
      if (c === 'pause') { n++; readyAt = now + 420; budget = 0; break; }
      const [tx, ty, lx] = posOf(c);
      if (qx === null) { qx = lx; qy = ty; }
      if (Math.abs(ty - qy) > 12 || lx - qx > 60) { budget = Math.min(budget, step); break; } // still travelling to it
      c.classList.add('on');
      if (c.textContent.trim()) penStroke();
      n++;
      budget -= step * (c.textContent === ' ' ? 2 : 1);
    }
    if (n >= strokes.length && budget > 0) return finish();
    // aim at the newest letter, or at the next one if the quill is on its way there
    const aim = strokes[n] && strokes[n] !== 'pause' ? posOf(strokes[n]) : null;
    const lastOn = n ? strokes[n - 1] : null;
    let tx, ty;
    if (aim && (Math.abs(aim[1] - qy) > 12 || aim[2] - qx > 60)) { tx = aim[2]; ty = aim[1]; }
    else if (lastOn && lastOn !== 'pause') { [tx, ty] = posOf(lastOn); }
    else if (aim) { tx = aim[2]; ty = aim[1]; }
    if (tx !== undefined) {
      const dx = tx - qx, dy = ty - qy, dist = Math.hypot(dx, dy);
      const far = dist > 40;
      const k = far ? Math.max(dt / 170, Math.min(1, 0.6 * dt / dist)) : 1 - Math.exp(-dt / 22);
      qx += dx * Math.min(1, k); qy += dy * Math.min(1, k);
    }
    if (qx !== null) placeQuill(qx, qy, 26 + Math.sin(now / 90) * 3);
    raf = requestAnimationFrame(frame);
  };
  skipWriting = () => { n = strokes.length; finish(); };
  raf = requestAnimationFrame(frame);
}
pageR.onclick = () => writing && skipWriting();
let relayT = 0;
addEventListener('resize', () => {
  clearTimeout(relayT);
  relayT = setTimeout(() => {
    fit();
    if (quill.classList.contains('resting')) restQuill();
  }, 200);
});
const cover = el('button', 'cover');
cover.setAttribute('aria-label', 'Open the letter');
const front = el('div', 'cover-face front');
const plate = el('div', 'plate');
plate.append(el('span', 'script', 'For you'), el('span', 'caps', STORY.title));
// tooled gold on plum leather: a fleuron in each corner, a cartouche round the title,
// a rose sprig above it and a small heart below, raised bands down the spine
{
  const tool = (html, cls, vb = '0 0 60 60') => { const d = el('div', cls); d.innerHTML = `<svg viewBox="${vb}">${press(html)}</svg>`; return d; };
  const G = 'url(#goldB)';
  // the gold is pressed into the leather: each line gets a dark twin, nudged down and right
  const press = (svg) => svg.replace(/<g fill="none" stroke="url\(#goldB\)"([^>]*)>([\s\S]*?)<\/g>/g, (m, at, inner) => `<g fill="none" stroke="#1c0620" stroke-opacity=".7"${at} transform="translate(.7 .9)">${inner}</g>${m}`);
  const defs = `<defs><linearGradient id="goldB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9c7a34"/><stop offset=".35" stop-color="#f3dc9a"/><stop offset=".6" stop-color="#b8913f"/><stop offset=".85" stop-color="#f7e7b4"/><stop offset="1" stop-color="#9c7a34"/></linearGradient></defs>`;
  const fleuron = `<g fill="none" stroke="${G}" stroke-width="1.3" stroke-linecap="round">
    <path d="M4 4 C 18 6 26 14 28 28 M4 4 C 6 18 14 26 28 28"/>
    <path d="M28 28 C 30 20 36 16 42 18 C 47 20 46 27 41 27 C 37 27 37 22 40 22"/>
    <path d="M28 28 C 20 30 16 36 18 42 C 20 47 27 46 27 41 C 27 37 22 37 22 40"/>
    <path d="M12 4 C 22 4 30 8 34 14 M4 12 C 4 22 8 30 14 34"/></g>
    <path d="M28 24 L 32 28 L 28 32 L 24 28 Z" fill="${G}"/><circle cx="4" cy="4" r="2" fill="${G}"/>`;
  const corners = ['tl', 'tr', 'bl', 'br'].map((k) => tool(defs + fleuron, `tooled corner ${k}`));
  const cart = tool(defs + `<g fill="none" stroke="${G}">
      <ellipse cx="100" cy="70" rx="92" ry="62" stroke-width="1.6" fill="rgba(255,235,250,.05)"/>
      <ellipse cx="100" cy="70" rx="80" ry="51" stroke-width="1.1" stroke-dasharray="0 3.4" stroke-linecap="round"/>
      <ellipse cx="100" cy="70" rx="85" ry="55.5" stroke-width=".7"/>
      <path d="M100 2 C 94 -6 84 -4 86 4 M100 2 C 106 -6 116 -4 114 4" stroke-width="1.2" stroke-linecap="round"/>
    </g>
    <g fill="${G}"><circle cx="8" cy="70" r="2.4"/><circle cx="192" cy="70" r="2.4"/></g>`, 'tooled cart', '0 -8 200 148');
  // a sprig: two leaves and a rosebud on a curved stem, above the cartouche
  const sprig = tool(defs + `<g fill="none" stroke="${G}" stroke-width="1.2" stroke-linecap="round">
      <path d="M10 30 C 30 26 50 26 60 18 C 70 26 90 26 110 30"/>
      <path d="M34 27 C 30 18 38 14 42 22 Z M86 27 C 90 18 82 14 78 22 Z"/></g>
    <path d="M60 4 C 52 8 52 16 60 19 C 68 16 68 8 60 4 Z" fill="${G}"/>
    <path d="M60 8 C 57 11 57 14 60 16" fill="none" stroke="#3a1440" stroke-width=".8"/>`, 'tooled sprig', '0 0 120 34');
  const heart = tool(defs + `<path d="M15 26 C 4 18 2 11 6 7 C 10 3 14 5 15 9 C 16 5 20 3 24 7 C 28 11 26 18 15 26 Z" fill="none" stroke="${G}" stroke-width="1.4"/>
    <path d="M2 15 H 9 M21 15 H 28" stroke="${G}" stroke-width="1" stroke-linecap="round"/>`, 'tooled heart', '0 0 30 30');
  const spine = el('i', 'spine-bands');
  front.prepend(spine, ...corners, cart);
  front.append(el('i', 'wear'), el('i', 'ribbon'));
  plate.prepend(sprig);
  plate.append(heart);
}
front.append(plate);
const inside = el('div', 'cover-face inside page');
const oval = el('div', 'oval');
const ovalArt = el('div', 'oval-art');
if (STORY.letterPhoto) { const img = el('img'); img.loading = 'lazy'; quickImg(img, STORY.letterPhoto); img.alt = ''; ovalArt.append(img); }
else ovalArt.append(daub(1));
oval.append(ovalArt,
  // stems point into the oval and end under the photo
  flower('rose-pink', { left: '-22%', top: '-12%', width: '50%', zIndex: -1, rotate: '-42deg', transformOrigin: '50% 50%' }),
  flower('lilac-curtis', { right: '-20%', bottom: '-14%', width: '44%', zIndex: -1, rotate: '142deg', transformOrigin: '50% 50%' }));
inside.append(oval);
cover.append(front, inside);
book.append(cover);
document.fonts.ready.then(fit);
const openBook = () => {
  book.classList.add('open');
  letter.classList.add('flowering');
  cover.setAttribute('aria-label', 'Close the letter');
  setTimeout(writeLetter, innerWidth <= 600 ? 400 : 1700);
};
cover.onclick = () => (book.classList.contains('open') ? book.classList.remove('open') : openBook());
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { holdBook(); setTimeout(openBook, 500); o.disconnect(); } }, { threshold: 0.55 }).observe(book);
// When the book first comes into view it settles in the middle of the screen and holds:
// the first scroll after that is ignored, so she sees the pen start writing. The next
// scroll carries on as normal. Only once.
function holdBook() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const b = book.getBoundingClientRect();
  scrollTo({ top: scrollY + b.top + b.height / 2 - innerHeight / 2, behavior: 'smooth' });
  // 'settle' swallows the scroll she was already making (and its glide), 'wait' swallows
  // her next one, then everything is let go
  let phase = 'settle', moved = false;
  const release = () => {
    phase = 'done';
    removeEventListener('wheel', onWheel); removeEventListener('touchmove', onMove);
    removeEventListener('touchstart', onStart); removeEventListener('touchend', onEnd); removeEventListener('keydown', onKey);
  };
  // a wheel or trackpad scroll is over once it has been still for a moment
  const gestureOver = () => { if (phase === 'settle') phase = 'wait'; else if (phase === 'used') release(); };
  let quiet = setTimeout(gestureOver, 300);
  const onWheel = (e) => {
    e.preventDefault();
    if (phase === 'wait') phase = 'used';
    clearTimeout(quiet); quiet = setTimeout(gestureOver, 300);
  };
  const onStart = () => { moved = false; if (phase === 'wait') phase = 'used'; };
  const onMove = (e) => { moved = true; if (e.cancelable) e.preventDefault(); };
  // a tap (on the book, say) isn't a scroll, so it doesn't use up the hold
  const onEnd = () => { if (phase === 'settle') phase = 'wait'; else if (phase === 'used') moved ? release() : (phase = 'wait'); };
  const onKey = (e) => {
    if (!['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'End', 'Home'].includes(e.key)) return;
    if (phase === 'used') { release(); return; }
    e.preventDefault(); phase = 'used';
  };
  addEventListener('wheel', onWheel, { passive: false });
  addEventListener('touchstart', onStart, { passive: true });
  addEventListener('touchmove', onMove, { passive: false });
  addEventListener('touchend', onEnd, { passive: true });
  addEventListener('keydown', onKey);
}
letter.append(book, keepBox,
  hang('rose-violet', { right: '5vw', width: '27vw', '--r0': '-4deg', '--r1': '2deg' }, 'calc(27vw * 1.56 - 26vh - 40px)'),
  flower('rose-crimson', { left: '-5vw', bottom: '-8vh', width: 'clamp(200px, 24vw, 400px)', '--r0': '4deg', '--r1': '8deg', '--sw': '9s' }),
  // these two bloom in as the book opens
  Object.assign(hang('rose-pink', { left: '0vw', width: 'clamp(200px, 25vw, 400px)', '--r0': '2deg', '--r1': '8deg', '--sw': '8s' }), { className: 'fl hang enter' }),
  Object.assign(flower('rose-violet', { right: '-3vw', bottom: '-6vh', width: 'clamp(200px, 23vw, 380px)', '--r0': '2deg', '--r1': '6deg', '--sw': '9s' }), { className: 'fl enter late' }),
  petals(10, 21));
main.append(letter);

// ---------------------------------------------------------------- the gift envelope
// The envelope is drawn in a 155 x 100 box (its own shape), so every part lines up.
const EW = 155, EH = 100, TIP = 61;
// a line of small scallops from a to b, bulging to the side away from `into`
function scallops(ax, ay, bx, by, n, depth, sign) {
  const dx = (bx - ax) / n, dy = (by - ay) / n, len = Math.hypot(dx, dy);
  const nx = (-dy / len) * depth * sign, ny = (dx / len) * depth * sign;
  let d = '';
  for (let i = 0; i < n; i++) {
    const x0 = ax + dx * i, y0 = ay + dy * i;
    d += ` Q ${(x0 + dx / 2 + nx).toFixed(2)} ${(y0 + dy / 2 + ny).toFixed(2)} ${(x0 + dx).toFixed(2)} ${(y0 + dy).toFixed(2)}`;
  }
  return d;
}
const FLAP = `M 0 0 L ${EW} 0${scallops(EW, 0, EW / 2, TIP, 13, 2.4, -1)}${scallops(EW / 2, TIP, 0, 0, 13, 2.4, -1)} Z`;
// the raised border inside the flap: a line of pearls a little in from the edge
const PEARLS = `M 9 5 L ${EW / 2} ${TIP - 9} L ${EW - 9} 5`;
function eyelets(ax, ay, bx, by, n, inset) {
  const dx = (bx - ax) / n, dy = (by - ay) / n, len = Math.hypot(dx, dy);
  const nx = (dy / len) * inset, ny = (-dx / len) * inset;
  let c = '';
  for (let i = 0; i < n; i++) c += `<circle cx="${(ax + dx * (i + .5) + nx).toFixed(2)}" cy="${(ay + dy * (i + .5) + ny).toFixed(2)}" r=".7"/>`;
  return c;
}
// a scrolled flourish, drawn once and mirrored either side of the flap's point
const SCROLL = 'M0 0 C 6 -2 11 -7 10 -12 C 9 -16 4 -16 3 -12 C 2 -9 6 -8 7 -10 M10 -12 C 14 -15 19 -15 22 -12 C 25 -9 23 -5 20 -6 C 18 -7 19 -9 21 -9 M0 0 C 7 1 13 4 15 9 C 16 12 13 14 11 12';
const svgEl = (html, cls) => { const d = el('div', cls); d.innerHTML = html; return d; };
const HEARTS = `<pattern id="hearts" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
  <path d="M4.5 6.6 C2 4.8 1.6 3.4 2.4 2.6 C3.2 1.8 4.2 2.2 4.5 3 C4.8 2.2 5.8 1.8 6.6 2.6 C7.4 3.4 7 4.8 4.5 6.6 Z" fill="rgba(231,200,236,.22)"/></pattern>`;
function envelopeArt() {
  const v = `viewBox="0 0 ${EW} ${EH}" preserveAspectRatio="none"`;
  // inside: a plum lining scattered with small hearts
  const back = svgEl(`<svg ${v}><defs>${HEARTS}</defs><rect width="${EW}" height="${EH}" fill="#4b1f52"/><rect width="${EW}" height="${EH}" fill="url(#hearts)"/></svg>`, 'env-back');
  // the pocket: three folded panels, each catching the light a little differently
  const pocket = svgEl(`<svg ${v}>
    <path d="M0 0 L${EW / 2} 56 L0 ${EH} Z" fill="#efe6d6"/>
    <path d="M${EW} 0 L${EW / 2} 56 L${EW} ${EH} Z" fill="#ece2d0"/>
    <path d="M0 ${EH} L${EW / 2} 50 L${EW} ${EH} Z" fill="#f4ede1"/>
    <path d="M0 ${EH} L${EW / 2} 50 L${EW} ${EH}" fill="none" stroke="rgba(255,255,255,.75)" stroke-width=".5" vector-effect="non-scaling-stroke"/>
    <path d="M0.6 ${EH} L${EW / 2} 50.8 L${EW - .6} ${EH}" fill="none" stroke="rgba(140,110,80,.22)" stroke-width=".5" vector-effect="non-scaling-stroke"/>
  </svg>`, 'pocket');
  // the flap: scalloped edge, blind-embossed pearls; its inside shows the lining
  const flap = el('div', 'flap');
  flap.append(
    svgEl(`<svg ${v}><path d="${FLAP}" fill="#e7dcc7"/>
      <path d="${FLAP}" fill="none" stroke="rgba(120,90,60,.35)" stroke-width=".9" vector-effect="non-scaling-stroke" transform="translate(0 .5)"/>
      <path d="${FLAP}" fill="none" stroke="rgba(255,255,255,.8)" stroke-width=".6" vector-effect="non-scaling-stroke"/>
      <g fill="rgba(120,90,60,.3)">${eyelets(EW, 0, EW / 2, TIP, 13, 3.2)}${eyelets(EW / 2, TIP, 0, 0, 13, 3.2)}</g>
      ${[1, -1].map((m) => `<g transform="translate(${EW / 2 + m * 13} ${TIP - 22}) scale(${m * .95} .95) rotate(-28)">
        <path d="${SCROLL}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.3" stroke-linecap="round" transform="translate(-.4 -.5)"/>
        <path d="${SCROLL}" fill="none" stroke="rgba(120,90,60,.3)" stroke-width="1.3" stroke-linecap="round" transform="translate(.5 .6)"/>
        <path d="${SCROLL}" fill="none" stroke="#e7dcc7" stroke-width="1" stroke-linecap="round"/></g>`).join('')}
      <path d="${PEARLS}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="0 3.2" transform="translate(-.25 -.3)"/>
      <path d="${PEARLS}" fill="none" stroke="rgba(130,100,70,.28)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="0 3.2" transform="translate(.3 .35)"/>
      <path d="${PEARLS}" fill="none" stroke="#ebe1cf" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="0 3.2"/>
      <path d="M 15 5 L ${EW / 2} ${TIP - 15} L ${EW - 15} 5" fill="none" stroke="rgba(255,255,255,.7)" stroke-width=".5" vector-effect="non-scaling-stroke"/>
      <path d="M 15.4 5.4 L ${EW / 2} ${TIP - 14.4} L ${EW - 15.4} 5.4" fill="none" stroke="rgba(130,100,70,.2)" stroke-width=".5" vector-effect="non-scaling-stroke"/>
    </svg>`, 'flap-out'),
    // the flap's underside, seen once it opens: the plum lining with hearts, inside a cream lace edge
    svgEl(`<svg ${v}><defs>${HEARTS.replace('id="hearts"', 'id="hearts2"')}</defs><path d="${FLAP}" fill="#e3d7c1"/>
      <path d="M 4 0 L ${EW - 4} 0 L ${EW / 2} ${TIP - 5} Z" fill="#5a2862"/><path d="M 4 0 L ${EW - 4} 0 L ${EW / 2} ${TIP - 5} Z" fill="url(#hearts2)"/>
      <path d="${FLAP}" fill="none" stroke="rgba(120,90,60,.3)" stroke-width=".9" vector-effect="non-scaling-stroke"/></svg>`, 'flap-in'));
  return { back, pocket, flap };
}
// a heart of pressed wax: an uneven spill of wax with a heart pressed into it
function waxHeart(text, seed) {
  const r = seeded(seed), pts = [];
  // trace a heart and push its edge out unevenly, as poured wax spreads
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const hx = 16 * Math.sin(t) ** 3, hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const k = 2.75 + r() * 0.16;
    pts.push([50 + hx * k, 47 + hy * k]);
  }
  const blob = 'M' + pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return `${p[0].toFixed(1)} ${p[1].toFixed(1)} Q ${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; }).join(' T ') + ' Z';
  const heart = 'M50 74 C 29 60 23 49 28 40 C 33 31 45 32 50 42 C 55 32 67 31 72 40 C 77 49 71 60 50 74 Z';
  return svgEl(`<svg viewBox="0 0 100 100"><defs>
      <radialGradient id="wax" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#c25a7a"/><stop offset=".45" stop-color="#93304f"/><stop offset="1" stop-color="#5a1430"/></radialGradient>
      <radialGradient id="waxIn" cx="60%" cy="66%" r="70%"><stop offset="0" stop-color="#a23e5e"/><stop offset="1" stop-color="#6e1d3a"/></radialGradient></defs>
    <path d="${blob}" fill="url(#wax)"/>
    <path d="${heart}" fill="url(#waxIn)" stroke="#4d0f28" stroke-opacity=".55" stroke-width="1.6"/>
    <path d="${heart}" fill="none" stroke="#e7a3b8" stroke-opacity=".45" stroke-width="1" transform="translate(-.8 -1)"/>
    <text x="50" y="58" text-anchor="middle" font-family="Cormorant Garamond, serif" font-weight="600" font-size="16" letter-spacing="1.5" fill="#f3c9d6" fill-opacity=".85">${text}</text>
    <ellipse cx="36" cy="27" rx="9" ry="4" fill="#fff" fill-opacity=".16" transform="rotate(-28 36 27)"/>
  </svg>`, 'seal wax');
}
if (STORY.gift) {
  const G = STORY.gift;
  const sec = el('section', 'gift grain');
  sec.id = 'gift';
  const head = el('div', 'sec-title rv');
  head.append(mixed(G.label || 'One more thing'));
  const env = el('button', 'envelope rv');
  env.setAttribute('aria-label', 'Open the envelope');
  const { back, pocket, flap } = envelopeArt();
  const card = el('div', 'card-wrap');
  const flip = el('div', 'flip');
  const front = el('div', 'face front');
  const backFace = el('div', 'face back');
  const dots = (n) => '•'.repeat(n);
  // only a picture of a card: the real details come from you
  const grouped = G.shown || `${dots(4)} ${dots(4)} ${dots(4)} ${dots(4)}`;
  // the spending cap, clear enough that she sees it before she shops
  const limitEl = () => { const b = el('span', 'c-limit'); b.append(el('span', 'caps', 'Spend up to'), el('strong', null, G.limit)); return b; };
  const top = el('div', 'c-top');
  top.append(el('span', 'c-brand script', STORY.title), limitEl());
  const chip = el('div', 'chip');
  const numEl = el('div', 'c-num', grouped);
  const row = el('div', 'c-row');
  const nm = el('div'); nm.append(el('span', 'c-lab caps', 'Name'), el('span', 'c-val', dots(8)));
  const ex = el('div'); ex.append(el('span', 'c-lab caps', 'Expires'), el('span', 'c-val', '••/••'));
  row.append(nm, ex);
  const corners = () => ['tl', 'tr', 'bl'].map((k) => svgEl('<svg viewBox="0 0 40 40"><path d="M3 22 C3 10 10 3 22 3 M3 30 C3 14 14 3 30 3 M9 9 C13 13 15 17 13 21 C11 24 7 22 8 19 C9 16 13 17 13 20" fill="none" stroke="url(#gold)" stroke-width="1.2" stroke-linecap="round"/><circle cx="22" cy="3" r="1.4" fill="url(#gold)"/><circle cx="3" cy="22" r="1.4" fill="url(#gold)"/></svg>', `c-corner ${k}`));
  const guilloche = () => { let d = ''; for (let k = 0; k < 9; k++) { let p = `M -5 ${30 + k * 4}`; for (let x = -5; x <= 165; x += 2) p += ` L ${x} ${(30 + k * 4 + Math.sin(x / 9 + k * .7) * 7 + Math.sin(x / 23) * 5).toFixed(2)}`; d += `<path d="${p}"/>`; } return svgEl(`<svg viewBox="0 0 160 100" preserveAspectRatio="none"><g fill="none" stroke="rgba(232,203,132,.12)" stroke-width=".35">${d}</g></svg>`, 'c-guill'); };
  front.append(svgEl('<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9c7a34"/><stop offset=".35" stop-color="#f3dc9a"/><stop offset=".6" stop-color="#b8913f"/><stop offset=".85" stop-color="#f7e7b4"/><stop offset="1" stop-color="#9c7a34"/></linearGradient></defs></svg>'),
    guilloche(), el('i', 'c-foil'), ...corners(), top, chip, numEl, row, flower('rose-crimson', { right: '-4%', bottom: '-16%', width: '30%', '--r0': '-4deg', '--r1': '-1deg', zIndex: 0 }));
  chip.innerHTML = '<svg viewBox="0 0 52 40"><rect x=".5" y=".5" width="51" height="39" rx="7" fill="url(#gold)"/><path d="M0 14 H17 M0 26 H17 M35 14 H52 M35 26 H52 M17 0 V40 M35 0 V40 M17 20 H35" stroke="#7a5a22" stroke-opacity=".55" stroke-width="1.1" fill="none"/></svg>';
  const strip = el('div', 'magstrip');
  const cvvRow = el('div', 'cvv');
  cvvRow.append(el('span', 'c-lab caps', 'CVV'), el('span', 'c-cvv', '•••'));
  backFace.append(el('i', 'c-foil'), strip, cvvRow, svgEl('<svg viewBox="0 0 100 100"><path d="M50 82 C 22 62 14 46 21 34 C 28 22 44 23 50 36 C 56 23 72 22 79 34 C 86 46 78 62 50 82 Z" fill="none" stroke="url(#gold)" stroke-width="1.6"/></svg>', 'c-heart'), el('p', 'c-hint', 'Tap again to turn it back'));
  flip.append(front, backFace);
  card.append(flip);
  const waxSeal = waxHeart('II', 12);
  env.append(back, card, pocket, flap, waxSeal);
  const after = el('div', 'gift-words');
  after.append(el('p', 'gift-note', G.note || ''));
  const actions = el('div', 'gift-actions');
  const ask = el('button', 'gift-btn main caps', G.ask || 'Get the card details from me');
  const askNote = el('p', 'gift-ask-note');
  let asked = false;
  ask.onclick = (e) => {
    e.stopPropagation();
    askNote.textContent = G.askFallback || '';
    // one email to you, so you know she's ready to shop
    const key = STORY.answers && STORY.answers.web3formsKey;
    if (asked || !key) return;
    asked = true;
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: key, subject: 'The gift was opened', from_name: STORY.title || 'Two years', message: 'The gift was opened and "' + (G.ask || 'Get the card details from me') + '" was tapped.' }),
    }).catch(() => { asked = false; });
  };
  actions.append(ask);
  after.append(actions, askNote);
  const hint = el('div', 'gift-hint caps', 'Tap to open');
  env.onclick = () => {
    if (!env.classList.contains('open')) {
      env.classList.add('open');
      envelopeSound();
      env.setAttribute('aria-label', 'Turn the card over');
      sec.classList.add('opened');
      return;
    }
    flip.classList.toggle('over');
  };
  sec.append(head, env, hint, after,
    hang('lilac-dufour', { left: '2vw', width: 'clamp(220px, 30vw, 480px)', '--r0': '-12deg', '--r1': '-6deg' }, '12vh'),
    flower('rose-crimson', { right: '-3vw', bottom: '-8vh', width: 'clamp(200px, 26vw, 420px)', scale: '-1 1', '--r0': '-6deg', '--r1': '-2deg', '--sw': '8s' }),
    petals(8, 14));
  main.append(sec);
}

// ---------------------------------------------------------------- ending, framed in a garland
const end = el('footer', 'ending grain');
const again = el('a', null, 'Read it again');
again.href = '#';
again.onclick = (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); };
// only the verse types itself; the words after it slide up together
const typed = STORY.verse ? [[el('p', 'verse typed', STORY.verse), 42]] : [];
const rise = el('div', 'rise');
rise.append(el('h2', 'script', STORY.ending || ''), el('div', 'caps bracket', STORY.dates || ''));
again.classList.add('later');
end.append(...typed.map(([n]) => n), rise, again, petals(16, 8));
// every character becomes its own span, so the lines keep their shape while they fill in
for (const [n] of typed) {
  const txt = n.textContent; n.textContent = '';
  n._chars = graphemes(txt).map((c) => { const sp = el('span', 'tc', c); n.append(sp); return sp; });
}
const caret = el('span', 'caret');
async function typeEnding() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const [n, ms] of typed) {
    n.classList.add('going');
    for (const c of n._chars) {
      c.classList.add('on');
      if (calm) continue;
      c.after(caret);
      await new Promise((ok) => setTimeout(ok, c.textContent === ' ' ? ms * 1.6 : ms));
    }
    if (!calm) await new Promise((ok) => setTimeout(ok, 380));
  }
  caret.classList.add('rest');
  rise.classList.add('on');
  setTimeout(() => again.classList.add('on'), calm ? 0 : 900);
}
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); setTimeout(typeEnding, 350); } }, { threshold: 0.35 }).observe(end);
const garland = [
  ['rose-pink', { left: '-2vw', width: 'clamp(190px, 25vw, 400px)', '--r0': '-12deg', '--r1': '-6deg' }, true],
  ['lilac-dufour', { left: '19vw', width: 'clamp(160px, 20vw, 330px)', '--r0': '4deg', '--r1': '10deg', '--sw': '8s' }, true],
  ['lilac-curtis', { right: '18vw', width: 'clamp(150px, 18vw, 300px)', '--r0': '-10deg', '--r1': '-4deg', '--sw': '9s' }, true],
  ['rose-crimson', { right: '-2vw', width: 'clamp(190px, 25vw, 400px)', '--r0': '6deg', '--r1': '12deg' }, true],
  ['lilac-dufour', { left: '-6vw', bottom: '-6vw', width: 'clamp(210px, 28vw, 450px)', '--r0': '2deg', '--r1': '6deg' }],
  ['rose-pink', { left: '20vw', bottom: '-10vw', width: 'clamp(170px, 21vw, 340px)', '--r0': '-6deg', '--r1': '-2deg', '--sw': '8s' }],
  ['rose-crimson', { right: '22vw', bottom: '-10vw', width: 'clamp(170px, 20vw, 330px)', '--r0': '2deg', '--r1': '5deg' }],
  ['rose-violet', { right: '-5vw', bottom: '-6vw', width: 'clamp(200px, 27vw, 430px)', '--r0': '-4deg', '--r1': '0deg', '--sw': '9s' }],
];
for (const [n, css, top] of garland) end.append(top ? hang(n, css, '9vw') : flower(n, css));
main.append(end);

// ---------------------------------------------------------------- lightbox
const lb = el('div', 'lightbox');
const lbInner = el('div', 'inner');
lb.append(lbInner);
document.body.append(lb);
function openLightbox(m, i) {
  lbInner.innerHTML = '';
  const g = el('div', 'gilt');
  const a = el('div', 'art');
  if (m.src && isVideo(m.src)) {
    const v = el('video');
    v.src = m.src; v.controls = true; v.playsInline = true; v.setAttribute('playsinline', '');
    v.onclick = (e) => e.stopPropagation();
    // the song steps aside while a video plays with sound, and comes back after
    const hush = () => { if (!v.muted && !audio.paused) { songWasOn = true; audio.pause(); } };
    v.onvolumechange = hush;
    a.append(v);
    hush();
    v.play().catch(() => {
      // sound was refused: play it silently and let the song carry on
      v.muted = true; v.play().catch(() => {});
      if (songWasOn) { songWasOn = false; playMusic().catch(() => {}); }
    });
  } else if (m.src) { const img = el('img'); img.src = m.src; img.alt = m.caption || ''; a.append(img); }
  else { const d = daub(i); d.style.setProperty('--ar', ASPECTS[i % ASPECTS.length]); a.append(d); }
  g.append(a);
  for (const c of ['tl', 'tr', 'bl', 'br']) g.append(fromSVG(CORNER(c)));
  lbInner.append(g);
  if (m.date || m.caption) {
    const t = roughen(el('div', 'tag torn'), 300 + i);
    if (m.date) t.append(el('div', 'when caps bracket', m.date));
    if (m.caption) t.append(el('p', null, m.caption));
    lbInner.append(t);
  }
  lb.classList.add('on');
}
let songWasOn = false;
function closeLightbox() {
  lb.classList.remove('on');
  lb.querySelectorAll('video').forEach((v) => v.pause());
  if (songWasOn) { songWasOn = false; playMusic().catch(() => {}); }
}
lb.onclick = closeLightbox;
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

// ---------------------------------------------------------------- seams
// where one section meets the next, both fade through one shared colour,
// so the page reads as one long piece rather than stacked blocks
{
  const edge = (sec, end) => {
    const c = sec.classList;
    if (c.contains('country')) return end === 'top' ? '#a99bb3' : '#3d3030';
    if (c.contains('ask') || c.contains('gift')) return end === 'top' ? '#ba9ecf' : '#b194ca';
    if (c.contains('gallery')) return '#efe5d3';
    if (c.contains('letter')) return '#1d0b21';
    if (c.contains('hero')) return '#4b1f52';
    return '#2a0e30';
  };
  const mix = (a, b) => '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.substr(i, 2), 16) + parseInt(b.substr(i, 2), 16)) / 2).toString(16).padStart(2, '0')).join('');
  const secs = [...main.children];
  secs.forEach((sec, k) => {
    const next = secs[k + 1];
    if (!next) return;
    // only where the two sides are close enough in tone for a fade to look natural:
    // the questions into the paper gallery. Elsewhere the change of scene stays crisp.
    const kind = (x) => ['hero', 'valentines', 'country', 'ask', 'gallery', 'letter', 'gift', 'ending'].find((c) => x.classList.contains(c));
    const pair = `${kind(sec)}>${kind(next)}`;
    if (pair !== 'ask>gallery') return;
    const c = mix(edge(sec, 'bottom'), edge(next, 'top'));
    const out = el('div', 'seam bottom'); out.style.setProperty('--c', c);
    const inn = el('div', 'seam top'); inn.style.setProperty('--c', c);
    sec.append(out);
    const bg = next.querySelector(':scope > .bg');
    bg ? bg.after(inn) : next.prepend(inn);
  });
}

// ---------------------------------------------------------------- frames you can feel
// As a frame travels up the screen it tips back a few degrees and the light slides across
// the gold, like walking past a picture on a wall. On a Mac the pointer tilts it too.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const live = new Set();
  const seen = new IntersectionObserver((es) => { for (const e of es) e.isIntersecting ? live.add(e.target) : live.delete(e.target); });
  const frames = [...document.querySelectorAll('.country .gilt, .piece .gilt')];
  if (!calm) frames.forEach((g) => seen.observe(g));
  let ticking = false;
  const paint = () => {
    ticking = false;
    const vh = innerHeight;
    for (const g of live) {
      if (g._hover) continue;
      const r = g.getBoundingClientRect();
      const p = Math.max(-1, Math.min(1, ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2)));
      g.style.setProperty('--tx', `${(p * 4).toFixed(2)}deg`);
      g.style.setProperty('--sx', (0.5 + p * 0.5).toFixed(3));
    }
  };
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
  if (!calm) { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); ask(); }
  if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    for (const g of frames) {
      g.addEventListener('pointermove', (e) => {
        const r = g.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        g._hover = true;
        g.style.setProperty('--ty', `${(x * 7).toFixed(2)}deg`);
        g.style.setProperty('--tx', `${(-y * 6).toFixed(2)}deg`);
        g.style.setProperty('--sx', (0.5 + x).toFixed(3));
      });
      g.addEventListener('pointerleave', () => { g._hover = false; g.style.setProperty('--ty', '0deg'); ask(); });
    }
  }
}

// ---------------------------------------------------------------- motion
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
document.querySelectorAll('.rv').forEach((n) => io.observe(n));

const narrow = () => innerWidth <= 600;
function sizePans() {
  for (const { pan, row } of pans) pan.style.height = narrow() ? '' : `${row.scrollWidth - innerWidth + innerHeight}px`;
  movePans();
}
function movePans() {
  if (narrow()) return;
  for (const { pan, row } of pans) {
    const rect = pan.getBoundingClientRect();
    const span = pan.offsetHeight - innerHeight;
    const p = span > 0 ? Math.min(1, Math.max(0, -rect.top / span)) : 0;
    row.style.transform = `translate3d(${-p * Math.max(0, row.scrollWidth - innerWidth)}px, 0, 0)`;
  }
}
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { movePans(); ticking = false; });
}, { passive: true });
addEventListener('resize', sizePans);
addEventListener('load', sizePans);
document.fonts.ready.then(sizePans);
sizePans();

// Preview shortcut: ?open skips the opening screen (no music)
if (new URLSearchParams(location.search).has('open')) {
  loader.classList.add('gone');
  hero.classList.add('met', 'now');
  document.body.classList.remove('sealed');
}
