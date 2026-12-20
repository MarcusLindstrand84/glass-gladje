import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../lib/api'
import { getApiErrorMessage, getApiStatus } from '../lib/apiError'
import {
  getSpeechRecognitionCtor,
  playBase64Audio,
  transcriptFromEvent,
  type SpeechRecognitionLike,
} from '../lib/speech'
import type { AgentRecommendation, AgentResponse, AgentStatus, ChatMessage } from '../lib/types'

const WELCOME: ChatMessage = {
  role: 'assistant',
  content:
    'Hej! Jag är din smakrådgivare hos Glassglädje. Ring eller skriv: berätta om tillfälle, favoritsmaker eller allergier, så plockar jag fram förslag åt dig.',
}

export function useFlavorAdvisor() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recommendations, setRecommendations] = useState<AgentRecommendation[]>([])
  const [listening, setListening] = useState(false)
  const [inCall, setInCall] = useState(false)
  const [speechConfigured, setSpeechConfigured] = useState(false)
  const [includeSpeech, setIncludeSpeech] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const autoCallStarted = useRef(false)

  useEffect(() => {
    void api
      .get<AgentStatus>('/elevenagent/status')
      .then((r) => setSpeechConfigured(r.data.speechConfigured))
      .catch(() => setSpeechConfigured(false))
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading, listening])

  const playSpeech = useCallback((base64: string, contentType: string) => {
    try {
      audioRef.current = playBase64Audio(base64, contentType, audioRef.current)
    } catch {
      /* ignore playback errors */
    }
  }, [])

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || loading) return

      setError(null)
      setLoading(true)
      const history = [...messages, { role: 'user' as const, content: trimmed }]
      setMessages(history)
      setInput('')

      try {
        const { data } = await api.post<AgentResponse>('/elevenagent/chat', {
          message: trimmed,
          history: history.map((m) => ({ role: m.role, content: m.content })),
          includeSpeech: includeSpeech || inCall,
        })

        setMessages((prev) => [...prev, { role: 'assistant', content: data.replyText }])
        setRecommendations(data.recommendations ?? [])

        if (data.speechAvailable && data.speechAudioBase64) {
          playSpeech(data.speechAudioBase64, data.speechContentType || 'audio/mpeg')
        }
      } catch (err: unknown) {
        if (getApiStatus(err) === 429) {
          setError(
            'Smakrådgivaren tar en kort paus – för många frågor på kort tid. Försök igen om en stund.',
          )
        } else {
          setError(
            getApiErrorMessage(
              err,
              'Smakrådgivaren tar en kort paus. Skriv din fråga så försöker vi igen.',
            ),
          )
        }
      } finally {
        setLoading(false)
      }
    },
    [includeSpeech, inCall, loading, messages, playSpeech],
  )

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor()
    if (!Ctor) {
      setError('Röstinmatning stöds inte i den här webbläsaren. Skriv din fråga i stället.')
      return
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop()
      setListening(false)
      return
    }

    const recognition = new Ctor()
    recognition.lang = 'sv-SE'
    recognition.interimResults = false
    recognition.continuous = false
    recognition.onresult = (ev) => {
      const transcript = transcriptFromEvent(ev)
      if (transcript) {
        setInput(transcript)
        void sendMessage(transcript)
      }
    }
    recognition.onerror = () => {
      setListening(false)
      setError('Kunde inte höra dig. Kontrollera mikrofonbehörighet eller skriv i stället.')
    }
    recognition.onend = () => setListening(false)
    recognitionRef.current = recognition
    setError(null)
    setListening(true)
    recognition.start()
  }, [listening, sendMessage])

  const startCall = useCallback(() => {
    setInCall(true)
    setIncludeSpeech(true)
    setError(null)
    window.setTimeout(() => startListening(), 150)
  }, [startListening])

  const endCall = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        /* ignore */
      }
    }
    setListening(false)
    setInCall(false)
    if (audioRef.current) {
      audioRef.current.pause()
    }
  }, [])

  useEffect(() => {
    if (autoCallStarted.current) return
    const wantsCall = searchParams.get('call') === '1' || window.location.hash === '#call'
    if (!wantsCall) return
    autoCallStarted.current = true
    startCall()
    if (searchParams.get('call') === '1') {
      const next = new URLSearchParams(searchParams)
      next.delete('call')
      setSearchParams(next, { replace: true })
    }
  }, [searchParams, setSearchParams, startCall])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    void sendMessage(input)
  }

  return {
    messages,
    input,
    setInput,
    loading,
    error,
    recommendations,
    listening,
    inCall,
    speechConfigured,
    includeSpeech,
    setIncludeSpeech,
    bottomRef,
    startListening,
    startCall,
    endCall,
    onSubmit,
  }
}
