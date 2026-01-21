import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './lib/authContext';
import { Layout } from './Layout';

// Static imports to prevent reloading/suspense on navigation
import { NodesPage } from './pages/NodesPage';
import { WorkflowsPage } from './pages/WorkflowsPage';
import { PromptsPage } from './pages/PromptsPage';
import { LoginPage } from './pages/LoginPage';
import { FlowCanvasPage } from './pages/FlowCanvasPage';

// 加载状态组件
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-50">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
      <span className="text-sm text-gray-500 font-medium">正在加载...</span>
    </div>
  </div>
);

// 受保护的路由组件
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const App = () => {
  const { isAuthenticated } = useAuth();

  return (
    <React.Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* 登录页面 */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/nodes" replace /> : <LoginPage />}
        />

        {/* 受保护的主应用路由 */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/nodes" replace />} />
          <Route path="nodes" element={<NodesPage />} />
          <Route path="workflows" element={<WorkflowsPage />} />
          <Route path="prompts" element={<PromptsPage />} />
          <Route path="canvas" element={<FlowCanvasPage />} />
        </Route>
      </Routes>
    </React.Suspense>
  );
};
