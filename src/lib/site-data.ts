import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { services as fallbackServices, site as fallbackSite, type Service } from "@/content/site";

export type SiteInfo = typeof fallbackSite & {
  logoUrl?: string | null;
  faviconUrl?: string | null;
  footerDescription?: string | null;
  footerServices?: FooterLink[];
  footerResources?: FooterLink[];
};

export type FooterLink = {
  label: string;
  url: string;
};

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

/** Public business details and enabled services, edited by the owner in /admin. */
export const siteDataQuery = queryOptions({
  queryKey: ["site-data"],
  staleTime: 60_000,
  queryFn: async () => {
    const [settingsRes, servicesRes] = await Promise.all([
      supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("services").select("*").eq("enabled", true).order("display_order"),
    ]);
    const s = settingsRes.data;
    console.log("[SITE SETTINGS]", s);
console.log("[DATABASE FAVICON]", s?.favicon_url);
    const site: SiteInfo = s
      ? {
          ...fallbackSite,
          businessName: s.business_name || fallbackSite.businessName,
          tagline: s.tagline || fallbackSite.tagline,
          logoUrl: s.logo_url || null,
          faviconUrl: s.favicon_url || null,
          consultantName: s.consultant_name || null,
          biography: s.biography || null,
          contactEmail: s.contact_email || null,
          contactPhone: s.contact_phone || null,
          whatsappNumber: s.whatsapp_number || null,
          whatsappMessage: s.whatsapp_message || fallbackSite.whatsappMessage,
          officeAddress: s.office_address || null,
          businessHours: s.business_hours || null,
          footerDescription: s.footer_description || null,
          footerServices: Array.isArray(s.footer_services) ? s.footer_services : fallbackFooterServices,
          footerResources: Array.isArray(s.footer_resources) ? s.footer_resources : fallbackFooterResources,
        }
      : fallbackSite;
    const services: Service[] = servicesRes.data
      ? servicesRes.data.map((r) => ({
          slug: r.slug, title: r.title, short: r.short_description, description: r.full_description,
          whoNeeds: r.who_needs, helpWith: r.help_with, documents: r.documents, enabled: r.enabled,
        }))
      : fallbackServices.filter((x) => x.enabled);
    return { site, services };
  },
});

export const useSite = () => useSuspenseQuery(siteDataQuery).data.site;
export const useServices = () => useSuspenseQuery(siteDataQuery).data.services;
