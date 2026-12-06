import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { audit } from "@/server/audit";
import { removeManagedPhoto } from "@/server/homepage-storage";
import { authorizationStatus, requireRole } from "@/server/auth/authorization";

const imageUrl = z
  .string()
  .trim()
  .url()
  .refine((value) => /^https?:\/\//i.test(value));
const photoSchema = z.object({
  type: z.literal("photo"),
  src: imageUrl,
  alt: z.string().trim().min(2).max(160),
  caption: z.string().trim().max(240).optional(),
  sortOrder: z.number().int().min(0).max(999).default(0),
  published: z.boolean().default(false),
});
const testimonialSchema = z.object({
  photoSrc: imageUrl.optional(),
  type: z.literal("testimonial"),
  name: z.string().trim().min(2).max(120),
  area: z.string().trim().max(120).optional(),
  quote: z.string().trim().min(10).max(1000),
  sortOrder: z.number().int().min(0).max(999).default(0),
  published: z.boolean().default(false),
});
const deleteSchema = z.object({
  type: z.enum(["photo", "testimonial"]),
  id: z.string().min(1),
});

export async function GET() {
  try {
    await requireRole([Role.OWNER, Role.ADMIN]);
    const [photos, testimonials] = await Promise.all([
      prisma.portfolioPhoto.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.testimonial.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
    ]);
    return NextResponse.json({ photos, testimonials });
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json(
      { error: status === 401 ? "Unauthenticated" : "Forbidden" },
      { status },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requireRole([Role.OWNER, Role.ADMIN]);
    const body = await request.json();
    if (body.type === "photo") {
      const data = photoSchema.parse(body);
      const photo = await prisma.portfolioPhoto.create({
        data: {
          src: data.src,
          alt: data.alt,
          caption: data.caption || null,
          sortOrder: data.sortOrder,
          published: data.published,
        },
      });
      await audit(
        "CONTENT_PHOTO_CREATED",
        "PortfolioPhoto",
        photo.id,
        actor.id,
        undefined,
        { src: photo.src, published: photo.published },
      );
      return NextResponse.json({ photo }, { status: 201 });
    }
    const data = testimonialSchema.parse(body);
    const testimonial = await prisma.testimonial.create({
      data: {
        name: data.name,
        area: data.area || null,
        quote: data.quote,
        photoSrc: data.photoSrc,
        sortOrder: data.sortOrder,
        published: data.published,
      },
    });
    await audit(
      "CONTENT_TESTIMONIAL_CREATED",
      "Testimonial",
      testimonial.id,
      actor.id,
      undefined,
      { name: testimonial.name, published: testimonial.published },
    );
    return NextResponse.json({ testimonial }, { status: 201 });
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json(
      {
        error:
          status === 401
            ? "Unauthenticated"
            : status === 403
              ? "Forbidden"
              : "Invalid content",
      },
      { status: status === 401 || status === 403 ? status : 400 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const actor = await requireRole([Role.OWNER, Role.ADMIN]);
    const data = deleteSchema.parse(await request.json());
    const src =
      data.type === "photo"
        ? (await prisma.portfolioPhoto.delete({ where: { id: data.id } })).src
        : (await prisma.testimonial.delete({ where: { id: data.id } }))
            .photoSrc;
    await audit(
      `CONTENT_${data.type.toUpperCase()}_DELETED`,
      data.type === "photo" ? "PortfolioPhoto" : "Testimonial",
      data.id,
      actor.id,
    );
    if (src) await removeManagedPhoto(src);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const status = authorizationStatus(error);
    return NextResponse.json(
      {
        error:
          status === 401
            ? "Unauthenticated"
            : status === 403
              ? "Forbidden"
              : "Content not found",
      },
      { status: status === 401 || status === 403 ? status : 404 },
    );
  }
}
