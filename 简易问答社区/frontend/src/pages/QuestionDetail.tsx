import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Question, Answer } from '../types';
import { questionApi, answerApi, voteApi } from '../services/api';
import { AnswerCard } from '../components/AnswerCard';
import { useAuth } from '../context/AuthContext';

export const QuestionDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [question, setQuestion] = useState<Question | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loading, setLoading] = useState(true);
  const [answerContent, setAnswerContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('time');
  const [voted, setVoted] = useState(false);

  useEffect(() => {
    const fetchQuestion = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const questionResponse = await questionApi.getById(parseInt(id));
        if (questionResponse.success && questionResponse.data) {
          setQuestion(questionResponse.data);
        }

        const answersResponse = await answerApi.getByQuestionId(parseInt(id), sortBy);
        if (answersResponse.success && answersResponse.data) {
          setAnswers(answersResponse.data);
        }

        if (isAuthenticated) {
          const voteStatus = await voteApi.getStatus({ targetType: 'question', targetId: parseInt(id) });
          if (voteStatus.success && voteStatus.data) {
            setVoted(voteStatus.data.voted);
          }
        }
      } catch (error) {
        console.error('获取问题详情失败:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestion();
  }, [id, sortBy]);

  const handleAnswerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerContent.trim()) {
      setError('回答内容不能为空');
      return;
    }

    setSubmitting(true);
    try {
      const response = await answerApi.create({ content: answerContent, questionId: parseInt(id!) });
      if (response.success) {
        setAnswerContent('');
        setError('');
        const answersResponse = await answerApi.getByQuestionId(parseInt(id!), sortBy);
        if (answersResponse.success && answersResponse.data) {
          setAnswers(answersResponse.data);
        }
      } else {
        setError(response.message || '回答失败');
      }
    } catch (error) {
      setError('回答失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuestionVote = async () => {
    if (!isAuthenticated) return;
    try {
      if (voted) {
        await voteApi.unvote({ targetType: 'question', targetId: parseInt(id!) });
        setVoted(false);
        setQuestion((prev) => prev ? { ...prev, votes: prev.votes - 1 } : null);
      } else {
        await voteApi.vote({ targetType: 'question', targetId: parseInt(id!) });
        setVoted(true);
        setQuestion((prev) => prev ? { ...prev, votes: prev.votes + 1 } : null);
      }
    } catch (error) {
      console.error('投票失败:', error);
    }
  };

  const handleAcceptAnswer = async (answerId: number) => {
    try {
      await answerApi.accept(answerId);
      setAnswers((prev) =>
        prev.map((a) => (a.id === answerId ? { ...a, is_accepted: true } : { ...a, is_accepted: false }))
      );
      setQuestion((prev) => prev ? { ...prev, is_solved: true } : null);
    } catch (error) {
      console.error('采纳失败:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-gray-600">问题不存在</p>
          <button
            onClick={() => navigate('/')}
            className="mt-4 text-blue-600 hover:underline"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex">
          <div className="flex flex-col items-center mr-6">
            <button
              onClick={handleQuestionVote}
              disabled={!isAuthenticated}
              className={`w-14 h-14 rounded-lg flex flex-col items-center justify-center transition-colors ${
                voted
                  ? 'bg-red-100 text-red-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              } ${!isAuthenticated ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
              </svg>
              <span className="text-lg font-bold">{question.votes}</span>
            </button>
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-3">{question.title}</h1>
            <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
              <div className="flex items-center space-x-2">
                <span className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  {question.username?.charAt(0)}
                </span>
                <span>{question.username}</span>
              </div>
              <span>{formatDate(question.created_at)}</span>
              <span>{question.views} 次浏览</span>
              {question.is_solved && (
                <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded">已解决</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {question.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 bg-blue-50 text-blue-600 text-sm rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="markdown-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{question.content}</ReactMarkdown>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {answers.length} 个回答
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="ml-4 px-3 py-1 text-sm border border-gray-300 rounded focus:outline-none"
          >
            <option value="time">按时间排序</option>
            <option value="votes">按点赞排序</option>
          </select>
        </h2>
        <div className="space-y-4">
          {answers.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">暂无回答，成为第一个回答的人吧！</p>
            </div>
          ) : (
            answers.map((answer) => (
              <AnswerCard
                key={answer.id}
                answer={answer}
                canAccept={user?.id === question.author_id && !question.is_solved}
                onAccept={handleAcceptAnswer}
              />
            ))
          )}
        </div>
      </div>

      {isAuthenticated ? (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">写下你的回答</h3>
          {error && (
            <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleAnswerSubmit}>
            <textarea
              value={answerContent}
              onChange={(e) => setAnswerContent(e.target.value)}
              placeholder="请输入回答内容（支持 Markdown）..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={6}
            />
            <button
              type="submit"
              disabled={submitting}
              className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
            >
              {submitting ? '提交中...' : '提交回答'}
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
          <p className="text-gray-600 mb-4">请先登录以回答问题</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            登录
          </button>
        </div>
      )}
    </div>
  );
};
