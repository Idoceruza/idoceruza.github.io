(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const presets = { 10: 10, 15: 10, 20: 10, 30: 12, 45: 9, 60: 12 };
  const { settings, migrateSettings, removedPencils } = TimePencil;
  const colors = ['green', 'brown', 'red'];
  const fills = ['#14813c', '#80502b', '#d73737'];
  const messages = ['Még van idő új tevékenységbe kezdeni.', 'Nyugodtan befejezheted a jelenlegi tevékenységet.', 'Hamarosan vége, készülj a váltásra.'];
  const storageKey = 'idoceruza.settings.v2', viewKey = 'idoceruza.view.v1';
  const load = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const totalCount = settings => settings.counts.reduce((a, b) => a + b, 0);
  let config = settings(45 * 60000, 9, 'auto');
  let view = { clock: true, countdown: true, shapes: false, pause: false, activity: false, choice: 'break' };
  try { const saved = migrateSettings(load(storageKey)) || migrateSettings(load('idoceruza.settings.v1')); if (saved) config = saved; const savedView = load(viewKey); if (savedView && typeof savedView === 'object') { for (const key of ['clock','countdown','shapes','pause','activity']) if (typeof savedView[key] === 'boolean') view[key] = savedView[key]; if (['break','play','outdoor','lunch','home'].includes(savedView.choice)) view.choice = savedView.choice; } } catch { /* Storage can be unavailable for file URLs. */ }
  const timer = new TimePencil.PencilTimer(config.durationMs);
  let wakeLock = null, acquiringWake = false, wakeGeneration = 0, lastState, lastRemoved = -1, shownCounts = config.counts;
  const format = ms => { const seconds = Math.ceil(ms / 1000); return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; };
  const locked = () => timer.state === 'running' || timer.state === 'paused';
  function readForm() {
    const minutes = Number($('minutes').value), seconds = Number($('seconds').value || 0), total = Number($('total').value);
    if ($('minutes').value === '' || !Number.isInteger(minutes) || minutes < 0 || !Number.isInteger(seconds) || seconds < 0 || seconds > 59) throw new RangeError('Adj meg egész percet és 0–59 másodpercet.');
    return settings((minutes * 60 + seconds) * 1000, total, $('distribution').value, Number($('brown').value), Number($('red').value));
  }
  function describeTime(ms) {
    const seconds = ms / 1000, minutes = Math.floor(seconds / 60), remainder = seconds - minutes * 60;
    const text = new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 3 }).format(remainder);
    return `${minutes ? minutes + ' perc ' : ''}${remainder || !minutes ? text + ' másodperc' : ''}`.trim();
  }
  function fillForm() {
    $('minutes').value = Math.floor(config.durationMs / 60000);
    $('seconds').value = config.durationMs / 1000 % 60;
    $('total').value = totalCount(config); $('distribution').value = config.mode;
    $('brown').value = config.counts[1]; $('red').value = config.counts[2];
    previewDuration();
  }
  function constrainColors(changed) {
    const total = Number($('total').value);
    if (!Number.isInteger(total) || total < 1 || total > 60) return;
    const bounded = id => Math.max(0, Math.min(total, Math.trunc(Number($(id).value) || 0)));
    let brown = bounded('brown'), red = bounded('red');
    if (changed === 'red') red = Math.min(red, total - brown);
    else brown = Math.min(brown, total - red);
    $('brown').value = brown; $('red').value = red;
    $('brown').max = total - red; $('red').max = total - brown;
  }
  function persist() { try { localStorage.setItem(storageKey, JSON.stringify(config)); localStorage.setItem(viewKey, JSON.stringify(view)); } catch { $('notice').textContent = 'A beállítások helyi mentése nem érhető el.'; } }
  // Every inline SVG owns uniquely named paint servers, even after a preview rebuild.
  let pencilDrawingId = 0;
  function pencilSvg(colorIndex, shape) {
    const id = `pencil-${++pencilDrawingId}`;
    const marker = shape ? ["<circle cx='50' cy='387' r='19'/>","<rect x='32' y='369' width='36' height='36'/>","<path d='M50 365 72 405H28Z'/>"][colorIndex] : '';
    return `<svg class="pencil" viewBox="0 0 100 800" preserveAspectRatio="none" aria-hidden="true" style="color:${fills[colorIndex]}">
      <defs>
        <linearGradient id="${id}-wood" x1="0" x2="1" y1="0" y2="0">
          <stop stop-color="#b9804c"/><stop offset=".32" stop-color="#e8c89b"/><stop offset=".63" stop-color="#f1d8b2"/><stop offset="1" stop-color="#bb8959"/>
        </linearGradient>
        <linearGradient id="${id}-light" x1="0" x2="1" y1="0" y2="0">
          <stop stop-color="#fff" stop-opacity=".03"/><stop offset=".28" stop-color="#fff" stop-opacity=".23"/><stop offset=".55" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="${id}-shade" x1="0" x2="1" y1="0" y2="0">
          <stop stop-color="#102015" stop-opacity="0"/><stop offset="1" stop-color="#102015" stop-opacity=".30"/>
        </linearGradient>
        <linearGradient id="${id}-end" x1="0" x2="0" y1="0" y2="1">
          <stop stop-color="#14251a" stop-opacity="0"/><stop offset="1" stop-color="#14251a" stop-opacity=".27"/>
        </linearGradient>
        <path id="${id}-body" d="M4 108Q17 115 29 99Q50 112 71 99Q83 115 96 108V778Q96 785 88 788Q50 798 12 788Q4 785 4 778Z"/>
        <clipPath id="${id}-clip"><use href="#${id}-body"/></clipPath>
      </defs>
      <!-- The sharpened wood has three gently different planes. -->
      <path fill="url(#${id}-wood)" d="M50 3 96 108Q83 115 71 99Q50 112 29 99Q17 115 4 108Z"/>
      <path fill="#fff" opacity=".13" d="M50 3 29 99Q50 112 71 99Z"/>
      <path fill="#80502b" opacity=".17" d="M50 3 71 99Q83 115 96 108Z"/>
      <g fill="none" stroke="#92643c" stroke-width=".65" opacity=".22">
        <path d="M42 35 19 103M45 47 36 99M55 44 61 100M62 50 83 105"/>
      </g>
      <!-- Coloured core, with a small facet rather than a black graphite tip. -->
      <path fill="currentColor" d="M50 3 62 30Q50 34 38 30Z"/>
      <path fill="#fff" opacity=".19" d="M50 3 48 32 38 30Z"/>
      <path fill="#122219" opacity=".22" d="M50 3 62 30 55 32Z"/>
      <use href="#${id}-body" fill="currentColor"/>
      <g clip-path="url(#${id}-clip)">
        <!-- Three lacquered faces of the hexagonal barrel. -->
        <path fill="#fff" opacity=".13" d="M4 94H29V794H4Z"/>
        <path fill="#112217" opacity=".18" d="M71 94H96V794H71Z"/>
        <use href="#${id}-body" fill="url(#${id}-light)"/>
        <use href="#${id}-body" fill="url(#${id}-shade)"/>
        <path stroke="#fff" stroke-opacity=".25" stroke-width="1" d="M29 104V781"/>
        <path stroke="#122219" stroke-opacity=".12" stroke-width="1" d="M71 104V783"/>
        <path fill="url(#${id}-end)" d="M4 763H96V799H4Z"/>
        <path fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.3" d="M8 778Q50 793 92 778"/>
      </g>
      ${marker ? `<g fill="white" stroke="#17231e" stroke-width="3">${marker}</g>` : ''}
    </svg>`;
  }
  function buildPencils(counts = config.counts) {
    shownCounts = counts; const fragment = document.createDocumentFragment();
    const tracks = []; let column = 0;
    counts.forEach((count, i) => { if (count && column) { tracks.push('minmax(0, .35fr)'); column++; } for (let n = 0; n < count; n++) { const cell = document.createElement('div'); cell.className = 'pencil-cell'; tracks.push('minmax(0, 1fr)'); cell.style.gridColumn = String(++column); cell.innerHTML = pencilSvg(i, view.shapes); fragment.append(cell); } });
    $('pencils').style.gridTemplateColumns = tracks.join(' '); $('pencils').replaceChildren(fragment); $('pencils').style.setProperty('--count', totalCount({counts})); lastRemoved = -1;
    $('size-warning').hidden = totalCount({counts}) <= 16;
  }
  function previewDuration() {
    $('custom-colors').hidden = $('distribution').value !== 'custom';
    $('total').min = $('distribution').value === 'auto' ? 3 : 1;
    try {
      const draft = readForm();
      $('form-error').textContent = '';
      $('unit-time').textContent = describeTime(draft.durationMs / totalCount(draft));
      $('color-summary').replaceChildren();
      ['Zöld', 'Barna', 'Piros'].forEach((label,i) => {
        const row = document.createElement('li'); row.className = colors[i];
        row.textContent = `${label}: ${draft.counts[i]} ceruza · ${describeTime(draft.durationMs * draft.counts[i] / totalCount(draft))}`;
        $('color-summary').append(row);
      });
      const preview = $('settings-preview'); preview.replaceChildren();
      draft.counts.forEach((count,i) => { for (let n=0;n<count;n++) { const item = document.createElement('div'); item.innerHTML = pencilSvg(i, view.shapes); preview.append(item); } });
      preview.style.gridTemplateColumns = `repeat(${totalCount(draft)}, minmax(0,1fr))`;
      $('size-warning').hidden = totalCount(draft) <= 16;
      if (!locked()) { buildPencils(draft.counts); $('countdown').textContent = format(draft.durationMs); }
    } catch (error) { $('form-error').textContent = error.message; $('unit-time').textContent = '–'; }
  }
  function apply() {
    if (locked()) return false;
    try { config = readForm(); } catch (error) { $('form-error').textContent = error.message; return false; }
    timer.reset(config.durationMs); persist(); buildPencils(); render(); return true;
  }
  async function releaseWake() { wakeGeneration++; const old = wakeLock; wakeLock = null; if (old) try { await old.release(); } catch { /* Browser released it already. */ } }
  async function acquireWake() { if (timer.state !== 'running' || document.visibilityState !== 'visible' || wakeLock || acquiringWake) return; if (!('wakeLock' in navigator)) { $('wake').textContent = 'A képernyő ébren tartását ez a böngésző nem támogatja.'; return; } acquiringWake = true; const generation = wakeGeneration; try { const lock = await navigator.wakeLock.request('screen'); if (generation !== wakeGeneration || timer.state !== 'running' || document.visibilityState !== 'visible') { await lock.release(); return; } wakeLock = lock; $('wake').textContent = 'Képernyő ébren tartva.'; lock.addEventListener('release', () => { if (wakeLock === lock) { wakeLock = null; $('wake').textContent = 'A böngésző feloldotta az ébren tartást.'; } }); } catch { $('wake').textContent = 'A képernyő ébren tartása nem engedélyezett.'; } finally { acquiringWake = false; } }
  function updateView() { $('clock').hidden = !view.clock; $('countdown').hidden = !view.countdown; $('pause-indicator').hidden = !(view.pause && timer.state === 'paused'); $('activity').hidden = !view.activity; $('activity-choice-label').hidden = !view.activity; const icons = { break: ['Szünet','<path d="M22 18h56v42H22zM78 26h8v23h-8M30 69h40"/>'], play: ['Játék','<circle cx="50" cy="44" r="29"/><path d="m50 17 10 16-10 12-15-5-7 12m32-19 18 2M50 45l3 27"/>'], outdoor: ['Udvar','<path d="M50 13 19 57h62ZM50 35 14 75h72ZM50 74v16"/>'], lunch: ['Ebéd','<path d="M15 17v36m10-36v36m10-36v36M25 53v34M75 16c-17 18-17 38 0 42V87"/>'], home: ['Hazamenetel','<path d="M14 48 50 17l36 31M23 45v40h54V45M42 85V59h16v26"/>'] }; const [label, path] = icons[view.choice]; $('activity').innerHTML = `<svg viewBox="0 0 100 100" role="img" aria-label="Következő: ${label}"><g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${path}</g></svg><span>${label}</span>`; }
  function render() { const remaining = timer.tick(); const removed = removedPencils(config.durationMs, totalCount(config), remaining); if (locked() || shownCounts === config.counts) $('countdown').textContent = format(remaining); if (removed !== lastRemoved && shownCounts === config.counts) { [...$('pencils').children].forEach((p,i) => p.classList.toggle('gone', i < removed)); lastRemoved = removed; } const phase = removed < config.counts[0] ? 0 : removed < config.counts[0]+config.counts[1] ? 1 : 2; $('phase').textContent = remaining === 0 ? 'Lejárt az idő.' : messages[phase]; if (lastState !== timer.state) { const locked = timer.state === 'running' || timer.state === 'paused'; $('timing-fields').disabled = locked; $('lock-note').textContent = locked ? 'Az időzítési beállítások zároltak. Újrakezdéskor az aktuális időzítés megszakad.' : '';  $('start').disabled = timer.state === 'running'; $('start').textContent = timer.state === 'paused' ? 'Folytatás' : 'Indítás'; $('pause').disabled = timer.state !== 'running'; $('status').textContent = {ready:'Kezdésre kész',running:'Telik az idő',paused:'Szünet',finished:'Lejárt az idő'}[timer.state];  if (timer.state !== 'running') { releaseWake(); $('wake').textContent = ''; } lastState = timer.state; } updateView(); }
  function openPanel(open) { $('settings-panel').hidden = !open; $('settings-toggle').setAttribute('aria-expanded', String(open)); $('settings-toggle').hidden = open; if (open) $('close-settings').focus(); else $('settings-toggle').focus(); }
  $('settings-toggle').addEventListener('click', () => openPanel(true)); $('close-settings').addEventListener('click', () => openPanel(false)); document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('settings-panel').hidden) openPanel(false); });
  document.querySelectorAll('[data-minutes]').forEach(button => button.addEventListener('click', () => {
    if (locked()) return;
    const minutes = Number(button.dataset.minutes);
    $('minutes').value = minutes; $('seconds').value = 0; $('total').value = presets[minutes];
    $('distribution').value = 'auto'; constrainColors('total'); previewDuration();
  }));
  for (const id of ['minutes','seconds','total','distribution','brown','red']) $(id).addEventListener(id === 'distribution' ? 'change' : 'input', () => {
    if (locked()) return;
    if (['total','brown','red','distribution'].includes(id)) constrainColors(id);
    if (id === 'distribution' && $('distribution').value === 'auto' && Number($('total').value) < 3) $('total').value = 3;
    previewDuration();
  });
  $('settings-form').addEventListener('submit', event => {
    event.preventDefault();
    if ((timer.state === 'ready' || timer.state === 'finished') && !apply()) return;
    if (timer.state !== 'ready' && timer.state !== 'paused') return;
    timer.start(); render(); openPanel(false); acquireWake();
  });
  $('pause').addEventListener('click', () => { timer.pause(); render(); });
  function reset() { timer.reset(); $('reset-confirm').hidden = true; fillForm(); buildPencils(); render(); }
  $('reset').addEventListener('click', () => { if (locked()) { $('reset-confirm').hidden = false; $('confirm-reset').focus(); } else reset(); });
  $('confirm-reset').addEventListener('click', reset);
  $('cancel-reset').addEventListener('click', () => { $('reset-confirm').hidden = true; $('reset').focus(); });
  for (const [id,key] of [['show-clock','clock'],['show-countdown','countdown'],['show-shapes','shapes'],['show-pause','pause'],['show-activity','activity']]) { $(id).checked = view[key]; $(id).addEventListener('change', () => { view[key] = $(id).checked; if (key === 'shapes') { buildPencils(); if (!locked()) previewDuration(); } persist(); render(); }); }
  $('activity-choice').value = view.choice; $('activity-choice').addEventListener('change', () => { view.choice = $('activity-choice').value; persist(); updateView(); });
  $('fullscreen').addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { $('notice').textContent = 'A teljes képernyő nem érhető el.'; } }); document.addEventListener('fullscreenchange', () => $('fullscreen').textContent = document.fullscreenElement ? 'Kilépés a teljes képernyőből' : 'Teljes képernyő');
  document.addEventListener('visibilitychange', () => { render(); if (document.visibilityState === 'visible') acquireWake(); else releaseWake(); }); window.addEventListener('pageshow', () => { render(); acquireWake(); }); window.addEventListener('pagehide', releaseWake);
  const clock = () => $('clock').textContent = new Intl.DateTimeFormat('hu-HU',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
  fillForm(); buildPencils(); render(); persist(); clock(); setInterval(() => { render(); clock(); }, 200);
})();
