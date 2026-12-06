import { describe, expect, it } from "vitest";
import { PartnerApplicationStatus } from "@prisma/client";
import { allowRateLimit } from "@/server/security/rate-limit";
import {
  applicationSchema,
  applicationStatusMessage,
  INTERNAL_DUPLICATE_MESSAGE,
} from "@/server/partner-applications";

describe("partner applications", () => {
  it("validates the public application fields and allowed source", () => {
    expect(
      applicationSchema.parse({
        name: "A Partner",
        mobile: "9876543210",
        address: "Main Road, Delhi",
        heardFrom: "Google ad",
      }).name,
    ).toBe("A Partner");
    expect(() =>
      applicationSchema.parse({
        name: "A",
        mobile: "9876543210",
        address: "Main Road",
        heardFrom: "Unknown",
      }),
    ).toThrow();
  });
  it("keeps public status wording safe and stable", () => {
    expect(applicationStatusMessage(PartnerApplicationStatus.PENDING)).toBe(
      "Under review",
    );
    expect(applicationStatusMessage(PartnerApplicationStatus.APPROVED)).toBe(
      "Approved - you can now log in",
    );
    expect(applicationStatusMessage(PartnerApplicationStatus.REJECTED)).toBe(
      "Not approved at this time",
    );
    expect(INTERNAL_DUPLICATE_MESSAGE).not.toContain("reason");
  });
  it("allows three applications per IP window and rejects the fourth", () => {
    const key = `application-test-${Date.now()}`;
    expect(allowRateLimit(key, 3, 60_000)).toBe(true);
    expect(allowRateLimit(key, 3, 60_000)).toBe(true);
    expect(allowRateLimit(key, 3, 60_000)).toBe(true);
    expect(allowRateLimit(key, 3, 60_000)).toBe(false);
  });
});
