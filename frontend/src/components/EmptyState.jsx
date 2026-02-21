import React from 'react';

const styles = {
  container: {
    textAlign: 'center',
    padding: '64px 24px',
    background: 'var(--glass-bg)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--radius-2xl)',
    boxShadow: 'var(--glass-shadow)',
  },
  icon: {
    fontSize: '48px',
    marginBottom: '20px',
    opacity: 0.7,
  },
  title: {
    fontSize: '18px',
    fontWeight: 600,
    color: '#FFFFFF',
    marginBottom: '10px',
    letterSpacing: '-0.02em',
    textShadow: 'var(--text-shadow-heading)',
  },
  description: {
    fontSize: '15px',
    fontWeight: 400,
    color: 'var(--color-text-sub)',
    maxWidth: '420px',
    margin: '0 auto',
    lineHeight: 1.7,
  },
};

export default function EmptyState() {
  return (
    <div style={styles.container}>
      <div style={styles.icon}>🔎</div>
      <h3 style={styles.title}>No results yet</h3>
      <p style={styles.description}>
        Enter a natural language prompt above to search for B2B companies or prospects.
        Try one of the example prompts to get started.
      </p>
    </div>
  );
}
