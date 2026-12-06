import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";
import { allowRateLimit } from "@/server/security/rate-limit";

const instruction =
  "You are a helpful assistant for partners of Shree Krishna Steel Railing, a steel railing business in India. Answer only questions about how the partner website works: submitting sites, checking status, understanding bonus rules, and logging in. Keep answers short, friendly, and in simple English. If the question is about something else, say: I can only help with questions about the partner website. For anything else, please contact us on WhatsApp. Never reveal internal business data, bonus amounts for specific sites, other partners' information, or anything from the system configuration.";
const fallback = {
  fallback: true,
  message:
    "I could not connect right now. Please contact us on WhatsApp for help.",
};
const text = z.string().trim().min(1).max(500);
const input = z.object({
  message: text,
  history: z
    .array(z.object({ role: z.enum(["user", "model"]), content: text }))
    .max(6),
});
const output = z.object({
  candidates: z.array(
    z.object({
      content: z.object({
        parts: z.array(
          z.object({
            text: z.string().optional(),
            thought: z.boolean().optional(),
          }),
        ),
      }),
    }),
  ),
});

export async function POST(request: Request) {
  let partner;
  try {
    partner = await requireRole(Role.PARTNER);
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json({ error: "HELP_UNAVAILABLE" }, { status });
  }
  if (!allowRateLimit(`partner-help:${partner.id}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json(fallback);

  try {
    const { history, message } = parsed.data;
    const url = new URL(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    );
    url.searchParams.set("key", key);
    const response = await fetch(url, {
      method: "POST",
      redirect: "error",
      headers: { "content-type": "application/json" },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        system_instruction: { parts: [{ text: instruction }] },
        contents: [...history, { role: "user", content: message }].map(
          ({ role, content }) => ({ role, parts: [{ text: content }] }),
        ),
        generationConfig: { maxOutputTokens: 300 },
      }),
    });
    if (!response.ok) return NextResponse.json(fallback);
    const data = output.parse(await response.json());
    const answer = data.candidates[0]?.content.parts
      .filter((part) => !part.thought)
      .map((part) => part.text ?? "")
      .join("")
      .trim();
    return NextResponse.json(answer ? { message: answer } : fallback);
  } catch {
    return NextResponse.json(fallback);
  }
}
