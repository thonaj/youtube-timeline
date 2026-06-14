import React, { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FiUpload, FiArrowRight, FiClock } from 'react-icons/fi';
import ParticlesBackground from '../components/Effects/ParticlesBackground';
import GlassCard from '../components/UI/GlassCard';
import GradientButton from '../components/UI/GradientButton';
import { useAuth } from '../hooks/useAuth';
import { importApi } from '../services/api';
import { toast } from 'react-toastify';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleGoogleLogin = useCallback(async () => {
    try {
      const client = google.accounts.oauth2.initCodeClient({
        client_id: googleClientId,
        scope: 'openid email profile',
        ux_mode: 'popup',
        callback: async (response) => {
          if (response.code) {
            try {
              const apiResponse = await fetch('/api/auth/google', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: response.code }),
              });
              if (apiResponse.ok) {
                const data = await apiResponse.json();
                localStorage.setItem('yt_timeline_user', JSON.stringify(data.user));
                localStorage.setItem('yt_timeline_token', data.token);
                window.location.href = '/timeline';
              } else {
                toast.error('Google sign-in failed. Please try again.');
              }
            } catch (err) {
              toast.error('Failed to authenticate with server');
            }
          }
        },
      });
      client.requestCode();
    } catch (err) {
      console.error('Google sign-in error:', err);
      toast.error('Google sign-in is not configured');
    }
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const response = await importApi.uploadTakeout(file);
      toast.success(`Imported ${response.data.totalImported} watch events!`);
      navigate('/timeline');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to import file');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <ParticlesBackground />

      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 600,
        height: 600,
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, type: 'spring', stiffness: 80 }}
        style={{
          position: 'relative',
          zIndex: 1,
          textAlign: 'center',
          padding: '0 24px',
          maxWidth: 520,
        }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          style={{
            width: 80,
            height: 80,
            borderRadius: 24,
            background: 'linear-gradient(135deg, #8B5CF6, #EC4899)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 32px',
            boxShadow: '0 0 40px rgba(139, 92, 246, 0.3)',
          }}
        >
          <FiClock size={40} color="#FFF" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          style={{
            fontSize: 48,
            fontWeight: 800,
            marginBottom: 16,
            lineHeight: 1.1,
          }}
        >
          <span className="gradient-text">YouTube</span>{' '}
          <span style={{ color: '#F8FAFC' }}>Timeline</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          style={{
            fontSize: 18,
            color: '#94A3B8',
            lineHeight: 1.6,
            marginBottom: 40,
          }}
        >
          Visualize your YouTube watching history as a beautiful, interactive timeline.
          Discover your viewing patterns and favorite creators.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <GlassCard padding={32} glow>
            {user ? (
              <div>
                <p style={{
                  fontSize: 14,
                  color: '#94A3B8',
                  marginBottom: 20,
                }}>
                  Welcome back, <span style={{ color: '#F8FAFC', fontWeight: 600 }}>{user.name}</span>
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <GradientButton size="lg" onClick={() => navigate('/timeline')}>
                    View Your Timeline
                    <FiArrowRight size={18} />
                  </GradientButton>
                  <div style={{ position: 'relative' }}>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,.html,.zip"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      style={{
                        width: '100%',
                        padding: '12px 28px',
                        fontSize: 15,
                        fontWeight: 600,
                        borderRadius: 12,
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        background: 'rgba(255, 255, 255, 0.05)',
                        color: '#F8FAFC',
                        cursor: uploading ? 'not-allowed' : 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        opacity: uploading ? 0.5 : 1,
                      }}
                    >
                      <FiUpload size={16} />
                      {uploading ? 'Importing...' : 'Import Google Takeout'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <p style={{
                  fontSize: 14,
                  color: '#94A3B8',
                  marginBottom: 20,
                }}>
                  Sign in with Google to get started
                </p>
                <GradientButton size="lg" onClick={handleGoogleLogin}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Sign in with Google
                </GradientButton>
              </div>
            )}
          </GlassCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
            marginTop: 48,
          }}
        >
          {[
            { emoji: '📊', title: 'Visual Timeline', desc: 'See your watch history come alive' },
            { emoji: '🎯', title: 'Creator Insights', desc: 'Deep dive into your favorite channels' },
            { emoji: '📁', title: 'Takeout Import', desc: 'Upload your Google data easily' },
          ].map((feature, i) => (
            <div key={i} style={{ textAlign: 'center', padding: 16 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{feature.emoji}</div>
              <h4 style={{ fontSize: 14, fontWeight: 600, color: '#F8FAFC', marginBottom: 4 }}>
                {feature.title}
              </h4>
              <p style={{ fontSize: 12, color: '#64748B', lineHeight: 1.4 }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
}
