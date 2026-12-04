import { afterEach, describe, expect, it, vi } from "vitest";
import {
  IndiaSmsProvider,
  SmsDeliveryError,
} from "@/server/auth/sms/india-sms-provider";

const provider = () =>
  new IndiaSmsProvider({
    apiKey: "secret",
    senderId: "SKRAIL",
    templateId: "template",
    entityId: "entity",
  });

afterEach(() => vi.restoreAllMocks());

describe("IndiaSmsProvider", () => {
  it("sends an OTP through MSG91 without exposing secrets", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(JSON.stringify({ type: "success" }), { status: 200 }),
      );
    const log = vi.spyOn(console, "info").mockImplementation(() => undefined);

    await provider().sendOtp("+919876543210", "123456");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: "POST",
      headers: { authkey: "secret", DLT_ENTITY_ID: "entity" },
    });
    expect(log).toHaveBeenCalledWith("[SMS] MSG91 delivery succeeded");
    expect(log.mock.calls.flat().join(" ")).not.toContain("123456");
  });

  it("throws the gateway error code when MSG91 rejects the request", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          type: "error",
          code: "E123",
          message: "invalid template",
        }),
        { status: 400 },
      ),
    );

    await expect(
      provider().sendOtp("+919876543210", "123456"),
    ).rejects.toMatchObject({
      name: "SmsDeliveryError",
      code: "E123",
    } satisfies Partial<SmsDeliveryError>);
  });

  it("maps a network timeout to a typed delivery error", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      Object.assign(new Error("timed out"), { name: "AbortError" }),
    );

    await expect(
      provider().sendOtp("+919876543210", "123456"),
    ).rejects.toMatchObject({
      name: "SmsDeliveryError",
      code: "NETWORK_TIMEOUT",
    });
  });
});
