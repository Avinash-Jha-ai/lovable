import { useState, useEffect } from 'react';
import { Sparkles, Terminal, Globe, Code, ArrowRight, Cpu, Layers, ShieldCheck, Zap, RefreshCw, ChevronDown } from 'lucide-react';

const phrases = ['Web Apps', 'Dashboards', 'Portfolios', 'SaaS UIs'];
import { motion } from 'framer-motion';

const staggerContainer = {
  animate: { transition: { staggerChildren: 0.1 } }
};

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
};

export default function LandingPage({ onGetStarted }) {
  const [activeFeature, setActiveFeature] = useState(null);
  const [typedText, setTypedText] = useState('');
  const [phraseIdx, setPhraseIdx] = useState(0);

  // Typewriter effect for hero
  useEffect(() => {
    const phrase = phrases[phraseIdx];
    let charIdx = 0;
    let forward = true;
    
    const initTimer = setTimeout(() => {
      setTypedText('');
    }, 0);

    const tick = setInterval(() => {
      if (forward) {
        charIdx++;
        setTypedText(phrase.slice(0, charIdx));
        if (charIdx === phrase.length) {
          forward = false;
          clearInterval(tick);
          setTimeout(() => setPhraseIdx(i => (i + 1) % phrases.length), 2000);
        }
      }
    }, 80);

    return () => {
      clearTimeout(initTimer);
      clearInterval(tick);
    };
  }, [phraseIdx]);

  const features = [
    {
      icon: <Layers className="text-indigo-400" size={22} />,
      color: 'indigo',
      title: "Isolated K8s Pods",
      description: "Each user gets a dedicated, isolated sandbox environment running Vite + React inside a secure Kubernetes cluster container with enforced resource limits."
    },
    {
      icon: <Sparkles className="text-purple-400" size={22} />,
      color: 'purple',
      title: "Agentic AI Developer",
      description: "Powered by Mistral Large via LangGraph, our agent reads, creates, and refactors project files in real time based on natural language instructions."
    },
    {
      icon: <RefreshCw className="text-pink-400" size={22} />,
      color: 'pink',
      title: "Instant HMR Hot-Reload",
      description: "Vite dev server synchronizes instantly with agent file writes. See your app update live in the preview pane with sub-second hot module replacement."
    },
    {
      icon: <Terminal className="text-emerald-400" size={22} />,
      color: 'emerald',
      title: "Full PTY Terminal",
      description: "Interact directly with your sandbox using an integrated shell terminal powered by node-pty with full color support and WebSocket streaming."
    },
    {
      icon: <Code className="text-sky-400" size={22} />,
      color: 'sky',
      title: "Monaco Code Editor",
      description: "VS Code's editor engine with syntax highlighting, intelligent auto-completion, and live file save — all embedded directly in your browser."
    },
    {
      icon: <ShieldCheck className="text-teal-400" size={22} />,
      color: 'teal',
      title: "Firebase Auth & OAuth",
      description: "Integrated Google OAuth via Firebase provides frictionless, enterprise-grade authentication with JWT session management and secure cookie handling."
    }
  ];

  const colorMap = {
    indigo: 'border-indigo-500/20 bg-indigo-500/5 group-hover:border-indigo-500/40 group-hover:bg-indigo-500/10',
    purple: 'border-purple-500/20 bg-purple-500/5 group-hover:border-purple-500/40 group-hover:bg-purple-500/10',
    pink: 'border-pink-500/20 bg-pink-500/5 group-hover:border-pink-500/40 group-hover:bg-pink-500/10',
    emerald: 'border-emerald-500/20 bg-emerald-500/5 group-hover:border-emerald-500/40 group-hover:bg-emerald-500/10',
    sky: 'border-sky-500/20 bg-sky-500/5 group-hover:border-sky-500/40 group-hover:bg-sky-500/10',
    teal: 'border-teal-500/20 bg-teal-500/5 group-hover:border-teal-500/40 group-hover:bg-teal-500/10',
  };

  const stats = [
    { value: "< 3s", label: "Sandbox Boot Time", sub: "Kubernetes scheduler" },
    { value: "100%", label: "Container Isolation", sub: "Per-user namespaces" },
    { value: "∞", label: "AI Edits Possible", sub: "LangGraph agentic loop" },
    { value: "99.9%", label: "Vite HMR Success", sub: "Hot Module Replacement" }
  ];

  const techStack = [
    { name: 'React 19', badge: 'UI' },
    { name: 'Vite', badge: 'Build' },
    { name: 'Kubernetes', badge: 'Infra' },
    { name: 'MistralAI', badge: 'AI' },
    { name: 'MongoDB', badge: 'DB' },
    { name: 'Redis', badge: 'Cache' },
    { name: 'LangGraph', badge: 'Agents' },
    { name: 'Socket.IO', badge: 'RT' },
  ];

  return (
    <div className="min-h-screen bg-[#030712] relative overflow-hidden flex flex-col font-sans">
      {/* Multi-layer Background Spotlights */}
      <div className="absolute top-0 left-1/4 w-[900px] h-[700px] rounded-full glow-spotlight-1 blur-[120px] pointer-events-none opacity-50" />
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] rounded-full glow-spotlight-2 blur-[100px] pointer-events-none opacity-30" />
      <div className="absolute bottom-1/4 left-1/3 w-[500px] h-[500px] rounded-full glow-spotlight-3 blur-[120px] pointer-events-none opacity-25" />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />

      {/* Navigation */}
      <nav className="z-20 w-full border-b border-slate-900/60 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-indigo-600/15 text-indigo-400 border border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
              <Cpu size={20} className="animate-spin-slow" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-indigo-400 font-outfit">
              FrontendForge
            </span>
            <span className="hidden sm:inline-flex ml-1 px-1.5 py-0.5 text-[10px] font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 rounded">
              BETA
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a href="#features" className="hidden sm:block text-sm text-slate-400 hover:text-white transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-900/40">
              Features
            </a>
            <button
              onClick={onGetStarted}
              className="relative group overflow-hidden px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 transition-all duration-300 font-medium cursor-pointer text-sm flex items-center gap-2"
            >
              <span>Get Started</span>
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="z-10 flex-1 max-w-7xl w-full mx-auto px-6">
        <section className="pt-20 pb-16 flex flex-col items-center text-center">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="max-w-4xl"
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs mb-8 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              <span>Next Generation AI-Powered Web IDE</span>
            </motion.div>

            <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6 font-outfit leading-[1.05]">
              Build{' '}
              <span className="relative inline-block">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 text-glow-indigo">
                  {typedText || '\u00a0'}
                </span>
                <span className="inline-block w-0.5 h-[1em] bg-indigo-400 ml-1 animate-pulse align-middle" />
              </span>
              <br />
              With Agentic AI
            </motion.h1>

            <motion.p variants={fadeUp} className="text-slate-400 text-base md:text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
              Provision isolated React + Vite sandbox environments on-demand in Kubernetes.
              Describe your vision, watch the AI write the code, and see hot-reload updates instantly.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={onGetStarted}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all duration-300 active:scale-95 text-base"
              >
                <Zap size={18} />
                <span>Launch Sandbox</span>
              </button>
              <a
                href="#features"
                className="w-full sm:w-auto px-8 py-4 rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-slate-900/60 hover:border-slate-700 transition-all duration-300 font-medium text-slate-300 hover:text-white flex items-center justify-center gap-2 group"
              >
                <span>Explore Features</span>
                <ChevronDown size={16} className="group-hover:translate-y-0.5 transition-transform" />
              </a>
            </motion.div>
          </motion.div>

          {/* Workspace Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-5xl mt-20 border border-slate-800/80 bg-slate-950/70 rounded-2xl overflow-hidden shadow-[0_32px_80px_-15px_rgba(0,0,0,0.9),0_0_0_1px_rgba(99,102,241,0.05)] backdrop-blur-md"
          >
            {/* Browser chrome */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-900 bg-slate-900/50">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500/80 hover:bg-rose-500 transition-colors cursor-default" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80 hover:bg-amber-500 transition-colors cursor-default" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80 hover:bg-emerald-500 transition-colors cursor-default" />
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded-md bg-slate-800/80 border border-slate-700/50">
                <Globe size={10} className="text-slate-500" />
                <span className="text-xs text-slate-500 font-mono">alex-sandbox-abc123.preview.localhost</span>
              </div>
              <div className="w-16" />
            </div>

            {/* IDE Layout */}
            <div className="grid grid-cols-12 h-[320px] md:h-[400px] text-xs font-mono text-slate-400">
              {/* Sidebar */}
              <div className="col-span-2 border-r border-slate-900 bg-[#040814] p-3 text-left hidden md:flex flex-col gap-1">
                <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider mb-3 px-1">FILES</div>
                {[
                  { name: 'App.jsx', active: true, color: 'text-indigo-300' },
                  { name: 'Hero.jsx', color: 'text-slate-400' },
                  { name: 'index.css', color: 'text-pink-400' },
                  { name: 'package.json', color: 'text-slate-600' },
                ].map(f => (
                  <div key={f.name} className={`flex items-center gap-1.5 px-2 py-1 rounded ${f.active ? 'bg-indigo-600/10 border-l border-indigo-500' : 'hover:bg-slate-900/40'} cursor-default`}>
                    <Code size={12} className={f.color || 'text-slate-500'} />
                    <span className={f.color || 'text-slate-500'}>{f.name}</span>
                  </div>
                ))}
              </div>

              {/* Monaco Editor */}
              <div className="col-span-12 md:col-span-6 border-r border-slate-900 p-5 text-left bg-[#050814] overflow-hidden relative">
                <div className="flex items-center gap-2 mb-3 border-b border-slate-900 pb-2">
                  <div className="px-3 py-1 rounded-t bg-[#040814] border border-b-0 border-slate-800 text-indigo-300 text-[11px]">
                    App.jsx
                  </div>
                </div>
                <pre className="text-[11px] leading-relaxed">
                  <span className="text-purple-400">import</span>{' '}
                  <span className="text-indigo-300">React</span>{' '}
                  <span className="text-purple-400">from</span>{' '}
                  <span className="text-emerald-300">'react'</span>
                  {'\n'}
                  <span className="text-purple-400">import</span>{' '}
                  {'{ '}
                  <span className="text-indigo-300">Sparkles</span>
                  {' } '}
                  <span className="text-purple-400">from</span>{' '}
                  <span className="text-emerald-300">'lucide-react'</span>
                  {'\n\n'}
                  <span className="text-purple-400">export default function</span>{' '}
                  <span className="text-yellow-300">App</span>
                  <span className="text-slate-300">() {'{'}</span>
                  {'\n  '}
                  <span className="text-purple-400">return</span>
                  <span className="text-slate-300"> (</span>
                  {'\n    '}
                  <span className="text-slate-400">{'<'}</span>
                  <span className="text-rose-400">div</span>
                  <span className="text-slate-400">{' className='}</span>
                  <span className="text-emerald-300">"hero-layout"</span>
                  <span className="text-slate-400">{'>'}</span>
                  {'\n      '}
                  <span className="text-slate-400">{'<'}</span>
                  <span className="text-rose-400">Sparkles</span>
                  <span className="text-sky-300"> className</span>
                  <span className="text-slate-400">=</span>
                  <span className="text-emerald-300">"animate-spin"</span>
                  <span className="text-slate-400">{' />'}</span>
                  {'\n      '}
                  <span className="text-slate-400">{'<'}</span>
                  <span className="text-rose-400">h1</span>
                  <span className="text-slate-400">{'>'}</span>
                  <span className="text-white">Live React Sandbox!</span>
                  <span className="text-slate-400">{'</h1>'}</span>
                  {'\n    '}
                  <span className="text-slate-400">{'</div>'}</span>
                  {'\n  );\n}'}
                </pre>
                {/* Typing cursor */}
                <div className="absolute bottom-4 right-6 text-[10px] text-slate-600 font-mono flex items-center gap-1">
                  <span className="text-indigo-400 animate-pulse">●</span> AI is typing...
                </div>
              </div>

              {/* Live Preview */}
              <div className="col-span-12 md:col-span-4 bg-[#030712] flex flex-col relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 px-3 py-1.5 bg-slate-900/50 border-b border-slate-900 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live Preview
                  </div>
                  <span className="text-[10px] text-slate-600 font-mono">HMR: 240ms</span>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center p-4 pt-10 text-center">
                  <Sparkles size={32} className="text-purple-400 mb-3 animate-bounce" />
                  <h3 className="text-sm font-bold text-white mb-1 font-outfit">Live React Sandbox!</h3>
                  <p className="text-[10px] text-slate-500">Rendered via Vite HMR</p>
                  <div className="mt-4 flex gap-2">
                    <span className="text-[9px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">React</span>
                    <span className="text-[9px] bg-purple-500/10 border border-purple-500/20 text-purple-300 px-2 py-0.5 rounded">Vite</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Tech Stack Strip */}
        <section className="py-12 border-y border-slate-900/60">
          <div className="flex flex-col items-center gap-6">
            <span className="text-[11px] uppercase tracking-[0.2em] text-slate-600 font-semibold">
              Engineered With Enterprise Technology
            </span>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {techStack.map((tech, i) => (
                <div key={i} className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-800/80 bg-slate-900/30 hover:border-slate-700 hover:bg-slate-900/60 transition-all duration-200 group cursor-default">
                  <span className="text-[9px] font-bold text-indigo-400 bg-indigo-400/10 px-1 rounded">{tech.badge}</span>
                  <span className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors font-outfit">{tech.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section id="features" className="py-24">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs mb-4 font-medium">
              <Layers size={12} />
              <span>Platform Architecture</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold font-outfit text-white mb-4 tracking-tight">
              Everything You Need<br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">To Ship Faster</span>
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              FrontendForge integrates backend microservices, isolated cluster pods, dynamic sidecar agents, and AI orchestration into one seamless coding experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setActiveFeature(idx)}
                onMouseLeave={() => setActiveFeature(null)}
                className={`group glass-card glass-card-hover p-6 rounded-2xl text-left cursor-default border transition-all duration-300 ${activeFeature === idx ? 'border-slate-700/60' : 'border-slate-800/40'}`}
              >
                <div className={`p-3 w-fit rounded-xl border mb-5 transition-all duration-300 ${colorMap[feat.color]}`}>
                  {feat.icon}
                </div>
                <h3 className="text-base font-semibold text-white font-outfit mb-2 group-hover:text-indigo-100 transition-colors">
                  {feat.title}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed group-hover:text-slate-400 transition-colors">
                  {feat.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Stats */}
        <section className="py-16 mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((st, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="text-center p-6 rounded-2xl border border-slate-800/60 bg-slate-900/20 hover:border-slate-700/60 hover:bg-slate-900/40 transition-all duration-300"
              >
                <div className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-400 font-outfit mb-2">
                  {st.value}
                </div>
                <div className="text-sm text-slate-300 font-medium mb-1">{st.label}</div>
                <div className="text-xs text-slate-600">{st.sub}</div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-16 mb-8">
          <div className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/60 via-slate-900/60 to-purple-950/40 p-10 md:p-16 text-center backdrop-blur-md">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-indigo-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs mb-6 font-medium">
                <Sparkles size={12} className="animate-pulse" />
                <span>Free to try — No credit card required</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold font-outfit text-white mb-4 tracking-tight">
                Ready to Build Something?
              </h2>
              <p className="text-slate-400 text-base mb-8 max-w-lg mx-auto leading-relaxed">
                Sign in with Google and have your first AI-built web app running in under 60 seconds.
              </p>
              <button
                onClick={onGetStarted}
                className="px-10 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer shadow-xl shadow-indigo-600/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all duration-300 text-base"
              >
                <span>Start Building Now</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="z-10 border-t border-slate-900/60 bg-slate-950/40 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Cpu size={14} className="text-indigo-500" />
            <span className="font-outfit font-semibold text-slate-400">FrontendForge</span>
          </div>
          <p>&copy; {new Date().getFullYear()} FrontendForge. All rights reserved. Zero setup required.</p>
          <div className="flex items-center gap-1.5 text-indigo-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>System Operational</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
