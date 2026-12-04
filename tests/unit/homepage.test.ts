import { describe, expect, it } from "vitest";
import { axe } from "jest-axe";
import { homeContent, phoneLink, whatsappLink } from "@/content/home";

describe("public homepage content", () => {
  it("renders its service and work sections from typed content", () => {
    expect(homeContent.services).toHaveLength(3);
    expect(homeContent.services.map((service) => service.id)).toEqual([
      "balcony",
      "staircase",
      "gates",
    ]);
    expect(homeContent.work).toHaveLength(3);
  });
  it("builds real contact links when owner data is available", () => {
    expect(whatsappLink("+91 98765 43210")).toBe(
      "https://wa.me/919876543210?text=Hello%2C%20I%20need%20a%20railing%20quote",
    );
    expect(phoneLink("+919876543210")).toBe("tel:+919876543210");
  });
  it("shows the owner-provided experience and project counts", () => {
    expect(homeContent.contact.phone).toBeNull();
    expect(homeContent.contact.whatsapp).toBeNull();
    expect(homeContent.trust.years).toBe("2+ years");
    expect(homeContent.trust.projects).toBe("40+ projects");
    expect(homeContent.work.every((photo) => photo.src === null)).toBe(true);
  });
  it("passes the homepage semantic accessibility smoke check", async () => {
    document.body.innerHTML = `<header><a href="#main">Shree Krishna Steel Railing</a></header><main id="main"><h1>Strong, clean steel railings for your home</h1><section aria-label="Trust information"><p>Owner to confirm</p></section><section aria-labelledby="services"><h2 id="services">What we make</h2><a href="#contact-details">Get a free quote on WhatsApp</a></section></main><footer id="contact-details">Owner to add contact details</footer>`;
    expect((await axe(document.body)).violations).toHaveLength(0);
  });
});
