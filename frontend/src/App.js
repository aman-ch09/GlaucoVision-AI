import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';

import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import DashboardHome from './pages/Dashboard';
import RetinalScan from './pages/RetinalScan';
import VisionTest from './pages/VisionTest';
// 1. IMPORT THE NEW PAGES HERE
import PatientRecords from './pages/PatientRecords';
import SystemConfig from './pages/SystemConfig';

import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem("token");
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const DashboardLayout = () => {
  return (
    <div className="flex h-screen bg-[#f8fafc] overflow-hidden font-sans text-slate-900">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-8 relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />

        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="scan" element={<RetinalScan />} />
          <Route path="vision" element={<VisionTest />} />
          
          {/* 2. ADD THE NEW ROUTES HERE */}
          <Route path="patients" element={<PatientRecords />} />
          <Route path="settings" element={<SystemConfig />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}