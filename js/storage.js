// Safe localStorage persistence with full DPDP Act export & wipe controls.
import { getDefaultRates } from './data.js';

const KEYS = {
  LANG: 'rasoinaap_lang_v1',
  DRAFT: 'rasoinaap_draft_v1',
  RATES: 'rasoinaap_rates_v1',
  RATE_PRESET: 'rasoinaap_rate_preset_v1',
  EVENTS: 'rasoinaap_events_v1',
  CHECKED: 'rasoinaap_checked_v1',
  QUOTES: 'rasoinaap_quotes_v1',
  FEEDBACK: 'rasoinaap_feedback_v1',
  BRAND_NAME: 'rasoinaap_brand_v1',
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const storage = {
  getLang() {
    try {
      const v = localStorage.getItem(KEYS.LANG);
      return v === 'hi' ? 'hi' : 'en';
    } catch { return 'en'; }
  },
  setLang(lang) {
    try { localStorage.setItem(KEYS.LANG, lang === 'hi' ? 'hi' : 'en'); } catch {}
  },

  getDraft() { return readJSON(KEYS.DRAFT, null); },
  setDraft(draft) { return writeJSON(KEYS.DRAFT, draft); },

  getRates() {
    const saved = readJSON(KEYS.RATES, null);
    const defaults = getDefaultRates('tier2');
    return saved && typeof saved === 'object' ? { ...defaults, ...saved } : defaults;
  },
  setRates(rates) { return writeJSON(KEYS.RATES, rates); },

  getRatePreset() {
    try { return localStorage.getItem(KEYS.RATE_PRESET) || 'tier2'; } catch { return 'tier2'; }
  },
  setRatePreset(p) {
    try { localStorage.setItem(KEYS.RATE_PRESET, p); } catch {}
  },

  getEvents() {
    const list = readJSON(KEYS.EVENTS, []);
    return Array.isArray(list) ? list : [];
  },
  saveEvents(list) { return writeJSON(KEYS.EVENTS, list); },

  getChecked() {
    const obj = readJSON(KEYS.CHECKED, {});
    return obj && typeof obj === 'object' ? obj : {};
  },
  setChecked(obj) { return writeJSON(KEYS.CHECKED, obj); },

  getQuotes() {
    const obj = readJSON(KEYS.QUOTES, {});
    return obj && typeof obj === 'object' ? obj : {};
  },
  setQuotes(obj) { return writeJSON(KEYS.QUOTES, obj); },

  getFeedback() {
    const list = readJSON(KEYS.FEEDBACK, []);
    return Array.isArray(list) ? list : [];
  },
  saveFeedback(list) { return writeJSON(KEYS.FEEDBACK, list); },

  getBrandName() {
    try { return localStorage.getItem(KEYS.BRAND_NAME) || ''; } catch { return ''; }
  },
  setBrandName(name) {
    try { localStorage.setItem(KEYS.BRAND_NAME, String(name || '').slice(0, 60)); } catch {}
  },

  exportAll() {
    return {
      app: 'RasoiNaap',
      exportedAtIST: new Date().toISOString(),
      lang: this.getLang(),
      draft: this.getDraft(),
      rates: this.getRates(),
      ratePreset: this.getRatePreset(),
      events: this.getEvents(),
      quotes: this.getQuotes(),
      feedback: this.getFeedback(),
      brandName: this.getBrandName(),
    };
  },

  clearAll() {
    try {
      Object.values(KEYS).forEach(k => localStorage.removeItem(k));
      return true;
    } catch {
      return false;
    }
  },
};
