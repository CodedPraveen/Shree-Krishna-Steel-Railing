import Image from "next/image";
import Link from "next/link";
import { phoneLink, whatsappLink } from "@/content/home";
import { getPublishedHomeContent } from "@/server/content";
import { managedPhotoPath } from "@/server/homepage-storage";
import { messages } from "@/lib/i18n";

const copy = messages.en;
const button =
  "inline-flex min-h-12 w-full items-center justify-center rounded-lg px-5 py-3 text-center font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 sm:w-auto";
function buildJsonLd(
  content: Awaited<ReturnType<typeof getPublishedHomeContent>>,
) {
  const siteUrl =
    process.env.PUBLIC_SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL;
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: content.shopName,
    description: copy.heroSupport,
    ...(content.contact.phone ? { telephone: content.contact.phone } : {}),
    ...(content.contact.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: content.contact.address,
          },
        }
      : {}),
    ...(siteUrl ? { url: siteUrl } : {}),
  };
}

function ContactLink({
  content,
  kind,
}: {
  content: Awaited<ReturnType<typeof getPublishedHomeContent>>;
  kind: "whatsapp" | "phone";
}) {
  const href =
    kind === "whatsapp"
      ? whatsappLink(content.contact.whatsapp)
      : phoneLink(content.contact.phone);
  const label = kind === "whatsapp" ? copy.quoteWhatsApp : copy.callUs;
  return (
    <a
      href={href}
      className={`${button} ${kind === "whatsapp" ? "bg-accent text-white hover:bg-accent-dark active:translate-y-px" : "border-2 border-ink text-ink hover:bg-ink hover:text-white"}`}
      aria-label={
        content.contact.whatsapp || content.contact.phone
          ? label
          : `${label} — ${copy.contactPlaceholder}`
      }
    >
      {label}
    </a>
  );
}
function PlaceholderPhoto({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="flex aspect-[4/3] items-center justify-center bg-[#dedbd4] text-center text-sm text-secondary"
    >
      <span className="max-w-48 border border-dashed border-secondary/50 px-4 py-3">
        {copy.placeholderPhoto}
      </span>
    </div>
  );
}
function TrustItem({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="font-heading text-3xl font-bold text-white">
        {value ?? copy.placeholderValue}
      </p>
      <p className="mt-1 text-sm text-white/75">{label}</p>
    </div>
  );
}

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await getPublishedHomeContent();
  const heroPhoto = content.work.find((photo) => photo.src);
  const jsonLd = buildJsonLd(content);
  return (
    <>
      <header className="border-b border-border bg-ground">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <Link
            href="/"
            className="font-heading text-lg font-bold tracking-tight text-ink"
          >
            {content.shopName}
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-secondary md:flex">
            <a href="#services" className="hover:text-accent">
              {copy.navServices}
            </a>
            <a href="#work" className="hover:text-accent">
              {copy.navWork}
            </a>
            <a href="#partners" className="hover:text-accent">
              {copy.navPartners}
            </a>
          </nav>
          <a
            href={whatsappLink(content.contact.whatsapp)}
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-dark"
          >
            {copy.whatsapp}
          </a>
        </div>
      </header>
      <main>
        <section className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:py-16 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">
              {content.shopName}
            </p>
            <h1 className="mt-4 max-w-xl font-heading text-5xl font-bold leading-[1.02] tracking-tight text-ink sm:text-6xl">
              {copy.heroTitle}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-secondary">
              {copy.heroSupport}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ContactLink content={content} kind="whatsapp" />
              <ContactLink content={content} kind="phone" />
            </div>
          </div>
          {heroPhoto?.src ? (
            <Image
              src={heroPhoto.src}
              alt={heroPhoto.alt}
              width={1000}
              height={750}
              sizes="(max-width: 1024px) 100vw, 50vw"
              unoptimized={!managedPhotoPath(heroPhoto.src)}
              className="aspect-[4/3] w-full object-cover"
              priority
            />
          ) : (
            <PlaceholderPhoto label={copy.placeholderPhoto} />
          )}
        </section>
        <section aria-label="Trust information" className="bg-ink">
          <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-3 lg:px-8">
            <TrustItem label={copy.trustYears} value={content.trust.years} />
            <TrustItem
              label={copy.trustProjects}
              value={content.trust.projects}
            />
            <TrustItem
              label={copy.trustMaterial}
              value={content.trust.material}
            />
          </div>
        </section>
        <section id="services" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            {copy.whatWeMake}
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {content.services.map((service, index) => (
              <article
                key={service.id}
                className="rounded-xl border border-border bg-card p-6"
              >
                <span className="font-heading text-2xl font-bold text-accent">
                  0{index + 1}
                </span>
                <h3 className="mt-8 font-heading text-xl font-bold">
                  {copy[service.titleKey]}
                </h3>
                <p className="mt-3 leading-7 text-secondary">
                  {copy[service.descriptionKey]}
                </p>
              </article>
            ))}
          </div>
        </section>
        <section id="work" className="bg-card">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              {copy.recentWork}
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {content.work.map((photo) => (
                <figure key={photo.id}>
                  {photo.src ? (
                    <Image
                      src={photo.src}
                      unoptimized={!managedPhotoPath(photo.src)}
                      alt={photo.alt}
                      width={800}
                      height={600}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="aspect-[4/3] object-cover"
                    />
                  ) : (
                    <PlaceholderPhoto label={copy.placeholderPhoto} />
                  )}
                  <figcaption className="mt-3 text-sm text-secondary">
                    {copy[photo.captionKey]}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            {copy.howItWorks}
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              [copy.stepOneTitle, copy.stepOneDescription],
              [copy.stepTwoTitle, copy.stepTwoDescription],
              [copy.stepThreeTitle, copy.stepThreeDescription],
            ].map(([title, description], index) => (
              <article
                key={title}
                className="rounded-xl border border-border bg-card p-6"
              >
                <span className="font-heading text-3xl font-bold text-accent">
                  0{index + 1}
                </span>
                <h3 className="mt-7 font-heading text-xl font-bold">{title}</h3>
                <p className="mt-3 leading-7 text-secondary">{description}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="bg-card">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
            <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              {copy.testimonials}
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {content.testimonials.some((item) => item.quote) ? (
                content.testimonials.map(
                  (item) =>
                    item.quote && (
                      <blockquote
                        key={item.id}
                        className="rounded-xl border border-border p-6"
                      >
                        {item.photoSrc && (
                          <Image
                            src={item.photoSrc}
                            alt=""
                            width={64}
                            height={64}
                            sizes="64px"
                            unoptimized={!managedPhotoPath(item.photoSrc)}
                            className="mb-4 h-16 w-16 rounded-full object-cover"
                          />
                        )}
                        <p className="leading-7 text-secondary">
                          “{item.quote}”
                        </p>
                        <footer className="mt-4 text-sm font-semibold">
                          {item.name}
                          {item.area ? ` · ${item.area}` : ""}
                        </footer>
                      </blockquote>
                    ),
                )
              ) : (
                <p className="rounded-xl border border-dashed border-border p-8 text-secondary">
                  {copy.testimonialPlaceholder}
                </p>
              )}
            </div>
          </div>
        </section>
        <section id="partners" className="bg-ink text-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-16 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                {copy.partnerTitle}
              </h2>
              <p className="mt-5 text-lg leading-8 text-white/80">
                {copy.partnerDescription}
              </p>
              <p className="mt-4 text-sm text-white/65">{copy.partnerNote}</p>
            </div>
            <Link
              href="/login"
              className={`${button} bg-white text-ink hover:bg-[#f4f2ee] lg:w-auto`}
            >
              {copy.partnerLogin}
            </Link>
            <Link
              href="/apply"
              className={`${button} border-2 border-white text-white hover:bg-white hover:text-ink lg:w-auto`}
            >
              {copy.applyAsPartner}
            </Link>
          </div>
        </section>
      </main>
      <footer id="contact-details" className="bg-ground">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div>
            <p className="font-heading font-bold">{content.shopName}</p>
            <p className="mt-3 text-sm leading-6 text-secondary">
              {copy.footerNote}
            </p>
            <p className="mt-2 text-sm text-secondary">
              This site uses cookies for analytics.
            </p>
          </div>
          <div>
            <p className="font-semibold">{copy.address}</p>
            <p className="mt-2 text-sm text-secondary">
              {content.contact.address ?? copy.contactPlaceholder}
            </p>
          </div>
          <div>
            <p className="font-semibold">
              {copy.phone} / {copy.whatsapp}
            </p>
            <p className="mt-2 text-sm text-secondary">
              {content.contact.phone ?? copy.contactPlaceholder}
            </p>
          </div>
          <div>
            <p className="font-semibold">{copy.workingHours}</p>
            <p className="mt-2 text-sm text-secondary">
              {content.contact.hours ?? copy.hoursPlaceholder}
            </p>
          </div>
        </div>
        <div className="border-t border-border px-5 py-5 text-center text-xs text-secondary">
          © {new Date().getFullYear()} {content.shopName}
        </div>
      </footer>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
