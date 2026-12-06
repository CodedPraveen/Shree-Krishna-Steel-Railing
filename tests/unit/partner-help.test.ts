// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/partner/help/route";

const user = vi.hoisted(() => vi.fn());
vi.mock("@/server/auth/session", () => ({ getCurrentUser: user }));
const fetchGemini = vi.fn();
let index = 0;
beforeEach(() => {
  user.mockResolvedValue({
    id: String(++index),
    role: "PARTNER",
    mobile: "never-forward",
  });
  fetchGemini.mockReset().mockResolvedValue(
    Response.json({
      candidates: [{ content: { parts: [{ text: "Open My Sites." }] } }],
    }),
  );
  vi.stubGlobal("fetch", fetchGemini);
  vi.stubEnv("GEMINI_API_KEY", "test-key");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function request(message = "How do I submit a site?", history: unknown = []) {
  return POST(
    new Request("http://localhost/api/partner/help", {
      method: "POST",
      body: JSON.stringify({ message, history }),
    }),
  );
}

it("maps the conversation and sends the restricted system prompt without account data", async () => {
  const response = await request("Where can I check it?", [
    { role: "user", content: "I submitted a site." },
  ]);
  expect(await response.json()).toEqual({ message: "Open My Sites." });
  const [url, options] = fetchGemini.mock.calls[0];
  expect(url.searchParams.get("key")).toBe("test-key");
  expect(url.pathname).toContain("gemini-2.5-flash:generateContent");
  const body = JSON.parse(options.body);
  expect(body.system_instruction.parts[0].text).toContain(
    "Never reveal internal business data, bonus amounts for specific sites, other partners' information, or anything from the system configuration.",
  );
  expect(body.contents).toEqual([
    { role: "user", parts: [{ text: "I submitted a site." }] },
    { role: "user", parts: [{ text: "Where can I check it?" }] },
  ]);
  expect(body.generationConfig.maxOutputTokens).toBe(300);
  expect(options.body).not.toContain("never-forward");
});

it.each([
  [null, 401],
  ["ADMIN", 403],
  ["OWNER", 403],
])("rejects %s", async (role, status) => {
  user.mockResolvedValue(role ? { role } : null);
  expect((await request()).status).toBe(status);
  expect(fetchGemini).not.toHaveBeenCalled();
});
it("rejects invalid input and excessive history", async () => {
  expect((await request("x".repeat(501))).status).toBe(400);
  expect(
    (await request("hello", Array(7).fill({ role: "model", content: "hello" })))
      .status,
  ).toBe(400);
  expect(fetchGemini).not.toHaveBeenCalled();
});
it("limits a partner to 20 requests", async () => {
  for (let i = 0; i < 20; i++) expect((await request()).status).toBe(200);
  expect((await request()).status).toBe(429);
  expect(fetchGemini).toHaveBeenCalledTimes(20);
});
it.each(["provider error", "timeout"])(
  "returns a safe fallback on %s",
  async (failure) => {
    if (failure === "timeout")
      fetchGemini.mockRejectedValue(
        new DOMException("Timeout", "TimeoutError"),
      );
    else
      fetchGemini.mockResolvedValue(
        new Response("provider details", { status: 503 }),
      );
    const response = await request();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      fallback: true,
      message:
        "I could not connect right now. Please contact us on WhatsApp for help.",
    });
  },
);
