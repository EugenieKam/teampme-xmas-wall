const SHAPES = new Set(["stocking", "tree", "bauble", "cane", "snowman", "face", "ginger", "reindeer", "star", "gift"]);

export type Drawing = { t: string; c: string; s: number[][]; st: number; sid: string; n: string };

// Validate and trim a drawing sent by a guest's browser.
export function clean(x: any): Drawing | null {
  if (!x || !SHAPES.has(x.t) || !/^#[0-9a-f]{6}$/i.test(x.c) || !Array.isArray(x.s)) return null;
  const s: number[][] = [];
  let n = 0;
  for (const st of x.s.slice(0, 400)) {
    if (!Array.isArray(st)) continue;
    const a: number[] = [];
    for (const v of st.slice(0, 4000)) {
      const k = Math.round(Number(v));
      if (!Number.isFinite(k)) break;
      a.push(Math.max(-200, Math.min(1200, k)));
    }
    n += a.length;
    if (n > 40000) break;
    if (a.length >= 3) s.push(a);
  }
  const sid = typeof x.sid === "string" && /^[a-z0-9]{4,24}$/.test(x.sid) ? x.sid : "";
  // guest name shown under the drawing: plain text, max 20 characters
  const name = typeof x.n === "string" ? x.n.replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 20) : "";
  return { t: x.t, c: x.c, s, st: Number(x.st) || 0, sid, n: name };
}
