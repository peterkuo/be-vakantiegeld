'use strict';

const el = id => document.getElementById(id);
const storageKey = 'be-vakantiegeld.language';
const stateKey = 'be-vakantiegeld.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  year: '2026',
  monthlyGrossCents: 350000,
  monthsWorked: 12,
  children: 0,
  customAnnualCents: null
});

let state = loadState();
let undoSnapshot = null;
let undoType = '';
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? (options.canUndo ? 4500 : 1800);
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (toastUndo) toastUndo.hidden = !options.canUndo;
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (toastUndo) toastUndo.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {}
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(cents, lang) {
  const locale = lang === 'nl' ? 'nl-BE' : 'en-IE';
  const sign = cents < 0 ? '−' : '';
  const abs = Math.abs(cents) / 100;
  return sign + '€ ' + abs.toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatEurCompact(cents, lang) {
  const locale = lang === 'nl' ? 'nl-BE' : 'en-IE';
  const abs = Math.abs(cents) / 100;
  return '€ ' + abs.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
}

function formatInputEur(cents, lang) {
  const val = cents / 100;
  if (lang === 'nl') {
    return Number.isInteger(val) ? String(val) : val.toFixed(2).replace('.', ',');
  }
  return Number.isInteger(val) ? String(val) : val.toFixed(2);
}

function fmtTemplate(str, vars) {
  let out = String(str || '');
  for (const [k, v] of Object.entries(vars)) out = out.replaceAll('{' + k + '}', String(v));
  return out;
}

function updateLawBanner() {
  const banner = el('lawReviewBanner');
  if (!banner) return;
  banner.hidden = !isLawReviewDue(new Date());
}

function syncFormControlsFromState() {
  const lang = currentLang();
  el('salaryInput').value = formatInputEur(state.monthlyGrossCents, lang);
  el('monthsInput').value = String(state.monthsWorked);
  el('childrenSelect').value = String(state.children);
  el('customAnnualInput').value = state.customAnnualCents !== null
    ? formatInputEur(state.customAnnualCents, lang)
    : '';
}

function checkSalary() {
  const input = el('salaryInput');
  const cents = parseEuroToCents(input.value);
  const annual = el('customAnnualInput');
  const annualInvalid = annual.value.trim() !== '' && parseEuroToCents(annual.value) === null;
  annual.setAttribute('aria-invalid', String(annualInvalid));
  const invalid = cents === null || annualInvalid;
  input.setAttribute('aria-invalid', String(cents === null));
  el('salaryError').textContent = invalid ? (currentLang() === 'nl' ? 'Ongeldig bedrag' : 'Invalid amount') + ' (€ 0 – 1 000 000)' : '';
  for (const id of ['printBtn', 'copyBtn', 'tabBreakdown']) el(id).disabled = invalid;
  document.body.classList.toggle('invalid-salary', invalid);
  return invalid ? null : cents;
}

function render() {
  if (checkSalary() === null) return;
  const lang = currentLang();
  const t = messages[lang];
  const res = evaluateDoubleHolidayPay(state);

  el('taxYearPill').textContent = state.year;

  for (const btn of document.querySelectorAll('.preset-btn')) {
    const pCents = Number(btn.dataset.preset);
    btn.textContent = formatEurCompact(pCents, lang);
    btn.classList.toggle('is-active', state.monthlyGrossCents === pCents);
  }
  for (const btn of document.querySelectorAll('.month-chip')) {
    const mVal = Number(btn.dataset.months);
    btn.classList.toggle('is-active', state.monthsWorked === mVal);
  }

  const netText = formatEur(res.netPayoutCents, lang);
  const ratioStr = res.netRatioPct.toFixed(1);
  const tierRateStr = (res.tier.rateBps / 100).toFixed(2);
  const pctApplied = ((DOUBLE_PCT * state.monthsWorked) / 12).toFixed(state.monthsWorked === 12 ? 0 : 1);

  el('heroNet').textContent = netText;
  el('mobileHeroNet').textContent = netText;
  el('mobileHeroRatio').textContent = `${ratioStr}%`;
  el('heroBadge').textContent = `${state.year} · ${state.monthsWorked}/12 · ${pctApplied}%`;

  el('heroSubGross').textContent = fmtTemplate(t.heroSubGross, {
    months: state.monthsWorked,
    gross: formatEur(res.grossDoubleCents, lang),
    tier: tierRateStr
  });
  el('heroSubNet').textContent = fmtTemplate(t.heroSubNet, {
    ratio: ratioStr,
    annualBase: formatEur(res.annualTaxableBaseCents, lang)
  });

  // Stacked ratio bar (empty when gross holiday pay is 0)
  if (res.grossDoubleCents <= 0) {
    el('barNet').style.width = '0%';
    el('barRsz').style.width = '0%';
    el('barTax').style.width = '0%';
  } else {
    const netPct = Math.max(0, (res.netPayoutCents / res.grossDoubleCents) * 100);
    const rszPct = Math.max(0, (res.rszCents / res.grossDoubleCents) * 100);
    const taxPct = Math.max(0, 100 - netPct - rszPct);
    el('barNet').style.width = netPct.toFixed(2) + '%';
    el('barRsz').style.width = rszPct.toFixed(2) + '%';
    el('barTax').style.width = taxPct.toFixed(2) + '%';
  }

  // Dynamic exceptions summary
  const excParts = [];
  if (state.children > 0) excParts.push(t['child' + state.children]);
  if (state.customAnnualCents !== null) {
    excParts.push(fmtTemplate(t.exceptionsCustomAnnual, { amt: formatEurCompact(state.customAnnualCents, lang) }));
  }
  el('exceptionsSummary').textContent = excParts.length
    ? fmtTemplate(t.exceptionsActive, { parts: excParts.join(' · ') })
    : t.exceptionsSummary;

  // KPI strip
  el('kpiGross').textContent = formatEur(res.grossDoubleCents, lang);
  el('kpiRsz').textContent = formatEur(res.rszCents, lang);
  el('kpiTaxable').textContent = formatEur(res.taxableDoubleCents, lang);
  el('kpiTax').textContent = formatEur(res.withholdingTaxCents, lang);

  // Waterfall table
  const wfRows = [
    { label: t.rowMonthlyBase, rule: '100%', amt: state.monthlyGrossCents, cls: 'is-sub' },
    { label: t.rowPart85, rule: fmtTemplate(t.rule85, { months: state.monthsWorked }), amt: res.part85Cents, cls: 'is-sub' },
    { label: t.rowPart7, rule: fmtTemplate(t.rule7, { months: state.monthsWorked }), amt: res.part7Cents, cls: 'is-sub' },
    { label: t.rowGrossDouble, rule: fmtTemplate(t.rule92, { months: state.monthsWorked }), amt: res.grossDoubleCents, cls: '' },
    { label: t.rowRsz, rule: t.ruleRsz, amt: -res.rszCents, cls: '' },
    { label: t.rowTaxableDouble, rule: t.ruleTaxable, amt: res.taxableDoubleCents, cls: 'is-sub' },
    ...(res.childExemptionCents > 0 ? [{ label: t.rowChildExempt, rule: `${state.children}×`, amt: -res.childExemptionCents, cls: 'is-credit' }] : []),
    ...(res.childReductionCents > 0 ? [{ label: t.rowRawTax, rule: fmtTemplate(t.ruleTier, { rate: tierRateStr }), amt: -res.rawWithholdingCents, cls: 'is-sub' }] : []),
    ...(res.childReductionCents > 0 ? [{ label: t.rowChildRed, rule: `${state.children}×`, amt: res.childReductionCents, cls: 'is-credit' }] : []),
    { label: t.rowTax, rule: fmtTemplate(t.ruleTier, { rate: tierRateStr }), amt: -res.withholdingTaxCents, cls: '' },
    { label: t.rowNet, rule: `${ratioStr}%`, amt: res.netPayoutCents, cls: 'is-total' }
  ];

  const tbody = el('waterfallBody');
  tbody.textContent = '';
  for (const r of wfRows) {
    const tr = document.createElement('tr');
    if (r.cls) tr.className = r.cls;
    const td1 = document.createElement('td');
    td1.textContent = r.label;
    const td2 = document.createElement('td');
    td2.className = 'rule-col';
    td2.dir = 'ltr';
    td2.textContent = r.rule;
    const td3 = document.createElement('td');
    td3.className = 'num';
    td3.dir = 'ltr';
    td3.textContent = formatEur(r.amt, lang);
    tr.append(td1, td2, td3);
    tbody.append(tr);
  }

  // Bijlage III tiers card
  let refLine = fmtTemplate(t.tiersRefLine, {
    annualBase: formatEur(res.annualTaxableBaseCents, lang),
    rate: tierRateStr
  });
  if (res.nextTier && res.headroomToNextTierCents !== null) {
    refLine += ' ' + fmtTemplate(t.tiersHeadroom, {
      room: formatEurCompact(res.headroomToNextTierCents, lang),
      nextRate: (res.nextTier.rateBps / 100).toFixed(2)
    });
  }
  el('tiersRefLine').textContent = refLine;

  const tList = el('tiersList');
  tList.textContent = '';
  for (let i = 0; i < BIJLAGE_III_TIERS.length; i++) {
    const tier = BIJLAGE_III_TIERS[i];
    const pill = document.createElement('div');
    pill.className = 'tier-pill' + (i === res.tier.index ? ' is-current' : '');
    const rangeSpan = document.createElement('span');
    if (tier.fromCents === 0) {
      rangeSpan.textContent = fmtTemplate(t.tierUpTo, { to: formatEurCompact(tier.upToCents, lang) });
    } else if (!Number.isFinite(tier.upToCents)) {
      rangeSpan.textContent = fmtTemplate(t.tierAbove, { from: formatEurCompact(tier.fromCents, lang) });
    } else {
      rangeSpan.textContent = fmtTemplate(t.tierRange, {
        from: formatEurCompact(tier.fromCents, lang),
        to: formatEurCompact(tier.upToCents, lang)
      });
    }
    const rateStrong = document.createElement('strong');
    rateStrong.dir = 'ltr';
    rateStrong.textContent = `${(tier.rateBps / 100).toFixed(2)}%`;
    pill.append(rangeSpan, rateStrong);
    tList.append(pill);
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle + ' (BE)';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  el('customAnnualInput').setAttribute('placeholder', t.customAnnualPlaceholder);
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'be-vakantiegeld', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  updateLawBanner();
  syncFormControlsFromState();
  render();
}

// Mobile tabs
function setActiveTab(tabName) {
  const calcActive = tabName === 'calc';
  el('tabCalc').setAttribute('aria-selected', String(calcActive));
  el('tabBreakdown').setAttribute('aria-selected', String(!calcActive));
  el('panelCalc').classList.toggle('is-active', calcActive);
  el('panelBreakdown').classList.toggle('is-active', !calcActive);
}
el('tabCalc').onclick = () => setActiveTab('calc');
el('tabBreakdown').onclick = () => setActiveTab('breakdown');
el('mobileSeeDetails').onclick = () => setActiveTab('breakdown');

// Inputs
el('salaryInput').oninput = () => {
  const cents = checkSalary();
  if (cents === null) return;
  state = normalizeConfig({ ...state, monthlyGrossCents: cents });
  saveState();
  render();
};

el('monthsInput').oninput = () => {
  const raw = Number(el('monthsInput').value);
  if (Number.isFinite(raw)) {
    state = normalizeConfig({ ...state, monthsWorked: raw });
    saveState();
    render();
  }
};
el('monthsInput').onblur = () => {
  el('monthsInput').value = String(state.monthsWorked);
};

for (const btn of document.querySelectorAll('.preset-btn')) {
  btn.onclick = () => {
    const pCents = Number(btn.dataset.preset);
    state = normalizeConfig({ ...state, monthlyGrossCents: pCents });
    saveState();
    syncFormControlsFromState();
    render();
  };
}

for (const btn of document.querySelectorAll('.month-chip')) {
  btn.onclick = () => {
    const mVal = Number(btn.dataset.months);
    state = normalizeConfig({ ...state, monthsWorked: mVal });
    saveState();
    el('monthsInput').value = String(state.monthsWorked);
    render();
  };
}

el('childrenSelect').onchange = () => {
  state = normalizeConfig({ ...state, children: Number(el('childrenSelect').value) });
  saveState();
  render();
};

el('customAnnualInput').oninput = () => {
  const raw = el('customAnnualInput').value.trim();
  const val = raw === '' ? null : parseEuroToCents(raw, currentLang());
  if (raw !== '' && val === null) { checkSalary(); return; }
  state = normalizeConfig({ ...state, customAnnualCents: val });
  saveState();
  render();
};

// Copy, Print, Reset & Undo
async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

el('copyBtn').onclick = async () => {
  const lang = currentLang();
  const t = messages[lang];
  const res = evaluateDoubleHolidayPay(state);
  const summary = [
    `${t.appTitle} (${state.year}, ${state.monthsWorked}/12, BE)`,
    `${t.rowMonthlyBase}: ${formatEur(state.monthlyGrossCents, lang)}`,
    `${t.rowGrossDouble}: ${formatEur(res.grossDoubleCents, lang)}`,
    `${t.rowRsz}: ${formatEur(-res.rszCents, lang)}`,
    `${t.rowTax} (${(res.tier.rateBps / 100).toFixed(2)}%): ${formatEur(-res.withholdingTaxCents, lang)}`,
    `${t.rowNet}: ${formatEur(res.netPayoutCents, lang)} (${res.netRatioPct.toFixed(1)}%)`
  ].join('\n');
  const ok = await copyText(summary);
  showToast(ok ? t.copyDone : t.shareFailed);
};

el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

el('resetBtn').onclick = () => {
  const t = messages[currentLang()];
  undoSnapshot = { ...state };
  undoType = 'sample';
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  syncFormControlsFromState();
  render();
  showToast(t.resetDone, { canUndo: true });
};

el('resetAllBtn').onclick = () => {
  const t = messages[currentLang()];
  undoSnapshot = { state: { ...state }, lang: choice };
  undoType = 'all';
  try {
    localStorage.removeItem(stateKey);
    localStorage.removeItem(storageKey);
  } catch {}
  choice = undefined;
  state = normalizeConfig(DEFAULT_STATE);
  if (dialog.open) dialog.close();
  translate();
  showToast(t.resetAllDone, { canUndo: true });
};

toastUndo.onclick = () => {
  if (!undoSnapshot) return;
  if (undoType === 'all') {
    state = normalizeConfig(undoSnapshot.state);
    choice = undoSnapshot.lang;
    try {
      if (choice) localStorage.setItem(storageKey, choice);
      else localStorage.removeItem(storageKey);
    } catch {}
    saveState();
    translate();
  } else {
    state = normalizeConfig(undoSnapshot);
    saveState();
    syncFormControlsFromState();
    render();
  }
  undoSnapshot = null;
  toast.classList.remove('show');
  toastUndo.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Language & Help dialog
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('shareBtn');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${t.shareSummary} ${url}` : t.shareSummary;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: t.shareSummary, url } : { title, text: t.shareSummary });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(summary);
    showToast(ok ? t.shareCopied : t.shareFailed);
  };
}

translate();
