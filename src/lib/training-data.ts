import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type TrainingProgram = {
  id: string;
  title: string;
  slug: string;
  description: string;
  audience: string;
  learning_objectives: string[];
  syllabus: string[];
  instructor: string;
  duration: string;
  fee: string;
  schedule: string;
  certificate: string;
  enrollment_url: string | null;
  display_order: number;
  enabled: boolean;
};

export type TrainingPageSettings = {
  id: number;
  student_journey: string[];
  cta_title: string;
  cta_text: string;
};

export const defaultStudentJourney = [
  "Enquire",
  "Register",
  "Confirm admission",
  "Start learning",
  "Complete course",
  "Certificate (if applicable)",
];

export const defaultTrainingPageSettings: TrainingPageSettings = {
  id: 1,
  student_journey: defaultStudentJourney,
  cta_title: "Interested in a course?",
  cta_text: "Send an enquiry and we will share the next available batch.",
};

export const publicTrainingProgramsQuery = queryOptions({
  queryKey: ["public-training-programs"],
  staleTime: 60_000,

  queryFn: async () => {
    const { data, error } = await supabase
      .from("training_programs")
      .select("*")
      .eq("enabled", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data ?? []) as TrainingProgram[];
  },
});

export const publicTrainingPageSettingsQuery = queryOptions({
  queryKey: ["public-training-page-settings"],
  staleTime: 60_000,

  queryFn: async () => {
    const { data, error } = await supabase
      .from("training_page_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) throw error;

    return (data as TrainingPageSettings | null)
      ?? defaultTrainingPageSettings;
  },
});

export const publicTrainingProgramQuery = (slug: string) =>
  queryOptions({
    queryKey: ["public-training-program", slug],
    staleTime: 60_000,
    queryFn: () => fetchPublicTrainingProgram(slug),
  });

export async function fetchPublicTrainingProgram(
  slug: string
): Promise<TrainingProgram | null> {
  const { data, error } = await supabase
    .from("training_programs")
    .select("*")
    .eq("slug", slug)
    .eq("enabled", true)
    .maybeSingle();

  if (error) throw error;

  return (data as TrainingProgram | null) ?? null;
}