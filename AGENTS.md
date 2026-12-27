# be-vakantiegeld 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 `../webapp-kit/NEW-APP-PLAYBOOK.md` 與 `../webapp-kit/AGENTS.md`。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 地區限定分類（`R130` / `R196`）

- **類別**：**(A) 類硬法規／硬格式地區限定 App**
- **地區代碼**：`data-region="BE"`（Belgium / 比利時）
- **分類依據**：嚴格綁定比利時白領雙重假期薪資法規（KB 30/03/1967 與 FOD Financiën KB/WIB 92 Bijlage III），涵蓋月薪 92% 雙重假期薪資（85% 主體＋7% 免 RSZ 附加）、僅對 85% 課徵 13.07% 特別 RSZ、依年化應稅正常薪資查 Bijlage III 11 級例外預扣稅率（0%–53.50%）與扶養子女減免。
- **語系豁免與轉正要求**：`Beta` 期（`v001`）依 `R127` 採雙語 `[nl, en]`（首選不支援一律回退 `en`），`#language` 收進「？」頂端維持手機 `<header>` 單行 `≤ 56px`；摘除 `Beta` 轉正式版時須補齊全 18 語系 UI 與通過 `PERSONA-QA.md`。
- **法規常數與跨年度黃條**：純邏輯檔 `calc.js` 導出標準 `LAW_META`（含 `region`, `taxYear`, `effectiveFrom`, `reviewDue`, `authority`, `officialUrl`）與 `isLawReviewDue()`（`Date.UTC` 比對）；超過 `reviewDue` 自動顯示低調黃色警示條 `#lawReviewBanner` 但保持開放試算。

## 開發、測試與單線發布規範（`R162` / `R181`）

- **本專案特有約束**：
  - 所有金額一律以**整數歐分（eurocents）**運算確保零尾差守恆（`part85 + part7 === grossDouble`、`netPayout + rsz + withholdingTax === grossDouble`）。
  - `#moreApps`（`https://peterkuo.github.io/webApps/`）僅放「？」彈窗底部；個人薪資試算具隱私敏感性，依 `R053` 將 `#shareBtn` 收進「？」頂端。
  - 每次編輯 `index.html`、`style.css`、`calc.js`、`app.js`、`locales.js`、`version.js` 後，必執行 `node tools/prepare-preview.mjs` 同步 `offline.html`（禁止修改 `offline.html` 時出現未經白名單的外連）。
  - 預覽與全套驗收指令：
    ```powershell
    node tools/icons.mjs
    node tools/prepare-preview.mjs
    node --test tools/verify.mjs
    node ../webapp-kit/tools/stability-lint.mjs . --strict
    node ../webapp-kit/tools/stability-smoke.mjs .
    ```
  - **GH 單線解耦**：新 App 首發（無遠端倉）嚴禁於開發對話中自行執行 `gh repo create`、`git push` 或等待 `gh-throttle.mjs`；完成本機 `git commit`、登記 Local `catalog.mjs` 與更新 `docs/HANDOFF.md` 後即交由常駐「GH 發布員」統一建倉、啟用 Pages 與投遞 `directory-queue`。
