import { useState } from 'react'
import { useCart } from '../lib/cart'
import { Container } from '../components/ui/PageShell'
import { CallStage } from '../components/advisor/CallStage'
import { ChatPanel } from '../components/advisor/ChatPanel'
import { RecommendationList } from '../components/advisor/RecommendationList'
import { useFlavorAdvisor } from '../hooks/useFlavorAdvisor'
import type { AgentRecommendation } from '../lib/types'

export function ConversationalAiPage() {
  const { addItem } = useCart()
  const advisor = useFlavorAdvisor()
  const [addedId, setAddedId] = useState<string | null>(null)

  function addRecommendation(rec: AgentRecommendation) {
    if (!rec.suggestedVariantId) return
    addItem({
      productVariantId: rec.suggestedVariantId,
      productName: rec.nameSv,
      variantLabel: rec.suggestedVariantLabel || 'Burk',
      unitPriceInclVat: rec.fromPriceSekInclVat,
      slug: rec.slug,
    })
    setAddedId(rec.productId)
    setTimeout(() => setAddedId(null), 2000)
  }

  return (
    <div className="bg-off-white pb-24">
      <Container className="py-12 sm:py-16 max-w-5xl">
        <div className="text-center mb-10 sm:mb-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-gold mb-3">
            Personlig rådgivning
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-charcoal">
            Smakrådgivare
          </h1>
          <p className="mt-3 text-charcoal/55 max-w-lg mx-auto leading-relaxed">
            Ring eller skriv – vi hjälper dig hitta rätt glass utifrån tillfälle, favoriter och
            allergier.
          </p>
        </div>

        <CallStage
          inCall={advisor.inCall}
          listening={advisor.listening}
          loading={advisor.loading}
          speechConfigured={advisor.speechConfigured}
          onStartCall={advisor.startCall}
          onStartListening={advisor.startListening}
          onEndCall={advisor.endCall}
        />

        <div className="grid lg:grid-cols-5 gap-6 lg:gap-8">
          <ChatPanel
            messages={advisor.messages}
            input={advisor.input}
            loading={advisor.loading}
            listening={advisor.listening}
            error={advisor.error}
            includeSpeech={advisor.includeSpeech}
            speechConfigured={advisor.speechConfigured}
            bottomRef={advisor.bottomRef}
            onInputChange={advisor.setInput}
            onSubmit={advisor.onSubmit}
            onStartListening={advisor.startListening}
            onIncludeSpeechChange={advisor.setIncludeSpeech}
          />
          <RecommendationList
            recommendations={advisor.recommendations}
            addedId={addedId}
            onAdd={addRecommendation}
          />
        </div>
      </Container>
    </div>
  )
}
