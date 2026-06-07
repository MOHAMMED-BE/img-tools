import { useState } from 'react';
import { ConvertPage } from './convert/ConvertPage';
import { CompressPage } from './compress/CompressPage';

type Tab = 'convert' | 'compress';

const TABS: { id: Tab; label: string; description: string }[] = [
  {
    id: 'convert',
    label: 'WEBP → PNG',
    description: 'Convert any image to PNG using the Canvas API',
  },
  {
    id: 'compress',
    label: 'Compress',
    description: 'Reduce file size with quality & format control',
  },
];

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('convert');

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50 to-slate-100 flex flex-col items-center py-12 px-4">
      <main className="w-full max-w-170 flex flex-col gap-6">

        {/* Header */}
        <header className="text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 text-xs font-semibold px-3 py-1 rounded-full mb-4 border border-indigo-100">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
              <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" />
            </svg>
            100% private · no uploads
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Image Tools</h1>
          <p className="text-slate-500 mt-2 text-sm">
            All processing happens locally — your files never leave your device.
          </p>
        </header>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Image tools"
          className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={[
                'flex-1 flex flex-col items-center gap-0.5 py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors duration-150 cursor-pointer',
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50',
              ].join(' ')}
            >
              {tab.label}
              <span className={[
                'text-xs font-normal hidden sm:block',
                activeTab === tab.id ? 'text-slate-300' : 'text-slate-400',
              ].join(' ')}>
                {tab.description}
              </span>
            </button>
          ))}
        </div>

        {/* Tab panels */}
        <div
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
        >
          {activeTab === 'convert' ? <ConvertPage /> : <CompressPage />}
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true">
            <path fillRule="evenodd" d="M8 1a3.5 3.5 0 0 0-3.5 3.5v.5H4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-.5v-.5A3.5 3.5 0 0 0 8 1Zm2 4v-.5a2 2 0 1 0-4 0V5h4Z" clipRule="evenodd" />
          </svg>
          Processing runs entirely in your browser · No server · No data stored
        </footer>
      </main>
    </div>
  );
}

export default App;
