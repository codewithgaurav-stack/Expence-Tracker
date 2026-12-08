import React, { useMemo, useState, useEffect } from 'react';
import { useProfile } from '../../context/ProfileContext';
import { useTheme } from '../../context/ThemeContext';

function SidebarFoot({ setActiveView, activeView }) {
  const { profile } = useProfile();
  const { isDarkMode } = useTheme();
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);

  const safeProfile = profile || {};

  useEffect(() => {
    setAvatarLoadFailed(false);
  }, [safeProfile.avatar]);

  const initials = useMemo(() => {
    const trimmedName = (safeProfile.name || '').trim();
    if (!trimmedName) return 'GK';

    return trimmedName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase();
  }, [safeProfile.name]);

  const isSettingsActive = activeView === 'settings';
  const isProfileActive = activeView === 'profile';
  const showAvatarImage = Boolean(safeProfile.avatar) && !avatarLoadFailed;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        paddingTop: '15px',
        borderTop: isDarkMode ? '1px solid #334155' : '1px solid #e2e8f0',
        width: '100%',
        boxSizing: 'border-box'
      }}
    >
      {/* 1. Settings Link */}
      <button
        type="button"
        onClick={() => setActiveView?.('settings')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '8px 12px',
          borderRadius: '8px',
          color: isSettingsActive
            ? isDarkMode
              ? '#ffffff'
              : '#0f172a'
            : '#94a3b8',
          backgroundColor: isSettingsActive
            ? isDarkMode
              ? '#334155'
              : '#e2e8f0'
            : 'transparent',
          textDecoration: 'none',
          fontSize: '15px',
          border: 'none',
          cursor: 'pointer',
          width: '100%',
          textAlign: 'left',
          transition: 'background-color 0.2s, color 0.2s'
        }}
      >
        <span>⚙️</span>
        <span>Settings</span>
      </button>

      {/* 2. User Profile Card */}
      <button
        type="button"
        onClick={() => setActiveView?.('profile')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '8px 12px',
          borderRadius: '8px',
          backgroundColor: isProfileActive
            ? isDarkMode
              ? '#334155'
              : '#e2e8f0'
            : isDarkMode
              ? '#0f172a'
              : '#f8fafc',
          cursor: 'pointer',
          border: isProfileActive
            ? isDarkMode
              ? '1px solid #475569'
              : '1px solid #cbd5e1'
            : '1px solid transparent',
          width: '100%',
          textAlign: 'left',
          transition: 'background-color 0.2s, border 0.2s'
        }}
      >
        <div
          style={{
            width: '35px',
            height: '35px',
            borderRadius: '50%',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #3b82f6 0%, #a855f7 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '14px',
            flexShrink: 0
          }}
        >
          {showAvatarImage ? (
            <img
              src={safeProfile.avatar}
              alt="Profile"
              onError={() => setAvatarLoadFailed(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            initials
          )}
        </div>

        <div style={{ overflow: 'hidden', flex: 1 }}>
          <p
            style={{
              margin: 0,
              fontSize: '14px',
              fontWeight: '600',
              color: isDarkMode ? '#ffffff' : '#0f172a',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {safeProfile.name || 'User'}
          </p>
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            {safeProfile.plan || 'Free Plan'}
          </span>
        </div>
      </button>
    </div>
  );
}

export default SidebarFoot;