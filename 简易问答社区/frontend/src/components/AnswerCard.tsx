import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Answer } from '../types';
import { voteApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface AnswerCardProps {
  answer: Answer;
  onVote?: (answerId: number, delta: number) => void;
  onAccept?: (answerId: number) => void;
  canAccept?: boolean;
}

export const AnswerCard = ({ answer, onVote, onAccept, canAccept }: AnswerCardProps) => {
  const { isAuthenticated } = useAuth();
  const [voted, setVoted] = useState(false);
  const [localVotes, setLocalVotes] = useState(answer.votes);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleVote = async () => {
    if (!isAuthenticated) return;
    
    try {
      if (voted) {
        await voteApi.unvote({ targetType: 'answer', targetId: answer.id });
        setVoted(false);
        setLocalVotes((prev) => prev - 1);
        onVote?.(answer.id, -1);
      } else {
        await voteApi.vote({ targetType: 'answer', targetId: answer.id });
        setVoted(true);
        setLocalVotes((prev) => prev + 1);
        onVote?.(answer.id, 1);
      }
    } catch (error) {
      console.error('投票失败:', error);
    }
  };

  const handleAccept = async () => {
    if (!canAccept) return;
    try {
      await voteApi.vote({ targetType: 'answer', targetId: answer.id });
      onAccept?.(answer.id);
    } catch (error) {
      console.error('采纳失败:', error);
    }
  };

  return (
    <div className={`bg-white rounded-lg border ${answer.is_accepted ? 'border-green-400' : 'border-gray-200'} p-5`}>
      <div className="flex">
        <div className="flex flex-col items-center mr-4">
          <button
            onClick={handleVote}
            disabled={!isAuthenticated}
            className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center transition-colors ${
              voted
                ? 'bg-red-100 text-red-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            } ${!isAuthenticated ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
            </svg>
            <span className="text-xs font-semibold">{localVotes}</span>
          </button>
        </div>
        <div className="flex-1">
          <div className="markdown-content mb-4">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer.content}</ReactMarkdown>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs">
                {answer.username?.charAt(0)}
              </span>
              <span>{answer.username}</span>
              <span>{formatDate(answer.created_at)}</span>
            </div>
            <div className="flex items-center space-x-2">
              {answer.is_accepted && (
                <span className="px-2 py-1 bg-green-100 text-green-700 text-sm rounded">
                  已采纳
                </span>
              )}
              {canAccept && !answer.is_accepted && (
                <button
                  onClick={handleAccept}
                  className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                >
                  采纳答案
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
