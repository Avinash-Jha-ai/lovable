import { useState } from 'react';
import { Folder, FolderOpen, FileCode, Code, Loader2, WifiOff, RefreshCw } from 'lucide-react';

export default function FileExplorer({ files, currentFile, loading, error, onSelectFile, onRetry }) {
  const [openFolders, setOpenFolders] = useState({ src: true });

  const toggleFolder = (folderName) => {
    setOpenFolders(prev => ({
      ...prev,
      [folderName]: !prev[folderName]
    }));
  };

  // Group files into standard Vite structure
  const filePaths = Object.keys(files);
  const rootFiles = [];
  const srcFiles = [];

  filePaths.forEach(path => {
    const cleanPath = path.replace(/^\//, '');
    if (cleanPath.startsWith('src/')) {
      srcFiles.push(path);
    } else {
      rootFiles.push(path);
    }
  });

  const getFileIcon = (fileName) => {
    if (fileName.endsWith('.json') || fileName.endsWith('.config.js')) {
      return <FileCode size={13} className="text-slate-500 flex-shrink-0" />;
    }
    if (fileName.endsWith('.css')) {
      return <FileCode size={13} className="text-pink-400 flex-shrink-0" />;
    }
    if (fileName.endsWith('.yaml') || fileName.endsWith('.yml')) {
      return <FileCode size={13} className="text-amber-400 flex-shrink-0" />;
    }
    return <Code size={13} className="text-indigo-400 flex-shrink-0" />;
  };

  const getFileName = (path) => {
    const parts = path.split('/');
    return parts[parts.length - 1];
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden font-mono text-xs">
      <div className="px-4 py-3 border-b border-slate-900 bg-slate-950/60 font-semibold text-slate-400 uppercase tracking-wider select-none text-[10px]">
        Workspace Files
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-600 gap-2 p-4">
          <Loader2 size={16} className="animate-spin text-indigo-500" />
          <span className="text-[10px] text-center">Syncing workspace...</span>
        </div>
      ) : error ? (
        // Show error state when agent is unreachable (502/503)
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center gap-3">
          <div className="p-2.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400">
            <WifiOff size={16} />
          </div>
          <div>
            <p className="text-rose-300 text-[10px] font-semibold mb-1">Agent Unreachable</p>
            <p className="text-slate-600 text-[9px] leading-relaxed font-sans">{error}</p>
          </div>
          {onRetry && (
            <button
              onClick={onRetry}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white text-[10px] font-sans font-semibold transition-colors cursor-pointer hover:bg-slate-800"
            >
              <RefreshCw size={11} /> Retry
            </button>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {/* src/ folder */}
          {srcFiles.length > 0 && (
            <div>
              <button
                onClick={() => toggleFolder('src')}
                className="w-full py-1.5 px-2 rounded hover:bg-slate-900/50 flex items-center gap-1.5 text-slate-300 font-medium select-none text-left cursor-pointer transition-colors"
              >
                {openFolders.src ? (
                  <FolderOpen size={13} className="text-indigo-400 flex-shrink-0" />
                ) : (
                  <Folder size={13} className="text-indigo-400 flex-shrink-0" />
                )}
                <span className="text-[11px]">src</span>
              </button>

              {openFolders.src && (
                <div className="pl-3 border-l border-slate-800/60 ml-[18px] mt-0.5 space-y-0.5">
                  {srcFiles.map((path) => (
                    <button
                      key={path}
                      onClick={() => onSelectFile(path)}
                      className={`w-full py-1 px-2 rounded flex items-center gap-1.5 text-left cursor-pointer transition-all select-none ${
                        currentFile === path
                          ? 'bg-indigo-600/10 text-indigo-200 font-semibold border-l-2 border-indigo-500 -ml-px pl-[7px]'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                      }`}
                    >
                      {getFileIcon(path)}
                      <span className="truncate text-[11px]">{getFileName(path)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Root Level Files */}
          {rootFiles.length > 0 && (
            <div className="pt-1 space-y-0.5">
              {rootFiles.map((path) => (
                <button
                  key={path}
                  onClick={() => onSelectFile(path)}
                  className={`w-full py-1 px-2 rounded flex items-center gap-1.5 text-left cursor-pointer transition-all select-none ${
                    currentFile === path
                      ? 'bg-indigo-600/10 text-indigo-200 font-semibold border-l-2 border-indigo-500'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                  }`}
                >
                  {getFileIcon(path)}
                  <span className="truncate text-[11px]">{getFileName(path)}</span>
                </button>
              ))}
            </div>
          )}

          {/* Empty state — files loaded but empty */}
          {filePaths.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-slate-700 gap-2 font-sans text-center px-2">
              <Folder size={20} />
              <span className="text-[10px]">No files found in workspace</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
