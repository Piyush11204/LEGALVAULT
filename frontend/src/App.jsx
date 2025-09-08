import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import './App.css';

// Import your page components
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';
import PoliceDashboard from './pages/PoliceDashboard';
import LawyerDashboard from './pages/LawyerDashboard';
import JudgeDashboard from './pages/JudgeDashboard';
import ForensicDashboard from './pages/ForensicDashboard';
import Evidence from './pages/Evidence';
import Cases from './pages/Cases';
import Users from './pages/Users';
import Profile from './pages/Profile';
import Security from './pages/Security';


// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Layout Component for authenticated pages
const AuthenticatedLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
};

// Public Layout Component (without header/footer)
const PublicLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {children}
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/login" 
          element={
            <PublicLayout>
              <Login />
            </PublicLayout>
          } 
        />
        
        <Route 
          path="/register" 
          element={
            <PublicLayout>
              <Register />
            </PublicLayout>
          } 
        />
        
        {/* Protected Routes with Layout */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <Dashboard />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin-dashboard" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <AdminDashboard />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/police-dashboard" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <PoliceDashboard />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/lawyer-dashboard" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <LawyerDashboard />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/judge-dashboard" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <JudgeDashboard />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/forensic-dashboard" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <ForensicDashboard />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/evidence" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <Evidence />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/cases" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <Cases />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/users" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <Users />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <Profile />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/security" 
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <Security />
              </AuthenticatedLayout>
            </ProtectedRoute>
          } 
        />
        
       
        
        {/* Default Redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* 404 Route */}
        <Route 
          path="*" 
          element={
            <AuthenticatedLayout>
              <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                  <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                  <p className="text-gray-600 mb-8">Page not found</p>
                  <a 
                    href="/dashboard" 
                    className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    Go to Dashboard
                  </a>
                </div>
              </div>
            </AuthenticatedLayout>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
