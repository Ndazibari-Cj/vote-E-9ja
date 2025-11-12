'use client';

import { useState } from 'react';
import type { Candidate, ElectionWithCandidates } from '@/types/election';
import { X, Check } from 'lucide-react';
import Button from './Button';

interface VotingModalProps {
  election: ElectionWithCandidates;
  onClose: () => void;
  onVote: (candidateName: string) => void;
  isSubmitting?: boolean;
}

export default function VotingModal({ election, onClose, onVote }: VotingModalProps) {
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

  const handleCandidateSelect = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
  };

  const handleConfirm = () => {
    setIsConfirming(true);
  };

  const handleFinalVote = () => {
    if (selectedCandidate) {
      onVote(selectedCandidate.name);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#003366]">{election.title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {!isConfirming ? (
          <div className="p-6">
            <p className="text-gray-600 mb-6">Select your preferred candidate:</p>

            <div className="space-y-4 mb-6">
{election.candidates.map((candidate: Candidate) => (
                <div
                  key={candidate.id}
                  onClick={() => handleCandidateSelect(candidate)}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    selectedCandidate?.id === candidate.id
                      ? 'border-[#003366] bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-lg text-[#003366]">{candidate.name}</h3>
                      <p className="text-sm text-gray-600">{candidate.party}</p>
                    </div>
                    {selectedCandidate?.id === candidate.id && (
                      <div className="w-8 h-8 rounded-full bg-[#003366] flex items-center justify-center">
                        <Check className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button
                onClick={handleConfirm}
                disabled={!selectedCandidate}
                className="flex-1"
              >
                Continue
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-yellow-800 font-semibold mb-2">Confirm Your Vote</p>
              <p className="text-yellow-700 text-sm">
                This action cannot be undone. Please verify your selection before submitting.
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600 mb-2">You are voting for:</p>
              <h3 className="font-bold text-xl text-[#003366]">{selectedCandidate?.name}</h3>
              <p className="text-gray-600">{selectedCandidate?.party}</p>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsConfirming(false)} className="flex-1">
                Go Back
              </Button>
              <Button onClick={handleFinalVote} className="flex-1">
                Confirm Vote
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}