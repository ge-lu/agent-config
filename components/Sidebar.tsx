import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icons } from './Icons';
import { useAuth } from '../lib/authContext';

export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const getLinkClass = (path: string) => {
    const isActive = location.pathname.startsWith(path);
    return `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 ${isActive
      ? 'bg-gray-700 text-white'
      : 'text-gray-400 hover:text-white hover:bg-gray-800'
      }`;
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="w-64 bg-gray-900 text-gray-200 flex flex-col py-5 border-r border-gray-800">
      <div className="px-6 mb-8 pb-6 border-b border-gray-700 flex items-center gap-2.5">
        <div className="w-2.5 h-2.5 bg-blue-600 rounded-full shadow-[0_0_8px_rgba(37,99,235,0.6)]"></div>
        <span className="text-lg font-bold tracking-tight text-white">Agent 配置</span>
      </div>
      <nav className="flex flex-col gap-1 px-3 flex-1">
        <Link to="/nodes" className={getLinkClass('/nodes')}>
          <Icons.Nodes />
          <span>节点 (Nodes)</span>
        </Link>
        <Link to="/prompts" className={getLinkClass('/prompts')}>
          <Icons.Prompts />
          <span>提示词 (Prompts)</span>
        </Link>
        <Link to="/workflows" className={getLinkClass('/workflows')}>
          <Icons.Workflows />
          <span>工作流 (Workflows)</span>
        </Link>
        <Link to="/canvas" className={getLinkClass('/canvas')}>
          <Icons.Canvas />
          <span>画布 (Canvas)</span>
        </Link>
      </nav>

      {/* 用户信息和退出按钮 */}
      <div className="mt-auto px-3 pt-4 border-t border-gray-700">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
            <Icons.User />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.username || '用户'}</p>
            <p className="text-xs text-gray-500">已登录</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-all duration-200"
        >
          <Icons.Logout />
          <span>退出登录</span>
        </button>
      </div>
    </div>
  );
};
