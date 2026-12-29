// Calculation engine, Halwai Parcha Check, Indian ₹ lakh/crore formatting & IST DD/MM/YYYY date helpers.
import { DISHES, INGREDIENTS } from './data.js';

export const SERVING_DEFAULTS = {
  pangat: { bufferPct: 10, wasteBaselinePct: 18 },
  buffet: { bufferPct: 15, wasteBaselinePct: 28 },
  dabba:  { bufferPct: 5,  wasteBaselinePct: 12 },
};

// Format Indian Rupee using lakh/crore grouping (e.g. ₹1,24,500)
export function formatINR(amount, decimals = 0) {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '₹0';
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  return sign + '₹' + abs.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// Compact Indian unit helper for large numbers (e.g. ₹1.45 Lakh / ₹1.45 लाख)
export function formatCompactINR(amount, lang = 'en') {
  const n = Number(amount) || 0;
  if (Math.abs(n) >= 1e7) {
    return `₹${(n / 1e7).toFixed(2)} ${lang === 'hi' ? 'करोड़' : 'Cr'}`;
  }
  if (Math.abs(n) >= 1e5) {
    return `₹${(n / 1e5).toFixed(2)} ${lang === 'hi' ? 'लाख' : 'Lakh'}`;
  }
  return formatINR(Math.round(n));
}

// Today's date in IST as YYYY-MM-DD (for native date input value)
export function getTodayISTIso() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

// Format YYYY-MM-DD or timestamp into DD/MM/YYYY in IST
export function formatDateDDMMYYYY(value) {
  if (!value) return '—';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-');
    return `${d}/${m}/${y}`;
  }
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(dt);
}

// Format timestamp into DD/MM/YYYY, HH:MM IST
export function formatDateTimeIST(value) {
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '—';
  const d = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(dt);
  return `${d} IST`;
}

// Pretty quantity formatting in kg/g, L/ml, pcs, cyl
export function formatQty(qty, unit, lang = 'en') {
  const n = Number(qty);
  if (!Number.isFinite(n) || n <= 0) return '0';
  if (unit === 'kg') {
    if (n < 1) {
      const g = Math.ceil((n * 1000) / 10) * 10;
      return `${g} ${lang === 'hi' ? 'ग्राम' : 'g'}`;
    }
    return `${roundSmart(n)} ${lang === 'hi' ? 'किग्रा' : 'kg'}`;
  }
  if (unit === 'l') {
    if (n < 1) {
      const ml = Math.ceil((n * 1000) / 10) * 10;
      return `${ml} ${lang === 'hi' ? 'मिली' : 'ml'}`;
    }
    return `${roundSmart(n)} ${lang === 'hi' ? 'लीटर' : 'L'}`;
  }
  if (unit === 'pcs') {
    return `${Math.ceil(n)} ${lang === 'hi' ? 'पीस' : 'pcs'}`;
  }
  if (unit === 'cyl') {
    return `${Math.ceil(n)} ${lang === 'hi' ? 'सिलेंडर' : (Math.ceil(n) === 1 ? 'cylinder' : 'cylinders')}`;
  }
  if (unit === 'pkt') {
    return `${Math.ceil(n)} ${lang === 'hi' ? 'पैक' : (Math.ceil(n) === 1 ? 'pack' : 'packs')}`;
  }
  return `${roundSmart(n)} ${unit}`;
}

export function roundSmart(n) {
  if (n >= 20) return Math.round(n * 2) / 2;   // nearest 0.5
  if (n >= 5) return Math.round(n * 4) / 4;    // nearest 0.25
  return Math.round(n * 10) / 10;              // nearest 0.1
}

function balanceMultiplier(course, count) {
  if (count <= 1) return 1.0;
  if (course === 'drinks' || course === 'sides') return 1.0;
  if (count === 2) return 0.78;
  if (count === 3) return 0.62;
  return Math.max(0.45, 2.05 / count);
}

function seasonMultiplier(dishSeason, eventSeason) {
  if (eventSeason === 'winter') {
    if (dishSeason === 'sweet' || dishSeason === 'warm_drink') return 1.12;
    if (dishSeason === 'fried') return 1.06;
    if (dishSeason === 'cool') return 0.8;
  } else if (eventSeason === 'summer') {
    if (dishSeason === 'cool') return 1.28;
    if (dishSeason === 'warm_drink') return 0.78;
    if (dishSeason === 'sweet' || dishSeason === 'fried' || dishSeason === 'rich') return 0.9;
  } else if (eventSeason === 'monsoon') {
    if (dishSeason === 'warm_drink') return 1.15;
    if (dishSeason === 'cool') return 0.92;
  }
  return 1.0;
}

export function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function calculatePlan(event, rates) {
  const adults = clampNum(event.adults, 0, 5000, 100);
  const kids = clampNum(event.kids, 0, 2000, 0);
  const bufferPct = clampNum(event.bufferPct, 0, 40, 10);
  const serving = SERVING_DEFAULTS[event.serving] ? event.serving : 'pangat';
  const season = ['winter', 'summer', 'monsoon'].includes(event.season) ? event.season : 'winter';
  const medium = ['ghee', 'refined', 'mix'].includes(event.medium) ? event.medium : 'mix';
  const jain = Boolean(event.jain);

  const selectedIds = Array.isArray(event.dishes) ? event.dishes : [];
  const selectedDishes = DISHES.filter(d => selectedIds.includes(d.id));

  // Total headcount & effective adult portions (kids ≈ 0.55 adult portion)
  const rawHeadcount = adults + kids;
  const effectivePortions = adults + kids * 0.55;
  const multiplierBase = effectivePortions * (1 + bufferPct / 100);

  // Count dishes per course for smart multi-dish portion balancing
  const courseCounts = {};
  for (const d of selectedDishes) {
    courseCounts[d.course] = (courseCounts[d.course] || 0) + 1;
  }

  const rawTotals = {};
  let totalGasWeight = 0;

  const add = (ingId, amount) => {
    if (amount <= 0) return;
    if (jain && INGREDIENTS[ingId]?.allium) return;
    rawTotals[ingId] = (rawTotals[ingId] || 0) + amount;
  };

  for (const dish of selectedDishes) {
    const bMult = balanceMultiplier(dish.course, courseCounts[dish.course] || 1);
    const sMult = seasonMultiplier(dish.season, season);
    // For disposables/water bottles, base off actual headcount (not reduced kid portions)
    const isCountItem = dish.id === 'water_bottles' || dish.id === 'disposables';
    const base = isCountItem ? rawHeadcount * (1 + bufferPct / 100) : multiplierBase;

    totalGasWeight += dish.gasWeight * (effectivePortions / 100) * (1 + bufferPct / 100) * bMult;

    for (const [key, perHead] of Object.entries(dish.items)) {
      const qty = base * perHead * bMult * (isCountItem ? (key === 'water_btl' && season === 'summer' ? 1.3 : 1.0) : sMult);

      if (key === 'fat_fry') {
        if (medium === 'ghee') add('desi_ghee', qty);
        else if (medium === 'refined') add('refined_oil', qty);
        else { add('refined_oil', qty * 0.7); add('desi_ghee', qty * 0.3); }
      } else if (key === 'fat_cook') {
        if (medium === 'ghee') add('desi_ghee', qty);
        else if (medium === 'refined') add('refined_oil', qty);
        else { add('refined_oil', qty * 0.55); add('desi_ghee', qty * 0.45); }
      } else if (key === 'fat_sweet') {
        if (medium === 'refined') { add('desi_ghee', qty * 0.5); add('refined_oil', qty * 0.5); }
        else add('desi_ghee', qty);
      } else {
        add(key, qty);
      }
    }
  }

  // Commercial 19kg LPG cylinders estimate (roughly 1 cylinder per ~3.8 gas-weight units)
  if (totalGasWeight > 0) {
    const cylEst = Math.max(1, Math.ceil(totalGasWeight / 3.8));
    rawTotals.lpg_cyl = cylEst;
  }

  // Build itemized shopping list with rounded display quantities & ₹ costs
  const items = [];
  let totalCost = 0;
  let totalKgWeight = 0;

  for (const [ingId, rawQty] of Object.entries(rawTotals)) {
    const meta = INGREDIENTS[ingId];
    if (!meta || rawQty <= 0) continue;

    let finalQty = rawQty;
    if (meta.unit === 'kg' || meta.unit === 'l') {
      finalQty = rawQty < 1 ? Math.ceil((rawQty * 1000) / 10) * 10 / 1000 : roundSmart(rawQty);
      totalKgWeight += finalQty;
    } else {
      finalQty = Math.ceil(rawQty);
    }

    const rate = clampNum(rates?.[ingId], 0, 100000, meta.rateT2);
    const cost = Math.round(finalQty * rate);
    totalCost += cost;

    items.push({
      id: ingId,
      cat: meta.cat,
      en: meta.en,
      hi: meta.hi,
      unit: meta.unit,
      qty: finalQty,
      rate,
      cost,
      checkable: Boolean(meta.checkable),
    });
  }

  const costPerGuest = rawHeadcount > 0 ? Math.round(totalCost / rawHeadcount) : 0;

  // Transparent estimate of savings vs typical 25-28% buffet / 18% pangat over-ordering
  const wasteBase = SERVING_DEFAULTS[serving].wasteBaselinePct;
  const estSavingsVsOverOrder = bufferPct < wasteBase
    ? Math.round(totalCost * ((wasteBase - bufferPct) / (100 + bufferPct)))
    : 0;

  return {
    rawHeadcount,
    effectivePortions: Math.round(effectivePortions * 10) / 10,
    totalCost,
    costPerGuest,
    totalKgWeight: Math.round(totalKgWeight * 10) / 10,
    lpgCylinders: rawTotals.lpg_cyl || 0,
    estSavingsVsOverOrder,
    wasteBasePct: wasteBase,
    items,
  };
}

// Halwai Parcha Check: compare quoted quantities against RasoiNaap estimated norms
export function evaluateHalwaiQuote(planResult, quotes, rates) {
  const rows = [];
  let expectedSubsetTotal = 0;
  let quotedSubsetTotal = 0;
  let flaggedHighCount = 0;
  let flaggedLowCount = 0;

  // Include all checkable items present in plan OR typed by user
  const relevantIds = new Set(
    planResult.items.filter(i => i.checkable).map(i => i.id)
  );
  for (const [id, q] of Object.entries(quotes || {})) {
    if (INGREDIENTS[id] && Number(q) > 0) relevantIds.add(id);
  }

  for (const id of relevantIds) {
    const meta = INGREDIENTS[id];
    const planItem = planResult.items.find(i => i.id === id);
    const expectedQty = planItem ? planItem.qty : 0;
    const rawQuote = quotes?.[id];
    const hasQuote = rawQuote !== '' && rawQuote !== undefined && rawQuote !== null && Number.isFinite(Number(rawQuote)) && Number(rawQuote) >= 0;
    const quotedQty = hasQuote ? Number(rawQuote) : null;
    const rate = clampNum(rates?.[id], 0, 100000, meta.rateT2);

    let status = 'blank';
    let diffPct = null;
    let costDiff = 0;

    if (hasQuote) {
      expectedSubsetTotal += Math.round(expectedQty * rate);
      quotedSubsetTotal += Math.round(quotedQty * rate);
      costDiff = Math.round((quotedQty - expectedQty) * rate);

      if (expectedQty === 0) {
        status = quotedQty > 0 ? 'extra' : 'ok';
        if (quotedQty > 0) flaggedHighCount++;
      } else {
        diffPct = Math.round(((quotedQty - expectedQty) / expectedQty) * 100);
        if (diffPct > 35) { status = 'very_high'; flaggedHighCount++; }
        else if (diffPct > 15) { status = 'high'; flaggedHighCount++; }
        else if (diffPct < -15) { status = 'low'; flaggedLowCount++; }
        else { status = 'ok'; }
      }
    }

    rows.push({
      id,
      en: meta.en,
      hi: meta.hi,
      unit: meta.unit,
      rate,
      expectedQty,
      quotedQty,
      diffPct,
      costDiff,
      status,
    });
  }

  return {
    rows,
    expectedSubsetTotal,
    quotedSubsetTotal,
    netDiff: quotedSubsetTotal - expectedSubsetTotal,
    flaggedHighCount,
    flaggedLowCount,
  };
}
