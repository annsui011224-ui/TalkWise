// 星空背景組件
import React, { useMemo } from 'react';

export default function StarBackground() {
  const stars = useMemo(() => {
    return Array.from({ length: 80 }).map((_, i) => ({
      id: i,
      size: Math.random() * 2 + 1,
      top: Math.random() * 100,
      left: Math.random() * 100,
      delay: Math.random() * 5,
      duration: Math.random() * 3 + 2
    }));
  }, []);

  return (
    <div className="stars-container">
      <div className="nebula"></div>
      {stars.map(star => (
        <div 
          key={star.id} 
          className="star" 
          style={{
            width: star.size,
            height: star.size,
            top: `${star.top}%`,
            left: `${star.left}%`,
            '--delay': `${star.delay}s`,
            '--duration': `${star.duration}s`,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`
          }}
        />
      ))}
    </div>
  );
}
