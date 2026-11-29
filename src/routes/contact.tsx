import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, pageHead } from "@/components/site/PageHeader";
import { useSite } from "@/lib/site-data";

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

  return (
    <>
      <PageHeader eyebrow="Contact" title="Get in touch">
        The quickest way to reach the consultant is through the consultation request form.
      </PageHeader>

      <div className="container-page py-14">
        <h2 className="text-xl font-semibold">Contact details</h2>

        <pre className="mt-4 overflow-auto rounded-lg border p-4 text-xs">
          {JSON.stringify(site, null, 2)}
        </pre>
      </div>
    </>
  );
}