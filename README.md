# BE Dubbel Vakantiegeld (`be-vakantiegeld`)

Estimate Belgian white-collar **Double Holiday Pay** (*Dubbel Vakantiegeld* / *Double pécule de vacances*) net payout 100% locally and offline.

- **Region**: Belgium (`data-region="BE"`) — 2025–2026 FOD Financiën (KB/WIB 92 Bijlage III) & RSZ (KB 30/03/1967)
- **Formula**:
  - **Gross Double Holiday Pay**: `92% × gross monthly salary × (months worked / 12)` (`85%` main part + `7%` supplementary part)
  - **Special Employee RSZ**: `13.07%` levied **only on the 85% portion** (`7%` portion is RSZ-exempt)
  - **Exceptional Withholding Tax (Bijlage III)**: `0.00%` to `53.50%` across 11 tiers based on annualized normal taxable salary (`12 × monthly gross after 13.07% RSZ`), with optional dependent-children exemptions & reductions
- **Privacy**: All calculations run in integer eurocents directly in your browser. Zero uploads, zero external CDNs, full offline single-file HTML export.

> **Disclaimer**: Provided solely for local estimation and reference. Not official tax, social security, or legal advice. Always verify with FOD Financiën, RSZ, or your Belgian payroll secretariat.

MIT License © 2026 TaiOne
