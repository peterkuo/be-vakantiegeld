import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  const rel = read('version.js').match(/RELEASE\s*=\s*'([^']+)'/)?.[1];
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, rel);
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="nl"[^>]*\bdata-region="BE"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msGrossVal"/);
  assert.match(html, /id="msTaxableVal"/);
  assert.match(html, /id="msMetaVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Quadrilingual nl + fr + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const nlKeys = Object.keys(messages.nl).sort();
  const frKeys = Object.keys(messages.fr).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(frKeys, nlKeys);
  assert.deepStrictEqual(enKeys, nlKeys);
  assert.deepStrictEqual(zhKeys, nlKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.nl[field], `Missing nl.${field}`);
    assert.ok(messages.fr[field], `Missing fr.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel', 'fixedVersion']) {
    assert.ok(messages.nl[k] && messages.fr[k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('All 34 independent-hand-calculation Oracles match BOTH computeBeVakantiegeld AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeBeVakantiegeld(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal EUR, invalid enums, and out-of-range months', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, workerStatus: 'ambtenaar' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, workerStatus: '' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyGrossEur: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyGrossEur: '1000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyGrossEur: '3,500.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, monthlyGrossEur: '3500.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, workedMonthsPriorYear: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, workedMonthsPriorYear: '13' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, workedMonthsPriorYear: '6.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, priorYearGrossEur: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, priorYearGrossEur: '1000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, priorYearGrossEur: '30,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeBeVakantiegeld(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('be-vakantiegeld', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/be-vakantiegeld/');
  assert.equal(shell.getCleanShareUrl('be-vakantiegeld', { protocol: 'https:', origin: 'https://example.test', pathname: '/be-vakantiegeld/' }), 'https://example.test/be-vakantiegeld/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, workerStatus: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeBeVakantiegeld(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
