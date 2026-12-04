export type HomePhoto = {
  id: string;
  src: string | null;
  alt: string;
  captionKey: "workCaption";
};
export type HomeContent = {
  shopName: string;
  contact: {
    phone: string | null;
    whatsapp: string | null;
    address: string | null;
    hours: string | null;
  };
  trust: {
    years: string | null;
    projects: string | null;
    material: string | null;
  };
  services: {
    id: string;
    titleKey: "balconyTitle" | "staircaseTitle" | "gatesTitle";
    descriptionKey:
      "balconyDescription" | "staircaseDescription" | "gatesDescription";
  }[];
  work: HomePhoto[];
  testimonials: {
    id: string;
    name: string | null;
    area: string | null;
    quote: string | null;
  }[];
};
export const homeContent: HomeContent = {
  shopName: "Shree Krishna Steel Railing",
  contact: { phone: null, whatsapp: null, address: null, hours: null },
  trust: {
    years: "2+ years",
    projects: "40+ projects",
    material: "Mild steel and stainless steel",
  },
  services: [
    {
      id: "balcony",
      titleKey: "balconyTitle",
      descriptionKey: "balconyDescription",
    },
    {
      id: "staircase",
      titleKey: "staircaseTitle",
      descriptionKey: "staircaseDescription",
    },
    { id: "gates", titleKey: "gatesTitle", descriptionKey: "gatesDescription" },
  ],
  work: [
    { id: "work-1", src: null, alt: "", captionKey: "workCaption" },
    { id: "work-2", src: null, alt: "", captionKey: "workCaption" },
    { id: "work-3", src: null, alt: "", captionKey: "workCaption" },
  ],
  testimonials: [{ id: "testimonial-1", name: null, area: null, quote: null }],
};
export function whatsappLink(number: string | null) {
  return number
    ? `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent("Hello, I need a railing quote")}`
    : "#contact-details";
}
export function phoneLink(number: string | null) {
  return number ? `tel:${number}` : "#contact-details";
}
