'use strict';
const VER = '2.0 (22 dic)';
const API = 'https://api.spotify.com/v1', AUTH = 'https://accounts.spotify.com';
const SCOPES = 'user-read-playback-state user-modify-playback-state user-read-currently-playing user-read-recently-played user-top-read user-library-read user-library-modify playlist-read-private playlist-read-collaborative playlist-modify-private playlist-modify-public user-follow-read user-follow-modify';
const REDIRECT = location.origin + location.pathname.replace(/index\.html$/, '');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const wait = ms => new Promise(r => setTimeout(r, ms));
const mem = {};
const store = {
  get(k) { try { const v = localStorage.getItem('rsp_' + k); return v === null ? mem[k] ?? null : JSON.parse(v); } catch { return mem[k] ?? null; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem('rsp_' + k, JSON.stringify(v)); } catch {} },
  del(k) { delete mem[k]; try { localStorage.removeItem('rsp_' + k); } catch {} }
};
const S = { demo: false, me: null, p: null, queue: [], liked: {}, lists: null, range: 'short_term', tab: 'pl', q: '', lists_: {}, hold: 0, blocked: 0, back: [], lastT: null, backIn: 0, tm: {}, sleep: null, dArt: '' };

/* ---------- iconos ---------- */
const LINE = { clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3 2', car: 'M5 16V11l2-5h10l2 5v5M3 16h18v3H3zM7 19v1M17 19v1M5 11h14', user: 'M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l5 5', lib: 'M4 5v14M9 5v14M14 5l5 14', stats: 'M5 20v-7M12 20V5M19 20v-11', down: 'M6 9l6 6 6-6', back: 'M15 6l-6 6 6 6', more: 'M5 12h.01M12 12h.01M19 12h.01', queue: 'M4 6h16M4 12h16M4 18h9', plus: 'M12 5v14M5 12h14', check: 'M5 12l5 5 9-10', shuffle: 'M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3', vol: 'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6', dev: 'M4 5h16v11H4zM9 20h6', out: 'M14 5h5v5M19 5l-9 9M10 6H5v13h13v-5', share: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8', x: 'M6 6l12 12M18 6L6 18', repeat: 'M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4', addq: 'M4 6h16M4 12h9M4 18h9M18 11v8M14 15h8', disc: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4', edit: 'M4 20l1-5L16 4l4 4L9 19z', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', spark: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z' };
const FILL = { play: 'M8 5v14l11-7z', pause: 'M7 5h4v14H7zM13 5h4v14h-4z', prev: 'M19 5v14L8 12zM5 5h2v14H5z', next: 'M5 5v14l11-7zM17 5h2v14h-2z' };
const HEART = 'M12 20s-7.5-4.600-9-9.300C2 7.300 4.200 4.500 7.300 4.500c2 0 3.700 1.100 4.700 2.900 1-1.800 2.700-2.900 4.700-2.900 3.100 0 5.300 2.800 4.300 6.200C19.500 15.400 12 20 12 20z';
const ic = (n, s = 22) => n in FILL ? `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor"><path d="${FILL[n]}"/></svg>` : `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n === 'more' ? 3 : 1.9}" stroke-linecap="round" stroke-linejoin="round"><path d="${LINE[n]}"/></svg>`;
const heart = on => `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${HEART}"/></svg>`;
const NOIMG = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#5b2bff"/><stop offset=".5" stop-color="#ff2f5e"/><stop offset="1" stop-color="#ff9a6b"/></linearGradient></defs><path fill="url(#a)" d="M0 0h10v10H0z"/></svg>');
function pic(images, min = 300) {
  const l = (images || []).filter(i => i && i.url);
  if (!l.length) return NOIMG;
  const ok = l.filter(i => (i.width || 640) >= min).sort((a, b) => (a.width || 640) - (b.width || 640));
  return (ok[0] || l[0]).url;
}
const cover = (t, min) => pic(t?.album?.images || t?.images, min);
const who = t => t?.artists?.length ? t.artists.map(a => a.name).join(', ') : t?.show?.name || '';
const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/* ---------- acceso ---------- */
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rnd = n => b64(crypto.getRandomValues(new Uint8Array(n)));
async function login() {
  const id = store.get('client');
  if (!id) return go('#/conectar');
  S.note = '';
  const verifier = rnd(48), state = rnd(16);
  const challenge = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  store.set('pkce', { verifier, state });
  location.assign(AUTH + '/authorize?' + new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri: REDIRECT, scope: SCOPES, state, code_challenge_method: 'S256', code_challenge: challenge }));
}
async function tokenCall(body) {
  const r = await fetch(AUTH + '/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: store.get('client'), ...body }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error_description || 'Spotify no ha aceptado el acceso'), { status: r.status, code: j.error });
  store.set('tok', { a: j.access_token, r: j.refresh_token || store.get('tok')?.r, e: Date.now() + j.expires_in * 1000, s: j.scope || store.get('tok')?.s || '' });
}
async function comeBack() {
  const u = new URLSearchParams(location.search);
  if (!u.has('code') && !u.has('error')) return;
  history.replaceState(null, '', REDIRECT + '#/');
  const k = store.get('pkce'); store.del('pkce');
  if (u.has('error')) { S.note = u.get('error') === 'access_denied' ? 'No has dado permiso en Spotify. Prueba otra vez cuando quieras.' : 'Spotify ha devuelto un error: ' + u.get('error'); return; }
  if (!k || k.state !== u.get('state')) { S.note = 'La conexión no se ha completado bien. Vuelve a pulsar Conectar.'; return; }
  try { await tokenCall({ grant_type: 'authorization_code', code: u.get('code'), redirect_uri: REDIRECT, code_verifier: k.verifier }); }
  catch (e) { S.note = 'No se ha podido conectar: ' + e.message; }
}
let refreshing = null;
async function token(force) {
  const t = store.get('tok');
  if (!t) throw Object.assign(new Error('Sin sesión'), { status: 401 });
  if (!force && t.e - 60000 > Date.now()) return t.a;
  refreshing ||= tokenCall({ grant_type: 'refresh_token', refresh_token: t.r }).finally(() => refreshing = null);
  try { await refreshing; } catch (e) {
    if (e.status === 400 || e.status === 401) { store.del('tok'); S.note = 'La sesión ha caducado. Vuelve a conectar tu cuenta.'; go('#/conectar'); }
    throw e;
  }
  return store.get('tok').a;
}
async function api(method, path, q, body, again) {
  if (S.demo) return demo(method, path, q, body);
  if (Date.now() < S.blocked) throw Object.assign(new Error('Demasiadas peticiones seguidas. Espera un poco.'), { status: 429 });
  const qs = q ? '?' + new URLSearchParams(Object.entries(q).filter(([, v]) => v !== undefined)) : '';
  const r = await fetch(API + path + qs, { method, headers: { Authorization: 'Bearer ' + await token(), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401 && !again) { await token(true); return api(method, path, q, body, true); }
  const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch {}
  if (r.ok) return j;
  if (r.status === 429) S.blocked = Date.now() + Math.min(3600, Number(r.headers.get('Retry-After')) || 10) * 1000;
  throw Object.assign(new Error(j?.error?.message || 'Error ' + r.status), { status: r.status, reason: j?.error?.reason || j?.reason });
}
const get = (p, q) => api('GET', p, q);


function fitH() { const sa = navigator.standalone || matchMedia('(display-mode: standalone)').matches, port = innerHeight >= innerWidth; const h = sa && port ? Math.max(innerHeight, screen.height) : innerHeight; document.documentElement.style.setProperty('--vh', h + 'px'); }
fitH(); addEventListener('resize', fitH); addEventListener('orientationchange', () => setTimeout(fitH, 300));

/* ---------- gestos del reproductor ---------- */
function gestures(root) {
  let x0 = null, y0 = 0, dx = 0, dy = 0, mode = null, pid, moved = false;
  const st = () => $('.stack', root);
  root.addEventListener('pointerdown', e => { if (e.target.closest('#seek,input,dialog')) return; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; mode = null; pid = e.pointerId; moved = false; });
  root.addEventListener('pointermove', e => {
    if (x0 === null || e.pointerId !== pid) return; dx = e.clientX - x0; dy = e.clientY - y0;
    if (!mode) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.2 && $('#hay') && !$('#hay').hidden) mode = 'h';
      else if (dy > 12 && dy > Math.abs(dx) * 1.2) mode = 'v'; else return;
      moved = true; try { root.setPointerCapture(pid); } catch {} root.style.transition = 'none'; if (st()) st().style.transition = 'none';
    }
    if (mode === 'v') { root.style.transform = `translateY(${Math.max(0, dy)}px)`; root.style.opacity = 1 - Math.min(.5, dy / 900); }
    if (mode === 'h' && st()) st().style.transform = `translateX(${dx * .45}px)`;
  });
  const end = () => {
    if (x0 === null) return; x0 = null;
    if (mode === 'v') {
      root.style.transition = 'transform .28s cubic-bezier(.2,.9,.25,1),opacity .28s';
      if (dy > 110) { root.style.transform = 'translateY(100%)'; root.style.opacity = 0; setTimeout(A.close, 240); }
      else { root.style.transform = ''; root.style.opacity = ''; }
    }
    if (mode === 'h' && st()) {
      st().style.transition = 'transform .3s cubic-bezier(.2,.9,.25,1)'; st().style.transform = '';
      if (dx < -70) A.next().catch(explain); else if (dx > 70) A.back().catch(explain);
    }
    mode = null;
  };
  root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
  root.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
}
function miniGest(m) {
  let x0 = null, y0 = 0, dx = 0, dy = 0, moved = false, pid;
  m.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; moved = false; pid = e.pointerId; });
  m.addEventListener('pointermove', e => { if (x0 === null || e.pointerId !== pid) return; dx = e.clientX - x0; dy = e.clientY - y0; if (!moved && Math.hypot(dx, dy) > 10) { moved = true; try { m.setPointerCapture(pid); } catch {} } if (moved && Math.abs(dx) > Math.abs(dy)) { const a = $('a', m); a.style.transition = 'none'; a.style.transform = `translateX(${dx * .5}px)`; a.style.opacity = 1 - Math.min(.6, Math.abs(dx) / 300); } });
  const end = () => { if (x0 === null) return; x0 = null; const a = $('a', m); a.style.transition = 'transform .3s cubic-bezier(.2,.9,.25,1),opacity .3s'; a.style.transform = ''; a.style.opacity = '';
    if (!moved) return; if (Math.abs(dx) > Math.abs(dy)) { if (dx < -60) A.next().catch(explain); else if (dx > 60) A.back().catch(explain); } else if (dy < -40) go('#/player'); };
  m.addEventListener('pointerup', end); m.addEventListener('pointercancel', end);
  m.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
}
miniGest($('#mini'));

/* ---------- 1.6: temporizador, menú al mantener, volver a escuchar, tu mes, coche, revisar ---------- */
function sleepCheck() {
  const z = S.sleep, p = S.p; if (!z || !p?.item) return;
  if (z.at && Date.now() - z.at > 120000) { S.sleep = null; awake(); return; }
  const fire = z.at ? Date.now() >= z.at : (p.item.uri !== z.uri || now() >= p.item.duration_ms - 900);
  if (!fire) return; S.sleep = null; awake();
  if (p.is_playing) A.toggle().then(() => toast('Temporizador: música en pausa'), explain);
}
const sleepTxt = () => { const z = S.sleep; if (!z) return ''; return z.at ? 'quedan ' + Math.max(1, Math.round((z.at - Date.now()) / 60000)) + ' min' : 'al acabar la canción'; };
const headOpt = (img, a, b) => `<div class="opt top"><img src="${esc(img)}" alt=""><span class="two"><b>${esc(a)}</b><i>${esc(b)}</i></span></div>`;
const opt = (act, icon, text, data = '', cls = '') => `<button class="opt ${cls}" data-act="${act}" ${data}>${icon}<span class="two">${text}</span></button>`;
async function songMenu(t) {
  const u = `data-uri="${esc(t.uri)}"`, arts = (t.artists || []).filter(a => a.id).slice(0, 3), mine = own();
  const html = () => headOpt(cover(t, 100), t.name, who(t))
    + opt('mQueue', ic('addq'), 'Añadir a la cola', u) + opt('save', ic('plus'), 'Añadir a una playlist', u)
    + opt('mLike', heart(S.liked[t.uri]), S.liked[t.uri] ? 'Quitar de me gusta' : 'Guardar en me gusta', u)
    + opt('toAlbum', ic('disc'), 'Ver el álbum', u)
    + arts.map(a => opt('artist', ic('user'), 'Ir a ' + esc(a.name), `data-id="${esc(a.id)}" data-name="${esc(a.name)}"`)).join('')
    + opt('mShare', ic('share'), 'Compartir', u) + (mine ? opt('plRemove', ic('trash'), 'Quitar de esta playlist', u, 'bad') : '');
  sheet(html()); S.menu = t.uri;
  if (!(t.uri in S.liked)) { try { S.liked[t.uri] = !!(await get('/me/library/contains', { uris: t.uri }))?.[0]; if (S.menu === t.uri && $('dialog').open && $('dialog [data-act=mLike]')) sheet(html()); } catch {} }
}
/* mantener pulsada: menú. deslizar a la derecha: a la cola */
(() => {
  let tm = null, x0 = 0, y0 = 0, row = null, dx = 0, drag = false; S.lp = 0;
  const stop = () => { clearTimeout(tm); tm = null; };
  document.addEventListener('pointerdown', e => {
    const r = e.target.closest('.song'); if (!r || e.target.closest('[data-act=row]')) return;
    x0 = e.clientX; y0 = e.clientY; row = r; dx = 0; drag = false; stop();
    tm = setTimeout(() => { const t = S.tm[r.dataset.uri]; row = null; if (!t) return; S.lp = Date.now(); navigator.vibrate?.(15); songMenu(t); }, 480);
  });
  document.addEventListener('pointermove', e => {
    if (!row) return; dx = e.clientX - x0; const dy = e.clientY - y0;
    if (Math.hypot(dx, dy) > 8) stop();
    if (!drag) { if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { row = null; return; } if (dx < 14 || dx < Math.abs(dy) * 1.5) return; drag = true; try { row.setPointerCapture(e.pointerId); } catch {} row.insertAdjacentHTML('afterbegin', `<span class="qd">${ic('addq', 20)}</span>`); }
    const v = Math.max(0, Math.min(96, dx)), b = $('[data-act=song]', row), q = $('.qd', row); b.style.transition = 'none'; b.style.transform = `translateX(${v}px)`; q.style.opacity = Math.min(1, v / 64); q.style.transform = `scale(${v > 64 ? 1 : .6 + v / 180})`;
  });
  const end = ok => { stop(); const r = row; row = null; if (!r || !drag) return; drag = false; S.lp = Date.now(); const b = $('[data-act=song]', r); b.style.transition = 'transform .25s cubic-bezier(.2,.9,.25,1)'; b.style.transform = ''; const q = $('.qd', r); setTimeout(() => q?.remove(), 220); if (ok && dx > 64) A.mQueue({ dataset: { uri: r.dataset.uri } }).catch(explain); };
  document.addEventListener('pointerup', () => end(true), true); document.addEventListener('pointercancel', () => end(false), true); document.addEventListener('scroll', stop, true);
  document.addEventListener('click', e => { if (Date.now() - S.lp < 500 && e.target.closest('.song')) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest('.song')) e.preventDefault(); });
})();
/* pantalla encendida en modo coche y con temporizador */
let lock = null;
async function awake() { const want = location.hash === '#/coche' || !!S.sleep; try { if (want && !lock && !document.hidden) { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => lock = null); } else if (!want && lock) { const l = lock; lock = null; await l.release(); } } catch {} }
async function recentRow() {
  const h = (store.get('hist') || []).slice().reverse(), seen = new Set(), out = [];
  for (const x of h) { if (!x.c || seen.has(x.c)) continue; seen.add(x.c); out.push(x); if (out.length >= 10) break; }
  const pls = await playlists().catch(() => []), cache = store.get('artc') || {}, items = [];
  for (const x of out) {
    const [, type, id] = x.c.split(':').slice(-3).length === 3 ? x.c.split(':').slice(-3) : ['', '', ''];
    if (/collection$/.test(x.c)) items.push({ href: '#/playlist/megusta', img: NOIMG, name: 'Tus me gusta' });
    else if (type === 'playlist') { const p = pls.find(q => q.id === id); items.push({ href: '#/playlist/' + id, img: p ? pic(p.images, 300) : x.i, name: p?.name || 'Playlist' }); }
    else if (type === 'artist') { if (!cache[id]) { try { const a = await get('/artists/' + encodeURIComponent(id)); cache[id] = { n: a?.name, i: pic(a?.images, 300) }; } catch { continue; } } items.push({ href: '#/artista/' + id, img: cache[id].i, name: cache[id].n, round: 1 }); }
    else if (type === 'album') { if (!cache[id]) { try { const a = await get('/albums/' + encodeURIComponent(id)); cache[id] = { n: a?.name || x.n, i: x.i }; } catch { cache[id] = null; } } items.push({ href: '#/album/' + id, img: x.i, name: cache[id]?.n || x.n }); if (!cache[id]) delete cache[id]; }
  }
  store.set('artc', cache);
  return items.length ? items.map(i => tileA(i.href, i.img, i.name, '', i.round)).join('') : '<p class="msg" style="width:100%">Cuando escuches algo aparecerá aquí.</p>';
}
function monthStats() {
  const h = (store.get('hist') || []).filter(x => x.t > Date.now() - 30 * 864e5); if (h.length < 5) return null;
  const cs = {}, ca = {}, hr = Array(24).fill(0); let ms = 0;
  h.forEach(x => { cs[x.u] = (cs[x.u] || 0) + 1; const a = (x.a || '').split(', ')[0]; if (a) ca[a] = (ca[a] || 0) + 1; hr[new Date(x.t).getHours()]++; ms += x.d || 0; });
  const su = Object.keys(cs).sort((a, b) => cs[b] - cs[a])[0], song = h.find(x => x.u === su), art = Object.keys(ca).sort((a, b) => ca[b] - ca[a])[0], hour = hr.indexOf(Math.max(...hr));
  return { song, songN: cs[su], art, artN: ca[art], hour, mins: Math.round(ms / 60000), dist: Object.keys(cs).length, days: new Set(h.map(x => new Date(x.t).toDateString())).size };
}
function monthHtml() {
  const m = monthStats(); if (!m) return '';
  const hh = `${String(m.hour).padStart(2, '0')}:00–${String((m.hour + 1) % 24).padStart(2, '0')}:00`;
  return `<h2>Tu mes</h2><div class="stats2">${stat(m.mins.toLocaleString('es-ES'), 'minutos')}${stat(m.dist, 'canciones distintas')}${stat(m.art, `tu artista · ${m.artN} escuchas`, 1)}${stat(hh, 'tu hora favorita', 1)}</div>
<button class="card" data-act="hsong" data-uri="${esc(m.song.u)}" style="margin-top:18px"><img class="cov" src="${esc(m.song.i)}" alt=""><span class="two"><b>${esc(m.song.n)}</b><i>Tu canción del mes · ${m.songN} veces</i></span>${ic('play', 22)}</button>
<button class="cta" data-act="monthCard">${ic('share', 20)}Compartir tu mes</button>`;
}
function monthCard() {
  const m = monthStats(); if (!m) return toast('Aún no hay datos suficientes de este mes.');
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  let g = x.createRadialGradient(W / 2, H + 300, 0, W / 2, H + 300, 1300); [[0, '#fff2ea'], [.16, '#ffb08a'], [.36, '#ff2f4e'], [.55, 'rgba(150,20,90,.7)'], [.75, 'rgba(0,0,0,0)']].forEach(([o, k]) => g.addColorStop(o, k)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const fit = (s, size, w) => { x.font = size; if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };
  x.textAlign = 'left'; x.fillStyle = 'rgba(255,240,236,.8)'; x.font = '600 46px Figtree, sans-serif'; x.fillText('MI MES EN RESPLANDOR', 110, 260);
  const rows = [['Minutos escuchados', m.mins.toLocaleString('es-ES')], ['Canción del mes', m.song.n], ['Artista del mes', m.art], ['Hora favorita', String(m.hour).padStart(2, '0') + ':00'], ['Canciones distintas', String(m.dist)]];
  rows.forEach(([k, v], i) => { const y = 440 + i * 230; x.fillStyle = 'rgba(255,240,236,.7)'; x.font = '500 42px Figtree, sans-serif'; x.fillText(k, 110, y); x.fillStyle = '#fff'; x.fillText(fit(v, '700 96px Figtree, sans-serif', 860), 110, y + 105); });
  x.textAlign = 'center'; x.font = '600 36px Figtree, sans-serif'; x.fillStyle = 'rgba(40,4,20,.85)'; x.fillText('Resplandor', W / 2, H - 150);
  const u = c.toDataURL('image/png'), bin = atob(u.split(',')[1]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  const f = new File([a], 'mi-mes.png', { type: 'image/png' }); S.storyFile = f;
  if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') showCard(u, { name: 'tu mes' }); });
  showCard(u, { name: 'tu mes' });
}
/* ---------- playlists hechas por Claude ---------- */
const MK = __LISTS__;
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
async function findTrack([title, artist, rem]) {
  const r = await get('/search', { q: title + ' ' + artist, type: 'track', limit: 10 });
  const ts = r?.tracks?.items || [];
  const byA = ts.filter(t => t.artists.some(a => norm(a.name) === norm(artist)));
  const isRem = t => /remix|rmx/i.test(t.name);
  const pool = byA.length ? byA : ts;
  const nt = norm(title).split(' ')[0];
  const ok = pool.filter(t => norm(t.name).includes(nt));
  const p2 = ok.length ? ok : pool;
  return (rem ? p2.find(isRem) : p2.find(t => !isRem(t))) || p2[0] || null;
}
async function makeLists() {
  const done = store.get('mkdone') || {}, miss = [];
  for (const pl of MK) {
    if (done[pl.name]) continue;
    const uris = [];
    for (let i = 0; i < pl.items.length; i++) {
      sheet(`<h2>Creando ${esc(pl.name)}</h2><p>Buscando canciones: ${i + 1} de ${pl.items.length}</p><p>No cierres la app hasta que acabe.</p>`);
      let t = null;
      for (let k = 0; k < 3 && !t; k++) {
        try { t = await findTrack(pl.items[i]); break; } catch (e) { if (e.status === 429) await sleep(Math.max(1000, S.blocked - Date.now())); else break; }
      }
      if (t && !uris.includes(t.uri)) uris.push(t.uri); else if (!t) miss.push(pl.items[i][0] + ' – ' + pl.items[i][1]);
      await sleep(120);
    }
    const p = await api('POST', '/me/playlists', null, { name: pl.name, public: false, description: 'Hecha con Claude y Resplandor' });
    for (let i = 0; i < uris.length; i += 100) await api('POST', `/playlists/${encodeURIComponent(p.id)}/items`, null, { uris: uris.slice(i, i + 100) });
    done[pl.name] = p.id; store.set('mkdone', done);
  }
  S.lists = null;
  sheet(`<h2>Playlists creadas</h2><p>${MK.map(p => esc(p.name)).join(' y ')} ya están en tu biblioteca.</p>${miss.length ? `<p>No he encontrado ${miss.length}: ${miss.map(esc).join(', ')}.</p>` : ''}<button class="cta orb" data-act="shut">Vale</button>`);
  if (location.hash === '#/biblioteca') V.biblioteca();
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- avisos y paneles ---------- */
let tt;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }
function sheet(html) { const d = $('dialog'); d.innerHTML = html; if (!d.open) d.showModal(); }
const shut = () => $('dialog').open && $('dialog').close();
function explain(e) {
  if (e.reason === 'NO_ACTIVE_DEVICE') return sheet('<h2>Abre Spotify un momento</h2><p>Para sonar en este iPhone, la app de Spotify tiene que estar abierta en el móvil. Ábrela, vuelve aquí y lo que habías elegido empezará a sonar solo.</p><a class="cta orb" href="spotify:" data-act="shut">Abrir Spotify</a>');
  if (e.reason === 'PREMIUM_REQUIRED') return toast('Spotify pide Premium para controlar la música.');
  if (e.reason === 'QUOTA_EXCEEDED') return toast('Has llegado al límite de peticiones de Spotify. Prueba más tarde.');
  if (e.status === 429) return toast('Demasiadas peticiones seguidas. Espera un poco.');
  if (e.status === 403) return toast('Spotify no permite hacer eso ahora mismo.');
  if (e instanceof TypeError) return toast('Sin conexión. Comprueba internet.');
  if (e.status !== 401) toast(e.message);
}

/* ---------- reproductor ---------- */
const now = () => { const p = S.p; return !p?.item ? 0 : Math.min(p.item.duration_ms, p.progress_ms + (p.is_playing ? Date.now() - p.at : 0)); };
let seq = 0, lastUri = '';
async function poll(force) {
  if (!force && Date.now() < S.hold) return;
  const id = ++seq;
  try {
    const p = await get('/me/player', { additional_types: 'track,episode' });
    if (id !== seq || (!force && Date.now() < S.hold)) return;
    S.p = p?.item ? { ...p, at: Date.now() } : null;
    const uri = S.p?.item?.uri || '';
    if (uri !== lastUri) { lastUri = uri; loadQueue(); checkLike(S.p?.item); }
    paint();
  } catch (e) { if (force) explain(e); }
}
async function loadQueue() {
  if (!S.p) { S.queue = []; return paint(); }
  const forUri = lastUri;
  try { const q = await get('/me/player/queue'); if (forUri === lastUri && (!q?.currently_playing || q.currently_playing.uri === S.p?.item?.uri)) { S.queue = (q?.queue || []).filter(Boolean); paint(); } } catch {}
}
async function checkLike(t) {
  if (!t || t.type === 'episode' || t.uri in S.liked) return;
  try { S.liked[t.uri] = !!(await get('/me/library/contains', { uris: t.uri }))?.[0]; paint(); } catch {}
}
async function phone() {
  const ds = ((await get('/me/player/devices'))?.devices || []).filter(d => d.id && !d.is_restricted);
  if (S.pick) { const d = ds.find(x => x.id === S.pick); if (d) return d; }
  const mob = ds.filter(x => x.type === 'Smartphone'), saved = store.get('phone');
  const d = mob.find(x => x.id === saved) || mob.find(x => /iphone/i.test(x.name)) || mob[0];
  if (d) store.set('phone', d.id);
  return d;
}
let pollT;
async function resume() {
  const p = S.pend; if (!p) return; S.pend = null; if (Date.now() - p.t > 180000) return;
  for (let i = 0; i < 4; i++) { try { if (await phone()) { shut(); await cmd(...p.a); return; } } catch (e) { return explain(e); } await wait(900); }
  S.pend = p; explain({ reason: 'NO_ACTIVE_DEVICE' });
}
async function cmd(method, path, q, body) {
  S.hold = Date.now() + 1500; seq++; clearTimeout(pollT);
  try {
    if (path === '/me/player/play') {
      const d = await phone();
      if (!d) throw Object.assign(new Error('Sin móvil'), { reason: 'NO_ACTIVE_DEVICE' });
      await api(method, path, { ...q, device_id: d.id }, body);
    } else {
      try { await api(method, path, q, body); }
      catch (e) {
        if (e.reason !== 'NO_ACTIVE_DEVICE' && e.status !== 404) throw e;
        const d = await phone();
        if (!d) throw Object.assign(new Error('Sin móvil'), { reason: 'NO_ACTIVE_DEVICE' });
        await api(method, path, { ...q, device_id: d.id }, body);
      }
    }
  } catch (e) { S.hold = 0; if (e.reason === 'NO_ACTIVE_DEVICE' && (path === '/me/player/play' || path === '/me/player/queue')) S.pend = { a: [method, path, q, body], t: Date.now() }; poll(); throw e; }
  S.pend = null;
  S.hold = Date.now() + 900; clearTimeout(pollT); pollT = setTimeout(() => poll(), 950);
}
const TYPES = { Smartphone: 'Móvil', Computer: 'Ordenador', Speaker: 'Altavoz', TV: 'Tele', CastVideo: 'Chromecast', CastAudio: 'Chromecast', Tablet: 'Tablet', Automobile: 'Coche', GameConsole: 'Consola', AVR: 'Equipo de sonido', STB: 'Descodificador', AudioDongle: 'Adaptador' };
const playUris = (uris, uri) => { const k = Math.max(0, uris.indexOf(uri)), from = uris.length <= 100 ? 0 : k; return cmd('PUT', '/me/player/play', null, { uris: uris.slice(from, from + 100), offset: { uri } }); };
const playCtx = (ctx, uri) => cmd('PUT', '/me/player/play', null, { context_uri: ctx, ...(uri ? { offset: { uri } } : {}) });

const A = {
  shut, login, 
  async toggle() { const on = S.p?.is_playing; if (S.p) { S.p.progress_ms = now(); S.p.at = Date.now(); S.p.is_playing = !on; paint(); } await cmd('PUT', on ? '/me/player/pause' : '/me/player/play'); },
  async back() {
    const t = S.back.pop();
    if (t && S.p?.item) { S.queue = [S.p.item, ...S.queue]; S.p = { ...S.p, item: t, progress_ms: 0, at: Date.now(), is_playing: true }; S.backIn = 1; lastUri = ''; S.lastT = t; checkLike(t); paint(); }
    await cmd('POST', '/me/player/previous');
  },
  async next() { shift(1); await cmd('POST', '/me/player/next'); },
  async prev() { if (now() > 3000 && S.p) { S.p.progress_ms = 0; S.p.at = Date.now(); paint(); return cmd('PUT', '/me/player/seek', { position_ms: 0 }); } await cmd('POST', '/me/player/previous'); },
  async shuffle() { const v = !S.p?.shuffle_state; if (S.p) { S.p.shuffle_state = v; paint(); } await cmd('PUT', '/me/player/shuffle', { state: v }); setTimeout(loadQueue, 1200); },
  async like() { const t = S.p?.item; if (!t) return; const v = !S.liked[t.uri]; S.liked[t.uri] = v; paint(); try { await api(v ? 'PUT' : 'DELETE', '/me/library', { uris: t.uri }); toast(v ? 'Guardada en tus me gusta' : 'Quitada de tus me gusta'); } catch (e) { S.liked[t.uri] = !v; paint(); throw e; } },
  async repeat() { const v = { off: 'context', context: 'track', track: 'off' }[S.p?.repeat_state || 'off']; if (S.p) { S.p.repeat_state = v; paint(); } toast({ off: 'Repetir desactivado', context: 'Repetir la lista', track: 'Repetir esta canción' }[v]); await cmd('PUT', '/me/player/repeat', { state: v }); setTimeout(loadQueue, 1200); },
  row(el) { const t = S.tm[el.dataset.uri]; if (t) return songMenu(t); },
  goBack() { if (S.depth > 0) history.back(); else go(S.up || '#/'); },
  async toAlbum(el) { let t = S.tm[el.dataset.uri] || (S.p?.item?.uri === el.dataset.uri ? S.p.item : null); if (!t?.album?.id) t = await get('/tracks/' + encodeURIComponent(el.dataset.uri.split(':').pop())); shut(); if (t?.album?.id) go('#/album/' + encodeURIComponent(t.album.id)); else toast('Spotify no dice de qué álbum es.'); },
  async keep(el) { const u = el.dataset.uri, v = !S.liked[u], ar = u.includes(':artist:'); if (ar && !can('user-follow-modify')) return sheet('<h2>Falta un permiso</h2><p>Para seguir artistas, Spotify tiene que darte un permiso nuevo. Es entrar una vez y volver.</p><button class="cta orb" data-act="login">Actualizar permisos</button>'); await api(v ? 'PUT' : 'DELETE', '/me/library', { uris: u }); S.liked[u] = v; keepPaint(u); toast(ar ? (v ? 'Sigues a este artista' : 'Has dejado de seguirlo') : (v ? 'Álbum guardado' : 'Álbum quitado de tu biblioteca')); },
  async playShuf() { const l = S.lists_.pl; if (!l?.uris.length && !l?.ctx) return; if (l.ctx) { if (S.p) S.p.shuffle_state = true; await api('PUT', '/me/player/shuffle', { state: true, device_id: (await phone())?.id }).catch(() => {}); const u = l.uris[Math.floor(Math.random() * l.uris.length)]; await playCtx(l.ctx, u); } else { if (S.plAll) await S.plAll(); const m = shuffle(S.lists_.pl.uris, Math.random).slice(0, 100); await playUris(m, m[0]); } go('#/player'); },
  plMenu() { const p = S.plInfo; sheet(`<h2>${esc(p?.name || 'Playlist')}</h2>` + opt('plCheck', ic('spark'), 'Buscar repetidas y olvidadas') + (p?.uri ? opt('mShare', ic('share'), 'Compartir', `data-uri="${esc(p.uri)}"`) : '') + (own() ? opt('plRename', ic('edit'), 'Cambiar el nombre') + opt('plDelete', ic('trash'), 'Eliminar playlist', '', 'bad') : '')); },
  plRename() { sheet(`<h2>Cambiar el nombre</h2><form data-form="rename"><label class="field"><input name="n" maxlength="100" required value="${esc(S.plInfo?.name)}" aria-label="Nombre de la playlist" autocomplete="off"></label><button class="cta orb">Guardar</button></form>`); },
  plDelete() { sheet(`<h2>¿Eliminar ${esc(S.plInfo?.name)}?</h2><p>Desaparece también de Spotify. Puedes recuperarla durante 90 días desde la web de tu cuenta de Spotify.</p>` + opt('plDelete2', ic('trash'), 'Eliminar', '', 'bad') + opt('shut', ic('x'), 'Cancelar')); },
  async plDelete2() { shut(); await api('DELETE', '/me/library', { uris: 'spotify:playlist:' + own() }); S.lists = null; toast('Playlist eliminada'); go('#/biblioteca'); },
  async plRemove(el) { shut(); const u = el.dataset.uri; await api('DELETE', `/playlists/${encodeURIComponent(own())}/items`, null, { items: [{ uri: u }] }); S.plDrop?.(u); toast('Quitada de la playlist'); },
  async moreTracks(el) { el.disabled = true; const q = S.q.trim(), r = await get('/search', { q, type: 'track', limit: 10, offset: S.off += 10 }), ts = (r?.tracks?.items || []).filter(Boolean); if (S.q.trim() !== q) return; S.lists_.find.uris.push(...ts.map(t => t.uri)); el.insertAdjacentHTML('beforebegin', ts.map(t => song(t, 'find')).join('')); el.disabled = false; if (!r?.tracks?.next || S.off >= 40) el.remove(); paint(); },
  term(el) { S.q = el.dataset.q; const i = $('[name=q]'); if (i) i.value = S.q; find(); },
  async add(el) { await cmd('POST', '/me/player/queue', { uri: el.dataset.uri }); el.innerHTML = ic('check', 20); el.classList.add('on'); toast('Añadida a la cola'); setTimeout(loadQueue, 700); setTimeout(() => { el.innerHTML = ic('plus', 20); el.classList.remove('on'); }, 2500); },
  async song(el) { const l = S.lists_[el.dataset.list]; const uri = el.dataset.uri; await (l.ctx ? playCtx(l.ctx, uri) : playUris(l.uris, uri)); },
  async playlist(el) { let l = S.lists_.pl; if (!l.ctx && l.uris.length === 50 && S.plAll) { await S.plAll(); l = S.lists_.pl; } if (l.ctx) await playCtx(l.ctx); else if (l.uris.length) await playUris(l.uris, l.uris[0]); go('#/player'); },
  queue() { sheet('<h2>A continuación</h2>' + (S.queue.length ? S.queue.slice(0, 15).map((t, i) => `<button class="opt" data-act="jump" data-n="${i + 1}" aria-label="Poner ${esc(t.name)}"><img src="${esc(cover(t, 64))}" alt=""><span class="two"><b>${esc(t.name)}</b><i>${esc(who(t))}</i></span>${ic('play', 20)}</button>`).join('') : '<p>No hay nada en la cola.</p>')); },
  async jump(el) { const n = +el.dataset.n; shut(); shift(n); for (let i = 0; i < n; i++) { S.hold = Date.now() + 4000; await api('POST', '/me/player/next'); if (i < n - 1) await wait(280); } S.hold = 0; await wait(600); poll(true); },
  more() { const t = S.p?.item; sheet(`${t ? headOpt(cover(t, 100), t.name, who(t)) : '<h2>Opciones</h2>'}${t ? opt('toAlbum', ic('disc'), 'Ver el álbum', `data-uri="${esc(t.uri)}"`) : ''}${(t?.artists || []).filter(a => a.id).slice(0, 3).map(a => `<button class="opt" data-act="artist" data-id="${esc(a.id)}" data-name="${esc(a.name)}">${ic('user')}Ir a ${esc(a.name)}</button>`).join('')}${t ? `<button class="opt" data-act="story">${ic('share')}Compartir en stories</button>` : ''}<button class="opt" data-act="timer">${ic('clock')}Temporizador${S.sleep ? ': ' + sleepTxt() : ''}</button><button class="opt" data-act="coche">${ic('car')}Modo coche</button><button class="opt" data-act="devices">${ic('dev')}Dónde suena${S.p?.device ? ': ' + esc(S.p.device.name) : ''}</button>${t ? `<a class="opt" href="${esc(t.external_urls?.spotify || 'https://open.spotify.com')}" target="_blank" rel="noopener">${ic('out')}Abrir en Spotify</a>` : ''}<p class="ver">Resplandor · versión ${VER}</p>`); },
  account() { sheet(`<h2>${esc(S.me?.display_name || 'Tu cuenta')}</h2><button class="opt" data-act="devices">${ic('dev')}Dónde suena</button>${!S.demo && MK.some(p => !(store.get('mkdone') || {})[p.name]) ? `<button class="opt" data-act="mkLists">${ic('plus')}Crear Patapim 2.0 y SKTRT Old</button>` : ''}${!S.demo && !can('user-follow-read') ? opt('login', ic('check'), 'Actualizar permisos (seguir artistas)') : ''}<button class="opt" data-act="logout">${ic('out')}${S.demo ? 'Salir de la demo' : 'Desconectar Spotify'}</button><p class="ver">Resplandor · versión ${VER}</p>`); },
  async devices() { const ds = (await get('/me/player/devices'))?.devices || []; sheet('<h2>Dónde suena</h2>' + ds.map(d => `<button class="opt" data-act="move" data-id="${esc(d.id)}" data-name="${esc(d.name)}" ${d.is_restricted ? 'disabled' : ''}>${ic(d.is_active ? 'check' : 'dev')}<span class="two"><b>${esc(d.name)}</b><i>${esc([TYPES[d.type] || d.type, d.is_active && 'sonando aquí', d.is_restricted && 'no se puede controlar'].filter(Boolean).join(' · '))}</i></span></button>`).join('') + '<p style="margin-top:12px">¿No sale el que buscas? Abre Spotify en ese dispositivo y vuelve a mirar.</p>'); },
  async move(el) { shut(); S.pick = el.dataset.id; await api('PUT', '/me/player', null, { device_ids: [el.dataset.id], play: S.p ? !!S.p.is_playing : true }); toast('Ahora suena en ' + el.dataset.name); setTimeout(() => poll(true), 900); },
  hsong(el) { return playUris([el.dataset.uri], el.dataset.uri); },
  async saveMix() { if (!S.lists_.pl.uris.length) return; const name = S.saveName + ' · ' + new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }); const p = await api('POST', '/me/playlists', null, { name, public: false, description: 'Hecha con Resplandor' }); const us = S.lists_.pl.uris; for (let i = 0; i < us.length; i += 100) await api('POST', `/playlists/${encodeURIComponent(p.id)}/items`, null, { uris: us.slice(i, i + 100) }); S.lists = null; toast('Guardada en tu biblioteca: ' + name); },
  async dPlay() { const t = S.dq?.[0]; if (!t) return; if (S.p?.item?.uri === t.uri) return A.toggle(); S.dAuto = true; await playUris([t.uri], t.uri); },
  async dYes() { const t = dTake(1); if (!t) return; try { await api('PUT', '/me/library', { uris: t.uri }); S.liked[t.uri] = true; toast('Guardada en tus me gusta'); } catch (e) { explain(e); } },
  dNo() { dTake(-1); },
  async dQ() { const t = dTake(1); if (!t) return; try { await cmd('POST', '/me/player/queue', { uri: t.uri }); toast('Añadida a la cola'); } catch (e) { explain(e); } },
  story, async shareFile() { try { await navigator.share({ files: [S.storyFile] }); } catch (e) { if (e.name !== 'AbortError') toast('No se ha podido compartir. Mantén pulsada la imagen para guardarla.'); } },
  async dList() { const t = S.dq?.[0]; if (t) await A.save({ dataset: { uri: t.uri } }); },
  async save(el) { const u = el?.dataset?.uri || S.p?.item?.uri || ''; const l = (await playlists()).filter(p => p.owner?.id === S.me?.id || p.collaborative); sheet('<h2>Añadir a una playlist</h2>' + (l.length ? l.map(p => `<button class="opt" data-act="saveTo" data-uri="${esc(u)}" data-id="${esc(p.id)}"><img src="${esc(pic(p.images, 60))}" alt="">${esc(p.name)}</button>`).join('') : '<p>Todavía no tienes playlists tuyas.</p>')); },
  async saveTo(el) { shut(); await api('POST', `/playlists/${encodeURIComponent(el.dataset.id)}/items`, null, { uris: [el.dataset.uri || S.p.item.uri] }); toast('Añadida a la playlist'); },
  create() { sheet(`<h2>Nueva playlist</h2><form data-form="create"><label class="field"><input name="n" maxlength="100" required placeholder="Nombre" aria-label="Nombre de la playlist" autocomplete="off"></label><button class="cta orb">Crear</button></form>`); },
  range(el) { S.range = el.dataset.v; V.resumen(); },
  tab(el) { S.tab = el.dataset.v; V.biblioteca(); },
  async mkLists() { await makeLists(); },
  async mQueue(el) { shut(); await cmd('POST', '/me/player/queue', { uri: el.dataset.uri }); toast('Añadida a la cola'); setTimeout(loadQueue, 700); },
  async mLike(el) { shut(); const u = el.dataset.uri, v = !S.liked[u]; await api(v ? 'PUT' : 'DELETE', '/me/library', { uris: u }); S.liked[u] = v; paint(); toast(v ? 'Guardada en tus me gusta' : 'Quitada de tus me gusta'); },
  async mShare(el) { shut(); const url = 'https://open.spotify.com/' + el.dataset.uri.split(':').slice(-2).join('/'); try { if (navigator.share) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); toast('Enlace copiado'); } } catch (e) { if (e.name !== 'AbortError') toast('No se ha podido compartir'); } },
  async playCtx(el) { await playCtx(el.dataset.uri); },
  monthCard,
  timer() { sheet(`<h2>Temporizador</h2>${S.sleep ? `<p>Activo: ${sleepTxt()}</p>` : '<p>Pausa la música automáticamente. La pantalla se queda encendida hasta entonces: si la bloqueas, el iPhone congela la app y no puede pausar.</p>'}${[15, 30, 45, 60].map(m => `<button class="opt" data-act="setTimer" data-m="${m}">${ic('clock')}${m} minutos</button>`).join('')}<button class="opt" data-act="setTimer" data-m="end">${ic('clock')}Al acabar esta canción</button>${S.sleep ? `<button class="opt" data-act="setTimer" data-m="off">${ic('x')}Quitar temporizador</button>` : ''}`); },
  setTimer(el) { shut(); const m = el.dataset.m; if (m === 'off') { S.sleep = null; awake(); return toast('Temporizador quitado'); } if (m === 'end') { if (!S.p?.item) return toast('No suena nada ahora mismo.'); S.sleep = { uri: S.p.item.uri }; awake(); return toast('Se pausará al acabar la canción'); } S.sleep = { at: Date.now() + m * 60000 }; awake(); toast('Se pausará en ' + m + ' minutos'); },
  coche() { shut(); go('#/coche'); },
  dArt(el) { S.dArt = el.dataset.n; V.descubrir(); },
  async plCheck() { const f = S.plAll; if (!f) return; sheet('<h2>Revisar playlist</h2><p>Mirando todas las canciones…</p>'); const all = await f(); const seen = {}, dup = [];
    all.forEach(t => { const k = norm(t.name) + '|' + norm(t.artists?.[0]?.name); if (seen[k]) dup.push(t); else seen[k] = 1; });
    const h = store.get('hist') || [], since = h.length ? h[0].t : Date.now(), days = Math.round((Date.now() - since) / 864e5), heard = new Set(h.map(x => x.u)), never = all.filter(t => !heard.has(t.uri));
    sheet(`<h2>Revisar playlist</h2><p>${all.length} canciones. No se borra nada: tú decides en Spotify.</p><h3 style="margin:14px 0 6px">Repetidas (${dup.length})</h3>${dup.length ? dup.slice(0, 20).map(t => `<button class="opt" data-act="hsong" data-uri="${esc(t.uri)}"><img src="${esc(cover(t, 64))}" alt=""><span class="two"><b>${esc(t.name)}</b><i>${esc(who(t))}</i></span></button>`).join('') : '<p>Ninguna repetida.</p>'}<h3 style="margin:14px 0 6px">Sin escuchar ${days >= 1 ? `en ${days} días` : 'todavía'} (${never.length})</h3>${days < 14 ? '<p>Resplandor lleva poco tiempo apuntando lo que escuchas, así que esta lista aún no es fiable.</p>' : ''}${never.slice(0, 20).map(t => `<button class="opt" data-act="hsong" data-uri="${esc(t.uri)}"><img src="${esc(cover(t, 64))}" alt=""><span class="two"><b>${esc(t.name)}</b><i>${esc(who(t))}</i></span></button>`).join('')}`); },
  toArtist() { const a = S.p?.item?.artists?.find(x => x.id); if (a) go('#/artista/' + encodeURIComponent(a.id)); },
  artist(el) { shut(); if (el.dataset.id && el.dataset.id !== 'undefined') return go('#/artista/' + encodeURIComponent(el.dataset.id)); S.q = el.dataset.name; if (location.hash === '#/buscar') V.buscar(); else go('#/buscar'); },
  async copy() { try { await navigator.clipboard.writeText(REDIRECT); toast('Copiada'); } catch { toast('Mantén pulsada la dirección para copiarla'); } },
  demo() { S.note = ''; S.demo = true; start(); },
  logout() { shut(); store.del('tok'); Object.assign(S, { demo: false, me: null, p: null, queue: [], lists: null, liked: {} }); lastUri = ''; go('#/conectar'); }
};
function shift(n) { const t = S.queue[n - 1]; if (!t || !S.p) return; S.queue = S.queue.slice(n); S.p = { ...S.p, item: t, progress_ms: 0, at: Date.now(), is_playing: true }; lastUri = ''; checkLike(t); paint(); }

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  try { await A[el.dataset.act](el); } catch (err) { explain(err); }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target;
  try {
    if (f.dataset.form === 'create') { await api('POST', '/me/playlists', null, { name: f.n.value.trim(), public: false }); shut(); S.lists = null; toast('Playlist creada'); if (location.hash === '#/biblioteca') V.biblioteca(); }
    if (f.dataset.form === 'rename') { const n = f.n.value.trim(); if (!n) return; await api('PUT', '/playlists/' + encodeURIComponent(own()), null, { name: n }); shut(); if (S.plInfo) S.plInfo.name = n; const h = $('.cab h1'); if (h) h.textContent = n; toast('Nombre cambiado'); }
    if (f.dataset.form === 'client') { const v = f.c.value.trim(); if (!/^[0-9a-f]{32}$/i.test(v)) return toast('El Client ID tiene 32 letras y números. Revísalo.'); store.set('client', v); await login(); }
    if (f.dataset.form === 'find') { f.q.blur(); keepTerm(); }
  } catch (err) { explain(err); }
});

/* ---------- pintar lo que suena ---------- */
function setImg(el, src) { if (el && el.getAttribute('src') !== src) el.src = src; }
function paint() {
  const p = S.p, t = p?.item;
  if (t && S.lastT && S.lastT.uri !== t.uri && !S.backIn) { if (S.back.at(-1)?.uri === t.uri) S.back.pop(); else { S.back.push(S.lastT); if (S.back.length > 30) S.back.shift(); } }
  if (t) S.lastT = t;
  $('#mini').hidden = !t;
  if (t) { setImg($('#mini img'), cover(t, 100)); $('#mini b').textContent = t.name; $('#mini i').textContent = who(t); }
  $$('[data-act=toggle]').forEach(b => { const on = !!p?.is_playing; if (b.dataset.on !== String(on)) { b.dataset.on = on; b.innerHTML = ic(on ? 'pause' : 'play', +b.dataset.s); b.setAttribute('aria-label', on ? 'Pausar' : 'Reproducir'); } });
  if (t) $$('[data-act=like]').forEach(l => { const on = !!S.liked[t.uri], k = String(on); if (l.dataset.on !== k) { l.dataset.on = k; l.innerHTML = heart(on); l.classList.toggle('on', on); l.setAttribute('aria-pressed', on); l.setAttribute('aria-label', 'Me gusta'); } });
  const rp = p?.repeat_state || 'off'; $$('[data-act=repeat]').forEach(b => { b.classList.toggle('on', rp !== 'off'); b.setAttribute('aria-label', { off: 'Repetir: no', context: 'Repetir: la lista', track: 'Repetir: esta canción' }[rp]); if (b.dataset.r !== rp) { b.dataset.r = rp; b.innerHTML = ic('repeat', 23) + (rp === 'track' ? '<small style="position:absolute;top:8px;right:8px;font-size:11px;font-weight:700">1</small>' : ''); } });
  $$('[data-act=shuffle]').forEach(b => { b.classList.toggle('on', !!p?.shuffle_state); b.setAttribute('aria-pressed', !!p?.shuffle_state); });
  $$('.song').forEach(s => s.classList.toggle('now', !!t && s.dataset.uri === t.uri));
  if (t && t.uri !== tintUri) { tintUri = t.uri; tint(t); }
  const dt = S.dq?.[0]; $$('[data-act=dPlay]').forEach(b => { const on = !!(dt && p?.is_playing && t?.uri === dt.uri); if (b.dataset.on !== String(on)) { b.dataset.on = on; b.innerHTML = ic(on ? 'pause' : 'play', 32); b.setAttribute('aria-label', on ? 'Pausar' : 'Escuchar'); } });
  const pl = $('.pl'); if (!pl) return;
  $('#nada').hidden = !!t; $('#hay').hidden = !t; if (!t) return;
  $('.tit h1').textContent = t.name; $('.tit p').textContent = who(t); $('#tot').textContent = mmss(t.duration_ms);
  const n = S.queue[0]; $('.next b').textContent = n ? n.name : 'Nada más en la cola'; setImg($('.next img'), n ? cover(n, 64) : NOIMG);
  $('#devn').textContent = p.device?.name || 'Elegir dispositivo';
  stack([t, ...S.queue.slice(0, 3)]); S.backIn = 0; tick();
}
const B = 'rotateX(16deg) rotateY(-24deg) rotateZ(5deg)';
const POSE = [['0%,0%,0px', 1], ['27%,-15%,-90px', 1], ['55%,-30%,-190px', .9], ['86%,-48%,-310px', .6], ['110%,-62%,-420px', 0]];
const pose = (el, i) => { const [m, o] = POSE[i]; const [x, y, z] = m.split(','); el.style.transform = `translate3d(${x},${y},${z}) ${B}`; el.style.opacity = o; el.style.zIndex = 9 - i; };
function stack(ts) {
  const box = $('.stack'); if (!box) return;
  const seen = {}, keep = new Set();
  ts.forEach((t, i) => {
    seen[t.uri] = (seen[t.uri] || 0) + 1; const key = t.uri + '#' + seen[t.uri]; keep.add(key);
    let el = [...box.children].find(c => c.dataset.key === key && !c.dataset.out);
    if (!el) { el = document.createElement('div'); el.className = 'slab'; el.dataset.key = key; el.innerHTML = '<img alt="">'; $('img', el).src = cover(t, 500); if (S.backIn && !i) { el.style.transform = `translate3d(-150%,14%,60px) ${B}`; el.style.opacity = 0; el.style.zIndex = 9; } else pose(el, 4); box.append(el); el.offsetWidth; }
    pose(el, i); $('img', el).alt = i ? '' : 'Portada de ' + t.name;
  });
  [...box.children].forEach(c => { if (!keep.has(c.dataset.key) && !c.dataset.out) { c.dataset.out = 1; c.style.transform = `translate3d(-150%,14%,60px) ${B}`; c.style.opacity = 0; setTimeout(() => c.remove(), 750); } });
}
function setRange(s, v) { const r = $(s); if (!r) return; r.style.setProperty('--v', v + '%'); const i = $('input', r); i.value = v; }
let seekBusy = false, volBusy = false, volT, endT = 0;
function tick() {
  const t = S.p?.item; if (!t) return; const n = now(); $('#mini').style.setProperty('--v', n / t.duration_ms * 100 + '%');
  if ($('#dprog')) { const dt = S.dq?.[0], mine = !!dt && dt.uri === t.uri; $('#seek input').disabled = !mine; if (!mine) return; $('#tot').textContent = mmss(t.duration_ms); }
  if ($('#seek') && !seekBusy) { setRange('#seek', n / t.duration_ms * 100); $('#cur').textContent = mmss(n); $('#seek input').setAttribute('aria-valuetext', mmss(n) + ' de ' + mmss(t.duration_ms)); }
  if (S.p.is_playing && n >= t.duration_ms && Date.now() - endT > 3000) { endT = Date.now(); setTimeout(() => poll(true), 500); }
}
document.addEventListener('input', e => {
  const i = e.target;
  if (i.closest('#seek')) { seekBusy = true; $('#seek').style.setProperty('--v', i.value + '%'); $('#cur').textContent = mmss(S.p.item.duration_ms * i.value / 100); }
  if (i.name === 'pf') { const q = norm(i.value); clearTimeout(findT); findT = setTimeout(async () => { if (q) await S.plAll?.(); $$('#pl .song').forEach(r => { const t = S.tm[r.dataset.uri]; r.hidden = !!q && !norm(t?.name + ' ' + who(t)).includes(q); }); }, 250); }
  if (i.name === 'q') { S.q = i.value; clearTimeout(findT); findT = setTimeout(find, 350); }
});
document.addEventListener('change', async e => {
  if (!e.target.closest('#seek')) return;
  const ms = Math.round(S.p.item.duration_ms * e.target.value / 100); S.p.progress_ms = ms; S.p.at = Date.now(); seekBusy = false; tick();
  try { await cmd('PUT', '/me/player/seek', { position_ms: ms }); } catch (err) { explain(err); }
});

/* ---------- burbujas: refracción calculada una vez por foto ---------- */
const lens = new Map();
function lensOf(url) {
  if (!lens.has(url)) lens.set(url, new Promise((ok, no) => {
    const im = new Image(); im.crossOrigin = 'anonymous'; im.onerror = no;
    im.onload = () => { try {
      const N = 320, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
      const m = Math.min(im.naturalWidth, im.naturalHeight); x.drawImage(im, (im.naturalWidth - m) / 2, (im.naturalHeight - m) / 2, m, m, 0, 0, N, N);
      const s = x.getImageData(0, 0, N, N).data, out = x.createImageData(N, N), o = out.data;
      const at = (r, a, ch) => { const X = Math.min(N - 1, Math.max(0, (Math.cos(a) * r + 1) * N / 2 | 0)), Y = Math.min(N - 1, Math.max(0, (Math.sin(a) * r + 1) * N / 2 | 0)); return s[(Y * N + X) * 4 + ch]; };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = (i + .5) / N * 2 - 1, v = (j + .5) / N * 2 - 1, r = Math.hypot(u, v), k = (j * N + i) * 4; if (r > 1) continue;
        const a = Math.atan2(v, u), edge = Math.max(0, (r - .8) / .2), f = r * (.74 + .24 * r * r) - edge * edge * .62;
        const fres = Math.pow(r, 9), shade = .92 + .16 * (-v * .7 - u * .3) - .25 * edge * (1 - edge);
        const h = Math.exp(-(((u + .36) * .8 + (v + .56) * -.6) ** 2 / .055 + ((u + .36) * .6 + (v + .56) * .8) ** 2 / .009)) * .75;
        const low = Math.exp(-((r - .9) ** 2 / .0022)) * Math.max(0, Math.cos(a - .9)) * .7, sp = .03 * r * r * r;
        for (let ch = 0; ch < 3; ch++) {
          const tint = .5 + .5 * Math.cos(a * 2 + ch * 2.1 + r * 5);
          o[k + ch] = Math.min(255, at(f * (1 + (ch - 1) * sp * 2), a, ch) * shade + 255 * (fres * (.32 + .4 * tint) + h + low * (ch ? .75 : 1)));
        }
        o[k + 3] = 255 * Math.min(1, (1 - r) * N / 3);
      }
      x.putImageData(out, 0, 0); ok(c);
    } catch (e) { no(e); } };
    im.src = url;
  }));
  return lens.get(url);
}
const bub = (images, cls = '') => `<span class="bub ${cls}" data-u="${esc(pic(images, 300))}"><img src="${esc(pic(images, 300))}" alt=""></span>`;
function bubbles(r) { $$('.bub[data-u]', r).forEach(async b => { try { const c = await lensOf(b.dataset.u), n = document.createElement('canvas'); n.width = n.height = 320; n.getContext('2d').drawImage(c, 0, 0); b.append(n); b.classList.add('lens'); } catch {} }); }

/* ---------- pantallas ---------- */
const DOCK = [['', 'home', 'Inicio'], ['buscar', 'search', 'Buscar'], ['biblioteca', 'lib', 'Biblioteca'], ['resumen', 'stats', 'Resumen']];
const btn = (act, label, icon, cls = 'b', extra = '') => `<button class="${cls}" data-act="${act}" aria-label="${label}" ${extra}>${icon}</button>`;
const own = () => S.me && S.plInfo?.owner?.id === S.me.id ? S.plInfo.id : null;
const can = k => S.demo || (store.get('tok')?.s || '').includes(k);
const tileA = (href, img, name, sub, round) => `<a href="${esc(href)}"><img class="cov${round ? ' r' : ''}" src="${esc(img)}" alt="" loading="lazy"><span class="name"${round ? ' style="text-align:center"' : ''}>${esc(name)}</span>${sub ? `<span class="sub">${esc(sub)}</span>` : ''}</a>`;
const stat = (n, l, t) => `<div class="stat"><div class="big${t ? ' t' : ''}">${esc(n)}</div><p>${esc(l)}</p></div>`;
const navBar = (right = '') => `<div class="nav">${btn('goBack', 'Volver', ic('back', 26))}<div style="display:flex">${right}</div></div>`;
const cab = (img, title, sub, bubble) => `<div class="cab">${bubble || `<span class="slab"><img id="pimg" src="${esc(img)}" alt=""></span>`}<div style="min-width:0"><h1 id="pn">${esc(title)}</h1><p id="ps">${esc(sub)}</p></div></div>`;
const acts = (extra = '') => `<div class="acts"><button class="orb" data-act="playlist" aria-label="Reproducir">${ic('play', 27)}</button>${btn('playShuf', 'Reproducir en aleatorio', ic('shuffle', 24), 'b', 'style="width:56px;height:56px"')}<span class="sp"></span>${extra}</div>`;
function keepPaint(u) { $$(`[data-act=keep][data-uri="${CSS.escape(u)}"]`).forEach(b => { const on = !!S.liked[u]; b.innerHTML = u.includes(':artist:') ? (on ? 'Siguiendo' : 'Seguir') : heart(on); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
async function keepCheck(u) { keepPaint(u); if (u in S.liked) return; try { S.liked[u] = !!(await get('/me/library/contains', { uris: u }))?.[0]; keepPaint(u); } catch {} }
let vid = 0;
function show(html, tab, mode = '') {
  vid++; S.plInfo = S.plAll = S.plDrop = null; const v = $('#view'); $('#app').className = mode; v.innerHTML = html; v.scrollTop = 0; v.classList.remove('in'); v.offsetWidth; v.classList.add('in');
  $$('.dock a').forEach(a => a.dataset.t === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  bubbles(v); paint(); return vid;
}
const song = (t, list, pos) => (S.tm[t.uri] = t, `<div class="song" data-uri="${esc(t.uri)}"><button data-act="song" data-list="${list}" data-uri="${esc(t.uri)}" aria-label="Poner ${esc(t.name)}">${pos ? `<span class="pos">${pos}</span>` : ''}${pos && !t.album?.images?.length ? '' : `<img src="${esc(cover(t, 64))}" alt="" loading="lazy">`}<span class="two"><b>${esc(t.name)}</b><i>${esc(who(t))}</i></span></button>${btn('row', 'Opciones de ' + esc(t.name), ic('more', 20), 'b', `data-uri="${esc(t.uri)}"`)}</div>`);
const songs = (ts, list, ctx, num) => { S.lists_[list] = { ctx, uris: ts.map(t => t.uri) }; return ts.map((t, i) => song(t, list, num && i + 1)).join(''); };
const LOAD = '<div class="load"></div>'.repeat(3);
const fail = e => `<p class="msg">${e instanceof TypeError ? 'Sin conexión. Comprueba internet y vuelve a entrar.' : 'Spotify no ha respondido: ' + esc(e.message)}</p>`;
async function fill(sel, id, fn) { let h; try { h = await fn(); } catch (e) { h = fail(e); } if (id !== vid) return false; const el = $(sel); if (!el) return false; el.innerHTML = h; bubbles(el); paint(); return true; }
async function playlists() {
  if (S.lists) return S.lists; if (playlists.p) return playlists.p; return playlists.p = (async () => { const all = [];
  for (let o = 0; o < 200; o += 50) { const r = await get('/me/playlists', { limit: 50, offset: o }); all.push(...(r?.items || []).filter(Boolean)); if (!r?.next) break; }
  return S.lists = all; })().finally(() => playlists.p = null);
}
const LIKED = { id: 'megusta', name: 'Tus me gusta', images: [{ url: NOIMG.replace('%3C%2Fsvg%3E', encodeURIComponent('<path fill="#fff" transform="translate(2.600 2.600) scale(.2)" d="' + HEART + '"/></svg>')) }] };
function waves() {
  const n = 26, w = 340, h = 150; let o = '';
  for (let k = 0; k < n; k++) { const u = k / (n - 1), p = []; for (let j = 0; j <= 60; j++) { const x = j / 60, e = Math.sin(Math.PI * Math.min(1, Math.max(0, x * 1.06 - .03))) ** .7; p.push((x * w).toFixed(0) + ' ' + ((.5 + e * (.3 * Math.sin(5.2 * x + 2 + u * 2.5) + .17 * Math.sin(9.7 * x - 1.1 + u * 3.7) * (.4 + u)) * (.35 + .75 * Math.sin(Math.PI * u + .35))) * h).toFixed(1)); } o += `<path d="M${p.join('L')}" stroke-opacity="${(.25 + .6 * Math.sin(Math.PI * u)).toFixed(2)}"/>`; }
  return `<svg class="wave f1" aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="none" stroke="url(#wv)"><defs><linearGradient id="wv"><stop stop-color="#7a4dff"/><stop offset=".35" stop-color="#ff4d7a"/><stop offset=".65" stop-color="#ff9a6b"/><stop offset="1" stop-color="#ffd9c2"/></linearGradient></defs>${o}</svg>`;
}
let findT, findN = 0;
function keepTerm() { const q = S.q.trim(); if (q.length < 2) return; store.set('terms', [q, ...(store.get('terms') || []).filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 8)); }
async function find() {
  const id = vid, k = ++findN, q = S.q.trim(), box = $('#res'); if (!box) return; const ok = () => id === vid && k === findN;
  try {
    let h = '';
    if (!q) {
      const [ar, r] = await Promise.all([get('/me/top/artists', { limit: 10, time_range: 'medium_term' }).catch(() => null), get('/me/player/recently-played', { limit: 30 })]); if (!ok()) return;
      const terms = store.get('terms') || [], ts = uniq((r?.items || []).map(i => i.track)).slice(0, 15), as = (ar?.items || []).filter(Boolean);
      if (terms.length) h += `<div class="chips">${terms.map(t => `<button data-act="term" data-q="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
      if (as.length) h += `<h2>Tus artistas</h2><div class="arts">${as.map(bubA).join('')}</div>`;
      h += '<h2>Escuchado hace poco</h2>' + (ts.length ? songs(ts, 'find') : '<p class="msg">Aún no hay nada por aquí.</p>');
    } else {
      const r = await get('/search', { q, type: 'track,artist,album,playlist', limit: 10, best_match: true }); if (!ok()) return; S.off = 0;
      const L = n => (r?.[n]?.items || []).filter(x => x?.id || x?.uri), bm = r?.best_match?.items?.[0], ts = L('tracks'), as = L('artists'), al = L('albums'), pl = L('playlists');
      if (bm?.type === 'artist') h += `<a class="card" href="#/artista/${esc(bm.id)}" style="margin-top:18px"><img class="cov r" src="${esc(pic(bm.images, 300))}" alt=""><span class="two"><b>${esc(bm.name)}</b><i>Artista</i></span></a>`;
      if (bm?.type === 'album') h += `<a class="card" href="#/album/${esc(bm.id)}" style="margin-top:18px"><img class="cov" src="${esc(pic(bm.images, 300))}" alt=""><span class="two"><b>${esc(bm.name)}</b><i>Álbum · ${esc(who(bm))}</i></span></a>`;
      if (ts.length) h += '<h2>Canciones</h2>' + songs(bm?.type === 'track' ? uniq([bm, ...ts]) : ts, 'find') + (r.tracks.next ? '<button class="cta" data-act="moreTracks">Más canciones</button>' : '');
      if (as.length) h += `<h2>Artistas</h2><div class="arts">${as.map(bubA).join('')}</div>`;
      if (al.length) h += `<h2>Álbumes</h2><div class="row">${al.map(albA).join('')}</div>`;
      if (pl.length) h += `<h2>Playlists</h2><div class="row">${pl.map(p => tileA('#/playlist/' + p.id, pic(p.images, 300), p.name, p.owner?.display_name)).join('')}</div>`;
      h ||= '<p class="msg">Nada con ese nombre. Prueba con menos palabras.</p>';
    }
    box.innerHTML = h; bubbles(box); paint();
  } catch (e) { if (ok()) box.innerHTML = fail(e); }
}
const bubA = a => `<button data-act="artist" data-id="${esc(a.id)}" data-name="${esc(a.name)}">${bub(a.images)}<span class="name mid">${esc(a.name)}</span></button>`;
const albA = a => tileA('#/album/' + a.id, pic(a.images, 300), a.name, [(a.release_date || '').slice(0, 4), a.album_type === 'single' ? 'Sencillo' : a.album_type === 'album' ? 'Álbum' : ''].filter(Boolean).join(' · '));
const V = {
  async inicio() {
    const h = new Date().getHours(), hi = h >= 6 && h < 13 ? 'Buenos días' : h >= 13 && h < 20 ? 'Buenas tardes' : 'Buenas noches', nm = (S.me?.display_name || '').split(' ')[0];
    const id = show(`<div class="head"><h1 id="hi" data-hi="${hi}">${hi}${nm ? ', ' + esc(nm) : ''}</h1>${btn('account', 'Tu cuenta', ic('user', 24), 'b', 'style="margin-right:-10px"')}</div><div id="car" style="min-height:min(66vw,33vh,270px)"></div>${extras()}`, '');
    fill('#mixes', id, mixRow); fill('#recent', id, recentRow);
    if (await fill('#car', id, async () => { const cnt = {}; (store.get('hist') || []).forEach(x => { if (x.c) { const k = /collection$/.test(x.c) ? 'megusta' : x.c.split(':').pop(); cnt[k] = (cnt[k] || 0) + 1; } }); const l = [LIKED, ...await playlists()].map((p, i) => ({ p, i })).sort((a, b) => (cnt[b.p.id] || 0) - (cnt[a.p.id] || 0) || a.i - b.i).map(x => x.p).slice(0, 12); return `<div class="car snap" role="group" aria-label="Tus playlists">${l.map(p => `<button data-id="${esc(p.id)}" aria-label="${esc(p.name)}"><span class="slab"><img src="${esc(pic(p.images, 300))}" alt="" draggable="false"></span></button>`).join('')}</div><div class="cname" aria-live="polite"></div>`; })) carousel();
  },
  buscar() {
    show(`<div class="head"><h1>Buscar</h1></div><form data-form="find"><label class="field">${ic('search', 20)}<input type="search" name="q" value="${esc(S.q)}" placeholder="Canciones, artistas, álbumes" aria-label="Buscar canciones, artistas o álbumes" autocomplete="off" autocorrect="off" enterkeyhint="search"></label></form><div id="res">${LOAD}</div>`, 'buscar'); find();
  },
  async biblioteca() {
    const id = show(`<div class="head"><h1>Biblioteca</h1><div style="display:flex;margin-right:-10px">${btn('create', 'Crear playlist', ic('plus', 26))}</div></div><div class="seg">${[['pl', 'Playlists'], ['al', 'Álbumes'], ['ar', 'Artistas']].map(([v, t]) => `<button data-act="tab" data-v="${v}" aria-pressed="${S.tab === v}">${t}</button>`).join('')}</div>${S.tab === 'pl' && MK.some(p => !(store.get('mkdone') || {})[p.name]) && !S.demo ? `<button class="card" data-act="mkLists" style="margin-top:16px;padding:14px">${ic('plus', 22)}<span class="two"><b>Crear Patapim 2.0 y SKTRT Old</b><i>${MK.map(p => p.items.length).join(' + ')} canciones, playlists nuevas</i></span></button>` : ''}<div class="grid" id="grid">${'<div class="load" style="height:auto;aspect-ratio:1;margin:0"></div>'.repeat(4)}</div>`, 'biblioteca');
    const none = t => `<p class="msg" style="grid-column:1/-1">${t}</p>`;
    fill('#grid', id, async () => {
      if (S.tab === 'pl') return [LIKED, ...await playlists()].map(p => tileA('#/playlist/' + p.id, pic(p.images, 300), p.name, p.id === 'megusta' ? '' : (p.items ?? p.tracks)?.total == null ? p.owner?.display_name : (p.items ?? p.tracks).total + ' canciones')).join('');
      if (S.tab === 'al') { const all = []; for (let o = 0; o < 200; o += 50) { const r = await get('/me/albums', { limit: 50, offset: o }); all.push(...(r?.items || []).map(x => x?.album).filter(Boolean)); if (!r?.next) break; } return all.map(a => tileA('#/album/' + a.id, pic(a.images, 300), a.name, who(a))).join('') || none('Aún no has guardado álbumes. Abre uno y pulsa el corazón.'); }
      const fol = can('user-follow-read') ? (await get('/me/following', { type: 'artist', limit: 50 }))?.artists?.items || [] : [], top = fol.length ? [] : (await get('/me/top/artists', { limit: 20, time_range: 'long_term' }))?.items || [];
      return [...fol, ...top].filter(Boolean).map(bubA).join('') || none('Todavía no hay artistas.');
    });
  },
  async playlist(pid) {
    const liked = pid === 'megusta'; S.lists_.pl = { uris: [] }; S.up = '#/biblioteca';
    const known = liked ? LIKED : (S.lists || []).find(x => x.id === pid);
    const id = show(navBar(btn('plMenu', 'Opciones de la playlist', ic('more', 24))) + cab(known ? pic(known.images, 300) : NOIMG, known?.name || '', liked ? 'Tus canciones guardadas' : '') + acts() + `<label class="field" style="margin-bottom:8px">${ic('search', 18)}<input type="search" name="pf" placeholder="Buscar aquí" aria-label="Buscar en la playlist" autocomplete="off"></label><div id="pl">${LOAD}</div>`, 'biblioteca');
    let all = [], ctx = null, off = 0, more = true, busy = false, first = true;
    const count = n => { if (n != null) $('#ps').textContent = n + (n === 1 ? ' canción' : ' canciones'); };
    const page = async () => {
      if (busy || !more) return; busy = true;
      try {
        const r = await get(liked ? '/me/tracks' : `/playlists/${encodeURIComponent(pid)}/items`, { limit: 50, offset: off });
        if (id !== vid) return;
        const ts = (r?.items || []).map(i => i.item || i.track).filter(t => t?.uri && !t.is_local); all.push(...ts); off += 50; more = !!r?.next;
        const el = $('#pl'); if (first) { el.innerHTML = ''; count(r?.total); } first = false;
        el.insertAdjacentHTML('beforeend', ts.map(t => song(t, 'pl')).join('')); S.lists_.pl = { ctx, uris: all.map(t => t.uri) };
        if (liked) ts.forEach(t => S.liked[t.uri] = true);
        if (!all.length && !more) el.innerHTML = '<p class="msg">Esta playlist está vacía.</p>'; paint();
      } catch (e) { more = false; if (id === vid && first) $('#pl').innerHTML = e.status === 403 || e.status === 404 ? '<p class="msg">Spotify no deja ver las canciones de esta playlist desde otras apps, pero sí puedes reproducirla.</p>' : fail(e); } finally { busy = false; }
    };
    S.plAll = async () => { while (more && id === vid) { if (busy) await wait(150); else await page(); } return all; };
    S.plDrop = u => { all = all.filter(t => t.uri !== u); S.lists_.pl = { ctx, uris: all.map(t => t.uri) }; off = all.length; $$('#pl .song').forEach(r => r.dataset.uri === u && r.remove()); };
    if (!liked) { const p = known || await get('/playlists/' + encodeURIComponent(pid)).catch(() => null); if (id !== vid) return; if (p) { ctx = p.uri; S.lists_.pl.ctx = ctx; S.plInfo = p; $('#pn').textContent = p.name; $('#pimg').src = pic(p.images, 300); count((p.items ?? p.tracks)?.total); } }
    else S.plInfo = LIKED;
    await page(); if (id !== vid) return;
    if (!liked && !S.plInfo?.images?.length && all[0]) $('#pimg').src = cover(all[0], 300);
    $('#view').onscroll = () => { const v = $('#view'); if (id === vid && v.scrollTop + v.clientHeight > v.scrollHeight - 900) page(); };
  },
  async album(aid) {
    show('<div style="height:180px"></div>' + LOAD, 'biblioteca'); const id = vid; S.up = '#/buscar';
    try {
      const a = await get('/albums/' + encodeURIComponent(aid)); if (id !== vid) return; if (!a) throw new Error('álbum no encontrado');
      const ts = (a.tracks?.items || []).filter(Boolean); let nx = a.tracks?.next, o = ts.length;
      while (nx && o < 300) { const r = await get(`/albums/${encodeURIComponent(aid)}/tracks`, { limit: 50, offset: o }); ts.push(...(r?.items || [])); o += 50; nx = r?.next; } if (id !== vid) return;
      const full = ts.map(t => ({ ...t, album: { id: a.id, name: a.name, images: a.images } })), uri = a.uri || 'spotify:album:' + aid, ms = ts.reduce((s, t) => s + (t.duration_ms || 0), 0), ar = a.artists?.[0];
      S.lists_.pl = { ctx: uri, uris: full.map(t => t.uri) }; full.forEach(t => S.tm[t.uri] = t);
      const v = $('#view'); v.innerHTML = navBar(btn('mShare', 'Compartir', ic('share', 22), 'b', `data-uri="${esc(uri)}"`)) + cab(pic(a.images, 300), a.name, [(a.release_date || '').slice(0, 4), ts.length + (ts.length === 1 ? ' canción' : ' canciones'), Math.max(1, Math.round(ms / 60000)) + ' min'].filter(Boolean).join(' · '))
        + acts(btn('keep', 'Guardar álbum', heart(), 'b', `data-uri="${esc(uri)}"`)) + full.map((t, i) => song({ ...t, album: { id: a.id } }, 'pl', i + 1)).join('');
      full.forEach(t => S.tm[t.uri] = t); if (ar?.id) $('.cab p').insertAdjacentHTML('beforebegin', `<p><a href="#/artista/${esc(ar.id)}" style="color:#fff;font-weight:600">${esc(who(a))}</a></p>`);
      keepCheck(uri); paint(); restore();
    } catch (e) { if (id === vid) $('#view').innerHTML = navBar() + fail(e); }
  },
  async resumen() {
    const R = [['short_term', '1 mes'], ['medium_term', '6 meses'], ['long_term', '1 año']];
    const id = show(`<div class="head"><h1>Resumen</h1></div><div class="seg">${R.map(([v, t]) => `<button data-act="range" data-v="${v}" aria-pressed="${S.range === v}">${t}</button>`).join('')}</div><div id="bubs" class="field5"></div><h2>Canciones</h2><div id="top">${LOAD}</div><div id="extra"></div>`, 'resumen');
    fill('#extra', id, async () => (await weekStats()) + monthHtml());
    const P = [[0, 4, 48], [56, 0, 34], [62, 47, 30], [7, 63, 26], [38, 66, 22]];
    fill('#bubs', id, async () => { const l = (await get('/me/top/artists', { limit: 5, time_range: S.range }))?.items || []; return l.length ? l.map((a, i) => `<button class="f${i % 3}" data-act="artist" data-id="${esc(a.id)}" data-name="${esc(a.name)}" aria-label="Número ${i + 1}, ${esc(a.name)}" style="left:${P[i][0]}%;top:${P[i][1]}%;width:${P[i][2]}%">${bub(a.images)}<span class="name" style="font-size:${i ? 15 : 18}px">${esc(a.name)}</span></button>`).join('') : '<p class="msg">Aún no hay datos de este periodo.</p>'; });
    fill('#top', id, async () => { const l = (await get('/me/top/tracks', { limit: 20, time_range: S.range }))?.items || []; return l.length ? songs(l, 'top', null, true) : '<p class="msg">Aún no hay datos de este periodo.</p>'; });
  },
  player() {
    show(`<div class="pl"><div class="ptop"><button class="b" data-act="close" aria-label="Cerrar el reproductor">${ic('down', 26)}</button><button class="next g" data-act="queue" aria-label="Ver la cola"><img alt="" src="${NOIMG}"><span class="two"><small>Siguiente</small><b></b></span></button>${btn('more', 'Más opciones', ic('more', 24))}</div>
<div id="nada" class="msg" style="margin:auto 0" hidden>${waves()}<h1 style="color:#fff;margin-bottom:10px">No suena nada</h1>Elige una playlist y empieza.<a class="cta orb" href="#/">Elegir música</a></div>
<div id="hay" style="flex:1;min-height:0;display:flex;flex-direction:column"><div class="stack"></div><div class="trow"><div class="tit"><h1></h1><p data-act="toArtist" style="cursor:pointer"></p></div>${btn('save', 'Añadir a una playlist', ic('plus', 26))}${btn('like', 'Me gusta', heart())}</div><div class="prog"><div class="rng" id="seek"><i></i><u></u><input type="range" min="0" max="100" step="0.1" aria-label="Progreso de la canción"></div><div><span id="cur">0:00</span><span id="tot"></span></div></div>
<div class="ctl">${btn('repeat', 'Repetir', '', 'b dot')}${btn('prev', 'Anterior', ic('prev', 30))}<button class="orb" data-act="toggle" data-s="34"></button>${btn('next', 'Siguiente', ic('next', 30))}${btn('shuffle', 'Aleatorio', ic('shuffle', 23), 'b dot')}</div>
<div class="pbar"><button class="dev" data-act="devices" aria-label="Cambiar dónde suena">${ic('dev', 20)}<b id="devn">Elegir dispositivo</b></button>${btn('story', 'Compartir en stories', ic('share', 22))}${btn('queue', 'Ver la cola', ic('queue', 22))}</div></div></div>`, '', 'full');
    gestures($('.pl'));
  },
  lista(title, sub, tracks, saveName, img) {
    S.lists_.pl = { uris: tracks.map(t => t.uri) }; S.saveName = saveName; S.up = '#/';
    show(navBar() + cab(img || (tracks[0] ? cover(tracks[0], 300) : NOIMG), title, sub) + acts(saveName ? btn('saveMix', 'Guardar como playlist', ic('plus', 26)) : '') + (tracks.length ? tracks.map(t => song(t, 'pl')).join('') : '<p class="msg">Todavía no hay canciones aquí.</p>'), '');
    restore();
  },
  async mix(mid) {
    show('<p class="msg mid">Preparando tu mix…</p>', ''); const id = vid; let l;
    try { l = await mixes(); } catch (e) { if (id === vid) $('#view').innerHTML = navBar() + fail(e); return; }
    if (id !== vid) return; const m = l.find(x => x.id === mid); if (!m) return go('#/');
    V.lista(m.name, `${m.tracks.length} canciones: favoritas y nuevas. Cambia cada día.`, m.tracks, m.name, pic(m.images, 300));
  },
  async artista(aid) {
    show('<div style="height:180px"></div>' + LOAD, 'buscar'); const id = vid; S.lists_.pl = { uris: [] }; S.up = '#/buscar';
    try {
      const a = await get('/artists/' + encodeURIComponent(aid)); if (id !== vid) return;
      const name = a?.name || 'Artista', uri = 'spotify:artist:' + aid, is = t => t?.artists?.some(x => x.id === aid || x.name === name);
      $('#view').innerHTML = navBar(btn('mShare', 'Compartir', ic('share', 22), 'b', `data-uri="${esc(uri)}"`)) + cab('', name, 'Artista', bub(a?.images)) + acts(`<button class="cta" data-act="keep" data-uri="${esc(uri)}" style="width:auto;min-height:40px;margin:0;font-size:14px">Seguir</button>${btn('saveMix', 'Guardar como playlist', ic('plus', 26))}`) + `<h2 style="margin-top:14px">Populares</h2><div id="pop">${LOAD}</div><div id="discos"></div><div id="resto"></div>`;
      bubbles($('.cab')); keepCheck(uri); S.saveName = 'Mix ' + name;
      const albs = get(`/artists/${encodeURIComponent(aid)}/albums`, { include_groups: 'album,single', limit: 10 }).catch(() => null);
      const mine = (store.get('hist') || []).filter(x => (x.a || '').split(', ').includes(name)).map(toT).reverse(), pop = [];
      for (let o = 0; o < 30; o += 10) { const r = await get('/search', { q: `artist:"${name}"`, type: 'track', limit: 10, offset: o }).catch(() => null); if (id !== vid) return; pop.push(...(r?.tracks?.items || []).filter(is).map(slim)); if (!o) { $('#pop').innerHTML = pop.slice(0, 5).map((t, i) => song(t, 'pl', i + 1)).join('') || '<p class="msg">Spotify no ha devuelto canciones de este artista.</p>'; S.lists_.pl = { uris: pop.map(t => t.uri) }; paint(); } if (!r?.tracks?.next) break; }
      const al = [...new Map(((await albs)?.items || []).filter(Boolean).map(x => [norm(x.name), x])).values()]; if (id !== vid) return;
      if (al.length) $('#discos').innerHTML = `<h2>Discos y sencillos</h2><div class="row">${al.map(albA).join('')}</div>`;
      let disc = []; try { disc = shuffle(await artistTracks(aid), seeded(new Date().toDateString() + aid)); } catch {}
      if (id !== vid) return; const top = uniq(pop), l = uniq([...top.slice(0, 5), ...mine.slice(0, 15), ...top, ...disc]).slice(0, 80);
      S.lists_.pl = { uris: l.map(t => t.uri) }; if (l.length > 5) $('#resto').innerHTML = '<h2>Más canciones</h2>' + l.slice(5).map(t => song(t, 'pl')).join(''); paint(); restore();
    } catch (e) { if (id === vid) $('#view').innerHTML = navBar() + fail(e); }
  },
  coche() {
    show(`<div class="pl coche"><div class="ptop"><button class="b" data-act="close" aria-label="Salir del modo coche">${ic('down')}</button><b style="font-size:17px">Modo coche</b><span style="width:56px"></span></div>
<div id="nada" class="msg" style="margin:auto 0" hidden><h1 style="color:#fff">No suena nada</h1></div>
<div id="hay" style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:28px"><div class="stack" hidden></div><div class="tit" style="text-align:center"><h1 style="font-size:40px"></h1><p data-act="toArtist" style="font-size:22px"></p></div>
<div class="cbig">${btn('back', 'Anterior', ic('prev', 44))}<button class="orb" style="width:136px;height:136px" data-act="toggle" data-s="56"></button>${btn('next', 'Siguiente', ic('next', 44))}</div>
<div class="cbig">${btn('like', 'Me gusta', heart())}${btn('queue', 'Ver la cola', ic('queue', 30))}</div></div>
<div class="next" hidden><img alt=""><b></b></div><div class="prog" hidden><div id="seek"><input type="range"></div><span id="cur"></span><span id="tot"></span></div><b id="devn" hidden></b></div>`, '', 'full');
    gestures($('.pl')); paint(); awake();
  },
  async hora() {
    const { days } = hourMix(), p = parte(); let { l } = hourMix();
    if (l.length < 50) { show('<p class="msg mid">Preparando tu mix…</p>', ''); const id = vid; try { const ms = await mixes(), names = new Set(l.flatMap(t => t.artists.map(a => a.name))), all = ms.flatMap(m => m.tracks), r = seeded(new Date().toDateString() + p); l = uniq([...l, ...shuffle(all.filter(t => t.artists?.some(a => names.has(a.name))), r), ...shuffle(all, r)]).slice(0, 60); } catch {} if (id !== vid) return; }
    V.lista('Tu mix de la ' + p, days < 7 ? `Aprendiendo tus horas: llevo ${days} ${days === 1 ? 'día' : 'días'}. Mejora con el uso.` : 'Lo que sueles poner a esta hora.', l, 'Mix de la ' + p);
  },
  async descubrir() {
    const id = show(`<div class="disc"><div class="ptop"><button class="b" data-act="close" aria-label="Cerrar">${ic('down', 26)}</button><div style="flex:1;text-align:center;font-size:16px;font-weight:600">Descubrir</div><span id="dn" style="width:44px;text-align:center;font-size:14px;color:var(--soft)"></span></div><div id="dchips" class="chips"></div><div id="dz" class="dcard"><p class="msg">Buscando canciones nuevas…</p></div><div class="prog" id="dprog" hidden><div class="rng" id="seek"><i></i><u></u><input type="range" min="0" max="100" step="0.1" aria-label="Progreso de la canción"></div><div><span id="cur">0:00</span><span id="tot"></span></div></div><div class="dbtn" id="db" hidden>${btn('dNo', 'Pasar', ic('x', 28))}${btn('dQ', 'Añadir a la cola', ic('addq', 26))}<button class="orb" style="width:78px;height:78px" data-act="dPlay" aria-label="Escuchar">${ic('play', 32)}</button>${btn('dList', 'Añadir a una playlist', ic('plus', 28))}${btn('dYes', 'Guardar en me gusta', heart())}</div></div>`, '', 'full');
    let pool, ms; try { const seen = new Set(store.get('dseen') || []); ms = await mixes(); pool = shuffle(uniq(ms.filter(m => !S.dArt || m.artist === S.dArt).flatMap(m => m.fresh || [])).filter(t => !seen.has(t.uri)), Math.random); } catch (e) { if (id === vid) $('#dz').innerHTML = fail(e); return; }
    if (id === vid && $('#dchips')) $('#dchips').innerHTML = ['', ...ms.map(m => m.artist)].map(n => `<button data-act="dArt" data-n="${esc(n)}" aria-pressed="${S.dArt === n}">${n ? esc(n) : 'Todos'}</button>`).join('');
    if (id !== vid) return; S.dq = pool; S.dAuto = false; swipe($('#dz')); dNext();
  },
  conectar() {
    const has = store.get('client'), note = S.note;
    show(`<div class="con"><span class="bub f0" data-u="${DEMO_IMG[0]}"><img src="${DEMO_IMG[0]}" alt=""></span><h1>${has ? 'Conecta tu cuenta' : 'Prepara tu app'}</h1>${note ? `<p role="alert" style="color:#fff;margin-top:8px">${esc(note)}</p>` : ''}
${has ? `<p style="margin-top:8px">Entras en la web de Spotify. La contraseña la escribes allí, no aquí.</p><button class="cta orb" data-act="login">Conectar con Spotify</button><button class="cta" data-act="reset">Cambiar el Client ID</button>` : `<ol><li>Entra en <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">developer.spotify.com/dashboard</a> y pulsa Create app.</li><li>En Redirect URI pega esta dirección:<div class="uri"><code>${esc(REDIRECT)}</code><button data-act="copy">Copiar</button></div></li><li>Marca Web API, guarda y copia el Client ID aquí:</li></ol><form data-form="client"><label class="field"><input name="c" placeholder="Client ID" aria-label="Client ID" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button class="cta orb">Guardar y conectar</button></form>`}
<button class="cta" data-act="demo">Ver la demo</button></div>`, '', 'bare');
  }
};
A.close = () => { S.up = '#/'; A.goBack(); };
A.reset = () => { store.del('client'); V.conectar(); };
function carousel() {
  const c = $('.car'), bs = $$('button', c), n = bs.length, loop = n >= 5; let pos = Math.min(S.car || 0, n - 1), x0 = null, p0, moved = false, vx = 0, lx, lt;
  const wrap = d => loop ? ((d + n / 2) % n + n) % n - n / 2 : d;
  const draw = () => { const w = bs[0].offsetWidth; bs.forEach((b, i) => { const d = wrap(i - pos), a = Math.abs(d), g = Math.sign(d), e = Math.min(a, 1); b.style.transform = `translate3d(${g * w * (e * .72 + Math.max(0, a - 1) * .42)}px,0,${-150 * Math.min(a, 2)}px) rotateY(${-g * 46 * e}deg)`; b.style.zIndex = 50 - Math.round(a * 10); b.style.opacity = a > 2.2 ? 0 : 1; b.style.visibility = a > 2.6 ? 'hidden' : ''; }); const m = ((Math.round(pos) % n) + n) % n; const nm = $('.cname'), tx = bs[m].getAttribute('aria-label'); if (nm && nm.textContent !== tx) nm.textContent = tx; };
  const snap = t => { if (!loop) t = Math.max(0, Math.min(n - 1, t)); c.classList.add('snap'); pos = t; S.car = ((t % n) + n) % n; draw(); };
  c.onpointerdown = e => { x0 = lx = e.clientX; lt = e.timeStamp; p0 = pos; moved = false; vx = 0; };
  c.onpointermove = e => { if (x0 === null) return; const dx = e.clientX - x0; if (!moved && Math.abs(dx) < 7) return; if (!moved) { moved = true; c.classList.remove('snap'); try { c.setPointerCapture(e.pointerId); } catch {} } vx = (e.clientX - lx) / Math.max(1, e.timeStamp - lt); lx = e.clientX; lt = e.timeStamp; pos = p0 - dx / (bs[0].offsetWidth * .72); draw(); };
  c.onpointerup = c.onpointercancel = () => { if (x0 === null) return; x0 = null; if (moved) { let t = Math.round(pos - vx * .5); if (t === p0 && Math.abs(pos - p0) > .18) t += Math.sign(pos - p0); snap(t); setTimeout(() => moved = false, 50); } };
  c.onclick = e => { const b = e.target.closest('button'); if (!b || moved) return; const d = Math.round(wrap(bs.indexOf(b) - pos)); if (d) snap(pos + d); else go('#/playlist/' + b.dataset.id); };
  draw();
}


/* ---------- historial propio, mixes, descubrir, color y tarjeta ---------- */
const uniq = l => { const s = new Set(); return l.filter(t => t?.uri && !s.has(t.uri) && s.add(t.uri)); };
const slim = t => ({ uri: t.uri, name: t.name, artists: (t.artists || []).map(a => ({ id: a.id, name: a.name })), album: { ...(t.album?.id ? { id: t.album.id } : {}), images: [{ url: cover(t, 300), width: 300 }] }, duration_ms: t.duration_ms });
function seeded(str) { let a = 0; for (const c of str) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shuffle = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const toT = x => ({ type: 'track', uri: x.u, name: x.n, artists: (x.a || '').split(', ').map(name => ({ name })), album: { images: [{ url: x.i, width: 300 }] }, duration_ms: x.d });
async function syncHist() {
  try {
    const r = await get('/me/player/recently-played', { limit: 50 }), h = store.get('hist') || [], seen = new Set(h.map(x => x.t)); let add = 0;
    for (const i of r?.items || []) { const t = i.track, ts = Date.parse(i.played_at); if (!t?.uri || !ts || seen.has(ts)) continue; seen.add(ts); h.push({ t: ts, u: t.uri, n: t.name, a: who(t), i: cover(t, 300), d: t.duration_ms, c: i.context?.uri || '' }); add++; }
    if (add) { h.sort((a, b) => a.t - b.t); const cut = Date.now() - 120 * 864e5; store.set('hist', h.filter(x => x.t > cut).slice(-4000)); }
  } catch {}
}
const parte = (h = new Date().getHours()) => h < 6 ? 'madrugada' : h < 13 ? 'mañana' : h < 20 ? 'tarde' : 'noche';
function hourMix() {
  const h = store.get('hist') || [], H = new Date().getHours(), score = {}, info = {};
  h.forEach(x => { const d = Math.abs(new Date(x.t).getHours() - H), n = Math.min(d, 24 - d); if (n > 1) return; score[x.u] = (score[x.u] || 0) + (n ? 1 : 2); info[x.u] = x; });
  return { l: Object.keys(score).sort((a, b) => score[b] - score[a]).slice(0, 60).map(u => toT(info[u])), days: new Set(h.map(x => new Date(x.t).toDateString())).size };
}
async function artistTracks(id) {
  const al = [];
  for (const g of ['album,single', 'appears_on']) for (let off = 0; off < 20; off += 10) {
    const r = await get(`/artists/${encodeURIComponent(id)}/albums`, { include_groups: g, limit: 10, offset: off }).catch(() => null);
    al.push(...(r?.items || []).filter(Boolean)); if (!r?.next) break;
  }
  if (!al.length) return [];
  const full = [];
  for (let i = 0; i < al.length; i += 20) { const part = al.slice(i, i + 20); try { full.push(...((await get('/albums', { ids: part.map(x => x.id).join(',') }))?.albums || [])); } catch { full.push(...await Promise.all(part.slice(0, 6).map(x => get('/albums/' + encodeURIComponent(x.id)).catch(() => null)))); } }
  return full.filter(Boolean).flatMap(ab => (ab.tracks?.items || []).filter(t => t?.uri && t.artists?.some(x => x.id === id)).map(t => slim({ ...t, album: { id: ab.id, images: ab.images } })));
}
let mixP = null;
function mixes() {
  const day = new Date().toDateString(), c = store.get('mixes2');
  if (c?.day === day && c.l?.length) return Promise.resolve(c.l);
  return mixP ||= (async () => {
    const [arts, ...tops] = await Promise.all([get('/me/top/artists', { limit: 6, time_range: 'medium_term' }), ...['short_term', 'medium_term', 'long_term'].map(r => get('/me/top/tracks', { limit: 50, time_range: r }).catch(() => null))]);
    const mine = uniq([...tops.flatMap(x => x?.items || []), ...(store.get('hist') || []).map(toT)]), known = new Set(mine.map(t => t.uri)), out = []; let bad = false;
    for (const a of (arts?.items || []).filter(Boolean)) {
      const r = seeded(day + a.id), fav = shuffle(mine.filter(t => t.artists?.some(x => x.name === a.name)), r).slice(0, 25).map(slim);
      let fresh = []; try { fresh = shuffle(uniq(await artistTracks(a.id)).filter(t => !known.has(t.uri)), r).slice(0, 70); } catch {} if (!fresh.length || Date.now() < S.blocked) bad = true;
      const l = []; for (let i = 0; l.length < 60 && (fav[i] || fresh[i] || i < 70); i++) { if (fav[i]) l.push(fav[i]); if (fresh[i] && l.length < 60) l.push(fresh[i]); }
      if (l.length >= 5) out.push({ id: 'mix-' + a.id, name: 'Mix ' + a.name, artist: a.name, images: (a.images || []).slice(-2), tracks: l, fresh });
    }
    if (out.length && !bad) store.set('mixes2', { day, l: out });
    return out;
  })().finally(() => mixP = null);
}
function extras() {
  const hm = hourMix(), ld = '<div class="load"></div>'.repeat(3);
  return `<div class="tiles">${hm.l.length >= 3 ? `<a class="tile" href="#/hora"><img class="cov" src="${esc(cover(hm.l[0], 300))}" alt="">Tu mix de la ${parte()}</a>` : `<a class="tile" href="#/playlist/megusta"><img class="cov" src="${LIKED.images[0].url}" alt="">Tus me gusta</a>`}<a class="tile" href="#/descubrir"><span>${ic('spark', 24)}</span>Descubrir</a></div>
<h2>Volver a escuchar</h2><div class="row" id="recent">${ld}</div><h2>Tus mixes</h2><div class="row" id="mixes">${ld}</div>`;
}
async function mixRow() { const l = await mixes(); return l.length ? l.map(m => tileA('#/mix/' + encodeURIComponent(m.id), pic(m.images, 300), m.artist, '')).join('') : '<p class="msg" style="width:100%">Escucha un poco más y aparecerán tus mixes.</p>'; }
async function weekStats() {
  const h = store.get('hist') || [], days = new Set(h.map(x => new Date(x.t).toDateString())), d = new Date();
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  let streak = 0; while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }
  const wk = h.filter(x => x.t > Date.now() - 7 * 864e5), cnt = {}; wk.forEach(x => cnt[x.u] = (cnt[x.u] || 0) + 1);
  const tu = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], top = tu && cnt[tu] > 1 ? wk.find(x => x.u === tu) : null, mins = Math.round(wk.reduce((s, x) => s + (x.d || 0), 0) / 60000);
  const [lt, st] = await Promise.all([get('/me/top/artists', { limit: 50, time_range: 'long_term' }), get('/me/top/artists', { limit: 50, time_range: 'short_term' })]);
  const now = new Set((st?.items || []).map(a => a?.id)), miss = (lt?.items || []).filter(a => a && !now.has(a.id)).slice(0, 8);
  return `<h2>Tu semana</h2><div class="stats2">${stat(mins.toLocaleString('es-ES'), 'minutos en 7 días')}${stat(streak, (streak === 1 ? 'día seguido' : 'días seguidos') + ' escuchando')}</div>`
    + (top ? `<button class="card" data-act="hsong" data-uri="${esc(top.u)}" style="margin-top:18px" aria-label="Poner ${esc(top.n)}"><img class="cov" src="${esc(top.i)}" alt=""><span class="two"><b>${esc(top.n)}</b><i>La más repetida · ${cnt[tu]} veces</i></span>${ic('play', 22)}</button>` : '')
    + (miss.length ? `<h2>Los echas de menos</h2><div class="arts">${miss.map(bubA).join('')}</div>` : '')
    + (days.size < 14 ? `<p class="msg" style="font-size:14px">Se cuenta desde que usas la app (${days.size} ${days.size === 1 ? 'día' : 'días'}). Ábrela a diario para no perder canciones.</p>` : '');
}
function dTake(dir) {
  const t = S.dq?.shift(); if (!t) return null; const s = store.get('dseen') || []; s.push(t.uri); store.set('dseen', s.slice(-3000));
  const z = $('#dz'); if (z) { z.classList.add('fly'); z.style.transform = `translateX(${dir * 130}%) rotate(${dir * 16}deg)`; z.style.opacity = 0; setTimeout(dNext, 320); }
  return t;
}
function dNext() {
  const z = $('#dz'); if (!z) return; const t = S.dq?.[0];
  $('#dn').textContent = S.dq?.length ? S.dq.length : ''; $('#dn').setAttribute('aria-label', (S.dq?.length || 0) + ' por ver'); if (S.dq?.length && !store.get('dhint')) { store.set('dhint', 1); toast('Desliza a la derecha para guardar, a la izquierda para pasar'); }
  z.classList.remove('fly'); z.style.transform = ''; z.style.opacity = '';
  if (!t) { $('#db').hidden = true; $('#dprog').hidden = true; z.innerHTML = '<div class="msg"><h1 style="color:#fff;margin-bottom:10px">Ya lo has visto todo</h1>Mañana habrá canciones nuevas.</div>'; return; }
  $('#db').hidden = false; $('#dprog').hidden = false; tick(); if (S.p?.item?.uri !== t.uri) { setRange('#seek', 0); $('#cur').textContent = '0:00'; $('#tot').textContent = mmss(t.duration_ms); $('#seek input').disabled = true; }
  z.innerHTML = `<span class="stamp yes" aria-hidden="true">GUARDAR</span><span class="stamp no" aria-hidden="true">PASAR</span><div class="slab"><img src="${esc(cover(t, 600))}" alt="Portada de ${esc(t.name)}" draggable="false"></div><div class="tit"><h1>${esc(t.name)}</h1><p>${esc(who(t))}</p></div>`;
  z.animate?.([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
  if (S.dAuto) playUris([t.uri], t.uri).catch(explain);
  paint();
}
function swipe(z) {
  let x0 = null, dx = 0, id;
  z.onpointerdown = e => { if (!S.dq?.length) return; x0 = e.clientX; dx = 0; id = e.pointerId; };
  z.onpointermove = e => { if (x0 === null || e.pointerId !== id) return; dx = e.clientX - x0; if (Math.abs(dx) < 6) return; try { z.setPointerCapture(id); } catch {} z.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; $('.stamp.yes', z).style.opacity = Math.max(0, Math.min(1, dx / 110)); $('.stamp.no', z).style.opacity = Math.max(0, Math.min(1, -dx / 110)); };
  z.onpointerup = z.onpointercancel = () => { if (x0 === null) return; x0 = null; if (dx > 110) A.dYes(); else if (dx < -110) A.dNo(); else { z.classList.add('fly'); z.style.transform = ''; $$('.stamp', z).forEach(s => s.style.opacity = 0); } };
}
let tintUri = '';
function tint(t) {
  const im = new Image(); im.crossOrigin = 'anonymous';
  im.onload = () => {
    S.img = { uri: t.uri, im };
    try {
      const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 24, 24);
      const d = x.getImageData(0, 0, 24, 24).data, B2 = {};
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dd = mx - mn;
        if (l < .12 || l > .9 || dd < .08) continue;
        const s = dd / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h = (h * 60 + 360) % 360;
        const k = Math.round(h / 30) % 12, w = s * s * (1 - Math.abs(l - .5)); B2[k] ||= { w: 0, h: 0 }; B2[k].w += w; B2[k].h += h * w;
      }
      const best = Object.values(B2).sort((a, b) => b.w - a.w)[0], app = $('#app');
      if (!best || best.w < .4) { ['--c1', '--c2', '--ink'].forEach(k => app.style.removeProperty(k)); return; }
      const h = Math.round(best.h / best.w); app.style.setProperty('--c1', `hsl(${h} 82% ${h > 40 && h < 200 ? 50 : 57}%)`); app.style.setProperty('--c2', `hsl(${(h < 75 ? h - 24 + 360 : h + 22) % 360} 72% 26% / .8)`); app.style.setProperty('--ink', h > 18 && h < 200 ? '#140c08' : '#fff');
    } catch {}
  };
  im.src = cover(t, 640);
}
function rr(x, X, Y, W, H, R) { x.beginPath(); x.roundRect ? x.roundRect(X, Y, W, H, R) : x.rect(X, Y, W, H); }
function story() {
  const t = S.p?.item; if (!t) return toast('No suena nada ahora mismo.');
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const cs = getComputedStyle($('#app')), c1 = cs.getPropertyValue('--c1').trim() || '#ff2f4e', c2 = cs.getPropertyValue('--c2').trim() || 'rgba(150,20,90,.7)';
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  let g = x.createRadialGradient(W / 2, H + 300, 0, W / 2, H + 300, 1250); [[0, '#fff2ea'], [.16, '#ffb08a'], [.34, c1], [.52, c2], [.72, 'rgba(0,0,0,0)']].forEach(([o, k]) => g.addColorStop(o, k)); x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(W, 0, 0, W, 0, 900); g.addColorStop(0, c2); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const wg = x.createLinearGradient(140, 0, 940, 0); [[0, '#7a4dff'], [.35, '#ff4d7a'], [.65, '#ff9a6b'], [1, '#ffd9c2']].forEach(([o, k]) => wg.addColorStop(o, k)); x.strokeStyle = wg; x.lineWidth = 2.4;
  for (let k = 0; k < 26; k++) { const u = k / 25; x.globalAlpha = .25 + .6 * Math.sin(Math.PI * u); x.beginPath(); for (let j = 0; j <= 60; j++) { const v = j / 60, e = Math.sin(Math.PI * Math.min(1, Math.max(0, v * 1.06 - .03))) ** .7, y = (.5 + e * (.3 * Math.sin(5.2 * v + 2 + u * 2.5) + .17 * Math.sin(9.7 * v - 1.1 + u * 3.7) * (.4 + u)) * (.35 + .75 * Math.sin(Math.PI * u + .35))) * 260; x[j ? 'lineTo' : 'moveTo'](140 + v * 800, 150 + y); } x.stroke(); }
  x.globalAlpha = 1;
  const S0 = 760, X = (W - S0) / 2, Y = 480;
  x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 80; x.shadowOffsetY = 40; rr(x, X - 28, Y - 28, S0 + 56, S0 + 56, 150); x.fillStyle = 'rgba(255,200,190,.22)'; x.fill(); x.restore();
  rr(x, X - 28, Y - 28, S0 + 56, S0 + 56, 150); x.strokeStyle = 'rgba(255,240,235,.75)'; x.lineWidth = 3; x.stroke();
  x.save(); rr(x, X, Y, S0, S0, 120); x.clip();
  const ready = S.img?.uri === t.uri && S.img.im.complete; if (ready) x.drawImage(S.img.im, X, Y, S0, S0); else { x.fillStyle = c1; x.fillRect(X, Y, S0, S0); }
  const sh = x.createLinearGradient(X, Y, X + S0, Y + S0); sh.addColorStop(0, 'rgba(255,255,255,.3)'); sh.addColorStop(.25, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(X, Y, S0, S0); x.restore();
  const fit = (s, size, w) => { x.font = size; if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };
  x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(fit(t.name, '700 88px Figtree, sans-serif', 940), W / 2, Y + S0 + 190);
  x.fillStyle = 'rgba(255,240,236,.85)'; x.fillText(fit(who(t), '500 50px Figtree, sans-serif', 900), W / 2, Y + S0 + 265);
  x.font = '600 36px Figtree, sans-serif'; x.fillStyle = 'rgba(40,4,20,.85)'; x.fillText('Escuchando en Resplandor', W / 2, H - 150);
  let f = null;
  try { const u = c.toDataURL('image/png'), bin = atob(u.split(',')[1]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); f = new File([a], 'resplandor.png', { type: 'image/png' }); S.storyFile = f;
    if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(e => { if (e.name !== 'AbortError') showCard(u, t); });
    showCard(u, t);
  } catch { toast('Spotify no deja usar esta portada en la imagen.'); }
}
function showCard(u, t) { sheet(`<h2>Tu tarjeta</h2><p>Mantén pulsada la imagen para guardarla.</p><img src="${u}" alt="Tarjeta de ${esc(t.name)}" style="display:block;width:70%;margin:6px auto 0;border-radius:22px">${navigator.canShare ? '<button class="cta orb" data-act="shareFile">Compartir</button>' : ''}`); }

/* ---------- rutas y arranque ---------- */
function go(h) { if (location.hash === h) route(); else location.hash = h; }
let prevHash = '', popped = false; S.depth = 0; S.sc = {}; history.scrollRestoration = 'manual';
window.addEventListener('popstate', () => { popped = true; });
function restore() { const y = S.back2; if (!y) return; let k = 0; const id = vid, v = $('#view'), f = () => { if (id !== vid || S.back2 !== y) return; v.scrollTop = y; if (v.scrollTop < y - 4 && k++ < 25) setTimeout(f, 120); else S.back2 = 0; }; f(); }
function route() {
  const h = location.hash || '#/', [, v, arg] = h.split('/');
  shut(); $('#view').onscroll = null; const old = history.state?.d;
  if (prevHash && prevHash !== h) S.sc[prevHash] = S.y || 0;
  if (old == null) { S.depth = prevHash ? S.depth + 1 : 0; history.replaceState({ d: S.depth }, ''); S.back2 = 0; } else { S.back2 = prevHash && old < S.depth ? S.sc[h] || 0 : 0; S.depth = old; } S.y = S.back2;
  if (!S.demo && !store.get('tok')) return V.conectar();
  prevHash = h; awake();
  if (v === 'playlist' && arg) V.playlist(decodeURIComponent(arg)); else if (v === 'mix' && arg) V.mix(decodeURIComponent(arg)); else if (v === 'artista' && arg) V.artista(decodeURIComponent(arg)); else if (v === 'album' && arg) V.album(decodeURIComponent(arg)); else if (v === 'conectar') go('#/'); else (V[{ '': 'inicio' }[v ?? ''] || v] || V.inicio)();
  restore();
}
async function start() {
  S.me = null; S.lists = null; lastUri = '';
  if (location.hash && !/^#\/(conectar)?$/.test(location.hash)) route(); else if (location.hash === '#/') route(); else go('#/');
  try { S.me = await get('/me'); const p = $('#hi'); if (p && S.me?.display_name) p.textContent = p.dataset.hi + ', ' + S.me.display_name.split(' ')[0]; } catch (e) { if (e.status === 403) toast('Esta cuenta no tiene acceso a la app. Añádela en User Management, en el panel de Spotify.'); else explain(e); }
  poll(true); syncHist();
}
let last = 0, lastHist = Date.now();
setInterval(() => {
  if (document.hidden || (!S.demo && !store.get('tok'))) return; tick(); sleepCheck();
  const every = location.hash === '#/player' ? 5000 : S.p?.is_playing ? 10000 : 20000;
  if (Date.now() - last > every) { last = Date.now(); poll(); }
  if (Date.now() - lastHist > 600000) { lastHist = Date.now(); syncHist(); }
}, 500);
document.addEventListener('visibilitychange', () => { if (!document.hidden && (S.demo || store.get('tok'))) { last = Date.now(); awake(); if (S.pend) resume(); else poll(); if (Date.now() - lastHist > 600000) { lastHist = Date.now(); syncHist(); } } });
$('#view').addEventListener('scroll', () => { S.y = $('#view').scrollTop; }, { passive: true });
window.addEventListener('hashchange', route);
$('dialog').addEventListener('click', e => { if (e.target === e.currentTarget) shut(); });
$('.dock').innerHTML = DOCK.map(([h, i, t]) => `<a href="#/${h}" data-t="${h}">${ic(i, 23)}${t}</a>`).join('') + `<button data-act="shuffle" aria-label="Aleatorio">${ic('shuffle', 23)}Aleatorio</button>`;
document.fonts?.load('700 80px Figtree');

/* ---------- demo ---------- */
const DEMO_IMG = __DEMO__;
const D = (() => {
  const im = i => [{ url: DEMO_IMG[i % DEMO_IMG.length], width: 320 }];
  const T = [['Ultima Cena', 'Hades66', 180, 0], ['EL CHACAL', 'Mora', 197, 1], ['SETEADORA', 'LAJA', 137, 2], ['CLIMA', 'Dei V', 164, 3], ['SRT', 'Clarent', 135, 4], ['BALCONCITO', 'Blessd', 301, 5], ['Piso 30', 'Clarent', 190, 2], ['Velitas', 'Darell', 200, 3]].map(([name, a, d, i], k) => ({ type: 'track', uri: 'spotify:track:demo' + k, name, artists: [{ name: a }], duration_ms: d * 1000, album: { images: im(i) } }));
  const L = ['Gym', 'Estudiar', 'Coche', 'Noche', 'Trap 2016'].map((name, i) => ({ id: 'd' + i, uri: 'spotify:playlist:d' + i, name, owner: { id: 'demo' }, images: im(i + 1), items: { total: T.length } }));
  const R = ['Luar La L', 'Hades66', 'Clarent', 'ROA', 'Blessd'].map((name, i) => ({ id: 'ar' + i, name, images: im([1, 2, 0, 3, 4][i]) }));
  return { T, L, R, st: { i: 0, on: true, ms: 72000, at: Date.now(), sh: true, vol: 64, extra: [] } };
})();
async function demo(m, path, q, body) {
  await wait(60); const s = D.st, n = D.T.length, ms = () => s.ms + (s.on ? Date.now() - s.at : 0), set = (i, v = 0) => { s.i = (i + n) % n; s.ms = v; s.at = Date.now(); };
  if (ms() > D.T[s.i].duration_ms) set(s.i + 1);
  if (path === '/me') return { id: 'demo', display_name: 'Xavi' };
  if (path === '/me/player' && m === 'GET') return { item: D.T[s.i], is_playing: s.on, progress_ms: ms(), shuffle_state: s.sh, repeat_state: s.rp || 'off', device: { id: 'x', name: 'Demo', volume_percent: s.vol, supports_volume: true } };
  if (path === '/me/player/queue') { if (m === 'POST') { s.extra.push(D.T.find(t => t.uri === q.uri)); return null; } return { queue: [...s.extra, ...[1, 2, 3, 4, 5].map(k => D.T[(s.i + k) % n])] }; }
  if (path === '/me/player/devices') return { devices: [{ id: 'x', name: 'iPhone (demo)', type: 'Smartphone', is_active: true }] };
  if (path === '/me/player/next') { const e = s.extra.shift(); set(e ? D.T.indexOf(e) : s.i + 1); s.on = true; }
  if (path === '/me/player/previous') set(s.i - 1);
  if (path === '/me/player/pause') { s.ms = ms(); s.on = false; }
  if (path === '/me/player/play') { if (body?.offset) { let k = D.T.findIndex(t => t.uri === body.offset.uri); if (k < 0) { const f = (store.get('mixes2')?.l || []).flatMap(m => [...m.tracks, ...m.fresh]).find(t => t.uri === body.offset.uri); if (f) { D.T.splice(s.i + 1, 0, f); k = s.i + 1; } } set(Math.max(0, k)); } else if (body) set(0); s.at = Date.now(); s.on = true; }
  if (path === '/me/player/seek') { s.ms = q.position_ms; s.at = Date.now(); }
  if (path === '/me/player/shuffle') s.sh = q.state;
  if (path === '/me/player/repeat') s.rp = q.state;
  if (path === '/me/following') return { artists: { items: D.R } };
  const dAlb = k => ({ id: 'al-ar' + k, uri: 'spotify:album:al-ar' + k, name: ['Noche Fría', 'Sin Señal', 'Calle 8', 'Luces', 'Otra Vez'][k], album_type: k % 2 ? 'single' : 'album', release_date: '202' + (6 - k), artists: [{ id: 'ar' + k, name: D.R[k].name }], images: [{ url: DEMO_IMG[(k + 2) % DEMO_IMG.length], width: 320 }], tracks: { items: ['Noche Fría', 'Sin Señal', 'Otra Vez', 'Luces', 'Fuego Lento', 'Calle 8'].map((name, j) => ({ uri: `spotify:track:f${k}${j}`, name, artists: [{ id: 'ar' + k, name: D.R[k].name }], duration_ms: 170000 + j * 9000 })) } });
  if (path === '/me/albums') return { items: [0, 1, 2].map(k => ({ album: dAlb(k) })) };
  let da = path.match(/^\/albums\/al-ar(\d)$/); if (da) return dAlb(+da[1]);
  if ((da = path.match(/^\/tracks\/f(\d)/))) return { album: dAlb(+da[1]) };
  if (path.startsWith('/tracks/')) return { album: dAlb(D.T.findIndex(t => t.uri.endsWith(':' + path.slice(8))) % 5) };
  if (path.startsWith('/playlists/') && m === 'DELETE') return null;
  if (path === '/me/playlists') { if (m === 'POST') { D.L.push({ id: 'n' + D.L.length, name: body.name, owner: { id: 'demo' }, images: [], items: { total: 0 } }); return { id: 'n' + (D.L.length - 1) }; } return { items: [...D.L] }; }
  if (path === '/me/library/contains') return [false];
  if (path === '/me/library' || path === '/me/player') return null;
  if (path === '/me/tracks' || /items$/.test(path) && m === 'GET') return { items: D.T.map(item => ({ item })) };
  if (path === '/me/top/artists') return { items: q.limit === 50 && q.time_range === 'short_term' ? D.R.slice(0, 3) : D.R };
  if (/^\/artists\/[\w-]+$/.test(path)) return D.R.find(x => '/artists/' + x.id === path) || null;
  let mm = path.match(/^\/artists\/(\w+)\/albums$/); if (mm) return { items: [dAlb(+mm[1].slice(2))] };
  if (path === '/albums') return { albums: q.ids.split(',').map(id => { const a = D.R.find(x => 'al-' + x.id === id); const k = D.R.indexOf(a); return { id, images: [{ url: DEMO_IMG[(k + 2) % DEMO_IMG.length], width: 320 }], tracks: { items: ['Noche Fría', 'Sin Señal', 'Otra Vez', 'Luces', 'Fuego Lento', 'Calle 8'].map((name, j) => ({ uri: `spotify:track:f${k}${j}`, name, artists: [{ id: a.id, name: a.name }], duration_ms: 170000 + j * 9000 })) } }; }) };
  if (path === '/me/top/tracks') return { items: D.T };
  if (path === '/me/player/recently-played') return { items: [...D.T, ...D.T, ...D.T].map((track, k) => ({ track, played_at: new Date(Date.now() - k * 5.3 * 36e5).toISOString() })) };
  if (path === '/search') { const k = q.q.toLowerCase().replace(/^artist:"(.*)"$/, '$1'); const all = (q.type || '').includes('artist'), as = D.R.filter(a => a.name.toLowerCase().includes(k)); return { tracks: { items: D.T.filter(t => (t.name + ' ' + who(t)).toLowerCase().includes(k)) }, ...(all ? { artists: { items: as }, albums: { items: as.map(a => dAlb(D.R.indexOf(a))) }, best_match: { items: as[0] ? [{ ...as[0], type: 'artist' }] : [] } } : {}) }; }
  return null;
}

(async () => { await comeBack(); if (store.get('tok')) start(); else { if (location.hash && location.hash !== '#/') history.replaceState(null, '', '#/'); route(); } })();
