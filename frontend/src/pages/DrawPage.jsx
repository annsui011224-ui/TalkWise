// 抽卡頁面：反蓋牌 → 翻牌 → 右滑換牌 → 打勾承諾
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { drawCard, commitCard } from '../api';
import { useSwipe } from '../hooks/useSwipe';
import StarBackground from '../components/StarBackground';

// 牌面裝飾符號
const CARD_DECORATIONS = ['🌀', '⭐', '🔮', '✨', '🌙', '💎', '🗝️', '🌸'];

export default function DrawPage() {
  const navigate = useNavigate();
  const [card, setCard] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [swipeClass, setSwipeClass] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [commitMsg, setCommitMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const decorRef = useRef(CARD_DECORATIONS[Math.floor(Math.random() * CARD_DECORATIONS.length)]);
  const name = localStorage.getItem('tw_name') || '你';

  const fetchNewCard = async () => {
    setLoading(true);
    setFlipped(false);
    setSwipeClass('');
    setCard(null);
    try {
      const data = await drawCard();
      setCard(data);
    } finally {
      setLoading(false);
    }
  };

  // 初次進入自動抽卡
  useState(() => { fetchNewCard(); }, []);

  const handleFlip = () => {
    if (!card || loading) return;
    setFlipped(true);
  };

  const handleSwipeRight = () => {
    if (!flipped || loading) return;
    setSwipeClass('swipe-right');
    setTimeout(() => {
      decorRef.current = CARD_DECORATIONS[Math.floor(Math.random() * CARD_DECORATIONS.length)];
      fetchNewCard();
    }, 450);
  };

  const handleCommit = async () => {
    if (!card || loading || !flipped) return;
    setLoading(true);
    try {
      const res = await commitCard(card.id ?? null);
      setSessionId(res.session_id);
      setCommitMsg(res.message);
      setConfirming(true);
    } finally {
      setLoading(false);
    }
  };

  const swipeHandlers = useSwipe(handleSwipeRight, undefined);

  // 根據 KRA 維度決定發光顏色
  const getGlowClass = () => {
    if (!card) return '';
    const dim = card.tag1_dimension;
    if (dim?.includes('帶領團隊')) return 'glow-leading';
    if (dim?.includes('發展個人')) return 'glow-developing';
    if (dim?.includes('完成任務')) return 'glow-tasks';
    return '';
  };

  // ─── 承諾確認畫面 ─────────────────────────────────────
  if (confirming) {
    return (
      <div className="page" style={{ justifyContent: 'center', textAlign: 'center', gap: 24 }}>
        <div className="animate-fade-up" style={{ fontSize: '4rem' }}>🎯</div>
        <div className="animate-fade-up delay-1">
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 12 }}>承諾成功！</h2>
          <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.7, maxWidth: 300, margin: '0 auto' }}>
            {commitMsg}
          </p>
        </div>
        <div className="animate-fade-up delay-2" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 300 }}>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => navigate('/reflect', { state: { sessionId, card } })}
          >
            ✍️ 對話後來反思
          </button>
          <button className="btn btn-ghost" onClick={() => { setConfirming(false); fetchNewCard(); }}>
            再抽一張 →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page scrollable" style={{ paddingBottom: 100 }}>
      <StarBackground />
      
      {/* 標題 */}
      <div className="animate-fade-up" style={{ textAlign: 'center', marginBottom: 32, zIndex: 10 }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Hi {name}！</p>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 4, color: '#f0f0f0' }}>今天的錦囊</h1>
        {!flipped && card && (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: 8 }}>
            點擊牌面，揭曉今天的心法 ✨
          </p>
        )}
      </div>

      {/* 抽卡區 */}
      <div
        className={`card-scene animate-fade-up delay-1 ${swipeClass}`}
        {...swipeHandlers}
      >
        <div className={`card-inner ${flipped ? 'flipped' : ''}`} onClick={handleFlip}>
          {/* 背面（星空封底） */}
          <div className="card-face card-back">
            <div style={{ fontSize: '5rem', marginBottom: 16, filter: 'drop-shadow(0 0 20px rgba(124,107,255,0.8))' }}>
              {loading ? '⌛' : decorRef.current}
            </div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-primary-light)' }}>
              {loading ? '抽取中…' : '神秘錦囊'}
            </h2>
          </div>
          {/* 正面（心法內容）+ 動態光暈 */}
          <div className={`card-face card-front ${flipped ? getGlowClass() : ''}`}>
            {card && (
              <>
                {card.is_surprise ? (
                  <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>✨</div>
                ) : (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 16 }}>
                    {card.tag1_dimension && (
                        <span className={`badge ${
                            card.tag1_dimension.includes('帶領團隊') ? 'badge-gold' : 
                            card.tag1_dimension.includes('發展個人') ? 'badge-success' : 'badge-primary'
                        }`}>{card.tag1_dimension}</span>
                    )}
                    {card.tag1_element  && <span className="badge">{card.tag1_element}</span>}
                  </div>
                )}
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 16, color: '#fff' }}>
                  【{card.title}】
                </h2>
                <div className="divider" />
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', lineHeight: 1.8, padding: '0 10px' }}>
                  {card.action_prompt}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 操作按鈕（翻牌後顯示） */}
      {flipped && card && (
        <div
          className="animate-fade-up"
          style={{ display: 'flex', gap: 20, marginTop: 40, alignItems: 'center', zIndex: 10 }}
        >
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
            承諾練習心法
          </div>
          <button
            className="btn btn-primary btn-icon"
            style={{ width: 64, height: 64, fontSize: '2rem' }}
            onClick={handleCommit}
            disabled={loading}
          >
            ✅
          </button>
        </div>
      )}

      {/* 右下角換牌 Icon */}
      {flipped && !loading && (
        <button 
          onClick={handleSwipeRight}
          className="btn btn-ghost btn-icon animate-fade-up"
          style={{ 
            position: 'fixed', 
            bottom: 100, 
            right: 24, 
            zIndex: 100,
            width: 56, hieght: 56,
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '50%',
            boxShadow: '0 4px 15px rgba(0,0,0,0.3)'
          }}
          title="換一張"
        >
          🔄
        </button>
      )}
    </div>
  );
}
