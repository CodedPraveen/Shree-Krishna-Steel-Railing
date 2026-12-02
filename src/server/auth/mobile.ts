import { z } from "zod";

export const mobileSchema = z.string().trim().regex(/^\+?[1-9]\d{9,14}$/, "Enter a valid mobile number");
export function normalizeMobile(value: string) {
  const parsed = mobileSchema.parse(value);
  return parsed.startsWith("+") ? parsed : `+${parsed}`;
}
