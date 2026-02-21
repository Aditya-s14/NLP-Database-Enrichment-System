import React from 'react';

const styles = {
  banner: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '16px 20px',
    background: 'var(--color-error-bg)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid var(--color-error-border)',
    borderRadius: 'var(--radius-lg)',
    marginBottom: '24px',
    animation: 'fadeInUp 0.3s ease-out',
  },
  icon: {
    fontSize: '18px',
    flexShrink: 0,
    marginTop: '1px',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--color-error-title)',
    marginBottom: '4px',
  },
  message: {
    fontSize: '13px',
    color: 'var(--color-error-text)',
    lineHeight: 1.5,
  },
  dismissBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-error-title)',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '4px',
    opacity: 0.7,
    transition: 'opacity 0.3s',
  },
};

export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div style={styles.banner}>
      <span style={styles.icon}>⚠️</span>
      <div style={styles.content}>
        <div style={styles.title}>Something went wrong</div>
        <div style={styles.message}>{message}</div>
      </div>
      {onDismiss && (
        <button
          style={styles.dismissBtn}
          onClick={onDismiss}
          onMouseEnter={(e) => (e.target.style.opacity = 1)}
          onMouseLeave={(e) => (e.target.style.opacity = 0.7)}
        >
          ✕
        </button>
      )}
    </div>
  );
}
