# LAW-SPEC: Belgium Statutory Holiday Pay (Vakantiegeld — Bedienden 92% & Arbeiders 15.38% RJV) (`be-vakantiegeld`)

## 1. Metadata & Effective Window
- **App Slug**: `be-vakantiegeld`
- **Jurisdiction**: Belgium (BE — RJV / ONVA & RSZ / ONSS)
- **Statute / Scheme**: Gecoördineerde Wetten Jaarlijkse Vakantie (KB 30/03/1967) — White-Collar Double Holiday Pay (92% Monthly Gross Pro-Rata 1/12 per Month, 13.07% Special RSZ on 85% Portion) & Blue-Collar RJV Holiday Pay (15.38% × 108% Prior-Year Gross)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Rijksdienst voor Jaarlijkse Vakantie (RJV / ONVA) | Berekening Vakantiegeld Arbeiders (15,38% op 108% van het Brutoloon van het Vakantiedienstjaar) | https://www.rjv.fgov.be/nl/werknemers/bedrag-van-het-vakantiegeld |
| S2 | Sociale Zekerheid België (Socialsecurity.be) | Dubbel Vakantiegeld Bedienden (92% van het Brutomaandloon, Pro Rata per Gewerkte Maand; 13,07% bijzondere RSZ op 85%) | https://www.socialsecurity.be/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `workerStatus` | enum | `bediende` \| `arbeider` | `bediende` | White-collar (`bediende`: 92% monthly gross) vs blue-collar (`arbeider`: 15.38% × 108% prior annual gross). |
| `monthlyGrossEur` | number | `0..1000000.00` | `3500.00` | Current monthly gross salary in EUR (used for `bediende`). |
| `workedMonthsPriorYear` | integer | `0..12` | `12` | Worked/assimilated months in prior holiday service year (`bediende`). |
| `priorYearGrossEur` | number | `0..1000000.00` | `30000.00` | Prior-year total gross wages at 100% in EUR (used for `arbeider`). |

### 3.2 Core Statutory Constants (Belgium Private Sector, S1, S2)
1. **Bediende (White-Collar, S2)**:
   - Gross double holiday pay = **`round2(monthlyGrossEur * 0.92 * (workedMonthsPriorYear / 12))`**.
   - RSZ-subject portion (85% of monthly gross pro-rata) = **`round2(monthlyGrossEur * 0.85 * (workedMonthsPriorYear / 12))`**; RSZ-exempt portion (7% portion) = `grossHolidayPayEur - rszSubjectPortionEur`.
   - Special employee RSZ (13.07% on 85% portion only) = **`round2(rszSubjectPortionEur * 0.1307)`**.
   - Taxable double holiday pay before personal Bijlage III withholding = `grossHolidayPayEur - specialRszEur`.
2. **Arbeider (Blue-Collar via RJV / ONVA, S1)**:
   - 108% adjusted wage base = **`round2(priorYearGrossEur * 1.08)`**.
   - Gross combined single + double holiday pay = **`round2(priorYearGrossEur * 1.08 * 0.1538)`** (equivalent to `16.6104%` of 100% prior-year gross).
   - Component split: single holiday pay (8% of 108% = `round2(priorYearGrossEur * 1.08 * 0.08)`) and double holiday pay (7.38% of 108% = `grossHolidayPayEur - singleHolidayPortionEur`).

### 3.3 Exact Calculation Algorithm
```text
if workerStatus == 'bediende':
  grossHolidayPayEur = round2(monthlyGrossEur * 0.92 * (workedMonthsPriorYear / 12))
  rszSubjectPortionEur = round2(monthlyGrossEur * 0.85 * (workedMonthsPriorYear / 12))
  rszExemptPortionEur = grossHolidayPayEur - rszSubjectPortionEur
  specialRszEur = round2(rszSubjectPortionEur * 0.1307)
  taxableHolidayPayEur = grossHolidayPayEur - specialRszEur
  rjvBase108Eur = 0
  singleHolidayPortionEur = 0
  doubleHolidayPortionEur = grossHolidayPayEur
else:
  rjvBase108Eur = round2(priorYearGrossEur * 1.08)
  grossHolidayPayEur = round2(priorYearGrossEur * 1.08 * 0.1538)
  singleHolidayPortionEur = round2(priorYearGrossEur * 1.08 * 0.08)
  doubleHolidayPortionEur = grossHolidayPayEur - singleHolidayPortionEur
  rszSubjectPortionEur = 0
  rszExemptPortionEur = 0
  specialRszEur = 0
  taxableHolidayPayEur = grossHolidayPayEur
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Bediende €3,500/mo, 12 months -> 92% = €3,220.00)**: `workerStatus=bediende, monthlyGrossEur=3500, workedMonthsPriorYear=12, grossHolidayPayEur=3220` (S2; 85% RSZ base = €2,975.00, 13.07% RSZ = €388.83, taxable = €2,831.17).
2. **Case 2 (Bediende €3,500/mo, 6 months -> 50% pro-rata = €1,610.00)**: `workerStatus=bediende, monthlyGrossEur=3500, workedMonthsPriorYear=6, grossHolidayPayEur=1610` (S2; 85% RSZ base = €1,487.50, 13.07% RSZ = €194.42, taxable = €1,415.58).
3. **Case 3 (Bediende €4,000/mo, 12 months -> 92% = €3,680.00)**: `workerStatus=bediende, monthlyGrossEur=4000, workedMonthsPriorYear=12, grossHolidayPayEur=3680` (S2; 85% RSZ base = €3,400.00, 13.07% RSZ = €444.38, taxable = €3,235.62).
4. **Case 4 (Arbeider prior-year gross €30,000 -> 108% = €32,400 × 15.38% = €4,983.12)**: `workerStatus=arbeider, priorYearGrossEur=30000, grossHolidayPayEur=4983.12` (S1; single 8% = €2,592.00, double 7.38% = €2,391.12).
5. **Case 5 (Arbeider prior-year gross €40,000 -> 108% = €43,200 × 15.38% = €6,644.16)**: `workerStatus=arbeider, priorYearGrossEur=40000, grossHolidayPayEur=6644.16` (S1; single 8% = €3,456.00, double 7.38% = €3,188.16).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Belgium statutory holiday pay formulas (Bedienden 92% monthly gross; Arbeiders 15.38% of 108% prior-year gross via RJV) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (HIGH): calc.js matches Bedienden 92% (Cases 1-3) but completely omits Arbeider RJV 15.38% x 108% mode (Cases 4-5). | S1, S2 |
| 2026-12-31 | antigravity-t1-remediation | `verified-enacted-in-force` | Fixed T1-URGENT omission by implementing both Bedienden (92% pro-rata + 13.07% RSZ on 85%) and Arbeiders RJV (15.38% × 108% prior-year gross with 8%/7.38% split) in calculator-kit v1.2 descriptor.json; verified all 5 spot checks and 34 independent hand-calculated Oracles. | S1, S2 |
