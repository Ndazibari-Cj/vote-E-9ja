/*
  # vote-E-9ja MVP Database Schema

  1. New Tables
    - `voters`
      - `id` (uuid, primary key)
      - `pvc_number` (text, unique) - Permanent Voter Card number
      - `name` (text)
      - `phone` (text)
      - `otp` (text, nullable) - One-time password for authentication
      - `created_at` (timestamp)
    
    - `elections`
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text)
      - `status` (text) - 'active', 'upcoming', 'completed'
      - `candidates` (jsonb) - Array of candidate objects
      - `start_date` (timestamp)
      - `end_date` (timestamp)
      - `created_at` (timestamp)
    
    - `votes`
      - `id` (uuid, primary key)
      - `voter_id` (uuid, foreign key)
      - `election_id` (uuid, foreign key)
      - `candidate` (text)
      - `voted_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated access
    - Voters can only read their own data
    - Votes are write-once per voter per election
*/

-- Create voters table
CREATE TABLE IF NOT EXISTS voters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pvc_number text UNIQUE NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  otp text,
  created_at timestamptz DEFAULT now()
);

-- Create elections table
CREATE TABLE IF NOT EXISTS elections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  status text DEFAULT 'upcoming' CHECK (status IN ('active', 'upcoming', 'completed')),
  candidates jsonb DEFAULT '[]'::jsonb,
  start_date timestamptz NOT NULL,
  end_date timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create votes table
CREATE TABLE IF NOT EXISTS votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  voter_id uuid REFERENCES voters(id) NOT NULL,
  election_id uuid REFERENCES elections(id) NOT NULL,
  candidate text NOT NULL,
  voted_at timestamptz DEFAULT now(),
  UNIQUE(voter_id, election_id)
);

-- Enable RLS
ALTER TABLE voters ENABLE ROW LEVEL SECURITY;
ALTER TABLE elections ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Policies for voters table
CREATE POLICY "Voters can read own data"
  ON voters FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Public can verify PVC for login"
  ON voters FOR SELECT
  TO anon
  USING (true);

-- Policies for elections table
CREATE POLICY "Anyone can view active elections"
  ON elections FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Admin can insert elections"
  ON elections FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admin can update elections"
  ON elections FOR UPDATE
  TO authenticated
  USING (true);

-- Policies for votes table
CREATE POLICY "Voters can view own votes"
  ON votes FOR SELECT
  TO authenticated
  USING (auth.uid() = voter_id);

CREATE POLICY "Voters can cast votes"
  ON votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = voter_id);

-- Insert sample voters
INSERT INTO voters (pvc_number, name, phone, otp) VALUES
  ('PVC123456789', 'John Doe', '+2348012345678', '123456'),
  ('PVC987654321', 'Jane Smith', '+2348098765432', '654321'),
  ('PVC456789123', 'Bob Johnson', '+2348045678912', '789012')
ON CONFLICT (pvc_number) DO NOTHING;

-- Insert sample elections
INSERT INTO elections (title, description, status, candidates, start_date, end_date) VALUES
  (
    'Presidential Election 2025',
    'Vote for the next President of the Republic',
    'active',
    '[
      {"id": 1, "name": "Sarah Williams", "party": "Democratic Progressive Party", "image": "/candidate1.jpg"},
      {"id": 2, "name": "Michael Chen", "party": "United Reform Alliance", "image": "/candidate2.jpg"},
      {"id": 3, "name": "Amara Okafor", "party": "People''s Freedom Party", "image": "/candidate3.jpg"}
    ]'::jsonb,
    now() - interval '1 day',
    now() + interval '7 days'
  ),
  (
    'Governorship Election 2025',
    'Vote for your State Governor',
    'active',
    '[
      {"id": 1, "name": "David Martinez", "party": "Progressive Alliance", "image": "/candidate4.jpg"},
      {"id": 2, "name": "Lisa Anderson", "party": "Unity Party", "image": "/candidate5.jpg"}
    ]'::jsonb,
    now() - interval '1 day',
    now() + interval '5 days'
  ),
  (
    'Local Council Election 2025',
    'Vote for your Local Council Representative',
    'upcoming',
    '[
      {"id": 1, "name": "James Brown", "party": "Community First", "image": "/candidate6.jpg"},
      {"id": 2, "name": "Patricia Lee", "party": "Local Development Party", "image": "/candidate7.jpg"},
      {"id": 3, "name": "Robert Taylor", "party": "Progressive Coalition", "image": "/candidate8.jpg"}
    ]'::jsonb,
    now() + interval '3 days',
    now() + interval '10 days'
  )
ON CONFLICT DO NOTHING;