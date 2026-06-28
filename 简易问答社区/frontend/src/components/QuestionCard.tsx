import { Link } from 'react-router-dom';
import { Question } from '../types';

interface QuestionCardProps {
  question: Question;
}

export const QuestionCard = ({ question }: QuestionCardProps) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start">
        <div className="flex flex-col items-center mr-4">
          <div className="text-lg font-bold text-gray-600">{question.votes}</div>
          <div className="text-xs text-gray-500">点赞</div>
        </div>
        <div className="flex flex-col items-center mr-4">
          <div className="text-lg font-bold text-gray-600">{question.answers_count}</div>
          <div className="text-xs text-gray-500">回答</div>
        </div>
        <div className="flex flex-col items-center mr-4">
          <div className="text-lg font-bold text-gray-600">{question.views}</div>
          <div className="text-xs text-gray-500">浏览</div>
        </div>
        <div className="flex-1 min-w-0">
          <Link
            to={`/question/${question.id}`}
            className="text-lg font-semibold text-blue-600 hover:text-blue-700 mb-2 block truncate"
          >
            {question.title}
          </Link>
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {question.content}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1">
              {question.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs">
                {question.username?.charAt(0)}
              </span>
              <span>{question.username}</span>
              <span>{formatDate(question.created_at)}</span>
            </div>
          </div>
          {question.is_solved && (
            <span className="inline-block mt-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">
              已解决
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
