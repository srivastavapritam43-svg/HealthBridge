import { supabase } from "./supabaseClient";

export async function testSupabaseConnection() {
  const { data, error } = await supabase
    .from("doctors")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Supabase connection error:", error.message);
    return;
  }

  console.log("Supabase connected successfully!", data);
}