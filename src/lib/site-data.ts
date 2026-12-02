
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  services as fallbackServices,
  site as fallbackSite,
  type Service,
} from "@/content/site";
import type { Availability } from "@/content/catalog";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type FooterLink = {
  label: string;
  url: string;
};

export type SiteInfo = typeof fallbackSite & {
  logoUrl?: string | null;
  footerDescription?: string | null;
  footerServices?: FooterLink[];
  footerResources?: FooterLink[];
};

/**
 * Extended service type.
 * Keeps the existing Service fields and adds CMS catalogue information.
 */
export type ManagedService = Service & {
  categorySlug: string;
  availability: Availability;
  displayOrder: number;
};

/* -------------------------------------------------------------------------- */
/* Static fallback content                                                    */
/* -------------------------------------------------------------------------- */

const fallbackFooterServices: FooterLink[] = [
  { label: "Individual Tax", url: "/services/taxation" },
  { label: "Corporate Tax", url: "/services/taxation" },
  { label: "VAT Consultancy", url: "/services/vat" },
  { label: "Accounting", url: "/services/accounting" },
  { label: "Business Registration", url: "/services/business-registration" },
  { label: "Foreign Investment", url: "/services/foreign-investment" },
];

const fallbackFooterResources: FooterLink[] = [
  { label: "Tax Guides", url: "/resources" },
  { label: "VAT Guides", url: "/resources" },
  { label: "Blog", url: "/resources" },
  { label: "FAQs", url: "/faqs" },
  { label: "Training", url: "/training" },
  { label: "Company Registration Process", url: "/company-registration" },
];

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function toStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function getAvailability(value: unknown): Availability {
  if (value === "available" || value === "contact" || value === "soon") {
    return value;
  }

  return "available";
}

/* -------------------------------------------------------------------------- */
/* Site and services query                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Loads public website settings and enabled services.
 * Used by useSite() and useServices() throughout the website.
 */
export const siteDataQuery = queryOptions({
  queryKey: ["site-data"],
  staleTime: 60_000,

  queryFn: async () => {
    const [settingsRes, servicesRes] = await Promise.all([
      supabase
        .from("site_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle(),

      supabase
        .from("services")
        .select("*")
        .eq("enabled", true)
        .order("display_order", { ascending: true }),
    ]);

    /* ------------------------------ Site settings ------------------------- */

    if (settingsRes.error) {
      console.error("Could not load site settings:", settingsRes.error);
    }

    const s = settingsRes.data;

    const site: SiteInfo = s
      ? {
          ...fallbackSite,

          businessName: s.business_name || fallbackSite.businessName,
          tagline: s.tagline || fallbackSite.tagline,

          logoUrl: s.logo_url || null,

          consultantName: s.consultant_name || null,
          biography: s.biography || null,

          contactEmail: s.contact_email || null,
          contactPhone: s.contact_phone || null,

          whatsappNumber: s.whatsapp_number || null,
          whatsappMessage:
            s.whatsapp_message || fallbackSite.whatsappMessage,

          officeAddress: s.office_address || null,
          businessHours: s.business_hours || null,

          footerDescription: s.footer_description || null,

          footerServices: Array.isArray(s.footer_services)
            ? s.footer_services
            : fallbackFooterServices,

          footerResources: Array.isArray(s.footer_resources)
            ? s.footer_resources
            : fallbackFooterResources,
        }
      : {
          ...fallbackSite,
          footerServices: fallbackFooterServices,
          footerResources: fallbackFooterResources,
        };

    /* ------------------------------ Services ------------------------------ */

    if (servicesRes.error) {
      console.error("Could not load services:", servicesRes.error);
    }

    let services: ManagedService[];

    if (servicesRes.error || !servicesRes.data) {
      // Use the original static services if the database query fails.
      services = fallbackServices
        .filter((service) => service.enabled)
        .map((service, index) => ({
          ...service,
          categorySlug: "",
          availability: "available",
          displayOrder: index,
        }));
    } else {
      services = servicesRes.data.map((row, index) => {
        const fallback = fallbackServices.find(
          (service) => service.slug === row.slug
        );

        return {
          slug: row.slug,
          title: row.title,
          short: row.short_description || fallback?.short || "",
          description: row.full_description || fallback?.description || "",

          whoNeeds: toStringArray(row.who_needs),
          helpWith: toStringArray(row.help_with),
          documents: toStringArray(row.documents),

          enabled: row.enabled,

          categorySlug: row.category_slug || "",
          availability: getAvailability(row.availability),
          displayOrder: row.display_order ?? index,
        };
      });
    }

    return {
      site,
      services,
    };
  },
});

/* -------------------------------------------------------------------------- */
/* Public hooks                                                               */
/* -------------------------------------------------------------------------- */

/** Returns public website information. */
export const useSite = () => useSuspenseQuery(siteDataQuery).data.site;

/** Returns enabled services with their CMS details. */
export const useServices = (): ManagedService[] =>
  useSuspenseQuery(siteDataQuery).data.services;
