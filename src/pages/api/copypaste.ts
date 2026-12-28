import type { APIRoute } from "astro";
import { randomUUID } from "node:crypto";

// A single, deliberately public, ephemeral slot on the standalone Node server.
const limit = 256 * 1024;
const lifetime = 10 * 60 * 1000;
let slot = { text: "", revision: "", expires: 0 };
let timer: ReturnType<typeof setTimeout> | undefined;
function clear() {
  clearTimeout(timer);
  slot = { text: "", revision: "", expires: 0 };
}
function response(status = 200) {
  if (slot.expires && Date.now() >= slot.expires) clear();
  return Response.json(status === 200 ? slot : null, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow, nosnippet",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
export const GET: APIRoute = () => response();
export const POST: APIRoute = async ({ request }) => {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return response(415);
  if (!request.body || Number(request.headers.get("content-length")) > limit)
    return response(413);
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let body = "",
    bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        return response(413);
      }
      body += decoder.decode(value, { stream: true });
    }
    const { text, revision } = JSON.parse(body + decoder.decode());
    if (typeof text !== "string" || typeof revision !== "string")
      return response(400);
    if (slot.expires && Date.now() >= slot.expires) clear();
    if (slot.revision && revision !== slot.revision) return response(409);
    clear();
    if (text.length) {
      slot = { text, revision: randomUUID(), expires: Date.now() + lifetime };
      timer = setTimeout(clear, lifetime);
    }
    return response();
  } catch {
    return response(400);
  }
};
