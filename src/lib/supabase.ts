import { createClient } from '@supabase/supabase-js';

// Use fallback values for demo purposes when environment variables are not available
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://demo.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-key';

// Create a mock client if real credentials aren't available
const createSupabaseClient = () => {
  if (supabaseUrl === 'https://demo.supabase.co' || supabaseAnonKey === 'demo-key') {
    // Return a mock client for demo purposes
    return {
      auth: {
        signInWithPassword: () => Promise.resolve({ data: null, error: { message: 'Demo mode - Supabase not configured' } }),
        signUp: () => Promise.resolve({ data: null, error: { message: 'Demo mode - Supabase not configured' } }),
        signOut: () => Promise.resolve({ error: null }),
        updateUser: () => Promise.resolve({ data: null, error: { message: 'Demo mode - Supabase not configured' } }),
        getSession: () => Promise.resolve({ data: { session: null }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
      },
      from: () => ({
        select: () => ({
          eq: () => ({
            single: () => Promise.resolve({ data: null, error: { message: 'Demo mode - Supabase not configured' } }),
            order: () => Promise.resolve({ data: [], error: null })
          }),
          order: () => Promise.resolve({ data: [], error: null })
        }),
        insert: () => ({
          select: () => ({
            single: () => Promise.resolve({ data: null, error: { message: 'Demo mode - Supabase not configured' } })
          })
        }),
        update: () => ({
          eq: () => Promise.resolve({ error: { message: 'Demo mode - Supabase not configured' } })
        }),
        delete: () => ({
          eq: () => Promise.resolve({ error: { message: 'Demo mode - Supabase not configured' } })
        })
      }),
      storage: {
        from: () => ({
          upload: () => Promise.resolve({ error: { message: 'Demo mode - Supabase not configured' } }),
          getPublicUrl: () => ({ data: { publicUrl: '' } }),
          remove: () => Promise.resolve({ error: { message: 'Demo mode - Supabase not configured' } })
        })
      }
    };
  }

  return createClient(supabaseUrl, supabaseAnonKey, { 
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce'
    },
    global: {
      headers: {
        'X-Client-Info': 'supabase-js-web',
        'X-Supabase-Client': 'supabase-js/2.39.7'
      }
    },
    db: {
      schema: 'public'
    }
  });
};

export const supabase = createSupabaseClient();