'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Vote, Shield, CheckCircle } from 'lucide-react';
import Button from '@/components/Button';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'pvc' | 'otp'>('pvc');
  const [pvcNumber, setPvcNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [voterData, setVoterData] = useState<any>(null);

  const handlePvcSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('voters')
        .select('*')
        .eq('pvc_number', pvcNumber)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setError('PVC number not found. Please check and try again.');
        setLoading(false);
        return;
      }

      setVoterData(data);
      console.log(`OTP sent to ${data.phone}: ${data.otp}`);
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
      if (otp !== voterData.otp) {
        setError('Invalid OTP. Please try again.');
        setLoading(false);
        return;
      }

      localStorage.setItem('voterId', voterData.id);
      localStorage.setItem('voterName', voterData.name);
      router.push('/dashboard');
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error(err);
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
                <p className="text-xs text-blue-700">PVC: PVC123456789</p>
                <p className="text-xs text-blue-700">OTP: 123456</p>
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
                  OTP sent to {voterData?.phone}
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
                  onClick={() => console.log(`Resending OTP: ${voterData.otp}`)}
                  className="text-sm text-[#003366] hover:underline"
                >
                  Resend OTP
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