// 反思頁面：自評分數 + 感性筆記
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { submitReflection, drawCard, commitCard } from '../api';
import StarBackground from '../components/StarBackground';

const SCORE_LABELS = { 1: '幾乎沒做到', 2: '有一點', 3: '還不錯', 4: '做得很好', 5: '完全做到！🎉' };

export default function ReflectPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [sessionId] = useState(state?.sessionId ?? null);
  const [card] = useState(state?.card ?? null);
  const [score, setScore] = useState(3);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // 若直接進入（沒有 state），先快速承諾一張牌再反思
  const [directFlow, setDirectFlow] = useState(!state?.sessionId);
  const [directCard, setDirectCard] = useState(null);
  const [directSessionId, setDirectSessionId] = useState(null);
  const [directLoading, setDirectLoading] = useState(!state?.sessionId);

  useState(() => {
    if (!state?.sessionId) {
      (async () => {
        try {
          const c = await drawCard();
          const s = await commitCard(c.id ?? null);
          setDirectCard(c);
          setDirectSessionId(s.session_id);
        } finally {
          setDirectLoading(false);
        }
      })();
    }
  }, []);

  const activeCard = card ?? directCard;
  const activeSessionId = sessionId ?? directSessionId;

  const handleSubmit = async () => {
    if (!activeSessionId) { setError('找不到對話紀錄，請先去「抽卡」頁承諾一張心法。'); return; }
    setLoading(true); setError('');
    try {
      await submitReflection(activeSessionId, score, note);
      setDone(true);
    } catch (e) {
      setError(e?.response?.data?.detail || '提交失敗，請再試一次');
    } finally {
      setLoading(false);
    }
  };

  // ─── 完成畫面 ─────────────────────────────────────────
  if (done) {
    return (
      <div className="page" style={{ justifyContent: 'center', textAlign: 'center', gap: 24 }}>
        <div className="animate-fade-up" style={{ fontSize: '4rem' }}>🌟</div>
        <div className="animate-fade-up delay-1">
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 12 }}>反思完成！</h2>
          <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.7 }}>
            每一次的反思都是最好的成長。<br/>這份紀錄已安全儲存 🔒
          </p>
        </div>
        <div className="animate-fade-up delay-2" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 300 }}>
          <button className="btn btn-primary btn-lg" onClick={() => navigate('/draw')}>🃏 再抽一張</button>
          <button className="btn btn-ghost" onClick={() => navigate('/report')}>📊 查看月報</button>
        </div>
      </div>
    );
  }

  if (directLoading) {
    return (
      <div className="page" style={{ justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: 12 }}>⏳</div>
        <p style={{ color: 'var(--color-text-muted)' }}>準備反思環境中…</p>
      </div>
    );
  }

  return (
    <div className="page scrollable" style={{ paddingBottom: 100 }}>
      <StarBackground />
      {/* 標題 */}
      <div className="animate-fade-up" style={{ textAlign: 'center', marginBottom: 28, zIndex: 10 }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>對話後反思</p>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 4, color: '#f0f0f0' }}>✍️ 今日收穫</h1>
      </div>

      {/* 心法提示卡 */}
      {activeCard && (
        <div
          className="glass-card animate-fade-up delay-1"
          style={{ width: '100%', maxWidth: 400, padding: 20, marginBottom: 24 }}
        >
          <div style={{ display: 'flex', align: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-primary">今日心法</span>
            {activeCard.tag1_dimension && <span className="badge">{activeCard.tag1_dimension} · {activeCard.tag1_element}</span>}
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>【{activeCard.title}】</h3>
          <div className="divider" />
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontStyle: 'italic', lineHeight: 1.7 }}>
            📝 {activeCard.self_eval_question}
          </p>
        </div>
      )}

      {/* 星體自評 */}
      <div
        className="glass-card animate-fade-up delay-2"
        style={{ width: '100%', maxWidth: 400, padding: 24, marginBottom: 20 }}
      >
        <h3 style={{ fontWeight: 700, marginBottom: 16, textAlign: 'center', color: '#f0f0f0' }}>你今天做到了幾分？</h3>
        <div style={{ padding: '0 20px' }}>
          <input 
            type="range" 
            min="1" max="5" step="1"
            className="score-slider"
            value={score}
            onChange={(e) => setScore(parseInt(e.target.value))}
          />
        </div>
        <p style={{ textAlign: 'center', color: 'var(--color-gold)', fontWeight: 600, marginTop: 20, fontSize: '1rem' }}>
          {SCORE_LABELS[score]}
        </p>
      </div>

      {/* 感性筆記 */}
      <div
        className="glass-card animate-fade-up delay-3"
        style={{ width: '100%', maxWidth: 400, padding: 24, marginBottom: 24 }}
      >
        <h3 style={{ fontWeight: 700, marginBottom: 12 }}>💬 今日亮點 / 新發現</h3>
        <textarea
          className="form-input"
          placeholder="今天對話中最讓你印象深刻的一句話，或你新發現的話術……"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
        />
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: 8 }}>
          🔒 這份筆記僅限你本人可見
        </p>
      </div>

      {error && (
        <p style={{ color: 'var(--color-accent)', fontSize: '0.875rem', textAlign: 'center', marginBottom: 16 }}>{error}</p>
      )}

      <button
        className="btn btn-primary btn-lg animate-fade-up delay-4"
        style={{ width: '100%', maxWidth: 400 }}
        onClick={handleSubmit}
        disabled={loading}
      >
        {loading ? '儲存中…' : '🌟 完成今日反思'}
      </button>
    </div>
  );
}
