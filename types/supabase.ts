export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ElectionStatus = 'active' | 'upcoming' | 'completed';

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
  candidates: Json; // This will be Candidate[] after parsing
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

export interface Database {
  public: {
    Tables: {
      elections: {
        Row: Omit<Election, 'candidates'> & { candidates: Json };
        Insert: Omit<Election, 'id' | 'created_at' | 'candidates'> & {
          candidates: Json;
          id?: string;
          created_at?: string;
        };
        Update: Partial<Omit<Election, 'id' | 'created_at' | 'candidates'>> & {
          candidates?: Json;
        };
      };
      votes: {
        Row: Vote;
        Insert: Omit<Vote, 'id' | 'voted_at'> & {
          id?: string;
          voted_at?: string;
        };
        Update: Partial<Omit<Vote, 'id' | 'voted_at'>>;
      };
      voters: {
        Row: {
          id: string;
          pvc_number: string;
          name: string;
          phone: string;
          otp: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          pvc_number: string;
          name: string;
          phone: string;
          otp?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          pvc_number?: string;
          name?: string;
          phone?: string;
          otp?: string | null;
          created_at?: string;
        };
      };
      user_roles: {
        Row: {
          user_id: string;
          role: 'admin' | 'voter';
          created_at: string;
        };
        Insert: {
          user_id: string;
          role: 'admin' | 'voter';
          created_at?: string;
        };
        Update: {
          user_id?: string;
          role?: 'admin' | 'voter';
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: {
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}