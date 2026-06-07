import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import Dashboard from './components/Dashboard';
import Workspace from './components/IDE/Workspace';

export default function App() {
  const [view, setView] = useState('loading'); // 'loading' | 'landing' | 'auth' | 'dashboard' | 'ide'
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isDemo, setIsDemo] = useState(false);
  const [activeSandbox, setActiveSandbox] = useState(null);

  // Auto-restore login session from localStorage on page refresh
  useEffect(() => {
    const restoreSession = async () => {
      const cachedUser = localStorage.getItem('auth_user');
      const cachedToken = localStorage.getItem('auth_token');
      const cachedDemo = localStorage.getItem('auth_demo') === 'true';

      if (cachedUser && cachedToken) {
        try {
          // Validate token is still valid by calling /api/auth/me
          const res = await fetch('/api/auth/me', {
            headers: { 'Authorization': `Bearer ${cachedToken}` }
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user || JSON.parse(cachedUser));
            setToken(cachedToken);
            setIsDemo(false);
            setView('dashboard');
          } else {
            // Token expired or invalid — clear stale session
            localStorage.removeItem('auth_user');
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth_demo');
            setView('landing');
          }
        } catch {
          // Network error — still restore from cache to avoid blocking UX
          try {
            setUser(JSON.parse(cachedUser));
            setToken(cachedToken);
            setIsDemo(false);
            setView('dashboard');
          } catch {
            setView('landing');
          }
        }
      } else if (cachedDemo) {
        setIsDemo(true);
        setView('dashboard');
      } else {
        setView('landing');
      }
    };

    restoreSession();
  }, []);

  const handleLoginSuccess = (userData, appToken) => {
    setUser(userData);
    setToken(appToken);
    setIsDemo(false);
    localStorage.setItem('auth_user', JSON.stringify(userData));
    localStorage.setItem('auth_token', appToken);
    localStorage.setItem('auth_demo', 'false');
    setView('dashboard');
  };

  const handleBypassSuccess = () => {
    setIsDemo(true);
    localStorage.setItem('auth_demo', 'true');
    setView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setIsDemo(false);
    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_demo');
    setView('landing');
  };

  const handleSelectSandbox = (sandboxDetails) => {
    setActiveSandbox(sandboxDetails);
    setView('ide');
  };

  const handleBackToDashboard = () => {
    setActiveSandbox(null);
    setView('dashboard');
  };

  const pageVariants = {
    initial: { opacity: 0, y: 15 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -15 }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans">
      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <motion.div 
            key="landing"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col"
          >
            <LandingPage onGetStarted={() => setView('auth')} />
          </motion.div>
        )}

        {view === 'auth' && (
          <motion.div 
            key="auth"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col"
          >
            <AuthPage 
              onLoginSuccess={handleLoginSuccess}
              onBypassSuccess={handleBypassSuccess}
            />
          </motion.div>
        )}

        {view === 'dashboard' && (
          <motion.div 
            key="dashboard"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col"
          >
            <Dashboard 
              user={user}
              token={token}
              isDemo={isDemo}
              onLogout={handleLogout}
              onSelectSandbox={handleSelectSandbox}
            />
          </motion.div>
        )}

        {view === 'ide' && activeSandbox && (
          <motion.div 
            key="ide"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col"
          >
            <Workspace 
              sandbox={activeSandbox}
              token={token}
              onBackToDashboard={handleBackToDashboard}
            />
          </motion.div>
        )}

        {/* Session restore splash — only visible for ~100–300ms on refresh */}
        {view === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-4 text-slate-500">
              <div className="w-10 h-10 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
              <span className="text-xs font-mono tracking-wider">Restoring session...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
