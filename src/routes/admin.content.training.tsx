
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/content/training")({
  component: TrainingPage,
});

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-[#B7792B] focus:ring-2 focus:ring-[#B7792B]/10";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#243653] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1b2940] disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-60";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type TrainingProgram = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  audience: string | null;
  learning_objectives: string[] | null;
  syllabus: string[] | null;
  instructor: string | null;
  duration: string | null;
  fee: string | null;
  schedule: string | null;
  certificate: string | null;
  enrollment_url: string | null;
  display_order: number;
  enabled: boolean;
  created_at: string;
  updated_at: string;
};

type TrainingPageSettings = {
  id: number;
  student_journey: string[];
  cta_title: string;
  cta_text: string;
  updated_at: string;
};

type ProgramForm = {
  title: string;
  slug: string;
  description: string;
  audience: string;
  learning_objectives: string;
  syllabus: string;
  instructor: string;
  duration: string;
  fee: string;
  schedule: string;
  certificate: string;
  enrollment_url: string;
  display_order: string;
  enabled: boolean;
};

// --------------------------------------------------
// DEFAULT VALUES
// --------------------------------------------------

const emptyProgramForm: ProgramForm = {
  title: "",
  slug: "",
  description: "",
  audience: "",
  learning_objectives: "",
  syllabus: "",
  instructor: "",
  duration: "",
  fee: "",
  schedule: "",
  certificate: "",
  enrollment_url: "",
  display_order: "0",
  enabled: true,
};

const defaultJourney = [
  "Enquire",
  "Register",
  "Confirm admission",
  "Start learning",
  "Complete course",
  "Certificate (if applicable)",
];

const emptySettings: TrainingPageSettings = {
  id: 1,
  student_journey: defaultJourney,
  cta_title: "Interested in a course?",
  cta_text:
    "Send an enquiry and we will share the next available batch.",
  updated_at: "",
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const linesToArray = (value: string) =>
  value
    .split("\n")
    .map((v) => v.trim())
    .filter(Boolean);

const arrayToLines = (value: string[] | null | undefined) =>
  Array.isArray(value) ? value.join("\n") : "";

const validHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

// --------------------------------------------------
// MAIN PAGE
// --------------------------------------------------

function TrainingPage() {
  const queryClient = useQueryClient();

  // -----------------------------------------------
  // INVALIDATE QUERIES
  // -----------------------------------------------

  const invalidateTraining = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["admin-training-programs"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["admin-training-page-settings"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["public-training-programs"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["public-training-page-settings"],
      }),
    ]);
  };

  // -----------------------------------------------
  // STATE
  // -----------------------------------------------

  const [activeTab, setActiveTab] = useState<
    "programs" | "journey"
  >("programs");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showProgramEditor, setShowProgramEditor] = useState(false);
  const [editingProgram, setEditingProgram] =
    useState<TrainingProgram | null>(null);

  const [programForm, setProgramForm] =
    useState<ProgramForm>(emptyProgramForm);

  const [journeyDraft, setJourneyDraft] = useState("");
  const [ctaTitle, setCtaTitle] = useState(emptySettings.cta_title);
  const [ctaText, setCtaText] = useState(emptySettings.cta_text);

  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  // -----------------------------------------------
  // QUERIES
  // -----------------------------------------------

  const programsQuery = useQuery({
    queryKey: ["admin-training-programs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("training_programs")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) throw error;

      return (data ?? []) as TrainingProgram[];
    },
  });

  const settingsQuery = useQuery({
    queryKey: ["admin-training-page-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("training_page_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) throw error;

      return (data as TrainingPageSettings | null) ?? emptySettings;
    },
  });

  // -----------------------------------------------
  // DERIVED DATA
  // -----------------------------------------------

  const programs = programsQuery.data ?? [];
  const settings = settingsQuery.data ?? emptySettings;

  const publishedPrograms = programs.filter(
    (program) => program.enabled
  ).length;

  const filteredPrograms = programs.filter((program) => {
    const query = search.toLowerCase();

    const matchesSearch = [
      program.title,
      program.slug,
      program.description ?? "",
      program.audience ?? "",
    ].some((value) => value.toLowerCase().includes(query));

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "published" && program.enabled) ||
      (statusFilter === "hidden" && !program.enabled);

    return matchesSearch && matchesStatus;
  });

  const isLoading =
    programsQuery.isLoading || settingsQuery.isLoading;

  const hasError =
    programsQuery.isError || settingsQuery.isError;

  // -----------------------------------------------
  // COURSE EDITOR HELPERS
  // -----------------------------------------------

  const resetProgramEditor = () => {
    setShowProgramEditor(false);
    setEditingProgram(null);
    setProgramForm(emptyProgramForm);
    setFormError("");
  };

  const openNewProgram = () => {
    setEditingProgram(null);
    setProgramForm(emptyProgramForm);
    setFormError("");
    setShowProgramEditor(true);
  };

  const openEditProgram = (program: TrainingProgram) => {
    setEditingProgram(program);

    setProgramForm({
      title: program.title,
      slug: program.slug,
      description: program.description ?? "",
      audience: program.audience ?? "",
      learning_objectives: arrayToLines(
        program.learning_objectives
      ),
      syllabus: arrayToLines(program.syllabus),
      instructor: program.instructor ?? "",
      duration: program.duration ?? "",
      fee: program.fee ?? "",
      schedule: program.schedule ?? "",
      certificate: program.certificate ?? "",
      enrollment_url: program.enrollment_url ?? "",
      display_order: String(program.display_order ?? 0),
      enabled: program.enabled,
    });

    setFormError("");
    setShowProgramEditor(true);
  };

  // -----------------------------------------------
  // SAVE COURSE
  // -----------------------------------------------

  const saveProgramMutation = useMutation({
    mutationFn: async () => {
      const title = programForm.title.trim();
      const slug = slugify(programForm.slug || programForm.title);

      if (!title || !slug) {
        throw new Error(
          "Enter a course title and valid URL slug."
        );
      }

      const enrollmentUrl = programForm.enrollment_url.trim();

      if (enrollmentUrl && !validHttpUrl(enrollmentUrl)) {
        throw new Error("Enter a valid enrolment URL.");
      }

      const displayOrder = Number(programForm.display_order);

      if (
        !Number.isInteger(displayOrder) ||
        displayOrder < 0
      ) {
        throw new Error(
          "Display order must be a non-negative whole number."
        );
      }

      const payload = {
        title,
        slug,
        description: programForm.description.trim(),
        audience: programForm.audience.trim(),
        learning_objectives: linesToArray(
          programForm.learning_objectives
        ),
        syllabus: linesToArray(programForm.syllabus),
        instructor: programForm.instructor.trim(),
        duration: programForm.duration.trim(),
        fee: programForm.fee.trim(),
        schedule: programForm.schedule.trim(),
        certificate: programForm.certificate.trim(),
        enrollment_url: enrollmentUrl || null,
        display_order: displayOrder,
        enabled: programForm.enabled,
        updated_at: new Date().toISOString(),
      };

      const result = editingProgram
        ? await supabase
            .from("training_programs")
            .update(payload)
            .eq("id", editingProgram.id)
        : await supabase
            .from("training_programs")
            .insert(payload);

      if (result.error) throw result.error;
    },

    onSuccess: async () => {
      await invalidateTraining();

      setNotice(
        editingProgram
          ? "Course updated successfully."
          : "Course created successfully."
      );

      resetProgramEditor();
    },

    onError: (error: Error) => {
      setFormError(error.message);
    },
  });

  // -----------------------------------------------
  // PUBLISH / HIDE COURSE
  // -----------------------------------------------

  const toggleProgramMutation = useMutation({
    mutationFn: async (program: TrainingProgram) => {
      const { error } = await supabase
        .from("training_programs")
        .update({
          enabled: !program.enabled,
          updated_at: new Date().toISOString(),
        })
        .eq("id", program.id);

      if (error) throw error;
    },

    onSuccess: async () => {
      await invalidateTraining();
      setNotice("Course visibility updated successfully.");
    },

    onError: (error: Error) => {
      setNotice(error.message);
    },
  });

  // -----------------------------------------------
  // DELETE COURSE
  // -----------------------------------------------

  const deleteProgramMutation = useMutation({
    mutationFn: async (program: TrainingProgram) => {
      const { error } = await supabase
        .from("training_programs")
        .delete()
        .eq("id", program.id);

      if (error) throw error;
    },

    onSuccess: async () => {
      await invalidateTraining();
      setNotice("Course deleted successfully.");
    },

    onError: (error: Error) => {
      setNotice(error.message);
    },
  });

  // -----------------------------------------------
  // SAVE JOURNEY AND CTA
  // -----------------------------------------------

  const saveSettingsMutation = useMutation({
    mutationFn: async () => {
      const journey = linesToArray(journeyDraft);

      if (journey.length === 0) {
        throw new Error(
          "Add at least one student journey step."
        );
      }

      if (!ctaTitle.trim() || !ctaText.trim()) {
        throw new Error(
          "CTA title and description are required."
        );
      }

      const { error } = await supabase
        .from("training_page_settings")
        .upsert(
          {
            id: 1,
            student_journey: journey,
            cta_title: ctaTitle.trim(),
            cta_text: ctaText.trim(),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        );

      if (error) throw error;
    },

    onSuccess: async () => {
      await invalidateTraining();
      setNotice("Training page sections updated successfully.");
    },

    onError: (error: Error) => {
      setNotice(error.message);
    },
  });

  // -----------------------------------------------
  // TAB SWITCHING
  // -----------------------------------------------

  const changeTab = (tab: "programs" | "journey") => {
    setActiveTab(tab);
    setSearch("");
    setStatusFilter("all");
    setNotice("");

    if (tab === "journey") {
      setJourneyDraft(
        arrayToLines(settings.student_journey)
      );
      setCtaTitle(settings.cta_title);
      setCtaText(settings.cta_text);
    }
  };

  // -----------------------------------------------
  // PAGE
  // -----------------------------------------------

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#B7792B]">
            <GraduationCap size={17} />
            <span>Website Content</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#243653] sm:text-3xl">
            Training & Courses
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Manage the public course catalogue, course detail pages,
            student journey and enrolment call-to-action.
          </p>
        </div>

        {activeTab === "programs" && (
          <button
            type="button"
            onClick={openNewProgram}
            className={primaryButton}
          >
            <Plus size={17} />
            Add Course
          </button>
        )}
      </div>

      {/* NOTICE */}

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          <div className="flex items-center gap-2">
            <CheckCircle2
              size={17}
              className="shrink-0 text-green-600"
            />
            <span>{notice}</span>
          </div>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notice"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* COURSE STATISTICS */}

      <div className="grid grid-cols-2 gap-3">
        {[
          {
            label: "Total Courses",
            value: programs.length,
            icon: GraduationCap,
          },
          {
            label: "Published Courses",
            value: publishedPrograms,
            icon: Eye,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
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

      <div className="flex flex-wrap gap-2 border-b border-slate-200">
        {(
          [
            ["programs", GraduationCap, "Courses", programs.length],
            ["journey", Users, "Student Journey & CTA", null],
          ] as const
        ).map(([tab, Icon, title, count]) => (
          <button
            key={tab}
            type="button"
            disabled={isLoading}
            onClick={() => changeTab(tab)}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
              activeTab === tab
                ? "border-[#B7792B] text-[#243653]"
                : "border-transparent text-slate-500 hover:text-[#243653]"
            }`}
          >
            <Icon size={17} />
            {title}

            {count !== null && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* LOADING */}

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading training content...
        </div>
      ) : hasError ? (
        /* ERROR */

        <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
          <AlertCircle
            className="mx-auto text-red-500"
            size={28}
          />

          <h2 className="mt-3 font-semibold text-[#243653]">
            Unable to load training content
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {programsQuery.error?.message ||
              settingsQuery.error?.message}
          </p>

          <button
            type="button"
            onClick={() => {
              programsQuery.refetch();
              settingsQuery.refetch();
            }}
            className={`${secondaryButton} mt-4`}
          >
            Try again
          </button>
        </div>
      ) : activeTab === "journey" ? (
        /* -----------------------------------------
           STUDENT JOURNEY & CTA EDITOR
        ------------------------------------------ */

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="max-w-3xl">
            <h2 className="text-lg font-semibold text-[#243653]">
              Training page sections
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Edit the student journey and the call-to-action
              shown below the course catalogue on the public
              Training page.
            </p>
          </div>

          <div className="mt-6 space-y-5">
            {/* JOURNEY STEPS */}

            <div>
              <label className={labelClass}>
                Student journey steps
              </label>

              <textarea
                rows={7}
                value={journeyDraft}
                onChange={(e) =>
                  setJourneyDraft(e.target.value)
                }
                className={inputClass}
                placeholder="Enter one step per line"
              />

              <p className="mt-1 text-xs text-slate-400">
                One step per line. The public page numbers each
                step automatically.
              </p>
            </div>

            {/* CTA FIELDS */}

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>
                  CTA heading
                </label>

                <input
                  value={ctaTitle}
                  onChange={(e) => setCtaTitle(e.target.value)}
                  className={inputClass}
                  placeholder="Interested in a course?"
                />
              </div>

              <div>
                <label className={labelClass}>
                  CTA description
                </label>

                <textarea
                  rows={3}
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  className={inputClass}
                  placeholder="Send an enquiry..."
                />
              </div>
            </div>

            {/* PREVIEW */}

            <div className="rounded-lg bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Preview · Student journey
              </p>

              <ol className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {linesToArray(journeyDraft).map(
                  (step, index) => (
                    <li
                      key={`${step}-${index}`}
                      className="border-t-2 border-[#B7792B] pt-2"
                    >
                      <span className="font-serif text-xl text-[#B7792B]">
                        {index + 1}
                      </span>

                      <p className="mt-1 text-sm font-medium text-[#243653]">
                        {step}
                      </p>
                    </li>
                  )
                )}
              </ol>

              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="font-semibold text-[#243653]">
                  {ctaTitle}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {ctaText}
                </p>
              </div>
            </div>

            {/* SAVE SETTINGS */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <p className="text-xs text-slate-400">
                These settings are stored separately from
                individual course records.
              </p>

              <button
                type="button"
                onClick={() => saveSettingsMutation.mutate()}
                disabled={saveSettingsMutation.isPending}
                className={primaryButton}
              >
                {saveSettingsMutation.isPending && (
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                )}
                Save page sections
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* -----------------------------------------
           COURSE CATALOGUE
        ------------------------------------------ */

        <div className="space-y-4">
          {/* SEARCH AND FILTER */}

          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses by title, slug or audience..."
                className={`${inputClass} pl-10`}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`${inputClass} sm:w-44`}
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>

          {/* COURSE LIST */}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-semibold text-[#243653]">
                Public course catalogue
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {filteredPrograms.length} course
                {filteredPrograms.length === 1 ? "" : "s"} found
                · Course cards link to their detail pages.
              </p>
            </div>

            {filteredPrograms.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <GraduationCap
                  size={30}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-3 font-semibold text-[#243653]">
                  No courses found
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Add a course or adjust your search and filters.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredPrograms.map((program) => (
                  <article
                    key={program.id}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5"
                  >
                    {/* COURSE ICON */}

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#243653]/5 text-[#243653]">
                      <GraduationCap size={23} />
                    </div>

                    {/* COURSE INFORMATION */}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-[#243653]">
                          {program.title}
                        </h3>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            program.enabled
                              ? "bg-green-50 text-green-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {program.enabled ? "Published" : "Hidden"}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-slate-400">
                        /training/{program.slug}
                      </p>

                      <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                        {program.description ||
                          "No course overview provided."}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">
                        {program.audience && (
                          <span className="inline-flex items-center gap-1">
                            <Users size={13} />
                            {program.audience}
                          </span>
                        )}

                        {program.duration && (
                          <span className="inline-flex items-center gap-1">
                            <Clock size={13} />
                            {program.duration}
                          </span>
                        )}

                        {program.schedule && (
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays size={13} />
                            {program.schedule}
                          </span>
                        )}

                        {program.fee && (
                          <span>Fee: {program.fee}</span>
                        )}

                        <span>
                          {program.learning_objectives?.length ?? 0}{" "}
                          objectives
                        </span>

                        <span>
                          {program.syllabus?.length ?? 0} syllabus
                          modules
                        </span>
                      </div>
                    </div>

                    {/* COURSE ACTIONS */}

                    <div className="flex items-center gap-2">
                      <a
                        href={`/training/${program.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Preview course"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-[#B7792B]"
                      >
                        <ExternalLink size={16} />
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          toggleProgramMutation.mutate(program)
                        }
                        disabled={toggleProgramMutation.isPending}
                        title={
                          program.enabled
                            ? "Hide course"
                            : "Publish course"
                        }
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-[#B7792B] disabled:opacity-50"
                      >
                        {program.enabled ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditProgram(program)}
                        title="Edit course"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-[#B7792B]"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Are you sure you want to delete "${program.title}"? This action cannot be undone.`
                            )
                          ) {
                            deleteProgramMutation.mutate(program);
                          }
                        }}
                        disabled={deleteProgramMutation.isPending}
                        title="Delete course"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* -------------------------------------------
          COURSE CREATE / EDIT MODAL
      -------------------------------------------- */}

      {showProgramEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
            {/* MODAL HEADER */}

            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-[#243653]">
                  {editingProgram ? "Edit Course" : "Add Course"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  These fields power the public course card and its
                  detail page.
                </p>
              </div>

              <button
                type="button"
                onClick={resetProgramEditor}
                disabled={saveProgramMutation.isPending}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close course editor"
              >
                <X size={19} />
              </button>
            </div>

            {/* MODAL FORM */}

            <div className="max-h-[72vh] space-y-5 overflow-y-auto p-5 sm:p-6">
              {/* TITLE AND SLUG */}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Course title *
                  </label>

                  <input
                    value={programForm.title}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        title: e.target.value,
                        slug: editingProgram
                          ? prev.slug
                          : slugify(e.target.value),
                      }))
                    }
                    className={inputClass}
                    placeholder="Professional Taxation Training"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    URL slug *
                  </label>

                  <input
                    value={programForm.slug}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        slug: slugify(e.target.value),
                      }))
                    }
                    className={inputClass}
                    placeholder="professional-taxation"
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    Public URL: /training/
                    {programForm.slug || "course-slug"}
                  </p>
                </div>
              </div>

              {/* DESCRIPTION */}

              <div>
                <label className={labelClass}>
                  Course overview
                </label>

                <textarea
                  rows={3}
                  value={programForm.description}
                  onChange={(e) =>
                    setProgramForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className={inputClass}
                  placeholder="A short description shown on the course card and detail page."
                />
              </div>

              {/* AUDIENCE */}

              <div>
                <label className={labelClass}>
                  Who should join?
                </label>

                <textarea
                  rows={2}
                  value={programForm.audience}
                  onChange={(e) =>
                    setProgramForm((prev) => ({
                      ...prev,
                      audience: e.target.value,
                    }))
                  }
                  className={inputClass}
                  placeholder="Accountants, finance staff and students"
                />
              </div>

              {/* OBJECTIVES AND SYLLABUS */}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Learning objectives
                  </label>

                  <textarea
                    rows={5}
                    value={programForm.learning_objectives}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        learning_objectives: e.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="One objective per line"
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    One objective per line.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>
                    Syllabus / modules
                  </label>

                  <textarea
                    rows={5}
                    value={programForm.syllabus}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        syllabus: e.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder={
                      "Overview of the tax system\nHeads of income\nTax computation"
                    }
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    One module per line; order is preserved.
                  </p>
                </div>
              </div>

              {/* COURSE DETAILS */}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Instructor
                  </label>

                  <input
                    value={programForm.instructor}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        instructor: e.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="Instructor name / profile"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Duration
                  </label>

                  <input
                    value={programForm.duration}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        duration: e.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="e.g. 6 weeks"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Class schedule
                  </label>

                  <input
                    value={programForm.schedule}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        schedule: e.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="e.g. Friday and Saturday"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Course fee
                  </label>

                  <input
                    value={programForm.fee}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        fee: e.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="Enter confirmed fee or leave blank"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Certificate information
                  </label>

                  <input
                    value={programForm.certificate}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        certificate: e.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="e.g. Certificate on completion"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Enrollment URL
                  </label>

                  <input
                    type="url"
                    value={programForm.enrollment_url}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        enrollment_url: e.target.value,
                      }))
                    }
                    className={inputClass}
                    placeholder="https://..."
                  />
                </div>
              </div>

              {/* DISPLAY ORDER AND PUBLISH */}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Display order
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={programForm.display_order}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        display_order: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-4">
                  <span>
                    <span className="block text-sm font-medium text-[#243653]">
                      Publish course
                    </span>

                    <span className="mt-1 block text-xs text-slate-500">
                      Visible to public visitors when enabled.
                    </span>
                  </span>

                  <input
                    type="checkbox"
                    checked={programForm.enabled}
                    onChange={(e) =>
                      setProgramForm((prev) => ({
                        ...prev,
                        enabled: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#243653]"
                  />
                </label>
              </div>

              {/* FORM ERROR */}

              {formError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0"
                  />
                  <span>{formError}</span>
                </div>
              )}
            </div>

            {/* MODAL FOOTER */}

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={resetProgramEditor}
                disabled={saveProgramMutation.isPending}
                className={secondaryButton}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => {
                  setFormError("");
                  saveProgramMutation.mutate();
                }}
                disabled={saveProgramMutation.isPending}
                className={primaryButton}
              >
                {saveProgramMutation.isPending && (
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                )}

                {editingProgram
                  ? "Save Changes"
                  : "Create Course"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
