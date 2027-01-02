/* Public facade — one import for CLI, tests and browser workbench. */
import { TOOL, VERSION, RULES, SEVERITY_WEIGHT, scoreReport, rulesFromFindings } from './rules.js';
import { analyze, normalizeInput, checksum, ingest, analyzeDocument } from './engine.js';
import { formatText, formatJson, formatMarkdown, formatSarif, compareReports } from './report.js';

export { TOOL, VERSION, RULES, SEVERITY_WEIGHT, scoreReport, rulesFromFindings };
export { analyze, normalizeInput, checksum, ingest, analyzeDocument };
export { formatText, formatJson, formatMarkdown, formatSarif, compareReports };

/**
 * Orchestrates the analysis pipeline with deterministic input handling.
 * @param {string|Buffer} raw - The source content to analyze.
 * @param {Object} opts - Analysis options (e.g., strict mode, baseline).
 * @returns {Object} The finalized report object.
 * @throws {Error} If input exceeds defined limits or is malformed.
 */
export function runPipeline(raw, opts = {}) {
  if (raw === null || raw === undefined) {
    throw new Error('INPUT_REQUIRED: Pipeline received null or undefined input');
  }

  const inputLimit = opts.maxBytes || 10 * 1024 * 1024; // Default 10MB limit
  const actualSize = typeof raw === 'string' ? Buffer.byteLength(raw) : raw.length;

  if (actualSize > inputLimit) {
    throw new Error(`INPUT_TOO_LARGE: Input size ${actualSize} exceeds limit ${inputLimit}`);
  }

  return analyzeDocument(raw, opts);
}
