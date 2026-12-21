// Vercel Function (web handler). In development the Vite dev server runs it (see vite.config.mts).
import { z } from "zod";
import { notify } from "../src/lib/notify";

const contactInput = z.object({
  name: z.string().trim().min(1, "Enter your name").max(120),
  email: z.email("Enter a valid email"),
  subject: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(5, "Write a short message").max(4000),
  company: z.string().max(0).optional(), // honeypot: real people leave this empty
});

export async function POST(req: Request) {
  const parsed = contactInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Check the form" }, { status: 400 });
  }
  await notify("contact", parsed.data);
  return Response.json({ ok: true });
}
