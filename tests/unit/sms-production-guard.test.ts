import { describe, expect, it, vi } from "vitest";
import {
  createSmsProvider,
  DevSmsProvider,
  isPreviewEnvironment,
  isProductionEnvironment,
} from "@/server/auth/otp";
describe("SMS environment guard", () => {
  it("rejects DevSmsProvider in production", () => {
    expect(
      isProductionEnvironment({
        NODE_ENV: "production",
        VERCEL_ENV: "production",
      }),
    ).toBe(true);
    expect(
      () =>
        new DevSmsProvider({
          NODE_ENV: "production",
          VERCEL_ENV: "production",
        }),
    ).toThrow("cannot be used in production");
    expect(() => createSmsProvider({ NODE_ENV: "production" }, {})).toThrow(
      "Production SMS is not configured",
    );
  });
  it("uses a real provider only when production configuration exists", () => {
    expect(
      createSmsProvider(
        { NODE_ENV: "production", VERCEL_ENV: "production" },
        {
          SMS_PROVIDER: "india",
          SMS_PROVIDER_API_KEY: "test-key",
          SMS_SENDER_ID: "SKRAIL",
          SMS_TEMPLATE_ID: "template",
          SMS_ENTITY_ID: "entity",
        },
      ).constructor.name,
    ).toBe("IndiaSmsProvider");
  });
  it("disables preview login without logging OTP codes", async () => {
    expect(
      isPreviewEnvironment({ NODE_ENV: "production", VERCEL_ENV: "preview" }),
    ).toBe(true);
    const provider = createSmsProvider(
      { NODE_ENV: "production", VERCEL_ENV: "preview" },
      {},
    );
    const log = vi.spyOn(console, "info");
    await expect(provider.sendOtp("+919876543210", "123456")).rejects.toThrow(
      "Login disabled in preview",
    );
    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });
  it("keeps local development OTP logging available", async () => {
    const log = vi.spyOn(console, "info").mockImplementation(() => undefined);
    await createSmsProvider({ NODE_ENV: "development" }, {}).sendOtp(
      "+919876543210",
      "123456",
    );
    expect(log).toHaveBeenCalledWith("[DEV OTP] +919876543210: 123456");
    log.mockRestore();
  });
});
