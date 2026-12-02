
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { solutions as fallbackSolutions } from "@/components/site/Sections";

export const Route = createFileRoute("/business-solutions")({
  head: () =>
    pageHead(
      "Business Solutions for Startups, SMEs, Companies & Investors | Corporate Tax Bangladesh",
      "Packaged tax, VAT, registration and accounting support for startups, small businesses, corporates and foreign investors in Bangladesh.",
      "/business-solutions"
    ),
  component: Solutions,
});

type BusinessSolution = {
  id: string;
  title: string;
  slug: string;
  category: string;
  items: string[] | null;
  display_order: number;
  enabled: boolean;
};

type BusinessSolutionsPageSettings = {
  id: number;
  eyebrow: string;
  page_title: string;
  page_description: string;
  cta_title: string;
  cta_text: string;
};

const fallbackSettings: BusinessSolutionsPageSettings = {
  id: 1,
  eyebrow: "Business Solutions",
  page_title: "Support for every stage of your business",
  page_description:
    "Whether you are starting out, growing, or entering Bangladesh as a foreign investor.",
  cta_title: "Need clarity on your tax or compliance requirements?",
  cta_text:
    "Tell us what you need help with and request a consultation.",
};

function Solutions() {
  const solutionsQuery = useQuery({
    queryKey: ["business-solutions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("business_solutions")
        .select(
          "id, title, slug, category, items, display_order, enabled"
        )
        .eq("enabled", true)
        .order("display_order", { ascending: true });

      if (error) throw error;

      return (data ?? []) as BusinessSolution[];
    },
  });

  const settingsQuery = useQuery({
    queryKey: ["business-solutions-page-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("business_solutions_page_settings")
        .select(
          "id, eyebrow, page_title, page_description, cta_title, cta_text"
        )
        .eq("id", 1)
        .maybeSingle();

      if (error) throw error;

      return data as BusinessSolutionsPageSettings | null;
    },
  });

  // Use the existing static cards while the database request is loading
  // or if the request fails. An empty database result stays empty.
  const displayedSolutions: BusinessSolution[] =
    solutionsQuery.data ??
    fallbackSolutions.map((solution, index) => ({
      id: solution.slug,
      title: solution.title,
      slug: solution.slug,
      category: solution.category,
      items: solution.items,
      display_order: index + 1,
      enabled: true,
    }));

  const settings = settingsQuery.data ?? fallbackSettings;

  return (
    <>
      <PageHeader
        eyebrow={settings.eyebrow}
        title={settings.page_title}
      >
        {settings.page_description}
      </PageHeader>

      <div className="container-page grid gap-6 py-14 md:grid-cols-2">
        {displayedSolutions.map((solution) => (
          <section
            key={solution.id}
            id={solution.slug}
            className="flex scroll-mt-24 flex-col border-t-4 border-gold bg-card p-8 shadow-sm"
          >
            <h2 className="text-2xl font-semibold">
              {solution.title}
            </h2>

            <ul className="mt-5 flex-1 space-y-2.5">
              {(solution.items ?? []).map((item, index) => (
                <li
                  key={`${solution.id}-${index}`}
                  className="flex gap-2 text-sm"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                    aria-hidden
                  />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/consultation">
                  Request consultation
                </Link>
              </Button>

              <Button asChild variant="outline">
                <Link
                  to="/services/$category"
                  params={{ category: solution.category }}
                >
                  Related services
                </Link>
              </Button>
            </div>
          </section>
        ))}
      </div>

      <section className="bg-[#243653] py-14 text-white">
        <div className="container-page flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold">
              {settings.cta_title}
            </h2>

            <p className="mt-3 text-sm leading-7 text-white/80">
              {settings.cta_text}
            </p>
          </div>

          <Button
            asChild
            className="shrink-0 bg-[#B7792B] text-white hover:bg-[#9D6525]"
          >
            <Link to="/consultation">
              Request consultation
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
