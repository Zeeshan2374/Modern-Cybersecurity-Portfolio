import { z } from "zod";
import { profile } from "../../../data/profile";
const line = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[^\r\n]+$/);
const schema = z
  .object({
    name: line,
    company: line.or(z.literal("")),
    email: z.email().max(254),
    subject: line,
    message: z.string().trim().min(10).max(2500),
    website: z.literal(""),
  })
  .strict();
const limits = new Map<string, number[]>();
function fail(status: number) {
  return Response.json({ sent: false }, { status });
}
export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return fail(415);
  if (req.headers.get("sec-fetch-site") === "cross-site") return fail(403);
  const ip =
    process.env.TRUST_PROXY === "1"
      ? req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown"
      : "shared";
  const now = Date.now();
  for (const [k, times] of limits)
    if (times.at(-1)! < now - 60000) limits.delete(k);
  const recent = (limits.get(ip) || []).filter((t) => t > now - 60000);
  if (recent.length >= 5 || limits.size > 5000) return fail(429);
  limits.set(ip, [...recent, now]);
  const stream = req.body?.getReader();
  if (!stream) return fail(400);
  let size = 0,
    text = "";
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await stream.read();
      if (done) break;
      size += value.length;
      if (size > 12288) {
        await stream.cancel();
        return fail(413);
      }
      text += decoder.decode(value, { stream: true });
    }
    const parsed = schema.safeParse(JSON.parse(text + decoder.decode()));
    if (!parsed.success) return fail(400);
    const { name, email, subject, message, company } = parsed.data;
    if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM) return fail(503);
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(9000),
      headers: {
        Authorization: "Bearer " + process.env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM,
        to: [profile.email],
        reply_to: email,
        subject: "Portfolio • " + subject,
        text: [name, company, email, message].join("\n"),
      }),
    }).catch(() => null);
    if (!r?.ok || !(await r.json()).id) return fail(502);
    return Response.json({ sent: true });
  } catch {
    return fail(400);
  }
}
