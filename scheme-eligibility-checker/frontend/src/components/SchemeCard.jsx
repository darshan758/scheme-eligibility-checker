import React from 'react';
import { Link } from 'react-router-dom';

export default function SchemeCard({ scheme }) {
  return (
    <div className="card scheme-card">
      <span className="tag">{scheme.category}</span>
      <span className="tag">{scheme.state}</span>
      <h3>{scheme.name}</h3>
      <p>{scheme.description}</p>
      <div style={{ display: 'flex', gap: 10 }}>
        <Link className="btn" to={`/schemes/${scheme.slug}`}>
          Check Eligibility
        </Link>
        {scheme.applicationLink && (
          <a className="btn btn-secondary" href={scheme.applicationLink} target="_blank" rel="noreferrer">
            Official Site
          </a>
        )}
      </div>
    </div>
  );
}
