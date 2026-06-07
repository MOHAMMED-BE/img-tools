import type { CompressItem } from './types';
import type { OutputMime } from './compressFile';
import { toCompressedFilename, savingsPct } from './compressFile';
import { downloadBlob, formatBytes } from '../convert';

interface CompressFileRowProps {
  item: CompressItem;
  outputMime: OutputMime;
}

const statusConfig = {
  pending:    { label: 'Pending',      classes: 'bg-slate-100 text-slate-500' },
  compressing:{ label: 'Compressing…', classes: 'bg-amber-100 text-amber-700' },
  done:       { label: 'Done',         classes: 'bg-emerald-100 text-emerald-700' },
  error:      { label: 'Error',        classes: 'bg-red-100 text-red-700' },
};

export function CompressFileRow({ item, outputMime }: CompressFileRowProps) {
  const cfg = statusConfig[item.status];
  const outName = toCompressedFilename(item.file.name, outputMime);

  function handleSave() {
    if (item.resultBlob) {
      downloadBlob(item.resultBlob, outName);
    }
  }

  const savings = item.resultBlob
    ? savingsPct(item.file.size, item.resultBlob.size)
    : null;

  const isGrowth = savings !== null && savings.startsWith('+');

  return (
    <li className="flex items-center gap-3 py-3 px-4 rounded-xl bg-white border border-slate-200">
      {/* Icon */}
      <div className="shrink-0 w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-4 h-4 text-slate-400" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
        </svg>
      </div>

      {/* Name + size info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate" title={item.file.name}>
          {item.file.name}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5 flex-wrap">
          <span>{formatBytes(item.file.size)}</span>
          {item.resultBlob && (
            <>
              <span aria-hidden="true">→</span>
              <span className="text-slate-600 font-medium">{formatBytes(item.resultBlob.size)}</span>
              <span
                className={[
                  'font-semibold',
                  isGrowth ? 'text-red-500' : 'text-emerald-600',
                ].join(' ')}
                aria-label={`Size change: ${savings}`}
              >
                {savings}
              </span>
            </>
          )}
        </div>
        {item.errorMsg && (
          <p className="text-xs text-red-500 mt-0.5" role="alert">{item.errorMsg}</p>
        )}
      </div>

      {/* Status badge */}
      <span
        role="status"
        aria-label={`Status: ${cfg.label}`}
        className={`shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full ${cfg.classes}`}
      >
        {cfg.label}
      </span>

      {/* Save button */}
      <button
        onClick={handleSave}
        disabled={item.status !== 'done'}
        aria-label={`Save ${outName}`}
        className="shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed enabled:bg-violet-600 enabled:text-white enabled:hover:bg-violet-700 enabled:cursor-pointer"
      >
        Save
      </button>
    </li>
  );
}
