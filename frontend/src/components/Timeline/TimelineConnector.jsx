import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function TimelineConnector() {
  const { scrollYProgress } = useScroll();
  const height = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <div style={{
      position: 'absolute',
      left: '50%',
      top: 0,
      bottom: 0,
      transform: 'translateX(-50%)',
      width: 2,
      zIndex: 0,
    }}>
      {/* Static background line */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 1,
      }} />
      {/* Animated gradient line */}
      <motion.div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height,
          background: 'linear-gradient(180deg, #8B5CF6, #EC4899, #22D3EE)',
          borderRadius: 1,
          boxShadow: '0 0 10px rgba(139, 92, 246, 0.3), 0 0 20px rgba(236, 72, 153, 0.1)',
        }}
      />
    </div>
  );
}
