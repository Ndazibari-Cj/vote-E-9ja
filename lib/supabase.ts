import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';
import type { 
  Candidate, 
  Election, 
  ElectionStatus, 
  ElectionWithCandidates 
} from '@/types/election';

// Check if we're in the browser environment
declare global {
  interface Window {
    __SUPABASE_CLIENT__?: ReturnType<typeof createClient<Database>>;
  }
}

const isBrowser = typeof window !== 'undefined';

// Initialize a single Supabase client for the browser
export const getSupabaseClient = () => {
  // Only create the client once in the browser
  if (!isBrowser) {
    throw new Error('Supabase client should only be called on the client side');
  }

  // Return existing client if it exists on the window object
  if (window.__SUPABASE_CLIENT__) {
    return window.__SUPABASE_CLIENT__;
  }

  // Create new client if it doesn't exist
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  const client = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storage: window.localStorage,
      flowType: 'pkce',
    },
  });

  // Store the client on the window object to ensure a single instance
  window.__SUPABASE_CLIENT__ = client;
  return client;
};

// For backward compatibility
export const supabase = isBrowser ? getSupabaseClient() : null as any;

// Re-export types
export type { Candidate, Election, ElectionStatus, ElectionWithCandidates };

// Helper function to check if user is admin
export const isUserAdmin = async (): Promise<boolean> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    
    const { data, error } = await supabase
      .rpc('is_admin')
      .single();

    return !error && data;
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};