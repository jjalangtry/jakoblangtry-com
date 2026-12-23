import type { APIRoute } from "astro";

export const prerender = false;

const HOME = "https://resume.jjalangtry.com";

/** The newest PDF, under an address that never changes. The repo jjalangtry/resume compiles them. */
export const GET: APIRoute = async () => {
  try {
    const list = await fetch(`${HOME}/resumes/versions.json`);
    const [newest] = (await list.json()).versions;
    const pdf = await fetch(
      `${HOME}/resumes/${newest.filename}?v=${newest.hash}`,
    );
    if (!pdf.ok || !pdf.headers.get("content-type")?.includes("pdf"))
      throw new Error(`the PDF answered ${pdf.status}`);
    return new Response(pdf.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="Jakob Langtry resume.pdf"',
        "Cache-Control": "no-cache",
      },
    });
  } catch (e) {
    console.error("resume.pdf:", e);
    return Response.redirect(HOME, 302);
  }
};
