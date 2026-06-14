import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function ParallaxLayer({ children, speed = 0.5, style }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [speed * 100, speed * -100]);

  return (
    <div ref={ref} style={{ position: 'relative', ...style }}>
      <motion.div style={{ y }}>
        {children}
      </motion.div>
    </div>
  );
}
