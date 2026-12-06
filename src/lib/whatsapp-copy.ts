export const whatsappTemplates = {
  newSite: (d: Record<string, string>) =>
    `New site: ${d.customerName} (${d.customerMobile}), ${d.address}, ${d.workType}. Partner: ${d.partnerName} (${d.partnerMobile}).`,
  siteApproved: (d: Record<string, string>) =>
    `Your site ${d.customerName} has been verified. We will be in touch.`,
  siteRejected: (d: Record<string, string>) =>
    `Your site ${d.customerName} could not be accepted at this time. Contact us for details.`,
  siteCompleted: (d: Record<string, string>) =>
    `Your site ${d.customerName} is complete.`,
  bonusHeld: (d: Record<string, string>) =>
    `Customer has paid. Your bonus of Rs ${d.amount} is on hold until ${d.holdUntil}.`,
  bonusInstant: (d: Record<string, string>) =>
    `Your bonus of Rs ${d.amount} has been approved.`,
  bonusApproved: (d: Record<string, string>) =>
    `Your bonus of Rs ${d.amount} for ${d.customerName} has been approved. We will pay you soon.`,
  bonusPaid: (d: Record<string, string>) =>
    `Your bonus of Rs ${d.amount} for ${d.customerName} has been paid via ${d.method}. Reference: ${d.reference || "none"}.`,
  applicationApproved: (d: Record<string, string>) =>
    `Your partner application has been approved. You can now log in at ${d.siteUrl} with your mobile number.`,
  newApplication: (d: Record<string, string>) =>
    `New partner application\nName: ${d.name}\nMobile: ${d.mobile}\nAddress: ${d.address}\nHeard about us: ${d.heardFrom}`,
};

export const notificationCopy = {
  title: "Notifications",
  pending: "Pending",
  sent: "Sent",
  send: "Send on WhatsApp",
  markSent: "Mark sent",
  empty: "No notifications.",
  error: "Could not update notifications.",
};
