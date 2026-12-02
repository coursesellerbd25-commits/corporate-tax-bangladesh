
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { CtaBand } from "@/components/site/Sections";

type Solution = {
  id: string;
  title: string;
  slug: string;
  category: string;
  items: string[];
  display_order: number;
  enabled: boolean;
};

type PageSettings = {
  id: number;
  eyebrow: string;
  page_title: string;
  page_description: string;
  cta_title: string;
  cta_text: string;
};

const DEFAULT_SETTINGS: PageSettings = {
  id: 1,
  eyebrow: "Business Solutions",
  page_title: "Support for every stage of your business",
  page_description:
    "Whether you are starting out, growing, or entering Bangladesh as a foreign investor.",
  cta_title: "Need clarity on your tax or compliance requirements?",
  cta_text:
    "Tell us what you need help with and request a consultation.",
};

async function fetchBusinessSolutions(): Promise<Solution[]> {
  const { data, error } = await supabase
    .from("business_solutions")
    .select(
      "id, title, slug, category, items, display_order, enabled",
    )
    .eq("enabled", true)
    .order("display_order", { ascending: true });

  if (error) throw error;

  return (data ?? []) as Solution[];
}

async function fetchBusinessSolutionsPageSettings(): Promise<PageSettings> {
  const { data, error } = await supabase
    .from("business_solutions_page_settings")
    .select(
      "id, eyebrow, page_title, page_description, cta_title, cta_text",
    )
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;

  return data
    ? { ...DEFAULT_SETTINGS, ...data }
    : DEFAULT_SETTINGS;
}

export const Route = createFileRoute("/business-solutions")({
  head: () =>
    pageHead(
      "Business Solutions for Startups, SMEs, Companies & Investors | Corporate Tax Bangladesh",
      "Packaged tax, VAT, registration and accounting support for startups, small businesses, corporates and foreign investors in Bangladesh.",
      "/business-solutions",
    ),
  component: Solutions,
});

function Solutions() {
  const solutionsQuery = useQuery({
    queryKey: ["business-solutions"],
    queryFn: fetchBusinessSolutions,
  });

  const settingsQuery = useQuery({
    queryKey: ["business-solutions-page-settings"],
    queryFn: fetchBusinessSolutionsPageSettings,
  });

  const settings = settingsQuery.data ?? DEFAULT_SETTINGS;
  const solutions = solutionsQuery.data ?? [];

  return (
    <>
      <PageHeader
        eyebrow={settings.eyebrow}
        title={settings.page_title}
      >
        {settings.page_description}
      </PageHeader>

      <div className="container-page grid gap-6 py-14 md:grid-cols-2">
        {solutionsQuery.isLoading ? (
          <p className="col-span-full py-8 text-center text-sm text-muted-foreground">
            Loading business solutions...
          </p>
        ) : solutionsQuery.isError ? (
          <p className="col-span-full py-8 text-center text-sm text-destructive">
            Unable to load business solutions. Please try again later.
          </p>
        ) : (
          solutions.map((s) => (
            <section
              key={s.id}
              id={s.slug}
              className="flex scroll-mt-24 flex-col border-t-4 border-gold bg-card p-8 shadow-sm"
            >
              <h2 className="text-2xl font-semibold">{s.title}</h2>

              <ul className="mt-5 flex-1 space-y-2.5">
                {(s.items ?? []).map((item, index) => (
                  <li
                    key={`${s.id}-${index}`}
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
                    params={{ category: s.category }}
                  >
                    Related services
                  </Link>
                </Button>
              </div>
            </section>
          ))
        )}
      </div>

      <CtaBand />
    </>
  );
}
