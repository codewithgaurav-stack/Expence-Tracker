import React, { useState } from 'react';

function SidebarHead({ toggleSidebar }) {
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="sidebar-head">
      <div
        className="Logo-container"
        onClick={toggleSidebar}
        style={{
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          cursor: typeof toggleSidebar === 'function' ? 'pointer' : 'default'
        }}
      >
        {!logoError ? (
          <img
            src="/Logo.jpg"
            alt="Expense Tracker Logo"
            className="sidebar-logo"
            onError={() => setLogoError(true)}
          />
        ) : (
          <span
            className="sidebar-logo"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px'
            }}
          >
            💸
          </span>
        )}
        <h3
          style={{
            margin: 0,
            marginLeft: '15px',
            fontSize: '20px'
          }}
        >
          Expense Tracker
        </h3>
      </div>
    </div>
  );
}

export default SidebarHead;