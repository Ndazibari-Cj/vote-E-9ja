import type { ElectionWithCandidates } from '@/types/election';
import { Calendar, Users } from 'lucide-react';
import Button from './Button';

interface ElectionCardProps {
  election: ElectionWithCandidates;
  onVote: (election: ElectionWithCandidates) => void;
  hasVoted: boolean;
  showResults?: boolean;
}

export default function ElectionCard({ election, onVote, hasVoted }: ElectionCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'upcoming':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-xl font-bold text-[#003366]">{election.title}</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${getStatusColor(election.status)}`}>
          {election.status}
        </span>
      </div>

      <p className="text-gray-600 mb-4">{election.description}</p>

      <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          <span>
            {new Date(election.start_date).toLocaleDateString()} - {new Date(election.end_date).toLocaleDateString()}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Users className="w-4 h-4" />
          <span>{election.candidates.length} Candidates</span>
        </div>
      </div>

      {election.status === 'active' && (
        <Button
          onClick={() => onVote(election)}
          disabled={hasVoted}
          className="w-full"
        >
          {hasVoted ? 'Vote Cast' : 'Cast Your Vote'}
        </Button>
      )}

      {election.status === 'upcoming' && (
        <Button variant="outline" disabled className="w-full">
          Opening Soon
        </Button>
      )}

      {election.status === 'completed' && (
        <Button variant="outline" disabled className="w-full">
          Election Closed
        </Button>
      )}
    </div>
  );
}