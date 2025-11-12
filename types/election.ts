import type { Database } from './supabase';

type Json = Database['public']['Tables']['elections']['Row']['candidates'];

export interface Candidate {
  id: number;
  name: string;
  party: string;
  image: string;
  votes?: number;
}

export interface Election {
  id: string;
  title: string;
  description: string;
  status: ElectionStatus;
  candidates: Json;
  start_date: string;
  end_date: string;
  created_at: string;
}

export type ElectionStatus = 'active' | 'upcoming' | 'completed';

export type ElectionWithCandidates = Omit<Election, 'candidates'> & {
  candidates: Candidate[];
  hasVoted?: boolean;
};

export interface Vote {
  id: string;
  voter_id: string;
  election_id: string;
  candidate: string;
  voted_at: string;
}
