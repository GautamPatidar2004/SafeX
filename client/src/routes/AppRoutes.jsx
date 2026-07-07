import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Loader from '../components/Loader';

// Lazy load layouts and components
const DashboardLayout = lazy(() => import('../layouts/DashboardLayout'));

// Lazy load SPA pages
const Home = lazy(() => import('../pages/Home/Home'));
const Dashboard = lazy(() => import('../pages/Dashboard/Dashboard'));
const Scanner = lazy(() => import('../pages/Scanner/Scanner'));
const History = lazy(() => import('../pages/History/History'));
const Settings = lazy(() => import('../pages/Settings/Settings'));
const LinkAnalyzer = lazy(() => import('../pages/LinkAnalyzer/LinkAnalyzer'));
const NotFound = lazy(() => import('../pages/NotFound/NotFound'));

const AppRoutes = () => {
  return (
    <Suspense 
      fallback={
        <div className="min-h-screen bg-secondary-dark flex items-center justify-center p-6 text-center select-none">
          <Loader text="Loading secure interface module..." size="lg" />
        </div>
      }
    >
      <Routes>
        {/* Standalone Landing Page */}
        <Route path="/" element={<Home />} />
        
        {/* Dashboard Protected/Operator Workspace Routes */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/scanner" element={<Scanner />} />
          <Route path="/link-analyzer" element={<LinkAnalyzer />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        
        {/* Standalone 404 Error Page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
