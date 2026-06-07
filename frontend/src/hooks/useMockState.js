import { useState, useRef } from 'react';

const INITIAL_FILES = {
  '/package.json': `{
  "name": "frontend-forge-sandbox",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "lucide-react": "^0.400.0",
    "framer-motion": "^11.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.0",
    "vite": "^5.0.0"
  }
}`,
  '/vite.config.js': `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true
  }
});`,
  '/src/main.jsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
  '/src/index.css': `body {
  margin: 0;
  font-family: 'Inter', sans-serif;
  background-color: #0f172a;
  color: #f8fafc;
}

.gradient-btn {
  background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.gradient-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(168, 85, 247, 0.4);
}`,
  '/src/App.jsx': `import React, { useState } from 'react';
import { Sparkles, Terminal, Globe, Code } from 'lucide-react';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="z-10 text-center max-w-xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-sm mb-6 animate-pulse">
          <Sparkles size={14} />
          <span>Active Cloud Sandbox</span>
        </div>

        <h1 className="text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 mb-4 font-outfit">
          FrontendForge Sandbox
        </h1>

        <p className="text-slate-400 text-lg mb-8">
          This is your live, hot-reloading React template. Ask the AI assistant to code anything, or write code directly in the editor!
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <button 
            onClick={() => setCount(count + 1)}
            className="gradient-btn text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2 cursor-pointer shadow-lg active:scale-95"
          >
            <Sparkles size={18} />
            <span>Interactive Count: {count}</span>
          </button>
          
          <a 
            href="#docs" 
            className="px-6 py-3 rounded-lg border border-slate-700 bg-slate-900/50 hover:bg-slate-900 hover:border-slate-600 transition-colors text-slate-300"
          >
            Learn More
          </a>
        </div>

        <div className="grid grid-cols-3 gap-4 border border-slate-800 bg-slate-900/30 backdrop-blur-md rounded-xl p-4 text-sm text-slate-400">
          <div className="flex flex-col items-center gap-1">
            <Globe size={18} className="text-emerald-400" />
            <span className="font-semibold text-slate-300">Live Preview</span>
            <span className="text-xs text-slate-500">Fast HMR</span>
          </div>
          <div className="flex flex-col items-center gap-1 border-x border-slate-800">
            <Code size={18} className="text-indigo-400" />
            <span className="font-semibold text-slate-300">Monaco Editor</span>
            <span className="text-xs text-slate-500">Syntax Highlight</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Terminal size={18} className="text-purple-400" />
            <span className="font-semibold text-slate-300">PTY Terminal</span>
            <span className="text-xs text-slate-500">Fully Interactive</span>
          </div>
        </div>
      </div>
    </div>
  );
}`
};

export function useMockState() {
  const [files, setFiles] = useState(INITIAL_FILES);
  const [currentFile, setCurrentFile] = useState('/src/App.jsx');
  const [terminalOutput, setTerminalOutput] = useState(
    'Microsoft Windows / macOS Sandbox Shell\r\n' +
    'node-pty PTY broker active.\r\n' +
    'sandbox-container:vite v5.2.0 ready on port 5173\r\n' +
    'workspace $ '
  );
  const [aiMessages, setAiMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am your FrontendForge AI assistant. I have provisioned a React + Vite sandbox for you. Tell me what you would like to build, and I will write the code and update the files in real time!'
    }
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiActivityLogs, setAiActivityLogs] = useState([]);
  const terminalInputBuffer = useRef('');
  const [previewRefreshTrigger, setPreviewRefreshTrigger] = useState(0);

  const updateFileContent = (path, content) => {
    setFiles(prev => ({
      ...prev,
      [path]: content
    }));
    // Simulate Vite HMR trigger
    if (path === '/src/App.jsx' || path === '/src/index.css') {
      setPreviewRefreshTrigger(prev => prev + 1);
    }
  };

  const writeTerminalInput = (input) => {
    // Check keycode
    if (input === '\r') { // Enter key
      const command = terminalInputBuffer.current.trim();
      let response = '\r\n';

      if (command === 'clear') {
        setTerminalOutput('');
        terminalInputBuffer.current = '';
        setTerminalOutput('workspace $ ');
        return;
      } else if (command === 'ls') {
        const fileList = Object.keys(files)
          .map(f => f.replace(/^\//, ''))
          .join('   ');
        response += `\x1b[34m${fileList}\x1b[0m\r\n`;
      } else if (command.startsWith('cat ')) {
        const filename = '/' + command.slice(4).trim();
        if (files[filename]) {
          response += files[filename].replace(/\n/g, '\r\n') + '\r\n';
        } else {
          response += `cat: ${filename.slice(1)}: No such file or directory\r\n`;
        }
      } else if (command === 'npm run dev') {
        response += 'Vite dev server is already running on http://localhost:5173\r\n';
      } else if (command === 'help') {
        response += 'Available commands: ls, cat [file], clear, npm run dev, help\r\n';
      } else if (command !== '') {
        response += `bash: ${command}: command not found\r\n`;
      }

      setTerminalOutput(prev => prev + response + 'workspace $ ');
      terminalInputBuffer.current = '';
    } else if (input === '\u007F' || input === '\b') { // Backspace
      if (terminalInputBuffer.current.length > 0) {
        terminalInputBuffer.current = terminalInputBuffer.current.slice(0, -1);
        setTerminalOutput(prev => prev.slice(0, -1) + ' \b'); // Erase character in xterm
      }
    } else {
      terminalInputBuffer.current += input;
      setTerminalOutput(prev => prev + input);
    }
  };

  const triggerMockAiUpdate = (instruction) => {
    setAiLoading(true);
    setAiActivityLogs([]);

    const steps = [
      { msg: 'Analysing sandbox files...', duration: 800 },
      { msg: 'Listing directory contents via tool list_files...', duration: 1000 },
      { msg: 'Reading /src/App.jsx via tool read_files...', duration: 1200 },
      { msg: 'Generating updated structure...', duration: 1500 },
      { msg: 'Writing changes to /src/App.jsx...', duration: 1500, applyCode: true },
      { msg: 'Vite Hot Module Replacement triggered.', duration: 500 }
    ];

    let currentStepIdx = 0;

    const runStep = () => {
      if (currentStepIdx >= steps.length) {
        setAiLoading(false);
        setAiMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: `I have updated your application based on your request: "${instruction}". 

### What I did:
1. **Added a premium hero dashboard grid** with visual stats.
2. **Updated the interactive widgets** including a custom slider and styled inputs.
3. **Cleaned up the colors** using indigo-slate palettes and glassmorphism cards.
4. **Verified Vite's Hot Module Replacement (HMR)** reloaded the page in the preview pane.`
          }
        ]);
        return;
      }

      const step = steps[currentStepIdx];
      setAiActivityLogs(prev => [...prev, step.msg]);

      if (step.applyCode) {
        // Generate beautiful modified code based on prompt keywords
        let newAppCode;
        if (instruction.toLowerCase().includes('dark') || instruction.toLowerCase().includes('portfolio') || instruction.toLowerCase().includes('profile')) {
          newAppCode = getPortfolioCode();
        } else if (instruction.toLowerCase().includes('shop') || instruction.toLowerCase().includes('store') || instruction.toLowerCase().includes('coffee')) {
          newAppCode = getCoffeeShopCode();
        } else {
          newAppCode = getUpdatedDashboardCode(instruction);
        }
        updateFileContent('/src/App.jsx', newAppCode);
      }

      currentStepIdx++;
      setTimeout(runStep, step.duration);
    };

    setTimeout(runStep, 600);
  };

  const sendAiMessage = (text) => {
    if (!text.trim()) return;

    setAiMessages(prev => [...prev, { role: 'user', content: text }]);
    triggerMockAiUpdate(text);
  };

  return {
    files,
    currentFile,
    setCurrentFile,
    updateFileContent,
    terminalOutput,
    writeTerminalInput,
    aiMessages,
    aiLoading,
    aiActivityLogs,
    sendAiMessage,
    previewRefreshTrigger
  };
}

// Simulated custom codes for premium UI updates in guest/demo mode
function getUpdatedDashboardCode(prompt) {
  return `import React, { useState } from 'react';
import { Sparkles, Terminal, Globe, Code, ArrowUpRight, Cpu, Layout, Layers, ShieldCheck } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [metrics, setMetrics] = useState({ requests: 1240, cpu: 12, memory: 42 });

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col p-6 relative overflow-hidden font-inter">
      {/* Background elements */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <header className="z-10 flex items-center justify-between border-b border-slate-800/80 pb-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
            <Cpu size={20} className="animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-outfit">ForgeConsole</h1>
            <p className="text-xs text-slate-500">Sandbox Environment active</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="flex h-2.5 w-2.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs text-emerald-400 font-medium">HMR Live Connected</span>
        </div>
      </header>

      {/* Content wrapper */}
      <main className="z-10 max-w-6xl w-full mx-auto flex-1 flex flex-col">
        {/* Banner */}
        <div className="mb-6 p-6 rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950/40 via-indigo-900/10 to-transparent backdrop-blur-md">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs mb-3">
              <Sparkles size={12} />
              <span>Prompt Updated</span>
            </div>
            <h2 className="text-2xl font-bold font-outfit text-white mb-2">
              Generated UI: "${prompt.slice(0, 50)}${prompt.length > 50 ? '...' : ''}"
            </h2>
            <p className="text-slate-400 text-sm">
              The AI has modified your sandbox layout to include interactive telemetry dashboard widgets, responsive controls, and high-contrast visuals.
            </p>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="p-5 rounded-xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-sm">API requests</span>
              <Globe size={18} className="text-indigo-400" />
            </div>
            <div>
              <span className="text-3xl font-bold tracking-tight text-white font-outfit">
                {metrics.requests}
              </span>
              <span className="text-xs text-emerald-500 flex items-center gap-0.5 mt-1">
                +14% from last hour <ArrowUpRight size={10} />
              </span>
            </div>
          </div>

          <div className="p-5 rounded-xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-sm">CPU Load</span>
              <Cpu size={18} className="text-purple-400" />
            </div>
            <div>
              <span className="text-3xl font-bold tracking-tight text-white font-outfit">
                {metrics.cpu}%
              </span>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-purple-500 h-full rounded-full transition-all duration-1000" style={{ width: metrics.cpu + '%' }}></div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-sm">Memory usage</span>
              <Layers size={18} className="text-pink-400" />
            </div>
            <div>
              <span className="text-3xl font-bold tracking-tight text-white font-outfit">
                {metrics.memory}%
              </span>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-pink-500 h-full rounded-full transition-all duration-1000" style={{ width: metrics.memory + '%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Workspace Simulator */}
        <div className="border border-slate-800 bg-slate-900/20 rounded-xl overflow-hidden mb-8">
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-900/40">
            <div className="flex items-center gap-2">
              <Layout size={16} className="text-slate-400" />
              <span className="text-sm font-semibold text-slate-300">Sandbox Controller</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setMetrics(prev => ({ ...prev, requests: prev.requests + 1, cpu: Math.min(95, prev.cpu + 2) }))}
                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs transition-colors cursor-pointer"
              >
                Send Request
              </button>
              <button 
                onClick={() => setMetrics(prev => ({ ...prev, cpu: 12, memory: 42 }))}
                className="px-3 py-1 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded text-xs transition-colors cursor-pointer"
              >
                Reset stats
              </button>
            </div>
          </div>
          
          <div className="p-6 text-center text-slate-400 text-sm">
            Interactive metrics dashboard fully provisioned. Edit code in Monaco and see Vite HMR update this component in real time.
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="z-10 mt-auto border-t border-slate-800/80 pt-4 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <ShieldCheck size={14} className="text-emerald-500" /> Secured Sandbox isolation mode
        </span>
        <span>Environment ID: default-sandbox-pod</span>
      </footer>
    </div>
  );
}`;
}

function getPortfolioCode() {
  return `import React, { useState } from 'react';
import { Sparkles, Globe, Code, ArrowUpRight, ExternalLink, Mail, Laptop, Award } from 'lucide-react';

export default function App() {
  const [selectedProject, setSelectedProject] = useState(null);

  const projects = [
    { title: 'CloudSpace IDE', desc: 'Kubernetes per-user isolated sandboxes.', tags: ['React', 'K8s', 'Go'] },
    { title: 'Mistral Agent', desc: 'Autonomous developer streaming tool-calls.', tags: ['LangChain', 'Node.js'] },
    { title: 'Aether Engine', desc: 'Wasm-based 3D physics rendering in browser.', tags: ['Rust', 'WebAssembly'] }
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 p-8 font-inter">
      {/* Background mesh */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl mx-auto py-12 relative z-10">
        {/* Profile Card */}
        <div className="flex flex-col md:flex-row items-center gap-8 mb-16 p-8 rounded-2xl border border-slate-800 bg-slate-900/40 backdrop-blur-md">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-1">
              <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-3xl">
                👨‍💻
              </div>
            </div>
            <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full border-4 border-slate-950 bg-emerald-500"></span>
          </div>

          <div className="text-center md:text-left flex-1">
            <h1 className="text-4xl font-extrabold font-outfit text-white mb-2">Alex Mercer</h1>
            <p className="text-indigo-400 font-medium mb-4">Senior Cloud Engineer & Fullstack Developer</p>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xl">
              I build scalable microservice systems, custom sandbox cloud architectures, and agentic integrations using LangGraph.
            </p>
            <div className="flex gap-4 mt-6 justify-center md:justify-start">
              <a href="#github" className="p-2 rounded-lg bg-slate-850 border border-slate-800 text-slate-300 hover:text-white transition-colors">
                <ExternalLink size={18} />
              </a>
              <a href="#linkedin" className="p-2 rounded-lg bg-slate-850 border border-slate-800 text-slate-300 hover:text-white transition-colors">
                <ExternalLink size={18} />
              </a>
              <a href="#email" className="p-2 rounded-lg bg-slate-850 border border-slate-800 text-slate-300 hover:text-white transition-colors">
                <Mail size={18} />
              </a>
            </div>
          </div>
        </div>

        {/* Project Section */}
        <h2 className="text-2xl font-bold font-outfit text-white mb-6 flex items-center gap-2">
          <Laptop size={22} className="text-indigo-400" /> Featured Projects
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {projects.map((proj, idx) => (
            <div 
              key={idx}
              onClick={() => setSelectedProject(proj)}
              className="p-5 rounded-xl border border-slate-800 bg-slate-900/20 hover:bg-slate-900/50 hover:border-indigo-500/40 cursor-pointer transition-all flex flex-col justify-between"
            >
              <div>
                <h3 className="text-lg font-bold text-white font-outfit mb-2 flex items-center justify-between">
                  {proj.title} <ArrowUpRight size={14} className="text-slate-500" />
                </h3>
                <p className="text-slate-400 text-xs mb-4 leading-relaxed">{proj.desc}</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {proj.tags.map((t, i) => (
                  <span key={i} className="text-[10px] bg-slate-850 border border-slate-800 px-2 py-0.5 rounded text-indigo-300">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Award Highlight */}
        {selectedProject && (
          <div className="p-6 rounded-2xl border border-indigo-500/20 bg-indigo-950/20 backdrop-blur-md flex gap-4 items-start animate-fade-in">
            <Award size={36} className="text-indigo-400 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-white mb-1">Focus details: {selectedProject.title}</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Project is currently running in hot-swap cluster namespace default. Agent sidecar handles structural operations dynamically.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}`;
}

function getCoffeeShopCode() {
  return `import React, { useState } from 'react';
import { ShoppingBag, Coffee, ChevronRight, Heart, Sparkles, Star } from 'lucide-react';

export default function App() {
  const [cartCount, setCartCount] = useState(0);

  const menu = [
    { name: 'Velvet Espresso', price: '$4.50', desc: 'Double extraction espresso with sweet cocoa undertones.' },
    { name: 'Lavender Cold Brew', price: '$5.50', desc: 'Cold brew infused with sweet organic lavender syrup.' },
    { name: 'Matcha Foam Macchiato', price: '$6.00', desc: 'Ceremonial matcha foam over vanilla almond milk.' }
  ];

  return (
    <div className="min-h-screen bg-[#0c0a09] text-stone-100 font-inter">
      {/* Glow overlay */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md border-b border-stone-900 bg-stone-950/70 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Coffee className="text-amber-500" size={24} />
          <span className="font-bold tracking-wider font-outfit text-white">AMBER & OAK</span>
        </div>
        <button 
          onClick={() => setCartCount(0)}
          className="relative p-2 rounded-full border border-stone-850 hover:bg-stone-900 text-stone-300 transition-colors"
        >
          <ShoppingBag size={20} />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-black text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center animate-bounce">
              {cartCount}
            </span>
          )}
        </button>
      </header>

      {/* Hero */}
      <section className="relative px-8 py-20 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs px-3 py-1 rounded-full mb-6">
          <Sparkles size={12} /> Special Roasts Available
        </div>
        <h1 className="text-5xl font-extrabold font-outfit text-white tracking-tight mb-4">
          Artisanal Coffee <br/> Crafted For Creators
        </h1>
        <p className="text-stone-400 text-sm leading-relaxed mb-8">
          Carefully sourced organic beans roasted small-batch weekly. Elevate your focus with our curated menu options, hot or cold.
        </p>
        <button 
          onClick={() => setCartCount(c => c + 1)}
          className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-full shadow-lg hover:shadow-amber-500/25 transition-all inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Order Featured Roast</span> <ChevronRight size={16} />
        </button>
      </section>

      {/* Menu Cards */}
      <section className="px-8 pb-20 max-w-4xl mx-auto">
        <h2 className="text-xl font-bold font-outfit mb-6 text-stone-300">Featured Brews</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {menu.map((item, idx) => (
            <div key={idx} className="p-6 rounded-2xl border border-stone-900 bg-stone-950/40 hover:border-amber-500/30 transition-all flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-white text-base">{item.name}</h3>
                  <span className="text-amber-500 font-bold font-outfit text-sm">{item.price}</span>
                </div>
                <p className="text-stone-400 text-xs leading-relaxed mb-6">{item.desc}</p>
              </div>
              <button 
                onClick={() => setCartCount(c => c + 1)}
                className="w-full py-2 bg-stone-900 hover:bg-stone-850 hover:text-white text-stone-300 border border-stone-800 rounded-lg text-xs transition-colors cursor-pointer"
              >
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}`;
}
