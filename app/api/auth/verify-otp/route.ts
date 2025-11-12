import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Ensure this route is not statically generated
export const dynamic = 'force-dynamic';

// Initialize Supabase client with service role key
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { pvcNumber, otp } = body;

    if (!pvcNumber || !otp) {
      return NextResponse.json(
        { error: 'PVC number and OTP are required' },
        { status: 400 }
      );
    }

    // Verify OTP against your database
    const { data: voter, error: voterError } = await supabaseAdmin
      .from('voters')
      .select('*')
      .eq('pvc_number', pvcNumber.toString().trim())
      .eq('otp', otp.toString().trim())
      .single()
      .catch((error) => {
        console.error('Database error:', error);
        throw error;
      });

    if (voterError || !voter) {
      console.error('Voter not found or OTP mismatch:', voterError);
      return NextResponse.json(
        { error: 'Invalid OTP or PVC number' },
        { status: 401 }
      );
    }

    const email = `${voter.pvc_number}@vote-e-9ja.ng`;
    const password = otp; // Using OTP as password for simplicity

    // Check if user exists
    const { data: existingUser, error: existingUserError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    // If user doesn't exist, create them
    if (!existingUser || existingUserError?.code === 'PGRST116') {
      const { data: newUser, error: signUpError } = await supabaseAdmin.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: voter.name,
            pvc_number: voter.pvc_number,
            phone: voter.phone,
          },
          emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard`,
        },
      });

      if (signUpError) throw signUpError;
    }

    // Sign in the user
    const { data: signInData, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) throw signInError;

    return NextResponse.json({
      success: true,
      user: {
        id: signInData.user?.id,
        email: signInData.user?.email,
        name: voter.name,
      },
    });
  } catch (error) {
    console.error('Error in verify-otp:', error);
    return NextResponse.json(
      { error: 'An error occurred during authentication' },
      { status: 500 }
    );
  }
}
