import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PenLine, LogOut, User, Menu, X } from 'lucide-react';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white hover:text-primary-400 transition">
            <PenLine className="w-6 h-6 text-primary-500" />
            <span>我的博客</span>
          </Link>

          {/* 桌面端导航 */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-slate-300 hover:text-white transition">
              首页
            </Link>
            {user ? (
              <>
                <Link to="/write" className="text-slate-300 hover:text-white transition">
                  写文章
                </Link>
                <Link to="/profile" className="text-slate-300 hover:text-white transition flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {user.username}
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-slate-300 hover:text-white transition flex items-center gap-1"
                >
                  <LogOut className="w-4 h-4" />
                  退出
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-300 hover:text-white transition">
                  登录
                </Link>
                <Link
                  to="/register"
                  className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition"
                >
                  注册
                </Link>
              </>
            )}
          </nav>

          {/* 移动端菜单按钮 */}
          <button
            className="md:hidden text-slate-300"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* 移动端导航 */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-slate-700">
            <div className="flex flex-col gap-4">
              <Link to="/" className="text-slate-300 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
                首页
              </Link>
              {user ? (
                <>
                  <Link to="/write" className="text-slate-300 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
                    写文章
                  </Link>
                  <Link to="/profile" className="text-slate-300 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
                    个人中心
                  </Link>
                  <button onClick={handleLogout} className="text-slate-300 hover:text-white text-left">
                    退出登录
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-slate-300 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
                    登录
                  </Link>
                  <Link
                    to="/register"
                    className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-center"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    注册
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
