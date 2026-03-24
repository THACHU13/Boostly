/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ReactNode } from 'react';
import Landing from './pages/Landing';
import Features from './pages/Features';
import Pricing from './pages/Pricing';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import BusinessSetup from './pages/BusinessSetup';
import ContentGenerator from './pages/ContentGenerator';
import StrategyGenerator from './pages/StrategyGenerator';
import ContentCalendar from './pages/ContentCalendar';
import Analytics from './pages/Analytics';
import CompetitorAnalyzer from './pages/CompetitorAnalyzer';
import LinkAnalyzer from './pages/LinkAnalyzer';
import PostGenerator from './pages/PostGenerator';
import ConnectedAccounts from './pages/ConnectedAccounts';
import Settings from './pages/Settings';
import Layout from './components/Layout';
import { AuthProvider, useAuth } from './context/AuthContext';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/auth" />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/features" element={<Features />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/auth" element={<Auth />} />

          {/* Protected Routes */}
          <Route path="/setup" element={<ProtectedRoute><BusinessSetup /></ProtectedRoute>} />
          
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/content-generator" element={<ContentGenerator />} />
            <Route path="/strategy" element={<StrategyGenerator />} />
            <Route path="/calendar" element={<ContentCalendar />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/competitor" element={<CompetitorAnalyzer />} />
            <Route path="/link-analyzer" element={<LinkAnalyzer />} />
            <Route path="/post-generator" element={<PostGenerator />} />
            <Route path="/connected-accounts" element={<ConnectedAccounts />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

