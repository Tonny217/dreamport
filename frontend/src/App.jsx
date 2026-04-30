import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Opportunities from './pages/Opportunities'
import OpportunityDetails from './pages/OpportunityDetails'
import HowItWorks from './pages/HowItWorks'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import About from './pages/About'
import Contact from './pages/Contact'
import SuccessStories from './pages/SuccessStories'
import AdminDashboard from './pages/AdminDashboard'

function AppContent() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [savedOpportunities, setSavedOpportunities] = useState(() => {
    const saved = localStorage.getItem('dreamport_saved');
    return saved ? JSON.parse(saved) : [];
  });

  // Apply saved dark mode on app load
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === 'true') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('dreamport_saved', JSON.stringify(savedOpportunities));
  }, [savedOpportunities]);

  const toggleSaveOpportunity = (opportunityId) => {
    setSavedOpportunities(prev => {
      if (prev.includes(opportunityId)) {
        return prev.filter(id => id !== opportunityId);
      } else {
        return [...prev, opportunityId];
      }
    });
  };

  const isSaved = (opportunityId) => savedOpportunities.includes(opportunityId);
  const isAdminPage = location.pathname.startsWith('/admin');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300">
      {!isAdminPage && <Navbar />}
      <main>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/opportunities" element={
          <Opportunities 
            toggleSaveOpportunity={toggleSaveOpportunity}
            isSaved={isSaved}
          />
        } />
          <Route path="/opportunities/:id" element={<OpportunityDetails />} />
          <Route path="/gallery" element={<HowItWorks />} />
          <Route path="/how-it-works" element={<Navigate to="/gallery" replace />} />
          <Route path="/success-stories" element={<SuccessStories />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" replace />} />
          <Route path="/admin" element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!isAdminPage && <Footer />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;