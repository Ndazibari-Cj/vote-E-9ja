# vote-E-9ja - Blockchain-Powered Election System

A secure, transparent, and verifiable election platform built with Next.js 14, Tailwind CSS, and Supabase.

## Features

- **Secure Authentication**: Two-factor authentication using PVC number and OTP
- **Active Elections Dashboard**: View and participate in ongoing elections
- **Real-time Voting**: Cast votes with blockchain-inspired security
- **Admin Panel**: Create and manage elections
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Vote Verification**: Unique transaction IDs for each vote

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **UI Components**: Shadcn/ui
- **Icons**: Lucide React
- **Authentication**: Custom PVC/OTP system

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)

### Installation

1. Clone the repository and install dependencies:

```bash
npm install
```

2. Set up Supabase:

   - Create a new project at [supabase.com](https://supabase.com)
   - The database schema has already been applied
   - Get your project URL and anon key from Project Settings > API

3. Create `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Demo Credentials

Use these credentials to test the application:

**Voter Login:**
- PVC Number: `PVC123456789`
- OTP: `123456`

**Alternative Voters:**
- PVC: `PVC987654321`, OTP: `654321`
- PVC: `PVC456789123`, OTP: `789012`

## Database Schema

The application uses three main tables:

### voters
- `id`: Unique identifier
- `pvc_number`: Permanent Voter Card number (unique)
- `name`: Voter's full name
- `phone`: Contact number
- `otp`: One-time password for authentication

### elections
- `id`: Unique identifier
- `title`: Election name
- `description`: Election details
- `status`: active | upcoming | completed
- `candidates`: JSON array of candidate objects
- `start_date`: Election start time
- `end_date`: Election end time

### votes
- `id`: Unique identifier
- `voter_id`: Reference to voter
- `election_id`: Reference to election
- `candidate`: Selected candidate name
- `voted_at`: Timestamp of vote

## Usage

### Voter Flow

1. **Login**: Enter your PVC number
2. **OTP Verification**: Receive and enter the OTP (shown in console for demo)
3. **Dashboard**: View available elections
4. **Vote**: Select an election and choose your candidate
5. **Confirm**: Review and confirm your vote
6. **Receipt**: Get a transaction ID as proof of vote

### Admin Flow

1. Navigate to `/admin`
2. Fill in election details:
   - Title and description
   - Start and end dates
   - Election status
3. Add candidates:
   - Enter candidate name and party
   - Add multiple candidates
4. Submit to create the election

## Key Pages

- `/` - Redirects to login
- `/login` - Voter authentication
- `/dashboard` - Active elections listing
- `/admin` - Election management (demo only)

## Security Features

- Row Level Security (RLS) policies in Supabase
- One vote per voter per election
- Unique transaction IDs for vote verification
- Secure OTP-based authentication
- Client-side and server-side validation

## Color Scheme

- Primary: `#003366` (Navy Blue)
- Secondary: `#FFD700` (Gold)
- Background: White and light grays
- Accent: Green for success states

## Building for Production

```bash
npm run build
npm start
```

## Deployment

This app can be deployed to:
- Vercel (recommended for Next.js)
- Netlify
- Any Node.js hosting platform

Remember to add your environment variables to the deployment platform.

## License

MIT

## Support

For issues or questions, please open an issue on the repository.
