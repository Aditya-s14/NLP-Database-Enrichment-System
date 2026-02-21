import React, { useState } from 'react';
import { SAMPLE_PROMPTS } from '../utils/samplePrompts';

const styles = {
  section: {
    marginBottom: '40px',
  },
  card: {
    background: 'var(--glass-bg)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--radius-2xl)',
    padding: '24px',
    boxShadow: 'var(--glass-shadow)',
    marginBottom: '24px',
  },
  textarea: {
    width: '100%',
    minHeight: '110px',
    padding: '16px 20px',
    background: 'rgba(255, 255, 255, 0.25)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: 'var(--radius-lg)',
    color: 'var(--color-text)',
    fontFamily: 'var(--font-sans)',
    fontSize: '16px',
    fontWeight: 400,
    lineHeight: 1.6,
    resize: 'vertical',
    outline: 'none',
    transition: 'border-color 0.3s, box-shadow 0.3s',
  },
  textareaFocused: {
    borderColor: 'rgba(255, 255, 255, 0.5)',
    boxShadow: '0 0 0 3px rgba(30, 64, 175, 0.12)',
  },
  buttonRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '16px',
  },
  clearBtn: {
    padding: '12px 20px',
    background: 'rgba(255, 255, 255, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: 'var(--radius-xl)',
    color: 'var(--color-text-sub)',
    fontFamily: 'var(--font-sans)',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.3s',
  },
  searchBtn: {
    padding: '12px 28px',
    background: 'linear-gradient(135deg, var(--cta-from), var(--cta-to))',
    border: 'none',
    borderRadius: 'var(--radius-xl)',
    color: '#fff',
    fontFamily: 'var(--font-sans)',
    fontSize: '15px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s',
    boxShadow: 'var(--cta-shadow)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  searchBtnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
    boxShadow: 'none',
  },
  spinner: {
    width: '16px',
    height: '16px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
    borderRadius: '50%',
    animation: 'spin 0.6s linear infinite',
  },
  samplesLabel: {
    fontSize: '13px',
    fontWeight: 500,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '12px',
  },
  samplesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '10px',
  },
  sampleCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    padding: '14px 16px',
    background: 'var(--glass-bg)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--radius-lg)',
    cursor: 'pointer',
    transition: 'all 0.3s',
    fontSize: '13px',
    fontWeight: 400,
    color: 'var(--color-text-sub)',
    lineHeight: 1.5,
    position: 'relative',
    overflow: 'hidden',
  },
  sampleIcon: {
    fontSize: '16px',
    flexShrink: 0,
    marginTop: '2px',
  },
  sampleTag: {
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: '100px',
    fontSize: '11px',
    fontWeight: 600,
    marginTop: '6px',
  },
  tagCompany: {
    background: 'var(--badge-bg)',
    color: 'var(--badge-text)',
  },
  tagProspect: {
    background: 'rgba(139, 92, 246, 0.15)',
    color: '#5B21B6',
  },
};

export default function PromptInput({ onSearch, isLoading, onClear }) {
  const [prompt, setPrompt] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSearch = () => {
    if (prompt.trim() && !isLoading) {
      onSearch(prompt.trim());
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSearch();
    }
  };

  const handleSampleClick = (text) => {
    setPrompt(text);
  };

  const handleClear = () => {
    setPrompt('');
    onClear?.();
  };

  return (
    <section style={styles.section}>
      <div style={styles.card}>
        <textarea
          style={{
            ...styles.textarea,
            ...(isFocused ? styles.textareaFocused : {}),
          }}
          placeholder="Describe the B2B companies or prospects you're looking for..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
        <div style={styles.buttonRow}>
          {prompt && (
            <button
              style={styles.clearBtn}
              onClick={handleClear}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              }}
            >
              Clear
            </button>
          )}
          <button
            style={{
              ...styles.searchBtn,
              ...(!prompt.trim() || isLoading ? styles.searchBtnDisabled : {}),
            }}
            onClick={handleSearch}
            disabled={!prompt.trim() || isLoading}
            onMouseEnter={(e) => {
              if (prompt.trim() && !isLoading) {
                e.target.style.transform = 'translateY(-1px) scale(1.02)';
                e.target.style.boxShadow = 'var(--cta-shadow-hover)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = '';
              e.target.style.boxShadow = 'var(--cta-shadow)';
            }}
          >
            {isLoading ? (
              <>
                <div style={styles.spinner} />
                Enriching...
              </>
            ) : (
              'Search & Enrich'
            )}
          </button>
        </div>
      </div>

      <div style={styles.samplesLabel}>Try an example</div>
      <div style={styles.samplesGrid}>
        {SAMPLE_PROMPTS.map((sample, idx) => (
          <div
            key={idx}
            style={styles.sampleCard}
            onClick={() => handleSampleClick(sample.text)}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--glass-bg-hover)';
              e.currentTarget.style.borderColor = 'var(--glass-border-focus)';
              const shine = e.currentTarget.querySelector('.shine');
              if (shine) {
                shine.style.animation = 'none';
                void shine.offsetWidth;
                shine.style.animation = 'glassShine 0.6s ease-out forwards';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'var(--glass-bg)';
              e.currentTarget.style.borderColor = 'var(--glass-border)';
              const shine = e.currentTarget.querySelector('.shine');
              if (shine) shine.style.animation = 'none';
            }}
          >
            <div
              className="shine"
              style={{
                position: 'absolute',
                top: 0,
                left: '-100%',
                width: '60%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 50%, transparent 100%)',
                pointerEvents: 'none',
                zIndex: 1,
              }}
            />
            <span style={styles.sampleIcon}>{sample.icon}</span>
            <div>
              <div>{sample.text}</div>
              <span
                style={{
                  ...styles.sampleTag,
                  ...(sample.tag === 'Companies' ? styles.tagCompany : styles.tagProspect),
                }}
              >
                {sample.tag}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
