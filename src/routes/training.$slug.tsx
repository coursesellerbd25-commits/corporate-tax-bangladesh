import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { CheckCircle2 } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { InquiryForm } from "@/components/site/InquiryForm";

import { COURSE_PREFIX } from "@/content/catalog";
import { faqGroups } from "@/content/faqs";

import { fetchPublicTrainingProgram } from "@/lib/training-data";

export const Route = createFileRoute("/training/$slug")({
  loader: async ({ params }) => {
    const course = await fetchPublicTrainingProgram(params.slug);

    if (!course) {
      throw notFound();
    }

    return course;
  },

  head: ({ loaderData }) =>
    loaderData
      ? pageHead(
          `${loaderData.title} | Corporate Tax Bangladesh Training`,
          loaderData.description || "Explore professional training courses at Corporate Tax Bangladesh.",
          `/training/${loaderData.slug}`
        )
      : {
          meta: [
            { title: "Course not found" },
            { name: "robots", content: "noindex" },
          ],
        },

  component: Course,
});

function Course() {
  const c = Route.useLoaderData();

  const details: Array<[string, string]> = [
    ["Instructor", c.instructor],
    ["Duration", c.duration],
    ["Class schedule", c.schedule],
    ["Course fee", c.fee],
    ["Certificate", c.certificate],
  ].filter(
    (item): item is [string, string] =>
      typeof item[1] === "string" && item[1].trim().length > 0
  );

  const faqs =
    faqGroups.find((group) => group.category === "Training")?.items ?? [];

  return (
    <>
      <PageHeader eyebrow="Course" title={c.title}>
        {c.description}
      </PageHeader>

      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-12">
          {c.audience && (
            <section>
              <h2 className="text-2xl font-semibold">
                Who should join
              </h2>

              <p className="mt-3 text-muted-foreground">
                {c.audience}
              </p>
            </section>
          )}

          {c.learning_objectives?.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold">
                Learning objectives
              </h2>

              <ul className="mt-4 space-y-2">
                {c.learning_objectives.map((objective, index) => (
                  <li
                    key={`${objective}-${index}`}
                    className="flex gap-2 text-sm"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                      aria-hidden
                    />

                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {c.syllabus?.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold">
                Syllabus
              </h2>

              <ol className="mt-4 divide-y border">
                {c.syllabus.map((module, index) => (
                  <li
                    key={`${module}-${index}`}
                    className="flex gap-4 p-4"
                  >
                    <span className="shrink-0 font-serif text-gold">
                      Module {index + 1}
                    </span>

                    <span>{module}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {faqs.length > 0 && (
            <section>
              <h2 className="text-2xl font-semibold">
                FAQs
              </h2>

              <Accordion
                type="single"
                collapsible
                className="mt-4"
              >
                {faqs.map((faq) => (
                  <AccordionItem
                    key={faq.q}
                    value={faq.q}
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

          <section
            id="enrol"
            className="border bg-card p-6 md:p-8"
          >
            <InquiryForm
              defaultService={COURSE_PREFIX + c.slug}
              title="Enrolment enquiry"
            />
          </section>
        </div>

        <aside className="self-start border bg-card p-6 lg:sticky lg:top-24">
          <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-primary">
            Course details
          </h2>

          {details.length > 0 ? (
            <dl className="mt-4 space-y-3 text-sm">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted-foreground">
                    {label}
                  </dt>

                  <dd className="mt-0.5">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              Course details will be announced soon.
            </p>
          )}

          <a
            href="#enrol"
            className="mt-6 block rounded-md bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Enquire to enrol
          </a>

          <Link
            to="/training"
            className="mt-4 block text-sm text-primary hover:underline"
          >
            ← All courses
          </Link>
        </aside>
      </div>
    </>
  );
}