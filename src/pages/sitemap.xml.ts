import { sitemap } from "@/lib/lab86-facts";

export const prerender = true;
export const GET = () =>
  new Response(sitemap(), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
