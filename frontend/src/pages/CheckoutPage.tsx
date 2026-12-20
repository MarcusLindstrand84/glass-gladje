import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'
import { getApiErrorMessage } from '../lib/apiError'
import { formatSek } from '../lib/format'
import type { CreateOrderResponse } from '../lib/types'
import { Page, PageHeader } from '../components/ui/PageShell'
import { Button, ButtonLink } from '../components/ui/Button'
import { Field, FormError, TextInput } from '../components/ui/FormField'

export function CheckoutPage() {
  const { lines, totalInclVat, clear, itemCount } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState(user?.email ?? '')
  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [street, setStreet] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [city, setCity] = useState('')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (itemCount === 0) {
    return (
      <Page>
        <div className="max-w-md mx-auto text-center py-8">
          <p className="text-charcoal/70">Korgen är tom.</p>
          <ButtonLink to="/butik" variant="primary" className="mt-6">
            Till butiken
          </ButtonLink>
        </div>
      </Page>
    )
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { data } = await api.post<CreateOrderResponse>('/orders', {
        items: lines.map((l) => ({
          productVariantId: l.productVariantId,
          quantity: l.quantity,
        })),
        email,
        customerName: fullName,
        shippingAddress: {
          fullName,
          street,
          postalCode,
          city,
          country: 'SE',
          phone: phone || null,
        },
      })

      const tokenQ = encodeURIComponent(data.accessToken)
      if (data.devMockPayment) {
        await api.post('/orders/dev-confirm-payment', { orderId: data.orderId })
        clear()
        navigate(`/order/${data.orderId}?bekraftad=1&accessToken=${tokenQ}`)
        return
      }

      clear()
      navigate(`/order/${data.orderId}?pending=1&accessToken=${tokenQ}`)
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(err, 'Något gick snett. Försök igen – vi vill inte att glädjen ska vänta.'),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Page>
      <div className="max-w-xl">
        <PageHeader
          eyebrow="Checkout"
          title="Kassa"
          description={`Totalt att betala: ${formatSek(totalInclVat)} inkl. moms`}
        />

        <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-charcoal/8 bg-white p-6">
          <Field label="Namn">
            <TextInput required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </Field>
          <Field label="E-post">
            <TextInput
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Telefon">
            <TextInput value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
          <Field label="Gatuadress">
            <TextInput required value={street} onChange={(e) => setStreet(e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Postnummer">
              <TextInput required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
            </Field>
            <Field label="Ort">
              <TextInput required value={city} onChange={(e) => setCity(e.target.value)} />
            </Field>
          </div>

          <div className="rounded-xl bg-creamy-beige/50 border border-peach/20 p-4 text-sm text-charcoal/65">
            Utan Stripe-nycklar simuleras betalning i utvecklingsläge så du kan testa hela flödet.
          </div>

          <FormError message={error} />

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" variant="dark" disabled={loading}>
              {loading ? 'Bearbetar…' : 'Betala säkert'}
            </Button>
            <Link to="/korg" className="text-sm self-center text-charcoal/55 hover:text-charcoal underline">
              Tillbaka till korgen
            </Link>
          </div>
        </form>
      </div>
    </Page>
  )
}
