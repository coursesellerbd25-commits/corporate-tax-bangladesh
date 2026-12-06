
import type { Category } from "@/content/catalog";
import type { TrainingProgram } from "@/lib/training-data";

export type SearchItem = {
  title: string;
  description: string;
} & (
  | { kind: "service"; category: string; slug: string }
  | { kind: "category"; category: string }
  | { kind: "course"; slug: string }
  | {
      kind: "page";
      to:
        | "/about"
        | "/services"
        | "/business-solutions"
        | "/training"
        | "/resources"
        | "/faqs"
        | "/contact"
        | "/consultation";
    }
  | { kind: "calculator" }
);

type SearchCourse = Pick<
  TrainingProgram,
  "slug" | "title" | "description"
> &
  Partial<
    Pick<
      TrainingProgram,
      | "audience"
      | "learning_objectives"
      | "syllabus"
      | "instructor"
      | "duration"
    >
  >;

/**
 * Normalize text before searching.
 * Handles uppercase/lowercase and extra spaces.
 */
function normalize(value: string): string {
  return value.toLowerCase().trim().replace(/\s+/g, " ");
}

/**
 * Search public website content.
 *
 * catalog:
 *   Enabled categories and services from catalog-data.ts
 *
 * query:
 *   Visitor's search text
 *
 * trainingPrograms:
 *   Published programs from training-data.ts
 */
export function searchSite(
  catalog: Category[],
  query: string,
  trainingPrograms: SearchCourse[] = [],
): SearchItem[] {
  const normalizedQuery = normalize(query);

  const terms = normalizedQuery.split(" ").filter(Boolean);

  if (!terms.length) return [];

  type SearchCandidate = {
    item: SearchItem;
    searchableText: string;
  };

  const candidates: SearchCandidate[] = [];

  // VAT calculator
  candidates.push({
    item: {
      kind: "calculator",
      title: "VAT Calculator",
      description: "Estimate VAT and totals in BDT",
    },
    searchableText: "VAT Calculator estimate VAT totals BDT tax calculation",
  });

  // Service categories and their enabled services
  for (const category of catalog) {
    candidates.push({
      item: {
        kind: "category",
        category: category.slug,
        title: category.title,
        description: category.summary,
      },
      searchableText: [
        category.title,
        category.slug,
        category.summary,
        ...category.authority,
        ...category.whoNeeds,
        ...category.benefits,
        ...category.documents,
      ].join(" "),
    });

    for (const service of category.services) {
      candidates.push({
        item: {
          kind: "service",
          category: category.slug,
          slug: service.slug,
          title: service.title,
          description: service.short,
        },
        searchableText: [
          service.title,
          service.slug,
          service.short,
          category.title,
          category.slug,
          category.summary,
          service.availability,
        ].join(" "),
      });
    }
  }

  // Dynamically published training programs
  for (const course of trainingPrograms) {
    candidates.push({
      item: {
        kind: "course",
        slug: course.slug,
        title: course.title,
        description: course.description,
      },
      searchableText: [
        course.title,
        course.slug,
        course.description,
        course.audience ?? "",
        course.instructor ?? "",
        course.duration ?? "",
        ...(course.learning_objectives ?? []),
        ...(course.syllabus ?? []),
      ].join(" "),
    });
  }

  // Main public website pages
  const pages: SearchItem[] = [
    {
      kind: "page",
      to: "/about",
      title: "About Us",
      description: "About Corporate Tax Bangladesh",
    },
    {
      kind: "page",
      to: "/services",
      title: "All Services",
      description: "Tax, VAT and corporate compliance services",
    },
    {
      kind: "page",
      to: "/business-solutions",
      title: "Business Solutions",
      description:
        "Solutions for startups, small businesses, companies and investors",
    },
    {
      kind: "page",
      to: "/training",
      title: "Training & Courses",
      description: "Professional learning and practical training programs",
    },
    {
      kind: "page",
      to: "/resources",
      title: "Knowledge Center",
      description: "Tax resources, guides and helpful information",
    },
    {
      kind: "page",
      to: "/faqs",
      title: "FAQs",
      description: "Frequently asked questions and answers",
    },
    {
      kind: "page",
      to: "/contact",
      title: "Contact",
      description: "Contact Corporate Tax Bangladesh",
    },
    {
      kind: "page",
      to: "/consultation",
      title: "Book a Consultation",
      description: "Submit an enquiry and request professional assistance",
    },
  ];

  for (const page of pages) {
    candidates.push({
      item: page,
      searchableText: `${page.title} ${page.description}`,
    });
  }

  // Match every search term and rank the strongest matches first.
  return candidates
    .map((candidate) => {
      const title = normalize(candidate.item.title);
      const description = normalize(candidate.item.description);
      const searchableText = normalize(candidate.searchableText);

      const matchesAllTerms = terms.every((term) =>
        searchableText.includes(term),
      );

      if (!matchesAllTerms) return null;

      let score = 0;

      if (title === normalizedQuery) score += 100;
      else if (title.startsWith(normalizedQuery)) score += 60;
      else if (title.includes(normalizedQuery)) score += 40;

      if (description.includes(normalizedQuery)) score += 15;

      for (const term of terms) {
        if (title.includes(term)) score += 10;
        else if (description.includes(term)) score += 5;
      }

      return {
        item: candidate.item,
        score,
      };
    })
    .filter(
      (
        result,
      ): result is { item: SearchItem; score: number } =>
        result !== null,
    )
    .sort((a, b) => b.score - a.score)
    .map((result) => result.item);
}
