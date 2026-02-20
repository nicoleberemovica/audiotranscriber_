'use client';

import { useCallback, useRef, useState } from 'react';
import { ACCEPTED_EXTENSIONS, ACCEPTED_AUDIO_TYPES, MAX_FILE_BYTES, MAX_FILE_MB } from '@/lib/constants';

interface DropZoneProps {
  onFileSelected: (file: File) => void;
  disabled: boolean;
}

export default function DropZone({ onFileSelected, disabled }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function validateAndSelect(file: File): void {
    setValidationError(null);

    if (!ACCEPTED_AUDIO_TYPES.includes(file.type)) {
      setValidationError(`"${file.name}" is not a supported format. Please use mp3, wav, or m4a.`);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      const sizeMB = (file.size / 1024 / 1024).toFixed(1);
      setValidationError(`File is ${sizeMB} MB. Maximum allowed size is ${MAX_FILE_MB} MB.`);
      return;
    }

    onFileSelected(file);
  }

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file) validateAndSelect(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [disabled]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSelect(file);
    e.target.value = '';
  };

  return (
    <div className="w-full">
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            inputRef.current?.click();
          }
        }}
        aria-label="Upload audio file"
        aria-disabled={disabled}
        className={[
          'relative flex flex-col items-center justify-center gap-3',
          'w-full rounded-2xl border-2 border-dashed px-6 py-14',
          'transition-colors duration-200 select-none',
          isDragging
            ? 'border-indigo-500 bg-indigo-50 cursor-copy'
            : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/40 cursor-pointer',
          disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
        ].join(' ')}
      >
        <svg
          className={`w-10 h-10 ${isDragging ? 'text-indigo-500' : 'text-slate-400'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
          />
        </svg>

        <div className="text-center">
          <p className="text-sm font-medium text-slate-700">
            Drop your audio file here, or{' '}
            <span className="text-indigo-600 underline underline-offset-2">browse</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Supports MP3, WAV, M4A — up to {MAX_FILE_MB} MB
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS}
          onChange={handleInputChange}
          className="sr-only"
          disabled={disabled}
          aria-hidden="true"
        />
      </div>

      {validationError && (
        <p role="alert" className="mt-2 text-sm text-red-600 text-center">
          {validationError}
        </p>
      )}
    </div>
  );
}
