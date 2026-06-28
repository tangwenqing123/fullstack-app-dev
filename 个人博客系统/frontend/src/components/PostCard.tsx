import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Calendar, User } from 'lucide-react';
import type { Post } from '../types';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <article className="bg-slate-800 rounded-xl overflow-hidden hover:shadow-lg hover:shadow-primary-500/10 transition border border-slate-700">
      {post.cover && (
        <Link to={`/post/${post.id}`}>
          <img
            src={post.cover}
            alt={post.title}
            className="w-full h-48 object-cover"
            loading="lazy"
          />
        </Link>
      )}
      <div className="p-5">
        {/* 分类标签 */}
        {post.category_name && (
          <span className="inline-block px-3 py-1 text-xs font-medium bg-primary-500/20 text-primary-400 rounded-full mb-3">
            {post.category_name}
          </span>
        )}

        {/* 标题 */}
        <Link to={`/post/${post.id}`}>
          <h2 className="text-xl font-semibold text-white hover:text-primary-400 transition mb-2 line-clamp-2">
            {post.title}
          </h2>
        </Link>

        {/* 摘要 */}
        <p className="text-slate-400 text-sm mb-4 line-clamp-2">
          {post.content.replace(/[#*`\[\]]/g, '').substring(0, 100)}...
        </p>

        {/* 标签 */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.map((tag, index) => (
              <span key={index} className="text-xs text-slate-500">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* 底部信息 */}
        <div className="flex items-center justify-between text-sm text-slate-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <User className="w-4 h-4" />
              {post.author_name}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {post.views}
            </span>
          </div>
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {formatDate(post.created_at)}
          </span>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
