import bcrypt from "bcryptjs";
import { randomInt } from "crypto";
import { prisma } from "@/lib/prisma";

export const OTP_TTL_MS = 5 * 60 * 1000;
export const MAX_OTP_ATTEMPTS = 5;

export interface SmsProvider { sendOtp(mobile: string, code: string): Promise<void> }
export class DevSmsProvider implements SmsProvider {
  async sendOtp(mobile: string, code: string) {
    if (process.env.NODE_ENV !== "production") console.info(`[DEV OTP] ${mobile}: ${code}`);
  }
}
export class IndiaSmsProvider implements SmsProvider {
  async sendOtp(mobile: string, code: string) {
    void mobile; void code;
    // TODO: configure an India SMS provider and complete DLT registration/templates.
    throw new Error("India SMS provider is not configured");
  }
}
export const smsProvider: SmsProvider = process.env.NODE_ENV === "production" ? new IndiaSmsProvider() : new DevSmsProvider();

export function generateOtp() { return randomInt(100000, 1000000).toString(); }

export async function createOtp(mobile: string) {
  const code = generateOtp();
  await prisma.otpCode.deleteMany({ where: { mobile } });
  await prisma.otpCode.create({ data: { mobile, codeHash: await bcrypt.hash(code, 12), expiresAt: new Date(Date.now() + OTP_TTL_MS) } });
  await smsProvider.sendOtp(mobile, code);
}

export async function verifyOtp(mobile: string, code: string) {
  const otp = await prisma.otpCode.findFirst({ where: { mobile }, orderBy: { createdAt: "desc" } });
  if (!otp || otp.expiresAt < new Date() || otp.attempts >= MAX_OTP_ATTEMPTS) return false;
  const valid = await bcrypt.compare(code, otp.codeHash);
  await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
  return valid;
}
