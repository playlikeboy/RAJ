// Stable id of a spoken line: FNV-1a 32-bit over the UTF-16 code units of
// `speaker + '|' + text` (text exactly as written in the source), as 8 lowercase hex chars.
// Shared by the runtime voice player and scripts/voice/extract.mjs.
export function voiceId(speaker, text) {
  const s = speaker + '|' + text;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}
