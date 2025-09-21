import { createClient as createSupabaseClient } from "@supabase/supabase-js"

/**
 * Especially important if using Fluid compute: Don't put this client in a
 * global variable. Always create a new client within each function when using
 * it.
 */
export async function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co"
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"

  // If using placeholder values, return a mock client to avoid network errors
  if (supabaseUrl === "https://placeholder.supabase.co") {
    return createMockClient()
  }

  return createSupabaseClient(supabaseUrl, supabaseKey)
}

export async function createServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co"
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"

  // If using placeholder values, return a mock client to avoid network errors
  if (supabaseUrl === "https://placeholder.supabase.co") {
    return createMockClient()
  }

  return createSupabaseClient(supabaseUrl, supabaseKey)
}

function createMockClient() {
  return {
    auth: {
      getUser: async () => ({
        data: { user: null },
        error: { message: "Supabase not configured" },
      }),
      signInWithPassword: async () => ({
        data: { user: null },
        error: { message: "Supabase not configured" },
      }),
      signUp: async () => ({
        data: { user: null },
        error: { message: "Supabase not configured" },
      }),
      signOut: async () => ({
        error: null,
      }),
    },
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          single: async () => ({
            data: null,
            error: { message: "Supabase not configured" },
          }),
        }),
        limit: () => ({
          order: () => ({
            then: async () => ({
              data: [],
              error: { message: "Supabase not configured" },
            }),
          }),
        }),
      }),
      insert: () => ({
        select: async () => ({
          data: null,
          error: { message: "Supabase not configured" },
        }),
      }),
      update: () => ({
        eq: () => ({
          select: async () => ({
            data: null,
            error: { message: "Supabase not configured" },
          }),
        }),
      }),
      delete: () => ({
        eq: async () => ({
          data: null,
          error: { message: "Supabase not configured" },
        }),
      }),
    }),
  }
}
