import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-canvas dark:bg-forest-950 p-6">
          <div className="agri-card max-w-md w-full p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-display font-bold text-forest dark:text-white">Something went wrong</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="agri-btn-primary mt-6"
            >
              <RotateCcw className="w-4 h-4" /> Reload AgriMind
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
