
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const RATE_LIMIT = 5;
const WINDOW_SECONDS = 900;

async function createHash(value: string): Promise<string> {
  const encoder = new TextEncoder();

  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(value)
  );

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      {
        status: 405,
        headers: corsHeaders,
      }
    );
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY"
    );

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Server configuration missing");
    }

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    let body: { email?: unknown };

    try {
      body = await req.json();
    } catch {
      return Response.json(
        { error: "Invalid request" },
        {
          status: 400,
          headers: corsHeaders,
        }
      );
    }

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return Response.json(
        { error: "Invalid request" },
        {
          status: 400,
          headers: corsHeaders,
        }
      );
    }

    // Only record failed attempts for registered admins.
    const {
      data: isAdmin,
      error: adminCheckError,
    } = await supabase.rpc(
      "is_registered_admin_email",
      {
        p_email: email,
      }
    );

    if (adminCheckError) {
      console.error(
        "Admin email verification failed:",
        adminCheckError.message
      );

      throw new Error("Admin verification unavailable");
    }

    if (isAdmin !== true) {
      return Response.json(
        { message: "Request received" },
        {
          status: 200,
          headers: corsHeaders,
        }
      );
    }

    // Read the IP from the Cloudflare header.
    const ip = req.headers
      .get("cf-connecting-ip")
      ?.trim();

    if (
      !ip ||
      ip.length > 64 ||
      ip.includes(",")
    ) {
      return Response.json(
        { error: "Request could not be verified" },
        {
          status: 400,
          headers: corsHeaders,
        }
      );
    }

    // Generate independent email and IP hashes.
    const emailHash = await createHash(
      `email:${email}`
    );

    const ipHash = await createHash(
      `ip:${ip}`
    );

    // EMAIL RATE LIMIT
    const {
      data: emailAllowed,
      error: emailError,
    } = await supabase.rpc(
      "check_admin_login_rate_limit",
      {
        p_key_hash: emailHash,
        p_limit: RATE_LIMIT,
        p_window_seconds: WINDOW_SECONDS,
      }
    );

    if (emailError) {
      console.error(
        "Email rate limit check failed:",
        emailError.message
      );

      throw new Error("Email rate limit unavailable");
    }

    if (emailAllowed !== true) {
      return Response.json(
        { message: "Request received" },
        {
          status: 200,
          headers: corsHeaders,
        }
      );
    }

    // IP RATE LIMIT
    const {
      data: ipAllowed,
      error: ipError,
    } = await supabase.rpc(
      "check_admin_login_rate_limit",
      {
        p_key_hash: ipHash,
        p_limit: RATE_LIMIT,
        p_window_seconds: WINDOW_SECONDS,
      }
    );

    if (ipError) {
      console.error(
        "IP rate limit check failed:",
        ipError.message
      );

      throw new Error("IP rate limit unavailable");
    }

    if (ipAllowed !== true) {
      return Response.json(
        { message: "Request received" },
        {
          status: 200,
          headers: corsHeaders,
        }
      );
    }

    // Record the failed login. Never store passwords.
    const { error: insertError } = await supabase
      .from("admin_security_logs")
      .insert({
        event_type: "LOGIN_FAILED",
        email: email,
        description:
          "An unsuccessful sign-in attempt was recorded.",
      });

    if (insertError) {
      console.error(
        "Security log insert failed:",
        insertError.message
      );

      throw new Error("Could not record security event");
    }

    return Response.json(
      { message: "Request received" },
      {
        status: 200,
        headers: corsHeaders,
      }
    );

  } catch (error) {
    console.error(
      "Login failure logging error:",
      error
    );

    return Response.json(
      { error: "Unable to process request" },
      {
        status: 500,
        headers: corsHeaders,
      }
    );
  }
});
