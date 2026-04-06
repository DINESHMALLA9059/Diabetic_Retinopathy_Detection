import Home from './pages/Home';
import { useBackendStatus } from './hooks/useBackendStatus';

function App() {
  const backendOnline = useBackendStatus();

  return (
    <div className="relative min-h-screen">
      {/* Noise texture overlay */}
      <div className="noise-overlay" />

      {/* Subtle gradient orbs */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-[40%] -left-[20%] h-[80vh] w-[80vh] rounded-full bg-emerald-950/30 blur-[120px]" />
        <div className="absolute -bottom-[20%] -right-[20%] h-[60vh] w-[60vh] rounded-full bg-cyan-950/20 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-zinc-800/60">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600">
              <svg className="h-4 w-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-zinc-100 leading-none">RetinalAI</h1>
              <p className="text-[10px] text-zinc-500 mt-0.5">DR Detection</p>
            </div>
          </div>

          {/* Backend Status */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-800/80 border border-zinc-700/50">
              <div className="relative flex h-2 w-2">
                {backendOnline !== null && (
                  <>
                    <div className={`absolute h-2 w-2 rounded-full ${
                      backendOnline ? 'bg-emerald-400' : 'bg-red-400'
                    }`} />
                    <div className={`absolute h-2 w-2 rounded-full animate-ping ${
                      backendOnline ? 'bg-emerald-400' : 'bg-red-400'
                    }`} style={{ animationDuration: '2s' }} />
                  </>
                )}
                {backendOnline === null && (
                  <div className="absolute h-2 w-2 rounded-full bg-zinc-500 animate-pulse" />
                )}
              </div>
              <span className="text-[11px] font-medium text-zinc-400">
                {backendOnline === null
                  ? 'Checking...'
                  : backendOnline
                  ? 'API Online'
                  : 'API Offline'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        <Home backendOnline={backendOnline} />
      </main>
    </div>
  );
}

export default App;
