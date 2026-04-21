// Touch 手勢 Hook：偵測左右滑動方向
import { useRef, useCallback } from 'react';

/**
 * @param {function} onSwipeRight - 向右滑時觸發
 * @param {function} onSwipeLeft  - 向左滑時觸發
 * @param {number}   threshold    - 最小滑動距離 (px)
 */
export function useSwipe(onSwipeRight, onSwipeLeft, threshold = 60) {
  const startX = useRef(null);

  const handleTouchStart = useCallback((e) => {
    startX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback((e) => {
    if (startX.current === null) return;
    const delta = e.changedTouches[0].clientX - startX.current;
    startX.current = null;

    if (delta > threshold) onSwipeRight?.();
    else if (delta < -threshold) onSwipeLeft?.();
  }, [onSwipeRight, onSwipeLeft, threshold]);

  return { onTouchStart: handleTouchStart, onTouchEnd: handleTouchEnd };
}
