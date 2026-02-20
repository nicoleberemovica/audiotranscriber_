'use client';

interface TranscriptOutputProps {
  transcript: string;
  fileName: string;
}

export default function TranscriptOutput({ transcript, fileName }: TranscriptOutputProps) {
  function handleDownload() {
    const blob = new Blob([transcript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const baseName = fileName.replace(/\.[^.]+$/, '');
    link.href = url;
    link.download = `${baseName}-transcript.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  const wordCount = transcript.split(/\s+/).filter(Boolean).length;

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">Transcript</h2>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 active:bg-indigo-800 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download .txt
        </button>
      </div>

      <div
        className="w-full rounded-xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-700 shadow-sm max-h-96 overflow-y-auto whitespace-pre-wrap"
        aria-label="Transcription result"
      >
        {transcript}
      </div>

      <p className="text-xs text-slate-400 text-center">{wordCount} words</p>
    </div>
  );
}
