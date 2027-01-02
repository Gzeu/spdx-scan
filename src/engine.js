/* Deterministic ingest -> normalize -> analyze -> score pipeline. Pure ESM. */
import { TOOL, VERSION, scoreReport, rulesFromFindings } from './rules.js';

export const analyze = function(raw) {
      const counts = {}, items = [];
      const re = /(?:SPDX-License-Identifier|license)\s*[:=]\s*["']?([A-Za-z0-9.+-]+)/gi;
      let m, total = 0;
      while ((m = re.exec(String(raw || ""))) !== null) {
        total++;
        const id = m[1];
        counts[id] = (counts[id] || 0) + 1;
        if (/^(A?GPL|AGPL|SSPL|CPAL|OSL)/i.test(id)) items.push({id:"COPYLEFT", level:"high", where:id, message:"Copyleft license '" + id + "' requires review"});
        if (/UNLICENSED|NOASSERTION/i.test(id)) items.push({id:"UNLICENSED", level:"high", where:id, message:"Missing or unresolved license identifier"});
      }
      if (!total) items.push({id:"NO_LICENSE_FOUND", level:"warn", where:"input", message:"No SPDX or license field found"});
      return {
        tool: "spdx-scan",
        summary: "Found " + total + " license declarations across " + Object.keys(counts).length + " identifiers.",
        metrics: {declarations:total, unique:Object.keys(counts).length, licenses:counts, findings:items.length},
        items
      };
    };

export function normalizeInput(raw, opts){
  let text = String(raw == null ? '' : raw).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const maxLines = Math.max(1, Number(opts && opts.maxLines) || 100000);
  const lines = text.split('\n');
  const truncated = lines.length > maxLines;
  return { text: truncated ? lines.slice(0, maxLines).join('\n') : text, truncated: truncated };
}

export function checksum(text){
  let h = 2166136261;
  const s = String(text || '');
  for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function ingest(raw, opts){
  const norm = normalizeInput(raw, opts);
  const bytes = new TextEncoder().encode(norm.text).length;
  return { text: norm.text, bytes: bytes, lines: norm.text ? norm.text.split('\n').length : 0, checksum: checksum(norm.text), truncated: norm.truncated };
}

export function analyzeDocument(raw, opts){
  const input = ingest(raw, opts);
  const parsed = analyze(input.text, opts) || { summary: '', metrics: {}, items: [] };
  const sc = scoreReport(parsed);
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  return {
    tool: TOOL,
    version: VERSION,
    summary: parsed.summary || '',
    metrics: Object.assign({}, parsed.metrics || {}, {
      bytes: input.bytes, lines: input.lines, checksum: input.checksum,
      findings: items.length, score: sc.score, grade: sc.grade,
      high: sc.counts.high, warn: sc.counts.warn, info: sc.counts.info
    }),
    score: sc.score,
    grade: sc.grade,
    counts: sc.counts,
    items: items,
    rules: rulesFromFindings(parsed)
  };
}
