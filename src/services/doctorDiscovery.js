
import { supabase } from "../supabaseClient";

export async function discoverDoctors(location, specialty, radius = 10) {
  const { data, error } = await supabase.functions.invoke(
    "doctor-discovery",
    {
      body: {
        location: location.trim(),
        specialty: specialty || "",
        radius: Number(radius),
      },
    }
  );

  if (error) {
    throw new Error(error.message || "Doctor discovery failed.");
  }

  return data;
}
