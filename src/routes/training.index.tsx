import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { CtaBand } from "@/components/site/Sections";

import {
  publicTrainingProgramsQuery,
  publicTrainingPageSettingsQuery,
  defaultStudentJourney,
} from "@/lib/training-data";

export const Route = createFileRoute("/training/")({
  head: () =>
    pageHead(
      "Training & Courses in Tax, VAT & Accounting | Corporate Tax Bangladesh",
      "Practical training in income tax, VAT, accounting, corporate compliance and online return filing in Bangladesh.",
      "/training"
    ),

  component: Training,
});

function Training() {
  const programsQuery = useQuery(publicTrainingProgramsQuery);
  const settingsQuery = useQuery(publicTrainingPageSettingsQuery);

  const courses = programsQuery.data ?? [];

  const settings = settingsQuery.data;

  const studentJourney =
    Array.isArray(settings?.student_journey) &&
    settings.student_journey.length > 0
      ? settings.student_journey
      : defaultStudentJourney;

  const ctaTitle =
    settings?.cta_title || "Interested in a course?";

  const ctaText =
    settings?.cta_text ||
    "Send an enquiry and we will share the next available batch.";

  return (
    <>
      <PageHeader
        eyebrow="Training & Courses"
        title="Practical professional training"
      >
        Courses for students, accountants, finance staff and business owners.
      </PageHeader>

      <div className="container-page py-14">
        {/* Training programs */}
        {programsQuery.isLoading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            Loading courses...
          </div>
        ) : programsQuery.isError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm text-red-700">
              Unable to load courses at the moment.
            </p>

            <Button
              variant="outline"
              className="mt-4"
              onClick={() => programsQuery.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : courses.length === 0 ? (
          <div className="border bg-card p-10 text-center">
            <GraduationCap className="mx-auto h-8 w-8 text-gold" />

            <h2 className="mt-3 text-lg font-semibold">
              Courses coming soon
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              New training programs will be announced here.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((course) => (
              <article
                key={course.id}
                className="flex flex-col border bg-card p-6"
              >
                <GraduationCap
                  className="h-6 w-6 text-gold"
                  aria-hidden
                />

                <h2 className="mt-4 text-lg font-semibold">
                  {course.title}
                </h2>

                <p className="mt-2 flex-1 text-sm text-muted-foreground">
                  {course.description}
                </p>

                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="mt-5 self-start"
                >
                  <Link
                    to="/training/$slug"
                    params={{ slug: course.slug }}
                  >
                    View course
                  </Link>
                </Button>
              </article>
            ))}
          </div>
        )}

        {/* Student journey */}
        <section>
          <h2 className="mt-16 text-2xl font-semibold">
            Student journey
          </h2>

          {settingsQuery.isLoading ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Loading student journey...
            </p>
          ) : (
            <>
              {settingsQuery.isError && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm text-amber-800">
                    Unable to load the latest student journey settings.
                    Showing default content instead.
                  </p>

                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => settingsQuery.refetch()}
                  >
                    Try again
                  </Button>
                </div>
              )}

              <ol className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {studentJourney.map((step, index) => (
                  <li
                    key={`${step}-${index}`}
                    className="border-t-2 border-gold pt-3"
                  >
                    <span className="font-serif text-2xl text-gold">
                      {index + 1}
                    </span>

                    <p className="mt-1 font-medium text-primary">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      </div>

      <CtaBand
        title={ctaTitle}
        text={ctaText}
      />
    </>
  );
}