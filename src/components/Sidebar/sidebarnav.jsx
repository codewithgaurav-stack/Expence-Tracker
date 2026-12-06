import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { id: 'transactions', label: 'Transactions', icon: '💳' },
  { id: 'analytics', label: 'Analytics', icon: '📊' },
  { id: 'budgets', label: 'Budgets', icon: '🎯' },
  { id: 'categories', label: 'Categories', icon: '🏷️' },
  { id: 'accounts', label: 'Accounts', icon: '🏦' }
];

function SidebarNav({ setActiveView, activeView, onAddTransaction }) {
  const { isDarkMode } = useTheme();

  const getLinkStyle = (viewName) => {
    const isActive = activeView === viewName;

    return {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '10px 12px',
      borderRadius: '8px',
      color: isActive
        ? isDarkMode
          ? '#ffffff'
          : '#0f172a'
        : isDarkMode
          ? '#94a3b8'
          : '#475569',
      backgroundColor: isActive
        ? isDarkMode
          ? '#334155'
          : '#e2e8f0'
        : 'transparent',
      textDecoration: 'none',
      fontSize: '15px',
      fontWeight: isActive ? '600' : '500',
      cursor: 'pointer',
      border: 'none',
      width: '100%',
      textAlign: 'left',
      transition: 'background-color 0.2s ease, color 0.2s ease'
    };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', width: '100%' }}>
      {/* 1. Add Transaction Button */}
      <button
        type="button"
        onClick={() => onAddTransaction?.()}
        style={{
          width: '100%',
          padding: '10px 15px',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          border: 'none',
          borderRadius: '8px',
          fontSize: '15px',
          fontWeight: '600',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          boxShadow: '0 4px 12px rgba(37, 99, 235, 0.28)',
          transition: 'background-color 0.2s ease'
        }}
      >
        <span style={{ fontSize: '18px', fontWeight: 'bold', lineHeight: 1 }}>+</span>
        <span>Add Transaction</span>
      </button>

      {/* 2. Navigation Links Section */}
      <nav aria-label="Primary Navigation" style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveView?.(item.id)}
            style={getLinkStyle(item.id)}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default SidebarNav;