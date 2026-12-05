
import { supabase } from "../supabaseClient";

export async function discoverSocialWorkers({
  language = "",
  gender = "",
  availability = "",
} = {}) {
  let query = supabase
    .from("social_workers")
    .select(`
      id,
      name,
      phone,
      address,
      gender,
      description,
      availability,
      worker_languages (
        language
      )
    `)
    .eq("is_active", true)
    .order("name");

  if (gender) {
    query = query.eq("gender", gender);
  }

  if (availability) {
    query = query.eq("availability", availability);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message || "Social worker search failed.");
  }

  const workers = data || [];

  if (!language.trim()) {
    return workers;
  }

  const searchLanguage = language.trim().toLowerCase();

  return workers.filter((worker) =>
    (worker.worker_languages || []).some(
      (item) =>
        item.language?.toLowerCase() === searchLanguage
    )
  );
}
