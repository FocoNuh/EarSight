import { useEffect, useRef, useState } from 'react'

const fatalErrors = new Set([
  'not-allowed',
  'service-not-allowed',
  'language-not-supported',
  'network',
  'audio-capture',
])

export function useSpeechRecognition() {
  const recognitionRef = useRef(null)
  const [supported] = useState(() => Boolean(
    window.SpeechRecognition || window.webkitSpeechRecognition,
  ))
  const [listening, setListening] = useState(false)
  const [lines, setLines] = useState([])
  const [interim, setInterim] = useState('')
  const [lastFinal, setLastFinal] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return undefined

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.maxAlternatives = 1
    recognition.lang = 'en-US'

    recognition.onresult = (event) => {
      let live = ''
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const text = event.results[index][0].transcript.trim()
        if (event.results[index].isFinal && text) {
          setLines((current) => [...current.slice(-49), text])
          setLastFinal(text)
        } else if (text) {
          live += `${text} `
        }
      }
      setInterim(live.trim())
    }

    recognition.onerror = (event) => {
      if (fatalErrors.has(event.error)) {
        recognition.wanted = false
        setListening(false)
        setInterim('')
        setError(event.error)
      }
    }

    recognition.onend = () => {
      setInterim('')
      if (recognition.wanted) {
        try {
          recognition.start()
        } catch (restartError) {
          recognition.wanted = false
          setListening(false)
          setError('restart-failed')
          console.warn('Speech recognition restart failed.', restartError)
        }
      } else {
        setListening(false)
      }
    }

    recognitionRef.current = recognition

    return () => {
      recognition.wanted = false
      recognition.abort()
      recognitionRef.current = null
    }
  }, [])

  const start = () => {
    const recognition = recognitionRef.current
    if (!recognition) {
      setError('unavailable')
      return
    }

    recognition.wanted = true
    setError(null)
    try {
      recognition.start()
      setListening(true)
    } catch (startError) {
      recognition.wanted = false
      setListening(false)
      setError('start-failed')
      console.warn('Speech recognition start failed.', startError)
    }
  }

  const stop = () => {
    const recognition = recognitionRef.current
    if (recognition) {
      recognition.wanted = false
      recognition.stop()
    }
    setListening(false)
    setInterim('')
  }

  const clear = () => {
    setLines([])
    setLastFinal('')
    setInterim('')
  }

  const addTyped = (text) => {
    const caption = String(text || '').trim()
    if (!caption) return
    setLines((current) => [...current.slice(-49), caption])
    setLastFinal(caption)
  }

  return {
    supported,
    listening,
    lines,
    interim,
    lastFinal,
    error,
    start,
    stop,
    clear,
    addTyped,
  }
}
