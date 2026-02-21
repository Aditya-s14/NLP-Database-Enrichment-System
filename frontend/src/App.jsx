import React, { useState } from 'react';
import Header from './components/Header';
import PromptInput from './components/PromptInput';
import ResultsTable from './components/ResultsTable';
import EmptyState from './components/EmptyState';
import ErrorBanner from './components/ErrorBanner';
import { enrichPrompt } from './utils/api';

const styles = {
  app: {
    minHeight: '100vh',
    padding: '0 0 96px',
  },
  container: {
    maxWidth: '1080px',
    margin: '0 auto',
    padding: '0 24px',
  },
  loadingWrap: {
    textAlign: 'center',
    padding: '56px 0',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '3px solid rgba(0, 0, 0, 0.1)',
    borderTopColor: '#1E3A8A',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    margin: '0 auto 20px',
  },
  loadingText: {
    fontSize: '15px',
    fontWeight: 500,
    color: 'var(--color-text-sub)',
  },
  loadingDetail: {
    fontSize: '13px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--color-text-muted)',
    marginTop: '8px',
  },
  footer: {
    textAlign: 'center',
    padding: '56px 0 0',
    fontSize: '13px',
    fontWeight: 400,
    color: 'var(--color-text-muted)',
  },
};

export default function App() {
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async (prompt) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await enrichPrompt(prompt);
      setResults(data);
    } catch (err) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
      setResults(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setResults(null);
    setError(null);
  };

  return (
    <div style={styles.app}>
      <div style={styles.container}>
        <Header />
        <PromptInput
          onSearch={handleSearch}
          isLoading={isLoading}
          onClear={handleClear}
        />
        <ErrorBanner message={error} onDismiss={() => setError(null)} />
        {results ? (
          <ResultsTable data={results} />
        ) : (
          !isLoading && !error && <EmptyState />
        )}
        {isLoading && (
          <div style={styles.loadingWrap}>
            <div style={styles.spinner} />
            <div style={styles.loadingText}>Processing your query...</div>
            <div style={styles.loadingDetail}>
              Gemini AI → Structured Filters → Explorium Enrichment
            </div>
          </div>
        )}
        <footer style={styles.footer}>
          Built for OutMate.ai · NLP Database Enrichment Demo · Powered by Gemini + Explorium
        </footer>
      </div>
    </div>
  );
}
