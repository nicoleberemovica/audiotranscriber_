'use client';

import { useEffect, useRef } from 'react';

export type ProgressStage = 'idle' | 'uploading' | 'transcribing' | 'done';

interface ProgressBarProps {
  stage: ProgressStage;
}

const STAGE_LABELS: Record<ProgressStage, string> = {
  idle: '',
  uploading: 'Uploading audio...',
  transcribing: 'Transcribing — this can take 20–30 seconds on first use...',
  done: 'Done!',
};

const STAGE_TARGETS: Record<ProgressStage, number> = {
  idle: 0,
  uploading: 65,
  transcribing: 90,
  done: 100,
};

export default function ProgressBar({ stage }: ProgressBarProps) {
  const progressRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stage === 'idle') {
      progressRef.current = 0;
      if (barRef.current) barRef.current.style.width = '0%';
      return;
    }

    const target = STAGE_TARGETS[stage];

    function animate() {
      const current = progressRef.current;
      if (current >= target) return;

      const gap = target - current;
      const step =
        stage === 'transcribing'
          ? Math.max(0.05, gap * 0.008)
          : Math.max(0.1, gap * 0.04);

      progressRef.current = Math.min(current + step, target);

      if (barRef.current) {
        barRef.current.style.width = `${progressRef.current}%`;
      }

      animFrameRef.current = requestAnimationFrame(animate);
    }

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [stage]);

  if (stage === 'idle') return null;

  return (
    <div className="w-full space-y-2">
      <p className="text-sm text-slate-600 text-center" aria-live="polite">
        {STAGE_LABELS[stage]}
      </p>
      <div
        className="w-full h-2 bg-slate-200 rounded-full overflow-hidden"
        role="progressbar"
        aria-label="Transcription progress"
        aria-valuenow={Math.round(progressRef.current)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          ref={barRef}
          className="h-full bg-indigo-500 rounded-full"
          style={{ width: '0%' }}
        />
      </div>
    </div>
  );
}
