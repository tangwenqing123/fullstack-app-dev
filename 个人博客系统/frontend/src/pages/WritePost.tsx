import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { postApi, categoryApi } from '../services/api';
import MarkdownEditor from '../components/MarkdownEditor';
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import type { Category, Post } from '../types';

const WritePost: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [categories, setCategories] = useState<Category[]>([]);
  const [fetchingPost, setFetchingPost] = useState(isEdit);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    cover: '',
    category_id: '',
    tags: ''
  });

  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      fetchPost();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const response = await categoryApi.getCategories();
      setCategories(response.data.data || []);
    } catch (err) {
      console.error('获取分类失败:', err);
    }
  };

  const fetchPost = async () => {
    try {
      const response = await postApi.getPost(parseInt(id!));
      const post: Post = response.data.data!;
      setFormData({
        title: post.title,
        content: post.content,
        cover: post.cover || '',
        category_id: post.category_id?.toString() || '',
        tags: post.tags?.join(', ') || ''
      });
    } catch (err: any) {
      setError(err.response?.data?.message || '获取文章失败');
    } finally {
      setFetchingPost(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const data = {
        title: formData.title,
        content: formData.content,
        cover: formData.cover || undefined,
        category_id: formData.category_id ? parseInt(formData.category_id) : undefined,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : undefined
      };

      if (isEdit) {
        await postApi.updatePost(parseInt(id!), data);
      } else {
        await postApi.createPost(data);
      }

      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || (isEdit ? '更新失败' : '发布失败'));
    } finally {
      setSaving(false);
    }
  };

  if (fetchingPost) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* 返回按钮 */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition"
      >
        <ArrowLeft className="w-5 h-5" />
        返回
      </button>

      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">
          {isEdit ? '编辑文章' : '写文章'}
        </h1>

        {error && (
          <div className="mb-6 p-3 bg-red-500/20 border border-red-500/50 rounded-lg flex items-center gap-2 text-red-400">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 标题 */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              标题
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
              placeholder="请输入文章标题"
              required
            />
          </div>

          {/* 封面图 */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              封面图 URL
            </label>
            <input
              type="url"
              value={formData.cover}
              onChange={(e) => setFormData({ ...formData, cover: e.target.value })}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
              placeholder="https://example.com/image.jpg"
            />
            {formData.cover && (
              <img
                src={formData.cover}
                alt="封面预览"
                className="mt-2 w-full h-48 object-cover rounded-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            )}
          </div>

          {/* 分类和标签 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">
                分类
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
              >
                <option value="">选择分类</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">
                标签（逗号分隔）
              </label>
              <input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                placeholder="React, Node, TypeScript"
              />
            </div>
          </div>

          {/* Markdown 编辑器 */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              内容
            </label>
            <MarkdownEditor
              value={formData.content}
              onChange={(value) => setFormData({ ...formData, content: value })}
              placeholder="使用 Markdown 语法编写文章内容..."
            />
          </div>

          {/* 提交按钮 */}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition disabled:opacity-50"
            >
              {saving ? '保存中...' : (isEdit ? '更新文章' : '发布文章')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WritePost;
