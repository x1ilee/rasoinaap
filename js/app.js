// RasoiNaap SPA controller — hash-routed, offline-first, XSS-safe, bilingual EN/HI.
import { T, unitLabel } from './i18n.js';
import {
  CATEGORIES,
  COURSE_GROUPS,
  DISHES,
  EVENT_PRESETS,
  INGREDIENTS,
  SAMPLE_HALWAI_QUOTE_FACTOR,
  getDefaultRates,
} from './data.js';
import {
  SERVING_DEFAULTS,
  calculatePlan,
  clampNum,
  evaluateHalwaiQuote,
  formatCompactINR,
  formatDateDDMMYYYY,
  formatDateTimeIST,
  formatINR,
  formatQty,
  getTodayISTIso,
} from './engine.js';
import { storage } from './storage.js';

const VIEWS = ['home', 'plan', 'check', 'rates', 'saved', 'pricing', 'feedback', 'privacy', 'terms'];
const FREE_GUEST_LIMIT = 250;
const FREE_SAVED_LIMIT = 3;

function defaultDraft() {
  return {
    id: null,
    name: '',
    date: getTodayISTIso(),
    eventType: 'bhandara',
    adults: 180,
    kids: 20,
    serving: 'pangat',
    season: 'winter',
    medium: 'mix',
    bufferPct: 10,
    jain: false,
    dishes: ['poori', 'aloo_tamatar', 'chana_dal', 'suji_halwa', 'water_bottles', 'disposables'],
    sampleLoaded: true,
  };
}

const state = {
  lang: storage.getLang(),
  route: 'home',
  draft: normalizeDraft(storage.getDraft() || defaultDraft()),
  rates: storage.getRates(),
  ratePreset: storage.getRatePreset(),
  events: storage.getEvents(),
  checked: storage.getChecked(),
  quotes: storage.getQuotes(),
  quoteIsSample: false,
  feedback: storage.getFeedback(),
  brandName: storage.getBrandName(),
  selectedPlanInterest: '',
  deferredInstallPrompt: null,
  offlineReady: false,
};

function normalizeDraft(raw) {
  const base = defaultDraft();
  const validDishes = Array.isArray(raw.dishes)
    ? raw.dishes.filter(id => DISHES.some(d => d.id === id))
    : base.dishes;
  return {
    id: typeof raw.id === 'string' ? raw.id : null,
    name: typeof raw.name === 'string' ? raw.name.slice(0, 100) : '',
    date: typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : getTodayISTIso(),
    eventType: ['shaadi', 'bhandara', 'puja', 'mundan', 'birthday', 'hostel'].includes(raw.eventType) ? raw.eventType : 'bhandara',
    adults: raw.adults === '' ? '' : clampNum(raw.adults, 0, 5000, 100),
    kids: raw.kids === '' ? '' : clampNum(raw.kids, 0, 2000, 0),
    serving: SERVING_DEFAULTS[raw.serving] ? raw.serving : 'pangat',
    season: ['winter', 'summer', 'monsoon'].includes(raw.season) ? raw.season : 'winter',
    medium: ['mix', 'refined', 'ghee'].includes(raw.medium) ? raw.medium : 'mix',
    bufferPct: raw.bufferPct === '' ? '' : clampNum(raw.bufferPct, 0, 40, 10),
    jain: Boolean(raw.jain),
    dishes: validDishes,
    sampleLoaded: Boolean(raw.sampleLoaded),
  };
}

function t(key) {
  return (T[state.lang] && T[state.lang][key] !== undefined) ? T[state.lang][key] : (T.en[key] ?? key);
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function localizedName(obj) {
  return state.lang === 'hi' ? obj.hi : obj.en;
}

let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function parseRoute() {
  const raw = (location.hash || '#home').replace(/^#\/?/, '').split('?')[0].toLowerCase();
  return VIEWS.includes(raw) ? raw : 'home';
}

function clearToast() {
  const el = document.getElementById('toast');
  if (el) el.classList.remove('show');
  clearTimeout(toastTimer);
}

function navigate(route) {
  if (!VIEWS.includes(route)) route = 'home';
  clearToast();
  if (location.hash !== `#${route}`) {
    location.hash = `#${route}`;
  } else {
    state.route = route;
    renderCurrentView();
    updateNavActive();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

function updateNavActive() {
  const effective = ['pricing', 'feedback', 'privacy', 'terms'].includes(state.route) ? '' : state.route;
  document.querySelectorAll('.desktop-nav a').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === state.route);
  });
  document.querySelectorAll('#bottom-nav a').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === effective);
  });
}

function updateChrome() {
  document.documentElement.lang = state.lang === 'hi' ? 'hi-IN' : 'en-IN';
  document.getElementById('brand-label').textContent = t('brand');
  document.getElementById('lang-en').setAttribute('aria-pressed', state.lang === 'en' ? 'true' : 'false');
  document.getElementById('lang-hi').setAttribute('aria-pressed', state.lang === 'hi' ? 'true' : 'false');
  document.getElementById('install-btn').textContent = t('installBtn');

  // Desktop nav labels
  const deskLabels = {
    home: t('navHome'), plan: t('navPlan'), check: t('navCheck'),
    rates: t('navRates'), saved: t('navSaved'), pricing: t('navPricing'), feedback: t('navFeedback'),
  };
  document.querySelectorAll('.desktop-nav a').forEach(a => {
    const k = a.dataset.nav;
    if (deskLabels[k]) a.textContent = deskLabels[k];
  });

  // Bottom mobile nav (5 thumb-friendly items)
  document.getElementById('bottom-nav').innerHTML = `
    <a href="#home" data-nav="home"><span class="nav-icon" aria-hidden="true">🏠</span><span>${esc(t('navHome'))}</span></a>
    <a href="#plan" data-nav="plan"><span class="nav-icon" aria-hidden="true">🍲</span><span>${esc(t('navPlan'))}</span></a>
    <a href="#check" data-nav="check"><span class="nav-icon" aria-hidden="true">⚖️</span><span>${esc(t('navCheck'))}</span></a>
    <a href="#rates" data-nav="rates"><span class="nav-icon" aria-hidden="true">₹</span><span>${esc(t('navRates'))}</span></a>
    <a href="#saved" data-nav="saved"><span class="nav-icon" aria-hidden="true">📋</span><span>${esc(t('navSaved'))}</span></a>
  `;

  // Footer
  document.getElementById('site-footer').innerHTML = `
    <div class="footer-links">
      <a href="#pricing">${esc(t('navPricing'))}</a>
      <a href="#feedback">${esc(t('navFeedback'))}</a>
      <a href="#privacy">${esc(t('navPrivacy'))}</a>
      <a href="#terms">${esc(t('navTerms'))}</a>
    </div>
    <div>${esc(t('footerNote'))}${state.offlineReady ? ` · ✅ ${esc(t('offlineReady'))}` : ''}</div>
    <div style="margin-top:4px;font-size:0.74rem;">${esc(t('sampleFooterNote'))}</div>
  `;

  updateNavActive();
}

function getEffectiveDraft() {
  return {
    ...state.draft,
    adults: state.draft.adults === '' ? 0 : clampNum(state.draft.adults, 0, 5000, 0),
    kids: state.draft.kids === '' ? 0 : clampNum(state.draft.kids, 0, 2000, 0),
    bufferPct: state.draft.bufferPct === '' ? 0 : clampNum(state.draft.bufferPct, 0, 40, 10),
  };
}

// ------------------------------------------------------------------
// WhatsApp & Parcha text builder (plain text, user sends themselves!)
// ------------------------------------------------------------------
function buildParchaText() {
  const hi = state.lang === 'hi';
  const eff = getEffectiveDraft();
  const plan = calculatePlan(eff, state.rates);
  const lines = [];
  const header = state.brandName.trim() ? state.brandName.trim() : (hi ? 'रसोईनाप किराना पर्चा' : 'RasoiNaap Kirana Parcha');
  lines.push(`*${header}*`);
  if (eff.name.trim()) lines.push(`${eff.name.trim()}`);
  lines.push(`${hi ? 'तारीख' : 'Date'}: ${formatDateDDMMYYYY(eff.date)} (IST)`);
  lines.push(`${hi ? 'मेहमान' : 'Guests'}: ${eff.adults} ${hi ? 'बड़े' : 'adults'} + ${eff.kids} ${hi ? 'बच्चे' : 'kids'} (${hi ? 'बफ़र' : 'buffer'} ${eff.bufferPct}%)`);
  lines.push(`${hi ? 'तरीका' : 'Style'}: ${t('sv_' + eff.serving)} · ${t('sn_' + eff.season)}${eff.jain ? (hi ? ' · जैन (बिना प्याज़/लहसुन)' : ' · Jain (No Onion/Garlic)') : ''}`);
  lines.push('');

  for (const cat of CATEGORIES) {
    const cItems = plan.items.filter(i => i.cat === cat.id);
    if (!cItems.length) continue;
    lines.push(`*${localizedName(cat)}*`);
    for (const item of cItems) {
      lines.push(`• ${localizedName(item)}: ${formatQty(item.qty, item.unit, state.lang)} (${formatINR(item.cost)})`);
    }
    lines.push('');
  }

  lines.push(`*${hi ? 'कुल अनुमान' : 'Est. Total'}: ${formatINR(plan.totalCost)}* (~${formatINR(plan.costPerGuest)}/${hi ? 'व्यक्ति' : 'guest'})`);
  lines.push(hi
    ? '_नोट: यह सामान्य अनुमान है। अंतिम खरीदारी से पहले हलवाई से पुष्टि करें।_'
    : '_Note: Typical estimate only. Confirm final quantities with your halwai before buying._');
  return lines.join('\n');
}

function buildHalwaiAskText(evalRes) {
  const hi = state.lang === 'hi';
  const eff = getEffectiveDraft();
  const flagged = evalRes.rows.filter(r => r.status === 'high' || r.status === 'very_high' || r.status === 'extra');
  const lines = [];
  lines.push(hi ? 'नमस्ते जी,' : 'Namaste ji,');
  lines.push(hi
    ? `${eff.name ? eff.name + ' ' : ''}(${eff.adults + eff.kids} लोग, ${formatDateDDMMYYYY(eff.date)}) के पर्चे के बारे में एक बार बात करनी थी:`
    : `Quick check regarding the parcha for ${eff.name ? eff.name + ' ' : ''}(${eff.adults + eff.kids} guests, ${formatDateDDMMYYYY(eff.date)}):`);
  lines.push('');
  for (const r of flagged) {
    lines.push(hi
      ? `• ${r.hi}: आपने ${formatQty(r.quotedQty, r.unit, 'hi')} लिखा है (सामान्य अनुमान ${formatQty(r.expectedQty, r.unit, 'hi')})`
      : `• ${r.en}: quoted ${formatQty(r.quotedQty, r.unit, 'en')} (typical est. ${formatQty(r.expectedQty, r.unit, 'en')})`);
  }
  lines.push('');
  lines.push(hi
    ? 'क्या इन चीज़ों की मात्रा थोड़ी कम हो सकती है या किसी खास रेसिपी की वजह से ज़्यादा लिखी है? कृपया बता दें।'
    : 'Could you please confirm if these need to be higher for a special recipe, or if we can adjust them to avoid extra waste?');
  return lines.join('\n');
}

function openWhatsApp(text) {
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      toast(t('copiedToast'));
      return;
    }
  } catch {}
  // Fallback for older Android WebViews
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    toast(ok ? t('copiedToast') : t('copyFailedToast'));
  } catch {
    toast(t('copyFailedToast'));
  }
}

// ------------------------------------------------------------------
// View Renderers
// ------------------------------------------------------------------
function renderHome() {
  const presetCards = EVENT_PRESETS.map(p => `
    <button type="button" class="preset-card" data-preset="${esc(p.id)}">
      <div class="preset-head">
        <span class="preset-title">${esc(state.lang === 'hi' ? p.hiTitle : p.enTitle)}</span>
        <span class="badge badge-sample">${esc(t('sampleBadge'))}</span>
      </div>
      <span class="preset-sub">${esc(state.lang === 'hi' ? p.hiSub : p.enSub)}</span>
    </button>
  `).join('');

  document.getElementById('view-home').innerHTML = `
    <div class="hero">
      <span class="hero-badge">${esc(t('heroBadge'))}</span>
      <h1>${esc(t('heroTitle'))}</h1>
      <p>${esc(t('heroSub'))}</p>
      <div class="hero-ctas">
        <a href="#plan" class="btn btn-light">${esc(t('ctaPlan'))}</a>
        <a href="#check" class="btn btn-outline-light">${esc(t('ctaCheck'))}</a>
      </div>
    </div>

    <h2 class="section-title">${esc(t('presetsHeading'))}</h2>
    <p class="section-sub">${esc(t('presetsNote'))}</p>
    <div class="grid grid-3">${presetCards}</div>

    <h2 class="section-title">${esc(t('evidenceHeading'))}</h2>
    <div class="grid grid-3">
      <div class="stat-card">
        <div class="stat-num">${esc(t('ev1Num'))}</div>
        <div class="stat-text">${esc(t('ev1Text'))}</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${esc(t('ev2Num'))}</div>
        <div class="stat-text">${esc(t('ev2Text'))}</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${esc(t('ev3Num'))}</div>
        <div class="stat-text">${esc(t('ev3Text'))}</div>
      </div>
    </div>
    <p class="field-hint">${esc(t('evNote'))}</p>

    <h2 class="section-title">${esc(t('howHeading'))}</h2>
    <div class="grid grid-3">
      <div class="card">
        <span class="step-num">1</span>
        <div style="font-weight:800;margin-bottom:4px;">${esc(t('step1Title'))}</div>
        <div class="section-sub" style="margin:0;">${esc(t('step1Desc'))}</div>
      </div>
      <div class="card">
        <span class="step-num">2</span>
        <div style="font-weight:800;margin-bottom:4px;">${esc(t('step2Title'))}</div>
        <div class="section-sub" style="margin:0;">${esc(t('step2Desc'))}</div>
      </div>
      <div class="card">
        <span class="step-num">3</span>
        <div style="font-weight:800;margin-bottom:4px;">${esc(t('step3Title'))}</div>
        <div class="section-sub" style="margin:0;">${esc(t('step3Desc'))}</div>
      </div>
    </div>

    <h2 class="section-title">${esc(t('indiaHeading'))}</h2>
    <div class="grid grid-2">
      <div class="card"><strong>🍽️ ${esc(t('f1Title'))}</strong><p class="section-sub" style="margin:4px 0 0;">${esc(t('f1Desc'))}</p></div>
      <div class="card"><strong>🌦️ ${esc(t('f2Title'))}</strong><p class="section-sub" style="margin:4px 0 0;">${esc(t('f2Desc'))}</p></div>
      <div class="card"><strong>₹ ${esc(t('f3Title'))}</strong><p class="section-sub" style="margin:4px 0 0;">${esc(t('f3Desc'))}</p></div>
      <div class="card"><strong>💬 ${esc(t('f4Title'))}</strong><p class="section-sub" style="margin:4px 0 0;">${esc(t('f4Desc'))}</p></div>
    </div>

    <div class="card" style="background:var(--surface-soft);border-color:var(--border-strong);text-align:center;">
      <h2 class="section-title" style="margin-top:0;">${esc(t('pricingTeaserTitle'))}</h2>
      <p class="section-sub">${esc(t('pricingTeaserSub'))}</p>
      <a href="#pricing" class="btn btn-primary">${esc(t('viewPricing'))}</a>
    </div>
  `;

  document.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = EVENT_PRESETS.find(x => x.id === btn.dataset.preset);
      if (!p) return;
      state.draft = normalizeDraft({
        id: null,
        name: state.lang === 'hi' ? p.hiTitle : p.enTitle,
        date: state.draft.date || getTodayISTIso(),
        eventType: p.eventType,
        adults: p.adults,
        kids: p.kids,
        serving: p.serving,
        season: p.season,
        medium: p.medium,
        bufferPct: p.bufferPct,
        jain: p.jain,
        dishes: [...p.dishes],
        sampleLoaded: true,
      });
      state.checked = {};
      state.quoteIsSample = false;
      storage.setDraft(state.draft);
      storage.setChecked({});
      navigate('plan');
    });
  });
}

function renderPlanSummaryAndList() {
  const container = document.getElementById('plan-output');
  if (!container) return;

  const eff = getEffectiveDraft();
  const rawGuests = eff.adults + eff.kids;
  const plan = calculatePlan(eff, state.rates);

  const jumpEl = document.getElementById('live-jump-total');
  if (jumpEl) {
    jumpEl.textContent = rawGuests > 0 && eff.dishes.length
      ? `${formatINR(plan.totalCost)} (~${formatINR(plan.costPerGuest)}/${state.lang === 'hi' ? 'व्यक्ति' : 'guest'})`
      : '—';
  }

  // Print header
  const printHeader = `
    <div class="print-header">
      <h1>${esc(state.brandName.trim() || t('brand'))} — ${esc(t('checklistTitle'))}</h1>
      <p>${eff.name ? esc(eff.name) + ' · ' : ''}${esc(formatDateDDMMYYYY(eff.date))} (IST) · ${eff.adults} ${esc(state.lang === 'hi' ? 'बड़े' : 'adults')} + ${eff.kids} ${esc(state.lang === 'hi' ? 'बच्चे' : 'kids')} · ${esc(t('sv_' + eff.serving))} · ${esc(t('sn_' + eff.season))}${eff.jain ? ' · Jain' : ''}</p>
    </div>
  `;

  if (rawGuests <= 0) {
    container.innerHTML = `<div class="banner banner-danger" role="alert">${esc(t('invalidGuestWarning'))}</div>`;
    return;
  }
  if (!eff.dishes.length) {
    container.innerHTML = `<div class="banner banner-warn" role="alert">${esc(t('noDishesWarning'))}</div>`;
    return;
  }

  const largeBanner = rawGuests > FREE_GUEST_LIMIT
    ? `<div class="banner banner-info no-print">${esc(t('largeEventBanner'))}</div>`
    : '';

  const boughtCount = plan.items.filter(i => state.checked[i.id]).length;

  let listHtml = '';
  for (const cat of CATEGORIES) {
    const cItems = plan.items.filter(i => i.cat === cat.id);
    if (!cItems.length) continue;
    listHtml += `<div class="cat-heading">${esc(localizedName(cat))}</div>`;
    for (const item of cItems) {
      const isBought = Boolean(state.checked[item.id]);
      listHtml += `
        <label class="shop-row ${isBought ? 'bought' : ''}">
          <input type="checkbox" data-buy="${esc(item.id)}" ${isBought ? 'checked' : ''} />
          <div>
            <div class="shop-name">${esc(localizedName(item))}</div>
            <div class="shop-meta">${formatINR(item.rate)} / ${esc(unitLabel(item.unit, state.lang))}</div>
          </div>
          <div class="shop-right">
            <div class="shop-qty">${esc(formatQty(item.qty, item.unit, state.lang))}</div>
            <div class="shop-cost">${esc(formatINR(item.cost))}</div>
          </div>
        </label>
      `;
    }
  }

  container.innerHTML = `
    ${printHeader}
    ${largeBanner}
    <div class="summary-hero">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
        <div>
          <div class="kpi-label" style="font-size:0.8rem;">${esc(t('totalEstLabel'))}</div>
          <div class="summary-total">${esc(formatINR(plan.totalCost))}</div>
          ${plan.totalCost >= 100000 ? `<div class="summary-compact">(${esc(formatCompactINR(plan.totalCost, state.lang))})</div>` : ''}
        </div>
        ${state.draft.sampleLoaded ? `<span class="badge badge-sample">${esc(t('sampleBadge'))}</span>` : ''}
      </div>

      <div class="kpi-grid">
        <div class="kpi-box">
          <div class="kpi-label">${esc(t('perGuestLabel'))}</div>
          <div class="kpi-val">${esc(formatINR(plan.costPerGuest))}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${esc(t('totalWtLabel'))}</div>
          <div class="kpi-val">${plan.totalKgWeight} ${state.lang === 'hi' ? 'किग्रा' : 'kg'}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${esc(t('lpgLabel'))}</div>
          <div class="kpi-val">${plan.lpgCylinders}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${esc(t('savingsLabel'))}</div>
          <div class="kpi-val" style="color:var(--ok);">${esc(formatINR(plan.estSavingsVsOverOrder))}</div>
        </div>
      </div>
      <div class="field-hint" style="margin-top:6px;">${esc(t('savingsHint').replace('{pct}', String(plan.wasteBasePct)))}</div>

      <div class="action-bar no-print">
        <button type="button" class="btn btn-whatsapp full-span" id="btn-wa-share">💬 ${esc(t('btnWhatsApp'))}</button>
        <button type="button" class="btn btn-primary" id="btn-save-event">💾 ${esc(t('btnSave'))}</button>
        <button type="button" class="btn btn-outline" id="btn-copy-parcha">📄 ${esc(t('btnCopy'))}</button>
        <button type="button" class="btn btn-outline" id="btn-print-parcha">🖨️ ${esc(t('btnPrint'))}</button>
        <a href="#check" class="btn btn-outline full-span" style="grid-column: 1 / -1;">⚖️ ${esc(t('btnToCheck'))}</a>
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px;">
        <h2 class="section-title" style="margin:0;">${esc(t('checklistTitle'))}</h2>
        <span class="badge badge-ok">${boughtCount}/${plan.items.length} ${esc(t('boughtDone'))}</span>
      </div>
      <p class="section-sub" style="margin-bottom:6px;">
        ${esc(t('checklistSub'))} <a href="#rates" class="no-print" style="font-weight:700;">${esc(t('editRatesLink'))}</a>
      </p>
      ${listHtml}
      <div class="banner banner-warn" style="margin-top:14px;margin-bottom:0;">
        ${esc(t('disclaimerBox'))}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-buy]').forEach(cb => {
    cb.addEventListener('change', () => {
      state.checked[cb.dataset.buy] = cb.checked;
      storage.setChecked(state.checked);
      renderPlanSummaryAndList();
    });
  });

  document.getElementById('btn-wa-share')?.addEventListener('click', () => openWhatsApp(buildParchaText()));
  document.getElementById('btn-copy-parcha')?.addEventListener('click', () => copyText(buildParchaText()));
  document.getElementById('btn-print-parcha')?.addEventListener('click', () => window.print());
  document.getElementById('btn-save-event')?.addEventListener('click', () => {
    const cleanName = (state.draft.name || '').trim() || `${t('et_' + state.draft.eventType)} (${rawGuests})`;
    const isExisting = state.draft.id && state.events.some(e => e.id === state.draft.id);
    if (!isExisting && state.events.length >= FREE_SAVED_LIMIT) {
      // Still allow saving locally in demo mode with clear notice about free tier limit
      toast(state.lang === 'hi'
        ? `डेमो मोड: ${FREE_SAVED_LIMIT} से ज़्यादा इवेंट सेव किए गए (प्लान: ₹99 इवेंट पास, आज ₹0)`
        : `Demo mode: saved beyond ${FREE_SAVED_LIMIT} free slots (Event Pass ₹99 planned, ₹0 today)`);
    }
    const entry = {
      ...getEffectiveDraft(),
      id: isExisting ? state.draft.id : `ev_${Date.now()}`,
      name: cleanName.slice(0, 100),
      totalCost: plan.totalCost,
      totalGuests: rawGuests,
      sampleLoaded: false,
      savedAt: new Date().toISOString(),
    };
    if (isExisting) {
      state.events = state.events.map(e => (e.id === entry.id ? entry : e));
    } else {
      state.events = [entry, ...state.events];
    }
    state.draft.id = entry.id;
    state.draft.sampleLoaded = false;
    storage.setDraft(state.draft);
    storage.saveEvents(state.events);
    toast(t('savedToast'));
    renderPlanSummaryAndList();
  });
}

function renderPlan() {
  const d = state.draft;
  const dishesHtml = COURSE_GROUPS.map(g => {
    const list = DISHES.filter(x => x.course === g.id);
    return `
      <div class="dish-group">
        <div class="dish-group-title">${esc(localizedName(g))}</div>
        <div class="dish-grid">
          ${list.map(dish => {
            const sel = d.dishes.includes(dish.id);
            return `
              <label class="dish-chip ${sel ? 'selected' : ''}">
                <input type="checkbox" data-dish="${esc(dish.id)}" ${sel ? 'checked' : ''} />
                <span>${esc(localizedName(dish))}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('view-plan').innerHTML = `
    <div class="page-head no-print">
      <h1>${esc(t('planTitle'))}</h1>
      <p>${esc(t('planSub'))}</p>
    </div>

    <div class="live-jump-bar no-print">
      <div>
        <div class="field-hint" style="margin:0;">${esc(t('totalEstLabel'))}</div>
        <strong id="live-jump-total">—</strong>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="btn-jump-output">${esc(state.lang === 'hi' ? 'पर्चा देखें ↓' : 'See Parcha ↓')}</button>
    </div>

    <div class="card no-print" id="planner-form-card">
      <div class="field">
        <label for="ev-name">${esc(t('eventNameLabel'))}</label>
        <input id="ev-name" class="input" type="text" maxlength="100" value="${esc(d.name)}" placeholder="${esc(t('eventNamePlaceholder'))}" />
      </div>

      <div class="input-row">
        <div class="field">
          <label for="ev-type">${esc(t('eventTypeLabel'))}</label>
          <select id="ev-type" class="select">
            ${['bhandara', 'shaadi', 'puja', 'mundan', 'birthday', 'hostel'].map(k =>
              `<option value="${k}" ${d.eventType === k ? 'selected' : ''}>${esc(t('et_' + k))}</option>`
            ).join('')}
          </select>
        </div>
        <div class="field">
          <label for="ev-date">${esc(t('eventDateLabel'))}</label>
          <input id="ev-date" class="input" type="date" value="${esc(d.date)}" />
          <div class="field-hint" id="ev-date-display">${esc(formatDateDDMMYYYY(d.date))} (IST)</div>
        </div>
      </div>

      <div class="input-row-2">
        <div class="field">
          <label for="ev-adults">${esc(t('adultsLabel'))}</label>
          <input id="ev-adults" class="input" type="number" inputmode="numeric" min="0" max="5000" value="${esc(d.adults)}" />
          <input id="ev-adults-range" class="guest-range" type="range" min="10" max="1000" step="10" value="${esc(Math.min(1000, Math.max(10, Number(d.adults) || 10)))}" aria-label="Adults slider" />
        </div>
        <div class="field">
          <label for="ev-kids">${esc(t('kidsLabel'))}</label>
          <input id="ev-kids" class="input" type="number" inputmode="numeric" min="0" max="2000" value="${esc(d.kids)}" />
        </div>
      </div>

      <div class="field">
        <label>${esc(t('servingLabel'))}</label>
        <div class="pill-group" id="serving-pills">
          ${['pangat', 'buffet', 'dabba'].map(k =>
            `<button type="button" class="pill-btn" data-serving="${k}" aria-pressed="${d.serving === k}">${esc(t('sv_' + k))}</button>`
          ).join('')}
        </div>
      </div>

      <div class="input-row">
        <div class="field">
          <label for="ev-season">${esc(t('seasonLabel'))}</label>
          <select id="ev-season" class="select">
            ${['winter', 'summer', 'monsoon'].map(k =>
              `<option value="${k}" ${d.season === k ? 'selected' : ''}>${esc(t('sn_' + k))}</option>`
            ).join('')}
          </select>
        </div>
        <div class="field">
          <label for="ev-buffer">${esc(t('bufferLabel'))}</label>
          <input id="ev-buffer" class="input" type="number" inputmode="numeric" min="0" max="40" value="${esc(d.bufferPct)}" />
          <div class="field-hint">${esc(t('bufferHint'))}</div>
        </div>
      </div>

      <div class="field">
        <label>${esc(t('mediumLabel'))}</label>
        <div class="pill-group" id="medium-pills">
          ${['mix', 'refined', 'ghee'].map(k =>
            `<button type="button" class="pill-btn" data-medium="${k}" aria-pressed="${d.medium === k}">${esc(t('md_' + k))}</button>`
          ).join('')}
        </div>
      </div>

      <div class="field">
        <label class="switch-row" for="ev-jain">
          <div>
            <div style="font-weight:700;font-size:0.88rem;">${esc(t('jainToggle'))}</div>
            <div class="field-hint" style="margin:0;">${esc(t('jainHint'))}</div>
          </div>
          <input id="ev-jain" type="checkbox" ${d.jain ? 'checked' : ''} />
        </label>
      </div>

      <div class="field">
        <label for="ev-brand">${esc(t('brandLabel'))}</label>
        <input id="ev-brand" class="input" type="text" maxlength="60" value="${esc(state.brandName)}" placeholder="${esc(t('brandPlaceholder'))}" />
      </div>

      <hr style="border:none;border-top:1px solid var(--border);margin:14px 0;" />

      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <div>
          <strong style="font-size:1rem;">${esc(t('menuTitle'))}</strong>
          <div class="field-hint" id="dish-count-label">${d.dishes.length} ${esc(t('selectedCount'))}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn btn-outline btn-sm" id="btn-clear-dishes">${esc(t('clearMenu'))}</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-reset-draft">${esc(t('btnResetDraft'))}</button>
        </div>
      </div>

      ${dishesHtml}
    </div>

    <div id="plan-output"></div>
  `;

  const sync = () => {
    state.draft.sampleLoaded = false;
    storage.setDraft(state.draft);
    const cnt = document.getElementById('dish-count-label');
    if (cnt) cnt.textContent = `${state.draft.dishes.length} ${t('selectedCount')}`;
    renderPlanSummaryAndList();
  };

  document.getElementById('btn-jump-output')?.addEventListener('click', () => {
    document.getElementById('plan-output')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('ev-name').addEventListener('input', e => {
    state.draft.name = e.target.value.slice(0, 100);
    storage.setDraft(state.draft);
  });
  document.getElementById('ev-type').addEventListener('change', e => {
    state.draft.eventType = e.target.value;
    sync();
  });
  document.getElementById('ev-date').addEventListener('change', e => {
    state.draft.date = e.target.value || getTodayISTIso();
    document.getElementById('ev-date-display').textContent = `${formatDateDDMMYYYY(state.draft.date)} (IST)`;
    sync();
  });
  document.getElementById('ev-adults').addEventListener('input', e => {
    const v = e.target.value;
    state.draft.adults = v === '' ? '' : clampNum(v, 0, 5000, 0);
    const slider = document.getElementById('ev-adults-range');
    if (slider && v !== '') slider.value = Math.min(1000, Math.max(10, Number(state.draft.adults)));
    sync();
  });
  document.getElementById('ev-adults-range').addEventListener('input', e => {
    state.draft.adults = Number(e.target.value);
    document.getElementById('ev-adults').value = String(state.draft.adults);
    sync();
  });
  document.getElementById('ev-kids').addEventListener('input', e => {
    const v = e.target.value;
    state.draft.kids = v === '' ? '' : clampNum(v, 0, 2000, 0);
    sync();
  });
  document.getElementById('ev-season').addEventListener('change', e => {
    state.draft.season = e.target.value;
    sync();
  });
  document.getElementById('ev-buffer').addEventListener('input', e => {
    const v = e.target.value;
    state.draft.bufferPct = v === '' ? '' : clampNum(v, 0, 40, 10);
    sync();
  });
  document.getElementById('ev-jain').addEventListener('change', e => {
    state.draft.jain = e.target.checked;
    sync();
  });
  document.getElementById('ev-brand').addEventListener('input', e => {
    state.brandName = e.target.value.slice(0, 60);
    storage.setBrandName(state.brandName);
  });

  document.querySelectorAll('[data-serving]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.draft.serving = btn.dataset.serving;
      state.draft.bufferPct = SERVING_DEFAULTS[btn.dataset.serving].bufferPct;
      document.getElementById('ev-buffer').value = String(state.draft.bufferPct);
      document.querySelectorAll('[data-serving]').forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      sync();
    });
  });

  document.querySelectorAll('[data-medium]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.draft.medium = btn.dataset.medium;
      document.querySelectorAll('[data-medium]').forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      sync();
    });
  });

  document.querySelectorAll('[data-dish]').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.dish;
      if (cb.checked && !state.draft.dishes.includes(id)) state.draft.dishes.push(id);
      if (!cb.checked) state.draft.dishes = state.draft.dishes.filter(x => x !== id);
      cb.closest('.dish-chip')?.classList.toggle('selected', cb.checked);
      sync();
    });
  });

  document.getElementById('btn-clear-dishes').addEventListener('click', () => {
    state.draft.dishes = [];
    document.querySelectorAll('[data-dish]').forEach(cb => {
      cb.checked = false;
      cb.closest('.dish-chip')?.classList.remove('selected');
    });
    sync();
  });

  document.getElementById('btn-reset-draft').addEventListener('click', () => {
    state.draft = defaultDraft();
    state.checked = {};
    storage.setDraft(state.draft);
    storage.setChecked({});
    renderPlan();
  });

  renderPlanSummaryAndList();
}

function statusMeta(status) {
  switch (status) {
    case 'ok':        return { cls: 'badge-ok', text: t('st_ok') };
    case 'high':      return { cls: 'badge-warn', text: t('st_high') };
    case 'very_high': return { cls: 'badge-danger', text: t('st_very_high') };
    case 'low':       return { cls: 'badge-info', text: t('st_low') };
    case 'extra':     return { cls: 'badge-warn', text: t('st_extra') };
    default:          return { cls: 'badge-muted', text: t('st_blank') };
  }
}

function updateCheckSummary(evalRes) {
  const box = document.getElementById('check-summary-box');
  if (!box) return;
  const anyEntered = evalRes.rows.some(r => r.quotedQty !== null);
  if (!anyEntered) {
    box.innerHTML = `<div class="banner banner-info">${esc(t('checkHint'))}</div>`;
    return;
  }

  const diffSign = evalRes.netDiff > 0 ? '+' : '';
  const diffColor = evalRes.netDiff > 0 ? 'var(--danger)' : (evalRes.netDiff < 0 ? 'var(--info)' : 'var(--ok)');
  const hasHigh = evalRes.flaggedHighCount > 0;

  box.innerHTML = `
    <div class="summary-hero">
      <div class="kpi-grid" style="margin-top:0;">
        <div class="kpi-box">
          <div class="kpi-label">${esc(t('quotedTotalLabel'))}</div>
          <div class="kpi-val">${esc(formatINR(evalRes.quotedSubsetTotal))}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${esc(t('expectedTotalLabel'))}</div>
          <div class="kpi-val">${esc(formatINR(evalRes.expectedSubsetTotal))}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${esc(t('diffLabel'))}</div>
          <div class="kpi-val" style="color:${diffColor};">${esc(diffSign + formatINR(evalRes.netDiff))}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${esc(t('flaggedHighLabel'))} / ${esc(t('flaggedLowLabel'))}</div>
          <div class="kpi-val">${evalRes.flaggedHighCount} / ${evalRes.flaggedLowCount}</div>
        </div>
      </div>
      ${hasHigh ? `<button type="button" class="btn btn-whatsapp btn-block" id="btn-wa-halwai" style="margin-top:12px;">💬 ${esc(t('waAskHalwai'))}</button>` : ''}
    </div>
  `;
  document.getElementById('btn-wa-halwai')?.addEventListener('click', () => openWhatsApp(buildHalwaiAskText(evalRes)));
}

function renderCheck() {
  const eff = getEffectiveDraft();
  const plan = calculatePlan(eff, state.rates);
  const view = document.getElementById('view-check');

  if (!eff.dishes.length || plan.rawHeadcount <= 0) {
    view.innerHTML = `
      <div class="page-head">
        <h1>${esc(t('checkTitle'))}</h1>
      </div>
      <div class="card">
        <p>${esc(t('checkNoMenu'))}</p>
        <a href="#plan" class="btn btn-primary">${esc(t('goToPlan'))}</a>
      </div>
    `;
    return;
  }

  const evalRes = evaluateHalwaiQuote(plan, state.quotes, state.rates);

  view.innerHTML = `
    <div class="page-head">
      <h1>${esc(t('checkTitle'))}</h1>
      <p>${esc(t('checkSub').replace('{guests}', String(plan.rawHeadcount)))}</p>
    </div>

    ${state.quoteIsSample ? `<div class="banner banner-warn">${esc(t('sampleQuoteNote'))}</div>` : ''}

    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
      <button type="button" class="btn btn-outline btn-sm" id="btn-load-sample-quote">
        <span class="badge badge-sample">${esc(t('sampleBadge'))}</span> ${esc(t('loadSampleQuote'))}
      </button>
      <button type="button" class="btn btn-outline btn-sm" id="btn-clear-quotes">${esc(t('clearQuotes'))}</button>
    </div>

    <div id="check-summary-box"></div>

    <div class="card">
      ${evalRes.rows.map(r => {
        const sm = statusMeta(r.status);
        const val = state.quotes[r.id] !== undefined && state.quotes[r.id] !== '' ? state.quotes[r.id] : '';
        const diffTxt = r.quotedQty === null ? ''
          : (r.expectedQty === 0
              ? `${formatINR(r.costDiff)}`
              : `${r.diffPct > 0 ? '+' : ''}${r.diffPct}% · ${r.costDiff > 0 ? '+' : ''}${formatINR(r.costDiff)}`);
        return `
          <div class="check-row" data-check-row="${esc(r.id)}">
            <div class="check-row-top">
              <div class="check-row-title">${esc(localizedName(r))}</div>
              <span class="badge ${sm.cls}" data-status-badge="${esc(r.id)}">${esc(sm.text)}</span>
            </div>
            <div class="check-row-inputs">
              <div class="check-normal-box">
                <span>${esc(t('checkColNormal'))}</span>
                <strong>${esc(formatQty(r.expectedQty, r.unit, state.lang))}</strong>
              </div>
              <div>
                <label class="field-hint" for="q-${esc(r.id)}" style="display:block;margin:0 0 2px;">${esc(t('checkColQuoted'))} (${esc(unitLabel(r.unit, state.lang))})</label>
                <input id="q-${esc(r.id)}" class="input" style="min-height:38px;padding:6px 10px;" type="number" inputmode="decimal" min="0" max="50000" step="0.5" placeholder="0" value="${esc(val)}" data-quote-id="${esc(r.id)}" />
              </div>
            </div>
            <div class="check-diff-line" data-diff-line="${esc(r.id)}">${esc(diffTxt)}</div>
          </div>
        `;
      }).join('')}
      <div class="banner banner-warn" style="margin-top:10px;margin-bottom:0;">
        ${esc(t('halwaiDisclaimer'))}
      </div>
    </div>
  `;

  updateCheckSummary(evalRes);

  document.querySelectorAll('[data-quote-id]').forEach(inp => {
    inp.addEventListener('input', () => {
      const id = inp.dataset.quoteId;
      const v = inp.value;
      state.quoteIsSample = false;
      if (v === '' || Number(v) < 0 || !Number.isFinite(Number(v))) {
        delete state.quotes[id];
      } else {
        state.quotes[id] = clampNum(v, 0, 50000, 0);
      }
      storage.setQuotes(state.quotes);

      const updated = evaluateHalwaiQuote(plan, state.quotes, state.rates);
      const row = updated.rows.find(x => x.id === id);
      if (row) {
        const sm = statusMeta(row.status);
        const badge = view.querySelector(`[data-status-badge="${CSS.escape(id)}"]`);
        if (badge) { badge.className = `badge ${sm.cls}`; badge.textContent = sm.text; }
        const diffEl = view.querySelector(`[data-diff-line="${CSS.escape(id)}"]`);
        if (diffEl) {
          diffEl.textContent = row.quotedQty === null ? ''
            : (row.expectedQty === 0
                ? `${formatINR(row.costDiff)}`
                : `${row.diffPct > 0 ? '+' : ''}${row.diffPct}% · ${row.costDiff > 0 ? '+' : ''}${formatINR(row.costDiff)}`);
        }
      }
      updateCheckSummary(updated);
    });
  });

  document.getElementById('btn-load-sample-quote').addEventListener('click', () => {
    const q = {};
    for (const item of plan.items) {
      if (!item.checkable) continue;
      const factor = SAMPLE_HALWAI_QUOTE_FACTOR[item.id] || 1.15;
      q[item.id] = item.unit === 'cyl' || item.unit === 'pcs'
        ? Math.ceil(item.qty * factor)
        : Math.round(item.qty * factor * 2) / 2;
    }
    state.quotes = q;
    state.quoteIsSample = true;
    storage.setQuotes(q);
    renderCheck();
  });

  document.getElementById('btn-clear-quotes').addEventListener('click', () => {
    state.quotes = {};
    state.quoteIsSample = false;
    storage.setQuotes({});
    renderCheck();
  });
}

function renderRates() {
  const view = document.getElementById('view-rates');
  const groupsHtml = CATEGORIES.map(cat => {
    const ids = Object.entries(INGREDIENTS).filter(([, m]) => m.cat === cat.id);
    return `
      <div class="card">
        <div class="dish-group-title" style="margin-bottom:4px;">${esc(localizedName(cat))}</div>
        ${ids.map(([id, meta]) => `
          <div class="rate-row">
            <div>
              <div class="rate-name">${esc(localizedName(meta))}</div>
              <div class="rate-unit">${esc(t('rateUnitPrefix'))} ${esc(unitLabel(meta.unit, state.lang))}</div>
            </div>
            <input class="rate-input" type="number" inputmode="decimal" min="0" max="100000" step="0.5" value="${esc(state.rates[id] ?? meta.rateT2)}" data-rate-id="${esc(id)}" aria-label="${esc(localizedName(meta))} rate in rupees" />
          </div>
        `).join('')}
      </div>
    `;
  }).join('');

  view.innerHTML = `
    <div class="page-head">
      <h1>${esc(t('ratesTitle'))}</h1>
      <p>${esc(t('ratesSub'))}</p>
    </div>
    <div class="banner banner-warn">
      <span class="badge badge-sample">${esc(t('sampleBadge'))}</span> ${esc(t('rateNotice'))}
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
      <button type="button" class="btn ${state.ratePreset === 'tier2' ? 'btn-primary' : 'btn-outline'} btn-sm" id="rate-t2">${esc(t('presetTier2'))}</button>
      <button type="button" class="btn ${state.ratePreset === 'metro' ? 'btn-primary' : 'btn-outline'} btn-sm" id="rate-metro">${esc(t('presetMetro'))}</button>
      <button type="button" class="btn btn-outline btn-sm" id="rate-reset">${esc(t('presetReset'))}</button>
    </div>
    ${groupsHtml}
  `;

  view.querySelectorAll('[data-rate-id]').forEach(inp => {
    inp.addEventListener('input', () => {
      const id = inp.dataset.rateId;
      state.rates[id] = clampNum(inp.value, 0, 100000, INGREDIENTS[id].rateT2);
      state.ratePreset = 'custom';
      storage.setRates(state.rates);
      storage.setRatePreset('custom');
    });
  });

  document.getElementById('rate-t2').addEventListener('click', () => {
    state.rates = getDefaultRates('tier2');
    state.ratePreset = 'tier2';
    storage.setRates(state.rates);
    storage.setRatePreset('tier2');
    renderRates();
  });
  document.getElementById('rate-metro').addEventListener('click', () => {
    state.rates = getDefaultRates('metro');
    state.ratePreset = 'metro';
    storage.setRates(state.rates);
    storage.setRatePreset('metro');
    renderRates();
  });
  document.getElementById('rate-reset').addEventListener('click', () => {
    state.rates = getDefaultRates('tier2');
    state.ratePreset = 'tier2';
    storage.setRates(state.rates);
    storage.setRatePreset('tier2');
    renderRates();
  });
}

function renderSaved() {
  const view = document.getElementById('view-saved');
  const cards = state.events.length
    ? state.events.map(ev => `
        <div class="card saved-card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <strong style="font-size:1rem;">${esc(ev.name)}</strong>
            <strong style="color:var(--primary);white-space:nowrap;">${esc(formatINR(ev.totalCost || 0))}</strong>
          </div>
          <div class="saved-meta">
            <span>📅 ${esc(formatDateDDMMYYYY(ev.date))}</span>
            <span>👥 ${esc(ev.totalGuests)} ${esc(t('guestsWord'))}</span>
            <span>${esc(t('sv_' + (ev.serving || 'pangat')))}</span>
            <span>${esc(t('savedOnLabel'))}: ${esc(formatDateTimeIST(ev.savedAt))}</span>
          </div>
          <div class="saved-actions">
            <button type="button" class="btn btn-primary btn-sm" data-ev-load="${esc(ev.id)}">${esc(t('btnLoad'))}</button>
            <button type="button" class="btn btn-outline btn-sm" data-ev-dup="${esc(ev.id)}">${esc(t('btnDuplicate'))}</button>
            <button type="button" class="btn btn-danger btn-sm" data-ev-del="${esc(ev.id)}">${esc(t('btnDelete'))}</button>
          </div>
        </div>
      `).join('')
    : `<div class="card"><p style="margin:0;color:var(--ink-muted);">${esc(t('noSavedEvents'))}</p></div>`;

  view.innerHTML = `
    <div class="page-head">
      <h1>${esc(t('savedTitle'))}</h1>
      <p>${esc(t('savedSub'))}</p>
    </div>
    ${cards}

    <div class="card" style="background:var(--surface-soft);margin-top:16px;">
      <h2 class="section-title" style="margin-top:0;">${esc(t('dpdpBoxTitle'))}</h2>
      <p class="section-sub">${esc(t('dpdpBoxDesc'))}</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button type="button" class="btn btn-outline btn-sm" id="btn-export-json">⬇️ ${esc(t('btnExport'))}</button>
        <button type="button" class="btn btn-danger btn-sm" id="btn-wipe-all">🗑️ ${esc(t('btnWipe'))}</button>
      </div>
    </div>
  `;

  view.querySelectorAll('[data-ev-load]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ev = state.events.find(e => e.id === btn.dataset.evLoad);
      if (!ev) return;
      state.draft = normalizeDraft(ev);
      storage.setDraft(state.draft);
      navigate('plan');
    });
  });

  view.querySelectorAll('[data-ev-dup]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ev = state.events.find(e => e.id === btn.dataset.evDup);
      if (!ev) return;
      const copy = {
        ...ev,
        id: `ev_${Date.now()}`,
        name: `${ev.name} (Copy)`.slice(0, 100),
        savedAt: new Date().toISOString(),
      };
      state.events = [copy, ...state.events];
      storage.saveEvents(state.events);
      renderSaved();
    });
  });

  view.querySelectorAll('[data-ev-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.events = state.events.filter(e => e.id !== btn.dataset.evDel);
      storage.saveEvents(state.events);
      renderSaved();
    });
  });

  document.getElementById('btn-export-json').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(storage.exportAll(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rasoinaap-backup-${getTodayISTIso()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  document.getElementById('btn-wipe-all').addEventListener('click', () => {
    if (!confirm(t('wipeConfirm'))) return;
    storage.clearAll();
    state.draft = defaultDraft();
    state.rates = getDefaultRates('tier2');
    state.ratePreset = 'tier2';
    state.events = [];
    state.checked = {};
    state.quotes = {};
    state.feedback = [];
    state.brandName = '';
    toast(t('wipedToast'));
    renderSaved();
  });
}

function renderPricing() {
  const freeItems = T[state.lang].planFreeItems.map(i => `<li>${esc(i)}</li>`).join('');
  const passItems = T[state.lang].planPassItems.map(i => `<li>${esc(i)}</li>`).join('');
  const proItems = T[state.lang].planProItems.map(i => `<li>${esc(i)}</li>`).join('');

  document.getElementById('view-pricing').innerHTML = `
    <div class="page-head">
      <h1>${esc(t('pricingTitle'))}</h1>
      <p>${esc(t('pricingSub'))}</p>
    </div>
    <div class="banner banner-info">
      <strong>${esc(t('upiBanner'))}</strong>
    </div>
    <div class="grid grid-3">
      <div class="price-card">
        <div style="font-weight:800;font-size:1.05rem;">${esc(t('planFreeName'))}</div>
        <div><span class="price-amount">${esc(t('planFreePrice'))}</span> <span class="field-hint">/ ${esc(t('planFreeCycle'))}</span></div>
        <ul class="price-list">${freeItems}</ul>
        <a href="#plan" class="btn btn-outline btn-block">${esc(t('planFreeCta'))}</a>
      </div>

      <div class="price-card featured">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span style="font-weight:800;font-size:1.05rem;">${esc(t('planPassName'))}</span>
          <span class="badge badge-sample">${esc(t('planPassBadge'))}</span>
        </div>
        <div><span class="price-amount">${esc(t('planPassPrice'))}</span> <span class="field-hint">${esc(t('planPassCycle'))}</span></div>
        <ul class="price-list">${passItems}</ul>
        <button type="button" class="btn btn-primary btn-block" data-pick-plan="Event Pass (₹99)">${esc(t('planPassCta'))}</button>
      </div>

      <div class="price-card">
        <div style="font-weight:800;font-size:1.05rem;">${esc(t('planProName'))}</div>
        <div><span class="price-amount">${esc(t('planProPrice'))}</span> <span class="field-hint">/ ${esc(t('planProCycle'))}</span></div>
        <ul class="price-list">${proItems}</ul>
        <button type="button" class="btn btn-outline btn-block" data-pick-plan="Halwai / Committee Pro (₹199/mo)">${esc(t('planProCta'))}</button>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-pick-plan]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedPlanInterest = btn.dataset.pickPlan;
      navigate('feedback');
    });
  });
}

function renderFeedback() {
  const view = document.getElementById('view-feedback');
  const savedList = state.feedback.length ? `
    <div class="card">
      <h2 class="section-title" style="margin-top:0;">${esc(t('fbSavedListTitle'))}</h2>
      ${state.feedback.map(item => `
        <div class="check-row" style="margin-bottom:8px;">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
            <strong>${esc(item.name || (state.lang === 'hi' ? 'अनाम' : 'Anonymous'))}</strong>
            <button type="button" class="btn btn-danger btn-sm" data-fb-del="${esc(item.id)}">${esc(t('btnDelete'))}</button>
          </div>
          <div class="field-hint">${esc(formatDateTimeIST(item.createdAt))} · ${esc(t('city_' + item.city))} · ${esc(t('role_' + item.role))}${item.interest ? ' · ' + esc(item.interest) : ''}</div>
          ${item.message ? `<p style="margin:6px 0 0;font-size:0.86rem;word-break:break-word;">${esc(item.message)}</p>` : ''}
        </div>
      `).join('')}
    </div>
  ` : '';

  view.innerHTML = `
    <div class="page-head">
      <h1>${esc(t('fbTitle'))}</h1>
      <p>${esc(t('fbSub'))}</p>
    </div>
    <div class="banner banner-warn">${esc(t('fbDemoBanner'))}</div>

    <form class="card" id="fb-form" novalidate>
      <div id="fb-error" class="banner banner-danger" role="alert" hidden></div>

      <div class="field">
        <label for="fb-name">${esc(t('fbName'))}</label>
        <input id="fb-name" class="input" type="text" maxlength="80" autocomplete="name" />
      </div>
      <div class="field">
        <label for="fb-contact">${esc(t('fbContact'))}</label>
        <input id="fb-contact" class="input" type="text" maxlength="100" placeholder="9876543210 / name@example.com" />
      </div>
      <div class="input-row">
        <div class="field">
          <label for="fb-city">${esc(t('fbCity'))}</label>
          <select id="fb-city" class="select">
            ${['tier2', 'tier3', 'rural', 'metro'].map(k => `<option value="${k}">${esc(t('city_' + k))}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="fb-role">${esc(t('fbRole'))}</label>
          <select id="fb-role" class="select">
            ${['family', 'committee', 'halwai', 'student'].map(k => `<option value="${k}">${esc(t('role_' + k))}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field">
        <label for="fb-interest">${esc(t('fbInterest'))}</label>
        <select id="fb-interest" class="select">
          <option value="">—</option>
          <option value="Family Free (₹0)" ${state.selectedPlanInterest.includes('Free') ? 'selected' : ''}>Family Free (₹0)</option>
          <option value="Event Pass (₹99)" ${state.selectedPlanInterest.includes('99)') ? 'selected' : ''}>Event Pass (₹99)</option>
          <option value="Halwai / Committee Pro (₹199/mo)" ${state.selectedPlanInterest.includes('199') ? 'selected' : ''}>Halwai / Committee Pro (₹199/mo)</option>
        </select>
      </div>
      <div class="field">
        <label for="fb-msg">${esc(t('fbMsg'))}</label>
        <textarea id="fb-msg" class="textarea" maxlength="600" placeholder="${esc(t('fbMsgPlaceholder'))}"></textarea>
      </div>
      <div class="field">
        <label class="consent-label" for="fb-consent">
          <input id="fb-consent" type="checkbox" />
          <span>${esc(t('fbConsent'))}</span>
        </label>
      </div>
      <button type="submit" class="btn btn-primary btn-block">${esc(t('fbSubmit'))}</button>
    </form>

    ${savedList}
  `;

  document.getElementById('fb-form').addEventListener('submit', e => {
    e.preventDefault();
    const errEl = document.getElementById('fb-error');
    const name = document.getElementById('fb-name').value.trim().slice(0, 80);
    const contact = document.getElementById('fb-contact').value.trim().slice(0, 100);
    const city = document.getElementById('fb-city').value;
    const role = document.getElementById('fb-role').value;
    const interest = document.getElementById('fb-interest').value;
    const message = document.getElementById('fb-msg').value.trim().slice(0, 600);
    const consent = document.getElementById('fb-consent').checked;

    const showErr = msg => {
      errEl.textContent = msg;
      errEl.hidden = false;
      errEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    if (!consent) return showErr(t('fbErrConsent'));
    if (!message && !interest) return showErr(t('fbErrMsg'));
    if (contact) {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
      const isINPhone = /^(\+91[\s-]?)?[6-9]\d{9}$/.test(contact.replace(/\s+/g, ''));
      if (!isEmail && !isINPhone) return showErr(t('fbErrContact'));
    }

    errEl.hidden = true;
    const item = {
      id: `fb_${Date.now()}`,
      name,
      contact,
      city,
      role,
      interest,
      message,
      consented: true,
      createdAt: new Date().toISOString(),
    };
    state.feedback = [item, ...state.feedback];
    storage.saveFeedback(state.feedback);
    state.selectedPlanInterest = '';
    toast(t('fbSavedToast'));
    renderFeedback();
  });

  view.querySelectorAll('[data-fb-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.feedback = state.feedback.filter(f => f.id !== btn.dataset.fbDel);
      storage.saveFeedback(state.feedback);
      renderFeedback();
    });
  });
}

function renderPrivacy() {
  const hi = state.lang === 'hi';
  document.getElementById('view-privacy').innerHTML = `
    <div class="page-head"><h1>${esc(t('privacyTitle'))}</h1></div>
    <div class="banner banner-danger">${esc(t('draftBanner'))}</div>
    <div class="card prose">
      ${hi ? `
        <h2>1. हम कौन सा डेटा लेते हैं?</h2>
        <p>रसोईनाप को बिना साइन-अप के इस्तेमाल किया जा सकता है। यह आधार, पैन, बैंक खाता, स्वास्थ्य या बच्चों का कोई डेटा नहीं माँगता।</p>
        <h2>2. आपका डेटा कहाँ रहता है?</h2>
        <p>आपके इवेंट, मंडी भाव, हलवाई पर्चा तुलना और डेमो मोड के सुझाव केवल आपके फ़ोन/कंप्यूटर के ब्राउज़र (<code>localStorage</code>) में रहते हैं। कोई भी डेटा बाहरी सर्वर पर नहीं भेजा जाता। कोई विज्ञापन, कुकी ट्रैकर या एनालिटिक्स नहीं लगा है।</p>
        <h2>3. सहमति और हटाने का अधिकार (DPDP Act 2023)</h2>
        <p>फीडबैक/वेटलिस्ट फ़ॉर्म में आपकी स्पष्ट सहमति (चेकबॉक्स) ज़रूरी है। आप <a href="#saved">सेव</a> टैब में जाकर कभी भी अपना पूरा डेटा JSON में डाउनलोड कर सकते हैं या एक टैप में हमेशा के लिए हटा सकते हैं।</p>
        <h2>4. WhatsApp शेयर</h2>
        <p>"WhatsApp पर भेजें" बटन केवल आपका खुद का WhatsApp ऐप खोलता है और तैयार मैसेज रखता है। हम किसी को कोई मैसेज अपने आप नहीं भेजते।</p>
        <h2>5. संपर्क (ड्राफ्ट)</h2>
        <p>यह एक ₹0 डेमो बिल्ड है। असली कमर्शियल लॉन्च से पहले संस्थापक यहाँ अपना असली ईमेल व शिकायत अधिकारी (Grievance Officer) विवरण जोड़ेंगे।</p>
      ` : `
        <h2>1. What data we collect</h2>
        <p>RasoiNaap works with zero signup. It does <strong>not</strong> ask for Aadhaar, PAN, bank details, health records, or children’s personal data.</p>
        <h2>2. Where your data is stored</h2>
        <p>Your events, custom mandi ₹ rates, halwai quote comparisons, and demo-mode feedback entries stay strictly in your device’s browser storage (<code>localStorage</code>). Nothing is sent to any external server. There are no ads, third-party trackers, or analytics scripts.</p>
        <h2>3. Consent, access &amp; erasure (India’s DPDP Act, 2023)</h2>
        <p>The feedback/waitlist form requires an unchecked explicit consent box. You can download all stored data as JSON or permanently wipe every entry in one tap from the <a href="#saved">Saved</a> tab.</p>
        <h2>4. WhatsApp sharing</h2>
        <p>Tapping "Share on WhatsApp" only opens WhatsApp on your own device with a pre-filled text draft. You choose whether and whom to send it to. We never message anyone on your behalf.</p>
        <h2>5. Grievance contact (placeholder draft)</h2>
        <p>This is a ₹0 demo build with no backend database. Before commercial launch, the founder must insert a real email address and Grievance Officer contact here.</p>
      `}
      <p class="field-hint">${esc(hi ? 'अंतिम ड्राफ्ट अपडेट: 29/12/2026 (IST)' : 'Draft last updated: 29/12/2026 (IST)')}</p>
    </div>
  `;
}

function renderTerms() {
  const hi = state.lang === 'hi';
  document.getElementById('view-terms').innerHTML = `
    <div class="page-head"><h1>${esc(t('termsTitle'))}</h1></div>
    <div class="banner banner-danger">${esc(t('draftBanner'))}</div>
    <div class="card prose">
      ${hi ? `
        <h2>1. केवल अनुमान और योजना के लिए</h2>
        <p>रसोईनाप में दिए गए राशन, तेल, घी, गैस और कीमत के आँकड़े सामान्य शाकाहारी भारतीय रसोई के अनुमान हैं। अंतिम खरीदारी से पहले अपने हलवाई या रसोइए से मात्रा की पुष्टि ज़रूर करें।</p>
        <h2>2. हलवाई पर्चा जाँच</h2>
        <p>यह फ़ीचर सिर्फ़ सामान्य औसत से तुलना दिखाता है ताकि आप शांति से सवाल पूछ सकें। यह किसी भी विक्रेता या हलवाई पर धोखाधड़ी का आरोप नहीं है और न ही कानूनी या वित्तीय सलाह है।</p>
        <h2>3. नमूना भाव और डेमो भुगतान</h2>
        <p>शुरुआती मंडी ₹ भाव और नमूना इवेंट केवल डेमो उदाहरण हैं। अभी कोई असली भुगतान नहीं लिया जा रहा है ("UPI पेमेंट जल्द आ रहा है")।</p>
        <h2>4. ज़िम्मेदारी की सीमा</h2>
        <p>यह टूल "जैसा है" (as-is) दिया जाता है। खाना कम या ज़्यादा पड़ने, दाम बदलने या ब्राउज़र डेटा साफ़ होने से हुए नुकसान के लिए यह डेमो ज़िम्मेदार नहीं होगा।</p>
      ` : `
        <h2>1. Planning estimates only</h2>
        <p>All ingredient weights, LPG cylinder counts, and ₹ costs shown in RasoiNaap are general vegetarian Indian kitchen estimates for planning. Always confirm final shopping quantities with your halwai or cook.</p>
        <h2>2. Halwai Parcha Check</h2>
        <p>This comparison highlights differences against typical recipe norms to help you ask polite questions. It does not accuse any vendor or cook of wrongdoing, and it is not legal, tax, or financial advice.</p>
        <h2>3. Sample prices &amp; demo billing</h2>
        <p>Starter mandi ₹ rates and preset events are clearly labelled samples. No real payments are accepted today ("UPI payments coming soon").</p>
        <h2>4. Limitation of liability</h2>
        <p>This demo build is provided "as is" without warranty. RasoiNaap is not liable for food shortages, surplus, local price changes, or loss of data if browser storage is cleared.</p>
      `}
      <p class="field-hint">${esc(hi ? 'अंतिम ड्राफ्ट अपडेट: 29/12/2026 (IST)' : 'Draft last updated: 29/12/2026 (IST)')}</p>
    </div>
  `;
}

function renderCurrentView() {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById(`view-${state.route}`);
  if (target) target.classList.add('active');

  switch (state.route) {
    case 'home':     renderHome(); break;
    case 'plan':     renderPlan(); break;
    case 'check':    renderCheck(); break;
    case 'rates':    renderRates(); break;
    case 'saved':    renderSaved(); break;
    case 'pricing':  renderPricing(); break;
    case 'feedback': renderFeedback(); break;
    case 'privacy':  renderPrivacy(); break;
    case 'terms':    renderTerms(); break;
  }
}

function setLang(lang) {
  state.lang = lang === 'hi' ? 'hi' : 'en';
  storage.setLang(state.lang);
  updateChrome();
  renderCurrentView();
}

function init() {
  // Language switcher
  document.getElementById('lang-en').addEventListener('click', () => setLang('en'));
  document.getElementById('lang-hi').addEventListener('click', () => setLang('hi'));
  document.getElementById('brand-home-btn').addEventListener('click', () => navigate('home'));

  // PWA install prompt
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    const btn = document.getElementById('install-btn');
    btn.hidden = false;
  });
  document.getElementById('install-btn').addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    try { await state.deferredInstallPrompt.userChoice; } catch {}
    state.deferredInstallPrompt = null;
    document.getElementById('install-btn').hidden = true;
  });
  window.addEventListener('appinstalled', () => {
    document.getElementById('install-btn').hidden = true;
  });

  // Service worker registration for offline PWA
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js')
      .then(() => {
        state.offlineReady = true;
        updateChrome();
      })
      .catch(() => {});
  }

  // Router
  window.addEventListener('hashchange', () => {
    clearToast();
    state.route = parseRoute();
    renderCurrentView();
    updateNavActive();
    window.scrollTo({ top: 0, behavior: 'auto' });
  });

  state.route = parseRoute();
  updateChrome();
  renderCurrentView();
}

init();
