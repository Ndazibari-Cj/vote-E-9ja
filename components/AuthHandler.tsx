'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getSupabaseClient } from '@/lib/supabase';

// List of public paths that don't require authentication
const publicPaths = ['/login', '/'];

// This component handles authentication state and redirects
export default function AuthHandler() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Skip auth check for public paths
    if (publicPaths.includes(pathname)) {
      return;
    }

    const supabase = getSupabaseClient();
    let mounted = true;

    // Check current session
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        
        // If there's an error or no session, redirect to login
        if (error || !session) {
          if (mounted) {
            router.push('/login');
          }
          return;
        }
      } catch (error) {
        console.error('Error checking session:', error);
        if (mounted) {
          router.push('/login');
        }
      }
    };

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event) => {
        if (event === 'SIGNED_OUT' && mounted) {
          localStorage.removeItem('voterData');
          router.push('/login');
        }
      }
    );

    // Initial session check
    checkSession();

    // Clean up on unmount
    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [router, pathname]);

  return null;
}
