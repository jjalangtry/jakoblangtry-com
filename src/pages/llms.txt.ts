import { llms } from "@/lib/lab86-facts";

export const prerender = true;
export const GET = () =>
  new Response(llms(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
