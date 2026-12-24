import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import './index.css';

class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="grid min-h-screen place-items-center bg-ink px-6 text-center">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-lime">Unexpected error</p>
            <h1 className="mt-3 font-display text-3xl font-black">The archive hit a snag.</h1>
            <p className="mt-2 max-w-md whitespace-pre-wrap text-sm text-muted">
              {String(this.state.error?.message ?? 'Something went wrong while rendering this page.')}
            </p>
            <button type="button" onClick={() => window.location.reload()} className="btn-lime mt-6">
              Reload the page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ErrorBoundary>
        <AuthProvider>
                <MotionConfig reducedMotion="user">
                  <App />
                </MotionConfig>
              </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  </React.StrictMode>
);