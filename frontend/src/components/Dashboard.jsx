import { useState, useEffect, useCallback } from 'react';
import { Sparkles, Cpu, LogOut, Plus, Folder, Loader2, ArrowRight, Activity, Trash2, Clock, X, WifiOff, RefreshCw, Power } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Safely parse JSON from a fetch response.
// When the backend is down, the Vite proxy returns an HTML 503 page.
// Calling .json() on that throws "Unexpected token '<'" — this prevents it.
async function safeJson(response) {
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`Server returned ${response.status} (${response.statusText || 'Service Unavailable'}) — is the backend running?`);
  }
  return response.json();
}

export default function Dashboard({ user, token, isDemo, onLogout, onSelectSandbox }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Sandbox spin-up loading state
  const [spawning, setSpawning] = useState(false);
  const [spawnStep, setSpawnStep] = useState(0);
  const spawnSteps = [
    "Contacting Kubernetes API Server...",
    "Validating resource limits & pod template...",
    "Creating namespace Pod: sandbox-pod-client...",
    "Starting Init Container (copying React template)...",
    "Initializing Vite Development container on :5173...",
    "Bootstrapping agent sidecar on :3000...",
    "Registering active TTL key in Redis (120s count)...",
    "Configuring Nginx Ingress wildcard subdomains...",
    "Establishing Socket.IO terminal link..."
  ];

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    if (isDemo) {
      const stored = localStorage.getItem('mock_projects');
      if (stored) {
        try { setProjects(JSON.parse(stored)); } catch { setProjects([]); }
      } else {
        const defaults = [
          { _id: 'demo-1', title: 'React Interactive App', createdAt: new Date().toISOString() },
          { _id: 'demo-2', title: 'Amber & Oak Coffee UI', createdAt: new Date().toISOString() }
        ];
        localStorage.setItem('mock_projects', JSON.stringify(defaults));
        setProjects(defaults);
      }
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/sandbox/project', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await safeJson(response);
      if (response.ok) {
        setProjects(data.projects || []);
      } else {
        setFetchError(data.error || 'Failed to load projects.');
      }
    } catch (err) {
      console.error('Failed to fetch projects:', err);
      setFetchError(err.message || 'Cannot reach the sandbox service.');
    } finally {
      setLoading(false);
    }
  }, [isDemo, token]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProjects();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    setCreateError(null);

    if (isDemo) {
      const newProj = { _id: 'demo-' + Date.now(), title: newTitle, createdAt: new Date().toISOString() };
      const updated = [...projects, newProj];
      localStorage.setItem('mock_projects', JSON.stringify(updated));
      setProjects(updated);
      setNewTitle('');
      setCreateOpen(false);
      setCreating(false);
      return;
    }

    try {
      const response = await fetch('/api/sandbox/project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title: newTitle })
      });
      const data = await safeJson(response);
      if (response.ok && data.project) {
        setProjects(prev => [...prev, data.project]);
        setNewTitle('');
        setCreateOpen(false);
      } else {
        setCreateError(data.error || 'Failed to create project.');
      }
    } catch (err) {
      console.error(err);
      setCreateError(err.message || 'Cannot reach the sandbox service.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteProject = async (projectId, e) => {
    e.stopPropagation();
    setDeletingId(projectId);

    if (isDemo) {
      const updated = projects.filter(p => p._id !== projectId);
      localStorage.setItem('mock_projects', JSON.stringify(updated));
      setProjects(updated);
      setDeletingId(null);
      return;
    }

    try {
      const response = await fetch(`/api/sandbox/project/${projectId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setProjects(prev => prev.filter(p => p._id !== projectId));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const handleStopSandbox = async (sandboxId, projectId, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to stop this sandbox environment? This will delete the running Kubernetes pod.")) {
      return;
    }
    setProjects(prev => prev.map(p => {
      if (p._id === projectId) {
        return { ...p, stopping: true };
      }
      return p;
    }));
    try {
      const response = await fetch(`/api/sandbox/pod/${sandboxId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        setProjects(prev => prev.map(p => {
          if (p._id === projectId) {
            return { ...p, sandbox: null, stopping: false };
          }
          return p;
        }));
      } else {
        const data = await safeJson(response);
        alert(data.error || "Failed to stop environment.");
        setProjects(prev => prev.map(p => {
          if (p._id === projectId) {
            return { ...p, stopping: false };
          }
          return p;
        }));
      }
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to stop environment due to network error.");
      setProjects(prev => prev.map(p => {
        if (p._id === projectId) {
          return { ...p, stopping: false };
        }
        return p;
      }));
    }
  };

  const handleLaunchSandbox = async (projectId, projectTitle) => {
    setSpawning(true);
    setSpawnStep(0);

    const interval = setInterval(() => {
      setSpawnStep(prev => {
        if (prev >= spawnSteps.length - 1) { clearInterval(interval); return prev; }
        return prev + 1;
      });
    }, 600);

    if (isDemo) {
      setTimeout(() => {
        clearInterval(interval);
        setSpawning(false);
        onSelectSandbox({
          sandboxId: 'demo-sandbox-' + Math.floor(Math.random() * 10000),
          projectId, projectTitle,
          previewUrl: 'http://localhost:5173',
          isDemo: true
        });
      }, 5500);
      return;
    }

    try {
      const response = await fetch('/api/sandbox/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ projectId })
      });
      clearInterval(interval);
      const data = await safeJson(response);

      if (response.ok && data.sandboxId) {
        setSpawning(false);
        onSelectSandbox({ sandboxId: data.sandboxId, projectId, projectTitle, previewUrl: data.previewUrl, isDemo: false });
      } else {
        alert(data.message || data.error || 'Failed to start sandbox.');
        setSpawning(false);
      }
    } catch (err) {
      console.error(err);
      clearInterval(interval);
      setSpawning(false);
      alert(err.message || 'Network error launching sandbox pod.');
    }
  };

  const displayName = isDemo ? 'Guest' : (user?.name || user?.email?.split('@')[0] || 'User');
  const initial = displayName[0]?.toUpperCase() || '?';

  return (
    <div className="min-h-screen bg-[#030712] relative overflow-hidden flex flex-col font-sans">
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full glow-spotlight-1 blur-[100px] pointer-events-none opacity-30" />

      {/* Nav */}
      <nav className="z-20 max-w-7xl w-full mx-auto px-6 py-4 flex items-center justify-between border-b border-slate-900/60 backdrop-blur-md sticky top-0 bg-[#030712]/80">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-indigo-600/15 text-indigo-400 border border-indigo-500/20 shadow-sm">
            <Cpu size={18} />
          </div>
          <span className="font-bold text-lg font-outfit text-white">FrontendForge</span>
        </div>

        <div className="flex items-center gap-3">
          {isDemo && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] font-medium">
              <Sparkles size={11} className="animate-pulse" />
              Demo Mode
            </div>
          )}

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/60 border border-slate-800">
            <div className="w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300">
              {isDemo ? '👤' : (user?.avatar
                ? <img src={user.avatar} className="rounded-full w-full h-full object-cover" alt="" />
                : initial
              )}
            </div>
            <span className="text-xs text-slate-300 font-medium hidden sm:block">{displayName}</span>
          </div>

          <button
            onClick={onLogout}
            title="Log Out"
            className="p-2 rounded-xl border border-slate-800 hover:border-rose-500/30 hover:bg-rose-500/5 text-slate-400 hover:text-rose-400 transition-all cursor-pointer"
          >
            <LogOut size={15} />
          </button>
        </div>
      </nav>

      {/* Main */}
      <main className="z-10 flex-1 max-w-5xl w-full mx-auto px-6 py-10 flex flex-col">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight font-outfit">My Projects</h1>
            <p className="text-slate-500 text-sm mt-1">
              {isDemo ? 'Demo workspace — changes are saved locally' : 'Select a workspace to deploy a coding sandbox'}
            </p>
          </div>

          <button
            onClick={() => setCreateOpen(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-sm flex items-center gap-1.5 shadow-md shadow-indigo-600/20 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex-shrink-0"
          >
            <Plus size={16} /> New Project
          </button>
        </div>

        {/* Projects */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-500">
            <Loader2 className="animate-spin text-indigo-400 mb-4" size={30} />
            <span className="text-sm font-medium">Loading workspace registries...</span>
          </div>
        ) : fetchError ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 border border-rose-500/20 rounded-2xl flex flex-col items-center justify-center p-12 text-center bg-rose-950/10 backdrop-blur-sm"
          >
            <div className="p-4 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 mb-4">
              <WifiOff size={28} />
            </div>
            <h3 className="text-base font-bold text-white font-outfit mb-2">Backend Unreachable</h3>
            <p className="text-slate-500 text-sm max-w-sm mb-6 leading-relaxed font-mono text-xs bg-slate-950/40 border border-slate-800 rounded-xl p-3">
              {fetchError}
            </p>
            <button
              onClick={fetchProjects}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
            >
              <RefreshCw size={14} /> Retry
            </button>
          </motion.div>
        ) : projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 border border-dashed border-slate-800/80 rounded-2xl flex flex-col items-center justify-center p-12 text-center bg-slate-950/20 backdrop-blur-sm"
          >
            <div className="p-4 rounded-full bg-slate-900 border border-slate-800 text-slate-400 mb-4 shadow-lg">
              <Folder size={28} />
            </div>
            <h3 className="text-lg font-bold text-white font-outfit mb-1">No Projects Yet</h3>
            <p className="text-slate-500 text-sm max-w-xs mb-6 leading-relaxed">Create a project using standard Vite starters to get started with AI-assisted coding.</p>
            <button
              onClick={() => setCreateOpen(true)}
              className="px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/25 rounded-xl text-sm font-semibold transition-all cursor-pointer"
            >
              Create First Project
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <AnimatePresence>
              {projects.map((proj, idx) => (
                <motion.div
                  key={proj._id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                  transition={{ delay: idx * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-card glass-card-hover p-6 rounded-2xl flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-white text-base font-outfit truncate pr-2">{proj.title}</h3>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-slate-800 text-slate-500 text-[10px] uppercase font-bold font-mono">Vite + React</span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => handleDeleteProject(proj._id, e)}
                        disabled={deletingId === proj._id}
                        title="Delete project"
                        className="p-1.5 rounded-lg text-slate-700 hover:text-rose-400 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100 flex-shrink-0 cursor-pointer"
                      >
                        {deletingId === proj._id
                          ? <Loader2 size={13} className="animate-spin" />
                          : <Trash2 size={13} />
                        }
                      </button>
                    </div>

                    <p className="text-slate-600 text-xs flex items-center gap-1 mt-3">
                      <Clock size={10} />
                      Created {new Date(proj.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-900/60 pt-4 mt-4">
                    {proj.sandbox ? (
                      <span className="text-emerald-400 text-[11px] flex items-center gap-1 font-medium">
                        <span className="relative flex h-1.5 w-1.5 mr-0.5 animate-pulse">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                        </span>
                        Active
                      </span>
                    ) : (
                      <span className="text-slate-600 text-[11px] flex items-center gap-1 font-medium">
                        <Activity size={11} className="text-slate-700" /> Standby
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      {proj.sandbox && (
                        <button
                          disabled={proj.stopping}
                          onClick={(e) => handleStopSandbox(proj.sandbox.sandboxId, proj._id, e)}
                          className="px-3 py-2 border border-rose-500/30 hover:border-rose-500 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 disabled:opacity-50 font-semibold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-all"
                          title="Stop environment and delete pod"
                        >
                          {proj.stopping ? (
                            <Loader2 size={11} className="animate-spin" />
                          ) : (
                            <Power size={11} />
                          )}
                          <span>Stop</span>
                        </button>
                      )}

                      <button
                        onClick={() => handleLaunchSandbox(proj._id, proj.title)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm hover:shadow-indigo-500/20"
                      >
                        <span>{proj.sandbox ? 'Resume IDE' : 'Launch IDE'}</span>
                        <ArrowRight size={12} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Create Modal */}
      <AnimatePresence>
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCreateOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-sm glass-card border border-slate-800 p-6 rounded-2xl relative z-10 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-bold text-white font-outfit">New Project</h3>
                  <p className="text-slate-500 text-xs mt-0.5">Seeded with React + Vite template</p>
                </div>
                <button onClick={() => setCreateOpen(false)} className="p-1.5 rounded-lg text-slate-600 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer">
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="space-y-4">
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. My Portfolio Site"
                  value={newTitle}
                  onChange={(e) => { setNewTitle(e.target.value); setCreateError(null); }}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-sm focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/20 transition-all placeholder-slate-600"
                />

                {createError && (
                  <div className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs leading-relaxed">
                    <WifiOff size={13} className="flex-shrink-0 mt-0.5 text-rose-400" />
                    <span>{createError}</span>
                  </div>
                )}

                <div className="flex gap-3 justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => { setCreateOpen(false); setCreateError(null); setNewTitle(''); }}
                    className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating || !newTitle.trim()}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
                  >
                    {creating && <Loader2 size={12} className="animate-spin" />}
                    <span>Create Workspace</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Kubernetes Build Loader */}
      <AnimatePresence>
        {spawning && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="max-w-md w-full glass-card border-slate-800 p-8 rounded-2xl text-center shadow-2xl"
            >
              <div className="flex justify-center mb-6">
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 border-2 border-indigo-500/15 border-t-indigo-500 rounded-full animate-spin" />
                  <Cpu className="absolute text-indigo-400 animate-pulse" size={22} />
                </div>
              </div>

              <h3 className="text-xl font-bold text-white font-outfit mb-1">Provisioning Sandbox</h3>
              <p className="text-slate-500 text-xs mb-6">Creating a dedicated workspace pod in Kubernetes...</p>

              <div className="bg-[#020512] rounded-xl p-4 text-left border border-slate-900 font-mono text-[10px] text-indigo-400 leading-normal h-[180px] overflow-y-auto flex flex-col justify-end">
                <div className="space-y-1.5">
                  {spawnSteps.slice(0, spawnStep + 1).map((step, idx) => (
                    <div key={idx} className="flex gap-2 items-start">
                      <span className="text-slate-700 flex-shrink-0">[{new Date().toLocaleTimeString()}]</span>
                      <span className={idx === spawnStep ? "text-indigo-200 font-medium" : "text-indigo-500/60"}>
                        {idx === spawnStep ? "⏳" : "✓"} {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
