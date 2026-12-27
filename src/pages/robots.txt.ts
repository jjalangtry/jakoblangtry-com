import { robots } from "@/lib/lab86-facts";

export const prerender = true;
export const GET = () =>
  new Response(robots(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
