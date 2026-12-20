import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { Page, PageHeader } from '../components/ui/PageShell'
import { Button } from '../components/ui/Button'
import { Field, FormError, TextInput } from '../components/ui/FormField'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [marketingConsent, setMarketingConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await register({ email, password, fullName, marketingConsent })
      navigate('/konto')
    } catch {
      setError('Kunde inte skapa konto. Kontrollera uppgifterna och försök igen.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Page>
      <div className="max-w-md mx-auto">
        <PageHeader
          title="Skapa konto"
          description="Ett konto ger dig orderhistorik och snabbare kassa."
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
          <Field label="Lösenord (minst 8 tecken)">
            <TextInput
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={marketingConsent}
              onChange={(e) => setMarketingConsent(e.target.checked)}
              className="mt-1"
            />
            <span>Ja, jag vill få nyheter och erbjudanden från Glassglädje (valfritt).</span>
          </label>
          <FormError message={error} />
          <Button type="submit" variant="primary" disabled={loading} className="w-full">
            {loading ? 'Skapar konto…' : 'Skapa konto'}
          </Button>
        </form>
        <p className="mt-6 text-sm text-charcoal/60 text-center">
          Har du redan konto?{' '}
          <Link to="/logga-in" className="font-semibold text-soft-brown underline">
            Logga in
          </Link>
        </p>
      </div>
    </Page>
  )
}
