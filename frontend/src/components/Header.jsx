import React from 'react';

const styles = {
  header: {
    padding: '96px 0 48px',
    textAlign: 'center',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 18px',
    background: 'var(--badge-bg)',
    borderRadius: '100px',
    fontSize: '13px',
    fontWeight: 500,
    color: 'var(--badge-text)',
    marginBottom: '24px',
    letterSpacing: '0.01em',
  },
  dot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    background: 'var(--color-success)',
    boxShadow: '0 0 8px rgba(22, 163, 74, 0.5)',
    animation: 'pulse-soft 2s ease-in-out infinite',
  },
  title: {
    fontSize: 'clamp(36px, 5vw, 72px)',
    fontWeight: 600,
    letterSpacing: '-0.02em',
    lineHeight: 1.05,
    marginBottom: '20px',
    color: '#FFFFFF',
    textShadow: 'var(--text-shadow-heading)',
  },
  subtitle: {
    fontSize: '18px',
    fontWeight: 400,
    color: 'var(--color-text-sub)',
    maxWidth: '560px',
    margin: '0 auto',
    lineHeight: 1.7,
  },
  limit: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '20px',
    padding: '6px 16px',
    background: 'var(--glass-bg)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid var(--glass-border)',
    borderRadius: '100px',
    fontSize: '13px',
    fontWeight: 500,
    color: 'var(--color-text-sub)',
  },
};

export default function Header() {
  return (
    <header style={styles.header}>
      <div style={styles.badge}>
        <span style={styles.dot} />
        NLP Database Enrichment
      </div>
      <h1 style={styles.title}>OutMate – NLP Enrichment Demo</h1>
      <p style={styles.subtitle}>
        Type any natural language prompt to discover and enrich B2B companies 
        or prospects. Powered by Gemini AI and Explorium data.
      </p>
      <div style={styles.limit}>
        Max 3 records per query
      </div>
    </header>
  );
}
