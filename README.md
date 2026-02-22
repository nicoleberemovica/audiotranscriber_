

# Audio Transcriber

Access website here: https://audiotranscriber-two.vercel.app/ 

A full-stack web app that transcribes audio files (mp3, wav, m4a) to text using OpenAI's Whisper large-v3 model via the Hugging Face Inference API — **completely free**.

## Features

- Drag-and-drop or click-to-upload audio files
- Supports MP3, WAV, M4A (up to 4 MB)
- Animated progress indicator during transcription
- Download the transcript as a `.txt` file
- Responsive, clean UI

## Tech Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS v4**
- **Hugging Face Inference API** — `openai/whisper-large-v3` (free)
- **Vercel** for deployment

---

## Local Development Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/audio-transcriber.git
cd audio-transcriber
npm install
```

### 2. Get a free Hugging Face API token

1. Sign up at [huggingface.co](https://huggingface.co)
2. Go to **Settings > Access Tokens**
3. Click **New token**
4. Choose **Fine-grained**, give it any name (e.g. "audio-transcriber")
5. Under **Permissions**, enable **Make calls to the Inference Providers**
6. Click **Create token** and copy it

### 3. Create `.env.local`

Create a file called `.env.local` in the project root:

```
HF_TOKEN=hf_your_token_here
```

Replace `hf_your_token_here` with your actual token.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deployment on Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push
```

### 2. Import on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Import** next to your `audio-transcriber` repository
3. Leave all settings as defaults (Vercel auto-detects Next.js)
4. Before clicking **Deploy**, go to **Environment Variables** and add:
   - **Name:** `HF_TOKEN`
   - **Value:** your Hugging Face token
5. Click **Deploy**

Every push to the `main` branch will trigger an automatic redeployment.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `HF_TOKEN` | Yes | Hugging Face API token for Whisper inference |

---

## Known Limitations

| Limitation | Details |
|---|---|
| **File size** | Maximum 4 MB per file (Vercel Hobby plan body limit) |
| **Cold start** | First transcription after inactivity takes 20–30 seconds while the Whisper model loads |
| **Timeout** | 60-second maximum on the free Vercel Hobby plan — very long audio files may time out |
| **Format** | Only MP3, WAV, and M4A are supported |

**Tip:** If you get a "model loading" error, wait 30 seconds and click **Try Again** — the model will be warm on the second attempt.

---

## Project Structure

```
├── app/
│   ├── api/transcribe/route.ts   # Backend: receives audio, calls Hugging Face, returns transcript
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── TranscribeApp.tsx          # Main state machine
│   ├── DropZone.tsx               # File upload UI
│   ├── ProgressBar.tsx            # Animated progress indicator
│   └── TranscriptOutput.tsx       # Displays result + download button
├── lib/
│   └── constants.ts               # Shared config (file limits, MIME types, API URL)
├── vercel.json                     # Sets 60s function timeout
└── .env.local                      # Your HF_TOKEN (never committed)
```
