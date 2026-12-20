import { Button } from '../ui/Button'
import { PhoneIcon } from '../icons'

type Props = {
  inCall: boolean
  listening: boolean
  loading: boolean
  speechConfigured: boolean
  onStartCall: () => void
  onStartListening: () => void
  onEndCall: () => void
}

export function CallStage({
  inCall,
  listening,
  loading,
  speechConfigured,
  onStartCall,
  onStartListening,
  onEndCall,
}: Props) {
  return (
    <div
      id="call"
      className={`mb-8 rounded-[1.75rem] border px-6 py-8 sm:px-10 sm:py-10 text-center transition-colors duration-300 ${
        inCall
          ? 'border-gold/30 bg-charcoal text-off-white shadow-[0_24px_60px_-20px_rgba(28,25,23,0.45)]'
          : 'border-charcoal/[0.06] bg-white shadow-[0_1px_2px_rgba(28,25,23,0.04)]'
      }`}
    >
      <div
        className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full ${
          inCall ? 'bg-gold/20 text-gold animate-soft-pulse' : 'bg-creamy-beige text-charcoal/70'
        }`}
      >
        <PhoneIcon className="h-8 w-8" strokeWidth={1.5} />
      </div>
      <h2
        className={`font-display text-xl sm:text-2xl font-medium tracking-tight ${
          inCall ? 'text-off-white' : 'text-charcoal'
        }`}
      >
        {inCall
          ? listening
            ? 'Lyssnar… prata nu'
            : loading
              ? 'Tänker…'
              : 'I samtal – tryck för att tala'
          : 'Ring smakrådgivare'}
      </h2>
      <p className={`mt-2 text-sm max-w-md mx-auto ${inCall ? 'text-off-white/55' : 'text-charcoal/50'}`}>
        {inCall
          ? 'Berätta om tillfälle, favoritsmaker eller allergier. Svar kan läsas upp högt.'
          : 'Starta ett röstsamtal för personliga glassråd – mikrofon krävs.'}
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {!inCall ? (
          <Button type="button" variant="dark" onClick={onStartCall} className="min-w-[10rem]">
            Ring nu
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant={listening ? 'primary' : 'outline'}
              onClick={onStartListening}
              className={
                listening
                  ? ''
                  : inCall
                    ? '!border-off-white/25 !text-off-white hover:!bg-off-white/10'
                    : ''
              }
              disabled={loading}
            >
              {listening ? 'Stoppa mikrofon' : 'Tala'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onEndCall}
              className="!border-red-300/40 !text-red-200 hover:!bg-red-500/15"
            >
              Lägg på
            </Button>
          </>
        )}
      </div>
      {speechConfigured && (
        <p className={`mt-4 text-[11px] tracking-wide ${inCall ? 'text-off-white/35' : 'text-charcoal/35'}`}>
          Röstuppläsning aktiv via ElevenLabs
        </p>
      )}
    </div>
  )
}
