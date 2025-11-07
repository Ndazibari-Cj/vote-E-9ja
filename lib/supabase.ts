import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Voter {
  id: string;
  pvc_number: string;
  name: string;
  phone: string;
  otp: string | null;
  created_at: string;
}

export interface Candidate {
  id: number;
  name: string;
  party: string;
  image: string;
}

export interface Election {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'upcoming' | 'completed';
  candidates: Candidate[];
  start_date: string;
  end_date: string;
  created_at: string;
}

export interface Vote {
  id: string;
  voter_id: string;
  election_id: string;
  candidate: string;
  voted_at: string;
}