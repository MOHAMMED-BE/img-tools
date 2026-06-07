import { useState, useCallback } from 'react';
import type { ConvertFile } from '../types';
import { convertToPng, downloadBlob, toPngFilename } from '../convert';
import { DropZone } from '../components/DropZone';
import { FileRow } from '../components/FileRow';

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function ConvertPage() {
  const [files, setFiles] = useState<ConvertFile[]>([]);
  const [isBatchRunning, setIsBatchRunning] = useState(false);

  const addFiles = useCallback((incoming: File[]) => {
    const newItems: ConvertFile[] = incoming.map((file) => ({
      id: generateId(),
      file,
      status: 'pending',
      pngBlob: null,
      errorMsg: null,
    }));
    setFiles((prev) => [...prev, ...newItems]);
  }, []);

  function updateItem(id: string, patch: Partial<ConvertFile>) {
    setFiles((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }

  async function convertOne(item: ConvertFile): Promise<void> {
    updateItem(item.id, { status: 'converting' });
    try {
      const blob = await convertToPng(item.file);
      updateItem(item.id, { status: 'done', pngBlob: blob });
    } catch (err) {
      updateItem(item.id, {
        status: 'error',
        errorMsg: err instanceof Error ? err.message : 'Conversion failed',
      });
    }
  }

  async function handleConvertAll() {
    const pending = files.filter((f) => f.status === 'pending');
    if (pending.length === 0) return;

    setIsBatchRunning(true);
    for (const item of pending) {
      await convertOne(item);
    }
    setIsBatchRunning(false);
  }

  function handleDownloadAll() {
    files
      .filter((f) => f.status === 'done' && f.pngBlob)
      .forEach((f) => downloadBlob(f.pngBlob!, toPngFilename(f.file.name)));
  }

  function handleClearAll() {
    setFiles([]);
  }

  const pendingCount = files.filter((f) => f.status === 'pending').length;
  const doneCount = files.filter((f) => f.status === 'done').length;

  return (
    <div className="flex flex-col gap-6">
      <DropZone onFiles={addFiles} />

      {files.length > 0 && (
        <section aria-label="File list">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-slate-600">
              {files.length} file{files.length !== 1 ? 's' : ''}
              {pendingCount > 0 && (
                <span className="text-slate-400"> · {pendingCount} pending</span>
              )}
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

          <ul className="flex flex-col gap-2" aria-label="Files to convert">
            {files.map((item) => (
              <FileRow key={item.id} item={item} />
            ))}
          </ul>

          <div className="mt-4 flex gap-2">
            <button
              onClick={handleConvertAll}
              disabled={pendingCount === 0 || isBatchRunning}
              aria-busy={isBatchRunning}
              className="flex-1 py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.99] disabled:hover:bg-indigo-600"
            >
              {isBatchRunning
                ? 'Converting…'
                : pendingCount === 0
                ? 'All converted!'
                : `Convert All (${pendingCount})`}
            </button>
            <button
              onClick={handleDownloadAll}
              disabled={doneCount === 0 || isBatchRunning}
              className="flex-1 py-3 px-6 rounded-xl font-semibold text-sm transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50 active:scale-[0.99]"
            >
              {`Download All (${doneCount})`}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
