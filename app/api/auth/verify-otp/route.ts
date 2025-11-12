import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

export async function POST(request: Request) {
  try {
    const { pvcNumber, otp } = await request.json();
    if (!pvcNumber || !otp)
      return NextResponse.json({ error: 'PVC number and OTP are required' }, { status: 400 });

    // Validate voter
    const { data: voter, error: voterError } = await supabaseAdmin
      .from('voters')
      .select('*')
      .eq('pvc_number', pvcNumber.trim())
      .eq('otp', otp.trim())
      .single();

    if (voterError || !voter)
      return NextResponse.json({ error: 'Invalid OTP or PVC number' }, { status: 401 });

    const email = `${voter.pvc_number}@vote-e-9ja.ng`;
    const password = crypto.createHash('sha256').update(otp + process.env.SECRET_SALT!).digest('hex');

    // Ensure user exists
    const { data: existingUser } = await supabaseAdmin.from('users').select('*').eq('email', email).single();
    if (!existingUser) {
      const { error: signUpError } = await supabaseAdmin.auth.signUp({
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

    // Sign in
    const { data: signInData, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) throw signInError;

    // Invalidate OTP
    await supabaseAdmin.from('voters').update({ otp: null, otp_verified_at: new Date().toISOString() }).eq('pvc_number', pvcNumber);

    return NextResponse.json({
      success: true,
      user: signInData.user,
      session: signInData.session,
    });
  } catch (error: any) {
    console.error('Error in verify-otp:', { message: error.message });
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
