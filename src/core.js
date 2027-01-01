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
export function formatText(r){
  const lines = ["=== SPDX Scan ===", r.summary || "", ""];
  if (r.metrics) lines.push("Metrics: " + Object.entries(r.metrics).filter(([,v]) => typeof v !== "object").map(([k,v]) => k + "=" + v).join(", "));
  const items = Array.isArray(r.items) ? r.items : [];
  lines.push("", "Findings (" + items.length + "):");
  items.forEach((f, i) => lines.push((i + 1) + "). [" + (f.level || "info") + "] " + (f.where || "-") + " " + (f.id || "") + ": " + (f.message || "")));
  return lines.join("\n");
}
export function formatJson(r){ return JSON.stringify(r, null, 2); }
