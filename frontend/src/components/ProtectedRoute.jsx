import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Sprout } from 'lucide-react';

export function ProtectedRoute({ children, roles }) {
  const { user, authLoading } = useApp();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-canvas dark:bg-forest-950 gap-3">
        <div className="w-12 h-12 rounded-2xl bg-forest flex items-center justify-center animate-pulse">
          <Sprout className="w-6 h-6 text-limeBrand" />
        </div>
        <p className="text-sm font-medium text-forest dark:text-slate-300">Loading AgriMind workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
