import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiEye, FiCalendar } from 'react-icons/fi';

export default function TimelineItem({ item, index, isLeft }) {
  const navigate = useNavigate();

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: isLeft ? 'flex-start' : 'flex-end',
      padding: '12px 0',
      position: 'relative',
      width: '100%',
    }}>
      <motion.div
        initial={{ opacity: 0, x: isLeft ? -60 : 60, y: 30 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{
          type: 'spring',
          stiffness: 100,
          damping: 20,
          delay: index * 0.05,
        }}
        whileHover={{ scale: 1.02, y: -4 }}
        onClick={() => navigate(`/creator/${item.creatorId}`)}
        style={{
          width: 'calc(50% - 40px)',
          maxWidth: 480,
          cursor: 'pointer',
        }}
      >
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 16,
          padding: 20,
          transition: 'all 0.3s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
          e.currentTarget.style.boxShadow = '0 0 30px rgba(139, 92, 246, 0.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.boxShadow = 'none';
        }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <img
              src={item.thumbnailUrl || `https://ui-avatars.com/api/?name=${item.creatorName}&background=8B5CF6&color=fff&size=80`}
              alt={item.creatorName}
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid rgba(139, 92, 246, 0.3)',
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#F8FAFC',
                marginBottom: 4,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {item.creatorName}
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 13, color: '#94A3B8' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <FiCalendar size={12} />
                  {formatDate(item.firstWatched)}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <FiEye size={12} />
                  {item.videoCount} videos
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Timeline dot */}
      <div style={{
        position: 'absolute',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 16,
        height: 16,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
        border: '3px solid #0A0A0F',
        zIndex: 2,
        boxShadow: '0 0 15px rgba(139, 92, 246, 0.4)',
      }} />
    </div>
  );
}
