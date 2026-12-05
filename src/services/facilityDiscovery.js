
import { supabase } from "../supabaseClient";

export async function discoverFacilities(
  location,
  facilityType,
  radius = 10
) {
  const { data, error } = await supabase.functions.invoke(
    "facility-discovery",
    {
      body: {
        location: location.trim(),
        facilityType: facilityType || "",
        radius: Number(radius),
      },
    }
  );

  if (error) {
    throw new Error(error.message || "Facility search failed.");
  }

  return data;
}
