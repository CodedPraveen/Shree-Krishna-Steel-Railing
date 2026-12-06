import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { whatsappTemplates } from "@/lib/whatsapp-copy";
import { normalizeIndianMobile } from "@/server/auth/mobile";

export type OwnerTemplate = "newSite" | "newApplication";
export type PartnerTemplate = Exclude<
  keyof typeof whatsappTemplates,
  OwnerTemplate
>;
type Data = Record<string, string>;
export interface WhatsAppNotifier {
  sendToOwner(template: OwnerTemplate, data: Data): Promise<void>;
  sendToPartner(
    mobile: string,
    template: PartnerTemplate,
    data: Data,
  ): Promise<void>;
}

const fields = {
  newSite: [
    "customerName",
    "customerMobile",
    "address",
    "workType",
    "partnerName",
    "partnerMobile",
  ],
  siteApproved: ["customerName"],
  siteRejected: ["customerName"],
  siteCompleted: ["customerName"],
  bonusHeld: ["amount", "holdUntil"],
  bonusInstant: ["amount"],
  bonusApproved: ["amount", "customerName"],
  bonusPaid: ["amount", "customerName", "method", "reference"],
  applicationApproved: ["siteUrl"],
  newApplication: ["name", "mobile", "address", "heardFrom"],
};

export class WaLinkProvider implements WhatsAppNotifier {
  private async enqueue(
    mobile: string,
    template: keyof typeof fields,
    input: Data,
  ) {
    const recipientMobile = `+91${normalizeIndianMobile(mobile)}`;
    const data = Object.fromEntries(
      fields[template].map((key) => [key, input[key] ?? ""]),
    );
    const waLink = `https://wa.me/${recipientMobile.slice(1)}?text=${encodeURIComponent(whatsappTemplates[template](data))}`;
    await prisma.notification.create({
      data: {
        recipientMobile,
        template,
        data,
        waLink,
        type: "WHATSAPP",
        status: "PENDING",
      },
    });
    return waLink;
  }

  async sendToOwner(template: OwnerTemplate, data: Data) {
    await this.enqueue(process.env.OWNER_MOBILE ?? "", template, data);
  }

  async sendToPartner(mobile: string, template: PartnerTemplate, data: Data) {
    await this.enqueue(mobile, template, data);
  }
}

export class NotImplementedError extends Error {
  constructor() {
    super("WhatsApp Cloud API delivery is not implemented");
    this.name = "NotImplementedError";
  }
}

export class WhatsAppApiProvider implements WhatsAppNotifier {
  constructor(
    readonly token = process.env.WHATSAPP_API_TOKEN,
    readonly phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID,
  ) {}

  // TODO: Implement template delivery using https://developers.facebook.com/docs/whatsapp/cloud-api/
  async sendToOwner(): Promise<void> {
    throw new NotImplementedError();
  }
  async sendToPartner(): Promise<void> {
    throw new NotImplementedError();
  }
}

export function getWhatsAppNotifier(): WhatsAppNotifier {
  return process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
    ? new WhatsAppApiProvider()
    : new WaLinkProvider();
}

export function scheduleWhatsApp(
  send: (notifier: WhatsAppNotifier) => Promise<void>,
) {
  after(async () => {
    try {
      await send(getWhatsAppNotifier());
    } catch {
      console.error("WhatsApp notification failed");
    }
  });
}
