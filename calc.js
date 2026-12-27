'use strict';

// Belgium White-Collar Double Holiday Pay Engine (Dubbel Vakantiegeld Bedienden)
// Sources: KB 30/03/1967 (RSZ 13.07% on 85%), KB/WIB 92 Bijlage III (FOD Financiën 2025-2026)
// All monetary values are computed in integer eurocents for exact conservation.

const LAW_META = Object.freeze({
  region: 'BE',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'FOD Financiën / RSZ (ONSS)',
  officialUrl: 'https://financien.belgium.be/nl/ondernemingen/personeel_en_loon/bedrijfsvoorheffing/baremas'
});

const RSZ_RATE_BPS = 1307;        // 13.07% employee RSZ on 85% portion
const DOUBLE_PCT = 92;            // 92% of gross monthly salary (85% + 7%)
const RSZ_BASE_PCT = 85;          // 85% subject to 13.07% special RSZ
const EXEMPT_PCT = 7;             // 7% exempt from RSZ
const MAX_SALARY_CENTS = 100_000_000; // EUR 1,000,000 cap

// Bijlage III exceptional withholding brackets for Vakantiegeld (annual taxable gross salary)
const BIJLAGE_III_TIERS = Object.freeze([
  Object.freeze({ id: 't00', fromCents: 0,       upToCents: 1067500, rateBps: 0 }),
  Object.freeze({ id: 't19', fromCents: 1067500, upToCents: 1366000, rateBps: 1917 }),
  Object.freeze({ id: 't21', fromCents: 1366000, upToCents: 1737500, rateBps: 2120 }),
  Object.freeze({ id: 't26', fromCents: 1737500, upToCents: 2084000, rateBps: 2625 }),
  Object.freeze({ id: 't31', fromCents: 2084000, upToCents: 2358000, rateBps: 3130 }),
  Object.freeze({ id: 't34', fromCents: 2358000, upToCents: 2634000, rateBps: 3433 }),
  Object.freeze({ id: 't36', fromCents: 2634000, upToCents: 3183000, rateBps: 3634 }),
  Object.freeze({ id: 't39', fromCents: 3183000, upToCents: 3464000, rateBps: 3937 }),
  Object.freeze({ id: 't42', fromCents: 3464000, upToCents: 4586000, rateBps: 4239 }),
  Object.freeze({ id: 't47', fromCents: 4586000, upToCents: 5990000, rateBps: 4744 }),
  Object.freeze({ id: 't53', fromCents: 5990000, upToCents: Infinity, rateBps: 5350 })
]);

// Dependent children exemption thresholds (Vrijstelling wegens kinderlast, Bijlage III 2026)
const CHILD_EXEMPTION_CENTS = Object.freeze([0, 1885800, 2247000, 2896000, 3620000, 4344000]);

// Dependent children percentage reductions on withholding tax (Vermindering kinderlast)
const CHILD_REDUCTION_RULES = Object.freeze([
  Object.freeze({ reductionBps: 0,    maxAnnualCents: 0 }),
  Object.freeze({ reductionBps: 750,  maxAnnualCents: 2894000 }), // 1 child: 7.5%
  Object.freeze({ reductionBps: 2000, maxAnnualCents: 2894000 }), // 2 children: 20.0%
  Object.freeze({ reductionBps: 3500, maxAnnualCents: 3183500 }), // 3 children: 35.0%
  Object.freeze({ reductionBps: 5500, maxAnnualCents: 3762500 }), // 4 children: 55.0%
  Object.freeze({ reductionBps: 7500, maxAnnualCents: 4052000 })  // 5+ children: 75.0%
]);

function parseUtcDate(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isLawReviewDue(nowDate = new Date()) {
  const dueMs = parseUtcDate(LAW_META.reviewDue);
  if (dueMs === null) return false;
  const currentUtcMs = Date.UTC(
    nowDate.getUTCFullYear(),
    nowDate.getUTCMonth(),
    nowDate.getUTCDate()
  );
  return currentUtcMs > dueMs;
}

function clampSalaryCents(cents, fallback = 350000) {
  const n = Number(cents);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(MAX_SALARY_CENTS, Math.max(0, Math.round(n)));
}

function parseEuroToCents(raw, lang = 'en') {
  const cleaned = String(raw || '').replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return 0;
  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');
  let normalized = cleaned;
  if (lastComma !== -1 && lastDot !== -1) {
    if (lastComma > lastDot) {
      normalized = cleaned.replaceAll('.', '').replace(',', '.');
    } else {
      normalized = cleaned.replaceAll(',', '');
    }
  } else if (lastComma !== -1) {
    const commaCount = cleaned.split(',').length - 1;
    const afterComma = cleaned.slice(lastComma + 1);
    if (commaCount > 1 || (afterComma.length === 3 && (lang === 'en' || /^\d{1,3},\d{3}$/.test(cleaned)))) {
      normalized = cleaned.replaceAll(',', '');
    } else {
      normalized = cleaned.replace(',', '.');
    }
  } else if (lastDot !== -1) {
    const dotCount = cleaned.split('.').length - 1;
    const afterDot = cleaned.slice(lastDot + 1);
    if (dotCount > 1 || afterDot.length === 3) {
      normalized = cleaned.replaceAll('.', '');
    }
  }
  const n = Number(normalized);
  if (!Number.isFinite(n) || n < 0) return 0;
  return clampSalaryCents(Math.round(n * 100), 0);
}

function normalizeConfig(input = {}) {
  const year = '2026';
  const monthlyGrossCents = clampSalaryCents(input.monthlyGrossCents, 350000);
  const mRaw = Number(input.monthsWorked);
  const monthsWorked = Number.isFinite(mRaw) ? Math.min(12, Math.max(0, Math.round(mRaw))) : 12;
  const cRaw = Number(input.children);
  const children = Number.isInteger(cRaw) ? Math.min(5, Math.max(0, cRaw)) : 0;
  const customAnnualCents = input.customAnnualCents === null || input.customAnnualCents === undefined || input.customAnnualCents === ''
    ? null
    : clampSalaryCents(input.customAnnualCents, 0);
  return { year, monthlyGrossCents, monthsWorked, children, customAnnualCents };
}

function findWithholdingTier(annualTaxableBaseCents) {
  for (let i = 0; i < BIJLAGE_III_TIERS.length; i++) {
    const tier = BIJLAGE_III_TIERS[i];
    if (annualTaxableBaseCents <= tier.upToCents) {
      return { index: i, ...tier };
    }
  }
  const last = BIJLAGE_III_TIERS[BIJLAGE_III_TIERS.length - 1];
  return { index: BIJLAGE_III_TIERS.length - 1, ...last };
}

function evaluateDoubleHolidayPay(input = {}) {
  const cfg = normalizeConfig(input);

  // 1. Gross double holiday pay: 92% of monthly gross salary, prorated by monthsWorked / 12
  const grossDoubleCents = Math.round((cfg.monthlyGrossCents * DOUBLE_PCT * cfg.monthsWorked) / 1200);

  // 2. Exact split into 85% (RSZ-subject) and 7% (RSZ-exempt) with zero-cent conservation
  const part85Cents = Math.round((grossDoubleCents * RSZ_BASE_PCT) / DOUBLE_PCT);
  const part7Cents = grossDoubleCents - part85Cents;

  // 3. Special employee RSZ: 13.07% on the 85% portion only (0% on 7%)
  const rszCents = Math.round((part85Cents * RSZ_RATE_BPS) / 10000);
  const taxableDoubleCents = grossDoubleCents - rszCents;

  // 4. Annual taxable normal remuneration reference for Bijlage III tier lookup
  const monthlyRegularRszCents = Math.round((cfg.monthlyGrossCents * RSZ_RATE_BPS) / 10000);
  const autoAnnualTaxableBaseCents = 12 * Math.max(0, cfg.monthlyGrossCents - monthlyRegularRszCents);
  const annualTaxableBaseCents = cfg.customAnnualCents !== null
    ? cfg.customAnnualCents
    : autoAnnualTaxableBaseCents;

  const tier = findWithholdingTier(annualTaxableBaseCents);

  // 5. Dependent children exemption & percentage reduction (Bijlage III)
  let childExemptionCents = 0;
  let childReductionCents = 0;
  if (cfg.children > 0 && taxableDoubleCents > 0) {
    const exemptThreshold = CHILD_EXEMPTION_CENTS[cfg.children] || 0;
    if (annualTaxableBaseCents < exemptThreshold) {
      childExemptionCents = Math.min(taxableDoubleCents, exemptThreshold - annualTaxableBaseCents);
    }
  }

  const taxableAfterChildExemptCents = Math.max(0, taxableDoubleCents - childExemptionCents);
  const rawWithholdingCents = Math.round((taxableAfterChildExemptCents * tier.rateBps) / 10000);

  if (cfg.children > 0 && rawWithholdingCents > 0) {
    const rule = CHILD_REDUCTION_RULES[cfg.children] || CHILD_REDUCTION_RULES[0];
    if (annualTaxableBaseCents <= rule.maxAnnualCents) {
      childReductionCents = Math.round((rawWithholdingCents * rule.reductionBps) / 10000);
    }
  }

  const withholdingTaxCents = Math.max(0, rawWithholdingCents - childReductionCents);
  const netPayoutCents = taxableDoubleCents - withholdingTaxCents;

  // Ratios relative to gross double holiday pay
  const netRatioPct = grossDoubleCents > 0 ? (netPayoutCents / grossDoubleCents) * 100 : 0;
  const effectiveWithholdingPct = taxableDoubleCents > 0 ? (withholdingTaxCents / taxableDoubleCents) * 100 : 0;
  const totalDeductionsCents = rszCents + withholdingTaxCents;

  // Next tier headroom info
  const nextTier = tier.index < BIJLAGE_III_TIERS.length - 1
    ? BIJLAGE_III_TIERS[tier.index + 1]
    : null;
  const headroomToNextTierCents = nextTier ? Math.max(0, tier.upToCents - annualTaxableBaseCents) : null;

  return {
    config: cfg,
    grossDoubleCents,
    part85Cents,
    part7Cents,
    rszCents,
    taxableDoubleCents,
    autoAnnualTaxableBaseCents,
    annualTaxableBaseCents,
    tier,
    nextTier,
    headroomToNextTierCents,
    childExemptionCents,
    taxableAfterChildExemptCents,
    rawWithholdingCents,
    childReductionCents,
    withholdingTaxCents,
    totalDeductionsCents,
    netPayoutCents,
    netRatioPct,
    effectiveWithholdingPct
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    RSZ_RATE_BPS,
    DOUBLE_PCT,
    RSZ_BASE_PCT,
    EXEMPT_PCT,
    BIJLAGE_III_TIERS,
    CHILD_EXEMPTION_CENTS,
    CHILD_REDUCTION_RULES,
    isLawReviewDue,
    clampSalaryCents,
    parseEuroToCents,
    normalizeConfig,
    findWithholdingTier,
    evaluateDoubleHolidayPay
  };
}
