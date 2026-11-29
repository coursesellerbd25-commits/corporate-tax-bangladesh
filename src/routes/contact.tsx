import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Mail,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { useSite } from "@/lib/site-data";
import { useAdminOnlineStatus } from "@/lib/use-admin-online-status";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "Contact Us | Corporate Tax Bangladesh",
      "Get in touch to request a tax or VAT consultation in Bangladesh.",
      "/contact",
    ),
  component: Contact,
});

function Contact() {
  const site = useSite();
  const isAdminOnline = useAdminOnlineStatus();

  const wa = site.whatsappNumber
    ? `https://wa.me/${site.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(site.whatsappMessage || "")}`
    : null;

  const items = [
    {
      icon: Mail,
      label: "Email",
      value: site.contactEmail,
      href: site.contactEmail ? `mailto:${site.contactEmail}` : undefined,
    },
    {
      icon: Phone,
      label: "Phone",
      value: site.contactPhone,
      href: site.contactPhone ? `tel:${site.contactPhone}` : undefined,
    },
    {
      icon: MapPin,
      label: "Office",
      value: site.officeAddress,
    },
    {
      icon: Clock,
      label: "Hours",
      value: site.businessHours,
    },
  ].filter((item) => item.value);

  return (
    <>
      <PageHeader eyebrow="Contact" title="Get in touch">
        The quickest way to reach the consultant is through the consultation request form.
      </PageHeader>

      <div className="container-page grid gap-10 py-14 md:grid-cols-2">
        <div className="rounded-md border bg-card p-8">
          <h2 className="text-2xl font-semibold">
            Request a consultation
          </h2>

          <p className="mt-2 text-muted-foreground">
            Describe briefly what you need help with. Please do not
            include sensitive personal or financial details.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/consultation">
                Open the request form
              </Link>
            </Button>

            {wa && (
              <Button asChild size="lg" variant="outline">
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle />
                  Contact on WhatsApp
                </a>
              </Button>
            )}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3">
  <h2 className="text-xl font-semibold">
    Contact details
  </h2>

  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
      isAdminOnline
        ? "bg-green-50 text-green-700"
        : "bg-slate-100 text-slate-500"
    }`}
  >
    <span
      className={`h-2 w-2 rounded-full ${
        isAdminOnline ? "bg-green-500" : "bg-slate-400"
      }`}
    />

    {isAdminOnline ? "Online now" : "Currently offline"}
  </span>
</div>

          {items.length > 0 ? (
            <ul className="mt-4 space-y-4">
              {items.map((item) => {
                const Icon = item.icon;

                return (
                  <li
                    key={item.label}
                    className="flex gap-3"
                  >
                    <Icon
                      className="mt-0.5 h-5 w-5 text-gold"
                      aria-hidden
                    />

                    <div>
                      <p className="text-sm text-muted-foreground">
                        {item.label}
                      </p>

                      {item.href ? (
                        <a
                          href={item.href}
                          className="font-medium text-primary hover:underline"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="font-medium">
                          {item.value}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4">
              <span className="text-muted-foreground">
                Contact information has not been configured yet.
              </span>
            </p>
          )}
                </div>

        {/* Office map */}
        {site.officeAddress && (
          <iframe
            title="Office location map"
            src={`https://www.google.com/maps?q=${encodeURIComponent(site.officeAddress)}&output=embed`}
            className="mt-6 h-64 w-full rounded-md border"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )}

        {/* Social links */}
        {site.socialLinks?.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-4 text-sm">
            {site.socialLinks.map((social) => (
              <li key={social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}