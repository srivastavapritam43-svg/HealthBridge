
import { supabase } from "../supabaseClient";

export async function discoverPharmacies(location, radius = 10) {
  const { data, error } = await supabase.functions.invoke(
    "pharmacy-discovery",
    {
      body: {
        location: location.trim(),
        radius: Number(radius),
      },
    }
  );

  if (error) {
    throw new Error(error.message || "Pharmacy search failed.");
  }

  return data;
}
