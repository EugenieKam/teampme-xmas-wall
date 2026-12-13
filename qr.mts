import QRCode from "qrcode";
import type { Config, Context } from "@netlify/functions";

// QR code that points guests to this site's drawing pad.
export default async (req: Request, context: Context) => {
  const url = new URL("/draw", req.url).toString();
  const svg = await QRCode.toString(url, { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark: "#173029", light: "#fff6e6" } });
  return new Response(svg, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=3600" } });
};

export const config: Config = { path: "/api/qr" };
