import { useState, useEffect, useRef } from 'react';
import { RotateCw, ExternalLink, Globe, Code } from 'lucide-react';
import { ShoppingBag, Coffee, ChevronRight, Sparkles, Cpu, Layers, ArrowUpRight, Mail, Award } from 'lucide-react';

// Custom inline SVG icons for missing brand logos in Lucide
const GithubIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function PreviewFrame({ url, hmrTrigger, files, isDemo }) {
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const iframeRef = useRef(null);

  // Trigger loading state for simulated HMR hot-reload
  useEffect(() => {
    if (hmrTrigger > 0) {
      const timer1 = setTimeout(() => {
        setLoading(true);
      }, 0);
      const timer2 = setTimeout(() => {
        setLoading(false);
      }, 500);
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [hmrTrigger]);

  const handleRefresh = () => {
    setLoading(true);
    setRefreshKey(prev => prev + 1);
    if (!isDemo) {
      if (iframeRef.current) {
        iframeRef.current.src = url;
      }
    }
    setTimeout(() => {
      setLoading(false);
    }, 600);
  };

  const openInNewTab = () => {
    window.open(url, '_blank');
  };

  // Render simulated DOM in Guest Simulation Mode
  const renderSimulatedApp = () => {
    const appCode = files['/src/App.jsx'] || '';
    
    if (appCode.includes('AMBER & OAK')) {
      return <SimulatedCoffeeShop />;
    } else if (appCode.includes('ForgeConsole') || appCode.includes('metrics')) {
      return <SimulatedDashboard />;
    } else if (appCode.includes('Alex Mercer') || appCode.includes('portfolio')) {
      return <SimulatedPortfolio />;
    } else {
      return <SimulatedDefaultCounter />;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-900/10">
      {/* Browser Bar */}
      <div className="px-4 py-2 border-b border-slate-900 bg-slate-950 flex items-center justify-between flex-shrink-0 select-none">
        <div className="flex items-center gap-2 flex-grow max-w-lg">
          <div className="flex gap-1">
            <button 
              onClick={handleRefresh}
              className={`p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-900 transition-colors cursor-pointer ${loading ? 'animate-spin text-indigo-400' : ''}`}
              title="Reload Preview"
            >
              <RotateCw size={12} />
            </button>
          </div>

          <div className="flex-1 flex items-center gap-1.5 px-3 py-1 bg-[#040814] border border-slate-800/80 rounded-lg text-[10px] text-slate-400 font-mono truncate">
            <Globe size={10} className="text-slate-500 flex-shrink-0" />
            <span className="truncate">{url}</span>
          </div>
        </div>

        <button 
          onClick={openInNewTab}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-900 transition-colors cursor-pointer"
          title="Open in new tab"
        >
          <ExternalLink size={12} />
        </button>
      </div>

      {/* Frame view */}
      <div className="flex-1 min-h-0 relative bg-slate-950">
        {loading && (
          <div className="absolute inset-0 bg-[#030712] z-20 flex flex-col items-center justify-center text-slate-400 gap-3 font-mono text-xs">
            <div className="relative">
              <div className="w-12 h-12 border-2 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
              <RotateCw size={16} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-400 animate-pulse" />
            </div>
            <span>Vite HMR: Hot reloading assets...</span>
          </div>
        )}

        {isDemo ? (
          <div className="w-full h-full overflow-y-auto">
            {renderSimulatedApp()}
          </div>
        ) : (
          <iframe
            ref={iframeRef}
            key={refreshKey}
            src={url}
            title="Sandbox Live Preview"
            className="w-full h-full border-none bg-white"
            sandbox="allow-forms allow-modals allow-pointer-lock allow-popups allow-presentation allow-same-origin allow-scripts"
          />
        )}
      </div>
    </div>
  );
}

// ==========================================
// SIMULATED COMPONENTS FOR LOCAL DEMO MODE
// ==========================================

function SimulatedDefaultCounter() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="z-10 text-center max-w-sm">
        <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[10px] mb-4 animate-pulse font-medium">
          <Sparkles size={10} />
          <span>Active Cloud Sandbox</span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 mb-2 font-outfit">
          FrontendForge Sandbox
        </h1>

        <p className="text-slate-400 text-xs mb-6 leading-relaxed">
          This is your live, hot-reloading React template. Ask the AI assistant to code anything, or write code directly in the editor!
        </p>

        <div className="flex flex-col gap-3 mb-8">
          <button 
            onClick={() => setCount(count + 1)}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-95 text-xs transition-all"
          >
            <Sparkles size={14} />
            <span>Interactive Count: {count}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 border border-slate-900 bg-slate-900/30 backdrop-blur-md rounded-xl p-3 text-[10px] text-slate-500">
          <div className="flex flex-col items-center gap-0.5">
            <Globe size={14} className="text-emerald-400" />
            <span className="font-semibold text-slate-400">Live Preview</span>
          </div>
          <div className="flex flex-col items-center gap-0.5 border-x border-slate-900">
            <Code size={14} className="text-indigo-400" />
            <span className="font-semibold text-slate-400">Monaco Editor</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <Layers size={14} className="text-purple-400" />
            <span className="font-semibold text-slate-400">PTY Terminal</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SimulatedDashboard() {
  const [metrics, setMetrics] = useState({ requests: 1240, cpu: 12, memory: 42 });

  return (
    <div className="min-h-full bg-[#030712] text-slate-100 flex flex-col p-5 relative overflow-hidden font-sans text-xs">
      <div className="absolute top-0 right-1/4 w-[250px] h-[250px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <header className="z-10 flex items-center justify-between border-b border-slate-900 pb-3 mb-6">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded bg-indigo-600/10 text-indigo-400 border border-indigo-500/20">
            <Cpu size={14} />
          </div>
          <div>
            <h1 className="text-sm font-bold font-outfit">ForgeConsole</h1>
            <p className="text-[9px] text-slate-500">Sandbox Environment active</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[9px] text-emerald-400 font-medium">HMR Connected</span>
        </div>
      </header>

      <main className="z-10 flex-1 flex flex-col">
        <div className="mb-4 p-4 rounded-xl border border-indigo-500/10 bg-indigo-950/20 backdrop-blur-md">
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[9px] mb-2 font-medium">
            <Sparkles size={10} />
            <span>Prompt Updated</span>
          </div>
          <h2 className="text-base font-bold text-white mb-1 font-outfit">Telemetry Dashboard Grid</h2>
          <p className="text-slate-400 text-[10px] leading-relaxed">
            The AI modified App.jsx to construct dynamic telemetry widgets, container charts, and response testers.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-md">
            <span className="text-slate-500 text-[10px] block mb-1">API Requests</span>
            <span className="text-xl font-bold text-white font-outfit">{metrics.requests}</span>
            <span className="text-[9px] text-emerald-500 flex items-center gap-0.5 mt-0.5">
              +14% <ArrowUpRight size={8} />
            </span>
          </div>

          <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-md">
            <span className="text-slate-500 text-[10px] block mb-1">CPU Load</span>
            <span className="text-xl font-bold text-white font-outfit">{metrics.cpu}%</span>
            <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
              <div className="bg-purple-500 h-full rounded-full transition-all duration-500" style={{ width: metrics.cpu + '%' }}></div>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-900 bg-slate-900/40 backdrop-blur-md">
            <span className="text-slate-500 text-[10px] block mb-1">Memory</span>
            <span className="text-xl font-bold text-white font-outfit">{metrics.memory}%</span>
            <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
              <div className="bg-pink-500 h-full rounded-full transition-all duration-500" style={{ width: metrics.memory + '%' }}></div>
            </div>
          </div>
        </div>

        <div className="border border-slate-900 bg-slate-900/20 rounded-xl overflow-hidden mb-6">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-900 bg-slate-900/40">
            <span className="text-[10px] font-semibold text-slate-400">Sandbox Controller</span>
            <div className="flex gap-2">
              <button 
                onClick={() => setMetrics(prev => ({ ...prev, requests: prev.requests + 1, cpu: Math.min(95, prev.cpu + 3) }))}
                className="px-2 py-0.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[10px] cursor-pointer"
              >
                Send Query
              </button>
              <button 
                onClick={() => setMetrics(prev => ({ ...prev, cpu: 12, memory: 42 }))}
                className="px-2 py-0.5 border border-slate-800 hover:bg-slate-900 text-slate-400 rounded text-[10px] cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
          <div className="p-4 text-center text-slate-500 text-[10px] leading-relaxed">
            HMR is active. Edit Monaco code directly to modify the telemetry layout variables.
          </div>
        </div>
      </main>
    </div>
  );
}

function SimulatedPortfolio() {
  const [selectedProject, setSelectedProject] = useState(null);

  const projects = [
    { title: 'CloudSpace IDE', desc: 'Kubernetes isolated sandboxes.', tags: ['React', 'K8s'] },
    { title: 'Mistral Agent', desc: 'Autonomous code editing.', tags: ['LangGraph'] },
    { title: 'Aether Engine', desc: 'Wasm physics layout.', tags: ['Rust', 'Wasm'] }
  ];

  return (
    <div className="min-h-full bg-[#020617] text-slate-100 p-5 font-sans text-xs">
      <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-violet-600/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md mx-auto py-4 relative z-10">
        <div className="flex items-center gap-4 mb-6 p-4 rounded-xl border border-slate-900 bg-slate-900/30">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 p-0.5 flex-shrink-0">
            <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-xl">
              👨‍💻
            </div>
          </div>
          <div>
            <h1 className="text-base font-bold font-outfit text-white">Alex Mercer</h1>
            <p className="text-indigo-400 text-[10px] font-medium">Cloud Developer Portfolio</p>
            
            <div className="flex gap-2 mt-3">
              <a href="#github" className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors">
                <GithubIcon size={14} />
              </a>
              <a href="#linkedin" className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors">
                <LinkedinIcon size={14} />
              </a>
              <a href="#email" className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors">
                <Mail size={14} />
              </a>
            </div>
          </div>
        </div>

        <h2 className="text-xs font-bold font-outfit text-slate-400 mb-3 uppercase tracking-wider">Featured Projects</h2>
        <div className="space-y-3 mb-6">
          {projects.map((proj, idx) => (
            <div 
              key={idx}
              onClick={() => setSelectedProject(proj)}
              className="p-3 rounded-lg border border-slate-900 bg-slate-900/10 hover:border-indigo-500/20 cursor-pointer transition-all flex justify-between items-center"
            >
              <div>
                <h3 className="font-bold text-white text-[11px] font-outfit mb-0.5">{proj.title}</h3>
                <p className="text-slate-500 text-[10px]">{proj.desc}</p>
              </div>
              <div className="flex gap-1">
                {proj.tags.map((t, i) => (
                  <span key={i} className="text-[8px] bg-slate-900 px-1.5 py-0.5 rounded text-indigo-300">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {selectedProject && (
          <div className="p-4 rounded-lg border border-indigo-500/15 bg-indigo-950/20 flex gap-3 items-start animate-fade-in text-[10px]">
            <Award size={20} className="text-indigo-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-white mb-0.5">Details: {selectedProject.title}</h4>
              <p className="text-slate-400 leading-normal">
                Sandbox environment running in isolated namespace. HMR updates compiled code on document edits.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SimulatedCoffeeShop() {
  const [cartCount, setCartCount] = useState(0);

  const menu = [
    { name: 'Velvet Espresso', price: '$4.50', desc: 'Double extraction espresso with cocoa undertones.' },
    { name: 'Lavender Cold Brew', price: '$5.50', desc: 'Cold brew infused with lavender syrup.' },
    { name: 'Matcha Foam Latte', price: '$6.00', desc: 'Matcha foam over vanilla almond milk.' }
  ];

  return (
    <div className="min-h-full bg-[#0c0a09] text-stone-100 font-sans text-xs flex flex-col">
      <header className="px-4 py-3 border-b border-stone-900 bg-stone-950/70 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Coffee className="text-amber-500" size={16} />
          <span className="font-bold tracking-wider font-outfit text-white text-[10px]">AMBER & OAK</span>
        </div>
        <button 
          onClick={() => setCartCount(0)}
          className="relative p-1 rounded-full border border-stone-850 hover:bg-stone-900 text-stone-300"
        >
          <ShoppingBag size={14} />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-black text-[8px] font-bold rounded-full w-4 h-4 flex items-center justify-center animate-bounce">
              {cartCount}
            </span>
          )}
        </button>
      </header>

      <main className="p-4 flex-1 flex flex-col justify-center max-w-sm mx-auto text-center py-6">
        <div className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[8px] px-2 py-0.5 rounded-full mb-3 mx-auto font-medium">
          <Sparkles size={8} /> Fresh Roasts Daily
        </div>
        <h1 className="text-xl font-bold font-outfit text-white tracking-tight mb-2 leading-snug">
          Artisanal Coffee For Creators
        </h1>
        <p className="text-stone-400 text-[10px] mb-4 max-w-xs mx-auto leading-relaxed">
          Sourced organic beans roasted small-batch weekly. Elevate your focus with our menu.
        </p>

        <button 
          onClick={() => setCartCount(c => c + 1)}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-full text-[10px] flex items-center gap-1.5 mx-auto transition-all cursor-pointer shadow-md"
        >
          <span>Order Espresso</span> <ChevronRight size={10} />
        </button>

        <div className="mt-6 space-y-2 text-left">
          {menu.map((item, idx) => (
            <div key={idx} className="p-3 rounded-xl border border-stone-900 bg-stone-950/40 flex items-center justify-between">
              <div className="max-w-[200px]">
                <h3 className="font-bold text-white text-[11px]">{item.name}</h3>
                <p className="text-stone-500 text-[8px] truncate">{item.desc}</p>
              </div>
              <button 
                onClick={() => setCartCount(c => c + 1)}
                className="w-full py-2 bg-stone-900 hover:bg-stone-850 hover:text-white text-stone-300 border border-stone-800 rounded-lg text-xs transition-colors cursor-pointer text-amber-500 font-semibold"
              >
                {item.price}
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
