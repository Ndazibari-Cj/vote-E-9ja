'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import type { Database } from '@/types/supabase';
import type { ElectionWithCandidates } from '@/types/election';
import { LogOut, Vote, CheckCircle2, Loader2 } from 'lucide-react';
import Button from '@/components/Button';
import ElectionCard from '@/components/ElectionCard';
import VotingModal from '@/components/VotingModal';
import { toast } from 'sonner';

export default function DashboardPage() {
  const router = useRouter();
  const [voterName, setVoterName] = useState('');
  const [voterId, setVoterId] = useState('');
  const [elections, setElections] = useState<ElectionWithCandidates[]>([]);
  const [votedElections, setVotedElections] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [selectedElection, setSelectedElection] = useState<ElectionWithCandidates | null>(null);
  const [isCastingVote, setIsCastingVote] = useState(false);
  const supabase = createClientComponentClient<Database>();

  const fetchElections = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('elections')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      console.log('Fetched elections:', data); // Debug log

      const electionsWithCandidates = (data || []).map((election: any) => {
        let candidates = [];
        try {
          if (typeof election.candidates === 'string') {
            candidates = JSON.parse(election.candidates);
          } else if (Array.isArray(election.candidates)) {
            candidates = election.candidates;
          }
        } catch (e) {
          console.error('Error parsing candidates:', e);
          candidates = [];
        }
        
        return {
          id: election.id,
          title: election.title,
          description: election.description,
          status: election.status,
          start_date: election.start_date,
          end_date: election.end_date,
          created_at: election.created_at,
          candidates: Array.isArray(candidates) ? candidates : []
        } as ElectionWithCandidates;
      });

      console.log('Processed elections:', electionsWithCandidates); // Debug log
      setElections(electionsWithCandidates);
    } catch (error) {
      console.error('Error fetching elections:', error);
      toast.error('Failed to load elections');
      throw error;
    }
  }, []);

  const fetchVotedElections = useCallback(async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('votes')
        .select('election_id')
        .eq('voter_id', id) as { data: { election_id: string }[] | null; error: any };

      if (error) throw error;

      const voted = new Set(data?.map((v) => v.election_id) || []);
      setVotedElections(voted);
    } catch (error) {
      console.error('Error fetching votes:', error);
      toast.error('Failed to load your voting history');
      throw error;
    }
  }, []);

  // Fetch user data and elections on mount
  const initializeData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Check for active session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        console.log('No active session, redirecting to login');
        router.push('/login');
        return;
      }

      // Get user data from session
      const user = session.user;
      const userMetadata = user.user_metadata || {};
      
      console.log('User session:', { user, userMetadata });
      
      // Try to get voter data from local storage first, then fallback to user metadata
      const storedVoterData = localStorage.getItem('voterData');
      let voterData = storedVoterData ? JSON.parse(storedVoterData) : null;
      
      console.log('Stored voter data:', voterData);
      
      if (!voterData) {
        // If no stored voter data, try to get from user metadata
        console.log('No stored voter data, checking user metadata');
        if (userMetadata.pvc_number || user.email) {
          voterData = {
            id: user.id,
            name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Voter',
            pvc_number: user.user_metadata?.pvc_number || user.email?.split('@')[0] || ''
          };
          // Save to local storage for future use
          localStorage.setItem('voterData', JSON.stringify(voterData));
          console.log('Created voter data from user metadata:', voterData);
        } else {
          // If no voter data found, redirect to login
          console.error('No voter data found in session or local storage');
          await supabase.auth.signOut();
          router.push('/login');
          return;
        }
      }

      console.log('Setting voter data:', voterData);
      setVoterId(voterData.id);
      setVoterName(voterData.name || user.email?.split('@')[0] || 'Voter');
      
      // Fetch elections and votes
      console.log('Fetching elections...');
      await fetchElections();
      console.log('Fetching voted elections...');
      await fetchVotedElections(voterData.id);
      
    } catch (error) {
      console.error('Error initializing data:', error);
      toast.error('Failed to load data. Please log in again.');
      await supabase.auth.signOut();
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  }, [fetchElections, fetchVotedElections, router, supabase.auth]);

  useEffect(() => {
    initializeData();
  }, [initializeData]);

  const handleVote = (election: ElectionWithCandidates) => {
    setSelectedElection(election);
  };

  const handleCastVote = async (candidateName: string) => {
    if (!selectedElection) return;
    setIsCastingVote(true);

    try {
      // Get the current session and user
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.user) {
        throw new Error('Not authenticated. Please log in again.');
      }

      // Get voter ID from local storage or user metadata
      const storedVoterData = localStorage.getItem('voterData');
      const voterData = storedVoterData ? JSON.parse(storedVoterData) : null;
      const voterId = voterData?.id || session.user.id;

      // Record the vote
      const { error } = await supabase
        .from('votes')
        .insert({
          voter_id: voterId,
          election_id: selectedElection.id,
          candidate: candidateName,
          created_at: new Date().toISOString()
        });

      if (error) throw error;

      // Update local state optimistically
      setVotedElections(prev => new Set([...Array.from(prev), selectedElection.id]));
      
      // Close the modal
      setSelectedElection(null);
      
      // Show success message
      toast.success('Your vote has been cast successfully!', {
        description: 'Thank you for participating in the election.'
      });
    } catch (error) {
      console.error('Error casting vote:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to cast your vote. Please try again.';
      toast.error(errorMessage);
      
      // If it's an authentication error, redirect to login
      if (error instanceof Error && error.message.includes('Not authenticated')) {
        router.push('/login');
      }
    } finally {
      setIsCastingVote(false);
    }
  };

  const handleLogout = async () => {
    try {
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // Clear local storage
      localStorage.removeItem('voterData');
      localStorage.removeItem('voterId');
      localStorage.removeItem('voterName');
      
      // Force a full page reload to clear all states
      window.location.href = '/login';
      
    } catch (error) {
      console.error('Error logging out:', error);
      toast.error('Failed to log out. Please try again.');
    }
  };

  const activeElections = elections.filter((e) => e.status === 'active');
  const upcomingElections = elections.filter((e) => e.status === 'upcoming');
  const completedElections = elections.filter((e) => e.status === 'completed');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-[#003366] animate-spin mx-auto" />
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-[#003366] text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#FFD700] rounded-full flex items-center justify-center flex-shrink-0">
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
              <Button
                variant="outline"
                onClick={handleLogout}
                size="sm"
                className="border-white text-white hover:bg-white hover:text-[#003366]"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {activeElections.length > 0 && (
          <section>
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
          <section>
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
                  showResults
                />
              ))}
            </div>
          </section>
        )}

        {elections.length === 0 && (
          <div className="text-center py-16 bg-white rounded-lg shadow-sm">
            <Vote className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No Elections Available</h3>
            <p className="text-gray-500 max-w-md mx-auto">
              There are no elections to display at this time. Please check back later.
            </p>
          </div>
        )}
      </main>

      {selectedElection && (
        <VotingModal
          election={selectedElection}
          onClose={() => setSelectedElection(null)}
          onVote={handleCastVote}
          isSubmitting={isCastingVote}
        />
      )}
    </div>
  );
}