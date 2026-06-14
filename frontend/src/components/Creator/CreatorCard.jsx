import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiEye, FiCalendar, FiArrowRight } from 'react-icons/fi';

export default function CreatorCard({ item, index }) {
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
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ delay: index * 0.05, type: 'spring', stiffness: 100, damping: 20 }}
      whileHover={{ y: -6, scale: 1.02 }}
      onClick={() => navigate(`/creator/${item.creatorId}`)}
      style={{
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 16,
        padding: 24,
        cursor: 'pointer',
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
          src={item.thumbnailUrl || `https://ui-avatars.com/api/?name=${item.name}&background=8B5CF6&color=fff&size=80`}
          alt={item.name}
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            objectFit: 'cover',
            border: '2px solid rgba(139, 92, 246, 0.3)',
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            fontSize: 18,
            fontWeight: 600,
            color: '#F8FAFC',
            marginBottom: 6,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {item.name}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 13, color: '#94A3B8' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <FiCalendar size={12} />
              First watched: {formatDate(item.firstWatched)}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <FiEye size={12} />
              {item.watchCount} videos
            </span>
          </div>
        </div>
        <FiArrowRight size={20} color="#94A3B8" style={{ flexShrink: 0 }} />
      </div>
    </motion.div>
  );
}
