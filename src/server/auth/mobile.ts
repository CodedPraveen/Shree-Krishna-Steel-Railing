import { z } from "zod";

export const mobileSchema = z
  .string()
  .trim()
  .regex(/^\+?[1-9]\d{9,14}$/, "Enter a valid mobile number");
export function normalizeMobile(value: string) {
  const parsed = mobileSchema.parse(value);
  return parsed.startsWith("+") ? parsed : `+${parsed}`;
}

export function normalizeIndianMobile(value: string) {
  const digits = value.replace(/\D/g, "");
  const national =
    digits.startsWith("91") && digits.length === 12
      ? digits.slice(2)
      : digits.startsWith("0") && digits.length === 11
        ? digits.slice(1)
        : digits;
  if (!/^[6-9]\d{9}$/.test(national))
    throw new Error("INVALID_CUSTOMER_MOBILE");
  return national;
}
