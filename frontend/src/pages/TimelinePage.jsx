import React, { useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { useTimeline } from '../hooks/useTimeline';
import TimelineContainer from '../components/Timeline/TimelineContainer';
import ClickSparkle from '../components/Effects/ClickSparkle';
import { FiTrendingUp, FiCalendar } from 'react-icons/fi';

function PaginationBar({ page, totalPages, goToPage }) {
  const handlePageChange = useCallback((pageNum) => {
    goToPage(pageNum);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [goToPage]);

  if (totalPages <= 1) return null;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      flexWrap: 'wrap',
    }}>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => handlePageChange(page - 1)}
        disabled={page <= 1}
        style={{
          padding: '10px 20px',
          borderRadius: 8,
          border: '1px solid rgba(148, 163, 184, 0.2)',
          background: 'rgba(148, 163, 184, 0.05)',
          color: page <= 1 ? '#475569' : '#94A3B8',
          fontSize: 14,
          cursor: page <= 1 ? 'not-allowed' : 'pointer',
          opacity: page <= 1 ? 0.4 : 1,
        }}
      >
        ← Prev
      </motion.button>

      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        {(() => {
          const buttons = [];
          const start = Math.max(1, page - 2);
          const end = Math.min(totalPages, page + 2);
          
          if (start > 1) {
            buttons.push(
              <motion.button
                key="first"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePageChange(1)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 6,
                  border: 'none',
                  background: 'transparent',
                  color: '#94A3B8',
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                1
              </motion.button>
            );
            if (start > 2) {
              buttons.push(<span key="dots1" style={{ color: '#475569', padding: '0 4px' }}>...</span>);
            }
          }
          
          for (let i = start; i <= end; i++) {
            buttons.push(
              <motion.button
                key={i}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePageChange(i)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 6,
                  border: i === page ? '1px solid #8B5CF6' : 'none',
                  background: i === page ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                  color: i === page ? '#C4B5FD' : '#94A3B8',
                  fontSize: 13,
                  fontWeight: i === page ? 600 : 400,
                  cursor: 'pointer',
                }}
              >
                {i}
              </motion.button>
            );
          }
          
          if (end < totalPages) {
            if (end < totalPages - 1) {
              buttons.push(<span key="dots2" style={{ color: '#475569', padding: '0 4px' }}>...</span>);
            }
            buttons.push(
              <motion.button
                key="last"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handlePageChange(totalPages)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 6,
                  border: 'none',
                  background: 'transparent',
                  color: '#94A3B8',
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                {totalPages}
              </motion.button>
            );
          }
          
          return buttons;
        })()}
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => handlePageChange(page + 1)}
        disabled={page >= totalPages}
        style={{
          padding: '10px 20px',
          borderRadius: 8,
          border: '1px solid rgba(148, 163, 184, 0.2)',
          background: 'rgba(148, 163, 184, 0.05)',
          color: page >= totalPages ? '#475569' : '#94A3B8',
          fontSize: 14,
          cursor: page >= totalPages ? 'not-allowed' : 'pointer',
          opacity: page >= totalPages ? 0.4 : 1,
        }}
      >
        Next →
      </motion.button>
    </div>
  );
}

export default function TimelinePage() {
  const { user, loading: authLoading } = useAuth();
  const { items, loading, error, page, totalPages, totalItems, goToPage, year, changeYear } = useTimeline();

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const yrs = [];
    for (let y = currentYear; y >= 2011; y--) {
      yrs.push(y);
    }
    return yrs;
  }, []);

  if (authLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div className="typing-dot" />
        <div className="typing-dot" />
        <div className="typing-dot" />
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 24px',
        textAlign: 'center',
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div style={{ fontSize: 64, marginBottom: 16 }}>🔒</div>
          <h2 style={{ fontSize: 24, fontWeight: 600, marginBottom: 12, color: '#F8FAFC' }}>
            Sign in to view your timeline
          </h2>
          <p style={{ fontSize: 16, color: '#94A3B8', maxWidth: 400 }}>
            Please sign in with Google to see your personalized YouTube watching timeline.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <ClickSparkle>
      <div style={{
        minHeight: '100vh',
        paddingTop: 96,
        paddingBottom: 80,
      }}>
        <div className="page-container">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 40,
            }}
          >
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <FiTrendingUp size={20} color="#FFF" />
            </div>
            <div>
              <h1 className="section-title" style={{ marginBottom: 4 }}>
                Your <span className="gradient-text">Timeline</span>
              </h1>
              <p style={{ fontSize: 14, color: '#94A3B8' }}>
                {totalItems} creators in your watch history
              </p>
            </div>
          </motion.div>

          {/* Year Filter */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            style={{ marginBottom: 32 }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: '#94A3B8',
                fontSize: 14,
              }}>
                <FiCalendar size={16} />
                <span>Filter by year:</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => changeYear(null)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 8,
                    border: year === null ? '1px solid #8B5CF6' : '1px solid rgba(148, 163, 184, 0.2)',
                    background: year === null ? 'rgba(139, 92, 246, 0.15)' : 'rgba(148, 163, 184, 0.05)',
                    color: year === null ? '#C4B5FD' : '#94A3B8',
                    fontSize: 13,
                    fontWeight: year === null ? 600 : 400,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  All
                </motion.button>
                {years.map(y => (
                  <motion.button
                    key={y}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => changeYear(y)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 8,
                      border: year === y ? '1px solid #8B5CF6' : '1px solid rgba(148, 163, 184, 0.2)',
                      background: year === y ? 'rgba(139, 92, 246, 0.15)' : 'rgba(148, 163, 184, 0.05)',
                      color: year === y ? '#C4B5FD' : '#94A3B8',
                      fontSize: 13,
                      fontWeight: year === y ? 600 : 400,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {y}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Top Pagination */}
          {!loading && <PaginationBar page={page} totalPages={totalPages} goToPage={goToPage} />}

          {/* Timeline */}
          <TimelineContainer timeline={items} loading={loading} />

          {/* Bottom Pagination */}
          {!loading && (
            <div style={{ marginTop: 32 }}>
              <PaginationBar page={page} totalPages={totalPages} goToPage={goToPage} />
            </div>
          )}
        </div>
      </div>
    </ClickSparkle>
  );
}
