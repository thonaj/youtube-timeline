import React from 'react';
import { motion } from 'framer-motion';
import TimelineItem from './TimelineItem';
import TimelineConnector from './TimelineConnector';

export default function TimelineContainer({ timeline, loading }) {
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, padding: '40px 0' }}>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="shimmer"
            style={{
              width: '80%',
              maxWidth: 500,
              height: 100,
              borderRadius: 16,
              background: 'rgba(255, 255, 255, 0.03)',
            }}
          />
        ))}
      </div>
    );
  }

  if (!timeline || timeline.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '80px 24px',
        color: '#94A3B8',
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div style={{ fontSize: 64, marginBottom: 16 }}>🎬</div>
          <h2 style={{ fontSize: 24, fontWeight: 600, marginBottom: 12, color: '#F8FAFC' }}>
            No watch history yet
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.6, maxWidth: 400, margin: '0 auto' }}>
            Import your YouTube Takeout data to see your watching timeline come to life.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', padding: '20px 0' }}>
      <TimelineConnector />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {timeline.map((item, index) => (
          <TimelineItem
            key={item.creatorId}
            item={item}
            index={index}
            isLeft={index % 2 === 0}
          />
        ))}
      </div>
    </div>
  );
}
