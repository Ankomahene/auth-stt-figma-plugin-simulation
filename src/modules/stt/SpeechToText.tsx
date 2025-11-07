import { Copy, Download, FileText, Mic, RefreshCcw, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LastSavedSection } from './LastSavedSection';
import {
  copyToClipboard,
  exportTranscriptionJson,
  getLastSaved,
  saveTranscription,
} from './sttUtils';
import useSpeechRecognition from './useSpeechRecognition';

export default function SpeechToText() {
  const {
    state,
    text,
    error,
    isListening,
    start,
    stop,
    reset,
  } = useSpeechRecognition();

  const [showLast, setShowLast] = useState(false);
  const [lastSaved, setLastSaved] = useState<{
    text: string;
    timestamp: number;
  } | null>(null);

  function toggleViewLast() {
    if (!showLast) {
      setLastSaved(getLastSaved());
    }
    setShowLast((v) => !v);
  }

  useEffect(() => {
    setLastSaved(getLastSaved());
  }, []);

  return (
    <div className="p-4 space-y-3">
      <div>
        <h2 className="text-base font-semibold text-center">Speech To Text</h2>
        <p className="text-[11px] text-neutral-500 text-center">
          Tap mic to record
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-red-300 bg-red-50 text-red-800 p-2 text-xs">
          {error}
        </div>
      )}

      <div className="grid place-items-center">
        <button
          onClick={isListening ? stop : start}
          aria-label={isListening ? 'Stop Recording' : 'Start Recording'}
          className="relative h-16 w-16 rounded-full bg-indigo-600 shadow-md flex items-center justify-center"
        >
          {isListening && (
            <span className="absolute inset-0 rounded-full ring-6 ring-blue-300/60 animate-ping"></span>
          )}
          {isListening ? (
            <div className="w-4 h-4 bg-white" />
          ) : (
            <Mic className="w-10 h-10 text-white" />
          )}
        </button>
        <span className="mt-2 text-xs text-neutral-600">Tap to record</span>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white shadow-sm p-4">
        <div className="flex items-center mb-2">
          <div className="flex-1 text-center text-sm font-medium">Text</div>
          {lastSaved && (
            <button
              type="button"
              onClick={toggleViewLast}
              className="ml-2 inline-flex items-center gap-1 text-[11px] text-neutral-600 hover:text-neutral-800"
              aria-label="View last saved"
            >
              <FileText className="w-4 h-4" />
              View last
            </button>
          )}
        </div>
        <div className="text-sm text-neutral-800 min-h-24">
          {text || (
            <span className="text-neutral-400">
              Transcription appears here…
            </span>
          )}
        </div>
        {showLast && (
          <LastSavedSection lastSaved={lastSaved} setShowLast={setShowLast} />
        )}
      </div>
      <div className="text-[11px] text-neutral-500 text-center">
        State: {state}
      </div>

      {/* action buttons */}
      <div className="flex items-center justify-center gap-4">
        <button
          className="h-10 w-10 flex justify-center items-center p-2 rounded-full bg-neutral-400 shadow-md hover:bg-neutral-500 disabled:opacity-50"
          onClick={() => copyToClipboard(text)}
          aria-label="Copy"
          disabled={!text}
        >
          <Copy className="w-5 h-5 text-white" />
        </button>
        <button
          className="h-10 w-10 flex justify-center items-center p-2 rounded-full bg-blue-400 shadow-md hover:bg-blue-500 disabled:opacity-50"
          onClick={() => exportTranscriptionJson(text)}
          aria-label="Export JSON"
          disabled={!text}
        >
          <Download className="w-5 h-5 text-white" />
        </button>
        <button
          className="inline-flex items-center gap-2 rounded-full bg-indigo-500 text-white px-6 py-2 shadow-md hover:bg-rose-600 disabled:opacity-50"
          onClick={() => {
            saveTranscription(text);
            setLastSaved({ text, timestamp: Date.now() });
          }}
          disabled={!text}
        >
          <Save className="w-4 h-4" />
          <span className="text-sm">Save</span>
        </button>

        <button
          className="h-10 w-10 rounded-full bg-red-200 shadow-md grid place-items-center hover:text-red-600"
          onClick={reset}
          aria-label="Reset"
        >
          <RefreshCcw className="w-5 h-5 text-red-600" />
        </button>
      </div>
    </div>
  );
}
