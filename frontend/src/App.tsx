import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LiveStatusProvider } from './context/LiveStatusContext';
import { TempleArchClipDefs } from './components/Motifs';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SacredIntroLoader } from './components/SacredIntroLoader';
import { HomePage } from './pages/HomePage';
import { BranchesPage } from './pages/BranchesPage';
import { CenterDetailPage } from './pages/CenterDetailPage';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const ScrollManager: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);

  return null;
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <LiveStatusProvider>
        <SacredIntroLoader />
        <ScrollManager />
        <TempleArchClipDefs />
        <div className="min-h-screen flex flex-col">
          <Header />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/branches" element={<BranchesPage />} />
              <Route path="/centers/:slug" element={<CenterDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin-portal" element={<AdminDashboardPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </LiveStatusProvider>
    </BrowserRouter>
  );
};

export default App;
