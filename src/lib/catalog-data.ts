
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  categories as fallbackCategories,
  type Category,
  type Availability,
} from "@/content/catalog";
import { services as originalServices } from "@/content/site";
import { useServices } from "@/lib/site-data";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type ServicesPageSettings = {
  eyebrow: string | null;
  title: string | null;
  description: string | null;
  cta_title: string | null;
  cta_text: string | null;
};

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function isAvailability(value: unknown): value is Availability {
  return value === "available" || value === "contact" || value === "soon";
}

function toStringArray(value: unknown, fallback: string[] = []): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : fallback;
}

/* -------------------------------------------------------------------------- */
/* Practice areas                                                             */
/* -------------------------------------------------------------------------- */

export const serviceCategoriesQuery = queryOptions({
  queryKey: ["service-categories"],
  staleTime: 60_000,

  queryFn: async (): Promise<Category[]> => {
    const { data, error } = await supabase
      .from("service_categories")
      .select("*")
      .eq("enabled", true)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("Could not load service categories:", error);
      return fallbackCategories;
    }

    const staticBySlug = new Map(
      fallbackCategories.map((category) => [category.slug, category])
    );

    return (data ?? []).map((row) => {
      const fallback = staticBySlug.get(row.slug);

      return {
        ...fallback,
        slug: row.slug,
        title: row.title,
        letter: row.letter || fallback?.letter || "",
        icon: (row.icon || fallback?.icon || "file") as Category["icon"],
        summary: row.summary || fallback?.summary || "",
        authority: toStringArray(row.authority, fallback?.authority),
        whoNeeds: toStringArray(row.who_needs, fallback?.whoNeeds),
        why: row.why || fallback?.why || "",
        benefits: toStringArray(row.benefits, fallback?.benefits),
        documents: toStringArray(row.documents, fallback?.documents),
        process: toStringArray(row.process, fallback?.process),
        note: row.note || undefined,

        // FAQs remain part of the static catalogue.
        faqs: fallback?.faqs ?? [],

        // Services are attached separately in useCatalog().
        services: [],
      };
    });
  },
});

/* -------------------------------------------------------------------------- */
/* Individual services                                                        */
/* -------------------------------------------------------------------------- */

export const catalogServicesQuery = queryOptions({
  queryKey: ["services"],
  staleTime: 60_000,

  queryFn: async () => {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("enabled", true)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("Could not load catalogue services:", error);
      return null;
    }

    return data ?? [];
  },
});

/* -------------------------------------------------------------------------- */
/* Services page settings                                                     */
/* -------------------------------------------------------------------------- */

export const servicesPageSettingsQuery = queryOptions({
  queryKey: ["services-page-settings"],
  staleTime: 60_000,

  queryFn: async (): Promise<ServicesPageSettings | null> => {
    const { data, error } = await supabase
      .from("services_page_settings")
      .select("eyebrow, title, description, cta_title, cta_text")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      console.error("Could not load Services page settings:", error);
      return null;
    }

    return data;
  },
});

/* -------------------------------------------------------------------------- */
/* Public hooks                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Returns enabled categories and their enabled services.
 * Static catalogue content is used if the database query fails.
 */
export function useCatalog(): Category[] {
  const { data: categories } = useSuspenseQuery(serviceCategoriesQuery);
  const { data: databaseServices } = useSuspenseQuery(catalogServicesQuery);

  // If the services query failed, use the original static catalogue.
  if (databaseServices === null) {
    return categories.map((category) => {
      const fallback = fallbackCategories.find(
        (item) => item.slug === category.slug
      );

      return {
        ...category,
        services: fallback?.services ?? [],
      };
    });
  }

  const staticServices = new Map(
    fallbackCategories.flatMap((category) =>
      category.services.map((service) => [service.slug, service] as const)
    )
  );

  return categories.map((category) => ({
    ...category,

    services: databaseServices
      .filter((service) => service.category_slug === category.slug)
      .map((service) => {
        const fallback = staticServices.get(service.slug);

        return {
          slug: service.slug,
          title: service.title,
          short: service.short_description || fallback?.short || "",
          availability: isAvailability(service.availability)
            ? service.availability
            : fallback?.availability ?? "available",
        };
      }),
  }));
}

/**
 * Returns the editable heading and CTA content for the main Services page.
 */
export function useServicesPageSettings(): ServicesPageSettings | null {
  const { data } = useSuspenseQuery(servicesPageSettingsQuery);
  return data;
}

/**
 * Returns an enabled individual service using the existing site-data hook.
 * The service detail route will continue using this API.
 */
export function useServiceDetail(slug: string) {
  const enabled = useServices();
  return enabled.find((service) => service.slug === slug);
}
