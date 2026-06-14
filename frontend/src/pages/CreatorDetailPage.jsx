import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { useCreatorDetail } from '../hooks/useTimeline';
import CreatorDetail from '../components/Creator/CreatorDetail';

export default function CreatorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { creator, loading, error } = useCreatorDetail(id);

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
        <div style={{ fontSize: 64, marginBottom: 16 }}>🔒</div>
        <h2 style={{ fontSize: 24, fontWeight: 600, marginBottom: 12, color: '#F8FAFC' }}>
          Sign in to view creator details
        </h2>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      paddingTop: 96,
      paddingBottom: 80,
    }}>
      <div className="page-container">
        {/* Back button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => navigate(-1)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 20px',
            borderRadius: 10,
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#94A3B8',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
            marginBottom: 24,
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            e.currentTarget.style.color = '#F8FAFC';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
            e.currentTarget.style.color = '#94A3B8';
          }}
        >
          <FiArrowLeft size={16} />
          Back to Timeline
        </motion.button>

        {/* Loading */}
        {loading && (
          <div style={{ padding: '40px 0' }}>
            <div className="shimmer" style={{
              height: 200,
              borderRadius: 16,
              marginBottom: 24,
              background: 'rgba(255, 255, 255, 0.03)',
            }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {[1, 2, 3].map((i) => (
                <div key={i} className="shimmer" style={{
                  height: 100,
                  borderRadius: 16,
                  background: 'rgba(255, 255, 255, 0.03)',
                }} />
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{
            textAlign: 'center',
            padding: '60px 24px',
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>😕</div>
            <h2 style={{ fontSize: 20, fontWeight: 600, color: '#F8FAFC', marginBottom: 8 }}>
              Could not load creator
            </h2>
            <p style={{ fontSize: 14, color: '#94A3B8' }}>{error}</p>
          </div>
        )}

        {/* Creator Detail */}
        {creator && !loading && (
          <CreatorDetail
            creator={creator}
            totalWatches={creator.recentVideos?.length || 0}
            videos={creator.recentVideos || []}
            watchFrequency={[]}
          />
        )}
      </div>
    </div>
  );
}
