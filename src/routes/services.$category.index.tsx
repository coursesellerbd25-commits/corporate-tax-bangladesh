
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Landmark, Users, FileText, ListChecks, CheckCircle2 } from "lucide-react";

import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { CtaBand, ServiceCard } from "@/components/site/Sections";
import { findCategory } from "@/content/catalog";
import { useCatalog } from "@/lib/catalog-data";

export const Route = createFileRoute("/services/$category/")({
  // Do not check the static catalogue here.
  // Categories may also be created dynamically through the admin CMS.
  loader: ({ params }) => ({
    slug: params.category,
  }),

  // Use static content for SEO when available.
  // Newly created categories receive a generic SEO fallback.
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Service category | Corporate Tax Bangladesh" },
          { name: "robots", content: "noindex" },
        ],
      };
    }

    const fallback = findCategory(loaderData.slug);

    return pageHead(
      fallback
        ? `${fallback.title} in Bangladesh | Corporate Tax Bangladesh`
        : `Services in Bangladesh | Corporate Tax Bangladesh`,
      fallback?.summary ||
        "Explore professional tax, VAT, accounting and corporate services in Bangladesh.",
      `/services/${loaderData.slug}`
    );
  },

  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useLoaderData();
  const catalog = useCatalog();

  const category = catalog.find((item) => item.slug === slug);

  // A category that is missing or disabled should not be publicly accessible.
  if (!category) {
    throw notFound();
  }

  return (
    <>
      <PageHeader
        eyebrow={`Category ${category.letter}`}
        title={category.title}
      >
        {category.summary}
      </PageHeader>

      <div className="container-page grid gap-10 py-14 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-10">
          {/* Category note */}
          {category.note && (
            <p className="border-l-4 border-gold bg-surface p-4 text-sm leading-7">
              {category.note}
            </p>
          )}

          {/* Why this practice area matters */}
          {category.why && (
            <section>
              <h2 className="text-xl font-semibold text-primary">
                Why these services matter
              </h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {category.why}
              </p>
            </section>
          )}

          {/* Available services */}
          <section>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b pb-3">
              <div>
                <h2 className="text-xl font-semibold text-primary">
                  Our {category.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Explore the services available in this practice area.
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {category.services.length}{" "}
                {category.services.length === 1 ? "service" : "services"}
              </span>
            </div>

            {category.services.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {category.services.map((service) => (
                  <ServiceCard
                    key={service.slug}
                    s={service}
                    category={category}
                  />
                ))}
              </div>
            ) : (
              <div className="border bg-card p-6 text-center">
                <h3 className="font-semibold text-primary">
                  Services coming soon
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Please contact us to discuss your requirements in this
                  practice area.
                </p>
                <Link
                  to="/contact"
                  className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline"
                >
                  Contact us →
                </Link>
              </div>
            )}
          </section>

          {/* Benefits */}
          {category.benefits.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-semibold text-primary">
                <CheckCircle2 className="h-5 w-5 text-gold" aria-hidden />
                Key benefits
              </h2>

              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {category.benefits.map((benefit, index) => (
                  <li
                    key={`${index}-${benefit}`}
                    className="flex gap-3 border bg-card p-4 text-sm leading-6"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                      aria-hidden
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Required documents */}
          {category.documents.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-semibold text-primary">
                <FileText className="h-5 w-5 text-gold" aria-hidden />
                Documents and information required
              </h2>

              <ul className="mt-4 space-y-2">
                {category.documents.map((document, index) => (
                  <li
                    key={`${index}-${document}`}
                    className="flex items-start gap-3 text-sm leading-6 text-muted-foreground"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    {document}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Process */}
          {category.process.length > 0 && (
            <section>
              <h2 className="flex items-center gap-2 text-xl font-semibold text-primary">
                <ListChecks className="h-5 w-5 text-gold" aria-hidden />
                Our process
              </h2>

              <ol className="mt-4 space-y-4">
                {category.process.map((step, index) => (
                  <li key={`${index}-${step}`} className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                      {index + 1}
                    </span>
                    <p className="pt-1 text-sm leading-6 text-muted-foreground">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <Link
            to="/services"
            className="inline-block text-sm font-medium text-primary hover:underline"
          >
            ← All services
          </Link>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 self-start lg:sticky lg:top-24">
          {category.authority.length > 0 && (
            <div className="border bg-card p-5">
              <h2 className="flex items-center gap-2 font-sans text-sm font-semibold uppercase tracking-wider text-primary">
                <Landmark
                  className="h-4 w-4 text-gold"
                  aria-hidden
                />
                Relevant authorities
              </h2>

              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {category.authority.map((authority) => (
                  <li key={authority}>{authority}</li>
                ))}
              </ul>
            </div>
          )}

          {category.whoNeeds.length > 0 && (
            <div className="border bg-card p-5">
              <h2 className="flex items-center gap-2 font-sans text-sm font-semibold uppercase tracking-wider text-primary">
                <Users className="h-4 w-4 text-gold" aria-hidden />
                Who this is for
              </h2>

              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {category.whoNeeds.map((person) => (
                  <li key={person}>{person}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="border bg-card p-5">
            <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-primary">
              Need assistance?
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Contact us to discuss your requirements and get guidance on the
              appropriate services.
            </p>
            <Link
              to="/contact"
              className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline"
            >
              Contact us →
            </Link>
          </div>

          <Link
            to="/services"
            className="block text-sm font-medium text-primary hover:underline"
          >
            ← All services
          </Link>
        </aside>
      </div>

      <CtaBand />
    </>
  );
}
