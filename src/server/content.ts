import { prisma } from "@/lib/prisma";
import { homeContent } from "@/content/home";

export async function getPublishedHomeContent() {
  const [photos, testimonials] = await Promise.all([
    prisma.portfolioPhoto.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.testimonial.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);
  return {
    ...homeContent,
    work: photos.length
      ? photos.map((photo) => ({
          id: photo.id,
          src: photo.src,
          alt: photo.alt,
          captionKey: "workCaption" as const,
        }))
      : homeContent.work,
    testimonials: testimonials.length
      ? testimonials.map((testimonial) => ({
          id: testimonial.id,
          name: testimonial.name,
          area: testimonial.area,
          quote: testimonial.quote,
        }))
      : homeContent.testimonials,
  };
}
