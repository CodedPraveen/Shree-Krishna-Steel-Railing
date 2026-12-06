import { prisma } from "@/lib/prisma";
import { homeContent } from "@/content/home";
import { resolveHomepagePhoto } from "@/server/homepage-storage";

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
      ? await Promise.all(
          photos.map(async (photo) => ({
            id: photo.id,
            src: await resolveHomepagePhoto(photo.src),
            alt: photo.alt,
            captionKey: "workCaption" as const,
          })),
        )
      : homeContent.work,
    testimonials: testimonials.length
      ? await Promise.all(
          testimonials.map(async (testimonial) => ({
            id: testimonial.id,
            name: testimonial.name,
            area: testimonial.area,
            quote: testimonial.quote,
            photoSrc: testimonial.photoSrc
              ? await resolveHomepagePhoto(testimonial.photoSrc)
              : null,
          })),
        )
      : homeContent.testimonials.map((testimonial) => ({
          ...testimonial,
          photoSrc: null,
        })),
  };
}
