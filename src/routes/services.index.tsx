
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { ServiceCard } from "@/components/site/Sections";
import { useCatalog } from "@/lib/catalog-data";
import { useServicesPageSettings } from "@/lib/catalog-data";

export const Route = createFileRoute("/services/")({
  head: () =>
    pageHead(
      "Services | Tax, VAT, Company Registration & Accounting in Bangladesh",
      "Explore income tax, VAT, business registration, accounting, IP, foreign investment and corporate compliance services in Bangladesh.",
      "/services"
    ),
  component: Services,
});

function Services() {
  const catalog = useCatalog();
  const pageSettings = useServicesPageSettings();

  const eyebrow = pageSettings?.eyebrow || "Services";

  const title =
    pageSettings?.title ||
    "Professional services for individuals and businesses";

  const description =
    pageSettings?.description ||
    'Browse our practice areas. Services marked "Contact for availability" are confirmed during consultation.';

  const ctaTitle =
    pageSettings?.cta_title ||
    "Need professional assistance?";

  const ctaText =
    pageSettings?.cta_text ||
    "Get in touch to discuss your requirements and find the right service for your business.";

  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title}>
        {description}
      </PageHeader>

      {/* CATEGORY NAVIGATION */}

      {catalog.length > 0 && (
        <nav
          aria-label="Service categories"
          className="sticky top-16 z-20 border-b bg-background/95 backdrop-blur"
        >
          <ul className="container-page flex gap-1 overflow-x-auto py-2 text-sm">
            {catalog.map((category) => (
              <li key={category.slug}>
                <a
                  href={`#${category.slug}`}
                  className="block whitespace-nowrap rounded-sm px-3 py-1.5 hover:bg-accent"
                >
                  {category.letter}. {category.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* PRACTICE AREAS */}

      <div className="container-page space-y-16 py-14">
        {catalog.map((category) => (
          <section
            key={category.slug}
            id={category.slug}
            className="scroll-mt-32"
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-primary text-gold">
                  <CategoryIcon
                    icon={category.icon}
                    className="h-5 w-5"
                  />
                </span>

                <h2 className="text-2xl font-semibold">
                  {category.title}
                </h2>
              </div>

              <Link
                to="/services/$category"
                params={{ category: category.slug }}
                className="text-sm font-medium text-primary hover:underline"
              >
                Category overview →
              </Link>
            </div>

            {category.summary && (
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {category.summary}
              </p>
            )}

            {category.note && (
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {category.note}
              </p>
            )}

            {category.services.length > 0 ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {category.services.map((service) => (
                  <ServiceCard
                    key={service.slug}
                    s={service}
                    category={category}
                  />
                ))}
              </div>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">
                Services in this practice area will be announced soon.
              </p>
            )}
          </section>
        ))}

        {catalog.length === 0 && (
          <div className="py-12 text-center">
            <h2 className="text-xl font-semibold">
              Services information is being updated.
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Please contact us for assistance.
            </p>
          </div>
        )}
      </div>

      {/* DYNAMIC CTA */}

      <section className="bg-primary text-primary-foreground">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold">
              {ctaTitle}
            </h2>

            <p className="mt-3 text-sm leading-7 text-primary-foreground/80">
              {ctaText}
            </p>
          </div>

          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center justify-center rounded-sm bg-gold px-6 py-3 text-sm font-semibold text-primary hover:opacity-90"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </>
  );
}
