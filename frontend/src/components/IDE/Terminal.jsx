import { useEffect, useRef } from 'react';
import { Terminal as XtermTerminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { io } from 'socket.io-client';
import { Terminal as TermIcon, ShieldAlert } from 'lucide-react';
import '@xterm/xterm/css/xterm.css';

export default function TerminalPanel({ sandboxId, isDemo, output, onInput }) {
  const terminalRef = useRef(null);
  const termInstanceRef = useRef(null);
  const socketRef = useRef(null);
  const fitAddonRef = useRef(null);
  const onInputRef = useRef(onInput);
  const initialOutputRef = useRef(output);

  useEffect(() => {
    onInputRef.current = onInput;
  }, [onInput]);

  // Handle xterm mounting
  useEffect(() => {
    if (!terminalRef.current) return;
    // Prevent double-mount in React 18 StrictMode dev
    if (termInstanceRef.current) return;

    // Initialize Xterm Terminal with customized styling
    const term = new XtermTerminal({
      cursorBlink: true,
      theme: {
        background: '#02050e',
        foreground: '#94a3b8',
        cursor: '#6366f1',
        selectionBackground: 'rgba(99, 102, 241, 0.3)',
        black: '#02050e',
        red: '#f87171',
        green: '#4ade80',
        yellow: '#facc15',
        blue: '#60a5fa',
        magenta: '#c084fc',
        cyan: '#22d3ee',
        white: '#cbd5e1'
      },
      fontSize: 12,
      fontFamily: "'Fira Code', 'Courier New', Courier, monospace",
      convertEol: true
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.loadAddon(new WebLinksAddon());

    term.open(terminalRef.current);
    fitAddon.fit();

    termInstanceRef.current = term;
    fitAddonRef.current = fitAddon;

    // Handle resize listener
    const handleResize = () => {
      fitAddonRef.current?.fit();
    };
    window.addEventListener('resize', handleResize);

    // Initial write
    if (isDemo && initialOutputRef.current) {
      term.write(initialOutputRef.current);
    }

    // Connect socket if in live mode
    if (!isDemo) {
      const agentUrl = `http://${sandboxId}.agent.localhost`;
      term.write('Connecting to sandbox container PTY socket...\r\n');

      const socket = io(agentUrl, {
        transports: ['websocket'],
        upgrade: true
      });

      socketRef.current = socket;

      socket.on('connect', () => {
        term.write('\x1b[32mPTY connection established successfully!\x1b[0m\r\n');
      });

      socket.on('terminal-output', (data) => {
        term.write(data);
      });

      socket.on('connect_error', (err) => {
        term.write(`\x1b[31mSocket connection failed: ${err.message}\x1b[0m\r\n`);
        term.write('\x1b[33mTip: Make sure the sandbox pod agent is running.\x1b[0m\r\n');
      });

      socket.on('disconnect', () => {
        term.write('\x1b[33mPTY socket disconnected.\x1b[0m\r\n');
      });

      // Forward inputs to socket
      term.onData((data) => {
        socket.emit('terminal-input', data);
      });
    } else {
      // Forward inputs to parent simulation callback
      term.onData((data) => {
        onInputRef.current?.(data);
      });
    }

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      term.dispose();
      termInstanceRef.current = null;
      fitAddonRef.current = null;
    };
  }, [sandboxId, isDemo]);


  // Synchronize mock shell outputs
  useEffect(() => {
    if (isDemo && termInstanceRef.current && output) {
      // Clear terminal and write current output
      const term = termInstanceRef.current;
      term.clear();
      term.write(output);
    }
  }, [output, isDemo]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full">
      {/* Console title */}
      <div className="px-4 py-2 border-b border-slate-900 bg-slate-950 flex items-center justify-between flex-shrink-0 select-none">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <TermIcon size={12} className="text-indigo-400" />
          <span className="font-mono">bash (PTY Broker Sandbox)</span>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
          <ShieldAlert size={10} className="text-amber-500 animate-pulse" /> Sandbox expires after 120s of inactivity
        </div>
      </div>

      {/* Terminal View Container */}
      <div className="flex-1 min-h-0 bg-[#02050e]" ref={terminalRef}></div>
    </div>
  );
}
