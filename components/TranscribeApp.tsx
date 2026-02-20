'use client';

import { useState, useCallback } from 'react';
import DropZone from './DropZone';
import ProgressBar, { ProgressStage } from './ProgressBar';
import TranscriptOutput from './TranscriptOutput';

type AppState =
  | { status: 'idle' }
  | { status: 'uploading'; file: File }
  | { status: 'transcribing'; file: File }
  | { status: 'done'; file: File; transcript: string }
  | { status: 'error'; file: File | null; message: string; retryAfter?: number };

export default function TranscribeApp() {
  const [appState, setAppState] = useState<AppState>({ status: 'idle' });

  const handleFileSelected = useCallback(async (file: File) => {
    setAppState({ status: 'uploading', file });

    const formData = new FormData();
    formData.append('audio', file);

    // Brief pause so the uploading stage is visible before the request fires
    await new Promise((r) => setTimeout(r, 400));
    setAppState({ status: 'transcribing', file });

    try {
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setAppState({
          status: 'error',
          file,
          message: data.error ?? 'Transcription failed. Please try again.',
          retryAfter: data.retryAfter,
        });
        return;
      }

      setAppState({ status: 'done', file, transcript: data.transcript });
    } catch {
      setAppState({
        status: 'error',
        file,
        message: 'Network error — please check your connection and try again.',
      });
    }
  }, []);

  function reset() {
    setAppState({ status: 'idle' });
  }

  const isProcessing =
    appState.status === 'uploading' || appState.status === 'transcribing';

  const progressStage: ProgressStage =
    appState.status === 'uploading'
      ? 'uploading'
      : appState.status === 'transcribing'
      ? 'transcribing'
      : appState.status === 'done'
      ? 'done'
      : 'idle';

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-2xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Audio Transcriber
        </h1>
        <p className="text-slate-500 text-sm">
          Upload an audio file and receive a text transcript — powered by Whisper AI
        </p>
      </div>

      {/* Drop zone — hidden once we have a result */}
      {appState.status !== 'done' && (
        <DropZone onFileSelected={handleFileSelected} disabled={isProcessing} />
      )}

      {/* Progress bar */}
      <ProgressBar stage={progressStage} />

      {/* File name during processing */}
      {isProcessing && (
        <p className="text-xs text-slate-400 -mt-4">
          Processing: {(appState as { file: File }).file.name}
        </p>
      )}

      {/* Error state */}
      {appState.status === 'error' && (
        <div
          role="alert"
          className="w-full rounded-xl border border-red-200 bg-red-50 p-5 space-y-3"
        >
          <p className="text-sm font-medium text-red-700">{appState.message}</p>
          {appState.retryAfter && (
            <p className="text-xs text-red-500">
              The model is warming up. Wait about {appState.retryAfter} seconds, then try again.
            </p>
          )}
          <div className="flex gap-3">
            {appState.file && (
              <button
                onClick={() => handleFileSelected((appState as { file: File }).file)}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            )}
            <button
              onClick={reset}
              className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors"
            >
              Upload Different File
            </button>
          </div>
        </div>
      )}

      {/* Transcript output */}
      {appState.status === 'done' && (
        <>
          <TranscriptOutput
            transcript={appState.transcript}
            fileName={appState.file.name}
          />
          <button
            onClick={reset}
            className="text-sm text-indigo-600 hover:underline underline-offset-2"
          >
            Transcribe another file
          </button>
        </>
      )}
    </div>
  );
}
