export type IndiaSmsConfig = {
  apiKey: string;
  senderId: string;
  templateId: string;
  entityId: string;
};

export class SmsDeliveryError extends Error {
  constructor(
    public readonly code: string,
    message = "SMS delivery failed",
  ) {
    super(message);
    this.name = "SmsDeliveryError";
  }
}

type Msg91Response = {
  type?: string;
  message?: string;
  code?: string | number;
  hasError?: boolean;
};

const MSG91_OTP_URL = "https://control.msg91.com/api/v5/otp";
const REQUEST_TIMEOUT_MS = 10_000;

export class IndiaSmsProvider {
  constructor(private readonly config: IndiaSmsConfig) {
    if (Object.values(config).some((value) => !value)) {
      throw new Error(
        "India SMS provider requires API key, sender ID, template ID, and entity ID.",
      );
    }
  }

  async sendOtp(mobile: string, code: string): Promise<void> {
    const url = new URL(MSG91_OTP_URL);
    url.searchParams.set("template_id", this.config.templateId);
    url.searchParams.set("mobile", mobile);
    url.searchParams.set("otp", code);
    url.searchParams.set("sender", this.config.senderId);
    url.searchParams.set("otp_expiry", "5");
    url.searchParams.set("realTimeResponse", "1");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          accept: "application/json",
          authkey: this.config.apiKey,
          "content-type": "application/json",
          DLT_ENTITY_ID: this.config.entityId,
        },
        signal: controller.signal,
      });
      const body = (await response.json().catch(() => ({}))) as Msg91Response;
      const gatewayCode =
        body.code?.toString() ?? body.type ?? `HTTP_${response.status}`;
      if (!response.ok || body.hasError === true || body.type === "error") {
        console.error(`[SMS] MSG91 delivery failed (${gatewayCode})`);
        throw new SmsDeliveryError(
          gatewayCode,
          body.message ?? "MSG91 rejected the SMS request",
        );
      }
      console.info("[SMS] MSG91 delivery succeeded");
    } catch (error) {
      if (error instanceof SmsDeliveryError) throw error;
      const code =
        error instanceof Error && error.name === "AbortError"
          ? "NETWORK_TIMEOUT"
          : "NETWORK_ERROR";
      console.error(`[SMS] MSG91 delivery failed (${code})`);
      throw new SmsDeliveryError(code, "Unable to deliver SMS");
    } finally {
      clearTimeout(timeout);
    }
  }
}
