import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";
import { clean } from "../lib/clean.mts";

const store = () => getStore({ name: "drawings", consistency: "strong" });
const KEEP = 300; // drawings the wall keeps showing

export default async (req: Request, context: Context) => {
  const id = context.params.id;

  if (req.method === "GET") {
    const since = new URL(req.url).searchParams.get("since") || "";
    const { blobs } = await store().list();
    const keys = blobs.map((b) => b.key).sort().slice(-KEEP);
    const fresh = keys.filter((k) => k > since);
    const items = (await Promise.all(fresh.map(async (k) => {
      const d = await store().get(k, { type: "json" });
      return d ? { ...d, id: k } : null;
    }))).filter(Boolean);
    return Response.json({ keys, items }, { headers: { "cache-control": "no-store" } });
  }

  if (req.method === "POST") {
    const body = await req.text();
    if (body.length > 400_000) return new Response("Too large", { status: 413 });
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { return new Response("Bad JSON", { status: 400 }); }
    const d = clean(parsed);
    if (!d) return new Response("Invalid drawing", { status: 400 });
    const key = String(Date.now()).padStart(14, "0") + "-" + Math.random().toString(36).slice(2, 8);
    await store().setJSON(key, { ...d, at: Date.now() });
    return Response.json({ id: key }, { status: 201 });
  }

  if (req.method === "DELETE" && id) {
    const admin = Netlify.env.get("ADMIN_KEY");
    if (!admin || req.headers.get("x-admin") !== admin) return new Response("Forbidden", { status: 403 });
    await store().delete(id);
    return new Response(null, { status: 204 });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = { path: ["/api/drawings", "/api/drawings/:id"] };
