
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Landmark,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

import { Button } from "@/components/ui/button";
import { pageHead } from "@/components/site/PageHeader";
import {
  AvailabilityBadge,
  ServiceCard,
} from "@/components/site/Sections";
import { InquiryForm } from "@/components/site/InquiryForm";

import { useCatalog, useServiceDetail } from "@/lib/catalog-data";

/* -------------------------------------------------------------------------- */
/* Route                                                                      */
/* -------------------------------------------------------------------------- */

export const Route = createFileRoute("/services/$category/$slug")({
  // Do not validate against the static catalogue.
  // Categories and services may be created through the admin CMS.
  loader: ({ params }) => ({
    category: params.category,
    slug: params.slug,
  }),

  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Service not found | Corporate Tax Bangladesh" },
          { name: "robots", content: "noindex" },
        ],
      };
    }

    // Generic metadata here because the service may be database-created.
    // The service data itself is loaded by the component.
    return pageHead(
      "Professional Services in Bangladesh | Corporate Tax Bangladesh",
      "Explore professional tax, VAT, accounting and corporate services in Bangladesh.",
      `/services/${loaderData.category}/${loaderData.slug}`
    );
  },

  component: ServicePage,
});

/* -------------------------------------------------------------------------- */
/* Reusable list                                                              */
/* -------------------------------------------------------------------------- */

function List({
  items,
  icon: Icon = CheckCircle2,
}: {
  items: string[];
  icon?: typeof CheckCircle2;
}) {
  if (!items.length) return null;

  return (
    <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
      {items.map((item, index) => (
        <li
          key={`${index}-${item}`}
          className="flex gap-2 text-sm leading-6"
        >
          <Icon
            className="mt-0.5 h-4 w-4 shrink-0 text-gold"
            aria-hidden
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/* -------------------------------------------------------------------------- */
/* Service page                                                               */
/* -------------------------------------------------------------------------- */

function ServicePage() {
  const { category: categorySlug, slug } = Route.useLoaderData();

  const catalog = useCatalog();
  const db = useServiceDetail(slug);

  const category = catalog.find(
    (item) => item.slug === categorySlug
  );

  const service = category?.services.find(
    (item) => item.slug === slug
  );

  // A missing or disabled category/service should not be accessible publicly.
  if (!category || !service) {
    throw notFound();
  }

  // Prefer individual service content from the services table.
  // Fall back to category content where individual content is empty.
  const description =
    db?.description?.trim() || service.short;

  const whoNeeds =
    db?.whoNeeds?.length
      ? db.whoNeeds
      : category.whoNeeds;

  const helpWith = db?.helpWith ?? [];

  const documents =
    db?.documents?.length
      ? db.documents
      : category.documents;

  const related = category.services
    .filter((item) => item.slug !== slug)
    .slice(0, 3);

  const sections = [
    { id: "what", label: "What is this service?" },
    { id: "who", label: "Who needs it" },
    { id: "why", label: "Why it matters" },
    { id: "documents", label: "Documents" },
    { id: "process", label: "Process" },
    { id: "faqs", label: "FAQs" },
    { id: "enquire", label: "Enquire" },
  ];

  const faqs = [
    ...category.faqs,
    {
      q: "How do I get started?",
      a: "Submit the enquiry form below. You will be contacted to discuss your requirements, scope and fees.",
    },
  ];

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* Hero                                                               */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b bg-surface">
        <div className="container-page py-12 md:py-16">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to="/services">Services</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator />

              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link
                    to="/services/$category"
                    params={{ category: category.slug }}
                  >
                    {category.title}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator />

              <BreadcrumbItem>
                <BreadcrumbPage>{service.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <div className="mt-5">
            <AvailabilityBadge value={service.availability} />
          </div>

          <h1 className="mt-3 max-w-3xl text-3xl font-semibold md:text-5xl">
            {service.title}
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
            {description}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <a href="#enquire">Book a Consultation</a>
            </Button>

            <Button asChild size="lg" variant="outline">
              <Link
                to="/services/$category"
                params={{ category: category.slug }}
              >
                More {category.title}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Main content                                                       */}
      {/* ------------------------------------------------------------------ */}

      <div className="container-page grid gap-12 py-14 lg:grid-cols-[14rem_1fr]">
        {/* On-page navigation */}
        <nav
          aria-label="On this page"
          className="hidden self-start lg:sticky lg:top-24 lg:block"
        >
          <p className="eyebrow">On this page</p>

          <ul className="mt-3 space-y-2 border-l text-sm">
            {sections.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="-ml-px block border-l-2 border-transparent pl-3 text-muted-foreground hover:border-gold hover:text-primary"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Content sections */}
        <div className="min-w-0 space-y-14">
          {/* Category note */}
          {category.note && (
            <p className="flex gap-3 border-l-4 border-gold bg-surface p-4 text-sm leading-7">
              <AlertTriangle
                className="h-5 w-5 shrink-0 text-gold"
                aria-hidden
              />
              {category.note}
            </p>
          )}

          {/* What is this service? */}
          <section id="what" className="scroll-mt-24">
            <h2 className="text-2xl font-semibold">
              What is this service?
            </h2>

            <p className="mt-3 leading-7 text-muted-foreground">
              {description} It forms part of our{" "}
              {category.title.toLowerCase()} practice area. The exact scope is
              agreed after an initial consultation based on your circumstances.
            </p>

            <List items={helpWith} />
          </section>

          {/* Who needs this service? */}
          {whoNeeds.length > 0 && (
            <section id="who" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold">
                Who needs this service?
              </h2>

              <List items={whoNeeds} />
            </section>
          )}

          {/* Why this service matters */}
          {(category.why || category.benefits.length > 0) && (
            <section id="why" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold">
                Why is this service important?
              </h2>

              {category.why && (
                <p className="mt-3 leading-7 text-muted-foreground">
                  {category.why}
                </p>
              )}

              {category.benefits.length > 0 && (
                <>
                  <h3 className="mt-8 text-xl font-semibold">
                    Key benefits
                  </h3>

                  <List items={category.benefits} />
                </>
              )}
            </section>
          )}

          {/* Documents */}
          {documents.length > 0 && (
            <section id="documents" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold">
                Documents that may be required
              </h2>

              <List items={documents} icon={FileText} />

              <p className="mt-4 text-sm text-muted-foreground">
                A tailored checklist is shared after consultation. Please do
                not send documents through the public form.
              </p>
            </section>
          )}

          {/* Process */}
          {category.process.length > 0 && (
            <section id="process" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold">
                Step-by-step process
              </h2>

              <ol className="mt-6 space-y-4">
                {category.process.map((step, index) => (
                  <li
                    key={`${index}-${step}`}
                    className="flex gap-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-gold font-serif text-sm text-primary">
                      {index + 1}
                    </span>

                    <span className="pt-1 leading-7">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Regulatory authority */}
          {category.authority.length > 0 && (
            <section className="border bg-card p-6">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                <Landmark
                  className="h-5 w-5 text-gold"
                  aria-hidden
                />
                Regulatory authority
              </h2>

              <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                {category.authority.map((authority) => (
                  <li key={authority}>{authority}</li>
                ))}
              </ul>

              <p className="mt-4 text-sm text-muted-foreground">
                Laws, rates and procedures may change. The applicable
                financial year and current legislation must be verified
                before acting.
              </p>
            </section>
          )}

          {/* FAQs remain static; no FAQ database schema */}
          {faqs.length > 0 && (
            <section id="faqs" className="scroll-mt-24">
              <h2 className="text-2xl font-semibold">
                Frequently asked questions
              </h2>

              <Accordion type="single" collapsible className="mt-4">
                {faqs.map((faq, index) => (
                  <AccordionItem
                    key={`${index}-${faq.q}`}
                    value={`faq-${index}`}
                  >
                    <AccordionTrigger className="text-left">
                      {faq.q}
                    </AccordionTrigger>

                    <AccordionContent className="text-muted-foreground">
                      {faq.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>
          )}

          {/* Related services */}
          {related.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold">
                Related services
              </h2>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {related.map((item) => (
                  <ServiceCard
                    key={item.slug}
                    s={item}
                    category={category}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Enquiry form */}
          <section
            id="enquire"
            className="scroll-mt-24 border bg-card p-6 md:p-8"
          >
            <InquiryForm
              defaultService={service.slug}
              title={`Enquire about ${service.title}`}
            />
          </section>
        </div>
      </div>
    </>
  );
}
