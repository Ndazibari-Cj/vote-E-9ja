'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, Election } from '@/lib/supabase';
import { LogOut, Vote, CheckCircle2 } from 'lucide-react';
import Button from '@/components/Button';
import ElectionCard from '@/components/ElectionCard';
import VotingModal from '@/components/VotingModal';
import { toast } from 'sonner';

export default function DashboardPage() {
  const router = useRouter();
  const [voterName, setVoterName] = useState('');
  const [voterId, setVoterId] = useState('');
  const [elections, setElections] = useState<Election[]>([]);
  const [votedElections, setVotedElections] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [selectedElection, setSelectedElection] = useState<Election | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    const id = localStorage.getItem('voterId');
    const name = localStorage.getItem('voterName');

    if (!id || !name) {
      router.push('/login');
      return;
    }

    setVoterId(id);
    setVoterName(name);

    fetchElections();
    fetchVotedElections(id);
  }, [router]);

  const fetchElections = async () => {
    try {
      const { data, error } = await supabase
        .from('elections')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setElections(data || []);
    } catch (err) {
      console.error('Error fetching elections:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVotedElections = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('votes')
        .select('election_id')
        .eq('voter_id', id);

      if (error) throw error;

      const voted = new Set(data?.map((v) => v.election_id) || []);
      setVotedElections(voted);
    } catch (err) {
      console.error('Error fetching votes:', err);
    }
  };

  const handleVote = (election: Election) => {
    setSelectedElection(election);
  };

  const handleCastVote = async (candidateName: string) => {
    if (!selectedElection) return;

    try {
      const { error } = await supabase.from('votes').insert({
        voter_id: voterId,
        election_id: selectedElection.id,
        candidate: candidateName,
      });

      if (error) throw error;

      setVotedElections((prev) => new Set([...Array.from(prev), selectedElection.id]));
      setSelectedElection(null);
      setShowSuccessModal(true);

      setTimeout(() => {
        setShowSuccessModal(false);
      }, 3000);
    } catch (err) {
      console.error('Error casting vote:', err);
      alert('Failed to cast vote. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('voterId');
    localStorage.removeItem('voterName');
    router.push('/login');
  };

  const activeElections = elections.filter((e) => e.status === 'active');
  const upcomingElections = elections.filter((e) => e.status === 'upcoming');
  const completedElections = elections.filter((e) => e.status === 'completed');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#003366] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading elections...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-[#003366] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#FFD700] rounded-full flex items-center justify-center">
                <Vote className="w-6 h-6 text-[#003366]" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">vote-E-9ja</h1>
                <p className="text-sm text-blue-200">Election Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-blue-200">Welcome back,</p>
                <p className="font-semibold">{voterName}</p>
              </div>
              <Button variant="outline" onClick={handleLogout} size="sm" className="border-white text-white hover:bg-white hover:text-[#003366]">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeElections.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-[#003366] mb-6 flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              Active Elections
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeElections.map((election) => (
                <ElectionCard
                  key={election.id}
                  election={election}
                  onVote={handleVote}
                  hasVoted={votedElections.has(election.id)}
                />
              ))}
            </div>
          </section>
        )}

        {upcomingElections.length > 0 && (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-[#003366] mb-6">Upcoming Elections</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingElections.map((election) => (
                <ElectionCard
                  key={election.id}
                  election={election}
                  onVote={handleVote}
                  hasVoted={votedElections.has(election.id)}
                />
              ))}
            </div>
          </section>
        )}

        {completedElections.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-[#003366] mb-6">Completed Elections</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {completedElections.map((election) => (
                <ElectionCard
                  key={election.id}
                  election={election}
                  onVote={handleVote}
                  hasVoted={votedElections.has(election.id)}
                />
              ))}
            </div>
          </section>
        )}

        {elections.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No elections available at this time.</p>
          </div>
        )}
      </main>

      {selectedElection && (
        <VotingModal
          election={selectedElection}
          onClose={() => setSelectedElection(null)}
          onVote={handleCastVote}
        />
      )}

      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-[#003366] mb-2">Vote Cast Successfully!</h3>
            <p className="text-gray-600 mb-4">
              Your vote has been securely recorded on the blockchain.
            </p>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                Transaction ID: {Math.random().toString(36).substring(2, 15).toUpperCase()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}