import { useState, useCallback } from 'react';
import type { CompressItem } from './types';
import type { OutputMime } from './compressFile';
import { compressFile, toCompressedFilename, OUTPUT_FORMATS } from './compressFile';
import { downloadBlob, formatBytes } from '../convert';
import { DropZone } from '../components/DropZone';
import { CompressFileRow } from './CompressFileRow';

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function CompressPage() {
  const [items, setItems] = useState<CompressItem[]>([]);
  const [quality, setQuality] = useState(0.8);

  const QUALITY_OPTIONS = [0.1, 0.2, 0.4, 0.6, 0.8, 1] as const;
  const [outputMime, setOutputMime] = useState<OutputMime>('image/jpeg');
  const [isBatchRunning, setIsBatchRunning] = useState(false);

  const addFiles = useCallback((incoming: File[]) => {
    const newItems: CompressItem[] = incoming.map((file) => ({
      id: generateId(),
      file,
      status: 'pending',
      resultBlob: null,
      errorMsg: null,
    }));
    setItems((prev) => [...prev, ...newItems]);
  }, []);

  function updateItem(id: string, patch: Partial<CompressItem>) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  async function compressOne(item: CompressItem): Promise<void> {
    updateItem(item.id, { status: 'compressing' });
    try {
      const blob = await compressFile(item.file, quality, outputMime);
      updateItem(item.id, { status: 'done', resultBlob: blob });
    } catch (err) {
      updateItem(item.id, {
        status: 'error',
        errorMsg: err instanceof Error ? err.message : 'Compression failed',
      });
    }
  }

  async function handleCompressAll() {
    const pending = items.filter((f) => f.status === 'pending');
    if (pending.length === 0) return;

    setIsBatchRunning(true);
    for (const item of pending) {
      await compressOne(item);
    }
    setIsBatchRunning(false);
  }

  function handleDownloadAll() {
    items
      .filter((f) => f.status === 'done' && f.resultBlob)
      .forEach((f) =>
        downloadBlob(f.resultBlob!, toCompressedFilename(f.file.name, outputMime))
      );
  }

  function handleClearAll() {
    setItems([]);
  }

  const pendingCount = items.filter((f) => f.status === 'pending').length;
  const doneCount = items.filter((f) => f.status === 'done').length;
  const hasDone = doneCount > 0;
  return (
    <div className="flex flex-col gap-6">
      {/* Settings panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col gap-5">
        {/* Output format */}
        <fieldset>
          <legend className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Output format
          </legend>
          <div className="flex gap-2" role="radiogroup" aria-label="Output format">
            {OUTPUT_FORMATS.map((fmt) => (
              <label
                key={fmt.value}
                className={[
                  'flex-1 flex items-center justify-center py-2 rounded-lg border text-sm font-medium cursor-pointer transition-colors duration-150 select-none',
                  outputMime === fmt.value
                    ? 'bg-violet-600 border-violet-600 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-violet-400 hover:text-violet-600',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="output-format"
                  value={fmt.value}
                  checked={outputMime === fmt.value}
                  onChange={() => setOutputMime(fmt.value)}
                  className="sr-only"
                  aria-label={fmt.label}
                />
                {fmt.label}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Quality */}
        <fieldset>
          <legend className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Quality
          </legend>
          <div className="flex gap-2" role="radiogroup" aria-label="Compression quality">
            {QUALITY_OPTIONS.map((q) => (
              <label
                key={q}
                className={[
                  'flex-1 flex items-center justify-center py-2 rounded-lg border text-sm font-medium cursor-pointer transition-colors duration-150 select-none',
                  quality === q
                    ? 'bg-violet-600 border-violet-600 text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-violet-400 hover:text-violet-600',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="quality"
                  value={q}
                  checked={quality === q}
                  onChange={() => setQuality(q)}
                  className="sr-only"
                  aria-label={`Quality ${q}`}
                />
                {q}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Drop zone */}
      <DropZone onFiles={addFiles} />

      {/* File list */}
      {items.length > 0 && (
        <section aria-label="Files to compress">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-slate-600">
              {items.length} file{items.length !== 1 ? 's' : ''}
              {pendingCount > 0 && (
                <span className="text-slate-400"> · {pendingCount} pending</span>
              )}
              {hasDone && (() => {
                const done = items.filter(f => f.status === 'done' && f.resultBlob);
                if (done.length === 0) return null;
                const origTotal = done.reduce((s, f) => s + f.file.size, 0);
                const compTotal = done.reduce((s, f) => s + f.resultBlob!.size, 0);
                return (
                  <span className="text-slate-400">
                    {' '}· {formatBytes(origTotal)} → {formatBytes(compTotal)}
                  </span>
                );
              })()}
            </p>
            <button
              onClick={handleClearAll}
              disabled={isBatchRunning}
              className="text-xs text-slate-400 hover:text-red-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Clear all files"
            >
              Clear all
            </button>
          </div>

          <ul className="flex flex-col gap-2" aria-label="Files to compress">
            {items.map((item) => (
              <CompressFileRow key={item.id} item={item} outputMime={outputMime} />
            ))}
          </ul>

          <div className="mt-4 flex gap-2">
            <button
              onClick={handleCompressAll}
              disabled={pendingCount === 0 || isBatchRunning}
              aria-busy={isBatchRunning}
              className="flex-1 py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-violet-600 text-white hover:bg-violet-700 active:scale-[0.99] disabled:hover:bg-violet-600"
            >
              {isBatchRunning
                ? 'Compressing…'
                : pendingCount === 0
                ? 'All compressed!'
                : `Compress All (${pendingCount})`}
            </button>
            <button
              onClick={handleDownloadAll}
              disabled={doneCount === 0 || isBatchRunning}
              className="flex-1 py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-white text-violet-600 border border-violet-200 hover:bg-violet-50 active:scale-[0.99]"
            >
              {`Download All (${doneCount})`}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
