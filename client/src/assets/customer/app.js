'use strict';
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const state = {
  user: null,
  vehicles: [],
  currency: 'BDT',
  dates: null,
  view: 'fleet',
  authMode: 'login',
  pending: null,
  booking: null,
  request: 0,
};
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
  );
const car = `<svg viewBox="0 0 220 100" aria-hidden="true"><path d="M8 67 14 48 47 41 77 15 135 15 165 41 196 50 212 68 212 82 8 82Z" fill="currentColor"/><path d="M59 40 83 22 108 22 108 40Z M117 22 132 22 153 40 117 40Z" fill="#d3e2d2"/><circle cx="51" cy="80" r="16" fill="#24372d" stroke="#f6f7f2" stroke-width="4"/><circle cx="170" cy="80" r="16" fill="#24372d" stroke="#f6f7f2" stroke-width="4"/></svg>`;
function day(offset = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}
function rentalDays(a, b) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
}
function money(v) {
  return `${state.currency} ${Number(v || 0).toLocaleString('en', { maximumFractionDigits: 2 })}`;
}
async function api(resource, method = 'GET', data) {
  const response = await fetch('/api/customer/' + resource, {
    method,
    credentials: 'same-origin',
    headers: data === undefined ? {} : { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const result = await response.json().catch(() => ({ error: 'Unexpected server response' }));
  if (!response.ok) {
    const e = new Error(result.error || 'Request failed');
    e.status = response.status;
    throw e;
  }
  return result;
}
function data(form) {
  return Object.fromEntries(new FormData(form));
}
let toastTimer;
function toast(message, error = false) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.toggle('error', error);
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 4200);
}
function setUser(user) {
  state.user = user;
  if (!user) {
    $('#profile-form').reset();
    $('#password-form').reset();
    $('#booking-list').replaceChildren();
  }
  $('#auth-nav').hidden = !!user;
  $('#logout').hidden = !user;
  $('#profile-nav').hidden = !user;
}
function datesFromInput() {
  const a = $('#search-form [name=start]').value,
    b = $('#search-form [name=end]').value,
    days = rentalDays(a, b);
  if (!a || !b || a < day() || !Number.isFinite(days) || days < 1 || days > 365)
    throw new Error('Choose a valid pickup and return date (1 to 365 days).');
  return { start: a, end: b, days };
}
const saved = new Set();
try {
  for (const id of JSON.parse(localStorage.getItem('rf:saved') || '[]'))
    if (Number.isInteger(id)) saved.add(id);
} catch {}
let onlySaved = false;
const grid = $('#vehicles'),
  searchForm = $('#search-form');
function card(v, i) {
  const title = esc(v.make + ' ' + v.model),
    selected = saved.has(v.id),
    days = state.dates.days;
  const src =
    '/api/customer/vehicles/' +
    Number(v.id) +
    '/image?v=' +
    encodeURIComponent(v.photo_version || 'original');
  return `<article class="vehicle"><div class="vehicle-art">
 ${car}${v.has_image ? `<img class="fleet-photo" src="${esc(src)}" alt="${title}" loading="${i < 3 ? 'eager' : 'lazy'}" fetchpriority="${i < 3 ? 'high' : 'auto'}" decoding="async">` : ''}
 <span class="vehicle-type">${esc(v.category)}</span>
 <button class="favorite" aria-label="Save ${title}" data-save="${v.id}" aria-pressed="${selected}">${$('#saved svg').outerHTML}</button></div>
 <div class="vehicle-body"><h3>${title} <small>${esc(v.year)}</small></h3>
 <p>${days} ${days === 1 ? 'day' : 'days'} · ${esc(money(v.daily_rate * days))} estimated total</p>
 <div class="vehicle-foot"><div class="price"><b>${esc(money(v.daily_rate))}</b><small>per day</small></div><button class="btn dark" data-book="${v.id}">Book now ↗</button></div></div></article>`;
}
grid.addEventListener(
  'error',
  (e) => {
    if (e.target.matches('img')) e.target.remove();
  },
  true,
);
function syncTabs() {
  $('#saved').setAttribute('aria-pressed', String(onlySaved && state.view === 'fleet'));
  for (const el of $$('nav [data-view]'))
    el.setAttribute(
      'aria-current',
      el.dataset.view === state.view && !(onlySaved && state.view === 'fleet') ? 'page' : 'false',
    );
}
function renderFleet() {
  syncTabs();
  $('#fleet-title').textContent = onlySaved ? 'Saved vehicles' : 'Available vehicles';
  const query = $('#query').value.trim().toLowerCase(),
    category = $('#category').value,
    sort = $('#sort').value;
  $('#clear').hidden = !(query || category || sort || onlySaved);
  if (!state.dates) return;
  const items = state.vehicles.filter(
    (v) =>
      (!onlySaved || saved.has(v.id)) &&
      (!category || v.category === category) &&
      `${v.make} ${v.model} ${v.year} ${v.category}`.toLowerCase().includes(query),
  );
  if (sort)
    items.sort((a, b) =>
      sort === 'year'
        ? b.year - a.year
        : sort === 'low'
          ? a.daily_rate - b.daily_rate
          : b.daily_rate - a.daily_rate,
    );
  const fmt = (d) =>
    new Date(d + 'T00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  $('#fleet-summary').textContent =
    `${items.length} ${items.length === 1 ? 'vehicle' : 'vehicles'} · ${fmt(state.dates.start)} – ${fmt(state.dates.end)}`;
  grid.innerHTML = items.length
    ? items.map(card).join('')
    : `<div class="empty"><h3>${onlySaved && !saved.size ? 'No saved vehicles yet' : 'No vehicles match this search'}</h3><p>${onlySaved && !saved.size ? 'Tap the heart on a vehicle to save it on this browser.' : 'Try different dates or clear your filters.'}</p><button class="btn outline" data-reset>${onlySaved || query || category ? 'Show all vehicles' : 'Change dates'}</button></div>`;
}
function resetFilters() {
  onlySaved = false;
  for (const k of ['#query', '#category', '#sort']) $(k).value = '';
  renderFleet();
}
$('#clear').onclick = resetFilters;
$('#sort').onchange = renderFleet;
$('#saved').onclick = () => {
  onlySaved = state.view !== 'fleet' || !onlySaved;
  if (state.view !== 'fleet') {
    setView('fleet');
    loadFleet();
  }
  renderFleet();
  $('#fleet').scrollIntoView();
};
grid.addEventListener('click', (e) => {
  if (e.target.closest('[data-retry]')) return loadFleet();
  if (e.target.closest('[data-reset]')) {
    if (!onlySaved && !$('#query').value && !$('#category').value) searchForm.elements.start.focus();
    return resetFilters();
  }
  const btn = e.target.closest('[data-save]');
  if (!btn) return;
  const id = Number(btn.dataset.save);
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  try {
    localStorage.setItem('rf:saved', JSON.stringify([...saved]));
  } catch {
    toast('Saved changes will only last until you reload.');
  }
  btn.setAttribute('aria-pressed', String(saved.has(id)));
  if (onlySaved) renderFleet();
});
async function loadFleet() {
  let d;
  try {
    d = datesFromInput();
  } catch (e) {
    toast(e.message, true);
    return;
  }
  const req = ++state.request;
  state.dates = null;
  state.vehicles = [];
  renderFleet();
  grid.setAttribute('aria-busy', 'true');
  $('#fleet-summary').textContent = 'Checking availability…';
  grid.innerHTML = '<div class="skeleton" aria-hidden="true"></div>'.repeat(3);
  try {
    const r = await api(`vehicles?start=${d.start}&end=${d.end}`);
    if (req !== state.request) return;
    state.dates = d;
    state.vehicles = r.items;
    state.currency = r.currency;
    if (r.company) $('#company').textContent = r.company;
    $('#contact').textContent = [r.phone, r.address].filter(Boolean).join(' · ');
    const selected = $('#category').value;
    const categories = [...new Set(r.items.map((x) => x.category))].sort();
    $('#category').replaceChildren(
      new Option('All categories', ''),
      ...categories.map((x) => new Option(x, x)),
    );
    if (categories.includes(selected)) $('#category').value = selected;
    renderFleet();
  } catch (e) {
    if (req !== state.request) return;
    state.vehicles = [];
    state.dates = null;
    $('#fleet-summary').textContent = 'Availability unavailable';
    grid.innerHTML =
      '<div class="empty">Could not load vehicles. <button class="btn outline" data-retry>Try again</button></div>';
    toast(e.message, true);
  } finally {
    if (req === state.request) grid.removeAttribute('aria-busy');
  }
}
$('.reveal').onclick = (e) => {
  const input = $('#auth-password');
  input.type = input.type === 'password' ? 'text' : 'password';
  e.target.textContent = input.type === 'password' ? 'Show password' : 'Hide password';
};
function setView(view) {
  state.view = view;
  syncTabs();
  for (const v of ['fleet', 'bookings', 'profile']) $(`#${v}-view`).hidden = v !== view;
  window.scrollTo(0, 0);
}
async function navigate(view) {
  if (view === 'fleet') {
    onlySaved = false;
    setView(view);
    loadFleet();
    return;
  }
  if (!state.user) await sessionReady;
  if (!state.user) {
    state.pending = { view };
    openAuth();
    return;
  }
  setView(view);
  if (view === 'bookings') await loadBookings();
  else if (view === 'profile') {
    for (const k of ['name', 'email', 'phone', 'address'])
      $('#profile-form').elements[k].value = state.user[k] || '';
  }
}
function openAuth() {
  $('#auth-password').type = 'password';
  $('.reveal').textContent = 'Show password';
  setMode('login');
  $('#auth-message').textContent = '';
  if (!$('#auth-dialog').open) $('#auth-dialog').showModal();
}
function setMode(mode) {
  state.authMode = mode;
  const signup = mode === 'signup';
  $('#auth-title').textContent = signup ? 'Create your account' : 'Welcome back';
  $('#auth-submit').textContent = signup ? 'Create account' : 'Sign in';
  $$('[data-mode]').forEach((el) => el.classList.toggle('selected', el.dataset.mode === mode));
  $$('[data-signup]').forEach((el) => {
    el.hidden = !signup;
    el.querySelector('input').required = signup && el.querySelector('input').name !== 'address';
  });
  $('[data-signup-hint]').hidden = !signup;
  const pass = $('#auth-password');
  pass.minLength = signup ? 10 : 0;
  pass.autocomplete = signup ? 'new-password' : 'current-password';
  $('#auth-message').textContent = '';
}
async function startBooking(id) {
  if (!state.user) await sessionReady;
  if (!state.user) {
    state.pending = { id };
    openAuth();
    return;
  }
  let d;
  try {
    d = datesFromInput();
  } catch (e) {
    toast(e.message, true);
    return;
  }
  if (!state.dates || d.start !== state.dates.start || d.end !== state.dates.end) {
    await loadFleet();
  }
  const vehicle = state.vehicles.find((v) => v.id === id);
  if (!vehicle || !state.dates || d.start !== state.dates.start || d.end !== state.dates.end) {
    toast('Vehicle is no longer available. Choose another vehicle.', true);
    return;
  }
  state.booking = { vehicle, dates: d };
  $('#booking-form').reset();
  $('#booking-message').textContent = '';
  $('#booking-detail').innerHTML =
    `<h3>${esc(vehicle.make)} ${esc(vehicle.model)}</h3><p>${esc(d.start)} → ${esc(d.end)}</p><p>${d.days} ${d.days === 1 ? 'rental day' : 'rental days'} × ${esc(money(vehicle.daily_rate))}</p><p><strong>Estimated total: ${esc(money(vehicle.daily_rate * d.days))}</strong></p>`;
  $('#booking-dialog').showModal();
}
async function loadBookings() {
  const list = $('#booking-list');
  list.innerHTML = '<div class="empty">Loading bookings…</div>';
  try {
    const user = state.user;
    const r = await api('bookings');
    if (user !== state.user) return;
    state.currency = r.currency;
    list.innerHTML = r.items.length
      ? r.items
          .map(
            (b) =>
              `<article class="panel booking-row"><div><p>${esc(b.ref)}</p><h3>${esc(b.make)} ${esc(b.model)}</h3><span class="status ${esc(b.status)}">${esc(b.status)}</span></div><div><p>Pickup: ${esc(b.start_date)}</p><p>Return: ${esc(b.end_date)}</p></div><div><strong>${esc(money(b.base_amount + b.extra_charges))}</strong><p>Paid: ${esc(money(b.paid))}</p><p>Due: ${esc(money(Math.max(0, b.base_amount + b.extra_charges - b.paid)))}</p></div>${b.status === 'reserved' && b.paid === 0 ? `<button class="btn outline" data-cancel="${b.id}">Cancel booking</button>` : ''}</article>`,
          )
          .join('')
      : '<div class="empty">No bookings yet. <button class="btn outline" data-view="fleet">Explore fleet</button></div>';
  } catch (e) {
    list.innerHTML =
      '<div class="empty">Unable to load bookings. <button class="btn outline" data-view="bookings">Retry</button></div>';
    if (e.status === 401) {
      setUser(null);
      setView('fleet');
    }
    toast(e.message, true);
  }
}
async function submit(form, fn) {
  const b = form.querySelector('[type=submit]') || form.querySelector('button:last-child');
  if (b) b.disabled = true;
  try {
    await fn();
  } finally {
    if (b) b.disabled = false;
  }
}
$('#search-form [name=start]').min = day();
$('#search-form [name=start]').value = day();
$('#search-form [name=end]').min = day(1);
$('#search-form [name=end]').value = day(1);
$('#search-form [name=start]').addEventListener('change', (e) => {
  const d = new Date(e.target.value + 'T00:00:00Z');
  if (Number.isNaN(d.valueOf())) return;
  d.setUTCDate(d.getUTCDate() + 1);
  const end = $('#search-form [name=end]');
  end.min = d.toISOString().slice(0, 10);
  if (end.value < end.min) end.value = end.min;
});
searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  try {
    datesFromInput();
  } catch (err) {
    toast(err.message, true);
    return;
  }
  loadFleet();
  $('#fleet').scrollIntoView();
});
searchForm.addEventListener('change', (e) => {
  if (e.target.type !== 'date') return;
  const { start, end } = searchForm.elements;
  if (
    start.value &&
    end.value &&
    start.value >= day() &&
    rentalDays(start.value, end.value) >= 1 &&
    rentalDays(start.value, end.value) <= 365
  )
    loadFleet();
});
$('#query').addEventListener('input', renderFleet);
$('#category').addEventListener('change', renderFleet);
$('#auth-nav').addEventListener('click', () => {
  state.pending = null;
  openAuth();
});
$('#auth-dialog').addEventListener('close', () => {
  state.pending = null;
  $('#auth-form').reset();
});
$('#auth-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  submit(form, async () => {
    try {
      const result = await api(state.authMode, 'POST', data(form));
      const pending = state.pending;
      state.pending = null;
      setUser(result.user);
      $('#auth-dialog').close();
      toast(`Welcome, ${result.user.name}`);
      if (pending?.id) await startBooking(pending.id);
      else if (pending?.view) await navigate(pending.view);
    } catch (err) {
      $('#auth-message').textContent = err.message;
    }
  });
});
$('#booking-form').addEventListener('submit', (e) => {
  e.preventDefault();
  submit(e.target, async () => {
    try {
      const b = state.booking;
      if (!b) throw new Error('Select a vehicle first');
      const result = await api('bookings', 'POST', {
        vehicle_id: b.vehicle.id,
        start_date: b.dates.start,
        end_date: b.dates.end,
        notes: data(e.target).notes,
      });
      $('#booking-dialog').close();
      state.booking = null;
      toast(`Reservation ${result.ref} confirmed.`);
      await navigate('bookings');
    } catch (err) {
      $('#booking-message').textContent = err.message;
      if (err.status === 401) {
        setUser(null);
        $('#booking-dialog').close();
        state.pending = { id: state.booking.vehicle.id };
        openAuth();
      } else if (err.status === 409) {
        $('#booking-dialog').close();
        toast(err.message, true);
        loadFleet();
      }
    }
  });
});
$('#profile-form').addEventListener('submit', (e) => {
  e.preventDefault();
  submit(e.target, async () => {
    try {
      const r = await api('me', 'PATCH', data(e.target));
      setUser(r.user);
      toast('Profile updated.');
    } catch (err) {
      toast(err.message, true);
    }
  });
});
$('#password-form').addEventListener('submit', (e) => {
  e.preventDefault();
  submit(e.target, async () => {
    try {
      await api('password', 'POST', data(e.target));
      e.target.reset();
      toast('Password updated. Other customer sessions signed out.');
    } catch (err) {
      toast(err.message, true);
    }
  });
});
$('#logout').addEventListener('click', async () => {
  try {
    await api('logout', 'POST', {});
    setUser(null);
    state.pending = null;
    await navigate('fleet');
    toast('Signed out.');
  } catch (e) {
    toast(e.message, true);
  }
});
document.addEventListener('click', async (e) => {
  const el = e.target.closest('button');
  if (!el) return;
  if (el.dataset.view) await navigate(el.dataset.view);
  if (el.dataset.mode) setMode(el.dataset.mode);
  if (el.dataset.close) document.getElementById(el.dataset.close).close();
  if (el.dataset.book) await startBooking(Number(el.dataset.book));
  if (el.dataset.cancel && confirm('Cancel this reservation?')) {
    el.disabled = true;
    try {
      await api(`bookings/${el.dataset.cancel}/cancel`, 'POST', {});
      toast('Reservation cancelled.');
      await loadBookings();
    } catch (err) {
      toast(err.message, true);
      el.disabled = false;
    }
  }
});
loadFleet();
const sessionReady = api('me')
  .then((r) => {
    if (!state.user && r.user) {
      setUser(r.user);
      if ($('#auth-dialog').open) $('#auth-dialog').close();
    }
  })
  .catch(() => {});
