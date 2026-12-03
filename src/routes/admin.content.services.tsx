
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Settings2,
  ExternalLink,
  Save,
} from "lucide-react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  BriefcaseBusiness,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowUpDown,
  FolderOpen,
  Layers3,
  Receipt,
  Percent,
  Building2,
  Calculator,
  ShieldCheck,
  Globe,
  FileText,
  Scale,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/content/services")({
  component: ServicesPage,
});

type Category = {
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
  why: string;
  benefits: string[] | null;
  process: string[] | null;
  display_order: number;
  enabled: boolean;
  updated_at: string;
};

type Service = {
  id: string;
  category_slug: string;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  who_needs: string[] | null;
  help_with: string[] | null;
  documents: string[] | null;
  availability: string;
  display_order: number;
  enabled: boolean;
  updated_at: string;
};

type PageSettings = {
  id: number;
  eyebrow: string;
  title: string;
  description: string;
  cta_title: string;
  cta_text: string;
  updated_at?: string;
};

type CategoryForm = {
  title: string;
  slug: string;
  letter: string;
  icon: string;
  summary: string;
  note: string;
  authority: string;
  who_needs: string;
  documents: string;
  why: string;
  benefits: string;
  process: string;
  display_order: string;
  enabled: boolean;
};

type ServiceForm = {
  category_slug: string;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  who_needs: string;
  help_with: string;
  documents: string;
  availability: string;
  display_order: string;
  enabled: boolean;
};

type PageSettingsForm = {
  eyebrow: string;
  title: string;
  description: string;
  cta_title: string;
  cta_text: string;
};

const categorySeed: CategoryForm = {
  title: "",
  slug: "",
  letter: "A",
  icon: "receipt",
  summary: "",
  note: "",
  authority: "",
  who_needs: "",
  documents: "",
  why: "",
  benefits: "",
  process: "",
  display_order: "0",
  enabled: true,
};

const serviceSeed: ServiceForm = {
  category_slug: "",
  title: "",
  slug: "",
  short_description: "",
  full_description: "",
  who_needs: "",
  help_with: "",
  documents: "",
  availability: "contact",
  display_order: "0",
  enabled: true,
};

const categoryIconOptions = [
  { value: "receipt", label: "Receipt", Icon: Receipt },
  { value: "percent", label: "Percent", Icon: Percent },
  { value: "building", label: "Building", Icon: Building2 },
  { value: "calculator", label: "Calculator", Icon: Calculator },
  { value: "shield", label: "Shield", Icon: ShieldCheck },
  { value: "globe", label: "Globe", Icon: Globe },
  { value: "file", label: "File", Icon: FileText },
  { value: "scale", label: "Scale", Icon: Scale },
];

const pageSettingsSeed: PageSettingsForm = {
  eyebrow: "",
  title: "",
  description: "",
  cta_title: "",
  cta_text: "",
};

const toArray = (value: string) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const toLines = (value?: string[] | null) =>
  Array.isArray(value) ? value.join("\n") : "";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const field =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B7792B] focus:ring-2 focus:ring-[#B7792B]/10";

const label = "mb-1.5 block text-sm font-medium text-slate-700";

const availabilityOptions = [
  { value: "available", label: "Available" },
  { value: "contact", label: "Contact for availability" },
  { value: "soon", label: "Coming soon" },
];

function ServicesPage() {
  const qc = useQueryClient();

  const [tab, setTab] = useState<
    "settings" | "categories" | "services"
  >("services");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [categoryEditor, setCategoryEditor] = useState(false);
  const [serviceEditor, setServiceEditor] = useState(false);

  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);

  const [editingService, setEditingService] =
    useState<Service | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "category" | "service";
    row: Category | Service;
  } | null>(null);

  const [categoryForm, setCategoryForm] =
    useState<CategoryForm>(categorySeed);

  const [serviceForm, setServiceForm] =
    useState<ServiceForm>(serviceSeed);

  const [pageSettingsForm, setPageSettingsForm] =
    useState<PageSettingsForm>(pageSettingsSeed);

  const [errorText, setErrorText] = useState("");
  const [notice, setNotice] = useState("");

  // --------------------------------------------------
  // DATABASE QUERIES
  // --------------------------------------------------

  const categoriesQuery = useQuery({
    queryKey: ["admin-service-categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_categories")
        .select("*")
        .order("display_order")
        .order("title");

      if (error) throw error;

      return (data ?? []) as Category[];
    },
  });

  const servicesQuery = useQuery({
    queryKey: ["admin-services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("display_order")
        .order("updated_at", { ascending: false });

      if (error) throw error;

      return (data ?? []) as Service[];
    },
  });

  const pageSettingsQuery = useQuery({
    queryKey: ["admin-services-page-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services_page_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error(
          "Services page settings were not found. Check that the SQL seed for services_page_settings has been run."
        );
      }

      return data as PageSettings;
    },
  });

  const categories = categoriesQuery.data ?? [];
  const services = servicesQuery.data ?? [];

  useEffect(() => {
    if (pageSettingsQuery.data) {
      const settings = pageSettingsQuery.data;

      setPageSettingsForm({
        eyebrow: settings.eyebrow ?? "",
        title: settings.title ?? "",
        description: settings.description ?? "",
        cta_title: settings.cta_title ?? "",
        cta_text: settings.cta_text ?? "",
      });
    }
  }, [pageSettingsQuery.data]);

  // --------------------------------------------------
  // FILTERING
  // --------------------------------------------------

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const query = search.toLowerCase();

      const matchesSearch =
        !query ||
        `${category.title} ${category.slug} ${category.summary ?? ""}`
          .toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published"
          ? category.enabled
          : !category.enabled);

      return matchesSearch && matchesStatus;
    });
  }, [categories, search, statusFilter]);

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const query = search.toLowerCase();

      const matchesSearch =
        !query ||
        `${service.title} ${service.slug} ${service.short_description ?? ""}`
          .toLowerCase()
          .includes(query);

      const matchesCategory =
        categoryFilter === "all" ||
        service.category_slug === categoryFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published"
          ? service.enabled
          : !service.enabled);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [services, search, categoryFilter, statusFilter]);

  const publishedCategories = categories.filter(
    (category) => category.enabled
  ).length;

  const publishedServices = services.filter(
    (service) => service.enabled
  ).length;

  const hiddenServices = services.length - publishedServices;

  // --------------------------------------------------
  // CACHE INVALIDATION
  // --------------------------------------------------

  const invalidate = async () => {
    await Promise.all([
      qc.invalidateQueries({
        queryKey: ["admin-service-categories"],
      }),
      qc.invalidateQueries({
        queryKey: ["admin-services"],
      }),
      qc.invalidateQueries({
        queryKey: ["admin-services-page-settings"],
      }),
      qc.invalidateQueries({
        queryKey: ["site-data"],
      }),
      qc.invalidateQueries({
        queryKey: ["services"],
      }),
      qc.invalidateQueries({
        queryKey: ["service-categories"],
      }),
      qc.invalidateQueries({
        queryKey: ["services-page-settings"],
      }),
    ]);
  };

  // --------------------------------------------------
  // EDITOR HELPERS
  // --------------------------------------------------

  const closeEditors = () => {
    setCategoryEditor(false);
    setServiceEditor(false);

    setEditingCategory(null);
    setEditingService(null);

    setCategoryForm(categorySeed);
    setServiceForm(serviceSeed);

    setErrorText("");
  };

  const openNewCategory = () => {
    setEditingCategory(null);

    setCategoryForm({
      ...categorySeed,
      letter: String.fromCharCode(65 + categories.length),
      display_order: String(categories.length),
    });

    setErrorText("");
    setCategoryEditor(true);
  };

  const openEditCategory = (category: Category) => {
    setEditingCategory(category);

    setCategoryForm({
      title: category.title,
      slug: category.slug,
      letter: category.letter ?? "A",
      icon: c.icon ?? "receipt",
      summary: category.summary ?? "",
      note: category.note ?? "",
      authority: toLines(category.authority),
      who_needs: toLines(category.who_needs),
      documents: toLines(category.documents),
      why: category.why ?? "",
      benefits: toLines(category.benefits),
      process: toLines(category.process),
      display_order: String(category.display_order ?? 0),
      enabled: category.enabled,
    });

    setErrorText("");
    setCategoryEditor(true);
  };

  const openNewService = () => {
    setEditingService(null);

    setServiceForm({
      ...serviceSeed,
      category_slug:
        categoryFilter !== "all"
          ? categoryFilter
          : categories[0]?.slug ?? "",
      display_order: String(services.length),
    });

    setErrorText("");
    setServiceEditor(true);
  };

  const openEditService = (service: Service) => {
    setEditingService(service);

    setServiceForm({
      category_slug: service.category_slug ?? "",
      title: service.title,
      slug: service.slug,
      short_description: service.short_description ?? "",
      full_description: service.full_description ?? "",
      who_needs: toLines(service.who_needs),
      help_with: toLines(service.help_with),
      documents: toLines(service.documents),
      availability: service.availability ?? "contact",
      display_order: String(service.display_order ?? 0),
      enabled: service.enabled,
    });

    setErrorText("");
    setServiceEditor(true);
  };

  const updateCategory = <K extends keyof CategoryForm>(
    key: K,
    value: CategoryForm[K]
  ) => {
    setCategoryForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const updateService = <K extends keyof ServiceForm>(
    key: K,
    value: ServiceForm[K]
  ) => {
    setServiceForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // --------------------------------------------------
  // SAVE PAGE SETTINGS
  // --------------------------------------------------

  const savePageSettings = useMutation({
    mutationFn: async () => {
      const payload = {
        eyebrow: pageSettingsForm.eyebrow.trim(),
        title: pageSettingsForm.title.trim(),
        description: pageSettingsForm.description.trim(),
        cta_title: pageSettingsForm.cta_title.trim(),
        cta_text: pageSettingsForm.cta_text.trim(),
        updated_at: new Date().toISOString(),
      };

      if (!payload.title) {
        throw new Error("Enter a title for the Services page.");
      }

      const { data, error } = await supabase
        .from("services_page_settings")
        .update(payload)
        .eq("id", 1)
        .select()
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        throw new Error(
          "No settings row was updated. Check your Supabase RLS policies and confirm that the row with id = 1 exists."
        );
      }
    },

    onSuccess: async () => {
      await invalidate();
      setNotice("Services page settings updated.");
      setErrorText("");
    },

    onError: (error: Error) => {
      setErrorText(error.message);
    },
  });

  // --------------------------------------------------
  // SAVE CATEGORY
  // --------------------------------------------------

  const saveCategory = useMutation({
    mutationFn: async () => {
      const title = categoryForm.title.trim();
      const slug = slugify(categoryForm.slug || title);

      if (!title || !slug) {
        throw new Error("Enter a category title and valid URL slug.");
      }

      if (!categoryForm.letter.trim()) {
        throw new Error("Enter a category letter.");
      }

      // Avoid breaking the category-to-service relationship.
      if (
        editingCategory &&
        editingCategory.slug !== slug &&
        services.some(
          (service) =>
            service.category_slug === editingCategory.slug
        )
      ) {
        throw new Error(
          "This category already has services assigned to it. Keep its existing URL slug, or reassign its services before changing the slug."
        );
      }

      const payload = {
        title,
        slug,
        letter: categoryForm.letter.trim().toUpperCase().slice(0, 1),
        icon: categoryForm.icon || "receipt",
        summary: categoryForm.summary.trim(),
        note: categoryForm.note.trim() || null,
        authority: toArray(categoryForm.authority),
        who_needs: toArray(categoryForm.who_needs),
        documents: toArray(categoryForm.documents),
        why: categoryForm.why.trim(),
        benefits: toArray(categoryForm.benefits),
        process: toArray(categoryForm.process),
        display_order: Number(categoryForm.display_order) || 0,
        enabled: categoryForm.enabled,
        updated_at: new Date().toISOString(),
      };

      const result = editingCategory
        ? await supabase
            .from("service_categories")
            .update(payload)
            .eq("id", editingCategory.id)
        : await supabase
            .from("service_categories")
            .insert(payload);

      if (result.error) throw result.error;
    },

    onSuccess: async () => {
      await invalidate();

      setNotice(
        editingCategory
          ? "Practice area updated."
          : "Practice area created."
      );

      closeEditors();
    },

    onError: (error: Error) => {
      setErrorText(error.message);
    },
  });

  // --------------------------------------------------
  // SAVE SERVICE
  // --------------------------------------------------

  const saveService = useMutation({
    mutationFn: async () => {
      const title = serviceForm.title.trim();
      const slug = slugify(serviceForm.slug || title);

      if (!serviceForm.category_slug) {
        throw new Error("Choose a practice area for this service.");
      }

      if (!categories.some((category) => category.slug === serviceForm.category_slug)) {
        throw new Error("The selected practice area does not exist.");
      }

      if (!title || !slug) {
        throw new Error("Enter a service title and valid URL slug.");
      }

      if (!serviceForm.short_description.trim()) {
        throw new Error("Enter a short description for the service card.");
      }

      const payload = {
        category_slug: serviceForm.category_slug,
        title,
        slug,
        short_description: serviceForm.short_description.trim(),
        full_description: serviceForm.full_description.trim(),
        who_needs: toArray(serviceForm.who_needs),
        help_with: toArray(serviceForm.help_with),
        documents: toArray(serviceForm.documents),
        availability: serviceForm.availability,
        display_order: Number(serviceForm.display_order) || 0,
        enabled: serviceForm.enabled,
        updated_at: new Date().toISOString(),
      };

      const result = editingService
        ? await supabase
            .from("services")
            .update(payload)
            .eq("id", editingService.id)
        : await supabase.from("services").insert(payload);

      if (result.error) throw result.error;
    },

    onSuccess: async () => {
      await invalidate();

      setNotice(
        editingService ? "Service updated." : "Service created."
      );

      closeEditors();
    },

    onError: (error: Error) => {
      setErrorText(error.message);
    },
  });

  // --------------------------------------------------
  // PUBLISH / HIDE
  // --------------------------------------------------

  const toggle = useMutation({
    mutationFn: async ({
      kind,
      row,
    }: {
      kind: "category" | "service";
      row: Category | Service;
    }) => {
      const table =
        kind === "category"
          ? "service_categories"
          : "services";

      const { error } = await supabase
        .from(table)
        .update({
          enabled: !row.enabled,
          updated_at: new Date().toISOString(),
        })
        .eq("id", row.id);

      if (error) throw error;
    },

    onSuccess: async () => {
      await invalidate();
      setNotice("Publication status updated.");
    },

    onError: (error: Error) => {
      setNotice(error.message);
    },
  });

  // --------------------------------------------------
  // DELETE
  // --------------------------------------------------

  const remove = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) return;

      if (deleteTarget.kind === "category") {
        const category = deleteTarget.row as Category;

        const assignedServices = services.filter(
          (service) => service.category_slug === category.slug
        );

        if (assignedServices.length > 0) {
          throw new Error(
            `This category has ${assignedServices.length} assigned service(s). Reassign or delete those services before deleting the category.`
          );
        }

        const { error } = await supabase
          .from("service_categories")
          .delete()
          .eq("id", category.id);

        if (error) throw error;
      } else {
        const service = deleteTarget.row as Service;

        const { error } = await supabase
          .from("services")
          .delete()
          .eq("id", service.id);

        if (error) throw error;
      }
    },

    onSuccess: async () => {
      await invalidate();
      setDeleteTarget(null);
      setNotice("Item deleted.");
    },

    onError: (error: Error) => {
      setNotice(error.message);
    },
  });

  // --------------------------------------------------
  // LOADING / ERROR STATES
  // --------------------------------------------------

  const loading =
    categoriesQuery.isLoading ||
    servicesQuery.isLoading ||
    pageSettingsQuery.isLoading;

  const queryError =
    categoriesQuery.error ||
    servicesQuery.error ||
    pageSettingsQuery.error;

  const refetchAll = () => {
    categoriesQuery.refetch();
    servicesQuery.refetch();
    pageSettingsQuery.refetch();
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#B7792B]">
            <BriefcaseBusiness size={16} />
            <span>Website Content</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#243653] sm:text-3xl">
            Services Management
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Manage the Services page, practice areas, individual services,
            detail-page content and publication status.
          </p>
        </div>

        {tab !== "settings" && (
          <button
            onClick={
              tab === "categories"
                ? openNewCategory
                : openNewService
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#243653] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1b2940]"
          >
            <Plus size={17} />
            {tab === "categories" ? "Add Category" : "Add Service"}
          </button>
        )}
      </div>

      {/* NOTICES */}

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={17} className="shrink-0 text-green-600" />
            <span>{notice}</span>
          </div>

          <button
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: "Practice Areas",
            value: categories.length,
            icon: FolderOpen,
          },
          {
            label: "Total Services",
            value: services.length,
            icon: BriefcaseBusiness,
          },
          {
            label: "Published Services",
            value: publishedServices,
            icon: Eye,
          },
          {
            label: "Hidden Services",
            value: hiddenServices,
            icon: EyeOff,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 sm:text-sm">
                  {item.label}
                </p>
                <Icon size={18} className="text-[#B7792B]" />
              </div>

              <p className="mt-3 text-2xl font-bold text-[#243653]">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* TABS */}

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200">
        <TabButton
          active={tab === "settings"}
          onClick={() => setTab("settings")}
          icon={<Settings2 size={16} />}
        >
          Page Settings
        </TabButton>

        <TabButton
          active={tab === "categories"}
          onClick={() => {
            setTab("categories");
            setSearch("");
          }}
          icon={<FolderOpen size={16} />}
        >
          Practice Areas
        </TabButton>

        <TabButton
          active={tab === "services"}
          onClick={() => {
            setTab("services");
            setSearch("");
          }}
          icon={<Layers3 size={16} />}
        >
          Individual Services
        </TabButton>
      </div>

      {/* LOADING / ERROR */}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading services content...
        </div>
      ) : queryError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <AlertCircle className="mb-2" size={20} />

          <p className="font-semibold">
            Could not load services content
          </p>

          <p className="mt-1">
            {(queryError as Error).message}
          </p>

          <button
            onClick={refetchAll}
            className="mt-3 rounded-lg border border-red-200 px-3 py-2"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {/* =========================================
              PAGE SETTINGS
          ========================================== */}

          {tab === "settings" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <h2 className="font-semibold text-[#243653]">
                    Services Page Header
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Edit the heading and introductory content displayed
                    at the top of /services.
                  </p>
                </div>

                <div className="space-y-5">
                  <Field label="Eyebrow text">
                    <input
                      className={field}
                      value={pageSettingsForm.eyebrow}
                      onChange={(event) =>
                        setPageSettingsForm((previous) => ({
                          ...previous,
                          eyebrow: event.target.value,
                        }))
                      }
                      placeholder="Our Services"
                    />
                  </Field>

                  <Field label="Page title *">
                    <input
                      className={field}
                      value={pageSettingsForm.title}
                      onChange={(event) =>
                        setPageSettingsForm((previous) => ({
                          ...previous,
                          title: event.target.value,
                        }))
                      }
                      placeholder="Professional Services for Your Business"
                    />
                  </Field>

                  <Field label="Page introduction">
                    <textarea
                      className={field}
                      rows={5}
                      value={pageSettingsForm.description}
                      onChange={(event) =>
                        setPageSettingsForm((previous) => ({
                          ...previous,
                          description: event.target.value,
                        }))
                      }
                      placeholder="Write the introduction shown below the Services page title..."
                    />
                  </Field>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <h2 className="font-semibold text-[#243653]">
                    Services Page Call to Action
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Manage the CTA heading and supporting text.
                  </p>
                </div>

                <div className="space-y-5">
                  <Field label="CTA title">
                    <input
                      className={field}
                      value={pageSettingsForm.cta_title}
                      onChange={(event) =>
                        setPageSettingsForm((previous) => ({
                          ...previous,
                          cta_title: event.target.value,
                        }))
                      }
                      placeholder="Need professional assistance?"
                    />
                  </Field>

                  <Field label="CTA description">
                    <textarea
                      className={field}
                      rows={4}
                      value={pageSettingsForm.cta_text}
                      onChange={(event) =>
                        setPageSettingsForm((previous) => ({
                          ...previous,
                          cta_text: event.target.value,
                        }))
                      }
                      placeholder="Write the supporting CTA text..."
                    />
                  </Field>
                </div>
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-900">
                <p className="font-semibold">
                  Other Services page content
                </p>
                <p className="mt-1">
                  Practice-area and service content can be edited from
                  their respective tabs. FAQ content remains managed
                  separately on the existing FAQs page.
                </p>

                <a
                  href="/faqs"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-medium underline"
                >
                  View FAQs page <ExternalLink size={13} />
                </a>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setErrorText("");
                    savePageSettings.mutate();
                  }}
                  disabled={savePageSettings.isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#243653] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1b2940] disabled:opacity-60"
                >
                  {savePageSettings.isPending ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  Save Page Settings
                </button>
              </div>

              <FormError value={errorText} />
            </div>
          )}

          {/* =========================================
              CATEGORY LIST
          ========================================== */}

          {tab === "categories" && (
            <>
              <SearchFilters
                search={search}
                onSearch={setSearch}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                placeholder="Search practice areas by title or slug..."
              />

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b px-5 py-4">
                  <div>
                    <h2 className="font-semibold text-[#243653]">
                      Practice Areas
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {filteredCategories.length} categories · ordered
                      as displayed on /services
                    </p>
                  </div>

                  <ArrowUpDown size={16} className="text-slate-400" />
                </div>

                {filteredCategories.length ? (
                  <div className="divide-y divide-slate-100">
                    {filteredCategories.map((category) => {
                      const categoryServiceCount = services.filter(
                        (service) =>
                          service.category_slug === category.slug
                      ).length;

                      return (
                        <div
                          key={category.id}
                          className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#243653]/5 font-serif text-lg font-semibold text-[#243653]">
                            {category.letter}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-semibold text-[#243653]">
                                {category.title}
                              </h3>
                              <Status enabled={category.enabled} />
                            </div>

                            <p className="mt-1 text-xs text-slate-400">
                              /{category.slug} · Icon:{" "}
                              {category.icon || "BriefcaseBusiness"}
                            </p>

                            <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                              {category.summary ||
                                category.note ||
                                "No category summary added yet."}
                            </p>

                            <p className="mt-2 text-xs text-slate-400">
                              Display order: {category.display_order} ·{" "}
                              {categoryServiceCount} services
                            </p>
                          </div>

                          <Actions
                            enabled={category.enabled}
                            busy={toggle.isPending}
                            onToggle={() =>
                              toggle.mutate({
                                kind: "category",
                                row: category,
                              })
                            }
                            onEdit={() => openEditCategory(category)}
                            onDelete={() =>
                              setDeleteTarget({
                                kind: "category",
                                row: category,
                              })
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Empty
                    title="No practice areas found"
                    text="Add your first category to organize the public Services page."
                    onAdd={openNewCategory}
                  />
                )}
              </div>
            </>
          )}

          {/* =========================================
              SERVICE LIST
          ========================================== */}

          {tab === "services" && (
            <>
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search services by title, slug or description..."
                    className={`${field} pl-10`}
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(event) =>
                    setCategoryFilter(event.target.value)
                  }
                  className={`${field} sm:max-w-xs`}
                >
                  <option value="all">All practice areas</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.slug}>
                      {category.letter}. {category.title}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  className={`${field} sm:max-w-[170px]`}
                >
                  <option value="all">All statuses</option>
                  <option value="published">Published</option>
                  <option value="hidden">Hidden</option>
                </select>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b px-5 py-4">
                  <div>
                    <h2 className="font-semibold text-[#243653]">
                      Service Collection
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {filteredServices.length} services found
                    </p>
                  </div>

                  <ArrowUpDown size={16} className="text-slate-400" />
                </div>

                {filteredServices.length ? (
                  <div className="divide-y divide-slate-100">
                    {filteredServices.map((service) => {
                      const category = categories.find(
                        (item) =>
                          item.slug === service.category_slug
                      );

                      return (
                        <div
                          key={service.id}
                          className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                        >
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#243653]/5 text-[#243653]">
                            <BriefcaseBusiness size={21} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-semibold text-[#243653]">
                                {service.title}
                              </h3>

                              <Status enabled={service.enabled} />
                            </div>

                            <p className="mt-1 text-xs text-[#B7792B]">
                              {category
                                ? `${category.letter}. ${category.title}`
                                : `Unassigned · ${service.category_slug || "no category"}`}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              /{service.slug}
                            </p>

                            <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                              {service.short_description ||
                                "No short description provided."}
                            </p>

                            <p className="mt-2 text-xs text-slate-400">
                              Order: {service.display_order} ·{" "}
                              {service.who_needs?.length ?? 0} audience
                              items ·{" "}
                              {service.documents?.length ?? 0} document
                              items ·{" "}
                              {availabilityLabel(service.availability)}
                            </p>
                          </div>

                          <Actions
                            enabled={service.enabled}
                            busy={toggle.isPending}
                            onToggle={() =>
                              toggle.mutate({
                                kind: "service",
                                row: service,
                              })
                            }
                            onEdit={() => openEditService(service)}
                            onDelete={() =>
                              setDeleteTarget({
                                kind: "service",
                                row: service,
                              })
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Empty
                    title="No services found"
                    text="Add a service and assign it to one of your practice areas."
                    onAdd={openNewService}
                  />
                )}
              </div>
            </>
          )}
        </>
      )}

      {/* =========================================
          CATEGORY EDITOR
      ========================================== */}

      {categoryEditor && (
        <Modal
          title={
            editingCategory ? "Edit Practice Area" : "Add Practice Area"
          }
          subtitle="Manage the category heading, overview page and sidebar content."
          onClose={closeEditors}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category title *">
              <input
                className={field}
                value={categoryForm.title}
                onChange={(event) => {
                  const value = event.target.value;

                  setCategoryForm((previous) => ({
                    ...previous,
                    title: value,
                    slug: editingCategory
                      ? previous.slug
                      : slugify(value),
                  }));
                }}
                placeholder="e.g. Taxation Services"
              />
            </Field>

            <Field label="URL slug *">
              <input
                className={field}
                value={categoryForm.slug}
                onChange={(event) =>
                  updateCategory(
                    "slug",
                    slugify(event.target.value)
                  )
                }
                placeholder="taxation"
              />
              <p className="mt-1 text-xs text-slate-400">
                Keep the original catalogue slugs for existing categories.
              </p>
            </Field>

            <Field label="Category letter">
              <input
                className={field}
                maxLength={1}
                value={categoryForm.letter}
                onChange={(event) =>
                  updateCategory(
                    "letter",
                    event.target.value.toUpperCase()
                  )
                }
              />
            </Field>

            <Field label="Practice area icon">
  <div className="flex items-center gap-3">
    <select
      className={field}
      value={categoryForm.icon}
      onChange={(e) => updateCategory("icon", e.target.value)}
    >
      {categoryIconOptions.map(({ value, label, Icon }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>

    {(() => {
      const selectedIcon = categoryIconOptions.find(
        (item) => item.value === categoryForm.icon
      );
      const Icon = selectedIcon?.Icon ?? BriefcaseBusiness;

      return (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-[#243653]/5 text-[#243653]">
          <Icon size={21} />
        </div>
      );
    })()}
  </div>

  <p className="mt-1 text-xs text-slate-400">
    Select an icon to represent this practice area.
  </p>
</Field>
          </div>

          <Field label="Category summary">
            <textarea
              className={field}
              rows={3}
              value={categoryForm.summary}
              onChange={(event) =>
                updateCategory("summary", event.target.value)
              }
              placeholder="Short introduction for the category overview page..."
            />
          </Field>

          <Field label="Category notice / note">
            <textarea
              className={field}
              rows={2}
              value={categoryForm.note}
              onChange={(event) =>
                updateCategory("note", event.target.value)
              }
              placeholder="Optional notice shown on the category page..."
            />
          </Field>

          <Field label="Why this practice area matters">
            <textarea
              className={field}
              rows={4}
              value={categoryForm.why}
              onChange={(event) =>
                updateCategory("why", event.target.value)
              }
              placeholder="Explain why this practice area matters..."
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <LinesField
              label="Relevant authorities"
              value={categoryForm.authority}
              onChange={(value) =>
                updateCategory("authority", value)
              }
              placeholder="National Board of Revenue (NBR)"
            />

            <LinesField
              label="Who needs this practice area?"
              value={categoryForm.who_needs}
              onChange={(value) =>
                updateCategory("who_needs", value)
              }
              placeholder="Individuals"
            />

            <LinesField
              label="Documents"
              value={categoryForm.documents}
              onChange={(value) =>
                updateCategory("documents", value)
              }
              placeholder="National ID"
            />

            <LinesField
              label="Key benefits"
              value={categoryForm.benefits}
              onChange={(value) =>
                updateCategory("benefits", value)
              }
              placeholder="Clear compliance guidance"
            />
          </div>

          <LinesField
            label="Step-by-step process"
            value={categoryForm.process}
            onChange={(value) =>
              updateCategory("process", value)
            }
            placeholder="Initial consultation"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Display order">
              <input
                type="number"
                className={field}
                value={categoryForm.display_order}
                onChange={(event) =>
                  updateCategory("display_order", event.target.value)
                }
              />
            </Field>

            <PublishToggle
              checked={categoryForm.enabled}
              onChange={(value) =>
                updateCategory("enabled", value)
              }
            />
          </div>

          <FormError value={errorText} />

          <ModalFooter
            onCancel={closeEditors}
            onSave={() => {
              setErrorText("");
              saveCategory.mutate();
            }}
            busy={saveCategory.isPending}
            saveLabel={
              editingCategory ? "Save Category" : "Create Category"
            }
          />
        </Modal>
      )}

      {/* =========================================
          SERVICE EDITOR
      ========================================== */}

      {serviceEditor && (
        <Modal
          title={editingService ? "Edit Service" : "Add Service"}
          subtitle="Manage the service card and all editable information used on its detail page."
          onClose={closeEditors}
        >
          <Field label="Practice area / category *">
            <select
              className={field}
              value={serviceForm.category_slug}
              onChange={(event) =>
                updateService("category_slug", event.target.value)
              }
            >
              <option value="">Select a category</option>

              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.letter}. {category.title}
                  {!category.enabled ? " (Hidden)" : ""}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Service title *">
              <input
                className={field}
                value={serviceForm.title}
                onChange={(event) => {
                  const value = event.target.value;

                  setServiceForm((previous) => ({
                    ...previous,
                    title: value,
                    slug: editingService
                      ? previous.slug
                      : slugify(value),
                  }));
                }}
                placeholder="e.g. Corporate Income Tax Consultancy"
              />
            </Field>

            <Field label="URL slug *">
              <input
                className={field}
                value={serviceForm.slug}
                onChange={(event) =>
                  updateService("slug", slugify(event.target.value))
                }
                placeholder="corporate-income-tax"
              />
            </Field>
          </div>

          <Field label="Short description *">
            <textarea
              className={field}
              rows={3}
              value={serviceForm.short_description}
              onChange={(event) =>
                updateService(
                  "short_description",
                  event.target.value
                )
              }
              placeholder="Shown on the service card and category overview page..."
            />
          </Field>

          <Field label="Full description">
            <textarea
              className={field}
              rows={6}
              value={serviceForm.full_description}
              onChange={(event) =>
                updateService(
                  "full_description",
                  event.target.value
                )
              }
              placeholder="Detailed description for the service detail page..."
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <LinesField
              label="Who needs this service?"
              value={serviceForm.who_needs}
              onChange={(value) =>
                updateService("who_needs", value)
              }
              placeholder="Companies"
            />

            <LinesField
              label="How we help"
              value={serviceForm.help_with}
              onChange={(value) =>
                updateService("help_with", value)
              }
              placeholder="Tax return preparation"
            />
          </div>

          <LinesField
            label="Documents that may be required"
            value={serviceForm.documents}
            onChange={(value) =>
              updateService("documents", value)
            }
            placeholder="Trade license"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Availability">
              <select
                className={field}
                value={serviceForm.availability}
                onChange={(event) =>
                  updateService("availability", event.target.value)
                }
              >
                {availabilityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Display order">
              <input
                type="number"
                className={field}
                value={serviceForm.display_order}
                onChange={(event) =>
                  updateService("display_order", event.target.value)
                }
              />
            </Field>
          </div>

          <PublishToggle
            checked={serviceForm.enabled}
            onChange={(value) =>
              updateService("enabled", value)
            }
          />

          <FormError value={errorText} />

          <ModalFooter
            onCancel={closeEditors}
            onSave={() => {
              setErrorText("");
              saveService.mutate();
            }}
            busy={saveService.isPending}
            saveLabel={
              editingService ? "Save Service" : "Create Service"
            }
          />
        </Modal>
      )}

      {/* =========================================
          DELETE CONFIRMATION
      ========================================== */}

      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h2 className="mt-4 text-lg font-semibold text-[#243653]">
              Delete this{" "}
              {deleteTarget.kind === "category"
                ? "practice area"
                : "service"}
              ?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Delete <strong>{deleteTarget.row.title}</strong>? This
              cannot be undone.
              {deleteTarget.kind === "category" &&
                " Categories with assigned services cannot be deleted. Reassign or delete those services first."}
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={remove.isPending}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm"
              >
                Cancel
              </button>

              <button
                onClick={() => remove.mutate()}
                disabled={remove.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm text-white disabled:opacity-60"
              >
                {remove.isPending && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// REUSABLE COMPONENTS
// --------------------------------------------------

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${
        active
          ? "border-[#B7792B] text-[#243653]"
          : "border-transparent text-slate-500 hover:text-slate-800"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function Status({ enabled }: { enabled: boolean }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
        enabled
          ? "bg-green-50 text-green-700"
          : "bg-slate-100 text-slate-500"
      }`}
    >
      {enabled ? "Published" : "Hidden"}
    </span>
  );
}

function Actions({
  enabled,
  busy,
  onToggle,
  onEdit,
  onDelete,
}: {
  enabled: boolean;
  busy: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-2 sm:justify-end">
      <button
        onClick={onToggle}
        disabled={busy}
        title={enabled ? "Hide" : "Publish"}
        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-[#B7792B] disabled:opacity-50"
      >
        {enabled ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>

      <button
        onClick={onEdit}
        title="Edit"
        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-[#B7792B]"
      >
        <Pencil size={16} />
      </button>

      <button
        onClick={onDelete}
        title="Delete"
        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

function Empty({
  title,
  text,
  onAdd,
}: {
  title: string;
  text: string;
  onAdd: () => void;
}) {
  return (
    <div className="flex flex-col items-center px-5 py-14 text-center">
      <BriefcaseBusiness size={28} className="text-slate-400" />

      <h3 className="mt-3 font-semibold text-[#243653]">{title}</h3>

      <p className="mt-1 text-sm text-slate-500">{text}</p>

      <button
        onClick={onAdd}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#243653] px-4 py-2 text-sm text-white"
      >
        <Plus size={16} />
        Add new
      </button>
    </div>
  );
}

function Field({
  label: name,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className={label}>{name}</label>
      {children}
    </div>
  );
}

function LinesField({
  label: name,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <Field label={name}>
      <textarea
        className={field}
        rows={4}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />

      <p className="mt-1 text-xs text-slate-400">
        One item per line.
      </p>
    </Field>
  );
}

function PublishToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-4">
      <span>
        <span className="block text-sm font-medium text-[#243653]">
          Publish on website
        </span>

        <span className="mt-1 block text-xs text-slate-500">
          Hidden items remain available in this dashboard.
        </span>
      </span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-[#243653]"
      />
    </label>
  );
}

function FormError({ value }: { value: string }) {
  return value ? (
    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      <AlertCircle size={17} className="mt-0.5 shrink-0" />
      <span>{value}</span>
    </div>
  ) : null;
}

function Modal({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
      <div className="my-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-semibold text-[#243653]">
              {title}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {subtitle}
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <div className="max-h-[72vh] space-y-5 overflow-y-auto p-5 sm:p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

function ModalFooter({
  onCancel,
  onSave,
  busy,
  saveLabel,
}: {
  onCancel: () => void;
  onSave: () => void;
  busy: boolean;
  saveLabel: string;
}) {
  return (
    <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
      <button
        onClick={onCancel}
        disabled={busy}
        className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600"
      >
        Cancel
      </button>

      <button
        onClick={onSave}
        disabled={busy}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#243653] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
      >
        {busy && <Loader2 size={16} className="animate-spin" />}
        {saveLabel}
      </button>
    </div>
  );
}

function SearchFilters({
  search,
  onSearch,
  statusFilter,
  onStatusChange,
  placeholder,
}: {
  search: string;
  onSearch: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={placeholder}
          className={`${field} pl-10`}
        />
      </div>

      <select
        value={statusFilter}
        onChange={(event) => onStatusChange(event.target.value)}
        className={`${field} sm:max-w-[170px]`}
      >
        <option value="all">All statuses</option>
        <option value="published">Published</option>
        <option value="hidden">Hidden</option>
      </select>
    </div>
  );
}

function availabilityLabel(value?: string | null) {
  return (
    availabilityOptions.find((option) => option.value === value)?.label ??
    value ??
    "Contact for availability"
  );
}
