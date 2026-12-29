# be-vakantiegeld 交接紀錄

## 專案定位與目前狀態

- **專案名稱**：`be-vakantiegeld`（BE Dubbel Vakantiegeld／比利時雙重假期薪資淨額）
- **版本標記**：`v001 · Beta`（`version.js`: `const RELEASE = 'v001';`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="BE"`（Belgium）
- **支援語系**：`Beta` 期採雙語 `[nl, en]`（首選不支援自動回退 `en`，`#language` 收進「？」頂端，符合 R127）；`tools/directory-names.json` 已填齊全 18 語系在地名稱。
- **發布狀態**：**已完成硬防線全綠與評審團 2.1（94/100）複驗並完成乾淨本機 `git commit`；待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`（未執行 `gh repo create` 或 `git push`）。**

## 硬防線與評審團 2.1 驗收證據（2026-12-28）

| 檢核項目 | 結果 | 關鍵數據 |
| --- | --- | --- |
| `node tools/icons.mjs` | **通過** | 客製比利時雙重假期薪資 SVG 幾何風格 PNG 圖示（180 / 192 / 512） |
| `node tools/prepare-preview.mjs` | **通過** | `Preview v001`，`offline.html` 同步完成 |
| `node --test tools/verify.mjs` | **20 / 20 通過** | 含 `LAW_META`、`Date.UTC()` `reviewDue` 檢查、92%（85% + 7%）拆分守恆、僅對 85% 課徵 13.07% RSZ、Bijlage III 11 級例外預扣稅率、扶養子女免稅與減免門檻、整數歐分守恆、18 語目錄名與離線白名單 |
| `stability-lint.mjs . --strict` | **0 error / 0 warn** | 全靜態規範一次通過 |
| `stability-smoke.mjs be-vakantiegeld` | **8 / 8 關全綠** | 乾淨載入、毀損儲存自癒、三視口無溢位、無垂直疊蓋與遮擋、無未替換佔位、離線與連點防呆 |
| 雙端實機截圖量測（Headless Edge CDP） | **達標** | 桌機 `1280×800`: `scrollW=1280, scrollH=800, shRatio=1.00, headerH=44`；手機 `390×844`: Tab1 `scrollW=390, scrollH=844, shRatio=1.00, headerH=44`，Tab2 `scrollW=390, scrollH=1296, shRatio=1.54` |
| **獨立唯讀「評審團 2.1」** | **94 / 100（放行）** | Round 1（88 分，修繕零薪資比例條 100% 藍條 P1、移除未分年 Bijlage III 之 2026/2025 假切換 P1、補齊 `#exceptionsSummary` 動態例外提示與 `.tier-pill` 窄屏防溢 P2）→ **Round 2 複驗 94 / 100、8/8 合規底線全 Pass、0 P0 / 0 P1**，並順手落實其 3 項 P2 微調後重跑全套硬防線通過 |

### 後續 `v002` / 轉正式版待辦
- 摘 `Beta` 轉正式版前依 `languages.md` 與 `PERSONA-QA.md` 補齊全 18 語系 UI。
- 若未來有完整年度指數修訂表，可於 `calc.js` 依年份分表支援多年度切換。

## 公開清單 18 語系一句話自然簡介草稿（`R040`）

| 語系 | 顯示名稱（`directory-names.json`） | 一句話自然簡介草稿 |
| --- | --- | --- |
| `en` | BE Double Holiday Pay | Estimate Belgian white-collar net Double Holiday Pay offline (92% gross, 13.07% RSZ on 85%, Bijlage III withholding). (Belgium only) |
| `zh-TW` | 比利時雙重假期薪資 (BE) | 離線試算比利時白領雙重假期薪資實領淨額，含月薪 92%、85% 課 13.07% RSZ 與 Bijlage III 例外預扣稅率（僅適用比利時）。 |
| `zh-CN` | 比利时双重假期工资 (BE) | 离线试算比利时白领双重假期工资实领净额，含月薪 92%、85% 课 13.07% RSZ 与 Bijlage III 例外预扣税率（仅适用比利时）。 |
| `ja` | ベルギー二重休暇手当 (BE) | ベルギーのホワイトカラー向け二重休暇手当（月給92%・85%分へのRSZ 13.07%・Bijlage III源泉徴収）をオフライン試算（ベルギー専用）。 |
| `ko` | 벨기에 이중 휴가수당 (BE) | 벨기에 사무직 이중 휴가수당(월급 92%, 85% 구간 RSZ 13.07%, Bijlage III 원천징수율)을 오프라인으로 계산합니다(벨기에 전용). |
| `es` | Paga doble vacaciones Bélgica | Calcula sin conexión la paga doble neta de vacaciones en Bélgica (92% bruto, 13,07% RSZ sobre el 85% y retención Bijlage III). |
| `pt` | Férias duplas Bélgica (BE) | Estime offline o subsídio duplo de férias líquido na Bélgica (92% bruto, 13,07% RSZ sobre 85% e retenção Bijlage III). |
| `fr` | Double pécule Belgique (BE) | Estimez hors ligne le double pécule de vacances net d'employé en Belgique : 92 % brut, 13,07 % ONSS sur 85 % et précompte exceptionnel. |
| `de` | Belgien Urlaubsgeld (BE) | Belgisches Netto-Urlaubsgeld für Angestellte offline berechnen: 92 % Brutto, 13,07 % RSZ auf 85 % & Quellensteuer-Tabelle Bijlage III. |
| `it` | Ferie doppie Belgio (BE) | Stima offline la doppia indennità ferie netta in Belgio per impiegati (92% lordo, 13,07% RSZ sull'85% e ritenuta Bijlage III). |
| `ru` | Двойные отпускные Бельгия | Офлайн-расчёт чистых двойных отпускных в Бельгии (92% оклада, 13,07% RSZ с 85% и шкала удержания Bijlage III). |
| `tr` | Belçika Çifte Tatil Ücreti | Belçika beyaz yaka çifte tatil ücretini (%92 brüt, %85 üzerinden %13,07 RSZ, Bijlage III vergi dilimi) çevrimdışı hesaplayın. |
| `ar` | بدل الإجازة المزدوج بلجيكا | احسب صافي بدل الإجازة المزدوج في بلجيكا دون اتصال (92% إجمالي، 13.07% RSZ على 85%، وشرائح الاستقطاع الاستثنائي). |
| `hi` | बेल्जियम डबल अवकाश वेतन (BE) | बेल्जियम व्हाइट-कॉलर डबल हॉलिडे पे (92% ग्रॉस, 85% पर 13.07% RSZ, Bijlage III कर दर) की ऑफ़लाइन गणना करें। |
| `bn` | বেলজিয়াম দ্বিগুণ ছুটির বেতন | বেলজিয়ামের হোয়াইট-কলার ডাবল হলিডে পে (৯২% গ্রস, ৮৫%-এ ১৩.০৭% RSZ ও Bijlage III কর হার) অফলাইনে হিসাব করুন। |
| `id` | Tunjangan Cuti Ganda Belgia | Hitung tunjangan cuti ganda bersih di Belgia secara luring (92% bruto, RSZ 13,07% pada 85%, tarif pajak Bijlage III). |
| `vi` | Phụ cấp nghỉ phép kép Bỉ (BE) | Ước tính phụ cấp nghỉ phép kép thực lĩnh tại Bỉ ngoại tuyến (92% lương gộp, 13,07% RSZ trên 85%, thuế suất Bijlage III). |
| `th` | โบนัสวันหยุดคู่เบลเยียม (BE) | คำนวณโบนัสวันหยุดคู่สุทธิของพนักงานในเบลเยียมแบบออฟไลน์ (92% ของเงินเดือน, RSZ 13.07% บนฐาน 85% และอัตราภาษี Bijlage III) |

## 開發者環境與本地檔案說明

- `calc.js`：純計算邏輯（零 DOM 依賴），導出 `LAW_META`、`BIJLAGE_III_TIERS`、`CHILD_EXEMPTION_CENTS`、`CHILD_REDUCTION_RULES`、`isLawReviewDue`、`parseEuroToCents`、`evaluateDoubleHolidayPay`。
- `tools/icons.mjs`：已置換為比利時雙重假期薪資客製圖示（`icons/app-180.png`, `192`, `512`）。
- 本機提交已完成於 `main` 分支，等待 **GH 發布員** 單線建立遠端倉、推送、啟用 Pages 與投遞 `directory-queue`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T18:25:26.530Z
- **GitHub 儲存庫**：https://github.com/peterkuo/be-vakantiegeld（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/be-vakantiegeld/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs be-vakantiegeld --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002

月薪與選填年額共用整串金額驗證，錯誤輸入暫停估算，修正即恢復。

## v003 回歸檢查

加大預設金額與月份膠囊的換行間距，避免跨列的透明點擊範圍互相遮擋。
