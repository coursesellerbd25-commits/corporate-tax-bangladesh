
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Landmark } from "lucide-react";

import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { CtaBand, ServiceCard } from "@/components/site/Sections";
import { findCategory } from "@/content/catalog";
import {
  serviceCategoriesQuery,
  useCatalog,
} from "@/lib/catalog-data";

export const Route = createFileRoute("/services/$category/")({
  loader: async ({ params, context }) => {
    // Load the currently enabled categories from Supabase.
    const categoryRows =
      await context.queryClient.ensureQueryData(serviceCategoriesQuery);

    // Use the database catalogue when available.
    if (categoryRows !== null) {
      const category = categoryRows.find(
        (item) => item.slug === params.category,
      );

      if (!category) {
        throw notFound();
      }

      return {
        slug: category.slug,
        title: category.title,
        summary: category.summary,
      };
    }

    // Fallback to the original static catalogue if Supabase fails.
    const fallback = findCategory(params.category);

    if (!fallback) {
      throw notFound();
    }

    return {
      slug: fallback.slug,
      title: fallback.title,
      summary: fallback.summary,
    };
  },

  head: ({ loaderData }) =>
    loaderData
      ? pageHead(
          `${loaderData.title} in Bangladesh | Corporate Tax Bangladesh`,
          loaderData.summary,
          `/services/${loaderData.slug}`,
        )
      : {
          meta: [
            { title: "Service category not found" },
            { name: "robots", content: "noindex" },
          ],
        },

  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useLoaderData();

  // Use the live catalogue, including categories created in admin.
  const catalog = useCatalog();
  const category = catalog.find((item) => item.slug === slug);

  // Protect against a missing category if the data changes.
  if (!category) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-semibold">
          This service category is currently unavailable.
        </h1>

        <Link
          to="/services"
          className="mt-4 inline-block text-primary underline"
        >
          View all services
        </Link>
      </div>
    );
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
        <div>
          {category.note && (
            <p className="mb-6 border-l-4 border-gold bg-surface p-4 text-sm">
              {category.note}
            </p>
          )}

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
            <div className="border bg-card p-6">
              <h2 className="font-semibold">
                Services coming soon
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Services in this category will be published here soon.
                Please contact us for assistance.
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-block text-sm font-medium text-primary underline"
              >
                Contact us
              </Link>
            </div>
          )}
        </div>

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

              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {category.authority.map((authority) => (
                  <li key={authority}>{authority}</li>
                ))}
              </ul>
            </div>
          )}

          {category.whoNeeds.length > 0 && (
            <div className="border bg-card p-5">
              <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-primary">
                Who this is for
              </h2>

              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {category.whoNeeds.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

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
