import React, { useState, useCallback } from 'react';
import Confetti from 'react-confetti';

export default function ClickSparkle({ children }) {
  const [sparkles, setSparkles] = useState([]);

  const handleClick = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now();
    setSparkles((prev) => [
      ...prev,
      {
        id,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        width: rect.width,
        height: rect.height,
      },
    ]);
    setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => s.id !== id));
    }, 2000);
  }, []);

  return (
    <div onClick={handleClick} style={{ position: 'relative', cursor: 'pointer' }}>
      {children}
      {sparkles.map((s) => (
        <div
          key={s.id}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: s.width,
            height: s.height,
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          <Confetti
            width={s.width}
            height={s.height}
            numberOfPieces={20}
            recycle={false}
            colors={['#8B5CF6', '#EC4899', '#22D3EE', '#FF0080', '#F8FAFC']}
            confettiSource={{
              x: s.x,
              y: s.y,
              w: 10,
              h: 10,
            }}
          />
        </div>
      ))}
    </div>
  );
}
