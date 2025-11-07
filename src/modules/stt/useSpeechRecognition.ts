import { useEffect, useRef, useState } from 'react'

export type STTState = 'idle' | 'listening' | 'transcribing' | 'done'

type RecognitionLike = {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((ev: any) => any) | null
  onerror: ((ev: any) => any) | null
  onend: (() => any) | null
  start: () => void
  stop: () => void
}

function getRecognition(): RecognitionLike | null {
  const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  if (!SR) return null
  const rec = new SR()
  rec.continuous = true
  rec.interimResults = true
  rec.lang = 'en-US'
  return rec as RecognitionLike
}

export default function useSpeechRecognition() {
  const [state, setState] = useState<STTState>('idle')
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const recognitionRef = useRef<RecognitionLike | null>(null)
  const transcriptRef = useRef('')
  // Buffer to hold the current interim phrase so UI grows smoothly
  const interimBufferRef = useRef('')
  const fallbackIntervalRef = useRef<number | null>(null)

  useEffect(() => {
    const rec = getRecognition()
    recognitionRef.current = rec
    if (!rec) return
    rec.onresult = (e: any) => {
      // Aggregate interim pieces and any final additions for this event
      let interimCombined = ''
      let finalAdditions = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i]
        const transcript = result[0].transcript
        if (result.isFinal) {
          finalAdditions += transcript + ' '
        } else {
          interimCombined += transcript
        }
      }

      // If we received final chunks, append them and clear interim buffer
      if (finalAdditions) {
        transcriptRef.current += finalAdditions
        interimBufferRef.current = ''
        setText(transcriptRef.current)
        return
      }

      // Smoothly grow the interim text without flickering
      if (interimCombined) {
        // Compute longest common prefix to only grow new characters
        const prev = interimBufferRef.current
        let commonLen = 0
        const maxLen = Math.min(prev.length, interimCombined.length)
        while (commonLen < maxLen && prev[commonLen] === interimCombined[commonLen]) {
          commonLen++
        }
        // Update buffer to new interim; UI shows final + interim smoothly
        interimBufferRef.current = interimCombined
        setText(transcriptRef.current + interimBufferRef.current)
      }
    }
    rec.onerror = (e: any) => {
      setError(e.error ?? 'Recognition error')
      setState('idle')
    }
    rec.onend = () => {
      if (transcriptRef.current) setState('done')
      else setState('idle')
    }
  }, [])

  function start() {
    setError(null)
    setState('listening')
    transcriptRef.current = ''
    interimBufferRef.current = ''
    setText('')
    const rec = recognitionRef.current
    if (rec) {
      rec.start()
    } else {
      const lines = [
        'This is a mocked transcription.',
        'It simulates speech-to-text when Web Speech API is unavailable.',
      ]
      let i = 0
      fallbackIntervalRef.current = window.setInterval(() => {
        if (i < lines.length) {
          transcriptRef.current += lines[i] + ' '
          setText(transcriptRef.current)
          i++
        } else {
          if (fallbackIntervalRef.current) {
            window.clearInterval(fallbackIntervalRef.current)
            fallbackIntervalRef.current = null
          }
          setState('done')
        }
      }, 1000)
    }
  }

  function stop() {
    const rec = recognitionRef.current
    if (rec) {
      rec.stop()
    }
    if (fallbackIntervalRef.current) {
      window.clearInterval(fallbackIntervalRef.current)
      fallbackIntervalRef.current = null
    }
    setState('transcribing')
    window.setTimeout(() => setState('done'), 600)
  }

  function reset() {
    setState('idle')
    transcriptRef.current = ''
    interimBufferRef.current = ''
    setText('')
    setError(null)
  }

  const isListening = state === 'listening'

  return { state, text, error, isListening, start, stop, reset }
}