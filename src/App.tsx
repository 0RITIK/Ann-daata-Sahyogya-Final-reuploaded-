import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import BuyerSellerMarketplace from './components/BuyerSellerMarketplace';
import GovernmentMarketplace from './components/GovernmentMarketplace';
import PricePredictions from './pages/PricePredictions';
import SubsidySchemes from './pages/SubsidySchemes';
import DeliveryTracking from './pages/DeliveryTracking';
import LoginForm from './components/auth/LoginForm';
import SignupForm from './components/auth/SignupForm';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import Profile from './components/Profile';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Router>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<LoginForm />} />
                <Route path="/signup" element={<SignupForm />} />
                <Route path="/price-predictions" element={<PricePredictions />} />
                <Route path="/subsidy-schemes" element={<SubsidySchemes />} />
                <Route path="/delivery-tracking" element={<DeliveryTracking />} />
                <Route 
                  path="/profile" 
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/marketplace" 
                  element={
                    <ProtectedRoute>
                      <BuyerSellerMarketplace />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/government-marketplace" 
                  element={
                    <ProtectedRoute>
                      <GovernmentMarketplace />
                    </ProtectedRoute>
                  } 
                />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;