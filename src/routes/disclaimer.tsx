
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { supabase } from "@/integrations/supabase/client";

type DisclaimerSection = {
  id?: string;
  heading: string;
  content: string;
};

type DisclaimerPage = {
  title: string;
  intro: string;
  sections: DisclaimerSection[];
};

export const Route = createFileRoute("/disclaimer")({
  head: () =>
    pageHead(
      "Disclaimer | Corporate Tax Bangladesh",
      "Important information about the general nature of content on the Corporate Tax Bangladesh website.",
      "/disclaimer",
    ),

  loader: async (): Promise<DisclaimerPage | null> => {
    const { data, error } = await supabase
      .from("legal_pages")
      .select("title, intro, sections")
      .eq("slug", "disclaimer")
      .eq("is_published", true)
      .maybeSingle();

    if (error) throw error;

    if (!data) return null;

    return {
      title: data.title || "Disclaimer",
      intro: data.intro || "",
      sections: Array.isArray(data.sections)
        ? (data.sections as DisclaimerSection[])
        : [],
    };
  },

  component: Disclaimer,
});

function Disclaimer() {
  const disclaimer = Route.useLoaderData();

  if (!disclaimer) {
    return (
      <>
        <PageHeader eyebrow="Legal" title="Disclaimer" />

        <div className="container-page max-w-3xl py-14">
          <p className="text-muted-foreground">
            The Disclaimer is currently unavailable.
            Please check back later.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Page Header with Introduction */}
      <PageHeader eyebrow="Legal" title={disclaimer.title}>
        {disclaimer.intro && <p>{disclaimer.intro}</p>}
      </PageHeader>

      {/* Disclaimer Sections */}
      <div className="container-page max-w-3xl space-y-8 py-14">
        {disclaimer.sections.map((section, index) => (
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
