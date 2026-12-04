import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/server/auth/authorization";
import { prisma } from "@/lib/prisma";
import { SiteReviewClient } from "./SiteReviewClient";
export default async function AdminSiteDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const site = await prisma.site.findUnique({
    where: { id: (await params).id },
    include: {
      partner: { select: { name: true, mobile: true } },
      statusHistory: { orderBy: { at: "asc" } },
      payment: true,
      bonus: true,
    },
  });
  if (!site) notFound();
  return (
    <>
      <Link
        href="/admin/sites"
        className="inline-block rounded px-1 text-sm text-secondary hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
      >
        ← Back to sites
      </Link>
      <SiteReviewClient site={JSON.parse(JSON.stringify(site))} />
    </>
  );
}
