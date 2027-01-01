import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, formatText, formatJson } from '../src/core.js';

const EXAMPLE = "SPDX-License-Identifier: MIT\n# src/core.js\nSPDX-License-Identifier: GPL-3.0-only\nlicense: UNLICENSED\n";
test('analyzes the bundled example', () => {
  const r = analyze(EXAMPLE);
  assert.ok(r && typeof r.summary === 'string');
  assert.ok(Array.isArray(r.items));
  const check = function(r, assert) {
      assert.equal(r.metrics.declarations, 3);
      assert.ok(r.items.some(x => x.id === "COPYLEFT"));
      assert.ok(r.items.some(x => x.id === "UNLICENSED"));
    };
  check(r, assert);
});
test('formats text and JSON reports', () => {
  const r = analyze(EXAMPLE);
  assert.match(formatText(r), /SPDX Scan/);
  assert.equal(JSON.parse(formatJson(r)).items.length, r.items.length);
});
test('handles empty input without throwing', () => {
  const r = analyze('');
  assert.ok(Array.isArray(r.items));
});
