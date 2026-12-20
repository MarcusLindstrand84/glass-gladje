import { Link } from 'react-router-dom'
import { formatSek } from '../../lib/format'
import type { AgentRecommendation } from '../../lib/types'

type Props = {
  recommendations: AgentRecommendation[]
  addedId: string | null
  onAdd: (rec: AgentRecommendation) => void
}

export function RecommendationList({ recommendations, addedId, onAdd }: Props) {
  return (
    <div className="lg:col-span-2 space-y-3">
      <h2 className="font-display text-xl font-medium tracking-tight text-charcoal">Rekommendationer</h2>
      {recommendations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-charcoal/10 bg-creamy-beige/40 p-6 text-sm text-charcoal/50 leading-relaxed">
          Dina personliga smakförslag dyker upp här efter en fråga.
          <p className="mt-3 text-charcoal/40">
            Tips: ”vegansk fest”, ”något med choklad”, ”utan nötter till fika”
          </p>
        </div>
      ) : (
        recommendations.map((rec) => (
          <article
            key={rec.productId}
            className="rounded-2xl border border-charcoal/[0.06] bg-white p-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)]"
          >
            <div className="flex flex-wrap gap-1.5 mb-2">
              {rec.dietaryTags.map((t) => (
                <span
                  key={t}
                  className="text-[10px] uppercase tracking-[0.1em] rounded-full bg-creamy-beige px-2 py-0.5 text-charcoal/50"
                >
                  {t}
                </span>
              ))}
            </div>
            <h3 className="font-display text-lg font-medium">
              <Link to={`/butik/${rec.slug}`} className="hover:text-soft-brown transition-colors">
                {rec.nameSv}
              </Link>
            </h3>
            <p className="mt-1.5 text-sm text-charcoal/55 leading-relaxed">{rec.reasonSv}</p>
            <p className="mt-2.5 font-semibold text-sm tracking-tight">
              från {formatSek(rec.fromPriceSekInclVat)}
              {rec.suggestedVariantLabel && (
                <span className="font-normal text-charcoal/40"> · {rec.suggestedVariantLabel}</span>
              )}
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {rec.suggestedVariantId && (
                <button
                  type="button"
                  onClick={() => onAdd(rec)}
                  className="rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-off-white hover:bg-charcoal/90 transition"
                >
                  {addedId === rec.productId ? 'Tillagd!' : 'Lägg i korgen'}
                </button>
              )}
              <Link
                to={`/butik/${rec.slug}`}
                className="rounded-full border border-charcoal/12 bg-white px-4 py-2 text-sm font-medium text-charcoal/80 hover:border-charcoal/25 transition"
              >
                Visa smak
              </Link>
            </div>
          </article>
        ))
      )}
    </div>
  )
}
