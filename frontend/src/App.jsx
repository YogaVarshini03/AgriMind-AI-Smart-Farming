import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './layouts/DashboardLayout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { CropHealthPage } from './pages/CropHealthPage';
import { DiseaseDetectionPage } from './pages/DiseaseDetectionPage';
import { SoilAnalysisPage } from './pages/SoilAnalysisPage';
import { WeatherPage } from './pages/WeatherPage';
import { IrrigationPage } from './pages/IrrigationPage';
import { CropRecommendationPage } from './pages/CropRecommendationPage';
import { FertilizerPage } from './pages/FertilizerPage';
import { FarmsPage } from './pages/FarmsPage';
import { MarketPage } from './pages/MarketPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="crop-health" element={<CropHealthPage />} />
              <Route path="disease-detection" element={<DiseaseDetectionPage />} />
              <Route path="soil" element={<SoilAnalysisPage />} />
              <Route path="weather" element={<WeatherPage />} />
              <Route path="irrigation" element={<IrrigationPage />} />
              <Route path="crop-recommendation" element={<CropRecommendationPage />} />
              <Route path="fertilizer" element={<FertilizerPage />} />
              <Route path="farms" element={<FarmsPage />} />
              <Route path="market" element={<MarketPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="help" element={<HelpPage />} />
            </Route>

            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
