import Editor from '@monaco-editor/react';
import { Loader2, Code, Shield } from 'lucide-react';

export default function FileViewer({ fileName, content, loading, onChange }) {
  const getLanguage = (name) => {
    if (!name) return 'javascript';
    if (name.endsWith('.html')) return 'html';
    if (name.endsWith('.css')) return 'css';
    if (name.endsWith('.json')) return 'json';
    if (name.endsWith('.ts') || name.endsWith('.tsx')) return 'typescript';
    if (name.endsWith('.jsx') || name.endsWith('.js') || name.endsWith('.mjs')) return 'javascript';
    if (name.endsWith('.yaml') || name.endsWith('.yml')) return 'yaml';
    if (name.endsWith('.md')) return 'markdown';
    return 'javascript';
  };

  const cleanFileName = fileName ? fileName.replace(/^\//, '') : '';

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full relative bg-[#040814]">
      {/* Editor Header / Tab Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-900 bg-slate-950 flex-shrink-0 select-none">
        <div className="flex items-center gap-2">
          {cleanFileName ? (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#040814] border border-slate-800/80 rounded-t-lg border-b-transparent text-xs text-indigo-300 font-mono">
              <Code size={12} />
              <span>{cleanFileName}</span>
            </div>
          ) : (
            <span className="text-xs text-slate-500 font-mono">No active document</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono uppercase tracking-wider">
          <Shield size={10} className="text-indigo-400" /> Auto-saved on input
        </div>
      </div>

      {/* Editor Frame */}
      <div className="flex-1 relative min-h-0">
        {loading ? (
          <div className="absolute inset-0 bg-[#040814]/80 z-10 flex flex-col items-center justify-center text-slate-500 gap-2">
            <Loader2 className="animate-spin text-indigo-500" size={24} />
            <span className="text-xs font-mono">Loading buffer stream...</span>
          </div>
        ) : null}

        {fileName ? (
          <Editor
            height="100%"
            theme="vs-dark"
            language={getLanguage(fileName)}
            value={content}
            onChange={onChange}
            loading={
              <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-2 font-mono text-xs">
                <Loader2 className="animate-spin text-indigo-500" size={20} />
                <span>Mounting editor layout...</span>
              </div>
            }
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: "'Fira Code', 'Courier New', Courier, monospace",
              lineHeight: 20,
              padding: { top: 12, bottom: 12 },
              automaticLayout: true,
              scrollBeyondLastLine: false,
              cursorBlinking: 'smooth',
              cursorSmoothCaretAnimation: 'on',
              tabSize: 2,
            }}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center h-full text-slate-600 font-mono text-xs text-center p-6">
            <span>Select a source file in the left sidebar to start programming.</span>
          </div>
        )}
      </div>
    </div>
  );
}
