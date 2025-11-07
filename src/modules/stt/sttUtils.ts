export type SavedTranscription = {
  text: string
  timestamp: number
}

export function saveTranscription(text: string) {
  const saved: SavedTranscription = {
    text,
    timestamp: Date.now(),
  }
  localStorage.setItem('kreeo_stt_last', JSON.stringify(saved))
}

export function exportTranscriptionJson(text: string) {
  const data = {
    text,
    timestamp: Date.now(),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'transcription.json'
  a.click()
  URL.revokeObjectURL(url)
}

export function copyToClipboard(text: string) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(ta);
    }
  }

export function getLastSaved(): SavedTranscription | null {
  try {
    const raw = localStorage.getItem('kreeo_stt_last')
    if (!raw) return null
    const parsed = JSON.parse(raw) as SavedTranscription
    if (typeof parsed?.text === 'string' && typeof parsed?.timestamp === 'number') {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export function formatTime(ts?: number) {
    if (!ts) return '';
    const d = new Date(ts);
    const hh = d.getHours().toString().padStart(2, '0');
    const mm = d.getMinutes().toString().padStart(2, '0');
    return `${d.toLocaleDateString()} ${hh}:${mm}`;
  }