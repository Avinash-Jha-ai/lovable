import { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Loader2, Cpu, Wrench, Check, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AiChat({ messages, loading, logs, onSendMessage, model = 'mistral', onChangeModel }) {
  const [inputValue, setInputValue] = useState('');
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, logs, loading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || loading) return;

    onSendMessage(inputValue);
    setInputValue('');
  };

  // Simple, robust custom parser for markdown to prevent massive library dependencies
  const parseMarkdown = (text) => {
    if (!text) return '';

    const lines = text.split('\n');
    let inCodeBlock = false;
    let codeBlockContent = [];
    const elements = [];

    lines.forEach((line, idx) => {
      // Code block toggle
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          // Close block
          elements.push(
            <pre key={`code-${idx}`} className="bg-slate-950 p-3 rounded-lg border border-slate-900 overflow-x-auto text-[10px] text-indigo-300 font-mono my-2 max-w-full">
              <code>{codeBlockContent.join('\n')}</code>
            </pre>
          );
          codeBlockContent = [];
          inCodeBlock = false;
        } else {
          // Open block
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeBlockContent.push(line);
        return;
      }

      // Headers
      if (line.startsWith('### ')) {
        elements.push(
          <h4 key={idx} className="text-xs font-bold text-white uppercase tracking-wider mt-4 mb-2 font-outfit">
            {line.slice(4)}
          </h4>
        );
        return;
      }
      if (line.startsWith('## ')) {
        elements.push(
          <h3 key={idx} className="text-sm font-bold text-white mt-4 mb-2 font-outfit border-b border-slate-900 pb-1">
            {line.slice(3)}
          </h3>
        );
        return;
      }

      // Lists
      if (line.startsWith('- ') || line.startsWith('* ')) {
        elements.push(
          <li key={idx} className="list-disc list-inside text-slate-300 text-xs ml-2 my-1 leading-relaxed">
            {line.slice(2)}
          </li>
        );
        return;
      }

      // Numbered lists
      const numMatch = line.match(/^(\d+)\.\s(.*)/);
      if (numMatch) {
        elements.push(
          <div key={idx} className="flex gap-1.5 ml-2 my-1 text-slate-300 text-xs leading-relaxed">
            <span className="text-indigo-400 font-bold">{numMatch[1]}.</span>
            <span>{numMatch[2]}</span>
          </div>
        );
        return;
      }

      // Normal lines
      if (line.trim() === '') {
        elements.push(<div key={idx} className="h-2"></div>);
      } else {
        // Simple bold parser
        const boldParts = line.split('**');
        if (boldParts.length > 1) {
          elements.push(
            <p key={idx} className="text-slate-300 text-xs my-1.5 leading-relaxed">
              {boldParts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-white font-semibold">{part}</strong> : part)}
            </p>
          );
        } else {
          elements.push(
            <p key={idx} className="text-slate-300 text-xs my-1.5 leading-relaxed">
              {line}
            </p>
          );
        }
      }
    });

    return elements;
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full">
      {/* Pane header */}
      <div className="px-4 py-2.5 border-b border-slate-900 bg-slate-950/60 font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between select-none flex-shrink-0">
        <div className="flex items-center gap-1.5 text-xs">
          <Sparkles size={14} className="text-indigo-400" />
          <span>Forge AI</span>
        </div>
        
        {/* Model Toggle Switch Slider */}
        <div className="relative flex bg-[#040814] p-0.5 rounded-lg border border-slate-850 select-none items-center">
          <button
            type="button"
            disabled={loading}
            onClick={() => onChangeModel?.('mistral')}
            className={`relative px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase rounded-md transition-colors duration-300 z-10 w-[56px] text-center ${
              model === 'mistral' ? 'text-white font-extrabold' : 'text-slate-500 hover:text-slate-300 disabled:opacity-50 cursor-pointer'
            }`}
          >
            {model === 'mistral' && (
              <motion.div
                layoutId="activeModelIndicator"
                className="absolute inset-0 rounded-md bg-gradient-to-r from-indigo-600 to-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.35)]"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                style={{ zIndex: -1 }}
              />
            )}
            Mistral
          </button>
          
          <button
            type="button"
            disabled={loading}
            onClick={() => onChangeModel?.('gemini')}
            className={`relative px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase rounded-md transition-colors duration-300 z-10 w-[56px] text-center ${
              model === 'gemini' ? 'text-white font-extrabold' : 'text-slate-500 hover:text-slate-300 disabled:opacity-50 cursor-pointer'
            }`}
          >
            {model === 'gemini' && (
              <motion.div
                layoutId="activeModelIndicator"
                className="absolute inset-0 rounded-md bg-gradient-to-r from-indigo-600 to-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.35)]"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                style={{ zIndex: -1 }}
              />
            )}
            Gemini
          </button>
        </div>
      </div>

      {/* Messages scrolling */}
      <div className="flex-grow overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role !== 'user' && (
              <div className="w-6 h-6 rounded-lg bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0">
                <Cpu size={12} />
              </div>
            )}

            <div 
              className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed ${msg.role === 'user' ? 'bg-indigo-600/15 border border-indigo-500/20 text-slate-200' : 'bg-slate-900/40 border border-slate-900 text-slate-300 shadow-sm'}`}
            >
              {msg.role === 'user' ? (
                <p className="whitespace-pre-wrap">{msg.content}</p>
              ) : (
                <div className="space-y-0.5 max-w-full">
                  {parseMarkdown(msg.content)}
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 flex items-center justify-center flex-shrink-0">
                <User size={12} />
              </div>
            )}
          </div>
        ))}

        {/* Live tool log output container */}
        {loading && (
          <div className="space-y-3">
            {logs.length > 0 && (
              <div className="p-3 bg-[#020512] rounded-xl border border-slate-900/60 max-w-[85%] ml-9 space-y-2">
                <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider font-bold text-slate-500">
                  <Wrench size={10} className="text-slate-500" /> Tool Invocation Logs
                </div>
                <div className="space-y-1 font-mono text-[9px] text-indigo-400 leading-normal max-h-28 overflow-y-auto pr-1">
                  {logs.map((log, i) => (
                    <div key={i} className="flex gap-1.5 items-start">
                      {log.includes('Vite') || log.includes('Writing') ? (
                        <Check size={8} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                      ) : (
                        <span className="text-indigo-500 flex-shrink-0">⌛</span>
                      )}
                      <span className={i === logs.length - 1 ? "text-indigo-200 animate-pulse" : "text-indigo-400/70"}>
                        {log}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI thinking state bubble */}
            <div className="flex gap-3 justify-start">
              <div className="w-6 h-6 rounded-lg bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0 animate-pulse">
                <Cpu size={12} />
              </div>
              <div className="bg-slate-900/40 border border-slate-900 rounded-xl p-3 text-xs text-slate-500 flex items-center gap-2">
                <Loader2 className="animate-spin text-indigo-400" size={12} />
                <span>Streaming agent thoughts...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input panel */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/60 flex-shrink-0">
        <form onSubmit={handleSubmit} className="relative">
          <textarea
            rows="2"
            disabled={loading}
            placeholder="e.g. Build a coffee shop dashboard with beautiful icons"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            className="w-full pl-3 pr-10 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 resize-none max-h-20 min-h-12 leading-relaxed"
          />

          <button
            type="submit"
            disabled={loading || !inputValue.trim()}
            className="absolute right-2.5 bottom-3.5 p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white disabled:bg-slate-900 disabled:text-slate-600 transition-colors shadow-sm cursor-pointer"
          >
            <Send size={12} />
          </button>
        </form>
      </div>
    </div>
  );
}
