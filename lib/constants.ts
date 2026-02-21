export const ACCEPTED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
];

export const ACCEPTED_EXTENSIONS = '.mp3,.wav,.m4a';

export const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB — safe under Vercel's 4.5 MB body limit
export const MAX_FILE_MB = 4;

export const HF_MODEL = 'openai/whisper-large-v3';
export const HF_API_URL = `https://router.huggingface.co/hf-inference/models/${HF_MODEL}`;
