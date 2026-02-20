import { NextRequest, NextResponse } from 'next/server';
import { HF_API_URL, MAX_FILE_BYTES, ACCEPTED_AUDIO_TYPES } from '@/lib/constants';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: 'Invalid request: could not parse form data.' },
        { status: 400 }
      );
    }

    const file = formData.get('audio');
    if (!file || !(file instanceof Blob)) {
      return NextResponse.json(
        { error: 'No audio file provided. Include a field named "audio".' },
        { status: 400 }
      );
    }

    const fileType = (file as File).type;
    if (!ACCEPTED_AUDIO_TYPES.includes(fileType)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${fileType}. Please upload mp3, wav, or m4a.` },
        { status: 415 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      const sizeMB = (file.size / 1024 / 1024).toFixed(1);
      return NextResponse.json(
        { error: `File too large (${sizeMB} MB). Maximum allowed size is 4 MB.` },
        { status: 413 }
      );
    }

    const audioBuffer = await file.arrayBuffer();

    const hfToken = process.env.HF_TOKEN;
    if (!hfToken) {
      console.error('HF_TOKEN environment variable is not set.');
      return NextResponse.json(
        { error: 'Server misconfiguration: transcription service is not configured.' },
        { status: 500 }
      );
    }

    let hfResponse: Response;
    try {
      hfResponse = await fetch(HF_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${hfToken}`,
          'Content-Type': fileType,
          'X-Wait-For-Model': 'true',
        },
        body: audioBuffer,
      });
    } catch (networkError) {
      console.error('Network error reaching Hugging Face API:', networkError);
      return NextResponse.json(
        { error: 'Could not reach the transcription service. Please try again.' },
        { status: 502 }
      );
    }

    if (!hfResponse.ok) {
      const errorBody = await hfResponse.text();
      console.error(`HF API error ${hfResponse.status}:`, errorBody);

      if (hfResponse.status === 503) {
        return NextResponse.json(
          {
            error:
              'The transcription model is loading. This can take 20–30 seconds on first use. Please wait and try again.',
            retryAfter: 30,
          },
          { status: 503 }
        );
      }

      if (hfResponse.status === 401) {
        return NextResponse.json(
          { error: 'Invalid API token. Check your HF_TOKEN configuration.' },
          { status: 401 }
        );
      }

      return NextResponse.json(
        { error: `Transcription service error (${hfResponse.status}). Please try again.` },
        { status: 502 }
      );
    }

    let result: { text?: string };
    try {
      result = await hfResponse.json();
    } catch {
      return NextResponse.json(
        { error: 'Received an unexpected response from the transcription service.' },
        { status: 502 }
      );
    }

    if (!result.text) {
      return NextResponse.json(
        { error: 'Transcription completed but returned no text.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ transcript: result.text }, { status: 200 });
  } catch (unexpectedError) {
    console.error('Unexpected error in transcribe route:', unexpectedError);
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
