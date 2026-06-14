import React from 'react';
import { motion } from 'framer-motion';
import { FiEye, FiUsers, FiVideo, FiCalendar } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function CreatorDetail({ creator, totalWatches, videos, watchFrequency }) {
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

  const formatMonth = (monthStr) => {
    try {
      const date = new Date(monthStr);
      return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    } catch {
      return monthStr;
    }
  };

  const chartData = (watchFrequency || []).map((item) => ({
    month: formatMonth(item.month),
    count: item.count,
  }));

  const stats = [
    { icon: <FiEye size={20} />, label: 'Total Watches', value: totalWatches, color: '#8B5CF6' },
    { icon: <FiVideo size={20} />, label: 'Videos', value: creator.videoCount || 'N/A', color: '#EC4899' },
    { icon: <FiUsers size={20} />, label: 'Subscribers', value: creator.subscriberCount?.toLocaleString() || 'N/A', color: '#22D3EE' },
  ];

  return (
    <div>
      {/* Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{
          height: 200,
          borderRadius: 16,
          overflow: 'hidden',
          position: 'relative',
          marginBottom: 24,
          background: creator.bannerUrl
            ? `url(${creator.bannerUrl}) center/cover`
            : 'linear-gradient(135deg, #1A1A2E, #2A1A3E, #1A2A3E)',
        }}
      >
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: 24,
          background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <img
              src={creator.thumbnailUrl || `https://ui-avatars.com/api/?name=${creator.name}&background=8B5CF6&color=fff&size=120`}
              alt={creator.name}
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                border: '3px solid rgba(255,255,255,0.2)',
                objectFit: 'cover',
              }}
            />
            <div>
              <h1 style={{ fontSize: 28, fontWeight: 700, color: '#F8FAFC', marginBottom: 4 }}>
                {creator.name}
              </h1>
              {creator.description && (
                <p style={{ fontSize: 14, color: '#94A3B8', maxWidth: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {creator.description}
                </p>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 16,
          marginBottom: 32,
        }}
      >
        {stats.map((stat, i) => (
          <div
            key={i}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 16,
              padding: 20,
              textAlign: 'center',
            }}
          >
            <div style={{ color: stat.color, marginBottom: 8, display: 'flex', justifyContent: 'center' }}>
              {stat.icon}
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#F8FAFC', marginBottom: 4 }}>
              {stat.value}
            </div>
            <div style={{ fontSize: 13, color: '#94A3B8' }}>{stat.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Watch Frequency Chart */}
      {chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 16,
            padding: 24,
            marginBottom: 32,
          }}
        >
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20, color: '#F8FAFC' }}>
            Watch Frequency
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="month"
                stroke="#94A3B8"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="#94A3B8"
                fontSize={12}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  background: '#1A1A2E',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8,
                  color: '#F8FAFC',
                }}
              />
              <Bar
                dataKey="count"
                fill="url(#barGradient)"
                radius={[4, 4, 0, 0]}
              />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#EC4899" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Video Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16, color: '#F8FAFC' }}>
          Watch History ({videos?.length || 0} videos)
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 12,
        }}>
          {(videos || []).map((video, i) => (
            <motion.a
              key={video.videoId + i}
              href={`https://youtube.com/watch?v=${video.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.02, duration: 0.3 }}
              whileHover={{ y: -4, scale: 1.01 }}
              style={{
                display: 'flex',
                gap: 12,
                padding: 12,
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: 12,
                border: '1px solid rgba(255, 255, 255, 0.05)',
                textDecoration: 'none',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.2)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
              }}
            >
              <img
                src={video.videoThumbnail || `https://i.ytimg.com/vi/${video.videoId}/default.jpg`}
                alt={video.videoTitle}
                style={{
                  width: 120,
                  height: 68,
                  borderRadius: 8,
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#F8FAFC',
                  marginBottom: 4,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  lineHeight: 1.4,
                }}>
                  {video.videoTitle}
                </p>
                <p style={{ fontSize: 11, color: '#64748B' }}>
                  {formatDate(video.watchedAt)}
                </p>
              </div>
            </motion.a>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
