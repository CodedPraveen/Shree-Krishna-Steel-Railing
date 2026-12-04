import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import { prisma } from "@/lib/prisma";
import { IndiaSmsProvider } from "@/server/auth/sms/india-sms-provider";

export const OTP_TTL_MS = 5 * 60 * 1000;
export const MAX_OTP_ATTEMPTS = 5;
export type SmsEnvironment = { NODE_ENV?: string; VERCEL_ENV?: string };
export type SmsConfig = {
  SMS_PROVIDER?: string;
  SMS_PROVIDER_API_KEY?: string;
  SMS_SENDER_ID?: string;
  SMS_TEMPLATE_ID?: string;
  SMS_ENTITY_ID?: string;
};
export function isProductionEnvironment(
  environment: SmsEnvironment = process.env,
) {
  return (
    environment.NODE_ENV === "production" &&
    (!environment.VERCEL_ENV || environment.VERCEL_ENV === "production")
  );
}
export function isPreviewEnvironment(
  environment: SmsEnvironment = process.env,
) {
  return environment.VERCEL_ENV === "preview";
}

export interface SmsProvider {
  sendOtp(mobile: string, code: string): Promise<void>;
}
export class DevSmsProvider implements SmsProvider {
  constructor(environment: SmsEnvironment = process.env) {
    if (isProductionEnvironment(environment))
      throw new Error(
        "DevSmsProvider cannot be used in production. Configure a real SMS provider.",
      );
    if (isPreviewEnvironment(environment))
      throw new Error(
        "DevSmsProvider cannot be used in preview. Login is disabled in preview.",
      );
  }
  async sendOtp(mobile: string, code: string) {
    console.info(`[DEV OTP] ${mobile}: ${code}`);
  }
}
export class PreviewSmsProvider implements SmsProvider {
  async sendOtp() {
    throw new Error(
      "Login disabled in preview: configure a real SMS provider for preview testing.",
    );
  }
}
export { IndiaSmsProvider } from "@/server/auth/sms/india-sms-provider";
export function createSmsProvider(
  environment: SmsEnvironment = process.env,
  config: SmsConfig = process.env as SmsConfig,
): SmsProvider {
  if (isProductionEnvironment(environment)) {
    if (
      config.SMS_PROVIDER !== "india" ||
      !config.SMS_PROVIDER_API_KEY ||
      !config.SMS_SENDER_ID ||
      !config.SMS_TEMPLATE_ID ||
      !config.SMS_ENTITY_ID
    )
      throw new Error(
        "Production SMS is not configured. Set SMS_PROVIDER=india and all MSG91 DLT variables before build or startup.",
      );
    return new IndiaSmsProvider({
      apiKey: config.SMS_PROVIDER_API_KEY,
      senderId: config.SMS_SENDER_ID,
      templateId: config.SMS_TEMPLATE_ID,
      entityId: config.SMS_ENTITY_ID,
    });
  }
  if (isPreviewEnvironment(environment)) return new PreviewSmsProvider();
  return new DevSmsProvider(environment);
}
export function getSmsProvider(): SmsProvider {
  return createSmsProvider(process.env, process.env as SmsConfig);
}
export const smsProvider: SmsProvider = {
  sendOtp: (mobile, code) => getSmsProvider().sendOtp(mobile, code),
};

export function generateOtp() {
  return randomInt(100000, 1000000).toString();
}

export async function createOtp(mobile: string) {
  const code = generateOtp();
  await prisma.otpCode.deleteMany({ where: { mobile } });
  await prisma.otpCode.create({
    data: {
      mobile,
      codeHash: await bcrypt.hash(code, 12),
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
  });
  await smsProvider.sendOtp(mobile, code);
}

export async function verifyOtp(mobile: string, code: string) {
  const otp = await prisma.otpCode.findFirst({
    where: { mobile },
    orderBy: { createdAt: "desc" },
  });
  if (!otp || otp.expiresAt < new Date() || otp.attempts >= MAX_OTP_ATTEMPTS)
    return false;
  const valid = await bcrypt.compare(code, otp.codeHash);
  await prisma.otpCode.update({
    where: { id: otp.id },
    data: { attempts: { increment: 1 } },
  });
  return valid;
}
