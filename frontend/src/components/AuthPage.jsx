import { useState } from 'react';
import { Cpu, AlertTriangle, Play, HelpCircle, Key, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AuthPage({ onLoginSuccess, onBypassSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showConfigHelp, setShowConfigHelp] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const { signInWithGoogle } = await import('../firebase/config.js');
      const result = await signInWithGoogle();

      if (result && result.user) {
        const response = await fetch('/api/auth/firebase-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: result.idToken })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          onLoginSuccess(data.user, data.token);
        } else {
          throw new Error(data.error || 'Authentication with auth-service failed.');
        }
      }
    } catch (err) {
      console.error(err);
      const msg = err.message || '';
      if (msg.toLowerCase().includes('firebase') || msg.toLowerCase().includes('config')) {
        setError('Firebase is not configured. Check your .env variables or use Demo Mode below.');
      } else if (msg.toLowerCase().includes('network') || msg.toLowerCase().includes('fetch')) {
        setError('Cannot reach the auth server. Make sure the backend services are running.');
      } else {
        setError(msg || 'Login failed. Try again or use Demo Mode.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] relative overflow-hidden flex items-center justify-center p-6 font-sans">
      {/* Multi-layer glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full glow-spotlight-1 blur-[100px] pointer-events-none opacity-40" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full glow-spotlight-2 blur-[120px] pointer-events-none opacity-25" />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: `radial-gradient(rgba(99,102,241,0.06) 1px, transparent 1px)`,
          backgroundSize: '32px 32px'
        }}
      />

      <div className="w-full max-w-sm relative z-10">
        {/* Logo mark */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="absolute inset-0 rounded-2xl bg-indigo-500/20 blur-xl" />
            <div className="relative p-4 rounded-2xl bg-slate-900/80 border border-indigo-500/20 shadow-[0_0_30px_rgba(99,102,241,0.15)]">
              <Cpu size={32} className="text-indigo-400 animate-spin-slow" />
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="glass-card p-8 rounded-2xl border border-slate-800/80 shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-extrabold text-white font-outfit tracking-tight mb-2">
              Welcome to FrontendForge
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Sign in to deploy isolated AI sandbox environments
            </p>
          </div>

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: '1.5rem' }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex gap-3 items-start">
                  <AlertTriangle size={15} className="flex-shrink-0 mt-0.5 text-rose-400" />
                  <div>
                    <p className="font-semibold text-rose-200 mb-0.5">Authentication Error</p>
                    <p className="text-rose-300/90 leading-relaxed">{error}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="space-y-3">
            {/* Google Login */}
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-3.5 bg-white hover:bg-slate-50 text-slate-900 font-semibold rounded-xl flex items-center justify-center gap-3 cursor-pointer shadow-md transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-sm hover:-translate-y-0.5 duration-200"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-slate-400 border-t-slate-900 rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-slate-800" />
              <span className="mx-3 text-slate-600 text-[11px] uppercase font-bold tracking-widest">or</span>
              <div className="flex-grow border-t border-slate-800" />
            </div>

            {/* Demo Mode */}
            <button
              onClick={onBypassSuccess}
              className="w-full py-3.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 hover:text-indigo-200 border border-indigo-500/25 hover:border-indigo-500/40 rounded-xl flex items-center justify-center gap-2.5 cursor-pointer shadow-sm transition-all active:scale-[0.98] text-sm font-semibold hover:-translate-y-0.5 duration-200"
            >
              <Play size={15} />
              <span>Launch Simulation Demo</span>
            </button>
          </div>

          {/* Config Help */}
          <div className="mt-6">
            <button
              onClick={() => setShowConfigHelp(!showConfigHelp)}
              className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1.5 mx-auto font-medium cursor-pointer"
            >
              <HelpCircle size={13} />
              <span>Firebase setup guide</span>
              <ChevronRight size={13} className={`transform transition-transform duration-200 ${showConfigHelp ? 'rotate-90' : ''}`} />
            </button>

            <AnimatePresence>
              {showConfigHelp && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden mt-4"
                >
                  <div className="text-left p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 leading-relaxed font-mono">
                    <div className="flex items-center gap-1.5 text-slate-300 font-semibold mb-3 not-italic">
                      <Key size={12} className="text-amber-400" />
                      <span className="font-sans">Required .env variables</span>
                    </div>
                    <pre className="text-indigo-300 bg-slate-950 p-3 rounded-lg border border-slate-900 leading-tight text-[10px] overflow-x-auto">{`VITE_FIREBASE_API_KEY=xxx
VITE_FIREBASE_AUTH_DOMAIN=xxx
VITE_FIREBASE_PROJECT_ID=xxx
VITE_FIREBASE_STORAGE_BUCKET=xxx
VITE_FIREBASE_MESSAGING_SENDER_ID=xxx
VITE_FIREBASE_APP_ID=xxx`}</pre>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Trust indicators */}
        <div className="flex items-center justify-center gap-6 mt-6 text-[11px] text-slate-600">
          <span className="flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-emerald-500" /> JWT Secured
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-indigo-400" /> Firebase OAuth
          </span>
          <span className="flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-purple-400" /> No data stored
          </span>
        </div>
      </div>
    </div>
  );
}
