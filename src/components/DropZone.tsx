import { useRef, useState } from 'react';
import type { DragEvent, ChangeEvent } from 'react';

interface DropZoneProps {
  onFiles: (files: File[]) => void;
}

export function DropZone({ onFiles }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length > 0) onFiles(files);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) onFiles(files);
    e.target.value = '';
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Drop zone: drag and drop WEBP images here or press Enter to browse"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => e.key === 'Enter' || e.key === ' ' ? inputRef.current?.click() : undefined}
      className={[
        'flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 select-none',
        'min-h-52 px-6 py-10',
        isDragOver
          ? 'border-indigo-500 bg-indigo-50'
          : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50',
      ].join(' ')}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/webp,image/*"
        multiple
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        onChange={handleChange}
      />

      {/* Icon */}
      <div
        className={[
          'flex items-center justify-center w-16 h-16 rounded-full transition-colors duration-200',
          isDragOver ? 'bg-indigo-100' : 'bg-slate-100',
        ].join(' ')}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          strokeWidth={1.5}
          stroke="currentColor"
          className={['w-8 h-8 transition-colors duration-200', isDragOver ? 'text-indigo-500' : 'text-slate-400'].join(' ')}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
          />
        </svg>
      </div>

      <div className="text-center">
        <p className={['font-semibold text-base transition-colors duration-200', isDragOver ? 'text-indigo-600' : 'text-slate-700'].join(' ')}>
          {isDragOver ? 'Release to add files' : 'Drop WEBP files here'}
        </p>
        <p className="text-sm text-slate-400 mt-1">or click to browse</p>
      </div>

      <span className="text-xs text-slate-400 bg-slate-100 rounded-full px-3 py-1">
        Supports WEBP · multiple files
      </span>
    </div>
  );
}
