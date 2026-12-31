# HANDOFF — be-vakantiegeld

- **Status**: `RELEASED_ON_ORIGIN_MAIN` (`v004` — T1-URGENT #11 remediated & upgraded to `calculator-kit v1.2`, pushed to `origin/main`)
- **Updated**: `2026-12-31`
- **Version**: `v004` (`version.js`)
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: [docs/LAW-SPEC.md](LAW-SPEC.md) — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS, 5 spot checks, 0 errors)
- **Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`R219 confirmed v004`)
- **Hard Gates**: All 8/8 gates PASS via `run-all-gates.mjs be-vakantiegeld` (34 independent hand-calculated Oracles, 7 R230 checks, `stability-lint` 0 error / 0 warn, CDP 5/5 `validMetrics: true, overflow: false`)
- **Independent Jury 2.2 Audit**: **R1 PASS — `97/100`** (`0 P0 / 0 P1 / 1 P2`: optional mobile chip-row compactness polish)

## T1-URGENT #11 Fix Summary (`v004`)
- **Root Cause**: Legacy `calc.js` only implemented white-collar Bedienden (92% monthly gross) and completely omitted blue-collar Arbeider RJV / ONVA holiday pay (`15.38% × 108%` prior-year gross).
- **Fix & v1.2 Upgrade**:
  - Replaced legacy engine with single-source-of-truth `tools/calculator-kit/descriptor.json` + compiled `calc.js` (`compile-calc.mjs`).
  - Implemented BOTH statutory regimes:
    1. **Bediende (White-Collar)**: `round2(monthlyGrossEur × 0.92 × workedMonthsPriorYear / 12)` with exact 85%/7% RSZ split and `13.07%` special employee RSZ on the 85% portion.
    2. **Arbeider (Blue-Collar via RJV / ONVA)**: `round2(priorYearGrossEur × 1.08 × 0.1538)` with 108% adjusted wage base and `8%` single / `7.38%` double breakdown.
  - Upgraded UI to locked `v1.1.0-shell` with 4-language support (`nl`, `fr`, `en`, `zh-TW`), 34 independent hand-calculated Oracles (`tools/oracles/compact.json`), custom Belgium Vakantiegeld icons, and SHA-256 CSP standalone `offline.html`.
