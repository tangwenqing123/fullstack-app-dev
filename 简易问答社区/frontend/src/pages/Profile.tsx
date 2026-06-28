import { useState, useEffect } from 'react';
import { User, Question } from '../types';
import { userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Pagination } from '../components/Pagination';

type TabType = 'questions' | 'answers';

export const Profile = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('questions');
  const [profile, setProfile] = useState<User | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<{ question_title: string; question_id: number; content: string; created_at: string; id: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const profileResponse = await userApi.getProfile();
        if (profileResponse.success && profileResponse.data) {
          setProfile(profileResponse.data);
        }

        if (activeTab === 'questions') {
          const questionsResponse = await userApi.getQuestions({ page: currentPage, pageSize: 5 });
          if (questionsResponse.success && questionsResponse.data) {
            setQuestions(questionsResponse.data.questions);
            setTotalPages(questionsResponse.data.pagination.pages);
          }
        } else {
          const answersResponse = await userApi.getAnswers({ page: currentPage, pageSize: 5 });
          if (answersResponse.success && answersResponse.data) {
            setAnswers(answersResponse.data.answers);
            setTotalPages(answersResponse.data.pagination.pages);
          }
        }
      } catch (error) {
        console.error('获取个人信息失败:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [activeTab, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab]);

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

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-center space-x-6">
          <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold">{user?.username?.charAt(0) || profile?.username?.charAt(0)}</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {user?.username || profile?.username}
            </h1>
            <p className="text-gray-600">{user?.email || profile?.email}</p>
            <div className="flex items-center space-x-6 mt-2">
              <span className="text-sm text-gray-600">
                注册于 {formatDate(user?.created_at || profile?.created_at || '')}
              </span>
              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                {user?.points || profile?.points} 积分
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('questions')}
            className={`flex-1 py-4 text-center font-medium transition-colors ${
              activeTab === 'questions'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            我的提问
          </button>
          <button
            onClick={() => setActiveTab('answers')}
            className={`flex-1 py-4 text-center font-medium transition-colors ${
              activeTab === 'answers'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            我的回答
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'questions' ? (
            questions.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">暂无提问</p>
                <Link
                  to="/ask"
                  className="mt-4 inline-block text-blue-600 hover:underline"
                >
                  发布第一个问题
                </Link>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {questions.map((question) => (
                    <div
                      key={question.id}
                      className="flex items-start p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex flex-col items-center mr-4">
                        <span className="text-lg font-bold text-gray-600">{question.votes}</span>
                        <span className="text-xs text-gray-500">点赞</span>
                      </div>
                      <div className="flex flex-col items-center mr-4">
                        <span className="text-lg font-bold text-gray-600">{question.answers_count}</span>
                        <span className="text-xs text-gray-500">回答</span>
                      </div>
                      <div className="flex-1">
                        <Link
                          to={`/question/${question.id}`}
                          className="text-lg font-semibold text-blue-600 hover:text-blue-700"
                        >
                          {question.title}
                        </Link>
                        <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                          {question.content}
                        </p>
                        <div className="flex items-center justify-between mt-2">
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
                          <span className="text-sm text-gray-500">
                            {formatDate(question.created_at)}
                          </span>
                        </div>
                      </div>
                      {question.is_solved && (
                        <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">
                          已解决
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="mt-8">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                    />
                  </div>
                )}
              </>
            )
          ) : (
            answers.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">暂无回答</p>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {answers.map((answer) => (
                    <div
                      key={answer.id}
                      className="p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Link
                          to={`/question/${answer.question_id}`}
                          className="font-semibold text-blue-600 hover:text-blue-700"
                        >
                          {answer.question_title}
                        </Link>
                        <span className="text-sm text-gray-500">
                          {formatDate(answer.created_at)}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm line-clamp-3">
                        {answer.content}
                      </p>
                    </div>
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="mt-8">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                    />
                  </div>
                )}
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
};
