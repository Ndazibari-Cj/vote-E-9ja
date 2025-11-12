// Re-export all types from supabase
export type { Database } from './supabase';

// Re-export specific types from election to avoid duplicates
export type { 
  Candidate, 
  Election, 
  ElectionStatus, 
  ElectionWithCandidates,
  Vote 
} from './election';
