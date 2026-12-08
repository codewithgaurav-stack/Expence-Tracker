import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext(null);

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

async function safeJsonResponse(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { success: false, message: 'Invalid server response. Please try again.' };
  }
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = readStorage('tracker_current_user');
    if (!savedUser) return null;
    try {
      return JSON.parse(savedUser);
    } catch {
      return savedUser;
    }
  });

  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOtpStep, setIsOtpStep] = useState(false);

  // Forgot Password States
  const [isForgotStep, setIsForgotStep] = useState(false);
  const [forgotOtpSent, setForgotOtpSent] = useState(false);

  const isAuthenticated = Boolean(currentUser);

  const persistSession = (data) => {
    if (data?.user) {
      writeStorage('tracker_current_user', JSON.stringify(data.user));
      setCurrentUser(data.user);
    }
    if (data?.token) {
      writeStorage('tracker_auth_token', data.token);
    }
  };

  const postRequest = async (endpoint, payload, fallbackError) => {
    setAuthError('');
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await safeJsonResponse(response);

      if (!response.ok || !data.success) {
        setAuthError(data.message || fallbackError);
        return { ok: false, data };
      }

      return { ok: true, data };
    } catch {
      setAuthError(fallbackError);
      return { ok: false, data: null };
    } finally {
      setIsLoading(false);
    }
  };

  // 1. Send OTP for Registration
  const sendOtp = async (_name, email, _password) => {
    const result = await postRequest(
      '/api/send-otp',
      { email: (email || '').trim().toLowerCase() },
      'Server connection failed. Make sure backend is running.'
    );
    if (result.ok) {
      setIsOtpStep(true);
      return true;
    }
    return false;
  };

  // 2. Verify OTP & Complete Registration
  const verifyAndRegister = async (name, email, password, otp) => {
    const result = await postRequest(
      '/api/verify-and-register',
      {
        name: (name || '').trim(),
        email: (email || '').trim().toLowerCase(),
        password,
        otp: (otp || '').trim()
      },
      'Registration failed. Please verify your OTP and try again.'
    );

    if (result.ok && result.data?.user) {
      persistSession(result.data);
      setIsOtpStep(false);
      return true;
    }
    return false;
  };

  // 3. Login
  const login = async (email, password) => {
    const result = await postRequest(
      '/api/login',
      {
        email: (email || '').trim().toLowerCase(),
        password
      },
      'Login failed. Check your credentials or server connection.'
    );

    if (result.ok && result.data?.user) {
      persistSession(result.data);
      return true;
    }
    return false;
  };

  // 4. Request Forgot Password OTP
  const requestPasswordReset = async (email) => {
    const result = await postRequest(
      '/api/forgot-password',
      { email: (email || '').trim().toLowerCase() },
      'Network error during password reset request.'
    );

    if (result.ok) {
      setForgotOtpSent(true);
      return true;
    }
    return false;
  };

  // 5. Confirm Reset Password with OTP
  const confirmPasswordReset = async (email, otp, newPassword) => {
    const result = await postRequest(
      '/api/reset-password',
      {
        email: (email || '').trim().toLowerCase(),
        otp: (otp || '').trim(),
        newPassword
      },
      'Failed to reset password.'
    );

    if (result.ok) {
      setIsForgotStep(false);
      setForgotOtpSent(false);
      return true;
    }
    return false;
  };

  const logout = () => {
    removeStorage('tracker_current_user');
    removeStorage('tracker_auth_token');
    setCurrentUser(null);
    setAuthError('');
    setIsOtpStep(false);
    setIsForgotStep(false);
    setForgotOtpSent(false);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        currentUser,
        authError,
        setAuthError,
        isLoading,
        isOtpStep,
        setIsOtpStep,
        isForgotStep,
        setIsForgotStep,
        forgotOtpSent,
        setForgotOtpSent,
        sendOtp,
        verifyAndRegister,
        login,
        requestPasswordReset,
        confirmPasswordReset,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};