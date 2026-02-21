import React, { useState } from 'react';
import JsonModal from './JsonModal';

const styles = {
  section: {
    animation: 'fadeInUp 0.4s ease-out',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  title: {
    fontSize: '22px',
    fontWeight: 600,
    color: '#FFFFFF',
    letterSpacing: '-0.02em',
    textShadow: 'var(--text-shadow-heading)',
  },
  countBadge: {
    padding: '4px 14px',
    borderRadius: '100px',
    fontSize: '13px',
    fontWeight: 600,
  },
  companyBadge: {
    background: 'var(--badge-bg)',
    color: 'var(--badge-text)',
  },
  prospectBadge: {
    background: 'rgba(139, 92, 246, 0.15)',
    color: '#5B21B6',
  },
  meta: {
    fontSize: '13px',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-mono)',
  },
  tableWrapper: {
    overflowX: 'auto',
    background: 'var(--glass-bg)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--radius-2xl)',
    boxShadow: 'var(--glass-shadow)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
  },
  th: {
    padding: '14px 18px',
    textAlign: 'left',
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    borderBottom: '1px solid var(--glass-border)',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '16px 18px',
    borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
    color: 'var(--color-text-sub)',
    verticalAlign: 'top',
    maxWidth: '200px',
  },
  nameCell: {
    fontWeight: 600,
    color: 'var(--color-text)',
    fontSize: '15px',
  },
  link: {
    color: 'var(--color-link)',
    textDecoration: 'none',
    fontSize: '13px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    transition: 'color 0.3s',
  },
  tagCell: {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: '100px',
    fontSize: '12px',
    fontWeight: 500,
    background: 'var(--badge-bg)',
    color: 'var(--badge-text)',
  },
  jsonBtn: {
    padding: '6px 14px',
    background: 'rgba(255, 255, 255, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s',
    whiteSpace: 'nowrap',
  },
  emptyTd: {
    color: 'var(--color-text-faint)',
    fontStyle: 'italic',
  },
  filtersSection: {
    marginTop: '16px',
    padding: '16px 20px',
    background: 'var(--glass-bg)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--radius-lg)',
  },
  filtersLabel: {
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '8px',
  },
  filtersCode: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    color: 'var(--color-text-sub)',
    lineHeight: 1.7,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
};

const COMPANY_COLUMNS = [
  { key: 'name', label: 'Company' },
  { key: 'domain', label: 'Domain' },
  { key: 'industry', label: 'Industry' },
  { key: 'employee_count', label: 'Employees' },
  { key: 'revenue', label: 'Revenue' },
  { key: 'country', label: 'Country' },
  { key: 'website', label: 'Website' },
  { key: 'founded_year', label: 'Founded' },
  { key: 'funding_stage', label: 'Funding' },
  { key: 'linkedin_url', label: 'LinkedIn' },
];

const PROSPECT_COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'title', label: 'Title' },
  { key: 'company', label: 'Company' },
  { key: 'email', label: 'Email' },
  { key: 'country', label: 'Country' },
  { key: 'city', label: 'City' },
  { key: 'seniority', label: 'Seniority' },
  { key: 'linkedin_url', label: 'LinkedIn' },
];

function formatValue(value) {
  if (value === null || value === undefined || value === '') return null;
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'number') {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return value.toLocaleString();
  }
  return String(value);
}

function CellValue({ value, columnKey }) {
  const formatted = formatValue(value);

  if (!formatted) {
    return <span style={styles.emptyTd}>—</span>;
  }

  if (columnKey === 'name') {
    return <span style={styles.nameCell}>{formatted}</span>;
  }

  if (columnKey === 'linkedin_url' && formatted) {
    return (
      <a href={formatted} target="_blank" rel="noopener noreferrer" style={styles.link}>
        View ↗
      </a>
    );
  }

  if (columnKey === 'domain' && formatted) {
    return (
      <a href={`https://${formatted}`} target="_blank" rel="noopener noreferrer" style={styles.link}>
        {formatted}
      </a>
    );
  }

  if (columnKey === 'website' && formatted) {
    const href = formatted.startsWith('http') ? formatted : `https://${formatted}`;
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" style={styles.link}>
        {formatted} ↗
      </a>
    );
  }

  if (columnKey === 'email' && formatted) {
    return (
      <a href={`mailto:${formatted}`} style={styles.link}>
        {formatted}
      </a>
    );
  }

  if (columnKey === 'industry' || columnKey === 'funding_stage') {
    return <span style={styles.tagCell}>{formatted}</span>;
  }

  return <span>{formatted}</span>;
}

export default function ResultsTable({ data }) {
  const [jsonModal, setJsonModal] = useState(null);

  if (!data || !data.results?.length) return null;

  const isCompany = data.entity_type === 'company';
  const columns = isCompany ? COMPANY_COLUMNS : PROSPECT_COLUMNS;

  return (
    <section style={styles.section}>
      <div style={styles.header}>
        <div style={styles.titleRow}>
          <h2 style={styles.title}>Results</h2>
          <span
            style={{
              ...styles.countBadge,
              ...(isCompany ? styles.companyBadge : styles.prospectBadge),
            }}
          >
            {data.result_count} {isCompany ? 'companies' : 'prospects'}
          </span>
        </div>
        {data.meta?.processing_time_ms && (
          <span style={styles.meta}>
            {data.meta.processing_time_ms}ms
          </span>
        )}
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} style={styles.th}>
                  {col.label}
                </th>
              ))}
              <th style={styles.th}>Raw</th>
            </tr>
          </thead>
          <tbody>
            {data.results.map((row, idx) => (
              <tr
                key={idx}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '';
                }}
              >
                {columns.map((col) => (
                  <td key={col.key} style={styles.td}>
                    <CellValue value={row[col.key]} columnKey={col.key} />
                  </td>
                ))}
                <td style={styles.td}>
                  <button
                    style={styles.jsonBtn}
                    onClick={() => setJsonModal(row.raw || row)}
                    onMouseEnter={(e) => {
                      e.target.style.background = 'rgba(255, 255, 255, 0.3)';
                      e.target.style.color = 'var(--color-text)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                      e.target.style.color = 'var(--color-text-muted)';
                    }}
                  >
                    {'{ } JSON'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.filters_used && (
        <div style={styles.filtersSection}>
          <div style={styles.filtersLabel}>Filters Applied</div>
          <code style={styles.filtersCode}>
            {JSON.stringify(data.filters_used, null, 2)}
          </code>
        </div>
      )}

      {jsonModal && (
        <JsonModal data={jsonModal} onClose={() => setJsonModal(null)} />
      )}
    </section>
  );
}
