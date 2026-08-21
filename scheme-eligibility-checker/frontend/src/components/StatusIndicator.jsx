import React from 'react';

export function StatusBanner({ status }) {
  const map = {
    ELIGIBLE: { className: 'eligible', text: '✅ Eligible' },
    NOT_ELIGIBLE: { className: 'not-eligible', text: '❌ Not Eligible' },
    VERIFICATION_FAILED: { className: 'verification-failed', text: '⚠️ Verification Failed' },
  };
  const info = map[status] || { className: '', text: status };
  return <div className={`status-banner ${info.className}`}>{info.text}</div>;
}

export function DocPill({ verified }) {
  return <span className={`pill ${verified ? 'ok' : 'bad'}`}>{verified ? 'Verified' : 'Failed'}</span>;
}
