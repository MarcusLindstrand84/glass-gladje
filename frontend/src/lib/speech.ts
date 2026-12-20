export type SpeechRecognitionResultLike = { 0: { transcript: string }; isFinal: boolean }
export type SpeechRecognitionEventLike = { results: ArrayLike<SpeechRecognitionResultLike> }
export type SpeechRecognitionLike = {
  lang: string
  interimResults: boolean
  continuous: boolean
  start: () => void
  stop: () => void
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null
  onerror: ((ev: { error: string }) => void) | null
  onend: (() => void) | null
}

export function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike
    webkitSpeechRecognition?: new () => SpeechRecognitionLike
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function transcriptFromEvent(ev: SpeechRecognitionEventLike): string {
  return Array.from(ev.results)
    .map((r) => r[0]?.transcript ?? '')
    .join(' ')
    .trim()
}

export function playBase64Audio(
  base64: string,
  contentType: string,
  current: HTMLAudioElement | null,
): HTMLAudioElement {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  const blob = new Blob([bytes], { type: contentType || 'audio/mpeg' })
  const url = URL.createObjectURL(blob)

  if (current) {
    current.pause()
    URL.revokeObjectURL(current.src)
  }

  const audio = new Audio(url)
  void audio.play()
  audio.onended = () => URL.revokeObjectURL(url)
  return audio
}
