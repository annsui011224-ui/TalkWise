// App.jsx - 路由設定與認證控管
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import LoginPage from './pages/LoginPage';
import DrawPage from './pages/DrawPage';
import ReflectPage from './pages/ReflectPage';
import ReportPage from './pages/ReportPage';

function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const role = localStorage.getItem('tw_role');

  const items = role === 'hrbp'
    ? [{ icon: '📊', label: '報告', path: '/report' }]
    : [
        { icon: '🃏', label: '抽卡', path: '/draw' },
        { icon: '✍️', label: '反思', path: '/reflect' },
        { icon: '📊', label: '月報', path: '/report' },
      ];

  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <button
          key={item.path}
          className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
          onClick={() => navigate(item.path)}
        >
          <span className="nav-icon">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </nav>
  );
}

function RequireAuth({ children }) {
  const token = localStorage.getItem('tw_token');
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/draw" element={<RequireAuth><DrawPage /></RequireAuth>} />
        <Route path="/reflect" element={<RequireAuth><ReflectPage /></RequireAuth>} />
        <Route path="/report" element={<RequireAuth><ReportPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      {/* 底部導覽列（登入頁隱藏） */}
      <RouteAwareNav />
    </BrowserRouter>
  );
}

function RouteAwareNav() {
  const location = useLocation();
  if (location.pathname === '/login') return null;
  const token = localStorage.getItem('tw_token');
  if (!token) return null;
  return <BottomNav />;
}
