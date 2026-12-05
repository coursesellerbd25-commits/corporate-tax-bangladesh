import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useSite } from "@/lib/site-data";
import { SiteSearch } from "./SiteSearch";

export const navItems = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/services", label: "Services" },
  { to: "/business-solutions", label: "Business Solutions" },
  { to: "/training", label: "Training & Courses" },
  { to: "/resources", label: "Resources" },
  { to: "/faqs", label: "FAQs" },
  { to: "/contact", label: "Contact" },
] as const;

const linkCls = "whitespace-nowrap rounded-md px-2 py-2 text-sm text-foreground transition-colors hover:text-primary data-[status=active]:font-semibold data-[status=active]:text-primary";

export function Logo({ onClick }: { onClick?: () => void }) {
  const site = useSite();
  return (
    <Link to="/" className="flex shrink-0 items-center gap-3" onClick={onClick}>
        <img
          src={site.logoUrl || "/favicon-tax_processed.png"}
          alt={site.businessName}
          className="h-11 w-auto max-w-[150px] object-contain"
        />
      <span className="leading-tight">
        <span className="block font-serif text-base font-semibold text-primary">{site.businessName}</span>
        <span className="hidden whitespace-nowrap text-[11px] uppercase tracking-widest text-muted-foreground sm:block xl:hidden 2xl:block">{site.tagline}</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <SiteSearch />
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo onClick={() => setOpen(false)} />
        <nav aria-label="Main" className="hidden items-center xl:flex">
  {navItems.map((n) => (
    <Link
      key={n.to}
      to={n.to}
      activeOptions={{ exact: n.to === "/" }}
      className={linkCls}
    >
      {n.label}
    </Link>
  ))}
</nav>
        <div className="flex items-center gap-2">
          <Button asChild className="hidden sm:inline-flex"><Link to="/consultation">Book a Consultation</Link></Button>
          <Button variant="ghost" size="icon" className="xl:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((v) => !v)}>
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      <nav
  id="mobile-nav"
  aria-label="Mobile"
  aria-hidden={!open}
  className={`xl:hidden border-t bg-background transition-all duration-300 ${
    open
      ? "visible max-h-[calc(100dvh-7.5rem)] opacity-100"
      : "invisible max-h-0 overflow-hidden border-t-0 opacity-0"
  }`}
>
  <div className="container-page flex flex-col overflow-y-auto py-3 max-h-[calc(100dvh-7.5rem)]">
    {navItems.map((n) => (
      <Link
        key={n.to}
        to={n.to}
        activeOptions={{ exact: n.to === "/" }}
        onClick={() => setOpen(false)}
        className="border-b py-3 text-base last:border-0 data-[status=active]:font-semibold data-[status=active]:text-primary"
      >
        {n.label}
      </Link>
    ))}

    <Button asChild className="mt-3">
      <Link to="/consultation" onClick={() => setOpen(false)}>
        Book a Consultation
      </Link>
    </Button>
  </div>
</nav>
    </header>
  );
}
