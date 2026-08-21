import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import SchemeListPage from './pages/SchemeListPage';
import SchemeDetailPage from './pages/SchemeDetailPage';
import EligibilityCheckPage from './pages/EligibilityCheckPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="app-header">
          <Link to="/">
            <h1>Scheme Eligibility Checker</h1>
          </Link>
          <nav>
            <Link to="/schemes">Schemes</Link>
          </nav>
        </header>

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/schemes" element={<SchemeListPage />} />
          <Route path="/schemes/:idOrSlug" element={<SchemeDetailPage />} />
          <Route path="/schemes/:idOrSlug/apply" element={<EligibilityCheckPage />} />
          <Route path="*" element={<p>Page not found. <Link to="/">Go home</Link></p>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
