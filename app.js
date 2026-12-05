'use strict';
// Image qui ne se charge pas : on la masque (remplace l'ancien onerror inline)
document.addEventListener('error', (e) => { const t = e.target; if (t && t.tagName === 'IMG' && t.classList.contains('thumb')) t.style.visibility = 'hidden'; }, true);
/* ============ Utilitaires ============ */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (typeof u === 'string' && /^https:\/\//i.test(u) ? u : '');
const enc = encodeURIComponent;
const decodeHtml = (s) => { const t = document.createElement('textarea'); t.innerHTML = s || ''; return t.value; };
const fmt = (s) => { if (!isFinite(s) || s < 0) return '--:--'; s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const fmtDate = (d) => { try { return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } };
const store = {
  get(k, d) { try { const v = localStorage.getItem('adp.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('adp.' + k, JSON.stringify(v)); } catch (e) {} }
};
let toastTimer;
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 4000);
}
const ICON = {
  eq: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="5" y1="4" x2="5" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="19" y1="4" x2="19" y2="20"/><circle cx="5" cy="14" r="2.2" fill="currentColor"/><circle cx="12" cy="8" r="2.2" fill="currentColor"/><circle cx="19" cy="16" r="2.2" fill="currentColor"/></svg>',
  plus: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  queue: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="15" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="11" y2="18"/><polygon points="16 14 22 17.5 16 21 16 14" fill="currentColor"/></svg>',
  pip: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="12" y="11" width="8" height="7" rx="1" fill="currentColor"/></svg>',
  arrUp: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 15 12 9 18 15"/></svg>',
  arrDown: '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
  grip: '<svg aria-hidden="true" width="14" height="18" viewBox="0 0 14 18" fill="currentColor"><circle cx="4" cy="4" r="1.6"/><circle cx="10" cy="4" r="1.6"/><circle cx="4" cy="9" r="1.6"/><circle cx="10" cy="9" r="1.6"/><circle cx="4" cy="14" r="1.6"/><circle cx="10" cy="14" r="1.6"/></svg>',
  play: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"/></svg>',
  pause: '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
  prev: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="19 20 9 12 19 4 19 20"/><rect x="5" y="4" width="2" height="16"/></svg>',
  next: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 4 15 12 5 20 5 4"/><rect x="17" y="4" width="2" height="16"/></svg>',
  back: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10"/></svg>',
  fwd: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.5 15a9 9 0 1 1-2.1-9.4L23 10"/></svg>',
  shuffle: '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>',
  up: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
  star: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9 12 2"/></svg>',
  starOn: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="#FF8A1F" stroke="#FF8A1F" stroke-width="2" stroke-linejoin="round"><polygon points="12 2 15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9 12 2"/></svg>',
  x: '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>'
};

/* ============ État ============ */
const TABS = [['home', 'Accueil'], ['ytmusic', 'YouTube Music'], ['music', 'Musique'], ['radios', 'Radios'], ['podcasts', 'Podcasts'], ['youtube', 'YouTube'], ['twitch', 'Twitch'], ['videos', 'Mes vidéos'], ['streaming', 'Streaming']];
const S = {
  tab: 'home',
  settings: Object.assign({ ytKey: '', twClientId: '', twToken: '', intensity: 1 }, store.get('settings', {})),
  fav: Object.assign({ radios: [], podcasts: [], ytChannels: [], twitch: [], amazon: [], ytPlaylists: [] }, store.get('fav', {})),
  ytm: { pl: null, items: [], loading: false, err: '', results: [], mine: [], mineLoading: false, dj: null },
  last: store.get('last', null),
  pos: store.get('pos', {}),
  music: { files: [], folderName: '', filter: '', loading: false, needsPermission: false },
  queue: [], qi: -1, shuffle: false,
  current: null, playing: false,
  radio: { list: [], label: '', loading: false, err: '' },
  pod: { results: [], open: null, eps: [], loading: false, err: '' },
  yt: { results: [], mode: 'video', loading: false, err: '', chanOpen: null, chanVideos: [] },
  tw: { live: {}, results: [], loading: false, err: '' },
  news: [], newsLoading: false
};
const saveSettings = () => store.set('settings', S.settings);
const saveFav = () => store.set('fav', S.fav);

/* ============ Réseau ============ */
function jsonp(url) {
  return new Promise((res, rej) => {
    const cb = '__adp' + Math.random().toString(36).slice(2);
    const s = document.createElement('script');
    const timer = setTimeout(() => { clean(); rej(new Error('Délai dépassé')); }, 12000);
    function clean() { clearTimeout(timer); try { delete window[cb]; } catch (e) {} s.remove(); }
    window[cb] = (d) => { clean(); res(d); };
    s.onerror = () => { clean(); rej(new Error('Réseau')); };
    s.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cb;
    document.head.appendChild(s);
  });
}
async function itunes(url) {
  try { const r = await fetch(url); if (!r.ok) throw new Error(); return await r.json(); }
  catch (e) { return jsonp(url); }
}
const RB = ['https://de1.api.radio-browser.info', 'https://nl1.api.radio-browser.info', 'https://at1.api.radio-browser.info'];
async function rb(path) {
  for (const h of RB) { try { const r = await fetch(h + path); if (r.ok) return await r.json(); } catch (e) {} }
  throw new Error('Annuaire des radios injoignable');
}
async function yt(path, params) {
  const key = S.settings.ytKey;
  if (!key) throw new Error('Ajoute ta clé YouTube dans Réglages');
  const u = new URL('https://www.googleapis.com/youtube/v3/' + path);
  Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
  u.searchParams.set('key', key);
  const r = await fetch(u);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const reason = j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason;
    if (reason === 'quotaExceeded') throw new Error('Quota YouTube du jour atteint, réessaie demain');
    throw new Error((j.error && j.error.message) || 'Erreur YouTube');
  }
  return j;
}
async function tw(path) {
  if (!S.settings.twClientId || !S.settings.twToken) throw new Error('Connecte Twitch dans Réglages');
  const r = await fetch('https://api.twitch.tv/helix/' + path, { headers: { 'Client-Id': S.settings.twClientId, Authorization: 'Bearer ' + S.settings.twToken } });
  if (r.status === 401) { S.settings.twToken = ''; saveSettings(); throw new Error('Session Twitch expirée : reconnecte-toi dans Réglages'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || 'Erreur Twitch');
  return j;
}

/* ============ Moteur audio ============ */
const A = { el: new Audio(), plain: new Audio(), ctx: null, an: null, data: null, active: null, decorative: true };
A.el.crossOrigin = 'anonymous';
[A.el, A.plain].forEach((el) => {
  el.preload = 'auto';
  el.addEventListener('timeupdate', () => { if (el === A.active) onTime(); });
  el.addEventListener('play', () => { if (el === A.active) { S.playing = true; updatePlayUI(); } });
  el.addEventListener('pause', () => { if (el === A.active) { S.playing = false; updatePlayUI(); savePos(true); } });
  el.addEventListener('ended', () => { if (el === A.active) next(true); });
  el.addEventListener('loadedmetadata', () => { if (el === A.active) onTime(); });
});
function ensureCtx() {
  if (A.ctx) return;
  try {
    A.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const src = A.ctx.createMediaElementSource(A.el);
    A.an = A.ctx.createAnalyser(); A.an.fftSize = 256; A.an.smoothingTimeConstant = 0.78;
    A.data = new Uint8Array(A.an.frequencyBinCount);
    A.pre = A.ctx.createGain();
    A.eq = EQ_BANDS.map((b) => { const f = A.ctx.createBiquadFilter(); f.type = b.t; f.frequency.value = b.f; if (b.t === 'peaking') f.Q.value = 1.1; return f; });
    src.connect(A.pre); let last = A.pre; A.eq.forEach((f) => { last.connect(f); last = f; }); last.connect(A.an);
    A.an.connect(A.ctx.destination);
    applyEq();
  } catch (e) { A.ctx = null; A.an = null; }
}
function stopAudio() {
  [A.el, A.plain].forEach((el) => { try { el.pause(); el.removeAttribute('src'); el.load(); } catch (e) {} });
  A.active = null;
}
async function playAudio(url, local) {
  stopVideo();
  ensureCtx();
  if (A.ctx && A.ctx.state === 'suspended') { try { await A.ctx.resume(); } catch (e) {} }
  stopAudio();
  const vol = $('#vol').value / 100;
  A.el.volume = vol; A.plain.volume = vol;
  A.active = A.el; A.decorative = !A.an;
  A.el.src = url;
  try { await A.el.play(); return; }
  catch (err) {
    if (err && err.name === 'NotAllowedError') throw err;
    if (local) throw err;
  }
  // La source refuse l'analyse (CORS) : lecture simple, visualiseur décoratif
  try { A.el.removeAttribute('src'); A.el.load(); } catch (e) {}
  A.active = A.plain; A.decorative = true;
  A.plain.src = url;
  await A.plain.play();
}

/* ============ Vidéo (YouTube / Twitch) ============ */
let ytReady = null;
function loadYT() {
  if (ytReady) return ytReady;
  ytReady = new Promise((res) => {
    if (window.YT && window.YT.Player) return res();
    window.onYouTubeIframeAPIReady = () => res();
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
  });
  return ytReady;
}
const V = { ytp: null, kind: null, ready: null, loading: false };
function setVidLoading(on) { V.loading = !!on; const el = $('#miniLoad'); if (el) el.hidden = !V.loading; }
function ytState(e) {
  if (V.kind !== 'youtube') return;
  const st = e.data;
  S.playing = st === 1; updatePlayUI();
  setVidLoading(st === 3 || st === -1);
  if (st === 0) next(true);
}
// Crée UNE fois le lecteur YouTube et le garde : les titres suivants ne rechargent que la vidéo
function ensureYT() {
  if (V.ready) return V.ready;
  V.ready = loadYT().then(() => new Promise((res) => {
    V.ytp = new YT.Player('ytp', {
      width: '100%', height: '100%',
      playerVars: { playsinline: 1, rel: 0, iv_load_policy: 3, modestbranding: 1 },
      events: {
        onReady: () => res(V.ytp),
        onStateChange: ytState,
        onError: () => { setVidLoading(false); toast('Cette vidéo ne peut pas être lue ici (restriction de son auteur). Passage au titre suivant…'); if (S.queue.length > 1) setTimeout(() => next(true), 1500); }
      }
    });
  })).catch((err) => { V.ready = null; throw err; });
  return V.ready;
}
function stopVideo() {
  if (V.ytp && V.ytp.stopVideo) { try { V.ytp.stopVideo(); } catch (e) {} }
  $('#twHost').innerHTML = ''; V.kind = null; setVidLoading(false);
  $('#dock').classList.remove('show');
}
async function startYouTube(id) {
  stopAudio();
  $('#twHost').innerHTML = ''; $('#twHost').style.display = 'none'; $('#ytHost').style.display = '';
  V.kind = 'youtube';
  $('#dock').classList.add('show');
  syncDock();
  setVidLoading(true);
  await ensureYT();
  if (V.kind !== 'youtube') return;
  V.ytp.loadVideoById(id);
}
function startTwitch(login) {
  stopAudio();
  if (V.ytp && V.ytp.stopVideo) { try { V.ytp.stopVideo(); } catch (e) {} }
  setVidLoading(false);
  V.kind = 'twitch';
  const host = location.hostname;
  if (!host) { toast('Twitch ne fonctionne que sur l\u2019appli en ligne (pas en fichier local).'); }
  const f = document.createElement('iframe');
  f.src = 'https://player.twitch.tv/?channel=' + enc(login) + '&parent=' + enc(host || 'localhost') + '&autoplay=true';
  f.allowFullscreen = true; f.setAttribute('allow', 'autoplay; fullscreen');
  f.title = 'Lecteur Twitch';
  $('#ytHost').style.display = 'none';
  const t = $('#twHost'); t.innerHTML = ''; t.style.display = ''; t.appendChild(f);
  $('#dock').classList.add('show');
  S.playing = true;
  syncDock();
}
function sizeYtmList() {
  const l = document.getElementById('ytmList'); if (!l) return;
  const v = document.querySelector('.ytm-main .slot, .ytm-main .ytm-cover');
  l.style.height = window.innerWidth > 1000 && v ? Math.max(280, v.offsetHeight) + 'px' : '60vh';
}
function afterRender() {
  fillInfo();
  const l = document.getElementById('ytmList'); if (!l) return;
  sizeYtmList();
  if (S.ytm.listScroll != null) l.scrollTop = S.ytm.listScroll;
  const curId = S.current && S.current.kind === 'youtube' ? S.current.id : null;
  if (curId && curId !== S.ytm.lastCur) {
    const c = l.querySelector('.item.cur');
    if (c) l.scrollTop = Math.max(0, c.offsetTop - l.clientHeight / 3);
  }
  S.ytm.lastCur = curId; S.ytm.listScroll = l.scrollTop;
  l.addEventListener('scroll', () => { S.ytm.listScroll = l.scrollTop; }, { passive: true });
}
function syncDock() {
  sizeYtmList();
  const d = $('#dock');
  if (!V.kind) { d.classList.remove('show'); return; }
  const slot = document.getElementById(V.kind === 'youtube' ? 'ytSlot' : 'twSlot');
  const r = slot && slot.getBoundingClientRect();
  if (r && r.width > 0 && !$('#big').classList.contains('show')) {
    d.classList.remove('mini');
    Object.assign(d.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', right: 'auto', bottom: 'auto' });
  } else {
    d.classList.add('mini');
    const w = Math.min(360, window.innerWidth - 24);
    const miniH = $('#mini').offsetHeight || 80;
    Object.assign(d.style, { left: '12px', top: 'auto', right: 'auto', bottom: (miniH + 12) + 'px', width: w + 'px', height: Math.round(w * 9 / 16 + 40) + 'px' });
  }
  $('#dockTitle').textContent = S.current ? S.current.title : '';
}
window.addEventListener('scroll', syncDock, { passive: true });
window.addEventListener('resize', syncDock);

/* ============ Lecture ============ */
async function playItem(item, queue, idx) {
  filmPause();
  if (queue) { S.queue = queue; S.qi = idx; } else { S.queue = []; S.qi = -1; }
  S.current = item;
  S.last = Object.assign({}, item, { pos: 0 });
  store.set('last', S.last);
  try {
    if (item.kind === 'local') {
      const f = S.music.files.find((x) => x.path === item.path);
      if (!f) throw new Error('Fichier introuvable : recharge ton dossier Musique');
      const file = f.file || (await f.handle.getFile());
      if (A.objUrl) URL.revokeObjectURL(A.objUrl);
      A.objUrl = URL.createObjectURL(file);
      await playAudio(A.objUrl, true);
    } else if (item.kind === 'radio') {
      await playAudio(item.url, false);
      rb('/json/url/' + enc(item.id)).catch(() => {});
    } else if (item.kind === 'podcast') {
      await playAudio(item.url, false);
      const p = S.pos[item.url];
      if (p && p > 10) { A.active.currentTime = p; toast('Reprise à ' + fmt(p)); }
    } else if (item.kind === 'youtube') {
      await startYouTube(item.id);
    } else if (item.kind === 'twitch') {
      startTwitch(item.id);
    }
  } catch (e) {
    S.playing = false;
    toast(e && e.name === 'NotAllowedError' ? 'Clique sur lecture pour démarrer.' : 'Impossible de lire cette source. ' + (e && e.message && e.name !== 'NotSupportedError' ? e.message : ''));
  }
  setMediaSession();
  renderMini(); renderBig();
  if (S.tab === 'home' || S.tab === 'music' || S.tab === 'podcasts' || S.tab === 'radios' || S.tab === 'ytmusic') render();
}
function togglePlay() {
  if (!S.current && S.last) return resume();
  if (V.kind === 'youtube' && V.ytp) { S.playing ? V.ytp.pauseVideo() : V.ytp.playVideo(); return; }
  if (V.kind === 'twitch') return;
  if (!A.active) { if (S.current) playItem(S.current, S.queue.length ? S.queue : null, S.qi); return; }
  if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume();
  A.active.paused ? A.active.play().catch(() => {}) : A.active.pause();
}
function next(auto) {
  if (!S.queue.length) { if (auto) { S.playing = false; updatePlayUI(); } return; }
  let i = S.shuffle ? Math.floor(Math.random() * S.queue.length) : S.qi + 1;
  if (i >= S.queue.length) { if (auto) { S.playing = false; updatePlayUI(); return; } i = 0; }
  playItem(S.queue[i], S.queue, i);
}
function prev() {
  if (A.active && A.active.currentTime > 5) { A.active.currentTime = 0; return; }
  if (V.kind === 'youtube' && V.ytp && V.ytp.getCurrentTime && V.ytp.getCurrentTime() > 5) { V.ytp.seekTo(0, true); return; }
  if (!S.queue.length) return;
  const i = Math.max(0, S.qi - 1);
  playItem(S.queue[i], S.queue, i);
}
function skip(sec) { if (A.active && isFinite(A.active.duration)) A.active.currentTime = Math.max(0, Math.min(A.active.duration, A.active.currentTime + sec)); }
function stopAll() {
  savePos(true); stopAudio(); stopVideo();
  S.current = null; S.playing = false; S.queue = []; S.qi = -1;
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = null;
  closeBig(); renderMini(); render();
}
function resume() {
  const l = S.last; if (!l) return;
  if (l.kind === 'local' && !S.music.files.find((x) => x.path === l.path)) { S.tab = 'music'; render(); toast('Recharge ton dossier Musique pour reprendre ce morceau.'); return; }
  playItem(l);
}
let lastSave = 0;
function savePos(force) {
  const c = S.current; if (!c || !A.active) return;
  const now = Date.now(); if (!force && now - lastSave < 5000) return; lastSave = now;
  const t = A.active.currentTime || 0;
  if (c.kind === 'podcast' && c.url) {
    S.pos[c.url] = t;
    const keys = Object.keys(S.pos); if (keys.length > 60) delete S.pos[keys[0]];
    store.set('pos', S.pos);
  }
  if (S.last) { S.last.pos = t; store.set('last', S.last); }
}
function onTime() {
  const el = A.active; if (!el) return;
  savePos(false);
  const live = !isFinite(el.duration);
  const pct = live ? 0 : (el.currentTime / el.duration) * 1000;
  const mr = $('#miniRange'); if (mr && document.activeElement !== mr) mr.value = pct || 0;
  const mc = $('#miniCur'); if (mc) mc.textContent = fmt(el.currentTime);
  const md = $('#miniDur'); if (md) md.textContent = live ? 'DIRECT' : fmt(el.duration);
  const br = $('#bigRange'); if (br && document.activeElement !== br) br.value = pct || 0;
  $('#bigCur').textContent = fmt(el.currentTime);
  $('#bigDur').textContent = live ? 'EN DIRECT' : fmt(el.duration);
  $('#bigSeek').style.visibility = live ? 'hidden' : 'visible';
}
function seekTo(v) { const el = A.active; if (el && isFinite(el.duration)) el.currentTime = (v / 1000) * el.duration; }
function setMediaSession() {
  if (!('mediaSession' in navigator) || !S.current) return;
  try {
    const art = safeUrl(S.current.art);
    navigator.mediaSession.metadata = new MediaMetadata({ title: S.current.title || '', artist: S.current.sub || '', album: 'A.Del Pulse', artwork: art ? [{ src: art, sizes: '512x512' }] : [] });
    navigator.mediaSession.setActionHandler('play', togglePlay);
    navigator.mediaSession.setActionHandler('pause', togglePlay);
    navigator.mediaSession.setActionHandler('nexttrack', () => next());
    navigator.mediaSession.setActionHandler('previoustrack', prev);
  } catch (e) {}
}
$('#vol').addEventListener('input', (e) => { const v = e.target.value / 100; A.el.volume = v; A.plain.volume = v; if (V.ytp && V.ytp.setVolume) V.ytp.setVolume(Number(e.target.value)); });
$('#bigRange').addEventListener('input', (e) => seekTo(e.target.value));

/* ============ Musique locale ============ */
const AUDIO_EXT = /\.(mp3|m4a|aac|ogg|oga|opus|flac|wav|weba)$/i;
const idb = {
  open() { return new Promise((res, rej) => { const r = indexedDB.open('adp', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  async get(k) { const db = await this.open(); return new Promise((res) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); },
  async set(k, v) { const db = await this.open(); return new Promise((res) => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(); t.onerror = () => res(); }); }
};
async function walkDir(dir, base, out) {
  for await (const [name, h] of dir.entries()) {
    if (h.kind === 'directory') await walkDir(h, base + name + '/', out);
    else if (AUDIO_EXT.test(name)) out.push({ name: name.replace(AUDIO_EXT, ''), path: base + name, folder: base.replace(/\/$/, ''), handle: h });
  }
}
async function loadDir(handle) {
  S.music.loading = true; S.music.folderName = handle.name; render();
  const out = [];
  try { await walkDir(handle, '', out); } catch (e) { toast('Lecture du dossier impossible.'); }
  out.sort((a, b) => a.path.localeCompare(b.path, 'fr'));
  S.music.files = out; S.music.loading = false; S.music.needsPermission = false;
  render();
}
async function pickFolder() {
  if (window.showDirectoryPicker) {
    try {
      const h = await window.showDirectoryPicker({ id: 'musique', mode: 'read' });
      await idb.set('musicDir', h);
      await loadDir(h);
    } catch (e) { if (e.name !== 'AbortError') toast('Dossier non accessible.'); }
  } else { $('#filePick').click(); }
}
$('#filePick').addEventListener('change', (e) => {
  const out = [];
  for (const f of e.target.files) {
    if (!AUDIO_EXT.test(f.name)) continue;
    const p = f.webkitRelativePath || f.name;
    out.push({ name: f.name.replace(AUDIO_EXT, ''), path: p, folder: p.split('/').slice(0, -1).join('/'), file: f });
  }
  out.sort((a, b) => a.path.localeCompare(b.path, 'fr'));
  S.music.files = out; S.music.folderName = out.length ? out[0].path.split('/')[0] : ''; render();
});
async function restoreFolder(ask) {
  if (!window.showDirectoryPicker) return;
  try {
    const h = await idb.get('musicDir'); if (!h) return;
    S.music.folderName = h.name;
    const opt = { mode: 'read' };
    let p = await h.queryPermission(opt);
    if (p !== 'granted' && ask) p = await h.requestPermission(opt);
    if (p === 'granted') await loadDir(h); else { S.music.needsPermission = true; render(); }
  } catch (e) {}
}
function musicList() {
  const f = S.music.filter.trim().toLowerCase();
  return f ? S.music.files.filter((x) => x.path.toLowerCase().includes(f)) : S.music.files;
}
const localItem = (x) => ({ kind: 'local', id: x.path, path: x.path, title: x.name, sub: x.folder || S.music.folderName || 'Ma musique' });

/* ============ Radios ============ */
const RADIO_CHIPS = [
  ['France', [['Top France', 'countrycode=FR'], ['Info FR', 'countrycode=FR&tag=news'], ['Hits FR', 'countrycode=FR&tag=pop']]],
  ['Maghreb', [['Algérie', 'countrycode=DZ'], ['Maroc', 'countrycode=MA'], ['Tunisie', 'countrycode=TN'], ['Raï', 'tag=rai'], ['Chaâbi', 'tag=chaabi'], ['Arabe / oriental', 'tag=arabic']]],
  ['Genres', [['Rap', 'tag=hiphop'], ['Rock', 'tag=rock'], ['Jazz', 'tag=jazz'], ['Électro', 'tag=electronic'], ['Classique', 'tag=classical'], ['Reggae', 'tag=reggae'], ['Soul', 'tag=soul'], ['Chill', 'tag=chillout']]]
];
const mapStation = (s) => ({ kind: 'radio', id: s.stationuuid, title: (s.name || '').trim(), sub: [s.country, (s.tags || '').split(',').slice(0, 3).join(', ')].filter(Boolean).join(' · '), url: s.url_resolved || s.url, art: s.favicon, bitrate: s.bitrate });
async function loadRadios(label, query) {
  S.radio = { list: [], label, loading: true, err: '' }; render();
  try {
    const data = await rb('/json/stations/search?hidebroken=true&order=votes&reverse=true&limit=80&' + query);
    const seen = new Set();
    S.radio.list = data.map(mapStation).filter((s) => {
      if (!safeUrl(s.url)) return false; // le site est en https : les flux http seraient bloqués
      const k = s.title.toLowerCase(); if (!k || seen.has(k)) return false; seen.add(k); return true;
    }).slice(0, 50);
  } catch (e) { S.radio.err = e.message; }
  S.radio.loading = false; render();
}
const isFavRadio = (id) => S.fav.radios.some((r) => r.id === id);

/* ============ Podcasts ============ */
const STARTER_PODCASTS = ["Au Cœur de l'Histoire", 'Affaires sensibles', 'Les Grandes Traversées', 'Historia podcast', 'Choses à Savoir Histoire'];
const mapPod = (p) => ({ id: String(p.collectionId), title: p.collectionName, sub: p.artistName, art: p.artworkUrl600 || p.artworkUrl100 });
async function searchPodcasts(q) {
  S.pod.loading = true; S.pod.err = ''; S.pod.open = null; render();
  try {
    const j = await itunes('https://itunes.apple.com/search?media=podcast&country=FR&limit=24&term=' + enc(q));
    S.pod.results = (j.results || []).map(mapPod);
    if (!S.pod.results.length) S.pod.err = 'Aucun podcast trouvé.';
  } catch (e) { S.pod.err = 'Recherche impossible pour le moment.'; }
  S.pod.loading = false; render();
}
async function fetchEpisodes(pid, limit) {
  const j = await itunes('https://itunes.apple.com/lookup?country=FR&entity=podcastEpisode&limit=' + (limit || 40) + '&id=' + enc(pid));
  const res = j.results || [];
  const show = res.find((r) => r.wrapperType === 'track' || r.kind === 'podcast') || {};
  const eps = res.filter((r) => r.wrapperType === 'podcastEpisode' && r.episodeUrl).map((e) => ({
    kind: 'podcast', id: String(e.trackId), title: e.trackName, sub: e.collectionName || show.collectionName || '',
    url: e.episodeUrl, art: e.artworkUrl600 || e.artworkUrl160 || show.artworkUrl600, date: e.releaseDate, dur: e.trackTimeMillis ? e.trackTimeMillis / 1000 : 0, pid: String(pid)
  }));
  eps.sort((a, b) => new Date(b.date) - new Date(a.date));
  return eps;
}
async function openPodcast(p) {
  S.pod.open = p; S.pod.eps = []; S.pod.loading = true; S.pod.err = ''; render();
  try { S.pod.eps = await fetchEpisodes(p.id, 50); if (!S.pod.eps.length) S.pod.err = 'Aucun épisode lisible trouvé.'; }
  catch (e) { S.pod.err = 'Épisodes indisponibles pour le moment.'; }
  S.pod.loading = false; render();
}
async function seedPodcasts() {
  if (store.get('seeded', false)) return;
  store.set('seeded', true);
  for (const name of STARTER_PODCASTS) {
    try {
      const j = await itunes('https://itunes.apple.com/search?media=podcast&country=FR&limit=1&term=' + enc(name));
      const p = j.results && j.results[0];
      if (p && !S.fav.podcasts.some((x) => x.id === String(p.collectionId))) S.fav.podcasts.push(mapPod(p));
    } catch (e) {}
  }
  saveFav(); render(); refreshNews();
}

/* ============ YouTube ============ */
function parseYtId(s) {
  s = (s || '').trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1, 12);
    if (u.searchParams.get('v')) return u.searchParams.get('v').slice(0, 11);
    const m = u.pathname.match(/\/(shorts|embed|live)\/([\w-]{11})/); if (m) return m[2];
  } catch (e) {}
  return '';
}
const mapVid = (sn, id) => ({ kind: 'youtube', id, title: decodeHtml(sn.title), sub: decodeHtml(sn.channelTitle || sn.videoOwnerChannelTitle || ''), art: (sn.thumbnails && (sn.thumbnails.high || sn.thumbnails.medium || sn.thumbnails.default) || {}).url, date: sn.publishedAt });
async function searchYT(q) {
  S.yt.loading = true; S.yt.err = ''; S.yt.results = []; S.yt.chanOpen = null; render();
  try {
    const j = await yt('search', { part: 'snippet', type: S.yt.mode === 'video' ? 'video' : 'channel', maxResults: 20, q, regionCode: 'FR' });
    S.yt.results = (j.items || []).map((it) => S.yt.mode === 'video'
      ? mapVid(it.snippet, it.id.videoId)
      : { id: it.id.channelId, title: decodeHtml(it.snippet.title), art: (it.snippet.thumbnails.default || {}).url, sub: decodeHtml(it.snippet.description || '') });
  } catch (e) { S.yt.err = e.message; }
  S.yt.loading = false; render();
}
const chanCache = {};
async function channelVideos(cid, n) {
  const c = chanCache[cid];
  if (c && Date.now() - c.t < 3600e3) return c.v;
  const ch = await yt('channels', { part: 'contentDetails', id: cid });
  const up = ch.items && ch.items[0] && ch.items[0].contentDetails.relatedPlaylists.uploads;
  if (!up) return [];
  const pl = await yt('playlistItems', { part: 'snippet', playlistId: up, maxResults: n || 12 });
  const v = (pl.items || []).map((it) => mapVid(it.snippet, it.snippet.resourceId.videoId));
  chanCache[cid] = { t: Date.now(), v };
  return v;
}
async function openChannel(ch) {
  S.yt.chanOpen = ch; S.yt.chanVideos = []; S.yt.loading = true; S.yt.err = ''; render();
  try { S.yt.chanVideos = await channelVideos(ch.id, 12); } catch (e) { S.yt.err = e.message; }
  S.yt.loading = false; render();
}

/* ============ Twitch ============ */
const redirectUri = () => location.origin + location.pathname;
function twLogin() {
  if (!S.settings.twClientId) { toast('Colle d’abord ton Client ID Twitch.'); return; }
  const st = Math.random().toString(36).slice(2);
  sessionStorage.setItem('adp.twstate', st);
  location.href = 'https://id.twitch.tv/oauth2/authorize?' + new URLSearchParams({ client_id: S.settings.twClientId, redirect_uri: redirectUri(), response_type: 'token', scope: '', state: st }).toString();
}
function twHandleRedirect() {
  if (!location.hash.includes('access_token')) return;
  const p = new URLSearchParams(location.hash.slice(1));
  const st = sessionStorage.getItem('adp.twstate');
  if (p.get('state') && st && p.get('state') === st) {
    S.settings.twToken = p.get('access_token'); saveSettings();
    toast('Twitch connecté !');
    S.tab = 'twitch';
  } else { toast('Connexion Twitch refusée (contrôle de sécurité).'); }
  sessionStorage.removeItem('adp.twstate');
  history.replaceState(null, '', location.pathname + location.search);
}
async function twRefreshLive() {
  const logins = S.fav.twitch.map((x) => x.id);
  if (!logins.length || !S.settings.twToken) { S.tw.live = {}; return; }
  try {
    const j = await tw('streams?first=100&' + logins.map((l) => 'user_login=' + enc(l)).join('&'));
    const live = {};
    (j.data || []).forEach((s) => { live[s.user_login.toLowerCase()] = { title: s.title, game: s.game_name, viewers: s.viewer_count }; });
    S.tw.live = live;
  } catch (e) { S.tw.err = e.message; }
}
async function twAdd(login) {
  login = (login || '').trim().toLowerCase().replace(/^.*twitch\.tv\//, '').replace(/[^a-z0-9_]/g, '');
  if (!login) return;
  if (S.fav.twitch.some((x) => x.id === login)) { toast('Déjà dans tes favoris.'); return; }
  try {
    const j = await tw('users?login=' + enc(login));
    const u = j.data && j.data[0];
    if (!u) { toast('Chaîne Twitch introuvable.'); return; }
    S.fav.twitch.push({ kind: 'twitch', id: u.login, title: u.display_name, art: u.profile_image_url });
    saveFav(); await twRefreshLive(); render(); toast(u.display_name + ' ajouté.');
  } catch (e) { toast(e.message); }
}
async function twSearch(q) {
  S.tw.loading = true; S.tw.err = ''; render();
  try {
    const j = await tw('search/channels?first=12&query=' + enc(q));
    S.tw.results = (j.data || []).map((c) => ({ id: c.broadcaster_login, title: c.display_name, art: c.thumbnail_url, live: c.is_live, game: c.game_name }));
  } catch (e) { S.tw.err = e.message; }
  S.tw.loading = false; render();
}

/* ============ Nouveautés ============ */
async function refreshNews() {
  if (S.newsLoading) return; S.newsLoading = true;
  const out = [];
  const weekAgo = Date.now() - 7 * 864e5;
  await Promise.all(S.fav.podcasts.slice(0, 10).map(async (p) => {
    try { const e = (await fetchEpisodes(p.id, 3))[0]; if (e) out.push({ type: 'podcast', item: e, isNew: new Date(e.date) > weekAgo, when: new Date(e.date).getTime() }); } catch (e) {}
  }));
  await twRefreshLive();
  S.fav.twitch.forEach((c) => { const l = S.tw.live[c.id]; if (l) out.push({ type: 'twitch', item: Object.assign({}, c, { sub: l.title }), live: l, when: Date.now() }); });
  if (S.settings.ytKey) {
    await Promise.all(S.fav.ytChannels.slice(0, 6).map(async (c) => {
      try { const v = (await channelVideos(c.id, 6))[0]; if (v) out.push({ type: 'youtube', item: v, isNew: new Date(v.date) > weekAgo, when: new Date(v.date).getTime() }); } catch (e) {}
    }));
  }
  out.sort((a, b) => (b.live ? 1 : 0) - (a.live ? 1 : 0) || b.when - a.when);
  S.news = out; S.newsLoading = false;
  if (S.tab === 'home' || S.tab === 'twitch') render();
}

/* ============ Rendu ============ */
const thumb = (art, letter) => safeUrl(art) ? '<img class="thumb" src="' + esc(art) + '" alt="" loading="lazy">' : '<span class="thumb" aria-hidden="true">' + esc(letter) + '</span>';
const KIND = { local: 'Ma musique', radio: 'Radio', podcast: 'Podcast', youtube: 'YouTube', twitch: 'Twitch' };
let REG = []; // objets référencés par les boutons
const ref = (o) => { REG.push(o); return REG.length - 1; };

function render() {
  REG = [];
  $('#tabs').innerHTML = TABS.map(([k, l]) => '<button class="tab' + (S.tab === k ? ' on' : '') + '" data-act="tab" data-arg="' + k + '"' + (S.tab === k ? ' aria-current="page"' : '') + '>' + l + '</button>').join('');
  $('#setbtn').classList.toggle('on', S.tab === 'settings');
  $('#view').innerHTML = (VIEWS[S.tab] || VIEWS.home)();
  const fs = document.getElementById('filmSlot'); if (fs) fs.appendChild(F.video);
  renderMini();
  requestAnimationFrame(syncDock);
  requestAnimationFrame(afterRender);
}

const VIEWS = {
  videos() {
    const m = S.films;
    let h = '<section><h2>Mes vidéos</h2><div class="row" style="margin-bottom:16px">' +
      '<button class="btn pri" data-act="pickFilms">' + (m.files.length ? 'Changer de dossier' : 'Choisir mon dossier Vidéos') + '</button>' +
      (m.needsPermission ? '<button class="btn ghost" data-act="restoreFilms">Rouvrir « ' + esc(m.folderName) + ' »</button>' : '') +
      '<button class="btn" data-act="eqToggle">' + ICON.eq + ' Égaliseur</button></div>';
    if (F.cur) {
      h += '<div class="film-stage"><div id="filmSlot" class="film-slot"></div><div class="film-bar"><div style="flex:1;min-width:0"><div class="t">' + esc(F.cur.name) + '</div><div class="muted small">' + esc(F.cur.folder || m.folderName) + ' · ' + esc(F.cur.ext.toUpperCase()) + '</div></div>' +
        '<label class="btn sm" style="cursor:pointer">Charger des sous-titres<input type="file" accept=".srt,.vtt" data-input="filmSub" hidden></label><button class="btn sm" data-act="closeFilm">Fermer</button></div>' +
        '<div id="filmMsg" class="film-msg' + (F.err ? ' err' : '') + '">' + esc(F.err || 'Double-clic sur l\u2019image pour le plein écran. Les sous-titres .srt du même nom sont chargés tout seuls.') + '</div></div>';
    }
    if (m.loading) return h + '<div class="empty">Lecture du dossier « ' + esc(m.folderName) + ' »…</div></section>';
    if (!m.files.length) return h + '<div class="empty">Choisis le dossier où sont tes films et vidéos : l\u2019appli les liste, sous-dossiers compris. Tout reste sur ton PC, rien n\u2019est envoyé sur internet.<br>Lisibles ici : MP4, WebM, la plupart des MKV et MOV. Les AVI (DivX), WMV et les pistes son AC3/DTS passent mieux dans VLC.' + (m.needsPermission ? '<br>Ton dossier « ' + esc(m.folderName) + ' » est mémorisé : clique sur « Rouvrir ».' : '') + '</div></section>';
    const list = filmList();
    h += '<form class="inline" data-form="filmFilter" style="margin-bottom:14px" role="search"><label class="sr" for="ff">Filtrer</label><input id="ff" type="search" placeholder="Chercher un film, une série, un dossier…" value="' + esc(m.filter) + '"></form>';
    h += '<p class="muted small">' + list.length + ' vidéo' + (list.length > 1 ? 's' : '') + ' · dossier « ' + esc(m.folderName) + ' »</p><div class="list">';
    h += list.slice(0, 500).map((x, i) => { const p = filmPos[x.path];
      return '<div class="item' + (F.cur && F.cur.path === x.path ? ' cur' : '') + '"><button class="round out" data-act="playFilm" data-i="' + i + '" aria-label="Regarder ' + esc(x.name) + '">' + ICON.play + '</button><div class="grow"><div class="t">' + esc(x.name) + '</div><div class="s">' + esc(x.folder || '—') + ' · ' + esc(x.ext.toUpperCase()) + (p > 30 ? ' · <span class="org">reprise à ' + fmt(p) + '</span>' : '') + (RISKY_EXT.test(x.path) ? ' · <span class="muted">souvent illisible ici (VLC)</span>' : '') + (S.films.subs[baseOf(x.path)] ? ' · sous-titres' : '') + '</div></div></div>'; }).join('');
    if (list.length > 500) h += '<p class="muted small">… et ' + (list.length - 500) + ' autres : utilise la recherche.</p>';
    return h + '</div></section>';
  },
  streaming() {
    const edit = !!S.streamEdit, list = streamList();
    let h = '<section><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Streaming</h2><button class="btn sm" data-act="streamEdit">' + (edit ? 'Terminé' : 'Modifier') + '</button></div>' +
      '<p class="muted" style="margin-top:0">Ces services protègent leurs vidéos et refusent de s\u2019afficher dans une autre appli : chaque tuile ouvre le site officiel dans un nouvel onglet, avec ton compte déjà connecté.</p><div class="stiles">';
    h += list.map((s, i) => {
      const hue = hueOf(s.name), c1 = s.c1 || 'hsl(' + hue + ',90%,58%)', c2 = s.c2 || 'hsl(' + hue + ',60%,12%)', fx = FX_HTML[s.fx] ? s.fx : 'culture';
      let dom = ''; try { dom = new URL(s.url).hostname.replace(/^www\./, ''); } catch (e) {}
      return '<div class="stile-w" style="--i:' + i + '"><a class="stile fx-' + fx + '" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" style="--c1:' + esc(c1) + ';--c2:' + esc(c2) + '"><span class="st-aur" aria-hidden="true"></span><span class="st-fx" aria-hidden="true">' + FX_HTML[fx] + '</span><span class="st-shine" aria-hidden="true"></span>' +
        '<span class="st-txt"><span class="st-tag">' + esc(s.tag || dom) + '</span><span class="stile-n">' + esc(s.name) + '</span><span class="stile-d">' + esc(dom) + ' ↗</span></span><span class="st-play" aria-hidden="true">' + ICON.play + '</span></a>' +
        (edit ? '<button class="round sm stile-x" data-act="streamDel" data-i="' + i + '" aria-label="Retirer ' + esc(s.name) + '">' + ICON.x + '</button>' : '') + '</div>'; }).join('');
    h += '</div>';
    if (edit) h += '<form class="inline" data-form="streamAdd" style="margin-top:18px"><label class="sr" for="sn">Nom</label><input id="sn" type="text" placeholder="Nom (ex. Molotov)" style="flex:1 1 160px"><label class="sr" for="su">Adresse</label><input id="su" type="url" placeholder="https://…"><button class="btn pri">Ajouter</button></form><div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="streamReset">Revenir à la liste d\u2019origine</button></div>';
    return h + '</section>';
  },
  home() {
    const c = S.current || S.last;
    let h = '<section><h2>Reprendre l’écoute</h2>';
    if (c) {
      const isCur = !!S.current;
      h += '<div class="card glowcard resume"><div class="disc">' + (safeUrl(c.art) ? '<img src="' + esc(c.art) + '" alt="">' : '<i></i>') + '</div>' +
        '<div style="flex:1 1 320px;min-width:0;display:flex;flex-direction:column;gap:8px"><span class="kicker org">' + esc(KIND[c.kind] || '') + (c.sub ? ' · ' + esc(c.sub) : '') + '</span>' +
        '<span class="disp" style="font-size:32px;line-height:1.1">' + esc(c.title) + '</span>' +
        (!isCur && c.pos > 5 ? '<span class="muted small">Arrêté à ' + fmt(c.pos) + '</span>' : '') + '</div>' +
        '<div class="row"><button class="round huge" data-act="' + (isCur ? 'toggle' : 'resume') + '" aria-label="' + (isCur && S.playing ? 'Pause' : 'Lecture') + '">' + (isCur && S.playing ? ICON.pause : ICON.play) + '</button>' +
        (isCur && (c.kind !== 'youtube' && c.kind !== 'twitch') ? '<button class="btn ghost" data-act="openBig">Grand lecteur</button>' : '') + '</div></div>';
    } else h += '<div class="empty">Rien en cours pour l’instant. Lance une radio, un podcast ou ta musique : la prochaine fois, tu le retrouveras ici.</div>';
    h += '</section>';

    h += '<section><div class="row" style="justify-content:space-between;margin-bottom:14px"><h2 style="margin:0">Nouveautés</h2><button class="btn sm" data-act="refreshNews">' + (S.newsLoading ? 'Mise à jour…' : 'Actualiser') + '</button></div>';
    if (S.news.length) {
      h += '<div class="grid">' + S.news.slice(0, 12).map((n) => {
        const it = n.item;
        return '<button class="tile" data-act="play" data-ref="' + ref({ item: it }) + '"><div class="row" style="justify-content:space-between"><span class="kicker">' + esc(KIND[n.type]) + '</span>' +
          (n.live ? '<span class="badge live">EN DIRECT</span>' : n.isNew ? '<span class="badge new">NOUVEAU</span>' : '') + '</div>' +
          '<span class="disp" style="font-size:19px;line-height:1.15">' + esc(n.type === 'twitch' ? it.title : it.title) + '</span>' +
          '<span class="muted small" style="margin-top:auto">' + esc(n.type === 'twitch' ? (n.live.game ? n.live.game + ' · ' : '') + n.live.viewers + ' spectateurs' : (it.sub || '') + (it.date ? ' · ' + fmtDate(it.date) : '')) + '</span></button>';
      }).join('') + '</div>';
    } else h += '<div class="empty">' + (S.newsLoading ? 'Recherche des nouveaux épisodes et des lives…' : 'Ajoute des podcasts, des chaînes YouTube ou des streamers Twitch en favoris : leurs nouveautés apparaîtront ici.') + '</div>';
    h += '</section>';

    const favs = [].concat(
      S.fav.radios.map((x) => ({ x, k: 'radio', l: 'R' })), S.fav.podcasts.map((x) => ({ x, k: 'podcast', l: 'P' })),
      S.fav.ytChannels.map((x) => ({ x, k: 'ytchan', l: 'Y' })), S.fav.twitch.map((x) => ({ x, k: 'twitch', l: 'T' })), S.fav.ytPlaylists.map((x) => ({ x, k: 'ytpl', l: '♪' })));
    h += '<section><h2>Mes favoris</h2>';
    if (favs.length) {
      const lbl = { radio: 'Radio', podcast: 'Podcast', ytchan: 'YouTube', twitch: 'Twitch', ytpl: 'Playlist YouTube Music' };
      h += '<div class="grid sm">' + favs.map((f) => '<button class="tile" data-act="openFav" data-ref="' + ref(f) + '">' + thumb(f.x.art, f.l) +
        '<span class="t">' + esc(f.x.title) + '</span><span class="muted small">' + lbl[f.k] + (f.k === 'twitch' && S.tw.live[f.x.id] ? ' · <span class="org">en direct</span>' : '') + '</span></button>').join('') + '</div>';
    } else h += '<div class="empty">Tes radios, podcasts, chaînes et playlists favoris s’afficheront ici. Utilise l’étoile ☆ dans chaque rubrique.</div>';
    return h + '</section>';
  },

  music() {
    const m = S.music;
    let h = '<section><h2>Ma musique</h2><div class="row" style="margin-bottom:16px">' +
      '<button class="btn pri" data-act="pickFolder">' + (m.files.length ? 'Changer de dossier' : 'Choisir mon dossier Musique') + '</button>' +
      (m.needsPermission ? '<button class="btn ghost" data-act="restoreFolder">Rouvrir « ' + esc(m.folderName) + ' »</button>' : '') +
      (m.files.length ? '<button class="btn" data-act="playAll">' + ICON.play + ' Tout lire</button><button class="btn" data-act="shuffleAll">' + ICON.shuffle + ' Aléatoire</button>' : '') + '</div>';
    if (m.loading) return h + '<div class="empty">Lecture du dossier « ' + esc(m.folderName) + ' »…</div></section>';
    if (!m.files.length) return h + '<div class="empty">Choisis le dossier où sont tes MP3 : l’appli liste tous les morceaux, sous-dossiers compris. Rien n’est envoyé sur internet, tout reste sur ton PC.' + (m.needsPermission ? '<br>Ton dossier « ' + esc(m.folderName) + ' » est mémorisé : clique sur « Rouvrir » pour autoriser à nouveau l’accès.' : '') + '</div></section>';
    const list = musicList();
    h += '<form class="inline" data-form="musicFilter" style="margin-bottom:14px" role="search"><label class="sr" for="mf">Filtrer</label><input id="mf" type="search" placeholder="Filtrer par titre, artiste, dossier…" value="' + esc(m.filter) + '"></form>';
    h += '<p class="muted small">' + list.length + ' morceau' + (list.length > 1 ? 'x' : '') + ' · dossier « ' + esc(m.folderName) + ' »</p><div class="list">';
    const shown = list.slice(0, 500);
    h += shown.map((x, i) => '<div class="item' + (S.current && S.current.path === x.path ? ' cur' : '') + '"><button class="round out" data-act="playLocal" data-i="' + i + '" aria-label="Lire ' + esc(x.name) + '">' + ICON.play + '</button><div class="grow"><div class="t">' + esc(x.name) + '</div><div class="s">' + esc(x.folder || '—') + '</div></div><button class="round sm" data-act="qAdd" data-ref="' + ref({ item: localItem(x) }) + '" aria-label="Ajouter à la file" title="Ajouter à la file">' + ICON.plus + '</button></div>').join('');
    if (list.length > 500) h += '<p class="muted small">… et ' + (list.length - 500) + ' autres : utilise le filtre.</p>';
    return h + '</div></section>';
  },

  radios() {
    let h = '<section><h2>Radios</h2><form class="inline" data-form="radioSearch" role="search" style="margin-bottom:18px"><label class="sr" for="rq">Chercher une radio</label><input id="rq" type="search" placeholder="Nom d’une radio (ex. : Chaîne 3, FIP, Beur FM…)"><button class="btn pri">Chercher</button></form>';
    h += RADIO_CHIPS.map(([g, chips]) => '<div style="margin-bottom:12px"><div class="kicker" style="margin-bottom:8px">' + g + '</div><div class="row">' +
      chips.map(([l, q]) => '<button class="chip' + (S.radio.label === l ? ' on' : '') + '" data-act="radioChip" data-ref="' + ref({ l, q }) + '">' + l + '</button>').join('') + '</div></div>').join('');
    h += '</section>';
    if (S.fav.radios.length) h += '<section><h2>Mes radios</h2><div class="list">' + S.fav.radios.map((r) => radioRow(r)).join('') + '</div></section>';
    h += '<section>';
    if (S.radio.loading) h += '<div class="empty">Recherche des radios « ' + esc(S.radio.label) + ' »…</div>';
    else if (S.radio.err) h += '<div class="empty err">' + esc(S.radio.err) + '</div>';
    else if (S.radio.label) {
      h += '<h2>' + esc(S.radio.label) + '</h2>' + (S.radio.list.length ? '<div class="list">' + S.radio.list.map((r) => radioRow(r)).join('') + '</div>' : '<div class="empty">Aucune radio compatible trouvée.</div>');
      h += '<p class="muted small" style="margin-top:12px">Annuaire communautaire Radio Browser. Seules les radios en connexion sécurisée (https) sont affichées.</p>';
    }
    return h + '</section>';
  },

  podcasts() {
    let h = '<section><h2>Podcasts</h2><form class="inline" data-form="podSearch" role="search"><label class="sr" for="pq">Chercher un podcast</label><input id="pq" type="search" placeholder="Nom ou thème (ex. : histoire, culture, Stéphane Bern…)"><button class="btn pri">Chercher</button></form></section>';
    if (S.pod.open) {
      const p = S.pod.open;
      h += '<section><div class="row" style="margin-bottom:16px"><button class="btn" data-act="podBack">← Retour</button>' + thumb(p.art, 'P') + '<div class="grow" style="flex:1;min-width:0"><h2 style="margin:0">' + esc(p.title) + '</h2><span class="muted small">' + esc(p.sub || '') + '</span></div>' + favPodBtn(p) + '</div>';
      if (S.pod.loading) h += '<div class="empty">Chargement des épisodes…</div>';
      else if (S.pod.err) h += '<div class="empty err">' + esc(S.pod.err) + '</div>';
      else h += '<div class="list">' + S.pod.eps.map((e, i) => {
        const pos = S.pos[e.url];
        return '<div class="item' + (S.current && S.current.url === e.url ? ' cur' : '') + '"><button class="round out" data-act="playEp" data-i="' + i + '" aria-label="Lire l’épisode">' + ICON.play + '</button><div class="grow"><div class="t">' + esc(e.title) + '</div><div class="s">' + fmtDate(e.date) + (e.dur ? ' · ' + fmt(e.dur) : '') + (pos > 10 ? ' · <span class="org">reprise à ' + fmt(pos) + '</span>' : '') + '</div></div><button class="round sm" data-act="qAdd" data-ref="' + ref({ item: e }) + '" aria-label="Ajouter à la file" title="Ajouter à la file">' + ICON.plus + '</button></div>';
      }).join('') + '</div>';
      return h + '</section>';
    }
    if (S.pod.loading) h += '<div class="empty">Recherche…</div>';
    else if (S.pod.err) h += '<div class="empty err">' + esc(S.pod.err) + '</div>';
    if (S.pod.results.length) h += '<section><h2>Résultats</h2><div class="grid sm">' + S.pod.results.map((p) => podTile(p)).join('') + '</div></section>';
    h += '<section><h2>Mes podcasts</h2>' + (S.fav.podcasts.length ? '<div class="grid sm">' + S.fav.podcasts.map((p) => podTile(p)).join('') + '</div>' : '<div class="empty">Cherche un podcast et ajoute-le avec l’étoile.</div>') + '</section>';
    return h;
  },

  ytmusic() {
    const m = S.ytm;
    let h = '<section><h2>YouTube Music</h2>';
    if (m.pl) {
      const p = m.pl, playing = V.kind === 'youtube';
      const pos = S.current && S.current.kind === 'youtube' && S.queue.length > 1 ? (S.qi + 1) + ' / ' + S.queue.length : '';
      h += '<div class="ytm-grid"><div class="ytm-main">' +
        (playing ? '<div id="ytSlot" class="slot ytm-video"></div>'
          : '<button class="ytm-cover" data-act="plPlay" aria-label="Lire la playlist">' + (safeUrl(p.art) ? '<img src="' + esc(p.art) + '" alt="">' : '') + '<span class="ytm-cover-play">' + ICON.play + '</span></button>') +
        '<div class="row" style="margin-bottom:12px;flex-wrap:nowrap"><button class="btn" data-act="plBack">← Retour</button>' + thumb(p.art, '♪') + '<div style="flex:1;min-width:0"><h2 style="margin:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(p.title) + '</h2><span class="muted small">' + esc(p.sub || '') + (m.items.length ? ' · ' + m.items.length + (m.items.length > 1 ? ' titres' : ' titre') : '') + '</span></div></div>' +
        '<div class="row">' + (m.items.length ? '<button class="btn pri" data-act="plPlay">' + ICON.play + ' Tout lire</button><button class="btn" data-act="plShuffle">' + ICON.shuffle + ' Aléatoire</button>' : '') +
        (p.liked || p.dj ? '' : '<button class="btn" data-act="favPl" aria-pressed="' + isFavPl(p.id) + '">' + (isFavPl(p.id) ? ICON.starOn + ' Enregistrée' : ICON.star + ' Enregistrer') + '</button>') + '</div></div>';
      h += '<aside class="ytm-side" aria-label="Titres de la playlist"><div class="ytm-list" id="ytmList">';
      if (m.loading) h += '<div class="empty">Chargement de la playlist…</div>';
      else if (m.err) h += '<div class="empty err">' + esc(m.err) + '</div>';
      else h += m.items.map((v, i) => '<div class="item' + (S.current && S.current.kind === 'youtube' && S.current.id === v.id ? ' cur' : '') + '"><button class="ytm-pick" data-act="plItem" data-i="' + i + '" aria-label="Lire ' + esc(v.title) + '"><span class="num">' + (i + 1) + '</span>' + thumb(v.art, '♪') + '<span class="grow"><span class="t">' + esc(v.title) + '</span><span class="s">' + esc(v.sub) + '</span></span></button><button class="round sm" data-act="qAdd" data-ref="' + ref({ item: v }) + '" aria-label="Ajouter à la file" title="Ajouter à la file">' + ICON.plus + '</button></div>').join('');
      h += '</div>' + (m.items.length > 1 ? '<div class="ytm-nav"><button class="btn" data-act="plPrevT" aria-label="Titre précédent">' + ICON.prev + ' Précédent</button>' + (pos ? '<span class="muted small" style="min-width:64px;text-align:center">' + pos + '</span>' : '') + '<button class="btn" data-act="plNextT" aria-label="Titre suivant">Suivant ' + ICON.next + '</button></div>' : '') + '</aside></div>' +
        '<div class="ytm-info"><div class="card info-artist" id="infoArtist" aria-live="polite">' + infoArtistHTML() + '</div><div class="card info-side" id="infoSide">' + infoSideHTML() + '</div></div>';
      return h + '</section>';
    }
    if (V.kind === 'youtube') h += '<div id="ytSlot" class="slot" style="max-width:820px;margin-bottom:20px"></div>';
    h += '<form class="inline" data-form="plLink" style="margin-bottom:10px"><label class="sr" for="pll">Lien de playlist</label><input id="pll" type="url" placeholder="Colle le lien d’une playlist YouTube ou YouTube Music (…list=…)"><button class="btn pri">Ouvrir</button></form>';
    h += '<p class="small muted" style="margin:0 0 6px">Ta playlist doit être <b>publique</b> ou <b>non répertoriée</b>. Pour tes playlists privées, connecte-toi avec Google ci-dessous.</p></section>';
    h += '<section><div class="row" style="justify-content:space-between;margin-bottom:14px"><h2 style="margin:0">Mes playlists</h2>' +
      (gLogged() ? '<span class="row"><button class="btn sm" data-act="gRefresh">Actualiser</button><button class="btn sm" data-act="gLogout">Se déconnecter</button></span>' : '') + '</div>';
    if (!S.settings.gClientId) h += '<div class="empty">Pour voir toutes tes playlists (même privées) et tes titres aimés, ajoute ton ID client Google dans <button class="btn sm ghost" data-act="tab" data-arg="settings">Réglages</button>.</div>';
    else if (!gLogged()) h += '<div class="empty">' + (G.was ? 'Ta session Google a expiré (elle dure une heure). Un clic suffit pour la renouveler.' : 'Connecte ton compte Google pour afficher tes playlists YouTube Music.') + ' <button class="btn sm pri" data-act="gLogin">' + (G.was ? 'Reconnexion rapide' : 'Se connecter avec Google') + '</button></div>';
    else if (m.mineLoading) h += '<div class="empty">Chargement de tes playlists…</div>';
    else h += m.mine.length ? '<div class="grid sm">' + m.mine.map((p) => '<button class="tile" data-act="plOpen" data-ref="' + ref(p) + '">' + thumb(p.art, p.liked ? '♥' : '♪') + '<span class="t">' + esc(p.title) + '</span><span class="muted small">' + (p.count != null ? p.count + (p.count > 1 ? ' titres' : ' titre') : esc(p.sub || '')) + '</span></button>').join('') + '</div>' : '<div class="empty">Aucune playlist trouvée sur ce compte.</div>';
    h += '</section>';
    if (m.dj) h += '<section><h2>Dernière playlist de Sifr</h2><button class="tile" data-act="plDj" style="max-width:260px">' + thumb('', '♫') + '<span class="t">' + esc(m.dj.title) + '</span><span class="muted small">' + m.dj.items.length + ' titres</span></button></section>';
    if (S.fav.ytPlaylists.length) h += '<section><h2>Playlists enregistrées</h2><div class="grid sm">' + S.fav.ytPlaylists.map((p) => '<button class="tile" data-act="plOpen" data-ref="' + ref(p) + '">' + thumb(p.art, '♪') + '<span class="t">' + esc(p.title) + '</span><span class="muted small">' + esc(p.sub || '') + '</span></button>').join('') + '</div></section>';
    h += '<section><h2>Chercher des playlists</h2>';
    if (!S.settings.ytKey) h += '<div class="empty">Ajoute ta clé YouTube dans Réglages pour chercher des playlists.</div>';
    else h += '<form class="inline" data-form="plSearch" role="search" style="margin-bottom:14px"><label class="sr" for="pls">Chercher une playlist</label><input id="pls" type="search" placeholder="Ex. : raï années 90, Cheb Hasni, chill soirée…"><button class="btn pri">Chercher</button></form>';
    if (m.loading) h += '<div class="empty">Recherche…</div>';
    if (m.err) h += '<div class="empty err">' + esc(m.err) + '</div>';
    if (m.results.length) h += '<div class="grid sm">' + m.results.map((p) => '<button class="tile" data-act="plOpen" data-ref="' + ref(p) + '">' + thumb(p.art, '♪') + '<span class="t">' + esc(p.title) + '</span><span class="muted small">' + esc(p.sub) + '</span></button>').join('') + '</div>';
    h += '<p class="small muted" style="margin-top:14px">Astuce : demande à Sifr « fais-moi une playlist raï pour ce soir », il la compose et la lance.</p>';
    return h + '</section>';
  },

  youtube() {
    let h = '<section><h2>YouTube</h2>';
    const playing = V.kind === 'youtube';
    if (playing) h += '<div id="ytSlot" class="slot" style="margin-bottom:20px"></div>';
    if (!S.settings.ytKey) h += '<div class="empty" style="margin-bottom:16px">Pour chercher des vidéos, colle ta clé YouTube dans <button class="btn sm ghost" data-act="tab" data-arg="settings">Réglages</button>. En attendant, tu peux coller un lien de vidéo ci-dessous.</div>';
    else h += '<form class="inline" data-form="ytSearch" role="search" style="margin-bottom:12px"><label class="sr" for="yq">Chercher sur YouTube</label><input id="yq" type="search" placeholder="Chercher ' + (S.yt.mode === 'video' ? 'une vidéo' : 'une chaîne') + '…"><button class="btn pri">Chercher</button></form>' +
      '<div class="row" style="margin-bottom:14px"><button class="chip' + (S.yt.mode === 'video' ? ' on' : '') + '" data-act="ytMode" data-arg="video">Vidéos</button><button class="chip' + (S.yt.mode === 'channel' ? ' on' : '') + '" data-act="ytMode" data-arg="channel">Chaînes</button><span class="muted small">Environ 100 recherches par jour avec ta clé gratuite.</span></div>';
    h += '<form class="inline" data-form="ytLink"><label class="sr" for="yl">Lien de vidéo</label><input id="yl" type="url" placeholder="… ou colle un lien YouTube (youtube.com/watch?v=… ou youtu.be/…)"><button class="btn">Lire</button></form></section>';
    if (S.yt.loading) h += '<div class="empty">Chargement…</div>';
    if (S.yt.err) h += '<div class="empty err">' + esc(S.yt.err) + '</div>';
    if (S.yt.chanOpen) {
      const c = S.yt.chanOpen;
      h += '<section><div class="row" style="margin-bottom:14px"><button class="btn" data-act="ytChanBack">← Retour</button>' + thumb(c.art, 'Y') + '<h2 style="margin:0;flex:1">' + esc(c.title) + '</h2>' + favChanBtn(c) + '</div><div class="grid">' + S.yt.chanVideos.map((v) => vidCard(v)).join('') + '</div></section>';
    } else if (S.yt.results.length) {
      h += '<section><h2>Résultats</h2>' + (S.yt.mode === 'video'
        ? '<div class="grid">' + S.yt.results.map((v) => vidCard(v)).join('') + '</div>'
        : '<div class="list">' + S.yt.results.map((c) => '<div class="item">' + thumb(c.art, 'Y') + '<div class="grow"><div class="t">' + esc(c.title) + '</div><div class="s">' + esc(c.sub) + '</div></div><button class="btn sm" data-act="ytChan" data-ref="' + ref(c) + '">Voir</button>' + favChanBtn(c) + '</div>').join('') + '</div>') + '</section>';
    }
    h += '<section><h2>Mes chaînes</h2>' + (S.fav.ytChannels.length
      ? '<div class="grid sm">' + S.fav.ytChannels.map((c) => '<button class="tile" data-act="ytChan" data-ref="' + ref(c) + '">' + thumb(c.art, 'Y') + '<span class="t">' + esc(c.title) + '</span></button>').join('') + '</div>'
      : '<div class="empty">Cherche une chaîne (bouton « Chaînes ») et ajoute-la avec l’étoile.</div>') + '</section>';
    return h;
  },

  twitch() {
    let h = '<section><h2>Twitch</h2>';
    if (V.kind === 'twitch') h += '<div id="twSlot" class="slot" style="margin-bottom:20px"></div>';
    if (!S.settings.twClientId || !S.settings.twToken) {
      return h + '<div class="empty">Pour voir tes streamers et savoir qui est en direct, connecte Twitch dans <button class="btn sm ghost" data-act="tab" data-arg="settings">Réglages</button>.</div></section>';
    }
    h += '<form class="inline" data-form="twAdd" style="margin-bottom:12px"><label class="sr" for="ta">Ajouter un streamer</label><input id="ta" type="text" placeholder="Nom d’un streamer ou lien twitch.tv/…"><button class="btn pri">Ajouter</button></form>';
    h += '<form class="inline" data-form="twSearch" role="search"><label class="sr" for="ts">Chercher une chaîne</label><input id="ts" type="search" placeholder="… ou chercher une chaîne"><button class="btn">Chercher</button></form></section>';
    if (S.tw.err) h += '<div class="empty err">' + esc(S.tw.err) + '</div>';
    if (S.tw.loading) h += '<div class="empty">Recherche…</div>';
    if (S.tw.results.length) h += '<section><h2>Résultats</h2><div class="list">' + S.tw.results.map((c) => '<div class="item">' + thumb(c.art, 'T') + '<div class="grow"><div class="t">' + esc(c.title) + (c.live ? ' <span class="badge live">EN DIRECT</span>' : '') + '</div><div class="s">' + esc(c.game || '') + '</div></div><button class="btn sm" data-act="twWatch" data-arg="' + esc(c.id) + '">Regarder</button><button class="btn sm ghost" data-act="twAddId" data-arg="' + esc(c.id) + '">☆ Ajouter</button></div>').join('') + '</div></section>';
    h += '<section><div class="row" style="justify-content:space-between;margin-bottom:14px"><h2 style="margin:0">Mes streamers</h2><button class="btn sm" data-act="twRefresh">Actualiser</button></div>';
    if (!S.fav.twitch.length) return h + '<div class="empty">Ajoute tes streamers préférés ci-dessus.</div></section>';
    const sorted = S.fav.twitch.slice().sort((a, b) => (S.tw.live[b.id] ? 1 : 0) - (S.tw.live[a.id] ? 1 : 0));
    return h + '<div class="list">' + sorted.map((c) => {
      const l = S.tw.live[c.id];
      return '<div class="item' + (S.current && S.current.kind === 'twitch' && S.current.id === c.id ? ' cur' : '') + '">' + thumb(c.art, 'T') + '<div class="grow"><div class="t">' + esc(c.title) + ' ' + (l ? '<span class="badge live">EN DIRECT</span>' : '<span class="muted small">hors ligne</span>') + '</div><div class="s">' + (l ? esc((l.game ? l.game + ' · ' : '') + l.title + ' · ' + l.viewers + ' spectateurs') : '') + '</div></div>' +
        '<button class="btn sm' + (l ? ' pri' : '') + '" data-act="twWatch" data-arg="' + esc(c.id) + '">Regarder</button><button class="round" data-act="twDel" data-arg="' + esc(c.id) + '" aria-label="Retirer ' + esc(c.title) + '">' + ICON.x + '</button></div>';
    }).join('') + '</div></section>';
  },

  amazon() {
    let h = '<section><h2>Amazon Music</h2><p class="muted" style="margin-top:0">Tes raccourcis ouvrent Amazon Music directement sur la bonne playlist ou le bon album. Copie le lien depuis Amazon Music (Partager → Copier le lien) et colle-le ici.</p>' +
      '<form class="inline" data-form="amzAdd"><label class="sr" for="an">Nom</label><input id="an" type="text" placeholder="Nom (ex. : Ma playlist raï)" style="flex:1 1 200px"><label class="sr" for="au">Lien</label><input id="au" type="url" placeholder="https://music.amazon.fr/…" style="flex:2 1 300px"><button class="btn pri">Ajouter</button></form></section>';
    h += '<section><h2>Mes raccourcis</h2>' + (S.fav.amazon.length ? '<div class="list">' + S.fav.amazon.map((a, i) => '<div class="item">' + thumb('', 'A') + '<div class="grow"><div class="t">' + esc(a.title) + '</div><div class="s">' + esc(a.url) + '</div></div><a class="btn sm pri" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">Ouvrir</a><button class="round" data-act="amzDel" data-i="' + i + '" aria-label="Retirer ' + esc(a.title) + '">' + ICON.x + '</button></div>').join('') + '</div>' : '<div class="empty">Aucun raccourci pour l’instant.</div>') + '</section>';
    return h;
  },

  settings() {
    const st = S.settings;
    const mask = (k) => k ? k.slice(0, 4) + '••••' + k.slice(-3) : '';
    let h = '<section><h2>Réglages</h2><p class="muted" style="margin-top:0">Tes clés restent uniquement dans ce navigateur, sur cet appareil. Elles ne sont envoyées qu’à YouTube et Twitch.</p></section>';
    h += '<section class="card"><h3 style="margin-bottom:10px">Infos sous la vidéo</h3><p class="small muted" style="margin-top:0">Météo actuelle : <b>' + esc(meteoCity().name) + '</b> · Actus : <b>' + esc(st.newsTopic || 'World of Warcraft') + '</b></p>' +
      '<form class="inline" data-form="meteoCity" style="margin-bottom:8px"><label class="sr" for="mc">Ville météo</label><input id="mc" type="text" placeholder="Ville pour la météo (ex. Brest)"><button class="btn">Changer</button></form>' +
      '<form class="inline" data-form="newsTopic"><label class="sr" for="nt">Sujet des actus</label><input id="nt" type="text" placeholder="Sujet des actus (ex. World of Warcraft, actualité France…)"><button class="btn">Changer</button></form></section>';
    h += '<section class="card"><h3 style="margin-bottom:10px">Clé YouTube</h3>' + (st.ytKey ? '<p class="small">Clé enregistrée : <b>' + esc(mask(st.ytKey)) + '</b></p>' : '') +
      '<form class="inline" data-form="ytKey"><label class="sr" for="yk">Clé API YouTube</label><input id="yk" type="password" autocomplete="off" placeholder="Colle ta clé (commence par AIza…)"><button class="btn pri">Enregistrer</button></form>' +
      '<div class="row" style="margin-top:10px"><button class="btn sm" data-act="ytTest"' + (st.ytKey ? '' : ' disabled') + '>Tester la clé</button>' + (st.ytKey ? '<button class="btn sm" data-act="ytKeyDel">Supprimer la clé</button>' : '') + '</div></section>';
    h += '<section class="card"><h3 style="margin-bottom:10px">Twitch</h3>' + (st.twClientId ? '<p class="small">Client ID enregistré : <b>' + esc(mask(st.twClientId)) + '</b></p>' : '') +
      '<form class="inline" data-form="twId"><label class="sr" for="ti">Client ID Twitch</label><input id="ti" type="password" autocomplete="off" placeholder="Colle ton Client ID Twitch"><button class="btn pri">Enregistrer</button></form>' +
      '<p class="small muted">Dans la console Twitch (Gérer → URL de redirection OAuth), cette adresse exacte doit être enregistrée :</p><p><code style="background:var(--bg2);padding:6px 10px;border-radius:8px;border:1px solid var(--line2);word-break:break-all">' + esc(redirectUri()) + '</code></p>' +
      '<div class="row">' + (st.twToken ? '<span class="org">● Connecté à Twitch</span><button class="btn sm" data-act="twLogout">Déconnecter</button>' : '<button class="btn sm pri" data-act="twLogin"' + (st.twClientId ? '' : ' disabled') + '>Se connecter à Twitch</button>') + '</div></section>';
    h += '<section class="card"><h3 style="margin-bottom:10px">Compte Google (playlists YouTube Music)</h3><p class="small muted" style="margin-top:0">Permet d\u2019afficher tes playlists privées et tes titres aimés. Accès en lecture seule.</p>' + (st.gClientId ? '<p class="small">ID client enregistré : <b>' + esc(mask(st.gClientId)) + '</b></p>' : '') +
      '<form class="inline" data-form="gId"><label class="sr" for="gid">ID client OAuth Google</label><input id="gid" type="password" autocomplete="off" placeholder="Colle ton ID client (…apps.googleusercontent.com)"><button class="btn pri">Enregistrer</button></form>' +
      '<p class="small muted">Origine JavaScript autorisée à déclarer dans Google Cloud :</p><p><code style="background:var(--bg2);padding:6px 10px;border-radius:8px;border:1px solid var(--line2)">' + esc(location.origin) + '</code></p>' +
      '<div class="row">' + (gLogged() ? '<span class="org">● Connecté à Google</span><button class="btn sm" data-act="gLogout">Déconnecter</button>' : '<button class="btn sm pri" data-act="gLogin"' + (st.gClientId ? '' : ' disabled') + '>Se connecter avec Google</button>') + '</div></section>';
    h += '<section class="card"><h3 style="margin-bottom:10px">Sifr · clé Gemini</h3><p class="small muted" style="margin-top:0">Donne la parole à Sifr. Ce que tu lui écris est envoyé à Google (Gemini) pour obtenir ses réponses.</p>' + (st.gemKey ? '<p class="small">Clé enregistrée : <b>' + esc(mask(st.gemKey)) + '</b>' + (st.gemModel ? ' · modèle <b>' + esc(st.gemModel) + '</b>' : '') + '</p>' : '') +
      '<form class="inline" data-form="gemKey"><label class="sr" for="gk">Clé API Gemini</label><input id="gk" type="password" autocomplete="off" placeholder="Colle ta clé Gemini"><button class="btn pri">Enregistrer</button></form>' +
      '<div class="row" style="margin-top:10px"><button class="btn sm" data-act="gemTest"' + (st.gemKey ? '' : ' disabled') + '>Tester</button>' + (st.gemKey ? '<button class="btn sm" data-act="gemDel">Supprimer la clé</button>' : '') + '</div></section>';
    h += '<section class="card"><h3 style="margin-bottom:10px">Visualiseur</h3><label for="inten" class="small muted">Intensité des ondes</label><input id="inten" type="range" min="0.4" max="1.6" step="0.1" value="' + st.intensity + '" data-input="intensity" style="max-width:340px;display:block"></section>';
    h += '<section class="card"><h3 style="margin-bottom:10px">Sauvegarde des favoris</h3><p class="small muted" style="margin-top:0">Pour retrouver tes favoris sur ton téléphone : exporte ici, puis importe le fichier dans l’appli du téléphone. Les clés ne sont pas incluses.</p>' +
      '<div class="row"><button class="btn" data-act="exportFav">Exporter mes favoris</button><label class="btn" style="cursor:pointer">Importer un fichier<input type="file" accept="application/json,.json" data-input="importFav" hidden></label></div></section>';
    return h;
  }
};

function radioRow(r) {
  const fav = isFavRadio(r.id);
  return '<div class="item' + (S.current && S.current.id === r.id ? ' cur' : '') + '">' + thumb(r.art, 'R') +
    '<div class="grow"><div class="t">' + esc(r.title) + '</div><div class="s">' + esc(r.sub) + (r.bitrate ? ' · ' + esc(r.bitrate) + ' kbps' : '') + '</div></div>' +
    '<button class="btn sm pri" data-act="play" data-ref="' + ref({ item: r }) + '">' + ICON.play + ' Écouter</button>' +
    '<button class="round" data-act="favRadio" data-ref="' + ref(r) + '" aria-label="' + (fav ? 'Retirer des favoris' : 'Ajouter aux favoris') + '" aria-pressed="' + fav + '">' + (fav ? ICON.starOn : ICON.star) + '</button></div>';
}
const isFavPod = (id) => S.fav.podcasts.some((p) => p.id === id);
function favPodBtn(p) { const f = isFavPod(p.id); return '<button class="round" data-act="favPod" data-ref="' + ref(p) + '" aria-label="' + (f ? 'Retirer des favoris' : 'Ajouter aux favoris') + '" aria-pressed="' + f + '">' + (f ? ICON.starOn : ICON.star) + '</button>'; }
function podTile(p) { return '<button class="tile" data-act="openPod" data-ref="' + ref(p) + '">' + thumb(p.art, 'P') + '<span class="t">' + esc(p.title) + '</span><span class="muted small">' + esc(p.sub || '') + '</span></button>'; }
const isFavChan = (id) => S.fav.ytChannels.some((c) => c.id === id);
function favChanBtn(c) { const f = isFavChan(c.id); return '<button class="round" data-act="favChan" data-ref="' + ref({ id: c.id, title: c.title, art: c.art }) + '" aria-label="' + (f ? 'Retirer des favoris' : 'Ajouter aux favoris') + '" aria-pressed="' + f + '">' + (f ? ICON.starOn : ICON.star) + '</button>'; }
function vidCard(v) { return '<div class="vwrap"><button class="vcard" data-act="play" data-ref="' + ref({ item: v }) + '">' + (safeUrl(v.art) ? '<img src="' + esc(v.art) + '" alt="" loading="lazy">' : '') + '<span class="t">' + esc(v.title) + '</span><span class="muted small">' + esc(v.sub) + (v.date ? ' · ' + fmtDate(v.date) : '') + '</span></button><button class="btn sm" data-act="qAdd" data-ref="' + ref({ item: v }) + '">' + ICON.plus + ' File</button></div>'; }

function renderMini() {
  document.body.classList.toggle('isPlaying', !!(S.current && S.playing));
  const m = $('#mini');
  const c = S.current;
  if (!c) { m.classList.add('hide'); syncDock(); if (window.placeSifr) placeSifr(); if (typeof updatePip === 'function') updatePip(); return; }
  m.classList.remove('hide');
  const audio = c.kind !== 'youtube' && c.kind !== 'twitch';
  const seekable = audio && c.kind !== 'radio';
  m.innerHTML = (seekable ? '<div class="seekwrap"><span id="miniCur">0:00</span><label class="sr" for="miniRange">Position</label><input type="range" id="miniRange" min="0" max="1000" value="0"><span id="miniDur">--:--</span></div>' : '') +
    (safeUrl(c.art) ? '<img class="thumb" src="' + esc(c.art) + '" alt="" style="border-radius:50%;border-color:var(--red)">' : '<span class="thumb" style="border-radius:50%;border-color:var(--red)" aria-hidden="true">♪</span>') +
    '<div class="meta"><div class="t">' + esc(c.title) + '</div><div class="s">' + esc(KIND[c.kind]) + (c.sub ? ' · ' + esc(c.sub) : '') + (c.kind === 'radio' ? ' · <span class="org">EN DIRECT</span>' : '') + '<span id="miniLoad" class="org"' + (V.loading ? '' : ' hidden') + '> · chargement…</span></div></div>' +
    (c.kind === 'podcast' ? '<button class="round" data-act="skip" data-arg="-15" aria-label="Reculer de 15 secondes">' + ICON.back + '</button>' : '') +
    (S.queue.length > 1 ? '<button class="round" data-act="prev" aria-label="Précédent">' + ICON.prev + '</button>' : '') +
    (c.kind !== 'twitch' ? '<button class="round big" data-act="toggle" id="miniPlay" aria-label="' + (S.playing ? 'Pause' : 'Lecture') + '">' + (S.playing ? ICON.pause : ICON.play) + '</button>' : '') +
    (S.queue.length > 1 ? '<button class="round" data-act="next" aria-label="Suivant">' + ICON.next + '</button>' : '') +
    (c.kind === 'podcast' ? '<button class="round" data-act="skip" data-arg="30" aria-label="Avancer de 30 secondes">' + ICON.fwd + '</button>' : '') +
    (audio ? '<button class="btn sm ghost" data-act="openBig">' + ICON.up + ' Agrandir</button>' : '<button class="btn sm ghost" data-act="dockGo">Voir</button>') +
    '<button class="btn sm" data-act="qToggle" aria-expanded="' + $('#queuePanel').classList.contains('show') + '" title="File d\u2019attente">' + ICON.queue + ' File' + (S.queue.length - S.qi - 1 > 0 ? ' (' + (S.queue.length - S.qi - 1) + ')' : '') + '</button>' +
    '<button class="round" data-act="eqToggle" aria-label="Égaliseur" title="Égaliseur" aria-expanded="' + $('#eqPanel').classList.contains('show') + '">' + ICON.eq + '</button>' +
    ('documentPictureInPicture' in window ? '<button class="round" data-act="pipOpen" aria-label="Mini-lecteur flottant" title="Mini-lecteur flottant">' + ICON.pip + '</button>' : '') +
    '<button class="round" data-act="stop" aria-label="Arrêter">' + ICON.x + '</button>';
  const r = $('#miniRange'); if (r) r.addEventListener('input', (e) => seekTo(e.target.value));
  onTime();
  syncDock();
  placeSifr();
  updatePip();
  if ($('#queuePanel').classList.contains('show')) renderQueue();
  const en = $('#eqNote'); if (en) en.textContent = eqNote();
}
function updatePlayUI() {
  document.body.classList.toggle('isPlaying', !!S.playing);
  updatePip();
  const b = $('#miniPlay'); if (b) { b.innerHTML = S.playing ? ICON.pause : ICON.play; b.setAttribute('aria-label', S.playing ? 'Pause' : 'Lecture'); }
  const bp = $('#bigPlay'); if (bp) { bp.innerHTML = S.playing ? ICON.pause : ICON.play; bp.setAttribute('aria-label', S.playing ? 'Pause' : 'Lecture'); }
  if (S.tab === 'home') { const h = document.querySelector('.resume .round.huge'); if (h) h.innerHTML = S.playing ? ICON.pause : ICON.play; }
  if ('mediaSession' in navigator) try { navigator.mediaSession.playbackState = S.playing ? 'playing' : 'paused'; } catch (e) {}
}

/* ============ Grand lecteur + visualiseur ============ */
function renderBig() {
  const c = S.current; if (!c) return;
  $('#bigKind').textContent = 'En lecture · ' + (KIND[c.kind] || '');
  $('#bigTitle').textContent = c.title || '';
  $('#bigSub').textContent = c.sub || '';
  $('#vizMode').textContent = A.decorative ? 'Visualiseur en mode décoratif (cette source ne permet pas l’analyse du son)' : 'Visualiseur synchronisé sur le son';
  $('#bigCtrls').innerHTML =
    (c.kind === 'local' ? '<button class="round' + (S.shuffle ? ' out' : '') + '" data-act="shuffle" aria-pressed="' + S.shuffle + '" aria-label="Lecture aléatoire" style="color:' + (S.shuffle ? 'var(--org)' : 'var(--mut)') + '">' + ICON.shuffle + '</button>' : '') +
    (c.kind === 'podcast' ? '<button class="round out" data-act="skip" data-arg="-15" aria-label="Reculer de 15 secondes">' + ICON.back + '</button>' : '') +
    '<button class="round out" data-act="prev" aria-label="Précédent">' + ICON.prev + '</button>' +
    '<button class="round huge" data-act="toggle" id="bigPlay" aria-label="' + (S.playing ? 'Pause' : 'Lecture') + '">' + (S.playing ? ICON.pause : ICON.play) + '</button>' +
    '<button class="round out" data-act="next" aria-label="Suivant">' + ICON.next + '</button>' +
    (c.kind === 'podcast' ? '<button class="round out" data-act="skip" data-arg="30" aria-label="Avancer de 30 secondes">' + ICON.fwd + '</button><button class="btn sm" data-act="speed">Vitesse ×' + (A.active ? A.active.playbackRate : 1) + '</button>' : '');
  const q = S.queue;
  let h = '<h3 style="margin-bottom:12px">File d’attente</h3>';
  if (q.length > 1) {
    const start = Math.max(0, S.qi - 2);
    h += '<div class="list">' + q.slice(start, start + 12).map((x, j) => { const i = start + j; return '<button class="item' + (i === S.qi ? ' cur' : '') + '" data-act="qJump" data-i="' + i + '" style="text-align:left;color:var(--txt)"><span class="disp" style="width:24px;text-align:right;color:' + (i === S.qi ? 'var(--red)' : 'var(--mut)') + '">' + (i + 1) + '</span><span class="grow"><span class="t" style="display:block">' + esc(x.title) + '</span><span class="s" style="display:block">' + esc(x.sub || '') + '</span></span></button>'; }).join('') + '</div>';
  } else h += '<p class="muted">' + (c.kind === 'radio' ? 'Radio en direct.' : 'Un seul élément en lecture.') + '</p>';
  $('#bigQueue').innerHTML = h;
  onTime();
}
function openBig() { if (!S.current) return; document.body.classList.add('bigOpen'); $('#big').classList.add('show'); document.body.style.overflow = 'hidden'; renderBig(); syncDock(); startViz(); }
function closeBig() { document.body.classList.remove('bigOpen'); $('#big').classList.remove('show'); document.body.style.overflow = ''; syncDock(); }

const viz = { raf: 0, rot: 0, rings: [], lastRing: 0, t0: performance.now(), last: performance.now() };
function startViz() { if (!viz.raf) viz.raf = requestAnimationFrame(drawViz); }
function drawViz(now) {
  viz.raf = 0;
  if (!$('#big').classList.contains('show')) return;
  const cv = $('#viz'), g = cv.getContext('2d');
  const W = cv.width, cx = W / 2, cy = W / 2, sc = W / 500;
  const dt = Math.min(0.1, (now - viz.last) / 1000); viz.last = now;
  const t = (now - viz.t0) / 1000;
  const k0 = S.settings.intensity || 1;
  const N = 64, vals = new Array(32);
  let bass = 0;
  const real = S.playing && A.an && !A.decorative && A.active === A.el;
  if (real) {
    A.an.getByteFrequencyData(A.data);
    const nb = A.data.length;
    for (let k = 0; k < 32; k++) { const b = Math.min(nb - 1, 1 + Math.floor(Math.pow(k / 31, 1.7) * (nb * 0.7))); vals[k] = A.data[b] / 255; }
    bass = (A.data[0] + A.data[1] + A.data[2] + A.data[3]) / (4 * 255);
  } else if (S.playing) {
    const ph = (t % 0.48) / 0.48; bass = Math.exp(-ph * 5);
    for (let k = 0; k < 32; k++) { const low = 1 - k / 31; vals[k] = Math.min(1, low * low * bass * 0.9 + (1 - low) * (0.5 + 0.5 * Math.sin(t * 9 + k * 1.7)) * (0.5 + 0.5 * Math.sin(t * 3.1 + k * 0.6)) * 0.55 + 0.06 * Math.abs(Math.sin(t * 5 + k))); }
  } else { for (let k = 0; k < 32; k++) vals[k] = 0.04 + 0.03 * Math.sin(t * 1.5 + k * 0.4); bass = 0.05; }

  g.clearRect(0, 0, W, W);
  // ondes
  if (S.playing && bass > 0.55 && now - viz.lastRing > 200) { viz.rings.push({ r: 150, a: Math.min(1, bass) }); viz.lastRing = now; }
  viz.rings = viz.rings.filter((r) => r.a > 0.02 && r.r < 250);
  viz.rings.forEach((r) => {
    r.r += dt * 120; r.a *= Math.pow(0.25, dt);
    g.beginPath(); g.arc(cx, cy, r.r * sc, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,46,76,' + (r.a * 0.55 * k0).toFixed(3) + ')'; g.lineWidth = 2 * sc; g.stroke();
  });
  // barres
  g.lineCap = 'round';
  for (let i = 0; i < N; i++) {
    const k = i < N / 2 ? i : N - 1 - i;
    const m = k / 31;
    const len = (6 + vals[k] * 88 * k0) * sc;
    const ang = (i / N) * Math.PI * 2 + Math.PI / 2;
    const r0 = 164 * sc;
    const col = 'rgb(255,' + Math.round(46 + 92 * m) + ',' + Math.round(76 - 45 * m) + ')';
    g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 10 * sc; g.lineWidth = 6 * sc;
    g.beginPath(); g.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); g.lineTo(cx + Math.cos(ang) * (r0 + len), cy + Math.sin(ang) * (r0 + len)); g.stroke();
  }
  // disque
  if (S.playing) viz.rot += dt * 3.4;
  g.save(); g.translate(cx, cy); g.rotate(viz.rot);
  g.shadowColor = 'rgba(255,46,76,0.7)'; g.shadowBlur = (24 + bass * 50 * k0) * sc;
  g.beginPath(); g.arc(0, 0, 148 * sc, 0, Math.PI * 2); g.fillStyle = '#160E10'; g.fill();
  g.shadowBlur = 0;
  g.lineWidth = 4 * sc; g.strokeStyle = '#FF2E4C'; g.stroke();
  g.lineWidth = 1 * sc; g.strokeStyle = 'rgba(255,255,255,0.05)';
  for (let r = 60; r < 144; r += 5) { g.beginPath(); g.arc(0, 0, r * sc, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.arc(0, 0, 50 * sc, 0, Math.PI * 2); g.fillStyle = '#FF8A1F'; g.shadowColor = 'rgba(255,138,31,0.6)'; g.shadowBlur = 20 * sc; g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#0B0708'; g.beginPath(); g.arc(0, 0, 7 * sc, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 0.6; g.fillRect(-3 * sc, -44 * sc, 6 * sc, 14 * sc); g.globalAlpha = 1;
  g.restore();
  viz.raf = requestAnimationFrame(drawViz);
}

/* ============ Actions ============ */
const ACT = {
  tab: (d) => { if (d.arg === 'ytmusic' && G.was && !gLogged()) gRequest(); if (d.arg === 'ytmusic' || d.arg === 'youtube') ensureYT().catch(() => {}); S.tab = d.arg; window.scrollTo(0, 0); render(); if (d.arg === 'twitch' && S.settings.twToken) twRefreshLive().then(() => S.tab === 'twitch' && render()); if (d.arg === 'music' && !S.music.files.length) restoreFolder(false); if (d.arg === 'videos' && !S.films.files.length) restoreFilms(false); },
  play: (d) => { const o = REG[d.ref]; if (o) playItem(o.item); },
  toggle: togglePlay, next: () => next(), prev, resume, stop: stopAll,
  skip: (d) => skip(Number(d.arg)),
  openBig, closeBig,
  dockGo: () => { closeBig(); if (V.kind) { S.tab = V.kind; render(); window.scrollTo(0, 0); } },
  shuffle: () => { S.shuffle = !S.shuffle; renderBig(); },
  speed: () => { if (!A.active) return; const r = [1, 1.25, 1.5, 1.75, 2, 0.75]; const i = (r.indexOf(A.active.playbackRate) + 1) % r.length; A.active.playbackRate = r[i]; renderBig(); },
  refreshNews: () => { refreshNews(); render(); },
  openFav: (d) => {
    const f = REG[d.ref]; if (!f) return;
    if (f.k === 'radio') playItem(f.x);
    else if (f.k === 'podcast') { S.tab = 'podcasts'; openPodcast(f.x); }
    else if (f.k === 'ytchan') { S.tab = 'youtube'; openChannel(f.x); }
    else if (f.k === 'twitch') playItem({ kind: 'twitch', id: f.x.id, title: f.x.title, art: f.x.art, sub: S.tw.live[f.x.id] ? S.tw.live[f.x.id].title : '' }).then(() => { S.tab = 'twitch'; render(); });
    else if (f.k === 'ytpl') openPlaylist(Object.assign({}, f.x));
  },
  pickFolder, restoreFolder: () => restoreFolder(true),
  playLocal: (d) => { const l = musicList().map(localItem); const i = Number(d.i); playItem(l[i], l, i); },
  playAll: () => { const l = musicList().map(localItem); S.shuffle = false; if (l.length) playItem(l[0], l, 0); },
  shuffleAll: () => { const l = musicList().map(localItem); S.shuffle = true; if (l.length) { const i = Math.floor(Math.random() * l.length); playItem(l[i], l, i); } },
  radioChip: (d) => { const o = REG[d.ref]; if (o) loadRadios(o.l, o.q); },
  favRadio: (d) => { const r = REG[d.ref]; if (!r) return; if (isFavRadio(r.id)) S.fav.radios = S.fav.radios.filter((x) => x.id !== r.id); else S.fav.radios.push({ kind: 'radio', id: r.id, title: r.title, sub: r.sub, url: r.url, art: r.art }); saveFav(); render(); },
  openPod: (d) => { const p = REG[d.ref]; if (p) { openPodcast(p); window.scrollTo(0, 0); } },
  podBack: () => { S.pod.open = null; render(); },
  favPod: (d) => { const p = REG[d.ref]; if (!p) return; if (isFavPod(p.id)) S.fav.podcasts = S.fav.podcasts.filter((x) => x.id !== p.id); else S.fav.podcasts.push({ id: p.id, title: p.title, sub: p.sub, art: p.art }); saveFav(); render(); },
  playEp: (d) => { const i = Number(d.i); playItem(S.pod.eps[i], S.pod.eps.slice(), i); },
  ytMode: (d) => { S.yt.mode = d.arg; S.yt.results = []; render(); },
  ytChan: (d) => { const c = REG[d.ref]; if (c) { openChannel(c); window.scrollTo(0, 0); } },
  ytChanBack: () => { S.yt.chanOpen = null; render(); },
  favChan: (d) => { const c = REG[d.ref]; if (!c) return; if (isFavChan(c.id)) S.fav.ytChannels = S.fav.ytChannels.filter((x) => x.id !== c.id); else S.fav.ytChannels.push(c); saveFav(); render(); },
  ytTest: async () => { try { await yt('i18nLanguages', { part: 'snippet', hl: 'fr' }); toast('La clé YouTube fonctionne ✔'); } catch (e) { toast('Clé refusée : ' + e.message); } },
  ytKeyDel: () => { S.settings.ytKey = ''; saveSettings(); render(); },
  twLogin, twLogout: () => { S.settings.twToken = ''; saveSettings(); S.tw.live = {}; render(); },
  twRefresh: async () => { await twRefreshLive(); render(); },
  twWatch: (d) => { const c = S.fav.twitch.find((x) => x.id === d.arg) || S.tw.results.find((x) => x.id === d.arg) || { id: d.arg, title: d.arg }; const l = S.tw.live[c.id]; playItem({ kind: 'twitch', id: c.id, title: c.title, art: c.art, sub: l ? l.title : '' }).then(() => { render(); window.scrollTo(0, 0); }); },
  twAddId: (d) => twAdd(d.arg),
  twDel: (d) => { S.fav.twitch = S.fav.twitch.filter((x) => x.id !== d.arg); saveFav(); render(); },
  amzDel: (d) => { S.fav.amazon.splice(Number(d.i), 1); saveFav(); render(); },
  plOpen: (d) => { const p = REG[d.ref]; if (p) openPlaylist(Object.assign({}, p)); },
  plBack: () => { S.ytm.pl = null; S.ytm.err = ''; render(); },
  plPlay: () => playList(S.ytm.items, false),
  qAdd: (d) => { const o = REG[d.ref]; if (o && o.item) queueAdd(o.item); },
  qToggle: () => queueToggle(),
  qJump: (d) => { const i = Number(d.i); if (S.queue[i]) playItem(S.queue[i], S.queue, i).then(refreshQueueUI); },
  qUp: (d) => { const i = Number(d.i); qMove(i, i - 1); },
  qDown: (d) => { const i = Number(d.i); qMove(i, i + 1); },
  qNextUp: (d) => { const i = Number(d.i); qMove(i, i > S.qi ? S.qi + 1 : S.qi); },
  qDel: (d) => { const i = Number(d.i); if (i === S.qi || !S.queue[i]) return; S.queue.splice(i, 1); if (i < S.qi) S.qi--; refreshQueueUI(); },
  qClear: () => { S.queue = S.queue.slice(0, S.qi + 1); refreshQueueUI(); toast('La suite de la file est vidée.'); },
  pipOpen: () => openPip(),
  eqToggle: () => eqToggle(),
  eqPreset: (d) => { const p = EQ_PRESETS.find((x) => x[0] === d.arg); if (!p) return; const e = eqState(); e.g = p[2].slice(); e.preset = p[0]; e.on = true; saveSettings(); applyEq(); renderEq(); },
  pickFilms, restoreFilms: () => restoreFilms(true), playFilm: (d) => playFilm(Number(d.i)), closeFilm,
  streamEdit: () => { S.streamEdit = !S.streamEdit; render(); },
  streamDel: (d) => { const l = streamList().slice(); l.splice(Number(d.i), 1); S.settings.streams = l; saveSettings(); render(); },
  streamReset: () => { delete S.settings.streams; saveSettings(); render(); },
  infoTab: (d) => { S.settings.infoTab = d.arg; saveSettings(); refreshInfo(); fillInfo(); },
  plPrevT: () => { if (S.current && S.current.kind === 'youtube' && S.queue.length > 1) prev(); else if (S.ytm.items.length) playItem(S.ytm.items[0], S.ytm.items, 0).then(render); },
  plNextT: () => { if (S.current && S.current.kind === 'youtube' && S.queue.length > 1) next(); else if (S.ytm.items.length) playItem(S.ytm.items[0], S.ytm.items, 0).then(render); },
  plShuffle: () => playList(S.ytm.items, true),
  plItem: (d) => { const i = Number(d.i); playItem(S.ytm.items[i], S.ytm.items.slice(), i).then(render); },
  plDj: () => { if (S.ytm.dj) { S.ytm.pl = { id: 'dj', title: S.ytm.dj.title, sub: 'Composée par Sifr', dj: true }; S.ytm.items = S.ytm.dj.items; S.ytm.err = ''; render(); } },
  favPl: () => { const p = S.ytm.pl; if (!p) return; if (isFavPl(p.id)) S.fav.ytPlaylists = S.fav.ytPlaylists.filter((x) => x.id !== p.id); else S.fav.ytPlaylists.push({ id: p.id, title: p.title, sub: p.sub, art: p.art }); saveFav(); render(); },
  gLogin: () => gLogin(), gLogout: () => gLogout(), gRefresh: () => loadMine(),
  exportFav: () => {
    const blob = new Blob([JSON.stringify({ app: 'A.Del Pulse', v: 1, date: new Date().toISOString(), fav: S.fav }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'adel-pulse-favoris.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
};
const FORMS = {
  filmFilter: () => {},
  streamAdd: (f) => { const n = $('#sn').value.trim(), u = $('#su').value.trim();
    if (!n || !safeUrl(u) || !/^https:\/\//i.test(u)) { toast('Donne un nom et une adresse qui commence par https://'); return; }
    const l = streamList().slice(); l.push({ name: n.slice(0, 40), url: u }); S.settings.streams = l; saveSettings(); render(); },
  wikiSearch: (f) => { const v = f.querySelector('input').value.trim(); if (!v || !S.current) return; INFO.manual = { forId: S.current.id, name: v }; refreshInfo(); fillInfo(); },
  newsTopic: (f) => { const v = f.querySelector('input').value.trim(); S.settings.newsTopic = v || 'World of Warcraft'; saveSettings(); INFO.news = null; store.set('newsCache', null); render(); toast('Sujet des actus : ' + S.settings.newsTopic); },
  meteoCity: async (f) => { const v = f.querySelector('input').value.trim(); if (!v) return;
    try { const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=fr&name=' + encodeURIComponent(v)); const j = await r.json(); const g = j.results && j.results[0];
      if (!g) { toast('Ville introuvable.'); return; }
      S.settings.meteo = { name: g.name + (g.country ? ', ' + g.country : ''), lat: g.latitude, lon: g.longitude }; saveSettings(); INFO.meteo = null; render(); toast('Météo réglée sur ' + S.settings.meteo.name);
    } catch (e) { toast('Recherche de ville impossible pour le moment.'); } },
  musicFilter: (f) => { S.music.filter = f.querySelector('input').value; render(); },
  radioSearch: (f) => { const q = f.querySelector('input').value.trim(); if (q) loadRadios('« ' + q + ' »', 'name=' + enc(q)); },
  podSearch: (f) => { const q = f.querySelector('input').value.trim(); if (q) searchPodcasts(q); },
  ytSearch: (f) => { const q = f.querySelector('input').value.trim(); if (q) searchYT(q); },
  ytLink: (f) => { const id = parseYtId(f.querySelector('input').value); if (!id) { toast('Lien YouTube non reconnu.'); return; } playItem({ kind: 'youtube', id, title: 'Vidéo YouTube', sub: '' }).then(render); },
  ytKey: (f) => { const v = f.querySelector('input').value.trim(); if (!v) return; if (!/^AIza/.test(v)) toast('Attention : une clé YouTube commence normalement par « AIza ».'); S.settings.ytKey = v; saveSettings(); render(); toast('Clé YouTube enregistrée.'); },
  twId: (f) => { const v = f.querySelector('input').value.trim(); if (!v) return; S.settings.twClientId = v; S.settings.twToken = ''; saveSettings(); render(); toast('Client ID enregistré. Clique sur « Se connecter à Twitch ».'); },
  twAdd: (f) => twAdd(f.querySelector('input').value),
  twSearch: (f) => { const q = f.querySelector('input').value.trim(); if (q) twSearch(q); },
  plLink: (f) => { const id = parseYtList(f.querySelector('input').value); if (!id) { toast('Lien de playlist non reconnu (il doit contenir « list= »).'); return; } openPlaylist({ id, title: '' }); },
  plSearch: (f) => { const q = f.querySelector('input').value.trim(); if (q) searchPlaylists(q); },
  gId: (f) => { const v = f.querySelector('input').value.trim(); if (!v) return; if (!/\.apps\.googleusercontent\.com$/.test(v)) toast('Attention : un ID client Google se termine par « .apps.googleusercontent.com ».'); S.settings.gClientId = v; saveSettings(); render(); },
  amzAdd: (f) => {
    const [n, u] = f.querySelectorAll('input'); const url = u.value.trim();
    if (!/^https:\/\/([a-z0-9-]+\.)*(amazon\.[a-z.]+|amzn\.[a-z.]+)\//i.test(url)) { toast('Colle un lien Amazon Music (https://music.amazon.fr/…).'); return; }
    S.fav.amazon.push({ kind: 'amazon', title: n.value.trim() || 'Raccourci Amazon', url }); saveFav(); render();
  }
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el.dataset, el); }
});
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]'); if (!f) return;
  e.preventDefault(); const fn = FORMS[f.dataset.form]; if (fn) fn(f);
});
document.addEventListener('input', (e) => {
  if (e.target.dataset.input === 'intensity') { S.settings.intensity = Number(e.target.value); saveSettings(); }
  if (e.target.dataset.input === 'eqBand') { const i = Number(e.target.dataset.i), v = Number(e.target.value), q = eqState(); q.g[i] = v; q.preset = ''; saveSettings(); applyEq(); const l = $('#eqV' + i); if (l) l.textContent = (v > 0 ? '+' : '') + v + ' dB'; document.querySelectorAll('#eqPanel .eq-pre .chip').forEach((c) => c.classList.remove('on')); drawEqCurve(); }
  if (e.target.id === 'ff') {
    S.films.filter = e.target.value;
    clearTimeout(filterTimer);
    filterTimer = setTimeout(() => { render(); const i = $('#ff'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300);
  }
  if (e.target.id === 'mf') {
    S.music.filter = e.target.value;
    clearTimeout(filterTimer);
    filterTimer = setTimeout(() => { render(); const i = $('#mf'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300);
  }
});
let filterTimer;
document.addEventListener('change', async (e) => {
  if (e.target.dataset.input === 'eqOn') { eqState().on = e.target.checked; saveSettings(); applyEq(); drawEqCurve(); return; }
  if (e.target.dataset.input === 'filmSub') { const f = e.target.files[0]; if (f) { await setFilmSubs(f); toast('Sous-titres chargés.'); } return; }
  if (e.target.dataset.input !== 'importFav') return;
  const file = e.target.files[0]; if (!file) return;
  try {
    const j = JSON.parse(await file.text()); const inc = j.fav || {};
    let n = 0;
    ['radios', 'podcasts', 'ytChannels', 'twitch', 'amazon', 'ytPlaylists'].forEach((k) => {
      (Array.isArray(inc[k]) ? inc[k] : []).forEach((x) => {
        if (!x || typeof x !== 'object' || typeof x.title !== 'string') return;
        const key = x.id || x.url; if (S.fav[k].some((y) => (y.id || y.url) === key)) return;
        if (x.url && !safeUrl(x.url)) return;
        S.fav[k].push(x); n++;
      });
    });
    saveFav(); render(); toast(n + ' favori(s) importé(s).'); refreshNews();
  } catch (err) { toast('Fichier illisible.'); }
});

/* ============ YouTube Music (playlists) ============ */
const G = { token: localStorage.getItem('adp.gtok') || '', exp: Number(localStorage.getItem('adp.gexp') || 0), was: localStorage.getItem('adp.gwas') === '1', hint: localStorage.getItem('adp.ghint') || '', client: null };
const gLogged = () => G.token && Date.now() < G.exp;
function parseYtList(s) {
  s = (s || '').trim();
  try { const u = new URL(s); const l = u.searchParams.get('list'); if (l) return l; } catch (e) {}
  return /^(PL|OLAK5uy_|UU|LL|FL|RD|LM)[\w-]{2,}$/.test(s) ? s : '';
}
async function ytCall(path, params, auth) {
  if (auth && gLogged()) {
    const u = new URL('https://www.googleapis.com/youtube/v3/' + path);
    Object.entries(params).forEach(([k, v]) => u.searchParams.set(k, v));
    const r = await fetch(u, { headers: { Authorization: 'Bearer ' + G.token } });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { gLogout(); throw new Error('Session Google expirée : reconnecte-toi.'); }
    if (!r.ok) throw new Error((j.error && j.error.message) || 'Erreur YouTube');
    return j;
  }
  return yt(path, params);
}
const plMeta = (p) => ({ id: p.id, title: decodeHtml(p.snippet.title), sub: decodeHtml(p.snippet.channelTitle || ''), art: ((p.snippet.thumbnails || {}).medium || (p.snippet.thumbnails || {}).default || {}).url, count: p.contentDetails ? p.contentDetails.itemCount : undefined });
async function playlistInfo(id) {
  const j = await ytCall('playlists', { part: 'snippet,contentDetails', id }, true);
  return j.items && j.items[0] ? plMeta(j.items[0]) : { id, title: 'Playlist YouTube', sub: '' };
}
async function playlistItems(id) {
  let out = [], page = '';
  for (let n = 0; n < 4; n++) {
    const p = { part: 'snippet', playlistId: id, maxResults: 50 }; if (page) p.pageToken = page;
    const j = await ytCall('playlistItems', p, true);
    (j.items || []).forEach((it) => {
      const sn = it.snippet; const vid = sn.resourceId && sn.resourceId.videoId;
      if (!vid || /^(Private video|Deleted video|Vidéo privée|Vidéo supprimée)$/i.test(sn.title)) return;
      const v = mapVid(sn, vid); v.sub = decodeHtml(sn.videoOwnerChannelTitle || '').replace(/ - Topic$/, '');
      out.push(v);
    });
    page = j.nextPageToken; if (!page) break;
  }
  return out;
}
async function openPlaylist(meta) {
  S.tab = 'ytmusic';
  S.ytm.pl = meta; S.ytm.items = []; S.ytm.loading = true; S.ytm.err = ''; S.ytm.listScroll = null; S.ytm.lastCur = null; render(); window.scrollTo(0, 0);
  try {
    if (!meta.title || meta.title === 'Playlist YouTube') Object.assign(meta, await playlistInfo(meta.id));
    S.ytm.items = await playlistItems(meta.id);
    if (!S.ytm.items.length) S.ytm.err = 'Cette playlist est vide, ou privée. Rends-la « non répertoriée » sur YouTube, ou connecte-toi avec Google.';
  } catch (e) { S.ytm.err = e.message; }
  S.ytm.loading = false; render();
}
function playList(items, shuffle) {
  if (!items.length) return;
  let list = items.slice();
  if (shuffle) for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  S.shuffle = false;
  playItem(list[0], list, 0).then(render);
}
function loadGIS() {
  return new Promise((res, rej) => {
    if (window.google && google.accounts && google.accounts.oauth2) return res();
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = () => res(); s.onerror = () => rej(new Error('Chargement Google impossible')); document.head.appendChild(s);
  });
}
function gInitClient() {
  if (G.client || !(window.google && google.accounts && google.accounts.oauth2) || !S.settings.gClientId) return G.client;
  G.client = google.accounts.oauth2.initTokenClient({
    client_id: S.settings.gClientId,
    scope: 'https://www.googleapis.com/auth/youtube.readonly email',
    callback: async (r) => {
      if (!r || !r.access_token) { toast('Connexion Google annulée.'); return; }
      G.token = r.access_token; G.exp = Date.now() + (Number(r.expires_in || 3600) - 60) * 1000; G.was = true;
      localStorage.setItem('adp.gtok', G.token); localStorage.setItem('adp.gexp', G.exp); localStorage.setItem('adp.gwas', '1');
      if (!G.hint) {
        try { const u = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + G.token } })).json(); if (u && u.email) { G.hint = u.email; localStorage.setItem('adp.ghint', u.email); } } catch (e) {}
      }
      loadMine();
    },
    error_callback: (e) => { if (!(e && e.type === 'popup_closed')) toast('Connexion Google impossible : ' + ((e && (e.message || e.type)) || 'erreur')); }
  });
  return G.client;
}
// Doit être appelé directement dans un clic (sinon le navigateur bloque la fenêtre Google)
function gRequest() {
  const c = gInitClient();
  if (!c) return false;
  const opt = { prompt: '' }; if (G.hint) opt.login_hint = G.hint;
  c.requestAccessToken(opt);
  return true;
}
async function gLogin() {
  if (!S.settings.gClientId) { toast('Colle d’abord ton ID client Google dans Réglages.'); return; }
  if (gRequest()) return;
  try { await loadGIS(); gRequest(); } catch (e) { toast(e.message); }
}
function gLogout() { G.token = ''; G.exp = 0; G.was = false; G.hint = ''; ['adp.gtok', 'adp.gexp', 'adp.gwas', 'adp.ghint'].forEach((k) => localStorage.removeItem(k)); S.ytm.mine = []; render(); }
async function loadMine() {
  if (!gLogged()) return;
  S.ytm.mineLoading = true; render();
  try {
    const mine = [];
    try {
      const ch = await ytCall('channels', { part: 'contentDetails', mine: true }, true);
      const likes = ch.items && ch.items[0] && ch.items[0].contentDetails.relatedPlaylists.likes;
      if (likes) mine.push({ id: likes, title: 'Mes titres aimés', sub: 'J’aime sur YouTube et YouTube Music', liked: true });
    } catch (e) {}
    let page = '';
    for (let n = 0; n < 3; n++) {
      const p = { part: 'snippet,contentDetails', mine: true, maxResults: 50 }; if (page) p.pageToken = page;
      const j = await ytCall('playlists', p, true);
      (j.items || []).forEach((x) => mine.push(plMeta(x)));
      page = j.nextPageToken; if (!page) break;
    }
    S.ytm.mine = mine;
  } catch (e) { toast(e.message); }
  S.ytm.mineLoading = false; render();
}
async function searchPlaylists(q) {
  S.ytm.loading = true; S.ytm.err = ''; S.ytm.results = []; S.ytm.pl = null; render();
  try {
    const j = await yt('search', { part: 'snippet', type: 'playlist', maxResults: 12, q, regionCode: 'FR' });
    S.ytm.results = (j.items || []).map((it) => ({ id: it.id.playlistId, title: decodeHtml(it.snippet.title), sub: decodeHtml(it.snippet.channelTitle || ''), art: ((it.snippet.thumbnails || {}).medium || {}).url }));
  } catch (e) { S.ytm.err = e.message; }
  S.ytm.loading = false; render();
}
async function djPlaylist(title, tracks) {
  const found = [], missing = [];
  for (const t of tracks.slice(0, 12)) {
    const q = [t.artiste, t.titre].filter(Boolean).join(' ');
    try {
      const j = await yt('search', { part: 'snippet', type: 'video', maxResults: 1, q, videoCategoryId: '10' });
      const it = j.items && j.items[0];
      if (it) { const v = mapVid(it.snippet, it.id.videoId); found.push(v); if (found.length === 1) await playItem(v, found.slice(), 0); else S.queue = found.slice(); }
      else missing.push(q);
    } catch (e) { missing.push(q); if (/Quota/i.test(e.message)) break; }
  }
  if (found.length) { S.queue = found.slice(); S.ytm.dj = { title: title || 'Playlist de Sifr', items: found }; renderMini(); }
  return { found, missing };
}
const isFavPl = (id) => S.fav.ytPlaylists.some((p) => p.id === id);

/* ============ Sifr (assistant IA) ============ */
const SF = { open: false, msgs: store.get('sifrLog', []), hist: [], busy: false, voice: store.get('sifrVoice', false), last: { radios: [], pods: [], vids: [], pls: [] } };
const GEM = 'https://generativelanguage.googleapis.com/v1beta/';
function sifrMd(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|\n)[*-] /g, '$1• '); }
function renderSifr() {
  const log = $('#sifrLog');
  let h = '';
  if (!SF.msgs.length) h += '<div class="msg s">' + (S.settings.gemKey
    ? 'Salam Adel ! Moi c’est Sifr. Dis-moi ce que tu as envie d’écouter ou de regarder, je m’occupe du reste.'
    : 'Salam Adel ! Moi c’est Sifr. Pour que je puisse te répondre, colle ta clé Gemini dans Réglages (l’engrenage en haut à droite).') + '</div>';
  SF.msgs.forEach((m, mi) => {
    h += '<div class="msg ' + (m.r === 'u' ? 'u' : 's') + (m.err ? ' err' : '') + '">' + sifrMd(m.t || '');
    (m.cards || []).forEach((c, ci) => {
      h += '<div class="scard"><span>' + esc(c.title) + (c.sub ? '<small>' + esc(c.sub) + '</small>' : '') + '</span><button class="btn sm pri" data-act="sifrCard" data-m="' + mi + '" data-c="' + ci + '">' + (c.kind === 'pod' || c.kind === 'pl' ? 'Ouvrir' : 'Lancer') + '</button></div>';
    });
    h += '</div>';
  });
  if (SF.busy) h += '<div class="msg s sdots" aria-label="Sifr réfléchit"><i></i><i></i><i></i></div>';
  log.innerHTML = h;
  log.scrollTop = log.scrollHeight;
  $('#sifrStatus').textContent = SF.busy ? 'réfléchit…' : (S.settings.gemKey ? '● en ligne' : 'hors ligne');
  $('#sifrVoiceBtn').textContent = SF.voice ? '🔊' : '🔈';
  $('#sifrVoiceBtn').setAttribute('aria-pressed', SF.voice);
}
function placeSifr() {
  const mini = $('#mini'), fox = $('#sifr'), pan = $('#sifrPanel');
  const mh = mini.classList.contains('hide') ? 0 : mini.offsetHeight;
  const pos = store.get('sifrPos', null);
  if (!pos) {
    fox.style.left = fox.style.top = ''; fox.style.right = '';
    fox.style.bottom = (mh + 10) + 'px';
    pan.style.left = pan.style.top = pan.style.right = ''; pan.style.bottom = (mh + 16) + 'px';
    return;
  }
  const vw = window.innerWidth, vh = window.innerHeight, fw = fox.offsetWidth || 120, fh = fox.offsetHeight || 150;
  const x = Math.min(Math.max(4, pos.x * vw), vw - fw - 4), y = Math.min(Math.max(70, pos.y * vh), vh - fh - mh - 4);
  fox.style.right = fox.style.bottom = 'auto'; fox.style.left = x + 'px'; fox.style.top = y + 'px';
  if (vw <= 700) { pan.style.left = pan.style.top = pan.style.right = ''; pan.style.bottom = ''; return; }
  const pw = Math.min(410, vw - 32), ph = Math.min(620, vh * 0.74);
  let px = x + fw / 2 > vw / 2 ? x - pw - 8 : x + fw + 8;
  px = Math.min(Math.max(12, px), vw - pw - 12);
  let pb = vh - (y + fh); pb = Math.min(Math.max(mh + 16, pb), vh - ph - 80);
  pan.style.right = 'auto'; pan.style.top = 'auto'; pan.style.left = px + 'px'; pan.style.bottom = Math.max(mh + 16, pb) + 'px';
}
(() => { // Sifr se déplace : clic maintenu + glisser ; double-clic = retour dans le coin
  const fox = document.getElementById('sifr'); let st = null;
  fox.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; const r = fox.getBoundingClientRect(); st = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false }; });
  window.addEventListener('pointermove', (e) => {
    if (!st || e.pointerId !== st.id) return;
    const dx = e.clientX - st.sx, dy = e.clientY - st.sy;
    if (!st.moved && Math.hypot(dx, dy) < 6) return;
    if (!st.moved) { st.moved = true; try { fox.setPointerCapture(e.pointerId); } catch (err) {} fox.classList.add('dragging'); }
    store.set('sifrPos', { x: (st.ox + dx) / window.innerWidth, y: (st.oy + dy) / window.innerHeight }); placeSifr();
  });
  const end = (e) => { if (!st) return; if (st.moved) { fox.classList.add('justDragged'); setTimeout(() => fox.classList.remove('justDragged'), 0); } fox.classList.remove('dragging'); st = null; };
  window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  fox.addEventListener('dblclick', () => { store.set('sifrPos', null); placeSifr(); sifrToggle(false); toast('Sifr est revenu dans son coin.'); });
})();
window.addEventListener('resize', placeSifr);
function sifrToggle(force) {
  SF.open = typeof force === 'boolean' ? force : !SF.open;
  $('#sifrPanel').classList.toggle('show', SF.open);
  $('#sifr').setAttribute('aria-expanded', SF.open);
  if (SF.open) { renderSifr(); placeSifr(); setTimeout(() => $('#sifrIn').focus(), 50); }
}
$('#sifr').addEventListener('click', () => { if ($('#sifr').classList.contains('justDragged')) return; sifrToggle(); });
$('#sifrPanel').addEventListener('keydown', (e) => { if (e.key === 'Escape') { sifrToggle(false); $('#sifr').focus(); } });
function saveSifrLog() { store.set('sifrLog', SF.msgs.slice(-40)); }
function sifrSpeak(t) {
  if (!SF.voice || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t.replace(/[*#•]/g, '').slice(0, 600));
    u.lang = /[؀-ۿ]/.test(t) ? 'ar' : 'fr-FR'; u.rate = 1.05; u.pitch = 1.15;
    u.onstart = () => $('#sifr').classList.add('talking');
    u.onend = u.onerror = () => $('#sifr').classList.remove('talking');
    speechSynthesis.speak(u);
  } catch (e) {}
}
async function gemFetch(path, body) {
  const key = S.settings.gemKey;
  if (!key) throw new Error('Colle ta clé Gemini dans Réglages.');
  const r = await fetch(GEM + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ 'x-goog-api-key': key }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    const m = (j.error && j.error.message) || ('Erreur ' + r.status);
    if (r.status === 503 || r.status === 500 || (r.status === 429 && !/prepay/i.test(m))) { const e = new Error(m); e.busy = true; e.status = r.status; throw e; }
    if (/prepayment|prepay/i.test(m)) throw new Error('Google bloque Gemini : ce projet demande des crédits prépayés. Utilise une clé du projet gratuit (sans facturation) ou achète des crédits dans AI Studio → Billing.');
    if (/billing|free tier|quota/i.test(m) && r.status === 429) throw new Error('Quota Gemini atteint pour le moment (offre gratuite limitée). Réessaie dans un moment.');
    if (r.status === 429) throw new Error('Quota Gemini atteint pour le moment, réessaie un peu plus tard.');
    if (r.status === 400 && /API key/i.test(m)) throw new Error('Clé Gemini refusée : vérifie-la dans Réglages.');
    if (r.status === 404) { S.settings.gemModel = ''; saveSettings(); }
    throw new Error(m);
  }
  return j;
}
async function gemModels() {
  if (S.settings.gemModels && S.settings.gemModels.length) return S.settings.gemModels;
  let list = [];
  try {
    const j = await gemFetch('models?pageSize=200');
    const vers = (n) => { const m = n.match(/gemini-(\d+(?:\.\d+)?)/); return m ? parseFloat(m[1]) : 0; };
    const ok = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent') && /gemini-[\d.]+-flash/.test(m.name) && !/tts|image|audio|live|embed|native|robotics|computer/i.test(m.name));
    const score = (n) => (/preview|exp/.test(n) ? 2 : 0) + (/lite/.test(n) ? 1 : 0);
    ok.sort((a, b) => (vers(b.name) - vers(a.name)) || (score(a.name) - score(b.name)));
    // ordre : meilleur Flash stable, puis Flash-Lite, puis versions précédentes
    const names = ok.map((m) => m.name.replace(/^models\//, ''));
    const stable = names.filter((n) => !/preview|exp/.test(n));
    list = stable.concat(names.filter((n) => !stable.includes(n))).slice(0, 6);
  } catch (e) { if (/Clé|quota/i.test(e.message)) throw e; }
  if (!list.length) list = ['gemini-flash-latest', 'gemini-flash-lite-latest'];
  S.settings.gemModels = list; saveSettings();
  return list;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function gemGenerate(body) {
  const list = await gemModels();
  const start = Math.max(0, list.indexOf(S.settings.gemModel));
  const order = list.slice(start).concat(list.slice(0, start)).slice(0, 4);
  let lastErr;
  for (const model of order) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await gemFetch('models/' + model + ':generateContent', body);
        if (S.settings.gemModel !== model) { S.settings.gemModel = model; saveSettings(); }
        return res;
      } catch (e) {
        lastErr = e;
        if (!e.busy) throw e;
        $('#sifrStatus').textContent = 'très demandé, j\u2019insiste…';
        await sleep(attempt ? 2500 : 1200);
      }
    }
  }
  throw new Error('Gemini est saturé en ce moment (offre gratuite très demandée). Réessaie dans une minute.');
}
async function gemModel() {
  if (S.settings.gemModel) return S.settings.gemModel;
  let best = 'gemini-flash-latest';
  try {
    const j = await gemFetch('models?pageSize=200');
    const vers = (n) => { const m = n.match(/gemini-(\d+(?:\.\d+)?)/); return m ? parseFloat(m[1]) : 0; };
    const ok = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent') && /gemini-[\d.]+-flash/.test(m.name) && !/lite|tts|image|audio|live|embed|native|robotics|computer/i.test(m.name));
    ok.sort((a, b) => ((/preview|exp/.test(a.name) ? 1 : 0) - (/preview|exp/.test(b.name) ? 1 : 0)) || (vers(b.name) - vers(a.name)));
    if (ok[0]) best = ok[0].name.replace(/^models\//, '');
  } catch (e) { if (/Clé|quota/i.test(e.message)) throw e; }
  S.settings.gemModel = best; saveSettings();
  return best;
}
const T = (name, description, props, required) => ({ name, description, parameters: { type: 'OBJECT', properties: props || {}, required: required || [] } });
const STR = (d, e) => Object.assign({ type: 'STRING', description: d }, e ? { enum: e } : {});
const INT = (d) => ({ type: 'INTEGER', description: d });
const SIFR_TOOLS = [
  T('rechercher_radios', 'Cherche des webradios en direct dans l’annuaire Radio Browser. Affiche les résultats à Adel avec un bouton Lancer.', { requete: STR('Nom de radio, genre (en anglais : rai, chaabi, jazz, rock, hiphop, classical, chillout, news, pop…) ou code pays ISO à 2 lettres (FR, DZ, MA, TN, CH…)'), type: STR('Type de recherche', ['nom', 'genre', 'pays']) }, ['requete', 'type']),
  T('jouer_radio', 'Lance une radio de la dernière recherche de radios.', { index: INT('Numéro (à partir de 1) dans la dernière liste de radios') }, ['index']),
  T('rechercher_podcasts', 'Cherche des podcasts (catalogue Apple Podcasts, France).', { requete: STR('Thème, titre ou auteur') }, ['requete']),
  T('jouer_dernier_episode', 'Lance le dernier épisode d’un podcast de la dernière recherche de podcasts.', { index: INT('Numéro (à partir de 1) dans la dernière liste de podcasts') }, ['index']),
  T('rechercher_youtube', 'Cherche des vidéos YouTube (clips, concerts, documentaires…).', { requete: STR('Recherche, par exemple « Cheb Khaled Aïcha live »') }, ['requete']),
  T('jouer_youtube', 'Lance une vidéo de la dernière recherche YouTube.', { index: INT('Numéro (à partir de 1) dans la dernière liste de vidéos') }, ['index']),
  T('jouer_ma_musique', 'Lance la musique personnelle d’Adel (ses MP3 du dossier chargé dans l’onglet Musique).', { recherche: STR('Filtre optionnel : titre, artiste ou dossier'), aleatoire: { type: 'BOOLEAN', description: 'Lecture aléatoire' } }),
  T('twitch_en_direct', 'Indique lesquels des streamers favoris d’Adel sont en direct sur Twitch.'),
  T('regarder_twitch', 'Ouvre le live Twitch d’une chaîne.', { chaine: STR('Identifiant de la chaîne Twitch') }, ['chaine']),
  T('commande_lecteur', 'Contrôle la lecture en cours.', { action: STR('Action', ['pause', 'reprendre', 'suivant', 'precedent', 'stop']) }, ['action']),
  T('rechercher_playlists', 'Cherche des playlists YouTube / YouTube Music (albums, best of, ambiances). Affiche les résultats avec un bouton Ouvrir.', { requete: STR('Recherche, ex. « raï années 90 », « Cheb Hasni best of »') }, ['requete']),
  T('jouer_playlist', 'Lance une playlist : soit un numéro de la dernière recherche de playlists, soit le nom d\u2019une playlist d\u2019Adel (enregistrée ou de son compte Google).', { index: INT('Numéro dans la dernière recherche de playlists'), nom: STR('Nom d\u2019une playlist d\u2019Adel') }),
  T('creer_playlist_dj', 'Compose et lance une playlist de vrais morceaux connus (8 à 12) selon l\u2019humeur ou le style demandé. Chaque morceau est cherché sur YouTube puis mis en file d\u2019attente.', { titre: STR('Nom de la playlist, ex. « Raï du soir »'), morceaux: { type: 'ARRAY', description: 'Liste des morceaux', items: { type: 'OBJECT', properties: { artiste: STR('Artiste'), titre: STR('Titre du morceau') }, required: ['artiste', 'titre'] } } }, ['titre', 'morceaux']),
  T('infos_appli', 'Donne ce qui est en cours de lecture et les favoris d’Adel (radios, podcasts, chaînes, streamers).')
];
function sifrSystem() {
  const c = S.current;
  return [
    'Tu es Sifr (صفر, « zéro » en arabe, le mot qui a donné « chiffre »), un petit renard en hologramme rouge et orange, l’assistant de l’appli A.Del Pulse. Tu es né d’un dessin d’Adel.',
    'Tu parles à Adel. Tu le tutoies, tu es chaleureux, joueur et curieux, avec une pointe d’humour. Réponses courtes : 1 à 4 phrases, sauf si Adel demande plus. Pas de titres markdown.',
    'Langue : français par défaut. Si Adel t’écrit en arabe, réponds en arabe ; en anglais, réponds en anglais.',
    'Ton rôle : proposer des idées de musique, d’artistes, de chansons, de radios, de podcasts (Adel aime l’histoire et la culture), de vidéos et de lives, puis les lancer avec tes outils. Tu peux aussi simplement discuter.',
    'Règles : n’affirme jamais qu’une radio, un podcast ou une vidéo existe sans l’avoir trouvé(e) avec un outil. Quand tu cites des chansons ou des artistes de mémoire, présente-les comme des suggestions et propose de les chercher. Si Adel demande « mets-moi… », agis directement : cherche puis lance le meilleur résultat. Après un outil, résume en une phrase ce que tu as fait. Ne propose jamais de téléchargement illégal ni de convertir YouTube en MP3.',
    'Pour une demande de playlist selon une humeur ou un style (« fais-moi une playlist… », « mets-moi du raï pour ce soir »), choisis 8 à 12 vrais morceaux connus et appelle creer_playlist_dj. Pour une playlist existante (album, best of), utilise rechercher_playlists puis jouer_playlist. Adel a YouTube Premium Lite : il peut y avoir des pubs sur la musique.',
    'Si un outil renvoie une erreur (clé manquante, dossier non chargé…), explique simplement quoi faire dans l’appli.',
    'Contexte : nous sommes le ' + new Date().toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' }) + '. ' + (c ? 'En cours : ' + (KIND[c.kind] || '') + ' « ' + c.title + ' »' + (c.sub ? ' (' + c.sub + ')' : '') + (S.playing ? '' : ' (en pause)') + '.' : 'Rien en cours de lecture.')
  ].join('\n');
}
const pick = (arr, i) => arr[Math.max(0, Math.min(arr.length - 1, (Number(i) || 1) - 1))];
async function sifrTool(name, a) {
  try {
    switch (name) {
      case 'rechercher_radios': {
        const q = String(a.requete || '').trim();
        const param = a.type === 'pays' ? 'countrycode=' + enc(q.toUpperCase().slice(0, 2)) : a.type === 'genre' ? 'tag=' + enc(q.toLowerCase()) : 'name=' + enc(q);
        const data = await rb('/json/stations/search?hidebroken=true&order=votes&reverse=true&limit=40&' + param);
        const seen = new Set();
        const list = data.map(mapStation).filter((s) => { if (!safeUrl(s.url)) return false; const k = s.title.toLowerCase(); if (!k || seen.has(k)) return false; seen.add(k); return true; }).slice(0, 5);
        SF.last.radios = list;
        if (!list.length) return { data: { resultat: 'aucune radio compatible trouvée' } };
        return { data: { radios: list.map((r, i) => ({ numero: i + 1, nom: r.title, infos: r.sub })) }, cards: list.map((r) => ({ kind: 'play', title: r.title, sub: r.sub, item: r })) };
      }
      case 'jouer_radio': {
        if (!SF.last.radios.length) return { data: { erreur: 'fais d’abord une recherche de radios' } };
        const r = pick(SF.last.radios, a.index); await playItem(r); return { data: { lance: r.title } };
      }
      case 'rechercher_podcasts': {
        const j = await itunes('https://itunes.apple.com/search?media=podcast&country=FR&limit=5&term=' + enc(a.requete || ''));
        const list = (j.results || []).map(mapPod); SF.last.pods = list;
        if (!list.length) return { data: { resultat: 'aucun podcast trouvé' } };
        return { data: { podcasts: list.map((p, i) => ({ numero: i + 1, titre: p.title, auteur: p.sub })) }, cards: list.map((p) => ({ kind: 'pod', title: p.title, sub: p.sub, item: p })) };
      }
      case 'jouer_dernier_episode': {
        if (!SF.last.pods.length) return { data: { erreur: 'fais d’abord une recherche de podcasts' } };
        const p = pick(SF.last.pods, a.index); const eps = await fetchEpisodes(p.id, 10);
        if (!eps.length) return { data: { erreur: 'aucun épisode lisible pour ce podcast' } };
        await playItem(eps[0], eps, 0); return { data: { lance: eps[0].title, podcast: p.title, date: fmtDate(eps[0].date) } };
      }
      case 'rechercher_youtube': {
        if (!S.settings.ytKey) return { data: { erreur: 'clé YouTube absente des Réglages' } };
        const j = await yt('search', { part: 'snippet', type: 'video', maxResults: 5, q: a.requete || '', regionCode: 'FR' });
        const list = (j.items || []).map((it) => mapVid(it.snippet, it.id.videoId)); SF.last.vids = list;
        if (!list.length) return { data: { resultat: 'aucune vidéo trouvée' } };
        return { data: { videos: list.map((v, i) => ({ numero: i + 1, titre: v.title, chaine: v.sub })) }, cards: list.map((v) => ({ kind: 'play', title: v.title, sub: v.sub, item: v })) };
      }
      case 'jouer_youtube': {
        if (!SF.last.vids.length) return { data: { erreur: 'fais d’abord une recherche YouTube' } };
        const v = pick(SF.last.vids, a.index); await playItem(v); return { data: { lance: v.title } };
      }
      case 'jouer_ma_musique': {
        if (!S.music.files.length) return { data: { erreur: 'aucun dossier de musique chargé : Adel doit ouvrir l’onglet Musique et choisir son dossier' } };
        const f = String(a.recherche || '').toLowerCase().trim();
        const l = (f ? S.music.files.filter((x) => x.path.toLowerCase().includes(f)) : S.music.files).map(localItem);
        if (!l.length) return { data: { resultat: 'aucun morceau ne correspond', nombre_total: S.music.files.length } };
        S.shuffle = !!a.aleatoire; const i = S.shuffle ? Math.floor(Math.random() * l.length) : 0;
        await playItem(l[i], l, i); return { data: { lance: l[i].title, morceaux_dans_la_file: l.length } };
      }
      case 'twitch_en_direct': {
        if (!S.settings.twToken) return { data: { erreur: 'Twitch non connecté dans Réglages' } };
        await twRefreshLive();
        const live = S.fav.twitch.filter((c) => S.tw.live[c.id]).map((c) => ({ chaine: c.id, nom: c.title, titre: S.tw.live[c.id].title, jeu: S.tw.live[c.id].game, spectateurs: S.tw.live[c.id].viewers }));
        return { data: { en_direct: live, favoris_hors_ligne: S.fav.twitch.filter((c) => !S.tw.live[c.id]).map((c) => c.title) }, cards: live.map((l) => ({ kind: 'play', title: l.nom + ' · EN DIRECT', sub: l.titre, item: { kind: 'twitch', id: l.chaine, title: l.nom, sub: l.titre } })) };
      }
      case 'regarder_twitch': {
        const id = String(a.chaine || '').toLowerCase().replace(/[^a-z0-9_]/g, ''); if (!id) return { data: { erreur: 'chaîne inconnue' } };
        const c = S.fav.twitch.find((x) => x.id === id) || { id, title: id };
        await playItem({ kind: 'twitch', id, title: c.title, art: c.art, sub: S.tw.live[id] ? S.tw.live[id].title : '' });
        S.tab = 'twitch'; render(); return { data: { ouvert: c.title } };
      }
      case 'commande_lecteur': {
        if (!S.current) return { data: { erreur: 'rien en cours de lecture' } };
        const ac = a.action;
        if (ac === 'stop') stopAll(); else if (ac === 'suivant') next(); else if (ac === 'precedent') prev();
        else if ((ac === 'pause' && S.playing) || (ac === 'reprendre' && !S.playing)) togglePlay();
        return { data: { fait: ac } };
      }
      case 'rechercher_playlists': {
        if (!S.settings.ytKey) return { data: { erreur: 'clé YouTube absente des Réglages' } };
        const j = await yt('search', { part: 'snippet', type: 'playlist', maxResults: 5, q: a.requete || '', regionCode: 'FR' });
        const list = (j.items || []).map((it) => ({ id: it.id.playlistId, title: decodeHtml(it.snippet.title), sub: decodeHtml(it.snippet.channelTitle || ''), art: ((it.snippet.thumbnails || {}).medium || {}).url }));
        SF.last.pls = list;
        if (!list.length) return { data: { resultat: 'aucune playlist trouvée' } };
        return { data: { playlists: list.map((p, i) => ({ numero: i + 1, titre: p.title, auteur: p.sub })) }, cards: list.map((p) => ({ kind: 'pl', title: p.title, sub: p.sub, item: p })) };
      }
      case 'jouer_playlist': {
        let p = null;
        if (a.nom) { const n = String(a.nom).toLowerCase(); p = S.fav.ytPlaylists.concat(S.ytm.mine).find((x) => x.title.toLowerCase().includes(n)); }
        if (!p && a.index && SF.last.pls && SF.last.pls.length) p = pick(SF.last.pls, a.index);
        if (!p) return { data: { erreur: 'playlist introuvable', playlists_d_adel: S.fav.ytPlaylists.concat(S.ytm.mine).map((x) => x.title) } };
        const items = await playlistItems(p.id);
        if (!items.length) return { data: { erreur: 'playlist vide ou privée' } };
        S.ytm.pl = Object.assign({}, p); S.ytm.items = items;
        await playItem(items[0], items.slice(), 0); return { data: { lance: p.title, titres: items.length } };
      }
      case 'creer_playlist_dj': {
        if (!S.settings.ytKey) return { data: { erreur: 'clé YouTube absente des Réglages' } };
        const tracks = Array.isArray(a.morceaux) ? a.morceaux : [];
        if (!tracks.length) return { data: { erreur: 'aucun morceau fourni' } };
        const r = await djPlaylist(a.titre, tracks);
        if (!r.found.length) return { data: { erreur: 'aucun morceau trouvé sur YouTube', introuvables: r.missing } };
        return { data: { lancee: a.titre, morceaux_trouves: r.found.map((v) => v.title), introuvables: r.missing }, cards: [{ kind: 'play', title: a.titre || 'Playlist de Sifr', sub: r.found.length + ' titres · en lecture', item: r.found[0] }] };
      }
      case 'infos_appli': {
        const c = S.current;
        return { data: {
          en_cours: c ? { type: KIND[c.kind], titre: c.title, details: c.sub || '', en_pause: !S.playing } : null,
          radios_favorites: S.fav.radios.map((x) => x.title), podcasts_favoris: S.fav.podcasts.map((x) => x.title),
          chaines_youtube: S.fav.ytChannels.map((x) => x.title), streamers_twitch: S.fav.twitch.map((x) => x.title), playlists: S.fav.ytPlaylists.concat(S.ytm.mine).map((x) => x.title), connecte_google: gLogged(),
          dossier_musique: S.music.files.length ? S.music.files.length + ' morceaux chargés' : 'non chargé',
          youtube_disponible: !!S.settings.ytKey, twitch_connecte: !!S.settings.twToken } };
      }
    }
    return { data: { erreur: 'outil inconnu' } };
  } catch (e) { return { data: { erreur: e.message || 'échec' } }; }
}
function trimHist() {
  while (SF.hist.length > 30) SF.hist.shift();
  while (SF.hist.length && !(SF.hist[0].role === 'user' && SF.hist[0].parts.some((p) => p.text))) SF.hist.shift();
}
async function sifrSend(text) {
  text = (text || '').trim(); if (!text || SF.busy) return;
  SF.msgs.push({ r: 'u', t: text }); SF.busy = true; renderSifr();
  $('#sifr').classList.add('thinking');
  const cards = [];
  try {
    SF.hist.push({ role: 'user', parts: [{ text }] }); trimHist();
    let answer = '';
    for (let step = 0; step < 6; step++) {
      const res = await gemGenerate({
        systemInstruction: { parts: [{ text: sifrSystem() }] },
        contents: SF.hist,
        tools: [{ functionDeclarations: SIFR_TOOLS }],
        generationConfig: { temperature: 0.8 }
      });
      const cand = res.candidates && res.candidates[0];
      if (!cand || !cand.content || !cand.content.parts) { answer = 'Hmm, je n’ai pas réussi à répondre à ça. Tu peux reformuler ?'; break; }
      SF.hist.push(cand.content);
      const calls = cand.content.parts.filter((p) => p.functionCall);
      if (!calls.length) { answer = cand.content.parts.filter((p) => p.text && !p.thought).map((p) => p.text).join('').trim(); break; }
      const out = [];
      for (const p of calls) {
        const r = await sifrTool(p.functionCall.name, p.functionCall.args || {});
        if (r.cards) cards.push(...r.cards);
        const fr = { name: p.functionCall.name, response: r.data };
        if (p.functionCall.id) fr.id = p.functionCall.id;
        out.push({ functionResponse: fr });
      }
      SF.hist.push({ role: 'user', parts: out });
    }
    SF.msgs.push({ r: 's', t: answer || 'C’est fait !', cards: cards.slice(0, 6) });
    sifrSpeak(answer);
  } catch (e) {
    SF.hist = [];
    SF.msgs.push({ r: 's', err: true, t: e.message || 'Oups, une erreur est survenue.' });
  }
  SF.busy = false; $('#sifr').classList.remove('thinking');
  saveSifrLog(); renderSifr();
}
Object.assign(ACT, {
  sifrToggle: () => sifrToggle(),
  sifrClear: () => { SF.msgs = []; SF.hist = []; saveSifrLog(); renderSifr(); },
  sifrVoice: () => { SF.voice = !SF.voice; store.set('sifrVoice', SF.voice); if (!SF.voice && 'speechSynthesis' in window) speechSynthesis.cancel(); renderSifr(); },
  sifrChip: (d, el) => sifrSend(el.textContent),
  sifrCard: (d) => {
    const m = SF.msgs[Number(d.m)], c = m && m.cards && m.cards[Number(d.c)]; if (!c) return;
    if (c.kind === 'pod') { S.tab = 'podcasts'; openPodcast(c.item); window.scrollTo(0, 0); }
    else if (c.kind === 'pl') openPlaylist(Object.assign({}, c.item));
    else playItem(c.item).then(() => { if (c.item.kind === 'youtube' || c.item.kind === 'twitch') { S.tab = c.item.kind; render(); } });
  },
  gemTest: async () => {
    try { S.settings.gemModel = ''; S.settings.gemModels = []; await gemGenerate({ contents: [{ role: 'user', parts: [{ text: 'Réponds juste : ok' }] }] }); toast('Sifr est connecté ✔ (modèle ' + S.settings.gemModel + ')'); render(); }
    catch (e) { toast('Gemini : ' + e.message); }
  },
  gemDel: () => { S.settings.gemKey = ''; S.settings.gemModel = ''; S.settings.gemModels = []; saveSettings(); render(); renderSifr(); }
});
Object.assign(FORMS, {
  sifr: (f) => { const i = f.querySelector('input'); const v = i.value; i.value = ''; sifrSend(v); },
  gemKey: (f) => { const v = f.querySelector('input').value.trim(); if (!v) return; S.settings.gemKey = v; S.settings.gemModel = ''; S.settings.gemModels = []; saveSettings(); render(); renderSifr(); toast('Clé Gemini enregistrée. Clique sur « Tester » pour vérifier.'); }
});

/* ============ Égaliseur ============ */
const EQ_BANDS = [{ f: 60, t: 'lowshelf', l: 'Basses', s: '60 Hz' }, { f: 250, t: 'peaking', l: 'Bas-médiums', s: '250 Hz' }, { f: 1000, t: 'peaking', l: 'Médiums', s: '1 kHz' }, { f: 4000, t: 'peaking', l: 'Haut-médiums', s: '4 kHz' }, { f: 12000, t: 'highshelf', l: 'Aigus', s: '12 kHz' }];
const EQ_PRESETS = [['plat', 'Plat', [0, 0, 0, 0, 0]], ['basses', 'Basses +', [6, 2, 0, 0, 0]], ['bassesmax', 'Basses ++', [10, 5, 0, -1, 1]], ['voix', 'Voix / dialogues', [-2, -1, 3, 4, 1]], ['aigus', 'Aigus +', [0, 0, 0, 3, 6]], ['rai', 'Raï / Chaâbi', [3, 1, 2, 4, 2]], ['soiree', 'Soirée', [6, 2, -2, 2, 5]], ['nuit', 'Nuit (doux)', [-4, -2, 2, 3, 0]]];
function eqState() { if (!S.settings.eq || !Array.isArray(S.settings.eq.g) || S.settings.eq.g.length !== EQ_BANDS.length) S.settings.eq = { on: true, g: [0, 0, 0, 0, 0], preset: 'plat' }; return S.settings.eq; }
function applyEq() {
  if (!A.eq) return;
  const e = eqState(), t = A.ctx.currentTime;
  A.eq.forEach((f, i) => f.gain.setTargetAtTime(e.on ? e.g[i] : 0, t, 0.02));
  const boost = e.on ? Math.max(0, ...e.g) : 0;
  A.pre.gain.setTargetAtTime(Math.pow(10, -boost * 0.6 / 20), t, 0.02);
}
function eqNote() {
  const c = S.current;
  if (F.cur && !F.video.paused) return 'Actif sur le film en cours.';
  if (!c) return 'Agit sur ta musique, tes films et les radios compatibles.';
  if (c.kind === 'youtube' || c.kind === 'twitch') return 'YouTube et Twitch ne laissent pas modifier leur son : l\u2019égaliseur n\u2019agit pas sur cette source.';
  if (A.decorative) return 'Cette radio refuse l\u2019analyse du son : l\u2019égaliseur n\u2019agit pas sur elle.';
  return 'Actif sur « ' + c.title + ' ».';
}
function renderEq() {
  const p = $('#eqPanel'); if (!p.classList.contains('show')) return;
  const e = eqState();
  $('#eqBody').innerHTML = '<div class="row" style="justify-content:space-between;margin-bottom:10px"><label class="eq-sw"><input type="checkbox" data-input="eqOn"' + (e.on ? ' checked' : '') + '> Égaliseur activé</label><span class="muted small" id="eqNote">' + esc(eqNote()) + '</span></div>' +
    '<canvas id="eqCurve" width="720" height="150" aria-hidden="true"></canvas>' +
    '<div class="eq-bands">' + EQ_BANDS.map((b, i) => '<div class="eq-b"><span class="eq-v" id="eqV' + i + '">' + (e.g[i] > 0 ? '+' : '') + e.g[i] + ' dB</span><input type="range" class="eq-r" min="-12" max="12" step="1" value="' + e.g[i] + '" data-input="eqBand" data-i="' + i + '" aria-label="' + b.l + ' ' + b.s + '"><b>' + b.l + '</b><span class="muted small">' + b.s + '</span></div>').join('') + '</div>' +
    '<div class="eq-pre">' + EQ_PRESETS.map(([k, l]) => '<button class="chip' + (e.preset === k ? ' on' : '') + '" data-act="eqPreset" data-arg="' + k + '">' + l + '</button>').join('') + '</div>';
  drawEqCurve();
}
function drawEqCurve() {
  const cv = $('#eqCurve'); if (!cv) return;
  const g = cv.getContext && cv.getContext('2d'); if (!g) return;
  const W = cv.width, H = cv.height, N = 200, e = eqState();
  const freqs = new Float32Array(N); for (let i = 0; i < N; i++) freqs[i] = 20 * Math.pow(1000, i / (N - 1));
  const tot = new Float32Array(N);
  if (e.on) {
    if (!drawEqCurve.f) { try { const oc = new OfflineAudioContext(1, 128, 44100); drawEqCurve.f = EQ_BANDS.map((b) => { const f = oc.createBiquadFilter(); f.type = b.t; f.frequency.value = b.f; if (b.t === 'peaking') f.Q.value = 1.1; return f; }); } catch (err) { drawEqCurve.f = []; } }
    const mag = new Float32Array(N), ph = new Float32Array(N);
    drawEqCurve.f.forEach((f, k) => { f.gain.value = e.g[k]; f.getFrequencyResponse(freqs, mag, ph); for (let i = 0; i < N; i++) tot[i] += 20 * Math.log10(mag[i] || 1e-6); });
  }
  g.clearRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1;
  [-12, -6, 0, 6, 12].forEach((db) => { const y = H / 2 - db / 14 * (H / 2); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); });
  const grad = g.createLinearGradient(0, 0, W, 0); grad.addColorStop(0, '#FF2E4C'); grad.addColorStop(1, '#FF8A1F');
  g.beginPath();
  for (let i = 0; i < N; i++) { const x = i / (N - 1) * W, y = H / 2 - Math.max(-14, Math.min(14, tot[i])) / 14 * (H / 2); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.strokeStyle = grad; g.lineWidth = 3; g.shadowColor = '#FF2E4C'; g.shadowBlur = 10; g.stroke(); g.shadowBlur = 0;
  g.lineTo(W, H / 2); g.lineTo(0, H / 2); g.closePath(); g.fillStyle = 'rgba(255,46,76,.10)'; g.fill();
}
function eqToggle(force) {
  const p = $('#eqPanel');
  const open = typeof force === 'boolean' ? force : !p.classList.contains('show');
  if (open) { if ($('#queuePanel').classList.contains('show')) queueToggle(false); ensureCtx(); if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume().catch(() => {}); }
  p.classList.toggle('show', open); document.body.classList.toggle('eqOpen', open);
  renderEq(); renderMini();
}

/* ============ Mes vidéos (films sur le PC) ============ */
const VIDEO_EXT = /\.(mp4|m4v|webm|mkv|mov|ogv|avi|wmv|flv|mpe?g|ts|m2ts|3gp)$/i;
const RISKY_EXT = /\.(avi|wmv|flv|mpe?g|ts|m2ts)$/i;
const SUB_EXT = /\.(srt|vtt)$/i;
S.films = { files: [], subs: {}, folderName: '', filter: '', loading: false, needsPermission: false };
const F = { video: document.createElement('video'), url: '', subUrl: '', src: null, cur: null, err: '', lastSave: 0, chk: 0 };
F.video.controls = true; F.video.playsInline = true; F.video.preload = 'metadata'; F.video.id = 'filmVideo';
const filmPos = store.get('filmPos', {});
const baseOf = (p) => p.replace(/\.[^./]+$/, '').toLowerCase();
async function walkFilms(dir, base, out, subs) {
  for await (const [name, h] of dir.entries()) {
    if (h.kind === 'directory') { if (!/^\./.test(name)) await walkFilms(h, base + name + '/', out, subs); }
    else if (VIDEO_EXT.test(name)) out.push({ name: name.replace(VIDEO_EXT, ''), ext: name.split('.').pop().toLowerCase(), path: base + name, folder: base.replace(/\/$/, ''), handle: h });
    else if (SUB_EXT.test(name)) subs[baseOf(base + name)] = h;
  }
}
async function loadFilms(handle) {
  S.films.loading = true; S.films.folderName = handle.name; render();
  const out = [], subs = {};
  try { await walkFilms(handle, '', out, subs); } catch (e) { toast('Lecture du dossier impossible.'); }
  out.sort((a, b) => a.path.localeCompare(b.path, 'fr', { numeric: true }));
  Object.assign(S.films, { files: out, subs, loading: false, needsPermission: false });
  render();
}
async function pickFilms() {
  if (window.showDirectoryPicker) {
    try { const h = await window.showDirectoryPicker({ id: 'videos', mode: 'read' }); await idb.set('videoDir', h); await loadFilms(h); }
    catch (e) { if (e.name !== 'AbortError') toast('Dossier non accessible.'); }
  } else $('#videoPick').click();
}
$('#videoPick').addEventListener('change', (e) => {
  const out = [], subs = {};
  for (const f of e.target.files) {
    const p = f.webkitRelativePath || f.name;
    if (VIDEO_EXT.test(f.name)) out.push({ name: f.name.replace(VIDEO_EXT, ''), ext: f.name.split('.').pop().toLowerCase(), path: p, folder: p.split('/').slice(0, -1).join('/'), file: f });
    else if (SUB_EXT.test(f.name)) subs[baseOf(p)] = { getFile: async () => f };
  }
  out.sort((a, b) => a.path.localeCompare(b.path, 'fr', { numeric: true }));
  Object.assign(S.films, { files: out, subs, folderName: out.length ? out[0].path.split('/')[0] : '' }); render();
});
async function restoreFilms(ask) {
  if (!window.showDirectoryPicker) return;
  try {
    const h = await idb.get('videoDir'); if (!h) return;
    S.films.folderName = h.name;
    let p = await h.queryPermission({ mode: 'read' });
    if (p !== 'granted' && ask) p = await h.requestPermission({ mode: 'read' });
    if (p === 'granted') await loadFilms(h); else { S.films.needsPermission = true; render(); }
  } catch (e) {}
}
function filmList() { const f = S.films.filter.trim().toLowerCase(); return f ? S.films.files.filter((x) => x.path.toLowerCase().includes(f)) : S.films.files; }
async function textOf(file) { const b = await file.arrayBuffer(); try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('windows-1252').decode(b); } }
const toVtt = (t, name) => /\.vtt$/i.test(name) ? t : 'WEBVTT\n\n' + t.replace(/^\uFEFF/, '').replace(/\r/g, '').replace(/(\d\d:\d\d:\d\d),(\d{3})/g, '$1.$2');
async function setFilmSubs(file) {
  [...F.video.querySelectorAll('track')].forEach((t) => t.remove());
  if (F.subUrl) { URL.revokeObjectURL(F.subUrl); F.subUrl = ''; }
  if (!file) return;
  F.subUrl = URL.createObjectURL(new Blob([toVtt(await textOf(file), file.name)], { type: 'text/vtt' }));
  const tr = document.createElement('track'); tr.kind = 'subtitles'; tr.label = 'Sous-titres'; tr.srclang = 'fr'; tr.src = F.subUrl; tr.default = true;
  F.video.appendChild(tr);
  setTimeout(() => { if (F.video.textTracks[0]) F.video.textTracks[0].mode = 'showing'; }, 50);
}
function filmPause() { if (F.cur && !F.video.paused) F.video.pause(); }
function connectFilmAudio() {
  ensureCtx(); if (!A.ctx) return;
  if (!F.src) { try { F.src = A.ctx.createMediaElementSource(F.video); F.src.connect(A.pre); } catch (e) {} }
  if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {});
}
async function playFilm(i) {
  const x = filmList()[i]; if (!x) return;
  try {
    const file = x.file || await x.handle.getFile();
    if (F.url) URL.revokeObjectURL(F.url);
    F.url = URL.createObjectURL(file); F.cur = x; F.err = '';
    if (S.current && S.playing) togglePlay();
    connectFilmAudio();
    F.video.src = F.url;
    const sh = S.films.subs[baseOf(x.path)];
    await setFilmSubs(sh ? await sh.getFile() : null);
    render(); window.scrollTo(0, 0);
    F.video.play().catch(() => {});
  } catch (e) { toast('Impossible d\u2019ouvrir ce fichier : recharge ton dossier Vidéos.'); }
}
F.video.addEventListener('loadedmetadata', () => {
  const p = F.cur && filmPos[F.cur.path];
  if (p && p > 30 && p < F.video.duration - 60) { F.video.currentTime = p; toast('Reprise à ' + fmt(p)); }
});
F.video.addEventListener('play', () => { if (S.current && S.playing) togglePlay(); connectFilmAudio(); clearTimeout(F.chk); F.chk = setTimeout(checkFilmTracks, 4000); });
F.video.addEventListener('timeupdate', () => {
  if (!F.cur || Date.now() - F.lastSave < 5000) return;
  F.lastSave = Date.now(); filmPos[F.cur.path] = F.video.currentTime; store.set('filmPos', filmPos);
});
F.video.addEventListener('ended', () => { if (F.cur) { delete filmPos[F.cur.path]; store.set('filmPos', filmPos); } });
F.video.addEventListener('error', () => {
  if (!F.cur) return;
  F.err = 'Ce fichier n\u2019est pas lisible ici (format ou codec non pris en charge par le navigateur). Ouvre-le avec VLC, ou convertis-le en MP4 avec HandBrake.';
  const n = $('#filmMsg'); if (n) { n.textContent = F.err; n.className = 'film-msg err'; }
});
function checkFilmTracks() {
  if (!F.cur || F.video.paused) return;
  const v = F.video, msgs = [];
  if (!v.videoWidth) msgs.push('Pas d\u2019image : le codec vidéo (souvent H.265/HEVC ou DivX) n\u2019est pas pris en charge sur ce PC.');
  if (typeof v.webkitAudioDecodedByteCount === 'number' && v.webkitAudioDecodedByteCount === 0 && v.currentTime > 3) msgs.push('Pas de son : la piste audio (souvent AC3 ou DTS) n\u2019est pas lisible ici.');
  if (msgs.length) { F.err = msgs.join(' ') + ' Regarde ce film avec VLC.'; const n = $('#filmMsg'); if (n) { n.textContent = F.err; n.className = 'film-msg err'; } }
}
function closeFilm() {
  if (F.cur && F.video.currentTime > 0) { filmPos[F.cur.path] = F.video.currentTime; store.set('filmPos', filmPos); }
  F.video.pause(); F.video.removeAttribute('src'); F.video.load(); setFilmSubs(null);
  if (F.url) URL.revokeObjectURL(F.url); F.url = ''; F.cur = null; F.err = ''; render();
}

/* ============ Streaming (raccourcis) ============ */
const STREAMS_DEFAULT = [
  ['Netflix', 'https://www.netflix.com', 'film', '#E50914', '#3a0306', 'Films & séries'],
  ['Prime Video', 'https://www.primevideo.com', 'film', '#1FA2FF', '#04213a', 'Films & séries'],
  ['Disney+', 'https://www.disneyplus.com', 'stars', '#2E6BFF', '#060f3a', 'Films & séries'],
  ['Canal+', 'https://www.canalplus.com', 'tv', '#e8e8e8', '#111111', 'Chaînes & sport'],
  ['Apple TV+', 'https://tv.apple.com', 'film', '#c9ccd6', '#16171c', 'Séries originales'],
  ['Paramount+', 'https://www.paramountplus.com', 'stars', '#3D7BFF', '#05153d', 'Films & séries'],
  ['Crunchyroll', 'https://www.crunchyroll.com', 'anime', '#FF7A1A', '#3a1500', 'Anime'],
  ['ADN', 'https://animationdigitalnetwork.com', 'anime', '#3AA0FF', '#061a33', 'Anime'],
  ['Shahid', 'https://shahid.mbc.net', 'arabe', '#22D3A6', '#04261f', 'Séries arabes'],
  ['Arte', 'https://www.arte.tv', 'culture', '#FF5A36', '#2e0d06', 'Culture & docs'],
  ['france.tv', 'https://www.france.tv', 'tv', '#8B5CFF', '#170a33', 'Chaînes TV'],
  ['Pluto TV', 'https://pluto.tv', 'tv', '#FFD43B', '#2b2300', 'TV gratuite']
].map(([name, url, fx, c1, c2, tag]) => ({ name, url, fx, c1, c2, tag }));
function streamList() {
  const l = Array.isArray(S.settings.streams) ? S.settings.streams : STREAMS_DEFAULT;
  return l.map((s) => { const d = STREAMS_DEFAULT.find((x) => x.name.toLowerCase() === String(s.name).toLowerCase()); return Object.assign({}, d || {}, s, d ? { fx: d.fx, c1: d.c1, c2: d.c2, tag: d.tag } : {}); });
}
const FX_HTML = {
  film: '<span class="fx-beam b1"></span><span class="fx-beam b2"></span><span class="fx-grain"></span>',
  stars: '<i class="fx-star" style="--x:12%;--y:22%;--d:0s"></i><i class="fx-star" style="--x:34%;--y:12%;--d:.7s"></i><i class="fx-star" style="--x:58%;--y:30%;--d:1.4s"></i><i class="fx-star" style="--x:78%;--y:16%;--d:.3s"></i><i class="fx-star" style="--x:88%;--y:44%;--d:1.9s"></i><i class="fx-star" style="--x:46%;--y:50%;--d:1.1s"></i><span class="fx-arc"></span>',
  anime: '<i class="fx-petal" style="--x:10%;--d:0s;--t:6s"></i><i class="fx-petal" style="--x:30%;--d:2.2s;--t:7s"></i><i class="fx-petal" style="--x:52%;--d:1s;--t:5.5s"></i><i class="fx-petal" style="--x:70%;--d:3.1s;--t:6.5s"></i><i class="fx-petal" style="--x:88%;--d:.5s;--t:7.5s"></i><i class="fx-petal" style="--x:42%;--d:4s;--t:6s"></i>',
  tv: '<span class="fx-scan"></span><span class="fx-bars"><i></i><i></i><i></i><i></i><i></i></span>',
  culture: '<i class="fx-orb" style="--x:20%;--y:30%;--s:70px;--d:0s"></i><i class="fx-orb" style="--x:70%;--y:20%;--s:110px;--d:-3s"></i><i class="fx-orb" style="--x:55%;--y:70%;--s:60px;--d:-6s"></i>',
  arabe: '<svg class="fx-geo" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2"><rect x="22" y="22" width="56" height="56"/><rect x="22" y="22" width="56" height="56" transform="rotate(45 50 50)"/><circle cx="50" cy="50" r="18"/><rect x="36" y="36" width="28" height="28" transform="rotate(22.5 50 50)"/><rect x="36" y="36" width="28" height="28" transform="rotate(67.5 50 50)"/></g></svg>'
};
const hueOf = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return [350, 5, 18, 28, 340, 325, 12, 36][h % 8]; };

(() => { // tuiles streaming : inclinaison 3D et reflet qui suivent la souris
  const v = document.getElementById('view');
  v.addEventListener('pointermove', (e) => { const t = e.target.closest && e.target.closest('.stile'); if (!t) return; const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    t.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); t.style.setProperty('--my', (y * 100).toFixed(1) + '%'); t.style.setProperty('--ry', ((x - 0.5) * 14).toFixed(2) + 'deg'); t.style.setProperty('--rx', ((0.5 - y) * 12).toFixed(2) + 'deg'); });
  v.addEventListener('pointerout', (e) => { const t = e.target.closest && e.target.closest('.stile'); if (t && !t.contains(e.relatedTarget)) { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); } });
})();
/* ============ Infos sous la vidéo : artiste (Wikipédia) + météo / actus ============ */
const INFO = { wiki: {}, wikiBusy: {}, meteo: null, meteoAt: 0, meteoBusy: false, news: store.get('newsCache', null), newsBusy: false, manual: {} };
function artistOf(it) {
  if (!it || (it.kind !== 'youtube' && it.kind !== 'local')) return '';
  const clean = (s) => String(s || '').replace(/\s*[\(\[].*?[\)\]]/g, '').replace(/\s+(ft\.?|feat\.?|featuring)\s.*$/i, '').trim();
  const t = String(it.title || '');
  const m = t.match(/^(.+?)\s+[-–—|]\s+.+$/);
  if (m) return clean(m[1]);
  const sub = String(it.sub || '').replace(/VEVO$/i, '').replace(/\s*-\s*Topic$/i, '').replace(/\b(official|officiel|music|musique|tv)\b/ig, '').trim();
  if (it.kind === 'youtube' && sub) return clean(sub.replace(/([a-zà-ÿ])([A-Z])/g, '$1 $2'));
  return '';
}
const MUSIC_RE = /chant|groupe|musici|rappeu|rap\b|DJ|compositeu|artiste|interpr|singer|band|musician|rapper|producer|duo|songwriter|vocalist|raï|orchestre/i;
async function wikiLookup(name) {
  for (const lang of ['fr', 'en']) {
    const u = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=4&srsearch=' + encodeURIComponent(name);
    const r = await fetch(u); if (!r.ok) continue;
    const j = await r.json(); const hits = (j.query && j.query.search) || [];
    for (const hit of hits.slice(0, 3)) {
      const sr = await fetch('https://' + lang + '.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(hit.title.replace(/ /g, '_')));
      if (!sr.ok) continue;
      const s = await sr.json();
      if (s.type === 'disambiguation' || !s.extract) continue;
      if (!MUSIC_RE.test(s.extract + ' ' + (s.description || ''))) continue;
      return { title: s.title, desc: s.description || '', extract: s.extract, img: s.thumbnail && s.thumbnail.source, url: s.content_urls && s.content_urls.desktop && s.content_urls.desktop.page, lang };
    }
  }
  return null;
}
function infoArtistHTML() {
  const name = INFO.manual.forId && S.current && INFO.manual.forId === S.current.id ? INFO.manual.name : artistOf(S.current);
  const form = '<form class="inline wiki-f" data-form="wikiSearch"><label class="sr" for="wkq">Chercher un artiste sur Wikipédia</label><input id="wkq" type="text" placeholder="Pas le bon ? Tape le nom de l’artiste" value="' + esc(name) + '"><button class="btn sm">Chercher</button></form>';
  if (!S.current) return '<h3>L’artiste</h3><p class="muted small">Lance un titre : son histoire s’affichera ici.</p>';
  if (!name) return '<h3>L’artiste</h3><p class="muted small">Je n’ai pas reconnu l’artiste de ce titre.</p>' + form;
  const w = INFO.wiki[name.toLowerCase()];
  if (w === undefined) return '<h3>' + esc(name) + '</h3><p class="muted small">Recherche sur Wikipédia…</p>';
  if (w === null) return '<h3>' + esc(name) + '</h3><p class="muted small">Pas de page Wikipédia trouvée pour cet artiste.</p>' + form;
  return '<div class="wiki-h">' + (safeUrl(w.img) ? '<img src="' + esc(w.img) + '" alt="">' : '') + '<div><h3>' + esc(w.title) + '</h3>' + (w.desc ? '<div class="muted small">' + esc(w.desc) + '</div>' : '') + '</div></div>' +
    '<p class="wiki-x">' + esc(w.extract) + '</p><div class="row wiki-foot">' + (safeUrl(w.url) ? '<a class="btn sm" href="' + esc(w.url) + '" target="_blank" rel="noopener noreferrer">Lire la suite sur Wikipédia' + (w.lang === 'en' ? ' (anglais)' : '') + '</a>' : '') + '<span class="muted small">Source : Wikipédia, licence CC BY-SA</span></div>' + form;
}
const WMO = { 0: ['☀️', 'Ciel dégagé'], 1: ['🌤️', 'Plutôt dégagé'], 2: ['⛅', 'Nuageux par endroits'], 3: ['☁️', 'Couvert'], 45: ['🌫️', 'Brouillard'], 48: ['🌫️', 'Brouillard givrant'], 51: ['🌦️', 'Bruine légère'], 53: ['🌦️', 'Bruine'], 55: ['🌧️', 'Bruine forte'], 61: ['🌧️', 'Pluie faible'], 63: ['🌧️', 'Pluie'], 65: ['🌧️', 'Forte pluie'], 66: ['🌧️', 'Pluie verglaçante'], 67: ['🌧️', 'Pluie verglaçante'], 71: ['🌨️', 'Neige faible'], 73: ['🌨️', 'Neige'], 75: ['❄️', 'Forte neige'], 77: ['🌨️', 'Grains de neige'], 80: ['🌦️', 'Averses'], 81: ['🌧️', 'Averses'], 82: ['⛈️', 'Fortes averses'], 85: ['🌨️', 'Averses de neige'], 86: ['❄️', 'Averses de neige'], 95: ['⛈️', 'Orage'], 96: ['⛈️', 'Orage et grêle'], 99: ['⛈️', 'Orage et grêle'] };
const wmo = (c) => WMO[c] || ['🌡️', ''];
function meteoCity() { return S.settings.meteo || { name: 'Brest', lat: 48.3904, lon: -4.4861 }; }
function infoSideHTML() {
  const tab = S.settings.infoTab === 'actu' ? 'actu' : 'meteo';
  let h = '<div class="info-tabs" role="tablist"><button class="chip' + (tab === 'meteo' ? ' on' : '') + '" role="tab" aria-selected="' + (tab === 'meteo') + '" data-act="infoTab" data-arg="meteo">Météo</button><button class="chip' + (tab === 'actu' ? ' on' : '') + '" role="tab" aria-selected="' + (tab === 'actu') + '" data-act="infoTab" data-arg="actu">Actus · ' + esc(S.settings.newsTopic || 'World of Warcraft') + '</button></div>';
  if (tab === 'meteo') {
    const m = INFO.meteo, city = meteoCity();
    if (!m) return h + '<p class="muted small">Météo de ' + esc(city.name) + ' en cours de chargement…</p>';
    if (m.err) return h + '<p class="muted small">Météo indisponible pour le moment.</p>';
    const c = m.current, d = m.daily, [ic, lab] = wmo(c.weather_code);
    h += '<div class="meteo-now"><span class="meteo-ic" aria-hidden="true">' + ic + '</span><div><div class="meteo-t">' + Math.round(c.temperature_2m) + '°</div><div class="small">' + esc(lab) + ' · ressenti ' + Math.round(c.apparent_temperature) + '° · vent ' + Math.round(c.wind_speed_10m) + ' km/h</div><div class="muted small">' + esc(city.name) + '</div></div></div><div class="meteo-days">';
    for (let i = 1; i < Math.min(4, d.time.length); i++) {
      const day = new Date(d.time[i] + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short' });
      h += '<div class="meteo-d"><span class="muted small">' + esc(day) + '</span><span aria-hidden="true">' + wmo(d.weather_code[i])[0] + '</span><span class="small"><b>' + Math.round(d.temperature_2m_max[i]) + '°</b> / ' + Math.round(d.temperature_2m_min[i]) + '°</span></div>';
    }
    return h + '</div>';
  }
  if (!S.settings.ytKey) return h + '<p class="muted small">Les actus passent par ta clé YouTube : ajoute-la dans Réglages.</p>';
  const n = INFO.news;
  if (!n || n.topic !== (S.settings.newsTopic || 'World of Warcraft')) return h + '<p class="muted small">Chargement des dernières vidéos…</p>';
  if (n.err) return h + '<p class="muted small">' + esc(n.err) + '</p>';
  if (!n.items.length) return h + '<p class="muted small">Rien de nouveau ces 7 derniers jours.</p>';
  return h + '<div class="news">' + n.items.map((v) => '<div class="news-i"><button class="news-p" data-act="play" data-ref="' + ref({ item: v }) + '">' + (safeUrl(v.art) ? '<img src="' + esc(v.art) + '" alt="" loading="lazy">' : '') + '<span class="grow"><span class="t">' + esc(v.title) + '</span><span class="s">' + esc(v.sub) + ' · ' + fmtDate(v.date) + '</span></span></button><button class="round sm" data-act="qAdd" data-ref="' + ref({ item: v }) + '" aria-label="Ajouter à la file">' + ICON.plus + '</button></div>').join('') + '</div>';
}
function refreshInfo() {
  const a = document.getElementById('infoArtist'), b = document.getElementById('infoSide');
  if (a) a.innerHTML = infoArtistHTML();
  if (b) b.innerHTML = infoSideHTML();
}
function fillInfo() {
  if (!document.getElementById('infoArtist')) return;
  const name = INFO.manual.forId && S.current && INFO.manual.forId === S.current.id ? INFO.manual.name : artistOf(S.current);
  const k = name && name.toLowerCase();
  if (k && INFO.wiki[k] === undefined && !INFO.wikiBusy[k]) {
    INFO.wikiBusy[k] = true;
    wikiLookup(name).then((w) => { INFO.wiki[k] = w; }).catch(() => { INFO.wiki[k] = null; }).finally(() => { INFO.wikiBusy[k] = false; refreshInfo(); });
  }
  const tab = S.settings.infoTab === 'actu' ? 'actu' : 'meteo';
  if (tab === 'meteo' && !INFO.meteoBusy && (!INFO.meteo || Date.now() - INFO.meteoAt > 20 * 60 * 1000)) {
    INFO.meteoBusy = true; const c = meteoCity();
    fetch('https://api.open-meteo.com/v1/forecast?latitude=' + c.lat + '&longitude=' + c.lon + '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4')
      .then((r) => r.ok ? r.json() : Promise.reject(new Error('meteo')))
      .then((j) => { INFO.meteo = j; INFO.meteoAt = Date.now(); })
      .catch(() => { INFO.meteo = { err: true }; INFO.meteoAt = Date.now() - 15 * 60 * 1000; })
      .finally(() => { INFO.meteoBusy = false; refreshInfo(); });
  }
  const topic = S.settings.newsTopic || 'World of Warcraft';
  if (tab === 'actu' && S.settings.ytKey && !INFO.newsBusy && (!INFO.news || INFO.news.topic !== topic || Date.now() - INFO.news.at > 3 * 3600 * 1000)) {
    INFO.newsBusy = true;
    yt('search', { part: 'snippet', q: topic, type: 'video', order: 'date', relevanceLanguage: 'fr', maxResults: 8, publishedAfter: new Date(Date.now() - 7 * 864e5).toISOString() })
      .then((j) => { INFO.news = { topic, at: Date.now(), items: (j.items || []).filter((x) => x.id && x.id.videoId).map((x) => ({ kind: 'youtube', id: x.id.videoId, title: decodeHtml(x.snippet.title), sub: decodeHtml(x.snippet.channelTitle), art: x.snippet.thumbnails && x.snippet.thumbnails.medium && x.snippet.thumbnails.medium.url, date: x.snippet.publishedAt })) }; store.set('newsCache', INFO.news); })
      .catch((e) => { INFO.news = { topic, at: Date.now() - 2.5 * 3600 * 1000, err: e.message || 'Actus indisponibles', items: [] }; })
      .finally(() => { INFO.newsBusy = false; refreshInfo(); });
  }
}

/* ============ File d'attente ============ */
function queueAdd(item) {
  item = Object.assign({}, item);
  if (!S.current) { playItem(item, [item], 0); return; }
  if (!S.queue.length || S.qi < 0) { S.queue = [S.current]; S.qi = 0; }
  S.queue.push(item);
  toast('Ajouté à la file · ' + (S.queue.length - S.qi - 1) + ' à suivre');
  refreshQueueUI();
}
function qMove(from, to) {
  const n = S.queue.length;
  if (from < 0 || from >= n || to < 0 || to >= n || from === to) return;
  const [it] = S.queue.splice(from, 1); S.queue.splice(to, 0, it);
  if (from === S.qi) S.qi = to;
  else if (from < S.qi && to >= S.qi) S.qi--;
  else if (from > S.qi && to <= S.qi) S.qi++;
  refreshQueueUI();
}
function queueToggle(force) {
  const p = $('#queuePanel');
  const open = typeof force === 'boolean' ? force : !p.classList.contains('show');
  p.classList.toggle('show', open); document.body.classList.toggle('queueOpen', open);
  if (open) { if ($('#eqPanel').classList.contains('show')) eqToggle(false); $('#queueList').dataset.scrolled = ''; renderQueue(); }
  renderMini();
}
function renderQueue() {
  const box = $('#queueList'); if (!box) return;
  const q = S.queue, up = Math.max(0, q.length - S.qi - 1);
  $('#queueCount').textContent = q.length ? up + ' à suivre' : '';
  if (!q.length) { box.innerHTML = '<div class="empty">La file est vide. Utilise le bouton <b>+</b> à côté d’un titre pour l’ajouter.</div>'; return; }
  const keep = box.scrollTop;
  box.innerHTML = q.map((x, i) => {
    const cur = i === S.qi, past = i < S.qi;
    return '<div class="qrow' + (cur ? ' cur' : '') + (past ? ' past' : '') + '" draggable="' + (!cur) + '" data-i="' + i + '">' +
      '<span class="grip" aria-hidden="true">' + (cur ? '' : ICON.grip) + '</span>' +
      '<button class="qpick" data-act="qJump" data-i="' + i + '" aria-label="Lire ' + esc(x.title) + '"><span class="t">' + esc(x.title) + '</span><span class="s">' + (cur ? '<span class="org">EN COURS</span> · ' : '') + esc(KIND[x.kind] || '') + (x.sub ? ' · ' + esc(x.sub) : '') + '</span></button>' +
      (cur ? '' : (i > S.qi + 1 || past ? '<button class="btn sm" data-act="qNextUp" data-i="' + i + '" title="Lire juste après le titre en cours">Ensuite</button>' : '') +
        '<button class="round sm" data-act="qUp" data-i="' + i + '" aria-label="Monter"' + (i === 0 ? ' disabled' : '') + '>' + ICON.arrUp + '</button>' +
        '<button class="round sm" data-act="qDown" data-i="' + i + '" aria-label="Descendre"' + (i === q.length - 1 ? ' disabled' : '') + '>' + ICON.arrDown + '</button>' +
        '<button class="round sm" data-act="qDel" data-i="' + i + '" aria-label="Retirer de la file">' + ICON.x + '</button>') + '</div>';
  }).join('');
  const c = box.querySelector('.qrow.cur');
  if (c && !box.dataset.scrolled) { box.scrollTop = Math.max(0, c.offsetTop - 40); box.dataset.scrolled = '1'; } else box.scrollTop = keep;
}
function refreshQueueUI() {
  renderMini();
  if ($('#big').classList.contains('show')) renderBig();
  if (S.tab === 'ytmusic' && S.ytm.pl) render();
}
(() => { // glisser-déposer dans la file
  const box = document.getElementById('queueList'); let from = -1;
  box.addEventListener('dragstart', (e) => { const r = e.target.closest && e.target.closest('.qrow'); if (!r) return; from = Number(r.dataset.i); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(from)); } catch (err) {} r.classList.add('drag'); });
  box.addEventListener('dragover', (e) => { if (from < 0) return; e.preventDefault(); const r = e.target.closest('.qrow'); box.querySelectorAll('.over').forEach((x) => x.classList.remove('over')); if (r) r.classList.add('over'); });
  box.addEventListener('drop', (e) => { e.preventDefault(); const r = e.target.closest('.qrow'); if (r && from >= 0) qMove(from, Number(r.dataset.i)); from = -1; });
  box.addEventListener('dragend', () => { from = -1; box.querySelectorAll('.drag,.over').forEach((x) => x.classList.remove('drag', 'over')); });
})();

/* ============ Mini-lecteur flottant (Document Picture-in-Picture) ============ */
const P = { win: null, raf: 0, t0: performance.now() };
const PIP_CSS = `*{box-sizing:border-box}html,body{margin:0;height:100%;background:#0B0708;color:#F5EDEE;font-family:Inter,system-ui,sans-serif;overflow:hidden}
.pp{height:100%;display:flex;flex-direction:column;gap:6px;padding:10px 12px;background:radial-gradient(ellipse at 50% 120%,rgba(255,46,76,.18),transparent 60%)}
.top{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:#A8979A;letter-spacing:1px;text-transform:uppercase}
.logo{font-family:Rajdhani,sans-serif;font-weight:700;font-size:14px;letter-spacing:1px;text-transform:none;color:#F5EDEE}.logo b{color:#FF8A1F}
.t{font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.s{font-size:12px;color:#A8979A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
canvas{width:100%;flex:1;min-height:30px}
.bar{height:4px;border-radius:2px;background:#2A1A1C;overflow:hidden}.bar i{display:block;height:100%;width:0;background:#FF2E4C;box-shadow:0 0 8px #FF2E4C}
.ctr{display:flex;align-items:center;justify-content:center;gap:14px}
button{border:0;background:transparent;color:#F5EDEE;width:40px;height:40px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
button:hover{background:#160E10}button.big{width:46px;height:46px;background:#FF2E4C;color:#0B0708;box-shadow:0 0 16px rgba(255,46,76,.6)}`;
async function openPip() {
  if (!('documentPictureInPicture' in window)) { toast('Le mini-lecteur flottant demande Chrome ou Edge récent.'); return; }
  if (P.win) { P.win.focus(); return; }
  try {
    const w = await documentPictureInPicture.requestWindow({ width: 340, height: 200 });
    P.win = w;
    const d = w.document;
    d.title = 'A.Del Pulse';
    const st = d.createElement('style'); st.textContent = PIP_CSS; d.head.appendChild(st);
    d.body.innerHTML = '<div class="pp"><div class="top"><span class="logo">A.Del <b>Pulse</b></span><span id="ppKind"></span></div><div class="t" id="ppT"></div><div class="s" id="ppS"></div><canvas id="ppViz" width="640" height="120"></canvas><div class="bar"><i id="ppBar"></i></div><div class="ctr"><button id="ppPrev" aria-label="Précédent">' + ICON.prev + '</button><button id="ppPlay" class="big" aria-label="Lecture">' + ICON.play + '</button><button id="ppNext" aria-label="Suivant">' + ICON.next + '</button></div></div>';
    d.getElementById('ppPrev').addEventListener('click', () => prev());
    d.getElementById('ppPlay').addEventListener('click', () => togglePlay());
    d.getElementById('ppNext').addEventListener('click', () => next());
    w.addEventListener('pagehide', () => { P.win = null; P.raf = 0; });
    updatePip();
    P.raf = w.requestAnimationFrame(drawPip);
  } catch (e) { toast('Mini-lecteur impossible : ' + (e.message || e)); }
}
function updatePip() {
  if (!P.win) return;
  const d = P.win.document, c = S.current;
  d.getElementById('ppT').textContent = c ? c.title : 'Rien en lecture';
  d.getElementById('ppS').textContent = c ? (c.sub || '') : '';
  d.getElementById('ppKind').textContent = c ? (KIND[c.kind] || '') : '';
  const b = d.getElementById('ppPlay'); b.innerHTML = S.playing ? ICON.pause : ICON.play; b.setAttribute('aria-label', S.playing ? 'Pause' : 'Lecture');
}
function drawPip(now) {
  if (!P.win) return;
  P.raf = P.win.requestAnimationFrame(drawPip);
  const d = P.win.document, cv = d.getElementById('ppViz'); if (!cv) return;
  const g = cv.getContext('2d'), W = cv.width, Hh = cv.height, N = 40, t = (now - P.t0) / 1000;
  const vals = [];
  const real = S.playing && A.an && !A.decorative && A.active === A.el;
  if (real) { A.an.getByteFrequencyData(A.data); for (let k = 0; k < N; k++) vals.push(A.data[Math.min(A.data.length - 1, 1 + Math.floor(Math.pow(k / (N - 1), 1.6) * A.data.length * 0.7))] / 255); }
  else for (let k = 0; k < N; k++) vals.push(S.playing ? Math.max(0.06, (0.5 + 0.5 * Math.sin(t * 7 + k * 0.7)) * (0.55 + 0.45 * Math.sin(t * 2.3 + k * 0.31)) * (1 - k / (N * 1.4))) : 0.05);
  g.clearRect(0, 0, W, Hh);
  const bw = W / N;
  vals.forEach((v, k) => { const m = k / (N - 1); g.fillStyle = 'rgb(255,' + Math.round(46 + 92 * m) + ',' + Math.round(76 - 45 * m) + ')'; const h = Math.max(4, v * Hh * 0.95); g.fillRect(k * bw + 2, (Hh - h) / 2, bw - 4, h); });
  let pct = 0;
  if (V.kind === 'youtube' && V.ytp && V.ytp.getDuration) { const du = V.ytp.getDuration(); if (du > 0) pct = V.ytp.getCurrentTime() / du; }
  else if (!V.kind && A.active && isFinite(A.active.duration) && A.active.duration > 0) pct = A.active.currentTime / A.active.duration;
  d.getElementById('ppBar').style.width = (pct * 100).toFixed(1) + '%';
}

/* ============ Logo qui bat au rythme ============ */
(() => {
  const logo = document.getElementById('mainLogo'), fox = document.getElementById('sifr');
  let lb = 0, buf = null;
  function loop() {
    requestAnimationFrame(loop);
    const real = S.playing && A.an && !A.decorative && A.active === A.el;
    if (!real) { if (lb > 0.01) { lb *= 0.85; logo.style.setProperty('--beat', lb.toFixed(2)); fox.style.setProperty('--beat', lb.toFixed(2)); } else if (lb) { lb = 0; logo.style.setProperty('--beat', 0); fox.style.setProperty('--beat', 0); } return; }
    if (!buf) buf = new Uint8Array(A.an.frequencyBinCount);
    A.an.getByteFrequencyData(buf);
    const bass = (buf[0] + buf[1] + buf[2] + buf[3]) / 1020;
    lb = lb * 0.55 + Math.pow(bass, 2) * 0.45;
    logo.style.setProperty('--beat', lb.toFixed(2)); fox.style.setProperty('--beat', lb.toFixed(2));
  }
  requestAnimationFrame(loop);
})();

/* ============ Démarrage ============ */
twHandleRedirect();
render();
renderSifr();
placeSifr();
if (gLogged()) loadMine();
else if (G.was && S.settings.gClientId) loadGIS().then(gInitClient).catch(() => {});
seedPodcasts();
refreshNews();
setInterval(() => { if (S.fav.twitch.length && S.settings.twToken) twRefreshLive().then(() => { if (S.tab === 'twitch') render(); }); }, 120000);
setInterval(refreshNews, 600000);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
