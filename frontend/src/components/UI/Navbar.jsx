import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { FiLogOut, FiClock } from 'react-icons/fi';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: 'rgba(10, 10, 15, 0.8)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        padding: '0 24px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <FiClock size={24} color="#8B5CF6" />
        <span style={{
          fontSize: 20,
          fontWeight: 700,
          background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          YouTube Timeline
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {user ? (
          <>
            <Link
              to="/timeline"
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 500,
                color: location.pathname === '/timeline' ? '#8B5CF6' : '#94A3B8',
                textDecoration: 'none',
                transition: 'color 0.2s',
              }}
            >
              Timeline
            </Link>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 12px',
              borderRadius: 12,
              background: 'rgba(255, 255, 255, 0.05)',
            }}>
              <img
                src={user.avatarUrl}
                alt={user.name}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  objectFit: 'cover',
                }}
              />
              <span style={{ fontSize: 14, color: '#F8FAFC', fontWeight: 500 }}>
                {user.name}
              </span>
            </div>
            <button
              onClick={logout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 16px',
                borderRadius: 8,
                background: 'rgba(255, 255, 255, 0.05)',
                color: '#94A3B8',
                fontSize: 14,
                border: '1px solid rgba(255, 255, 255, 0.1)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 0, 0, 0.1)';
                e.currentTarget.style.color = '#FF4444';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                e.currentTarget.style.color = '#94A3B8';
              }}
            >
              <FiLogOut size={16} />
              Logout
            </button>
          </>
        ) : (
          <span style={{ fontSize: 14, color: '#94A3B8' }}>
            Sign in to view your timeline
          </span>
        )}
      </div>
    </motion.nav>
  );
}
