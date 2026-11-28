
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { supabase } from "@/integrations/supabase/client";

type TermsSection = {
  id?: string;
  heading: string;
  content: string;
};

type TermsPage = {
  title: string;
  intro: string;
  sections: TermsSection[];
};

export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead(
      "Terms of Use | Tax & VAT Consultancy Bangladesh",
      "Terms governing use of this website and its general educational content.",
      "/terms",
    ),

  loader: async (): Promise<TermsPage | null> => {
    const { data, error } = await supabase
      .from("legal_pages")
      .select("title, intro, sections")
      .eq("slug", "terms")
      .eq("is_published", true)
      .maybeSingle();

    if (error) throw error;

    if (!data) return null;

    return {
      title: data.title || "Terms of Use",
      intro: data.intro || "",
      sections: Array.isArray(data.sections)
        ? (data.sections as TermsSection[])
        : [],
    };
  },

  component: Terms,
});

function Terms() {
  const terms = Route.useLoaderData();

  if (!terms) {
    return (
      <>
        <PageHeader eyebrow="Legal" title="Terms of Use" />

        <div className="container-page max-w-3xl py-14">
          <p className="text-muted-foreground">
            Terms & Conditions are currently unavailable.
            Please check back later.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Page Header with Introduction */}
      <PageHeader eyebrow="Legal" title={terms.title}>
        {terms.intro && <p>{terms.intro}</p>}
      </PageHeader>

      {/* Terms Sections */}
      <div className="container-page max-w-3xl space-y-8 py-14">
        {terms.sections.map((section, index) => (
          <section
            key={section.id || `${section.heading}-${index}`}
            className="space-y-3"
          >
            <h2 className="text-xl font-semibold text-foreground">
              {section.heading}
            </h2>

            <p className="whitespace-pre-wrap text-muted-foreground leading-7">
              {section.content}
            </p>
          </section>
        ))}
      </div>
    </>
  );
}
