import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';

const ProfileContext = createContext(null);

const DEFAULT_PROFILE = {
  name: 'Gaurav Kumar',
  email: 'gaurav.kumar@example.com',
  phone: '+91 98765 43210',
  location: 'Araria, Bihar, India',
  occupation: 'Computer Science Engineering Student & Developer',
  bio: 'Building responsive web applications and managing personal finances efficiently.',
  plan: 'Free Plan',
  avatar: ''
};

function safeGetItem(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeParseJSON(rawValue, fallback) {
  if (!rawValue) return fallback;
  try {
    const parsed = JSON.parse(rawValue);
    return parsed && typeof parsed === 'object' ? { ...fallback, ...parsed } : fallback;
  } catch {
    return fallback;
  }
}

export const ProfileProvider = ({ children }) => {
  const { currentUser } = useAuth();

  const userEmail =
    typeof currentUser === 'object' && currentUser !== null
      ? currentUser.email
      : currentUser;
  const userKey = userEmail || 'default';
  const storageKey = `tracker_profile_${userKey}`;

  const [profile, setProfile] = useState(() => {
    const saved = safeGetItem(storageKey) || safeGetItem('tracker_profile');
    return safeParseJSON(saved, DEFAULT_PROFILE);
  });

  // Reload profile when active user changes
  useEffect(() => {
    const saved = safeGetItem(storageKey);
    setProfile(safeParseJSON(saved, DEFAULT_PROFILE));
  }, [storageKey]);

  // Save profile safely to user-scoped localStorage
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(profile));
    } catch (err) {
      console.warn('Failed to save profile to localStorage:', err);
    }
  }, [profile, storageKey]);

  const updateProfile = useCallback((newProfile) => {
    setProfile((prev) => {
      const updates = typeof newProfile === 'function' ? newProfile(prev) : newProfile;
      if (!updates || typeof updates !== 'object') return prev;
      return { ...prev, ...updates };
    });
  }, []);

  const value = useMemo(
    () => ({ profile, updateProfile }),
    [profile, updateProfile]
  );

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};