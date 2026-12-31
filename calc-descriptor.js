'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "be-vakantiegeld",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BE",
    "jurisdiction": "Belgium (RJV / ONVA & RSZ / ONSS)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "RJV / ONVA & RSZ / ONSS (Gecoördineerde Wetten Jaarlijkse Vakantie)",
    "officialUrl": "https://www.rjv.fgov.be/nl/werknemers/bedrag-van-het-vakantiegeld",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Brussels",
    "sources": [
      "RJV / ONVA — Berekening Vakantiegeld Arbeiders: 15.38% on 108% of prior holiday service year gross wages (8% single + 7.38% double holiday pay).",
      "Socialsecurity.be (RSZ / ONSS) — Dubbel Vakantiegeld Bedienden: 92% of monthly gross salary pro-rated by workedMonthsPriorYear / 12, with 13.07% special employee RSZ on the 85% portion and 0% RSZ on the 7% portion."
    ],
    "exclusions": [
      "Does not compute personal Bijlage III exceptional withholding tax (bedrijfsvoorheffing), which depends on annual taxable income and dependent children.",
      "For Arbeiders (RJV), shows statutory gross holiday pay (15.38% × 108%) before RJV 1% solidarity contribution, 13.07% RSZ on the 6.8% double portion, and RJV withholding tax."
    ],
    "assumptions": [
      "All EUR amounts are rounded half-up to 2 decimal places (eurocents).",
      "Bedienden receive single holiday pay as normal continued salary during leave; this calculator computes the 92% double holiday pay and its 85%/7% RSZ split.",
      "Arbeiders receive combined single (8%) and double (7.38%) holiday pay as a single gross payment (15.38% of 108% prior-year gross) from RJV / holiday fund."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "be-vakantiegeld-rjv-rsz-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "be2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "workerStatus",
      "type": "enum",
      "options": [
        "bediende",
        "arbeider"
      ],
      "default": "bediende",
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyGrossEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "3500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "workedMonthsPriorYear",
      "type": "integer",
      "min": "0",
      "max": "12",
      "default": "12",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "priorYearGrossEur",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "30000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "be2026": {
      "zero": "0",
      "one": "1",
      "hundred": "100",
      "oneHundredEight": "108",
      "twelveHundred": "1200",
      "tenThousand": "10000",
      "oneMillion": "1000000",
      "bediendeDoublePct": "92",
      "bediendeRszBasePct": "85",
      "rszRateBps": "1307",
      "rjvCombinedFactor1e6": "166104",
      "rjvSingleFactor1e6": "86400",
      "validStatusTable": {
        "bediende": "1",
        "arbeider": "1"
      },
      "isBediendeTable": {
        "bediende": "1",
        "arbeider": "0"
      }
    }
  },
  "nodes": [
    {
      "id": "statusValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validStatusTable",
        "$in.workerStatus"
      ]
    },
    {
      "id": "guardStatus",
      "op": "round.clamp",
      "args": [
        "$n.statusValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "workerStatus"
    },
    {
      "id": "guardMonthlyGross",
      "op": "round.clamp",
      "args": [
        "$in.monthlyGrossEur"
      ],
      "hardMin": "0",
      "hardMax": "100000000",
      "errorField": "monthlyGrossEur"
    },
    {
      "id": "guardWorkedMonths",
      "op": "round.clamp",
      "args": [
        "$in.workedMonthsPriorYear"
      ],
      "hardMin": "0",
      "hardMax": "12",
      "errorField": "workedMonthsPriorYear"
    },
    {
      "id": "guardPriorGross",
      "op": "round.clamp",
      "args": [
        "$in.priorYearGrossEur"
      ],
      "hardMin": "0",
      "hardMax": "100000000",
      "errorField": "priorYearGrossEur"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "isBediendeNum",
      "op": "lookup.exact",
      "args": [
        "$p.isBediendeTable",
        "$in.workerStatus"
      ],
      "requires": [
        "$n.guardStatus"
      ]
    },
    {
      "id": "isBediende",
      "op": "logic.eq",
      "args": [
        "$n.isBediendeNum",
        "$p.one"
      ]
    },
    {
      "id": "bediendeNum92",
      "op": "math.mul",
      "args": [
        "$p.bediendeDoublePct",
        "$in.workedMonthsPriorYear"
      ],
      "requires": [
        "$n.guardWorkedMonths"
      ]
    },
    {
      "id": "bediendeGross",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyGrossEur",
        "$n.bediendeNum92",
        "$p.twelveHundred"
      ],
      "requires": [
        "$n.guardMonthlyGross"
      ]
    },
    {
      "id": "bediendeNum85",
      "op": "math.mul",
      "args": [
        "$p.bediendeRszBasePct",
        "$in.workedMonthsPriorYear"
      ],
      "requires": [
        "$n.guardWorkedMonths"
      ]
    },
    {
      "id": "bediendeRszSubject",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyGrossEur",
        "$n.bediendeNum85",
        "$p.twelveHundred"
      ],
      "requires": [
        "$n.guardMonthlyGross"
      ]
    },
    {
      "id": "bediendeRszExempt",
      "op": "math.sub",
      "args": [
        "$n.bediendeGross",
        "$n.bediendeRszSubject"
      ]
    },
    {
      "id": "bediendeSpecialRsz",
      "op": "math.mulDivRound",
      "args": [
        "$n.bediendeRszSubject",
        "$p.rszRateBps",
        "$p.tenThousand"
      ]
    },
    {
      "id": "bediendeTaxable",
      "op": "math.sub",
      "args": [
        "$n.bediendeGross",
        "$n.bediendeSpecialRsz"
      ]
    },
    {
      "id": "arbeiderBase108",
      "op": "math.mulDivRound",
      "args": [
        "$in.priorYearGrossEur",
        "$p.oneHundredEight",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardPriorGross"
      ]
    },
    {
      "id": "arbeiderGross",
      "op": "math.mulDivRound",
      "args": [
        "$in.priorYearGrossEur",
        "$p.rjvCombinedFactor1e6",
        "$p.oneMillion"
      ],
      "requires": [
        "$n.guardPriorGross"
      ]
    },
    {
      "id": "arbeiderSingle",
      "op": "math.mulDivRound",
      "args": [
        "$in.priorYearGrossEur",
        "$p.rjvSingleFactor1e6",
        "$p.oneMillion"
      ],
      "requires": [
        "$n.guardPriorGross"
      ]
    },
    {
      "id": "arbeiderDouble",
      "op": "math.sub",
      "args": [
        "$n.arbeiderGross",
        "$n.arbeiderSingle"
      ]
    },
    {
      "id": "grossHolidayPayEur",
      "op": "logic.if",
      "args": [
        "$n.isBediende",
        "$n.bediendeGross",
        "$n.arbeiderGross"
      ]
    },
    {
      "id": "rjvBase108Eur",
      "op": "logic.if",
      "args": [
        "$n.isBediende",
        "$n.zeroVal",
        "$n.arbeiderBase108"
      ]
    },
    {
      "id": "singleHolidayPortionEur",
      "op": "logic.if",
      "args": [
        "$n.isBediende",
        "$n.zeroVal",
        "$n.arbeiderSingle"
      ]
    },
    {
      "id": "doubleHolidayPortionEur",
      "op": "logic.if",
      "args": [
        "$n.isBediende",
        "$n.bediendeGross",
        "$n.arbeiderDouble"
      ]
    },
    {
      "id": "rszSubjectPortionEur",
      "op": "logic.if",
      "args": [
        "$n.isBediende",
        "$n.bediendeRszSubject",
        "$n.zeroVal"
      ]
    },
    {
      "id": "rszExemptPortionEur",
      "op": "logic.if",
      "args": [
        "$n.isBediende",
        "$n.bediendeRszExempt",
        "$n.zeroVal"
      ]
    },
    {
      "id": "specialRszEur",
      "op": "logic.if",
      "args": [
        "$n.isBediende",
        "$n.bediendeSpecialRsz",
        "$n.zeroVal"
      ]
    },
    {
      "id": "taxableHolidayPayEur",
      "op": "logic.if",
      "args": [
        "$n.isBediende",
        "$n.bediendeTaxable",
        "$n.arbeiderGross"
      ]
    }
  ],
  "outputs": [
    {
      "id": "grossHolidayPayEur",
      "ref": "$n.grossHolidayPayEur",
      "type": "money",
      "primary": true
    },
    {
      "id": "rjvBase108Eur",
      "ref": "$n.rjvBase108Eur",
      "type": "money",
      "primary": false
    },
    {
      "id": "singleHolidayPortionEur",
      "ref": "$n.singleHolidayPortionEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "doubleHolidayPortionEur",
      "ref": "$n.doubleHolidayPortionEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "rszSubjectPortionEur",
      "ref": "$n.rszSubjectPortionEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "rszExemptPortionEur",
      "ref": "$n.rszExemptPortionEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "specialRszEur",
      "ref": "$n.specialRszEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "taxableHolidayPayEur",
      "ref": "$n.taxableHolidayPayEur",
      "type": "money",
      "primary": false
    },
    {
      "id": "isBediende",
      "ref": "$n.isBediende",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
