// 月報頁面：主管個人化雷達圖 vs HRBP 組織統計
import { useState, useEffect } from 'react';
import { getManagerReport, getOrgReport } from '../api';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function ReportPage() {
  const role = localStorage.getItem('tw_role');
  const name = localStorage.getItem('tw_name');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      try {
        const res = role === 'hrbp' 
          ? await getOrgReport(year, month) 
          : await getManagerReport(year, month);
        setData(res);
      } catch (err) {
        setError('無法取得報告資料，請稍後再試');
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [role, year, month]);

  if (loading) return <div className="page" style={{ justifyContent: 'center' }}><p>載入報告中…</p></div>;
  if (error) return <div className="page" style={{ justifyContent: 'center' }}><p style={{color: 'var(--color-accent)'}}>{error}</p></div>;

  const radarChartData = {
    labels: data?.radar?.labels || [],
    datasets: [
      {
        label: role === 'hrbp' ? '全組織練習次數' : '個人練習次數',
        data: data?.radar?.values || [],
        backgroundColor: 'rgba(124, 107, 255, 0.2)',
        borderColor: '#7c6bff',
        borderWidth: 2,
        pointBackgroundColor: '#7c6bff',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#7c6bff',
      },
    ],
  };

  const radarOptions = {
    scales: {
      r: {
        angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' },
        pointLabels: { color: 'rgba(232, 234, 240, 0.7)', font: { size: 10 } },
        ticks: { display: false, stepSize: 1 },
        suggestedMin: 0,
      },
    },
    plugins: {
      legend: { display: false },
    },
  };

  return (
    <div className="page scrollable" style={{ paddingBottom: 100 }}>
      {/* 標題區 */}
      <div className="animate-fade-up" style={{ textAlign: 'center', marginBottom: 24 }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{year} 年 {month} 月報告</p>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: 4 }}>
          {role === 'hrbp' ? '📊 組織領導力轉型' : '👣 成長足跡'}
        </h1>
      </div>

      {/* 關鍵指標卡片 */}
      <div className="animate-fade-up delay-1" style={{ display: 'flex', gap: 12, width: '100%', maxWidth: 440, marginBottom: 24 }}>
        <div className="stat-card glass-card">
          <div className="stat-number">{data.total_sessions}</div>
          <div className="stat-label">成長對話</div>
        </div>
        <div className="stat-card glass-card">
          <div className="stat-number">{data.total_reflections}</div>
          <div className="stat-label">完成反思</div>
        </div>
        <div className="stat-card glass-card">
          <div className="stat-number">{data.avg_score || '-'}</div>
          <div className="stat-label">平均自評</div>
        </div>
      </div>

      {/* 雷達圖卡片 */}
      <div className="glass-card animate-fade-up delay-2" style={{ width: '100%', maxWidth: 440, padding: 24, marginBottom: 24 }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20, textAlign: 'center' }}>心法掌握雷達圖</h3>
        <div style={{ width: '100%', height: 320 }}>
          <Radar data={radarChartData} options={radarOptions} />
        </div>
      </div>

      {/* 說明或組織摘要 */}
      <div className="glass-card animate-fade-up delay-3" style={{ width: '100%', maxWidth: 440, padding: 20 }}>
        <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 12 }}>
          {role === 'hrbp' ? '🔍 組織洞察' : '💡 成長建議'}
        </h4>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
          {role === 'hrbp' 
            ? `本月共有 ${data.total_managers} 位主管積極參與，主要練習集中在「發展個人」維度。建議下個月可鼓勵主管加強「完成任務」的目標衡量。`
            : `做得好，${name}！你在「回饋對話」與「理解支持」表現亮眼。下次對話可以試試挑戰「完成任務」中的「風險管理」卡片。`}
        </p>
      </div>
      
      <button 
        className="btn btn-ghost btn-sm animate-fade-up delay-4" 
        style={{ marginTop: 32 }}
        onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
      >
        登出
      </button>
    </div>
  );
}
