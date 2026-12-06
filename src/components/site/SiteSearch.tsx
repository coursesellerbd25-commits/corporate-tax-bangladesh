
import { Link } from "@tanstack/react-router";
import { useId, useRef, useState } from "react";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCatalog } from "@/lib/catalog-data";
import { searchSite, type SearchItem } from "@/lib/site-search";
import { useSite } from "@/lib/site-data";

function ResultLink({
  item,
  id,
  active,
  close,
  onMouseEnter,
  linkRef,
}: {
  item: SearchItem;
  id: string;
  active: boolean;
  close: () => void;
  onMouseEnter: () => void;
  linkRef: (element: HTMLAnchorElement | null) => void;
}) {
  const className = [
    "block rounded-md px-4 py-3 transition-colors",
    "hover:bg-accent focus-visible:bg-accent focus-visible:outline-none",
    active ? "bg-accent" : "",
  ].join(" ");

  const content = (
    <>
      <span className="block text-sm font-medium text-primary">
        {item.title}
      </span>
      <span className="mt-1 block truncate text-xs text-muted-foreground">
        {item.description}
      </span>
    </>
  );

  const commonProps = {
    id,
    ref: linkRef,
    role: "option" as const,
    "aria-selected": active,
    className,
    onClick: close,
    onMouseEnter,
  };

  switch (item.kind) {
    case "service":
      return (
        <Link
          to="/services/$category/$slug"
          params={{ category: item.category, slug: item.slug }}
          {...commonProps}
        >
          {content}
        </Link>
      );

    case "category":
      return (
        <Link
          to="/services/$category"
          params={{ category: item.category }}
          {...commonProps}
        >
          {content}
        </Link>
      );

    case "course":
      return (
        <Link
          to="/training/$slug"
          params={{ slug: item.slug }}
          {...commonProps}
        >
          {content}
        </Link>
      );

    case "calculator":
      return (
        <Link to="/" hash="vat-calculator" {...commonProps}>
          {content}
        </Link>
      );

    case "page":
      return (
        <Link to={item.to} {...commonProps}>
          {content}
        </Link>
      );
  }
}

export function SiteSearch() {
  const site = useSite();
  const catalog = useCatalog();

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const id = useId();
  const resultRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const results = searchSite(catalog, query);
  const expanded = open && Boolean(query.trim());

  const closeSearch = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const clearSearch = () => {
    setQuery("");
    closeSearch();
    resultRefs.current = [];
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      closeSearch();
      return;
    }

    if (!expanded || results.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) =>
        current >= results.length - 1 ? 0 : current + 1
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) =>
        current <= 0 ? results.length - 1 : current - 1
      );
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      resultRefs.current[activeIndex]?.click();
    }
  };

  return (
    <div className="border-b bg-surface">
      <div className="container-page flex items-center justify-between gap-4 py-2">
        <span className="hidden text-xs font-medium text-muted-foreground sm:block">
          {site.tagline}
        </span>

        <div
          className="relative w-full sm:max-w-md"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              closeSearch();
            }
          }}
        >
          <div role="search" className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"
            />

            <Input
              type="search"
              role="combobox"
              aria-label="Search Corporate Tax Bangladesh"
              aria-autocomplete="list"
              aria-expanded={expanded}
              aria-controls={`${id}-results`}
              aria-activedescendant={
                expanded && activeIndex >= 0
                  ? `${id}-option-${activeIndex}`
                  : undefined
              }
              autoComplete="off"
              placeholder="Search services, courses & more…"
              value={query}
              onFocus={() => setOpen(true)}
              onChange={(event) => {
                setQuery(event.target.value);
                setOpen(true);
                setActiveIndex(-1);
                resultRefs.current = [];
              }}
              onKeyDown={handleKeyDown}
              className="bg-background pl-9 pr-10 [&::-webkit-search-cancel-button]:hidden"
            />

            {query && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-9 w-9"
                aria-label="Clear search"
                onClick={clearSearch}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {expanded && (
            <div
              id={`${id}-results`}
              className="absolute right-0 top-full z-50 mt-2 max-h-[60vh] w-full overflow-y-auto rounded-md border bg-popover shadow-lg"
            >
              <div className="border-b px-4 py-2">
                <p className="text-xs text-muted-foreground" role="status">
                  {results.length > 0
                    ? `${results.length} result${results.length === 1 ? "" : "s"} found`
                    : "No results found. Try another search."}
                </p>
              </div>

              {results.length > 0 ? (
                <ul role="listbox" aria-label="Search suggestions" className="space-y-1 p-2">
                  {results.map((item, index) => (
                    <li key={`${item.kind}-${item.title}-${index}`} role="presentation">
                      <ResultLink
                        item={item}
                        id={`${id}-option-${index}`}
                        active={activeIndex === index}
                        close={() => {
                          setQuery("");
                          closeSearch();
                        }}
                        onMouseEnter={() => setActiveIndex(index)}
                        linkRef={(element) => {
                          resultRefs.current[index] = element;
                        }}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-4 py-6 text-center">
                  <Search className="mx-auto mb-2 h-5 w-5 text-muted-foreground" />
                  <p className="text-sm font-medium">
                    Nothing matched your search
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Try a different keyword, service name or topic.
                  </p>
                </div>
              )}

              {results.length > 0 && (
                <div className="border-t px-4 py-2">
                  <p className="text-[11px] text-muted-foreground">
                    Use ↑ ↓ to navigate, Enter to select, and Esc to close.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
