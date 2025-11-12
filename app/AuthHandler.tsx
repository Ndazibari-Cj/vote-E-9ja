'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export default function AuthHandler() {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClientComponentClient();

  // Handle auth state changes
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // If user is not authenticated and not on login page, redirect to login
      if (!session && !pathname.startsWith('/login')) {
        router.push('/login');
      }
      // If user is authenticated and on login page, redirect to dashboard
      else if (session && pathname === '/login') {
        router.push('/dashboard');
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [pathname, router, supabase.auth]);

  return null;
}
