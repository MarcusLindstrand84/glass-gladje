import type { FormEvent, RefObject } from 'react'
import type { ChatMessage } from '../../lib/types'

type Props = {
  messages: ChatMessage[]
  input: string
  loading: boolean
  listening: boolean
  error: string | null
  includeSpeech: boolean
  speechConfigured: boolean
  bottomRef: RefObject<HTMLDivElement | null>
  onInputChange: (value: string) => void
  onSubmit: (e: FormEvent) => void
  onStartListening: () => void
  onIncludeSpeechChange: (value: boolean) => void
}

export function ChatPanel({
  messages,
  input,
  loading,
  listening,
  error,
  includeSpeech,
  speechConfigured,
  bottomRef,
  onInputChange,
  onSubmit,
  onStartListening,
  onIncludeSpeechChange,
}: Props) {
  return (
    <div className="lg:col-span-3 rounded-[1.5rem] border border-charcoal/[0.06] bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)] flex flex-col min-h-[420px]">
      <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5 max-h-[480px]">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-charcoal text-off-white'
                  : 'bg-creamy-beige/70 text-charcoal border border-charcoal/[0.04]'
              }`}
            >
              {m.role === 'assistant' && (
                <p className="text-[10px] uppercase tracking-[0.16em] text-gold mb-1.5">Smakrådgivare</p>
              )}
              {m.content}
            </div>
          </div>
        ))}
        {loading && <p className="text-sm text-charcoal/40 px-1">Smakrådgivaren smakar sig fram…</p>}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={onSubmit}
        className="border-t border-charcoal/[0.05] p-4 flex flex-col gap-2.5 bg-off-white/60 rounded-b-[1.5rem]"
      >
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Berätta om tillfälle, favoritsmaker eller allergier…"
            className="flex-1 rounded-full border border-charcoal/10 bg-white px-4 py-3 text-sm placeholder:text-charcoal/35 focus:border-gold/50 focus:outline-none focus:ring-2 focus:ring-gold/20"
            disabled={loading}
            aria-label="Meddelande till smakrådgivaren"
          />
          <button
            type="button"
            onClick={onStartListening}
            className={`rounded-full px-4 py-3 text-sm font-medium border transition ${
              listening
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-white border-charcoal/10 text-charcoal hover:border-charcoal/20'
            }`}
            aria-pressed={listening}
            title="Tala med smakrådgivaren"
          >
            {listening ? 'Stoppa' : '🎤'}
          </button>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-full bg-charcoal px-5 py-3 text-sm font-semibold text-off-white disabled:opacity-50 hover:bg-charcoal/90 transition"
          >
            Skicka
          </button>
        </div>
        <label className="flex items-center gap-2 text-xs text-charcoal/50 px-1">
          <input
            type="checkbox"
            checked={includeSpeech}
            onChange={(e) => onIncludeSpeechChange(e.target.checked)}
            disabled={!speechConfigured}
            className="rounded border-charcoal/20"
          />
          Läs upp svar (ElevenLabs)
          {!speechConfigured && ' – ej konfigurerat'}
        </label>
        {error && <p className="text-sm text-red-700 px-1">{error}</p>}
      </form>
    </div>
  )
}
