// 登入頁面：角色選擇 + 帳號密碼登入
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api';
import StarBackground from '../components/StarBackground';

export default function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) { setError('請填寫帳號與密碼'); return; }
    setLoading(true); setError('');
    try {
      const data = await login(username, password);
      localStorage.setItem('tw_token', data.access_token);
      localStorage.setItem('tw_role', data.role);
      localStorage.setItem('tw_name', data.display_name);
      navigate(data.role === 'hrbp' ? '/report' : '/draw');
    } catch {
      setError('帳號或密碼錯誤，請再試一次');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (user, pass) => { setUsername(user); setPassword(pass); setError(''); };

  return (
    <div className="page" style={{ justifyContent: 'center' }}>
      <StarBackground />
      {/* Logo 區 */}
      <div className="animate-fade-up" style={{ textAlign: 'center', marginBottom: 40, zIndex: 10 }}>
        <div style={{ fontSize: '3.5rem', marginBottom: 12, filter: 'drop-shadow(0 0 15px rgba(124,107,255,0.5))' }}>🃏</div>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.5px', color: '#fff' }}>
          TalkWise
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginTop: 6, fontSize: '0.95rem' }}>
          對話錦囊 — 營造平靜、深邃的對話時刻
        </p>
      </div>

      {/* 登入表單 */}
      <form
        onSubmit={handleLogin}
        className="glass-card animate-fade-up delay-1"
        style={{ width: '100%', maxWidth: 380, padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <div className="form-group">
          <label className="form-label">帳號</label>
          <input
            className="form-input"
            placeholder="請輸入帳號"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </div>
        <div className="form-group">
          <label className="form-label">密碼</label>
          <input
            type="password"
            className="form-input"
            placeholder="請輸入密碼"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>
        {error && (
          <p style={{ color: 'var(--color-accent)', fontSize: '0.875rem', textAlign: 'center' }}>{error}</p>
        )}
        <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ marginTop: 4 }}>
          {loading ? '登入中…' : '✨ 開始今天的對話'}
        </button>
      </form>

      {/* 快速試用提示 */}
      <div className="animate-fade-up delay-2" style={{ marginTop: 24, textAlign: 'center' }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginBottom: 12 }}>快速試用帳號</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => fillDemo('manager1', 'talkwise123')}>👔 主管帳號</button>
          <button className="btn btn-ghost btn-sm" onClick={() => fillDemo('hrbp1', 'hrbp2024')}>📊 HRBP 帳號</button>
        </div>
      </div>
    </div>
  );
}
