import { Copy, X } from 'lucide-react';
import { copyToClipboard, formatTime } from './sttUtils';

export const LastSavedSection = ({
  lastSaved,
  setShowLast,
}: {
  lastSaved: { text: string; timestamp: number } | null;
  setShowLast: (v: boolean) => void;
}) => {
  return (
    <div className="mt-3 rounded-md border border-neutral-200 bg-neutral-50 p-2">
      <div className="flex items-center justify-between mb-1">
        <div className="text-[11px] text-neutral-500">
          Last saved {formatTime(lastSaved?.timestamp)}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="h-4 w-4 grid place-items-center rounded-md bg-neutral-200 hover:bg-neutral-300"
            aria-label="Copy last saved"
            onClick={() => copyToClipboard(lastSaved?.text || '')}
          >
            <Copy className="w-2 h-2 text-neutral-600" />
          </button>
          <button
            type="button"
            className="h-4 w-4 grid place-items-center rounded-md bg-neutral-200 hover:bg-neutral-300"
            aria-label="Close last saved"
            onClick={() => setShowLast(false)}
          >
            <X className="w-2 h-2 text-neutral-600" />
          </button>
        </div>
      </div>
      <div className="text-xs text-neutral-700 whitespace-pre-wrap wrap-break-words max-h-32 overflow-auto">
        {lastSaved?.text || 'No saved transcription yet.'}
      </div>
    </div>
  );
};
