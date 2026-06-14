import React from 'react';
import { motion } from 'framer-motion';

export default function GradientButton({
  children,
  onClick,
  style,
  size = 'md',
  disabled = false,
  loading = false,
  ...props
}) {
  const sizes = {
    sm: { padding: '8px 20px', fontSize: 13 },
    md: { padding: '12px 28px', fontSize: 15 },
    lg: { padding: '16px 36px', fontSize: 17 },
  };

  const s = sizes[size];

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.03, boxShadow: '0 0 30px rgba(139, 92, 246, 0.4)' } : undefined}
      whileTap={!disabled ? { scale: 0.97 } : undefined}
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        padding: s.padding,
        fontSize: s.fontSize,
        fontWeight: 600,
        borderRadius: 12,
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
        color: '#FFFFFF',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        transition: 'all 0.3s ease',
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
      {...props}
    >
      {loading && (
        <span
          style={{
            width: 16,
            height: 16,
            border: '2px solid rgba(255,255,255,0.3)',
            borderTopColor: '#FFF',
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite',
          }}
        />
      )}
      {children}
    </motion.button>
  );
}
