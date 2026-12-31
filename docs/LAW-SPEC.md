# LAW-SPEC: Belgium Statutory Holiday Pay (Vakantiegeld — Bedienden 92% & Arbeiders 15.38% RJV) (`be-vakantiegeld`)

## 1. Metadata & Effective Window
- **App Slug**: `be-vakantiegeld`
- **Jurisdiction**: Belgium (BE — RJV / ONVA & RSZ / ONSS)
- **Statute / Scheme**: Gecoördineerde Wetten Jaarlijkse Vakantie — White-Collar Double Holiday Pay (92% Monthly Gross Pro-Rata 1/12 per Month) & Blue-Collar RJV Holiday Pay (15.38% × 108% Prior-Year Gross)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Rijksdienst voor Jaarlijkse Vakantie (RJV / ONVA) | Berekening Vakantiegeld Arbeiders (15,38% op 108% van het Brutoloon van het Vakantiedienstjaar) | https://www.rjv.fgov.be/nl/werknemers/bedrag-van-het-vakantiegeld |
| S2 | Sociale Zekerheid België (Socialsecurity.be) | Dubbel Vakantiegeld Bedienden (92% van het Brutomaandloon, Pro Rata per Gewerkte Maand) | https://www.socialsecurity.be/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `workerStatus` | enum | `bediende` \| `arbeider` | `bediende` | White-collar (`bediende`: 92% monthly gross) vs blue-collar (`arbeider`: 15.38% × 108% prior annual gross). |
| `monthlyGrossEur` | number | `>= 0` | `3500` | Current monthly gross salary (used for `bediende`). |
| `workedMonthsPriorYear` | integer | `0..12` | `12` | Worked/assimilated months in prior holiday service year (`bediende`). |
| `priorYearGrossEur` | number | `>= 0` | `30000` | Prior-year total gross wages at 100% (used for `arbeider`). |

### 3.2 Core Statutory Constants (Belgium Private Sector, S1, S2)
1. **Bediende (White-Collar)**: Gross double holiday pay = **`round2(monthlyGrossEur * 0.92 * (workedMonthsPriorYear / 12))`**.
2. **Arbeider (Blue-Collar via RJV)**: Gross combined single + double holiday pay = **`round2((priorYearGrossEur * 1.08) * 0.1538)`**.

### 3.3 Exact Calculation Algorithm
```text
if workerStatus == 'bediende':
  grossHolidayPayEur = round2(monthlyGrossEur * 0.92 * (workedMonthsPriorYear / 12))
else:
  grossHolidayPayEur = round2(priorYearGrossEur * 1.08 * 0.1538)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Bediende €3,500/mo, 12 months -> 92% = €3,220.00)**: `workerStatus=bediende, monthlyGrossEur=3500, workedMonthsPriorYear=12, grossHolidayPayEur=3220` (S2).
2. **Case 2 (Bediende €3,500/mo, 6 months -> 50% pro-rata = €1,610.00)**: `workerStatus=bediende, monthlyGrossEur=3500, workedMonthsPriorYear=6, grossHolidayPayEur=1610` (S2).
3. **Case 3 (Bediende €4,000/mo, 12 months -> 92% = €3,680.00)**: `workerStatus=bediende, monthlyGrossEur=4000, workedMonthsPriorYear=12, grossHolidayPayEur=3680` (S2).
4. **Case 4 (Arbeider prior-year gross €30,000 -> 108% = €32,400 × 15.38% = €4,983.12)**: `workerStatus=arbeider, priorYearGrossEur=30000, grossHolidayPayEur=4983.12` (S1).
5. **Case 5 (Arbeider prior-year gross €40,000 -> 108% = €43,200 × 15.38% = €6,644.16)**: `workerStatus=arbeider, priorYearGrossEur=40000, grossHolidayPayEur=6644.16` (S1).

## 5. Uncertainties & Open Questions
- Runtime audit (`MISMATCH`, `HIGH`): `calc.js` (lines 109-192) matches Bedienden Cases 1-3 (`€3,220.00`, `€1,610.00`, `€3,680.00` at 92%), but omits blue-collar Arbeider RJV mode (`15.38% × 108%`, Cases 4-5: `€4,983.12` and `€6,644.16`).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Belgium statutory holiday pay formulas (Bedienden 92% monthly gross; Arbeiders 15.38% of 108% prior-year gross via RJV) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (HIGH): calc.js matches Bedienden 92% (Cases 1-3) but completely omits Arbeider RJV 15.38% x 108% mode (Cases 4-5). | S1, S2 |
