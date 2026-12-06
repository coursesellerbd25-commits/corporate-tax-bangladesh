
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { categories, type Category } from "@/content/catalog";

/**
 * Database row types
 */

type ServiceCategoryRow = {
  id: string;
  title: string;
  slug: string;
  letter: string;
  icon: string;
  summary: string;
  note: string | null;
  authority: string[] | null;
  who_needs: string[] | null;
  documents: string[] | null;
  why: string | null;
  benefits: string[] | null;
  process: string[] | null;
  display_order: number;
  enabled: boolean;
  updated_at: string | null;
};

type ServiceRow = {
  id: string;
  category_slug: string | null;
  title: string;
  slug: string;
  short_description: string;
  full_description: string | null;
  who_needs: string[] | null;
  help_with: string[] | null;
  documents: string[] | null;
  availability: string | null;
  display_order: number;
  enabled: boolean;
  updated_at: string | null;
};

type ServicesPageSettingsRow = {
  id: number;
  eyebrow: string | null;
  title: string | null;
  description: string | null;
  cta_title: string | null;
  cta_text: string | null;
  updated_at: string | null;
};

/**
 * Public services page settings
 */

export type ServicesPageSettings = {
  eyebrow: string;
  title: string;
  description: string;
  ctaTitle: string;
  ctaText: string;
};

/**
 * Query: enabled service categories
 */

export const serviceCategoriesQuery = queryOptions({
  queryKey: ["service-categories"],
  staleTime: 60_000,

  queryFn: async (): Promise<ServiceCategoryRow[] | null> => {
    const { data, error } = await supabase
      .from("service_categories")
      .select("*")
      .eq("enabled", true)
      .order("display_order")
      .order("title");

    if (error) {
      console.error("Could not load service categories:", error);
      return null;
    }

    return data as ServiceCategoryRow[];
  },
});

/**
 * Query: enabled services
 */

export const catalogServicesQuery = queryOptions({
  queryKey: ["services"],
  staleTime: 60_000,

  queryFn: async (): Promise<ServiceRow[] | null> => {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("enabled", true)
      .order("display_order")
      .order("title");

    if (error) {
      console.error("Could not load services:", error);
      return null;
    }

    return data as ServiceRow[];
  },
});

/**
 * Query: services landing page settings
 */

export const servicesPageSettingsQuery = queryOptions({
  queryKey: ["services-page-settings"],
  staleTime: 60_000,

  queryFn: async (): Promise<ServicesPageSettings | null> => {
    const { data, error } = await supabase
      .from("services_page_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      console.error("Could not load services page settings:", error);
      return null;
    }

    if (!data) return null;

    const row = data as ServicesPageSettingsRow;

    return {
      eyebrow: row.eyebrow ?? "",
      title: row.title ?? "",
      description: row.description ?? "",
      ctaTitle: row.cta_title ?? "",
      ctaText: row.cta_text ?? "",
    };
  },
});

/**
 * Hooks
 */

export function useServicesPageSettings() {
  return useSuspenseQuery(servicesPageSettingsQuery).data;
}

/**
 * Convert a database service into the shape used by the existing
 * public ServiceCard and service detail components.
 */
function mapDatabaseService(
  row: ServiceRow,
  category: Category,
): Category["services"][number] {
  const existingService = category.services?.find(
    (service) => service.slug === row.slug,
  );

  return {
    ...existingService,
    id: row.id,
    title: row.title,
    slug: row.slug,
    short: row.short_description,
    full: row.full_description ?? existingService?.full ?? "",
    whoNeeds: row.who_needs ?? existingService?.whoNeeds ?? [],
    helpWith: row.help_with ?? [],
    documents: row.documents ?? existingService?.documents ?? [],
    availability: row.availability ?? "",
    displayOrder: row.display_order,
  } as Category["services"][number];
}

/**
 * Public catalogue:
 * - Uses enabled categories from service_categories.
 * - Uses enabled services from services.
 * - Groups services by category_slug.
 * - Keeps static category/service data as a fallback if a query fails.
 */
export function useCatalog(): Category[] {
  const categoryRows = useSuspenseQuery(serviceCategoriesQuery).data;
  const serviceRows = useSuspenseQuery(catalogServicesQuery).data;

  // If the category query fails, preserve the existing static catalogue.
  if (categoryRows === null) {
    return categories;
  }

  // If the services query fails, use static services for the categories.
  if (serviceRows === null) {
    return categoryRows.map((row) => {
      const fallback = categories.find((category) => category.slug === row.slug);

      return {
        ...(fallback ?? {}),
        id: row.id,
        title: row.title,
        slug: row.slug,
        letter: row.letter,
        icon: row.icon,
        summary: row.summary,
        note: row.note ?? "",
        authority: row.authority ?? [],
        whoNeeds: row.who_needs ?? [],
        documents: row.documents ?? [],
        why: row.why ?? "",
        benefits: row.benefits ?? [],
        process: row.process ?? [],
        services: fallback?.services ?? [],
      } as Category;
    });
  }

  return categoryRows.map((row) => {
    const fallback = categories.find((category) => category.slug === row.slug);

    const categoryBase = {
      ...(fallback ?? {}),
      id: row.id,
      title: row.title,
      slug: row.slug,
      letter: row.letter,
      icon: row.icon,
      summary: row.summary,
      note: row.note ?? "",
      authority: row.authority ?? [],
      whoNeeds: row.who_needs ?? [],
      documents: row.documents ?? [],
      why: row.why ?? "",
      benefits: row.benefits ?? [],
      process: row.process ?? [],
      services: fallback?.services ?? [],
      faqs: fallback?.faqs ?? [],
    } as Category;

    const categoryServices = serviceRows
      .filter((service) => service.category_slug === row.slug)
      .map((service) => mapDatabaseService(service, categoryBase));

    return {
      ...categoryBase,
      services: categoryServices,
    };
  });
}

/**
 * Find a service in the enabled public catalogue.
 */
export function useServiceDetail(slug: string) {
  const catalog = useCatalog();

  for (const category of catalog) {
    const service = category.services.find((item) => item.slug === slug);

    if (service) {
      return service;
    }
  }

  return undefined;
}
