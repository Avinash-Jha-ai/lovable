import { useState, useEffect, useCallback } from 'react';
import { Sparkles, Terminal as TermIcon, ArrowLeft, Cpu, Power, Loader2, Folder, Code, Globe, ExternalLink } from 'lucide-react';
import FileExplorer from './FileExplorer';
import FileViewer from './FileViewer';
import PreviewFrame from './PreviewFrame';
import TerminalPanel from './Terminal';
import AiChat from './AiChat';
import { useMockState } from '../../hooks/useMockState';

// Guard against HTML error pages (502/503) being parsed as JSON.
// When the sandbox agent returns a Gateway Error, calling .json() crashes.
async function safeJson(response) {
  const ct = response.headers.get('content-type') || '';
  if (!ct.includes('application/json')) {
    throw new Error(
      `Agent returned ${response.status} ${response.statusText || ''} — is the sandbox pod running?`
    );
  }
  return response.json();
}

// Parse files defensively to support both old and new agent response formats
function parseAgentFiles(data) {
  if (!data || typeof data !== 'object') return {};
  
  let parsedFiles = {};
  if (Array.isArray(data.files)) {
    // Old format: { message: "...", files: [ { "/path": "content" } ] }
    data.files.forEach(fileObj => {
      if (fileObj && typeof fileObj === 'object') {
        Object.entries(fileObj).forEach(([path, content]) => {
          parsedFiles[path] = content;
        });
      }
    });
  } else if (data.files && typeof data.files === 'object') {
    // Nested object format: { message: "...", files: { "/path": "content" } }
    parsedFiles = data.files;
  } else {
    // Flat map format: { "/path": "content", ... }
    parsedFiles = { ...data };
    delete parsedFiles.message;
  }
  return parsedFiles;
}

export default function Workspace({ sandbox, token, onBackToDashboard }) {
  const isDemo = sandbox.isDemo;

  // Local mock state engine for simulation mode
  const mock = useMockState();

  // Unified state
  const [files, setFiles] = useState({});
  const [currentFile, setCurrentFile] = useState('');
  const [currentContent, setCurrentContent] = useState('');
  const [fileLoading, setFileLoading] = useState(false);
  const [explorerLoading, setExplorerLoading] = useState(!isDemo);
  const [explorerError, setExplorerError] = useState(null);

  // Real active terminal stream buffer
  const [terminalOutput, setTerminalOutput] = useState('');

  // AI assistant chat messages
  const [aiMessages, setAiMessages] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiActivityLogs, setAiActivityLogs] = useState([]);

  // Preview page HMR trigger count
  const [previewHmrCount, setPreviewHmrCount] = useState(0);

  // Panel display toggles
  const [showTerminal, setShowTerminal] = useState(true);
  const [showAi, setShowAi] = useState(true);
  const [deletingPod, setDeletingPod] = useState(false);
  const [showExplorer, setShowExplorer] = useState(true);
  const [showEditor, setShowEditor] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [aiModel, setAiModel] = useState('mistral'); // 'mistral' | 'gemini'

  // Resizeable panel dimensions (VS Code-style)
  const [explorerWidth, setExplorerWidth] = useState(224); // px
  const [editorWidthPercent, setEditorWidthPercent] = useState(50); // % of remaining center
  const [terminalHeight, setTerminalHeight] = useState(192); // px
  const [aiWidth, setAiWidth] = useState(320); // px

  // Target domains for agent API calls
  const agentBaseUrl = isDemo ? '' : `http://${sandbox.sandboxId}.agent.localhost`;
  const previewUrl = isDemo
    ? 'http://localhost:5173'
    : (sandbox.previewUrl || 'about:blank');

  // --- Live file fetching (only used in live mode) ---
  const fetchLiveFiles = useCallback(async () => {
    setExplorerLoading(true);
    setExplorerError(null);
    try {
      const response = await fetch(`${agentBaseUrl}/list-files`);
      const list = await safeJson(response);

      if (!response.ok) {
        setExplorerError(`Agent error: ${list.message || response.statusText}`);
        return;
      }

      const filePaths = list.files || [];
      if (filePaths.length === 0) {
        setFiles({});
        return;
      }

      // Agent returns paths like '/src/App.jsx', '/package.json' etc.
      // Batch-fetch all file contents in one request
      const contentRes = await fetch(
        `${agentBaseUrl}/read-files?files=${filePaths.join(',')}`
      );
      // Agent now returns a flat map: { "/src/App.jsx": "content", ... }
      const flatMap = await safeJson(contentRes);

      if (contentRes.ok) {
        const parsedFiles = parseAgentFiles(flatMap);
        setFiles(parsedFiles);
        // Default open App.jsx or first available file
        const activeFile =
          filePaths.find(n => n.includes('App.jsx')) ||
          filePaths.find(n => n.endsWith('.jsx')) ||
          filePaths[0] || '';
        if (activeFile) {
          setCurrentFile(activeFile);
          setCurrentContent(parsedFiles[activeFile] || '');
        }
      } else {
        setExplorerError(`Failed to read files: ${flatMap.message || contentRes.statusText}`);
      }
    } catch (err) {
      console.error('Failed to list workspace files:', err);
      setExplorerError(err.message || 'Cannot reach the sandbox agent.');
    } finally {
      setExplorerLoading(false);
    }
  }, [agentBaseUrl]);

  // --- Demo mode binding ---
  // Separated from live mode to avoid the infinite re-render bug.
  // The previous version had mock.* values in the dep array of a useEffect that
  // also called fetchLiveFiles() — every mock state change re-ran the whole effect.
  useEffect(() => {
    if (!isDemo) return;
    setFiles(mock.files);
    setCurrentFile(mock.currentFile);
    setCurrentContent(mock.files[mock.currentFile] || '');
    setTerminalOutput(mock.terminalOutput);
    setAiMessages(mock.aiMessages);
    setAiLoading(mock.aiLoading);
    setAiActivityLogs(mock.aiActivityLogs);
    setPreviewHmrCount(mock.previewRefreshTrigger);
  }, [
    isDemo,
    mock.files,
    mock.currentFile,
    mock.terminalOutput,
    mock.aiMessages,
    mock.aiLoading,
    mock.aiActivityLogs,
    mock.previewRefreshTrigger,
  ]);

  // --- Live mode init (runs on mount and when sandboxId changes) ---
  useEffect(() => {
    if (isDemo) return;
    
    // Clear old state first to prevent showing stale files from the previous workspace
    setFiles({});
    setCurrentFile('');
    setCurrentContent('');
    setTerminalOutput('');
    setAiActivityLogs([]);
    
    fetchLiveFiles();

    // Fetch chat history from in-memory LangGraph database
    const fetchChatHistory = async () => {
      try {
        const res = await fetch(`/api/ai/history/${sandbox.projectId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.messages && data.messages.length > 0) {
            setAiMessages(data.messages);
            return;
          }
        }
      } catch (err) {
        console.warn("Failed to fetch chat history:", err);
      }
      
      // Fallback greeting if no history exists yet
      setAiMessages([
        {
          role: 'assistant',
          content:
            'Hello! I am your FrontendForge AI assistant. I have provisioned a React + Vite sandbox for you. Tell me what you would like to build, and I will write the code and update the files in real time!',
        },
      ]);
    };

    fetchChatHistory();
  }, [sandbox.sandboxId, sandbox.projectId, isDemo, fetchLiveFiles]);

  const handleSelectFile = async (path) => {
    if (isDemo) {
      mock.setCurrentFile(path);
      return;
    }

    setFileLoading(true);
    setCurrentFile(path);
    try {
      const response = await fetch(`${agentBaseUrl}/read-files?files=${path}`);
      // Agent returns flat map: { "/src/App.jsx": "content" }
      const flatMap = await safeJson(response);
      if (response.ok) {
        const parsedFiles = parseAgentFiles(flatMap);
        const content = parsedFiles[path] ?? '';
        setCurrentContent(content);
        setFiles(prev => ({ ...prev, [path]: content }));
      }
    } catch (err) {
      console.error('Failed to read file:', err);
    } finally {
      setFileLoading(false);
    }
  };

  const handleCodeChange = (newCode) => {
    setCurrentContent(newCode);
    if (isDemo) {
      mock.updateFileContent(currentFile, newCode);
    } else {
      saveLiveFile(currentFile, newCode);
    }
  };

  const saveLiveFile = async (path, content) => {
    try {
      const response = await fetch(`${agentBaseUrl}/update-files`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates: [{ file: path, content }] }),
      });
      if (response.ok) {
        setFiles(prev => ({ ...prev, [path]: content }));
        setPreviewHmrCount(c => c + 1);
      }
    } catch (err) {
      console.error('Error saving file:', err);
    }
  };

  const handleTerminalInput = (data) => {
    if (isDemo) {
      mock.writeTerminalInput(data);
    }
    // In live mode, Terminal.jsx handles the socket directly
  };

  // SSE AI agent caller
  const handleSendAiMessage = async (messageText) => {
    if (isDemo) {
      mock.sendAiMessage(messageText);
      return;
    }

    setAiLoading(true);
    setAiActivityLogs([]);
    setAiMessages(prev => [...prev, { role: 'user', content: messageText }]);

    try {
      const response = await fetch('/api/ai/invoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          projectId: sandbox.projectId,
          sandboxId: sandbox.sandboxId,
          model: aiModel
        }),
      });

      if (!response.ok) {
        // Try to get a readable error from the body even if not JSON
        let errMsg = `AI service returned ${response.status}`;
        try {
          const ct = response.headers.get('content-type') || '';
          if (ct.includes('application/json')) {
            const errData = await response.json();
            errMsg = errData.error || errMsg;
          }
        } catch { /* ignore */ }
        throw new Error(errMsg);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let lastAiText = '';

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (value) {
          const chunk = decoder.decode(value, { stream: !done });
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (!line.trim()) continue;
            if (
              line.startsWith('Listing files') ||
              line.startsWith('Reading files') ||
              line.startsWith('Updating files') ||
              line.startsWith('Files listed') ||
              line.startsWith('Files read') ||
              line.startsWith('Files updated')
            ) {
              setAiActivityLogs(prev => [...prev, line]);
            } else {
              lastAiText += line + '\n';
            }
          }
        }
      }

      setAiMessages(prev => [
        ...prev,
        { role: 'assistant', content: lastAiText.trim() || '✅ Done! The files have been updated.' },
      ]);

      // Reload file tree after AI finishes
      fetchLiveFiles();
      setPreviewHmrCount(c => c + 1);
    } catch (err) {
      console.error(err);
      setAiMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `⚠️ **Error:** ${err.message || 'Failed to connect to the AI service. Make sure the AI orchestration service is running.'}`,
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleDeletePod = async () => {
    if (isDemo) return;
    if (!window.confirm("Are you sure you want to stop this sandbox environment? This will delete the running Kubernetes pod.")) {
      return;
    }
    setDeletingPod(true);
    try {
      const response = await fetch(`/api/sandbox/pod/${sandbox.sandboxId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await safeJson(response);
      if (response.ok) {
        alert("Sandbox environment stopped successfully.");
        onBackToDashboard();
      } else {
        alert(data.error || "Failed to stop environment.");
      }
    } catch (err) {
      console.error(err);
      alert(err.message || "Failed to stop environment due to network error.");
    } finally {
      setDeletingPod(false);
    }
  };

  // Split-Pane Resize Handlers
  const startResizeExplorer = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = explorerWidth;

    const doResize = (moveEvent) => {
      const newWidth = Math.max(140, Math.min(450, startWidth + (moveEvent.clientX - startX)));
      setExplorerWidth(newWidth);
    };

    const stopResize = () => {
      document.removeEventListener('mousemove', doResize);
      document.removeEventListener('mouseup', stopResize);
    };

    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
  };

  const startResizeEditor = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    
    const centerContainer = document.getElementById('center-main-container');
    if (!centerContainer) return;
    const containerWidth = centerContainer.getBoundingClientRect().width;
    const startPercent = editorWidthPercent;

    const doResize = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaPercent = (deltaX / containerWidth) * 100;
      const newPercent = Math.max(20, Math.min(80, startPercent + deltaPercent));
      setEditorWidthPercent(newPercent);
    };

    const stopResize = () => {
      document.removeEventListener('mousemove', doResize);
      document.removeEventListener('mouseup', stopResize);
    };

    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
  };

  const startResizeTerminal = (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = terminalHeight;

    const doResize = (moveEvent) => {
      const newHeight = Math.max(80, Math.min(450, startHeight - (moveEvent.clientY - startY)));
      setTerminalHeight(newHeight);
    };

    const stopResize = () => {
      document.removeEventListener('mousemove', doResize);
      document.removeEventListener('mouseup', stopResize);
    };

    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
  };

  const startResizeAi = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = aiWidth;

    const doResize = (moveEvent) => {
      const newWidth = Math.max(200, Math.min(600, startWidth - (moveEvent.clientX - startX)));
      setAiWidth(newWidth);
    };

    const stopResize = () => {
      document.removeEventListener('mousemove', doResize);
      document.removeEventListener('mouseup', stopResize);
    };

    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
  };

  return (
    <div className="h-screen bg-[#030712] flex flex-col overflow-hidden font-sans">
      {/* Top Workspace Header */}
      <header className="px-5 py-3 border-b border-slate-900 bg-slate-950 flex items-center justify-between flex-shrink-0 z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToDashboard}
            className="p-2 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="p-1 rounded bg-indigo-600/10 text-indigo-400 border border-indigo-500/20">
              <Cpu size={14} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white font-outfit leading-tight">
                {sandbox.projectTitle}
              </h2>
              <span className="text-[10px] text-slate-500 font-mono tracking-wider">
                {sandbox.sandboxId}
              </span>
            </div>
          </div>
        </div>

        {/* Panel controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowExplorer(!showExplorer)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${showExplorer ? 'bg-indigo-600/15 border-indigo-500/30 text-indigo-300' : 'border-slate-800 text-slate-400 hover:bg-slate-900'}`}
          >
            <Folder size={12} /> Files
          </button>

          <button
            onClick={() => setShowEditor(!showEditor)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${showEditor ? 'bg-indigo-600/15 border-indigo-500/30 text-indigo-300' : 'border-slate-800 text-slate-400 hover:bg-slate-900'}`}
          >
            <Code size={12} /> Editor
          </button>

          <button
            onClick={() => setShowPreview(!showPreview)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${showPreview ? 'bg-indigo-600/15 border-indigo-500/30 text-indigo-300' : 'border-slate-800 text-slate-400 hover:bg-slate-900'}`}
          >
            <Globe size={12} /> Preview
          </button>

          <button
            onClick={() => window.open(previewUrl, '_blank')}
            className="px-2.5 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-900 hover:border-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Open Live Preview in new tab"
          >
            <ExternalLink size={12} />
          </button>

          <button
            onClick={() => setShowTerminal(!showTerminal)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${showTerminal ? 'bg-indigo-600/15 border-indigo-500/30 text-indigo-300' : 'border-slate-800 text-slate-400 hover:bg-slate-900'}`}
          >
            <TermIcon size={12} /> Console
          </button>

          <button
            onClick={() => setShowAi(!showAi)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${showAi ? 'bg-indigo-600/15 border-indigo-500/30 text-indigo-300' : 'border-slate-800 text-slate-400 hover:bg-slate-900'}`}
          >
            <Sparkles size={12} /> AI Developer
          </button>

          {!isDemo && (
            <button
              onClick={handleDeletePod}
              disabled={deletingPod}
              className="px-3 py-1.5 rounded-lg border border-rose-500/30 hover:border-rose-500 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 disabled:opacity-50 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Delete the running Kubernetes pod and stop the environment"
            >
              {deletingPod ? (
                <>
                  <Loader2 size={12} className="animate-spin" /> Stopping...
                </>
              ) : (
                <>
                  <Power size={12} /> Stop Environment
                </>
              )}
            </button>
          )}

          <div className="h-4 w-px bg-slate-900" />

          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isDemo ? 'bg-amber-400' : 'bg-emerald-400'}`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isDemo ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            </span>
            <span className={`text-[10px] uppercase font-bold font-mono tracking-widest ${isDemo ? 'text-amber-400' : 'text-emerald-400'}`}>
              {isDemo ? 'Simulation' : 'Running'}
            </span>
          </div>
        </div>
      </header>

      {/* Workspace Body Grid */}
      <div className="flex-1 flex overflow-hidden relative">

        {/* Left pane: File Explorer */}
        {showExplorer && (
          <div 
            style={{ width: `${explorerWidth}px` }}
            className="border-r border-slate-900 bg-slate-950/40 flex-shrink-0 flex flex-col relative"
          >
            <FileExplorer
              files={files}
              currentFile={currentFile}
              loading={explorerLoading}
              error={explorerError}
              onSelectFile={handleSelectFile}
              onRetry={fetchLiveFiles}
            />
            {/* Drag Handle */}
            <div 
              onMouseDown={startResizeExplorer}
              className="absolute top-0 -right-1 w-2 h-full cursor-col-resize hover:bg-indigo-500/30 active:bg-indigo-600 bg-transparent z-40 transition-colors duration-150"
              title="Drag to resize file tree"
            />
          </div>
        )}

        {/* Center Main panel (Editor + Preview/Terminal) */}
        <div 
          id="center-main-container"
          className="flex-1 flex overflow-hidden min-w-0 relative"
        >

          {/* Editor panel */}
          {showEditor && (
            <div 
              style={{ width: showPreview ? `${editorWidthPercent}%` : '100%' }}
              className="flex-shrink-0 flex flex-col border-r border-slate-900 min-w-0 relative h-full"
            >
              <FileViewer
                fileName={currentFile}
                content={currentContent}
                loading={fileLoading}
                onChange={handleCodeChange}
              />
              {showPreview && (
                <div 
                  onMouseDown={startResizeEditor}
                  className="absolute top-0 -right-1 w-2 h-full cursor-col-resize hover:bg-indigo-500/30 active:bg-indigo-600 bg-transparent z-40 transition-colors duration-150"
                  title="Drag to split Editor & Preview"
                />
              )}
            </div>
          )}

          {/* Preview + Terminal panel */}
          {showPreview && (
            <div className="flex-1 flex flex-col min-w-0 h-full animate-fade-in">

              {/* Top Preview Frame */}
              <div className="flex-1 min-h-0 bg-slate-900/10">
                <PreviewFrame
                  url={previewUrl}
                  hmrTrigger={previewHmrCount}
                  files={files}
                  isDemo={isDemo}
                />
              </div>

              {/* Bottom Terminal */}
              {showTerminal && (
                <div 
                  style={{ height: `${terminalHeight}px` }}
                  className="border-t border-slate-900 bg-[#02050e] flex-shrink-0 flex flex-col min-w-0 relative"
                >
                  {/* Drag Handle */}
                  <div 
                    onMouseDown={startResizeTerminal}
                    className="absolute -top-1 left-0 w-full h-2 cursor-row-resize hover:bg-indigo-500/30 active:bg-indigo-600 bg-transparent z-40 transition-colors duration-150"
                    title="Drag to resize console"
                  />
                  <TerminalPanel
                    sandboxId={sandbox.sandboxId}
                    isDemo={isDemo}
                    output={terminalOutput}
                    onInput={handleTerminalInput}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right pane: AI Assistant Panel */}
        {showAi && (
          <div 
            style={{ width: `${aiWidth}px` }}
            className="border-l border-slate-900 bg-slate-950/40 flex-shrink-0 flex flex-col relative h-full"
          >
            {/* Drag Handle */}
            <div 
              onMouseDown={startResizeAi}
              className="absolute top-0 -left-1 w-2 h-full cursor-col-resize hover:bg-indigo-500/30 active:bg-indigo-600 bg-transparent z-40 transition-colors duration-150"
              title="Drag to resize AI chat"
            />
            <AiChat
              messages={aiMessages}
              loading={aiLoading}
              logs={aiActivityLogs}
              onSendMessage={handleSendAiMessage}
              model={aiModel}
              onChangeModel={setAiModel}
            />
          </div>
        )}
      </div>
    </div>
  );
}
