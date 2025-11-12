'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { Vote, Shield, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import Button from '@/components/Button';
import type { Database } from '@/types/database.types';

type Voter = Database['public']['Tables']['voters']['Row'];

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClientComponentClient<Database>();
  const [step, setStep] = useState<'pvc' | 'otp'>('pvc');
  const [pvcNumber, setPvcNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  interface VoterData {
    id: string;
    name: string;
    pvc_number: string;
    phone: string;
    otp: string;
  }

  const [voterData, setVoterData] = useState<VoterData | null>(null);

  const handlePvcSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // First check if the voter exists
      const { data: voterData, error: voterError } = await supabase
        .from('voters')
        .select('*')
        .eq('pvc_number', pvcNumber.trim())
        .single();
        
      if (voterError) {
        if (voterError.code === 'PGRST116') { // No rows returned
          throw new Error('Voter not found');
        }
        throw voterError;
      }
      
      if (!voterData) {
        throw new Error('Voter data is empty');
      }

      // Map to our VoterData interface
      const voter: VoterData = {
        id: voterData.id,
        name: voterData.name ?? '',
        pvc_number: voterData.pvc_number,
        phone: voterData.phone ?? '+2348012345678', // Default for demo
        otp: '123456' // Default OTP for development
      };
      
      // In production, you would send the OTP via SMS/Email here
      // For demo purposes, we'll just log it
      console.log(`OTP for ${voter.pvc_number}: ${voter.otp}`);
      
      setVoterData(voter);
      toast.success(`OTP sent to ${voter.phone}`);
      setStep('otp');
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!voterData) {
        throw new Error('Session expired. Please start over.');
      }

      // Verify OTP against the database
      const { data: voter, error: otpError } = await supabase
        .from('voters')
        .select('*')
        .eq('pvc_number', voterData.pvc_number)
        .eq('otp', otp.trim())
        .single();

      if (otpError || !voter) {
        console.error('OTP verification failed:', otpError);
        throw new Error('Invalid OTP. Please try again.');
      }

      // Prepare voter data
      const voterInfo = {
        id: voter.id,
        name: voter.name,
        pvc_number: voter.pvc_number,
        phone: voter.phone,
        email: `${voter.pvc_number}@vote-e-9ja.ng`
      };

      try {
        // Try to sign in first
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: voterInfo.email,
          password: otp.trim(),
        });

        if (signInError) {
          // If user doesn't exist, create them
          if (signInError.message.includes('Invalid login credentials')) {
            // Sign up the user
            const { error: signUpError } = await supabase.auth.signUp({
              email: voterInfo.email,
              password: otp.trim(),
              options: {
                data: {
                  ...voterInfo,
                  user_metadata: voterInfo
                },
                emailRedirectTo: `${window.location.origin}/dashboard`
              },
            });

            if (signUpError) throw signUpError;
            
            // Sign in after successful signup
            const { error: signInAfterSignUpError } = await supabase.auth.signInWithPassword({
              email: voterInfo.email,
              password: otp.trim(),
            });

            if (signInAfterSignUpError) throw signInAfterSignUpError;
          } else {
            throw signInError;
          }
        }

        // Store voter data in local storage after successful auth
        localStorage.setItem('voterData', JSON.stringify(voterInfo));
        
        // Show success message
        toast.success('OTP verified successfully!');
        
        // Add a small delay for better UX
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Redirect to dashboard on successful verification
        window.location.href = '/dashboard';
        
      } catch (authError) {
        console.error('Authentication error:', authError);
        throw new Error('Authentication failed. Please try again.');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred during verification';
      setError(errorMessage);
      console.error('OTP verification error:', err);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#003366] to-[#004488] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#FFD700] rounded-full mb-4">
            <Vote className="w-8 h-8 text-[#003366]" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">vote-E-9ja</h1>
          <p className="text-blue-200">Secure Blockchain-Powered Elections</p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8">
          {step === 'pvc' ? (
            <>
              <div className="flex items-center gap-2 mb-6">
                <Shield className="w-5 h-5 text-[#003366]" />
                <h2 className="text-2xl font-bold text-[#003366]">Voter Login</h2>
              </div>

              <form onSubmit={handlePvcSubmit}>
                <div className="mb-4">
                  <label htmlFor="pvc" className="block text-sm font-medium text-gray-700 mb-2">
                    PVC Number
                  </label>
                  <input
                    id="pvc"
                    type="text"
                    value={pvcNumber}
                    onChange={(e) => setPvcNumber(e.target.value)}
                    placeholder="Enter your PVC number"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#003366] focus:border-transparent"
                    required
                  />
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? 'Verifying...' : 'Send OTP'}
                </Button>
              </form>

              <div className="mt-6 p-4 bg-blue-50 rounded-md">
                <p className="text-sm text-blue-800 font-semibold mb-2">Demo Credentials:</p>
                <p className="text-xs text-blue-700">Use any valid PVC number and OTP from your database</p>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-6">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <h2 className="text-2xl font-bold text-[#003366]">Enter OTP</h2>
              </div>

              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
                <p className="text-sm text-green-800">
                  {voterData?.phone ? `OTP sent to ${voterData.phone}` : 'OTP verification in progress...'}
                </p>
              </div>

              <form onSubmit={handleOtpSubmit}>
                <div className="mb-4">
                  <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                    One-Time Password
                  </label>
                  <input
                    id="otp"
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#003366] focus:border-transparent text-center text-2xl tracking-widest"
                    required
                  />
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setStep('pvc');
                      setOtp('');
                      setError('');
                    }}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? 'Verifying...' : 'Verify & Login'}
                  </Button>
                </div>
              </form>

              <div className="mt-4 text-center">
                <button
                  onClick={() => {
                    if (!voterData) {
                      setError('Voter data not found. Please start over.');
                      setStep('pvc');
                      return;
                    }
                    console.log(`Resending OTP: ${voterData.otp}`);
                    // In a real app, you would call your OTP resend API here
                    toast.success('New OTP sent!');
                  }}
                  className="text-sm text-[#003366] hover:underline"
                  disabled={!voterData || loading}
                >
                  {loading ? 'Sending...' : 'Resend OTP'}
                </button>
              </div>
            </>
          )}
        </div>

        <div className="mt-6 text-center text-blue-100 text-sm">
          <p>Powered by blockchain technology</p>
          <p className="mt-1">Secure · Transparent · Verifiable</p>
        </div>
      </div>
    </div>
  );
}